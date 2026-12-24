import React, { useState } from 'react';
import { X, Terminal, CheckCircle2, ArrowRight } from 'lucide-react';

export default function QuickDeployModal({ mode, onClose, onSubmittedToast }) {
  const [email, setEmail] = useState('');
  const [gpuChoice, setGpuChoice] = useState('a100-80gb');
  const [submitted, setSubmitted] = useState(false);

  if (!mode) return null;

  const isSandbox = mode === 'sandbox';

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    onSubmittedToast(
      isSandbox
        ? `Provisioning token dispatched to ${email || 'your terminal'}`
        : `Architecture review request logged for ${email || 'your team'}`
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-3">
          <div className="flex items-center gap-2 font-mono text-[12px] tracking-[0.06em]">
            <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
            <span>
              {isSandbox
                ? 'DEPLOY // STUDENT_OR_LAB_SANDBOX'
                : 'SCHEDULE // R&D_ARCHITECTURE_REVIEW'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-[3px] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="py-4 text-left">
              <div className="inline-flex items-center gap-2 font-mono text-[12px] tracking-[0.06em] text-[#10B981]">
                <CheckCircle2 className="h-4 w-4" />
                <span>REQUEST_CONFIRMED</span>
              </div>
              <h3 className="oc-h3 mt-2.5">
                {isSandbox
                  ? 'Sandbox token ready for initialization.'
                  : 'Systems engineer assigned to your review.'}
              </h3>
              <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {isSandbox
                  ? 'Check your inbox for your SSH certificate and $50 .edu budget-capped workspace credentials.'
                  : 'An AI infrastructure architect will follow up within 4 business hours with topology recommendations.'}
              </p>
              <div className="mt-4 rounded-[4px] border border-[#262626] bg-[#0C0C0C] p-3 font-mono text-[12px] text-[#10B981]">
                $ npx create-ai-env --gpu={gpuChoice} --auth=token_verified
              </div>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 h-9 w-full cursor-pointer rounded-[4px] bg-[var(--btn-primary-bg)] font-sans text-[13px] font-medium text-[var(--btn-primary-fg)]"
              >
                Return to Console
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h3 className="oc-h3">
                  {isSandbox
                    ? 'Launch isolated GPU environment'
                    : 'Book an AI Infrastructure Review'}
                </h3>
                <p className="mt-1.5 font-sans text-[13.5px] text-[var(--text-secondary)]">
                  {isSandbox
                    ? 'Use a .edu address for instant $50 academic grant credit and zero-overrun spend caps.'
                    : 'Discuss distributed training, LLM evaluation pipelines, or production vLLM SLAs with our engineers.'}
                </p>
              </div>

              <div>
                <label className="block font-mono text-[11px] tracking-[0.08em] text-[var(--text-secondary)]">
                  WORK OR .EDU EMAIL
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isSandbox ? 'researcher@university.edu' : 'lead@ailab.org'}
                  className="mt-1.5 h-9 w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 font-mono text-[12.5px] text-[var(--text-primary)] outline-none focus:border-[#10B981]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] tracking-[0.08em] text-[var(--text-secondary)]">
                  {isSandbox ? 'TARGET ACCELERATOR PROFILE' : 'PRIMARY WORKLOAD SCOPE'}
                </label>
                <select
                  value={gpuChoice}
                  onChange={(e) => setGpuChoice(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 font-mono text-[12.5px] text-[var(--text-primary)] outline-none focus:border-[#10B981]"
                >
                  {isSandbox ? (
                    <>
                      <option value="a100-80gb">1x NVIDIA A100 (80GB) — PyTorch 2.5</option>
                      <option value="l40s-48gb">1x NVIDIA L40S (48GB) — Vision / Fine-Tune</option>
                      <option value="h100-sxm">4x NVIDIA H100 (80GB) — Lab Cluster</option>
                    </>
                  ) : (
                    <>
                      <option value="distributed-rd">Multi-Node Distributed Training &amp; Evals</option>
                      <option value="prod-inference">Production vLLM / TensorRT-LLM Ops</option>
                      <option value="campus-department">University Department Cloud Cohort</option>
                    </>
                  )}
                </select>
              </div>

              <button
                type="submit"
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-[var(--btn-primary-bg)] font-sans text-[13.5px] font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)]"
              >
                <span>
                  {isSandbox ? 'Initialize Sandbox Environment' : 'Confirm Architecture Session'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
