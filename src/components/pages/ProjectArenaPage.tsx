import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  FolderGit2,
  Search,
  Star,
  Wrench,
} from 'lucide-react';
import { getRoute, isLevelCompleted, roles } from '../../data/loadCurriculum';
import { PROJECT_CATALOG, type ProjectCatalogItem } from '../../data/projectCatalog';
import type { ProjectStatus, ProjectWorkspaceRecord, UserProfile } from '../../types/curriculum';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/LoadingSkeleton';
import { Modal } from '../ui/Modal';
import { ProgressIndicator } from '../ui/ProgressIndicator';
import { useToast } from '../ui/ToastProvider';
import { db, doc, setDoc, OperationType, logFirestoreError } from '../../utils/firebase';
import { serializeForFirestore } from '../../utils/firestoreSerialize';

interface ProjectArenaPageProps {
  user: UserProfile;
  saveProjectWorkspace: (projectId: string, record: ProjectWorkspaceRecord) => void;
  toggleSavedIdea: (projectId: string) => void;
  setProjectShowcasePublic: (isPublic: boolean) => void;
}

type ArenaTab = 'recommended' | 'explore' | 'my' | 'submitted' | 'capstone' | 'saved';

export function ProjectArenaPage({
  user,
  saveProjectWorkspace,
  toggleSavedIdea,
  setProjectShowcasePublic,
}: ProjectArenaPageProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<ArenaTab>('recommended');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');

  // Active Workspace / Details Modal state
  const [activeProject, setActiveProject] = useState<ProjectCatalogItem | null>(null);
  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);

  // Form state inside workspace
  const [notes, setNotes] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [docs, setDocs] = useState('');
  const [testingEvidence, setTestingEvidence] = useState('');
  const [limitations, setLimitations] = useState('');
  const [completedMilestones, setCompletedMilestones] = useState<number[]>([]);
  const [urlError, setUrlError] = useState('');

  // Capstone role selector
  const [selectedCapstoneRole, setSelectedCapstoneRole] = useState<string>(user.role);
  const capstoneRoute = getRoute(selectedCapstoneRole);
  const capstoneCompleted = isLevelCompleted('I8', user);
  const autoSaveTimerRef = useRef<number | null>(null);

  // Debounced auto-save when editing workspace notes, milestones, or URLs
  useEffect(() => {
    if (!workspaceModalOpen || !activeProject) return;
    const hasAnyInput =
      Boolean(notes.trim()) ||
      Boolean(repoUrl.trim()) ||
      Boolean(liveUrl.trim()) ||
      completedMilestones.length > 0;
    if (!hasAnyInput) return;

    if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = window.setTimeout(() => {
      const existing = user.projectWorkspaces[activeProject.id];
      const nextStatus: ProjectStatus =
        existing?.status === 'Verified' || existing?.status === 'Submitted'
          ? existing.status
          : completedMilestones.length === activeProject.milestones.length
          ? 'Ready for Submission'
          : 'In Progress';
      saveProjectWorkspace(activeProject.id, {
        projectId: activeProject.id,
        status: nextStatus,
        completedMilestones,
        notes,
        repoUrl: repoUrl.trim(),
        liveUrl: liveUrl.trim(),
        screenshots: existing?.screenshots ?? [],
        docs: docs.trim(),
        testingEvidence: testingEvidence.trim(),
        limitations: limitations.trim(),
        futurePlans: existing?.futurePlans ?? '',
        rubricScores: existing?.rubricScores ?? {},
        verified: nextStatus === 'Verified',
        ...(existing?.submissionDate ? { submissionDate: existing.submissionDate } : {}),
        updatedAt: new Date().toLocaleDateString(),
      });
    }, 600);

    return () => {
      if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, repoUrl, liveUrl, completedMilestones, workspaceModalOpen, activeProject?.id]);

  const openProjectWorkspace = (item: ProjectCatalogItem) => {
    setActiveProject(item);
    const existing = user.projectWorkspaces[item.id];
    setNotes(existing?.notes ?? '');
    setRepoUrl(existing?.repoUrl ?? '');
    setLiveUrl(existing?.liveUrl ?? '');
    setDocs(existing?.docs ?? '');
    setTestingEvidence(existing?.testingEvidence ?? '');
    setLimitations(existing?.limitations ?? '');
    setCompletedMilestones(existing?.completedMilestones ?? []);
    setUrlError('');
    setWorkspaceModalOpen(true);
  };

  const handleToggleMilestone = (idx: number) => {
    setCompletedMilestones((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx].sort((a, b) => a - b)
    );
  };

  const handleSaveWorkspace = async (statusToSet: ProjectStatus = 'In Progress') => {
    if (!activeProject) return;

    if (repoUrl.trim()) {
      try {
        const u = new URL(repoUrl.trim());
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          setUrlError('Enter a valid repository URL starting with https://');
          return;
        }
      } catch {
        setUrlError('Invalid repository URL.');
        return;
      }
    }

    const isDone = completedMilestones.length === activeProject.milestones.length;
    const finalStatus: ProjectStatus =
      statusToSet === 'Verified'
        ? 'Verified'
        : statusToSet === 'Submitted' || statusToSet === 'Ready for Submission'
        ? 'Submitted'
        : isDone
        ? 'Ready for Submission'
        : 'In Progress';

    const record: ProjectWorkspaceRecord = {
      projectId: activeProject.id,
      status: finalStatus,
      completedMilestones,
      notes: notes.trim(),
      repoUrl: repoUrl.trim(),
      liveUrl: liveUrl.trim(),
      screenshots: [],
      docs: docs.trim(),
      testingEvidence: testingEvidence.trim(),
      limitations: limitations.trim(),
      futurePlans: '',
      rubricScores: {},
      verified: finalStatus === 'Verified',
      ...(finalStatus === 'Submitted' || finalStatus === 'Verified'
        ? { submissionDate: new Date().toLocaleDateString() }
        : {}),
      updatedAt: new Date().toLocaleDateString(),
    };

    saveProjectWorkspace(activeProject.id, record);

    if (finalStatus === 'Submitted' && user.uid) {
      const submissionId = `sub_${user.uid}_${activeProject.id}`;
      const submissionPath = `submissions/${submissionId}`;
      try {
        await setDoc(
          doc(db, 'submissions', submissionId),
          serializeForFirestore({
            id: submissionId,
            studentUid: user.uid,
            studentName: user.name || 'Explorer',
            projectId: activeProject.id,
            projectTitle: activeProject.title,
            category: activeProject.category,
            repoUrl: repoUrl.trim(),
            liveUrl: liveUrl.trim(),
            notes: notes.trim(),
            testingEvidence: testingEvidence.trim(),
            completedMilestones,
            status: 'Pending Review',
            submittedAt: new Date().toISOString(),
          }),
          { merge: true }
        );
        showToast(
          'Project Submitted for Review',
          `${activeProject.title} has entered the reviewer verification queue.`,
          'success'
        );
      } catch (err) {
        logFirestoreError(err, OperationType.WRITE, submissionPath);
        showToast(
          'Saved Locally · Cloud Submission Pending',
          'Your project workspace was saved locally, but submitting to the Firestore review queue failed. Please retry once connected.',
          'warning'
        );
      }
    } else {
      showToast('Project Progress Saved', `${activeProject.title} status updated to ${finalStatus}.`, 'success');
    }
    setWorkspaceModalOpen(false);
  };

  // Remove self-approval shortcut; submissions are evaluated by authorized reviewers in /reviewer.

  const routeSequenceSet = new Set(getRoute(user.role).sequence);
  const roleCategoryPrefs: Record<string, string[]> = {
    'Web developer': ['Web Development', 'Databases', 'Programming'],
    'AI/ML engineer': ['AI & ML', 'Programming', 'DSA'],
    'Embedded developer': ['Embedded & IoT', 'Programming', 'DSA'],
    'Cloud engineer': ['Cloud & Software Engineering', 'Databases', 'Web Development'],
    'Software developer': ['Programming', 'DSA', 'Databases', 'Web Development'],
    'Defensive security analyst': ['Defensive Cybersecurity', 'Databases', 'Programming'],
  };
  const preferredCategories = roleCategoryPrefs[user.role] ?? ['Programming', 'Web Development'];

  const recommendedProjectsList = [...PROJECT_CATALOG]
    .sort((a, b) => {
      const scoreItem = (item: ProjectCatalogItem) => {
        const catRank = preferredCategories.indexOf(item.category);
        const catScore = catRank === 0 ? 30 : catRank === 1 ? 18 : catRank === 2 ? 10 : 0;
        const prereqOverlap = item.prerequisiteLevelIds.filter((id) => routeSequenceSet.has(id)).length * 4;
        return catScore + prereqOverlap;
      };
      return scoreItem(b) - scoreItem(a);
    })
    .slice(0, 4);

  const savedIdeasSet = new Set(user.projectSavedIdeas ?? []);
  const savedProjectsList = PROJECT_CATALOG.filter((item) => savedIdeasSet.has(item.id));
  const myProjectsList = PROJECT_CATALOG.filter((item) => {
    const ws = user.projectWorkspaces[item.id];
    return ws && ws.status !== 'Not Started';
  });
  const submittedProjectsList = PROJECT_CATALOG.filter((item) => {
    const ws = user.projectWorkspaces[item.id];
    return ws && ['Submitted', 'Under Review', 'Verified'].includes(ws.status);
  });

  const activeCatalogSource =
    activeTab === 'recommended'
      ? recommendedProjectsList
      : activeTab === 'saved'
      ? savedProjectsList
      : PROJECT_CATALOG;

  const filteredCatalog = activeCatalogSource.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesDiff = selectedDifficulty === 'All' || item.difficulty === selectedDifficulty;
    return matchesSearch && matchesCat && matchesDiff;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <header className="sb-card border-[#22D3EE]/25 bg-gradient-to-br from-[#0E172C] via-[#0B1222] to-[#060A14] p-4 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 sm:gap-6">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
              <Wrench className="h-4 w-4 shrink-0" />
              <span>Project Arena · Innovation Workshop</span>
            </div>
            <h1 className="text-2xl font-bold text-[#F8FAFC] break-words sm:text-4xl">
              Turn knowledge into demonstrable builds.
            </h1>
            <p className="max-w-2xl mb-0 text-xs sm:text-sm text-[#A8B3CF]">
              Architect practical applications, record repository milestones, and complete career capstone challenges for your technical portfolio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <ContinueAdventureButton size="sm" compact />
            <Button
              variant="violet"
              size="sm"
              onClick={() => setActiveTab('capstone')}
            >
              <Award className="h-4 w-4" />
              <span>Career Capstone (I8)</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/passport')}
            >
              <span>View Passport</span>
            </Button>
          </div>
        </div>
      </header>

      <ContextualNovaTip context="projects" />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#A8B3CF]/15 pb-3" role="tablist" aria-label="Project arena views">
        {[
          { id: 'recommended', label: 'Recommended', count: recommendedProjectsList.length },
          { id: 'explore', label: 'Explore Projects', count: PROJECT_CATALOG.length },
          { id: 'my', label: 'My Projects', count: myProjectsList.length },
          { id: 'submitted', label: 'Submitted & Verified', count: submittedProjectsList.length },
          { id: 'capstone', label: 'Capstone Challenge', count: 6 },
          { id: 'saved', label: 'Saved Ideas', count: savedProjectsList.length },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id as ArenaTab)}
              className={`min-h-[42px] sm:min-h-[36px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'border border-[#22D3EE]/50 bg-[#17223B] text-[#22D3EE]'
                  : 'border border-transparent bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: RECOMMENDED OR EXPLORE */}
      {(activeTab === 'recommended' || activeTab === 'explore' || activeTab === 'saved') && (
        <div className="space-y-6">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="relative w-full min-w-0 sm:flex-1 sm:min-w-[240px]">
              <Search className="absolute top-3.5 sm:top-3 left-3 h-4 w-4 text-[#A8B3CF]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects by title, description, or skill..."
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-[12px] border border-[#A8B3CF]/20 bg-[#10182B] pl-9 pr-4 py-2 text-xs text-[#F8FAFC] placeholder:text-[#A8B3CF]/50"
              />
            </div>

            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="min-h-[44px] sm:min-h-[38px] w-full sm:w-auto rounded-[12px] border border-[#A8B3CF]/20 bg-[#10182B] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                <option value="All">All Categories</option>
                <option value="Programming">Programming</option>
                <option value="DSA">DSA</option>
                <option value="Databases">Databases</option>
                <option value="Web Development">Web Development</option>
                <option value="AI & ML">AI & ML</option>
                <option value="Embedded & IoT">Embedded & IoT</option>
                <option value="Cloud & Software Engineering">Cloud & Software Engineering</option>
                <option value="Defensive Cybersecurity">Defensive Cybersecurity</option>
              </select>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="min-h-[44px] sm:min-h-[38px] w-full sm:w-auto rounded-[12px] border border-[#A8B3CF]/20 bg-[#10182B] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                <option value="All">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Capstone">Capstone</option>
              </select>
            </div>
          </div>

          {/* Project Cards Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCatalog.map((item) => {
              const ws = user.projectWorkspaces[item.id];
              const isSaved = savedIdeasSet.has(item.id);
              const status = ws?.status ?? 'Not Started';

              return (
                <div key={item.id} className="sb-card flex flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-semibold text-[#22D3EE]">{item.category}</span>
                      <span
                        className={`font-semibold ${
                          item.difficulty === 'Beginner'
                            ? 'text-[#64F4C3]'
                            : item.difficulty === 'Intermediate'
                            ? 'text-[#22D3EE]'
                            : 'text-[#C4B5FD]'
                        }`}
                      >
                        · {item.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#F8FAFC]">{item.title}</h3>
                    <p className="m-0 text-xs text-[#A8B3CF] line-clamp-3">{item.description}</p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.skills.slice(0, 3).map((s) => (
                        <span key={s} className="rounded-md bg-[#17223B] px-2 py-1 font-mono text-[10px] text-[#A8B3CF]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[#A8B3CF]/15 pt-4">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#A8B3CF]">Est. ~{item.estimatedHours}h</span>
                      <span
                        className={`font-semibold ${
                          status === 'Verified'
                            ? 'text-[#64F4C3]'
                            : status === 'In Progress'
                            ? 'text-[#22D3EE]'
                            : 'text-[#A8B3CF]'
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() => openProjectWorkspace(item)}
                      >
                        <span>{status === 'Not Started' ? 'Start Project' : 'Open Workspace'}</span>
                      </Button>
                      <button
                        type="button"
                        onClick={() => toggleSavedIdea(item.id)}
                        aria-label={isSaved ? `Remove ${item.title} from saved ideas` : `Save ${item.title} for later`}
                        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border p-2.5 transition-colors ${
                          isSaved
                            ? 'border-[#FBBF24] bg-[#FBBF24]/20 text-[#FBBF24]'
                            : 'border-[#A8B3CF]/20 bg-[#17223B] text-[#A8B3CF] hover:text-[#F8FAFC]'
                        }`}
                        title="Save idea for later"
                      >
                        <Star className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredCatalog.length === 0 && (
            <EmptyState
              icon={activeTab === 'saved' ? <Star className="h-5 w-5" /> : <Search className="h-5 w-5" />}
              title={
                activeTab === 'saved'
                  ? 'No saved project ideas yet'
                  : 'No projects match these filters'
              }
              description={
                activeTab === 'saved'
                  ? 'Bookmark project briefs from Explore Projects so you can compare scopes before building.'
                  : 'Clear your search query or category filters to see the full project catalog.'
              }
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedDifficulty('All');
                    setActiveTab('explore');
                  }}
                >
                  {activeTab === 'saved' ? 'Explore All Projects' : 'Reset Filters'}
                </Button>
              }
            />
          )}
        </div>
      )}

      {/* TAB CONTENT: MY PROJECTS / WORKSPACE VIEW */}
      {activeTab === 'my' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#F8FAFC]">My In-Progress & Active Projects</h2>
          {myProjectsList.length === 0 ? (
            <EmptyState
              icon={<Wrench className="h-5 w-5" />}
              title="No active project workspaces yet"
              description="Open any project brief to track milestones, repository links, and testing notes."
              action={
                <Button variant="primary" size="sm" onClick={() => setActiveTab('explore')}>
                  Explore Project Library
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myProjectsList.map((item) => {
                const ws = user.projectWorkspaces[item.id];
                const pct = Math.round(((ws?.completedMilestones?.length ?? 0) / item.milestones.length) * 100);
                return (
                  <div key={item.id} className="sb-card p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#22D3EE]">{item.category}</span>
                      <span className="font-mono font-bold text-[#64F4C3]">{ws?.status}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#F8FAFC]">{item.title}</h3>
                    <ProgressIndicator value={ws?.completedMilestones?.length ?? 0} max={item.milestones.length} label={`Milestones completed (${pct}%)`} tone="mint" />
                    <Button variant="secondary" size="sm" onClick={() => openProjectWorkspace(item)}>
                      Resume Workspace
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: SUBMITTED & VERIFIED */}
      {activeTab === 'submitted' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#F8FAFC]">Submitted & Verified Projects</h2>
          {submittedProjectsList.length === 0 ? (
            <EmptyState
              icon={<FolderGit2 className="h-5 w-5" />}
              title="No submitted or verified projects yet"
              description="Complete project milestones in your workspace and submit a repository link for review."
              action={
                <Button variant="primary" size="sm" onClick={() => setActiveTab('explore')}>
                  Browse Projects
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {submittedProjectsList.map((item) => {
                const ws = user.projectWorkspaces[item.id];
                return (
                  <div key={item.id} className="sb-card p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#64F4C3]">Submitted: {ws?.submissionDate}</span>
                      <span className="font-bold text-[#FBBF24]">{ws?.status}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#F8FAFC]">{item.title}</h3>
                    <p className="m-0 text-xs text-[#A8B3CF]">{ws?.notes || 'No summary provided.'}</p>
                    {ws?.repoUrl && (
                      <a
                        href={ws.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 text-xs text-[#22D3EE] hover:underline break-all"
                      >
                        <FolderGit2 className="h-3.5 w-3.5 shrink-0" />
                        <span>Repository Link</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: CAREER CAPSTONE CHALLENGE */}
      {activeTab === 'capstone' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {roles.map((rName) => {
              const active = rName === selectedCapstoneRole;
              return (
                <button
                  key={rName}
                  type="button"
                  onClick={() => setSelectedCapstoneRole(rName)}
                  className={`min-h-[42px] sm:min-h-[36px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#FBBF24] bg-[#FBBF24]/15 text-[#FBBF24]'
                      : 'border-[#A8B3CF]/20 bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  {getRoute(rName).project.slice(0, 24)}… ({rName})
                </button>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="sb-card space-y-5 p-4 sm:p-6">
              <div>
                <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
                  Career Capstone · {selectedCapstoneRole}
                </div>
                <h2 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
                  {capstoneRoute.project}
                </h2>
                <p className="mt-2 text-sm text-[#A8B3CF]">
                  Final milestone of your {selectedCapstoneRole} learning path. Satisfying all acceptance checks awards 250 XP for level I8 and unlocks the Citadel Champion achievement.
                </p>
              </div>

              <div className="space-y-2.5">
                <span className="font-mono text-xs font-semibold text-[#64F4C3]">Mandatory Acceptance Checks:</span>
                {capstoneRoute.checks.map((check, idx) => (
                  <div key={check} className="flex gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/60 p-3.5 text-xs text-[#F8FAFC]">
                    <span className="font-mono font-bold text-[#64F4C3]">0{idx + 1}</span>
                    <span>{check}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#A8B3CF]/15 pt-4">
                <span className="font-mono text-xs font-semibold text-[#22D3EE]">Evidence Specification:</span>
                <p className="mt-1.5 mb-0 text-xs text-[#A8B3CF]">{capstoneRoute.evidence}</p>
              </div>

              <Button
                variant="violet"
                className="w-full"
                onClick={() => navigate('/quest/I8')}
              >
                <span>{capstoneCompleted ? 'Review Capstone (I8 Completed)' : 'Open Capstone Level I8'}</span>
                <CheckCircle2 className="h-4 w-4" />
              </Button>
            </section>

            <section className="sb-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#22D3EE]">Capstone Status</span>
                <span className={`font-mono text-xs font-bold ${capstoneCompleted ? 'text-[#64F4C3]' : 'text-[#FBBF24]'}`}>
                  {capstoneCompleted ? 'Verified · 250 XP' : 'Pending Prerequisites'}
                </span>
              </div>
              <p className="text-xs text-[#A8B3CF]">
                To verify this capstone, complete all prerequisite levels on your {selectedCapstoneRole} roadmap, including Portfolio (I6) and Interview Studio (I7), then submit your evidence via level I8.
              </p>
              <div className="sb-surface p-4 text-xs space-y-2">
                <strong className="text-[#F8FAFC]">Rewards upon verification:</strong>
                <ul className="m-0 space-y-1 pl-4 text-[#A8B3CF]">
                  <li>250 Verified XP</li>
                  <li>Citadel Champion Achievement unlock</li>
                  <li>Permanent record in Skill Passport</li>
                </ul>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* PROJECT WORKSPACE / DETAILS MODAL */}
      {workspaceModalOpen && activeProject && (
        <Modal
          open={workspaceModalOpen}
          onClose={() => setWorkspaceModalOpen(false)}
          title={`Project Workshop · ${activeProject.title}`}
          subtitle={`${activeProject.category} · ${activeProject.difficulty} · ~${activeProject.estimatedHours}h`}
          maxWidthClass="max-w-3xl"
        >
          <div className="space-y-6 max-h-[75dvh] overflow-y-auto pr-1 sm:pr-2">
            <div>
              <p className="text-sm text-[#F8FAFC] leading-relaxed">{activeProject.description}</p>
              <div className="mt-3 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-4 text-xs space-y-2">
                <strong className="text-[#22D3EE]">Problem Statement:</strong>
                <p className="m-0 text-[#A8B3CF]">{activeProject.problemStatement}</p>
              </div>
            </div>

            {/* Milestones Checklist */}
            <div className="space-y-2.5">
              <span className="font-mono text-xs font-semibold text-[#64F4C3]">
                Implementation Milestones ({completedMilestones.length}/{activeProject.milestones.length})
              </span>
              <div className="space-y-2">
                {activeProject.milestones.map((m, idx) => {
                  const checked = completedMilestones.includes(idx);
                  return (
                    <label
                      key={idx}
                      className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border p-3 text-xs transition-colors ${
                        checked
                          ? 'border-[#64F4C3]/40 bg-[#64F4C3]/10 text-[#F8FAFC]'
                          : 'border-[#A8B3CF]/15 bg-[#080D1A] text-[#A8B3CF] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleMilestone(idx)}
                        className="h-4 w-4 shrink-0 accent-[#64F4C3]"
                      />
                      <span className="min-w-0 break-words">{m}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Submission Form Fields */}
            <div className="space-y-4 border-t border-[#A8B3CF]/15 pt-4">
              <div className="font-mono text-xs font-semibold text-[#22D3EE]">Submission & Repository Evidence</div>
              
              <label className="block text-xs font-medium text-[#F8FAFC]">
                Repository URL (GitHub / GitLab)
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => {
                    setRepoUrl(e.target.value);
                    if (urlError) setUrlError('');
                  }}
                  placeholder="https://github.com/username/project"
                  className="mt-1 min-h-[44px] sm:min-h-[38px] w-full rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2 font-mono text-xs text-[#F8FAFC]"
                />
              </label>
              {urlError && <p className="m-0 text-xs text-[#FBBF24]">{urlError}</p>}

              <label className="block text-xs font-medium text-[#F8FAFC]">
                Live Demo URL (Optional)
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://project.vercel.app"
                  className="mt-1 min-h-[44px] sm:min-h-[38px] w-full rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2 font-mono text-xs text-[#F8FAFC]"
                />
              </label>

              <label className="block text-xs font-medium text-[#F8FAFC]">
                Personal Notes & Implementation Summary
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Summarize key features, architecture, and learnings..."
                  className="mt-1 w-full rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] p-3 text-xs text-[#F8FAFC]"
                />
              </label>
            </div>

            {/* Evaluation Rubric Breakdown */}
            <div className="border-t border-[#A8B3CF]/15 pt-4 space-y-2">
              <div className="font-mono text-xs font-semibold text-[#FBBF24]">Structured Evaluation Rubric (100 Marks)</div>
              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                {activeProject.rubric.map((r, rIdx) => (
                  <div key={rIdx} className="sb-surface p-3 space-y-1">
                    <div className="flex justify-between font-bold text-[#F8FAFC]">
                      <span>{r.criterion}</span>
                      <span className="font-mono text-[#64F4C3]">{r.maxMarks} pts</span>
                    </div>
                    <p className="m-0 text-[11px] text-[#A8B3CF]">{r.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/15 pt-4">
              <Button variant="secondary" size="sm" onClick={() => handleSaveWorkspace('In Progress')}>
                Save Progress
              </Button>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm" onClick={() => handleSaveWorkspace('Ready for Submission')}>
                  Submit for Review
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { setWorkspaceModalOpen(false); navigate('/reviewer'); }}>
                  Track Status in Reviewer Portal
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
