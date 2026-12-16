import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from '../artwork/CharacterPortrait';

interface CinematicBackgroundProps {
  user: UserProfile;
  scrollYProgress?: MotionValue<number>;
  returningVisitor?: boolean;
  className?: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  vx: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  color: string;
}

const COAT_CLOAK_HEX = ['#64F4C3', '#8B5CF6', '#FF8E6B', '#38BDF8', '#475569', '#FBBF24'];

function detectTouchOrLowPower(): {
  isTouch: boolean;
  isLowPower: boolean;
  isMobileWidth: boolean;
  isCompactViewport: boolean;
} {
  if (typeof window === 'undefined') {
    return { isTouch: false, isLowPower: false, isMobileWidth: false, isCompactViewport: false };
  }
  const isTouch =
    window.matchMedia('(pointer: coarse)').matches ||
    ('ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth < 1024);
  const isMobileWidth = window.innerWidth < 768;
  const isCompactViewport = window.innerWidth < 1024;
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
  const isLowPower = cores <= 2;
  return { isTouch, isLowPower, isMobileWidth, isCompactViewport };
}

export function CinematicBackground({
  user,
  scrollYProgress,
  returningVisitor = false,
  className = '',
}: CinematicBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Layer DOM refs for zero-rerender 60fps interpolated cursor parallax
  const starLayerRef = useRef<HTMLDivElement | null>(null);
  const mountainLayerRef = useRef<HTMLDivElement | null>(null);
  const islandLayerRef = useRef<HTMLDivElement | null>(null);
  const foregroundLayerRef = useRef<HTMLDivElement | null>(null);

  const [envCaps, setEnvCaps] = useState(detectTouchOrLowPower);
  const fallbackScroll = useMotionValue(0);
  const activeScroll = scrollYProgress ?? fallbackScroll;

  const reducedMotion = Boolean(user.preferences.reducedMotion || user.preferences.lowPerformanceMode);
  const disableDynamicMotion = reducedMotion || envCaps.isLowPower;

  const scrollBgShift = useTransform(activeScroll, [0, 1], ['0%', '6%']);
  const scrollMountainShift = useTransform(activeScroll, [0, 1], ['0px', '-36px']);
  const scrollIslandShift = useTransform(activeScroll, [0, 1], ['0px', '-74px']);
  const scrollForegroundShift = useTransform(activeScroll, [0, 1], ['0px', '-110px']);
  const scrollVioletWash = useTransform(activeScroll, [0, 0.45, 1], [0.16, 0.34, 0.46]);

  useEffect(() => {
    const onResize = () => setEnvCaps(detectTouchOrLowPower());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Mouse cursor tracking & dual Canvas animation (Layer 2 Stars + Layer 5/6 Fireflies)
  useEffect(() => {
    const container = containerRef.current;
    const starCanvas = starCanvasRef.current;
    const particleCanvas = particleCanvasRef.current;
    if (!container || !starCanvas || !particleCanvas) return;

    const starCtx = starCanvas.getContext('2d');
    const particleCtx = particleCanvas.getContext('2d');
    if (!starCtx || !particleCtx) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    const dprCap = envCaps.isMobileWidth ? 1.5 : 2;
    let dpr = Math.min(window.devicePixelRatio || 1, dprCap);

    const starCount = envCaps.isMobileWidth ? 56 : envCaps.isLowPower ? 65 : 130;
    const fireflyCount = envCaps.isMobileWidth ? 14 : envCaps.isLowPower ? 12 : 34;

    const starColors = ['#F8FAFC', '#E0F2FE', '#A5F3FC', '#DDD6FE', '#FDE68A'];
    const fireflyColors = ['#64F4C3', '#22D3EE', '#FBBF24', '#A78BFA'];

    let stars: Star[] = [];
    let fireflies: Firefly[] = [];
    const shootingStars: ShootingStar[] = [];

    const seedScene = () => {
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.72,
        r: 0.55 + Math.random() * 1.65,
        baseAlpha: 0.25 + Math.random() * 0.68,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.9,
        vx: -0.025 - Math.random() * 0.05,
        color: starColors[Math.floor(Math.random() * starColors.length)],
      }));

      fireflies = Array.from({ length: fireflyCount }, () => ({
        x: width * (envCaps.isMobileWidth ? 0.1 : 0.36) + Math.random() * width * (envCaps.isMobileWidth ? 0.85 : 0.62),
        y: height * (0.35 + Math.random() * 0.62),
        vx: (Math.random() - 0.5) * 0.32,
        vy: -0.18 - Math.random() * 0.34,
        r: 1.4 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        color: fireflyColors[Math.floor(Math.random() * fireflyColors.length)],
      }));
    };

    let containerRect = container.getBoundingClientRect();

    const resizeCanvases = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      containerRect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, envCaps.isMobileWidth ? 1.5 : 2);

      starCanvas.width = Math.floor(width * dpr);
      starCanvas.height = Math.floor(height * dpr);
      starCanvas.style.width = `${width}px`;
      starCanvas.style.height = `${height}px`;
      starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particleCanvas.width = Math.floor(width * dpr);
      particleCanvas.height = Math.floor(height * dpr);
      particleCanvas.style.width = `${width}px`;
      particleCanvas.style.height = `${height}px`;
      particleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      seedScene();
    };

    resizeCanvases();

    // Render static fallback once if motion is reduced / low power
    const drawStaticFrame = () => {
      starCtx.clearRect(0, 0, width, height);
      for (const s of stars) {
        starCtx.globalAlpha = s.baseAlpha;
        starCtx.fillStyle = s.color;
        starCtx.beginPath();
        starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        starCtx.fill();
      }

      particleCtx.clearRect(0, 0, width, height);
      for (const f of fireflies) {
        particleCtx.globalAlpha = 0.55;
        particleCtx.fillStyle = f.color;
        particleCtx.beginPath();
        particleCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        particleCtx.fill();
      }
    };

    if (disableDynamicMotion) {
      drawStaticFrame();
      window.addEventListener('resize', resizeCanvases, { passive: true });
      return () => window.removeEventListener('resize', resizeCanvases);
    }

    // Cursor tracking (normalized -1..1) — disabled on touch devices
    const mouseTarget = { x: 0, y: 0, px: -9999, py: -9999, active: false };
    const mouseCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (envCaps.isTouch || e.pointerType === 'touch' || isPaused) return;
      const nx = ((e.clientX - containerRect.left) / Math.max(1, containerRect.width) - 0.5) * 2;
      const ny = ((e.clientY - containerRect.top) / Math.max(1, containerRect.height) - 0.5) * 2;
      mouseTarget.x = Math.max(-1, Math.min(1, nx));
      mouseTarget.y = Math.max(-1, Math.min(1, ny));
      mouseTarget.px = e.clientX - containerRect.left;
      mouseTarget.py = e.clientY - containerRect.top;
      mouseTarget.active = true;
    };

    const handlePointerLeave = () => {
      mouseTarget.x = 0;
      mouseTarget.y = 0;
      mouseTarget.active = false;
    };

    if (!envCaps.isTouch) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    }

    let rafId = 0;
    let isPaused = document.hidden;
    let lastTime = performance.now();
    let shootingTimer = 1800;

    const scheduleNextFrame = () => {
      if (!isPaused && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleVisibility = () => {
      isPaused = document.hidden;
      if (isPaused) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        lastTime = performance.now();
        scheduleNextFrame();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('resize', resizeCanvases, { passive: true });

    const tick = (now: number) => {
      rafId = 0;
      if (isPaused) return;
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      const t = now * 0.001;

      // Smooth cursor interpolation (no React re-renders)
      if (!envCaps.isTouch) {
        mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.065;
        mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.065;

        if (starLayerRef.current) {
          starLayerRef.current.style.transform = `translate3d(${(mouseCurrent.x * 3).toFixed(2)}px, ${(mouseCurrent.y * 3).toFixed(2)}px, 0)`;
        }
        if (mountainLayerRef.current) {
          mountainLayerRef.current.style.transform = `translate3d(${(mouseCurrent.x * 6).toFixed(2)}px, ${(mouseCurrent.y * 6).toFixed(2)}px, 0)`;
        }
        if (islandLayerRef.current) {
          islandLayerRef.current.style.transform = `translate3d(${(mouseCurrent.x * 12).toFixed(2)}px, ${(mouseCurrent.y * 10).toFixed(2)}px, 0)`;
        }
        if (foregroundLayerRef.current) {
          foregroundLayerRef.current.style.transform = `translate3d(${(mouseCurrent.x * 18).toFixed(2)}px, ${(mouseCurrent.y * 14).toFixed(2)}px, 0)`;
        }
      }

      // Draw Layer 2: Stars + Shooting Stars
      starCtx.clearRect(0, 0, width, height);
      for (const s of stars) {
        s.x += s.vx * (dt * 0.06);
        if (s.x < -4) s.x = width + 4;

        const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        starCtx.globalAlpha = Math.max(0.12, Math.min(1, s.baseAlpha * twinkle));
        starCtx.fillStyle = s.color;
        starCtx.beginPath();
        starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        starCtx.fill();

        if (s.r > 1.75) {
          starCtx.globalAlpha = 0.18 * twinkle;
          starCtx.beginPath();
          starCtx.arc(s.x, s.y, s.r * 2.5, 0, Math.PI * 2);
          starCtx.fill();
        }
      }

      // Occasional shooting star
      shootingTimer -= dt;
      if (shootingTimer <= 0 && !envCaps.isMobileWidth) {
        shootingTimer = 4200 + Math.random() * 4200;
        shootingStars.push({
          x: width * (0.28 + Math.random() * 0.62),
          y: height * (0.06 + Math.random() * 0.24),
          vx: -6.2 - Math.random() * 3,
          vy: 2.3 + Math.random() * 1.4,
          len: 68 + Math.random() * 54,
          alpha: 0.9,
          life: 0,
          maxLife: 480 + Math.random() * 240,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const sh = shootingStars[i];
        sh.life += dt;
        sh.x += sh.vx * (dt * 0.06);
        sh.y += sh.vy * (dt * 0.06);
        const progress = sh.life / sh.maxLife;
        if (progress >= 1) {
          shootingStars.splice(i, 1);
          continue;
        }
        const fade = Math.sin(progress * Math.PI);
        const grad = starCtx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 12, sh.y - sh.vy * 12);
        grad.addColorStop(0, `rgba(224, 242, 254, ${0.95 * fade})`);
        grad.addColorStop(0.45, `rgba(100, 244, 195, ${0.45 * fade})`);
        grad.addColorStop(1, 'rgba(34, 211, 238, 0)');

        starCtx.globalAlpha = 1;
        starCtx.strokeStyle = grad;
        starCtx.lineWidth = 1.6;
        starCtx.beginPath();
        starCtx.moveTo(sh.x, sh.y);
        starCtx.lineTo(sh.x - sh.vx * 12, sh.y - sh.vy * 12);
        starCtx.stroke();
      }

      // Draw Layer 5/6: Interactive Fireflies & Atmospheric Spores
      particleCtx.clearRect(0, 0, width, height);
      for (const f of fireflies) {
        f.x += f.vx + Math.sin(t * 0.9 + f.phase) * 0.18;
        f.y += f.vy * (dt * 0.055);

        // Gentle cursor interaction on desktop
        let cursorBoost = 0;
        if (!envCaps.isTouch && mouseTarget.active) {
          const dx = f.x - mouseTarget.px;
          const dy = f.y - mouseTarget.py;
          const dist = Math.hypot(dx, dy);
          if (dist < 135 && dist > 1) {
            const force = (1 - dist / 135) * 0.55;
            f.x += (dx / dist) * force;
            f.y += (dy / dist) * force;
            cursorBoost = 1 - dist / 135;
          }
        }

        if (f.y < height * 0.14) {
          f.y = height * 0.96;
          f.x = width * (envCaps.isMobileWidth ? 0.1 : 0.36) + Math.random() * width * (envCaps.isMobileWidth ? 0.85 : 0.62);
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        const glow = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.1 + f.phase));
        const alpha = Math.min(1, glow * 0.72 + cursorBoost * 0.35);
        const radius = f.r + cursorBoost * 1.4;

        // Halo
        particleCtx.globalAlpha = alpha * 0.25;
        particleCtx.fillStyle = f.color;
        particleCtx.beginPath();
        particleCtx.arc(f.x, f.y, radius * 3.4, 0, Math.PI * 2);
        particleCtx.fill();

        // Core
        particleCtx.globalAlpha = alpha;
        particleCtx.beginPath();
        particleCtx.arc(f.x, f.y, radius, 0, Math.PI * 2);
        particleCtx.fill();
      }
    };

    scheduleNextFrame();

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', resizeCanvases);
      if (!envCaps.isTouch) {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerleave', handlePointerLeave);
      }
    };
  }, [disableDynamicMotion, envCaps.isLowPower, envCaps.isMobileWidth, envCaps.isTouch]);

  // Entrance timings (faster for returning visitors)
  const skyDelay = returningVisitor ? 0 : 0;
  const skyDuration = returningVisitor ? 0.3 : 0.4;
  const midDelay = returningVisitor ? 0.08 : 0.3;
  const midDuration = returningVisitor ? 0.35 : 0.58;
  const foreDelay = returningVisitor ? 0.14 : 0.58;
  const foreDuration = returningVisitor ? 0.35 : 0.52;

  const cloakColor = COAT_CLOAK_HEX[user.coat] ?? COAT_CLOAK_HEX[0];

  const grassBlades = useMemo(
    () => [
      { x: 980, h: 24, delay: '0s' },
      { x: 992, h: 32, delay: '0.4s' },
      { x: 1005, h: 20, delay: '0.8s' },
      { x: 1038, h: 28, delay: '0.2s' },
      { x: 1052, h: 34, delay: '0.9s' },
      { x: 1120, h: 26, delay: '0.5s' },
      { x: 1134, h: 35, delay: '1.1s' },
      { x: 1148, h: 22, delay: '0.3s' },
      { x: 1218, h: 30, delay: '0.7s' },
      { x: 1234, h: 38, delay: '1.3s' },
      { x: 1252, h: 25, delay: '0.1s' },
    ],
    []
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040814] ${className}`}
    >
      {/* LAYER 1 — SKY & AURORA RIBBONS (0-400ms entrance) */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: skyDuration, delay: skyDelay, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: scrollBgShift }}
        className="absolute inset-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(155deg, #040814 0%, #09122A 42%, #131B42 76%, #1D1847 100%)',
          }}
        />

        {/* Scroll-reactive violet atmospheric depth */}
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: scrollVioletWash,
            background:
              'radial-gradient(ellipse 90% 65% at 72% 38%, rgba(139, 92, 246, 0.32) 0%, rgba(34, 211, 238, 0.08) 48%, transparent 78%)',
          }}
        />

        {/* Celestial Aurora Ribbons */}
        <svg
          viewBox={envCaps.isCompactViewport ? '640 -260 760 1160' : '0 0 1440 900'}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-80"
        >
          <defs>
            <linearGradient id="cb-aurora-1" x1="0%" y1="15%" x2="100%" y2="45%">
              <stop offset="0%" stopColor="#64F4C3" stopOpacity="0" />
              <stop offset="32%" stopColor="#64F4C3" stopOpacity="0.16" />
              <stop offset="65%" stopColor="#22D3EE" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cb-aurora-2" x1="15%" y1="0%" x2="95%" y2="55%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
              <stop offset="48%" stopColor="#8B5CF6" stopOpacity="0.2" />
              <stop offset="80%" stopColor="#64F4C3" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#040814" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="cb-moon-bloom" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.32" />
              <stop offset="42%" stopColor="#22D3EE" stopOpacity="0.16" />
              <stop offset="76%" stopColor="#8B5CF6" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#040814" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cb-left-calm" cx="22%" cy="48%" r="52%">
              <stop offset="0%" stopColor="#040814" stopOpacity="0.62" />
              <stop offset="68%" stopColor="#050A18" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#050A18" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g className={reducedMotion ? undefined : 'sb-aurora-drift'}>
            <path
              d="M280 260 C520 140, 760 280, 1020 150 C1190 66, 1340 130, 1490 95 L1490 250 C1280 275, 1080 220, 860 300 C610 390, 420 270, 220 340 Z"
              fill="url(#cb-aurora-1)"
            />
            <path
              d="M340 155 C610 70, 840 190, 1140 85 C1290 32, 1410 70, 1490 55 L1490 175 C1270 195, 1050 150, 810 215 C590 275, 440 190, 290 230 Z"
              fill="url(#cb-aurora-2)"
            />
          </g>

          {/* Natural Left-side Reading Contrast Atmospheric Gradient (Desktop split) */}
          {!envCaps.isCompactViewport && (
            <rect width="1440" height="900" fill="url(#cb-left-calm)" />
          )}
        </svg>
      </motion.div>

      {/* LAYER 2 — OPTIMIZED CANVAS STAR FIELD (max 3px mouse parallax) */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: skyDuration, delay: skyDelay }}
        className="absolute inset-0"
      >
        <div ref={starLayerRef} className="absolute -inset-2 will-change-transform">
          <canvas ref={starCanvasRef} className="block h-full w-full" />
        </div>
      </motion.div>

      {/* LAYER 3 — DISTANT ENVIRONMENT: Moon, Mountain Ridges, Far Islands & Mist (max 6px mouse parallax) */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: midDuration, delay: midDelay, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: scrollMountainShift }}
        className="absolute inset-0"
      >
        <div ref={mountainLayerRef} className="absolute -inset-3 will-change-transform">
          <svg
            viewBox={envCaps.isCompactViewport ? '640 -260 760 1160' : '0 0 1440 900'}
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="cb-mtn-far" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B2552" />
                <stop offset="100%" stopColor="#0B1126" />
              </linearGradient>
              <linearGradient id="cb-mtn-mid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#141C3D" />
                <stop offset="100%" stopColor="#070C1B" />
              </linearGradient>
              <linearGradient id="cb-mist-band" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
                <stop offset="35%" stopColor="#64F4C3" stopOpacity="0.09" />
                <stop offset="68%" stopColor="#8B5CF6" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Distant Moon & Atmospheric Corona */}
            <g transform="translate(1155, 195)">
              <circle cx="0" cy="0" r="240" fill="url(#cb-moon-bloom)" />
              <circle cx="0" cy="0" r="64" fill="#FEF9E7" opacity="0.95" />
              {/* Subtle lunar mare shading */}
              <path
                d="M-26 -24 C-10 -34, 18 -30, 32 -12 C22 -2, 8 -8, -4 6 C-16 14, -36 2, -26 -24 Z"
                fill="#CBD5E1"
                opacity="0.22"
              />
              <circle cx="20" cy="18" r="14" fill="#94A3B8" opacity="0.16" />
              <circle cx="-18" cy="24" r="9" fill="#94A3B8" opacity="0.14" />
            </g>

            {/* Faraway Drifting Cloud Wisps */}
            <g className={reducedMotion ? undefined : 'sb-cloud-drift'} opacity="0.42">
              <path
                d="M890 228 Q990 212 1085 226 Q1165 236 1255 218 Q1315 206 1385 224 L1385 244 Q1240 256 1085 244 Q965 236 890 228 Z"
                fill="#A5B4FC"
                opacity="0.14"
              />
              <path
                d="M520 265 Q610 248 705 264 Q770 274 840 260 L840 278 Q710 290 520 265 Z"
                fill="#67E8F9"
                opacity="0.09"
              />
            </g>

            {/* Faraway Floating Spires & Distant Silhouetted Islands */}
            <g opacity="0.65">
              <path
                d="M660 285 Q700 274 742 285 L725 320 L702 336 L678 316 Z"
                fill="#18234D"
              />
              <path d="M694 282 L700 248 L706 282 Z" fill="#233368" />
              <circle cx="700" cy="246" r="2.4" fill="#22D3EE" />

              <path
                d="M1325 256 Q1362 246 1396 257 L1382 286 L1360 298 L1339 282 Z"
                fill="#19234D"
              />
              <path d="M1354 254 L1360 224 L1366 254 Z" fill="#283570" />
              <circle cx="1360" cy="222" r="2.2" fill="#8B5CF6" />
            </g>

            {/* Organic Layered Far Mountain Range */}
            <path
              d="M-40 920 L-40 595 C45 568, 120 524, 215 548 C300 570, 365 492, 468 470 C555 452, 628 518, 712 496 C800 472, 868 388, 966 418 C1046 442, 1110 510, 1192 465 C1272 420, 1348 395, 1480 445 L1480 920 Z"
              fill="url(#cb-mtn-far)"
              opacity="0.88"
            />
            {/* Moonlit Far Mountain Ridge Highlights */}
            <path
              d="M468 470 C512 462, 558 486, 595 504 M966 418 C1002 428, 1036 456, 1072 478 M1192 465 C1248 434, 1310 412, 1378 424"
              fill="none"
              stroke="#67E8F9"
              strokeOpacity="0.22"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Mid-Distance Organic Mountain Silhouettes */}
            <path
              d="M-40 920 L-40 658 C78 632, 165 656, 265 612 C355 572, 442 590, 536 626 C638 664, 718 564, 818 548 C912 532, 995 608, 1098 588 C1185 572, 1272 528, 1372 558 C1422 572, 1455 588, 1480 596 L1480 920 Z"
              fill="url(#cb-mtn-mid)"
            />

            {/* Soft Moving Atmospheric Mist */}
            <ellipse
              cx="880"
              cy="610"
              rx="660"
              ry="48"
              fill="url(#cb-mist-band)"
              className={reducedMotion ? undefined : 'sb-cloud-drift'}
            />
          </svg>
        </div>
      </motion.div>

      {/* LAYER 4 — MAIN ENVIRONMENT: Detailed Floating Skill Islands, Waterfalls, Citadel, Bridges & Portals (max 12px) */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: midDuration, delay: midDelay + 0.08, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: scrollIslandShift }}
        className="absolute inset-0"
      >
        <div ref={islandLayerRef} className="absolute -inset-4 will-change-transform">
          <svg
            viewBox={envCaps.isCompactViewport ? '640 -260 760 1160' : '0 0 1440 900'}
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="cb-island-rock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1B284D" />
                <stop offset="55%" stopColor="#101833" />
                <stop offset="100%" stopColor="#070B18" />
              </linearGradient>
              <linearGradient id="cb-island-moss" x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stopColor="#165C56" />
                <stop offset="50%" stopColor="#1E7B6E" />
                <stop offset="100%" stopColor="#134852" />
              </linearGradient>
              <linearGradient id="cb-waterfall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#64F4C3" stopOpacity="0.92" />
                <stop offset="45%" stopColor="#22D3EE" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="cb-citadel-stone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1D2B52" />
                <stop offset="100%" stopColor="#0A1022" />
              </linearGradient>
              <linearGradient id="cb-bridge-beam" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#64F4C3" />
                <stop offset="55%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#FBBF24" />
              </linearGradient>
              <radialGradient id="cb-portal-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#64F4C3" stopOpacity="0.75" />
                <stop offset="72%" stopColor="#22D3EE" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* === RIGHT-UPPER CITADEL BASTION FLOATING ISLAND === */}
            <g className={reducedMotion ? undefined : 'sb-float-slow'}>
              {/* Bastion Floating Cliff Underside */}
              <path
                d="M955 376 C1030 356, 1215 352, 1300 374 L1272 414 L1242 404 L1216 458 L1182 436 L1144 494 L1106 446 L1076 470 L1042 414 L988 424 Z"
                fill="url(#cb-island-rock)"
              />
              {/* Crystal Veins embedded in cliff */}
              <path
                d="M1110 412 L1132 454 M1184 402 L1172 436"
                stroke="#22D3EE"
                strokeOpacity="0.38"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Citadel Cliff Rim */}
              <path
                d="M948 376 Q1125 352 1308 374 L1286 388 Q1125 372 968 388 Z"
                fill="url(#cb-island-moss)"
              />
              <path
                d="M948 376 Q1125 352 1308 374"
                fill="none"
                stroke="#64F4C3"
                strokeOpacity="0.65"
                strokeWidth="1.5"
              />

              {/* Illuminated Magical Citadel Architecture */}
              <g>
                {/* Outer Curtain Wall */}
                <path
                  d="M1016 372 L1030 326 L1230 326 L1246 372 Z"
                  fill="url(#cb-citadel-stone)"
                />
                {/* Battlements */}
                <path
                  d="M1032 326 V318 H1044 V326 H1058 V318 H1070 V326 M1190 326 V318 H1202 V326 H1216 V318 H1228 V326"
                  fill="#172344"
                />

                {/* Left Wing Tower */}
                <path d="M1038 358 L1042 264 L1074 264 L1078 358 Z" fill="#131E3E" />
                <path d="M1034 264 L1058 214 L1082 264 Z" fill="#1F2E5C" />
                <path d="M1058 214 L1058 194" stroke="#64F4C3" strokeWidth="1.6" />
                <path
                  d="M1058 195 L1080 201 L1058 208 Z"
                  fill="#22D3EE"
                  className={reducedMotion ? undefined : 'sb-banner-wave'}
                />
                <rect x="1054" y="276" width="8" height="15" rx="4" fill="#FBBF24" />
                <rect x="1054" y="302" width="8" height="12" rx="3" fill="#22D3EE" opacity="0.85" />

                {/* Inner Spire Left */}
                <path d="M1082 345 L1087 238 L1117 238 L1122 345 Z" fill="#162348" />
                <path d="M1078 238 L1102 184 L1126 238 Z" fill="#25366B" />
                <rect x="1098" y="254" width="8" height="18" rx="4" fill="#64F4C3" opacity="0.9" />
                <rect x="1098" y="284" width="8" height="14" rx="3" fill="#FBBF24" opacity="0.85" />

                {/* Grand Central Bell Citadel Keep */}
                <path d="M1120 364 L1126 212 L1176 212 L1182 364 Z" fill="#18264E" />
                <path d="M1114 212 L1151 142 L1188 212 Z" fill="#293C75" />
                {/* Glowing Spire Ring & Beacon */}
                <ellipse
                  cx="1151"
                  cy="132"
                  rx="24"
                  ry="6.5"
                  fill="none"
                  stroke="#64F4C3"
                  strokeOpacity="0.65"
                  strokeWidth="1.4"
                />
                <circle cx="1151" cy="132" r="4" fill="#FEF3C7" />
                <path d="M1151 142 L1151 116" stroke="#64F4C3" strokeWidth="1.8" />
                <path
                  d="M1151 116 L1180 123 L1151 131 Z"
                  fill="#64F4C3"
                  className={reducedMotion ? undefined : 'sb-banner-wave'}
                />
                {/* Arched Citadel Windows & Illuminated Portal Archway */}
                <path d="M1143 248 V228 A8 8 0 0 1 1159 228 V248 Z" fill="#22D3EE" opacity="0.92" />
                <path d="M1145 278 V262 A6 6 0 0 1 1157 262 V278 Z" fill="#FBBF24" />
                <path d="M1134 364 V328 A17 17 0 0 1 1168 328 V364 Z" fill="#FEF3C7" opacity="0.94" />
                <path
                  d="M1134 364 V328 A17 17 0 0 1 1168 328 V364"
                  fill="none"
                  stroke="#64F4C3"
                  strokeWidth="1.6"
                />

                {/* Right Inner & Outer Towers */}
                <path d="M1182 348 L1186 246 L1214 246 L1218 348 Z" fill="#152144" />
                <path d="M1179 246 L1200 194 L1221 246 Z" fill="#233466" />
                <rect x="1196" y="262" width="7" height="14" rx="3.5" fill="#FBBF24" />

                <path d="M1222 362 L1226 278 L1254 278 L1258 362 Z" fill="#111B38" />
                <path d="M1219 278 L1240 232 L1261 278 Z" fill="#1E2C59" />
                <path d="M1240 232 L1240 214" stroke="#8B5CF6" strokeWidth="1.4" />
                <path
                  d="M1240 214 L1260 220 L1240 226 Z"
                  fill="#FBBF24"
                  className={reducedMotion ? undefined : 'sb-banner-wave'}
                />
                <rect x="1237" y="294" width="6" height="12" rx="3" fill="#22D3EE" opacity="0.85" />
              </g>
            </g>

            {/* === MID-CENTER SKILL WORLD FLOATING ISLAND WITH WATERFALL & PORTAL === */}
            <g className={reducedMotion ? undefined : 'sb-float-mid'}>
              {/* Island Rocky Base */}
              <path
                d="M714 504 C775 486, 892 486, 948 504 L922 544 L894 538 L866 594 L836 568 L802 608 L774 562 L744 576 Z"
                fill="url(#cb-island-rock)"
              />
              <path
                d="M706 504 Q830 482 956 504 L938 518 Q830 502 724 518 Z"
                fill="url(#cb-island-moss)"
              />
              <path
                d="M706 504 Q830 482 956 504"
                fill="none"
                stroke="#64F4C3"
                strokeOpacity="0.72"
                strokeWidth="1.5"
              />

              {/* Stylized Organic Pines on Island */}
              <path d="M746 498 C752 478, 756 462, 761 446 C766 462, 770 478, 776 498 Z" fill="#0F4649" />
              <path d="M768 498 C775 470, 780 448, 787 428 C794 448, 799 470, 806 498 Z" fill="#155D5B" />
              <circle cx="787" cy="426" r="2.8" fill="#64F4C3" />

              {/* Magical Energy Portal Gate on Island */}
              <g transform="translate(888, 466)">
                <ellipse cx="0" cy="0" rx="28" ry="34" fill="url(#cb-portal-core)" />
                <path
                  d="M-18 28 C-22 6, -16 -24, 0 -28 C16 -24, 22 6, 18 28"
                  fill="none"
                  stroke="#64F4C3"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M-12 24 C-14 8, -10 -14, 0 -18 C10 -14, 14 8, 12 24"
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  className={reducedMotion ? undefined : 'sb-path-flow'}
                />
              </g>

              {/* Cascading Animated Waterfall */}
              <g>
                <path
                  d="M824 508 C824 548, 822 595, 818 656 L844 656 C842 595, 840 548, 840 508 Z"
                  fill="url(#cb-waterfall)"
                />
                <path
                  d="M830 512 V648 M836 516 V638"
                  stroke="#E0F2FE"
                  strokeOpacity="0.65"
                  strokeWidth="1.8"
                  strokeDasharray="8 10"
                  strokeLinecap="round"
                  className={reducedMotion ? undefined : 'sb-waterfall-flow'}
                />
                {/* Rising Waterfall Mist Plume */}
                <ellipse
                  cx="831"
                  cy="648"
                  rx="28"
                  ry="8"
                  fill="#67E8F9"
                  opacity="0.22"
                  className={reducedMotion ? undefined : 'sb-water-shimmer'}
                />
              </g>
            </g>

            {/* === LUMINOUS BRIDGES & GLOWING ENERGY PATHWAYS === */}
            <g>
              {/* Path from foreground rocky cliff to mid-island portal */}
              <path
                d="M1065 654 C996 602, 956 544, 892 496"
                fill="none"
                stroke="url(#cb-bridge-beam)"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.34"
              />
              <path
                d="M1065 654 C996 602, 956 544, 892 496"
                fill="none"
                stroke="#64F4C3"
                strokeWidth="2.2"
                strokeDasharray="7 11"
                strokeLinecap="round"
                className={reducedMotion ? undefined : 'sb-path-flow'}
              />

              {/* Luminous arch bridge from mid-island portal to Citadel gate */}
              <path
                d="M896 472 C978 446, 1068 412, 1148 362"
                fill="none"
                stroke="url(#cb-bridge-beam)"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.32"
              />
              <path
                d="M896 472 C978 446, 1068 412, 1148 362"
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="1.8"
                strokeDasharray="6 10"
                strokeLinecap="round"
                className={reducedMotion ? undefined : 'sb-path-flow'}
              />

              {/* Secondary distant arc connecting to far world */}
              <path
                d="M750 494 C718 424, 708 370, 700 326"
                fill="none"
                stroke="#8B5CF6"
                strokeOpacity="0.35"
                strokeWidth="1.6"
                strokeDasharray="5 8"
                className={reducedMotion ? undefined : 'sb-path-flow'}
              />
            </g>
          </svg>
        </div>
      </motion.div>

      {/* LAYER 5 — FOREGROUND: Rocky Overlook, Wind-Blown Grass & Explorer Looking Toward Worlds (max 18px) */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: foreDuration, delay: foreDelay, ease: [0.16, 1, 0.3, 1] }}
        style={{ y: scrollForegroundShift }}
        className="absolute inset-0"
      >
        <div ref={foregroundLayerRef} className="absolute -inset-5 will-change-transform">
          <svg
            viewBox={envCaps.isCompactViewport ? '640 -260 760 1160' : '0 0 1440 900'}
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="cb-fg-cliff" x1="0" y1="0" x2="0.2" y2="1">
                <stop offset="0%" stopColor="#121E3A" />
                <stop offset="48%" stopColor="#091022" />
                <stop offset="100%" stopColor="#040711" />
              </linearGradient>
              <linearGradient id="cb-fg-rim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#14534C" />
                <stop offset="60%" stopColor="#22D3EE" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#17404A" />
              </linearGradient>
              <radialGradient id="cb-explorer-lantern" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#64F4C3" stopOpacity="0.34" />
                <stop offset="60%" stopColor="#22D3EE" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#060A14" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Distant Foreground Horizon Slope (frames the bottom cleanly) */}
            <path
              d="M-40 920 L-40 808 C140 788, 310 825, 495 805 C690 784, 830 742, 995 696 C1130 658, 1290 668, 1480 715 L1480 920 Z"
              fill="#060B18"
              opacity="0.92"
            />

            {/* Elevated Rocky Outcrop on Right Foreground */}
            <path
              d="M840 920 L922 738 C956 694, 1020 662, 1094 648 C1178 634, 1265 656, 1345 692 L1480 745 L1480 920 Z"
              fill="url(#cb-fg-cliff)"
            />
            {/* Sculpted Rock Facets & Edge Shading */}
            <path
              d="M922 738 L1042 756 L1094 648 M1042 756 L1162 820 L1258 725 L1345 692 M1162 820 L1112 920"
              fill="none"
              stroke="#1E2E54"
              strokeOpacity="0.55"
              strokeWidth="1.6"
            />
            {/* Illuminated Cliff Crest */}
            <path
              d="M922 738 C956 694, 1020 662, 1094 648 C1178 634, 1265 656, 1345 692"
              fill="none"
              stroke="url(#cb-fg-rim)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Soft Mint Lantern Light Cast Around Explorer's Feet */}
            <ellipse cx="1114" cy="648" rx="92" ry="26" fill="url(#cb-explorer-lantern)" />

            {/* Grass & Luminescent Reeds Swaying in Wind */}
            <g>
              {grassBlades.map((blade, idx) => (
                <path
                  key={idx}
                  d={`M${blade.x} ${670 + (idx % 3) * 6} Q${blade.x - 5} ${670 - blade.h * 0.6} ${blade.x + 6} ${670 - blade.h}`}
                  fill="none"
                  stroke={idx % 3 === 0 ? '#64F4C3' : '#1E6B63'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  className={reducedMotion ? undefined : 'sb-wind-sway'}
                  style={{ animationDelay: blade.delay }}
                />
              ))}
            </g>

            {/* Foreground Explorer Standing on Rocky Ledge, Looking Toward Floating Worlds & Citadel */}
            <g transform="translate(1062, 514) scale(1.22)">
              {/* Wind-Responsive Adventurer Cloak / Scarf Fluttering Back-Right */}
              <path
                d="M54 56 C78 58, 98 66, 114 78 C96 84, 80 86, 60 80 Z"
                fill={cloakColor}
                opacity="0.88"
                stroke="#0B1120"
                strokeWidth="2"
                strokeLinejoin="round"
                className={reducedMotion ? undefined : 'sb-cloak-flutter'}
              />
              <path
                d="M56 62 C78 64, 94 70, 108 77"
                fill="none"
                stroke="#F8FAFC"
                strokeOpacity="0.35"
                strokeWidth="1.2"
                className={reducedMotion ? undefined : 'sb-cloak-flutter'}
              />

              {/* Explorer Character (flipped cleanly to face left/upward toward the Citadel & Skill Island? Wait: Citadel is to the right-upper at x=1151, Skill Island is to the left-upper at x=888. Standing at x=1062 looking toward x=888/1151 — facing toward the glowing Skill Island & Portal at 888 looks awesome!) */}
              <PersonGraphic profile={user} animated={!reducedMotion} />
            </g>
          </svg>
        </div>

        {/* LAYER 5/6 — INTERACTIVE FIREFLY PARTICLE CANVAS */}
        <canvas ref={particleCanvasRef} className="pointer-events-none absolute inset-0 block h-full w-full" />
      </motion.div>
    </div>
  );
}
