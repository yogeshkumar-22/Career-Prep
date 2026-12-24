import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  GraduationCap,
  BookOpen,
  Code2,
  Building2,
  MessageSquareText,
  ArrowRight,
} from 'lucide-react';
import { SEMESTERS_DATA } from '../../data/curriculumData';
import { TECH_DOCS_DATA, INTERVIEW_QUESTIONS_BANK } from '../../data/docsAndInterviewData';
import { CAMPUS_COMPANIES, CODING_PROBLEMS } from '../../data/placementData';

export default function GlobalSearchModal({
  isOpen,
  onClose,
  onNavigate,
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  // Build unified search index across all 5 content domains
  const allItems = useMemo(() => {
    const items = [];

    SEMESTERS_DATA.forEach((sem) => {
      sem.subjects.forEach((sub) => {
        sub.chapters.forEach((ch) => {
          items.push({
            id: `ch-${ch.id}`,
            type: 'Semester Chapter',
            title: ch.title,
            subtitle: `Sem ${sem.semNumber} • ${sub.name} (${sub.code})`,
            keywords: `${sem.title} ${sub.name} ${ch.title} ${ch.notes.join(' ')}`.toLowerCase(),
            action: () =>
              onNavigate({ portal: 'semesters', semId: sem.id, subjectId: sub.id, chapterId: ch.id }),
          });
        });
      });
    });

    TECH_DOCS_DATA.forEach((doc) => {
      items.push({
        id: `doc-${doc.id}`,
        type: 'Tech & Language Doc',
        title: doc.name,
        subtitle: `${doc.category} • Beginner -> Expert`,
        keywords: `${doc.name} ${doc.category} ${doc.summary}`.toLowerCase(),
        action: () => onNavigate({ portal: 'docs', docId: doc.id }),
      });
    });

    INTERVIEW_QUESTIONS_BANK.forEach((iq) => {
      items.push({
        id: `iq-${iq.id}`,
        type: 'Interview Q&A',
        title: iq.question,
        subtitle: `${iq.topic} • Asked by ${iq.companies.join(', ')}`,
        keywords: `${iq.topic} ${iq.question} ${iq.companies.join(' ')}`.toLowerCase(),
        action: () => onNavigate({ portal: 'interview', subTab: 'questions', topic: iq.topic }),
      });
    });

    CODING_PROBLEMS.forEach((prob) => {
      items.push({
        id: `prob-${prob.id}`,
        type: 'Coding Arena',
        title: `${prob.number}. ${prob.title}`,
        subtitle: `${prob.difficulty} • ${prob.topic} • ${prob.askedTags.join(', ')}`,
        keywords: `${prob.title} ${prob.topic} ${prob.difficulty} ${prob.askedTags.join(' ')}`.toLowerCase(),
        action: () => onNavigate({ portal: 'interview', subTab: 'arena', problemId: prob.id }),
      });
    });

    CAMPUS_COMPANIES.forEach((comp) => {
      items.push({
        id: `comp-${comp.id}`,
        type: 'Campus Vault',
        title: `${comp.name} (₹${comp.latestCtcLpa} LPA)`,
        subtitle: `Since ${comp.firstVisitedYear} • ${comp.tier} • Cutoff ${comp.cgpaBar} CGPA`,
        keywords: `${comp.name} ${comp.tier} ${comp.idealProfile}`.toLowerCase(),
        action: () => onNavigate({ portal: 'placement', subTab: 'vault', companyId: comp.id }),
      });
    });

    return items;
  }, [onNavigate]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 10);
    return allItems.filter((item) => item.keywords.includes(q)).slice(0, 14);
  }, [query, allItems]);

  if (!isOpen) return null;

  const getTypeBadgeIcon = (type) => {
    if (type === 'Semester Chapter') return GraduationCap;
    if (type === 'Tech & Language Doc') return BookOpen;
    if (type === 'Interview Q&A') return MessageSquareText;
    if (type === 'Coding Arena') return Code2;
    return Building2;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[10px] border border-[var(--ed-border)] bg-[var(--ed-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-[var(--ed-border)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--ed-green)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search semesters, C++, OS, DBMS, Python, Amazon, or coding problems..."
            className="w-full bg-transparent text-[14.5px] text-[var(--ed-text)] outline-none placeholder:text-[var(--ed-text-muted)]"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--ed-text-muted)] hover:bg-[var(--ed-hover)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[420px] divide-y divide-[var(--ed-border)] overflow-y-auto">
          {results.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[var(--ed-text-muted)]">
              No matching chapters, docs, or companies found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item) => {
              const Icon = getTypeBadgeIcon(item.type);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--ed-hover)]"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-semibold text-[var(--ed-text)]">
                        {item.title}
                      </div>
                      <div className="truncate text-[12px] text-[var(--ed-text-muted)]">
                        <span className="font-mono text-[10.5px] text-[var(--ed-green)]">
                          {item.type}
                        </span>{' '}
                        • {item.subtitle}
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
