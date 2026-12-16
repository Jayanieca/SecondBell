import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Compass, ShieldCheck, Swords, UserPlus } from 'lucide-react';
import { useSoundEngine } from '../../utils/soundEngine';

interface MilestoneDef {
  num: string;
  title: string;
  summary: string;
  accent: string;
  to: string;
  Icon: typeof UserPlus;
}

const MILESTONES: MilestoneDef[] = [
  {
    num: '01',
    title: 'Create Your Character',
    summary: 'Customise your explorer identity and pick a learning direction.',
    accent: '#64F4C3',
    to: '/character',
    Icon: UserPlus,
  },
  {
    num: '02',
    title: 'Discover Your Path',
    summary: 'Calibrate what you know with a focused diagnostic and skill gap map.',
    accent: '#22D3EE',
    to: '/assessment',
    Icon: Compass,
  },
  {
    num: '03',
    title: 'Complete Quests',
    summary: 'Study core concepts, pass real coding tasks, and overcome Guardian bosses.',
    accent: '#8B5CF6',
    to: '/worlds',
    Icon: Swords,
  },
  {
    num: '04',
    title: 'Build Your Skill Passport',
    summary: 'Compile verified XP, project evidence, and milestones into a clean record.',
    accent: '#FBBF24',
    to: '/passport',
    Icon: ShieldCheck,
  },
];

interface HowItWorksPathwayProps {
  reducedMotion?: boolean;
}

export function HowItWorksPathway({ reducedMotion = false }: HowItWorksPathwayProps) {
  const navigate = useNavigate();
  const { playClick, playHover } = useSoundEngine();
  const [activeIdx, setActiveIdx] = useState<number>(0);

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="sb-below-fold relative z-10 py-20 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#050915]/82 to-[#050915]/92"
      />

      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#64F4C3]">
              How It Works
            </div>
            <h2
              id="how-it-works-heading"
              className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl"
            >
              Four steps from uncertainty to verified readiness
            </h2>
          </div>

          <Link
            to="/how-it-works"
            onClick={() => playClick()}
            className="group inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#22D3EE] transition-colors hover:text-[#64F4C3]"
          >
            <span>Explore full progression guide</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Interactive Connected SVG Pathway */}
        <div className="relative mt-12">
          {/* Desktop Connecting SVG Path */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 110"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-7 right-12 left-12 hidden h-20 w-[calc(100%-6rem)] lg:block"
          >
            <defs>
              <linearGradient id="sb-pathway-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#64F4C3" stopOpacity="0.65" />
                <stop offset="35%" stopColor="#22D3EE" stopOpacity="0.65" />
                <stop offset="70%" stopColor="#8B5CF6" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <path
              d="M 40 34 C 210 34, 240 68, 400 50 C 560 32, 620 18, 790 48 C 940 72, 1020 34, 1160 34"
              fill="none"
              stroke="url(#sb-pathway-grad)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
          </svg>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MILESTONES.map((step, index) => {
              const Icon = step.Icon;
              const isActive = activeIdx === index;

              return (
                <motion.button
                  key={step.num}
                  type="button"
                  onMouseEnter={() => {
                    playHover();
                    setActiveIdx(index);
                  }}
                  onFocus={() => setActiveIdx(index)}
                  onClick={() => {
                    playClick();
                    navigate(step.to);
                  }}
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: reducedMotion ? 0 : index * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`group relative flex flex-col items-start rounded-2xl border p-6 text-left transition-all duration-200 ${
                    isActive
                      ? 'border-[#64F4C3]/55 bg-[#0C172E]/95 shadow-[0_18px_40px_-18px_rgba(34,211,238,0.35)]'
                      : 'border-[#A8B3CF]/14 bg-[#070D1D]/82 hover:border-[#22D3EE]/45'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105"
                      style={{
                        borderColor: `${step.accent}55`,
                        backgroundColor: 'rgba(6, 12, 28, 0.9)',
                        color: step.accent,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <span
                      className="font-mono text-xs font-bold tracking-[0.2em]"
                      style={{ color: step.accent }}
                    >
                      {step.num}
                    </span>
                  </div>

                  <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-bold text-[#F8FAFC]">
                    {step.title}
                  </h3>

                  <p className="mt-2 mb-0 text-sm leading-relaxed text-[#A8B3CF]">
                    {step.summary}
                  </p>

                  <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F8FAFC] opacity-80 transition-opacity group-hover:opacity-100">
                    <span style={{ color: step.accent }}>Open stage</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      style={{ color: step.accent }}
                    />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
