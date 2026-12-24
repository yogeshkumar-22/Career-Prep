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

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 space-y-7">
      {/* TOP UPLOAD & PROFILE CONTROL BOX */}
      <section className="nb-card-lg p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <span className="nb-sticker bg-[#A3E635]">
              MODULE 02 // 3RD &amp; 4TH YEAR PLACEMENT STUDIO
            </span>
            <h1 className="oc-h2 mt-3 text-[var(--nb-ink)]">
              ATS Resume Checker, Side-by-Side Fixer &amp; Company Fit.
            </h1>
            <p className="mt-2 max-w-2xl font-sans text-[15px] text-[var(--nb-muted)]">
              Upload your resume PDF/TXT or paste your text. Rewrite passive project
              bullets side by side and discover which campus recruiters match your
              strengths right now.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
              className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#A3E635] px-4 py-2.5 font-mono text-[12.5px] font-bold text-[#111111]"
            >
              <Upload className="h-4 w-4" />
              <span>UPLOAD RESUME (.PDF / .TXT)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRawEditor((p) => !p)}
              className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[var(--nb-card)] px-4 py-2.5 font-mono text-[12px] font-bold text-[var(--nb-ink)]"
            >
              <FileText className="h-4 w-4" />
              <span>{showRawEditor ? 'HIDE RAW EDITOR' : 'PASTE / EDIT TEXT'}</span>
            </button>
          </div>
        </div>

        {/* Sample Profiles + Branch & CGPA Selectors */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t-2 border-dashed border-[var(--nb-border)]/30 pt-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-[var(--nb-faint)] uppercase">
              TEST STUDENT PROFILE:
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
                className="nb-btn cursor-pointer bg-[var(--nb-subtle)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--nb-ink)] hover:bg-[#FDE047] hover:text-[#111111]"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[12px] font-bold">
            <label className="flex items-center gap-2">
              <span className="text-[11px] text-[var(--nb-muted)]">BRANCH:</span>
              <select
                value={branch}
                onChange={(e) => onChangeBranch(e.target.value)}
                className="border-2 border-[var(--nb-border)] bg-[var(--nb-card)] px-2.5 py-1 font-mono text-[12px] font-bold text-[var(--nb-ink)] outline-none"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-[11px] text-[var(--nb-muted)]">CGPA:</span>
              <input
                type="number"
                step="0.1"
                min="5.0"
                max="10.0"
                value={cgpa}
                onChange={(e) => onChangeCgpa(Number(e.target.value) || 0)}
                className="w-20 border-2 border-[var(--nb-border)] bg-[var(--nb-card)] px-2.5 py-1 font-mono text-[12px] font-bold text-[var(--nb-ink)] tabular-nums outline-none"
              />
            </label>
          </div>
        </div>

        {uploadError && (
          <div className="mt-4 flex items-start gap-2.5 border-2 border-[#111111] bg-[#FDE047] p-3 font-mono text-[12px] font-bold text-[#111111]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {showRawEditor && (
          <div className="mt-5 border-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-bold">
              <span>PASTE OR EDIT YOUR RESUME TEXT (START BULLETS WITH &quot;- &quot;)</span>
              <span className="nb-sticker bg-[#A3E635]">LIVE RE-SCAN</span>
            </div>
            <textarea
              rows={10}
              value={resumeText}
              onChange={(e) => {
                onChangeResumeText(e.target.value);
                onResetFixes();
              }}
              className="w-full border-2 border-[var(--nb-border)] bg-[var(--nb-card)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--nb-ink)] outline-none"
            />
          </div>
        )}
      </section>

      {/* ATS SCOREBOARD + 5 RUBRIC METERS */}
      <section className="nb-card grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col justify-between border-b-2 border-[var(--nb-border)] bg-[#111111] p-6 text-white lg:col-span-4 lg:border-r-2 lg:border-b-0">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="truncate text-neutral-400">FILE: {uploadedFilename}</span>
              <span className="bg-[#A3E635] px-1.5 py-0.5 font-bold text-[#111111]">
                ATS ENGINE
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="oc-stat-value text-[52px] text-[#A3E635]">
                {liveScore}
              </span>
              <span className="font-mono text-[14px] font-bold text-neutral-300">
                / 100 SCORE
              </span>
            </div>

            <div className="mt-1 font-mono text-[12px] text-neutral-300 tabular-nums">
              Before: {atsAnalysis.atsScoreBefore} → Max Potential:{' '}
              <strong className="text-[#FDE047]">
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
              className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-white bg-[#A3E635] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[#111111] disabled:opacity-40"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>FIX ALL ({weakBulletsTotal})</span>
            </button>

            {fixedCount > 0 && (
              <button
                type="button"
                onClick={onResetFixes}
                className="inline-flex cursor-pointer items-center gap-1 border-2 border-white/40 bg-transparent px-2.5 py-1.5 font-mono text-[11px] font-bold text-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>RESET</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyCorrected}
              className="inline-flex cursor-pointer items-center gap-1 border-2 border-white/40 bg-white/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-white hover:bg-white/20"
            >
              <Copy className="h-3 w-3" />
              <span>COPY</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCorrected}
              className="inline-flex cursor-pointer items-center gap-1 border-2 border-white/40 bg-white/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-white hover:bg-white/20"
            >
              <Download className="h-3 w-3" />
              <span>.TXT</span>
            </button>
          </div>
        </div>

        {/* 5 Rubric Sub-boxes */}
        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-5">
          {atsAnalysis.rubric.map((r) => {
            const pct = Math.round((r.score / r.max) * 100);
            const barFill =
              pct >= 75 ? 'bg-[#A3E635]' : pct >= 45 ? 'bg-[#FDE047]' : 'bg-[#FDA4AF]';
            return (
              <div
                key={r.label}
                className="flex flex-col justify-between border-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] p-3.5"
              >
                <div className="font-mono text-[11px] font-bold leading-tight text-[var(--nb-ink)]">
                  {r.label}
                </div>
                <div className="mt-3">
                  <div className="flex justify-between font-mono text-[12.5px] font-bold tabular-nums">
                    <span>
                      {r.score}/{r.max}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-3 w-full border-2 border-[#111111] bg-white">
                    <div className={`h-full ${barFill}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SIDE-BY-SIDE RESUME BULLET CORRECTOR */}
      <section className="nb-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--nb-border)] bg-[#FDE047] px-5 py-3 text-[#111111]">
          <span className="font-mono text-[13px] font-bold">
            SIDE-BY-SIDE ATS BULLET DIFF &amp; AUTO-REWRITER
          </span>
          <span className="font-mono text-[11.5px] font-bold">
            LEFT: UPLOADED LINE • RIGHT: QUANTIFIED ENGINEERING FIX
          </span>
        </div>

        <div className="hidden grid-cols-12 border-b-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] font-mono text-[11px] font-bold md:grid">
          <div className="col-span-6 border-r-2 border-[var(--nb-border)] px-5 py-2">
            BEFORE // ORIGINAL RESUME
          </div>
          <div className="col-span-6 px-5 py-2">
            AFTER // AI-CORRECTED ATS VERSION
          </div>
        </div>

        <div className="max-h-[480px] divide-y-2 divide-[var(--nb-border)] overflow-y-auto">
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
                    isHeader ? 'bg-[var(--nb-subtle)]' : 'bg-[var(--nb-card)]'
                  }`}
                >
                  <div className="px-5 py-2 font-mono text-[12px] font-bold md:col-span-6 md:border-r-2 md:border-[var(--nb-border)]">
                    {item.original}
                  </div>
                  <div className="hidden px-5 py-2 font-mono text-[12px] font-bold md:col-span-6 md:block">
                    {item.original}
                  </div>
                </div>
              );
            }

            return (
              <div key={item.id} className="grid grid-cols-1 md:grid-cols-12">
                {/* Left Original */}
                <div
                  className={`p-4 px-5 md:col-span-6 md:border-r-2 md:border-[var(--nb-border)] ${
                    item.isStrong ? 'bg-[var(--nb-card)]' : 'bg-[#FDA4AF]/20'
                  }`}
                >
                  <div className="flex flex-wrap gap-1.5 pb-1.5">
                    {item.isStrong ? (
                      <span className="nb-sticker bg-[#A3E635]">ATS STRONG</span>
                    ) : (
                      item.issues.map((iss) => (
                        <span key={iss} className="nb-sticker bg-[#FDA4AF]">
                          {iss}
                        </span>
                      ))
                    )}
                  </div>
                  <p className="font-sans text-[13.5px] leading-relaxed text-[var(--nb-muted)]">
                    {item.original}
                  </p>
                </div>

                {/* Right Corrected */}
                <div
                  className={`flex flex-col justify-between p-4 px-5 md:col-span-6 ${
                    isAccepted ? 'bg-[#A3E635]/25' : 'bg-[var(--nb-card)]'
                  }`}
                >
                  <p className="font-sans text-[13.5px] font-medium leading-relaxed text-[var(--nb-ink)]">
                    {item.improved}
                  </p>
                  {!item.isStrong && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleAcceptLine(item.id)}
                        className={`nb-btn inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 font-mono text-[11px] font-bold ${
                          isAccepted
                            ? 'bg-[#111111] text-[#A3E635]'
                            : 'bg-[#A3E635] text-[#111111]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{isAccepted ? 'APPLIED ✓' : 'APPLY ATS FIX'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SWOT DIAGNOSTIC + RANKED COMPANY FIT BOARDING PASSES */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 5 Cols: Skill Radar + Strengths & Weaknesses */}
        <div className="nb-card p-6 lg:col-span-5">
          <span className="nb-sticker bg-[#7DD3FC]">SWOT &amp; SKILL RADAR</span>
          <h2 className="oc-h3 mt-3 text-[var(--nb-ink)]">
            Strengths &amp; Gaps ({branch} • {cgpa} CGPA)
          </h2>

          <div className="mt-5 space-y-3 border-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] p-4">
            {[
              { key: 'dsa', label: 'DSA & Problem Solving', fill: 'bg-[#A3E635]' },
              { key: 'backend', label: 'Backend & Full-Stack', fill: 'bg-[#7DD3FC]' },
              { key: 'coreCs', label: 'Core CS (OS / DBMS / OOP)', fill: 'bg-[#FDE047]' },
              { key: 'projects', label: 'Project Impact & Metrics', fill: 'bg-[#C4B5FD]' },
              { key: 'systemDesign', label: 'System & API Design', fill: 'bg-[#FDA4AF]' },
            ].map((axis) => {
              const val = atsAnalysis.skillRadar[axis.key] || 0;
              return (
                <div key={axis.key}>
                  <div className="flex justify-between font-mono text-[11.5px] font-bold tabular-nums">
                    <span>{axis.label}</span>
                    <span>{val}/100</span>
                  </div>
                  <div className="mt-1 h-3 w-full border-2 border-[#111111] bg-white">
                    <div
                      className={`h-full ${axis.fill} transition-all duration-300`}
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-1.5 font-mono text-[12px] font-bold">
              <CheckCircle2 className="h-4 w-4 text-[#059669]" />
              <span>YOUR DETECTED STRENGTHS</span>
            </div>
            <ul className="mt-2.5 space-y-2">
              {atsAnalysis.strengths.map((s) => (
                <li
                  key={s}
                  className="border-2 border-[#111111] bg-[#A3E635]/30 p-3 font-sans text-[13px] font-medium text-[var(--nb-ink)]"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-1.5 font-mono text-[12px] font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>GAPS TO FIX BEFORE DRIVES</span>
            </div>
            <ul className="mt-2.5 space-y-2">
              {atsAnalysis.weaknesses.map((w) => (
                <li
                  key={w}
                  className="border-2 border-[#111111] bg-[#FDE047]/40 p-3 font-sans text-[13px] font-medium text-[var(--nb-ink)]"
                >
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right 7 Cols: Where You Actually Fit — Ranked Company Cards */}
        <div className="nb-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="nb-sticker bg-[#FDE047]">WHERE YOU ACTUALLY FIT</span>
              <h2 className="oc-h3 mt-3 text-[var(--nb-ink)]">
                Ranked Campus Recruiters for Your Profile
              </h2>
            </div>
            <span className="font-mono text-[11px] font-bold text-[var(--nb-faint)]">
              LIVE MATCH ENGINE
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {atsAnalysis.companyMatches.map((match, idx) => {
              const { company, fitScore, fitLabel, fitBand, missingKeywords } = match;
              const badgeColor =
                fitBand === 'high'
                  ? 'bg-[#A3E635]'
                  : fitBand === 'medium'
                  ? 'bg-[#FDE047]'
                  : 'bg-[#FDA4AF]';

              return (
                <div
                  key={company.id}
                  className="border-2 border-[var(--nb-border)] bg-[var(--nb-card)] p-4 shadow-[3px_3px_0px_var(--nb-shadow)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="max-w-lg">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border-2 border-[#111111] bg-[#111111] px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums">
                          #{idx + 1}
                        </span>
                        <h3 className="font-mono text-[16px] font-bold text-[var(--nb-ink)]">
                          {company.name}
                        </h3>
                        <span className="nb-sticker bg-[#7DD3FC]">
                          ₹{company.latestCtcLpa} LPA
                        </span>
                      </div>
                      <p className="mt-2 font-sans text-[13px] leading-snug text-[var(--nb-muted)]">
                        {company.idealProfile}
                      </p>
                    </div>

                    <div
                      className={`border-2 border-[#111111] px-3 py-1.5 text-right font-mono text-[#111111] ${badgeColor}`}
                    >
                      <div className="text-[22px] font-bold leading-none tabular-nums">
                        {fitScore}%
                      </div>
                      <div className="mt-0.5 text-[10px] font-bold uppercase">
                        {fitLabel}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[var(--nb-border)]/25 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-bold">
                      {missingKeywords.length > 0 ? (
                        <>
                          <span className="text-[var(--nb-faint)]">ADD KEYWORDS:</span>
                          {missingKeywords.map((kw) => (
                            <span
                              key={kw}
                              className="border border-[var(--nb-border)] bg-[var(--nb-subtle)] px-1.5 py-0.5 text-[10.5px]"
                            >
                              +{kw}
                            </span>
                          ))}
                        </>
                      ) : (
                        <span className="nb-sticker bg-[#A3E635]">
                          ALL CORE STACK KEYWORDS PRESENT
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPracticeCompanyInArena(company.id)}
                        className="nb-btn cursor-pointer bg-[var(--nb-card)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--nb-ink)]"
                      >
                        PRACTICE OAS
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCompanyInVault(company.id)}
                        className="nb-btn inline-flex cursor-pointer items-center gap-1 bg-[#111111] px-3 py-1 font-mono text-[11px] font-bold text-[#A3E635]"
                      >
                        <span>PAST YEARS &amp; QS</span>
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
    </div>
  );
}
