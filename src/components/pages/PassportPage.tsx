import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Code2,
  Compass,
  Download,
  ExternalLink,
  FolderGit2,
  Printer,
  Route,
  ShieldCheck,
  Star,
  Swords,
  Target,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  getEarnedXp,
  getPassedQuizCount,
  getPlayerRank,
  getRoute,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levels,
  levelsById,
  worlds,
} from '../../data/loadCurriculum';
import { PROJECT_CATALOG } from '../../data/projectCatalog';
import type { UserProfile } from '../../types/curriculum';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface PassportPageProps {
  user: UserProfile;
  onToggleFavourite?: (achievementId: string) => void;
}

export function PassportPage({ user, onToggleFavourite }: PassportPageProps) {
  const navigate = useNavigate();

  // Export / Print Modal State
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportSections, setExportSections] = useState({
    profile: true,
    skills: true,
    worlds: true,
    coding: true,
    projects: true,
    achievements: true,
    roadmap: true,
  });

  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);
  const passedQuizCount = getPassedQuizCount(user.scores);
  const route = getRoute(user.role);

  // Verified levels count
  const verifiedLevels = useMemo(
    () => levels.filter((l) => isLevelCompleted(l.id, user)),
    [user]
  );

  // Coding arena exercises count
  const completedPracticeLevelIds = useMemo(
    () =>
      Object.keys(user.practiceDone).filter(
        (id) => (user.practiceDone[id]?.length ?? 0) > 0 && Boolean(levelsById[id])
      ),
    [user.practiceDone]
  );

  // Defeated boss levels
  const defeatedBossLevelIds = useMemo(
    () =>
      Object.keys(user.bossCleared).filter(
        (id) => Boolean(user.bossCleared[id]) && Boolean(levelsById[id])
      ),
    [user.bossCleared]
  );

  // Extract skills from completed levels & diagnostics
  const demonstratedSkills = useMemo(() => {
    const map = new Map<
      string,
      {
        skillName: string;
        levels: string[];
        conceptualPassed: number;
        practicalPassed: number;
        projectsCount: number;
        lastDate: string;
      }
    >();

    for (const lvl of levels) {
      const qPassed = hasPassedQuiz(lvl.id, user);
      const pPassed = hasCompletedPractice(lvl.id, user);
      if (qPassed || pPassed || user.bossCleared[lvl.id]) {
        const topics = (lvl.topics ?? '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
        for (const topic of topics) {
          const existing = map.get(topic) ?? {
            skillName: topic,
            levels: [],
            conceptualPassed: 0,
            practicalPassed: 0,
            projectsCount: 0,
            lastDate: new Date().toLocaleDateString(),
          };
          if (!existing.levels.includes(lvl.id)) existing.levels.push(lvl.id);
          if (qPassed) existing.conceptualPassed += 1;
          if (pPassed) existing.practicalPassed += 1;
          map.set(topic, existing);
        }
      }
    }

    return Array.from(map.values());
  }, [user]);

  // Project portfolio entries
  const portfolioProjects = useMemo(() => {
    const list = [];
    // Workspaces
    for (const [projId, ws] of Object.entries(user.projectWorkspaces ?? {})) {
      const catItem = PROJECT_CATALOG.find((p) => p.id === projId);
      if (catItem) {
        list.push({
          id: projId,
          title: catItem.title,
          category: catItem.category,
          problemStatement: catItem.problemStatement,
          techStack: catItem.techStack,
          status: ws.status,
          verified: ws.verified,
          repoUrl: ws.repoUrl,
          liveUrl: ws.liveUrl,
          completedMilestones: ws.completedMilestones.length,
          totalMilestones: catItem.milestones.length,
          updatedAt: ws.updatedAt,
        });
      }
    }
    // Capstone Drafts
    for (const [roleName, draft] of Object.entries(user.projectDrafts ?? {})) {
      if (draft.summary?.trim()) {
        list.push({
          id: `capstone-${roleName}`,
          title: `${roleName} Capstone Build`,
          category: 'Capstone Challenge',
          problemStatement: draft.summary,
          techStack: [roleName],
          status: draft.repoUrl?.trim() ? 'Ready for Review' : 'Draft in Progress',
          verified: false,
          repoUrl: draft.repoUrl,
          liveUrl: '',
          completedMilestones: draft.contribution?.trim() ? 3 : 2,
          totalMilestones: 4,
          updatedAt: draft.updatedAt,
        });
      }
    }
    return list;
  }, [user.projectWorkspaces, user.projectDrafts]);

  // Favourite pinned achievements
  const favouriteAchievements = useMemo(() => {
    const favIds = user.favouriteAchievements ?? [];
    return ACHIEVEMENTS.filter((a) => favIds.includes(a.id) && a.isUnlocked(user));
  }, [user]);

  // Trigger browser print
  const handlePrint = () => {
    setExportModalOpen(false);
    window.print();
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header / Print Button */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5 print:hidden">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
            Official Technical Learning Record
          </span>
          <h1 className="mt-1.5 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            Skill Passport
          </h1>
          <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
            A verified, portfolio-ready credential of your engineering progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={() => setExportModalOpen(true)}>
            <Download className="h-4 w-4 text-[#22D3EE]" />
            <span>Export / Print PDF</span>
          </Button>
          <Button variant="ghost" onClick={() => navigate('/achievements')}>
            <Award className="h-4 w-4 text-[#FBBF24]" />
            <span>Trophy Room</span>
          </Button>
        </div>
      </header>

      {Object.values(exportSections).some((v) => !v) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#22D3EE]/30 bg-[#0B1528] px-4 py-2.5 text-xs text-[#A8B3CF] print:hidden">
          <span>Some Skill Passport sections are hidden based on your Export filter selection.</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setExportSections({
                profile: true,
                skills: true,
                worlds: true,
                coding: true,
                projects: true,
                achievements: true,
                roadmap: true,
              })
            }
          >
            Show All Sections
          </Button>
        </div>
      )}

      {/* A. STUDENT PROFILE HEADER */}
      <section className={`sb-card border-[#64F4C3]/20 bg-gradient-to-br from-[#0E172C] via-[#0B1222] to-[#060A14] p-4 sm:p-8 space-y-6 print:border-slate-300 print:p-4 ${exportSections.profile ? '' : 'hidden print:hidden'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-6">
          <div className="flex flex-col items-start sm:flex-row sm:items-center gap-4 sm:gap-6 min-w-0 flex-1">
            <PlayerAvatar user={user} size="lg" showBadge />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] break-words">
                  {user.name}
                </h2>
                {user.nickname && (
                  <span className="text-lg font-medium text-[#22D3EE]">
                    “{user.nickname}”
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A8B3CF] font-mono">
                <span>ID: <strong className="text-[#F8FAFC]">{user.playerId}</strong></span>
                <span aria-hidden="true">·</span>
                <span>{user.department}</span>
                <span aria-hidden="true">·</span>
                <span>{user.yearOfStudy}</span>
                <span aria-hidden="true">·</span>
                <span>Target Career: <strong className="text-[#64F4C3]">{user.role}</strong></span>
              </div>

              <p className="mt-3 mb-0 text-xs sm:text-sm text-[#A8B3CF] max-w-3xl leading-relaxed">
                Student engineer progressing through SECOND BELL Track B computing curriculum.
                Currently holding <strong className="text-[#F8FAFC]">Rank {rank.level} ({rank.title})</strong> with{' '}
                <strong className="tabular-nums text-[#FBBF24]">{earnedXp.toLocaleString()} verified XP</strong> and{' '}
                <strong className="tabular-nums text-[#64F4C3]">{verifiedLevels.length} fully verified curriculum levels</strong>.
              </p>
            </div>
          </div>

          <div className="hidden sm:flex flex-col items-end font-mono text-[11px] text-[#A8B3CF] shrink-0">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#64F4C3]">
              <ShieldCheck className="h-4 w-4" />
              {user.uid ? 'CLOUD SYNCED RECORD' : 'LOCAL RECORD VERIFIED'}
            </span>
            <span className="mt-1 tabular-nums">Track B · 48-Level Standard</span>
          </div>
        </div>

        {/* 4 Core Summary Figures (Clean typographic metric bar) */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-5 border-t border-[#A8B3CF]/15 font-mono">
          <div className="border-l-2 border-[#64F4C3]/60 pl-3.5">
            <div className="text-[11px] text-[#64F4C3] uppercase font-semibold">Verified XP</div>
            <div className="mt-1 text-2xl font-bold text-[#F8FAFC] tabular-nums">{earnedXp.toLocaleString()}</div>
            <div className="text-[10px] text-[#A8B3CF]">Max 7,300 Track B</div>
          </div>
          <div className="border-l-2 border-[#22D3EE]/60 pl-3.5">
            <div className="text-[11px] text-[#22D3EE] uppercase font-semibold">Quizzes Passed</div>
            <div className="mt-1 text-2xl font-bold text-[#F8FAFC] tabular-nums">{passedQuizCount} / 48</div>
            <div className="text-[10px] text-[#A8B3CF]">Score 4/5+ on MCQs</div>
          </div>
          <div className="border-l-2 border-[#8B5CF6]/60 pl-3.5">
            <div className="text-[11px] text-[#C4B5FD] uppercase font-semibold">Arena Practiced</div>
            <div className="mt-1 text-2xl font-bold text-[#F8FAFC] tabular-nums">{completedPracticeLevelIds.length}</div>
            <div className="text-[10px] text-[#A8B3CF]">Verified coding levels</div>
          </div>
          <div className="border-l-2 border-[#FBBF24]/60 pl-3.5">
            <div className="text-[11px] text-[#FBBF24] uppercase font-semibold">Bosses Cleared</div>
            <div className="mt-1 text-2xl font-bold text-[#F8FAFC] tabular-nums">{defeatedBossLevelIds.length} / 48</div>
            <div className="text-[10px] text-[#A8B3CF]">Evaluated boss rubrics</div>
          </div>
        </div>
      </section>

      {/* B. DEMONSTRATED SKILLS TABLE */}
      <section className={`sb-card p-4 sm:p-6 space-y-4 ${exportSections.skills ? '' : 'hidden print:hidden'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Demonstrated Technical Skills</span>
          </div>
          <span className="font-mono text-xs text-[#A8B3CF]">
            {demonstratedSkills.length} skills evidenced
          </span>
        </div>

        {demonstratedSkills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#A8B3CF]/15 font-mono text-[#A8B3CF] uppercase">
                  <th className="py-2.5 pr-4">Skill Domain</th>
                  <th className="py-2.5 px-3">Proficiency Classification</th>
                  <th className="py-2.5 px-3">Conceptual Checks</th>
                  <th className="py-2.5 px-3">Practical Proof</th>
                  <th className="py-2.5 px-3">Verified Levels</th>
                  <th className="py-2.5 pl-3 text-right">Demonstrated Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A8B3CF]/10">
                {demonstratedSkills.slice(0, 12).map((s) => {
                  const classification =
                    s.conceptualPassed >= 2 && s.practicalPassed >= 1
                      ? 'Intermediate'
                      : s.conceptualPassed >= 1
                      ? 'Developing'
                      : 'Beginner';
                  return (
                    <tr key={s.skillName} className="hover:bg-[#17223B]/30 transition-colors">
                      <td className="py-2.5 pr-4 font-semibold text-[#F8FAFC]">{s.skillName}</td>
                      <td className="py-2.5 px-3 font-mono">
                        <span
                          className={`font-semibold ${
                            classification === 'Intermediate'
                              ? 'text-[#64F4C3]'
                              : classification === 'Developing'
                              ? 'text-[#22D3EE]'
                              : 'text-[#FBBF24]'
                          }`}
                        >
                          {classification}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#A8B3CF]">{s.conceptualPassed} Passed (MCQs)</td>
                      <td className="py-2.5 px-3 text-[#A8B3CF]">{s.practicalPassed} Verified</td>
                      <td className="py-2.5 px-3 font-mono text-[#64F4C3]">{s.levels.slice(0, 4).join(', ')}</td>
                      <td className="py-2.5 pl-3 text-right font-mono text-[#A8B3CF]">{s.lastDate}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A8B3CF]/12 bg-[#060A14]/60 p-4">
            <p className="m-0 text-xs text-[#A8B3CF]">
              No demonstrated skills recorded yet. Run a diagnostic assessment or pass a quest to build verified evidence.
            </p>
            <div className="flex flex-wrap gap-2 print:hidden">
              <Button variant="primary" size="sm" onClick={() => navigate('/assessment')}>
                <Target className="h-3.5 w-3.5" />
                <span>Skill Assessment</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate('/worlds')}>
                <Compass className="h-3.5 w-3.5" />
                <span>Explore Worlds</span>
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* C. COMPLETED LEARNING WORLDS */}
      <section className={`sb-card p-4 sm:p-6 space-y-4 ${exportSections.worlds ? '' : 'hidden print:hidden'}`}>
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>Completed Learning Worlds (Track B)</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {worlds.map((w, idx) => {
            const completedInWorld = w.levelIds.filter((id) => isLevelCompleted(id, user)).length;
            const pct = Math.round((completedInWorld / w.levelIds.length) * 100);
            const worldXp = w.levelIds.reduce((sum, id) => sum + (levelsById[id]?.xp ?? 0), 0);
            return (
              <div key={w.name} className="sb-surface p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-[#A8B3CF]">
                    <span>World {idx + 1}</span>
                    <span className="text-[#FBBF24]">{worldXp} XP</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-[#F8FAFC]">{w.name}</h3>
                  <div className="mt-3">
                    <ProgressIndicator value={completedInWorld} max={w.levelIds.length} label="Progress" />
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-[#A8B3CF]/10 flex items-center justify-between text-[11px] font-mono text-[#A8B3CF]">
                  <span>{completedInWorld} / {w.levelIds.length} Verified</span>
                  <span className={pct === 100 ? 'text-[#64F4C3] font-bold' : ''}>{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* D. CODING AND PRACTICAL EVIDENCE */}
      <section className={`sb-card p-4 sm:p-6 space-y-4 ${exportSections.coding ? '' : 'hidden print:hidden'}`}>
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
          <Code2 className="h-4 w-4 shrink-0" />
          <span>Coding Arena & Boss Battle Verifications</span>
        </div>

        {completedPracticeLevelIds.length > 0 || defeatedBossLevelIds.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from(new Set([...completedPracticeLevelIds, ...defeatedBossLevelIds])).slice(0, 9).map((id) => (
              <div key={id} className="sb-surface p-3.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-bold text-[#22D3EE]">{id}</span>
                    <span className="text-[#A8B3CF]">{levelsById[id]?.world}</span>
                  </div>
                  <h4 className="mt-1 text-xs font-bold text-[#F8FAFC] truncate">{levelsById[id]?.title}</h4>
                </div>
                <div className="mt-3 pt-2 border-t border-[#A8B3CF]/10 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#64F4C3]">{user.practiceDone[id]?.length ?? 0}/3 Arena Passed</span>
                  {user.bossCleared[id] && (
                    <span className="inline-flex items-center gap-1 text-[#FBBF24]">
                      <Swords className="h-3 w-3" /> Defeated
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#A8B3CF] m-0">No coding arena or boss challenge verifications recorded yet.</p>
        )}
      </section>

      {/* E. PROJECT PORTFOLIO */}
      <section className={`sb-card p-4 sm:p-6 space-y-4 ${exportSections.projects ? '' : 'hidden print:hidden'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
            <FolderGit2 className="h-4 w-4 shrink-0" />
            <span>Practical Project Portfolio</span>
          </div>
          <span className="font-mono text-xs text-[#A8B3CF]">
            {portfolioProjects.length} projects documented
          </span>
        </div>

        {portfolioProjects.length > 0 ? (
          <div className="space-y-3">
            {portfolioProjects.map((p) => (
              <div key={p.id} className="sb-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#FBBF24]">{p.category}</span>
                    <span className="text-[#A8B3CF]">·</span>
                    <span className="font-mono text-[11px] text-[#64F4C3]">{p.status}</span>
                  </div>
                  <h4 className="mt-1 text-sm font-bold text-[#F8FAFC]">{p.title}</h4>
                  <p className="mt-1 text-xs text-[#A8B3CF] line-clamp-2">{p.problemStatement}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono text-[#22D3EE]">
                    {p.techStack.map((t) => (
                      <span key={t} className="rounded bg-[#10182B] px-1.5 py-0.5">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <span className="font-mono text-xs text-[#A8B3CF]">
                    {p.completedMilestones} / {p.totalMilestones} Milestones
                  </span>
                  {p.repoUrl ? (
                    <a
                      href={p.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono text-[#64F4C3] hover:underline"
                    >
                      <span>Repository</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] font-mono text-[#A8B3CF]">
                      {user.uid ? 'Cloud Workspace' : 'Local Workspace'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A8B3CF]/12 bg-[#060A14]/60 p-4">
            <p className="m-0 text-xs text-[#A8B3CF]">
              No projects in workspace yet. Open Project Arena to build and document portfolio deliverables.
            </p>
            <Button variant="secondary" size="sm" className="print:hidden" onClick={() => navigate('/projects')}>
              <FolderGit2 className="h-3.5 w-3.5 text-[#FBBF24]" />
              <span>Open Project Arena</span>
            </Button>
          </div>
        )}
      </section>

      {/* F. PINNED ACHIEVEMENTS SHOWCASE */}
      <section className={`sb-card p-4 sm:p-6 space-y-4 ${exportSections.achievements ? '' : 'hidden print:hidden'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#F472B6]">
            <Award className="h-4 w-4 shrink-0" />
            <span>Featured Achievements Showcase</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/achievements')} className="print:hidden">
            <span>Pin up to 5 in Trophy Room</span>
          </Button>
        </div>

        {favouriteAchievements.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favouriteAchievements.map((ach) => (
              <div key={ach.id} className="sb-surface p-3.5 flex items-start gap-3">
                <Star className="h-4 w-4 fill-[#FBBF24] text-[#FBBF24] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#F8FAFC]">{ach.title}</h4>
                  <p className="mt-0.5 text-[11px] text-[#A8B3CF] line-clamp-2">{ach.description}</p>
                  <div className="mt-1 font-mono text-[10px] text-[#64F4C3]">{ach.xpBonusLabel}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#A8B3CF] m-0">
            No favourite achievements pinned yet. Visit the Trophy Room and click the star icon on any earned badge to pin it here.
          </p>
        )}
      </section>

      {/* G. CAREER ROADMAP MILESTONES */}
      <section className={`sb-card p-4 sm:p-6 space-y-4 ${exportSections.roadmap ? '' : 'hidden print:hidden'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
            <Route className="h-4 w-4 shrink-0" />
            <span>{user.role} Roadmap Progress</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/roadmap')} className="print:hidden">
            <span>View Full Roadmap</span>
          </Button>
        </div>

        <div className="space-y-2">
          {route.sequence.map((lvlId, idx) => {
            const isDone = isLevelCompleted(lvlId, user);
            const lvl = levelsById[lvlId];
            return (
              <div
                key={lvlId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/40 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-[11px] text-[#A8B3CF] shrink-0">0{idx + 1}</span>
                  <span className="font-mono font-bold text-[#64F4C3] shrink-0">{lvlId}</span>
                  <span className="text-[#F8FAFC] break-words">{lvl?.title}</span>
                </div>
                <span
                  className={`font-mono font-semibold text-[11px] shrink-0 ${
                    isDone ? 'text-[#64F4C3]' : 'text-[#A8B3CF]'
                  }`}
                >
                  {isDone ? 'Verified' : 'Pending'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* MANDATORY LEGAL & ACADEMIC STATEMENT */}
      <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A]/80 p-5 text-center text-xs text-[#A8B3CF] leading-relaxed">
        <p className="m-0 max-w-3xl mx-auto">
          "This Skill Passport represents learning activities and demonstrated achievements
          recorded within SECOND BELL. It is not an accredited academic qualification or a
          guarantee of employment."
        </p>
        <div className="mt-2 font-mono text-[11px] text-[#64F4C3]">
          Generated on {new Date().toLocaleDateString()} · Second Bell Verifier Engine v2.0
        </div>
      </div>

      {/* Export / Print Modal */}
      <Modal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        title="Export Skill Passport"
        subtitle="Select sections to include in your print-ready technical portfolio."
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            {Object.entries({
              profile: 'Student Profile & Overview',
              skills: 'Demonstrated Technical Skills Matrix',
              worlds: 'Completed Learning Worlds Summary',
              coding: 'Coding Arena & Boss Verifications',
              projects: 'Practical Project Portfolio',
              achievements: 'Earned Achievements & Badges',
              roadmap: 'Career Roadmap Progress',
            }).map(([key, label]) => (
              <label key={key} className="flex min-h-[44px] items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-[#F8FAFC] cursor-pointer hover:bg-[#17223B]/50">
                <input
                  type="checkbox"
                  checked={exportSections[key as keyof typeof exportSections]}
                  onChange={(e) =>
                    setExportSections((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="h-4 w-4 shrink-0 rounded accent-[#64F4C3]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2.5 pt-3 border-t border-[#A8B3CF]/15">
            <Button variant="ghost" onClick={() => setExportModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handlePrint}>
              <Printer className="h-4 w-4" />
              <span>Print / Save as PDF</span>
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
