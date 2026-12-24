import React, { useState, useRef } from 'react';
import {
  Upload,
  Check,
  Wand2,
  Download,
  Copy,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  FileText,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { SAMPLE_RESUMES } from '../../data/placementData';
import { extractTextFromUploadedFile } from '../../utils/atsEngine';

const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];

export default function AtsAndFitStudio({
  resumeText,
  onChangeResumeText,
  cgpa,
  onChangeCgpa,
  branch,
  onChangeBranch,
  atsAnalysis,
  acceptedLineIds,
  onToggleAcceptLine,
  onAcceptAllFixes,
  onResetFixes,
  onOpenCompanyInVault,
  onPracticeCompanyInArena,
  onToast,
}) {
  const [showRawEditor, setShowRawEditor] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadedFilename, setUploadedFilename] = useState('aarav_sharma_resume.pdf');
  const fileInputRef = useRef(null);

  // Build final corrected resume text incorporating accepted line fixes
  const buildCorrectedResumeString = () => {
    return atsAnalysis.lineDiffs
      .map((item) =>
        acceptedLineIds.includes(item.id) && !item.isStrong
          ? item.improved
          : item.original
      )
      .join('\n');
  };

  const weakBulletsTotal = atsAnalysis.lineDiffs.filter(
    (l) => l.isBullet && !l.isStrong
  ).length;
  const fixedCount = atsAnalysis.lineDiffs.filter(
    (l) => l.isBullet && !l.isStrong && acceptedLineIds.includes(l.id)
  ).length;

  const liveScore =
    weakBulletsTotal === 0
      ? atsAnalysis.atsScoreBefore
      : Math.round(
          atsAnalysis.atsScoreBefore +
            (fixedCount / weakBulletsTotal) *
              (atsAnalysis.projectedAfterFixes - atsAnalysis.atsScoreBefore)
        );

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadedFilename(file.name);
    try {
      const extracted = await extractTextFromUploadedFile(file);
      onChangeResumeText(extracted);
      onResetFixes();
      onToast(`Parsed ${file.name} — ATS scan & company fit updated`);
    } catch (err) {
      setUploadError(err.message);
      setShowRawEditor(true);
    }
  };

  const handleCopyCorrected = async () => {
    const finalStr = buildCorrectedResumeString();
    try {
      await navigator.clipboard.writeText(finalStr);
    } catch {
      // ignore
    }
    onToast('Copied ATS-corrected resume to clipboard');
  };

  const handleDownloadCorrected = () => {
    const finalStr = buildCorrectedResumeString();
    const blob = new Blob([finalStr], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ats_optimized_resume.txt';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Downloaded ats_optimized_resume.txt');
  };

  return (
    <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        {/* Header & Upload Controls */}
        <div className="border-b border-[var(--border-subtle)] px-4 py-8 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="oc-eyebrow text-[var(--accent)]">
                // MODULE 02 • 3RD / 4TH YEAR PLACEMENT STUDIO
              </div>
              <h1 className="oc-h2 mt-3 text-[var(--text-primary)]">
                ATS Resume Checker, Side-by-Side Fixer &amp; Company Fit.
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-[14.5px] text-[var(--text-secondary)]">
                Upload or paste your resume to auto-rewrite weak bullets side by side,
                measure your ATS score in real time, and see which campus companies match
                your exact strengths and CGPA.
              </p>
            </div>

            {/* Upload + Raw Paste Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[4px] bg-[var(--btn-primary-bg)] px-4 font-sans text-[13px] font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Resume (.PDF / .TXT)</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRawEditor((p) => !p)}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3.5 font-mono text-[12px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{showRawEditor ? 'Hide Raw Editor' : 'Paste / Edit Text'}</span>
              </button>
            </div>
          </div>

          {/* Sample Student Profiles + Branch & CGPA Bar */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[var(--border-subtle)] pt-5 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] uppercase">
                TRY SAMPLE PROFILE:
              </span>
              {SAMPLE_RESUMES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    onChangeResumeText(sample.text);
                    onChangeCgpa(sample.cgpa);
                    onChangeBranch(sample.branch);
                    setUploadedFilename(`${sample.id}.pdf`);
                    onResetFixes();
                    setUploadError(null);
                    onToast(`Loaded sample: ${sample.label}`);
                  }}
                  className="cursor-pointer rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11.5px] text-[var(--text-secondary)] transition-colors hover:border-[#10B981] hover:text-[var(--text-primary)]"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {/* Academic Branch & CGPA Inputs for Company Cutoff Matching */}
            <div className="flex flex-wrap items-center gap-3 font-mono text-[12px]">
              <label className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">BRANCH:</span>
                <select
                  value={branch}
                  onChange={(e) => onChangeBranch(e.target.value)}
                  className="h-8 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2.5 font-mono text-[12px] text-[var(--text-primary)] outline-none focus:border-[#10B981]"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">CGPA:</span>
                <input
                  type="number"
                  step="0.1"
                  min="5.0"
                  max="10.0"
                  value={cgpa}
                  onChange={(e) => onChangeCgpa(Number(e.target.value) || 0)}
                  className="h-8 w-20 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2.5 font-mono text-[12px] text-[var(--text-primary)] tabular-nums outline-none focus:border-[#10B981]"
                />
              </label>
            </div>
          </div>

          {uploadError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-[4px] border border-amber-500/40 bg-amber-500/10 p-3 font-mono text-[12px] text-amber-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Optional Paste / Raw Resume Textarea */}
          {showRawEditor && (
            <div className="mt-4 rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-4">
              <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[var(--text-secondary)]">
                <span>PASTE OR EDIT YOUR RESUME TEXT (START PROJECT BULLETS WITH &quot;- &quot;)</span>
                <span className="text-[var(--accent)]">LIVE RE-PARSING ACTIVE</span>
              </div>
              <textarea
                rows={10}
                value={resumeText}
                onChange={(e) => {
                  onChangeResumeText(e.target.value);
                  onResetFixes();
                }}
                placeholder="Paste your full resume text here..."
                className="w-full rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--text-primary)] outline-none focus:border-[#10B981]"
              />
            </div>
          )}
        </div>

        {/* ATS Score & Rubric Breakdown Strip */}
        <div className="grid grid-cols-1 border-b border-[var(--border-subtle)] lg:grid-cols-12">
          {/* Score Readout */}
          <div className="flex flex-col justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 p-6 lg:col-span-4 lg:border-r lg:border-b-0">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)]">
                <span>ACTIVE FILE: {uploadedFilename}</span>
                <span className="text-[#10B981]">ATS PARSER v2</span>
              </div>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="oc-stat-value text-[48px] text-[var(--text-primary)]">
                  {liveScore}
                </span>
                <span className="font-mono text-[14px] text-[var(--text-muted)]">
                  / 100 ATS SCORE
                </span>
              </div>

              <div className="mt-2 font-mono text-[12px] text-[var(--text-secondary)] tabular-nums">
                Original: {atsAnalysis.atsScoreBefore}/100 -&gt; Potential:{' '}
                <span className="text-[#10B981]">
                  {atsAnalysis.projectedAfterFixes}/100
                </span>{' '}
                ({fixedCount}/{weakBulletsTotal} fixes applied)
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onAcceptAllFixes}
                disabled={fixedCount === weakBulletsTotal && weakBulletsTotal > 0}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[4px] bg-[#10B981] px-3 font-mono text-[11.5px] font-bold text-[#0A0A0A] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>Accept All {weakBulletsTotal} Fixes</span>
              </button>

              {fixedCount > 0 && (
                <button
                  type="button"
                  onClick={onResetFixes}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyCorrected}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 font-mono text-[11.5px] text-[var(--text-primary)] hover:border-[#10B981]"
              >
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCorrected}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 font-mono text-[11.5px] text-[var(--text-primary)] hover:border-[#10B981]"
              >
                <Download className="h-3 w-3" />
                <span>Export .TXT</span>
              </button>
            </div>
          </div>

          {/* 5-Criterion Rubric Bars */}
          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-5">
            {atsAnalysis.rubric.map((r) => {
              const pct = Math.round((r.score / r.max) * 100);
              return (
                <div
                  key={r.label}
                  className="flex flex-col justify-between rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                >
                  <div className="font-mono text-[10.5px] leading-snug text-[var(--text-secondary)]">
                    {r.label}
                  </div>
                  <div className="mt-3">
                    <div className="flex items-baseline justify-between font-mono text-[13px] tabular-nums">
                      <span className="text-[var(--text-primary)]">
                        {r.score}/{r.max}
                      </span>
                      <span
                        className={
                          pct >= 75
                            ? 'text-[#10B981]'
                            : pct >= 45
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }
                      >
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-[1px] bg-[var(--bg-secondary)]">
                      <div
                        className={`h-full transition-all ${
                          pct >= 75
                            ? 'bg-[#10B981]'
                            : pct >= 45
                            ? 'bg-amber-400'
                            : 'bg-rose-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PART 1: SIDE-BY-SIDE RESUME DIFF & AUTO-CORRECTOR */}
        <div className="border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 px-6 py-3">
            <div className="flex items-center gap-2 font-mono text-[12px] text-[var(--text-primary)]">
              <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
              <span>SIDE-BY-SIDE ATS BULLET CORRECTOR</span>
            </div>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Left: Your Original Resume • Right: Quantified ATS Engineering Rewrite
            </span>
          </div>

          {/* Column Headers on Desktop */}
          <div className="hidden grid-cols-12 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/30 font-mono text-[11px] tracking-[0.08em] text-[var(--text-muted)] md:grid">
            <div className="col-span-6 border-r border-[var(--border-subtle)] px-6 py-2">
              ORIGINAL RESUME LINE
            </div>
            <div className="col-span-6 px-6 py-2">
              CORRECTED ATS-READY VERSION
            </div>
          </div>

          <div className="max-h-[480px] divide-y divide-[var(--border-subtle)] overflow-y-auto">
            {atsAnalysis.lineDiffs.map((item) => {
              if (!item.original.trim()) return null;

              const isAccepted = acceptedLineIds.includes(item.id);
              const isSectionHeader =
                !item.isBullet &&
                item.original.trim() === item.original.trim().toUpperCase() &&
                item.original.trim().length > 3;

              if (!item.isBullet) {
                return (
                  <div
                    key={item.id}
                    className={`grid grid-cols-1 md:grid-cols-12 ${
                      isSectionHeader ? 'bg-[var(--bg-secondary)]/45' : ''
                    }`}
                  >
                    <div className="px-6 py-2 font-mono text-[12px] text-[var(--text-secondary)] md:col-span-6 md:border-r md:border-[var(--border-subtle)]">
                      <span
                        className={
                          isSectionHeader
                            ? 'tracking-[0.08em] text-[var(--accent)]'
                            : 'text-[var(--text-primary)]'
                        }
                      >
                        {item.original}
                      </span>
                    </div>
                    <div className="hidden px-6 py-2 font-mono text-[12px] text-[var(--text-secondary)] md:col-span-6 md:block">
                      <span
                        className={
                          isSectionHeader
                            ? 'tracking-[0.08em] text-[var(--accent)]'
                            : 'text-[var(--text-primary)]'
                        }
                      >
                        {item.original}
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-12"
                >
                  {/* Left: Original Bullet */}
                  <div
                    className={`p-4 px-6 md:col-span-6 md:border-r md:border-[var(--border-subtle)] ${
                      item.isStrong
                        ? 'bg-[var(--bg-primary)]'
                        : 'bg-rose-500/[0.04]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5 pb-1.5">
                      {item.isStrong ? (
                        <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#10B981]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#10B981]">
                          <Check className="h-2.5 w-2.5" />
                          ATS_STRONG
                        </span>
                      ) : (
                        item.issues.map((iss) => (
                          <span
                            key={iss}
                            className="rounded-[3px] border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-400"
                          >
                            {iss}
                          </span>
                        ))
                      )}
                    </div>
                    <p className="font-sans text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                      {item.original}
                    </p>
                  </div>

                  {/* Right: Corrected ATS Bullet */}
                  <div
                    className={`flex flex-col justify-between p-4 px-6 md:col-span-6 ${
                      item.isStrong
                        ? 'bg-[var(--bg-primary)]'
                        : isAccepted
                        ? 'bg-[#10B981]/[0.08]'
                        : 'bg-[var(--bg-secondary)]/35'
                    }`}
                  >
                    <p className="font-sans text-[13.5px] leading-relaxed text-[var(--text-primary)]">
                      {item.improved}
                    </p>

                    {!item.isStrong && (
                      <div className="mt-2.5 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => onToggleAcceptLine(item.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                            isAccepted
                              ? 'border-[#10B981] bg-[#10B981] font-bold text-[#0A0A0A]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[#10B981]'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          <span>{isAccepted ? 'Fix Applied' : 'Accept ATS Fix'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PART 2: STRENGTHS, WEAKNESSES & COMPANY FIT ("WHERE YOU ACTUALLY FIT") */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Strengths, Weaknesses & 5-Axis Skill Radar */}
          <div className="border-b border-[var(--border-subtle)] p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0">
            <div className="oc-eyebrow text-[var(--accent)]">
              // SWOT DIAGNOSTIC &amp; SKILL RADAR
            </div>
            <h2 className="oc-h3 mt-2.5 text-[var(--text-primary)]">
              Your Strengths &amp; Placement Gaps
            </h2>
            <p className="mt-1.5 font-sans text-[13.5px] text-[var(--text-secondary)]">
              Calculated live from your resume keywords, quantified projects, CGPA (
              {cgpa}), and Coding Arena solved problems.
            </p>

            {/* 5-Axis Skill Bars */}
            <div className="mt-5 space-y-3 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
              {[
                { key: 'dsa', label: 'DSA & Problem Solving' },
                { key: 'backend', label: 'Backend / Full-Stack Engineering' },
                { key: 'coreCs', label: 'Core CS (OS / DBMS / OOP)' },
                { key: 'projects', label: 'Project Depth & Metrics' },
                { key: 'systemDesign', label: 'System & API Design' },
              ].map((axis) => {
                const val = atsAnalysis.skillRadar[axis.key] || 0;
                return (
                  <div key={axis.key}>
                    <div className="flex justify-between font-mono text-[11.5px] tabular-nums">
                      <span className="text-[var(--text-secondary)]">{axis.label}</span>
                      <span className="text-[var(--text-primary)]">{val}/100</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-[1px] bg-[var(--bg-secondary)]">
                      <div
                        className="h-full bg-[#10B981] transition-all duration-300"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Strengths Box */}
            <div className="mt-6">
              <div className="flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.06em] text-[#10B981]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>CORE STRENGTHS DETECTED</span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {atsAnalysis.strengths.map((s) => (
                  <li
                    key={s}
                    className="rounded-[4px] border border-[#10B981]/25 bg-[#10B981]/[0.06] p-2.5 font-sans text-[13px] leading-snug text-[var(--text-primary)]"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses Box */}
            <div className="mt-5">
              <div className="flex items-center gap-1.5 font-mono text-[11.5px] tracking-[0.06em] text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>GAPS HOLDING BACK HIGHER TIERS</span>
              </div>
              <ul className="mt-2.5 space-y-2">
                {atsAnalysis.weaknesses.map((w) => (
                  <li
                    key={w}
                    className="rounded-[4px] border border-amber-500/25 bg-amber-500/[0.06] p-2.5 font-sans text-[13px] leading-snug text-[var(--text-secondary)]"
                  >
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Ranked Campus Company Fit Cards */}
          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="oc-eyebrow text-[var(--accent)]">
                  // WHERE YOU ACTUALLY FIT
                </div>
                <h2 className="oc-h3 mt-2.5 text-[var(--text-primary)]">
                  Ranked Campus Recruiter Matches ({branch} • {cgpa} CGPA)
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Sorted by realistic selection probability
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {atsAnalysis.companyMatches.map((match, idx) => {
                const { company, fitScore, fitLabel, fitBand, missingKeywords } = match;
                return (
                  <div
                    key={company.id}
                    className="rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                            #{idx + 1}
                          </span>
                          <h3 className="font-mono text-[16px] text-[var(--text-primary)]">
                            {company.name}
                          </h3>
                          <span className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                            {company.tier}
                          </span>
                          <span className="font-mono text-[12px] text-[var(--accent)] tabular-nums">
                            ₹{company.latestCtcLpa} LPA
                          </span>
                        </div>

                        <p className="mt-1.5 font-sans text-[13px] leading-snug text-[var(--text-secondary)]">
                          {company.idealProfile}
                        </p>
                      </div>

                      {/* Fit Score Pill */}
                      <div className="text-right">
                        <div
                          className={`oc-stat-value text-[26px] ${
                            fitBand === 'high'
                              ? 'text-[#10B981]'
                              : fitBand === 'medium'
                              ? 'text-[var(--text-primary)]'
                              : 'text-amber-400'
                          }`}
                        >
                          {fitScore}%
                        </div>
                        <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                          {fitLabel}
                        </div>
                      </div>
                    </div>

                    {/* Missing Keywords & Direct Action Links */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                        {missingKeywords.length > 0 ? (
                          <>
                            <span className="text-[var(--text-muted)]">
                              Add to boost fit:
                            </span>
                            {missingKeywords.map((kw) => (
                              <span
                                key={kw}
                                className="rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[10.5px] text-[var(--text-secondary)]"
                              >
                                +{kw}
                              </span>
                            ))}
                          </>
                        ) : (
                          <span className="text-[#10B981]">
                            All primary stack keywords detected
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onPracticeCompanyInArena(company.id)}
                          className="cursor-pointer rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)] transition-colors hover:border-[#10B981]"
                        >
                          Practice OAs
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenCompanyInVault(company.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-[var(--btn-primary-bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)]"
                        >
                          <span>Past Years &amp; Qs</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
