import React, { useState } from 'react';
import { ArrowRight, Copy, Check, GitBranch, Layers } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/siteData';

export default function WorkflowVisualizer({ onCopyToast }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const current = WORKFLOW_STEPS[activeIndex];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(current.codeBlock);
    } catch {
      // ignore
    }
    setCopied(true);
    onCopyToast(`Copied ${current.codeFilename} manifest`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="workflow"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        {/* Section Heading */}
        <div className="reveal-item border-b border-[var(--border-subtle)] px-4 py-12 sm:px-8 lg:px-12">
          <div className="oc-eyebrow text-[var(--accent)]">
            // 02 • ACADEMIC -&gt; PRODUCTION PIPELINE
          </div>
          <div className="mt-3.5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="oc-h2 text-[var(--text-primary)]">
              Zero-rewrite promotion from dorm room to global API.
            </h2>
            <p className="max-w-md font-mono text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
              Select a lifecycle stage below to inspect the live topology, declarative
              spec, and SLA telemetry.
            </p>
          </div>
        </div>

        {/* 3-Step Interactive Horizontal Switcher */}
        <div
          role="tablist"
          aria-label="Academic to Production Workflow Stages"
          className="grid grid-cols-1 border-b border-[var(--border-subtle)] md:grid-cols-3"
        >
          {WORKFLOW_STEPS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.step}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group relative flex cursor-pointer flex-col items-start border-b p-6 text-left transition-colors md:border-b-0 ${
                  idx < 2 ? 'md:border-r' : ''
                } border-[var(--border-subtle)] ${
                  isActive
                    ? 'bg-[var(--bg-secondary)]'
                    : 'bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)]/50'
                }`}
              >
                {/* Active top bar */}
                <span
                  className={`absolute inset-x-0 top-0 h-[2px] transition-colors ${
                    isActive ? 'bg-[#10B981]' : 'bg-transparent'
                  }`}
                />
                <div className="flex w-full items-center justify-between font-mono text-[12px] tracking-[0.06em]">
                  <span
                    className={
                      isActive ? 'text-[#10B981]' : 'text-[var(--text-muted)]'
                    }
                  >
                    {item.step} // {item.phase.toUpperCase()}
                  </span>
                  <span className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                    {item.context}
                  </span>
                </div>
                <div className="mt-2.5 font-mono text-[16px] tracking-[-0.02em] text-[var(--text-primary)]">
                  {item.step}. {item.phase} ({item.context})
                </div>
                <p className="mt-1.5 line-clamp-2 font-sans text-[13.5px] leading-snug text-[var(--text-secondary)]">
                  {item.bullets[0]}
                </p>
              </button>
            );
          })}
        </div>

        {/* Dynamic Transition Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Narrative & Key Stage Metrics */}
          <div className="flex flex-col justify-between border-b border-[var(--border-subtle)] p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:p-10">
            <div>
              <span className="inline-block rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[11px] tracking-[0.08em] text-[var(--accent)]">
                {current.badge}
              </span>

              <h3 className="oc-h3 mt-4 text-[var(--text-primary)]">
                {current.headline}
              </h3>

              <p className="mt-3.5 font-sans text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {current.summary}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
                {current.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2.5 font-sans text-[14px] text-[var(--text-primary)]"
                  >
                    <span className="mt-0.5 font-mono text-[12px] text-[#10B981]">
                      -&gt;
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Key Stage Latency / Uptime OpenMono Metrics */}
            <div className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--border-subtle)]">
              {current.metrics.map((m) => (
                <div key={m.label} className="bg-[var(--bg-elevated)] p-3">
                  <div className="font-mono text-[10px] tracking-[0.06em] uppercase text-[var(--text-muted)]">
                    {m.label}
                  </div>
                  <div className="oc-stat-value mt-1.5 text-[18px] text-[var(--text-primary)] sm:text-[20px]">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live Architecture Diagram + Declarative Manifest Code Preview */}
          <div className="flex flex-col justify-between bg-[var(--bg-secondary)]/35 p-6 sm:p-8 lg:col-span-7 lg:p-10">
            {/* Dynamic 3-Node Architecture Flow Diagram */}
            <div>
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] tracking-[0.08em] text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
                  ARCHITECTURE TOPOLOGY
                </span>
                <span className="text-[var(--text-muted)]">
                  FLOW: DETERMINISTIC_PROMOTION
                </span>
              </div>

              <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-11">
                {current.diagramNodes.map((node, i) => (
                  <React.Fragment key={node.id}>
                    <div className="rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3.5 sm:col-span-3">
                      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-[var(--text-muted)]">
                        <span>NODE_0{i + 1}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                      </div>
                      <div className="mt-1.5 font-mono text-[12.5px] leading-snug text-[var(--text-primary)]">
                        {node.label}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[var(--accent)] tabular-nums">
                        {node.meta}
                      </div>
                    </div>

                    {i < current.diagramNodes.length - 1 && (
                      <div className="flex items-center justify-center py-1 text-[var(--text-muted)] sm:col-span-1 sm:py-0">
                        <ArrowRight className="h-4 w-4 rotate-90 text-[#10B981] sm:rotate-0" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Declarative Config / Code Preview */}
            <div
              id="docs"
              className="mt-6 overflow-hidden rounded-[5px] border border-[#242424] bg-[#0B0B0B] font-mono text-[#FAFAFA]"
            >
              <div className="flex items-center justify-between border-b border-[#1F1F1F] bg-[#121212] px-4 py-2 font-mono text-[12px]">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-3.5 w-3.5 text-[#10B981]" />
                  <span className="text-[#E5E5E5]">{current.codeFilename}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#2A2A2A] bg-[#1A1A1A] px-2 py-0.5 font-mono text-[11px] text-[#B3B3B3] transition-colors hover:border-[#10B981]/50 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#10B981]" />
                      <span className="text-[#10B981]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy spec</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-[#D4D4D4] tabular-nums">
                <code>{current.codeBlock}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
