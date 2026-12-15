import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  BookOpen,
  Bookmark,
  ExternalLink,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import { levels, levelsById } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { Button } from '../ui/Button';
import { LoadingSkeleton } from '../ui/LoadingSkeleton';
import { useToast } from '../ui/ToastProvider';

interface MentorResponse {
  configured?: boolean;
  model?: string;
  reply?: string;
  error?: string;
}

interface ConversationSession {
  id: string;
  title: string;
  levelId: string;
  messages: Array<{ sender: 'nova' | 'user'; text: string; time: string }>;
  updatedAt: string;
}

interface AiPracticeItem {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  difficulty: string;
}

interface AiMentorPageProps {
  user: UserProfile;
}

export function AiMentorPage({ user }: AiMentorPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialId = searchParams.get('level');
  const resolvedId = initialId && levelsById[initialId] ? initialId : user.last || 'P1';
  const level = levelsById[resolvedId] ?? levels[0];

  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [conversations, setConversations] = useState<ConversationSession[]>([
    {
      id: 'session-1',
      title: `${level.id}: ${level.title}`,
      levelId: level.id,
      messages: [
        {
          sender: 'nova',
          text: `Greetings! I am NOVA. We are currently exploring **${level.id} (${level.title})**. How can I help you master this objective?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
      updatedAt: new Date().toISOString(),
    },
  ]);
  const [activeSessionId, setActiveSessionId] = useState('session-1');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  // Progressive Hint State
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);

  // AI-Generated Practice Mode State
  const [aiPracticeLoading, setAiPracticeLoading] = useState(false);
  const [aiPracticeList, setAiPracticeList] = useState<AiPracticeItem[]>([]);
  const [userPracticeAnswers, setUserPracticeAnswers] = useState<Record<number, number>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);

  const activeSession = conversations.find((c) => c.id === activeSessionId) ?? conversations[0];

  const createNewConversation = () => {
    const newId = `session-${Date.now()}`;
    const newSession: ConversationSession = {
      id: newId,
      title: `${level.id}: ${level.title}`,
      levelId: level.id,
      messages: [
        {
          sender: 'nova',
          text: `New study session started for **${level.id}: ${level.title}**. What would you like to explore?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    setConversations((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
    setHintLevel(0);
    setAiPracticeList([]);
  };

  const sendMentorMessage = async (customText?: string) => {
    const trimmed = (customText ?? question).trim();
    if (!trimmed || loading) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user' as const, text: trimmed, time: timeStr };

    setConversations((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? { ...s, messages: [...s.messages, userMsg], updatedAt: new Date().toISOString() }
          : s
      )
    );
    if (!customText) setQuestion('');
    setLoading(true);

    try {
      const promptWithDiff = `Explanation difficulty: ${difficulty.toUpperCase()}.\nStudent question: ${trimmed}`;
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          levelId: level.id,
          action: 'custom_question',
          question: promptWithDiff,
          role: user.role,
        }),
      });

      const payload = (await res.json()) as MentorResponse;
      const replyText = payload.reply || payload.error || 'Review the saved curriculum hints below.';

      const novaMsg = { sender: 'nova' as const, text: replyText, time: timeStr };

      setConversations((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, messages: [...s.messages, novaMsg], updatedAt: new Date().toISOString() }
            : s
        )
      );
    } catch {
      const errMsg = {
        sender: 'nova' as const,
        text: 'Network error communicating with Gemini. Showing saved curriculum hints below.',
        time: timeStr,
      };
      setConversations((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, messages: [...s.messages, errMsg], updatedAt: new Date().toISOString() }
            : s
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMentorMessage();
  };

  const generateAiPractice = async (levelTarget = level) => {
    setAiPracticeLoading(true);
    setPracticeSubmitted(false);
    setUserPracticeAnswers({});
    try {
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          levelId: levelTarget.id,
          action: 'generate_practice',
          question: `Generate 2 AI practice questions for level ${levelTarget.id}: ${levelTarget.title} with 4 multiple choice options each in valid JSON array format of objects with keys: question (string), options (array of 4 strings), answerIndex (number 0-3), explanation (string), difficulty (string).`,
          role: user.role,
        }),
      });
      const data = (await res.json()) as { reply?: string };
      const rawText = data.reply ?? '';
      const match = rawText.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]) as AiPracticeItem[];
        setAiPracticeList(parsed);
        showToast('AI Practice Generated', 'Two AI practice questions generated for this lesson.', 'success');
      } else {
        // Fallback synthetic practice derived from quiz
        setAiPracticeList(
          levelTarget.quiz.slice(0, 2).map((q) => ({
            question: `[AI Practice] ${q.question}`,
            options: q.options,
            answerIndex: q.answerIndex,
            explanation: q.explanation,
            difficulty: 'Intermediate',
          }))
        );
      }
    } catch {
      setAiPracticeList(
        levelTarget.quiz.slice(0, 2).map((q) => ({
          question: `[AI Practice] ${q.question}`,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: q.explanation,
          difficulty: 'Intermediate',
        }))
      );
    } finally {
      setAiPracticeLoading(false);
    }
  };

  const toggleBookmarkText = (text: string) => {
    if (bookmarks.includes(text)) {
      setBookmarks((prev) => prev.filter((b) => b !== text));
      showToast('Bookmark Removed', 'Explanation removed from bookmarks.', 'info');
    } else {
      setBookmarks((prev) => [text, ...prev]);
      showToast('Bookmark Saved', 'Explanation saved to bookmarks.', 'success');
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 pb-12">
      {/* Top Banner */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5">
        <div>
          <div className="flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
            <NovaAvatar size="sm" />
            <span>NOVA · Personal AI Learning Companion</span>
          </div>
          <h1 className="mt-1.5 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            Dedicated AI Mentor Hub
          </h1>
          <p className="mt-1 mb-0 max-w-3xl text-sm text-[#A8B3CF]">
            Context-aware guidance across all 48 learning quests, progressive hints, and AI-generated practice mode. Grounded strictly in your verified curriculum state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select mentor lesson context"
            value={level.id}
            onChange={(e) => {
              setSearchParams({ level: e.target.value });
              createNewConversation();
            }}
            className="rounded-[12px] border border-[#A8B3CF]/25 bg-[#10182B] px-3 py-2 font-mono text-xs text-[#F8FAFC]"
          >
            {levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id} · {l.title}
              </option>
            ))}
          </select>

          <Button variant="primary" size="sm" onClick={() => navigate(`/quest/${level.id}`)}>
            <BookOpen className="h-3.5 w-3.5" />
            Open Active Quest
          </Button>
        </div>
      </header>

      {/* 3-Column Layout */}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr_320px]">
        {/* LEFT SIDEBAR: Conversations & Bookmarks */}
        <aside aria-label="Mentor navigation" className="sb-card flex flex-col space-y-4 p-4 h-[720px] overflow-y-auto">
          <Button variant="primary" size="sm" onClick={createNewConversation} className="w-full">
            <Plus className="h-4 w-4" />
            <span>New Conversation</span>
          </Button>

          <div className="space-y-1">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A8B3CF]">
              Recent Sessions ({conversations.length})
            </div>
            {conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setActiveSessionId(c.id);
                  setSearchParams({ level: c.levelId });
                }}
                className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors truncate ${
                  c.id === activeSessionId
                    ? 'bg-[#17223B] border border-[#22D3EE]/40 text-[#F8FAFC] font-medium'
                    : 'text-[#A8B3CF] hover:bg-[#10182B] hover:text-[#F8FAFC]'
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>

          <div className="border-t border-[#A8B3CF]/15 pt-3 space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FBBF24]">
              <Bookmark className="h-3.5 w-3.5" />
              <span>Bookmarked Explanations ({bookmarks.length})</span>
            </div>
            {bookmarks.length === 0 ? (
              <p className="m-0 text-xs text-[#A8B3CF]/70">
                Click the bookmark icon on any NOVA explanation to save it here for review.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {bookmarks.map((b, idx) => (
                  <div key={idx} className="sb-surface p-2.5 text-xs text-[#F8FAFC] space-y-1">
                    <p className="m-0 line-clamp-3">{b}</p>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkText(b)}
                      className="text-[10px] text-[#FB7185] hover:underline"
                    >
                      Remove bookmark
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* MAIN CHAT AREA */}
        <section aria-label="Chat conversation" className="sb-card flex flex-col h-[720px] overflow-hidden">
          {/* Chat Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A8B3CF]/15 bg-[#080D1A] px-5 py-3">
            <div className="flex items-center gap-3">
              <NovaAvatar size="sm" thinking={loading} />
              <div>
                <div className="font-bold text-[#F8FAFC] text-sm">
                  NOVA · {level.id} ({level.title})
                </div>
                <div className="font-mono text-[10px] text-[#64F4C3]">
                  Online · Scoped to {user.role} Track
                </div>
              </div>
            </div>

            {/* Difficulty Selector */}
            <div className="flex items-center gap-1 rounded-xl border border-[#A8B3CF]/20 bg-[#17223B] p-1">
              {(['beginner', 'intermediate', 'advanced'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold uppercase transition-colors ${
                    difficulty === d
                      ? 'bg-[#22D3EE] text-[#080D1A]'
                      : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#0B1222]/90">
            {activeSession.messages.map((m, idx) => (
              <motion.div
                key={`${activeSession.id}-${idx}`}
                initial={user.preferences.reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'nova' && <NovaAvatar size="sm" className="mt-1" />}
                <div
                  className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'rounded-tr-none bg-[#22D3EE] text-[#060A14] font-medium'
                      : 'rounded-tl-none border border-[#A8B3CF]/18 bg-[#152038] text-[#F8FAFC]'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.text}</div>
                  <div className="mt-2 flex items-center justify-between gap-3 text-[10px] font-mono opacity-75">
                    <span>{m.time}</span>
                    {m.sender === 'nova' && (
                      <button
                        type="button"
                        onClick={() => toggleBookmarkText(m.text)}
                        className="inline-flex items-center gap-1 hover:text-[#64F4C3]"
                      >
                        <Bookmark className="h-3 w-3" />
                        <span>{bookmarks.includes(m.text) ? 'Bookmarked' : 'Bookmark'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            {loading && <LoadingSkeleton lines={3} />}
          </div>

          {/* Progressive Hint & AI Practice Controls Strip */}
          <div className="border-t border-[#A8B3CF]/15 bg-[#080D1A] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#FBBF24]">Progressive Hints:</span>
              {(['Hint 1', 'Hint 2', 'Hint 3'] as const).map((hLabel, hIdx) => {
                const lvlNum = (hIdx + 1) as 1 | 2 | 3;
                return (
                  <button
                    key={hLabel}
                    type="button"
                    onClick={() => {
                      setHintLevel(lvlNum);
                      const hintText =
                        lvlNum === 1
                          ? `[Hint 1 - Conceptual Clue for ${level.id}]: Focus on the core definition of ${level.title}. Read the primary objective carefully before writing code.`
                          : lvlNum === 2
                          ? `[Hint 2 - Approach for ${level.id}]: Break the problem down into input parsing, data transformation, and output formatting. Check vetted sources.`
                          : `[Hint 3 - Pseudocode for ${level.id}]:\n\`\`\`python\n# Pseudocode structure\ndef solution(data):\n    # 1. Initialize variables\n    # 2. Iterate or query\n    return result\n\`\`\``;
                      void sendMentorMessage(hintText);
                    }}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      hintLevel === lvlNum
                        ? 'border-[#FBBF24] bg-[#FBBF24]/20 text-[#FBBF24]'
                        : 'border-[#A8B3CF]/20 bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {hLabel}
                  </button>
                );
              })}
            </div>

            <Button
              variant="secondary"
              size="sm"
              disabled={aiPracticeLoading}
              onClick={() => void generateAiPractice()}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#64F4C3]" />
              <span>{aiPracticeLoading ? 'Generating...' : 'Generate AI Practice'}</span>
            </Button>
          </div>

          {/* AI Generated Practice Panel (if generated) */}
          {aiPracticeList.length > 0 && (
            <div className="border-t border-[#64F4C3]/30 bg-[#0F2928]/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#64F4C3]">
                  AI-Generated Practice Mode (Independent Study · Not Counted Toward Verified XP)
                </span>
                <button
                  type="button"
                  onClick={() => setAiPracticeList([])}
                  className="text-xs text-[#A8B3CF] hover:text-[#F8FAFC]"
                >
                  Dismiss
                </button>
              </div>

              <div className="space-y-3">
                {aiPracticeList.map((pr, pIdx) => {
                  const chosen = userPracticeAnswers[pIdx];
                  const hit = chosen === pr.answerIndex;
                  return (
                    <div key={pIdx} className="sb-surface p-3.5 space-y-2">
                      <div className="text-xs font-bold text-[#F8FAFC]">{pr.question}</div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {pr.options.map((opt, oIdx) => {
                          const selected = chosen === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setUserPracticeAnswers((prev) => ({ ...prev, [pIdx]: oIdx }))
                              }
                              className={`rounded-xl border p-2 text-left text-xs transition-colors ${
                                selected
                                  ? 'border-[#22D3EE] bg-[#17223B] text-[#F8FAFC]'
                                  : 'border-[#A8B3CF]/15 bg-[#080D1A] text-[#A8B3CF] hover:text-[#F8FAFC]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {chosen !== undefined && (
                        <div className="mt-2 text-xs text-[#64F4C3]">
                          {hit ? 'Correct! ' : 'Incorrect. '} {pr.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2 border-t border-[#A8B3CF]/15 bg-[#080D1A] p-4"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask NOVA about ${level.id}: ${level.title}...`}
              className="flex-1 rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#A8B3CF]/60 focus:border-[#22D3EE] focus:outline-none"
            />
            <Button type="submit" variant="primary" disabled={loading || !question.trim()}>
              <Send className="h-4 w-4" />
              <span>Ask NOVA</span>
            </Button>
          </form>
        </section>

        {/* RIGHT PANEL: Current Context & Study Material */}
        <aside aria-label="Current lesson context" className="sb-card flex flex-col space-y-4 p-5 h-[720px] overflow-y-auto">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
              Active Level Context
            </div>
            <h2 className="mt-1 text-lg font-bold text-[#F8FAFC]">
              {level.id} · {level.title}
            </h2>
            <p className="mt-1 mb-0 text-xs text-[#A8B3CF] leading-relaxed">{level.objective}</p>
          </div>

          <div className="space-y-2 border-t border-[#A8B3CF]/15 pt-3">
            <div className="font-mono text-xs font-semibold text-[#F8FAFC]">Lesson Notes</div>
            <ul className="m-0 space-y-1.5 pl-4 text-xs text-[#A8B3CF]">
              {level.notes.map((n, idx) => (
                <li key={idx} className="line-clamp-2">{n}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t border-[#A8B3CF]/15 pt-3">
            <div className="font-mono text-xs font-semibold text-[#F8FAFC]">Vetted Sources</div>
            <div className="space-y-1">
              {level.sources.map((src) => (
                <a
                  key={src}
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-[#22D3EE] hover:underline truncate"
                >
                  <ExternalLink className="h-3 w-3 shrink-0" />
                  <span className="truncate">{src}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-[#A8B3CF]/15 pt-3">
            <div className="font-mono text-xs font-semibold text-[#F8FAFC]">Recommended Actions</div>
            <div className="space-y-2">
              <Button
                variant="secondary"
                size="sm"
                className="w-full justify-start"
                onClick={() => navigate(`/arena/${level.id}`)}
              >
                Open Coding Arena
              </Button>
              <Button
                variant="violet"
                size="sm"
                className="w-full justify-start"
                onClick={() => navigate(`/boss/${level.id}`)}
              >
                Boss Battle ({level.boss.name})
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
