import { type ReactNode, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { common, createLowlight } from 'lowlight';
import { Bookmark, Check, Code2, Copy, ExternalLink, RotateCcw } from 'lucide-react';

const lowlight = createLowlight(common);

const LANGUAGE_ALIASES: Record<string, string> = {
  py: 'python',
  python3: 'python',
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  'c++': 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  html: 'xml',
  htm: 'xml',
  svg: 'xml',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  yml: 'yaml',
  sqlite: 'sql',
};

const LANGUAGE_DISPLAY_NAMES: Record<string, string> = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  sql: 'SQL',
  xml: 'HTML',
  css: 'CSS',
  bash: 'Bash',
  json: 'JSON',
  yaml: 'YAML',
  plaintext: 'Text',
};

const ARENA_LANGUAGES = new Set([
  'python',
  'javascript',
  'typescript',
  'java',
  'c',
  'cpp',
  'sql',
  'xml',
  'css',
]);

const HLJS_CLASS_MAP: Record<string, string> = {
  'hljs-keyword': 'font-semibold text-[#C084FC]',
  'hljs-built_in': 'text-[#22D3EE]',
  'hljs-type': 'text-[#38BDF8]',
  'hljs-literal': 'text-[#F472B6]',
  'hljs-number': 'text-[#F472B6]',
  'hljs-string': 'text-[#FDE68A]',
  'hljs-regexp': 'text-[#FDE68A]',
  'hljs-comment': 'italic text-[#64748B]',
  'hljs-doctag': 'italic text-[#94A3B8]',
  'hljs-title': 'text-[#64F4C3]',
  'hljs-function': 'text-[#64F4C3]',
  'hljs-params': 'text-[#E2E8F0]',
  'hljs-variable': 'text-[#E2E8F0]',
  'hljs-attr': 'text-[#38BDF8]',
  'hljs-attribute': 'text-[#38BDF8]',
  'hljs-name': 'text-[#38BDF8]',
  'hljs-tag': 'text-[#94A3B8]',
  'hljs-operator': 'text-[#67E8F9]',
  'hljs-punctuation': 'text-[#94A3B8]',
  'hljs-meta': 'text-[#FBBF24]',
};

type HastNode = {
  type: string;
  value?: string;
  tagName?: string;
  properties?: { className?: string[] };
  children?: HastNode[];
};

function renderHastNodes(nodes: HastNode[], keyPrefix = 'n'): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.type === 'text') {
      return node.value ?? '';
    }
    if (node.type === 'element') {
      const classes = (node.properties?.className ?? [])
        .map((c) => HLJS_CLASS_MAP[c] ?? '')
        .filter(Boolean)
        .join(' ');
      const children = node.children ? renderHastNodes(node.children, key) : null;
      return (
        <span key={key} className={classes || undefined}>
          {children}
        </span>
      );
    }
    if (node.children) {
      return renderHastNodes(node.children, key);
    }
    return null;
  });
}

function highlightCodeSafe(code: string, rawLanguage: string): ReactNode {
  const normalized = LANGUAGE_ALIASES[rawLanguage.toLowerCase()] ?? rawLanguage.toLowerCase();
  try {
    if (normalized && lowlight.registered(normalized)) {
      const tree = lowlight.highlight(normalized, code) as unknown as HastNode;
      return renderHastNodes(tree.children ?? []);
    }
  } catch {
    // Fall back to plain monospace text if highlighter declines a custom snippet
  }
  return code;
}

/**
 * Strips accidental internal profile-prefix metadata from legacy stored messages
 * purely at render time (never mutating stored records or stripping code/math symbols).
 */
export function cleanLegacyDisplayText(text: string, sender: 'nova' | 'user'): string {
  let cleaned = text;
  if (sender === 'user') {
    cleaned = cleaned.replace(/^\[Student Learning Profile:[^\]]*\]\s*/i, '');
  } else {
    cleaned = cleaned.replace(/\[Student Learning Profile:[^\]]*\]\s*/gi, '');
  }
  return cleaned.trimStart();
}

function resolveSafeHref(rawHref?: string): { href: string; external: boolean } | null {
  if (!rawHref) return null;
  const trimmed = rawHref.trim();
  if (trimmed.startsWith('/')) {
    return { href: trimmed, external: false };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { href: parsed.toString(), external: true };
    }
  } catch {
    return null;
  }
  return null;
}

export interface NovaMessageRendererProps {
  text: string;
  sender: 'nova' | 'user';
  model?: string;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onOpenInArena?: (code: string, language: string) => void;
  onRegenerate?: () => void;
  canRegenerate?: boolean;
  compact?: boolean;
}

export function NovaMessageRenderer({
  text,
  sender,
  model,
  isBookmarked,
  onToggleBookmark,
  onOpenInArena,
  onRegenerate,
  canRegenerate = false,
  compact = false,
}: NovaMessageRendererProps) {
  const [copiedResponse, setCopiedResponse] = useState(false);
  const [copiedCodeBlock, setCopiedCodeBlock] = useState<string | null>(null);

  const displayText = useMemo(() => cleanLegacyDisplayText(text, sender), [text, sender]);

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(displayText);
      setCopiedResponse(true);
      window.setTimeout(() => setCopiedResponse(false), 1800);
    } catch {
      // clipboard permission fallback
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeBlock(code);
      window.setTimeout(() => setCopiedCodeBlock(null), 1800);
    } catch {
      // clipboard permission fallback
    }
  };

  if (sender === 'user') {
    return (
      <div className="min-w-0 max-w-full rounded-2xl rounded-tr-sm border border-[#22D3EE]/20 bg-[#17223B] px-3.5 py-2.5 text-sm leading-relaxed text-[#F8FAFC] break-words sm:px-4 sm:py-3">
        <p className="m-0 whitespace-pre-wrap break-words">{displayText}</p>
      </div>
    );
  }

  const normalizedModelLabel =
    model && model !== 'nova-welcome'
      ? model.includes('offline') || model.includes('fallback')
        ? 'Offline Study Assistant'
        : model
      : null;

  return (
    <div
      className={`min-w-0 max-w-full overflow-hidden rounded-2xl rounded-tl-sm border border-[#A8B3CF]/15 bg-[#0A101F] text-[#F8FAFC] ${
        compact ? 'space-y-1.5 p-2.5 text-xs' : 'space-y-2.5 p-3.5 text-sm sm:p-4'
      }`}
    >
      {!compact && (normalizedModelLabel || onToggleBookmark || onRegenerate) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A8B3CF]/10 pb-2 font-mono text-[11px] text-[#A8B3CF]">
          <span className="min-w-0 truncate text-[#64F4C3]">
            {normalizedModelLabel || 'NOVA'}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            {canRegenerate && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                title="Regenerate response"
                aria-label="Regenerate response"
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-[#A8B3CF] transition-colors hover:bg-[#17223B] hover:text-[#22D3EE]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Regenerate</span>
              </button>
            )}
            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                title={isBookmarked ? 'Remove bookmark' : 'Bookmark explanation'}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark explanation'}
                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg text-[#A8B3CF] transition-colors hover:bg-[#17223B] hover:text-[#FBBF24]"
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-[#FBBF24] text-[#FBBF24]' : ''}`}
                />
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleCopyFull()}
              title="Copy response"
              aria-label="Copy response"
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-[#A8B3CF] transition-colors hover:bg-[#17223B] hover:text-[#64F4C3]"
            >
              {copiedResponse ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#64F4C3]" />
                  <span className="text-[#64F4C3]">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      <div className="min-w-0 max-w-none break-words leading-relaxed text-[#E2E8F0]">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            code({ className, children, ...props }) {
              const match = /language-([^\s]+)/.exec(className || '');
              const rawCode = String(children).replace(/\n$/, '');
              const isBlock = Boolean(match) || rawCode.includes('\n');

              if (!isBlock) {
                return (
                  <code
                    className="rounded bg-[#152038] px-1.5 py-0.5 font-mono text-[0.86em] text-[#64F4C3]"
                    {...props}
                  >
                    {children}
                  </code>
                );
              }

              const rawLang = (match?.[1] || 'text').toLowerCase();
              const canonicalLang = LANGUAGE_ALIASES[rawLang] ?? rawLang;
              const langLabel =
                LANGUAGE_DISPLAY_NAMES[canonicalLang] ??
                (rawLang === 'text' ? 'Code' : rawLang.toUpperCase());
              const isCopied = copiedCodeBlock === rawCode;
              const canOpenInArena =
                Boolean(onOpenInArena) &&
                (ARENA_LANGUAGES.has(canonicalLang) || rawLang === 'code' || rawLang === 'text');

              return (
                <div className="my-3 max-w-full overflow-hidden rounded-xl border border-[#263354] bg-[#060A14]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263354] bg-[#0E1629] px-3 py-1.5 font-mono text-[11px] text-[#A8B3CF]">
                    <span className="font-semibold text-[#22D3EE]">{langLabel}</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {canOpenInArena && onOpenInArena && (
                        <button
                          type="button"
                          onClick={() => onOpenInArena(rawCode, canonicalLang)}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded-md border border-[#64F4C3]/30 bg-[#64F4C3]/10 px-2 py-0.5 text-[11px] font-medium text-[#64F4C3] transition-colors hover:bg-[#64F4C3]/20"
                        >
                          <Code2 className="h-3 w-3 shrink-0" />
                          <span>Open in Coding Arena</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleCopyCode(rawCode)}
                        className="inline-flex min-h-[28px] items-center gap-1 rounded-md border border-[#A8B3CF]/20 bg-[#10182B] px-2 py-0.5 text-[11px] text-[#E2E8F0] transition-colors hover:border-[#22D3EE] hover:text-[#22D3EE]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-[#64F4C3]" />
                            <span className="text-[#64F4C3]">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <pre className="m-0 max-h-[380px] max-w-full overflow-x-auto bg-[#060A14] p-3.5 font-mono text-xs leading-relaxed text-[#E2E8F0] whitespace-pre border-0 rounded-none">
                    <code className="block whitespace-pre">
                      {highlightCodeSafe(rawCode, rawLang)}
                    </code>
                  </pre>
                </div>
              );
            },
            p({ children }) {
              return <p className="mb-2.5 last:mb-0 leading-relaxed text-[#E2E8F0]">{children}</p>;
            },
            ul({ children }) {
              return <ul className="my-2 list-disc space-y-1.5 pl-5 text-[#E2E8F0]">{children}</ul>;
            },
            ol({ children }) {
              return <ol className="my-2 list-decimal space-y-1.5 pl-5 text-[#E2E8F0]">{children}</ol>;
            },
            li({ children }) {
              return <li className="leading-relaxed text-[#E2E8F0]">{children}</li>;
            },
            strong({ children }) {
              return <strong className="font-semibold text-[#F8FAFC]">{children}</strong>;
            },
            em({ children }) {
              return <em className="italic text-[#CBD5E1]">{children}</em>;
            },
            h1({ children }) {
              return <h3 className="mt-3 mb-1.5 text-base font-bold text-[#F8FAFC]">{children}</h3>;
            },
            h2({ children }) {
              return <h4 className="mt-3 mb-1.5 text-sm font-bold text-[#F8FAFC]">{children}</h4>;
            },
            h3({ children }) {
              return <h5 className="mt-2.5 mb-1 text-xs font-bold uppercase tracking-wide text-[#64F4C3]">{children}</h5>;
            },
            blockquote({ children }) {
              return (
                <blockquote className="my-2.5 rounded-lg border border-[#A8B3CF]/15 bg-[#10182B]/70 px-3 py-2 text-[#CBD5E1]">
                  {children}
                </blockquote>
              );
            },
            hr() {
              return <hr className="my-3 border-[#A8B3CF]/15" />;
            },
            a({ href, children }) {
              const safe = resolveSafeHref(href);
              if (!safe) {
                return <span className="text-[#CBD5E1] underline decoration-dotted">{children}</span>;
              }
              return (
                <a
                  href={safe.href}
                  target={safe.external ? '_blank' : undefined}
                  rel={safe.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1 text-[#22D3EE] underline decoration-[#22D3EE]/50 underline-offset-2 hover:text-[#64F4C3]"
                >
                  <span>{children}</span>
                  {safe.external && <ExternalLink className="h-3 w-3 shrink-0" />}
                </a>
              );
            },
            table({ children }) {
              return (
                <div className="my-2.5 overflow-x-auto rounded-lg border border-[#A8B3CF]/20">
                  <table className="min-w-full border-collapse text-left text-xs">{children}</table>
                </div>
              );
            },
            th({ children }) {
              return (
                <th className="border-b border-[#A8B3CF]/20 bg-[#152038] px-3 py-2 font-mono text-[11px] font-semibold text-[#F8FAFC]">
                  {children}
                </th>
              );
            },
            td({ children }) {
              return (
                <td className="border-t border-[#A8B3CF]/15 px-3 py-2 text-xs text-[#CBD5E1]">
                  {children}
                </td>
              );
            },
          }}
        >
          {displayText}
        </ReactMarkdown>
      </div>
    </div>
  );
}
