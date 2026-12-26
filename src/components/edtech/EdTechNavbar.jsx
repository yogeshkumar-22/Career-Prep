import React, { useState, useEffect } from 'react';
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  GraduationCap,
  BookOpen,
  Code2,
  Briefcase,
  MessageSquareText,
  User,
  Shield,
  LogIn,
} from 'lucide-react';

export default function EdTechNavbar({
  activePortal,
  onSelectPortal,
  onOpenSearch,
  theme,
  onToggleTheme,
  user,
  onOpenAuth,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const isPrivileged = user && (user.roles?.includes('admin') || user.roles?.includes('moderator'));
  const navItems = [
    { id: 'academic', label: 'Academic', icon: GraduationCap },
    { id: 'docs', label: 'Tech Docs', icon: BookOpen },
    { id: 'coding', label: 'Coding', icon: Code2 },
    { id: 'interview', label: 'Interview', icon: MessageSquareText },
    { id: 'placement', label: 'Placement', icon: Briefcase },
    ...(isPrivileged ? [{ id: 'admin', label: 'Admin', icon: Shield }] : []),
  ];

  return (
    <header className="pointer-events-none sticky top-0 z-40 w-full px-3 pt-2.5 pb-1 sm:px-6">
      <div className="pointer-events-auto mx-auto flex h-13 max-w-[1400px] items-center justify-between gap-2 rounded-full border border-[var(--ed-border)] bg-[var(--ed-surface)]/85 px-3 shadow-[0_8px_24px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all duration-150 ease-out sm:px-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <button
          type="button"
          onClick={() => onSelectPortal('home')}
          aria-label="CampusStack Home"
          className="flex shrink-0 cursor-pointer items-center gap-2 text-[15px] font-bold tracking-tight text-[var(--ed-text)] lg:justify-self-start"
        >
          <span className="flex h-7 items-center justify-center rounded-full bg-[var(--ed-green)] px-2.5 font-mono text-[11.5px] font-bold text-white">
            &lt;/&gt;
          </span>
          <span className="hidden sm:inline">CampusStack</span>
        </button>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 rounded-full border border-[var(--ed-border)]/70 bg-[var(--ed-bg)]/80 p-1 lg:flex lg:justify-self-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePortal === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPortal(item.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] whitespace-nowrap transition-all duration-150 ease-out ${
                  active
                    ? 'bg-[var(--ed-green)] font-semibold text-white'
                    : 'font-medium text-[var(--ed-text-secondary)] hover:bg-[var(--ed-surface)] hover:text-[var(--ed-text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 lg:justify-self-end">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open global search"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)]/90 px-3 text-[12px] text-[var(--ed-text-muted)] hover:border-[var(--ed-green)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline lg:hidden xl:inline">Search...</span>
            <kbd className="hidden rounded-full border border-[var(--ed-border)] bg-[var(--ed-surface)] px-1.5 font-mono text-[10px] lg:inline-block">Ctrl K</kbd>
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => onSelectPortal('profile')}
              className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-3 font-mono text-[11.5px] font-bold text-[var(--ed-green)] sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[110px] truncate">{user.fullName.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ed-green)] px-3 font-mono text-[11.5px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Light/Dark theme"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)]/90 text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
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

      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[1400px] rounded-2xl border border-[var(--ed-border)] bg-[var(--ed-surface)]/95 p-3 shadow-lg backdrop-blur-xl lg:hidden">
          <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePortal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { onSelectPortal(item.id); setMobileOpen(false); }}
                  className={`flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-left text-[12.5px] font-medium ${
                    active ? 'bg-[var(--ed-green)] font-semibold text-white' : 'text-[var(--ed-text-secondary)] hover:bg-[var(--ed-hover)]'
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
