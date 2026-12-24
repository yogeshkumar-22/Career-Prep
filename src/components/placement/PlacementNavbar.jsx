import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Menu,
  X,
  FileCheck2,
  Building2,
  Code2,
  LayoutGrid,
} from 'lucide-react';

const TABS = [
  { id: 'overview', label: '01. COMMAND', icon: LayoutGrid },
  { id: 'ats', label: '02. ATS & FIT', icon: FileCheck2 },
  { id: 'vault', label: '03. CAMPUS VAULT', icon: Building2 },
  { id: 'arena', label: '04. CODING ARENA', icon: Code2 },
];

export default function PlacementNavbar({
  activeTab,
  onSelectTab,
  studentYear,
  onChangeYear,
  theme,
  onToggleTheme,
  solvedCount,
  totalProblems,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[var(--nb-bg)]/95 px-3 pt-3 pb-2 backdrop-blur-xs sm:px-6">
      <div className="nb-card mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
        {/* Left: Startup Stamp Brand */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="flex cursor-pointer items-center gap-2 font-mono text-[15px] font-bold tracking-tight text-[var(--nb-ink)]"
          >
            <span className="border-2 border-[#111111] bg-[#A3E635] px-2 py-0.5 font-mono text-[13px] font-bold text-[#111111]">
              CP
            </span>
            <span>[CAREER_PREP.OS]</span>
          </button>
          <span className="hidden border-2 border-[#111111] bg-[#FDE047] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#111111] xl:inline-block">
            CAMPUS v2.5
          </span>
        </div>

        {/* Center: Tactile Neo-Brutalist Navigation Tabs */}
        <nav
          aria-label="Main Modules"
          className="hidden items-center gap-2 lg:flex"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`cursor-pointer px-3 py-1.5 font-mono text-[12px] font-bold transition-all ${
                  active
                    ? 'border-2 border-[#111111] bg-[#A3E635] text-[#111111] shadow-[2px_2px_0px_#111111]'
                    : 'border-2 border-transparent text-[var(--nb-muted)] hover:border-[var(--nb-border)] hover:bg-[var(--nb-subtle)] hover:text-[var(--nb-ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right: 2nd-Year vs 3rd/4th-Year Mode Stamp + DSA Counter + Theme Toggle */}
        <div className="hidden items-center gap-2 md:flex">
          <div
            role="group"
            aria-label="Academic Year Switcher"
            className="inline-flex border-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] p-0.5 font-mono text-[11px] font-bold"
          >
            <button
              type="button"
              onClick={() => {
                onChangeYear('2nd');
                onSelectTab('arena');
              }}
              className={`cursor-pointer px-2.5 py-1 transition-colors ${
                studentYear === '2nd'
                  ? 'border border-[#111111] bg-[#7DD3FC] text-[#111111]'
                  : 'text-[var(--nb-muted)] hover:text-[var(--nb-ink)]'
              }`}
            >
              2ND YR: DSA
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeYear('3rd');
                if (activeTab === 'arena') onSelectTab('ats');
              }}
              className={`cursor-pointer px-2.5 py-1 transition-colors ${
                studentYear === '3rd'
                  ? 'border border-[#111111] bg-[#FDE047] text-[#111111]'
                  : 'text-[var(--nb-muted)] hover:text-[var(--nb-ink)]'
              }`}
            >
              3RD/4TH YR: HEAT
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('arena')}
            title="Coding Arena Solved Progress"
            className="nb-btn hidden cursor-pointer items-center gap-1.5 bg-[var(--nb-card)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--nb-ink)] tabular-nums xl:inline-flex"
          >
            <span className="h-2 w-2 border border-[#111111] bg-[#A3E635]" />
            <span>
              OA {solvedCount}/{totalProblems}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle paper/dark theme"
            title={theme === 'dark' ? 'Switch to Warm Paper Light' : 'Switch to Night Brutalist Dark'}
            className="nb-btn flex h-8 w-8 cursor-pointer items-center justify-center bg-[var(--nb-card)] text-[var(--nb-ink)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#FDE047]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="nb-btn flex h-8 w-8 items-center justify-center bg-[var(--nb-card)] text-[var(--nb-ink)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
            className="nb-btn flex h-8 w-8 items-center justify-center bg-[#A3E635] text-[#111111]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Tablet Module Strip */}
      <div className="mx-auto mt-2 hidden max-w-7xl gap-2 overflow-x-auto md:flex lg:hidden">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`cursor-pointer border-2 border-[var(--nb-border)] px-3 py-1 font-mono text-[11.5px] font-bold whitespace-nowrap ${
                active
                  ? 'bg-[#A3E635] text-[#111111] shadow-[2px_2px_0px_var(--nb-shadow)]'
                  : 'bg-[var(--nb-card)] text-[var(--nb-ink)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="nb-card mx-auto mt-2 max-w-7xl p-4 md:hidden">
          <div className="mb-3 grid grid-cols-2 gap-2 font-mono text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                onChangeYear('2nd');
                onSelectTab('arena');
                setMobileOpen(false);
              }}
              className={`border-2 border-[#111111] py-2 ${
                studentYear === '2nd'
                  ? 'bg-[#7DD3FC] text-[#111111]'
                  : 'bg-[var(--nb-subtle)] text-[var(--nb-ink)]'
              }`}
            >
              2ND YR: DSA
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeYear('3rd');
                onSelectTab('ats');
                setMobileOpen(false);
              }}
              className={`border-2 border-[#111111] py-2 ${
                studentYear === '3rd'
                  ? 'bg-[#FDE047] text-[#111111]'
                  : 'bg-[var(--nb-subtle)] text-[var(--nb-ink)]'
              }`}
            >
              3RD/4TH YR: HEAT
            </button>
          </div>

          <nav className="flex flex-col gap-2 font-mono text-xs font-bold">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onSelectTab(tab.id);
                  setMobileOpen(false);
                }}
                className={`border-2 border-[var(--nb-border)] px-3 py-2.5 text-left ${
                  activeTab === tab.id
                    ? 'bg-[#A3E635] text-[#111111]'
                    : 'bg-[var(--nb-card)] text-[var(--nb-ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
