// SQL query challenges extracted from the 100 SQL Interview Questions PDF
export const SQL_CODING_PROBLEMS = [
  {
    id: 'sql-second-max-salary',
    number: '13',
    title: 'Second Highest Employee Salary (SQL)',
    difficulty: 'Easy',
    levelGate: 1,
    isSql: true,
    topic: 'SQL Subqueries',
    companies: ['amazon', 'tcs-prime', 'infosys-sp', 'jpmorgan'],
    askedTags: ['SQL PDF #25 & #46', 'TCS Prime OA', 'Amazon SDE-1'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(1)',
    description:
      'Given an array of employee records `{ id, name, salary }`, write a SQL query (or JS simulation) to return the second highest distinct salary. Return `null` if fewer than 2 distinct salaries exist.',
    examples: [
      {
        input: 'employees = [{id:100,name:"Jennifer",salary:4400},{id:101,name:"Michael",salary:13000},{id:103,name:"Den",salary:11000}]',
        output: '11000',
        explanation: '13000 is max; 11000 is the second highest distinct salary.',
      },
    ],
    constraints: ['1 <= employees.length <= 10^4', 'SQL: SELECT MAX(salary) FROM Employees WHERE salary NOT IN (SELECT MAX(salary) FROM Employees)'],
    hints: [
      'In SQL, eliminate the maximum salary using a subquery with NOT IN or < (SELECT MAX(salary) ...).',
      'Alternatively, use DENSE_RANK() OVER (ORDER BY salary DESC) and filter rnk = 2.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'MAX', 'WHERE'],
    fnName: 'solve',
    starterCode: {
      sql: `SELECT MAX(salary) AS second_max_salary\nFROM Employees\nWHERE salary NOT IN (\n  SELECT MAX(salary) FROM Employees\n);`,
      javascript: `function solve(employees) {\n  const distinct = [...new Set(employees.map((e) => e.salary))].sort((a, b) => b - a);\n  return distinct.length >= 2 ? distinct[1] : null;\n}`,
      python: `def solve(employees: list[dict]) -> int | None:\n    distinct = sorted({e["salary"] for e in employees}, reverse=True)\n    return distinct[1] if len(distinct) >= 2 else None`,
      cpp: `// SQL Problem: switch language to SQL or JavaScript for live execution\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch language to SQL or JavaScript for live execution\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [[{ id: 100, name: 'Jennifer', salary: 4400 }, { id: 101, name: 'Michael', salary: 13000 }, { id: 103, name: 'Den', salary: 11000 }]],
        expected: 11000,
      },
      {
        args: [[{ id: 1, name: 'A', salary: 5000 }, { id: 2, name: 'B', salary: 5000 }]],
        expected: null,
      },
      {
        args: [[{ id: 1, name: 'A', salary: 100 }, { id: 2, name: 'B', salary: 200 }, { id: 3, name: 'C', salary: 300 }]],
        expected: 200,
      },
    ],
  },
  {
    id: 'sql-duplicate-emails',
    number: '14',
    title: 'Find All Duplicate Emails (SQL)',
    difficulty: 'Easy',
    levelGate: 1,
    isSql: true,
    topic: 'SQL GROUP BY & HAVING',
    companies: ['amazon', 'tcs-prime', 'infosys-sp'],
    askedTags: ['SQL PDF #54', 'Infosys SP', 'Amazon OA'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(n)',
    description:
      'Given a `Person` table of `{ id, email }` rows (all lowercase), return a sorted list of all duplicate email addresses that appear more than once.',
    examples: [
      {
        input: 'person = [{id:1,email:"a@b.com"},{id:2,email:"c@d.com"},{id:3,email:"a@b.com"}]',
        output: '["a@b.com"]',
        explanation: 'a@b.com appears twice; c@d.com appears once.',
      },
    ],
    constraints: ['1 <= person.length <= 10^4', 'SQL: GROUP BY email HAVING COUNT(*) > 1'],
    hints: [
      'Group rows by email and filter groups using HAVING COUNT(*) > 1.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'GROUP BY', 'HAVING', 'COUNT'],
    fnName: 'solve',
    starterCode: {
      sql: `SELECT Email\nFROM Person\nGROUP BY Email\nHAVING COUNT(*) > 1;`,
      javascript: `function solve(person) {\n  const counts = new Map();\n  for (const row of person) {\n    counts.set(row.email, (counts.get(row.email) || 0) + 1);\n  }\n  return [...counts.entries()].filter(([, c]) => c > 1).map(([e]) => e).sort();\n}`,
      python: `def solve(person: list[dict]) -> list[str]:\n    from collections import Counter\n    cnt = Counter(r["email"] for r in person)\n    return sorted(k for k, v in cnt.items() if v > 1)`,
      cpp: `// SQL Problem: switch to SQL or JavaScript\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch to SQL or JavaScript\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [[{ id: 1, email: 'a@b.com' }, { id: 2, email: 'c@d.com' }, { id: 3, email: 'a@b.com' }]],
        expected: ['a@b.com'],
      },
      {
        args: [[{ id: 1, email: 'x@y.com' }, { id: 2, email: 'z@y.com' }]],
        expected: [],
      },
    ],
  },
  {
    id: 'sql-earn-more-than-manager',
    number: '15',
    title: 'Employees Earning More Than Managers (SQL)',
    difficulty: 'Easy',
    levelGate: 1,
    isSql: true,
    topic: 'SQL Self Join',
    companies: ['amazon', 'jpmorgan', 'tcs-prime'],
    askedTags: ['SQL PDF #56', 'JP Morgan', 'Amazon'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(n)',
    description:
      'Given an `Employee` table `{ id, name, salary, managerId }`, return the names of all employees who earn strictly more than their direct manager.',
    examples: [
      {
        input: 'employees = [{id:1,name:"Joe",salary:70000,managerId:3},{id:3,name:"Sam",salary:60000,managerId:null}]',
        output: '["Joe"]',
        explanation: 'Joe (70000) earns more than his manager Sam (60000).',
      },
    ],
    constraints: ['1 <= employees.length <= 10^4', 'SQL: INNER JOIN Employee e2 ON e1.ManagerId = e2.Id'],
    hints: [
      'Self-join Employee e1 with Employee e2 on e1.ManagerId = e2.Id and filter e1.Salary > e2.Salary.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    fnName: 'solve',
    starterCode: {
      sql: `SELECT e1.Name AS Employee\nFROM Employee e1\nINNER JOIN Employee e2 ON e1.ManagerId = e2.Id\nWHERE e1.Salary > e2.Salary;`,
      javascript: `function solve(employees) {\n  const byId = new Map(employees.map((e) => [e.id, e]));\n  return employees\n    .filter((e) => e.managerId != null && byId.has(e.managerId) && e.salary > byId.get(e.managerId).salary)\n    .map((e) => e.name);\n}`,
      python: `def solve(employees: list[dict]) -> list[str]:\n    by_id = {e["id"]: e for e in employees}\n    return [e["name"] for e in employees if e.get("managerId") in by_id and e["salary"] > by_id[e["managerId"]]["salary"]]`,
      cpp: `// SQL Problem: switch to SQL or JavaScript\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch to SQL or JavaScript\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [[
          { id: 1, name: 'Joe', salary: 70000, managerId: 3 },
          { id: 2, name: 'Henry', salary: 80000, managerId: 4 },
          { id: 3, name: 'Sam', salary: 60000, managerId: null },
          { id: 4, name: 'Max', salary: 90000, managerId: null },
        ]],
        expected: ['Joe'],
      },
      {
        args: [[{ id: 1, name: 'Alice', salary: 50000, managerId: null }]],
        expected: [],
      },
    ],
  },
  {
    id: 'sql-cinema-odd-non-boring',
    number: '16',
    title: 'Odd-ID Non-Boring Cinema Movies (SQL)',
    difficulty: 'Easy',
    levelGate: 1,
    isSql: true,
    topic: 'SQL Filtering & Sorting',
    companies: ['tcs-prime', 'infosys-sp'],
    askedTags: ['SQL PDF #58', 'TCS Digital'],
    timeTarget: 'O(n log n)',
    spaceTarget: 'O(n)',
    description:
      'Given `cinema` rows `{ id, movie, description, rating }`, return movies with an odd-numbered `id` and `description !== "boring"`, ordered by `rating` descending.',
    examples: [
      {
        input: 'cinema = [{id:1,movie:"War",description:"great 3D",rating:8.9},{id:3,movie:"irish",description:"boring",rating:6.2},{id:5,movie:"House card",description:"Interesting",rating:9.1}]',
        output: '["House card", "War"]',
        explanation: 'ID 3 is boring; IDs 5 and 1 are odd and non-boring, sorted by rating desc.',
      },
    ],
    constraints: ['1 <= cinema.length <= 10^4', 'SQL: WHERE id % 2 = 1 AND description != \'boring\' ORDER BY rating DESC'],
    hints: [
      'Filter with modulo `id % 2 === 1` and `description !== "boring"`, then sort descending by `rating`.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    fnName: 'solve',
    starterCode: {
      sql: `SELECT *\nFROM cinema\nWHERE id % 2 = 1 AND description != 'boring'\nORDER BY rating DESC;`,
      javascript: `function solve(cinema) {\n  return cinema\n    .filter((m) => m.id % 2 === 1 && m.description !== 'boring')\n    .sort((a, b) => b.rating - a.rating)\n    .map((m) => m.movie);\n}`,
      python: `def solve(cinema: list[dict]) -> list[str]:\n    rows = [m for m in cinema if m["id"] % 2 == 1 and m["description"] != "boring"]\n    rows.sort(key=lambda m: m["rating"], reverse=True)\n    return [m["movie"] for m in rows]`,
      cpp: `// SQL Problem: switch to SQL or JavaScript\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch to SQL or JavaScript\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [[
          { id: 1, movie: 'War', description: 'great 3D', rating: 8.9 },
          { id: 2, movie: 'Science', description: 'fiction', rating: 8.5 },
          { id: 3, movie: 'irish', description: 'boring', rating: 6.2 },
          { id: 4, movie: 'Ice song', description: 'Fantacy', rating: 8.6 },
          { id: 5, movie: 'House card', description: 'Interesting', rating: 9.1 },
        ]],
        expected: ['House card', 'War'],
      },
    ],
  },
  {
    id: 'sql-dept-highest-salary',
    number: '17',
    title: 'Department Highest Salary (SQL)',
    difficulty: 'Medium',
    levelGate: 2,
    isSql: true,
    topic: 'SQL Window Functions',
    companies: ['amazon', 'microsoft', 'razorpay'],
    askedTags: ['SQL PDF #57', 'Razorpay OA', 'Microsoft'],
    timeTarget: 'O(n log n)',
    spaceTarget: 'O(n)',
    description:
      'Given `employees` (`{ id, name, salary, departmentId }`) and `departments` (`{ id, name }`), return all employees who earn the maximum salary in their respective department (including ties).',
    examples: [
      {
        input: 'IT: Max(90000), Jim(90000), Joe(70000); Sales: Henry(80000)',
        output: '[{department:"IT",employee:"Jim",salary:90000},{department:"IT",employee:"Max",salary:90000},{department:"Sales",employee:"Henry",salary:80000}]',
        explanation: 'Both Jim and Max tie for the highest salary in IT.',
      },
    ],
    constraints: ['1 <= employees.length <= 10^4', 'SQL: DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC)'],
    hints: [
      'Partition by departmentId and rank by salary descending using DENSE_RANK() or compute MAX(salary) per department.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'JOIN'],
    fnName: 'solve',
    starterCode: {
      sql: `WITH Ranked AS (\n  SELECT d.Name AS Department, e.Name AS Employee, e.Salary,\n         DENSE_RANK() OVER (PARTITION BY e.DepartmentId ORDER BY e.Salary DESC) AS rnk\n  FROM Employee e\n  INNER JOIN Department d ON e.DepartmentId = d.Id\n)\nSELECT Department, Employee, Salary\nFROM Ranked\nWHERE rnk = 1;`,
      javascript: `function solve(employees, departments) {\n  const deptMap = new Map(departments.map((d) => [d.id, d.name]));\n  const maxByDept = new Map();\n  for (const e of employees) {\n    const cur = maxByDept.get(e.departmentId) ?? -Infinity;\n    if (e.salary > cur) maxByDept.set(e.departmentId, e.salary);\n  }\n  return employees\n    .filter((e) => e.salary === maxByDept.get(e.departmentId))\n    .map((e) => ({ department: deptMap.get(e.departmentId), employee: e.name, salary: e.salary }))\n    .sort((a, b) => a.department.localeCompare(b.department) || a.employee.localeCompare(b.employee));\n}`,
      python: `def solve(employees: list[dict], departments: list[dict]) -> list[dict]:\n    dmap = {d["id"]: d["name"] for d in departments}\n    max_sal = {}\n    for e in employees:\n        max_sal[e["departmentId"]] = max(max_sal.get(e["departmentId"], -1), e["salary"])\n    res = [{"department": dmap[e["departmentId"]], "employee": e["name"], "salary": e["salary"]} for e in employees if e["salary"] == max_sal[e["departmentId"]]]\n    return sorted(res, key=lambda x: (x["department"], x["employee"]))`,
      cpp: `// SQL Problem: switch to SQL or JavaScript\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch to SQL or JavaScript\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [
          [
            { id: 1, name: 'Joe', salary: 70000, departmentId: 1 },
            { id: 2, name: 'Jim', salary: 90000, departmentId: 1 },
            { id: 3, name: 'Henry', salary: 80000, departmentId: 2 },
            { id: 4, name: 'Sam', salary: 60000, departmentId: 2 },
            { id: 5, name: 'Max', salary: 90000, departmentId: 1 },
          ],
          [
            { id: 1, name: 'IT' },
            { id: 2, name: 'Sales' },
          ],
        ],
        expected: [
          { department: 'IT', employee: 'Jim', salary: 90000 },
          { department: 'IT', employee: 'Max', salary: 90000 },
          { department: 'Sales', employee: 'Henry', salary: 80000 },
        ],
      },
    ],
  },
  {
    id: 'sql-earliest-purchase-50',
    number: '18',
    title: 'Customers With Earliest Purchase >= $50 (SQL)',
    difficulty: 'Medium',
    levelGate: 2,
    isSql: true,
    topic: 'SQL Window Functions',
    companies: ['amazon', 'razorpay'],
    askedTags: ['SQL PDF #32', 'Amazon Data Eng'],
    timeTarget: 'O(n log n)',
    spaceTarget: 'O(n)',
    description:
      'Given `user_transactions` (`{ user_id, spend, transaction_date }`), return a sorted list of `user_id`s whose earliest purchase had `spend >= 50`.',
    examples: [
      {
        input: 'tx = [{user_id:1,spend:60,transaction_date:"2023-01-01"},{user_id:1,spend:10,transaction_date:"2023-01-02"},{user_id:2,spend:20,transaction_date:"2023-01-01"}]',
        output: '[1]',
        explanation: 'User 1 earliest spend is 60 (>= 50); User 2 earliest spend is 20 (< 50).',
      },
    ],
    constraints: ['1 <= tx.length <= 10^4', 'SQL: RANK() OVER (PARTITION BY user_id ORDER BY transaction_date ASC)'],
    hints: [
      'Use RANK() OVER (PARTITION BY user_id ORDER BY transaction_date ASC) in a CTE and filter rank = 1 AND spend >= 50.00.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'OVER', 'PARTITION BY', 'WHERE'],
    fnName: 'solve',
    starterCode: {
      sql: `WITH purchase_rank AS (\n  SELECT user_id, spend,\n         RANK() OVER (PARTITION BY user_id ORDER BY transaction_date ASC) AS rnk\n  FROM user_transactions\n)\nSELECT user_id\nFROM purchase_rank\nWHERE rnk = 1 AND spend >= 50.00;`,
      javascript: `function solve(tx) {\n  const earliest = new Map();\n  for (const r of tx) {\n    const prev = earliest.get(r.user_id);\n    if (!prev || r.transaction_date < prev.transaction_date) {\n      earliest.set(r.user_id, r);\n    }\n  }\n  return [...earliest.values()].filter((r) => r.spend >= 50).map((r) => r.user_id).sort((a, b) => a - b);\n}`,
      python: `def solve(tx: list[dict]) -> list[int]:\n    earliest = {}\n    for r in tx:\n        uid = r["user_id"]\n        if uid not in earliest or r["transaction_date"] < earliest[uid]["transaction_date"]:\n            earliest[uid] = r\n    return sorted(uid for uid, r in earliest.items() if r["spend"] >= 50)`,
      cpp: `// SQL Problem: switch to SQL or JavaScript\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch to SQL or JavaScript\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [[
          { user_id: 1, spend: 60, transaction_date: '2023-01-01' },
          { user_id: 1, spend: 10, transaction_date: '2023-01-02' },
          { user_id: 2, spend: 20, transaction_date: '2023-01-01' },
          { user_id: 3, spend: 50, transaction_date: '2023-01-05' },
        ]],
        expected: [1, 3],
      },
    ],
  },
  {
    id: 'sql-most-frequent-item-per-date',
    number: '19',
    title: 'Most Frequent Item Ordered Per Date (SQL)',
    difficulty: 'Medium',
    levelGate: 2,
    isSql: true,
    topic: 'SQL CTE & RANK()',
    companies: ['amazon', 'atlassian'],
    askedTags: ['SQL PDF #73', 'Atlassian Analytics'],
    timeTarget: 'O(n log n)',
    spaceTarget: 'O(n)',
    description:
      'Given `items` (`{ date, item }`), return the most frequently ordered item(s) for each date. Return all tied items when a date has a tie.',
    examples: [
      {
        input: '1-1-20: apple x2, pear x2; 1-2-20: pear x3, orange x1',
        output: '[{date:"1-1-20",item:"apple"},{date:"1-1-20",item:"pear"},{date:"1-2-20",item:"pear"}]',
        explanation: 'On 1-1-20 apple and pear tie at 2; on 1-2-20 pear wins with 3.',
      },
    ],
    constraints: ['1 <= items.length <= 10^4', 'SQL: RANK() OVER (PARTITION BY date ORDER BY item_count DESC)'],
    hints: [
      'First aggregate count(*) grouped by (date, item), then apply RANK() partitioned by date ordered by count DESC.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'GROUP BY', 'RANK', 'OVER'],
    fnName: 'solve',
    starterCode: {
      sql: `WITH t1 AS (\n  SELECT date, item, COUNT(*) AS item_count\n  FROM items\n  GROUP BY date, item\n),\nt2 AS (\n  SELECT *, RANK() OVER (PARTITION BY date ORDER BY item_count DESC) AS date_rank\n  FROM t1\n)\nSELECT date, item\nFROM t2\nWHERE date_rank = 1;`,
      javascript: `function solve(items) {\n  const byDate = new Map();\n  for (const { date, item } of items) {\n    if (!byDate.has(date)) byDate.set(date, new Map());\n    const m = byDate.get(date);\n    m.set(item, (m.get(item) || 0) + 1);\n  }\n  const out = [];\n  for (const date of [...byDate.keys()].sort()) {\n    const m = byDate.get(date);\n    const maxCnt = Math.max(...m.values());\n    for (const item of [...m.keys()].sort()) {\n      if (m.get(item) === maxCnt) out.push({ date, item });\n    }\n  }\n  return out;\n}`,
      python: `def solve(items: list[dict]) -> list[dict]:\n    from collections import Counter, defaultdict\n    by_d = defaultdict(Counter)\n    for r in items:\n        by_d[r["date"]][r["item"]] += 1\n    out = []\n    for d in sorted(by_d):\n        mx = max(by_d[d].values())\n        for it in sorted(by_d[d]):\n            if by_d[d][it] == mx:\n                out.append({"date": d, "item": it})\n    return out`,
      cpp: `// SQL Problem: switch to SQL or JavaScript\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch to SQL or JavaScript\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [[
          { date: '1-1-20', item: 'apple' },
          { date: '1-1-20', item: 'apple' },
          { date: '1-1-20', item: 'pear' },
          { date: '1-1-20', item: 'pear' },
          { date: '1-2-20', item: 'pear' },
          { date: '1-2-20', item: 'pear' },
          { date: '1-2-20', item: 'pear' },
          { date: '1-2-20', item: 'orange' },
        ]],
        expected: [
          { date: '1-1-20', item: 'apple' },
          { date: '1-1-20', item: 'pear' },
          { date: '1-2-20', item: 'pear' },
        ],
      },
    ],
  },
  {
    id: 'sql-taxi-cancellation-rate',
    number: '20',
    title: 'Trips & Users Cancellation Rate (SQL)',
    difficulty: 'Hard',
    levelGate: 3,
    isSql: true,
    topic: 'SQL Multi-Join & Aggregation',
    companies: ['amazon', 'atlassian', 'razorpay'],
    askedTags: ['SQL PDF #53 & #95', 'Uber / LeetCode Hard'],
    timeTarget: 'O(n)',
    spaceTarget: 'O(n)',
    description:
      'Given `trips` (`{ id, client_id, driver_id, status, request_at }`) and `users` (`{ users_id, banned }`), compute the daily cancellation rate (rounded to 2 decimals) for unbanned clients & drivers between `2013-10-01` and `2013-10-03`.',
    examples: [
      {
        input: '3 trips on 2013-10-01 (1 banned client, 1 cancelled by unbanned client, 1 completed)',
        output: '[{"day":"2013-10-01","rate":0.5}]',
        explanation: 'Excluding the banned trip leaves 2 trips (1 cancelled / 2 total = 0.50).',
      },
    ],
    constraints: ['1 <= trips.length <= 10^4', 'SQL: Check banned = "No" for BOTH client_id and driver_id'],
    hints: [
      'Filter out trips where either client_id or driver_id belongs to a banned user.',
      'Group by request_at and divide cancelled count by total unbanned count, rounded to 2 decimal places.',
    ],
    sqlChecks: ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ROUND'],
    fnName: 'solve',
    starterCode: {
      sql: `SELECT t.Request_at AS Day,\n       ROUND(SUM(CASE WHEN t.Status != 'completed' THEN 1.0 ELSE 0 END) / COUNT(*), 2) AS "Cancellation Rate"\nFROM Trips t\nINNER JOIN Users c ON t.Client_Id = c.Users_Id AND c.Banned = 'No'\nINNER JOIN Users d ON t.Driver_Id = d.Users_Id AND d.Banned = 'No'\nWHERE t.Request_at BETWEEN '2013-10-01' AND '2013-10-03'\nGROUP BY t.Request_at;`,
      javascript: `function solve(trips, users) {\n  const banned = new Set(users.filter((u) => u.banned === 'Yes').map((u) => u.users_id));\n  const byDay = new Map();\n  for (const t of trips) {\n    if (t.request_at < '2013-10-01' || t.request_at > '2013-10-03') continue;\n    if (banned.has(t.client_id) || banned.has(t.driver_id)) continue;\n    const cur = byDay.get(t.request_at) || { total: 0, cancelled: 0 };\n    cur.total += 1;\n    if (t.status !== 'completed') cur.cancelled += 1;\n    byDay.set(t.request_at, cur);\n  }\n  return [...byDay.keys()].sort().map((day) => ({\n    day,\n    rate: Number((byDay.get(day).cancelled / byDay.get(day).total).toFixed(2)),\n  }));\n}`,
      python: `def solve(trips: list[dict], users: list[dict]) -> list[dict]:\n    banned = {u["users_id"] for u in users if u["banned"] == "Yes"}\n    by_day = {}\n    for t in trips:\n        if not ("2013-10-01" <= t["request_at"] <= "2013-10-03"):\n            continue\n        if t["client_id"] in banned or t["driver_id"] in banned:\n            continue\n        tot, can = by_day.get(t["request_at"], (0, 0))\n        by_day[t["request_at"]] = (tot + 1, can + (0 if t["status"] == "completed" else 1))\n    return [{"day": d, "rate": round(c / t, 2)} for d, (t, c) in sorted(by_day.items())]`,
      cpp: `// SQL Problem: switch to SQL or JavaScript\nint solve() {\n    return 0;\n}`,
      java: `// SQL Problem: switch to SQL or JavaScript\npublic int solve() {\n    return 0;\n}`,
    },
    testCases: [
      {
        args: [
          [
            { id: 1, client_id: 1, driver_id: 10, status: 'completed', request_at: '2013-10-01' },
            { id: 2, client_id: 2, driver_id: 11, status: 'cancelled_by_driver', request_at: '2013-10-01' },
            { id: 3, client_id: 3, driver_id: 12, status: 'completed', request_at: '2013-10-01' },
            { id: 4, client_id: 4, driver_id: 13, status: 'cancelled_by_client', request_at: '2013-10-01' },
            { id: 5, client_id: 1, driver_id: 10, status: 'completed', request_at: '2013-10-02' },
            { id: 6, client_id: 2, driver_id: 11, status: 'completed', request_at: '2013-10-02' },
            { id: 7, client_id: 3, driver_id: 12, status: 'completed', request_at: '2013-10-02' },
            { id: 8, client_id: 2, driver_id: 12, status: 'completed', request_at: '2013-10-03' },
            { id: 9, client_id: 3, driver_id: 10, status: 'completed', request_at: '2013-10-03' },
            { id: 10, client_id: 4, driver_id: 13, status: 'cancelled_by_driver', request_at: '2013-10-03' },
          ],
          [
            { users_id: 1, banned: 'No' },
            { users_id: 2, banned: 'Yes' },
            { users_id: 3, banned: 'No' },
            { users_id: 4, banned: 'No' },
            { users_id: 10, banned: 'No' },
            { users_id: 11, banned: 'No' },
            { users_id: 12, banned: 'No' },
            { users_id: 13, banned: 'No' },
          ],
        ],
        expected: [
          { day: '2013-10-01', rate: 0.33 },
          { day: '2013-10-02', rate: 0 },
          { day: '2013-10-03', rate: 0.5 },
        ],
      },
    ],
  },
];
