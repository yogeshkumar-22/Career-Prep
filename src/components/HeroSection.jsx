import React, { useState, useEffect, useRef } from 'react';
import { Copy, Check, ArrowRight, Calendar, RotateCcw } from 'lucide-react';
import { TERMINAL_TABS } from '../data/siteData';

export default function HeroSection({ onCopyToast, onOpenModal }) {
  const [activeTabId, setActiveTabId] = useState(TERMINAL_TABS[0].id);
  const [visibleLines, setVisibleLines] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copied, setCopied] = useState(false);
  const timersRef = useRef([]);

  const activeTab = TERMINAL_TABS.find((t) => t.id === activeTabId) || TERMINAL_TABS[0];

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const triggerBootStream = (tabObj) => {
    clearTimers();
    setVisibleLines([]);
    setIsStreaming(true);

    tabObj.bootLogs.forEach((log, idx) => {
      const timer = setTimeout(() => {
        setVisibleLines((prev) => [...prev, log]);
        if (idx === tabObj.bootLogs.length - 1) {
          setIsStreaming(false);
        }
      }, 170 + idx * 230);
      timersRef.current.push(timer);
    });
  };

  useEffect(() => {
    triggerBootStream(activeTab);
    return () => clearTimers();
  }, [activeTabId]);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(activeTab.command);
    } catch {
      // Fallback if clipboard blocked
    }
    setCopied(true);
    onCopyToast(`Copied CLI command (${activeTab.label}) — streaming boot sequence`);
    triggerBootStream(activeTab);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative border-b border-[var(--border-subtle)] bg-engineering-grid">
      {/* Subtle radial vignette so grid fades cleanly at edges */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 0%, var(--bg-primary) 78%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl border-x border-[var(--border-subtle)] px-4 py-16 sm:px-8 md:py-24 lg:px-12">
        {/* Corner engineering registration marks */}
        <span className="pointer-events-none absolute top-3 left-3 font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] select-none">
          + 00:01
        </span>
        <span className="pointer-events-none absolute top-3 right-3 font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] select-none">
          SYS.READY // CUDA_12.4
        </span>

        <div className="mx-auto max-w-4xl text-left">
          {/* Monospace Pill Badge */}
          <div className="inline-flex items-center gap-2.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-1 font-mono text-[12px] text-[var(--text-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <span className="text-[var(--accent)]">v2.0</span>
            <span className="text-[var(--text-muted)]">•</span>
            <span className="text-[var(--text-secondary)]">
              Academic-to-Production AI Cloud
            </span>
          </div>

          {/* Exact opencode.ai Hero Headline: OpenMono Regular 400, -0.03em, 1.05 leading */}
          <h1 className="oc-hero-h1 mt-7 max-w-[52rem] text-[var(--text-primary)]">
            From campus prototype to{' '}
            <span className="underline decoration-[#10B981]/75 decoration-1 underline-offset-[0.15em]">
              production-grade AI.
            </span>
          </h1>

          {/* Concise 2-Line Sub-headline in crisp Inter lead scale */}
          <p className="oc-lead mt-6 max-w-[36rem] text-[var(--text-secondary)]">
            Instant GPU sandboxes with strict budget caps for students, embedded systems
            engineering for AI R&amp;D labs, and SLA-backed MLOps infrastructure at scale.
          </p>

          {/* Primary & Secondary Sharp CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenModal('sandbox')}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] bg-[var(--btn-primary-bg)] px-5 font-sans text-[14px] font-medium text-[var(--btn-primary-fg)] transition-all hover:bg-[var(--btn-primary-hover)]"
            >
              <span>Launch Environment</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onOpenModal('review')}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-5 font-sans text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
            >
              <Calendar className="h-4 w-4 text-[var(--text-secondary)]" />
              <span>Book Architecture Review</span>
            </button>

            <div className="ml-0 flex items-center gap-2 pt-2 font-mono text-[12px] text-[var(--text-muted)] sm:ml-3 sm:pt-0">
              <span>.EDU grants include $50 compute credit</span>
            </div>
          </div>
        </div>

        {/* Interactive Terminal / CLI Widget (OpenMono) */}
        <div className="mx-auto mt-12 max-w-4xl">
          <div className="overflow-hidden rounded-[6px] border border-[#262626] bg-[#0B0B0B] font-mono text-[#FAFAFA] shadow-2xl">
            {/* Terminal Top Bar & Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222222] bg-[#121212] px-3 py-2 sm:px-4">
              <div className="flex items-center gap-1.5">
                <div className="mr-2 hidden items-center gap-1.5 sm:flex">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A2A]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A2A]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]/80" />
                </div>

                {/* Tab Switcher */}
                <div
                  role="tablist"
                  aria-label="Deployment Environment Tiers"
                  className="flex flex-wrap items-center gap-1"
                >
                  {TERMINAL_TABS.map((tab) => {
                    const active = tab.id === activeTabId;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setActiveTabId(tab.id)}
                        className={`cursor-pointer rounded-[4px] px-2.5 py-1 font-mono text-[12px] transition-all ${active
                          ? 'border border-[#333333] bg-[#1F1F1F] text-[#FAFAFA]'
                          : 'border border-transparent text-[#888888] hover:text-[#D4D4D4]'
                          }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-[#777777]">
                <span className="hidden rounded-[3px] border border-[#242424] bg-[#171717] px-1.5 py-0.5 text-[10px] tracking-[0.08em] text-[#10B981] uppercase sm:inline-block">
                  {activeTab.badge}
                </span>
                <button
                  type="button"
                  onClick={() => triggerBootStream(activeTab)}
                  title="Replay streaming boot sequence"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-[#262626] bg-[#171717] px-2 py-0.5 font-mono text-[11px] text-[#A3A3A3] transition-colors hover:border-[#3A3A3A] hover:text-white"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  <span>replay</span>
                </button>
              </div>
            </div>

            {/* Sub-bar hardware summary */}
            <div className="flex items-center justify-between border-b border-[#1B1B1B] bg-[#0E0E0E] px-4 py-1.5 font-mono text-[12px] text-[#888888]">
              <span className="truncate">{activeTab.envSummary}</span>
              <span className="hidden shrink-0 text-[#555555] sm:inline">
                click command to copy &amp; deploy
              </span>
            </div>

            {/* Interactive One-Line Command Row */}
            <div
              onClick={handleCopyCommand}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCopyCommand();
                }
              }}
              className="group flex cursor-pointer items-center justify-between gap-3 border-b border-[#1E1E1E] bg-[#111111] px-4 py-3.5 transition-colors hover:bg-[#161616]"
            >
              <div className="flex items-center gap-2.5 overflow-x-auto font-mono text-[13px]">
                <span className="select-none text-[#10B981]">$</span>
                <code className="whitespace-nowrap text-[#FAFAFA]">
                  {activeTab.command}
                </code>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-[#2A2A2A] bg-[#1A1A1A] px-2.5 py-1 font-mono text-[12px] text-[#CCCCCC] transition-colors group-hover:border-[#10B981]/60 group-hover:text-white">
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                    <span className="text-[#10B981]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Copy CLI</span>
                  </>
                )}
              </span>
            </div>

            {/* Simulated Streaming Boot Log Output */}
            <div className="min-h-[198px] bg-[#0A0A0A] px-4 py-3.5 font-mono text-[12.5px] leading-relaxed tabular-nums">
              <div className="space-y-1.5">
                {visibleLines.map((line, index) => (
                  <div
                    key={`${activeTabId}-${index}`}
                    className="flex items-start gap-2.5 text-[12px] sm:text-[12.5px]"
                  >
                    <span className="shrink-0 select-none text-[#525252]">
                      [{line.time}]
                    </span>
                    <span
                      className={`w-16 shrink-0 ${line.highlight ? 'font-bold text-[#10B981]' : 'text-[#A3A3A3]'
                        }`}
                    >
                      {line.tag}
                    </span>
                    <span
                      className={
                        line.highlight ? 'text-[#10B981]' : 'text-[#CCCCCC]'
                      }
                    >
                      {line.text}
                    </span>
                  </div>
                ))}

                {/* Live Blinking Terminal Prompt Line */}
                <div className="flex items-center gap-2 pt-1 text-[12.5px] text-[#737373]">
                  <span className="text-[#10B981]">&gt;</span>
                  <span>
                    {isStreaming
                      ? 'allocating orchestration resources...'
                      : 'session attached — awaiting workload'}
                  </span>
                  <span className="terminal-cursor" aria-hidden="true" />
                </div>
              </div>
            </div>

            {/* Terminal Footer Hints (opencode.ai signature status bar) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1C1C1C] bg-[#101010] px-4 py-1.5 font-mono text-[11px] text-[#666666]">
              <div className="flex items-center gap-4">
                <span>
                  <strong className="font-normal text-[#A3A3A3]">tab</strong> switch mode
                </span>
                <span>
                  <strong className="font-normal text-[#A3A3A3]">click</strong> copy &amp; stream
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                <span>daemon: labd v2.0.4 (tls1.3)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
