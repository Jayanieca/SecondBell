import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import type { Level, UserProfile } from '../../types/curriculum';
import { ContextualNovaTip } from '../mentor/ContextualNovaTip';
import { Button } from '../ui/Button';
import { useToast } from '../ui/ToastProvider';

interface KnowledgeQuestTabProps {
  level: Level;
  user: UserProfile;
  onRecordScore: (levelId: string, score: number, total: number) => void;
  onProceedToPractice: () => void;
  onReviewWeakTopics?: (topics: string[]) => void;
}

const TIMER_SECONDS = 15 * 60;

export function KnowledgeQuestTab({
  level,
  user,
  onRecordScore,
  onProceedToPractice,
  onReviewWeakTopics,
}: KnowledgeQuestTabProps) {
  const { showToast } = useToast();
  const { saveQuizDraft, clearQuizDraft } = useLearningJourney();
  const totalQuestions = level.quiz.length;

  const savedDraft = user.quizDrafts?.[level.id];

  const [currentIdx, setCurrentIdx] = useState(savedDraft?.currentIdx ?? 0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>(
    savedDraft?.selectedAnswers ?? {}
  );
  const [flagged, setFlagged] = useState<Record<number, boolean>>(
    savedDraft?.flagged ?? {}
  );
  const [submitted, setSubmitted] = useState(false);
  const [shuffleOptions, setShuffleOptions] = useState(
    savedDraft?.shuffleOptions ?? false
  );
  const [timedMode, setTimedMode] = useState<boolean>(
    savedDraft?.timedMode ?? user.preferences.defaultTimedQuiz
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(
    savedDraft?.secondsLeft ?? TIMER_SECONDS
  );

  useEffect(() => {
    const nextDraft = user.quizDrafts?.[level.id];
    setCurrentIdx(
      Math.max(0, Math.min(Math.max(0, totalQuestions - 1), nextDraft?.currentIdx ?? 0))
    );
    setSelectedAnswers(nextDraft?.selectedAnswers ?? {});
    setFlagged(nextDraft?.flagged ?? {});
    setSubmitted(false);
    setShuffleOptions(nextDraft?.shuffleOptions ?? false);
    setTimedMode(nextDraft?.timedMode ?? user.preferences.defaultTimedQuiz);
    setSecondsLeft(nextDraft?.secondsLeft ?? TIMER_SECONDS);
    // Restore only when changing levels
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id]);

  useEffect(() => {
    if (!timedMode || submitted || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timedMode, submitted, secondsLeft]);

  // Persist active quiz draft smoothly across refreshes and navigation
  useEffect(() => {
    if (submitted) return;
    const hasProgress =
      Object.keys(selectedAnswers).length > 0 ||
      Object.values(flagged).some(Boolean) ||
      currentIdx > 0;
    if (!hasProgress) return;
    const timer = window.setTimeout(() => {
      saveQuizDraft(level.id, {
        levelId: level.id,
        currentIdx,
        selectedAnswers,
        flagged,
        shuffleOptions,
        timedMode,
        secondsLeft,
        updatedAt: new Date().toISOString(),
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    currentIdx,
    flagged,
    level.id,
    saveQuizDraft,
    secondsLeft,
    selectedAnswers,
    shuffleOptions,
    submitted,
    timedMode,
  ]);

  // Deterministic per-question option ordering when shuffleOptions is enabled,
  // preserving original option index so answerIndex comparison is always exact.
  const optionOrderMap = useMemo(() => {
    return level.quiz.map((q, qIdx) => {
      const indices = q.options.map((_, i) => i);
      if (!shuffleOptions) return indices;
      // Rotate/permute deterministically by question index
      return [...indices].sort(
        (a, b) => ((a * 7 + qIdx * 3) % 11) - ((b * 7 + qIdx * 3) % 11)
      );
    });
  }, [level.quiz, shuffleOptions]);

  const currentQuestion = level.quiz[currentIdx];
  const answeredCount = Object.keys(selectedAnswers).length;
  const attempts = user.quizAttempts[level.id] ?? [];
  const bestScore = user.scores[level.id] ?? 0;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSubmit = () => {
    if (submitted) return;
    let score = 0;
    level.quiz.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answerIndex) score += 1;
    });

    clearQuizDraft(level.id);
    onRecordScore(level.id, score, totalQuestions);
    setSubmitted(true);

    showToast(
      score >= 4
        ? `Knowledge Quest Passed (${score}/${totalQuestions})`
        : `Score: ${score}/${totalQuestions}`,
      score >= 4
        ? 'Practice Arena unlocked! Complete 2/3 applied exercises next.'
        : 'Review missed concepts below or jump straight to targeted Study Notes.',
      score >= 4 ? 'success' : 'warning'
    );
  };

  const handleRetry = () => {
    clearQuizDraft(level.id);
    setSelectedAnswers({});
    setFlagged({});
    setSubmitted(false);
    setCurrentIdx(0);
    setSecondsLeft(TIMER_SECONDS);
  };

  if (submitted) {
    let score = 0;
    const results = level.quiz.map((q, idx) => {
      const chosen = selectedAnswers[idx];
      const hit = chosen === q.answerIndex;
      if (hit) score += 1;
      return {
        idx,
        q,
        chosen,
        hit,
      };
    });
    const pct = Math.round((score / Math.max(1, totalQuestions)) * 100);
    const passed = score >= 4;

    const topicList = (level.topics ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const missedTopics = Array.from(
      new Set(
        results
          .filter((r) => !r.hit)
          .map((r) => topicList[r.idx] || r.q.question.slice(0, 48).replace(/\?$/, ''))
      )
    );

    return (
      <motion.div
        initial={user.preferences.reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="space-y-6"
      >
        <div className="sb-card border-[#64F4C3]/25 bg-gradient-to-br from-[#0E172C] via-[#0B1222] to-[#060A14] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
                Knowledge Quest Results · {level.id}
              </div>
              <h2 className="mt-1 text-3xl font-bold tabular-nums text-[#F8FAFC]">
                {score} / {totalQuestions} ({pct}%)
              </h2>
              <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
                {passed
                  ? 'Passed (4/5+ requirement met). Best recorded score: '
                  : 'Needs at least 4/5 to pass. Best recorded score: '}
                <strong className="font-mono text-[#FBBF24]">
                  {Math.max(bestScore, score)} / {totalQuestions}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {!passed && onReviewWeakTopics && (
                <Button
                  variant="secondary"
                  onClick={() => onReviewWeakTopics(missedTopics)}
                >
                  <BookOpen className="h-4 w-4 text-[#FBBF24]" />
                  <span>Review Weak Topics</span>
                </Button>
              )}
              <Button variant={passed ? 'secondary' : 'primary'} onClick={handleRetry}>
                <RotateCcw className="h-4 w-4" />
                <span>{passed ? 'Retry Knowledge Check' : 'Retry Knowledge Check'}</span>
              </Button>
              {passed && (
                <Button variant="primary" onClick={onProceedToPractice}>
                  <span>Continue to Practice Arena</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {!passed && missedTopics.length > 0 && (
            <div className="mt-4 rounded-xl border border-[#FBBF24]/30 bg-[#080D1A]/80 p-3.5 text-xs text-[#FDE68A]">
              <strong className="font-mono uppercase text-[#FBBF24]">
                Missed Topics to Revise:
              </strong>{' '}
              {missedTopics.join(' · ')}
            </div>
          )}

          {passed && level.topics && (
            <div className="mt-4 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/70 p-3.5 text-xs text-[#A8B3CF]">
              <strong className="text-[#F8FAFC]">Topics verified:</strong> {level.topics}
            </div>
          )}
        </div>

        {!passed && (
          <ContextualNovaTip
            context="quiz_fail"
            levelId={level.id}
            weakTopics={missedTopics}
            onActionClick={
              onReviewWeakTopics ? () => onReviewWeakTopics(missedTopics) : undefined
            }
            actionLabelOverride="Review Weak Topics"
          />
        )}

        <div className="space-y-3">
          {results.map(({ idx, q, chosen, hit }) => (
            <div
              key={idx}
              className={`sb-card p-5 ${
                hit ? 'border-[#64F4C3]/35' : 'border-[#FBBF24]/35'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs text-[#A8B3CF]">
                    Question {idx + 1} · {q.difficulty ?? 'Concept'}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[#F8FAFC]">{q.question}</h3>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold ${
                    hit ? 'text-[#64F4C3]' : 'text-[#FBBF24]'
                  }`}
                >
                  {hit ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Correct
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" /> Incorrect
                    </>
                  )}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-xs">
                <div className="text-[#A8B3CF]">
                  Your answer:{' '}
                  <strong className="text-[#F8FAFC]">
                    {chosen !== undefined ? q.options[chosen] : 'Not answered'}
                  </strong>
                </div>
                {!hit && (
                  <div className="text-[#64F4C3]">
                    Correct answer: <strong>{q.options[q.answerIndex]}</strong>
                  </div>
                )}
                <p className="mt-2 mb-0 text-sm text-[#F8FAFC]/90">{q.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Quiz Top Controls */}
      <div className="sb-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#F8FAFC]">
            Question {currentIdx + 1} of {totalQuestions} ·{' '}
            <span className="font-mono text-[#64F4C3] tabular-nums">
              {answeredCount}/{totalQuestions} answered
            </span>
          </div>
          <div className="text-xs text-[#A8B3CF]">
            Passing requirement: 4/5+ · Unlimited retries · Best: {bestScore}/{totalQuestions}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShuffleOptions((s) => !s)}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[34px] ${
              shuffleOptions
                ? 'border-[#22D3EE] bg-[#17223B] text-[#22D3EE]'
                : 'border-[#A8B3CF]/20 bg-[#080D1A] text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>{shuffleOptions ? 'Shuffled Options' : 'Standard Order'}</span>
          </button>

          <Button
            variant={!timedMode ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setTimedMode(false)}
          >
            Untimed
          </Button>
          <Button
            variant={timedMode ? 'violet' : 'secondary'}
            size="sm"
            onClick={() => {
              setSecondsLeft(TIMER_SECONDS);
              setTimedMode(true);
            }}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{timedMode ? formatTime(secondsLeft) : '15m Timer'}</span>
          </Button>
        </div>
      </div>

      {timedMode && secondsLeft === 0 && (
        <div className="rounded-xl border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-4 py-2.5 text-xs text-[#FDE68A]">
          Time elapsed — submit when ready, no penalty.
        </div>
      )}

      {/* Question Number Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Quiz questions">
          {level.quiz.map((_, idx) => {
            const isActive = currentIdx === idx;
            const isAnswered = selectedAnswers[idx] !== undefined;
            const isFlagged = Boolean(flagged[idx]);
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setCurrentIdx(idx)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-[36px] sm:min-w-[36px] ${
                  isActive
                    ? 'border-[#64F4C3] bg-[#17223B] text-[#64F4C3]'
                    : isAnswered
                    ? 'border-[#22D3EE]/35 bg-[#10182B] text-[#F8FAFC]'
                    : 'border-[#A8B3CF]/20 bg-[#10182B] text-[#A8B3CF]'
                }`}
              >
                <span>Q{idx + 1}</span>
                {isFlagged && <Flag className="h-3 w-3 text-[#FBBF24]" />}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            setFlagged((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }))
          }
          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold sm:min-h-[34px] ${
            flagged[currentIdx]
              ? 'border-[#FBBF24] bg-[#FBBF24]/15 text-[#FBBF24]'
              : 'border-[#A8B3CF]/20 bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]'
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          <span>{flagged[currentIdx] ? 'Flagged for Review' : 'Flag for Review'}</span>
        </button>
      </div>

      {/* Single Active Question Card */}
      {currentQuestion && (
        <fieldset className="sb-card min-w-0 space-y-5 p-4 sm:p-8">
          <div className="flex items-center justify-between font-mono text-xs text-[#A8B3CF]">
            <span>
              QUESTION {currentIdx + 1} / {totalQuestions}
            </span>
            {currentQuestion.difficulty && (
              <span className="text-[#22D3EE]">{currentQuestion.difficulty}</span>
            )}
          </div>

          <legend className="break-words text-lg font-bold text-[#F8FAFC] sm:text-xl">
            {currentQuestion.question}
          </legend>

          <div className="space-y-2.5">
            {(optionOrderMap[currentIdx] ?? []).map((origOptIdx) => {
              const optText = currentQuestion.options[origOptIdx];
              const checked = selectedAnswers[currentIdx] === origOptIdx;
              return (
                <label
                  key={origOptIdx}
                  className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                    checked
                      ? 'border-[#64F4C3] bg-[#17223B] text-[#F8FAFC]'
                      : 'border-[#A8B3CF]/15 bg-[#080D1A]/60 text-[#F8FAFC]/90 hover:border-[#22D3EE]/40'
                  }`}
                >
                  <input
                    type="radio"
                    name={`quest-q-${level.id}-${currentIdx}`}
                    checked={checked}
                    onChange={() =>
                      setSelectedAnswers((prev) => ({
                        ...prev,
                        [currentIdx]: origOptIdx,
                      }))
                    }
                    className="mt-1 shrink-0"
                  />
                  <span className="min-w-0 break-words">{optText}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/15 pt-4">
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentIdx === totalQuestions - 1}
                onClick={() => setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))}
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <Button
              variant="primary"
              disabled={answeredCount < totalQuestions}
              onClick={handleSubmit}
            >
              <CheckCircle2 className="h-4 w-4" />
              {answeredCount < totalQuestions
                ? `Answer all ${totalQuestions} (${answeredCount}/${totalQuestions})`
                : 'Submit Quiz'}
            </Button>
          </div>
        </fieldset>
      )}

      {/* Attempt History */}
      {attempts.length > 0 && (
        <div className="sb-surface p-4 text-xs">
          <div className="font-semibold text-[#F8FAFC]">
            Recent Quiz Attempts ({attempts.length})
          </div>
          <div className="mt-2 flex flex-wrap gap-3 font-mono text-[#A8B3CF]">
            {attempts.slice(0, 5).map((att, idx) => (
              <span key={att.timestamp + idx}>
                #{attempts.length - idx}: {att.score}/{att.total} ({att.percentage}%)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
