import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  FolderGit2,
  Map,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  getEarnedXp,
  getPassedQuizCount,
  getRoute,
  levelsById,
} from '../../data/loadCurriculum';
import {
  CHARACTER_ARCHETYPES,
  OUTFIT_COLOURS,
} from '../../hooks/useUserProfile';
import type { UserProfile } from '../../types/curriculum';
import { CharacterPortrait } from '../artwork/CharacterPortrait';
import { Button } from '../ui/Button';
import { ProgressIndicator } from '../ui/ProgressIndicator';

interface LandingShowcaseProps {
  user: UserProfile;
  onUpdateUser: (updater: (prev: UserProfile) => UserProfile) => void;
}

const FEATURE_TABS = [
  { id: 'character', label: 'Character Creation', icon: Sparkles },
  { id: 'map', label: 'Interactive Map', icon: Map },
  { id: 'gaps', label: 'Skill Gap Detection', icon: Radar },
  { id: 'mentor', label: 'AI Mentoring', icon: Bot },
  { id: 'coding', label: 'Coding Challenges', icon: Code2 },
  { id: 'projects', label: 'Project Learning', icon: FolderGit2 },
  { id: 'passport', label: 'Skill Passport', icon: ShieldCheck },
] as const;

type FeatureTabId = (typeof FEATURE_TABS)[number]['id'];

export function LandingShowcase({ user, onUpdateUser }: LandingShowcaseProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<FeatureTabId>('character');

  const route = getRoute(user.role);
  const sampleLevel = levelsById.P1;
  const passedQuizzes = getPassedQuizCount(user.scores);
  const earnedXp = getEarnedXp(user);

  return (
    <div className="space-y-6">
      {/* Feature Selector Strip */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Platform capabilities"
      >
        {FEATURE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? 'border-[#64F4C3] bg-[#17223B] text-[#64F4C3]'
                  : 'border-[#A8B3CF]/20 bg-[#10182B] text-[#A8B3CF] hover:border-[#22D3EE]/40 hover:text-[#F8FAFC]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Feature Live Preview */}
      <div className="sb-card overflow-hidden p-6 sm:p-8">
        {activeTab === 'character' && (
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="space-y-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
                01 / Personalised Character Creation
              </span>
              <h3 className="text-2xl font-bold text-[#F8FAFC]">
                Forge your RPG explorer without changing difficulty
              </h3>
              <p className="text-sm text-[#A8B3CF]">
                Pick from Explorer, Coder, or Cyber Knight archetypes, customize hair,
                skin tone, outfit, and gear, and bind your quest roadmap to your chosen
                computing role. Try switching your preview live:
              </p>

              <div className="flex flex-wrap gap-2">
                {CHARACTER_ARCHETYPES.map((arch) => (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() =>
                      onUpdateUser((prev) => ({
                        ...prev,
                        ...arch.preset,
                      }))
                    }
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      user.type === arch.id
                        ? 'border-[#64F4C3] bg-[#64F4C3]/15 text-[#64F4C3]'
                        : 'border-[#A8B3CF]/20 bg-[#17223B] text-[#A8B3CF]'
                    }`}
                  >
                    {arch.shortName}
                  </button>
                ))}
                {OUTFIT_COLOURS.map((coat, idx) => (
                  <button
                    key={coat}
                    type="button"
                    onClick={() => onUpdateUser((prev) => ({ ...prev, coat: idx }))}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      user.coat === idx
                        ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                        : 'border-[#A8B3CF]/20 bg-[#17223B] text-[#A8B3CF]'
                    }`}
                  >
                    {coat} Coat
                  </button>
                ))}
              </div>

              <Button variant="primary" onClick={() => navigate('/character')}>
                Open Full Character Studio
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex min-h-[250px] items-center justify-center rounded-[18px] border border-[#8B5CF6]/30 bg-[radial-gradient(ellipse_at_center,#2D3368,#080D1A_75%)] p-6">
              <CharacterPortrait profile={user} className="w-full max-w-[200px]" />
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="space-y-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
                02 / Interactive Learning Map
              </span>
              <h3 className="text-2xl font-bold text-[#F8FAFC]">
                48 levels organized into six clear worlds
              </h3>
              <p className="text-sm text-[#A8B3CF]">
                Every quest shows its prerequisites, XP value, and role relevance. Study
                notes remain open for preview while verified progression guides your route.
              </p>
              <Button variant="primary" onClick={() => navigate('/worlds')}>
                Open World Atlas
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="sb-surface space-y-2.5 p-5">
              {['P1', 'D1', 'C1', 'S1', 'A1', 'I8'].map((id) => {
                const lvl = levelsById[id];
                if (!lvl) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigate(`/quest/${id}`)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#A8B3CF]/15 bg-[#10182B] px-3.5 py-2.5 text-left text-xs hover:border-[#22D3EE]"
                  >
                    <span>
                      <strong className="font-mono text-[#64F4C3]">{lvl.id}</strong> ·{' '}
                      <span className="text-[#F8FAFC]">{lvl.title}</span>
                    </span>
                    <span className="font-mono text-[#FBBF24]">{lvl.xp} XP</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'gaps' && (
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="space-y-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
                03 / Skill Gap Detection
              </span>
              <h3 className="text-2xl font-bold text-[#F8FAFC]">
                Know exactly what to learn next—and why
              </h3>
              <p className="text-sm text-[#A8B3CF]">
                Instead of guessing from random tutorials, Second Bell separates
                unassessed topics from conceptual and practical evidence by exact level ID.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary" onClick={() => navigate('/assessment')}>
                  Start Skill Diagnostic
                </Button>
                <Button variant="secondary" onClick={() => navigate('/gaps')}>
                  View Gap Analysis
                </Button>
              </div>
            </div>

            <div className="sb-surface space-y-3 p-5 text-xs">
              <div className="font-mono font-semibold uppercase text-[#22D3EE]">
                Live Evidence Snapshot · {user.role}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/70 p-3">
                  <div className="text-[#A8B3CF]">Route Milestones</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#F8FAFC]">
                    {route.sequence.length}
                  </div>
                </div>
                <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/70 p-3">
                  <div className="text-[#A8B3CF]">Quizzes Passed</div>
                  <div className="mt-1 font-mono text-xl font-bold text-[#64F4C3]">
                    {passedQuizzes} / 48
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-[#64F4C3]/25 bg-[#64F4C3]/10 p-3 text-[#64F4C3]">
                Earliest unmet prerequisite is highlighted automatically with direct study
                links.
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mentor' && (
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="space-y-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#8B5CF6]">
                04 / AI-Powered Mentoring
              </span>
              <h3 className="text-2xl font-bold text-[#F8FAFC]">
                Lesson-scoped study help with saved fallback hints
              </h3>
              <p className="text-sm text-[#A8B3CF]">
                Ask for concept breakdowns, worked example walkthroughs, or non-spoiler
                hints grounded in the active lesson and vetted sources. When AI is
                offline, saved curriculum hints remain available.
              </p>
              <Button variant="violet" onClick={() => navigate('/mentor?level=P1')}>
                Open AI Mentor
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="sb-surface space-y-3 p-5 text-xs">
              <div className="font-mono text-[#8B5CF6]">
                SAVED LESSON HINT · {sampleLevel.id}: {sampleLevel.title}
              </div>
              <p className="m-0 text-sm text-[#F8FAFC]">{sampleLevel.notes[0]}</p>
              <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-3 text-[#FDE68A]">
                Practice Hint ({sampleLevel.practice[0].name}):{' '}
                {sampleLevel.practice[0].hint}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'coding' && (
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="space-y-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
                05 / Practical Coding Challenges
              </span>
              <h3 className="text-2xl font-bold text-[#F8FAFC]">
                144 applied exercises & 48 boss battles
              </h3>
              <p className="text-sm text-[#A8B3CF]">
                Every level includes 3 applied tasks and a capstone boss battle with
                concrete input/output test cases, progressive hints, and worked solutions.
              </p>
              <Button variant="primary" onClick={() => navigate('/arena/P1')}>
                Enter P1 Coding Arena
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="sb-surface space-y-3 p-5">
              <div className="font-mono text-xs text-[#64F4C3]">
                {sampleLevel.id} PRACTICE 01 · {sampleLevel.practice[0].name}
              </div>
              <p className="m-0 text-sm text-[#F8FAFC]">{sampleLevel.practice[0].task}</p>
              <div className="space-y-1.5 font-mono text-xs">
                {sampleLevel.practice[0].tests.map((t, i) => (
                  <div
                    key={i}
                    className="flex min-w-0 flex-wrap justify-between gap-2 rounded-lg bg-[#080D1A]/80 px-3 py-2"
                  >
                    <span className="min-w-0 break-words text-[#A8B3CF]">input: {t.input}</span>
                    <span className="min-w-0 break-words text-[#64F4C3]">→ {t.expected}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="space-y-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FBBF24]">
                06 / Project-Based Learning
              </span>
              <h3 className="text-2xl font-bold text-[#F8FAFC]">
                Turn completed skills into real capstone projects
              </h3>
              <p className="text-sm text-[#A8B3CF]">
                Each career route culminates in a practical project with explicit
                acceptance checks and repository evidence drafting for internship reviews.
              </p>
              <Button variant="primary" onClick={() => navigate('/projects')}>
                Open Project Arena
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="sb-surface space-y-2.5 p-5 text-xs">
              <div className="font-mono text-[#FBBF24]">{user.role} CAPSTONE</div>
              <div className="text-base font-bold text-[#F8FAFC]">{route.project}</div>
              {route.checks.slice(0, 3).map((chk, idx) => (
                <div key={chk} className="flex items-start gap-2 text-[#A8B3CF]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64F4C3]" />
                  <span>
                    {idx + 1}. {chk}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'passport' && (
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="space-y-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
                07 / Skill Passport
              </span>
              <h3 className="text-2xl font-bold text-[#F8FAFC]">
                Transparent learning record—never fake certificates
              </h3>
              <p className="text-sm text-[#A8B3CF]">
                Track conceptual quiz passes, coding self-reviews, boss rubrics, badges,
                and project drafts in one honest portfolio ledger.
              </p>
              <Button variant="primary" onClick={() => navigate('/passport')}>
                Inspect Skill Passport
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="sb-surface space-y-4 p-5">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#A8B3CF]">LOCAL LEARNING RECORD</span>
                <span className="text-[#FBBF24]">{earnedXp} XP</span>
              </div>
              <ProgressIndicator value={passedQuizzes} max={48} label="Quizzes passed" />
              <div className="text-xs text-[#A8B3CF]">
                All records remain clearly labeled as local practice evidence until
                connected to external review.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
