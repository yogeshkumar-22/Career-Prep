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
  RotateCcw,
  BookOpen,
  Printer,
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
  onOpenStudyPathForGap,
  onToast,
}) {
  const [showRawEditor, setShowRawEditor] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadedFilename, setUploadedFilename] = useState('aarav_sharma_cse.pdf');
  const fileInputRef = useRef(null);

  const buildCorrectedResumeString = () =>
    atsAnalysis.lineDiffs
      .map((item) =>
        acceptedLineIds.includes(item.id) && !item.isStrong
          ? item.improved
          : item.original
      )
      .join('\n');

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
    try {
      await navigator.clipboard.writeText(buildCorrectedResumeString());
    } catch {
      // ignore
    }
    onToast('Copied ATS-corrected resume to clipboard');
  };

  const handleDownloadCorrected = () => {
    const blob = new Blob([buildCorrectedResumeString()], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ats_optimized_resume.txt';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Downloaded ats_optimized_resume.txt');
  };

  const handlePrintAtsPdf = () => {
    onToast('Opening single-column ATS Print-to-PDF sheet...');
    setTimeout(() => window.print(), 120);
  };

  // Map a weakness string to a helpful study resource so there's zero dead end
  const getGapStudyAction = (weaknessText) => {
    const lower = weaknessText.toLowerCase();
    if (lower.includes('dsa')) {
      return { label: 'Practice DSA in Arena', type: 'arena' };
    }
    if (lower.includes('core cs') || lower.includes('dbms') || lower.includes('os')) {
      return { label: 'Read Sem 4/5 Core CS', type: 'sem-4' };
    }
    if (lower.includes('backend') || lower.includes('sql')) {
      return { label: 'Open SQL & Backend Docs', type: 'lang-sql' };
    }
    return null;
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      {/* Header & Upload Controls */}
      <section className="ed-card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">
              // ATS RESUME CHECKER &amp; COMPANY FIT
            </div>
            <h1 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">
              Side-by-Side ATS Resume Fixer &amp; Recruiter Fit Engine
            </h1>
            <p className="mt-2 max-w-2xl text-[14.5px] text-[var(--ed-text-secondary)]">
              Upload your resume PDF/TXT or paste your text. Rewrite passive project
              bullets side by side and discover which campus recruiters match your
              strengths right now.
            </p>
          </div>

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
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--ed-green)] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[var(--ed-green-hover)]"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Resume (.PDF / .TXT)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRawEditor((p) => !p)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
            >
              <FileText className="h-4 w-4 text-[var(--ed-green)]" />
              <span>{showRawEditor ? 'Hide Raw Editor' : 'Paste / Edit Text'}</span>
            </button>
          </div>
        </div>

        {/* Sample Profiles + Branch & CGPA */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[var(--ed-border)] pt-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)] uppercase">
              Sample Profile:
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
                className="cursor-pointer rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[12px] font-bold">
            <label className="flex items-center gap-2">
              <span className="text-[11px] text-[var(--ed-text-muted)]">BRANCH:</span>
              <select
                value={branch}
                onChange={(e) => onChangeBranch(e.target.value)}
                className="h-8 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-[11px] text-[var(--ed-text-muted)]">CGPA:</span>
              <input
                type="number"
                step="0.1"
                min="5.0"
                max="10.0"
                value={cgpa}
                onChange={(e) => onChangeCgpa(Number(e.target.value) || 0)}
                className="h-8 w-20 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 text-[var(--ed-text)] tabular-nums outline-none focus:border-[var(--ed-green)]"
              />
            </label>
          </div>
        </div>

        {uploadError && (
          <div className="mt-4 flex items-start gap-2.5 rounded-[6px] border border-amber-500/40 bg-amber-500/10 p-3 font-mono text-[12px] text-amber-600 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {showRawEditor && (
          <div className="mt-4 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-bold text-[var(--ed-text-secondary)]">
              <span>PASTE OR EDIT RESUME TEXT (START BULLETS WITH &quot;- &quot;)</span>
              <span className="text-[var(--ed-green)]">LIVE RE-SCAN ACTIVE</span>
            </div>
            <textarea
              rows={10}
              value={resumeText}
              onChange={(e) => {
                onChangeResumeText(e.target.value);
                onResetFixes();
              }}
              className="w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            />
          </div>
        )}
      </section>

      {/* Scoreboard & 5 Rubric Meters */}
      <section className="ed-card grid grid-cols-1 overflow-hidden lg:grid-cols-12">
        <div className="flex flex-col justify-between border-b border-[var(--ed-border)] bg-[var(--ed-subtle)] p-6 lg:col-span-4 lg:border-r lg:border-b-0">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="truncate text-[var(--ed-text-muted)]">
                FILE: {uploadedFilename}
              </span>
              <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-bold text-[var(--ed-green)]">
                ATS PARSER
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="ed-stat text-5xl text-[var(--ed-green)]">
                {liveScore}
              </span>
              <span className="font-mono text-[14px] font-bold text-[var(--ed-text-muted)]">
                / 100 ATS SCORE
              </span>
            </div>

            <div className="mt-1.5 font-mono text-[12px] text-[var(--ed-text-secondary)] tabular-nums">
              Original: {atsAnalysis.atsScoreBefore} → Max Potential:{' '}
              <strong className="text-[var(--ed-green)]">
                {atsAnalysis.projectedAfterFixes}
              </strong>{' '}
              ({fixedCount}/{weakBulletsTotal} fixed)
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAcceptAllFixes}
              disabled={fixedCount === weakBulletsTotal && weakBulletsTotal > 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] bg-[var(--ed-green)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-white hover:bg-[var(--ed-green-hover)] disabled:opacity-40"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>Fix All ({weakBulletsTotal})</span>
            </button>

            {fixedCount > 0 && (
              <button
                type="button"
                onClick={onResetFixes}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--ed-text-secondary)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyCorrected}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
            >
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCorrected}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
            >
              <Download className="h-3 w-3" />
              <span>.TXT</span>
            </button>

            <button
              type="button"
              onClick={handlePrintAtsPdf}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--ed-green)] hover:bg-[var(--ed-green)] hover:text-white"
            >
              <Printer className="h-3 w-3" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-5">
          {atsAnalysis.rubric.map((r) => {
            const pct = Math.round((r.score / r.max) * 100);
            const barFill =
              pct >= 75 ? 'bg-[var(--ed-green)]' : pct >= 45 ? 'bg-amber-400' : 'bg-rose-400';
            return (
              <div
                key={r.label}
                className="flex flex-col justify-between rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3.5"
              >
                <div className="font-mono text-[11px] font-bold leading-tight text-[var(--ed-text-secondary)]">
                  {r.label}
                </div>
                <div className="mt-3">
                  <div className="flex justify-between font-mono text-[12.5px] font-bold tabular-nums">
                    <span className="text-[var(--ed-text)]">
                      {r.score}/{r.max}
                    </span>
                    <span className="text-[var(--ed-text-muted)]">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--ed-border)]">
                    <div className={`h-full ${barFill}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Side-by-Side Diff */}
      <section className="ed-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ed-border)] bg-[var(--ed-subtle)] px-5 py-3">
          <span className="font-mono text-[12.5px] font-bold text-[var(--ed-text)]">
            SIDE-BY-SIDE ATS BULLET DIFF &amp; AUTO-REWRITER
          </span>
          <span className="font-mono text-[11.5px] text-[var(--ed-text-muted)]">
            Left: Uploaded Line • Right: Quantified Engineering Fix
          </span>
        </div>

        <div className="hidden grid-cols-12 border-b border-[var(--ed-border)] bg-[var(--ed-bg)] font-mono text-[11px] font-bold text-[var(--ed-text-muted)] md:grid">
          <div className="col-span-6 border-r border-[var(--ed-border)] px-5 py-2">
            BEFORE // ORIGINAL RESUME
          </div>
          <div className="col-span-6 px-5 py-2">
            AFTER // ATS-OPTIMIZED VERSION
          </div>
        </div>

        <div className="max-h-[460px] divide-y divide-[var(--ed-border)] overflow-y-auto">
          {atsAnalysis.lineDiffs.map((item) => {
            if (!item.original.trim()) return null;

            const isAccepted = acceptedLineIds.includes(item.id);
            const isHeader =
              !item.isBullet &&
              item.original.trim() === item.original.trim().toUpperCase() &&
              item.original.trim().length > 3;

            if (!item.isBullet) {
              return (
                <div
                  key={item.id}
                  className={`grid grid-cols-1 md:grid-cols-12 ${
                    isHeader ? 'bg-[var(--ed-subtle)]' : 'bg-[var(--ed-surface)]'
                  }`}
                >
                  <div className="px-5 py-2 font-mono text-[12px] font-bold text-[var(--ed-text)] md:col-span-6 md:border-r md:border-[var(--ed-border)]">
                    {item.original}
                  </div>
                  <div className="hidden px-5 py-2 font-mono text-[12px] font-bold text-[var(--ed-text)] md:col-span-6 md:block">
                    {item.original}
                  </div>
                </div>
              );
            }

            return (
              <div key={item.id} className="grid grid-cols-1 md:grid-cols-12">
                <div
                  className={`p-4 px-5 md:col-span-6 md:border-r md:border-[var(--ed-border)] ${
                    item.isStrong ? 'bg-[var(--ed-surface)]' : 'bg-rose-500/[0.04]'
                  }`}
                >
                  <div className="flex flex-wrap gap-1.5 pb-1.5">
                    {item.isStrong ? (
                      <span className="rounded bg-[var(--ed-green-soft)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--ed-green)]">
                        ATS STRONG
                      </span>
                    ) : (
                      item.issues.map((iss) => (
                        <span
                          key={iss}
                          className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400"
                        >
                          {iss}
                        </span>
                      ))
                    )}
                  </div>
                  <p className="text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                    {item.original}
                  </p>
                </div>

                <div
                  className={`flex flex-col justify-between p-4 px-5 md:col-span-6 ${
                    isAccepted ? 'bg-[var(--ed-green-soft)]' : 'bg-[var(--ed-surface)]'
                  }`}
                >
                  <p className="text-[13.5px] font-medium leading-relaxed text-[var(--ed-text)]">
                    {item.improved}
                  </p>
                  {!item.isStrong && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleAcceptLine(item.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-3 py-1 font-mono text-[11px] font-bold transition-colors ${
                          isAccepted
                            ? 'bg-[var(--ed-green)] text-white'
                            : 'border border-[var(--ed-green)] text-[var(--ed-green)] hover:bg-[var(--ed-green-soft)]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{isAccepted ? 'Applied ✓' : 'Apply ATS Fix'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SWOT + Ranked Company Fit with Direct Study Links */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="ed-card p-6 lg:col-span-5">
          <div className="ed-eyebrow text-[var(--ed-green)]">SWOT &amp; SKILL RADAR</div>
          <h2 className="mt-2 text-lg font-bold text-[var(--ed-text)]">
            Strengths &amp; Gaps ({branch} • {cgpa} CGPA)
          </h2>

          <div className="mt-4 space-y-3 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
            {[
              { key: 'dsa', label: 'DSA & Problem Solving' },
              { key: 'backend', label: 'Backend & Full-Stack' },
              { key: 'coreCs', label: 'Core CS (OS / DBMS / OOP)' },
              { key: 'projects', label: 'Project Impact & Metrics' },
              { key: 'systemDesign', label: 'System & API Design' },
            ].map((axis) => {
              const val = atsAnalysis.skillRadar[axis.key] || 0;
              return (
                <div key={axis.key}>
                  <div className="flex justify-between font-mono text-[11.5px] font-bold tabular-nums">
                    <span className="text-[var(--ed-text-secondary)]">{axis.label}</span>
                    <span className="text-[var(--ed-text)]">{val}/100</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[var(--ed-border)]">
                    <div
                      className="h-full bg-[var(--ed-green)] transition-all duration-300"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-green)]">
              <CheckCircle2 className="h-4 w-4" />
              <span>DETECTED STRENGTHS</span>
            </div>
            <ul className="mt-2 space-y-2">
              {atsAnalysis.strengths.map((s) => (
                <li
                  key={s}
                  className="rounded-[6px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-3 text-[13px] text-[var(--ed-text)]"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-1.5 font-mono text-[11.5px] font-bold text-amber-500">
              <AlertTriangle className="h-4 w-4" />
              <span>GAPS TO CLOSE (1-CLICK STUDY LINKS)</span>
            </div>
            <ul className="mt-2 space-y-2">
              {atsAnalysis.weaknesses.map((w) => {
                const studyLink = getGapStudyAction(w);
                return (
                  <li
                    key={w}
                    className="rounded-[6px] border border-amber-500/30 bg-amber-500/10 p-3 text-[13px] text-[var(--ed-text)]"
                  >
                    <div>{w}</div>
                    {studyLink && onOpenStudyPathForGap && (
                      <button
                        type="button"
                        onClick={() => onOpenStudyPathForGap(studyLink.type)}
                        className="mt-2 inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-bold text-[var(--ed-green)] hover:underline"
                      >
                        <BookOpen className="h-3 w-3" />
                        <span>{studyLink.label} →</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="ed-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">WHERE YOU ACTUALLY FIT</div>
              <h2 className="mt-2 text-lg font-bold text-[var(--ed-text)]">
                Ranked Campus Recruiters for Your Profile
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[var(--ed-text-muted)]">
              LIVE MATCH ENGINE
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {atsAnalysis.companyMatches.map((match, idx) => {
              const { company, fitScore, fitLabel, fitBand, missingKeywords } = match;
              return (
                <div
                  key={company.id}
                  className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="max-w-lg">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)] tabular-nums">
                          #{idx + 1}
                        </span>
                        <h3 className="text-[16px] font-bold text-[var(--ed-text)]">
                          {company.name}
                        </h3>
                        <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ed-green)] tabular-nums">
                          ₹{company.latestCtcLpa} LPA
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-snug text-[var(--ed-text-secondary)]">
                        {company.idealProfile}
                      </p>
                    </div>

                    <div className="text-right font-mono">
                      <div
                        className={`ed-stat text-2xl ${
                          fitBand === 'high'
                            ? 'text-[var(--ed-green)]'
                            : fitBand === 'medium'
                            ? 'text-[var(--ed-text)]'
                            : 'text-amber-500'
                        }`}
                      >
                        {fitScore}%
                      </div>
                      <div className="text-[10.5px] font-bold text-[var(--ed-text-muted)]">
                        {fitLabel}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ed-border)] pt-3">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                      {missingKeywords.length > 0 ? (
                        <>
                          <span className="text-[var(--ed-text-muted)]">Add:</span>
                          {missingKeywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded border border-[var(--ed-border)] bg-[var(--ed-surface)] px-1.5 py-0.5 text-[10.5px] text-[var(--ed-text-secondary)]"
                            >
                              +{kw}
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="font-bold text-[var(--ed-green)]">
                          All core stack keywords present
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPracticeCompanyInArena(company.id)}
                        className="cursor-pointer rounded-[5px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
                      >
                        Practice OAs
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCompanyInVault(company.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-[var(--ed-green)] px-3 py-1 font-mono text-[11px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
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
      </section>

      {/* Hidden Single-Column ATS Print-to-PDF Sheet */}
      <div className="ats-print-sheet" aria-hidden="true">
        {atsAnalysis.lineDiffs.map((item) => {
          const textLine =
            acceptedLineIds.includes(item.id) && !item.isStrong
              ? item.improved
              : item.original;
          if (!textLine.trim()) return <div key={item.id} style={{ height: '8px' }} />;
          const isHeading =
            !item.isBullet &&
            textLine.trim() === textLine.trim().toUpperCase() &&
            textLine.trim().length > 3;
          if (isHeading) {
            return (
              <div
                key={item.id}
                style={{
                  fontWeight: 700,
                  fontSize: '11.5pt',
                  borderBottom: '1px solid #222',
                  marginTop: '12px',
                  marginBottom: '4px',
                  paddingBottom: '2px',
                }}
              >
                {textLine}
              </div>
            );
          }
          return (
            <div key={item.id} style={{ marginBottom: '3px' }}>
              {textLine}
            </div>
          );
        })}
      </div>
    </div>
  );
}
