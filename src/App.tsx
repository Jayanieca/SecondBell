import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AboutPage } from './components/pages/AboutPage';
import { AchievementsPage } from './components/pages/AchievementsPage';
import { AiMentorPage } from './components/pages/AiMentorPage';
import { BossBattlePage } from './components/pages/BossBattlePage';
import { CharacterStudioPage } from './components/pages/CharacterStudioPage';
import { CodingArenaPage } from './components/pages/CodingArenaPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { LandingPage } from './components/pages/LandingPage';
import { LearningQuestPage } from './components/pages/LearningQuestPage';
import { PassportPage } from './components/pages/PassportPage';
import { ProjectArenaPage } from './components/pages/ProjectArenaPage';
import { RoadmapPage } from './components/pages/RoadmapPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { SkillAssessmentPage } from './components/pages/SkillAssessmentPage';
import { SkillGapAnalysisPage } from './components/pages/SkillGapAnalysisPage';
import { WorldAtlasPage } from './components/pages/WorldAtlasPage';
import { WorldDetailPage } from './components/pages/WorldDetailPage';
import { ReviewerWorkspacePage } from './components/pages/ReviewerWorkspacePage';
import { ToastProvider } from './components/ui/ToastProvider';
import { LearningJourneyProvider } from './context/LearningJourneyContext';
import { NovaProvider } from './context/NovaConversationContext';
import { curriculumErrors } from './data/loadCurriculum';
import { useUserProfile } from './hooks/useUserProfile';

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
    setInterfaceModeOverride,
    cloudSyncStatus,
    lastSyncedAt,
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
      updateOnboardingState={updateOnboardingState}
      saveQuizDraft={saveQuizDraft}
      clearQuizDraft={clearQuizDraft}
      saveArenaDraft={saveArenaDraft}
      incrementArenaFailure={incrementArenaFailure}
      setLearningSectionProgress={setLearningSectionProgress}
      dismissNovaTip={dismissNovaTip}
      setInterfaceModeOverride={setInterfaceModeOverride}
    >
      <NovaProvider user={user}>
        <AppLayout
          user={user}
          memoryOnly={memoryOnly}
          cloudSyncStatus={cloudSyncStatus}
          lastSyncedAt={lastSyncedAt}
          onLogout={logout}
        >
          <ScrollToTop />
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
