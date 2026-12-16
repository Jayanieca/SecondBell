import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  Send,
  Square,
  X,
} from 'lucide-react';
import { levelsById } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { useNova } from '../../context/NovaConversationContext';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { FormattedMessage } from './FormattedMessage';
import { Button } from '../ui/Button';

interface NovaFloatingWidgetProps {
  user: UserProfile;
}

const QUICK_PROMPTS_BY_ROUTE: Record<string, string[]> = {
  learning: [
    'Explain this concept simply',
    'Give me a beginner analogy',
    'Walk through the example',
    'What should I learn next?',
  ],
  coding: [
    'Give me a hint without spoiling',
    'Explain this error message',
    'Review my approach',
    'What edge cases are missing?',
  ],
  roadmap: [
    'Why is this level locked?',
    'How can I improve this skill?',
    'Help me plan this week',
    'Career readiness advice',
  ],
  default: [
    'How do I earn XP in Second Bell?',
    'Explain my skill assessment gaps',
    'What is my next recommended quest?',
    'Recommend a capstone project',
  ],
};

export function NovaFloatingWidget({ user }: NovaFloatingWidgetProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inputVal, setInputVal] = useState('');

  const {
    messages,
    sendMessage,
    isGenerating,
    stopGeneration,
    toggleBookmarkMessage,
    connectionStatus,
    createNewConversation,
    ensureNovaReady,
  } = useNova();

  // Resolve current context level if viewing a quest or arena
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

  useEffect(() => {
    if (isOpen) {
      ensureNovaReady();
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isGenerating, ensureNovaReady]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isGenerating) return;
    const textToSend = inputVal;
    setInputVal('');
    void sendMessage(textToSend, { levelId: activeLevel?.id, mode: currentMode });
  };

  const handleQuickPrompt = (qp: string) => {
    void sendMessage(qp, { levelId: activeLevel?.id, mode: currentMode });
  };

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {/* Floating Assistant Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open NOVA AI Mentor"
          className="group relative flex items-center gap-3 rounded-full border border-[#64F4C3]/40 bg-[#10182B] px-4 py-3 shadow-[0_0_30px_rgba(100,244,195,0.25)] transition-all hover:scale-105 hover:border-[#22D3EE] hover:bg-[#17223B]"
        >
          <NovaAvatar size="md" />
          <div className="text-left hidden sm:block">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#64F4C3]">
              AI Mentor
            </div>
            <div className="text-sm font-bold text-[#F8FAFC]">Ask NOVA</div>
          </div>
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#22D3EE] text-[9px] font-bold text-[#080D1A] animate-pulse">
            AI
          </span>
        </button>
      )}

      {/* Collapsible Chat Panel / Fullscreen Overlay */}
      {isOpen && (
        <div
          className={`fixed z-50 flex flex-col border border-[#22D3EE]/35 bg-[#10182B] shadow-2xl transition-all ${
            isFullscreen
              ? 'inset-4 rounded-[22px] sm:inset-10'
              : 'right-0 bottom-0 w-full sm:right-5 sm:bottom-5 sm:h-[620px] sm:w-[440px] sm:rounded-[20px] rounded-t-[20px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#A8B3CF]/15 bg-[#080D1A] px-4 py-3 rounded-t-[20px] sm:rounded-t-[20px]">
            <div className="flex items-center gap-2.5">
              <NovaAvatar size="sm" thinking={isGenerating} />
              <div>
                <div className="flex items-center gap-1.5 font-[family-name:var(--font-display)] text-sm font-bold text-[#F8FAFC]">
                  NOVA
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
                      connectionStatus === 'live'
                        ? 'bg-[#64F4C3]/15 text-[#64F4C3]'
                        : connectionStatus === 'fallback'
                        ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                        : 'bg-[#FBBF24]/15 text-[#FBBF24]'
                    }`}
                  >
                    {connectionStatus === 'live'
                      ? 'Live Gemini'
                      : connectionStatus === 'fallback'
                      ? 'Study Advisor'
                      : 'Offline'}
                  </span>
                </div>
                <div className="font-mono text-[10px] text-[#A8B3CF] truncate max-w-[200px]">
                  Context: {activeLevel ? `${activeLevel.id} · ${activeLevel.title}` : user.role}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => createNewConversation(activeLevel?.id)}
                title="Start new conversation"
                className="rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#64F4C3]"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/mentor')}
                title="Open full AI Mentor workshop"
                className="rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#22D3EE]"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                title={isFullscreen ? 'Minimize window' : 'Expand to fullscreen'}
                className="rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC]"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#10182B]/95">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'nova' && <NovaAvatar size="sm" className="mt-1 shrink-0" />}
                <div className="max-w-[85%]">
                  <FormattedMessage
                    text={m.text}
                    sender={m.sender}
                    model={m.model}
                    isBookmarked={m.isBookmarked}
                    onToggleBookmark={() => toggleBookmarkMessage(m.id)}
                  />
                  <div
                    className={`mt-1 font-mono text-[9px] ${
                      m.sender === 'user' ? 'text-right text-[#A8B3CF]' : 'text-[#A8B3CF]'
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
              <div className="flex items-center justify-between rounded-xl border border-[#22D3EE]/25 bg-[#080D1A] p-3 text-xs text-[#64F4C3]">
                <div className="flex items-center gap-2">
                  <NovaAvatar size="sm" thinking />
                  <span>NOVA is reasoning with Gemini...</span>
                </div>
                <button
                  type="button"
                  onClick={stopGeneration}
                  className="flex items-center gap-1 rounded bg-[#EF4444]/20 px-2 py-1 text-[11px] font-semibold text-[#F87171] hover:bg-[#EF4444]/30"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span>Stop</span>
                </button>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Action Chips */}
          <div className="border-t border-[#A8B3CF]/15 bg-[#080D1A] px-3 py-2">
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleQuickPrompt(qp)}
                  className="rounded-lg border border-[#A8B3CF]/20 bg-[#17223B]/70 px-2.5 py-1 font-mono text-[10px] text-[#F8FAFC] transition-colors hover:border-[#22D3EE] hover:text-[#64F4C3] disabled:opacity-50"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2 border-t border-[#A8B3CF]/15 bg-[#080D1A] p-3 rounded-b-[20px]"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask NOVA anything about this lesson..."
              className="flex-1 rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2 text-xs text-[#F8FAFC] placeholder:text-[#A8B3CF]/50 focus:border-[#22D3EE] focus:outline-none"
            />
            {isGenerating ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={stopGeneration}
                className="shrink-0 text-[#EF4444]"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!inputVal.trim()}
                className="shrink-0"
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
