import React, { useState } from 'react';
import { Sun, Moon, Menu, X, ArrowUpRight } from 'lucide-react';
import { BRAND_NAME, NAV_LINKS } from '../data/siteData';

export default function Navbar({ theme, onToggleTheme, onOpenModal }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Wordmark in OpenMono */}
        <div className="flex items-center gap-6">
          <a
            href="#"
            className="group flex items-center gap-2.5 font-mono text-[15px] font-normal tracking-[-0.02em] text-[var(--text-primary)]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] font-mono text-xs text-[var(--accent)] transition-colors group-hover:border-[var(--accent)]">
              &gt;_
            </span>
            <span className="font-mono text-[15px] text-[var(--text-primary)]">
              {BRAND_NAME}
            </span>
            <span className="hidden rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[var(--text-secondary)] uppercase sm:inline-block">
              CLOUD
            </span>
          </a>
        </div>

        {/* Center: Single-line Nav Links in OpenMono (opencode.ai nav style) */}
        <nav
          aria-label="Main Navigation"
          className="hidden font-mono md:flex md:items-center md:gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="font-mono text-[14px] font-normal text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Live Status Dot + Theme Switch + Deploy Sandbox CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href="#metrics"
            className="flex items-center gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            title="View live cluster metrics"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]"></span>
            </span>
            <span>All Systems Operational</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('sandbox')}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[4px] bg-[var(--btn-primary-bg)] px-3.5 font-sans text-[13px] font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)]"
          >
            <span>Deploy Sandbox</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <span className="flex items-center gap-1.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-1 font-mono text-[10px] tracking-[0.06em] text-[var(--text-secondary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            ONLINE
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-3 font-mono">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-mono text-[14px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>All Systems Operational (99.98%)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenModal('sandbox');
              }}
              className="mt-1 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[4px] bg-[var(--btn-primary-bg)] font-sans text-[13px] font-medium text-[var(--btn-primary-fg)]"
            >
              <span>Deploy Sandbox</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
