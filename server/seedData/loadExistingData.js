import fs from 'node:fs';
import path from 'node:path';
import { CONFIG } from '../config.js';

const urlCache = new Map();

function fileToDataUrl(absPath) {
  if (urlCache.has(absPath)) return urlCache.get(absPath);
  let src = fs.readFileSync(absPath, 'utf8');
  src = src.replace(/(from\s+['"])(\.[^'"]+)(['"])/g, (_, pre, rel, post) => {
    const resolved = path.resolve(path.dirname(absPath), rel.endsWith('.js') ? rel : `${rel}.js`);
    return `${pre}${fileToDataUrl(resolved)}${post}`;
  });
  const dataUrl = `data:text/javascript;base64,${Buffer.from(src, 'utf8').toString('base64')}`;
  urlCache.set(absPath, dataUrl);
  return dataUrl;
}

export async function loadExistingRepoDatasets() {
  const dataDir = path.join(CONFIG.rootDir, 'src', 'data');
  const [curriculum, docsMod, placementMod, driveResMod] = await Promise.all([
    import(fileToDataUrl(path.join(dataDir, 'curriculumData.js'))),
    import(fileToDataUrl(path.join(dataDir, 'docsAndInterviewData.js'))),
    import(fileToDataUrl(path.join(dataDir, 'placementData.js'))),
    import(fileToDataUrl(path.join(dataDir, 'driveResourcesData.js'))),
  ]);
  const iterJson = JSON.parse(
    fs.readFileSync(path.join(CONFIG.rootDir, 'data', 'iter_soa_btech_cse_curriculum.json'), 'utf8')
  );
  return {
    SEMESTERS_DATA: curriculum.SEMESTERS_DATA,
    SOA_BRANCHES: curriculum.SOA_BRANCHES,
    getSemestersForBranch: curriculum.getSemestersForBranch,
    TECH_DOCS_DATA: docsMod.TECH_DOCS_DATA,
    INTERVIEW_QUESTIONS_BANK: docsMod.INTERVIEW_QUESTIONS_BANK,
    CAMPUS_COMPANIES: placementMod.CAMPUS_COMPANIES,
    CODING_PROBLEMS: placementMod.CODING_PROBLEMS,
    SAMPLE_RESUMES: placementMod.SAMPLE_RESUMES,
    PLACEMENT_DRIVE_RESOURCES: driveResMod.PLACEMENT_DRIVE_RESOURCES,
    iterOfficialRegistry: iterJson,
  };
}
