import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Bot, RefreshCw, ShieldCheck } from 'lucide-react';
import { levelsById } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import type { CareerRoadmapPlan } from '../../utils/roadmapEngine';
import { detectSkillGaps } from '../../utils/skillEvaluation';
import { Button } from '../ui/Button';
import { NovaMessageRenderer } from '../mentor/NovaMessageRenderer';

interface RoadmapAiCoachPanelProps {
  user: UserProfile;
  plan: CareerRoadmapPlan;
  onOpenArena: (levelId: string) => void;
}

interface AiAdvicePayload {
  strategySummary: string;
  careerRelevance: string;
  stepBreakdown: string[];
  revisionSuggestions: string[];
  recommendedPractice: Array<{
    levelId: string;
    exerciseName: string;
    whyUseful: string;
  }>;
}

export function RoadmapAiCoachPanel({
  user,
  plan,
  onOpenArena,
}: RoadmapAiCoachPanelProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<AiAdvicePayload | null>(null);
  const [adviceIsLive, setAdviceIsLive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unconfigured, setUnconfigured] = useState(false);
  const cacheRef = useRef<
    Map<string, { advice: AiAdvicePayload; live: boolean; configured: boolean }>
  >(new Map());

  const requestCoaching = async (customPrompt?: string, forceRefresh = false) => {
    const completedIds = plan.completedNodes.map((n) => n.level.id);
    const currentQuestId = plan.currentRecommendedQuest?.level.id ?? '';
    const cacheKey = `${plan.role}|${completedIds.join(',')}|${currentQuestId}|${user.roadmapConfig.focusPreference}|${(customPrompt ?? '').trim()}`;

    if (!forceRefresh) {
      const cached = cacheRef.current.get(cacheKey);
      if (cached) {
        setAdvice(cached.advice);
        setAdviceIsLive(cached.live);
        setUnconfigured(!cached.configured);
        setErrorMsg(null);
        return;
      }
    }

    setLoading(true);
    setErrorMsg(null);
    setUnconfigured(false);

    const gaps = detectSkillGaps(user, plan.role)
      .filter((g) => g.category !== 'Demonstrated')
      .map((g) => ({
        skillName: g.skillName,
        category: g.category,
        evidence: g.currentEvidence,
        levelId: g.recommendedLevelId,
      }));

    try {
      const response = await fetch('/api/roadmap-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: plan.role,
          weeklyHours: plan.schedule.weeklyHours,
          targetWeeks: plan.schedule.targetWeeks,
          focusPreference: user.roadmapConfig.focusPreference,
          completedIds: plan.completedNodes.map((n) => n.level.id),
          currentQuestId: plan.currentRecommendedQuest?.level.id,
          upcomingIds: plan.remainingNodes.slice(0, 8).map((n) => n.level.id),
          gaps,
          question: customPrompt?.trim() || undefined,
        }),
      });

      const data = (await response.json()) as {
        configured?: boolean;
        live?: boolean;
        model?: string;
        advice?: AiAdvicePayload;
        error?: string;
      };

      if (!response.ok || !data.advice) {
        if (response.status === 503 || data.configured === false) {
          setUnconfigured(true);
        }
        setErrorMsg(
          data.error ??
            'Live AI Study Coach could not respond. Continue following the deterministic curriculum plan.'
        );
        return;
      }

      const isLiveResponse =
        data.live === true &&
        data.configured !== false &&
        !data.model?.includes('fallback') &&
        !data.model?.includes('synthesized');
      cacheRef.current.set(cacheKey, {
        advice: data.advice,
        live: isLiveResponse,
        configured: data.configured !== false,
      });
      setUnconfigured(data.configured === false);
      setAdviceIsLive(isLiveResponse);
      setAdvice(data.advice);
    } catch {
      setErrorMsg(
        'Unable to reach the server AI Coach endpoint right now. Your deterministic roadmap remains active.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void requestCoaching(question);
  };

  // Deterministic curriculum practice recommendations as offline/rule-based counterpart
  const ruleBasedFocus = plan.currentRecommendedQuest;
  const ruleBasedPractice = ruleBasedFocus
    ? levelsById[ruleBasedFocus.level.id]?.practice ?? []
    : [];

  return (
    <section className="rounded-[18px] border border-[#8B5CF6]/35 bg-[#10182B] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C4B5FD]">
            <Bot className="h-4 w-4" />
            <span>Live AI Study Coach (Gemini) · Advisory Only</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#F8FAFC]">
            Study Strategy & Revision Breakdown
          </h2>
          <p className="mt-1 mb-0 max-w-2xl text-xs text-[#A8B3CF]">
            AI suggestions explain your roadmap, suggest revision strategies, and pick real
            exercises from your curriculum. Prerequisites, completion status, and XP are
            strictly controlled by the deterministic curriculum engine.
          </p>
        </div>

        <Button
          variant="violet"
          size="sm"
          disabled={loading}
          onClick={() => void requestCoaching(question)}
          className="whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{advice ? 'Refresh Live AI Advice' : 'Generate Live AI Advice'}</span>
        </Button>
      </div>

      {/* Deterministic Curriculum Baseline vs Live AI Section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Rule-Based Curriculum Plan Box */}
        <div className="rounded-[14px] border border-[#64F4C3]/25 bg-[#17223B]/55 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64F4C3]">
            <ShieldCheck className="h-4 w-4" />
            <span>Rule-Based Curriculum Engine (Always Available)</span>
          </div>
          {ruleBasedFocus ? (
            <>
              <p className="m-0 text-xs leading-relaxed text-[#E2E8F0]">
                <strong>Active Priority:</strong> {ruleBasedFocus.level.id} (
                {ruleBasedFocus.level.title}) — {ruleBasedFocus.whyRecommended}
              </p>
              {ruleBasedPractice.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="block text-[11px] font-semibold text-[#A8B3CF]">
                    Next Practice Exercises in {ruleBasedFocus.level.id}:
                  </span>
                  {ruleBasedPractice.slice(0, 2).map((pr) => (
                    <div
                      key={pr.name}
                      className="flex items-center justify-between gap-2 rounded-[10px] border border-[#A8B3CF]/15 bg-[#10182B] px-3 py-2 text-xs"
                    >
                      <span className="text-[#F8FAFC]">{pr.name}</span>
                      <button
                        type="button"
                        onClick={() => onOpenArena(ruleBasedFocus.level.id)}
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#22D3EE] hover:underline"
                      >
                        <span>Open Arena</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="m-0 text-xs text-[#A8B3CF]">
              All required quests in {plan.roleDisplayName} are verified.
            </p>
          )}
        </div>

        {/* Live AI Coach Output / Prompt Box */}
        <div className="rounded-[14px] border border-[#8B5CF6]/30 bg-[#17223B]/55 p-4 space-y-3">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask for a study strategy, revision plan, or goal breakdown..."
              className="flex-1 rounded-[10px] border border-[#A8B3CF]/25 bg-[#10182B] px-3 py-2 text-xs text-[#F8FAFC]"
            />
            <Button type="submit" variant="secondary" size="sm" disabled={loading}>
              Ask Coach
            </Button>
          </form>

          {errorMsg && (
            <div className="rounded-[10px] border border-[#FBBF24]/35 bg-[#FBBF24]/10 p-3 text-xs text-[#FDE68A]">
              <strong>{unconfigured ? 'Offline / Unconfigured Mode: ' : 'Notice: '}</strong>
              {errorMsg}
            </div>
          )}

          {advice ? (
            <div className="space-y-3 text-xs text-[#E2E8F0]">
              {!adviceIsLive && (
                <div className="rounded-[10px] border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-3 py-2 text-[11px] text-[#FDE68A]">
                  <strong>{unconfigured ? 'Offline Advisor Fallback (API key not configured): ' : 'Curriculum Fallback Active: '}</strong>
                  Showing deterministic curriculum study guidance rather than live Gemini generation.
                </div>
              )}
              <div>
                <span className="font-semibold text-[#C4B5FD]">
                  {adviceIsLive ? 'Live AI Strategy Summary:' : 'Curriculum Strategy Summary (Offline Assistant):'}
                </span>
                <div className="mt-1">
                  <NovaMessageRenderer text={advice.strategySummary} sender="nova" compact />
                </div>
              </div>
              <div>
                <span className="font-semibold text-[#22D3EE]">
                  Career Relevance ({plan.roleDisplayName}):
                </span>
                <div className="mt-1">
                  <NovaMessageRenderer text={advice.careerRelevance} sender="nova" compact />
                </div>
              </div>
              {advice.stepBreakdown.length > 0 && (
                <div>
                  <span className="font-semibold text-[#64F4C3]">
                    Smaller Actionable Steps:
                  </span>
                  <ul className="mt-1 mb-0 list-disc space-y-1 pl-4">
                    {advice.stepBreakdown.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}
              {advice.revisionSuggestions.length > 0 && (
                <div>
                  <span className="font-semibold text-[#FBBF24]">
                    Revision Suggestions:
                  </span>
                  <ul className="mt-1 mb-0 list-disc space-y-1 pl-4">
                    {advice.revisionSuggestions.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
              {advice.recommendedPractice.length > 0 && (
                <div>
                  <span className="font-semibold text-[#F8FAFC]">
                    Recommended Existing Curriculum Exercises:
                  </span>
                  <div className="mt-1.5 space-y-1.5">
                    {advice.recommendedPractice.map((ex, i) => (
                      <div
                        key={`${ex.levelId}-${i}`}
                        className="flex items-center justify-between gap-2 rounded-[10px] border border-[#A8B3CF]/15 bg-[#10182B] px-3 py-2"
                      >
                        <div>
                          <div className="font-semibold text-[#F8FAFC]">
                            {ex.levelId}: {ex.exerciseName}
                          </div>
                          <div className="text-[11px] text-[#A8B3CF]">{ex.whyUseful}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenArena(ex.levelId)}
                          className="shrink-0 font-semibold text-[#22D3EE] hover:underline"
                        >
                          Practice
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            !errorMsg && (
              <p className="m-0 text-xs text-[#A8B3CF]">
                Click “Generate Live AI Advice” or enter a specific study question to receive
                optional Gemini coaching grounded in your verified curriculum state.
              </p>
            )
          )}
        </div>
      </div>
    </section>
  );
}
