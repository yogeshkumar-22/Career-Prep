import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Flame,
  Bookmark,
  Menu,
  X,
  GraduationCap,
  BookOpen,
  Code2,
  Briefcase,
  Home,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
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
  xpPoints,
  streakDays,
  theme,
  onToggleTheme,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--ed-border)] bg-[var(--ed-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Brand Wordmark */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onSelectPortal('home')}
            className="flex cursor-pointer items-center gap-2.5 text-[16px] font-bold tracking-tight text-[var(--ed-text)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--ed-green)] font-mono text-[13px] font-bold text-white">
              &lt;/&gt;
            </span>
            <span>CampusStack</span>
            <span className="hidden rounded bg-[var(--ed-green-soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--ed-green)] sm:inline-block">
              OPEN ACCESS
            </span>
          </button>
        </div>

        {/* Center: Primary 5-Portal Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePortal === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPortal(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]'
                    : 'text-[var(--ed-text-secondary)] hover:bg-[var(--ed-hover)] hover:text-[var(--ed-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Global Search + Streak/XP + Bookmarks + Theme Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 text-[12.5px] text-[var(--ed-text-muted)] transition-colors hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search subjects, C++, OS...</span>
            <kbd className="hidden rounded border border-[var(--ed-border)] bg-[var(--ed-surface)] px-1.5 py-0.5 font-mono text-[10px] md:inline-block">
              Ctrl K
            </kbd>
          </button>

          {/* Student XP & Streak */}
          <div
            title="Earned by completing chapters, quizzes & coding problems"
            className="hidden items-center gap-2 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 py-1 font-mono text-[11.5px] font-bold tabular-nums xl:flex"
          >
            <span className="flex items-center gap-1 text-amber-500">
              <Flame className="h-3.5 w-3.5" />
              {streakDays}d
            </span>
            <span className="text-[var(--ed-border-strong)]">|</span>
            <span className="text-[var(--ed-green)]">{xpPoints} XP</span>
          </div>

          <button
            type="button"
            onClick={onOpenBookmarks}
            title="Saved Revision Bookmarks"
            className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 text-[12px] font-medium text-[var(--ed-text-secondary)] transition-colors hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]"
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
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] transition-colors hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]"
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
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--ed-border)] bg-[var(--ed-surface)] px-4 py-3 lg:hidden">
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
                  className={`flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-left text-[13.5px] font-medium ${
                    active
                      ? 'bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]'
                      : 'text-[var(--ed-text-secondary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-[var(--ed-border)] pt-2.5 font-mono text-[11.5px]">
            <span className="text-amber-500">Streak: {streakDays} days</span>
            <span className="text-[var(--ed-green)]">{xpPoints} XP Earned</span>
          </div>
        </div>
      )}
    </header>
  );
}
