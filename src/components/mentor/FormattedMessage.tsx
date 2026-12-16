import { useState } from 'react';
import { Bookmark, Check, Copy, Sparkles } from 'lucide-react';

interface FormattedMessageProps {
  text: string;
  sender: 'nova' | 'user';
  model?: string;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
}

export function FormattedMessage({
  text,
  sender,
  model,
  isBookmarked,
  onToggleBookmark,
}: FormattedMessageProps) {
  const [copiedResponse, setCopiedResponse] = useState(false);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResponse(true);
      window.setTimeout(() => setCopiedResponse(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleCopyCode = async (code: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeIdx(idx);
      window.setTimeout(() => setCopiedCodeIdx(null), 2000);
    } catch {
      // fallback
    }
  };

  if (sender === 'user') {
    return (
      <div className="min-w-0 max-w-full rounded-2xl rounded-tr-sm bg-[#17223B] px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs leading-relaxed text-[#F8FAFC] break-words">
        <p className="m-0 whitespace-pre-wrap break-words">{text}</p>
      </div>
    );
  }

  // Parse markdown code blocks ```lang ... ```
  const parts: Array<{ type: 'text' | 'code'; content: string; language?: string }> = [];
  const codeBlockRegex = /```([a-zA-Z0-9_\-+]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    parts.push({
      type: 'code',
      language: match[1]?.trim() || 'code',
      content: match[2]?.trimEnd() || '',
    });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden space-y-2 rounded-2xl rounded-tl-sm border border-[#22D3EE]/25 bg-[#080D1A] p-3.5 sm:p-4 text-xs leading-relaxed text-[#F8FAFC]">
      {model && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A8B3CF]/12 pb-2 text-[10px] font-mono text-[#A8B3CF]">
          <span className="flex items-center gap-1.5 text-[#22D3EE] min-w-0 truncate">
            <Sparkles className="h-3 w-3 shrink-0" />
            <span className="truncate">{model}</span>
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                title={isBookmarked ? 'Bookmarked' : 'Bookmark this explanation'}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark explanation'}
                className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg transition-colors hover:bg-[#17223B] hover:text-[#FBBF24]"
              >
                <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-[#FBBF24] text-[#FBBF24]' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyFull}
              title="Copy entire response"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:bg-[#17223B] hover:text-[#64F4C3]"
            >
              {copiedResponse ? <Check className="h-3.5 w-3.5 text-[#64F4C3]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedResponse ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3 min-w-0 break-words">
        {parts.map((p, idx) => {
          if (p.type === 'code') {
            return (
              <div key={idx} className="max-w-full overflow-hidden rounded-xl border border-[#A8B3CF]/20 bg-[#060A14]">
                <div className="flex items-center justify-between gap-2 border-b border-[#A8B3CF]/15 bg-[#10182B] px-3 py-1.5 font-mono text-[11px] text-[#A8B3CF]">
                  <span className="truncate">{p.language}</span>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode(p.content, idx)}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded px-1.5 text-[10px] text-[#22D3EE] hover:underline"
                  >
                    {copiedCodeIdx === idx ? (
                      <>
                        <Check className="h-3 w-3 text-[#64F4C3]" />
                        <span className="text-[#64F4C3]">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="m-0 max-w-full overflow-x-auto p-3 font-mono text-xs text-[#A7F3D0]">
                  <code>{p.content}</code>
                </pre>
              </div>
            );
          }

          // Format basic markdown lines
          const lines = p.content.split('\n');
          return (
            <div key={idx} className="space-y-1.5 min-w-0 break-words">
              {lines.map((line, lIdx) => {
                const trimmed = line.trim();
                if (!trimmed) return <div key={lIdx} className="h-1" />;
                if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
                  const bulletText = trimmed.replace(/^[-•*]\s*/, '');
                  return (
                    <div key={lIdx} className="flex items-start gap-2 pl-1">
                      <span className="text-[#64F4C3]">•</span>
                      <span className="min-w-0 break-words">{bulletText}</span>
                    </div>
                  );
                }
                return <p key={lIdx} className="m-0 break-words">{line}</p>;
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
