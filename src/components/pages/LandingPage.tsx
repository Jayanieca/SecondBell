import { useEffect, useRef, useState, type ComponentType } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ChevronDown, Compass } from 'lucide-react';
import { getEarnedXp } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { resolveNextAction } from '../../utils/journeyEngine';
import { useSoundEngine } from '../../utils/soundEngine';
import {
  AchievePassportIllustration,
  CreateBlueprintIllustration,
  DiscoverCrystalIllustration,
  EditorialAstrolabeIllustration,
  ExploreWorldIllustration,
} from '../artwork/PortalIllustrations';
import { CinematicBackground } from '../environment/CinematicBackground';
import { PlayerAvatar } from '../rpg/PlayerAvatar';

interface LandingPageProps {
  user: UserProfile;
  onUpdateUser?: (updater: (prev: UserProfile) => UserProfile) => void;
}

interface PortalDefinition {
  id: string;
  tag: string;
  title: string;
  ctaLabel: string;
  to: string;
  accent: string;
  glowRgba: string;
  Illustration: ComponentType<{ className?: string; reducedMotion?: boolean }>;
}

const PORTALS: PortalDefinition[] = [
  {
    id: 'discover',
    tag: 'Discover',
    title: 'Discover Your Potential',
    ctaLabel: 'Take Assessment',
    to: '/assessment',
    accent: '#64F4C3',
    glowRgba: 'rgba(100, 244, 195, 0.28)',
    Illustration: DiscoverCrystalIllustration,
  },
  {
    id: 'explore',
    tag: 'Explore',
    title: 'Explore Skill Worlds',
    ctaLabel: 'Open World Map',
    to: '/worlds',
    accent: '#22D3EE',
    glowRgba: 'rgba(34, 211, 238, 0.28)',
    Illustration: ExploreWorldIllustration,
  },
  {
    id: 'create',
    tag: 'Create',
    title: 'Build Real Projects',
    ctaLabel: 'Enter Project Arena',
    to: '/projects',
    accent: '#8B5CF6',
    glowRgba: 'rgba(139, 92, 246, 0.30)',
    Illustration: CreateBlueprintIllustration,
  },
  {
    id: 'achieve',
    tag: 'Achieve',
    title: 'Showcase Your Skills',
    ctaLabel: 'View Skill Passport',
    to: '/passport',
    accent: '#FBBF24',
    glowRgba: 'rgba(251, 191, 36, 0.26)',
    Illustration: AchievePassportIllustration,
  },
];

export function LandingPage({ user }: LandingPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const { playClick, playHover, playPortal } = useSoundEngine();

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
      const explicitHome = Boolean((location.state as { explicitHome?: boolean } | null)?.explicitHome);
      const alreadyAutoRouted = window.sessionStorage.getItem('secondbell.auto_routed') === '1';
      if (user.created && !explicitHome && !alreadyAutoRouted) {
        window.sessionStorage.setItem('secondbell.auto_routed', '1');
        navigate('/dashboard', { replace: true });
      }
    } catch {
      // Ignore storage errors
    }
  }, [user.created, location.state, navigate]);

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  });

  // Subtle non-hijacking scroll parallax on hero typography & scroll cue
  const heroCopyY = useTransform(scrollYProgress, [0, 0.26], [0, -34]);
  const heroCopyOpacity = useTransform(scrollYProgress, [0, 0.24], [1, 0.18]);
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.08], [0.85, 0]);

  const primaryLabel = hasSavedProgress
    ? 'Continue Adventure'
    : user.onboardingState?.started
    ? 'Resume Character Setup'
    : 'Start Adventure';
  const primaryDestination = hasSavedProgress ? nextAction.to : '/character';

  // Staged cinematic entrance timings (0-1700ms on initial arrival, crisp for returning)
  const wordmarkDelay = isReturning ? 0.12 : 0.72;
  const taglineDelay = isReturning ? 0.2 : 0.94;
  const ctaDelay = isReturning ? 0.28 : 1.16;

  return (
    <div ref={pageRef} className="relative min-h-screen overflow-x-clip">
      {/* Reusable 6-layer animated horizon & starfield engine */}
      <CinematicBackground
        user={user}
        scrollYProgress={scrollYProgress}
        returningVisitor={isReturning}
      />

      {/* Soft atmospheric top wash ONLY on mobile/tablet portrait so copy remains legible above the horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[1] h-[58vh] bg-gradient-to-b from-[#040814]/82 via-[#040814]/45 to-transparent lg:hidden"
      />

      {/* ============================================================
          SECTION 1 — BORDERLESS, EDGE-TO-EDGE FULLSCREEN HERO
          Desktop: Left 45% typography / Right 55% open animated horizon
         ============================================================ */}
      <section
        id="hero"
        aria-label="SECOND BELL hero"
        className="relative z-10 flex min-h-[100svh] w-full items-start pt-24 pb-16 lg:items-center lg:pt-20 lg:pb-12"
      >
        <div className="mx-auto grid w-full max-w-[1400px] items-center px-5 sm:px-8 lg:grid-cols-[45fr_55fr]">
          {/* Left 45% — Pure unboxed typography over natural sky contrast */}
          <motion.div
            style={reducedMotion ? undefined : { y: heroCopyY, opacity: heroCopyOpacity }}
            className="pointer-events-auto relative z-10 max-w-[540px]"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: wordmarkDelay, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-[#64F4C3] sm:text-xs"
            >
              THE ADVENTURE OF LEARNING
            </motion.div>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: wordmarkDelay + 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-[family-name:var(--font-display)] font-extrabold tracking-[0.04em] leading-[0.98]"
              style={{ fontSize: 'clamp(2.55rem, 5vw, 4.35rem)' }}
            >
              <span className="sb-wordmark-metallic">SECOND</span>{' '}
              <span className="text-[#64F4C3] drop-shadow-[0_0_26px_rgba(100,244,195,0.28)]">
                BELL
              </span>
            </motion.h1>

            <motion.div
              initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: wordmarkDelay + 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3.5 h-[2px] w-24 origin-left bg-gradient-to-r from-[#64F4C3] via-[#22D3EE] to-transparent"
            />

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: taglineDelay, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 mb-0 font-[family-name:var(--font-display)] text-[1.45rem] font-semibold leading-[1.22] tracking-tight text-[#F8FAFC] sm:text-[1.85rem] lg:text-[2.05rem]"
            >
              Don&apos;t just learn skills.{' '}
              <span className="sb-gradient-text font-bold">Level up</span> through them.
            </motion.p>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: taglineDelay + 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 mb-0 max-w-[490px] text-[15px] leading-relaxed text-[#C6D1E6] sm:text-[17px]"
            >
              Discover your strengths, master technical skills and build your path towards
              internships.
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: ctaDelay, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              {/* Primary CTA: Mint-to-cyan surface, light sweep, animated arrow */}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate(primaryDestination);
                }}
                onMouseEnter={() => playHover()}
                className="group relative inline-flex shrink-0 items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap rounded-[14px] bg-gradient-to-r from-[#64F4C3] via-[#45E9C8] to-[#22D3EE] px-6 py-3.5 text-sm font-bold text-[#050A14] shadow-[0_12px_32px_-8px_rgba(100,244,195,0.58)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_38px_-6px_rgba(34,211,238,0.65)] active:translate-y-0 active:scale-[0.98] sm:px-7 sm:text-base"
              >
                {/* Light sweep highlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-24 bg-gradient-to-r from-transparent via-white/55 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[460%]"
                />
                <span className="relative z-10">{primaryLabel}</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              {/* Secondary CTA: Transparent + illuminated outline + compass */}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate('/worlds');
                }}
                onMouseEnter={() => playHover()}
                className="group inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[14px] border border-[#22D3EE]/55 bg-[#060C1C]/40 px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] backdrop-blur-sm transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-[#64F4C3] hover:bg-[#0D1A35]/60 hover:shadow-[0_0_26px_-6px_rgba(100,244,195,0.45)] active:translate-y-0 active:scale-[0.98] sm:text-base"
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
                  <span className="mx-2 text-[#A8B3CF]/40" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      navigate('/character');
                    }}
                    className="font-semibold text-[#64F4C3] underline-offset-4 hover:underline"
                  >
                    Customize Character
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Right 55% — Intentionally open atmospheric space framing Citadel, Floating Island & Explorer */}
          <div className="hidden lg:block" aria-hidden="true" />
        </div>

        {/* Gentle scroll cue at bottom edge */}
        <motion.a
          href="#choose-your-path"
          aria-label="Scroll to Choose Your Path"
          style={reducedMotion ? undefined : { opacity: scrollCueOpacity }}
          className="pointer-events-auto absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#A8B3CF]/85 uppercase transition-colors hover:text-[#64F4C3] lg:inline-flex"
        >
          <span>Choose Your Path</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </motion.a>
      </section>

      {/* ============================================================
          SECTION 2 — "CHOOSE YOUR PATH" INTERACTIVE PORTALS
          Four sculpted arched gateways with original illustrations
         ============================================================ */}
      <section
        id="choose-your-path"
        aria-labelledby="choose-path-heading"
        className="sb-below-fold relative z-10 scroll-mt-20 py-20 sm:py-28"
      >
        {/* Subtle open atmospheric gradient to ensure crisp legibility over stars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#050915]/78 to-[#050915]/88"
        />

        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-2xl text-center"
          >
            <h2
              id="choose-path-heading"
              className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl lg:text-[2.65rem]"
            >
              Choose Your Path
            </h2>
            <p className="mt-3 mb-0 text-base text-[#A8B3CF] sm:text-lg">
              Every journey begins with a choice.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PORTALS.map((portal, index) => {
              const { Illustration } = portal;
              return (
                <motion.button
                  key={portal.id}
                  type="button"
                  onClick={() => {
                    playPortal();
                    navigate(portal.to);
                  }}
                  onMouseEnter={() => playHover()}
                  initial={reducedMotion ? false : { opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: reducedMotion ? 0 : index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative flex flex-col items-center overflow-hidden rounded-t-[140px] rounded-b-[26px] border border-[#A8B3CF]/18 bg-gradient-to-b from-[#0E1733]/88 via-[#091024]/92 to-[#060B18]/96 px-5 pt-9 pb-6 text-center backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-[#64F4C3]/55 hover:shadow-[0_24px_52px_-16px_rgba(34,211,238,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
                >
                  {/* Top Archway Rim Illumination */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-[2px] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `linear-gradient(90deg, transparent 0%, ${portal.accent} 50%, transparent 100%)`,
                    }}
                  />

                  {/* Ambient Portal Halo behind Illustration */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-6 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full opacity-55 transition-opacity duration-300 group-hover:opacity-95"
                    style={{
                      background: `radial-gradient(circle, ${portal.glowRgba} 0%, transparent 68%)`,
                    }}
                  />

                  {/* Subtle Hover Energy Motes */}
                  {!reducedMotion && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-12 h-32 overflow-hidden">
                      <span
                        className="absolute bottom-2 left-[24%] h-1.5 w-1.5 rounded-full opacity-0 transition-all duration-500 group-hover:-translate-y-10 group-hover:opacity-90"
                        style={{ backgroundColor: portal.accent }}
                      />
                      <span
                        className="absolute bottom-4 right-[26%] h-1.5 w-1.5 rounded-full opacity-0 transition-all delay-75 duration-700 group-hover:-translate-y-12 group-hover:opacity-80"
                        style={{ backgroundColor: portal.accent }}
                      />
                      <span
                        className="absolute bottom-1 left-[54%] h-1 w-1 rounded-full opacity-0 transition-all delay-150 duration-500 group-hover:-translate-y-8 group-hover:opacity-75"
                        style={{ backgroundColor: '#F8FAFC' }}
                      />
                    </div>
                  )}

                  {/* Original Illustration */}
                  <div className="relative z-10 w-full max-w-[210px] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 group-hover:scale-[1.04]">
                    <Illustration className="h-44 w-full" reducedMotion={reducedMotion} />
                  </div>

                  {/* Portal Copy */}
                  <div className="relative z-10 mt-2 flex flex-1 flex-col items-center">
                    <span
                      className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em]"
                      style={{ color: portal.accent }}
                    >
                      {portal.tag}
                    </span>

                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#F8FAFC] transition-colors group-hover:text-white">
                      {portal.title}
                    </h3>

                    <div className="mt-auto pt-6">
                      <span
                        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-200 group-hover:shadow-[0_0_20px_-4px_rgba(100,244,195,0.45)]"
                        style={{
                          borderColor: `${portal.accent}55`,
                          backgroundColor: 'rgba(6, 12, 28, 0.72)',
                          color: '#F8FAFC',
                        }}
                      >
                        <span>{portal.ctaLabel}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                          style={{ color: portal.accent }}
                        />
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3 — SHORT EDITORIAL ABOUT SECTION
         ============================================================ */}
      <section
        id="about"
        aria-label="About SECOND BELL"
        className="sb-below-fold relative z-10 border-t border-[#A8B3CF]/12 bg-[#050915]/90 py-20 backdrop-blur-sm sm:py-24"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.78fr_1.22fr]"
        >
          <div className="flex justify-center">
            <EditorialAstrolabeIllustration className="h-48 w-full max-w-[280px] sm:h-56" />
          </div>

          <div className="space-y-6 text-center lg:text-left">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-[#64F4C3]">
              About SECOND BELL
            </div>

            <p className="m-0 text-base leading-[1.75] text-[#CBD5E1] sm:text-lg">
              SECOND BELL helps college students turn uncertainty into a structured learning
              journey. Through personalised skill assessments, interactive quests and practical
              projects, students can discover what they need to learn and demonstrate what they
              can build.
            </p>

            <div className="flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  navigate('/about');
                }}
                onMouseEnter={() => playHover()}
                className="group inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[13px] border border-[#22D3EE]/50 bg-[#0D1730]/80 px-5 py-3 text-sm font-semibold text-[#F8FAFC] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#64F4C3] hover:bg-[#132145] hover:shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)] active:scale-[0.98]"
              >
                <span>Learn More About SECOND BELL</span>
                <ArrowRight className="h-4 w-4 text-[#64F4C3] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
