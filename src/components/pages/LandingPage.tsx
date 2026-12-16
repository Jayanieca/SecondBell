import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ChevronDown, Compass } from 'lucide-react';
import { getEarnedXp } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { resolveNextAction } from '../../utils/journeyEngine';
import { useSoundEngine } from '../../utils/soundEngine';
import { CinematicBackground } from '../environment/CinematicBackground';
import { BellLogo } from '../artwork/BellLogo';
import { HowItWorksPathway } from '../landing/HowItWorksPathway';
import { WorldDiscoveryAtlas } from '../landing/WorldDiscoveryAtlas';
import { PlayerAvatar } from '../rpg/PlayerAvatar';

interface LandingPageProps {
  user: UserProfile;
  onUpdateUser?: (updater: (prev: UserProfile) => UserProfile) => void;
}

const DISCOVERY_LINKS = [
  { to: '/worlds', label: 'Explore Worlds' },
  { to: '/assessment', label: 'Discover Your Skills' },
  { to: '/mentor', label: 'Meet NOVA' },
  { to: '/projects', label: 'Explore Projects' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About SECOND BELL' },
] as const;

export function LandingPage({ user }: LandingPageProps) {
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const { playClick, playHover } = useSoundEngine();

  const reducedMotion = user.preferences.reducedMotion;
  const hasSavedProgress =
    user.created ||
    getEarnedXp(user) > 0 ||
    Object.keys(user.scores ?? {}).length > 0 ||
    (user.diagnosticHistory?.length ?? 0) > 0;

  const nextAction = resolveNextAction(user);

  const [isReturning] = useState<boolean>(() => {
    if (hasSavedProgress || user.onboardingState?.started) return true;
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem('secondbell.hero_seen') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem('secondbell.hero_seen', '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  });

  const heroCopyY = useTransform(scrollYProgress, [0, 0.26], [0, -34]);
  const heroCopyOpacity = useTransform(scrollYProgress, [0, 0.24], [1, 0.18]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.08], [0.85, 0]);

  const primaryLabel = hasSavedProgress
    ? 'Continue Learning'
    : user.onboardingState?.started
    ? 'Resume Character Setup'
    : 'Start Your Journey';
  const primaryDestination = hasSavedProgress ? nextAction.to : '/character';

  const wordmarkDelay = isReturning ? 0.04 : 0.12;
  const taglineDelay = isReturning ? 0.08 : 0.22;
  const ctaDelay = isReturning ? 0.12 : 0.32;

  return (
    <div ref={pageRef} className="relative min-h-screen overflow-x-clip">
      <CinematicBackground
        user={user}
        scrollYProgress={scrollYProgress}
        returningVisitor={isReturning}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[1] h-[68vh] bg-gradient-to-b from-[#040814]/86 via-[#040814]/52 to-transparent lg:hidden"
      />

      {/* SECTION 1 — MINIMALIST HERO */}
      <section
        id="hero"
        aria-label="SECOND BELL hero"
        className="relative z-10 flex min-h-[100svh] w-full items-start pt-20 pb-14 sm:pt-24 sm:pb-16 lg:items-center lg:pt-20 lg:pb-12"
      >
        <div className="mx-auto grid w-full max-w-[1400px] items-center px-4 sm:px-8 lg:grid-cols-[46fr_54fr]">
          <motion.div
            style={reducedMotion ? undefined : { y: heroCopyY, opacity: heroCopyOpacity }}
            className="pointer-events-auto relative z-10 w-full max-w-[560px]"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: wordmarkDelay, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#48D6C5] sm:text-xs sm:tracking-[0.28em]"
            >
              <BellLogo
                className="h-7 w-7 sm:h-8 sm:w-8"
                animated={!isReturning}
                reducedMotion={reducedMotion}
              />
              <span>THE ADVENTURE OF LEARNING</span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: wordmarkDelay + 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-[family-name:var(--font-brand)] font-bold tracking-[0.06em] leading-[1.02]"
              style={{ fontSize: 'clamp(2.25rem, 4.9vw, 4.3rem)' }}
            >
              <span className="sb-wordmark-metallic">SECOND</span>{' '}
              <span className="text-[#E9B95F] drop-shadow-[0_0_26px_rgba(233,185,95,0.28)]">
                BELL
              </span>
            </motion.h1>

            <motion.div
              initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: wordmarkDelay + 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3.5 h-[2px] w-28 origin-left bg-gradient-to-r from-[#E9B95F] via-[#48D6C5] to-transparent"
            />

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: taglineDelay, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 mb-0 font-[family-name:var(--font-display)] text-[1.35rem] font-semibold leading-[1.22] tracking-tight text-[#F8FAFC] sm:text-[1.85rem] lg:text-[2.05rem]"
            >
              Don&apos;t just learn skills.{' '}
              <span className="sb-gradient-text font-bold">Level up</span> through them.
            </motion.p>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: taglineDelay + 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 mb-0 max-w-[500px] text-[15px] leading-relaxed text-[#C6D1E6] sm:text-[17px]"
            >
              Explore technical worlds, complete practical quests and build the skills you need
              for your future career.
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: ctaDelay, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate(primaryDestination);
                }}
                onMouseEnter={() => playHover()}
                className="group relative inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-[14px] bg-gradient-to-r from-[#64F4C3] via-[#45E9C8] to-[#22D3EE] px-6 py-3.5 text-sm font-bold text-[#050A14] shadow-[0_12px_32px_-8px_rgba(100,244,195,0.58)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_38px_-6px_rgba(34,211,238,0.65)] active:translate-y-0 active:scale-[0.98] sm:w-auto sm:px-7 sm:text-base"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-24 bg-gradient-to-r from-transparent via-white/55 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[460%]"
                />
                <span className="relative z-10">{primaryLabel}</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate('/worlds');
                }}
                onMouseEnter={() => playHover()}
                className="group inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[14px] border border-[#22D3EE]/55 bg-[#060C1C]/55 px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] backdrop-blur-sm transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#64F4C3] hover:bg-[#0D1A35]/60 hover:shadow-[0_0_26px_-6px_rgba(100,244,195,0.45)] active:translate-y-0 active:scale-[0.98] sm:w-auto sm:text-base"
              >
                <Compass className="h-4 w-4 text-[#64F4C3] transition-transform duration-300 group-hover:rotate-45" />
                <span>Explore Worlds</span>
              </button>
            </motion.div>

            {user.created && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: ctaDelay + 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 flex items-center gap-3 text-xs text-[#C6D1E6]"
              >
                <PlayerAvatar user={user} size="sm" variant="portrait" />
                <div className="min-w-0">
                  <span className="text-[#A8B3CF]">Explorer: </span>
                  <strong className="text-[#F8FAFC]">{user.name}</strong>
                  <span className="mx-2 text-[#A8B3CF]/40" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      navigate('/dashboard');
                    }}
                    className="font-semibold text-[#64F4C3] underline-offset-4 hover:underline"
                  >
                    Open Dashboard
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>

          <div className="hidden lg:block" aria-hidden="true" />
        </div>

        <motion.a
          href="#how-it-works"
          aria-label="Scroll to How It Works"
          style={reducedMotion ? undefined : { opacity: scrollCueOpacity }}
          className="pointer-events-auto absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#A8B3CF]/85 uppercase transition-colors hover:text-[#64F4C3] lg:inline-flex"
        >
          <span>How It Works</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </motion.a>
      </section>

      {/* SECTION 2 — INTERACTIVE HOW IT WORKS PATHWAY */}
      <HowItWorksPathway reducedMotion={reducedMotion} />

      {/* SECTION 3 — IMMERSIVE WORLD DISCOVERY MINI-ATLAS */}
      <WorldDiscoveryAtlas reducedMotion={reducedMotion} />

      {/* SECTION 4 — QUIET DISCOVERY LINKS STRIP */}
      <section
        aria-label="Explore platform destinations"
        className="relative z-10 border-t border-[#A8B3CF]/10 bg-[#040813]/96 py-10"
      >
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 sm:px-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A8B3CF]/70">
            Navigate SECOND BELL
          </span>

          <nav aria-label="Secondary discovery links" className="grid w-full grid-cols-2 gap-x-4 gap-y-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-x-6">
            {DISCOVERY_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => playClick()}
                className="inline-flex min-h-[36px] items-center text-sm font-medium text-[#CBD5E1] transition-colors hover:text-[#64F4C3]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}
