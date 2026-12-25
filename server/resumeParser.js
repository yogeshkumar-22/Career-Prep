import zlib from 'node:zlib';
import path from 'node:path';
import { stripNullBytes } from './db.js';
import { HttpError } from './httpUtils.js';

const KNOWN_LANGUAGES = [
  'c', 'c++', 'java', 'python', 'javascript', 'typescript', 'go', 'golang',
  'rust', 'kotlin', 'swift', 'sql', 'php', 'ruby', 'scala', 'bash', 'shell', 'r',
];

const KNOWN_FRAMEWORKS = [
  'react', 'next.js', 'nextjs', 'angular', 'vue', 'node.js', 'nodejs', 'express',
  'nestjs', 'fastify', 'spring', 'spring boot', 'django', 'flask', 'fastapi',
  'tailwind', 'tailwindcss', 'pytorch', 'tensorflow', 'scikit-learn', 'pandas',
  'numpy', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'redis', 'kafka',
  'postgresql', 'mysql', 'mongodb', 'sqlite', 'graphql', 'rest', 'git', 'github',
  'linux', 'html', 'css', 'socket.io', 'prisma', 'drizzle', 'vitest', 'jest',
];

const BRANCH_PATTERNS = [
  { code: 'CSE-AIML', re: /\b(ai\s*&\s*ml|aiml|artificial intelligence)\b/i },
  { code: 'CSE-DS', re: /\b(data science|cse[-\s]?ds|dasc)\b/i },
  { code: 'CSE-CYS', re: /\b(cyber\s*security|cysc|cse[-\s]?cys)\b/i },
  { code: 'CSE-IOT', re: /\b(internet of things|cse[-\s]?iot|\biot\b)\b/i },
  { code: 'CSIT', re: /\b(csit|computer science\s*(?:&|and)\s*info(?:rmation)?\s*tech(?:nology)?)\b/i },
  { code: 'CSE', re: /\b(cse|computer science(?:\s*(?:&|and)\s*engineering)?)\b/i },
  { code: 'ECE', re: /\b(ece|electronics\s*(?:&|and)\s*communication)\b/i },
  { code: 'EEE', re: /\b(eee|electrical\s*(?:&|and)\s*electronics)\b/i },
  { code: 'EE', re: /\b(\bee\b|electrical engineering)\b/i },
  { code: 'ME', re: /\b(\bme\b|mech|mechanical engineering)\b/i },
  { code: 'CE', re: /\b(\bce\b|civil engineering)\b/i },
];

export function validateResumeFile({ filename, buffer, allowedExtensions = ['pdf', 'docx', 'txt'], maxSizeMb = 5 }) {
  const ext = path.extname(filename || '').toLowerCase().replace(/^\./, '');
  if (!allowedExtensions.includes(ext)) {
    throw new HttpError(
      400,
      `Unsupported file format ".${ext || 'unknown'}". Allowed formats: ${allowedExtensions.join(', ')}.`,
      'UNSUPPORTED_FILE_TYPE'
    );
  }
  const maxBytes = maxSizeMb * 1024 * 1024;
  if (!buffer || buffer.length === 0) {
    throw new HttpError(400, 'Uploaded file is empty.', 'EMPTY_FILE');
  }
  if (buffer.length > maxBytes) {
    throw new HttpError(413, `File exceeds maximum size of ${maxSizeMb} MB.`, 'FILE_TOO_LARGE');
  }
  // Magic byte verification
  if (ext === 'pdf' && buffer.slice(0, 5).toString('latin1') !== '%PDF-') {
    throw new HttpError(400, 'Invalid PDF file signature.', 'INVALID_PDF');
  }
  if (ext === 'docx' && !(buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04)) {
    throw new HttpError(400, 'Invalid DOCX archive signature.', 'INVALID_DOCX');
  }
  return ext;
}

/**
 * Extract word/document.xml text from a .docx ZIP buffer using pure node:zlib.
 */
function extractDocxText(buffer) {
  const parts = [];
  let offset = 0;
  // Walk ZIP Local File Headers (signature 0x04034b50)
  while (offset + 30 <= buffer.length) {
    const sig = buffer.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const method = buffer.readUInt16LE(offset + 8);
    const compSize = buffer.readUInt32LE(offset + 18);
    const nameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const name = buffer.slice(nameStart, nameStart + nameLen).toString('utf8');
    const dataStart = nameStart + nameLen + extraLen;

    if (compSize === 0 && (buffer.readUInt16LE(offset + 6) & 0x08)) {
      // Data descriptor present — fall back to central directory scan
      return extractDocxFromCentralDirectory(buffer);
    }

    const dataEnd = dataStart + compSize;
    if (dataEnd > buffer.length) break;

    if (name === 'word/document.xml') {
      const compData = buffer.slice(dataStart, dataEnd);
      const xml =
        method === 0
          ? compData.toString('utf8')
          : method === 8
          ? zlib.inflateRawSync(compData).toString('utf8')
          : '';
      parts.push(docxXmlToPlainText(xml));
    }
    offset = dataEnd;
  }

  const text = parts.join('\n').trim();
  if (!text) return extractDocxFromCentralDirectory(buffer);
  return text;
}

function extractDocxFromCentralDirectory(buffer) {
  // Locate EOCD signature 0x06054b50 from end of buffer
  const minPos = Math.max(0, buffer.length - 65557);
  let eocdPos = -1;
  for (let i = buffer.length - 22; i >= minPos; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos === -1) return '';
  const cdOffset = buffer.readUInt32LE(eocdPos + 16);
  const cdEntries = buffer.readUInt16LE(eocdPos + 10);
  let pos = cdOffset;
  for (let i = 0; i < cdEntries && pos + 46 <= buffer.length; i++) {
    if (buffer.readUInt32LE(pos) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(pos + 10);
    const compSize = buffer.readUInt32LE(pos + 20);
    const nameLen = buffer.readUInt16LE(pos + 28);
    const extraLen = buffer.readUInt16LE(pos + 30);
    const commentLen = buffer.readUInt16LE(pos + 32);
    const localOffset = buffer.readUInt32LE(pos + 42);
    const name = buffer.slice(pos + 46, pos + 46 + nameLen).toString('utf8');
    if (name === 'word/document.xml' && localOffset + 30 <= buffer.length) {
      const lNameLen = buffer.readUInt16LE(localOffset + 26);
      const lExtraLen = buffer.readUInt16LE(localOffset + 28);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const compData = buffer.slice(dataStart, dataStart + compSize);
      const xml =
        method === 0
          ? compData.toString('utf8')
          : method === 8
          ? zlib.inflateRawSync(compData).toString('utf8')
          : '';
      return docxXmlToPlainText(xml);
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
  return '';
}

function docxXmlToPlainText(xml) {
  return stripNullBytes(
    xml
      .replace(/<w:tab\b[^>]*\/>/gi, '\t')
      .replace(/<w:br\b[^>]*\/>/gi, '\n')
      .replace(/<\/w:p>/gi, '\n')
      .replace(/<\/w:tr>/gi, '\n')
      .replace(/<\/w:tc>/gi, ' | ')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

/**
 * Pure-Node PDF text extractor supporting both uncompressed streams and
 * FlateDecode-compressed content streams (gracefully flags scanned/CID PDFs).
 */
function extractPdfText(buffer) {
  const raw = buffer.toString('latin1');
  const candidateStreams = [raw];

  // Attempt zlib decompression on stream ... endstream blocks
  let searchPos = 0;
  let streamCount = 0;
  while (searchPos < buffer.length && streamCount < 120) {
    const sIdx = buffer.indexOf('stream', searchPos);
    if (sIdx === -1) break;
    let dataStart = sIdx + 6;
    if (buffer[dataStart] === 0x0d && buffer[dataStart + 1] === 0x0a) dataStart += 2;
    else if (buffer[dataStart] === 0x0a || buffer[dataStart] === 0x0d) dataStart += 1;
    const eIdx = buffer.indexOf('endstream', dataStart);
    if (eIdx === -1) break;
    let dataEnd = eIdx;
    while (dataEnd > dataStart && (buffer[dataEnd - 1] === 0x0a || buffer[dataEnd - 1] === 0x0d)) {
      dataEnd -= 1;
    }
    const headerSlice = buffer.slice(Math.max(0, sIdx - 300), sIdx).toString('latin1');
    if (/\/FlateDecode\b/.test(headerSlice) && dataEnd > dataStart && dataEnd - dataStart < 2_000_000) {
      try {
        const inflated = zlib.inflateSync(buffer.slice(dataStart, dataEnd)).toString('latin1');
        if (inflated.includes('BT') || inflated.includes('Tj') || inflated.includes('TJ')) {
          candidateStreams.push(inflated);
        }
      } catch {
        // Ignore non-zlib or encrypted/corrupt streams
      }
    }
    searchPos = eIdx + 9;
    streamCount++;
  }

  const lines = [];
  for (const stream of candidateStreams) {
    let idx = 0;
    while (idx < stream.length) {
      const bt = stream.indexOf('BT', idx);
      if (bt === -1) break;
      const et = stream.indexOf('ET', bt + 2);
      if (et === -1) break;
      const block = stream.slice(bt + 2, et);
      // Preserve PDF line breaks on Td/TD/T* operators instead of collapsing all bullets onto one line!
      const parts = block.split(/(?:\bTd\b|\bTD\b|\bT\*)/);
      for (const part of parts) {
        const literals = part.match(/\((?:\\.|[^\\()])*\)/g) || [];
        if (literals.length > 0) {
          const decoded = literals
            .map((lit) =>
              lit
                .slice(1, -1)
                .replace(/\\n/g, '\n')
                .replace(/\\r/g, ' ')
                .replace(/\\t/g, ' ')
                .replace(/\\\(/g, '(')
                .replace(/\\\)/g, ')')
                .replace(/\\\\/g, '\\')
            )
            .join('');
          const cleaned = decoded.replace(/[^\x20-\x7E\n]/g, ' ').replace(/[ ]{2,}/g, ' ').trim();
          if (cleaned.length >= 2) lines.push(cleaned);
        }
      }
      idx = et + 2;
    }
  }

  return stripNullBytes(lines.join('\n').replace(/\n{3,}/g, '\n\n').trim());
}

export function extractResumeText(buffer, ext) {
  if (ext === 'txt' || ext === 'md') {
    return {
      text: stripNullBytes(buffer.toString('utf8')).trim(),
      parseStatus: 'OK',
      parseWarning: null,
    };
  }
  if (ext === 'docx') {
    try {
      const text = extractDocxText(buffer);
      if (text.length >= 20) {
        return { text, parseStatus: 'OK', parseWarning: null };
      }
      return {
        text,
        parseStatus: 'PARTIAL',
        parseWarning: 'DOCX contained very little readable text. Please review and edit manually below.',
      };
    } catch (err) {
      return {
        text: '',
        parseStatus: 'FAILED',
        parseWarning: `Could not decompress DOCX (${err.message}). Please paste your resume text manually.`,
      };
    }
  }
  if (ext === 'pdf') {
    const text = extractPdfText(buffer);
    if (text.length >= 40) {
      return { text, parseStatus: 'OK', parseWarning: null };
    }
    return {
      text,
      parseStatus: text.length > 0 ? 'PARTIAL' : 'FAILED',
      parseWarning:
        'This PDF appears to be scanned, image-based, or uses custom CID/CMap font encoding. Paste your resume text manually (Ctrl+A, Ctrl+C from your PDF viewer) for accurate analysis.',
    };
  }
  return { text: '', parseStatus: 'FAILED', parseWarning: 'Unsupported format.' };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findKeywords(lowerText, list) {
  return list.filter((kw) => {
    const re = new RegExp(`(^|[^a-z0-9+#.])${escapeRegex(kw)}([^a-z0-9+#.]|$)`, 'i');
    return re.test(lowerText);
  });
}

function splitSections(text) {
  const lines = text.split(/\r?\n/);
  const sections = { header: [] };
  let current = 'header';
  const headingMap = [
    ['summary', /^(?:professional\s+|career\s+)?(?:summary|objective|profile|about)$/i],
    ['education', /^education(?:al\s+background)?$/i],
    ['skills', /^(?:technical\s+)?(?:skills|technologies|tools|tech\s+stack)(?:\s*&\s*tools)?$/i],
    ['projects', /^(?:academic\s+|personal\s+|key\s+)?projects?$/i],
    ['experience', /^(?:work\s+)?(?:experience|internships?|employment|leadership)(?:\s*&\s*achievements)?$/i],
    ['internships', /^internships?$/i],
    ['certifications', /^(?:certifications?|licenses?|courses?)$/i],
    ['achievements', /^(?:achievements?|honors?|awards?|extracurriculars?)$/i],
  ];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const normalized = trimmed.replace(/[:\-]+$/, '').trim();
    let matchedKey = null;
    if (normalized.length <= 42) {
      for (const [key, re] of headingMap) {
        if (re.test(normalized)) {
          matchedKey = key;
          break;
        }
      }
    }
    if (matchedKey) {
      current = matchedKey;
      if (!sections[current]) sections[current] = [];
    } else {
      if (!sections[current]) sections[current] = [];
      sections[current].push(trimmed);
    }
  }
  return sections;
}

export function extractStructuredProfile(rawText) {
  const text = stripNullBytes(String(rawText || '')).trim();
  const lower = text.toLowerCase();
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sections = splitSections(text);

  const emailMatch = text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,5}/);
  const githubMatch = text.match(/github\.com\/[a-z0-9_-]+/i);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-z0-9_-]+/i);
  const cgpaMatch = text.match(/(?:cgpa|gpa)\s*[:\-]?\s*(\d(?:\.\d{1,2})?)\s*(?:\/\s*10(?:\.0)?)?|(\d\.\d{1,2})\s*(?:cgpa|gpa)/i);
  const cgpaRaw = cgpaMatch ? Number(cgpaMatch[1] || cgpaMatch[2]) : null;
  const cgpa = cgpaRaw && cgpaRaw >= 0 && cgpaRaw <= 10 ? cgpaRaw : null;

  let branch = null;
  for (const bp of BRANCH_PATTERNS) {
    if (bp.re.test(text)) {
      branch = bp.code;
      break;
    }
  }

  const firstLine = lines[0] || '';
  const nameGuess =
    firstLine && !firstLine.includes('@') && firstLine.length <= 55 && /^[A-Za-z .'-]+$/.test(firstLine)
      ? firstLine
      : null;

  const languages = findKeywords(lower, KNOWN_LANGUAGES);
  const frameworks = findKeywords(lower, KNOWN_FRAMEWORKS);
  const technicalSkills = [...new Set([...languages, ...frameworks])];

  return {
    name: nameGuess,
    contact: {
      email: emailMatch ? emailMatch[0] : null,
      phone: phoneMatch ? phoneMatch[0].trim() : null,
      github: githubMatch ? `https://${githubMatch[0]}` : null,
      linkedin: linkedinMatch ? `https://${linkedinMatch[0]}` : null,
    },
    education: sections.education || [],
    cgpa,
    branch,
    programmingLanguages: languages,
    frameworks,
    technicalSkills,
    projects: sections.projects || [],
    internships: sections.internships || (sections.experience || []).filter((l) => /intern/i.test(l)),
    experience: sections.experience || [],
    certifications: sections.certifications || [],
    achievements: sections.achievements || [],
    summary: (sections.summary || []).join(' ') || null,
    sectionNames: Object.keys(sections).filter((k) => k !== 'header' && sections[k].length > 0),
  };
}
