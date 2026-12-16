import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { useLearningJourney } from '../../context/LearningJourneyContext';
import type { Level, UserProfile } from '../../types/curriculum';
import { CodeBlock } from './CodeBlock';
import { Button } from '../ui/Button';
import { InlinePaneFallback } from '../ui/LoadingSkeleton';

const InteractiveVisualiser = lazy(() =>
  import('./InteractiveVisualiser').then((m) => ({ default: m.InteractiveVisualiser }))
);

interface LearnTabProps {
  level: Level;
  user: UserProfile;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onUpdateReadingProgress: (pct: number) => void;
  onToggleBookmark: () => void;
  onSaveNote: (text: string) => void;
  onSetFontSize: (size: 'sm' | 'md' | 'lg') => void;
  onProceedToQuiz: () => void;
  weakReviewTopics?: string[];
  onReturnToQuiz?: () => void;
}

const SECTIONS = [
  { id: 0, title: '01. Learning Objectives & Scope' },
  { id: 1, title: '02. Core Study Notes' },
  { id: 2, title: '03. Syntax & Worked Example' },
  { id: 3, title: '04. Interactive Lab' },
  { id: 4, title: '05. Summary & Key Takeaways' },
] as const;

export function LearnTab({
  level,
  user,
  focusMode,
  onToggleFocusMode,
  onUpdateReadingProgress,
  onToggleBookmark,
  onSaveNote,
  onSetFontSize,
  onProceedToQuiz,
  weakReviewTopics,
  onReturnToQuiz,
}: LearnTabProps) {
  const { setLearningSectionProgress } = useLearningJourney();

  const initialSec = Math.max(
    0,
    Math.min(
      SECTIONS.length - 1,
      weakReviewTopics && weakReviewTopics.length > 0
        ? 1
        : user.learningSectionProgress?.[level.id] ?? 0
    )
  );

  const [activeSection, setActiveSection] = useState(initialSec);
  const [noteDraft, setNoteDraft] = useState(user.personalNotes[level.id] ?? '');
  const noteTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setNoteDraft(user.personalNotes[level.id] ?? '');
    const saved = Math.max(
      0,
      Math.min(
        SECTIONS.length - 1,
        weakReviewTopics && weakReviewTopics.length > 0
          ? 1
          : user.learningSectionProgress?.[level.id] ?? 0
      )
    );
    setActiveSection(saved);
    // Only re-initialize when switching levels (do not reset activeSection when typing notes!)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id]);

  useEffect(() => {
    if (weakReviewTopics && weakReviewTopics.length > 0) {
      setActiveSection(1);
    }
  }, [weakReviewTopics]);

  useEffect(() => {
    const pct = Math.round(((activeSection + 1) / SECTIONS.length) * 100);
    onUpdateReadingProgress(pct);
    setLearningSectionProgress(level.id, activeSection);
  }, [activeSection, level.id, onUpdateReadingProgress, setLearningSectionProgress]);

  useEffect(() => {
    return () => {
      if (noteTimeoutRef.current) window.clearTimeout(noteTimeoutRef.current);
    };
  }, []);

  const isBookmarked = user.bookmarks.includes(level.id);
  const readingPct = Math.max(
    user.readingProgress[level.id] ?? 0,
    Math.round(((activeSection + 1) / SECTIONS.length) * 100)
  );

  const proseSizeClass =
    user.learningFontSize === 'sm'
      ? 'text-sm leading-relaxed'
      : user.learningFontSize === 'lg'
      ? 'text-lg leading-relaxed'
      : 'text-base leading-relaxed';

  return (
    <div className="space-y-5">
      {/* Weak-Topic Targeted Study Banner when redirected from Knowledge Quest */}
      {weakReviewTopics && weakReviewTopics.length > 0 && (
        <div className="sb-card flex flex-wrap items-center justify-between gap-3 border-[#FBBF24]/35 bg-[#191522]/90 p-4">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#FBBF24]">
              Targeted Revision · Missed Quiz Concepts
            </div>
            <p className="m-0 text-xs text-[#FDE68A]">
              Review the highlighted concept notes for:{' '}
              <strong>{weakReviewTopics.slice(0, 3).join(' · ')}</strong>
            </p>
          </div>
          {onReturnToQuiz && (
            <Button variant="primary" size="sm" onClick={onReturnToQuiz}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Return to Knowledge Quest</span>
            </Button>
          )}
        </div>
      )}

      {/* Sticky Compact Reader Controls & Section Mini-Navigation */}
      <div className="sticky top-2 z-20 rounded-2xl border border-[#A8B3CF]/20 bg-[#0B1222]/95 px-3 py-2 shadow-lg backdrop-blur-md sm:top-16 sm:px-4 sm:py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="hidden text-[#A8B3CF] sm:inline">Study:</span>
              <strong className="font-mono tabular-nums text-[#64F4C3]">{readingPct}%</strong>
            </div>
            <div className="h-2 w-14 overflow-hidden rounded-full bg-[#17223B] sm:w-24">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#22D3EE] to-[#64F4C3] transition-all duration-300"
                style={{ width: `${readingPct}%` }}
              />
            </div>

            <div className="flex items-center gap-1 border-l border-[#A8B3CF]/15 pl-2 sm:pl-3">
              <Button
                variant="ghost"
                size="sm"
                disabled={activeSection === 0}
                onClick={() => setActiveSection((s) => Math.max(0, s - 1))}
                aria-label="Previous lesson section"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </Button>
              <span className="font-mono text-xs tabular-nums text-[#F8FAFC]">
                {activeSection + 1}/{SECTIONS.length}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={activeSection === SECTIONS.length - 1}
                onClick={() => setActiveSection((s) => Math.min(SECTIONS.length - 1, s + 1))}
                aria-label="Next lesson section"
              >
                <span className="hidden sm:inline">Next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Adjustable Font Size */}
            <div
              className="flex items-center gap-0.5 rounded-lg border border-[#A8B3CF]/20 bg-[#080D1A] p-0.5 text-xs"
              role="group"
              aria-label="Reading font size"
            >
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onSetFontSize(sz)}
                  className={`min-h-[34px] min-w-[32px] rounded-md px-2 py-1 font-mono uppercase sm:min-h-[28px] sm:min-w-[28px] ${
                    user.learningFontSize === sz
                      ? 'bg-[#64F4C3] font-bold text-[#080D1A]'
                      : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <Button
              variant={isBookmarked ? 'gold' : 'secondary'}
              size="sm"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={onToggleFocusMode}
              className="hidden lg:inline-flex"
            >
              {focusMode ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Exit Focus</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Focus Mode</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Section Stepper */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap"
        role="tablist"
        aria-label="Lesson sections"
      >
        {SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            role="tab"
            aria-selected={activeSection === sec.id}
            onClick={() => setActiveSection(sec.id)}
            className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-[36px] ${
              activeSection === sec.id
                ? 'border-[#64F4C3] bg-[#17223B] text-[#64F4C3]'
                : 'border-[#A8B3CF]/15 bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            {sec.title}
          </button>
        ))}
      </div>

      {/* Structured Textbook Content */}
      <article className="sb-card min-w-0 space-y-6 p-4 sm:p-8">
        {activeSection === 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#F8FAFC] sm:text-2xl">
              01. Learning Objectives & Concept Scope
            </h2>
            <p className={`sb-prose text-[#F8FAFC]/90 ${proseSizeClass}`}>{level.objective}</p>

            <div className="grid gap-4 border-t border-[#A8B3CF]/15 pt-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-[#22D3EE]">Primary Area</div>
                <div className="mt-1 text-sm text-[#F8FAFC]">
                  {level.world} {level.area ? `· ${level.area}` : ''}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#22D3EE]">
                  Language / Context
                </div>
                <div className="mt-1 text-sm text-[#F8FAFC]">
                  {level.language ?? 'Core Technical Concepts'}
                </div>
              </div>
            </div>

            {level.topics && (
              <div className="sb-surface p-4 text-sm text-[#A8B3CF]">
                <strong className="text-[#F8FAFC]">Topics covered:</strong> {level.topics}
              </div>
            )}
          </section>
        )}

        {activeSection === 1 && (
          <section className="space-y-5">
            <h2 className="text-xl font-bold text-[#F8FAFC] sm:text-2xl">
              02. Core Study Notes & Definitions
            </h2>
            <div className={`space-y-4 text-[#F8FAFC]/90 ${proseSizeClass}`}>
              {level.notes.map((note, idx) => (
                <div key={idx} className="sb-surface p-4 sm:p-5">
                  <div className="mb-1.5 font-mono text-xs font-semibold text-[#64F4C3]">
                    Concept Note {idx + 1}
                  </div>
                  <p className="sb-prose m-0">{note}</p>
                </div>
              ))}
            </div>

            {level.matrix && (
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#F8FAFC]">Reference Matrix</h3>
                <CodeBlock
                  code={level.matrix}
                  language="Matrix"
                  fontSize={user.learningFontSize}
                />
              </div>
            )}
          </section>
        )}

        {activeSection === 2 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-[#F8FAFC]">
              03. Syntax & Worked Example
            </h2>
            <CodeBlock
              code={level.example}
              language={level.language ?? 'Example'}
              title={`${level.id} Worked Example`}
              fontSize={user.learningFontSize}
            />

            {level.starter && (
              <details className="border-t border-[#A8B3CF]/15 pt-4">
                <summary className="text-sm font-semibold text-[#64F4C3]">
                  Expand Starter Template
                </summary>
                <div className="mt-3">
                  <CodeBlock
                    code={level.starter}
                    language={level.language ?? 'Starter'}
                    fontSize={user.learningFontSize}
                  />
                </div>
              </details>
            )}

            {level.dataset && (
              <details className="border-t border-[#A8B3CF]/15 pt-4">
                <summary className="text-sm font-semibold text-[#22D3EE]">
                  Expand Supplied Dataset
                </summary>
                <div className="mt-3">
                  <CodeBlock
                    code={level.dataset}
                    language="Dataset"
                    fontSize={user.learningFontSize}
                  />
                </div>
              </details>
            )}

            {level.log && level.log.length > 0 && (
              <details className="border-t border-[#A8B3CF]/15 pt-4">
                <summary className="text-sm font-semibold text-[#FBBF24]">
                  Expand Sample Log Output
                </summary>
                <div className="mt-3">
                  <CodeBlock
                    code={level.log.join('\n')}
                    language="Log"
                    fontSize={user.learningFontSize}
                  />
                </div>
              </details>
            )}
          </section>
        )}

        {activeSection === 3 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-[#F8FAFC]">
              04. Interactive Demonstration
            </h2>
            <p className="m-0 text-sm text-[#A8B3CF]">
              Experiment with parameters below to observe how values, states, and outputs
              behave in real time.
            </p>
            <Suspense fallback={<InlinePaneFallback label="Preparing interactive visualiser..." minHeight="260px" />}>
              <InteractiveVisualiser level={level} />
            </Suspense>
          </section>
        )}

        {activeSection === 4 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-[#F8FAFC]">
              05. Summary & Quest Takeaways
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {level.quest && (
                <div className="sb-surface p-4 text-sm">
                  <div className="font-mono text-xs font-semibold text-[#64F4C3]">
                    QUEST TARGET
                  </div>
                  <p className="mt-1.5 mb-0 text-[#F8FAFC]">{level.quest}</p>
                </div>
              )}
              {level.pass && (
                <div className="sb-surface p-4 text-sm">
                  <div className="font-mono text-xs font-semibold text-[#FBBF24]">
                    VERIFICATION RULE
                  </div>
                  <p className="mt-1.5 mb-0 text-[#F8FAFC]">{level.pass}</p>
                </div>
              )}
            </div>

            {level.assessment && (
              <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A]/75 p-4 text-sm text-[#A8B3CF]">
                <strong className="text-[#F8FAFC]">Assessment Note:</strong> {level.assessment}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/15 pt-4">
              <div className="text-xs text-[#A8B3CF]">
                Reading notes completes study review; verified XP requires passing the
                Knowledge Quest (4/5+), 2/3 Practice Exercises, and the Boss Rubric.
              </div>
              <Button variant="primary" onClick={onProceedToQuiz}>
                <CheckCircle2 className="h-4 w-4" />
                <span>Start Knowledge Check</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </section>
        )}

        {/* Section Previous / Next Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/15 pt-4">
          <Button
            variant="ghost"
            size="sm"
            disabled={activeSection === 0}
            onClick={() => setActiveSection((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous Section
          </Button>
          <span className="font-mono text-xs tabular-nums text-[#A8B3CF]">
            Section {activeSection + 1} of {SECTIONS.length}
          </span>
          {activeSection < SECTIONS.length - 1 ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setActiveSection((s) => Math.min(SECTIONS.length - 1, s + 1))
              }
            >
              Next Section
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="primary" size="sm" onClick={onProceedToQuiz}>
              <span>Start Knowledge Check</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </article>

      {/* Personal Notes Section */}
      <div className="sb-card space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#F8FAFC]">
            Personal Study Notes ({level.id})
          </h3>
          <span className="text-xs text-[#A8B3CF]">Saved automatically</span>
        </div>
        <textarea
          rows={3}
          value={noteDraft}
          onChange={(e) => {
            const val = e.target.value;
            setNoteDraft(val);
            if (noteTimeoutRef.current) window.clearTimeout(noteTimeoutRef.current);
            noteTimeoutRef.current = window.setTimeout(() => {
              onSaveNote(val);
            }, 350);
          }}
          placeholder={`Jot down key takeaways or edge cases for ${level.title}...`}
          className="w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3 text-sm text-[#F8FAFC] placeholder:text-[#A8B3CF]/50"
        />
      </div>
    </div>
  );
}
