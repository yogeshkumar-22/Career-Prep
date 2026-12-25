import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Bookmark,
  Menu,
  X,
  GraduationCap,
  BookOpen,
  Code2,
  Briefcase,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'semesters', label: 'Semesters 1–8', icon: GraduationCap },
  { id: 'docs', label: 'Tech Docs', icon: BookOpen },
  { id: 'interview', label: 'Interview & Coding', icon: Code2 },
  { id: 'placement', label: 'Placement Studio', icon: Briefcase },
];

export default function EdTechNavbar({
  activePortal,
  onSelectPortal,
  onOpenSearch,
  onOpenBookmarks,
  bookmarkCount,
  theme,
  onToggleTheme,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="pointer-events-none sticky top-0 z-40 w-full px-3 pt-2.5 pb-1 sm:px-6">
      <div className="pointer-events-auto mx-auto flex h-13 max-w-[1400px] items-center justify-between gap-3 rounded-full border border-[var(--ed-border)] bg-[var(--ed-surface)]/80 px-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.10)] backdrop-blur-xl transition-all sm:px-4">
        {/* Left: Brand Wordmark */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectPortal('home')}
            className="flex cursor-pointer items-center gap-2.5 text-[15.5px] font-bold tracking-tight text-[var(--ed-text)]"
          >
            <span className="flex h-7 items-center justify-center rounded-full bg-[var(--ed-green)] px-2.5 font-mono text-[12px] font-bold text-white shadow-xs">
              &lt;/&gt;
            </span>
            <span>CampusStack</span>
          </button>
        </div>

        {/* Center: Floating Pill Capsule Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 rounded-full border border-[var(--ed-border)]/70 bg-[var(--ed-bg)]/80 p-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePortal === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPortal(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] transition-all ${
                  active
                    ? 'bg-[var(--ed-green)] font-semibold text-white shadow-[0_4px_12px_rgba(22,163,74,0.35)]'
                    : 'font-medium text-[var(--ed-text-secondary)] hover:bg-[var(--ed-surface)] hover:text-[var(--ed-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Global Search + Bookmarks + Theme Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open global search"
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[12.5px] text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:border-[var(--ed-border-strong)] hover:text-[var(--ed-text)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search subjects, SQL, OS...</span>
            <kbd className="hidden rounded-full border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2 py-0.5 font-mono text-[10px] md:inline-block">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenBookmarks}
            aria-label={`Saved revision bookmarks (${bookmarkCount})`}
            title="Saved Revision Bookmarks"
            className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[12px] font-medium text-[var(--ed-text-secondary)] transition-colors duration-150 ease-out hover:border-[var(--ed-border-strong)] hover:text-[var(--ed-text)]"
          >
            <Bookmark className="h-3.5 w-3.5 text-[var(--ed-green)]" />
            <span className="hidden md:inline font-mono text-[11px] tabular-nums">
              {bookmarkCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Light/Dark theme"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] transition-colors duration-150 ease-out hover:border-[var(--ed-border-strong)] hover:text-[var(--ed-text)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)]/90 text-[var(--ed-text)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Glass Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[1400px] rounded-2xl border border-[var(--ed-border)] bg-[var(--ed-surface)]/95 p-3 shadow-lg backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePortal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectPortal(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-left text-[13.5px] font-medium ${
                    active
                      ? 'bg-[var(--ed-green)] font-semibold text-white'
                      : 'text-[var(--ed-text-secondary)] hover:bg-[var(--ed-hover)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
