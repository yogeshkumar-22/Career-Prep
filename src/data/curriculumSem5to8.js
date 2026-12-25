export const SEMESTERS_5_TO_8 = [
  {
    id: 'sem-5',
    year: 3,
    semNumber: 5,
    title: 'Semester 5 — DBMS, CN, DAA, Compilers, AI & Aptitude',
    badge: '3RD YEAR • 6 SUBJECTS',
    summary: 'DBMS, Computer Networks, DAA (DP/Greedy), Compiler Design, AI Search & Placement Aptitude.',
    subjects: [
      {
        id: 'sem5-dbms',
        code: 'CS301',
        name: 'Database Management Systems (DBMS)',
        credits: 4,
        chapters: [
          {
            id: 'dbms-acid-indexing',
            number: '01',
            title: 'Normalization, ACID Transactions & B+ Tree Indexing',
            readTime: '14 min',
            keyTakeaways: [
              '1NF -> 2NF -> 3NF -> BCNF eliminates redundancy and update anomalies.',
              'ACID: Atomicity, Consistency, Isolation, Durability.',
              'B+ Trees keep data pointers in linked leaf nodes for fast range queries.',
            ],
            notes: ['Razorpay & FinTech interviews test ACID isolation levels and `SELECT ... FOR UPDATE`.'],
            codeTitle: '2nd Highest Salary per Department (SQL)',
            code: `SELECT dept_id, salary FROM (
  SELECT dept_id, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
) t WHERE rnk = 2;`,
            output: 'Returns exact 2nd highest unique salary per department',
            vivaQuestions: ['Difference between DELETE, TRUNCATE, and DROP?'],
            quiz: [
              {
                q: 'Which SQL command removes all rows quickly without logging individual row deletions?',
                options: ['DELETE', 'TRUNCATE', 'REMOVE', 'DROP'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'lang-sql',
            linkedInterviewTopic: 'DBMS',
          },
          {
            id: 'dbms-sql-ddl-dml-constraints',
            number: '02',
            title: 'SQL Statements (DDL, DML, DCL), Constraints & Keys',
            readTime: '12 min',
            keyTakeaways: [
              'DDL (CREATE, ALTER, DROP, TRUNCATE) defines schema; DML (SELECT, INSERT, UPDATE, DELETE) manipulates rows; DCL (GRANT, REVOKE) manages privileges.',
              '5 Core Constraints: NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY (referential integrity), and CHECK (domain integrity).',
              'DELETE logs row-by-row and supports WHERE + rollback; TRUNCATE deallocates all pages instantly; DROP removes data and schema.',
            ],
            notes: [
              'Primary Key allows 0 NULLs and max 1 per table (clustered index by default); Unique Key allows NULL and multiple per table.',
              'Always use parameterized queries / prepared statements to prevent SQL Injection attacks.',
            ],
            codeTitle: 'Constraints, Composite Primary Key & Safe Table Design',
            code: `CREATE TABLE Departments (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE Employees (
  emp_id INT PRIMARY KEY,
  email VARCHAR(100) UNIQUE,
  salary NUMERIC(10, 2) CHECK (salary > 0),
  dept_id INT REFERENCES Departments(dept_id) ON DELETE CASCADE
);`,
            output: 'Enforces entity, domain, and referential integrity at the DB layer',
            vivaQuestions: [
              'What is the difference between DROP, TRUNCATE, and DELETE?',
              'How does a Composite Primary Key work in a Many-to-Many junction table?',
            ],
            quiz: [
              {
                q: 'Which constraint enforces domain integrity by limiting values allowed in a column?',
                options: ['FOREIGN KEY', 'CHECK', 'UNIQUE', 'DEFAULT'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'lang-sql',
            linkedInterviewTopic: 'SQL',
          },
          {
            id: 'dbms-sql-joins-set-ops',
            number: '03',
            title: 'SQL Joins, Self Joins, UNION & The NOT IN NULL Trap',
            readTime: '15 min',
            keyTakeaways: [
              'INNER JOIN returns matched rows; LEFT/RIGHT OUTER JOIN preserves unmatched rows from one side; FULL OUTER JOIN preserves both.',
              'Self Join pairs a table with itself (e.g., Employee e JOIN Employee m ON e.mgr_id = m.emp_id) for hierarchies.',
              'NOT IN returns an EMPTY set if the subquery contains any NULL value—use WHERE col IS NOT NULL or NOT EXISTS instead.',
            ],
            notes: [
              'UNION deduplicates combined result sets (extra sort/hash cost); UNION ALL keeps all rows and is faster.',
              'INTERSECT returns rows common to both SELECT queries; MINUS / EXCEPT returns rows in the first not in the second.',
            ],
            codeTitle: 'Self Join + Safe NOT EXISTS vs NOT IN NULL Trap',
            code: `-- Employees earning more than their manager (Self Join)
SELECT e.name AS employee, m.name AS manager
FROM Employee e
INNER JOIN Employee m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- Safe exclusion when subquery column may contain NULLs
SELECT * FROM runners r
WHERE NOT EXISTS (
  SELECT 1 FROM races rc WHERE rc.winner_id = r.id
);`,
            output: 'Avoids empty-set bug caused by NULLs in NOT IN',
            vivaQuestions: [
              'Why does `id NOT IN (2, 3, NULL)` always return 0 rows in SQL?',
              'When should you use UNION ALL instead of UNION?',
            ],
            quiz: [
              {
                q: 'What does `SELECT * FROM runners WHERE id NOT IN (SELECT winner_id FROM races)` return if `winner_id` has a NULL?',
                options: ['All runners', 'Only runners with NULL id', 'An empty set (0 rows)', 'A syntax error'],
                answerIndex: 2,
              },
            ],
            linkedDocId: 'lang-sql',
            linkedInterviewTopic: 'SQL',
          },
          {
            id: 'dbms-sql-window-analytics',
            number: '04',
            title: 'Aggregations, CTEs, Window Functions & Nth Highest Salary',
            readTime: '16 min',
            keyTakeaways: [
              'SQL logical execution order: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
              'ROW_NUMBER() assigns unique sequential numbers; RANK() leaves gaps on ties; DENSE_RANK() has no gaps on ties.',
              'CTEs (WITH ... AS) break complex cohort, retention, and deduplication queries into readable stages.',
            ],
            notes: [
              'Deduplicate rows cleanly using `ROW_NUMBER() OVER (PARTITION BY cols ORDER BY id) > 1`.',
              'Use `1.0 * numerator / NULLIF(denominator, 0)` to avoid integer division truncation and divide-by-zero errors.',
            ],
            codeTitle: 'Department Highest Salary & Deduplication via CTE + Window Functions',
            code: `WITH DeptRanked AS (
  SELECT d.name AS department, e.name AS employee, e.salary,
         DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rnk
  FROM Employee e
  INNER JOIN Department d ON e.department_id = d.id
)
SELECT department, employee, salary
FROM DeptRanked
WHERE rnk = 1;`,
            output: 'Returns top earner(s) per department including ties',
            vivaQuestions: [
              'Why is WHERE evaluated before GROUP BY while HAVING is evaluated after?',
              'Compare ROW_NUMBER(), RANK(), and DENSE_RANK() with an example.',
            ],
            quiz: [
              {
                q: 'Which window function should you use to return all tied items at rank 1 without skipping rank 2?',
                options: ['ROW_NUMBER()', 'DENSE_RANK()', 'NTILE(2)', 'LAG()'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'lang-sql',
            linkedInterviewTopic: 'SQL',
          },
          {
            id: 'dbms-sql-internals-tuning',
            number: '05',
            title: 'Indexes, Views, Triggers, Cursors, Stored Procedures & OLTP vs OLAP',
            readTime: '14 min',
            keyTakeaways: [
              'Clustered Index defines physical row order (max 1/table); Non-Clustered Index is a separate lookup structure; Heap has no indexes.',
              'Views are virtual tables for abstraction/security; Stored Procedures are precompiled modular SQL routines.',
              'OLTP optimizes high-concurrency short transactions (normalized); OLAP optimizes complex historical analytics (denormalized).',
            ],
            notes: [
              'Use `EXPLAIN ANALYZE` / Execution Plans to spot full table scans vs index seeks.',
              'Isolation levels in ascending strictness: Read Uncommitted < Read Committed < Repeatable Read < Serializable.',
            ],
            codeTitle: 'Execution Plan Check & Safe Transaction Isolation',
            code: `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
BEGIN;
SELECT balance FROM accounts WHERE account_id = 101 FOR UPDATE;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 101;
COMMIT;`,
            output: 'Prevents dirty reads and concurrent lost updates',
            vivaQuestions: [
              'What is Lock Escalation and when does SQL Server trigger it?',
              'What are Magic Tables (INSERTED / DELETED) inside DML triggers?',
            ],
            quiz: [
              {
                q: 'What is a table with neither a Clustered Index nor a Non-Clustered Index called?',
                options: ['View', 'Heap', 'Cursor', 'Data Mart'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'lang-sql',
            linkedInterviewTopic: 'SQL',
          },
        ],
      },
      {
        id: 'sem5-cn',
        code: 'CS302',
        name: 'Computer Networks',
        credits: 4,
        chapters: [
          {
            id: 'cn-tcp-http',
            number: '01',
            title: 'OSI Model, TCP 3-Way Handshake & HTTP/HTTPS',
            readTime: '12 min',
            keyTakeaways: [
              'TCP guarantees ordered delivery (`SYN -> SYN-ACK -> ACK`); UDP is low-latency & connectionless.',
              'HTTPS adds TLS encryption over TCP.',
            ],
            notes: ['URL flow: DNS Lookup -> TCP Handshake -> TLS Handshake -> HTTP Request -> Render.'],
            codeTitle: 'HTTP Status Code Quick Reference',
            code: `const codes = { 200: "OK", 401: "Unauthorized", 429: "Too Many Requests", 503: "Unavailable" };
console.log(codes[429]);`,
            output: 'Too Many Requests',
            vivaQuestions: ['Difference between TCP and UDP with real-world examples?'],
            quiz: [
              {
                q: 'Which HTTP status code indicates rate limiting?',
                options: ['401', '403', '429', '502'],
                answerIndex: 2,
              },
            ],
            linkedInterviewTopic: 'CN',
          },
        ],
      },
      {
        id: 'sem5-daa',
        code: 'CS303',
        name: 'Design & Analysis of Algorithms',
        credits: 4,
        chapters: [
          {
            id: 'daa-dp-greedy',
            number: '01',
            title: 'Dynamic Programming vs Greedy & NP-Completeness',
            readTime: '13 min',
            keyTakeaways: [
              'Greedy makes locally optimal choices (Dijkstra, Interval Scheduling).',
              'DP solves overlapping subproblems with optimal substructure.',
            ],
            notes: ['Define DP state, recurrence relation, and base cases before coding.'],
            codeTitle: '0/1 Knapsack Space-Optimized 1D DP',
            code: `function knapsack(weights, values, W) {
  const dp = new Array(W + 1).fill(0);
  for (let i = 0; i < weights.length; i++)
    for (let w = W; w >= weights[i]; w--)
      dp[w] = Math.max(dp[w], values[i] + dp[w - weights[i]]);
  return dp[W];
}
console.log("Max Value:", knapsack([1, 3, 4], [15, 20, 30], 4));`,
            output: 'Max Value: 35',
            vivaQuestions: ['Difference between P, NP, NP-Complete, and NP-Hard?'],
            quiz: [
              {
                q: 'Two defining properties required for Dynamic Programming are:',
                options: ['Sorting & Hashing', 'Overlapping Subproblems & Optimal Substructure', 'Recursion & Pointers', 'Divide & Merge'],
                answerIndex: 1,
              },
            ],
            linkedProblemId: 'edit-distance-query',
          },
        ],
      },
      {
        id: 'sem5-compiler',
        code: 'CS304',
        name: 'Compiler Design',
        credits: 3,
        chapters: [
          {
            id: 'comp-phases',
            number: '01',
            title: 'Lexical Analysis, LL(1)/LR Parsers & ASTs',
            readTime: '10 min',
            keyTakeaways: [
              'Phases: Lexical -> Syntax (AST) -> Semantic -> Intermediate Code -> Optimization -> Target Code.',
              'LL(1) is Top-Down (recursive descent); LR(1)/LALR is Bottom-Up (shift-reduce).',
            ],
            notes: ['Left-recursion must be eliminated before building an LL(1) top-down parser.'],
            codeTitle: 'Simple Tokenizer (Lexer) in JavaScript',
            code: `const tokens = "x = 10 + 25".match(/[a-zA-Z_]+|\\d+|[=+]/g);
console.log(tokens);`,
            output: '["x", "=", "10", "+", "25"]',
            vivaQuestions: ['Difference between a Compiler and an Interpreter / JIT?'],
            quiz: [
              {
                q: 'Which compiler phase checks type mismatches and undeclared variables?',
                options: ['Lexical Analysis', 'Semantic Analysis', 'Code Generation', 'Peephole Optimization'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem5-ai',
        code: 'CS305',
        name: 'Artificial Intelligence & Search',
        credits: 3,
        chapters: [
          {
            id: 'ai-astar',
            number: '01',
            title: 'Uninformed vs Informed Search (BFS, A*, Minimax)',
            readTime: '11 min',
            keyTakeaways: [
              'A* evaluates `f(n) = g(n) + h(n)` and is optimal if heuristic `h(n)` is admissible (never overestimates).',
              'Alpha-Beta pruning optimizes Minimax game trees without changing the final decision.',
            ],
            notes: ['Manhattan distance is an admissible heuristic for 4-directional grid pathfinding.'],
            codeTitle: 'Manhattan Heuristic for A* Grid',
            code: `const manhattan = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
console.log("h(n) =", manhattan([1, 2], [4, 6]));`,
            output: 'h(n) = 7',
            vivaQuestions: ['What makes an A* heuristic admissible vs consistent?'],
            quiz: [
              {
                q: 'A* search is guaranteed to find the shortest path if `h(n)` is:',
                options: ['Random', 'Admissible (never overestimates)', 'Exponential', 'Zero everywhere'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem5-aptitude',
        code: 'HS301',
        name: 'Placement Aptitude & Reasoning',
        credits: 2,
        chapters: [
          {
            id: 'apt-quant',
            number: '01',
            title: 'Permutations, Probability, Time-Work & Puzzles',
            readTime: '10 min',
            keyTakeaways: [
              'TCS NQT, JP Morgan, and Infosys Round 1 screen heavily on speed in Quant & Logical Puzzles.',
              'If A finishes work in `x` days and B in `y` days, together they finish in `(x*y)/(x+y)` days.',
            ],
            notes: ['Memorize fraction-to-percentage equivalents (`1/6 = 16.67%`, `1/8 = 12.5%`) to halve calculation time.'],
            codeTitle: 'Combination nCr & Probability Helper',
            code: `import math
print("Ways to pick 3 from 8:", math.comb(8, 3))`,
            output: 'Ways to pick 3 from 8: 56',
            vivaQuestions: ['Classic Interview Puzzle: How do you measure 45 minutes using two 60-minute non-uniform ropes?'],
            quiz: [
              {
                q: 'In how many ways can 5 students sit in a row if 2 specific students must sit together?',
                options: ['24', '48', '96', '120'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sem-6',
    year: 3,
    semNumber: 6,
    title: 'Semester 6 — Web APIs, Security, Data Mining & OA Prep',
    badge: '3RD YEAR • 6 SUBJECTS',
    summary: 'Web Technologies, Cryptography & Security, Data Mining, Software Testing, Mobile Dev & OA Patterns.',
    subjects: [
      {
        id: 'sem6-web',
        code: 'CS306',
        name: 'Web Technologies & REST APIs',
        credits: 4,
        chapters: [
          {
            id: 'web-rest-auth',
            number: '01',
            title: 'RESTful APIs, JWT Authentication & CORS',
            readTime: '11 min',
            keyTakeaways: [
              'Stateless REST APIs use HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) cleanly.',
              'JWTs consist of `Header.Payload.Signature` signed with HMAC/RSA.',
            ],
            notes: ['Always hash passwords with `bcrypt` or `argon2` with per-user salts.'],
            codeTitle: 'Idempotent Payment Webhook Handler',
            code: `function processWebhook(seen, key, amt) {
  if (seen.has(key)) return { status: "DUPLICATE_IGNORED", debited: 0 };
  seen.add(key);
  return { status: "CHARGED", debited: amt };
}
const s = new Set();
console.log(processWebhook(s, "tx_1", 500), processWebhook(s, "tx_1", 500));`,
            output: '{ status: "CHARGED", debited: 500 } { status: "DUPLICATE_IGNORED", debited: 0 }',
            vivaQuestions: ['Difference between Authentication and Authorization?'],
            quiz: [
              {
                q: 'Which HTTP method is NOT idempotent by default?',
                options: ['GET', 'PUT', 'DELETE', 'POST'],
                answerIndex: 3,
              },
            ],
            linkedDocId: 'tech-react',
            linkedInterviewTopic: 'Web Dev',
          },
        ],
      },
      {
        id: 'sem6-sec',
        code: 'CS307',
        name: 'Cryptography & Network Security',
        credits: 4,
        chapters: [
          {
            id: 'sec-crypto-owasp',
            number: '01',
            title: 'Symmetric/Asymmetric Crypto, TLS & OWASP Top 10',
            readTime: '12 min',
            keyTakeaways: [
              'AES is fast symmetric encryption; RSA/ECDH exchanges keys asymmetrically.',
              'Use Parameterized Queries (Prepared Statements) to prevent SQL Injection.',
            ],
            notes: ['Store session tokens in `HttpOnly; Secure; SameSite=Lax` cookies to mitigate XSS & CSRF.'],
            codeTitle: 'Safe Parameterized SQL vs Vulnerable Concatenation',
            code: `// SAFE: Query parameters are never parsed as SQL syntax
const query = "SELECT * FROM users WHERE email = $1";
const params = [userInputEmail];`,
            output: 'Blocks SQL injection payloads like "\' OR 1=1 --"',
            vivaQuestions: ['How does Diffie-Hellman establish a shared secret over an insecure channel?'],
            quiz: [
              {
                q: 'Which cookie flag prevents client-side JavaScript from reading `document.cookie`?',
                options: ['Secure', 'HttpOnly', 'Path', 'Max-Age'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem6-mining',
        code: 'CS308',
        name: 'Data Mining & Warehousing',
        credits: 3,
        chapters: [
          {
            id: 'dm-etl-kmeans',
            number: '01',
            title: 'OLAP vs OLTP, Star Schema & K-Means Clustering',
            readTime: '10 min',
            keyTakeaways: [
              'OLTP handles fast transactional writes; OLAP handles analytical aggregations.',
              'Apriori discovers frequent itemsets using Support & Confidence.',
            ],
            notes: ['Star Schema centers a Fact Table surrounded by denormalized Dimension Tables.'],
            codeTitle: '1D K-Means Centroid Assignment Step',
            code: `pts = [2, 4, 10, 12]
c1, c2 = 3.0, 11.0
clusters = {1: [p for p in pts if abs(p-c1) < abs(p-c2)], 2: [p for p in pts if abs(p-c1) >= abs(p-c2)]}
print(clusters)`,
            output: '{1: [2, 4], 2: [10, 12]}',
            vivaQuestions: ['Difference between Classification (Supervised) and Clustering (Unsupervised)?'],
            quiz: [
              {
                q: 'Which system is optimized for real-time banking transactions?',
                options: ['OLAP', 'OLTP', 'Data Lake', 'Star Schema'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem6-testing',
        code: 'CS309',
        name: 'Software Testing & Quality Assurance',
        credits: 3,
        chapters: [
          {
            id: 'qa-pyramid',
            number: '01',
            title: 'Testing Pyramid, Mocking & CI Automation',
            readTime: '9 min',
            keyTakeaways: [
              'Testing Pyramid: Many fast Unit Tests -> Integration Tests -> Few E2E Browser Tests.',
              'Boundary Value Analysis tests edge inputs (`0`, `-1`, `MAX_INT`).',
            ],
            notes: ['Automated CI test gates catch regressions before code ever merges to `main`.'],
            codeTitle: 'Minimal Unit Test Assertion Pattern',
            code: `function assertEqual(actual, expected, msg) {
  if (actual !== expected) throw new Error(\`\${msg}: got \${actual}\`);
}
assertEqual(2 + 2, 4, "Addition works");`,
            output: 'Passes silently on match; throws descriptive error on regression',
            vivaQuestions: ['Difference between Stubs and Mocks in unit testing?'],
            quiz: [
              {
                q: 'Which layer of the Testing Pyramid should have the highest count of fast tests?',
                options: ['Manual QA', 'End-to-End UI', 'Unit Tests', 'Load Tests'],
                answerIndex: 2,
              },
            ],
          },
        ],
      },
      {
        id: 'sem6-mobile',
        code: 'CS310',
        name: 'Mobile Application Development',
        credits: 3,
        chapters: [
          {
            id: 'mob-lifecycle',
            number: '01',
            title: 'Component Lifecycle, Offline Cache & API Sync',
            readTime: '9 min',
            keyTakeaways: [
              'Mobile apps must handle intermittent networks gracefully with local SQLite/AsyncStorage caches.',
              'Keep the UI thread (60fps) free by offloading heavy work to background workers.',
            ],
            notes: ['React Native & Flutter let you ship iOS and Android from one shared codebase.'],
            codeTitle: 'Optimistic UI Update Pattern',
            code: `// Update UI immediately, rollback only if network request fails
function toggleLike(liked, count) { return { liked: !liked, count: liked ? count - 1 : count + 1 }; }
console.log(toggleLike(false, 19));`,
            output: '{ liked: true, count: 20 }',
            vivaQuestions: ['How do you prevent jank when rendering a 10,000-item mobile feed? (Virtualized FlatList)'],
            quiz: [
              {
                q: 'What pattern makes mobile interactions feel instant before the server responds?',
                options: ['Polling', 'Optimistic UI Update', 'Blocking I/O', 'Memory Leak'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem6-oa',
        code: 'CS311',
        name: 'Competitive Coding & OA Patterns',
        credits: 2,
        chapters: [
          {
            id: 'oa-prefix-sliding',
            number: '01',
            title: 'Prefix Sum + HashMap vs Two Pointers',
            readTime: '12 min',
            keyTakeaways: [
              'Use Two Pointers / Sliding Window when array elements are non-negative.',
              'Use Prefix Sum + HashMap when negative numbers are allowed.',
            ],
            notes: ['Directly tested in Infosys SP, TCS Prime, Amazon, and Atlassian OAs.'],
            codeTitle: 'Subarray Sum Equals K (O(n))',
            code: `function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let sum = 0, ans = 0;
  for (const x of nums) {
    sum += x;
    ans += freq.get(sum - k) || 0;
    freq.set(sum, (freq.get(sum) || 0) + 1);
  }
  return ans;
}
console.log(subarraySum([1, 2, 3], 3));`,
            output: '2',
            vivaQuestions: ['Why does Sliding Window fail on `subarraySum` when negative integers exist?'],
            quiz: [
              {
                q: 'Why initialize `freq` with `{0: 1}` in Prefix Sum problems?',
                options: ['To avoid division by zero', 'To count subarrays starting from index 0', 'To sort the map', 'For space optimization'],
                answerIndex: 1,
              },
            ],
            linkedProblemId: 'subarray-sum-k',
          },
        ],
      },
    ],
  },
  {
    id: 'sem-7',
    year: 4,
    semNumber: 7,
    title: 'Semester 7 — System Design, ML, Deep Learning & Big Data',
    badge: '4TH YEAR • 6 SUBJECTS',
    summary: 'System Design, Machine Learning, Deep Learning, Big Data, IoT & Technical Interview Prep.',
    subjects: [
      {
        id: 'sem7-sysdesign',
        code: 'CS401',
        name: 'Distributed Systems & System Design',
        credits: 4,
        chapters: [
          {
            id: 'sys-caching-lb',
            number: '01',
            title: 'Load Balancing, Caching, Sharding & Rate Limiting',
            readTime: '14 min',
            keyTakeaways: [
              'Consistent Hashing minimizes key remapping when nodes scale.',
              'Cache-Aside checks Redis first -> on miss, queries DB and populates Redis with TTL.',
            ],
            notes: ['Atlassian, Amazon & Razorpay test Rate Limiter, LRU Cache, and URL Shortener designs.'],
            codeTitle: 'Sliding Window Rate Check',
            code: `function allow(log, now, limit = 3, win = 10) {
  while (log.length && log[0] <= now - win) log.shift();
  if (log.length < limit) { log.push(now); return true; }
  return false;
}
const l = [];
console.log([1, 2, 3, 4, 12].map(t => allow(l, t)));`,
            output: '[true, true, true, false, true]',
            vivaQuestions: ['Explain CAP Theorem and CP vs AP tradeoffs.'],
            quiz: [
              {
                q: 'Which caching strategy loads data into Redis only on a cache miss?',
                options: ['Write-Through', 'Cache-Aside', 'Write-Behind', 'Broadcast'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'tech-sysdesign',
            linkedProblemId: 'sliding-rate-limiter',
          },
        ],
      },
      {
        id: 'sem7-ml',
        code: 'CS402',
        name: 'Machine Learning Foundations',
        credits: 4,
        chapters: [
          {
            id: 'ml-regression-eval',
            number: '01',
            title: 'Bias-Variance Tradeoff, Gradient Descent & Metrics',
            readTime: '12 min',
            keyTakeaways: [
              'High Bias = Underfitting; High Variance = Overfitting.',
              'Use Precision/Recall/F1-Score on imbalanced datasets.',
            ],
            notes: ['Gradient Descent updates weights iteratively: `w = w - lr * dLoss/dw`.'],
            codeTitle: '1-Step Gradient Descent Update (Python)',
            code: `w, lr, x, y_true = 0.0, 0.1, 2.0, 6.0
w = w - lr * (2 * (w * x - y_true) * x)
print(f"Updated weight w = {w:.2f}")`,
            output: 'Updated weight w = 2.40',
            vivaQuestions: ['Difference between L1 (Lasso) and L2 (Ridge) regularization?'],
            quiz: [
              {
                q: '99% train accuracy vs 62% validation accuracy indicates:',
                options: ['Underfitting', 'Overfitting (High Variance)', 'Data Leakage', 'Zero Gradient'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem7-dl',
        code: 'CS403',
        name: 'Deep Learning & Neural Networks',
        credits: 4,
        chapters: [
          {
            id: 'dl-transformers',
            number: '01',
            title: 'Backpropagation, CNNs & Transformer Self-Attention',
            readTime: '12 min',
            keyTakeaways: [
              'ReLU (`max(0, x)`) mitigates vanishing gradients compared to Sigmoid.',
              'Self-Attention computes `softmax(QK^T / sqrt(d_k)) · V` in parallel across tokens.',
            ],
            notes: ['Transformers replaced sequential RNNs because attention parallelizes cleanly on GPUs.'],
            codeTitle: 'ReLU & Softmax Activation (Python)',
            code: `import math
logits = [2.0, 1.0, 0.1]
exps = [math.exp(z) for z in logits]
probs = [round(e / sum(exps), 3) for e in exps]
print("Softmax probs:", probs)`,
            output: 'Softmax probs: [0.659, 0.242, 0.099]',
            vivaQuestions: ['Why do Transformers scale dot-product attention by `sqrt(d_k)`?'],
            quiz: [
              {
                q: 'Which activation function outputs probabilities summing to 1 for multi-class output?',
                options: ['ReLU', 'Tanh', 'Softmax', 'Dropout'],
                answerIndex: 2,
              },
            ],
          },
        ],
      },
      {
        id: 'sem7-bigdata',
        code: 'CS404',
        name: 'Big Data & Streaming Systems',
        credits: 3,
        chapters: [
          {
            id: 'bd-kafka-spark',
            number: '01',
            title: 'MapReduce, Apache Spark & Kafka Streams',
            readTime: '10 min',
            keyTakeaways: [
              'Spark runs transformations in-memory (10–100x faster than disk-heavy Hadoop MapReduce).',
              'Kafka topics partition events across consumer groups for horizontal throughput.',
            ],
            notes: ['Lazy evaluation in Spark optimizes the full DAG before executing actions.'],
            codeTitle: 'MapReduce Word Count Concept',
            code: `const docs = ["ai cloud", "cloud gpu ai"];
const counts = docs.flatMap(d => d.split(" ")).reduce((m, w) => ({ ...m, [w]: (m[w] || 0) + 1 }), {});
console.log(counts);`,
            output: '{ ai: 2, cloud: 2, gpu: 1 }',
            vivaQuestions: ['Difference between Kafka Partition and Consumer Group?'],
            quiz: [
              {
                q: 'Why is Apache Spark faster than traditional Hadoop MapReduce?',
                options: ['It skips networking', 'In-memory RDD/DataFrame DAG execution', 'It uses XML', 'Single-threaded execution'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem7-iot',
        code: 'CS405',
        name: 'IoT & Edge Computing',
        credits: 3,
        chapters: [
          {
            id: 'iot-mqtt',
            number: '01',
            title: 'MQTT Pub/Sub, Edge Gateways & Telemetry',
            readTime: '9 min',
            keyTakeaways: [
              'MQTT is a lightweight pub/sub protocol over TCP ideal for constrained sensors.',
              'QoS 0 (At most once), QoS 1 (At least once), QoS 2 (Exactly once).',
            ],
            notes: ['Edge filtering drops noisy readings locally before streaming anomalies to cloud DBs.'],
            codeTitle: 'MQTT Topic Wildcard Matching',
            code: `// 'campus/+/energy' matches 'campus/blockA/energy'
const match = /^campus\\/[^/]+\\/energy$/.test("campus/blockA/energy");
console.log("Matched:", match);`,
            output: 'Matched: true',
            vivaQuestions: ['Why prefer MQTT over HTTP polling for battery-powered IoT nodes?'],
            quiz: [
              {
                q: 'Which MQTT QoS level guarantees "Exactly Once" message delivery?',
                options: ['QoS 0', 'QoS 1', 'QoS 2', 'QoS 3'],
                answerIndex: 2,
              },
            ],
          },
        ],
      },
      {
        id: 'sem7-interview',
        code: 'CS406',
        name: 'Technical Interview & Resume Craft',
        credits: 2,
        chapters: [
          {
            id: 'int-star-ats',
            number: '01',
            title: 'ATS Bullet Engineering & STAR Behavioral Answers',
            readTime: '10 min',
            keyTakeaways: [
              'Formula: Strong Action Verb + Technical Stack + Quantified Metric (`%`, `ms`, `req/s`).',
              'STAR: Situation -> Task -> Action -> Result.',
            ],
            notes: ['Use our built-in ATS Resume Fixer in Placement Studio to audit every bullet.'],
            codeTitle: 'Before vs After ATS Bullet Transformation',
            code: `Before: "Worked on building a web portal for college events."
After:  "Engineered a React & PostgreSQL event portal serving 800+ students (<35ms JWT auth)."`,
            output: 'Converts passive phrasing into recruiter-ready impact',
            vivaQuestions: ['How do you explain a project failure or bug in a Bar Raiser interview?'],
            quiz: [
              {
                q: 'What does the "R" in STAR interview framework stand for?',
                options: ['Resume', 'Result', 'Recursion', 'Requirement'],
                answerIndex: 1,
              },
            ],
            linkedInterviewTopic: 'HR / Behavioral',
          },
        ],
      },
    ],
  },
  {
    id: 'sem-8',
    year: 4,
    semNumber: 8,
    title: 'Semester 8 — Cloud, GenAI, SRE, Blockchain & Capstone',
    badge: '4TH YEAR • 6 SUBJECTS',
    summary: 'Cloud & Docker DevOps, GenAI/LLMs, SRE, Blockchain, Tech Entrepreneurship & Final Capstone.',
    subjects: [
      {
        id: 'sem8-cloud',
        code: 'CS407',
        name: 'Cloud Computing & DevOps',
        credits: 4,
        chapters: [
          {
            id: 'cloud-docker',
            number: '01',
            title: 'Multi-Stage Dockerfiles, Kubernetes & CI/CD',
            readTime: '11 min',
            keyTakeaways: [
              'Containers share the host OS kernel (millisecond boot) unlike VMs.',
              'Multi-stage Docker builds shrink production images by up to 80%.',
            ],
            notes: ['Kubernetes Pods auto-heal and autoscale behind Ingress load balancers.'],
            codeTitle: 'Production Multi-Stage Node/Vite Dockerfile',
            code: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80`,
            output: 'Produces minimal ~24MB static production container image',
            vivaQuestions: ['Difference between a Docker Image and a Docker Container?'],
            quiz: [
              {
                q: 'Why use multi-stage builds in a Dockerfile?',
                options: [
                  'To run multiple DBs',
                  'To exclude build tools and shrink final image size',
                  'To disable HTTPS',
                  'To bypass Linux namespaces',
                ],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'tech-docker',
          },
        ],
      },
      {
        id: 'sem8-genai',
        code: 'CS408',
        name: 'Generative AI & LLM Engineering',
        credits: 4,
        chapters: [
          {
            id: 'genai-rag',
            number: '01',
            title: 'RAG Pipelines, Embeddings & LLM Evaluations',
            readTime: '11 min',
            keyTakeaways: [
              'RAG retrieves grounded document chunks via vector cosine similarity before generating answers.',
              'Evaluate RAG on Faithfulness (no hallucinations) and Context Recall.',
            ],
            notes: ['Chunking documents with 10–15% overlap preserves cross-sentence context.'],
            codeTitle: 'Cosine Similarity Between Two Embedding Vectors',
            code: `import math
def cos_sim(a, b):
    dot = sum(x*y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x*x for x in a)) * math.sqrt(sum(y*y for y in b)))
print(round(cos_sim([1, 0.8], [0.9, 0.7]), 4))`,
            output: '0.9997',
            vivaQuestions: ['When should you use RAG vs Fine-Tuning (LoRA)?'],
            quiz: [
              {
                q: 'What does RAG stand for in LLM engineering?',
                options: [
                  'Random Access Generation',
                  'Retrieval-Augmented Generation',
                  'Recursive Attention Graph',
                  'Rapid API Gateway',
                ],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem8-sre',
        code: 'CS409',
        name: 'Site Reliability Engineering (SRE)',
        credits: 3,
        chapters: [
          {
            id: 'sre-slos',
            number: '01',
            title: 'SLIs, SLOs, SLAs, Error Budgets & Observability',
            readTime: '9 min',
            keyTakeaways: [
              'SLI = measured metric (p99 latency); SLO = internal target (99.9%); SLA = contractual promise.',
              'Error Budget = `100% - SLO` (e.g. 43.2 mins/month downtime at 99.9%).',
            ],
            notes: ['Blameless postmortems focus on fixing systemic triggers rather than blaming individuals.'],
            codeTitle: 'Monthly Error Budget Calculator',
            code: `const minsIn30Days = 30 * 24 * 60;
const slo = 0.999;
console.log("Allowed downtime (mins):", (minsIn30Days * (1 - slo)).toFixed(1));`,
            output: 'Allowed downtime (mins): 43.2',
            vivaQuestions: ['What are the Three Pillars of Observability? (Logs, Metrics, Traces)'],
            quiz: [
              {
                q: 'Which is an internal reliability target rather than a legal contract?',
                options: ['SLA', 'SLO', 'NDA', 'GDPR'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem8-blockchain',
        code: 'CS410',
        name: 'Blockchain & Distributed Ledgers',
        credits: 3,
        chapters: [
          {
            id: 'bc-merkle',
            number: '01',
            title: 'Cryptographic Hashing, Merkle Trees & Consensus',
            readTime: '9 min',
            keyTakeaways: [
              'Merkle Trees verify transaction inclusion in `O(log n)` hashes.',
              'Proof of Stake (PoS) replaces energy-heavy PoW mining with validator staking.',
            ],
            notes: ['Smart contracts are deterministic—avoid floating-point math and external unverified callbacks.'],
            codeTitle: 'Simple Hash Chain Link Verification',
            code: `const block1 = { prev: "0000", data: "tx_1", hash: "a9f2" };
const block2 = { prev: block1.hash, data: "tx_2", hash: "c4e1" };
console.log("Chain intact:", block2.prev === block1.hash);`,
            output: 'Chain intact: true',
            vivaQuestions: ['What is a Merkle Proof and why do light clients use it?'],
            quiz: [
              {
                q: 'Merkle Trees verify that a transaction belongs to a block in:',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem8-startup',
        code: 'CS411',
        name: 'IP, Licensing & Tech Entrepreneurship',
        credits: 2,
        chapters: [
          {
            id: 'ent-licenses',
            number: '01',
            title: 'Open-Source Licenses (MIT vs GPL) & SaaS Metrics',
            readTime: '8 min',
            keyTakeaways: [
              'MIT / Apache 2.0 are permissive; GPL is copyleft (derivative works must remain open source).',
              'Healthy SaaS targets `LTV / CAC >= 3x`.',
            ],
            notes: ['Always check third-party dependency licenses before shipping commercial software.'],
            codeTitle: 'SaaS Unit Economics Check',
            code: `const ltv = 1800, cac = 450;
console.log("LTV:CAC Ratio =", (ltv / cac).toFixed(1) + "x");`,
            output: 'LTV:CAC Ratio = 4.0x',
            vivaQuestions: ['Difference between Copyright, Patent, and Trademark?'],
            quiz: [
              {
                q: 'Which open-source license allows proprietary commercial derivatives with minimal restriction?',
                options: ['GPLv3', 'AGPLv3', 'MIT', 'CC-BY-NC'],
                answerIndex: 2,
              },
            ],
          },
        ],
      },
      {
        id: 'sem8-capstone',
        code: 'CS412',
        name: 'Capstone Project & Placement Readiness',
        credits: 4,
        chapters: [
          {
            id: 'cap-defense',
            number: '01',
            title: 'Architecture Defense, System Benchmarks & Offer Prep',
            readTime: '10 min',
            keyTakeaways: [
              'Every final-year capstone should include a clean README, architecture diagram, and measured benchmarks.',
              'Be ready to defend why you chose Postgres vs MongoDB or REST vs WebSockets.',
            ],
            notes: ['Use the Placement Studio to verify your resume ATS score hits 90+ before final campus drives.'],
            codeTitle: 'Capstone Architecture Checklist',
            code: `1. Problem Statement & Target Scale
2. ER Schema + API Contract (OpenAPI)
3. Load Test Benchmark (p95 latency, RPS)
4. CI/CD Deployment URL + Live Demo`,
            output: 'Production-grade capstone ready for recruiter walkthroughs',
            vivaQuestions: ['What bottleneck would break your capstone first at 100x traffic, and how would you scale it?'],
            quiz: [
              {
                q: 'Which metric best proves API responsiveness under load during a project defense?',
                options: ['Lines of CSS', 'p95 / p99 Latency & Throughput (RPS)', 'Folder count', 'Font size'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
];
