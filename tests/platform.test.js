import { describe, it, expect } from 'vitest';
import { SEMESTERS_DATA, SOA_BRANCHES, getSemestersForBranch } from '../src/data/curriculumData';
import { TECH_DOCS_DATA, INTERVIEW_QUESTIONS_BANK } from '../src/data/docsAndInterviewData';
import { CAMPUS_COMPANIES, CODING_PROBLEMS, SAMPLE_RESUMES } from '../src/data/placementData';
import { analyzeResumeAndFit, rewriteBulletLine } from '../src/utils/atsEngine';

describe('CampusStack Curriculum & Content Integrity', () => {
  it('contains all 8 semesters with 6 subjects each (48 subjects total)', () => {
    expect(SEMESTERS_DATA).toHaveLength(8);
    let totalSubjects = 0;
    SEMESTERS_DATA.forEach((sem, idx) => {
      expect(sem.semNumber).toBe(idx + 1);
      expect(sem.subjects).toHaveLength(6);
      totalSubjects += sem.subjects.length;

      sem.subjects.forEach((sub) => {
        expect(sub.chapters.length).toBeGreaterThanOrEqual(1);
        sub.chapters.forEach((ch) => {
          expect(ch.quiz.length).toBeGreaterThanOrEqual(1);
          ch.quiz.forEach((q) => {
            expect(q.answerIndex).toBeGreaterThanOrEqual(0);
            expect(q.answerIndex).toBeLessThan(q.options.length);
          });
        });
      });
    });
    expect(totalSubjects).toBe(48);
  });

  it('provides 8 semesters x 6 subjects (48 subjects) for all 11 SOA B.Tech 2026 branches', () => {
    expect(SOA_BRANCHES).toHaveLength(11);
    SOA_BRANCHES.forEach((b) => {
      const sems = getSemestersForBranch(b.id);
      expect(sems).toHaveLength(8);
      sems.forEach((sem) => {
        expect(sem.subjects).toHaveLength(6);
        sem.subjects.forEach((sub) => {
          expect(sub.chapters.length).toBeGreaterThanOrEqual(1);
          sub.chapters.forEach((ch) => {
            ch.quiz.forEach((q) => {
              expect(q.answerIndex).toBeGreaterThanOrEqual(0);
              expect(q.answerIndex).toBeLessThan(q.options.length);
            });
          });
        });
      });
    });
  });

  it('every Tech Doc has Beginner, Intermediate, and Expert levels', () => {
    expect(TECH_DOCS_DATA.length).toBeGreaterThanOrEqual(10);
    TECH_DOCS_DATA.forEach((doc) => {
      expect(doc.levels.Beginner).toBeDefined();
      expect(doc.levels.Intermediate).toBeDefined();
      expect(doc.levels.Expert).toBeDefined();
    });
  });

  it('every Coding Arena JavaScript starter solution passes all its own test cases', () => {
    CODING_PROBLEMS.forEach((prob) => {
      const fn = new Function(`${prob.starterCode.javascript}; return ${prob.fnName};`)();
      prob.testCases.forEach((tc) => {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args));
        const actual = fn(...clonedArgs);
        expect(actual).toEqual(tc.expected);
      });
    });
  });

  it('has populated Interview Questions and Campus Companies', () => {
    expect(INTERVIEW_QUESTIONS_BANK.length).toBeGreaterThanOrEqual(8);
    expect(CAMPUS_COMPANIES.length).toBeGreaterThanOrEqual(8);
  });
});

describe('ATS Resume Checker & Company Fit Engine', () => {
  it('rewrites weak passive bullets into quantified engineering bullets', () => {
    const res = rewriteBulletLine('- Worked on building a full-stack web application for university clubs.');
    expect(res.isStrong).toBe(false);
    expect(res.issues).toContain('WEAK_VERB');
    expect(res.issues).toContain('NO_METRICS');
    expect(res.improved).toMatch(/^-\s+Engineered/i);
  });

  it('computes bounded 0-100 ATS score and ranks eligible companies', () => {
    const analysis = analyzeResumeAndFit({
      resumeText: SAMPLE_RESUMES[0].text,
      cgpa: 8.4,
      branch: 'CSE',
      solvedProblemIds: ['two-sum-ledger', 'valid-brackets'],
    });
    expect(analysis.atsScoreBefore).toBeGreaterThanOrEqual(18);
    expect(analysis.atsScoreBefore).toBeLessThanOrEqual(98);
    expect(analysis.projectedAfterFixes).toBeGreaterThanOrEqual(analysis.atsScoreBefore);
    expect(analysis.companyMatches).toHaveLength(CAMPUS_COMPANIES.length);
    // Verify descending sort order
    for (let i = 1; i < analysis.companyMatches.length; i++) {
      expect(analysis.companyMatches[i - 1].fitScore).toBeGreaterThanOrEqual(
        analysis.companyMatches[i].fitScore
      );
    }
  });
});
