import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Lock,
  RotateCcw,
  Shield,
  Shuffle,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  getEarnedXp,
  getNextEligibleQuest,
  getPlayerRank,
  getRoute,
  levelsById,
  roles,
  worlds,
} from '../../data/loadCurriculum';
import {
  ACCESSORY_OPTIONS,
  BACKPACK_OPTIONS,
  BODY_STYLES,
  CHARACTER_ARCHETYPES,
  DEFAULT_PROFILE,
  DEPARTMENTS,
  EYE_COLOURS,
  EYE_STYLES,
  FACE_SHAPES,
  GLASSES_OPTIONS,
  HAIR_COLOURS,
  HAIRSTYLES,
  HEADPHONES_OPTIONS,
  OUTFIT_COLOURS,
  OUTFIT_STYLES,
  SHOE_STYLES,
  SKIN_TONES,
  WARDROBE_CATALOG,
  YEARS_OF_STUDY,
} from '../../hooks/useUserProfile';
import type { UserProfile } from '../../types/curriculum';
import { CharacterPortrait } from '../artwork/CharacterPortrait';
import { Button } from '../ui/Button';
import { useToast } from '../ui/ToastProvider';

interface CharacterStudioPageProps {
  user: UserProfile;
  onSaveProfile: (next: UserProfile) => void;
}

const CAREER_DESCRIPTIONS: Record<string, string> = {
  'Web developer':
    'Build interactive web apps, APIs, databases, and full-stack course trackers.',
  'AI/ML engineer':
    'Train, evaluate, and validate machine learning models on real datasets.',
  'Embedded developer':
    'Write low-level C, inspect registers/memory, and build deterministic firmware.',
  'Cloud engineer':
    'Deploy reliable services, automate pipelines, and monitor distributed systems.',
  'Software developer':
    'Master data structures, algorithms, testing, and clean modular architecture.',
  'Defensive security analyst':
    'Triage logs, harden authentication, and build incident response playbooks.',
};

const STEPS = [
  { id: 1, label: '01 Identity' },
  { id: 2, label: '02 Archetype' },
  { id: 3, label: '03 Customise' },
  { id: 4, label: '04 Career' },
  { id: 5, label: '05 Confirm' },
] as const;

type RightTab = 'body' | 'style' | 'gear' | 'wardrobe';

export function CharacterStudioPage({
  user,
  onSaveProfile,
}: CharacterStudioPageProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState<number>(1);
  const [rightTab, setRightTab] = useState<RightTab>('body');
  const [pulseKey, setPulseKey] = useState<number>(0);

  const [draft, setDraft] = useState<UserProfile>({ ...user });
  const [nameInput, setNameInput] = useState<string>(user.created ? user.name : '');
  const [nameError, setNameError] = useState<string>('');

  const triggerSelectionPulse = () => setPulseKey((k) => k + 1);

  const updateAppearance = (patch: Partial<UserProfile>, pulse = false) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    if (pulse) triggerSelectionPulse();
  };

  const handleSelectArchetype = (archIdx: number) => {
    const arch = CHARACTER_ARCHETYPES[archIdx];
    if (!arch) return;
    setDraft((prev) => ({
      ...prev,
      ...arch.preset,
    }));
    triggerSelectionPulse();
  };

  const handleRandomise = () => {
    const pick = <T,>(arr: readonly T[]) => Math.floor(Math.random() * arr.length);
    const typeIdx = pick(CHARACTER_ARCHETYPES);
    setDraft((prev) => ({
      ...prev,
      type: typeIdx,
      bodyStyle: pick(BODY_STYLES),
      skin: pick(SKIN_TONES),
      faceShape: pick(FACE_SHAPES),
      eyeStyle: pick(EYE_STYLES),
      eyeColour: pick(EYE_COLOURS),
      style: pick(HAIRSTYLES),
      hair: pick(HAIR_COLOURS),
      outfitStyle: pick(OUTFIT_STYLES),
      coat: pick(OUTFIT_COLOURS),
      shoeStyle: pick(SHOE_STYLES),
      glasses: pick(GLASSES_OPTIONS),
      headphones: pick(HEADPHONES_OPTIONS),
      backpack: pick(BACKPACK_OPTIONS),
      accessory: pick(ACCESSORY_OPTIONS),
    }));
    triggerSelectionPulse();
  };

  const handleResetAppearance = () => {
    setDraft((prev) => ({
      ...prev,
      type: DEFAULT_PROFILE.type,
      bodyStyle: DEFAULT_PROFILE.bodyStyle,
      skin: DEFAULT_PROFILE.skin,
      faceShape: DEFAULT_PROFILE.faceShape,
      eyeStyle: DEFAULT_PROFILE.eyeStyle,
      eyeColour: DEFAULT_PROFILE.eyeColour,
      hair: DEFAULT_PROFILE.hair,
      style: DEFAULT_PROFILE.style,
      outfitStyle: DEFAULT_PROFILE.outfitStyle,
      coat: DEFAULT_PROFILE.coat,
      shoeStyle: DEFAULT_PROFILE.shoeStyle,
      glasses: DEFAULT_PROFILE.glasses,
      headphones: DEFAULT_PROFILE.headphones,
      backpack: DEFAULT_PROFILE.backpack,
      accessory: DEFAULT_PROFILE.accessory,
    }));
    triggerSelectionPulse();
  };

  const validateAndGoToStep = (targetStep: number) => {
    if (targetStep === 5) {
      const trimmed = nameInput.trim();
      if (!trimmed) {
        setNameError('Enter a player name (1–24 characters) before confirming.');
        setStep(1);
        return;
      }
    }
    setStep(targetStep);
  };

  const persistDraftAndGo = (destination: string, customTitle?: string) => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Enter a player name (1–24 characters).');
      setStep(1);
      return;
    }

    const finalProfile: UserProfile = {
      ...draft,
      name: trimmed.slice(0, 24),
      nickname: draft.nickname.trim().slice(0, 18),
      created: true,
    };

    onSaveProfile(finalProfile);
    showToast(
      customTitle ?? (draft.created ? 'Character profile updated' : 'Explorer ready!'),
      `${finalProfile.name} · ${CHARACTER_ARCHETYPES[finalProfile.type]?.name}`,
      'success'
    );
    navigate(destination);
  };

  const currentArchetype =
    CHARACTER_ARCHETYPES[draft.type] ?? CHARACTER_ARCHETYPES[0];
  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);
  const recommendedQuestId = getNextEligibleQuest(draft);
  const recommendedQuest = levelsById[recommendedQuestId] ?? levelsById.P1;

  const getRelevantWorldsForRole = (roleName: string) => {
    const seq = getRoute(roleName).sequence;
    return worlds
      .filter((w) => w.levelIds.some((id) => seq.includes(id)))
      .map((w) => w.name);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
            Character Creation Studio
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
            Shape Your Explorer &amp; Career Path
          </h1>
        </div>

        {/* Step Navigation */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Creation steps">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={step === s.id}
              onClick={() => validateAndGoToStep(s.id)}
              className={`whitespace-nowrap rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                step === s.id
                  ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
                  : 'border-[#A8B3CF]/18 bg-[#0B1222] text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3-Column Studio Grid (or Step 5 Confirmation View) */}
      {step === 5 ? (
        <section className="mx-auto max-w-4xl">
          <div className="sb-card sb-glow-border grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            {/* Character Stage Preview */}
            <div className="relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-[20px] border border-[#64F4C3]/25 bg-[radial-gradient(circle_at_50%_38%,#1D2852_0%,#0B1222_64%,#060A14_100%)] p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 bottom-10 h-12 rounded-full bg-[#64F4C3]/20 blur-xl"
              />
              <motion.div
                initial={user.preferences.reducedMotion ? false : { scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[215px]"
              >
                <CharacterPortrait
                  profile={draft}
                  className="w-full"
                  label="Final explorer preview"
                />
              </motion.div>
              <div className="mt-2 h-2.5 w-44 rounded-full border border-[#64F4C3]/45 bg-gradient-to-r from-[#22D3EE]/30 via-[#64F4C3]/45 to-[#8B5CF6]/30 shadow-[0_0_24px_rgba(100,244,195,0.35)]" />
              <span className="mt-3 font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
                {currentArchetype.name}
              </span>
            </div>

            {/* Confirmation Profile & Guided Onboarding Actions */}
            <div className="space-y-5">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#64F4C3]">
                  Step 05 · Explorer Profile Ready
                </span>
                <h2 className="mt-1 text-3xl font-bold text-[#F8FAFC]">
                  {nameInput.trim() || 'Explorer'}
                  {draft.nickname.trim() && (
                    <span className="ml-2 text-lg font-medium text-[#22D3EE]">
                      “{draft.nickname.trim()}”
                    </span>
                  )}
                </h2>
                <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                  {draft.department} · {draft.yearOfStudy}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="sb-surface p-3.5">
                  <div className="font-mono text-[#A8B3CF]">ARCHETYPE</div>
                  <div className="mt-1 font-semibold text-[#F8FAFC]">
                    {currentArchetype.shortName}
                  </div>
                </div>
                <div className="sb-surface p-3.5">
                  <div className="font-mono text-[#A8B3CF]">CAREER PATH</div>
                  <div className="mt-1 font-semibold text-[#64F4C3]">
                    {draft.exploringBeforeDeciding
                      ? 'Exploring Skills First'
                      : draft.role}
                  </div>
                </div>
                <div className="sb-surface p-3.5">
                  <div className="font-mono text-[#A8B3CF]">STARTING LEVEL</div>
                  <div className="mt-1 font-mono font-bold tabular-nums text-[#F8FAFC]">
                    Level {user.created ? rank.level : 1} · {user.created ? earnedXp : 0} XP
                  </div>
                </div>
                <div className="sb-surface p-3.5">
                  <div className="font-mono text-[#A8B3CF]">NEXT QUEST</div>
                  <div className="mt-1 truncate font-semibold text-[#22D3EE]">
                    {recommendedQuest.id}: {recommendedQuest.title}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#22D3EE]/25 bg-[#0D162B] p-4 text-xs">
                <div className="font-mono font-semibold uppercase tracking-wider text-[#22D3EE]">
                  Recommended Starting Path
                </div>
                <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
                  Take the quick diagnostic to surface your strongest areas and skill gaps, or jump straight into{' '}
                  <strong className="text-[#F8FAFC]">
                    {recommendedQuest.id}: {recommendedQuest.title}
                  </strong>.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() =>
                    persistDraftAndGo(
                      (user.diagnosticHistory?.length ?? 0) === 0 ? '/assessment' : '/dashboard'
                    )
                  }
                >
                  <UserCheck className="h-4 w-4" />
                  <span>
                    {(user.diagnosticHistory?.length ?? 0) === 0
                      ? 'Save & Take Skill Assessment'
                      : 'Save & Open Dashboard'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => persistDraftAndGo(`/quest/${recommendedQuest.id}`)}
                >
                  <span>Start {recommendedQuest.id} Quest</span>
                </Button>
                <Button variant="ghost" size="lg" onClick={() => setStep(3)}>
                  Edit Look
                </Button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.05fr_1fr_1.1fr] lg:grid-cols-2">
          {/* LEFT PANEL: Identity, Archetype & Career Selection */}
          <div className="sb-card flex flex-col justify-between space-y-5 p-5 sm:p-6">
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
                    Step 01 · Player Identity
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                    Who is entering the realm?
                  </h2>
                </div>

                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Player name <span className="text-[#64F4C3]">*</span>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={nameInput}
                    placeholder="Enter handle (1–24 characters)"
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    className="mt-1.5 w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </label>
                {nameError && (
                  <p className="m-0 text-xs text-[#FBBF24]" role="alert">
                    {nameError}
                  </p>
                )}

                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Optional nickname / callsign
                  <input
                    type="text"
                    maxLength={18}
                    value={draft.nickname}
                    placeholder="e.g., NightOwl, BitWizard"
                    onChange={(e) => updateAppearance({ nickname: e.target.value })}
                    className="mt-1.5 w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  />
                </label>

                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Engineering or computing department
                  <select
                    value={draft.department}
                    onChange={(e) => updateAppearance({ department: e.target.value })}
                    className="mt-1.5 w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Year of study
                  <select
                    value={draft.yearOfStudy}
                    onChange={(e) => updateAppearance({ yearOfStudy: e.target.value })}
                    className="mt-1.5 w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  >
                    {YEARS_OF_STUDY.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Target career path
                  <select
                    value={draft.exploringBeforeDeciding ? '__explore__' : draft.role}
                    onChange={(e) => {
                      if (e.target.value === '__explore__') {
                        updateAppearance({ exploringBeforeDeciding: true });
                      } else {
                        updateAppearance({
                          exploringBeforeDeciding: false,
                          role: e.target.value,
                        });
                      }
                    }}
                    className="mt-1.5 w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                    <option value="__explore__">Explore skills before deciding</option>
                  </select>
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                    Step 02 · Archetype Selection
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                    Choose your class aesthetic
                  </h2>
                </div>

                <div className="space-y-3">
                  {CHARACTER_ARCHETYPES.map((arch) => {
                    const active = draft.type === arch.id;
                    return (
                      <button
                        key={arch.id}
                        type="button"
                        onClick={() => handleSelectArchetype(arch.id)}
                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? 'sb-glow-border bg-[#17223B]'
                            : 'border-[#A8B3CF]/20 bg-[#080D1A]/60 hover:border-[#22D3EE]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold tracking-wider text-[#64F4C3]">
                            {arch.name}
                          </span>
                          {active && <CheckCircle2 className="h-4 w-4 text-[#64F4C3]" />}
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#F8FAFC]">
                          {arch.tagline}
                        </p>
                        <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                          {arch.visualDesc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/60 p-3 text-xs text-[#A8B3CF]">
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
                  <span>
                    Archetypes are purely cosmetic and never change academic difficulty,
                    lesson locks, or XP rewards.
                  </span>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
                    Step 03 · Fine-Tuning
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                    Live Appearance Studio
                  </h2>
                  <p className="mt-1 text-xs text-[#A8B3CF]">
                    Use the controls on the right to adjust all 14 visual traits, or jump
                    back to switch your archetype preset anytime.
                  </p>
                </div>

                <div className="sb-surface space-y-2 p-4 text-xs">
                  <div className="font-mono text-[#22D3EE]">CURRENT LOADOUT</div>
                  <p className="m-0 text-[#F8FAFC]">
                    {BODY_STYLES[draft.bodyStyle]} · {SKIN_TONES[draft.skin]} ·{' '}
                    {HAIRSTYLES[draft.style]} ({HAIR_COLOURS[draft.hair]})
                  </p>
                  <p className="m-0 text-[#A8B3CF]">
                    {OUTFIT_STYLES[draft.outfitStyle]} in {OUTFIT_COLOURS[draft.coat]} ·{' '}
                    {SHOE_STYLES[draft.shoeStyle]}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setStep(2)}
                >
                  Switch Archetype Preset
                </Button>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
                    Step 04 · Career Selection
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                    Choose your destination
                  </h2>
                </div>

                <div className="max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
                  {roles.map((roleName) => {
                    const active = !draft.exploringBeforeDeciding && draft.role === roleName;
                    const worldNames = getRelevantWorldsForRole(roleName);
                    return (
                      <button
                        key={roleName}
                        type="button"
                        onClick={() =>
                          updateAppearance({
                            role: roleName,
                            exploringBeforeDeciding: false,
                          })
                        }
                        className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#64F4C3] bg-[#17223B]'
                            : 'border-[#A8B3CF]/20 bg-[#080D1A]/60 hover:border-[#22D3EE]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#F8FAFC]">
                            {roleName}
                          </span>
                          {active && <CheckCircle2 className="h-4 w-4 text-[#64F4C3]" />}
                        </div>
                        <p className="mt-1 mb-1.5 text-xs text-[#A8B3CF]">
                          {CAREER_DESCRIPTIONS[roleName]}
                        </p>
                        <div className="font-mono text-[10px] text-[#22D3EE]">
                          Worlds: {worldNames.join(' · ')}
                        </div>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() =>
                      updateAppearance({ exploringBeforeDeciding: true })
                    }
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                      draft.exploringBeforeDeciding
                        ? 'border-[#FBBF24] bg-[#17223B]'
                        : 'border-[#A8B3CF]/20 bg-[#080D1A]/60 hover:border-[#FBBF24]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F8FAFC]">
                        <Compass className="h-4 w-4 text-[#FBBF24]" />
                        Explore skills before deciding
                      </span>
                      {draft.exploringBeforeDeciding && (
                        <CheckCircle2 className="h-4 w-4 text-[#FBBF24]" />
                      )}
                    </div>
                    <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                      Start in Programming Forest and browse all six worlds freely before
                      locking in a career path.
                    </p>
                  </button>
                </div>
              </div>
            )}

            <div className="border-t border-[#A8B3CF]/15 pt-3 text-xs text-[#A8B3CF]">
              Progress & appearance persist locally in browser storage. Change roles or
              appearance anytime.
            </div>
          </div>

          {/* CENTRE: Interactive Live Character Stage */}
          <div className="sb-card relative flex min-h-[450px] flex-col items-center justify-between overflow-hidden border-[#22D3EE]/25 bg-[radial-gradient(circle_at_50%_36%,#1E2753_0%,#0B1222_62%,#060A14_100%)] p-6">
            {/* Orbital stage rings */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 360"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            >
              <circle cx="180" cy="175" r="118" fill="none" stroke="#64F4C3" strokeOpacity="0.2" strokeDasharray="4 8" />
              <circle cx="180" cy="175" r="146" fill="none" stroke="#22D3EE" strokeOpacity="0.14" />
            </svg>

            <div className="relative z-10 flex w-full items-center justify-between text-xs font-mono">
              <span className="font-semibold tracking-wider text-[#22D3EE]">
                {currentArchetype.name}
              </span>
              <span className="tabular-nums text-[#FBBF24]">
                LV.{user.created ? rank.level : 1}
              </span>
            </div>

            {/* Live SVG Explorer on Glowing Pedestal */}
            <div className="relative z-10 my-4 flex flex-col items-center">
              <motion.div
                key={pulseKey}
                initial={user.preferences.reducedMotion ? false : { scale: 0.96, opacity: 0.85 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="sb-float-slow w-[225px] sm:w-[255px]"
              >
                <CharacterPortrait
                  profile={draft}
                  className="w-full drop-shadow-[0_18px_28px_rgba(6,10,20,0.9)]"
                  label="Live customisable explorer"
                />
              </motion.div>
              <div className="relative -mt-3 h-4 w-52 rounded-full border border-[#64F4C3]/50 bg-gradient-to-r from-[#8B5CF6]/30 via-[#22D3EE]/45 to-[#64F4C3]/35 shadow-[0_0_28px_rgba(100,244,195,0.4)]" />
              <div className="mt-1 h-2 w-36 rounded-full bg-[#22D3EE]/20 blur-md" />
            </div>

            {/* Quick Stage Actions */}
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
              <Button variant="secondary" size="sm" onClick={handleRandomise}>
                <Shuffle className="h-3.5 w-3.5 text-[#22D3EE]" />
                Randomise Look
              </Button>
              <Button variant="ghost" size="sm" onClick={handleResetAppearance}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </div>

          {/* RIGHT PANEL: 14-Trait Appearance Customisation + Wardrobe */}
          <div className="sb-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-2 xl:col-span-1">
            <div>
              <div className="mb-4 flex flex-wrap gap-1.5 border-b border-[#A8B3CF]/15 pb-3">
                {(
                  [
                    ['body', 'Face & Body'],
                    ['style', 'Hair & Outfit'],
                    ['gear', 'Gear & Pack'],
                    ['wardrobe', 'Wardrobe'],
                  ] as const
                ).map(([tabId, tabLabel]) => (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setRightTab(tabId)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      rightTab === tabId
                        ? 'bg-[#64F4C3] text-[#080D1A]'
                        : 'bg-[#17223B] text-[#A8B3CF] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {tabLabel}
                  </button>
                ))}
              </div>

              {rightTab === 'body' && (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Body style
                    <select
                      value={draft.bodyStyle}
                      onChange={(e) => updateAppearance({ bodyStyle: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {BODY_STYLES.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Skin tone
                    <select
                      value={draft.skin}
                      onChange={(e) => updateAppearance({ skin: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {SKIN_TONES.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Face shape
                    <select
                      value={draft.faceShape}
                      onChange={(e) => updateAppearance({ faceShape: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {FACE_SHAPES.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Eye style
                    <select
                      value={draft.eyeStyle}
                      onChange={(e) => updateAppearance({ eyeStyle: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {EYE_STYLES.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF] sm:col-span-2">
                    Eye colour
                    <select
                      value={draft.eyeColour}
                      onChange={(e) => updateAppearance({ eyeColour: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {EYE_COLOURS.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {rightTab === 'style' && (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Hairstyle
                    <select
                      value={draft.style}
                      onChange={(e) => updateAppearance({ style: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {HAIRSTYLES.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Hair colour
                    <select
                      value={draft.hair}
                      onChange={(e) => updateAppearance({ hair: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {HAIR_COLOURS.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Outfit style
                    <select
                      value={draft.outfitStyle}
                      onChange={(e) => updateAppearance({ outfitStyle: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {OUTFIT_STYLES.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Outfit colour
                    <select
                      value={draft.coat}
                      onChange={(e) => updateAppearance({ coat: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {OUTFIT_COLOURS.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF] sm:col-span-2">
                    Shoes
                    <select
                      value={draft.shoeStyle}
                      onChange={(e) => updateAppearance({ shoeStyle: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {SHOE_STYLES.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {rightTab === 'gear' && (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Glasses
                    <select
                      value={draft.glasses}
                      onChange={(e) => updateAppearance({ glasses: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {GLASSES_OPTIONS.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Headphones
                    <select
                      value={draft.headphones}
                      onChange={(e) => updateAppearance({ headphones: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {HEADPHONES_OPTIONS.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Backpack / Cape
                    <select
                      value={draft.backpack}
                      onChange={(e) => updateAppearance({ backpack: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {BACKPACK_OPTIONS.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-medium text-[#A8B3CF]">
                    Special accessory
                    <select
                      value={draft.accessory}
                      onChange={(e) => updateAppearance({ accessory: Number(e.target.value) }, true)}
                      className="mt-1 w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-sm text-[#F8FAFC]"
                    >
                      {ACCESSORY_OPTIONS.map((opt, idx) => (
                        <option key={opt} value={idx}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {rightTab === 'wardrobe' && (
                <div className="space-y-2.5">
                  <div className="text-xs text-[#A8B3CF]">
                    Future cosmetic rewards unlock as you clear quests, bosses, and
                    capstone drafts.
                  </div>
                  {WARDROBE_CATALOG.map((item) => {
                    const unlocked = draft.wardrobeUnlocked.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/70 p-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[#F8FAFC]">{item.name}</div>
                          <div className="mt-0.5 text-[#A8B3CF]">{item.unlockHint}</div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            unlocked
                              ? 'bg-[#64F4C3]/15 text-[#64F4C3]'
                              : 'bg-[#17223B] text-[#A8B3CF]'
                          }`}
                        >
                          {unlocked ? (
                            <>
                              <Sparkles className="h-3 w-3" /> Unlocked
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3" /> Locked
                            </>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-[#A8B3CF]/15 pt-4 text-xs text-[#A8B3CF]">
              All customisation changes update the live explorer immediately.
            </div>
          </div>
        </div>
      )}

      {/* Bottom Step Navigation & Confirmation Bar */}
      {step < 5 && (
        <div className="sb-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous Step
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {step < 4 ? (
              <Button
                variant="secondary"
                onClick={() => validateAndGoToStep(step + 1)}
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : null}

            <Button
              variant="primary"
              onClick={() => validateAndGoToStep(5)}
            >
              Review & Confirm Character
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
