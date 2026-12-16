import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Code2,
  Flame,
  Radar,
  Route,
  Swords,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import {
  getEarnedXp,
  getNextEligibleQuest,
  getPassedQuizCount,
  getPlayerRank,
  getRoute,
  hasCompletedPractice,
  hasPassedQuiz,
  isLevelCompleted,
  levels,
  levelsById,
} from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { ContinueAdventureButton } from '../journey/ContinueAdventureButton';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface DashboardPageProps {
  user: UserProfile;
}

export function DashboardPage({ user }: DashboardPageProps) {
  const navigate = useNavigate();
  const { nextAction } = useLearningJourney();

  // Active Level / Last Visited
  const lastId = Object.hasOwn(levelsById, user.last) ? user.last : 'P1';
  const lastLevel = levelsById[lastId] ?? levels[0];
  const { nextLevel, earnedXp, rank, passedQuizCount, route, routeClearedCount, verifiedLevelsCount } =
    useMemo(() => {
      const eligibleId = getNextEligibleQuest(user);
      const earned = getEarnedXp(user);
      const userRoute = getRoute(user.role);
      return {
        nextLevel: levelsById[eligibleId] ?? levels[0],
        earnedXp: earned,
        rank: getPlayerRank(earned),
        passedQuizCount: getPassedQuizCount(user.scores),
        route: userRoute,
        routeClearedCount: userRoute.sequence.filter((id) => isLevelCompleted(id, user)).length,
        verifiedLevelsCount: levels.filter((l) => isLevelCompleted(l.id, user)).length,
      };
    }, [user]);

  // Coding problems solved
  const solvedExercisesCount = useMemo(() => {
    return Object.values(user.practiceDone ?? {}).reduce(
      (sum, arr) => sum + (arr?.length ?? 0),
      0
    );
  }, [user.practiceDone]);

  // Projects completed
  const projectsCount = useMemo(() => {
    const wsCount = Object.values(user.projectWorkspaces ?? {}).filter(
      (w) => w.status === 'Verified' || w.status === 'Ready for Submission' || w.status === 'Submitted'
    ).length;
    const draftCount = Object.values(user.projectDrafts ?? {}).filter((d) => Boolean(d.summary?.trim())).length;
    return wsCount + draftCount;
  }, [user.projectWorkspaces, user.projectDrafts]);

  // Skills demonstrated count
  const demonstratedSkillsCount = useMemo(() => {
    const set = new Set<string>();
    for (const lvl of levels) {
      if (hasPassedQuiz(lvl.id, user) || hasCompletedPractice(lvl.id, user)) {
        const topicsList =
          typeof lvl.topics === 'string'
            ? lvl.topics
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : [];
        for (const t of topicsList) set.add(t);
      }
    }
    return set.size;
  }, [user]);

  // Calculate genuine study streak from transactions and quiz attempts
  const streakDays = useMemo(() => {
    const timestamps: string[] = [];
    for (const tx of user.xpLedger ?? []) {
      if (tx.timestamp) timestamps.push(tx.timestamp.slice(0, 10));
    }
    for (const attempts of Object.values(user.quizAttempts ?? {})) {
      for (const a of attempts) {
        if (a.timestamp) timestamps.push(a.timestamp.slice(0, 10));
      }
    }
    const uniqueDates = Array.from(new Set(timestamps)).sort();
    return Math.min(uniqueDates.length, 14) || (user.created ? 1 : 0);
  }, [user.xpLedger, user.quizAttempts, user.created]);

  // Meaningful daily missions based on current user state
  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});

  const toggleMission = (id: string) => {
    setCompletedMissions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const dailyMissions = useMemo(() => {
    const list = [
      {
        id: 'mission-quiz',
        title: `Pass Knowledge Check on ${nextLevel.id}`,
        desc: `Score 4/5 or higher on ${nextLevel.title} concept quiz.`,
        reward: '+50 Mission Sparks',
        done: Boolean(completedMissions['mission-quiz'] || hasPassedQuiz(nextLevel.id, user)),
      },
      {
        id: 'mission-practice',
        title: `Solve 1 Coding Exercise in ${lastLevel.id}`,
        desc: `Write and verify a solution inside ${lastLevel.world} Coding Arena.`,
        reward: '+40 Mission Sparks',
        done: Boolean(completedMissions['mission-practice'] || (user.practiceDone[lastLevel.id]?.length ?? 0) > 0),
      },
      {
        id: 'mission-boss',
        title: `Challenge Boss in ${lastLevel.id}`,
        desc: `Defeat ${lastLevel.boss.name} to earn level verification.`,
        reward: '+75 Mission Sparks',
        done: Boolean(completedMissions['mission-boss'] || user.bossCleared[lastLevel.id]),
      },
      {
        id: 'mission-project',
        title: 'Advance a Project Milestone',
        desc: 'Check off a technical milestone in the Project Arena workshop.',
        reward: '+60 Mission Sparks',
        done: Boolean(completedMissions['mission-project'] || projectsCount > 0),
      },
    ];
    return list;
  }, [nextLevel, lastLevel, user, completedMissions, projectsCount]);

  // Activity Heatmap Days (Past 28 days)
  const heatmapDays = useMemo(() => {
    const days = [];
    const today = new Date();
    const activeDateStrings = new Set<string>();

    for (const tx of user.xpLedger ?? []) {
      if (tx.timestamp) activeDateStrings.add(new Date(tx.timestamp).toDateString());
    }
    for (const attempts of Object.values(user.quizAttempts ?? {})) {
      for (const a of attempts) {
        if (a.timestamp) activeDateStrings.add(new Date(a.timestamp).toDateString());
      }
    }

    for (let i = 27; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const isToday = i === 0;
      const hasActivity = activeDateStrings.has(d.toDateString()) || (isToday && user.created);
      days.push({
        date: d,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        active: hasActivity,
        intensity: hasActivity ? (i % 3 === 0 ? 3 : 2) : 0,
      });
    }
    return days;
  }, [user.xpLedger, user.quizAttempts, user.created]);

  // Skill Analytics
  const quizAccuracyPct = useMemo(() => {
    const scores = Object.values(user.scores);
    if (scores.length === 0) return 0;
    const totalPossible = scores.length * 5;
    const totalEarned = scores.reduce((sum, s) => sum + s, 0);
    return Math.round((totalEarned / totalPossible) * 100);
  }, [user.scores]);

  const practicalAccuracyPct = useMemo(() => {
    const totalPracticed = Object.keys(user.practiceDone).length;
    if (totalPracticed === 0) return 0;
    return Math.min(100, Math.round((totalPracticed / 48) * 100));
  }, [user.practiceDone]);

  const isNewUser = !user.created && earnedXp === 0;

  return (
    <div className="space-y-8 pb-12">
      {/* A. PERSONALISED WORKSPACE HERO */}
      <section className="sb-card sb-glow-border relative overflow-hidden bg-gradient-to-br from-[#0E172C] via-[#0B1222] to-[#060A14] p-4 sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center min-w-0">
            <PlayerAvatar user={user} size="lg" showBadge />
            <div className="min-w-0">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#64F4C3]">
                {isNewUser ? 'Personalised Workspace' : `Rank ${rank.level} · ${rank.title}`}
              </div>
              <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC] break-words sm:text-3xl lg:text-4xl">
                {isNewUser ? 'Welcome to SECOND BELL' : `Welcome back, ${user.name}`}
              </h1>
              <p className="mt-1 mb-0 text-xs text-[#A8B3CF] sm:text-sm">
                Target Career: <strong className="text-[#22D3EE]">{user.role}</strong> · Active World:{' '}
                <strong className="text-[#F8FAFC]">{lastLevel.world}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center shrink-0">
            <ContinueAdventureButton user={user} size="lg" className="w-full sm:w-auto" />
            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => navigate('/character')}
            >
              {user.created ? 'Character Studio' : 'Create Explorer'}
            </Button>
          </div>
        </div>

        {/* Dynamic Where You Left Off Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#22D3EE]/22 bg-[#070D1B]/80 px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
              {nextAction.stageLabel}
            </span>
            <span className="text-[#A8B3CF]">{nextAction.subtitle}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate(nextAction.to)}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-[#64F4C3] hover:text-[#22D3EE]"
          >
            <span>{nextAction.shortLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* XP Progress Bar towards next rank */}
        <div className="mt-6 border-t border-[#A8B3CF]/12 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#A8B3CF]">
            <span>
              Current XP:{' '}
              <strong className="tabular-nums text-[#FBBF24]">
                {earnedXp.toLocaleString()} XP
              </strong>
            </span>
            {rank.nextTitle ? (
              <span>
                Next Rank: <strong className="text-[#64F4C3]">{rank.nextTitle}</strong> (
                {rank.nextXp.toLocaleString()} XP)
              </span>
            ) : (
              <span className="font-bold text-[#64F4C3]">Max Rank Achieved</span>
            )}
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#060A14] border border-[#A8B3CF]/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#64F4C3] via-[#22D3EE] to-[#8B5CF6] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${rank.progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* B. CONTINUE LEARNING + CAREER PROGRESS SPLIT */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Continue Learning Card */}
        <section className="sb-card flex flex-col justify-between p-4 sm:p-6 min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-[#64F4C3] uppercase font-semibold">Resume Active Level</span>
              <span className="text-[#A8B3CF]">{lastLevel.world}</span>
            </div>

            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[#F8FAFC] break-words">
              {lastLevel.id}: {lastLevel.title}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A8B3CF] font-mono">
              <span>{lastLevel.difficulty}</span>
              <span>·</span>
              <span className="text-[#FBBF24]">{lastLevel.xp} XP</span>
              <span>·</span>
              <span>{lastLevel.requires.length === 0 ? 'No Prerequisites' : `${lastLevel.requires.length} Prereqs`}</span>
            </div>

            {/* Level requirements status strip */}
            <div className="mt-4 grid grid-cols-1 min-[360px]:grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="sb-surface p-2">
                <div className="text-[10px] text-[#A8B3CF]">Concept Check</div>
                <div className={`mt-0.5 font-bold ${user.scores[lastLevel.id] >= 4 ? 'text-[#64F4C3]' : 'text-[#FBBF24]'}`}>
                  {user.scores[lastLevel.id] ?? 0}/5 MCQs
                </div>
              </div>
              <div className="sb-surface p-2">
                <div className="text-[10px] text-[#A8B3CF]">Coding Arena</div>
                <div className={`mt-0.5 font-bold ${(user.practiceDone[lastLevel.id]?.length ?? 0) >= 2 ? 'text-[#64F4C3]' : 'text-[#22D3EE]'}`}>
                  {user.practiceDone[lastLevel.id]?.length ?? 0}/3 Tasks
                </div>
              </div>
              <div className="sb-surface p-2">
                <div className="text-[10px] text-[#A8B3CF]">Boss Battle</div>
                <div className={`mt-0.5 font-bold ${user.bossCleared[lastLevel.id] ? 'text-[#64F4C3]' : 'text-[#A8B3CF]'}`}>
                  {user.bossCleared[lastLevel.id] ? 'Defeated' : 'Pending'}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button
              variant="primary"
              className="flex-1 min-w-[140px]"
              onClick={() => navigate(`/quest/${lastLevel.id}`)}
            >
              <BookOpen className="h-4 w-4" />
              <span>Resume {lastLevel.id}</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/arena/${lastLevel.id}`)}
            >
              <Code2 className="h-4 w-4 text-[#22D3EE]" />
              <span>Arena</span>
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate(`/boss/${lastLevel.id}`)}
            >
              <Swords className="h-4 w-4 text-[#FBBF24]" />
              <span>Boss</span>
            </Button>
          </div>
        </section>

        {/* D. CAREER PROGRESS */}
        <section className="sb-card flex flex-col justify-between p-4 sm:p-6 min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-[#22D3EE] uppercase font-semibold">Career Route Alignment</span>
              <span className="text-[#A8B3CF]">{route.sequence.length} Levels</span>
            </div>

            <h2 className="mt-2 text-2xl font-bold text-[#F8FAFC]">
              {user.role}
            </h2>

            <p className="mt-1 text-xs text-[#A8B3CF] leading-relaxed">
              Target Capstone: <strong className="text-[#F8FAFC]">{route.project}</strong>
            </p>

            <div className="mt-4">
              <ProgressIndicator
                value={routeClearedCount}
                max={route.sequence.length}
                label="Career levels verified"
                tone="cyan"
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/40 p-3 text-xs">
              <span className="font-semibold text-[#64F4C3]">Recommended Next Quest: </span>
              <span className="font-mono text-[#F8FAFC]">{nextLevel.id} — {nextLevel.title}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button variant="secondary" className="flex-1" onClick={() => navigate('/roadmap')}>
              <Route className="h-4 w-4 text-[#22D3EE]" />
              <span>Customise Roadmap</span>
            </Button>
            <Button variant="ghost" onClick={() => navigate('/gaps')}>
              <Radar className="h-4 w-4 text-[#64F4C3]" />
              <span>Skill Gaps</span>
            </Button>
          </div>
        </section>
      </div>

      {/* C. LEARNING STATISTICS (Actual Student Data) */}
      <section className="space-y-3">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
          Genuine Verified Learning Metrics
        </span>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {[
            { label: 'Verified XP', value: earnedXp.toLocaleString(), accent: 'text-[#64F4C3]' },
            { label: 'Player Rank', value: `LV.${rank.level}`, accent: 'text-[#FBBF24]' },
            { label: 'Levels Done', value: `${verifiedLevelsCount}/48`, accent: 'text-[#22D3EE]' },
            { label: 'Quizzes Passed', value: `${passedQuizCount}/48`, accent: 'text-[#64F4C3]' },
            { label: 'Problems Solved', value: solvedExercisesCount, accent: 'text-[#8B5CF6]' },
            { label: 'Projects Active', value: projectsCount, accent: 'text-[#FBBF24]' },
            { label: 'Skills Proven', value: demonstratedSkillsCount, accent: 'text-[#22D3EE]' },
            { label: 'Day Streak', value: `${streakDays}d`, accent: 'text-[#64F4C3]' },
          ].map((stat) => (
            <div key={stat.label} className="sb-card p-3.5 flex flex-col justify-between">
              <span className="text-[10px] font-mono text-[#A8B3CF] uppercase truncate">{stat.label}</span>
              <div className={`mt-1 font-mono text-xl font-bold ${stat.accent} tabular-nums`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* E. DAILY MISSIONS + F. LEARNING ACTIVITY HEATMAP */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Missions */}
        <section className="sb-card p-4 sm:p-6 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
              <Flame className="h-4 w-4" />
              <span>Daily Practice Missions</span>
            </div>
            <span className="font-mono text-xs text-[#A8B3CF]">
              Non-punitive · Encourages consistency
            </span>
          </div>

          <div className="space-y-2.5">
            {dailyMissions.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleMission(m.id)}
                className={`flex w-full min-h-[52px] items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  m.done
                    ? 'border-[#64F4C3]/40 bg-[#17223B]/70 opacity-80'
                    : 'border-[#A8B3CF]/15 bg-[#10182B] hover:border-[#FBBF24]/40'
                }`}
              >
                <div className="mt-0.5 shrink-0 text-[#64F4C3]">
                  {m.done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4 text-[#A8B3CF]" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className={`text-xs font-bold break-words ${m.done ? 'line-through text-[#A8B3CF]' : 'text-[#F8FAFC]'}`}>
                      {m.title}
                    </span>
                    <span className="font-mono text-[10px] text-[#FBBF24] shrink-0">{m.reward}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#A8B3CF] m-0">{m.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* F. Activity Heatmap */}
        <section className="sb-card p-4 sm:p-6 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
              <Calendar className="h-4 w-4" />
              <span>28-Day Learning Activity Heatmap</span>
            </div>
            <span className="font-mono text-xs text-[#A8B3CF]">Actual timestamps</span>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-2">
            {heatmapDays.map((d, i) => (
              <div
                key={i}
                title={`${d.label}: ${d.active ? 'Activity recorded' : 'Rest day'}`}
                className={`flex flex-col items-center justify-center rounded-lg p-1 sm:p-2 font-mono text-xs transition-colors ${
                  d.active
                    ? 'border border-[#64F4C3]/40 bg-[#64F4C3]/20 text-[#64F4C3] font-bold'
                    : 'border border-[#A8B3CF]/10 bg-[#080D1A] text-[#A8B3CF]/50'
                }`}
              >
                <span className="text-[10px]">{d.label.split(' ')[1]}</span>
                <span className="text-[9px] opacity-75">{d.label.split(' ')[0]}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[#A8B3CF]/10 pt-3 text-xs text-[#A8B3CF]">
            <span>Less activity</span>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="h-2.5 w-2.5 rounded bg-[#080D1A] border border-[#A8B3CF]/20" />
              <span className="h-2.5 w-2.5 rounded bg-[#64F4C3]/20 border border-[#64F4C3]/40" />
              <span className="h-2.5 w-2.5 rounded bg-[#64F4C3] text-[#080D1A]" />
            </div>
            <span>Verified activity</span>
          </div>
        </section>
      </div>

      {/* G. SKILL ANALYTICS */}
      <section className="sb-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              Performance Analytics
            </span>
            <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">
              Conceptual Accuracy & Problem Performance
            </h3>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/gaps')}>
            <Radar className="h-4 w-4 text-[#22D3EE]" />
            <span>Detailed Radar</span>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sb-surface p-4">
            <span className="font-mono text-xs text-[#64F4C3] uppercase font-semibold">Quiz Accuracy</span>
            <div className="mt-2 text-3xl font-bold font-mono text-[#F8FAFC]">{quizAccuracyPct}%</div>
            <p className="mt-1 text-xs text-[#A8B3CF] m-0">Percentage of attempted 5-MCQ checks answered correctly.</p>
          </div>

          <div className="sb-surface p-4">
            <span className="font-mono text-xs text-[#22D3EE] uppercase font-semibold">Practical Progress</span>
            <div className="mt-2 text-3xl font-bold font-mono text-[#F8FAFC]">{practicalAccuracyPct}%</div>
            <p className="mt-1 text-xs text-[#A8B3CF] m-0">Levels with self-checked coding tasks completed.</p>
          </div>

          <div className="sb-surface p-4">
            <span className="font-mono text-xs text-[#FBBF24] uppercase font-semibold">Curriculum XP Budget</span>
            <div className="mt-2 text-3xl font-bold font-mono text-[#F8FAFC]">
              {Math.round((earnedXp / 7300) * 100)}%
            </div>
            <p className="mt-1 text-xs text-[#A8B3CF] m-0">Total Track B mastery towards 7,300 maximum XP.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
