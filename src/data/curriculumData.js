import { SEMESTERS_1_TO_4 } from './curriculumSem1to4';
import { SEMESTERS_5_TO_8 } from './curriculumSem5to8';
import { CORE_BRANCHES_DATA } from './curriculumCoreBranches';

export const SEMESTERS_DATA = [...SEMESTERS_1_TO_4, ...SEMESTERS_5_TO_8];

export const SOA_BRANCHES = [
  { id: 'CSE', code: 'CSE', name: 'Computer Science & Engineering', group: 'Computing' },
  { id: 'CSIT', code: 'CSIT', name: 'Computer Science & Info Tech', group: 'Computing' },
  { id: 'CSE-AIML', code: 'AI & ML', name: 'CSE — Artificial Intelligence & ML', group: 'Computing' },
  { id: 'CSE-DS', code: 'DATA SCI', name: 'CSE — Data Science', group: 'Computing' },
  { id: 'CSE-CYS', code: 'CYBER SEC', name: 'CSE — Cyber Security', group: 'Computing' },
  { id: 'CSE-IOT', code: 'IoT', name: 'CSE — Internet of Things', group: 'Computing' },
  { id: 'ECE', code: 'ECE', name: 'Electronics & Communication Engg', group: 'Electronics' },
  { id: 'EEE', code: 'EEE', name: 'Electrical & Electronics Engg', group: 'Electronics' },
  { id: 'EE', code: 'EE', name: 'Electrical Engineering', group: 'Core Engg' },
  { id: 'ME', code: 'ME', name: 'Mechanical Engineering', group: 'Core Engg' },
  { id: 'CE', code: 'CE', name: 'Civil Engineering', group: 'Core Engg' },
];

function makeSpecSubject(id, code, name, chapterTitle, takeaways, notes, codeTitle, codeSnippet, output, viva, quiz) {
  return {
    id,
    code,
    name,
    credits: 4,
    chapters: [
      {
        id: `${id}-ch1`,
        number: '01',
        title: chapterTitle,
        readTime: '11 min',
        keyTakeaways: takeaways,
        notes,
        codeTitle,
        code: codeSnippet,
        output,
        vivaQuestions: viva,
        quiz,
      },
    ],
  };
}

// Specialized Semesters 5-8 overrides for CSIT, CSE-AIML, CSE-DS, CSE-CYS, CSE-IOT
// (Each keeps 6 subjects per semester!)
const CSE_SPECIALIZATIONS = {
  CSIT: {
    5: (base) => [
      base[0], base[1], base[2],
      makeSpecSubject('csit-s5-it', 'IT301', 'Enterprise IT Architecture & ERP', 'Service-Oriented Architecture & Microservices', ['SOA/Microservices decouple business domains via clean API contracts.'], ['Event-driven messaging prevents cascading service failures.'], 'Service Health Check', `const ok = ["auth", "billing", "catalog"].every(Boolean); console.log("Mesh OK:", ok);`, 'Mesh OK: true', ['Difference between Monolith and Microservices?'], [{ q: 'Which architecture isolates failures per independent deployable service?', options: ['Monolith', 'Microservices', 'Spaghetti', 'Single-file'], answerIndex: 1 }]),
      base[4], base[5],
    ],
    6: (base) => [
      base[0], base[1],
      makeSpecSubject('csit-s6-cloud', 'IT302', 'IT Infrastructure & Cloud Mgmt', 'Virtualization, VPCs & Load Balancers', ['VPC subnets isolate public gateways from private database tiers.'], ['Auto-scaling groups match compute to live HTTP demand.'], 'VPC Subnet CIDR', `console.log("10.0.1.0/24 -> 254 hosts");`, '10.0.1.0/24 -> 254 hosts', ['Difference between Public and Private Subnet?'], [{ q: 'Which AWS/Cloud component isolates network traffic into private ranges?', options: ['VPC', 'CSS', 'DOM', 'JWT'], answerIndex: 0 }]),
      base[3], base[4], base[5],
    ],
  },
  'CSE-AIML': {
    5: (base) => [
      base[0], base[1], base[2],
      makeSpecSubject('aiml-s5-stat', 'AI301', 'Statistical Learning & Feature Engg', 'PCA, Regularization & Cross-Validation', ['K-Fold CV prevents overfitting to a single train/val split.'], ['Standardize features before PCA or SVM.'], 'Z-Score Standardization', `x = [10, 20, 30]; mean = 20; std = 8.165\nprint([round((v-mean)/std, 2) for v in x])`, '[-1.22, 0.0, 1.22]', ['Why must scaler `.fit()` run only on training data?'], [{ q: 'Running PCA on unscaled features biases toward features with:', options: ['Smallest mean', 'Largest variance/scale', 'Alphabetical order', 'Missing values'], answerIndex: 1 }]),
      base[4], base[5],
    ],
    6: (base) => [
      base[0],
      makeSpecSubject('aiml-s6-nlp', 'AI302', 'Natural Language Processing (NLP)', 'Tokenization, BPE, TF-IDF & Word Embeddings', ['Subword BPE handles rare/unknown words cleanly in modern LLMs.'], ['Cosine similarity compares semantic closeness of dense vectors.'], 'TF-IDF Term Weight Concept', `import math\ntf, df, N = 3, 2, 100\nprint("TF-IDF:", round(tf * math.log(N / df), 2))`, 'TF-IDF: 11.74', ['Why do Transformers use BPE subword tokens instead of whole-word vocabularies?'], [{ q: 'BPE stands for:', options: ['Binary Page Encoding', 'Byte Pair Encoding', 'Back Propagation Error', 'Base Parameter Eval'], answerIndex: 1 }]),
      makeSpecSubject('aiml-s6-cv', 'AI303', 'Computer Vision & CNNs', 'Convolutions, Pooling & Object Detection (YOLO)', ['3x3 conv kernels extract spatial edges & textures with shared weights.'], ['BatchNorm stabilizes deep CNN activations.'], 'Conv2D Output Dimension', `W, K, P, S = 224, 3, 1, 2\nprint("Out size:", (W - K + 2*P)//S + 1)`, 'Out size: 112', ['Why is `1x1` convolution used in ResNet/Inception bottlenecks?'], [{ q: 'Max-Pooling with 2x2 stride 2 reduces spatial height & width by:', options: ['2x', '4x', '8x', 'No change'], answerIndex: 0 }]),
      base[3], base[4], base[5],
    ],
  },
  'CSE-DS': {
    5: (base) => [
      base[0], base[1], base[2],
      makeSpecSubject('ds-s5-eda', 'DS301', 'Exploratory Data Analysis & Viz', 'Outlier Detection (IQR), Distributions & Skew', ['IQR = Q3 - Q1; points outside `[Q1 - 1.5*IQR, Q3 + 1.5*IQR]` are statistical outliers.'], ['Use median/IQR instead of mean/std for skewed income/latency data.'], 'IQR Outlier Bounds', `q1, q3 = 25, 75; iqr = q3 - q1\nprint("Bounds:", [q1 - 1.5*iqr, q3 + 1.5*iqr])`, 'Bounds: [-50.0, 150.0]', ['When should you prefer Median over Mean?'], [{ q: 'Which metric is robust against extreme outliers?', options: ['Mean', 'Variance', 'Median', 'Range'], answerIndex: 2 }]),
      base[4], base[5],
    ],
    6: (base) => [
      base[0],
      makeSpecSubject('ds-s6-ts', 'DS302', 'Time-Series Forecasting & A/B Testing', 'ARIMA, Seasonality & Hypothesis p-Values', ['Stationarize time series via differencing before fitting ARIMA.'], ['`p < 0.05` rejects the null hypothesis at 95% confidence.'], 'Moving Average Forecaster', `series = [100, 110, 120, 130]\nprint("Next 3-pt MA:", sum(series[-3:]) / 3)`, 'Next 3-pt MA: 120.0', ['Explain Type I vs Type II error in A/B testing.'], [{ q: 'Rejecting a true null hypothesis is a:', options: ['Type I Error (False Positive)', 'Type II Error', 'Zero Error', 'Overfitting'], answerIndex: 0 }]),
      base[2], base[3], base[4], base[5],
    ],
  },
  'CSE-CYS': {
    5: (base) => [
      base[0], base[1], base[2],
      makeSpecSubject('cys-s5-eth', 'CY301', 'Ethical Hacking & Recon', 'Nmap, Enumeration & Vulnerability Scanning', ['Always obtain written Rules of Engagement before penetration testing.'], ['Minimize attack surface by closing unused listening ports.'], 'Check Open Local Ports', `nmap -sV -p 80,443,5432 target.internal`, 'Identifies service versions & open ports', ['Difference between Vulnerability Assessment and Penetration Testing?'], [{ q: 'Which tool is standard for network port & service discovery?', options: ['Nmap', 'Figma', 'Excel', 'Webpack'], answerIndex: 0 }]),
      base[4], base[5],
    ],
    6: (base) => [
      base[0], base[1],
      makeSpecSubject('cys-s6-forensics', 'CY302', 'Digital Forensics & Incident Response', 'Chain of Custody, Volatility & Log Triage', ['Acquire volatile RAM dumps before powering off a compromised host.'], ['SHA-256 hashes prove disk image integrity in court/audits.'], 'Verify Evidence SHA-256', `sha256sum disk_image.dd > evidence.sha256`, 'Generates tamper-evident forensic checksum', ['Why capture RAM before shutting down an attacked server?'], [{ q: 'Preserving cryptographic hash of disk evidence ensures:', options: ['Faster boot', 'Integrity / Chain of Custody', 'Compression', 'Encryption'], answerIndex: 1 }]),
      base[3], base[4], base[5],
    ],
  },
  'CSE-IOT': {
    5: (base) => [
      base[0], base[1], base[2],
      makeSpecSubject('iot-s5-wsn', 'IO301', 'Wireless Sensor Networks & Protocols', '6LoWPAN, CoAP, BLE & Zigbee Mesh', ['CoAP brings lightweight REST (`GET/POST`) over UDP for constrained nodes.'], ['Mesh routing self-heals when intermediate sensor nodes lose battery.'], 'CoAP vs HTTP Overhead', `print("CoAP header = 4 bytes over UDP vs HTTP/TCP heavier handshake")`, 'Ultra-low radio airtime overhead', ['Why does CoAP run over UDP instead of TCP?'], [{ q: 'Which IoT application protocol mimics REST over UDP with a 4-byte header?', options: ['FTP', 'CoAP', 'SMTP', 'SSH'], answerIndex: 1 }]),
      base[4], base[5],
    ],
    6: (base) => [
      base[0], base[1],
      makeSpecSubject('iot-s6-rtos', 'IO302', 'Embedded Linux & RTOS Firmware', 'FreeRTOS Scheduling, Watchdogs & OTA Updates', ['Hardware Watchdog Timers reset frozen MCUs automatically in remote fields.'], ['A/B partition OTA updates prevent bricking devices on power loss.'], 'Watchdog Kick Pattern', `// Feed watchdog inside healthy main control loop; reset if hung`, 'Prevents field device lockups', ['How do A/B partitions guarantee safe Over-The-Air (OTA) firmware updates?'], [{ q: 'A Watchdog Timer resets a microcontroller when:', options: ['Battery is full', 'Firmware hangs and fails to pet/kick timer', 'Wi-Fi connects', 'LED blinks'], answerIndex: 1 }]),
      base[3], base[4], base[5],
    ],
  },
};

export function getSemestersForBranch(branchId = 'CSE') {
  const branchMeta = SOA_BRANCHES.find((b) => b.id === branchId) || SOA_BRANCHES[0];

  // Semesters 1 & 2 are common 1st-year engineering foundations across all SOA B.Tech branches
  const sem1And2 = SEMESTERS_1_TO_4.slice(0, 2).map((sem) => ({
    ...sem,
    badge: `1ST YEAR • COMMON (${branchMeta.code}) • 6 SUBJECTS`,
  }));

  // Core / Electronics Branches (ECE, EEE, EE, ME, CE)
  if (CORE_BRANCHES_DATA[branchId]) {
    const coreMap = CORE_BRANCHES_DATA[branchId];
    const sems3to8 = [3, 4, 5, 6, 7, 8].map((semNum) => {
      const baseSemMeta = SEMESTERS_DATA.find((s) => s.semNumber === semNum);
      const subjects = coreMap[semNum];
      return {
        id: `sem-${semNum}`,
        year: baseSemMeta.year,
        semNumber: semNum,
        title: `Semester ${semNum} — ${branchMeta.name}`,
        badge: `YEAR ${baseSemMeta.year} • ${branchMeta.code} • ${subjects.length} SUBJECTS`,
        summary: `Official ${branchMeta.code} Semester ${semNum} curriculum (${subjects.map((s) => s.name.split(' ')[0]).join(', ')}).`,
        subjects,
      };
    });
    return [...sem1And2, ...sems3to8];
  }

  // Computing Branches (CSE + CSIT, CSE-AIML, CSE-DS, CSE-CYS, CSE-IOT)
  const specOverrides = CSE_SPECIALIZATIONS[branchId] || {};
  const computing3to8 = SEMESTERS_DATA.slice(2).map((sem) => {
    const overrideFn = specOverrides[sem.semNumber];
    const subjects = overrideFn ? overrideFn(sem.subjects) : sem.subjects;
    return {
      ...sem,
      badge: `YEAR ${sem.year} • ${branchMeta.code} • ${subjects.length} SUBJECTS`,
      subjects,
    };
  });

  return [...sem1And2, ...computing3to8];
}
