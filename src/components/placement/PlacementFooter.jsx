import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { PLATFORM_BRAND } from '../../data/placementData';

export default function PlacementFooter({
  theme,
  onToggleTheme,
  onSelectTab,
  onSwitchToCloudLanding,
}) {
  return (
    <footer className="bg-[var(--bg-primary)] font-mono text-[var(--text-secondary)]">
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-[15px] text-[var(--text-primary)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[11px] text-[var(--accent)]">
                &gt;_
              </span>
              <span>{PLATFORM_BRAND}</span>
            </div>
            <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              University engineering placement readiness platform: ATS resume
              auto-corrector, strength-based company fit engine, multi-year campus
              archive, and company-wise coding arena.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="font-mono text-[13px] font-normal text-[var(--text-muted)]">
              3rd &amp; 4th Year Heat
            </h2>
            <ul className="mt-4 space-y-3 font-mono text-[13px] leading-[1.2]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('ats')}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                >
                  ATS Resume Checker &amp; Fixer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('ats')}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                >
                  SWOT &amp; Company Fit Matcher
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('vault')}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                >
                  Tomorrow&apos;s Interview Vault
                </button>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="font-mono text-[13px] font-normal text-[var(--text-muted)]">
              2nd Year Foundation
            </h2>
            <ul className="mt-4 space-y-3 font-mono text-[13px] leading-[1.2]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('arena')}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                >
                  Company-Wise Coding Arena
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('arena')}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                >
                  Easy -&gt; Medium -&gt; Hard Ladder
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('vault')}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                >
                  Past OA Question Archive
                </button>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="font-mono text-[13px] font-normal text-[var(--text-muted)]">
              Ecosystem
            </h2>
            <ul className="mt-4 space-y-3 font-mono text-[13px] leading-[1.2]">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('overview')}
                  className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                >
                  Placement Command Center
                </button>
              </li>
              {onSwitchToCloudLanding && (
                <li>
                  <button
                    type="button"
                    onClick={onSwitchToCloudLanding}
                    className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                  >
                    AI Cloud Infrastructure Site
                  </button>
                </li>
              )}
              <li className="text-[12px] text-[var(--text-muted)]">
                Campus Records: 2012–2025
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
          <div className="font-mono text-[12px] text-[var(--text-muted)]">
            &copy; {new Date().getFullYear()} {PLATFORM_BRAND} // University Placement OS
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>ATS ENGINE + JS SANDBOX: ONLINE</span>
            </div>

            <div
              role="group"
              aria-label="Color Theme Toggle"
              className="inline-flex items-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-0.5 font-mono text-[11.5px]"
            >
              <button
                type="button"
                onClick={() => theme !== 'dark' && onToggleTheme()}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-[3px] px-2.5 py-1 transition-colors ${
                  theme === 'dark'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Moon className="h-3 w-3" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => theme !== 'light' && onToggleTheme()}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-[3px] px-2.5 py-1 transition-colors ${
                  theme === 'light'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sun className="h-3 w-3" />
                <span>Light</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
