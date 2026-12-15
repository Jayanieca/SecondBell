import { useCallback, useEffect, useState } from 'react';

const SOUND_PREF_KEY = 'secondbell.sound.v1';

class SecondBellSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientNodes: Array<AudioNode> = [];
  private enabled = false;
  private lastHoverAt = 0;
  private listeners = new Set<(enabled: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        // Muted by default on first load; restore only if user explicitly enabled it earlier
        const saved = window.localStorage.getItem(SOUND_PREF_KEY);
        this.enabled = saved === 'on';
      } catch {
        this.enabled = false;
      }

      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.masterGain) return;
        const now = this.ctx.currentTime;
        if (document.hidden) {
          this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
        } else if (this.enabled) {
          this.masterGain.gain.setTargetAtTime(0.18, now, 0.4);
        }
      });
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(fn: (enabled: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.enabled ? 0.18 : 0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startAmbientPad() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.ambientNodes.length > 0) return;

    const now = ctx.currentTime;
    const padBus = ctx.createGain();
    padBus.gain.setValueAtTime(0.0001, now);
    padBus.gain.exponentialRampToValueAtTime(0.16, now + 1.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(0.7, now);

    // Slow celestial filter drift (LFO)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.08, now);
    lfoGain.gain.setValueAtTime(140, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    filter.connect(padBus);
    padBus.connect(this.masterGain);

    // Warm suspended D-minor9 / open 5th atmospheric frequencies (D3, A3, E4, F#4 subtle)
    const freqs = [146.83, 220.0, 329.63];
    const oscs: OscillatorNode[] = [];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(idx === 1 ? -4 : idx === 2 ? 5 : 0, now);
      oscGain.gain.setValueAtTime(idx === 0 ? 0.42 : 0.22, now);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(now);
      oscs.push(osc);
    });

    this.ambientNodes = [...oscs, lfo, lfoGain, filter, padBus];
  }

  private stopAmbientPad() {
    if (!this.ctx || this.ambientNodes.length === 0) return;
    const now = this.ctx.currentTime;
    const padBus = this.ambientNodes[this.ambientNodes.length - 1] as GainNode | undefined;
    if (padBus && 'gain' in padBus) {
      padBus.gain.setTargetAtTime(0.0001, now, 0.25);
    }
    const nodesToStop = [...this.ambientNodes];
    this.ambientNodes = [];
    window.setTimeout(() => {
      nodesToStop.forEach((node) => {
        try {
          if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
            (node as OscillatorNode).stop();
          }
          node.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 600);
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    try {
      window.localStorage.setItem(SOUND_PREF_KEY, next ? 'on' : 'off');
    } catch {
      // Ignore storage errors
    }

    if (next) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.18, ctx.currentTime, 0.2);
      }
      this.startAmbientPad();
      this.playClick();
    } else {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      }
      this.stopAmbientPad();
    }
    this.notify();
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    return next;
  }

  public playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playPortal() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = [440, 587.33, 880]; // A4 -> D5 -> A5 shimmer
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.045;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  public playSelect() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.08); // E5

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playReveal() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = [293.66, 440, 587.33, 659.25, 880]; // D4 - A4 - D5 - E5 - A5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.085;
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.7);
    });
  }

  public playUnlock() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66]; // D5 major arpeggio
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.06;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  public playHover() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 140) return;
    this.lastHoverAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }
}

export const soundEngine = new SecondBellSoundEngine();

export function useSoundEngine() {
  const [enabled, setEnabled] = useState<boolean>(() => soundEngine.isEnabled());

  useEffect(() => {
    return soundEngine.subscribe(setEnabled);
  }, []);

  const toggleSound = useCallback(() => {
    soundEngine.toggle();
  }, []);

  // Ensure ambient audio only begins cleanly after a real pointer interaction if user previously saved "on"
  useEffect(() => {
    if (!enabled) return;
    const resumeOnFirstGesture = () => {
      if (soundEngine.isEnabled()) {
        soundEngine.setEnabled(true);
      }
    };
    window.addEventListener('pointerdown', resumeOnFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', resumeOnFirstGesture);
    };
  }, [enabled]);

  return {
    soundEnabled: enabled,
    toggleSound,
    playClick: () => soundEngine.playClick(),
    playPortal: () => soundEngine.playPortal(),
    playSelect: () => soundEngine.playSelect(),
    playReveal: () => soundEngine.playReveal(),
    playUnlock: () => soundEngine.playUnlock(),
    playHover: () => soundEngine.playHover(),
  };
}
