import { Suspense, lazy, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './components/pages/LandingPage';
import { RouteLoadingFallback } from './components/ui/LoadingSkeleton';
import { ToastProvider } from './components/ui/ToastProvider';
import { LearningJourneyProvider } from './context/LearningJourneyContext';
import { NovaProvider } from './context/NovaConversationContext';
import { curriculumErrors, levelsById, worlds } from './data/loadCurriculum';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import { useUserProfile } from './hooks/useUserProfile';

const AboutPage = lazy(() => import('./components/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AccessibilityPage = lazy(() => import('./components/pages/AccessibilityPage').then((m) => ({ default: m.AccessibilityPage })));
const AchievementsPage = lazy(() => import('./components/pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage })));
const AiMentorPage = lazy(() => import('./components/pages/AiMentorPage').then((m) => ({ default: m.AiMentorPage })));
const BossBattlePage = lazy(() => import('./components/pages/BossBattlePage').then((m) => ({ default: m.BossBattlePage })));
const CharacterStudioPage = lazy(() => import('./components/pages/CharacterStudioPage').then((m) => ({ default: m.CharacterStudioPage })));
const CodingArenaPage = lazy(() => import('./components/pages/CodingArenaPage').then((m) => ({ default: m.CodingArenaPage })));
const DashboardPage = lazy(() => import('./components/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const HowItWorksPage = lazy(() => import('./components/pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage })));
const LearningQuestPage = lazy(() => import('./components/pages/LearningQuestPage').then((m) => ({ default: m.LearningQuestPage })));
const PassportPage = lazy(() => import('./components/pages/PassportPage').then((m) => ({ default: m.PassportPage })));
const PrivacyPage = lazy(() => import('./components/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const ProjectArenaPage = lazy(() => import('./components/pages/ProjectArenaPage').then((m) => ({ default: m.ProjectArenaPage })));
const ReviewerWorkspacePage = lazy(() => import('./components/pages/ReviewerWorkspacePage').then((m) => ({ default: m.ReviewerWorkspacePage })));
const RoadmapPage = lazy(() => import('./components/pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage })));
const SettingsPage = lazy(() => import('./components/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const SkillAssessmentPage = lazy(() => import('./components/pages/SkillAssessmentPage').then((m) => ({ default: m.SkillAssessmentPage })));
const SkillGapAnalysisPage = lazy(() => import('./components/pages/SkillGapAnalysisPage').then((m) => ({ default: m.SkillGapAnalysisPage })));
const TermsPage = lazy(() => import('./components/pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const WorldAtlasPage = lazy(() => import('./components/pages/WorldAtlasPage').then((m) => ({ default: m.WorldAtlasPage })));
const WorldDetailPage = lazy(() => import('./components/pages/WorldDetailPage').then((m) => ({ default: m.WorldDetailPage })));

function AppRouteFallback() {
  const { pathname } = useLocation();
  const levelMatch = pathname.match(/^\/(?:quest|arena|boss)\/([A-Z]\d+)/);
  const worldMatch = pathname.match(/^\/worlds\/(\d+)/);
  const level = levelMatch ? levelsById[levelMatch[1]] : undefined;
  const world = worldMatch ? worlds[Number(worldMatch[1])] : undefined;
  return (
    <RouteLoadingFallback
      pathname={pathname}
      levelTitle={level ? `${level.id}: ${level.title}` : undefined}
      worldName={world?.name}
    />
  );
}

function DocumentMetaSync() {
  useDocumentMeta();
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function KeyedQuestWrapper({
  children,
}: {
  children: (levelId: string) => React.ReactNode;
}) {
  const { levelId = 'P1' } = useParams();
  return <>{children(levelId)}</>;
}

function AppRoutes() {
  const {
    user,
    memoryOnly,
    updateUser,
    recordQuizScore,
    togglePracticeExercise,
    markPracticePassed,
    saveArenaSubmission,
    toggleBossCleared,
    saveStudentBackground,
    saveDiagnosticDraft,
    submitDiagnosticAttempt,
    saveProjectDraft,
    saveProjectWorkspace,
    toggleSavedIdea,
    setProjectShowcasePublic,
    setLastVisitedLesson,
    updateReadingProgress,
    toggleBookmark,
    savePersonalNote,
    setLastSection,
    setLearningFontSize,
    markDemoCleared,
    resetProgress,
    updateRoadmapConfig,
    updateLevelHourEstimate,
    resetLevelHourEstimates,
    toggleFavouriteAchievement,
    updateMapState,
    updateOnboardingState,
    saveQuizDraft,
    clearQuizDraft,
    saveArenaDraft,
    incrementArenaFailure,
    setLearningSectionProgress,
    dismissNovaTip,
    markCelebrationSeen,
    setInterfaceModeOverride,
    authReady,
    cloudSyncStatus,
    cloudSyncError,
    lastSyncedAt,
    prepareAuthSync,
    syncAuthenticatedUser,
    retryCloudSync,
    logout,
  } = useUserProfile();

  if (curriculumErrors.length > 0) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <div className="sb-card p-6">
          <span className="font-mono text-xs font-semibold uppercase text-[#FBBF24]">
            Curriculum Validation Error
          </span>
          <h1 className="mt-2 text-2xl font-bold text-[#F8FAFC]">
            Unable to load Track B curriculum
          </h1>
          <div className="mt-4 space-y-2 text-sm text-[#FDE68A]">
            {curriculumErrors.map((err) => (
              <p key={err} className="m-0">
                {err}
              </p>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <LearningJourneyProvider
      user={user}
      authReady={authReady}
      updateOnboardingState={updateOnboardingState}
      saveQuizDraft={saveQuizDraft}
      clearQuizDraft={clearQuizDraft}
      saveArenaDraft={saveArenaDraft}
      incrementArenaFailure={incrementArenaFailure}
      setLearningSectionProgress={setLearningSectionProgress}
      dismissNovaTip={dismissNovaTip}
      markCelebrationSeen={markCelebrationSeen}
      setInterfaceModeOverride={setInterfaceModeOverride}
    >
      <NovaProvider user={user}>
        <AppLayout
          user={user}
          memoryOnly={memoryOnly}
          cloudSyncStatus={cloudSyncStatus}
          cloudSyncError={cloudSyncError}
          lastSyncedAt={lastSyncedAt}
          onPrepareAuthSync={prepareAuthSync}
          onSyncAuthenticatedUser={syncAuthenticatedUser}
          onRetryCloudSync={retryCloudSync}
          onLogout={logout}
        >
          <DocumentMetaSync />
          <ScrollToTop />
          <Suspense fallback={<AppRouteFallback />}>
            <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                user={user}
                onUpdateUser={updateUser}
              />
            }
          />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage user={user} />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/accessibility" element={<AccessibilityPage />} />
        <Route
          path="/character"
          element={
            <CharacterStudioPage user={user} onSaveProfile={updateUser} />
          }
        />
        <Route path="/dashboard" element={<DashboardPage user={user} />} />
        <Route
          path="/worlds"
          element={
            <WorldAtlasPage
              user={user}
              onUpdateMapState={updateMapState}
              onUpdateUser={updateUser}
            />
          }
        />
        <Route
          path="/worlds/:worldIndex"
          element={
            <WorldDetailPage
              user={user}
              onUpdateMapState={updateMapState}
              onSetLastSection={setLastSection}
            />
          }
        />
        <Route
          path="/quest/:levelId"
          element={
            <KeyedQuestWrapper>
              {(lvlId) => (
                <LearningQuestPage
                  key={lvlId}
                  user={user}
                  onVisitLesson={setLastVisitedLesson}
                  onRecordScore={recordQuizScore}
                  onTogglePractice={togglePracticeExercise}
                  onMarkPracticePassed={markPracticePassed}
                  onSaveSubmission={saveArenaSubmission}
                  onToggleBossCleared={toggleBossCleared}
                  onMarkDemoCleared={markDemoCleared}
                  onUpdateReadingProgress={updateReadingProgress}
                  onToggleBookmark={toggleBookmark}
                  onSaveNote={savePersonalNote}
                  onSetLastSection={setLastSection}
                  onSetFontSize={setLearningFontSize}
                />
              )}
            </KeyedQuestWrapper>
          }
        />
        <Route
          path="/arena"
          element={<Navigate to={`/arena/${user.last || 'P1'}`} replace />}
        />
        <Route
          path="/arena/:levelId"
          element={
            <CodingArenaPage
              user={user}
              onTogglePractice={togglePracticeExercise}
              onMarkPracticePassed={markPracticePassed}
              onSaveSubmission={saveArenaSubmission}
              onMarkDemoCleared={markDemoCleared}
              onVisitLesson={setLastVisitedLesson}
            />
          }
        />
        <Route
          path="/boss"
          element={<Navigate to={`/boss/${user.last || 'P1'}`} replace />}
        />
        <Route
          path="/boss/:levelId"
          element={
            <BossBattlePage
              user={user}
              onToggleBossCleared={toggleBossCleared}
              onSaveSubmission={saveArenaSubmission}
              onVisitLesson={setLastVisitedLesson}
            />
          }
        />
        <Route
          path="/assessment"
          element={
            <SkillAssessmentPage
              user={user}
              onUpdateProfile={updateUser}
              onSaveBackground={saveStudentBackground}
              onSaveDraft={saveDiagnosticDraft}
              onSubmitAttempt={submitDiagnosticAttempt}
              onPassPractical={markPracticePassed}
              onPassBoss={toggleBossCleared}
              onRecordQuizScore={recordQuizScore}
            />
          }
        />
        <Route
          path="/gaps"
          element={
            <SkillGapAnalysisPage
              user={user}
              onPassPractical={markPracticePassed}
              onPassBoss={toggleBossCleared}
              onRecordQuizScore={recordQuizScore}
            />
          }
        />
        <Route
          path="/roadmap"
          element={
            <RoadmapPage
              user={user}
              onChangeRole={(role) => updateUser((prev) => ({ ...prev, role }))}
              onUpdateRoadmapConfig={updateRoadmapConfig}
              onUpdateLevelHours={updateLevelHourEstimate}
              onResetLevelHours={resetLevelHourEstimates}
              onSaveBackground={saveStudentBackground}
            />
          }
        />
        <Route path="/mentor" element={<AiMentorPage user={user} />} />
        <Route
          path="/projects"
          element={
            <ProjectArenaPage
              user={user}
              saveProjectWorkspace={saveProjectWorkspace}
              toggleSavedIdea={toggleSavedIdea}
              setProjectShowcasePublic={setProjectShowcasePublic}
            />
          }
        />
        <Route
          path="/passport"
          element={
            <PassportPage
              user={user}
              onToggleFavourite={toggleFavouriteAchievement}
            />
          }
        />
        <Route
          path="/achievements"
          element={
            <AchievementsPage
              user={user}
              onToggleFavourite={toggleFavouriteAchievement}
            />
          }
        />
        <Route
          path="/settings"
          element={
            <SettingsPage
              user={user}
              memoryOnly={memoryOnly}
              onUpdateUser={updateUser}
              onResetProgress={resetProgress}
            />
          }
        />
        <Route
          path="/reviewer"
          element={<ReviewerWorkspacePage user={user} />}
        />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
          </Suspense>
      </AppLayout>
      </NovaProvider>
    </LearningJourneyProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  );
}
