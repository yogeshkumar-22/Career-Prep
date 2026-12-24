import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { BRAND_NAME } from '../data/siteData';

export default function Footer({ theme, onToggleTheme, onOpenModal }) {
  return (
    <footer className="bg-[var(--bg-primary)] font-mono text-[var(--text-secondary)]">
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        {/* 4-Column Structural Grid — All OpenMono like opencode.ai [data-component=footer-columns] */}
        <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {/* Col 1: Brand & Tagline */}
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-[15px] text-[var(--text-primary)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[11px] text-[var(--accent)]">
                &gt;_
              </span>
              <span>{BRAND_NAME}</span>
            </div>
            <p className="mt-3 font-sans text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              Bridging academic AI innovation and production-grade cloud infrastructure.
              Dedicated student sandboxes, R&amp;D systems engineering, and 24/7 GPU ops.
            </p>
            <div className="mt-5 font-mono text-[12px] text-[var(--text-muted)]">
              CLI: <code className="text-[var(--text-primary)]">npm i -g @thelabgen/cli</code>
            </div>
          </div>

          {/* Col 2: Platform */}
          <div className="p-6 sm:p-8">
            <h2 className="font-mono text-[13px] font-normal text-[var(--text-muted)]">
              Platform
            </h2>
            <ul className="mt-5 space-y-3.5 font-mono text-[13.5px] leading-[1.2]">
              <li>
                <a href="#environments" className="transition-colors hover:text-[var(--text-primary)]">
                  Student GPU Sandboxes
                </a>
              </li>
              <li>
                <a href="#rd-support" className="transition-colors hover:text-[var(--text-primary)]">
                  R&amp;D Distributed Clusters
                </a>
              </li>
              <li>
                <a href="#workflow" className="transition-colors hover:text-[var(--text-primary)]">
                  Managed Inference &amp; MLOps
                </a>
              </li>
              <li>
                <a href="#pricing" className="transition-colors hover:text-[var(--text-primary)]">
                  Academic Grant Program
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Resources / Docs */}
          <div className="p-6 sm:p-8">
            <h2 className="font-mono text-[13px] font-normal text-[var(--text-muted)]">
              Resources &amp; Docs
            </h2>
            <ul className="mt-5 space-y-3.5 font-mono text-[13.5px] leading-[1.2]">
              <li>
                <a href="#docs" className="transition-colors hover:text-[var(--text-primary)]">
                  CLI &amp; Manifest Reference
                </a>
              </li>
              <li>
                <a href="#workflow" className="transition-colors hover:text-[var(--text-primary)]">
                  CUDA &amp; PyTorch Base Images
                </a>
              </li>
              <li>
                <a href="#metrics" className="transition-colors hover:text-[var(--text-primary)]">
                  SLA &amp; Telemetry Status
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('review')}
                  className="cursor-pointer text-left font-mono transition-colors hover:text-[var(--text-primary)]"
                >
                  Architecture Whitepaper
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Connect */}
          <div className="p-6 sm:p-8">
            <h2 className="font-mono text-[13px] font-normal text-[var(--text-muted)]">
              Connect
            </h2>
            <ul className="mt-5 space-y-3.5 font-mono text-[13.5px] leading-[1.2]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('review')}
                  className="cursor-pointer text-left font-mono transition-colors hover:text-[var(--text-primary)]"
                >
                  Book R&amp;D Architecture Review
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenModal('sandbox')}
                  className="cursor-pointer text-left font-mono transition-colors hover:text-[var(--text-primary)]"
                >
                  University Lab Partnerships
                </button>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[var(--text-primary)]"
                >
                  GitHub // @thelabgen
                </a>
              </li>
              <li>
                <a
                  href="mailto:ops@thelabgen.cloud"
                  className="font-mono text-[12.5px] transition-colors hover:text-[var(--text-primary)]"
                >
                  ops@thelabgen.cloud
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Minimalist Bottom Bar */}
        <div className="flex flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
          <div className="font-mono text-[12px] text-[var(--text-muted)]">
            &copy; {new Date().getFullYear()} {BRAND_NAME} Inc. All rights reserved.
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* System Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)] tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>US-EAST / EU-CENTRAL: 99.98% ONLINE</span>
            </div>

            {/* Dark / Light Mode Segmented Toggle */}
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
