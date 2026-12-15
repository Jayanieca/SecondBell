import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Compass,
  FolderGit2,
  Radar,
  Route,
  Target,
} from 'lucide-react';
import {
  getNextEligibleQuest,
  getPassedQuizCount,
  getRoute,
  levelsById,
} from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { LevelNode } from '../rpg/LevelNode';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { XpBar } from '../rpg/XpBar';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';

export function DashboardPage({ user }: { user: UserProfile }) {
  const navigate = useNavigate();
  const lastId = Object.hasOwn(levelsById, user.last) ? user.last : 'P1';
  const lastLevel = levelsById[lastId];
  const nextEligibleId = getNextEligibleQuest(user);
  const nextLevel = levelsById[nextEligibleId];
  const route = getRoute(user.role);
  const passedCount = getPassedQuizCount(user.scores);
  const routeClearedCount = route.sequence.filter(
    (id) => (user.scores[id] ?? 0) >= 4
  ).length;

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
            Player Dashboard
          </span>
          <h1 className="mt-1 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            Welcome back, {user.name}.
          </h1>
          <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
            Active track: <strong className="text-[#F8FAFC]">{user.role}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => navigate('/character')}>
            {user.created ? 'Edit Character' : 'Create Character'}
          </Button>
          <Button variant="violet" size="sm" onClick={() => navigate('/assessment')}>
            <Target className="h-4 w-4" />
            Skill Diagnostic
          </Button>
        </div>
      </div>

      {/* Player Profile + Resume / Next Quest */}
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <section className="sb-card space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-4">
            <PlayerAvatar user={user} size="lg" showBadge />
            <div className="min-w-0 flex-1">
              <div className="font-mono text-xs text-[#A8B3CF]">
                {user.department} · {user.yearOfStudy}
              </div>
              <h2 className="mt-0.5 truncate text-2xl font-bold text-[#F8FAFC]">
                {user.name}
                {user.nickname && (
                  <span className="ml-2 text-base font-medium text-[#22D3EE]">
                    “{user.nickname}”
                  </span>
                )}
              </h2>
              <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
                {user.demo
                  ? 'P1 Clockkeeper Demo Cleared (+150 XP)'
                  : 'Complete P1 Beat the Clockkeeper to earn your first 150 Demo XP.'}
              </p>
            </div>
          </div>

          <XpBar user={user} />
        </section>

        <section className="sb-card flex flex-col justify-between p-6">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              Next Eligible Quest · {nextLevel.id}
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-[#F8FAFC]">
              {nextLevel.title}
            </h2>
            <p className="mt-1 text-sm text-[#A8B3CF]">
              {nextLevel.world} · {nextLevel.difficulty} · {nextLevel.xp} XP
            </p>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                onClick={() => navigate(`/quest/${nextLevel.id}`)}
              >
                <BookOpen className="h-4 w-4" />
                Launch {nextLevel.id}
                <ArrowRight className="h-4 w-4" />
              </Button>
              {lastId !== nextLevel.id && (
                <Button
                  variant="secondary"
                  onClick={() => navigate(`/quest/${lastId}`)}
                >
                  Resume {lastId}: {lastLevel.title}
                </Button>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* 3 Core Track Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="sb-card flex flex-col justify-between p-5">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
              Knowledge Checks
            </span>
            <div className="mt-2 font-mono text-3xl font-bold text-[#F8FAFC]">
              {passedCount} <span className="text-base text-[#A8B3CF]">/ 48</span>
            </div>
            <div className="mt-3">
              <ProgressIndicator value={passedCount} max={48} showValue={false} />
            </div>
          </div>
          <div className="mt-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/passport')}
            >
              Open Skill Passport
            </Button>
          </div>
        </div>

        <div className="sb-card flex flex-col justify-between p-5">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              Career Route
            </span>
            <h3 className="mt-2 text-lg font-bold text-[#F8FAFC]">{user.role}</h3>
            <div className="mt-3">
              <ProgressIndicator
                value={routeClearedCount}
                max={route.sequence.length}
                label="Route quizzes"
                tone="cyan"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigate('/roadmap')}>
              <Route className="h-3.5 w-3.5" />
              Roadmap
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/gaps')}>
              <Radar className="h-3.5 w-3.5" />
              Gap Analysis
            </Button>
          </div>
        </div>

        <div className="sb-card flex flex-col justify-between p-5">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
              Capstone Goal
            </span>
            <h3 className="mt-2 text-lg font-bold text-[#F8FAFC]">{route.project}</h3>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
              {route.checks.length} acceptance checks · Culminates at I8
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/projects')}
            >
              <FolderGit2 className="h-3.5 w-3.5 text-[#FBBF24]" />
              Project Arena
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/mentor')}>
              <Bot className="h-3.5 w-3.5 text-[#8B5CF6]" />
              AI Mentor
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Starter Quests */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
            First Quest Sequence
          </span>
          <Button variant="ghost" size="sm" onClick={() => navigate('/worlds')}>
            <Compass className="h-3.5 w-3.5" />
            All 6 Worlds
          </Button>
        </div>

        <div className="space-y-3">
          {['P1', 'P2', 'P3'].map((id) => (
            <LevelNode
              key={id}
              levelId={id}
              user={user}
              onOpenQuest={(lvlId) => navigate(`/quest/${lvlId}`)}
              onOpenArena={(lvlId) => navigate(`/arena/${lvlId}`)}
              onOpenBoss={(lvlId) => navigate(`/boss/${lvlId}`)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
