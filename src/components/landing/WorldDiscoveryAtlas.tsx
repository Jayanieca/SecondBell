import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { WORLD_CONNECTIONS, WORLD_THEMES } from '../../data/worldMetadata';
import { useSoundEngine } from '../../utils/soundEngine';

interface WorldDiscoveryAtlasProps {
  reducedMotion?: boolean;
}

export function WorldDiscoveryAtlas({ reducedMotion = false }: WorldDiscoveryAtlasProps) {
  const navigate = useNavigate();
  const { playClick, playHover, playPortal } = useSoundEngine();
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const selectedWorld = WORLD_THEMES[selectedIdx] ?? WORLD_THEMES[0];

  return (
    <section
      id="world-discovery"
      aria-labelledby="world-discovery-heading"
      className="sb-below-fold relative z-10 border-t border-[#A8B3CF]/10 bg-[#050915]/92 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#22D3EE]">
              Immersive World Discovery
            </div>
            <h2
              id="world-discovery-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl"
            >
              Six interconnected learning worlds
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              navigate('/worlds');
            }}
            className="group inline-flex items-center gap-2 rounded-xl border border-[#A8B3CF]/20 bg-[#0B1222]/85 px-4 py-2 font-mono text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#64F4C3] hover:text-[#64F4C3]"
          >
            <Compass className="h-3.5 w-3.5 text-[#64F4C3]" />
            <span>Open Full Atlas</span>
          </button>
        </div>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.35fr_0.85fr]">
          {/* Panoramic SVG Mini-Atlas */}
          <div className="relative overflow-hidden rounded-3xl border border-[#A8B3CF]/16 bg-gradient-to-br from-[#081023] via-[#060B18] to-[#040710] p-3 sm:p-5">
            <svg
              viewBox="0 0 2000 1300"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive preview map of all six SECOND BELL learning worlds"
            >
              <defs>
                <radialGradient id="sb-atlas-glow" cx="50%" cy="48%" r="54%">
                  <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.22" />
                  <stop offset="65%" stopColor="#0F172A" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#040710" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="2000" height="1300" fill="url(#sb-atlas-glow)" rx="28" />

              {/* Subtle star contours */}
              <circle cx="1000" cy="650" r="460" fill="none" stroke="#94A3B8" strokeOpacity="0.08" strokeWidth="2" />
              <circle cx="1000" cy="650" r="720" fill="none" stroke="#94A3B8" strokeOpacity="0.06" strokeWidth="2" strokeDasharray="10 14" />

              {/* Inter-world paths */}
              {WORLD_CONNECTIONS.map((conn) => {
                const a = WORLD_THEMES[conn.from];
                const b = WORLD_THEMES[conn.to];
                if (!a || !b) return null;
                const activeEdge = conn.from === selectedIdx || conn.to === selectedIdx;
                return (
                  <path
                    key={`${conn.from}-${conn.to}`}
                    d={`M ${a.coords.x} ${a.coords.y} Q ${conn.controlPoint.x} ${conn.controlPoint.y} ${b.coords.x} ${b.coords.y}`}
                    fill="none"
                    stroke={activeEdge ? selectedWorld.palette.primary : '#94A3B8'}
                    strokeOpacity={activeEdge ? 0.65 : 0.18}
                    strokeWidth={activeEdge ? 5 : 3}
                    strokeDasharray={activeEdge ? undefined : '12 12'}
                  />
                );
              })}

              {/* World Island Nodes */}
              {WORLD_THEMES.map((world, idx) => {
                const isSelected = idx === selectedIdx;
                const { x, y } = world.coords;
                return (
                  <g
                    key={world.name}
                    transform={`translate(${x}, ${y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${world.name}`}
                    onMouseEnter={() => {
                      playHover();
                      setSelectedIdx(idx);
                    }}
                    onClick={() => {
                      playPortal();
                      setSelectedIdx(idx);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        playPortal();
                        setSelectedIdx(idx);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    {/* Outer halo */}
                    <circle
                      r={isSelected ? 128 : 96}
                      fill={world.palette.primary}
                      fillOpacity={isSelected ? 0.16 : 0.06}
                      className={reducedMotion ? '' : 'transition-all duration-300'}
                    />
                    {/* Island base */}
                    <ellipse
                      cx="0"
                      cy="26"
                      rx={isSelected ? 88 : 74}
                      ry={isSelected ? 34 : 28}
                      fill={world.palette.cliffDeep}
                      stroke={world.palette.primary}
                      strokeOpacity={isSelected ? 0.9 : 0.45}
                      strokeWidth={isSelected ? 4 : 2.5}
                    />
                    <ellipse
                      cx="0"
                      cy="12"
                      rx={isSelected ? 84 : 70}
                      ry={isSelected ? 30 : 24}
                      fill={world.palette.deckTop}
                    />
                    {/* Floating core crystal / beacon */}
                    <circle
                      cx="0"
                      cy="-20"
                      r={isSelected ? 22 : 16}
                      fill={world.palette.primary}
                      fillOpacity="0.95"
                    />
                    <text
                      x="0"
                      y="76"
                      textAnchor="middle"
                      fill={isSelected ? '#F8FAFC' : '#CBD5E1'}
                      fontSize={isSelected ? '34' : '28'}
                      fontWeight="700"
                      style={{ fontFamily: 'var(--font-display), sans-serif' }}
                    >
                      {world.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Focused World Preview Panel: Strictly World Name + 1 Concise Description + Explore Button */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#A8B3CF]/16 bg-[#080F20]/92 p-7 sm:p-8">
            <div>
              <div
                className="h-1 w-14 rounded-full"
                style={{ backgroundColor: selectedWorld.palette.primary }}
              />

              <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                {selectedWorld.name}
              </h3>

              <p className="mt-3 mb-0 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                {selectedWorld.description}
              </p>
            </div>

            <div className="mt-8 space-y-5">
              <button
                type="button"
                onClick={() => {
                  playPortal();
                  navigate(`/worlds/${selectedWorld.worldIndex}`);
                }}
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 text-sm font-bold text-[#050A14] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  background: `linear-gradient(135deg, ${selectedWorld.palette.primary}, #22D3EE)`,
                }}
              >
                <span>Explore</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              {/* Simple World Switcher Selector Dots */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 sm:gap-2" role="tablist" aria-label="Select a learning world">
                {WORLD_THEMES.map((w, idx) => (
                  <button
                    key={w.name}
                    type="button"
                    role="tab"
                    aria-selected={idx === selectedIdx}
                    onClick={() => {
                      playClick();
                      setSelectedIdx(idx);
                    }}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      idx === selectedIdx
                        ? 'bg-[#17223B] text-[#64F4C3] ring-1 ring-[#64F4C3]/40'
                        : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {w.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
