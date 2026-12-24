import React from 'react';
import { Sun, Moon } from 'lucide-react';

export default function PlacementFooter({
  theme,
  onToggleTheme,
  onSelectTab,
}) {
  return (
    <footer className="mx-auto max-w-7xl px-3 pt-4 pb-10 sm:px-6 font-mono">
      <div className="nb-card overflow-hidden">
        <div className="grid grid-cols-1 divide-y-2 divide-[var(--nb-border)] border-b-2 border-[var(--nb-border)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x-2">
          <div className="p-6">
            <div className="inline-flex items-center gap-2 font-mono text-[15px] font-bold">
              <span className="border-2 border-[#111111] bg-[#A3E635] px-1.5 py-0.5 text-[12px] text-[#111111]">
                CP
              </span>
              <span>[CAREER_PREP.OS]</span>
            </div>
            <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-[var(--nb-muted)]">
              University engineering placement startup platform: side-by-side ATS
              resume fixer, honest strength/weakness company fit, 2012–2025 campus
              archive, and company-wise coding arena.
            </p>
          </div>

          <div className="p-6">
            <div className="nb-sticker bg-[#FDE047]">3RD &amp; 4TH YEAR</div>
            <ul className="mt-4 space-y-2.5 text-[12.5px] font-bold">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('ats')}
                  className="cursor-pointer hover:underline"
                >
                  ATS Resume Auto-Fixer →
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('ats')}
                  className="cursor-pointer hover:underline"
                >
                  SWOT &amp; Company Fit →
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('vault')}
                  className="cursor-pointer hover:underline"
                >
                  Tomorrow&apos;s Interview Vault →
                </button>
              </li>
            </ul>
          </div>

          <div className="p-6">
            <div className="nb-sticker bg-[#7DD3FC]">2ND YEAR PREP</div>
            <ul className="mt-4 space-y-2.5 text-[12.5px] font-bold">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('arena')}
                  className="cursor-pointer hover:underline"
                >
                  Company-Wise Coding Arena →
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('arena')}
                  className="cursor-pointer hover:underline"
                >
                  Easy → Medium → Hard Ladder →
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('vault')}
                  className="cursor-pointer hover:underline"
                >
                  Past OA Question Bank →
                </button>
              </li>
            </ul>
          </div>

          <div className="p-6">
            <div className="nb-sticker bg-[#A3E635]">SYSTEM STATUS</div>
            <div className="mt-4 space-y-2 text-[12px] font-bold text-[var(--nb-muted)]">
              <div>● ATS Parser v2.5: ONLINE</div>
              <div>● Browser JS Sandbox: ONLINE</div>
              <div>● Campus Ledger: 2012–2025</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 bg-[var(--nb-subtle)] px-6 py-4 sm:flex-row sm:items-center">
          <div className="text-[12px] font-bold text-[var(--nb-muted)]">
            &copy; {new Date().getFullYear()} CAREER_PREP.OS // BUILT FOR UNIVERSITY ENGINEERS
          </div>

          <div className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-card)] p-0.5 text-[11.5px] font-bold">
            <button
              type="button"
              onClick={() => theme !== 'light' && onToggleTheme()}
              className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 ${
                theme === 'light'
                  ? 'border border-[#111111] bg-[#FDE047] text-[#111111]'
                  : 'text-[var(--nb-muted)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>PAPER</span>
            </button>
            <button
              type="button"
              onClick={() => theme !== 'dark' && onToggleTheme()}
              className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 ${
                theme === 'dark'
                  ? 'border border-[#111111] bg-[#A3E635] text-[#111111]'
                  : 'text-[var(--nb-muted)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>NIGHT</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
