import React from 'react';

export default function EdTechFooter({
  onSelectPortal,
}) {
  return (
    <footer className="border-t border-[var(--ed-border)] bg-[var(--ed-surface)]">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-[16px] font-bold text-[var(--ed-text)]">
              <span className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--ed-green)] font-mono text-[12px] text-white">
                &lt;/&gt;
              </span>
              <span>CampusStack</span>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">
              Engineering curriculum, Beginner-to-Expert tech docs, 820+ interview Q&amp;As, coding arena, and honest ATS resume tools.
            </p>
          </div>

          <div>
            <div className="ed-eyebrow text-[var(--ed-text-muted)]">ACADEMICS (SEM 1–8)</div>
            <ul className="mt-3 space-y-2 text-[13.5px] text-[var(--ed-text-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('semesters')}
                  className="cursor-pointer hover:text-[var(--ed-green)]"
                >
                  1st Year Foundations (C, Math, DLD)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('semesters')}
                  className="cursor-pointer hover:text-[var(--ed-green)]"
                >
                  2nd Year Core (DSA, OOP, OS)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('semesters')}
                  className="cursor-pointer hover:text-[var(--ed-green)]"
                >
                  3rd &amp; 4th Year (DBMS, CN, ML, Cloud)
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="ed-eyebrow text-[var(--ed-text-muted)]">TECH DOCS &amp; PREP</div>
            <ul className="mt-3 space-y-2 text-[13.5px] text-[var(--ed-text-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('docs')}
                  className="cursor-pointer hover:text-[var(--ed-green)]"
                >
                  Programming Languages (C, C++, Java, Python)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('interview')}
                  className="cursor-pointer hover:text-[var(--ed-green)]"
                >
                  Company Coding Arena &amp; Interview Bank
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectPortal('placement')}
                  className="cursor-pointer hover:text-[var(--ed-green)]"
                >
                  ATS Resume Fixer &amp; 2012–2025 Vault
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ed-border)] pt-6 font-mono text-[11.5px] text-[var(--ed-text-muted)]">
          <span>&copy; {new Date().getFullYear()} CampusStack // Open-Access Engineering EdTech</span>
          <span className="text-[var(--ed-green)]">● All Modules Active</span>
        </div>
      </div>
    </footer>
  );
}
