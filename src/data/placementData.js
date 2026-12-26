import { SQL_CODING_PROBLEMS } from './sqlCodingProblems';
import { ITER_EXTRA_COMPANIES, TIER23_CODING_PROBLEMS } from './iterCompaniesAndProblems';

export const PLATFORM_BRAND = 'thelabgen';

export const SAMPLE_RESUMES = [
  {
    id: 'third-yr-sde',
    label: '3rd Yr CSE (Weak Bullets, Good Stack)',
    cgpa: 8.4,
    branch: 'CSE',
    text: `Aarav Sharma
aarav.sharma.cse27@university.edu | +91-9876543210
github.com/aarav-dev

EDUCATION
B.Tech in Computer Science & Engineering — 8.42 CGPA (2023 - 2027)
Relevant Coursework: Data Structures & Algorithms, Operating Systems, DBMS, Computer Networks, OOP

TECHNICAL SKILLS
Languages: C++, JavaScript, TypeScript, Python, SQL
Frameworks & Tools: React, Node.js, Express, PostgreSQL, MongoDB, Docker, Git, Redis

PROJECTS
Campus Event & Attendance Portal | React, Node.js, PostgreSQL
- Worked on building a full-stack web application for university clubs and student registrations.
- Used PostgreSQL database for storing user records and login authentication with JWT.
- Helped in making the dashboard load faster for students during fest registrations.

Real-Time Chat & Collaborative Code Room | Socket.io, Express, Redis
- Made a real-time chat and code sharing app where multiple students can join rooms.
- Responsible for handling WebSocket events and storing session state.

EXPERIENCE & ACHIEVEMENTS
Web Development Lead — University Coding Society (2024 - Present)
- Assisted in organizing campus hackathons and mentoring junior students in web development.
- Solved 180+ DSA problems on LeetCode and GeeksforGeeks.`,
  },
  {
    id: 'third-yr-data-core',
    label: '3rd Yr ECE -> Software Pivot',
    cgpa: 7.9,
    branch: 'ECE',
    text: `Priya Nair
priya.nair@university.edu

EDUCATION
B.Tech in Electronics & Communication Engineering — 7.90 CGPA (2023 - 2027)
Coursework: OOP in C++, Embedded C, Python, DBMS

SKILLS
C, C++, Python, MySQL, HTML, CSS, Git, Linux

PROJECTS
Smart Energy Meter IoT Telemetry | C++, Python, MQTT
- Did data collection from microcontroller sensors and sent values to a Python script.
- Created charts to show power usage patterns over time.

Library Book Management System | Python, MySQL
- Built a CRUD system for issuing and returning books using SQL tables.
- Wrote queries for searching books by author and title.

ACHIEVEMENTS
- Participated in Smart India Hackathon internal campus round.`,
  },
  {
    id: 'strong-product-ready',
    label: '3rd Yr CSE (High-Fit Product Profile)',
    cgpa: 9.1,
    branch: 'CSE',
    text: `Rohan Kulkarni
rohan.k@university.edu | +91-9811122334 | linkedin.com/in/rohank | github.com/rohank-sys

EDUCATION
B.Tech in Computer Science & Engineering — 9.14 CGPA (2023 - 2027)
Coursework: Data Structures & Algorithms, OS, DBMS, Computer Networks, Distributed Systems

TECHNICAL SKILLS
Languages: C++, Java, Python, Go, TypeScript, SQL
Backend & Infra: Node.js, Spring Boot, Redis, Kafka, PostgreSQL, Docker, Kubernetes, AWS, Linux

EXPERIENCE
Software Engineering Intern — FinStack Systems (May 2025 - Jul 2025)
- Engineered an idempotent webhook retry pipeline in Go and Redis, reducing failed payment reconciliations by 43%.
- Optimized PostgreSQL composite indexes on transaction ledger queries, cutting p95 latency from 310ms to 48ms.

PROJECTS
Distributed Rate Limiter & API Gateway | Go, Redis, Docker
- Architected a sliding-window API rate limiter handling 12,000+ req/sec across 4 containerized replicas with <4ms overhead.
- Worked on adding Prometheus metrics dashboard for tracking throttled client IPs.

ACHIEVEMENTS
- Knight on LeetCode (Top 4.5%, 460+ problems across Graphs, DP, Trees) | Finalist at HackWithInfy.`,
  },
];

export const CAMPUS_COMPANIES = [
  {
    id: 'atlassian',
    name: 'Atlassian',
    shortCode: 'ATLS',
    tier: 'Super Dream / Product',
    firstVisitedYear: 2021,
    totalAlumniHired: 19,
    latestCtcLpa: 82.0,
    latestBaseLpa: 22.0,
    cgpaBar: 8.0,
    allowedBranches: ['CSE', 'IT', 'ECE'],
    idealProfile: 'Strong DSA (Sliding Window, Graphs, Trees), clean modular code design, API rate-limiting/concurrency fundamentals, and strong collaborative values.',
    skillWeights: {
      dsa: 95,
      backend: 80,
      coreCs: 75,
      systemDesign: 85,
      projects: 80,
    },
    mustHaveKeywords: ['c++', 'java', 'go', 'python', 'redis', 'api', 'distributed', 'docker', 'algorithms'],
    visitHistory: [
      {
        year: 2025,
        roles: ['SDE-1 (Backend & Cloud Platform)', 'Summer SDE Intern'],
        ctcBreakdown: '₹82.0 LPA Total (₹22L Base + ₹4L Joining + ~$65k RSU over 4 yrs)',
        internStipend: '₹1,30,000 / month',
        cgpaCutoff: 8.0,
        hiredCount: 5,
        rounds: [
          'Round 1: Hackerrank OA (90 mins — 3 Medium/Hard DSA problems)',
          'Round 2: Code Design / Low-Level Design (60 mins — Clean extensible OOP/API)',
          'Round 3: Data Structures & Problem Solving (60 mins — Live edge-case optimization)',
          'Round 4: Atlassian Values & Management Fit (45 mins)',
        ],
        questions: [
          {
            round: 'OA Coding',
            q: 'Design a per-customer Sliding Window API Rate Limiter supporting burst credits.',
            topic: 'Sliding Window / Queues',
            linkedProblemId: 'sliding-rate-limiter',
          },
          {
            round: 'Code Design',
            q: 'Implement an in-memory file router middleware matching wildcard paths (/api/*/v2/:id) with priority rules.',
            topic: 'Trie / Low-Level Design',
          },
          {
            round: 'Technical DSA',
            q: 'Compute total trapped rainwater across variable elevation bars & discuss streaming adaptation.',
            topic: 'Two Pointers / DP',
            linkedProblemId: 'trapping-rainwater',
          },
          {
            round: 'Values & HR',
            q: 'Tell me about a technical disagreement in a team project where you changed your own mind ("Open company, no bullshit").',
            topic: 'Behavioral',
          },
        ],
      },
      {
        year: 2024,
        roles: ['SDE-1'],
        ctcBreakdown: '₹76.5 LPA Total (₹21L Base + ₹3.5L Bonus + RSUs)',
        internStipend: '₹1,25,000 / month',
        cgpaCutoff: 8.0,
        hiredCount: 4,
        rounds: [
          'Round 1: Online Assessment (3 Coding Questions)',
          'Round 2: Browser/Backend Machine Coding (Snake Game / Cost Explorer)',
          'Round 3: DSA & System Scaling',
          'Round 4: Values Interview',
        ],
        questions: [
          {
            round: 'Machine Coding',
            q: 'Build a snake movement engine where snake grows every 5 moves and detect self-collision in O(1).',
            topic: 'Deque + HashSet',
          },
          {
            round: 'OA Coding',
            q: 'Find number of isolated service clusters in an adjacency matrix.',
            topic: 'Graphs / BFS',
            linkedProblemId: 'connected-clusters',
          },
        ],
      },
      {
        year: 2023,
        roles: ['SDE-1', '6-Month Intern'],
        ctcBreakdown: '₹64.0 LPA Total (₹19L Base + RSUs)',
        internStipend: '₹1,10,000 / month',
        cgpaCutoff: 7.5,
        hiredCount: 4,
        rounds: ['OA (3 DSA)', 'Code Design', 'DSA Deep-Dive', 'Values Round'],
        questions: [
          {
            round: 'Code Design',
            q: 'Design a weighted voting tally system that ranks top-K candidates in real time.',
            topic: 'HashMap + Custom Comparator',
          },
        ],
      },
      {
        year: 2021,
        roles: ['SDE-1 (First Campus Visit)'],
        ctcBreakdown: '₹52.0 LPA Total (₹16L Base + RSUs)',
        internStipend: '₹90,000 / month',
        cgpaCutoff: 7.5,
        hiredCount: 6,
        rounds: ['Hackerrank OA', 'DSA Round', 'System/Code Design', 'Values Round'],
        questions: [
          {
            round: 'OA Coding',
            q: 'Cherry Pickup / Maximum path reward across a 2D grid with obstacles.',
            topic: 'Dynamic Programming',
          },
        ],
      },
    ],
  },
  {
    id: 'amazon',
    name: 'Amazon',
    shortCode: 'AMZN',
    tier: 'Dream / FAANG',
    firstVisitedYear: 2018,
    totalAlumniHired: 64,
    latestCtcLpa: 45.5,
    latestBaseLpa: 19.5,
    cgpaBar: 7.0,
    allowedBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    idealProfile: 'Consistent Medium-Hard DSA mastery (Trees, Graphs, Sliding Window, DP), crisp OS/DBMS fundamentals, and STAR-formatted Amazon Leadership Principles stories.',
    skillWeights: {
      dsa: 95,
      backend: 70,
      coreCs: 85,
      systemDesign: 70,
      projects: 75,
    },
    mustHaveKeywords: ['c++', 'java', 'data structures', 'algorithms', 'os', 'dbms', 'aws', 'oop', 'latency'],
    visitHistory: [
      {
        year: 2025,
        roles: ['SDE-1', '6M SDE Intern (PPO Conversion)'],
        ctcBreakdown: '₹45.5 LPA Total (₹19.5L Base + ₹6.5L Yr1 Bonus + RSUs)',
        internStipend: '₹1,10,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 11,
        rounds: [
          'Round 1: OA (2 DSA Coding + Work Style Assessment on Leadership Principles)',
          'Round 2: Technical Interview I (2 Live DSA Questions — Trees & Sliding Window)',
          'Round 3: Bar Raiser Technical II (1 Hard Graph/DP + OS/DBMS + Customer Obsession LP)',
        ],
        questions: [
          {
            round: 'OA Coding',
            q: 'Find the longest contiguous packet stream with zero duplicate packet IDs.',
            topic: 'Sliding Window',
            linkedProblemId: 'longest-unique-substring',
          },
          {
            round: 'Technical I',
            q: 'Minimum jumps / relay hops needed to transmit payload from node 0 to node N-1.',
            topic: 'Greedy / DP',
            linkedProblemId: 'min-jumps-reach',
          },
          {
            round: 'Core CS & LP',
            q: 'Explain Virtual Memory, Page Fault handling, and B+ Tree indexing vs Hash indexing in databases.',
            topic: 'OS & DBMS',
          },
        ],
      },
      {
        year: 2024,
        roles: ['SDE-1', '2M Summer Intern'],
        ctcBreakdown: '₹44.0 LPA Total (₹19.0L Base + Sign-on + RSUs)',
        internStipend: '₹1,10,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 9,
        rounds: ['OA + Work Simulation', 'Technical I (DSA)', 'Technical II (DSA + CS Core + LP)'],
        questions: [
          {
            round: 'Technical I',
            q: 'Count connected fulfillment warehouse zones and compute max profit window.',
            topic: 'Graphs / Sliding Window',
            linkedProblemId: 'best-stock-window',
          },
          {
            round: 'Behavioral LP',
            q: 'Describe a time you delivered under a tight deadline by simplifying scope ("Bias for Action").',
            topic: 'Leadership Principles',
          },
        ],
      },
      {
        year: 2022,
        roles: ['SDE-1', 'Cloud Support Associate'],
        ctcBreakdown: '₹41.5 LPA (SDE-1) | ₹16.0 LPA (CSA)',
        internStipend: '₹80,000 / month',
        cgpaCutoff: 6.5,
        hiredCount: 16,
        rounds: ['Debugging + Coding OA', 'Technical I', 'Technical II', 'Bar Raiser'],
        questions: [
          {
            round: 'Technical II',
            q: 'Minimum edit operations to auto-correct misspelled product search queries.',
            topic: '2D Dynamic Programming',
            linkedProblemId: 'edit-distance-query',
          },
        ],
      },
      {
        year: 2018,
        roles: ['SDE-1 (First Campus Drive)'],
        ctcBreakdown: '₹28.5 LPA Total (₹13.5L Base + Bonus + RSUs)',
        internStipend: '₹50,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 7,
        rounds: ['Mettle OA (20 MCQs + 2 Coding)', '3 On-Campus Whiteboard DSA Rounds'],
        questions: [
          {
            round: 'Whiteboard Round',
            q: 'Serialize & Deserialize a Binary Tree and detect cycle in a directed dependency graph.',
            topic: 'Trees & Graphs',
          },
        ],
      },
    ],
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    shortCode: 'MSFT',
    tier: 'Dream / Product',
    firstVisitedYear: 2017,
    totalAlumniHired: 48,
    latestCtcLpa: 51.0,
    latestBaseLpa: 16.5,
    cgpaBar: 7.5,
    allowedBranches: ['CSE', 'IT', 'ECE'],
    idealProfile: 'Clean bug-free coding on Intervals, Trees, Matrices, and DP; strong OOP & Low-Level Design (Parking Lot / Cache); deep clarity on student projects.',
    skillWeights: {
      dsa: 90,
      backend: 75,
      coreCs: 85,
      systemDesign: 80,
      projects: 80,
    },
    mustHaveKeywords: ['c++', 'c#', 'java', 'python', 'oop', 'os', 'system design', 'azure', 'algorithms'],
    visitHistory: [
      {
        year: 2025,
        roles: ['Software Engineer (SWE)', 'SWE Intern (Engage / On-Campus)'],
        ctcBreakdown: '₹51.0 LPA Total (₹16.5L Base + ₹2.5L Joining + $35k Stock over 4 yrs)',
        internStipend: '₹1,25,000 / month',
        cgpaCutoff: 7.5,
        hiredCount: 8,
        rounds: [
          'Round 1: Codility OA (2 Medium-Hard problems in 75 mins — zero hidden test visibility)',
          'Round 2: DSA & Edge-Case Verification (45 mins)',
          'Round 3: Low-Level OOP Design + OS Concurrency (50 mins)',
          'Round 4: AA (As-Appropriate) Senior Engineering Manager Round',
        ],
        questions: [
          {
            round: 'Codility OA',
            q: 'Merge overlapping Teams meeting intervals and return minimum conference rooms required.',
            topic: 'Intervals / Sorting',
            linkedProblemId: 'merge-intervals',
          },
          {
            round: 'Technical II',
            q: 'Design an LRU Cache with thread-safe locking; explain Mutex vs Semaphore & Deadlock prevention.',
            topic: 'LLD + Operating Systems',
          },
          {
            round: 'AA Round',
            q: 'Trapping rainwater on elevation map + walk through the hardest bug you fixed in your resume project.',
            topic: 'Two Pointers + Resume Deep-Dive',
            linkedProblemId: 'trapping-rainwater',
          },
        ],
      },
      {
        year: 2023,
        roles: ['Software Engineer'],
        ctcBreakdown: '₹46.0 LPA Total (₹15.0L Base + Stock + Bonus)',
        internStipend: '₹1,25,000 / month',
        cgpaCutoff: 7.5,
        hiredCount: 9,
        rounds: ['Codility OA', 'Technical I', 'Technical II (LLD)', 'AA Manager Round'],
        questions: [
          {
            round: 'Technical I',
            q: 'Check bitwise power-of-two properties and count set bits across range 1..N.',
            topic: 'Bit Manipulation',
            linkedProblemId: 'bitwise-power-count',
          },
        ],
      },
      {
        year: 2017,
        roles: ['Associate Software Engineer (First Campus Visit)'],
        ctcBreakdown: '₹24.0 LPA Total (₹12.0L Base + Stock)',
        internStipend: '₹45,000 / month',
        cgpaCutoff: 8.0,
        hiredCount: 5,
        rounds: ['CoCubes OA', 'Group Fly Pen-and-Paper Coding', '2 Technical + 1 AA Round'],
        questions: [
          {
            round: 'Group Fly',
            q: 'Clone a linked list with random pointers in O(1) auxiliary space with clean modular helper functions.',
            topic: 'Linked List',
          },
        ],
      },
    ],
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    shortCode: 'RZPY',
    tier: 'Tier-1 FinTech / Core',
    firstVisitedYear: 2020,
    totalAlumniHired: 27,
    latestCtcLpa: 28.0,
    latestBaseLpa: 18.0,
    cgpaBar: 7.0,
    allowedBranches: ['CSE', 'IT', 'ECE'],
    idealProfile: 'Builders with real Backend/Full-Stack projects, REST APIs, database ACID transactions, concurrency/idempotency knowledge, and solid Medium DSA.',
    skillWeights: {
      dsa: 78,
      backend: 95,
      coreCs: 85,
      systemDesign: 85,
      projects: 92,
    },
    mustHaveKeywords: ['node.js', 'go', 'java', 'postgresql', 'mysql', 'redis', 'docker', 'rest', 'api', 'jwt', 'sql'],
    visitHistory: [
      {
        year: 2025,
        roles: ['SDE-1 (Core Payments & Ledger)'],
        ctcBreakdown: '₹28.0 LPA Total (₹18.0L Base + ₹2L Bonus + ₹8L ESOPs)',
        internStipend: '₹75,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 6,
        rounds: [
          'Round 1: OA (2 Medium DSA + 15 Backend/SQL/OS MCQs)',
          'Round 2: Live Machine Coding (90 mins — Build an extensible In-Memory Splitwise / Wallet)',
          'Round 3: Database Internals, Resume Architecture & Hiring Manager',
        ],
        questions: [
          {
            round: 'OA Coding',
            q: 'Implement a Sliding Window Rate Limiter for merchant payment webhooks.',
            topic: 'Sliding Window',
            linkedProblemId: 'sliding-rate-limiter',
          },
          {
            round: 'DBMS & FinTech',
            q: 'How do you prevent double-debiting when a user double-clicks "Pay"? Explain ACID isolation levels & idempotency keys.',
            topic: 'DBMS & Distributed Systems',
          },
        ],
      },
      {
        year: 2023,
        roles: ['SDE-1'],
        ctcBreakdown: '₹25.5 LPA Total (₹16.5L Base + ESOPs)',
        internStipend: '₹60,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 5,
        rounds: ['OA', 'Machine Coding Round', 'System Design & Projects', 'Culture Fit'],
        questions: [
          {
            round: 'OA Coding',
            q: 'Merge overlapping settlement batch windows.',
            topic: 'Intervals',
            linkedProblemId: 'merge-intervals',
          },
        ],
      },
      {
        year: 2020,
        roles: ['SDE-1 (First Campus Drive)'],
        ctcBreakdown: '₹19.0 LPA Total (₹14.0L Base + ESOPs)',
        internStipend: '₹45,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 4,
        rounds: ['Hackerearth OA', 'Machine Coding', 'Technical Architecture', 'HR'],
        questions: [
          {
            round: 'Machine Coding',
            q: 'Design an in-memory relational table supporting create, insert, and indexed WHERE queries.',
            topic: 'OOP / Machine Coding',
          },
        ],
      },
    ],
  },
  {
    id: 'nvidia',
    name: 'NVIDIA',
    shortCode: 'NVDA',
    tier: 'Tier-1 Systems / AI Infra',
    firstVisitedYear: 2019,
    totalAlumniHired: 22,
    latestCtcLpa: 31.5,
    latestBaseLpa: 18.0,
    cgpaBar: 8.0,
    allowedBranches: ['CSE', 'ECE', 'EEE'],
    idealProfile: 'Deep C/C++ memory model understanding, Operating Systems, Bit Manipulation, Computer Architecture, Linux, and Python/AI systems engineering.',
    skillWeights: {
      dsa: 82,
      backend: 65,
      coreCs: 98,
      systemDesign: 78,
      projects: 85,
    },
    mustHaveKeywords: ['c', 'c++', 'python', 'linux', 'os', 'cuda', 'pytorch', 'docker', 'memory', 'embedded'],
    visitHistory: [
      {
        year: 2025,
        roles: ['System Software Engineer', 'AI Infrastructure Engineer'],
        ctcBreakdown: '₹31.5 LPA Total (₹18.0L Base + ₹2.5L Bonus + ₹11L RSUs)',
        internStipend: '₹85,000 / month',
        cgpaCutoff: 8.0,
        hiredCount: 5,
        rounds: [
          'Round 1: Technical Test (C/C++ Output, OS Paging, Bitwise, 2 Coding Questions)',
          'Round 2: Systems & Low-Level C++ Interview (60 mins)',
          'Round 3: Algorithms, Concurrency & Project Deep-Dive (60 mins)',
        ],
        questions: [
          {
            round: 'OA & Systems',
            q: 'Verify power-of-two memory alignment & compute Hamming weight without branching loops.',
            topic: 'Bit Manipulation',
            linkedProblemId: 'bitwise-power-count',
          },
          {
            round: 'Systems Round',
            q: 'Stack vs Heap allocation, volatile keyword, cache coherence, and DMA vs CPU copy.',
            topic: 'C++ & Computer Architecture',
          },
          {
            round: 'Algorithms',
            q: 'Compute edit distance between token sequences with space-optimized 1D DP array.',
            topic: 'Dynamic Programming',
            linkedProblemId: 'edit-distance-query',
          },
        ],
      },
      {
        year: 2019,
        roles: ['System Software Engineer (First Campus Drive)'],
        ctcBreakdown: '₹20.5 LPA Total (₹13.5L Base + Stock)',
        internStipend: '₹50,000 / month',
        cgpaCutoff: 8.0,
        hiredCount: 4,
        rounds: ['Written C/OS/Arch Test', '2 Technical Interviews', 'Managerial HR'],
        questions: [
          {
            round: 'Technical I',
            q: 'Implement custom aligned_malloc(size, alignment) and aligned_free() in C.',
            topic: 'Pointers & Memory',
          },
        ],
      },
    ],
  },
  {
    id: 'jpmorgan',
    name: 'JP Morgan Chase & Co.',
    shortCode: 'JPMC',
    tier: 'Tier-1 Enterprise / FinTech',
    firstVisitedYear: 2016,
    totalAlumniHired: 112,
    latestCtcLpa: 19.75,
    latestBaseLpa: 15.5,
    cgpaBar: 7.5,
    allowedBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    idealProfile: 'Full-stack hackathon builders (React, Node/Spring, SQL, Git collaboration) with solid Easy-Medium DSA, OOP pillars, and strong communication.',
    skillWeights: {
      dsa: 72,
      backend: 85,
      coreCs: 78,
      systemDesign: 65,
      projects: 94,
    },
    mustHaveKeywords: ['react', 'java', 'python', 'javascript', 'sql', 'git', 'node.js', 'rest', 'oop'],
    visitHistory: [
      {
        year: 2025,
        roles: ['Software Engineer Program (SEP — Full Time & Intern via Code For Good)'],
        ctcBreakdown: '₹19.75 LPA Total (₹15.5L Base + ₹2.25L Relocation/Joining + ₹2L Bonus)',
        internStipend: '₹75,000 / month',
        cgpaCutoff: 7.5,
        hiredCount: 18,
        rounds: [
          'Round 1: Hackerrank Coding Test (2 Easy-Medium DSA in 60 mins)',
          'Round 2: HireVue AI Video Behavioral Interview (2 recorded questions)',
          'Round 3: 24-Hour Code For Good Hackathon (Mentor observation + Mentor 1:1 Technical)',
        ],
        questions: [
          {
            round: 'Hackerrank OA',
            q: 'Validate nested financial SWIFT message brackets and return minimum fixes.',
            topic: 'Stack',
            linkedProblemId: 'valid-brackets',
          },
          {
            round: 'Hackerrank OA',
            q: 'Find exact pair of ledger entries summing to target reconciliation balance.',
            topic: 'Arrays & Hashing',
            linkedProblemId: 'two-sum-ledger',
          },
          {
            round: 'Mentor 1:1',
            q: 'Walk through your Git branch strategy, REST API schema, and database normalization (1NF-3NF).',
            topic: 'Full-Stack & DBMS',
          },
        ],
      },
      {
        year: 2021,
        roles: ['Software Engineer (SEP)'],
        ctcBreakdown: '₹14.0 LPA Total (₹12.0L Base + ₹2L Bonus)',
        internStipend: '₹50,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 15,
        rounds: ['Coding OA', 'HireVue Video', 'Virtual Code For Good Hackathon'],
        questions: [
          {
            round: 'Mentor Technical',
            q: 'Difference between JWT vs Session cookies, SQL INNER vs LEFT JOIN, and React state lifecycle.',
            topic: 'Web & SQL',
          },
        ],
      },
      {
        year: 2016,
        roles: ['Associate Developer (First Campus Drive)'],
        ctcBreakdown: '₹9.5 LPA Total',
        internStipend: '₹30,000 / month',
        cgpaCutoff: 7.0,
        hiredCount: 12,
        rounds: ['Aptitude + Coding Test', 'Technical Interview', 'HR Round'],
        questions: [
          {
            round: 'Technical',
            q: 'Explain 4 pillars of OOP in Java/C++ with real banking domain classes.',
            topic: 'OOP',
          },
        ],
      },
    ],
  },
  {
    id: 'infosys-sp',
    name: 'Infosys (SP & DSE)',
    shortCode: 'INFY',
    tier: 'Core Digital / Specialist',
    firstVisitedYear: 2014,
    totalAlumniHired: 290,
    latestCtcLpa: 9.5,
    latestBaseLpa: 9.0,
    cgpaBar: 6.5,
    allowedBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    idealProfile: 'Strong algorithmic problem solving (Prefix Sums, Greedy, DP, Graphs) for Specialist Programmer (₹9.5 LPA), or clean Easy-Medium DSA + SQL for DSE (₹6.25 LPA).',
    skillWeights: {
      dsa: 84,
      backend: 65,
      coreCs: 75,
      systemDesign: 50,
      projects: 72,
    },
    mustHaveKeywords: ['python', 'java', 'c++', 'sql', 'dbms', 'oop', 'data structures', 'projects'],
    visitHistory: [
      {
        year: 2025,
        roles: ['Specialist Programmer (SP — ₹9.5 LPA)', 'Digital Specialist Engineer (DSE — ₹6.25 LPA)'],
        ctcBreakdown: 'SP: ₹9.5 LPA | DSE: ₹6.25 LPA (Zero bond)',
        internStipend: '₹25,000 / month (Mysore Training)',
        cgpaCutoff: 6.5,
        hiredCount: 34,
        rounds: [
          'Round 1: HackWithInfy / On-Campus Coding OA (3 Hours — Easy, Medium, Hard DP/Greedy)',
          'Round 2: 1-on-1 Technical Panel (45 mins — Live DSA + DBMS SQL + Resume Project)',
        ],
        questions: [
          {
            round: 'Coding OA',
            q: 'Count contiguous subarrays whose sum equals target threshold K.',
            topic: 'Prefix Sum + HashMap',
            linkedProblemId: 'subarray-sum-k',
          },
          {
            round: 'Coding OA (Hard)',
            q: 'Minimum jumps / energy boosters required to reach final checkpoint.',
            topic: 'Greedy / DP',
            linkedProblemId: 'min-jumps-reach',
          },
          {
            round: 'Panel Interview',
            q: 'Write SQL query to find 2nd highest salary per department using DENSE_RANK().',
            topic: 'SQL & DBMS',
          },
        ],
      },
      {
        year: 2014,
        roles: ['Systems Engineer (First Recorded Campus Batch)'],
        ctcBreakdown: '₹3.25 LPA (2014 Entry) -> Introduced SP/DSE Cadres in 2019',
        internStipend: '₹13,500 / month',
        cgpaCutoff: 6.0,
        hiredCount: 78,
        rounds: ['Quantitative & Logical Aptitude', 'Technical + HR Combined Interview'],
        questions: [
          {
            round: 'Technical',
            q: 'Explain SDLC phases, Primary vs Foreign Key, and write palindrome/prime check.',
            topic: 'CS Basics',
          },
        ],
      },
    ],
  },
  {
    id: 'tcs-prime',
    name: 'TCS (Prime & Digital)',
    shortCode: 'TCS',
    tier: 'Prime / Digital Cadre',
    firstVisitedYear: 2012,
    totalAlumniHired: 540,
    latestCtcLpa: 9.0,
    latestBaseLpa: 8.4,
    cgpaBar: 6.0,
    allowedBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    idealProfile: 'Fast accuracy in NQT Advanced Coding (Arrays, Two Pointers, Prefix Sum, Strings), clean resume projects, SQL queries, and core OOP/DBMS clarity.',
    skillWeights: {
      dsa: 70,
      backend: 65,
      coreCs: 78,
      systemDesign: 45,
      projects: 75,
    },
    mustHaveKeywords: ['java', 'python', 'c++', 'sql', 'dbms', 'html', 'javascript', 'oop', 'git'],
    visitHistory: [
      {
        year: 2025,
        roles: ['TCS Prime (₹9.0 LPA)', 'TCS Digital (₹7.0 LPA)', 'TCS Ninja (₹3.36 LPA)'],
        ctcBreakdown: 'Prime: ₹9.0 - 11.5 LPA | Digital: ₹7.0 LPA',
        internStipend: '₹20,000 / month',
        cgpaCutoff: 6.0,
        hiredCount: 68,
        rounds: [
          'Round 1: TCS NQT Integrated Test (Foundation + Advanced Quant + 2 Advanced Coding Qs)',
          'Round 2: TR + MR + HR Panel (In-Person Campus Interview — 40 mins)',
        ],
        questions: [
          {
            round: 'Advanced Coding OA',
            q: 'Find maximum profit buying and selling stock in a single transaction window.',
            topic: 'Sliding Window',
            linkedProblemId: 'best-stock-window',
          },
          {
            round: 'Advanced Coding OA',
            q: 'Count subarrays summing to K for sensor calibration logs.',
            topic: 'Prefix Sum',
            linkedProblemId: 'subarray-sum-k',
          },
          {
            round: 'TR + MR Panel',
            q: 'Explain every tech stack mentioned on your resume; difference between TRUNCATE, DELETE, and DROP.',
            topic: 'Resume & DBMS',
          },
        ],
      },
      {
        year: 2012,
        roles: ['Assistant Systems Engineer (First Recorded University Drive)'],
        ctcBreakdown: '₹3.15 LPA (2012) -> Digital launched 2018 -> Prime launched 2024',
        internStipend: 'N/A',
        cgpaCutoff: 6.0,
        hiredCount: 95,
        rounds: ['Aptitude + Email Writing', 'Technical + Managerial + HR'],
        questions: [
          {
            round: 'Technical',
            q: 'Pointers in C, Call by Value vs Reference, and OSI 7-Layer Networking Model.',
            topic: 'C & Computer Networks',
          },
        ],
      },
    ],
  },
  ...ITER_EXTRA_COMPANIES,
];

export const CODING_PROBLEMS = [
  // LEVEL 1: EASY (2nd-Year Foundation)
  {
    id: 'two-sum-ledger',
    number: '01',
    title: 'Two-Sum Ledger Reconciliation',
    difficulty: 'Easy',
    levelGate: 1,
    topic: 'Arrays & Hashing',
    companies: ['jpmorgan', 'tcs-prime', 'infosys-sp'],
    askedTags: ['JP Morgan OA 2025', 'TCS Digital 2024'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(n)',
    description:
      'Given an array of integer transaction amounts `nums` and an integer `target`, return the indices `[i, j]` (`i < j`) of the two transactions such that they add up to `target`. You may assume each input has exactly one valid pair, and you cannot use the same element twice.',
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6.' },
    ],
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i], target <= 10^9'],
    hints: [
      'A brute-force nested loop takes O(n^2). Can you store previously seen numbers in a Hash Map?',
      'For each element x at index i, check if (target - x) already exists in your map in O(1) time.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(nums, target) {\n  // Store value -> index in a Map for O(n) lookup\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
      python: `def solve(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    for i, val in enumerate(nums):\n        need = target - val\n        if need in seen:\n            return [seen[need], i]\n        seen[val] = i\n    return []`,
      cpp: `vector<int> solve(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int need = target - nums[i];\n        if (seen.count(need)) return {seen[need], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}`,
      java: `public int[] solve(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n        int need = target - nums[i];\n        if (seen.containsKey(need)) return new int[]{seen.get(need), i};\n        seen.put(nums[i], i);\n    }\n    return new int[]{};\n}`,
    },
    testCases: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-4, 8, 12, -1], 8], expected: [0, 2] },
    ],
  },
  {
    id: 'valid-brackets',
    number: '02',
    title: 'Valid SWIFT Bracket Expression',
    difficulty: 'Easy',
    levelGate: 1,
    topic: 'Stack',
    companies: ['jpmorgan', 'infosys-sp', 'tcs-prime'],
    askedTags: ['JP Morgan OA 2025', 'Infosys DSE 2024'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(n)',
    description:
      'Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, return `true` if the input string is structurally valid. Open brackets must be closed by the same type of brackets in the exact LIFO order.',
    examples: [
      { input: 's = "({[]})"', output: 'true', explanation: 'Every bracket closes in valid nested LIFO order.' },
      { input: 's = "(]"', output: 'false', explanation: 'Mismatched closing bracket.' },
    ],
    constraints: ['1 <= s.length <= 10^4', 's consists of parentheses only: ()[]{}'],
    hints: [
      'Push opening brackets onto a stack.',
      'Whenever you see a closing bracket, check that the top of the stack matches its corresponding opener.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(s) {\n  const stack = [];\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  for (const ch of s) {\n    if (ch === '(' || ch === '[' || ch === '{') {\n      stack.push(ch);\n    } else if (stack.pop() !== pairs[ch]) {\n      return false;\n    }\n  }\n  return stack.length === 0;\n}`,
      python: `def solve(s: str) -> bool:\n    stack = []\n    pairs = {')': '(', ']': '[', '}': '{'}\n    for ch in s:\n        if ch in '([{':\n            stack.append(ch)\n        elif not stack or stack.pop() != pairs[ch]:\n            return False\n    return len(stack) == 0`,
      cpp: `bool solve(string s) {\n    stack<char> st;\n    for (char c : s) {\n        if (c == '(' || c == '[' || c == '{') st.push(c);\n        else {\n            if (st.empty()) return false;\n            char t = st.top(); st.pop();\n            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) return false;\n        }\n    }\n    return st.empty();\n}`,
      java: `public boolean solve(String s) {\n    Deque<Character> st = new ArrayDeque<>();\n    for (char c : s.toCharArray()) {\n        if (c == '(') st.push(')');\n        else if (c == '[') st.push(']');\n        else if (c == '{') st.push('}');\n        else if (st.isEmpty() || st.pop() != c) return false;\n    }\n    return st.isEmpty();\n}`,
    },
    testCases: [
      { args: ['()[]{}'], expected: true },
      { args: ['({[]})'], expected: true },
      { args: ['(]'], expected: false },
      { args: ['((('], expected: false },
    ],
  },
  {
    id: 'best-stock-window',
    number: '03',
    title: 'Best Window to Buy & Sell Stock',
    difficulty: 'Easy',
    levelGate: 1,
    topic: 'Sliding Window',
    companies: ['amazon', 'tcs-prime', 'jpmorgan'],
    askedTags: ['Amazon Intern 2024', 'TCS Prime OA 2025'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(1)',
    description:
      'Given an array `prices` where `prices[i]` is the price of a compute unit on day `i`, maximize your profit by choosing a single day to buy and a future day to sell. Return the maximum profit achievable, or `0` if no profit is possible.',
    examples: [
      { input: 'prices = [7, 1, 5, 3, 6, 4]', output: '5', explanation: 'Buy on day 1 (price 1) and sell on day 4 (price 6) -> 6 - 1 = 5.' },
      { input: 'prices = [7, 6, 4, 3, 1]', output: '0', explanation: 'Monotonically decreasing prices yield 0 profit.' },
    ],
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    hints: [
      'Track the running minimum price seen so far as you scan left to right.',
      'At each index, candidate profit = prices[i] - minPriceSoFar.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(prices) {\n  let minPrice = Infinity;\n  let maxProfit = 0;\n  for (const p of prices) {\n    if (p < minPrice) minPrice = p;\n    else if (p - minPrice > maxProfit) maxProfit = p - minPrice;\n  }\n  return maxProfit;\n}`,
      python: `def solve(prices: list[int]) -> int:\n    min_p, best = float('inf'), 0\n    for p in prices:\n        min_p = min(min_p, p)\n        best = max(best, p - min_p)\n    return best`,
      cpp: `int solve(vector<int>& prices) {\n    int minP = INT_MAX, best = 0;\n    for (int p : prices) {\n        minP = min(minP, p);\n        best = max(best, p - minP);\n    }\n    return best;\n}`,
      java: `public int solve(int[] prices) {\n    int minP = Integer.MAX_VALUE, best = 0;\n    for (int p : prices) {\n        minP = Math.min(minP, p);\n        best = Math.max(best, p - minP);\n    }\n    return best;\n}`,
    },
    testCases: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
      { args: [[2, 9, 1, 11]], expected: 10 },
      { args: [[5]], expected: 0 },
    ],
  },
  {
    id: 'bitwise-power-count',
    number: '04',
    title: 'Memory Alignment & Hamming Weight',
    difficulty: 'Easy',
    levelGate: 1,
    topic: 'Bit Manipulation',
    companies: ['nvidia', 'microsoft', 'bosch'],
    askedTags: ['NVIDIA Systems OA 2025', 'Microsoft 2023'],
    timeTarget: 'O(log n)',
    spaceTarget: 'O(1)',
    description:
      'Given a positive integer `n`, return a 2-element array `[isPowerOfTwo, setBitCount]` where `isPowerOfTwo` is `1` if `n` is an exact power of two (else `0`), and `setBitCount` is the number of `1` bits in the binary representation of `n`.',
    examples: [
      { input: 'n = 16', output: '[1, 1]', explanation: '16 is 10000 in binary -> power of two (1), with 1 set bit.' },
      { input: 'n = 13', output: '[0, 3]', explanation: '13 is 1101 in binary -> not power of two (0), with 3 set bits.' },
    ],
    constraints: ['1 <= n <= 10^9'],
    hints: [
      'Brian Kernighan trick: n & (n - 1) clears the lowest set bit of n.',
      'A positive integer n is a power of two if and only if (n & (n - 1)) === 0.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(n) {\n  const isPow2 = n > 0 && (n & (n - 1)) === 0 ? 1 : 0;\n  let bits = 0;\n  let cur = n;\n  while (cur > 0) {\n    cur &= cur - 1;\n    bits++;\n  }\n  return [isPow2, bits];\n}`,
      python: `def solve(n: int) -> list[int]:\n    is_pow2 = 1 if (n > 0 and (n & (n - 1)) == 0) else 0\n    bits, cur = 0, n\n    while cur:\n        cur &= cur - 1\n        bits += 1\n    return [is_pow2, bits]`,
      cpp: `vector<int> solve(int n) {\n    int isPow2 = (n > 0 && (n & (n - 1)) == 0) ? 1 : 0;\n    int bits = 0, cur = n;\n    while (cur > 0) { cur &= (cur - 1); bits++; }\n    return {isPow2, bits};\n}`,
      java: `public int[] solve(int n) {\n    int isPow2 = (n > 0 && (n & (n - 1)) == 0) ? 1 : 0;\n    return new int[]{isPow2, Integer.bitCount(n)};\n}`,
    },
    testCases: [
      { args: [16], expected: [1, 1] },
      { args: [13], expected: [0, 3] },
      { args: [1], expected: [1, 1] },
      { args: [255], expected: [0, 8] },
    ],
  },

  // LEVEL 2: MEDIUM (3rd-Year Core OA Bar)
  {
    id: 'sliding-rate-limiter',
    number: '05',
    title: 'Sliding-Window API Rate Limiter',
    difficulty: 'Medium',
    levelGate: 2,
    topic: 'Sliding Window / Queues',
    companies: ['atlassian', 'razorpay'],
    askedTags: ['Atlassian OA 2025', 'Razorpay OA 2025'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(n)',
    description:
      'An API gateway allows at most `limit` requests within any sliding window of `windowSec` seconds (inclusive: `[t - windowSec + 1, t]`). Given sorted request arrival timestamps `timestamps` (in seconds), `limit`, and `windowSec`, return a boolean array indicating whether each request is allowed (`true`) or throttled (`false`). Rejected requests do NOT count toward future quotas.',
    examples: [
      {
        input: 'timestamps = [1, 2, 3, 4, 7], limit = 3, windowSec = 5',
        output: '[true, true, true, false, true]',
        explanation: 'At t=4, window [0..4] already has 3 accepted requests (1,2,3) -> false. At t=7, window [3..7] only has (3) -> true.',
      },
    ],
    constraints: ['1 <= timestamps.length <= 10^5', 'timestamps is non-decreasing'],
    hints: [
      'Maintain a queue of ACCEPTED timestamps.',
      'Before deciding for timestamp t, evict accepted timestamps older than (t - windowSec + 1) from the front of the queue.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(timestamps, limit, windowSec) {\n  const accepted = [];\n  let head = 0;\n  const out = [];\n  for (const t of timestamps) {\n    while (head < accepted.length && accepted[head] < t - windowSec + 1) {\n      head++;\n    }\n    if (accepted.length - head < limit) {\n      accepted.push(t);\n      out.push(true);\n    } else {\n      out.push(false);\n    }\n  }\n  return out;\n}`,
      python: `from collections import deque\ndef solve(timestamps: list[int], limit: int, windowSec: int) -> list[bool]:\n    q, out = deque(), []\n    for t in timestamps:\n        while q and q[0] < t - windowSec + 1:\n            q.popleft()\n        if len(q) < limit:\n            q.append(t)\n            out.append(True)\n        else:\n            out.append(False)\n    return out`,
      cpp: `vector<bool> solve(vector<int>& timestamps, int limit, int windowSec) {\n    deque<int> q;\n    vector<bool> out;\n    for (int t : timestamps) {\n        while (!q.empty() && q.front() < t - windowSec + 1) q.pop_front();\n        if ((int)q.size() < limit) { q.push_back(t); out.push_back(true); }\n        else out.push_back(false);\n    }\n    return out;\n}`,
      java: `public boolean[] solve(int[] timestamps, int limit, int windowSec) {\n    Deque<Integer> q = new ArrayDeque<>();\n    boolean[] out = new boolean[timestamps.length];\n    for (int i = 0; i < timestamps.length; i++) {\n        int t = timestamps[i];\n        while (!q.isEmpty() && q.peekFirst() < t - windowSec + 1) q.pollFirst();\n        if (q.size() < limit) { q.offerLast(t); out[i] = true; }\n    }\n    return out;\n}`,
    },
    testCases: [
      { args: [[1, 2, 3, 4, 7], 3, 5], expected: [true, true, true, false, true] },
      { args: [[1, 1, 1, 2], 2, 10], expected: [true, true, false, false] },
      { args: [[1, 5, 10, 15], 1, 4], expected: [true, true, true, true] },
    ],
  },
  {
    id: 'longest-unique-substring',
    number: '06',
    title: 'Longest Unique Packet Substring',
    difficulty: 'Medium',
    levelGate: 2,
    topic: 'Sliding Window',
    companies: ['amazon', 'microsoft'],
    askedTags: ['Amazon OA 2025', 'Microsoft SWE 2024'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(min(n, charset))',
    description:
      'Given a string `s` representing character packet markers, find the length of the longest contiguous substring without duplicate characters.',
    examples: [
      { input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with length 3.' },
      { input: 's = "pwwkew"', output: '3', explanation: 'The answer is "wke", with length 3.' },
    ],
    constraints: ['0 <= s.length <= 5 * 10^4'],
    hints: [
      'Use two pointers (left, right) and a Map recording the last seen index of each character.',
      'If s[right] was seen at >= left, jump left directly to lastSeen + 1.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(s) {\n  const last = new Map();\n  let left = 0, best = 0;\n  for (let r = 0; r < s.length; r++) {\n    const ch = s[r];\n    if (last.has(ch) && last.get(ch) >= left) {\n      left = last.get(ch) + 1;\n    }\n    last.set(ch, r);\n    best = Math.max(best, r - left + 1);\n  }\n  return best;\n}`,
      python: `def solve(s: str) -> int:\n    last, left, best = {}, 0, 0\n    for r, ch in enumerate(s):\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = r\n        best = max(best, r - left + 1)\n    return best`,
      cpp: `int solve(string s) {\n    vector<int> last(256, -1);\n    int left = 0, best = 0;\n    for (int r = 0; r < (int)s.size(); r++) {\n        if (last[(unsigned char)s[r]] >= left) left = last[(unsigned char)s[r]] + 1;\n        last[(unsigned char)s[r]] = r;\n        best = max(best, r - left + 1);\n    }\n    return best;\n}`,
      java: `public int solve(String s) {\n    Map<Character, Integer> last = new HashMap<>();\n    int left = 0, best = 0;\n    for (int r = 0; r < s.length(); r++) {\n        char c = s.charAt(r);\n        if (last.containsKey(c) && last.get(c) >= left) left = last.get(c) + 1;\n        last.put(c, r);\n        best = Math.max(best, r - left + 1);\n    }\n    return best;\n}`,
    },
    testCases: [
      { args: ['abcabcbb'], expected: 3 },
      { args: ['bbbbb'], expected: 1 },
      { args: ['pwwkew'], expected: 3 },
      { args: [''], expected: 0 },
    ],
  },
  {
    id: 'merge-intervals',
    number: '07',
    title: 'Merge Overlapping Meeting Windows',
    difficulty: 'Medium',
    levelGate: 2,
    topic: 'Intervals / Sorting',
    companies: ['microsoft', 'razorpay', 'amazon'],
    askedTags: ['Microsoft Codility OA 2025', 'Razorpay 2023'],
    timeTarget: 'O(n log n)',
    spaceTarget: 'O(n)',
    description:
      'Given an array of intervals where `intervals[i] = [start_i, end_i]`, merge all overlapping intervals and return an array of the non-overlapping intervals covering the input.',
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: '[1,3] and [2,6] overlap into [1,6].' },
    ],
    constraints: ['1 <= intervals.length <= 10^4', '0 <= start_i <= end_i <= 10^4'],
    hints: [
      'Sort intervals in ascending order by start_i.',
      'Compare each interval start with the end of the last merged interval.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(intervals) {\n  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);\n  const merged = [sorted[0].slice()];\n  for (let i = 1; i < sorted.length; i++) {\n    const prev = merged[merged.length - 1];\n    if (sorted[i][0] <= prev[1]) {\n      prev[1] = Math.max(prev[1], sorted[i][1]);\n    } else {\n      merged.push(sorted[i].slice());\n    }\n  }\n  return merged;\n}`,
      python: `def solve(intervals: list[list[int]]) -> list[list[int]]:\n    intervals.sort(key=lambda x: x[0])\n    merged = [intervals[0][:]]\n    for s, e in intervals[1:]:\n        if s <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], e)\n        else:\n            merged.append([s, e])\n    return merged`,
      cpp: `vector<vector<int>> solve(vector<vector<int>>& intervals) {\n    sort(intervals.begin(), intervals.end());\n    vector<vector<int>> res = {intervals[0]};\n    for (size_t i = 1; i < intervals.size(); i++) {\n        if (intervals[i][0] <= res.back()[1]) res.back()[1] = max(res.back()[1], intervals[i][1]);\n        else res.push_back(intervals[i]);\n    }\n    return res;\n}`,
      java: `public int[][] solve(int[][] intervals) {\n    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));\n    List<int[]> res = new ArrayList<>();\n    for (int[] cur : intervals) {\n        if (res.isEmpty() || cur[0] > res.get(res.size() - 1)[1]) res.add(cur.clone());\n        else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);\n    }\n    return res.toArray(new int[0][]);\n}`,
    },
    testCases: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[5, 7], [1, 3]]], expected: [[1, 3], [5, 7]] },
    ],
  },
  {
    id: 'subarray-sum-k',
    number: '08',
    title: 'Subarray Sum Equals Threshold K',
    difficulty: 'Medium',
    levelGate: 2,
    topic: 'Prefix Sum & Hashing',
    companies: ['infosys-sp', 'tcs-prime', 'amazon'],
    askedTags: ['Infosys SP OA 2025', 'TCS Prime OA 2025'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(n)',
    description:
      'Given an integer array `nums` (which may include negative values) and an integer `k`, return the total number of contiguous subarrays whose sum equals `k`.',
    examples: [
      { input: 'nums = [1, 1, 1], k = 2', output: '2', explanation: 'Subarrays [1,1] at indices (0..1) and (1..2).' },
      { input: 'nums = [1, 2, 3], k = 3', output: '2', explanation: 'Subarrays [1,2] and [3].' },
    ],
    constraints: ['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000'],
    hints: [
      'Why does Sliding Window fail here? Because nums[i] can be negative!',
      'Maintain running prefixSum and a frequency map of prefixSums seen so far (initialized with {0: 1}). Add freq[prefixSum - k] at each step.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(nums, k) {\n  const freq = new Map([[0, 1]]);\n  let sum = 0, count = 0;\n  for (const x of nums) {\n    sum += x;\n    if (freq.has(sum - k)) count += freq.get(sum - k);\n    freq.set(sum, (freq.get(sum) || 0) + 1);\n  }\n  return count;\n}`,
      python: `def solve(nums: list[int], k: int) -> int:\n    freq = {0: 1}\n    s = count = 0\n    for x in nums:\n        s += x\n        count += freq.get(s - k, 0)\n        freq[s] = freq.get(s, 0) + 1\n    return count`,
      cpp: `int solve(vector<int>& nums, int k) {\n    unordered_map<int, int> freq = {{0, 1}};\n    int sum = 0, count = 0;\n    for (int x : nums) {\n        sum += x;\n        if (freq.count(sum - k)) count += freq[sum - k];\n        freq[sum]++;\n    }\n    return count;\n}`,
      java: `public int solve(int[] nums, int k) {\n    Map<Integer, Integer> freq = new HashMap<>();\n    freq.put(0, 1);\n    int sum = 0, count = 0;\n    for (int x : nums) {\n        sum += x;\n        count += freq.getOrDefault(sum - k, 0);\n        freq.put(sum, freq.getOrDefault(sum, 0) + 1);\n    }\n    return count;\n}`,
    },
    testCases: [
      { args: [[1, 1, 1], 2], expected: 2 },
      { args: [[1, 2, 3], 3], expected: 2 },
      { args: [[3, 4, 7, 2, -3, 1, 4, 2], 7], expected: 4 },
    ],
  },
  {
    id: 'connected-clusters',
    number: '09',
    title: 'Connected Server Clusters (BFS / DFS)',
    difficulty: 'Medium',
    levelGate: 2,
    topic: 'Graphs',
    companies: ['atlassian', 'amazon', 'microsoft'],
    askedTags: ['Atlassian OA 2024', 'Amazon SDE 2024'],
    timeTarget: 'O(V^2)',
    spaceTarget: 'O(V)',
    description:
      'You are given an `n x n` symmetric binary matrix `isConnected` where `isConnected[i][j] = 1` if server `i` and server `j` are directly linked, and `0` otherwise. Return the total number of isolated connected server clusters.',
    examples: [
      { input: 'isConnected = [[1,1,0],[1,1,0],[0,0,1]]', output: '2', explanation: 'Servers {0,1} form cluster 1; server {2} forms cluster 2.' },
    ],
    constraints: ['1 <= n <= 200', 'isConnected[i][i] == 1'],
    hints: [
      'Iterate over all nodes 0..n-1; whenever a node is unvisited, increment clusters and run DFS/BFS to mark its component.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(isConnected) {\n  const n = isConnected.length;\n  const vis = new Array(n).fill(false);\n  let clusters = 0;\n\n  const dfs = (u) => {\n    vis[u] = true;\n    for (let v = 0; v < n; v++) {\n      if (isConnected[u][v] === 1 && !vis[v]) dfs(v);\n    }\n  };\n\n  for (let i = 0; i < n; i++) {\n    if (!vis[i]) {\n      clusters++;\n      dfs(i);\n    }\n  }\n  return clusters;\n}`,
      python: `def solve(isConnected: list[list[int]]) -> int:\n    n = len(isConnected)\n    vis = [False] * n\n    def dfs(u):\n        vis[u] = True\n        for v in range(n):\n            if isConnected[u][v] == 1 and not vis[v]:\n                dfs(v)\n    ans = 0\n    for i in range(n):\n        if not vis[i]:\n            ans += 1\n            dfs(i)\n    return ans`,
      cpp: `int solve(vector<vector<int>>& g) {\n    int n = g.size(), ans = 0;\n    vector<bool> vis(n, false);\n    auto dfs = [&](auto& self, int u) -> void {\n        vis[u] = true;\n        for (int v = 0; v < n; v++) if (g[u][v] && !vis[v]) self(self, v);\n    };\n    for (int i = 0; i < n; i++) if (!vis[i]) { ans++; dfs(dfs, i); }\n    return ans;\n}`,
      java: `public int solve(int[][] g) {\n    int n = g.length, ans = 0;\n    boolean[] vis = new boolean[n];\n    for (int i = 0; i < n; i++) {\n        if (!vis[i]) { ans++; dfs(g, vis, i); }\n    }\n    return ans;\n}\nprivate void dfs(int[][] g, boolean[] vis, int u) {\n    vis[u] = true;\n    for (int v = 0; v < g.length; v++) if (g[u][v] == 1 && !vis[v]) dfs(g, vis, v);\n}`,
    },
    testCases: [
      { args: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], expected: 2 },
      { args: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], expected: 3 },
      { args: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], expected: 1 },
    ],
  },

  // LEVEL 3: HARD (Super-Dream & Product Bar)
  {
    id: 'min-jumps-reach',
    number: '10',
    title: 'Minimum Relay Hops to Destination',
    difficulty: 'Hard',
    levelGate: 3,
    topic: 'Dynamic Programming / Greedy',
    companies: ['amazon', 'infosys-sp'],
    askedTags: ['Amazon Technical I 2025', 'Infosys SP Hard 2025'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(1)',
    description:
      'Given a 0-indexed array of integers `nums` where `nums[i]` represents the maximum forward hop length from node `i`, return the minimum number of hops required to reach index `n - 1` starting from index `0`. The test cases guarantee index `n - 1` is reachable.',
    examples: [
      { input: 'nums = [2, 3, 1, 1, 4]', output: '2', explanation: 'Hop 0 -> 1 (max range 3), then 1 -> 4 in 2 hops.' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i] <= 1000'],
    hints: [
      'Think of BFS levels on a 1D array: maintain currentEnd (end of current hop range) and farthest (max reachable from current level).',
      'Whenever index i reaches currentEnd, commit a hop and set currentEnd = farthest.',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(nums) {\n  let hops = 0, curEnd = 0, farthest = 0;\n  for (let i = 0; i < nums.length - 1; i++) {\n    farthest = Math.max(farthest, i + nums[i]);\n    if (i === curEnd) {\n      hops++;\n      curEnd = farthest;\n    }\n  }\n  return hops;\n}`,
      python: `def solve(nums: list[int]) -> int:\n    hops = cur_end = farthest = 0\n    for i in range(len(nums) - 1):\n        farthest = max(farthest, i + nums[i])\n        if i == cur_end:\n            hops += 1\n            cur_end = farthest\n    return hops`,
      cpp: `int solve(vector<int>& nums) {\n    int hops = 0, curEnd = 0, farthest = 0;\n    for (int i = 0; i < (int)nums.size() - 1; i++) {\n        farthest = max(farthest, i + nums[i]);\n        if (i == curEnd) { hops++; curEnd = farthest; }\n    }\n    return hops;\n}`,
      java: `public int solve(int[] nums) {\n    int hops = 0, curEnd = 0, farthest = 0;\n    for (int i = 0; i < nums.length - 1; i++) {\n        farthest = Math.max(farthest, i + nums[i]);\n        if (i == curEnd) { hops++; curEnd = farthest; }\n    }\n    return hops;\n}`,
    },
    testCases: [
      { args: [[2, 3, 1, 1, 4]], expected: 2 },
      { args: [[2, 3, 0, 1, 4]], expected: 2 },
      { args: [[1, 1, 1, 1]], expected: 3 },
      { args: [[5]], expected: 0 },
    ],
  },
  {
    id: 'trapping-rainwater',
    number: '11',
    title: 'Trapping Rainwater Across Elevation Bars',
    difficulty: 'Hard',
    levelGate: 3,
    topic: 'Two Pointers / DP',
    companies: ['atlassian', 'microsoft', 'amazon'],
    askedTags: ['Atlassian Technical 2025', 'Microsoft AA Round 2025'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(1)',
    description:
      'Given `n` non-negative integers `height` representing an elevation map where the width of each bar is `1`, compute how much water can be trapped after raining.',
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: '6 units of rainwater are trapped between elevation peaks.' },
    ],
    constraints: ['1 <= height.length <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    hints: [
      'Water above index i depends on min(maxLeft, maxRight) - height[i].',
      'Use two pointers l and r with running leftMax and rightMax to achieve O(1) extra space!',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(height) {\n  let l = 0, r = height.length - 1;\n  let leftMax = 0, rightMax = 0, water = 0;\n  while (l < r) {\n    if (height[l] <= height[r]) {\n      leftMax = Math.max(leftMax, height[l]);\n      water += leftMax - height[l];\n      l++;\n    } else {\n      rightMax = Math.max(rightMax, height[r]);\n      water += rightMax - height[r];\n      r--;\n    }\n  }\n  return water;\n}`,
      python: `def solve(height: list[int]) -> int:\n    l, r = 0, len(height) - 1\n    lmax = rmax = water = 0\n    while l < r:\n        if height[l] <= height[r]:\n            lmax = max(lmax, height[l])\n            water += lmax - height[l]\n            l += 1\n        else:\n            rmax = max(rmax, height[r])\n            water += rmax - height[r]\n            r -= 1\n    return water`,
      cpp: `int solve(vector<int>& h) {\n    int l = 0, r = (int)h.size() - 1, lmax = 0, rmax = 0, water = 0;\n    while (l < r) {\n        if (h[l] <= h[r]) { lmax = max(lmax, h[l]); water += lmax - h[l++]; }\n        else { rmax = max(rmax, h[r]); water += rmax - h[r--]; }\n    }\n    return water;\n}`,
      java: `public int solve(int[] h) {\n    int l = 0, r = h.length - 1, lmax = 0, rmax = 0, water = 0;\n    while (l < r) {\n        if (h[l] <= h[r]) { lmax = Math.max(lmax, h[l]); water += lmax - h[l++]; }\n        else { rmax = Math.max(rmax, h[r]); water += rmax - h[r--]; }\n    }\n    return water;\n}`,
    },
    testCases: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[3, 2, 1]], expected: 0 },
    ],
  },
  {
    id: 'edit-distance-query',
    number: '12',
    title: 'Query Auto-Correct Edit Distance',
    difficulty: 'Hard',
    levelGate: 3,
    topic: '2D Dynamic Programming',
    companies: ['amazon', 'nvidia'],
    askedTags: ['Amazon Technical II 2022', 'NVIDIA Algorithms 2025'],
    timeTarget: 'O(m * n)',
    spaceTarget: 'O(min(m, n))',
    description:
      'Given two strings `word1` and `word2`, return the minimum number of single-character operations (insert, delete, or replace) required to convert `word1` into `word2`.',
    examples: [
      { input: 'word1 = "horse", word2 = "ros"', output: '3', explanation: 'horse -> rorse -> rose -> ros (3 operations).' },
    ],
    constraints: ['0 <= word1.length, word2.length <= 500'],
    hints: [
      'Define dp[i][j] as minimum edits to convert word1[0..i-1] into word2[0..j-1].',
      'If characters match, dp[i][j] = dp[i-1][j-1]; otherwise 1 + min(insert, delete, replace).',
    ],
    fnName: 'solve',
    starterCode: {
      javascript: `function solve(word1, word2) {\n  const m = word1.length, n = word2.length;\n  let prev = Array.from({ length: n + 1 }, (_, j) => j);\n  for (let i = 1; i <= m; i++) {\n    const cur = [i];\n    for (let j = 1; j <= n; j++) {\n      if (word1[i - 1] === word2[j - 1]) cur[j] = prev[j - 1];\n      else cur[j] = 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);\n    }\n    prev = cur;\n  }\n  return prev[n];\n}`,
      python: `def solve(word1: str, word2: str) -> int:\n    m, n = len(word1), len(word2)\n    prev = list(range(n + 1))\n    for i in range(1, m + 1):\n        cur = [i] + [0] * n\n        for j in range(1, n + 1):\n            if word1[i - 1] == word2[j - 1]: cur[j] = prev[j - 1]\n            else: cur[j] = 1 + min(prev[j - 1], prev[j], cur[j - 1])\n        prev = cur\n    return prev[n]`,
      cpp: `int solve(string w1, string w2) {\n    int m = w1.size(), n = w2.size();\n    vector<int> prev(n + 1);\n    iota(prev.begin(), prev.end(), 0);\n    for (int i = 1; i <= m; i++) {\n        vector<int> cur(n + 1); cur[0] = i;\n        for (int j = 1; j <= n; j++) {\n            if (w1[i - 1] == w2[j - 1]) cur[j] = prev[j - 1];\n            else cur[j] = 1 + min({prev[j - 1], prev[j], cur[j - 1]});\n        }\n        prev = move(cur);\n    }\n    return prev[n];\n}`,
      java: `public int solve(String w1, String w2) {\n    int m = w1.length(), n = w2.length();\n    int[] prev = new int[n + 1];\n    for (int j = 0; j <= n; j++) prev[j] = j;\n    for (int i = 1; i <= m; i++) {\n        int[] cur = new int[n + 1]; cur[0] = i;\n        for (int j = 1; j <= n; j++) {\n            if (w1.charAt(i - 1) == w2.charAt(j - 1)) cur[j] = prev[j - 1];\n            else cur[j] = 1 + Math.min(prev[j - 1], Math.min(prev[j], cur[j - 1]));\n        }\n        prev = cur;\n    }\n    return prev[n];\n}`,
    },
    testCases: [
      { args: ['horse', 'ros'], expected: 3 },
      { args: ['intention', 'execution'], expected: 5 },
      { args: ['', 'abc'], expected: 3 },
    ],
  },
  ...SQL_CODING_PROBLEMS,
  ...TIER23_CODING_PROBLEMS,
];
