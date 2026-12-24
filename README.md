# Career-Prep // University Engineering Placement OS

A high-performance, developer-first placement readiness platform built for university engineering students—from **2nd-year DSA foundation** to **3rd/4th-year placement season**. Styled with an engineering-grade `OpenMono` + `Inter` monochrome aesthetic and seamless Dark/Light mode.

## Core Modules

1. **Placement Command Center (`2nd Yr • Prep` vs. `3rd/4th Yr • Heat`)**
   - Switch between 2nd-year company-wise coding preparation and 3rd/4th-year placement readiness telemetry.
2. **ATS Resume Checker, Side-by-Side Fixer & Company-Fit Matcher**
   - Upload `.pdf` / `.txt` resumes or paste raw resume text.
   - Scores 5 engineering ATS dimensions (`0–100`), flags passive verbs and unquantified project bullets, and provides 1-click side-by-side ATS engineering rewrites.
   - Maps a 5-axis skill radar, diagnoses strengths vs. gaps, and ranks campus companies by realistic selection fit (`% Match`, CGPA & branch cutoffs, and missing keywords).
3. **"Interview Tomorrow" Multi-Year Campus Company Vault**
   - Historical university hiring ledger (from `2025` back to each recruiter's first campus visit) covering **Atlassian, Amazon, Microsoft, NVIDIA, Razorpay, JP Morgan Chase, Infosys (SP & DSE), and TCS (Prime & Digital)**.
   - Year-by-year roles, CTC/base/stipend breakdowns, CGPA cutoffs, round structures, and actual questions asked.
4. **Company-Wise Coding Arena (LeetCode-Style)**
   - 12 real campus OA problems organized by recruiter and `Easy -> Medium -> Hard` progression gates.
   - Multi-language starter templates (`JavaScript`, `Python`, `C++`, `Java`) with live browser test-case execution and real-time Company Fit integration.

## Tech Stack

- **Frontend:** React 19 + Vite 6 + Tailwind CSS v4 + Lucide Icons
- **Typography:** Self-hosted `OpenMono` + `Inter`
- **Deployment:** Pre-configured for Vercel via `vercel.json`

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Vercel Hosting

```bash
npm run build
```

Import `yogeshkumar-22/Career-Prep` directly at [vercel.com/new](https://vercel.com/new) — Vercel automatically detects Vite and deploys using `vercel.json`.
