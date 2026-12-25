import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

const KEYWORDS = new Set([
  'def', 'return', 'for', 'in', 'if', 'elif', 'else', 'while', 'break', 'continue',
  'import', 'from', 'as', 'class', 'try', 'except', 'finally', 'raise', 'with',
  'True', 'False', 'None', 'and', 'or', 'not', 'is', 'lambda', 'pass',
  'function', 'const', 'let', 'var', 'new', 'async', 'await', 'of', 'true', 'false', 'null',
  'int', 'float', 'void', 'struct', 'include', 'public', 'private', 'static',
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'GROUP', 'BY', 'HAVING',
  'ORDER', 'LIMIT', 'AS', 'ON', 'AND', 'OR', 'NOT', 'NULL', 'COUNT', 'MAX', 'MIN', 'SUM',
  'AVG', 'CREATE', 'TABLE', 'INSERT', 'INTO', 'VALUES', 'PRIMARY', 'KEY', 'CHECK', 'UNIQUE',
  'WITH', 'OVER', 'PARTITION', 'RANK', 'DENSE_RANK', 'DESC', 'ASC',
]);

function highlightLine(line) {
  // Single-line comments (safe JSX tokenization — zero dangerouslySetInnerHTML!)
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#') || trimmed.startsWith('//') || trimmed.startsWith('--')) {
    return <span className="text-slate-400 italic">{line}</span>;
  }

  const tokens = line.match(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b|[^\s])/g);
  if (!tokens) return line;

  // Preserve exact spacing by slicing through original line
  const parts = [];
  let cursor = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const idx = line.indexOf(tok, cursor);
    if (idx > cursor) parts.push(line.slice(cursor, idx));
    cursor = idx + tok.length;

    if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
      parts.push(<span key={i} className="text-emerald-300">{tok}</span>);
    } else if (KEYWORDS.has(tok) || KEYWORDS.has(tok.toUpperCase()) && /^[A-Z_]+$/.test(tok)) {
      parts.push(<span key={i} className="font-semibold text-sky-300">{tok}</span>);
    } else if (/^\d/.test(tok)) {
      parts.push(<span key={i} className="text-amber-300">{tok}</span>);
    } else {
      parts.push(tok);
    }
  }
  if (cursor < line.length) parts.push(line.slice(cursor));
  return parts;
}

export default function CodeBlock({
  code = '',
  language = 'text',
  title = '',
  output = null,
  showLineNumbers = true,
  onCopy,
}) {
  const [copied, setCopied] = useState(false);
  const lines = String(code || '').split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    if (onCopy) onCopy();
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-code-bg)] text-[var(--ed-code-text)]">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[var(--ed-code-header)] px-4 py-2 font-mono text-[11.5px]">
        <div className="flex items-center gap-2">
          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#3FB950]">
            {language}
          </span>
          {title && <span className="truncate text-neutral-300">{title}</span>}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-white/10 px-2 py-1 text-[11px] hover:bg-white/20"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#3FB950]" />
              <span className="text-[#3FB950]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.65]">
        {lines.map((line, idx) => (
          <div key={idx} className="flex gap-4">
            {showLineNumbers && (
              <span className="w-6 shrink-0 select-none text-right text-slate-500 tabular-nums">
                {idx + 1}
              </span>
            )}
            <code className="whitespace-pre">{highlightLine(line)}</code>
          </div>
        ))}
      </div>
      {output != null && output !== '' && (
        <div className="border-t border-white/10 bg-black/35 px-4 py-2.5 font-mono text-[11.5px] text-[#3FB950]">
          <span className="mr-2 font-bold text-slate-400">OUTPUT:</span>
          <span className="whitespace-pre-wrap">{output}</span>
        </div>
      )}
    </div>
  );
}
