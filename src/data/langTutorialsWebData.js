// Original section-by-section tutorials for JavaScript, TypeScript, and SQL
export const WEB_DATA_LANGUAGE_TUTORIALS = {
  'lang-js': [
    {
      id: 'js-sec-1',
      title: '1. Modern JS Foundations & Scope',
      chapters: [
        {
          slug: 'js-variables-types',
          title: '1.1 let, const, Types & Strict Equality',
          level: 'Beginner',
          explanationMd:
            'Modern JavaScript (ES6+) uses block-scoped `const` (default for non-reassigned bindings) and `let` instead of function-scoped `var`. Always use strict equality (`===` and `!==`) to avoid surprising implicit type coercion.',
          subtopics: ['const vs let vs var', 'Temporal Dead Zone', '=== vs ==', 'Primitives vs Objects'],
          syntaxBlock: `const port = 5173;\nlet retries = 0;`,
          codeExample: `const score = "10";\nconsole.log("Loose:", score == 10, "| Strict:", score === 10);\nconst user = { name: "Aarav", role: "SDE" };\nuser.role = "Intern"; // const prevents rebinding, not object mutation\nconsole.log(user);`,
          expectedOutput: "Loose: true | Strict: false\n{ name: 'Aarav', role: 'Intern' }",
          stepByStep: [
            '`==` coerces `"10"` to `10`; `===` checks both type and value.',
            '`const` prevents reassigning `user = ...`, while allowing property edits.',
            'Use `Object.freeze()` when shallow immutability is required.',
          ],
          practicalExample: 'Prefer `Number.isNaN(x)` over global `isNaN(x)` because global `isNaN("abc")` coerces strings first.',
        },
        {
          slug: 'js-closures-hoisting',
          title: '1.2 Closures, Lexical Scope & Arrow Functions',
          level: 'Intermediate',
          explanationMd:
            'A closure is created whenever a function retains access to variables from its outer lexical scope even after the outer function has returned. Arrow functions (`=>`) provide concise syntax and inherit `this` lexically from their enclosing scope.',
          subtopics: ['Lexical Scope', 'Closures', 'Arrow Functions', 'this Binding'],
          syntaxBlock: `const makeAdder = (x) => (y) => x + y;`,
          codeExample: `function createCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = createCounter();\nconsole.log(next(), next(), next());`,
          expectedOutput: '1 2 3',
          stepByStep: [
            '`createCounter` returns an arrow function closing over `count`.',
            '`count` stays private and persists across calls to `next()`.',
            'Each `createCounter()` call creates an isolated closure.',
          ],
          practicalExample: 'Closures power React hooks, debounce/throttle helpers, and memoization caches.',
        },
      ],
    },
    {
      id: 'js-sec-2',
      title: '2. Arrays, Objects & ES6+ Patterns',
      chapters: [
        {
          slug: 'js-destructuring-spread',
          title: '2.1 Destructuring, Spread & Optional Chaining',
          level: 'Beginner',
          explanationMd:
            'Destructuring extracts properties or array items in one clean statement. Spread (`...`) clones/merges arrays and objects immutably, while optional chaining (`?.`) and nullish coalescing (`??`) safely navigate nullable API responses.',
          subtopics: ['Object/Array Destructuring', 'Spread (...)', 'Optional Chaining (?.)', 'Nullish Coalescing (??)'],
          syntaxBlock: `const city = user?.address?.city ?? "Unknown";`,
          codeExample: `const base = { role: "SDE", cgpa: 8.5 };\nconst updated = { ...base, cgpa: 8.8 };\nconst { role, cgpa } = updated;\nconst bonus = 0 ?? 100; // 0 is kept (only null/undefined fallback)\nconsole.log(role, cgpa, bonus);`,
          expectedOutput: 'SDE 8.8 0',
          stepByStep: [
            '`...base` copies enumerable own properties into a new object.',
            '`??` only falls back on `null` or `undefined` (unlike `||` which treats `0` and `""` as falsy).',
            '`?.` short-circuits to `undefined` instead of throwing `TypeError`.',
          ],
          practicalExample: 'Always use `??` instead of `||` for numeric defaults where `0` is valid.',
        },
        {
          slug: 'js-array-hof',
          title: '2.2 map, filter, reduce & Immutable Updates',
          level: 'Intermediate',
          explanationMd:
            'Functional array methods (`map`, `filter`, `reduce`, `some`, `every`, `find`) return new arrays or values without mutating the original array—essential for predictable React state updates.',
          subtopics: ['map()', 'filter()', 'reduce()', 'find() & some()'],
          syntaxBlock: `const total = items.reduce((sum, x) => sum + x.price, 0);`,
          codeExample: `const problems = [\n  { id: 1, diff: "Easy", solved: true },\n  { id: 2, diff: "Hard", solved: false },\n  { id: 3, diff: "Medium", solved: true },\n];\nconst solvedIds = problems.filter((p) => p.solved).map((p) => p.id);\nconsole.log("Solved IDs:", solvedIds);`,
          expectedOutput: 'Solved IDs: [1, 3]',
          stepByStep: [
            '`filter` keeps only problems where `p.solved` is truthy.',
            '`map` extracts the `id` from each matching object.',
            'Original `problems` array remains untouched.',
          ],
          practicalExample: 'Note that `.sort()` mutates in place; use `[...arr].sort()` or ES2023 `.toSorted()` to stay immutable.',
        },
      ],
    },
    {
      id: 'js-sec-3',
      title: '3. Async JS & The Event Loop',
      chapters: [
        {
          slug: 'js-promises-async-await',
          title: '3.1 Promises, async/await & Promise.all',
          level: 'Intermediate',
          explanationMd:
            '`async/await` is clean syntactic sugar over Promises. Always wrap `await` calls in `try/catch`, and run independent async operations concurrently with `Promise.all()` instead of awaiting them sequentially.',
          subtopics: ['Promise States', 'async / await', 'Promise.all vs allSettled', 'Error Handling'],
          syntaxBlock: `const [user, repos] = await Promise.all([fetchUser(), fetchRepos()]);`,
          codeExample: `const wait = (ms, val) => new Promise((res) => setTimeout(() => res(val), ms));\n\nasync function run() {\n  const results = await Promise.all([wait(5, "A"), wait(5, "B")]);\n  console.log("Concurrent:", results.join(", "));\n}\nrun();`,
          expectedOutput: 'Concurrent: A, B',
          stepByStep: [
            '`Promise.all` resolves when all promises succeed, or rejects on the first failure.',
            '`Promise.allSettled` waits for all promises and reports each status (`fulfilled`/`rejected`).',
            'Sequential `await` inside loops slows down network calls—batch with `Promise.all`.',
          ],
          practicalExample: 'Use `AbortController` to cancel stale `fetch()` requests when a user types quickly in a search box.',
        },
        {
          slug: 'js-event-loop',
          title: '3.2 Event Loop: Call Stack, Microtasks & Macrotasks',
          level: 'Expert',
          explanationMd:
            'JavaScript executes on a single main thread. Once the Call Stack clears, the Event Loop drains the entire **Microtask Queue** (`Promise.then`, `queueMicrotask`) BEFORE pulling the next task from the **Macrotask Queue** (`setTimeout`, DOM events, I/O).',
          subtopics: ['Call Stack', 'Microtask Priority', 'Macrotask Queue', 'Starvation Risk'],
          syntaxBlock: `// Order: Sync -> Microtasks (Promises) -> Macrotasks (setTimeout)`,
          codeExample: `console.log("1: sync");\nsetTimeout(() => console.log("4: macrotask"), 0);\nPromise.resolve().then(() => console.log("3: microtask"));\nconsole.log("2: sync end");`,
          expectedOutput: '1: sync\n2: sync end\n3: microtask\n4: macrotask',
          stepByStep: [
            'Synchronous `console.log` statements `1` and `2` run first.',
            '`Promise.then` enters the Microtask Queue and runs before `setTimeout`.',
            '`setTimeout(..., 0)` enters the Macrotask Queue and runs last.',
          ],
          practicalExample: 'This exact 4-line output order question is one of the most frequent Frontend interview checks.',
        },
      ],
    },
  ],

  'lang-ts': [
    {
      id: 'ts-sec-1',
      title: '1. TypeScript Type System Basics',
      chapters: [
        {
          slug: 'ts-primitives-interfaces',
          title: '1.1 Type Annotations, interface vs type & Union Types',
          level: 'Beginner',
          explanationMd:
            'TypeScript adds static compile-time type checking on top of JavaScript, catching null errors and API contract mismatches before runtime. Use `interface` for extensible object contracts and `type` for unions, intersections, and tuple aliases.',
          subtopics: ['interface vs type', 'Union Types (|)', 'Literal Types', 'strictNullChecks'],
          syntaxBlock: `type Status = "idle" | "loading" | "ready";\ninterface User { id: number; name: string; }`,
          codeExample: `type Role = "student" | "admin";\ninterface Profile {\n  readonly id: number;\n  name: string;\n  role: Role;\n}\nconst p: Profile = { id: 1, name: "Priya", role: "student" };\nconsole.log(p.name, p.role);`,
          expectedOutput: 'Priya student',
          stepByStep: [
            '`Role` restricts values strictly to `"student"` or `"admin"`.',
            '`readonly id` prevents accidental mutation after creation.',
            'TypeScript strips all type annotations when emitting `.js`.',
          ],
          practicalExample: 'Always enable `"strict": true` in `tsconfig.json` for full type safety.',
        },
        {
          slug: 'ts-narrowing-unknown',
          title: '1.2 Type Narrowing, unknown vs any & Discriminated Unions',
          level: 'Intermediate',
          explanationMd:
            'Avoid `any` (which disables type checking). Use `unknown` for untrusted inputs like JSON/catch errors and narrow with `typeof`, `in`, or `instanceof`. Discriminated unions use a shared literal tag (`kind` or `status`) for exhaustive `switch` checks.',
          subtopics: ['unknown vs any', 'Type Guards', 'Discriminated Unions', 'never Exhaustiveness'],
          syntaxBlock: `type Result<T> = { ok: true; data: T } | { ok: false; error: string };`,
          codeExample: `type ApiResult =\n  | { ok: true; count: number }\n  | { ok: false; message: string };\n\nfunction format(r: ApiResult): string {\n  return r.ok ? \`Loaded \${r.count}\` : \`Error: \${r.message}\`;\n}\nconsole.log(format({ ok: true, count: 42 }));`,
          expectedOutput: 'Loaded 42',
          stepByStep: [
            'Checking `r.ok` narrows `ApiResult` automatically to the success branch.',
            'In the false branch, TypeScript knows `r.message` exists and `r.count` does not.',
            'Adding `never` in a `default` branch catches unhandled union cases at compile time.',
          ],
          practicalExample: 'In `catch (err: unknown)`, narrow with `err instanceof Error ? err.message : String(err)`.',
        },
      ],
    },
    {
      id: 'ts-sec-2',
      title: '2. Generics & Utility Types',
      chapters: [
        {
          slug: 'ts-generics-constraints',
          title: '2.1 Generic Functions, Interfaces & Constraints',
          level: 'Intermediate',
          explanationMd:
            'Generics (`<T>`) let you write reusable functions and containers that preserve exact caller types instead of falling back to `any`. Use `extends` constraints (`<T extends { id: string }>`) to require minimum properties.',
          subtopics: ['Generic <T>', 'extends Constraints', 'keyof Operator', 'Generic Defaults'],
          syntaxBlock: `function getProp<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }`,
          codeExample: `function wrapSuccess<T>(data: T): { ok: true; data: T } {\n  return { ok: true, data };\n}\nconst res = wrapSuccess({ problemId: "two-sum", passed: true });\nconsole.log(res.data.problemId);`,
          expectedOutput: 'two-sum',
          stepByStep: [
            'TypeScript infers `T` automatically from the argument passed to `wrapSuccess`.',
            '`res.data.problemId` retains full autocomplete and type checking.',
            '`K extends keyof T` guarantees `key` is a valid property name of `obj`.',
          ],
          practicalExample: 'Generic API response wrappers prevent duplicated DTO types across endpoints.',
        },
        {
          slug: 'ts-utility-types',
          title: '2.2 Built-in Utility Types (Partial, Pick, Omit, Record)',
          level: 'Expert',
          explanationMd:
            'TypeScript ships mapped utility types for transforming existing models cleanly: `Partial<T>` (all optional for PATCH payloads), `Pick<T, K>`, `Omit<T, K>` (e.g., hiding `passwordHash`), `Readonly<T>`, and `Record<K, V>`.',
          subtopics: ['Partial & Required', 'Pick & Omit', 'Record<K, V>', 'ReturnType'],
          syntaxBlock: `type PublicUser = Omit<User, "passwordHash">;`,
          codeExample: `interface Candidate {\n  id: string;\n  name: string;\n  cgpa: number;\n}\ntype PatchCandidate = Partial<Omit<Candidate, "id">>;\nconst update: PatchCandidate = { cgpa: 9.1 };\nconsole.log(update);`,
          expectedOutput: '{ cgpa: 9.1 }',
          stepByStep: [
            '`Omit<Candidate, "id">` removes `id` so clients cannot overwrite primary keys.',
            '`Partial<...>` makes remaining fields optional for partial updates.',
            '`Record<string, number>` types dictionary/map objects cleanly.',
          ],
          practicalExample: 'Deriving DTOs with `Pick`/`Omit` keeps frontend forms synchronized with backend schemas.',
        },
      ],
    },
  ],

  'lang-sql': [
    {
      id: 'sql-sec-1',
      title: '1. SQL Foundations, Constraints & Filtering',
      chapters: [
        {
          slug: 'sql-ddl-dml-constraints',
          title: '1.1 DDL, DML, DCL & Core Table Constraints',
          level: 'Beginner',
          explanationMd:
            'SQL is declarative: you describe *what* data you need and the query planner decides *how* to fetch it. Statements split into DDL (`CREATE`, `ALTER`, `DROP`, `TRUNCATE`), DML (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), and DCL (`GRANT`, `REVOKE`). Constraints (`NOT NULL`, `UNIQUE`, `PRIMARY KEY`, `FOREIGN KEY`, `CHECK`) enforce integrity.',
          subtopics: ['DDL vs DML vs DCL', 'DROP vs TRUNCATE vs DELETE', '5 Core Constraints'],
          syntaxBlock: `CREATE TABLE Users (\n  id INT PRIMARY KEY,\n  email VARCHAR(120) UNIQUE NOT NULL\n);`,
          codeExample: `SELECT name, cgpa\nFROM students\nWHERE branch = 'CSE' AND cgpa >= 8.0\nORDER BY cgpa DESC\nLIMIT 5;`,
          expectedOutput: 'Top 5 CSE students sorted by CGPA descending',
          stepByStep: [
            '`DELETE` logs row-by-row and supports `WHERE`; `TRUNCATE` deallocates all pages instantly.',
            '`PRIMARY KEY` combines `UNIQUE` + `NOT NULL` (max 1 per table).',
            '`FOREIGN KEY` enforces referential integrity between child and parent tables.',
          ],
          practicalExample: 'Always use parameterized queries (`$1`, `?`) in application code to block SQL Injection.',
        },
        {
          slug: 'sql-operators-filtering',
          title: '1.2 WHERE, BETWEEN, IN, LIKE & NULL Semantics',
          level: 'Beginner',
          explanationMd:
            'SQL uses three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`). Comparing anything with `NULL` using `=` or `!=` yields `UNKNOWN`—always use `IS NULL` or `IS NOT NULL`. Never use `NOT IN (subquery)` if the subquery can return `NULL`!',
          subtopics: ['IS NULL', 'BETWEEN & IN', 'LIKE Wildcards', 'NOT IN NULL Trap'],
          syntaxBlock: `SELECT * FROM runners r\nWHERE NOT EXISTS (SELECT 1 FROM races rc WHERE rc.winner_id = r.id);`,
          codeExample: `SELECT name, email\nFROM students\nWHERE email IS NOT NULL\n  AND graduation_year BETWEEN 2025 AND 2027\n  AND name LIKE 'A%';`,
          expectedOutput: 'Students graduating 2025–2027 whose names start with A and have an email',
          stepByStep: [
            '`BETWEEN` is inclusive of both boundary values.',
            '`LIKE \'A%\'` matches strings starting with `A` (`%` = 0+ chars, `_` = 1 char).',
            '`NOT EXISTS` safely ignores `NULL`s where `NOT IN` would return 0 rows.',
          ],
          practicalExample: 'Applying a function to an indexed column (`WHERE YEAR(dob) = 2004`) disables index lookup—use range bounds instead.',
        },
      ],
    },
    {
      id: 'sql-sec-2',
      title: '2. Joins, Set Operators & Aggregations',
      chapters: [
        {
          slug: 'sql-joins-set-ops',
          title: '2.1 INNER, LEFT, RIGHT, FULL, SELF Joins & UNION',
          level: 'Intermediate',
          explanationMd:
            '`INNER JOIN` keeps matching rows; `LEFT JOIN` keeps all left rows (filling unmatched right columns with `NULL`). A Self Join pairs a table with itself using two aliases (e.g., employee -> manager). `UNION` deduplicates combined queries, while `UNION ALL` keeps all rows faster.',
          subtopics: ['INNER vs LEFT JOIN', 'Self Join', 'UNION vs UNION ALL', 'INTERSECT'],
          syntaxBlock: `SELECT e.name, m.name AS manager\nFROM Employee e\nLEFT JOIN Employee m ON e.manager_id = m.id;`,
          codeExample: `SELECT s.name, d.dept_name\nFROM students s\nLEFT JOIN departments d ON s.dept_id = d.id\nWHERE d.dept_name IS NOT NULL;`,
          expectedOutput: 'Students matched with their department names',
          stepByStep: [
            'Putting a `WHERE` filter on a right-table column in a `LEFT JOIN` turns it into an `INNER JOIN`.',
            'Keep right-table conditions inside the `ON` clause when preserving unmatched left rows.',
            'Use `UNION ALL` unless you explicitly need duplicate removal.',
          ],
          practicalExample: 'Self joins are the standard pattern for hierarchical org charts and sequential date comparisons.',
        },
        {
          slug: 'sql-groupby-having',
          title: '2.2 Execution Order, GROUP BY, HAVING & Aggregates',
          level: 'Intermediate',
          explanationMd:
            'SQL logical execution order is: `FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT`. `WHERE` filters individual rows before grouping; `HAVING` filters groups after aggregation (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`).',
          subtopics: ['SQL Execution Order', 'WHERE vs HAVING', 'COUNT(*) vs COUNT(col)'],
          syntaxBlock: `SELECT dept_id, AVG(salary)\nFROM employees\nGROUP BY dept_id\nHAVING COUNT(*) >= 3;`,
          codeExample: `SELECT company_id, COUNT(*) AS hires, ROUND(AVG(ctc_lpa), 2) AS avg_ctc\nFROM campus_offers\nGROUP BY company_id\nHAVING COUNT(*) >= 5\nORDER BY avg_ctc DESC;`,
          expectedOutput: 'Companies with >= 5 hires ordered by average CTC descending',
          stepByStep: [
            '`COUNT(*)` counts all rows including `NULL`s; `COUNT(col)` skips `NULL`s.',
            'Every non-aggregated column in `SELECT` must appear in `GROUP BY`.',
            'Because `SELECT` runs after `WHERE`, column aliases cannot be referenced in `WHERE`.',
          ],
          practicalExample: 'Multiply integer numerators by `1.0` before dividing in SQL to avoid integer truncation.',
        },
      ],
    },
    {
      id: 'sql-sec-3',
      title: '3. Window Functions, CTEs & Optimization',
      chapters: [
        {
          slug: 'sql-window-ctes',
          title: '3.1 CTEs, ROW_NUMBER, RANK, DENSE_RANK & LAG/LEAD',
          level: 'Expert',
          explanationMd:
            'Window functions compute rankings, running totals, and adjacent-row comparisons across partitions (`OVER (PARTITION BY ... ORDER BY ...)`) *without* collapsing rows. `ROW_NUMBER()` assigns unique ranks; `RANK()` leaves gaps on ties; `DENSE_RANK()` has no gaps.',
          subtopics: ['WITH CTEs', 'ROW_NUMBER / RANK / DENSE_RANK', 'LAG & LEAD', 'Deduplication'],
          syntaxBlock: `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)`,
          codeExample: `WITH Ranked AS (\n  SELECT dept_id, name, salary,\n         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT dept_id, name, salary FROM Ranked WHERE rnk = 2;`,
          expectedOutput: 'Exact 2nd highest salary earner(s) per department including ties',
          stepByStep: [
            'The CTE computes per-department salary rank cleanly.',
            'Outer query filters `rnk = 2` (cannot filter window functions directly in `WHERE`).',
            'Use `ROW_NUMBER() ... WHERE rn > 1` to identify and delete duplicate rows.',
          ],
          practicalExample: 'DENSE_RANK + CTE is the cleanest, dialect-portable answer to Nth-highest-salary interview questions.',
        },
        {
          slug: 'sql-indexes-acid',
          title: '3.2 B+ Tree Indexes, Execution Plans & ACID Isolation',
          level: 'Expert',
          explanationMd:
            'B+ Trees keep sorted keys in linked leaf pages, accelerating both equality (`=`) and range (`BETWEEN`, `>`) queries. Composite indexes obey the **leftmost prefix rule**. Wrap financial/inventory mutations in ACID transactions using `SELECT ... FOR UPDATE` or appropriate isolation levels.',
          subtopics: ['Clustered vs Non-Clustered', 'EXPLAIN ANALYZE', 'Leftmost Prefix Rule', '4 Isolation Levels'],
          syntaxBlock: `CREATE INDEX idx_emp_dept_sal ON employees(dept_id, salary DESC);`,
          codeExample: `BEGIN;\nSELECT balance FROM accounts WHERE account_id = 101 FOR UPDATE;\nUPDATE accounts SET balance = balance - 500 WHERE account_id = 101;\nCOMMIT;`,
          expectedOutput: 'Race-free atomic debit preventing double spending',
          stepByStep: [
            '`FOR UPDATE` acquires a row-level lock so concurrent transactions wait.',
            'Isolation levels from weakest to strictest: Read Uncommitted < Read Committed < Repeatable Read < Serializable.',
            'Use `EXPLAIN ANALYZE` to confirm Index Scan/Seek instead of Seq Scan.',
          ],
          practicalExample: 'Indexes speed up reads at the cost of extra disk space and slightly slower `INSERT`/`UPDATE`/`DELETE` writes.',
        },
      ],
    },
  ],
};
