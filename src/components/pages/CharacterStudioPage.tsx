import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  RotateCcw,
  Save,
  Shield,
  Shuffle,
  Sparkles,
  Target,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAREER_ROLE_BLUEPRINTS } from '../../data/diagnosticBank';
import {
  getEarnedXp,
  getNextEligibleQuest,
  getPlayerRank,
  getRoute,
  getWorldIndexForLevel,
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
  LEARNING_STYLES,
  OUTFIT_COLOURS,
  OUTFIT_STYLES,
  SHOE_STYLES,
  SKIN_TONES,
  WARDROBE_CATALOG,
  YEARS_OF_STUDY,
} from '../../hooks/useUserProfile';
import type { UserProfile } from '../../types/curriculum';
import { useSoundEngine } from '../../utils/soundEngine';
import { BellLogo } from '../artwork/BellLogo';
import {
  CharacterPortrait,
  type CharacterAnimationState,
  type CharacterCameraFocus,
  type CharacterPose,
} from '../artwork/CharacterPortrait';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { RoleIllustration } from '../artwork/RoleIllustration';
import {
  CharacterChamberBackdrop,
  CharacterChamberStage,
} from '../character/CharacterChamberStage';
import {
  CharacterCustomiseDeck,
  type CustomiseCategory,
} from '../character/CharacterCustomiseDeck';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import { useToast } from '../ui/ToastProvider';

interface CharacterStudioPageProps {
  user: UserProfile;
  onSaveProfile: (next: UserProfile) => void;
}

const STUDIO_STEPS = [
  { id: 1, num: '01', label: 'Character' },
  { id: 2, num: '02', label: 'Appearance' },
  { id: 3, num: '03', label: 'Identity' },
  { id: 4, num: '04', label: 'Career' },
  { id: 5, num: '05', label: 'Confirmation' },
] as const;

export function CharacterStudioPage({ user, onSaveProfile }: CharacterStudioPageProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { authReady } = useLearningJourney();
  const { soundEnabled, toggleSound, playClick, playSelect, playReveal, playUnlock } =
    useSoundEngine();

  const reducedMotion = user.preferences.reducedMotion;
  const isReturningEdit = user.created;

  // Step 1..5 or 'nova_welcome' after Step 5 confirmation
  const [step, setStep] = useState<number>(() => {
    if (isReturningEdit) return 2;
    if (user.onboardingState?.started) {
      return Math.max(1, Math.min(5, user.onboardingState.currentStep || 1));
    }
    return 1;
  });
  const [showNovaWelcome, setShowNovaWelcome] = useState<boolean>(false);

  // Separate draft & undo stack until student confirms/saves; auto-saved for paused onboarding
  const [draft, setDraft] = useState<UserProfile>(() => ({ ...user }));
  const [undoStack, setUndoStack] = useState<UserProfile[]>([]);
  const [nameInput, setNameInput] = useState<string>(() => {
    if (user.created) return user.name;
    if (user.onboardingState?.started && user.name && user.name !== 'Explorer') return user.name;
    return '';
  });
  const [nameError, setNameError] = useState<string>('');
  const hasLocalEditsRef = useRef<boolean>(false);
  const hydratedAccountKeyRef = useRef<string>('');

  // Sync draft when remote profile restores (without clobbering active edits)
  useEffect(() => {
    if (!authReady) return;
    const accountKey = `${user.uid || 'guest'}:${user.created ? '1' : '0'}:${user.updatedAt || ''}`;
    if (hydratedAccountKeyRef.current === accountKey) return;
    hydratedAccountKeyRef.current = accountKey;
    if (hasLocalEditsRef.current && !user.created) return;

    setDraft({ ...user });
    setUndoStack([]);
    setNameInput(
      user.created
        ? user.name
        : user.onboardingState?.started && user.name && user.name !== 'Explorer'
        ? user.name
        : ''
    );
    setStep(
      user.created
        ? 2
        : user.onboardingState?.started
        ? Math.max(1, Math.min(5, user.onboardingState.currentStep || 1))
        : 1
    );
  }, [authReady, user]);

  // Studio camera, pose, animation & wardrobe preview state
  const [activeCategory, setActiveCategory] = useState<CustomiseCategory>('base');
  const [wardrobeFilter, setWardrobeFilter] = useState<'all' | 'owned' | 'locked' | 'favourites'>('all');
  const [previewLockedId, setPreviewLockedId] = useState<string | null>(null);
  const [cameraFocus, setCameraFocus] = useState<CharacterCameraFocus>('full');
  const [zoom, setZoom] = useState<number>(1);
  const [pose, setPose] = useState<CharacterPose>('front');
  const [animationState, setAnimationState] = useState<CharacterAnimationState>('idle');
  const [pulseKey, setPulseKey] = useState<number>(0);
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(true);

  const currentArchetype =
    CHARACTER_ARCHETYPES[draft.type] ?? CHARACTER_ARCHETYPES[0];
  const chamberAccent = currentArchetype.accent;

  const pushUndoAndSet = useCallback(
    (updater: (prev: UserProfile) => UserProfile) => {
      hasLocalEditsRef.current = true;
      setDraft((prev) => {
        setUndoStack((stack) => [...stack.slice(-19), prev]);
        return updater(prev);
      });
    },
    []
  );

  const updateAppearance = useCallback(
    (patch: Partial<UserProfile>, focus?: CharacterCameraFocus) => {
      playSelect();
      setPreviewLockedId(null);
      pushUndoAndSet((prev) => ({ ...prev, ...patch }));
      if (focus) setCameraFocus(focus);
      setPulseKey((k) => k + 1);
    },
    [playSelect, pushUndoAndSet]
  );

  const handleSelectArchetype = useCallback(
    (archIdx: number) => {
      const arch = CHARACTER_ARCHETYPES[archIdx];
      if (!arch) return;
      playSelect();
      setPreviewLockedId(null);
      pushUndoAndSet((prev) => ({
        ...prev,
        ...arch.preset,
      }));
      setCameraFocus('full');
      setPulseKey((k) => k + 1);
    },
    [playSelect, pushUndoAndSet]
  );

  const handleCycleArchetype = useCallback(
    (dir: -1 | 1) => {
      const total = CHARACTER_ARCHETYPES.length;
      const nextIdx = (draft.type + dir + total) % total;
      handleSelectArchetype(nextIdx);
    },
    [draft.type, handleSelectArchetype]
  );

  // Keyboard navigation for Step 1 Archetype switching
  useEffect(() => {
    if (step !== 1 || showNovaWelcome) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleCycleArchetype(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleCycleArchetype(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, showNovaWelcome, handleCycleArchetype]);

  // Camera framing returns to full view when leaving Appearance step
  useEffect(() => {
    if (step !== 2) {
      setCameraFocus('full');
      setZoom(1);
      setPreviewLockedId(null);
    }
    if (step === 5 && !showNovaWelcome) {
      setAnimationState('levelUp');
      playReveal();
    } else if (step !== 4) {
      setAnimationState('idle');
    }
  }, [step, showNovaWelcome, playReveal]);

  // Debounced auto-save for incomplete onboarding (Steps 1–5) once authReady has hydrated
  useEffect(() => {
    if (!authReady || isReturningEdit || showNovaWelcome || !hasLocalEditsRef.current) return;
    const timer = window.setTimeout(() => {
      const trimmedName = nameInput.trim();
      const savedChoice = user.onboardingState?.novaWelcomeChoice;
      onSaveProfile({
        ...draft,
        name: trimmedName ? trimmedName.slice(0, 24) : draft.name,
        created: false,
        onboardingState: {
          started: true,
          currentStep: Math.max(1, Math.min(5, step)),
          novaWelcomeSeen: false,
          ...(savedChoice ? { novaWelcomeChoice: savedChoice } : {}),
          updatedAt: new Date().toISOString(),
        },
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    authReady,
    draft,
    step,
    nameInput,
    isReturningEdit,
    showNovaWelcome,
    onSaveProfile,
    user.onboardingState?.novaWelcomeChoice,
  ]);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    playClick();
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setDraft(previous);
    setPulseKey((k) => k + 1);
  };

  const handleRandomise = () => {
    playSelect();
    setPreviewLockedId(null);
    const pick = <T,>(arr: readonly T[]) => Math.floor(Math.random() * arr.length);
    const typeIdx = pick(CHARACTER_ARCHETYPES);
    pushUndoAndSet((prev) => ({
      ...prev,
      type: typeIdx,
      bodyStyle: pick(BODY_STYLES),
      skin: pick(SKIN_TONES),
      faceShape: pick(FACE_SHAPES),
      eyeStyle: pick(EYE_STYLES),
      eyeColour: pick(EYE_COLOURS),
      eyebrowStyle: Math.floor(Math.random() * 4),
      expression: Math.floor(Math.random() * 4),
      facialHair: Math.random() < 0.28 ? Math.floor(Math.random() * 4) : 0,
      style: pick(HAIRSTYLES),
      hair: pick(HAIR_COLOURS),
      outfitStyle: pick(OUTFIT_STYLES),
      coat: pick(OUTFIT_COLOURS),
      secondaryColor: pick(OUTFIT_COLOURS),
      shoeColor: pick(OUTFIT_COLOURS),
      glowColor: pick(OUTFIT_COLOURS),
      shoeStyle: pick(SHOE_STYLES),
      glasses: Math.random() < 0.35 ? pick(GLASSES_OPTIONS) : 0,
      headphones: Math.random() < 0.45 ? 1 + Math.floor(Math.random() * 2) : 0,
      hat: Math.random() < 0.25 ? 1 + Math.floor(Math.random() * 2) : 0,
      backpack: pick(BACKPACK_OPTIONS),
      watch: Math.random() < 0.6 ? 1 + Math.floor(Math.random() * 2) : 0,
      cape: Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 2) : 0,
      companion: Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 2) : 0,
      holoDisplay: Math.random() < 0.35 ? 1 + Math.floor(Math.random() * 2) : 0,
      accessory: pick(ACCESSORY_OPTIONS),
    }));
    setPulseKey((k) => k + 1);
  };

  const handleResetAppearance = () => {
    playClick();
    setPreviewLockedId(null);
    // Reset appearance ONLY — never touch XP, scores, diagnostics, or learning progress!
    pushUndoAndSet((prev) => ({
      ...prev,
      type: DEFAULT_PROFILE.type,
      bodyStyle: DEFAULT_PROFILE.bodyStyle,
      skin: DEFAULT_PROFILE.skin,
      faceShape: DEFAULT_PROFILE.faceShape,
      eyeStyle: DEFAULT_PROFILE.eyeStyle,
      eyeColour: DEFAULT_PROFILE.eyeColour,
      eyebrowStyle: DEFAULT_PROFILE.eyebrowStyle,
      expression: DEFAULT_PROFILE.expression,
      facialHair: DEFAULT_PROFILE.facialHair,
      hair: DEFAULT_PROFILE.hair,
      style: DEFAULT_PROFILE.style,
      outfitStyle: DEFAULT_PROFILE.outfitStyle,
      coat: DEFAULT_PROFILE.coat,
      secondaryColor: DEFAULT_PROFILE.secondaryColor,
      shoeColor: DEFAULT_PROFILE.shoeColor,
      glowColor: DEFAULT_PROFILE.glowColor,
      shoeStyle: DEFAULT_PROFILE.shoeStyle,
      glasses: DEFAULT_PROFILE.glasses,
      headphones: DEFAULT_PROFILE.headphones,
      hat: DEFAULT_PROFILE.hat,
      backpack: DEFAULT_PROFILE.backpack,
      watch: DEFAULT_PROFILE.watch,
      cape: DEFAULT_PROFILE.cape,
      companion: DEFAULT_PROFILE.companion,
      holoDisplay: DEFAULT_PROFILE.holoDisplay,
      achievementPin: DEFAULT_PROFILE.achievementPin,
      accessory: DEFAULT_PROFILE.accessory,
      equippedWardrobeId: null,
    }));
    setCameraFocus('full');
    setZoom(1);
    setPulseKey((k) => k + 1);
  };

  const handleEquipWardrobe = (itemId: string) => {
    const item = WARDROBE_CATALOG.find((w) => w.id === itemId);
    if (!item || !draft.wardrobeUnlocked.includes(itemId)) {
      return;
    }
    playUnlock();
    setPreviewLockedId(null);
    const nextEquip = draft.equippedWardrobeId === itemId ? null : itemId;
    pushUndoAndSet((prev) => ({
      ...prev,
      ...(nextEquip ? item.patch : {}),
      equippedWardrobeId: nextEquip,
    }));
    setPulseKey((k) => k + 1);
  };

  const handleToggleFavouriteWardrobe = (itemId: string) => {
    playClick();
    setDraft((prev) => {
      const current = prev.wardrobeFavourites ?? [];
      const exists = current.includes(itemId);
      return {
        ...prev,
        wardrobeFavourites: exists
          ? current.filter((id) => id !== itemId)
          : [...current, itemId],
      };
    });
  };

  // Merge temporary locked preview ONLY for visual stage rendering (never saved or equipped)
  const lockedPreviewItem = useMemo(
    () => WARDROBE_CATALOG.find((w) => w.id === previewLockedId) ?? null,
    [previewLockedId]
  );

  const stageProfile = useMemo<UserProfile>(() => {
    if (!lockedPreviewItem) return draft;
    return {
      ...draft,
      ...lockedPreviewItem.patch,
    };
  }, [draft, lockedPreviewItem]);

  const validateAndGoToStep = (targetStep: number) => {
    if (targetStep === 5) {
      const trimmed = nameInput.trim();
      if (!trimmed) {
        setNameError('Enter your player name (1–24 characters) before continuing.');
        setStep(3);
        return;
      }
    }
    playClick();
    setStep(targetStep);
  };

  const handleStepNext = () => {
    if (step === 3 && !nameInput.trim()) {
      setNameError('Enter your player name (1–24 characters) to continue.');
      return;
    }
    validateAndGoToStep(Math.min(5, step + 1));
  };

  const handleConfirmEnter = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Enter your player name (1–24 characters).');
      setStep(3);
      return;
    }

    const savedChoice = user.onboardingState?.novaWelcomeChoice;
    const finalProfile: UserProfile = {
      ...draft,
      name: trimmed.slice(0, 24),
      nickname: draft.nickname.trim().slice(0, 18),
      created: true,
      onboardingState: {
        started: true,
        currentStep: 5,
        novaWelcomeSeen: isReturningEdit ? Boolean(user.onboardingState?.novaWelcomeSeen) : false,
        ...(savedChoice ? { novaWelcomeChoice: savedChoice } : {}),
        updatedAt: new Date().toISOString(),
      },
    };

    onSaveProfile(finalProfile);
    setDraft(finalProfile);
    playUnlock();
    showToast(
      isReturningEdit ? 'Character changes saved' : 'Explorer ready!',
      `${finalProfile.name} · ${currentArchetype.shortName}`,
      'success'
    );

    if (isReturningEdit) {
      navigate('/dashboard');
    } else {
      setShowNovaWelcome(true);
    }
  };

  const handleSaveChangesNow = () => {
    const trimmed = (nameInput.trim() || user.name || 'Explorer').slice(0, 24);
    const updated: UserProfile = {
      ...draft,
      name: trimmed,
      nickname: draft.nickname.trim().slice(0, 18),
      created: user.created,
    };
    onSaveProfile(updated);
    playUnlock();
    showToast('Character changes saved', `${updated.name} · ${currentArchetype.shortName}`, 'success');
    navigate('/dashboard');
  };

  const handleCancelChanges = () => {
    playClick();
    navigate(user.created ? '/dashboard' : '/');
  };

  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);
  const recommendedQuestId = getNextEligibleQuest(draft);
  const recommendedQuest = levelsById[recommendedQuestId] ?? levelsById.P1;
  const recommendedWorldIdx = Math.max(0, getWorldIndexForLevel(recommendedQuest.id));
  const recommendedWorld = worlds[recommendedWorldIdx] ?? worlds[0];

  // ===================================================================
  // AUTOMATIC ONBOARDING TRANSITION: NOVA WELCOME SCREEN
  // ===================================================================
  if (showNovaWelcome) {
    const displayName = nameInput.trim() || draft.name || 'Explorer';
    return (
      <div className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-[#040814] text-[#F8FAFC]">
        <CharacterChamberBackdrop
          accentColor="#64F4C3"
          dimmed={false}
          reducedMotion={reducedMotion}
        />

        <header className="relative z-20 flex items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <BellLogo className="h-8 w-8" animated reducedMotion={reducedMotion} />
            <span className="font-[family-name:var(--font-brand)] text-base font-bold tracking-[0.08em] text-[#F5F3EC]">
              SECOND <span className="text-[#E9B95F]">BELL</span>
            </span>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#A8B3CF]/20 bg-[#0A1124]/80 text-[#A8B3CF] hover:text-[#F8FAFC]"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-[#64F4C3]" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </header>

        <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center px-5 py-8 sm:px-8">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="grid w-full items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]"
          >
            {/* Left: Newly Forged Explorer + NOVA Companion */}
            <div className="relative flex flex-col items-center">
              <div className="relative flex items-end justify-center gap-3">
                <div className="w-[190px] sm:w-[220px]">
                  <CharacterPortrait
                    profile={draft}
                    variant="full"
                    animationState="celebrating"
                    animated={!reducedMotion}
                    className="h-auto w-full drop-shadow-[0_20px_30px_rgba(3,6,15,0.9)]"
                    label={`${displayName} explorer`}
                  />
                </div>
                <div className="mb-20 -ml-6">
                  <NovaAvatar size="lg" thinking={!reducedMotion} />
                </div>
              </div>
              <div className="-mt-4 h-5 w-60 rounded-[50%] border border-[#64F4C3]/55 bg-[#64F4C3]/20 shadow-[0_0_28px_rgba(100,244,195,0.35)]" />
            </div>

            {/* Right: NOVA Greeting & Two Clear Next Paths */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#64F4C3]">
                NOVA · AI Learning Companion
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-snug text-[#F8FAFC] sm:text-4xl">
                “Welcome, {displayName}. I&apos;m NOVA, your learning companion. Let&apos;s discover
                where your journey should begin.”
              </h1>

              <p className="m-0 text-sm leading-relaxed text-[#A8B3CF] sm:text-base">
                Your profile ({draft.exploringBeforeDeciding ? 'Exploring Skills First' : draft.role})
                is active. Take a quick diagnostic calibrated to your background, or step directly
                into {recommendedWorld.name}.
              </p>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center lg:justify-start">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onSaveProfile({
                      ...draft,
                      name: displayName.slice(0, 24),
                      created: true,
                      onboardingState: {
                        started: true,
                        currentStep: 5,
                        novaWelcomeSeen: true,
                        novaWelcomeChoice: 'assessment',
                        updatedAt: new Date().toISOString(),
                      },
                    });
                    navigate('/assessment', { state: { fromOnboarding: true } });
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[14px] bg-gradient-to-r from-[#64F4C3] to-[#22D3EE] px-6 py-3.5 text-sm font-bold text-[#050A14] shadow-[0_12px_30px_-8px_rgba(100,244,195,0.55)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <Target className="h-4 w-4" />
                  <span>Discover My Skill Level</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onSaveProfile({
                      ...draft,
                      name: displayName.slice(0, 24),
                      created: true,
                      onboardingState: {
                        started: true,
                        currentStep: 5,
                        novaWelcomeSeen: true,
                        novaWelcomeChoice: 'explore',
                        updatedAt: new Date().toISOString(),
                      },
                    });
                    navigate(`/quest/${recommendedQuest.id}`);
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[14px] border border-[#22D3EE]/55 bg-[#0A1328]/75 px-6 py-3.5 text-sm font-semibold text-[#F8FAFC] transition-all hover:-translate-y-0.5 hover:border-[#64F4C3] hover:bg-[#101E3F]"
                >
                  <Compass className="h-4 w-4 text-[#64F4C3]" />
                  <span>Start Exploring</span>
                </button>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  // ===================================================================
  // FULLSCREEN IMMERSIVE CHARACTER STUDIO CHAMBER
  // ===================================================================
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-[#040814] text-[#F8FAFC]">
      <CharacterChamberBackdrop
        accentColor={chamberAccent}
        dimmed={step === 5}
        reducedMotion={reducedMotion}
      />

      {/* TOP CHAMBER BAR: Left (Logo + Back + Title) | Centre (01..05 Steps) | Right (Audio / Edit Actions) */}
      <header className="relative z-30 border-b border-[#A8B3CF]/10 bg-[#050916]/65 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
          {/* Top Left */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleCancelChanges}
              aria-label="Exit Character Studio"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#A8B3CF]/20 bg-[#0B1328]/80 px-2.5 text-xs font-medium text-[#A8B3CF] transition-colors hover:border-[#22D3EE]/60 hover:text-[#F8FAFC] sm:h-9"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="flex items-center gap-2">
              <BellLogo className="h-7 w-7 shrink-0" />
              <div>
                <div className="font-[family-name:var(--font-brand)] text-sm font-bold tracking-[0.08em] text-[#F5F3EC] whitespace-nowrap">
                  SECOND <span className="text-[#E9B95F]">BELL</span>
                </div>
                <div className="hidden text-[11px] text-[#A7B0C4] sm:block">
                  Character Studio
                </div>
              </div>
            </div>
          </div>

          {/* Top Centre: Minimalist 5-Step Progress Indicator */}
          <nav
            aria-label="Character creation progress"
            className="order-3 flex w-full items-center justify-start gap-1 overflow-x-auto pt-1 min-[520px]:justify-center lg:order-2 lg:w-auto lg:pt-0"
          >
            {STUDIO_STEPS.map((s) => {
              const active = step === s.id;
              const completed = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => validateAndGoToStep(s.id)}
                  aria-current={active ? 'step' : undefined}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-[#142343] text-[#64F4C3] ring-1 ring-[#64F4C3]/50'
                      : completed
                      ? 'text-[#F8FAFC] hover:bg-[#0D1730]'
                      : 'text-[#A8B3CF]/70 hover:text-[#F8FAFC]'
                  }`}
                >
                  <span>{s.num}</span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Top Right: Sound & Existing Profile Quick Save */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            {isReturningEdit && step < 5 && (
              <button
                type="button"
                onClick={handleSaveChangesNow}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#64F4C3] px-3 text-xs font-bold text-[#050A14] transition-colors hover:bg-[#8BF8D4] sm:h-9"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors sm:h-9 sm:w-9 ${
                soundEnabled
                  ? 'border-[#64F4C3]/55 bg-[#0E1628]/85 text-[#64F4C3]'
                  : 'border-[#A8B3CF]/20 bg-[#0A1124]/75 text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN STUDIO WORKSPACE */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-3 py-3 sm:px-6 sm:py-4 lg:py-6">
        {/* ============================================================
            STEP 1 & STEP 2: 3-ZONE DESKTOP CHAMBER + DEDICATED MOBILE LAYOUT
           ============================================================ */}
        {(step === 1 || step === 2) && (
          <div className="grid items-center gap-6 lg:grid-cols-[340px_1fr_360px] xl:grid-cols-[360px_1fr_390px]">
            {/* LEFT PANEL (Desktop): Archetype Selector (Step 1) OR Loadout Summary (Step 2) */}
            <aside className="hidden space-y-4 lg:block">
              {step === 1 ? (
                <div className="space-y-3">
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
                      01 · Choose Your Archetype
                    </span>
                    <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC]">
                      Select Your Base Class
                    </h1>
                  </div>

                  <div className="space-y-2.5">
                    {CHARACTER_ARCHETYPES.map((arch) => {
                      const active = draft.type === arch.id;
                      const portraitProfile = {
                        ...draft,
                        ...arch.preset,
                      };
                      return (
                        <button
                          key={arch.id}
                          type="button"
                          onClick={() => handleSelectArchetype(arch.id)}
                          className={`flex w-full items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? 'bg-[#101C3B]/90 shadow-[0_12px_30px_-14px_rgba(100,244,195,0.4)]'
                              : 'border-[#A8B3CF]/14 bg-[#070D1D]/70 hover:border-[#22D3EE]/45'
                          }`}
                          style={active ? { borderColor: arch.accent } : undefined}
                        >
                          <div
                            className="h-16 w-14 shrink-0 overflow-hidden rounded-xl border bg-[#060B18]"
                            style={{ borderColor: active ? `${arch.accent}88` : 'rgba(168,179,207,0.18)' }}
                          >
                            <CharacterPortrait
                              profile={portraitProfile}
                              variant="portrait"
                              animated={false}
                              className="h-full w-full"
                              label={arch.name}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="font-mono text-[11px] font-bold tracking-wider"
                                style={{ color: arch.accent }}
                              >
                                {arch.name}
                              </span>
                              {active && (
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: arch.accent }}
                                />
                              )}
                            </div>
                            <div className="mt-0.5 text-xs font-semibold text-[#F8FAFC]">
                              {arch.tagline}
                            </div>
                            <p className="mt-1 mb-0 line-clamp-2 text-[11px] leading-snug text-[#A8B3CF]">
                              {arch.visualDesc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-[#A8B3CF]/14 bg-[#080E1E]/75 p-3 text-xs text-[#A8B3CF]">
                    <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
                    <span>
                      Archetypes are purely cosmetic—they never lock careers, change XP, or alter
                      learning difficulty.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 rounded-2xl border border-[#A8B3CF]/14 bg-[#070D1D]/75 p-5 backdrop-blur-md">
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
                      02 · Appearance Studio
                    </span>
                    <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC]">
                      Refine Every Detail
                    </h1>
                    <p className="mt-1 mb-0 text-xs leading-relaxed text-[#A8B3CF]">
                      Select any customisation tab on the right. The chamber camera automatically
                      frames the area you are styling.
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-[#A8B3CF]/12 pt-4 text-xs">
                    <div className="font-mono text-[11px] font-semibold text-[#64F4C3]">
                      ACTIVE APPEARANCE
                    </div>
                    <div className="flex justify-between gap-2 text-[#A8B3CF]">
                      <span>Archetype</span>
                      <span className="font-semibold text-[#F8FAFC]">{currentArchetype.shortName}</span>
                    </div>
                    <div className="flex justify-between gap-2 text-[#A8B3CF]">
                      <span>Hair</span>
                      <span className="font-semibold text-[#F8FAFC]">
                        {HAIRSTYLES[draft.style]} · {HAIR_COLOURS[draft.hair]}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-[#A8B3CF]">
                      <span>Outfit</span>
                      <span className="font-semibold text-[#F8FAFC]">
                        {OUTFIT_STYLES[draft.outfitStyle]}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 text-[#A8B3CF]">
                      <span>Footwear</span>
                      <span className="font-semibold text-[#F8FAFC]">
                        {SHOE_STYLES[draft.shoeStyle]}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => validateAndGoToStep(1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:text-[#64F4C3]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Switch Base Archetype</span>
                  </button>
                </div>
              )}
            </aside>

            {/* CENTRE: Large Interactive Character Stage (pinned cleanly on mobile Step 2) */}
            <section
              className={`relative flex flex-col items-center justify-center ${
                step === 2 ? 'sticky top-0 z-20 bg-[#040814]/80 py-1 backdrop-blur-md lg:static lg:bg-transparent lg:py-0 lg:backdrop-blur-none' : ''
              }`}
            >
              {step === 1 && (
                <div className="relative flex w-full items-center justify-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous archetype"
                    onClick={() => handleCycleArchetype(-1)}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#A8B3CF]/25 bg-[#080E1F]/80 text-[#F8FAFC] backdrop-blur-md transition-colors hover:border-[#64F4C3] hover:text-[#64F4C3] sm:h-10 sm:w-10"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <CharacterChamberStage
                      profile={stageProfile}
                      playerName={nameInput}
                      archetypeName={currentArchetype.name}
                      accentColor={chamberAccent}
                      pose={pose}
                      onTogglePose={() => setPose((p) => (p === 'front' ? 'threeQuarter' : 'front'))}
                      animationState={animationState}
                      onChangeAnimationState={setAnimationState}
                      cameraFocus={cameraFocus}
                      zoom={zoom}
                      onZoomIn={() => setZoom((z) => Math.min(1.65, Number((z + 0.18).toFixed(2))))}
                      onZoomOut={() => setZoom((z) => Math.max(0.85, Number((z - 0.18).toFixed(2))))}
                      onResetCamera={() => {
                        setCameraFocus('full');
                        setZoom(1);
                      }}
                      reducedMotion={reducedMotion}
                      pulseKey={pulseKey}
                      onSwipeLeft={() => handleCycleArchetype(1)}
                      onSwipeRight={() => handleCycleArchetype(-1)}
                    />
                  </div>

                  <button
                    type="button"
                    aria-label="Next archetype"
                    onClick={() => handleCycleArchetype(1)}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#A8B3CF]/25 bg-[#080E1F]/80 text-[#F8FAFC] backdrop-blur-md transition-colors hover:border-[#64F4C3] hover:text-[#64F4C3] sm:h-10 sm:w-10"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <CharacterChamberStage
                  profile={stageProfile}
                  playerName={nameInput}
                  archetypeName={currentArchetype.name}
                  accentColor={chamberAccent}
                  pose={pose}
                  onTogglePose={() => setPose((p) => (p === 'front' ? 'threeQuarter' : 'front'))}
                  animationState={animationState}
                  onChangeAnimationState={setAnimationState}
                  cameraFocus={cameraFocus}
                  zoom={zoom}
                  onZoomIn={() => setZoom((z) => Math.min(1.65, Number((z + 0.18).toFixed(2))))}
                  onZoomOut={() => setZoom((z) => Math.max(0.85, Number((z - 0.18).toFixed(2))))}
                  onResetCamera={() => {
                    setCameraFocus('full');
                    setZoom(1);
                  }}
                  reducedMotion={reducedMotion}
                  pulseKey={pulseKey}
                  previewingLockedName={lockedPreviewItem?.name ?? null}
                  onClearLockedPreview={() => setPreviewLockedId(null)}
                  compactMobile
                />
              )}
            </section>

            {/* RIGHT PANEL (Desktop): Archetype Spotlight (Step 1) OR Customisation Studio (Step 2) */}
            <aside className="hidden rounded-2xl border border-[#A8B3CF]/14 bg-[#070D1D]/80 p-5 backdrop-blur-md lg:block">
              {step === 1 ? (
                <div className="space-y-4">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
                    Archetype Spotlight
                  </div>
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC]">
                    {currentArchetype.name}
                  </h2>
                  <p className="m-0 text-sm font-medium text-[#64F4C3]">
                    {currentArchetype.personality}
                  </p>
                  <p className="m-0 text-xs leading-relaxed text-[#CBD5E1]">
                    {currentArchetype.visualDesc}
                  </p>

                  <div className="space-y-2 border-t border-[#A8B3CF]/12 pt-4 text-xs">
                    <div className="font-mono text-[11px] text-[#A8B3CF]">SIGNATURE IDLE MOTION</div>
                    <p className="m-0 text-[#F8FAFC]">{currentArchetype.idleFlavor}</p>
                  </div>

                  <div className="border-t border-[#A8B3CF]/12 pt-4 text-xs text-[#A8B3CF]">
                    Use the <strong className="text-[#F8FAFC]">← / →</strong> keys or portrait
                    buttons to compare archetypes, then continue to full appearance customisation.
                  </div>
                </div>
              ) : (
                <CharacterCustomiseDeck
                  draft={draft}
                  activeCategory={activeCategory}
                  onSelectCategory={(cat, focus) => {
                    setActiveCategory(cat);
                    setCameraFocus(focus);
                    if (cat !== 'wardrobe') setPreviewLockedId(null);
                  }}
                  onUpdateAppearance={updateAppearance}
                  previewWardrobeId={previewLockedId}
                  onPreviewLockedWardrobe={(id) => {
                    playSelect();
                    setPreviewLockedId(id);
                    setCameraFocus('full');
                    setPulseKey((k) => k + 1);
                  }}
                  onEquipWardrobe={handleEquipWardrobe}
                  onToggleFavouriteWardrobe={handleToggleFavouriteWardrobe}
                  wardrobeFilter={wardrobeFilter}
                  onChangeWardrobeFilter={setWardrobeFilter}
                />
              )}
            </aside>

            {/* DEDICATED MOBILE CONTROLS (Step 1 Portraits / Step 2 Collapsible Bottom Sheet) */}
            <div className="lg:hidden">
              {step === 1 && (
                <div className="space-y-3 rounded-2xl border border-[#A8B3CF]/16 bg-[#080E1E]/90 p-4 backdrop-blur-md">
                  <div className="grid grid-cols-3 gap-2">
                    {CHARACTER_ARCHETYPES.map((arch) => {
                      const active = draft.type === arch.id;
                      return (
                        <button
                          key={arch.id}
                          type="button"
                          onClick={() => handleSelectArchetype(arch.id)}
                          className={`rounded-xl border p-2 text-center transition-colors ${
                            active
                              ? 'bg-[#122243] text-[#F8FAFC]'
                              : 'border-[#A8B3CF]/16 bg-[#070C1A] text-[#A8B3CF]'
                          }`}
                          style={active ? { borderColor: arch.accent } : undefined}
                        >
                          <div className="mx-auto h-12 w-12 overflow-hidden rounded-lg bg-[#050A14]">
                            <CharacterPortrait
                              profile={{ ...draft, ...arch.preset }}
                              variant="portrait"
                              animated={false}
                              className="h-full w-full"
                              label={arch.shortName}
                            />
                          </div>
                          <div className="mt-1 truncate text-[11px] font-bold">{arch.shortName}</div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="m-0 text-center text-xs text-[#A8B3CF]">
                    {currentArchetype.visualDesc}
                  </p>
                </div>
              )}

              {step === 2 && (
                <div className="rounded-2xl border border-[#A8B3CF]/18 bg-[#080E1E]/94 p-3.5 backdrop-blur-xl">
                  <button
                    type="button"
                    onClick={() => setMobileSheetOpen((o) => !o)}
                    aria-expanded={mobileSheetOpen}
                    className="mb-2 flex min-h-[40px] w-full items-center justify-between text-xs font-semibold text-[#F8FAFC]"
                  >
                    <span>Customise Appearance</span>
                    <span className="inline-flex items-center gap-1 text-[#64F4C3]">
                      {mobileSheetOpen ? 'Collapse' : 'Expand'}
                      {mobileSheetOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronUp className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {mobileSheetOpen && (
                    <CharacterCustomiseDeck
                      draft={draft}
                      activeCategory={activeCategory}
                      onSelectCategory={(cat, focus) => {
                        setActiveCategory(cat);
                        setCameraFocus(focus);
                        if (cat !== 'wardrobe') setPreviewLockedId(null);
                      }}
                      onUpdateAppearance={updateAppearance}
                      previewWardrobeId={previewLockedId}
                      onPreviewLockedWardrobe={(id) => {
                        playSelect();
                        setPreviewLockedId(id);
                        setCameraFocus('full');
                      }}
                      onEquipWardrobe={handleEquipWardrobe}
                      onToggleFavouriteWardrobe={handleToggleFavouriteWardrobe}
                      wardrobeFilter={wardrobeFilter}
                      onChangeWardrobeFilter={setWardrobeFilter}
                      compact
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3 — PLAYER IDENTITY
           ============================================================ */}
        {step === 3 && (
          <div className="mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="order-2 lg:order-1">
              <CharacterChamberStage
                profile={draft}
                playerName={nameInput}
                archetypeName={currentArchetype.name}
                accentColor={chamberAccent}
                pose={pose}
                onTogglePose={() => setPose((p) => (p === 'front' ? 'threeQuarter' : 'front'))}
                animationState={animationState}
                onChangeAnimationState={setAnimationState}
                cameraFocus="full"
                zoom={1}
                onZoomIn={() => {}}
                onZoomOut={() => {}}
                onResetCamera={() => {}}
                reducedMotion={reducedMotion}
                compactMobile
              />
            </div>

            <div className="order-1 space-y-5 rounded-2xl border border-[#A8B3CF]/16 bg-[#070D1D]/82 p-6 backdrop-blur-md sm:p-8 lg:order-2">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
                  03 · Player Identity
                </span>
                <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  What should we call you?
                </h1>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Player Name <span className="text-[#64F4C3]">*</span>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={nameInput}
                    placeholder="Enter your name or handle (1–24 characters)"
                    onChange={(e) => {
                      hasLocalEditsRef.current = true;
                      setNameInput(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    className="mt-1.5 w-full rounded-xl border border-[#A8B3CF]/25 bg-[#0F1830] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#A8B3CF]/50 focus:border-[#64F4C3] focus:outline-none"
                  />
                </label>
                {nameError && (
                  <p className="m-0 text-xs font-medium text-[#FBBF24]" role="alert">
                    {nameError}
                  </p>
                )}

                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Nickname / Callsign <span className="text-xs text-[#A8B3CF]">(optional)</span>
                  <input
                    type="text"
                    maxLength={18}
                    value={draft.nickname}
                    placeholder="e.g., NightOwl, BitWizard"
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, nickname: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#A8B3CF]/25 bg-[#0F1830] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#A8B3CF]/50 focus:border-[#22D3EE] focus:outline-none"
                  />
                </label>

                <label className="block text-sm font-medium text-[#F8FAFC]">
                  Department <span className="text-xs text-[#A8B3CF]">(optional)</span>
                  <select
                    value={draft.department}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, department: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#A8B3CF]/25 bg-[#0F1830] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#22D3EE] focus:outline-none"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-[#F8FAFC]">
                    Year of Study <span className="text-xs text-[#A8B3CF]">(optional)</span>
                    <select
                      value={draft.yearOfStudy}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, yearOfStudy: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#A8B3CF]/25 bg-[#0F1830] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#22D3EE] focus:outline-none"
                    >
                      {YEARS_OF_STUDY.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-sm font-medium text-[#F8FAFC]">
                    Preferred Learning Style{' '}
                    <span className="text-xs text-[#A8B3CF]">(optional)</span>
                    <select
                      value={draft.learningStyle ?? LEARNING_STYLES[1]}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, learningStyle: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#A8B3CF]/25 bg-[#0F1830] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#22D3EE] focus:outline-none"
                    >
                      {LEARNING_STYLES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 4 — CAREER GOAL SELECTION (ILLUSTRATED PORTALS)
           ============================================================ */}
        {step === 4 && (
          <div className="mx-auto w-full max-w-[1380px] space-y-6">
            <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FBBF24]">
                  04 · Career Destinations
                </span>
                <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  Where will your journey take you?
                </h1>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#A8B3CF]/16 bg-[#080E1E]/85 px-4 py-2 backdrop-blur-md">
                <div className="h-12 w-12 overflow-hidden rounded-xl bg-[#0D162D]">
                  <CharacterPortrait
                    profile={draft}
                    variant="half"
                    animationState={animationState}
                    animated={!reducedMotion}
                    className="h-full w-full"
                    label="Career reaction preview"
                  />
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-[#F8FAFC]">
                    {draft.exploringBeforeDeciding ? "I'm still exploring" : draft.role}
                  </div>
                  <div className="text-[#A8B3CF]">
                    You can change goals anytime without losing XP.
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {roles.map((roleKey) => {
                const bp = CAREER_ROLE_BLUEPRINTS[roleKey];
                const routeInfo = getRoute(roleKey);
                const active = !draft.exploringBeforeDeciding && draft.role === roleKey;
                const keySkills = bp
                  ? bp.skills.slice(0, 3).map((s) => s.skillName)
                  : routeInfo.checks.slice(0, 3);
                const reqWorlds = bp ? bp.worldNames.slice(0, 3) : [];
                const capstoneTitle = bp ? bp.capstoneProject : routeInfo.project;

                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => {
                      playSelect();
                      hasLocalEditsRef.current = true;
                      setDraft((prev) => ({
                        ...prev,
                        role: roleKey,
                        exploringBeforeDeciding: false,
                      }));
                      setAnimationState('celebrating');
                    }}
                    className={`group flex flex-col justify-between rounded-t-[28px] rounded-b-[18px] border p-4 text-left backdrop-blur-md transition-all duration-200 hover:-translate-y-1 ${
                      active
                        ? 'border-[#64F4C3] bg-[#0F1E3F]/90 shadow-[0_14px_34px_-12px_rgba(100,244,195,0.45)]'
                        : 'border-[#A8B3CF]/16 bg-[#070D1D]/82 hover:border-[#22D3EE]/60'
                    }`}
                  >
                    <div className="space-y-3">
                      <RoleIllustration role={roleKey} className="h-24 w-full" />

                      <div className="flex items-center justify-between gap-2">
                        <h2 className="m-0 font-[family-name:var(--font-display)] text-lg font-bold text-[#F8FAFC]">
                          {bp?.displayName ?? roleKey}
                        </h2>
                        {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#64F4C3]" />}
                      </div>

                      <p className="m-0 text-xs leading-relaxed text-[#A8B3CF]">
                        {bp?.description ?? routeInfo.evidence}
                      </p>

                      <div className="space-y-1 text-xs">
                        <div className="text-[#CBD5E1]">
                          <span className="font-mono text-[10px] uppercase text-[#22D3EE]">
                            Key Skills:{' '}
                          </span>
                          {keySkills.join(' · ')}
                        </div>
                        {reqWorlds.length > 0 && (
                          <div className="text-[#A8B3CF]">
                            <span className="font-mono text-[10px] uppercase text-[#A8B3CF]/70">
                              Worlds:{' '}
                            </span>
                            {reqWorlds.join(' · ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 border-t border-[#A8B3CF]/12 pt-2.5 text-xs">
                      <span className="font-mono text-[10px] uppercase text-[#FBBF24]">
                        Capstone:{' '}
                      </span>
                      <span className="text-[#F8FAFC]">{capstoneTitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 7th Option: I'm still exploring */}
            <button
              type="button"
              onClick={() => {
                playSelect();
                hasLocalEditsRef.current = true;
                setDraft((prev) => ({ ...prev, exploringBeforeDeciding: true }));
                setAnimationState('celebrating');
              }}
              className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left backdrop-blur-md transition-all ${
                draft.exploringBeforeDeciding
                  ? 'border-[#FBBF24] bg-[#1D1912]/90 shadow-[0_12px_30px_-14px_rgba(251,191,36,0.35)]'
                  : 'border-[#A8B3CF]/18 bg-[#070D1D]/78 hover:border-[#FBBF24]/60'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FBBF24]/40 bg-[#1B160B]">
                  <Compass className="h-5 w-5 text-[#FBBF24]" />
                </div>
                <div>
                  <div className="font-[family-name:var(--font-display)] text-base font-bold text-[#F8FAFC]">
                    I&apos;m still exploring
                  </div>
                  <p className="mt-0.5 mb-0 text-xs text-[#A8B3CF]">
                    Start with Programming Forest foundations and sample any world before locking in
                    a career track.
                  </p>
                </div>
              </div>
              {draft.exploringBeforeDeciding && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FBBF24]" />
              )}
            </button>
          </div>
        )}

        {/* ============================================================
            STEP 5 — CINEMATIC CHARACTER REVEAL
           ============================================================ */}
        {step === 5 && (
          <motion.section
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]"
          >
            <CharacterChamberStage
              profile={draft}
              playerName={nameInput}
              archetypeName={currentArchetype.name}
              accentColor={chamberAccent}
              pose="front"
              onTogglePose={() => {}}
              animationState="levelUp"
              onChangeAnimationState={() => {}}
              cameraFocus="full"
              zoom={1}
              onZoomIn={() => {}}
              onZoomOut={() => {}}
              onResetCamera={() => {}}
              reducedMotion={reducedMotion}
              dimmedForReveal
            />

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6 text-center lg:text-left"
            >
              <div>
                <div className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-[#64F4C3]">
                  05 · Explorer Reveal
                </div>
                <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F8FAFC] sm:text-5xl">
                  Your adventure begins.
                </h1>
                <p className="mt-2 mb-0 text-sm text-[#A8B3CF]">
                  {nameInput.trim() || 'Explorer'}
                  {draft.nickname.trim() ? ` · “${draft.nickname.trim()}”` : ''} ·{' '}
                  {draft.department}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left text-xs">
                <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#091124]/85 p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#A8B3CF]">Archetype</div>
                  <div className="mt-1 font-semibold text-[#F8FAFC]">{currentArchetype.name}</div>
                </div>
                <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#091124]/85 p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#A8B3CF]">Career Goal</div>
                  <div className="mt-1 font-semibold text-[#64F4C3]">
                    {draft.exploringBeforeDeciding ? "I'm still exploring" : draft.role}
                  </div>
                </div>
                <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#091124]/85 p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#A8B3CF]">Rank & XP</div>
                  <div className="mt-1 font-mono font-bold tabular-nums text-[#FBBF24]">
                    {user.created ? `${rank.title} · ${earnedXp} XP` : 'Novice Explorer · 0 XP'}
                  </div>
                </div>
                <div className="rounded-xl border border-[#A8B3CF]/14 bg-[#091124]/85 p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#A8B3CF]">
                    Starting World
                  </div>
                  <div className="mt-1 font-semibold text-[#22D3EE]">
                    {user.created ? recommendedWorld.name : worlds[0].name}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#64F4C3]/25 bg-[#091529]/85 p-4 text-left text-xs">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#64F4C3]">
                  Recommended First Quest
                </div>
                <div className="mt-1 text-sm font-semibold text-[#F8FAFC]">
                  {recommendedQuest.id}: {recommendedQuest.title}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
                <button
                  type="button"
                  onClick={handleConfirmEnter}
                  className="inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[14px] bg-gradient-to-r from-[#64F4C3] via-[#4BE8C8] to-[#22D3EE] px-7 py-3.5 text-sm font-bold tracking-wide text-[#050A14] shadow-[0_14px_34px_-8px_rgba(100,244,195,0.6)] transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{isReturningEdit ? 'SAVE & RETURN' : 'ENTER SECOND BELL'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => validateAndGoToStep(2)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[14px] border border-[#A8B3CF]/25 bg-[#0A1328]/75 px-5 py-3.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-[#22D3EE]"
                >
                  <span>Edit Character</span>
                </button>
              </div>
            </motion.div>
          </motion.section>
        )}
      </main>

      {/* BOTTOM BAR (Steps 1–4): Randomise, Undo, Reset, Previous, Continue */}
      {step < 5 && (
        <footer className="relative z-30 border-t border-[#A8B3CF]/10 bg-[#050916]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6">
            {/* Subtle Appearance Controls */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 sm:justify-start">
              <button
                type="button"
                onClick={handleRandomise}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#A8B3CF]/18 bg-[#0A1124]/80 px-3 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#22D3EE]/60 hover:text-[#F8FAFC] sm:h-9"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Randomise</span>
              </button>

              <button
                type="button"
                disabled={undoStack.length === 0}
                onClick={handleUndo}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#A8B3CF]/18 bg-[#0A1124]/80 px-3 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#22D3EE]/60 hover:text-[#F8FAFC] disabled:pointer-events-none disabled:opacity-40 sm:h-9"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Undo</span>
              </button>

              <button
                type="button"
                onClick={handleResetAppearance}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium text-[#A8B3CF] transition-colors hover:bg-[#0D1730] hover:text-[#F8FAFC] sm:h-9"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>

              {isReturningEdit && (
                <button
                  type="button"
                  onClick={handleCancelChanges}
                  className="hidden h-9 shrink-0 items-center whitespace-nowrap rounded-xl px-2.5 text-xs font-medium text-[#A8B3CF] hover:text-[#F8FAFC] sm:inline-flex"
                >
                  Cancel
                </button>
              )}
            </div>

            {/* Step Navigation */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => {
                  playClick();
                  setStep((s) => Math.max(1, s - 1));
                }}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#A8B3CF]/20 bg-[#0A1124]/80 px-4 text-xs font-semibold text-[#F8FAFC] transition-colors hover:border-[#22D3EE]/60 disabled:pointer-events-none disabled:opacity-40 sm:h-10"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={handleStepNext}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#64F4C3] to-[#22D3EE] px-5 text-xs font-bold text-[#050A14] shadow-[0_8px_22px_-8px_rgba(100,244,195,0.6)] transition-transform hover:-translate-y-0.5 active:scale-[0.98] sm:h-10"
              >
                <span>{step === 4 ? 'Reveal Character' : 'Continue'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
