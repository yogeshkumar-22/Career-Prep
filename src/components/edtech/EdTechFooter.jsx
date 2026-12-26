import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function EdTechFooter({
  onSelectPortal,
}) {
  return (
    <footer className="mt-10 px-3 pb-8 sm:px-6">
      <div className="mx-auto max-w-[1400px] rounded-2xl border border-[var(--ed-border)] bg-[var(--ed-surface)]/85 p-6 backdrop-blur-xl sm:p-8">
        {/* Top Split CTA Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--ed-border)] pb-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[17px] font-bold tracking-[-0.02em] text-[var(--ed-text)] sm:text-[18px]">
              Prepare with clarity. Ship with confidence.
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--ed-text-secondary)]">
              3,400+ interview Q&amp;As, 20 coding challenges, and 8 language tutorials.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectPortal('interview')}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--ed-green)] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[var(--ed-green-hover)]"
          >
            <span>Start Preparing</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 3-Column Directory */}
        <div className="grid grid-cols-1 gap-8 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 text-[15.5px] font-bold tracking-tight text-[var(--ed-text)]">
              <span className="flex h-7 items-center justify-center rounded-full bg-[var(--ed-green)] px-2.5 font-mono text-[11.5px] font-bold text-white">
                &lt;/&gt;
              </span>
              <span>CampusStack</span>
            </div>
            <p className="mt-3 max-w-[38ch] text-[13px] leading-relaxed text-[var(--ed-text-muted)]">
              Engineering curriculum, Beginner-to-Expert tech docs, coding arena, and honest ATS resume tools.
            </p>
          </div>

          <div>
            <div className="ed-eyebrow text-[var(--ed-text-muted)]">ACADEMICS (SEM 1–8)</div>
            <ul className="mt-3 space-y-2 text-[13.5px] text-[var(--ed-text-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('semesters')}
                  className="cursor-pointer transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                >
                  1st Year Foundations (C, Math, DLD)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('semesters')}
                  className="cursor-pointer transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                >
                  2nd Year Core (DSA, OOP, OS)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('semesters')}
                  className="cursor-pointer transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                >
                  3rd &amp; 4th Year (DBMS, CN, ML, Cloud)
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="ed-eyebrow text-[var(--ed-text-muted)]">TECH DOCS &amp; PLACEMENT</div>
            <ul className="mt-3 space-y-2 text-[13.5px] text-[var(--ed-text-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('docs')}
                  className="cursor-pointer transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                >
                  8-Language Tutorials (Python, Java, C++, SQL)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('interview')}
                  className="cursor-pointer transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                >
                  Coding Arena &amp; 3,400+ Interview Q&amp;As
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('placement')}
                  className="cursor-pointer transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                >
                  Placement Studio &amp; ATS Resume Fixer
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Status Pill */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ed-border)] pt-5 font-mono text-[11.5px] text-[var(--ed-text-muted)]">
          <span>&copy; {new Date().getFullYear()} CampusStack</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--ed-green)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--ed-green)]" />
            <span>All Modules Active</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
