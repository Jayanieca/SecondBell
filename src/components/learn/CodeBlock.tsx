import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  fontSize?: 'sm' | 'md' | 'lg';
}

const KEYWORDS = new Set([
  'def',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'in',
  'import',
  'from',
  'as',
  'class',
  'True',
  'False',
  'None',
  'print',
  'int',
  'float',
  'str',
  'len',
  'range',
  'function',
  'const',
  'let',
  'var',
  'async',
  'await',
  'export',
  'default',
  'public',
  'private',
  'static',
  'void',
  'include',
  'struct',
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'ON',
  'GROUP',
  'BY',
  'ORDER',
  'INSERT',
  'INTO',
  'VALUES',
  'CREATE',
  'TABLE',
  'BEGIN',
  'COMMIT',
  'ROLLBACK',
  'PRIMARY',
  'KEY',
  'AND',
  'OR',
  'NOT',
  'COUNT',
  'SUM',
  'AVG',
  'useState',
  'useEffect',
]);

function renderHighlightedLine(line: string) {
  // Comments (# or // or --)
  const commentMatch = line.match(/^(\s*)(#|\/\/|--)(.*)$/);
  if (commentMatch) {
    return (
      <>
        <span>{commentMatch[1]}</span>
        <span className="text-[#64748B] italic">
          {commentMatch[2]}
          {commentMatch[3]}
        </span>
      </>
    );
  }

  // Tokenize strings, HTML tags, numbers, identifiers safely into React elements
  const tokens = line.split(/("[^"]*"|'[^']*'|`[^`]*`|<\/?[a-zA-Z0-9-]+[^>]*>|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('`')) {
      return (
        <span key={i} className="text-[#FDE68A]">
          {tok}
        </span>
      );
    }
    if (tok.startsWith('<') && tok.endsWith('>')) {
      return (
        <span key={i} className="text-[#38BDF8]">
          {tok}
        </span>
      );
    }
    if (/^\d+(?:\.\d+)?$/.test(tok)) {
      return (
        <span key={i} className="text-[#F472B6]">
          {tok}
        </span>
      );
    }
    if (KEYWORDS.has(tok)) {
      return (
        <span key={i} className="font-semibold text-[#C084FC]">
          {tok}
        </span>
      );
    }
    return (
      <span key={i} className="text-[#A7F3D0]">
        {tok}
      </span>
    );
  });
}

export function CodeBlock({
  code,
  language = 'Code',
  title,
  fontSize = 'md',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const lines = code.split('\n');
  const textSizeClass =
    fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-[14px] border border-[#263354] bg-[#060A14]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263354] bg-[#0B1222] px-3.5 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2 font-mono text-xs">
          <span className="font-semibold text-[#22D3EE]">{language}</span>
          {title && (
            <>
              <span className="text-[#64748B]" aria-hidden="true">·</span>
              <span className="truncate text-[#A8B3CF]">{title}</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[36px] sm:min-h-[30px] shrink-0 items-center gap-1.5 rounded-lg border border-[#A8B3CF]/20 bg-[#10182B] px-2.5 py-1 font-mono text-[11px] font-medium text-[#F8FAFC] hover:border-[#64F4C3] hover:text-[#64F4C3]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#64F4C3]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>

      <div className={`max-w-full overflow-x-auto p-3.5 sm:p-4 font-mono leading-relaxed ${textSizeClass}`}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="w-7 sm:w-8 select-none pr-2.5 sm:pr-3 text-right align-top text-xs tabular-nums text-[#475569]">
                  {idx + 1}
                </td>
                <td className="whitespace-pre-wrap break-words align-top">
                  {line ? renderHighlightedLine(line) : ' '}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
