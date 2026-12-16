import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowDown,
  Bookmark,
  Check,
  Edit2,
  ExternalLink,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sliders,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { levels, levelsById } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { useNova } from '../../context/NovaConversationContext';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { NovaMessageRenderer } from '../mentor/NovaMessageRenderer';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/ToastProvider';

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
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialId = searchParams.get('level');
  const resolvedId = initialId && levelsById[initialId] ? initialId : user.last || 'P1';
  const level = levelsById[resolvedId] ?? levels[0];

  const {
    conversations,
    activeConversation,
    activeConversationId,
    messages,
    learningMemory,
    isGenerating,
    connectionStatus,
    statusMessage,
    selectConversation,
    createNewConversation,
    deleteConversation,
    renameConversation,
    sendMessage,
    stopGeneration,
    regenerateLastResponse,
    toggleBookmarkMessage,
    updateLearningMemory,
    clearLearningMemory,
    ensureNovaReady,
  } = useNova();

  useEffect(() => {
    ensureNovaReady();
  }, [ensureNovaReady]);

  const [searchFilter, setSearchFilter] = useState('');
  const [question, setQuestion] = useState('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [editingConvId, setEditingConvId] = useState<string | null>(null);
  const [editTitleVal, setEditTitleVal] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [memoryModalOpen, setMemoryModalOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'chat' | 'history' | 'context'>('chat');
  const [isNearBottom, setIsNearBottom] = useState(true);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  // Study Practice Panel State
  const [aiPracticeLoading, setAiPracticeLoading] = useState(false);
  const [aiPracticeList, setAiPracticeList] = useState<AiPracticeItem[]>([]);
  const [userPracticeAnswers, setUserPracticeAnswers] = useState<Record<number, number>>({});

  const filteredConversations = conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (c.levelId && c.levelId.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  const bookmarkedMessages = messages.filter((m) => m.isBookmarked);

  const lastNovaMsgId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].sender === 'nova' && messages[i].model !== 'nova-welcome') {
        return messages[i].id;
      }
    }
    return null;
  }, [messages]);

  const hasUserMessages = messages.some((m) => m.sender === 'user');

  const scrollToLatest = (behavior: ScrollBehavior = 'smooth') => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setIsNearBottom(true);
  };

  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setIsNearBottom(distanceFromBottom < 90);
  };

  useEffect(() => {
    if (isNearBottom) {
      scrollToLatest('smooth');
    }
  }, [messages.length, isGenerating, isNearBottom]);

  // Auto-size textarea cleanly
  useEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [question]);

  const submitQuestion = () => {
    const trimmed = question.trim();
    if (!trimmed || isGenerating) return;
    setQuestion('');
    setIsNearBottom(true);
    void sendMessage(trimmed, { levelId: level.id, mode: 'general' });
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitQuestion();
  };

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitQuestion();
    }
  };

  const handleStartRename = (id: string, currentTitle: string) => {
    setEditingConvId(id);
    setEditTitleVal(currentTitle);
  };

  const handleSaveRename = (id: string) => {
    if (editTitleVal.trim()) {
      void renameConversation(id, editTitleVal.trim());
      showToast('Conversation Renamed', editTitleVal.trim(), 'info');
    }
    setEditingConvId(null);
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmId) {
      await deleteConversation(deleteConfirmId);
      showToast('Conversation Deleted', 'Thread removed.', 'info');
      setDeleteConfirmId(null);
    }
  };

  const handleOpenInArena = (code: string, language: string) => {
    navigate(`/arena/${level.id}`, {
      state: {
        novaCodeTransfer: {
          code,
          language,
          fromLevelId: level.id,
        },
      },
    });
  };

  const contextualQuickActions = useMemo(() => {
    const base = [
      `Explain ${level.title} simply`,
      'Give me a concrete example',
      'Give me a practice question',
      'What should I learn next?',
    ];
    if ((learningMemory.revisionTopics?.length ?? 0) > 0) {
      return [
        `Help me revise ${learningMemory.revisionTopics[0]}`,
        ...base.slice(1),
      ];
    }
    return base;
  }, [learningMemory.revisionTopics, level.title]);

  const generateAiPractice = async () => {
    setAiPracticeLoading(true);
    setUserPracticeAnswers({});
    try {
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate 2 ungraded study practice MCQs for ${level.id}: ${level.title} as a JSON array of objects with keys question, options (4 strings), answerIndex (0-3), explanation, difficulty.`,
          lessonContext: { levelId: level.id, mode: 'generate_practice' },
          studentContext: {
            preferredStyle: learningMemory.preferredStyle,
            programmingLanguage: learningMemory.programmingLanguage,
            careerObjective: user.role,
          },
        }),
      });
      const data = (await res.json()) as { reply?: string; live?: boolean };
      const rawText = data.reply ?? '';
      const match = data.live ? rawText.match(/\[[\s\S]*\]/) : null;
      if (match) {
        const parsed = JSON.parse(match[0]) as AiPracticeItem[];
        setAiPracticeList(parsed);
        showToast('Study Practice Ready', 'Two practice questions generated for review.', 'success');
      } else {
        setAiPracticeList(
          level.quiz.slice(0, 2).map((q) => ({
            question: q.question,
            options: q.options,
            answerIndex: q.answerIndex,
            explanation: q.explanation,
            difficulty: level.difficulty || 'Study Practice',
          }))
        );
        showToast('Study Practice Ready', 'Showing curriculum review questions for this level.', 'info');
      }
    } catch {
      setAiPracticeList(
        level.quiz.slice(0, 2).map((q) => ({
          question: q.question,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: q.explanation,
          difficulty: level.difficulty || 'Study Practice',
        }))
      );
      showToast('Study Practice Ready', 'Showing curriculum review questions.', 'info');
    } finally {
      setAiPracticeLoading(false);
    }
  };

  const statusToneClass =
    connectionStatus === 'live'
      ? 'text-[#64F4C3]'
      : connectionStatus === 'quota_exhausted'
      ? 'text-[#FBBF24]'
      : 'text-[#22D3EE]';

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header */}
      <header className="sb-card border-[#A8B3CF]/15 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <NovaAvatar size="lg" thinking={isGenerating} />
            <div className="min-w-0">
              <div className={`flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] ${statusToneClass}`}>
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">NOVA · {statusMessage}</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                NOVA Study Companion
              </h1>
              <p className="mt-0.5 mb-0 max-w-2xl text-xs sm:text-sm text-[#A8B3CF]">
                Clear concept explanations, runnable code examples, progressive hints, and study guidance aligned with your roadmap.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setMemoryModalOpen(true)}
              className="flex min-h-[42px] sm:min-h-[38px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border border-[#A8B3CF]/20 bg-[#10182B] px-3.5 py-2 font-mono text-xs text-[#22D3EE] hover:border-[#22D3EE] hover:bg-[#17223B]"
            >
              <Sliders className="h-4 w-4" />
              <span>Learning Preferences</span>
            </button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1 sm:flex-initial"
              onClick={() => {
                createNewConversation(level.id);
                setMobilePane('chat');
              }}
            >
              <Plus className="h-4 w-4" />
              <span>New Conversation</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Pane Switcher (< lg) */}
      <div
        className="flex lg:hidden items-center gap-1.5 rounded-[14px] border border-[#A8B3CF]/20 bg-[#0B1222] p-1"
        role="tablist"
        aria-label="NOVA workspace panes"
      >
        {(
          [
            { id: 'chat', label: 'Chat' },
            { id: 'history', label: `Threads (${filteredConversations.length})` },
            { id: 'context', label: `${level.id} Context` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={mobilePane === tab.id}
            type="button"
            onClick={() => setMobilePane(tab.id)}
            className={`min-h-[42px] flex-1 rounded-[10px] px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              mobilePane === tab.id
                ? 'bg-[#64F4C3] text-[#080D1A]'
                : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main 3-Column Layout */}
      <div className="grid gap-5 lg:grid-cols-[270px_minmax(0,1fr)_300px]">
        {/* LEFT COLUMN: Saved Conversations & Bookmarks */}
        <aside
          aria-label="Conversation history"
          className={`sb-card flex-col space-y-4 p-4 h-[calc(100dvh-13rem)] min-h-[440px] lg:h-[740px] ${
            mobilePane === 'history' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#A8B3CF]" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search conversations..."
              className="w-full min-h-[42px] sm:min-h-[38px] rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] pl-9 pr-3 py-2 text-xs text-[#F8FAFC] placeholder:text-[#A8B3CF]/50 focus:border-[#64F4C3] focus:outline-none"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {filteredConversations.map((c) => (
              <div
                key={c.id}
                className={`group flex items-center justify-between gap-1.5 rounded-xl border p-2.5 transition-colors ${
                  c.id === activeConversationId
                    ? 'border-[#64F4C3]/40 bg-[#17223B] text-[#64F4C3]'
                    : 'border-transparent text-[#A8B3CF] hover:border-[#A8B3CF]/20 hover:bg-[#10182B] hover:text-[#F8FAFC]'
                }`}
              >
                {editingConvId === c.id ? (
                  <div className="flex flex-1 items-center gap-1.5 min-w-0">
                    <input
                      type="text"
                      value={editTitleVal}
                      onChange={(e) => setEditTitleVal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveRename(c.id);
                        if (e.key === 'Escape') setEditingConvId(null);
                      }}
                      className="w-full min-h-[34px] rounded bg-[#080D1A] px-2 py-1 text-xs text-[#F8FAFC] focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveRename(c.id)}
                      aria-label="Save conversation name"
                      className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center text-[#64F4C3] hover:text-[#22D3EE]"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      selectConversation(c.id);
                      setMobilePane('chat');
                    }}
                    className="flex-1 min-w-0 py-0.5 text-left truncate text-xs font-medium"
                  >
                    <div className="truncate">{c.title}</div>
                    <div className="font-mono text-[10px] opacity-60">
                      {new Date(c.updatedAt).toLocaleDateString()}
                    </div>
                  </button>
                )}

                <div className="flex items-center gap-0.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStartRename(c.id, c.title)}
                    title="Rename"
                    aria-label={`Rename ${c.title}`}
                    className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg p-1.5 hover:bg-[#080D1A] hover:text-[#22D3EE]"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(c.id)}
                    title="Delete"
                    aria-label={`Delete ${c.title}`}
                    className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg p-1.5 hover:bg-[#080D1A] hover:text-[#EF4444]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Bookmarks Section */}
          <div className="border-t border-[#A8B3CF]/15 pt-3 space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FBBF24]">
              <Bookmark className="h-3.5 w-3.5" />
              <span>Bookmarked Notes ({bookmarkedMessages.length})</span>
            </div>
            {bookmarkedMessages.length === 0 ? (
              <p className="m-0 text-xs text-[#A8B3CF]/70">
                Bookmark any explanation to keep it pinned for quick revision.
              </p>
            ) : (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {bookmarkedMessages.map((m) => (
                  <div key={m.id} className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-2 space-y-1">
                    <div className="max-h-24 overflow-hidden">
                      <NovaMessageRenderer text={m.text} sender="nova" compact />
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkMessage(m.id)}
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

        {/* CENTER CHAT AREA */}
        <section
          aria-label="Chat conversation"
          className={`sb-card relative flex-col h-[calc(100dvh-13rem)] min-h-[440px] lg:h-[740px] overflow-hidden min-w-0 ${
            mobilePane === 'chat' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#A8B3CF]/15 bg-[#080D1A] px-4 sm:px-5 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <NovaAvatar size="sm" thinking={isGenerating} />
              <div className="min-w-0">
                <div className="font-bold text-[#F8FAFC] text-sm truncate">
                  {activeConversation?.title || 'NOVA Study Companion'}
                </div>
                <div className={`font-mono text-[11px] truncate ${statusToneClass}`}>
                  {statusMessage}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void regenerateLastResponse()}
                disabled={isGenerating || !hasUserMessages}
                title="Regenerate last response"
                aria-label="Regenerate last response"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#A8B3CF]/15 px-2.5 py-1 font-mono text-[11px] text-[#A8B3CF] hover:border-[#22D3EE]/50 hover:text-[#64F4C3] disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Regenerate</span>
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#070B16]"
          >
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-[#A8B3CF]/15 bg-[#0B1222] p-6 text-center space-y-3">
                  <NovaAvatar size="md" className="mx-auto" />
                  <h2 className="text-base font-bold text-[#F8FAFC]">
                    Ready to explore {level.id}: {level.title}
                  </h2>
                  <p className="mx-auto max-w-md text-xs text-[#A8B3CF]">
                    Ask any question below or start with one of the suggested prompts to walk through examples, analogies, or progressive hints.
                  </p>
                </div>
              ) : (
                messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={user.preferences.reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {m.sender === 'nova' && (
                      <NovaAvatar size="sm" className="mt-1 shrink-0 hidden min-[380px]:flex" />
                    )}
                    <div className="max-w-[92%] sm:max-w-[85%] min-w-0">
                      <NovaMessageRenderer
                        text={m.text}
                        sender={m.sender}
                        model={m.model}
                        isBookmarked={m.isBookmarked}
                        onToggleBookmark={() => toggleBookmarkMessage(m.id)}
                        onOpenInArena={handleOpenInArena}
                        canRegenerate={m.id === lastNovaMsgId && !isGenerating}
                        onRegenerate={() => void regenerateLastResponse()}
                      />
                      <div
                        className={`mt-1 font-mono text-[10px] text-[#64748B] ${
                          m.sender === 'user' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {new Date(m.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}

              {isGenerating && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#22D3EE]/25 bg-[#0B1222] px-4 py-3 text-xs text-[#64F4C3]">
                  <div className="flex items-center gap-2.5">
                    <NovaAvatar size="sm" thinking />
                    <span>
                      {connectionStatus === 'live'
                        ? 'NOVA is generating a response...'
                        : 'Preparing curriculum study response...'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={stopGeneration}
                    className="flex min-h-[34px] items-center gap-1 rounded-lg bg-[#EF4444]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F87171] hover:bg-[#EF4444]/25"
                  >
                    <Square className="h-3 w-3 fill-current" />
                    <span>Stop</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {!isNearBottom && (
            <button
              type="button"
              onClick={() => scrollToLatest('smooth')}
              className="absolute right-5 bottom-[152px] z-10 inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/40 bg-[#0B1222]/95 px-3 py-1.5 font-mono text-[11px] text-[#22D3EE] shadow-lg hover:border-[#64F4C3] hover:text-[#64F4C3]"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              <span>Return to latest message</span>
            </button>
          )}

          {/* Contextual Quick Actions & Hints Strip */}
          <div className="border-t border-[#A8B3CF]/12 bg-[#080D1A] px-3.5 sm:px-4 py-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[11px] font-semibold text-[#FBBF24]">Hints:</span>
                {([1, 2, 3] as const).map((lvlNum) => (
                  <button
                    key={lvlNum}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => {
                      setHintLevel(lvlNum);
                      const hintPrompt =
                        lvlNum === 1
                          ? `Give me a subtle concept hint for ${level.id}`
                          : lvlNum === 2
                          ? `Give me a step-by-step approach hint for ${level.id}`
                          : `Give me a high-level pseudocode hint for ${level.id} without giving the full solution`;
                      setIsNearBottom(true);
                      void sendMessage(hintPrompt, { levelId: level.id, mode: 'hint' });
                    }}
                    className={`min-h-[32px] rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      hintLevel === lvlNum
                        ? 'border-[#FBBF24] bg-[#FBBF24]/15 text-[#FBBF24]'
                        : 'border-[#A8B3CF]/20 bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]'
                    }`}
                  >
                    Hint {lvlNum}
                  </button>
                ))}
              </div>

              <Button
                variant="secondary"
                size="sm"
                disabled={aiPracticeLoading}
                onClick={() => void generateAiPractice()}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#64F4C3]" />
                <span>{aiPracticeLoading ? 'Loading...' : 'Study Practice'}</span>
              </Button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {contextualQuickActions.map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => {
                    setIsNearBottom(true);
                    void sendMessage(promptText, { levelId: level.id, mode: 'general' });
                  }}
                  className="shrink-0 rounded-lg border border-[#A8B3CF]/15 bg-[#10182B] px-2.5 py-1 font-mono text-[11px] text-[#CBD5E1] transition-colors hover:border-[#22D3EE]/60 hover:text-[#64F4C3] disabled:opacity-50"
                >
                  {promptText}
                </button>
              ))}
            </div>
          </div>

          {/* Study Practice Panel */}
          {aiPracticeList.length > 0 && (
            <div className="border-t border-[#64F4C3]/25 bg-[#0A1A1D] p-4 space-y-3 max-h-56 overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#64F4C3]">
                  Study Practice (Ungraded · Verified XP requires Arena & Boss completion)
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
                          {hit ? 'Correct! ' : 'Not quite. '} {pr.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Input Form (Enter to Send, Shift+Enter for newline) */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-end gap-2 border-t border-[#A8B3CF]/15 bg-[#080D1A] p-3 sm:p-4"
          >
            <textarea
              ref={composerRef}
              rows={1}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleComposerKeyDown}
              placeholder={`Ask NOVA about ${level.id}... (Enter to send, Shift+Enter for new line)`}
              aria-label={`Ask NOVA about ${level.id}`}
              className="max-h-[140px] min-h-[44px] min-w-0 flex-1 resize-none rounded-xl border border-[#A8B3CF]/25 bg-[#121B30] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#A8B3CF]/60 focus:border-[#22D3EE] focus:outline-none"
            />
            {isGenerating ? (
              <Button type="button" variant="secondary" onClick={stopGeneration} className="min-h-[44px] text-[#EF4444] shrink-0">
                <Square className="h-4 w-4 fill-current mr-1" />
                <span>Stop</span>
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                disabled={!question.trim() || isGenerating}
                className="min-h-[44px] shrink-0"
              >
                <Send className="h-4 w-4" />
                <span className="hidden min-[380px]:inline">Send</span>
              </Button>
            )}
          </form>
        </section>

        {/* RIGHT PANEL: Current Context & Actions */}
        <aside
          aria-label="Current lesson context"
          className={`sb-card flex-col space-y-4 p-4 sm:p-5 h-[calc(100dvh-13rem)] min-h-[440px] lg:h-[740px] overflow-y-auto ${
            mobilePane === 'context' ? 'flex' : 'hidden lg:flex'
          }`}
        >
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
                <li key={idx}>{n}</li>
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
            <div className="font-mono text-xs font-semibold text-[#F8FAFC]">Workspace Actions</div>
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

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete Conversation"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#A8B3CF]">
            Are you sure you want to delete this study conversation? This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void handleConfirmDelete()} className="text-[#EF4444]">
              Delete Thread
            </Button>
          </div>
        </div>
      </Modal>

      {/* Learning Memory Management Modal */}
      <Modal
        open={memoryModalOpen}
        onClose={() => setMemoryModalOpen(false)}
        title="NOVA Learning Preferences"
      >
        <div className="space-y-5">
          <p className="text-xs text-[#A8B3CF]">
            Customize how NOVA adjusts explanation depth and code examples. You can update or reset these preferences at any time.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block font-mono text-xs text-[#A8B3CF] mb-1">
                Explanation Style
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs">
                {(['simple', 'analogies', 'rigorous', 'socratic'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => updateLearningMemory({ preferredStyle: style })}
                    className={`min-h-[42px] rounded-xl border p-2 text-center capitalize transition-colors ${
                      learningMemory.preferredStyle === style
                        ? 'border-[#64F4C3] bg-[#17223B] text-[#64F4C3] font-bold'
                        : 'border-[#A8B3CF]/20 bg-[#080D1A] text-[#A8B3CF]'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-[#A8B3CF] mb-1">
                Primary Programming Language
              </label>
              <input
                type="text"
                value={learningMemory.programmingLanguage}
                onChange={(e) => updateLearningMemory({ programmingLanguage: e.target.value })}
                className="w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] px-3.5 py-2 text-xs text-[#F8FAFC] focus:border-[#64F4C3] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-3 text-xs">
              <div>
                <div className="font-semibold text-[#F8FAFC]">Personalization Enabled</div>
                <div className="text-[11px] text-[#A8B3CF]">Use these study preferences when answering</div>
              </div>
              <input
                type="checkbox"
                checked={learningMemory.enabled}
                onChange={(e) => updateLearningMemory({ enabled: e.target.checked })}
                className="rounded"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#A8B3CF]/15 pt-3">
            <button
              type="button"
              onClick={() => {
                clearLearningMemory();
                showToast('Preferences Reset', 'Learning preferences have been reset.', 'info');
              }}
              className="text-xs text-[#FB7185] hover:underline"
            >
              Reset Preferences
            </button>
            <Button variant="primary" size="sm" onClick={() => setMemoryModalOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
