import React, { useState } from 'react';
import { Sliders, ArrowRight, Check } from 'lucide-react';
import { PRICING_MODES } from '../data/siteData';

const INSTANCE_OPTIONS = [1, 2, 4, 8];

export default function PricingEstimator({ onOpenModal }) {
  const [tierKey, setTierKey] = useState('academic');
  const [gpuHours, setGpuHours] = useState(80);
  const [instances, setInstances] = useState(1);

  const tier = PRICING_MODES[tierKey];

  const handleTierSwitch = (nextKey) => {
    setTierKey(nextKey);
    if (nextKey === 'academic') {
      setInstances(1);
      if (gpuHours > 300) setGpuHours(80);
    } else {
      setInstances(4);
      if (gpuHours < 120) setGpuHours(240);
    }
  };

  const volumeFactor = gpuHours >= 400 ? 0.88 : gpuHours >= 200 ? 0.94 : 1.0;
  const rawCompute = gpuHours * instances * tier.hourlyRate * volumeFactor;
  const grantCredit = tierKey === 'academic' ? 50 : 0;
  const estimatedMonthly = Math.max(
    0,
    Math.round(rawCompute + tier.basePlatformFee - grantCredit)
  );

  const totalVcpu = instances * tier.vcpuPerUnit;
  const totalVram = instances * tier.vramPerUnit;
  const totalStorage =
    tier.storageBaseGb + Math.round(gpuHours * tier.storagePerHourFactor);

  return (
    <section
      id="pricing"
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        {/* Header + Tier Toggle */}
        <div className="reveal-item flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] px-4 py-12 sm:px-8 md:flex-row md:items-end lg:px-12">
          <div>
            <div className="oc-eyebrow text-[var(--accent)]">
              // 03 • COMPUTE TIER ESTIMATOR
            </div>
            <h2 className="oc-h2 mt-3.5 text-[var(--text-primary)]">
              Transparent per-second GPU economics.
            </h2>
          </div>

          {/* Segmented Tier Switcher in OpenMono */}
          <div
            role="group"
            aria-label="Select Pricing Tier"
            className="inline-flex self-start rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-1 md:self-auto"
          >
            {Object.values(PRICING_MODES).map((mode) => {
              const active = mode.id === tierKey;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleTierSwitch(mode.id)}
                  className={`cursor-pointer rounded-[4px] px-3.5 py-1.5 font-mono text-[12px] transition-all ${
                    active
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Estimator Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Controls Column */}
          <div className="border-b border-[var(--border-subtle)] p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[11px] tracking-[0.08em] text-[var(--accent)]">
                {tier.badge}
              </span>
              <span className="font-mono text-[12.5px] text-[var(--text-secondary)]">
                {tier.gpuModel}
              </span>
            </div>

            <p className="mt-3 font-sans text-[15px] text-[var(--text-secondary)]">
              {tier.description}
            </p>

            {/* GPU Hours Slider */}
            <div className="mt-8 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 p-5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="gpu-hours-slider"
                  className="flex items-center gap-2 font-mono text-[12px] tracking-[0.06em] text-[var(--text-primary)]"
                >
                  <Sliders className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>MONTHLY GPU HOURS / INSTANCE</span>
                </label>
                <span className="rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[14px] text-[var(--text-primary)] tabular-nums">
                  {gpuHours} hrs
                </span>
              </div>

              <div className="mt-4">
                <input
                  id="gpu-hours-slider"
                  type="range"
                  min={10}
                  max={720}
                  step={10}
                  value={gpuHours}
                  onChange={(e) => setGpuHours(Number(e.target.value))}
                  className="compute-slider"
                />
                <div className="mt-2 flex justify-between font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  <span>10h (Capstone)</span>
                  <span>180h (Sprint)</span>
                  <span>360h (Half-Mo)</span>
                  <span>720h (24/7)</span>
                </div>
              </div>

              {/* Instance Count Selector */}
              <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-5 sm:flex-row sm:items-center">
                <span className="font-mono text-[12px] tracking-[0.06em] text-[var(--text-primary)]">
                  CONCURRENT GPU INSTANCES
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {INSTANCE_OPTIONS.map((count) => {
                    const selected = instances === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setInstances(count)}
                        className={`cursor-pointer rounded-[4px] border px-3 py-1 font-mono text-[12px] tabular-nums transition-colors ${
                          selected
                            ? 'border-[#10B981] bg-[#10B981]/15 text-[var(--text-primary)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {count}x GPU
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Included Capabilities Checklist */}
            <div className="mt-7">
              <div className="oc-eyebrow text-[var(--text-muted)]">
                INCLUDED IN {tier.label.toUpperCase()}
              </div>
              <ul className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {tier.perks.map((perk) => (
                  <li
                    key={perk}
                    className="flex items-start gap-2 font-sans text-[13.5px] leading-snug text-[var(--text-secondary)]"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Live OpenMono Cost & Hardware Readout */}
          <div className="flex flex-col justify-between bg-[var(--bg-secondary)]/35 p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="flex items-center justify-between font-mono text-[12px] tracking-[0.06em] text-[var(--text-secondary)]">
                <span>ESTIMATED MONTHLY TOTAL</span>
                {volumeFactor < 1 && (
                  <span className="rounded-[3px] bg-[#10B981]/15 px-1.5 py-0.5 text-[10px] text-[#10B981]">
                    {Math.round((1 - volumeFactor) * 100)}% VOL DISCOUNT
                  </span>
                )}
              </div>

              {/* opencode.ai Display Value: OpenMono Regular 400, -0.03em, tabular-nums */}
              <div className="mt-3.5 flex items-baseline gap-2.5">
                <span className="oc-stat-value text-[44px] text-[var(--text-primary)] sm:text-[54px]">
                  ${estimatedMonthly.toLocaleString()}
                </span>
                <span className="font-mono text-[12px] text-[var(--text-muted)]">
                  / month est.
                </span>
              </div>

              <div className="mt-2 font-mono text-[12px] text-[var(--text-secondary)] tabular-nums">
                Base rate: ${(tier.hourlyRate * volumeFactor).toFixed(2)}/GPU-hr
                {tierKey === 'academic'
                  ? ' • Includes $50 .edu grant offset'
                  : ' • Includes $450 managed MLOps plane'}
              </div>

              {/* Dynamic OpenMono Hardware Specs Table */}
              <div className="mt-6 divide-y divide-[var(--border-subtle)] rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-[12.5px] tabular-nums">
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-[11px] tracking-[0.06em] text-[var(--text-muted)]">
                    ALLOCATED_VCPU
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {totalVcpu} Cores (AMD EPYC)
                  </span>
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-[11px] tracking-[0.06em] text-[var(--text-muted)]">
                    TOTAL_GPU_VRAM
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {totalVram} GB HBM3/HBM2e
                  </span>
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-[11px] tracking-[0.06em] text-[var(--text-muted)]">
                    NVME_SCRATCH_STORAGE
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {totalStorage >= 1000
                      ? `${(totalStorage / 1000).toFixed(1)} TB NVMe`
                      : `${totalStorage} GB NVMe`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="shrink-0 text-[11px] tracking-[0.06em] text-[var(--text-muted)]">
                    SUPPORT_SLA
                  </span>
                  <span className="truncate text-right text-[#10B981]">
                    {tierKey === 'academic' ? '99.9% + Mentor Hrs' : '99.99% + 24/7 SRE'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() =>
                  onOpenModal(tierKey === 'academic' ? 'sandbox' : 'review')
                }
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-[var(--btn-primary-bg)] px-4 font-sans text-[14px] font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)]"
              >
                <span>
                  {tierKey === 'academic'
                    ? 'Claim .EDU Sandbox Grant'
                    : 'Reserve Dedicated R&D Capacity'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-2.5 text-center font-mono text-[11px] text-[var(--text-muted)]">
                {tier.sla}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
