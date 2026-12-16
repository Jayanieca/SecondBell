import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ExternalLink,
  Maximize2,
  Minimize2,
  Plus,
  Send,
  Square,
  X,
} from 'lucide-react';
import { levelsById } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { useNova } from '../../context/NovaConversationContext';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { NovaMessageRenderer } from './NovaMessageRenderer';
import { Button } from '../ui/Button';

interface NovaFloatingWidgetProps {
  user: UserProfile;
  bottomNavVisible?: boolean;
}

const QUICK_PROMPTS_BY_ROUTE: Record<string, string[]> = {
  learning: [
    'Explain this concept simply',
    'Explain that using an analogy',
    'Give me an example',
    'What should I learn next?',
  ],
  coding: [
    'Give me a hint',
    'Explain this error',
    'What edge cases should I check?',
    'Show me a small example',
  ],
  roadmap: [
    'What should I learn next?',
    'How does this fit my career path?',
    'Give me a revision topic',
  ],
  default: [
    'Who are you?',
    'What should I learn next?',
    'Give me a practice question',
  ],
};

export function NovaFloatingWidget({
  user,
  bottomNavVisible = false,
}: NovaFloatingWidgetProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [isNearBottom, setIsNearBottom] = useState(true);

  const {
    messages,
    sendMessage,
    isGenerating,
    stopGeneration,
    regenerateLastResponse,
    toggleBookmarkMessage,
    connectionStatus,
    createNewConversation,
    ensureNovaReady,
  } = useNova();

  const pathMatch = location.pathname.match(/^\/(quest|arena|boss)\/([A-Z]\d+)$/);
  const activeLevelId = pathMatch ? pathMatch[2] : user.last || 'P1';
  const activeLevel = levelsById[activeLevelId];

  const currentMode =
    location.pathname.includes('/arena') || location.pathname.includes('/boss')
      ? 'coding'
      : location.pathname.includes('/roadmap') ||
        location.pathname.includes('/assessment') ||
        location.pathname.includes('/gaps')
      ? 'roadmap'
      : location.pathname.includes('/quest')
      ? 'learning'
      : 'default';

  const quickPrompts = QUICK_PROMPTS_BY_ROUTE[currentMode] ?? QUICK_PROMPTS_BY_ROUTE.default;

  const lastNovaMsgId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].sender === 'nova' && messages[i].model !== 'nova-welcome') {
        return messages[i].id;
      }
    }
    return null;
  }, [messages]);

  const scrollToLatest = (behavior: ScrollBehavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setIsNearBottom(true);
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setIsNearBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 80);
  };

  useEffect(() => {
    if (isOpen) {
      ensureNovaReady();
    }
  }, [isOpen, ensureNovaReady]);

  useEffect(() => {
    if (isOpen && isNearBottom) {
      scrollToLatest('smooth');
    }
  }, [messages.length, isOpen, isGenerating, isNearBottom]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 110)}px`;
  }, [inputVal]);

  const submitMessage = () => {
    const trimmed = inputVal.trim();
    if (!trimmed || isGenerating) return;
    setInputVal('');
    setIsNearBottom(true);
    void sendMessage(trimmed, { levelId: activeLevel?.id, mode: currentMode });
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  const handleQuickPrompt = (qp: string) => {
    if (isGenerating) return;
    setIsNearBottom(true);
    void sendMessage(qp, { levelId: activeLevel?.id, mode: currentMode });
  };

  const handleOpenInArena = (code: string, language: string) => {
    const targetLevelId = activeLevel?.id || 'P1';
    setIsOpen(false);
    navigate(`/arena/${targetLevelId}`, {
      state: {
        novaCodeTransfer: {
          code,
          language,
          fromLevelId: targetLevelId,
        },
      },
    });
  };

  return (
    <div
      className={`fixed right-3 z-50 sm:right-5 ${
        bottomNavVisible
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-5'
          : 'bottom-[max(1rem,env(safe-area-inset-bottom))] lg:bottom-5'
      }`}
    >
      {/* Floating Assistant Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open NOVA AI Mentor"
          className="group relative flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#64F4C3]/40 bg-[#10182B]/95 px-3 py-2 shadow-[0_0_28px_rgba(100,244,195,0.2)] backdrop-blur-md transition-all hover:scale-105 hover:border-[#22D3EE] hover:bg-[#17223B] sm:gap-3 sm:px-4 sm:py-2.5"
        >
          <NovaAvatar size="md" />
          <div className="hidden text-left sm:block">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#64F4C3]">
              Study Companion
            </div>
            <div className="text-sm font-bold text-[#F8FAFC]">Ask NOVA</div>
          </div>
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#22D3EE] text-[9px] font-bold text-[#080D1A]">
            AI
          </span>
        </button>
      )}

      {/* Collapsible Chat Panel / Fullscreen Overlay */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="NOVA AI Mentor conversation"
          className={`fixed z-50 flex flex-col border border-[#22D3EE]/30 bg-[#0A101F] shadow-2xl transition-all ${
            isFullscreen
              ? 'inset-0 h-[100dvh] rounded-none sm:inset-8 sm:h-auto sm:rounded-[22px]'
              : 'inset-0 h-[100dvh] rounded-none sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[600px] sm:max-h-[82dvh] sm:w-[440px] sm:rounded-[20px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-[#A8B3CF]/15 bg-[#080D1A] px-3.5 py-2.5 sm:rounded-t-[20px] sm:px-4 sm:py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <NovaAvatar size="sm" thinking={isGenerating} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-[family-name:var(--font-display)] text-sm font-bold text-[#F8FAFC]">
                  <span>NOVA</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      connectionStatus === 'live'
                        ? 'bg-[#64F4C3]/15 text-[#64F4C3]'
                        : connectionStatus === 'quota_exhausted'
                        ? 'bg-[#FBBF24]/15 text-[#FBBF24]'
                        : 'bg-[#22D3EE]/15 text-[#22D3EE]'
                    }`}
                  >
                    {connectionStatus === 'live'
                      ? 'Live AI'
                      : connectionStatus === 'quota_exhausted'
                      ? 'Quota Limit'
                      : 'Offline Assistant'}
                  </span>
                </div>
                <div className="truncate font-mono text-[10px] text-[#A8B3CF]">
                  {activeLevel ? `${activeLevel.id} · ${activeLevel.title}` : user.role}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => createNewConversation(activeLevel?.id)}
                title="Start new conversation"
                aria-label="Start new conversation"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#64F4C3] sm:h-8 sm:w-8"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate(activeLevel ? `/mentor?level=${activeLevel.id}` : '/mentor');
                }}
                title="Open full NOVA Mentor view"
                aria-label="Open full NOVA Mentor view"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#22D3EE] sm:h-8 sm:w-8"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                title={isFullscreen ? 'Minimize window' : 'Expand to fullscreen'}
                aria-label={isFullscreen ? 'Minimize chat window' : 'Expand chat window'}
                className="hidden h-8 w-8 items-center justify-center rounded-lg text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC] sm:inline-flex"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close NOVA chat"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC] sm:h-8 sm:w-8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="relative min-h-0 flex-1 space-y-3.5 overflow-x-hidden overflow-y-auto bg-[#070B16] p-3.5 sm:p-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'nova' && <NovaAvatar size="sm" className="mt-1 shrink-0" />}
                <div className="min-w-0 max-w-[86%]">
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
              </div>
            ))}

            {isGenerating && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#22D3EE]/25 bg-[#0B1222] p-3 text-xs text-[#64F4C3]">
                <div className="flex min-w-0 items-center gap-2">
                  <NovaAvatar size="sm" thinking />
                  <span className="truncate">
                    {connectionStatus === 'live' ? 'NOVA is responding...' : 'Preparing answer...'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={stopGeneration}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#EF4444]/15 px-2.5 py-1 text-[11px] font-semibold text-[#F87171] hover:bg-[#EF4444]/25"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            )}
          </div>

          {!isNearBottom && (
            <button
              type="button"
              onClick={() => scrollToLatest('smooth')}
              className="mx-auto -mt-9 mb-2 z-10 inline-flex items-center gap-1 rounded-full border border-[#22D3EE]/40 bg-[#0B1222]/95 px-2.5 py-1 font-mono text-[10px] text-[#22D3EE] shadow-md hover:border-[#64F4C3] hover:text-[#64F4C3]"
            >
              <ArrowDown className="h-3 w-3" />
              <span>Latest</span>
            </button>
          )}

          {/* Quick Action Chips */}
          <div className="border-t border-[#A8B3CF]/15 bg-[#080D1A] px-3 py-2">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleQuickPrompt(qp)}
                  className="min-h-[32px] shrink-0 rounded-lg border border-[#A8B3CF]/18 bg-[#121B30] px-2.5 py-1 font-mono text-[11px] text-[#E2E8F0] transition-colors hover:border-[#22D3EE] hover:text-[#64F4C3] disabled:opacity-50"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form (Enter to send, Shift+Enter for newline) */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-end gap-2 border-t border-[#A8B3CF]/15 bg-[#080D1A] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:rounded-b-[20px]"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask NOVA anything..."
              aria-label="Ask NOVA a question"
              className="max-h-[110px] min-h-[44px] min-w-0 flex-1 resize-none rounded-xl border border-[#A8B3CF]/25 bg-[#121B30] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#A8B3CF]/55 focus:border-[#22D3EE] focus:outline-none sm:text-xs"
            />
            {isGenerating ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={stopGeneration}
                aria-label="Stop generation"
                className="min-h-[44px] min-w-[44px] shrink-0 text-[#EF4444]"
              >
                <Square className="h-4 w-4 fill-current" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!inputVal.trim() || isGenerating}
                aria-label="Send message to NOVA"
                className="min-h-[44px] min-w-[44px] shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
