import React, { useState } from 'react';
import {
  Cpu,
  FlaskConical,
  Server,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Terminal,
  ShieldCheck,
} from 'lucide-react';
import { CORE_PILLARS } from '../data/siteData';

const PILLAR_ICONS = {
  'pillar-student': Terminal,
  'pillar-rd': FlaskConical,
  'pillar-ops': Server,
};

export default function CorePillarsBento({ onCopyToast }) {
  const [expandedIds, setExpandedIds] = useState({
    'pillar-student': true,
    'pillar-rd': false,
    'pillar-ops': true,
  });
  const [copiedId, setCopiedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copySnippet = async (id, cmd) => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // ignore
    }
    setCopiedId(id);
    onCopyToast(`Copied snippet: ${cmd}`);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section
      id="environments"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        {/* Section Header Strip */}
        <div className="reveal-item border-b border-[var(--border-subtle)] px-4 py-12 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="oc-eyebrow text-[var(--accent)]">
                // 01 • CORE INFRASTRUCTURE PILLARS
              </div>
              <h2 className="oc-h2 mt-3.5 text-[var(--text-primary)]">
                Engineered for every stage of AI compute.
              </h2>
            </div>
            <p className="max-w-md font-sans text-[15px] leading-relaxed text-[var(--text-secondary)]">
              One unified control plane bridging university lab budgets, distributed
              multi-node R&amp;D training, and hardened production MLOps.
            </p>
          </div>
        </div>

        {/* Asymmetric Bento Grid with 1px Structural Dividers */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {CORE_PILLARS.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[pillar.id] || Cpu;
            const isExpanded = !!expandedIds[pillar.id];

            const colSpanClass =
              idx === 0
                ? 'lg:col-span-7 border-b lg:border-r border-[var(--border-subtle)]'
                : idx === 1
                ? 'lg:col-span-5 border-b border-[var(--border-subtle)]'
                : 'lg:col-span-12';

            return (
              <article
                key={pillar.id}
                id={idx === 1 ? 'rd-support' : undefined}
                className={`reveal-item group relative flex flex-col justify-between bg-[var(--bg-primary)] p-6 transition-colors duration-200 hover:bg-[var(--bg-secondary)]/55 sm:p-8 lg:p-10 ${colSpanClass}`}
              >
                {/* Hover top accent hairline */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent transition-colors duration-200 group-hover:bg-[#10B981]" />

                <div className={idx === 2 ? 'grid grid-cols-1 gap-8 lg:grid-cols-12' : ''}>
                  {/* Main Copy Column */}
                  <div className={idx === 2 ? 'lg:col-span-7' : ''}>
                    {/* Index + OpenMono Eyebrow Tag */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2.5 font-mono text-[12px] text-[var(--text-secondary)]">
                        <span className="rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[var(--text-primary)] tabular-nums">
                          {pillar.index}
                        </span>
                        <span className="tracking-[0.08em] uppercase">{pillar.tag}</span>
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-colors group-hover:border-[#10B981]/50 group-hover:text-[var(--accent)]">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>

                    <h3 className="oc-h3 mt-5 text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 font-mono text-[12.5px] leading-snug text-[var(--accent)]">
                      {pillar.subtitle}
                    </p>
                    <p className="mt-3 font-sans text-[15px] leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>

                    {/* Feature Checklist */}
                    <ul className="mt-5 space-y-2">
                      {pillar.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 font-sans text-[14px] text-[var(--text-primary)]"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#10B981]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right / Bottom Interactive Specs & Telemetry Zone */}
                  <div
                    className={
                      idx === 2
                        ? 'flex flex-col justify-between lg:col-span-5 lg:border-l lg:border-[var(--border-subtle)] lg:pl-8'
                        : 'mt-7 border-t border-[var(--border-subtle)] pt-5'
                    }
                  >
                    {/* Expandable Mini-Specs Toggle Header */}
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleExpand(pillar.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] tracking-[0.06em] uppercase text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        <span>
                          {isExpanded ? '[-] Collapse Mini-Specs' : '[+] Inspect Hardware Specs'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.08em] text-[var(--accent)]">
                        <ShieldCheck className="h-3 w-3" />
                        VERIFIED
                      </span>
                    </div>

                    {/* Expandable OpenMono Specs Grid */}
                    {isExpanded && (
                      <div className="mt-3.5 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--border-subtle)]">
                        {pillar.specs.map((spec) => (
                          <div
                            key={spec.key}
                            className="bg-[var(--bg-elevated)] px-3 py-2.5"
                          >
                            <div className="font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--text-muted)]">
                              {spec.key}
                            </div>
                            <div className="mt-0.5 font-mono text-[12.5px] text-[var(--text-primary)] tabular-nums">
                              {spec.val}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Mini Live GPU Fleet Matrix on Pillar 03 */}
                    {idx === 2 && (
                      <div className="mt-4 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-[var(--text-secondary)] tabular-nums">
                          <span>ACTIVE_GPU_PARTITIONS (MIG / SXM5)</span>
                          <span className="text-[#10B981]">94.2% UTIL</span>
                        </div>
                        <div className="mt-2 grid grid-cols-16 gap-1">
                          {Array.from({ length: 32 }).map((_, nodeIdx) => {
                            const isHot = nodeIdx % 7 !== 0;
                            return (
                              <span
                                key={nodeIdx}
                                title={`Node-${nodeIdx + 1}: ${isHot ? 'Allocated' : 'Warm Standby'}`}
                                className={`h-2.5 rounded-[1px] ${
                                  isHot
                                    ? 'bg-[#10B981]/80'
                                    : 'border border-[var(--border-strong)] bg-[var(--bg-secondary)]'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Copyable CLI Endpoint Footer */}
                    <div className="mt-4 flex items-center justify-between gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 font-mono text-[12px]">
                      <code className="truncate text-[var(--text-secondary)]">
                        <span className="mr-1.5 text-[#10B981]">$</span>
                        {pillar.cliPreview}
                      </code>
                      <button
                        type="button"
                        onClick={() => copySnippet(pillar.id, pillar.cliPreview)}
                        aria-label="Copy command"
                        className="shrink-0 cursor-pointer rounded-[3px] p-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      >
                        {copiedId === pillar.id ? (
                          <Check className="h-3.5 w-3.5 text-[#10B981]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
