import React, { useEffect, useRef, useState } from 'react';
import { LIVE_METRICS } from '../data/siteData';

function AnimatedStatBlock({ metric, trigger }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let rafId;
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setVal(metric.target * eased);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setVal(metric.target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [trigger, metric.target]);

  const formatted =
    metric.decimals > 0 ? val.toFixed(metric.decimals) : Math.round(val).toString();

  return (
    <div className="group relative bg-[var(--bg-primary)] p-6 transition-colors hover:bg-[var(--bg-secondary)]/50 sm:p-8">
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--text-muted)]">
        <span>TELEMETRY // {metric.id.toUpperCase()}</span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
      </div>

      {/* opencode.ai Display Numeral Style: OpenMono Regular 400, -0.03em, tabular-nums */}
      <div className="oc-stat-value mt-4 text-[36px] text-[var(--text-primary)] sm:text-[42px]">
        <span className="text-[var(--accent)]">{metric.prefix}</span>
        {formatted}
        <span className="text-[var(--text-secondary)]">{metric.suffix}</span>
      </div>

      <div className="mt-2.5 font-mono text-[14px] tracking-[-0.01em] text-[var(--text-primary)]">
        {metric.label}
      </div>
      <div className="mt-1 font-sans text-[13px] text-[var(--text-secondary)]">
        {metric.sublabel}
      </div>
    </div>
  );
}

export default function LiveMetricsStrip() {
  const sectionRef = useRef(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setHasTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="metrics"
      ref={sectionRef}
      aria-label="Live Infrastructure Metrics"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {LIVE_METRICS.map((metric, idx) => (
            <div
              key={metric.id}
              className={
                idx < 2
                  ? 'border-[var(--border-subtle)] sm:border-b lg:border-b-0'
                  : ''
              }
            >
              <AnimatedStatBlock metric={metric} trigger={hasTriggered} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
