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
  Layers,
} from 'lucide-react';
import { PLATFORM_BRAND } from '../../data/placementData';

const TABS = [
  { id: 'overview', label: '01. Command Center', icon: LayoutGrid },
  { id: 'ats', label: '02. ATS & Fit Studio', icon: FileCheck2 },
  { id: 'vault', label: '03. Campus Vault', icon: Building2 },
  { id: 'arena', label: '04. Coding Arena', icon: Code2 },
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
  onSwitchToCloudLanding,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Wordmark */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="group flex cursor-pointer items-center gap-2 font-mono text-[15px] tracking-[-0.02em] text-[var(--text-primary)]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] font-mono text-xs text-[var(--accent)] transition-colors group-hover:border-[var(--accent)]">
              &gt;_
            </span>
            <span>{PLATFORM_BRAND}</span>
            <span className="hidden rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[var(--accent)] uppercase sm:inline-block">
              PLACEMENT_OS
            </span>
          </button>
        </div>

        {/* Center: Module Tabs in OpenMono */}
        <nav
          aria-label="Placement Platform Modules"
          className="hidden items-center gap-1 lg:flex"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`cursor-pointer rounded-[4px] px-3 py-1.5 font-mono text-[13px] transition-colors ${
                  active
                    ? 'border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Academic Year Mode Switcher + Arena Counter + Theme Toggle */}
        <div className="hidden items-center gap-2.5 md:flex">
          {/* 2nd Year vs 3rd/4th Year Mode Switcher */}
          <div
            role="group"
            aria-label="Academic Year Mode"
            className="inline-flex items-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              onClick={() => {
                onChangeYear('2nd');
                onSelectTab('arena');
              }}
              className={`cursor-pointer rounded-[3px] px-2.5 py-1 transition-colors ${
                studentYear === '2nd'
                  ? 'bg-[#10B981] font-bold text-[#0A0A0A]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="2nd Year Mode: Build DSA Easy -> Hard by company"
            >
              2nd Yr • Prep
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeYear('3rd');
                if (activeTab === 'arena') onSelectTab('ats');
              }}
              className={`cursor-pointer rounded-[3px] px-2.5 py-1 transition-colors ${
                studentYear === '3rd'
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="3rd/4th Year Mode: ATS Resume Fixer, Company Fit & Historical Vault"
            >
              3rd/4th Yr • Heat
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('arena')}
            className="hidden cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] xl:flex"
            title="Problems solved in Coding Arena"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <span>
              DSA {solvedCount}/{totalProblems}
            </span>
          </button>

          {onSwitchToCloudLanding && (
            <button
              type="button"
              onClick={onSwitchToCloudLanding}
              title="Switch to AI Cloud Infrastructure View"
              className="hidden cursor-pointer items-center gap-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-1 font-mono text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] 2xl:inline-flex"
            >
              <Layers className="h-3 w-3" />
              <span>Cloud</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Mobile Menu Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Open menu"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Tablet Sub-bar for Module Tabs when between md and lg */}
      <div className="hidden border-t border-[var(--border-subtle)] px-4 py-1.5 md:flex lg:hidden">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`cursor-pointer rounded-[4px] px-2.5 py-1 font-mono text-[12px] whitespace-nowrap ${
                  active
                    ? 'border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 md:hidden">
          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-1 font-mono text-xs">
            <button
              type="button"
              onClick={() => {
                onChangeYear('2nd');
                onSelectTab('arena');
                setMobileOpen(false);
              }}
              className={`rounded-[3px] py-1.5 ${
                studentYear === '2nd'
                  ? 'bg-[#10B981] font-bold text-[#0A0A0A]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              2nd Yr • Prep
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeYear('3rd');
                onSelectTab('ats');
                setMobileOpen(false);
              }}
              className={`rounded-[3px] py-1.5 ${
                studentYear === '3rd'
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              3rd/4th Yr • Heat
            </button>
          </div>

          <nav className="flex flex-col space-y-1.5 font-mono">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onSelectTab(tab.id);
                  setMobileOpen(false);
                }}
                className={`rounded-[4px] px-3 py-2 text-left text-[13px] ${
                  activeTab === tab.id
                    ? 'border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]'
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
