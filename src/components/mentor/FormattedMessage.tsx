import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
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
  const [copiedCodeText, setCopiedCodeText] = useState<string | null>(null);

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResponse(true);
      window.setTimeout(() => setCopiedResponse(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeText(code);
      window.setTimeout(() => setCopiedCodeText(null), 2000);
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

      <div className="prose prose-invert prose-xs max-w-none min-w-0 break-words leading-relaxed text-[#F8FAFC]">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            // Custom code block rendering with Copy button
            code({ node, inline, className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || '');
              const codeContent = String(children).replace(/\n$/, '');
              if (!inline && (match || codeContent.includes('\n'))) {
                const lang = match ? match[1] : 'code';
                const isCopied = copiedCodeText === codeContent;
                return (
                  <div className="my-2 max-w-full overflow-hidden rounded-xl border border-[#A8B3CF]/20 bg-[#060A14]">
                    <div className="flex items-center justify-between gap-2 border-b border-[#A8B3CF]/15 bg-[#10182B] px-3 py-1.5 font-mono text-[11px] text-[#A8B3CF]">
                      <span className="truncate">{lang}</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(codeContent)}
                        className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded px-1.5 text-[10px] text-[#22D3EE] hover:underline"
                      >
                        {isCopied ? (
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
                      <code className={className} {...props}>
                        {children}
                      </code>
                    </pre>
                  </div>
                );
              }
              return (
                <code className="rounded bg-[#152038] px-1 py-0.5 font-mono text-[11px] text-[#64F4C3]" {...props}>
                  {children}
                </code>
              );
            },
            p({ children }) {
              return <p className="mb-2 last:mb-0 leading-relaxed text-[#F8FAFC]">{children}</p>;
            },
            ul({ children }) {
              return <ul className="my-2 list-disc pl-5 space-y-1 text-[#F8FAFC]">{children}</ul>;
            },
            ol({ children }) {
              return <ol className="my-2 list-decimal pl-5 space-y-1 text-[#F8FAFC]">{olChildrenMapper(children)}</ol>;
            },
            li({ children }) {
              return <li className="leading-relaxed text-[#F8FAFC]">{children}</li>;
            },
            strong({ children }) {
              return <strong className="font-bold text-[#64F4C3]">{children}</strong>;
            },
            h1({ children }) {
              return <h1 className="text-base font-bold text-[#F8FAFC] mt-3 mb-1.5">{children}</h1>;
            },
            h2({ children }) {
              return <h2 className="text-sm font-bold text-[#F8FAFC] mt-2.5 mb-1">{children}</h2>;
            },
            h3({ children }) {
              return <h3 className="text-xs font-bold text-[#F8FAFC] mt-2 mb-1">{children}</h3>;
            },
            blockquote({ children }) {
              return <blockquote className="border-l-2 border-[#64F4C3] pl-3 my-2 italic text-[#A8B3CF]">{children}</blockquote>;
            },
            table({ children }) {
              return <div className="overflow-x-auto my-2"><table className="min-w-full border border-[#A8B3CF]/20 text-left">{children}</table></div>;
            },
            th({ children }) {
              return <th className="border border-[#A8B3CF]/20 bg-[#17223B] px-2.5 py-1.5 font-mono text-[11px] text-[#F8FAFC]">{children}</th>;
            },
            td({ children }) {
              return <td className="border border-[#A8B3CF]/20 px-2.5 py-1.5 text-xs text-[#A8B3CF]">{children}</td>;
            },
          }}
        >
          {text}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function olChildrenMapper(children: any): any {
  return children;
}
