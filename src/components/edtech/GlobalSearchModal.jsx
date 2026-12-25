import React, { useState, useEffect, useRef } from 'react';
import { Search, X, GraduationCap, BookOpen, Code2, Building2, MessageSquareText, ArrowRight } from 'lucide-react';
import { apiFetch } from '../../api/client';

export default function GlobalSearchModal({ isOpen, onClose, onNavigate }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const data = await apiFetch(`/search?q=${encodeURIComponent(query.trim())}&limit=16`);
        if (!cancelled) setResults(data.results || []);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  if (!isOpen) return null;

  const getIcon = (type) => {
    if (type.includes('Subject')) return GraduationCap;
    if (type.includes('Doc')) return BookOpen;
    if (type.includes('Interview')) return MessageSquareText;
    if (type.includes('Coding')) return Code2;
    return Building2;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[10px] border border-[var(--ed-border)] bg-[var(--ed-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--ed-border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--ed-green)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subjects (all 11 branches), Python, OS, DBMS, coding, companies..."
            className="w-full bg-transparent text-[14.5px] text-[var(--ed-text)] outline-none placeholder:text-[var(--ed-text-muted)]"
          />
          <button type="button" aria-label="Close search" onClick={onClose} className="cursor-pointer rounded p-1 text-[var(--ed-text-muted)] hover:bg-[var(--ed-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] divide-y divide-[var(--ed-border)] overflow-y-auto">
          {loading && results.length === 0 ? (
            <div className="p-8 text-center font-mono text-xs text-[var(--ed-text-muted)]">Searching...</div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[var(--ed-text-muted)]">
              No matching records found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item) => {
              const Icon = getIcon(item.type);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { onNavigate(item.route); onClose(); }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--ed-hover)]"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-semibold text-[var(--ed-text)]">{item.title}</div>
                      <div className="truncate text-[12px] text-[var(--ed-text-muted)]">
                        <span className="font-mono text-[10.5px] text-[var(--ed-green)]">{item.type}</span> • {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--ed-text-muted)]" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
