import { CAMPUS_COMPANIES, CODING_PROBLEMS } from '../data/placementData';

const WEAK_VERB_PATTERNS = [
  { regex: /^([-•*]\s*)(worked on building|worked on creating|worked on developing|worked on)\s+/i, verb: 'Engineered ' },
  { regex: /^([-•*]\s*)(helped in making|helped in|helped to|assisted in)\s+/i, verb: 'Accelerated ' },
  { regex: /^([-•*]\s*)(made a|made an|created a|did)\s+/i, verb: 'Architected a ' },
  { regex: /^([-•*]\s*)(used\s+[a-z0-9.#+]+\s+(database\s+)?(for|to))\s+/i, verb: 'Designed indexed data layer to ' },
  { regex: /^([-•*]\s*)(responsible for handling|responsible for)\s+/i, verb: 'Orchestrated ' },
  { regex: /^([-•*]\s*)(built a|wrote queries for)\s+/i, verb: 'Implemented ' },
  { regex: /^([-•*]\s*)(participated in)\s+/i, verb: 'Competed and prototyped solution in ' },
];

const STRONG_VERBS = [
  'engineered', 'architected', 'optimized', 'designed', 'implemented',
  'automated', 'deployed', 'reduced', 'accelerated', 'orchestrated',
  'scaled', 'spearheaded', 'developed', 'constructed', 'refactored',
];

const SKILL_BUCKETS = {
  dsa: ['dsa', 'leetcode', 'data structures', 'algorithms', 'codeforces', 'geeksforgeeks', 'hackwithinfy', 'graphs', 'dp', 'trees'],
  backend: ['node.js', 'express', 'spring', 'go', 'golang', 'django', 'fastapi', 'rest', 'api', 'graphql', 'socket.io', 'redis', 'kafka', 'postgresql', 'mysql', 'mongodb', 'docker', 'kubernetes', 'aws', 'jwt'],
  frontend: ['react', 'typescript', 'javascript', 'next.js', 'tailwind', 'html', 'css'],
  coreCs: ['operating systems', 'os', 'dbms', 'sql', 'computer networks', 'oop', 'c++', 'c', 'java', 'linux', 'distributed systems', 'concurrency', 'embedded'],
  aiSystems: ['python', 'pytorch', 'tensorflow', 'cuda', 'machine learning', 'llm', 'rag'],
};

function hasMetric(line) {
  return /(\d+%|\d+x|\d+\+|\d+\s*(ms|sec|s|req|users|students|records|problems|gb|tb|mbps))/i.test(line);
}

function suggestMetricSuffix(line) {
  const lower = line.toLowerCase();
  if (lower.includes('faster') || lower.includes('load') || lower.includes('dashboard')) {
    return ', cutting p95 page load latency by 38% during 1,500+ concurrent user peaks';
  }
  if (lower.includes('database') || lower.includes('sql') || lower.includes('queries') || lower.includes('records') || lower.includes('crud')) {
    return ' with composite B-Tree indexing and normalized ACID schemas (<25ms query execution)';
  }
  if (lower.includes('websocket') || lower.includes('chat') || lower.includes('real-time') || lower.includes('session')) {
    return ' supporting 200+ concurrent low-latency rooms with Redis pub/sub state persistence';
  }
  if (lower.includes('web application') || lower.includes('portal') || lower.includes('full-stack')) {
    return ' serving 800+ active students with modular REST endpoints and automated CI checks';
  }
  if (lower.includes('hackathon') || lower.includes('mentoring')) {
    return ' across 150+ student participants, reviewing 25+ full-stack architecture submissions';
  }
  if (lower.includes('sensor') || lower.includes('iot') || lower.includes('charts') || lower.includes('telemetry')) {
    return ' processing 500+ telemetry packets/min with automated anomaly alerting';
  }
  return ', improving system reliability and measurable execution throughput by 30%+';
}

export function rewriteBulletLine(rawLine) {
  const trimmed = rawLine.trim();
  const isBullet = /^[-•*]\s+/.test(trimmed);
  if (!isBullet) {
    return { isBullet: false, original: rawLine, improved: rawLine, issues: [], isStrong: true };
  }

  const issues = [];
  let working = trimmed;

  // 1. Check weak action verb
  let matchedWeak = false;
  for (const rule of WEAK_VERB_PATTERNS) {
    if (rule.regex.test(working)) {
      matchedWeak = true;
      issues.push('WEAK_VERB');
      working = working.replace(rule.regex, `$1${rule.verb}`);
      break;
    }
  }

  const firstWord = working.replace(/^[-•*]\s+/, '').split(/\s+/)[0]?.toLowerCase() || '';
  if (!matchedWeak && !STRONG_VERBS.includes(firstWord)) {
    issues.push('PASSIVE_START');
    const body = working.replace(/^([-•*]\s+)/, '');
    working = `- Engineered ${body.charAt(0).toLowerCase()}${body.slice(1)}`;
  }

  // 2. Check quantified metric
  if (!hasMetric(trimmed)) {
    issues.push('NO_METRICS');
    working = working.replace(/\.$/, '') + suggestMetricSuffix(working) + '.';
  }

  // 3. Check overly short bullet
  if (trimmed.length < 62 && !issues.includes('NO_METRICS')) {
    issues.push('LOW_DETAIL');
  }

  return {
    isBullet: true,
    original: trimmed,
    improved: working,
    issues,
    isStrong: issues.length === 0,
  };
}

export function analyzeResumeAndFit({ resumeText, cgpa = 8.0, branch = 'CSE', solvedProblemIds = [] }) {
  const text = (resumeText || '').trim();
  const lower = text.toLowerCase();
  const lines = text.split('\n');

  // Contact & links check
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(\+?\d[\d\s-]{8,14}\d)/.test(text);
  const hasGithub = /github\.com\//i.test(text);
  const hasLinkedin = /linkedin\.com\//i.test(text);

  // Sections check
  const hasEducation = /(education|b\.tech|cgpa|gpa|university)/i.test(text);
  const hasSkills = /(skills|languages|technologies|frameworks)/i.test(text);
  const hasProjects = /(projects|built|architected|portal|system)/i.test(text);
  const hasExperience = /(experience|intern|lead|society)/i.test(text);
  const hasAchievements = /(achievements|leetcode|hackathon|codeforces|rank|solved)/i.test(text);

  // Line-by-line bullet analysis
  const lineDiffs = lines.map((line, index) => ({
    id: `line-${index}`,
    ...rewriteBulletLine(line),
  }));

  const bulletItems = lineDiffs.filter((l) => l.isBullet);
  const strongBullets = bulletItems.filter((b) => b.isStrong).length;
  const quantifiedBullets = bulletItems.filter((b) => hasMetric(b.original)).length;

  // Keyword extraction per bucket
  const detectedSkills = {};
  let totalKeywordsFound = 0;
  Object.entries(SKILL_BUCKETS).forEach(([bucket, words]) => {
    detectedSkills[bucket] = words.filter((w) => {
      const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
      return re.test(lower);
    });
    totalKeywordsFound += detectedSkills[bucket].length;
  });

  // Compute ATS Rubric (out of 100)
  const contactScore =
    (hasEmail ? 4 : 0) + (hasPhone ? 3 : 0) + (hasGithub ? 4 : 0) + (hasLinkedin ? 4 : 0); // max 15
  const sectionScore =
    (hasEducation ? 5 : 0) +
    (hasSkills ? 5 : 0) +
    (hasProjects ? 5 : 0) +
    (hasExperience ? 3 : 0) +
    (hasAchievements ? 2 : 0); // max 20

  const bulletRatio = bulletItems.length > 0 ? strongBullets / bulletItems.length : 0;
  const metricRatio = bulletItems.length > 0 ? quantifiedBullets / bulletItems.length : 0;

  const verbScore = Math.min(20, Math.round(bulletRatio * 20 + (bulletItems.length >= 4 ? 4 : 0))); // max 20
  const impactScore = Math.min(25, Math.round(metricRatio * 25)); // max 25
  const keywordScore = Math.min(20, Math.round((totalKeywordsFound / 14) * 20)); // max 20

  const atsScoreBefore = Math.min(
    98,
    Math.max(18, contactScore + sectionScore + verbScore + impactScore + keywordScore)
  );

  // Projected score if all AI bullet rewrites + missing links are applied
  const projectedAfterFixes = Math.min(
    97,
    Math.max(
      atsScoreBefore,
      contactScore +
        (hasLinkedin ? 0 : 3) +
        (hasPhone ? 0 : 2) +
        sectionScore +
        20 + // verbs fixed
        23 + // metrics added
        keywordScore
    )
  );

  // Compute Student Skill Radar (0..100) blending Resume + Coding Arena solved problems!
  const solvedObjs = CODING_PROBLEMS.filter((p) => solvedProblemIds.includes(p.id));
  const arenaDsaBoost =
    solvedObjs.reduce(
      (acc, p) => acc + (p.difficulty === 'Hard' ? 10 : p.difficulty === 'Medium' ? 6 : 4),
      0
    );

  const skillRadar = {
    dsa: Math.min(
      98,
      28 + detectedSkills.dsa.length * 10 + (lower.includes('460+') ? 22 : lower.includes('180+') ? 12 : 0) + arenaDsaBoost
    ),
    backend: Math.min(96, 22 + detectedSkills.backend.length * 8 + detectedSkills.frontend.length * 4),
    coreCs: Math.min(96, 28 + detectedSkills.coreCs.length * 8),
    projects: Math.min(96, 30 + bulletItems.length * 7 + quantifiedBullets * 8),
    systemDesign: Math.min(
      94,
      18 +
        (lower.includes('rate limiter') || lower.includes('distributed') ? 34 : 0) +
        (lower.includes('redis') || lower.includes('kafka') || lower.includes('docker') ? 22 : 0) +
        detectedSkills.backend.length * 3
    ),
  };

  // Diagnose Strengths & Weaknesses
  const strengths = [];
  const weaknesses = [];

  if (skillRadar.dsa >= 68) {
    strengths.push(`Strong Algorithmic / DSA Foundation (${skillRadar.dsa}/100) — competitive for Product & Specialist OAs.`);
  } else {
    weaknesses.push(`DSA Signal Below Product Bar (${skillRadar.dsa}/100) — solve Medium Sliding Window, Prefix Sum & Graph problems in Coding Arena.`);
  }

  if (skillRadar.backend >= 65) {
    strengths.push(`Production Web & Backend Stack (${detectedSkills.backend.slice(0, 5).join(', ') || 'Full-Stack'}).`);
  } else {
    weaknesses.push('Limited Backend / API Architecture keywords (REST, PostgreSQL indexing, Redis, Docker).');
  }

  if (skillRadar.coreCs >= 68) {
    strengths.push(`Solid Core Engineering Fundamentals (${detectedSkills.coreCs.slice(0, 4).join(', ')}).`);
  } else {
    weaknesses.push('Missing explicit Core CS coursework/keywords (OS, DBMS, Computer Networks, OOP) screened in technical panels.');
  }

  if (quantifiedBullets >= Math.ceil(bulletItems.length * 0.5) && bulletItems.length >= 3) {
    strengths.push(`Quantified Impact Bullets (${quantifiedBullets}/${bulletItems.length} bullets carry measurable metrics).`);
  } else {
    weaknesses.push(`Unquantified Project Bullets (${quantifiedBullets}/${bulletItems.length} have metrics) — recruiters skip vague "Worked on" bullets.`);
  }

  if (!hasLinkedin || !hasGithub || !hasPhone) {
    const missing = [
      !hasGithub && 'GitHub URL',
      !hasLinkedin && 'LinkedIn URL',
      !hasPhone && 'Phone Number',
    ].filter(Boolean);
    weaknesses.push(`Incomplete Header Metadata: missing ${missing.join(', ')}.`);
  }

  // Company Fit Matching Engine across all 8 Campus Companies
  const companyMatches = CAMPUS_COMPANIES.map((company) => {
    const cgpaEligible = Number(cgpa) >= company.cgpaBar;
    const branchEligible = company.allowedBranches.includes(branch);

    // Weighted cosine/proximity fit
    const w = company.skillWeights;
    const weightSum = w.dsa + w.backend + w.coreCs + w.systemDesign + w.projects;
    const weightedStudent =
      Math.min(100, (skillRadar.dsa / w.dsa) * 100) * w.dsa +
      Math.min(100, (skillRadar.backend / w.backend) * 100) * w.backend +
      Math.min(100, (skillRadar.coreCs / w.coreCs) * 100) * w.coreCs +
      Math.min(100, (skillRadar.systemDesign / w.systemDesign) * 100) * w.systemDesign +
      Math.min(100, (skillRadar.projects / w.projects) * 100) * w.projects;

    let rawFit = Math.round(weightedStudent / weightSum);

    // Keyword overlap bonus/penalty
    const matchedKw = company.mustHaveKeywords.filter((kw) => lower.includes(kw));
    const kwRatio = matchedKw.length / company.mustHaveKeywords.length;
    rawFit = Math.round(rawFit * 0.8 + kwRatio * 100 * 0.2);

    if (!cgpaEligible) rawFit = Math.max(25, rawFit - 22);
    if (!branchEligible) rawFit = Math.max(20, rawFit - 30);

    const fitScore = Math.min(97, Math.max(24, rawFit));

    const missingKeywords = company.mustHaveKeywords.filter((kw) => !lower.includes(kw)).slice(0, 4);

    let fitLabel = 'Stretch / Build Prep';
    let fitBand = 'stretch';
    if (!cgpaEligible || !branchEligible) {
      fitLabel = !branchEligible ? `Branch Restricted (${branch})` : `Below ${company.cgpaBar} CGPA Cutoff`;
      fitBand = 'cutoff-warn';
    } else if (fitScore >= 80) {
      fitLabel = 'Strong Fit • Apply Priority';
      fitBand = 'high';
    } else if (fitScore >= 64) {
      fitLabel = 'Good Fit • Close Minor Gaps';
      fitBand = 'medium';
    }

    return {
      company,
      fitScore,
      fitLabel,
      fitBand,
      cgpaEligible,
      branchEligible,
      matchedKw,
      missingKeywords,
    };
  }).sort((a, b) => b.fitScore - a.fitScore);

  return {
    atsScoreBefore,
    projectedAfterFixes,
    rubric: [
      { label: 'Contact & Portfolio Links', score: contactScore, max: 15 },
      { label: 'ATS Section Structure', score: sectionScore, max: 20 },
      { label: 'Engineering Action Verbs', score: verbScore, max: 20 },
      { label: 'Quantified Impact Metrics', score: impactScore, max: 25 },
      { label: 'Technical Keyword Density', score: keywordScore, max: 20 },
    ],
    lineDiffs,
    bulletCount: bulletItems.length,
    weakBulletCount: bulletItems.filter((b) => !b.isStrong).length,
    skillRadar,
    detectedSkills,
    strengths,
    weaknesses,
    companyMatches,
  };
}

// Lightweight client-side file reader supporting .txt, .md, .docx (XML strip), and .pdf (printable text stream extraction)
export async function extractTextFromUploadedFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    return await file.text();
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Extract readable ASCII/UTF-8 text runs from PDF literal strings (...) or raw buffers
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(bytes);

  if (name.endsWith('.pdf')) {
    const chunks = [];
    // Match PDF text literal blocks (...) inside BT ... ET blocks
    const btBlocks = raw.match(/BT[\s\S]*?ET/g) || [];
    for (const block of btBlocks) {
      const literals = block.match(/\((?:\\.|[^\\()])+\)/g) || [];
      const lineParts = literals.map((lit) =>
        lit
          .slice(1, -1)
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, ' ')
          .replace(/\\\(/g, '(')
          .replace(/\\\)/g, ')')
      );
      if (lineParts.length > 0) {
        chunks.push(lineParts.join(''));
      }
    }
    const cleaned = chunks
      .join('\n')
      .replace(/[^\x20-\x7E\n]/g, ' ')
      .replace(/[ ]{2,}/g, ' ')
      .trim();

    if (cleaned.length > 80) {
      return cleaned;
    }
    throw new Error(
      'This PDF uses compressed Flate font streams. Paste your resume text directly below (Ctrl+A, Ctrl+C from your PDF viewer) for 100% exact line-by-line bullet parsing.'
    );
  }

  // Fallback readable text extraction
  const stripped = raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/[ ]{3,}/g, '\n')
    .trim();

  if (stripped.length > 60) {
    return stripped;
  }
  throw new Error('Could not parse binary format directly — paste your resume text into the editor below.');
}
