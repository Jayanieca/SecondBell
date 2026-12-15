import { useNavigate } from 'react-router-dom';
import { Award, BookOpen, Code2, Coins, FolderGit2, ShieldCheck, Swords } from 'lucide-react';
import {
  ACHIEVEMENTS,
  getEarnedXp,
  getPassedQuizCount,
  getPlayerRank,
  levelsById,
} from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/LoadingSkeleton';

export function PassportPage({ user }: { user: UserProfile }) {
  const navigate = useNavigate();

  const quizEntries = Object.keys(user.scores).filter((id) =>
    Object.hasOwn(levelsById, id)
  );
  const practiceEntries = Object.keys(user.practiceDone).filter(
    (id) => (user.practiceDone[id]?.length ?? 0) > 0 && Object.hasOwn(levelsById, id)
  );
  const bossEntries = Object.keys(user.bossCleared).filter(
    (id) => user.bossCleared[id] && Object.hasOwn(levelsById, id)
  );
  const draftEntries = Object.entries(user.projectDrafts).filter(([, d]) =>
    Boolean(d.summary?.trim())
  );
  const unlockedBadges = ACHIEVEMENTS.filter((a) => a.isUnlocked(user));

  const passedCount = getPassedQuizCount(user.scores);
  const earnedXp = getEarnedXp(user);
  const rank = getPlayerRank(earnedXp);
  const xpLedger = user.xpLedger ?? [];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <PlayerAvatar user={user} size="lg" showBadge />
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
              Skill Passport · {user.name} · {user.playerId}
            </span>
            <h1 className="mt-1 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              Your Learning Record
            </h1>
            <p className="mt-1 mb-0 max-w-2xl text-sm text-[#A8B3CF]">
              {user.department} · {user.yearOfStudy} · Rank {rank.level} ({rank.title}) —
              Local verified practice ledger.
            </p>
          </div>
        </div>

        <Button variant="secondary" size="sm" onClick={() => navigate('/achievements')}>
          <Award className="h-4 w-4 text-[#FBBF24]" />
          Achievements ({unlockedBadges.length}/{ACHIEVEMENTS.length})
        </Button>
      </div>

      {/* Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sb-card p-5">
          <div className="font-mono text-xs text-[#64F4C3]">QUIZZES PASSED</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#F8FAFC] tabular-nums">
            {passedCount} / 48
          </div>
          <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">Score of 4/5 or higher</p>
        </div>

        <div className="sb-card p-5">
          <div className="font-mono text-xs text-[#22D3EE]">ARENA PRACTICED</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#F8FAFC] tabular-nums">
            {practiceEntries.length}
          </div>
          <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">Levels with verified exercises</p>
        </div>

        <div className="sb-card p-5">
          <div className="font-mono text-xs text-[#8B5CF6]">BOSSES DEFEATED</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#F8FAFC] tabular-nums">
            {bossEntries.length} / 48
          </div>
          <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">Boss criteria cleared</p>
        </div>

        <div className="sb-card p-5">
          <div className="font-mono text-xs text-[#FBBF24]">VERIFIED XP</div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#F8FAFC] tabular-nums">
            {earnedXp.toLocaleString()}
          </div>
          <p className="mt-1 mb-0 text-xs text-[#A8B3CF]">
            {xpLedger.length} unique ledger transactions (max 7,300)
          </p>
        </div>
      </div>

      {/* Separated Evidence Sections */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="sb-card p-5">
          <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
            <BookOpen className="h-4 w-4" />
            <span>Conceptual Quiz History</span>
          </div>
          {quizEntries.length > 0 ? (
            <div className="space-y-2">
              {quizEntries.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(`/quest/${id}`)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/60 px-3.5 py-2.5 text-left text-xs hover:border-[#22D3EE]"
                >
                  <span>
                    <strong className="font-mono text-[#64F4C3]">{id}</strong> ·{' '}
                    {levelsById[id].title}
                  </span>
                  <span className="font-mono font-bold text-[#F8FAFC]">
                    {user.scores[id]}/5
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<ShieldCheck className="h-5 w-5" />}
              title="No quiz attempts yet"
              description="Complete a 5-question Knowledge Quest in any level to record conceptual evidence."
              action={
                <Button variant="primary" size="sm" onClick={() => navigate('/quest/P1')}>
                  Start P1 Quest
                </Button>
              }
            />
          )}
        </section>

        <section className="sb-card space-y-5 p-5">
          <div>
            <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              <Code2 className="h-4 w-4" />
              <span>Coding Arena & Boss Verifications</span>
            </div>
            {practiceEntries.length > 0 || bossEntries.length > 0 ? (
              <div className="space-y-2">
                {Array.from(new Set([...practiceEntries, ...bossEntries])).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigate(`/boss/${id}`)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/60 px-3.5 py-2.5 text-left text-xs hover:border-[#8B5CF6]"
                  >
                    <span>
                      <strong className="font-mono text-[#22D3EE]">{id}</strong> ·{' '}
                      {levelsById[id].title}
                    </span>
                    <span className="inline-flex items-center gap-2 font-mono text-[#A8B3CF]">
                      <span>{user.practiceDone[id]?.length ?? 0}/3 Arena</span>
                      {user.bossCleared[id] && (
                        <Swords className="h-3.5 w-3.5 text-[#FBBF24]" />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs text-[#A8B3CF]">
                No Coding Arena or Boss verifications recorded yet.
              </p>
            )}
          </div>

          <div className="border-t border-[#A8B3CF]/15 pt-4">
            <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
              <FolderGit2 className="h-4 w-4" />
              <span>Capstone Project Drafts</span>
            </div>
            {draftEntries.length > 0 ? (
              <div className="space-y-2">
                {draftEntries.map(([roleName, draft]) => (
                  <button
                    key={roleName}
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="w-full rounded-xl border border-[#FBBF24]/25 bg-[#17223B]/60 p-3 text-left text-xs hover:border-[#FBBF24]"
                  >
                    <div className="flex items-center justify-between font-semibold text-[#F8FAFC]">
                      <span>{roleName}</span>
                      <span className="font-mono text-[11px] text-[#FBBF24]">
                        Draft · {draft.updatedAt}
                      </span>
                    </div>
                    <p className="mt-1 mb-0 line-clamp-2 text-[#A8B3CF]">
                      {draft.summary}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs text-[#A8B3CF]">
                No capstone drafts saved yet. Open Project Arena to document your build.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Verified XP Transaction History Ledger */}
      <section className="sb-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
            <Coins className="h-4 w-4" />
            <span>XP Transaction History</span>
          </div>
          <span className="font-mono text-xs text-[#A8B3CF]">
            150 XP per verified level (I8 = 250 XP) · Zero duplicate awards
          </span>
        </div>

        {xpLedger.length > 0 ? (
          <div className="space-y-2">
            {xpLedger.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#64F4C3]">{tx.levelId}</span>
                    <span className="font-semibold text-[#F8FAFC]">{tx.reason}</span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#A8B3CF]">
                    Player {tx.playerId} · {new Date(tx.timestamp).toLocaleDateString()} · Status:{' '}
                    <span className="text-[#64F4C3]">{tx.status}</span>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#FBBF24] tabular-nums">
                  +{tx.amount} XP
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="m-0 text-xs text-[#A8B3CF]">
            No verified XP transactions yet. Pass a level’s Knowledge Quest (4/5+), Coding
            Arena (2/3), and Boss Battle to record your first +150 XP transaction.
          </p>
        )}
      </section>
    </div>
  );
}
