import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  ChevronUp,
  ExternalLink,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { levelsById } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { NovaAvatar } from '../artwork/NovaAvatar';
import { Button } from '../ui/Button';

interface NovaFloatingWidgetProps {
  user: UserProfile;
}

interface ChatMessage {
  id: string;
  sender: 'nova' | 'user';
  text: string;
  timestamp: string;
  model?: string;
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'nova',
      text: `Hello ${user.name || 'Explorer'}! I am NOVA, your AI learning companion. Ask me any technical question, request progressive hints, or explore your career path.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);

  // Resolve current context level if viewing a quest or arena
  const pathMatch = location.pathname.match(/^\/(quest|arena|boss)\/([A-Z]\d+)$/);
  const activeLevelId = pathMatch ? pathMatch[2] : user.last || 'P1';
  const activeLevel = levelsById[activeLevelId];

  const currentMode = location.pathname.includes('/arena') || location.pathname.includes('/boss')
    ? 'coding'
    : location.pathname.includes('/roadmap') || location.pathname.includes('/assessment') || location.pathname.includes('/gaps')
    ? 'roadmap'
    : location.pathname.includes('/quest')
    ? 'learning'
    : 'default';

  const quickPrompts = QUICK_PROMPTS_BY_ROUTE[currentMode] ?? QUICK_PROMPTS_BY_ROUTE.default;

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendNovaQuery = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');
    setLoading(true);

    try {
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          levelId: activeLevel?.id ?? 'P1',
          action: 'custom_question',
          question: trimmed,
          role: user.role,
        }),
      });

      const payload = (await res.json()) as {
        configured?: boolean;
        model?: string;
        reply?: string;
        error?: string;
      };

      const novaReplyText = payload.reply || payload.error || 'Here are the curriculum guidelines and saved hints for this topic.';

      const novaMsg: ChatMessage = {
        id: `nova-${Date.now()}`,
        sender: 'nova',
        text: novaReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        model: payload.model ?? 'gemini-3.5-flash-lite',
      };

      setMessages((prev) => [...prev, novaMsg]);
    } catch {
      const fallbackMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'nova',
        text: 'I am currently operating in offline saved-hint mode. Review the lesson notes above or check your connection.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendNovaQuery(inputVal);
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
              : 'right-0 bottom-0 w-full sm:right-5 sm:bottom-5 sm:h-[620px] sm:w-[420px] sm:rounded-[20px] rounded-t-[20px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#A8B3CF]/15 bg-[#080D1A] px-4 py-3 rounded-t-[20px] sm:rounded-t-[20px]">
            <div className="flex items-center gap-2.5">
              <NovaAvatar size="sm" thinking={loading} />
              <div>
                <div className="flex items-center gap-1.5 font-[family-name:var(--font-display)] text-sm font-bold text-[#F8FAFC]">
                  NOVA
                  <span className="rounded-full bg-[#64F4C3]/15 px-2 py-0.5 font-mono text-[10px] text-[#64F4C3]">
                    Gemini 3.5
                  </span>
                </div>
                <div className="font-mono text-[10px] text-[#A8B3CF]">
                  Context: {activeLevel ? `${activeLevel.id} · ${activeLevel.title}` : 'Second Bell'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([messages[0]])}
                title="Clear conversation"
                className="rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/mentor')}
                title="Open full AI Mentor page"
                className="rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC]"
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
                {m.sender === 'nova' && <NovaAvatar size="sm" className="mt-1" />}
                <div
                  className={`max-w-[82%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'rounded-tr-none bg-[#22D3EE] text-[#080D1A] font-medium'
                      : 'rounded-tl-none border border-[#A8B3CF]/20 bg-[#17223B] text-[#F8FAFC]'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{m.text}</div>
                  <div
                    className={`mt-1.5 font-mono text-[9px] ${
                      m.sender === 'user' ? 'text-[#080D1A]/70 text-right' : 'text-[#A8B3CF]'
                    }`}
                  >
                    {m.timestamp} {m.model ? `· ${m.model}` : ''}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2.5 items-center text-xs text-[#64F4C3] font-mono">
                <NovaAvatar size="sm" thinking />
                <span>NOVA is reasoning with Gemini...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Action Chips */}
          <div className="border-t border-[#A8B3CF]/15 bg-[#080D1A] px-3 py-2">
            <div className="mb-1.5 font-mono text-[10px] text-[#A8B3CF]">Quick questions:</div>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void sendNovaQuery(qp)}
                  className="rounded-lg border border-[#A8B3CF]/20 bg-[#17223B]/70 px-2.5 py-1 font-mono text-[10px] text-[#F8FAFC] transition-colors hover:border-[#22D3EE] hover:text-[#64F4C3]"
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
              className="flex-1 rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2 text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#A8B3CF]/50 focus:border-[#22D3EE] focus:outline-none"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading || !inputVal.trim()}
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
