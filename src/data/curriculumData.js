export const SEMESTERS_DATA = [
  {
    id: 'sem-1',
    year: 1,
    semNumber: 1,
    title: 'Semester 1 — Engineering Foundations & C',
    badge: '1ST YEAR • CORE',
    summary: 'Calculus & linear algebra, C programming fundamentals, and digital logic gates.',
    subjects: [
      {
        id: 'sem1-c-prog',
        code: 'CS101',
        name: 'Programming in C',
        credits: 4,
        chapters: [
          {
            id: 'c-pointers-arrays',
            number: '01',
            title: 'Arrays, Pointers & Memory Addresses',
            readTime: '12 min',
            keyTakeaways: [
              'An array name decays to a pointer to its first element (`arr == &arr[0]`).',
              'Pointer arithmetic scales automatically by `sizeof(type)` bytes.',
              'Always initialize pointers or set them to `NULL` to avoid undefined behavior.',
            ],
            notes: [
              'In C, pointers store raw virtual memory addresses. Understanding pointer arithmetic is essential both for 1st-year university exams and later systems interviews (NVIDIA, embedded roles).',
              'When passing an array to a function `void fn(int *a, int n)`, C passes the base address by value—meaning modifications inside `fn` mutate the caller array in O(1) extra space.',
            ],
            codeTitle: 'Reverse an Array In-Place Using Two Pointers (C)',
            code: `#include <stdio.h>

void reverseArray(int *left, int n) {
    int *right = left + (n - 1);
    while (left < right) {
        int tmp = *left;
        *left = *right;
        *right = tmp;
        left++;
        right--;
    }
}

int main() {
    int arr[] = {10, 20, 30, 40, 50};
    reverseArray(arr, 5);
    for (int i = 0; i < 5; i++) printf("%d ", arr[i]);
    return 0;
}`,
            output: '50 40 30 20 10',
            vivaQuestions: [
              'What is the difference between a NULL pointer, a void pointer, and a dangling pointer?',
              'Why does `sizeof(arr)` differ inside `main()` vs inside a helper function?',
            ],
            quiz: [
              {
                q: 'If `int *p` points to address `1000` (4-byte int), what address does `p + 2` hold?',
                options: ['1002', '1004', '1008', '1016'],
                answerIndex: 2,
              },
              {
                q: 'Which operator dereferences a pointer to read the stored value?',
                options: ['&', '*', '->', '%'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'lang-c',
            linkedProblemId: 'two-sum-ledger',
          },
          {
            id: 'c-structs-files',
            number: '02',
            title: 'Structures, Unions & File Handling',
            readTime: '10 min',
            keyTakeaways: [
              '`struct` allocates separate memory for every member; `union` shares memory across members.',
              'Always `fclose(fp)` after `fopen()` to flush buffers and prevent descriptor leaks.',
            ],
            notes: [
              'Structures group heterogeneous student/record fields under one composite type. Structure padding aligns members to word boundaries for fast CPU fetches.',
              'File I/O (`fopen`, `fprintf`, `fscanf`, `fread`) persists data beyond program termination.',
            ],
            codeTitle: 'Student Record Struct with Pointer Arrow Access',
            code: `#include <stdio.h>

struct Student {
    int roll;
    float cgpa;
};

int main() {
    struct Student s1 = {104, 8.75};
    struct Student *ptr = &s1;
    printf("Roll: %d | CGPA: %.2f\\n", ptr->roll, ptr->cgpa);
    return 0;
}`,
            output: 'Roll: 104 | CGPA: 8.75',
            vivaQuestions: [
              'When would you use a `union` instead of a `struct` in embedded systems?',
              'What is the difference between `"w"` and `"a"` file modes in `fopen()`?',
            ],
            quiz: [
              {
                q: 'Which operator accesses a struct field through a pointer?',
                options: ['.', '->', '::', '&'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'lang-c',
          },
        ],
      },
      {
        id: 'sem1-math1',
        code: 'MA101',
        name: 'Engineering Mathematics I',
        credits: 4,
        chapters: [
          {
            id: 'math1-matrices',
            number: '01',
            title: 'Matrices, Rank & Eigenvalues',
            readTime: '11 min',
            keyTakeaways: [
              'Rank of a matrix = number of non-zero rows in Row Echelon Form.',
              'Eigenvalues satisfy the characteristic equation `det(A - λI) = 0`.',
              'Sum of eigenvalues equals `Trace(A)`; product equals `det(A)`.',
            ],
            notes: [
              'Linear algebra powers computer graphics, Principal Component Analysis (PCA) in Machine Learning, and Markov chains.',
              'Use Gauss-Jordan elimination to find rank and solve systems `AX = B` reliably in semester exams.',
            ],
            codeTitle: 'Verify Characteristic Equation & Matrix Trace (Python)',
            code: `A = [[4, 1], [2, 3]]
trace = A[0][0] + A[1][1]
det = A[0][0]*A[1][1] - A[0][1]*A[1][0]
print(f"Trace (sum of eigenvalues) = {trace}, Det (product) = {det}")`,
            output: 'Trace (sum of eigenvalues) = 7, Det (product) = 10  (λ = 5, 2)',
            vivaQuestions: [
              'State the Cayley-Hamilton Theorem and one practical use.',
              'When is a system `AX = B` consistent?',
            ],
            quiz: [
              {
                q: 'If eigenvalues of a 2x2 matrix are 3 and 5, what is its determinant?',
                options: ['8', '15', '2', '25'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem1-dld',
        code: 'EC101',
        name: 'Digital Logic Design',
        credits: 3,
        chapters: [
          {
            id: 'dld-kmap-gates',
            number: '01',
            title: 'Boolean Algebra, Universal Gates & K-Maps',
            readTime: '9 min',
            keyTakeaways: [
              'NAND and NOR are universal gates—any Boolean circuit can be built using only NAND or only NOR.',
              'Karnaugh Maps (K-Maps) group adjacent minterms in powers of 2 (1, 2, 4, 8) to minimize logic gates.',
            ],
            notes: [
              'De Morgan’s Laws: `(A·B)\' = A\' + B\'` and `(A+B)\' = A\' · B\'`.',
              'Gray code ordering (`00, 01, 11, 10`) ensures only 1 bit changes between adjacent K-Map cells.',
            ],
            codeTitle: 'Verify De Morgan Law & Half-Adder Logic',
            code: `def half_adder(a, b):
    sum_bit = a ^ b
    carry_bit = a & b
    return sum_bit, carry_bit

print(half_adder(1, 1))`,
            output: '(0, 1)',
            vivaQuestions: [
              'Why are NAND and NOR called universal gates?',
              'Difference between combinational (Mux/Adder) and sequential (Flip-Flop) circuits?',
            ],
            quiz: [
              {
                q: 'Which logic gate outputs 1 only when its two inputs are different?',
                options: ['AND', 'NAND', 'XOR', 'XNOR'],
                answerIndex: 2,
              },
            ],
            linkedProblemId: 'bitwise-power-count',
          },
        ],
      },
    ],
  },
  {
    id: 'sem-2',
    year: 1,
    semNumber: 2,
    title: 'Semester 2 — Python, Calculus & Electronics',
    badge: '1ST YEAR • CORE',
    summary: 'Problem solving with Python, Engineering Math II, and Basic Electronics.',
    subjects: [
      {
        id: 'sem2-python',
        code: 'CS102',
        name: 'Python & Problem Solving',
        credits: 4,
        chapters: [
          {
            id: 'py-collections',
            number: '01',
            title: 'Lists, Tuples, Sets & Dictionaries',
            readTime: '10 min',
            keyTakeaways: [
              '`list` is mutable & ordered; `tuple` is immutable & hashable.',
              '`dict` and `set` use hash tables for `O(1)` average lookup.',
            ],
            notes: [
              'Choosing the right built-in container is the #1 secret to writing clean O(n) solutions in Python.',
              'Use `dict.get(key, 0)` or `collections.Counter` for frequency counting.',
            ],
            codeTitle: 'Frequency Counter & List Comprehension',
            code: `nums = [2, 7, 2, 11, 7, 2]
freq = {}
for x in nums:
    freq[x] = freq.get(x, 0) + 1
squares = [x * x for x in freq if freq[x] > 1]
print(freq, squares)`,
            output: '{2: 3, 7: 2, 11: 1} [4, 49]',
            vivaQuestions: [
              'Why can a tuple be used as a dictionary key while a list cannot?',
              'What is the time complexity of `x in my_set` vs `x in my_list`?',
            ],
            quiz: [
              {
                q: 'What is the average lookup complexity of `key in dict` in Python?',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                answerIndex: 0,
              },
            ],
            linkedDocId: 'lang-python',
            linkedProblemId: 'two-sum-ledger',
          },
        ],
      },
      {
        id: 'sem2-math2',
        code: 'MA102',
        name: 'Engineering Mathematics II',
        credits: 4,
        chapters: [
          {
            id: 'math2-ode-laplace',
            number: '01',
            title: 'Differential Equations & Laplace Transforms',
            readTime: '10 min',
            keyTakeaways: [
              'Laplace transform converts time-domain ODEs into algebraic s-domain equations.',
              '`L{f\'(t)} = sF(s) - f(0)`.',
            ],
            notes: [
              'Second-order linear ODEs model RLC circuits, spring-mass damping, and control systems.',
            ],
            codeTitle: 'Euler Numerical Approximation Step (Python)',
            code: `# Approximate dy/dx = y with y(0) = 1
y, h = 1.0, 0.1
for step in range(5):
    y = y + h * y
print(f"y(0.5) approx = {y:.4f}")`,
            output: 'y(0.5) approx = 1.6105',
            vivaQuestions: ['What is the Laplace transform of `e^(at)`?'],
            quiz: [
              {
                q: 'Laplace Transform of 1 (unit step for t >= 0) is:',
                options: ['s', '1/s', '1/s^2', 'e^-s'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sem-3',
    year: 2,
    semNumber: 3,
    title: 'Semester 3 — Data Structures, OOP & Discrete Math',
    badge: '2ND YEAR • HIGH PRIORITY',
    summary: 'The single most important semester for coding rounds: DSA, OOP, and Discrete Math.',
    subjects: [
      {
        id: 'sem3-dsa',
        code: 'CS201',
        name: 'Data Structures & Algorithms',
        credits: 4,
        chapters: [
          {
            id: 'dsa-stacks-queues',
            number: '01',
            title: 'Stacks, Queues & Sliding Window',
            readTime: '14 min',
            keyTakeaways: [
              'Stack follows LIFO (`push`, `pop`, `peek` in O(1))—ideal for bracket matching and monotonic spans.',
              'Queue/Deque follows FIFO—ideal for BFS level order and sliding window throttling.',
            ],
            notes: [
              'Over 35% of campus OA problems rely on Stack, Queue, or Sliding Window patterns.',
              'In a Sliding Window Rate Limiter, evicting expired timestamps from a queue guarantees each element enters and leaves at most once -> O(n) amortized time.',
            ],
            codeTitle: 'Balanced Parentheses Check (C++ / JS)',
            code: `function isValid(s) {
  const st = [];
  const map = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if ('([{'.includes(ch)) st.push(ch);
    else if (st.pop() !== map[ch]) return false;
  }
  return st.length === 0;
}
console.log(isValid("({[]})"), isValid("(]"));`,
            output: 'true false',
            vivaQuestions: [
              'How do you implement a Queue using two Stacks in O(1) amortized time?',
              'Why is a circular queue preferred over a linear array queue?',
            ],
            quiz: [
              {
                q: 'Which data structure is used internally for function call recursion?',
                options: ['Queue', 'Stack', 'Heap', 'Trie'],
                answerIndex: 1,
              },
            ],
            linkedProblemId: 'valid-brackets',
            linkedInterviewTopic: 'OOP',
          },
          {
            id: 'dsa-trees-graphs',
            number: '02',
            title: 'Binary Trees, BST & Graph Traversals (BFS/DFS)',
            readTime: '15 min',
            keyTakeaways: [
              'Inorder traversal of a BST yields elements in sorted ascending order.',
              'BFS uses a Queue (shortest path in unweighted graphs); DFS uses Recursion/Stack (connected components, cycle detection).',
            ],
            notes: [
              'Adjacency List uses `O(V + E)` space and is preferred for sparse graphs; Adjacency Matrix uses `O(V^2)` space.',
            ],
            codeTitle: 'BFS Shortest Path / Level Order Traversal',
            code: `function bfs(adj, start) {
  const vis = new Set([start]);
  const q = [start], order = [];
  while (q.length) {
    const u = q.shift();
    order.push(u);
    for (const v of adj[u] || []) {
      if (!vis.has(v)) { vis.add(v); q.push(v); }
    }
  }
  return order;
}
console.log(bfs({0:[1,2], 1:[3], 2:[3], 3:[]}, 0));`,
            output: '[0, 1, 2, 3]',
            vivaQuestions: [
              'Difference between Tree and Graph?',
              'When does DFS fail to find the shortest path in an unweighted graph?',
            ],
            quiz: [
              {
                q: 'Which traversal of a Binary Search Tree produces sorted output?',
                options: ['Preorder', 'Inorder', 'Postorder', 'Level Order'],
                answerIndex: 1,
              },
            ],
            linkedProblemId: 'connected-clusters',
          },
        ],
      },
      {
        id: 'sem3-oop',
        code: 'CS202',
        name: 'Object-Oriented Programming (C++ / Java)',
        credits: 4,
        chapters: [
          {
            id: 'oop-pillars',
            number: '01',
            title: '4 Pillars of OOP & Runtime Polymorphism',
            readTime: '12 min',
            keyTakeaways: [
              'Encapsulation bundles data + methods; Abstraction hides internal complexity.',
              'Compile-time polymorphism = Function/Operator Overloading; Runtime polymorphism = Virtual functions / Method Overriding (`vtable`).',
            ],
            notes: [
              'Every campus technical interview (JP Morgan, Microsoft, TCS Prime) asks you to explain the 4 pillars with a real-world class hierarchy.',
            ],
            codeTitle: 'Runtime Polymorphism via Virtual Dispatch (C++)',
            code: `#include <iostream>
using namespace std;

class Payment {
public:
    virtual void pay(int amt) { cout << "Generic: " << amt << "\\n"; }
};

class UPI : public Payment {
public:
    void pay(int amt) override { cout << "UPI Paid: " << amt << "\\n"; }
};

int main() {
    Payment* p = new UPI();
    p->pay(500); // Dynamic dispatch calls UPI::pay
    delete p;
}`,
            output: 'UPI Paid: 500',
            vivaQuestions: [
              'Why should a base class destructor be declared `virtual` in C++?',
              'Difference between an Abstract Class and an Interface in Java?',
            ],
            quiz: [
              {
                q: 'Method overriding resolved at runtime via vtable is an example of:',
                options: ['Encapsulation', 'Compile-time Polymorphism', 'Runtime Polymorphism', 'Composition'],
                answerIndex: 2,
              },
            ],
            linkedDocId: 'lang-cpp',
            linkedInterviewTopic: 'OOP',
          },
        ],
      },
    ],
  },
  {
    id: 'sem-4',
    year: 2,
    semNumber: 4,
    title: 'Semester 4 — Operating Systems & Computer Architecture',
    badge: '2ND YEAR • INTERVIEW CORE',
    summary: 'Processes, CPU scheduling, deadlocks, virtual memory, and CPU pipeline architecture.',
    subjects: [
      {
        id: 'sem4-os',
        code: 'CS204',
        name: 'Operating Systems',
        credits: 4,
        chapters: [
          {
            id: 'os-deadlocks-memory',
            number: '01',
            title: 'Processes, Threads, Deadlocks & Virtual Memory',
            readTime: '14 min',
            keyTakeaways: [
              'Processes have isolated address spaces; Threads share code, heap, and open files within a process.',
              '4 Coffman conditions for Deadlock: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
              'Virtual memory maps virtual pages to physical frames via Page Tables + TLB cache.',
            ],
            notes: [
              'Amazon, Microsoft, and NVIDIA frequently ask: "What happens step-by-step on a Page Fault?" and "Explain Mutex vs Semaphore".',
              'Thrashing occurs when the OS spends more time swapping pages than executing instructions.',
            ],
            codeTitle: 'Simulate LRU Page Replacement Hit/Fault Counter',
            code: `function countPageFaults(pages, capacity) {
  const cache = new Map();
  let faults = 0;
  for (const p of pages) {
    if (!cache.has(p)) {
      faults++;
      if (cache.size === capacity) {
        const oldest = cache.keys().next().value;
        cache.delete(oldest);
      }
    } else {
      cache.delete(p);
    }
    cache.set(p, true);
  }
  return faults;
}
console.log("Page Faults:", countPageFaults([7,0,1,2,0,3,0,4], 3));`,
            output: 'Page Faults: 6',
            vivaQuestions: [
              'Difference between Mutex and Binary Semaphore?',
              'What is Belady’s Anomaly and which algorithm suffers from it?',
            ],
            quiz: [
              {
                q: 'Which of these is NOT one of the 4 Coffman conditions for deadlock?',
                options: ['Mutual Exclusion', 'Circular Wait', 'Starvation', 'Hold and Wait'],
                answerIndex: 2,
              },
            ],
            linkedInterviewTopic: 'OS',
          },
        ],
      },
      {
        id: 'sem4-coa',
        code: 'CS205',
        name: 'Computer Organization & Architecture',
        credits: 3,
        chapters: [
          {
            id: 'coa-pipeline',
            number: '01',
            title: 'Instruction Pipelining & Cache Mapping',
            readTime: '10 min',
            keyTakeaways: [
              '5-stage RISC pipeline: IF -> ID -> EX -> MEM -> WB.',
              'Hazards: Structural, Data (RAW), and Control (Branch) hazards.',
            ],
            notes: [
              'L1/L2/L3 caches exploit temporal and spatial locality to bridge CPU-RAM speed gaps.',
            ],
            codeTitle: 'Calculate Effective Memory Access Time (EMAT)',
            code: `const hitRate = 0.95, cacheTimeNs = 2, ramTimeNs = 100;
const emat = hitRate * cacheTimeNs + (1 - hitRate) * (cacheTimeNs + ramTimeNs);
console.log("EMAT (ns):", emat.toFixed(2));`,
            output: 'EMAT (ns): 7.00',
            vivaQuestions: ['Difference between Write-Through and Write-Back cache policies?'],
            quiz: [
              {
                q: 'Spatial locality refers to accessing memory locations that are:',
                options: ['Frequently used recently', 'Near recently accessed addresses', 'On SSD disk', 'Unaligned'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sem-5',
    year: 3,
    semNumber: 5,
    title: 'Semester 5 — DBMS, Computer Networks & DAA',
    badge: '3RD YEAR • PLACEMENT CORE',
    summary: 'SQL, Normalization, ACID, TCP/IP, Dynamic Programming & Greedy algorithms.',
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
              '1NF (Atomic) -> 2NF (No partial dependency) -> 3NF (No transitive dependency) -> BCNF.',
              'ACID: Atomicity, Consistency, Isolation, Durability.',
              'B+ Trees keep all data pointers in leaf nodes linked sequentially for fast range queries.',
            ],
            notes: [
              'Razorpay & FinTech interviews test how ACID isolation levels (`READ COMMITTED`, `SERIALIZABLE`) and `SELECT ... FOR UPDATE` prevent double-spending.',
            ],
            codeTitle: 'Find 2nd Highest Salary per Department (SQL)',
            code: `SELECT dept_id, salary
FROM (
  SELECT dept_id, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
) ranked
WHERE rnk = 2;`,
            output: 'Returns exact 2nd highest unique salary per department',
            vivaQuestions: [
              'Difference between DELETE, TRUNCATE, and DROP?',
              'Why do databases prefer B+ Trees over Hash Indexes for range queries?',
            ],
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
              'TCP guarantees ordered, reliable delivery (SYN -> SYN-ACK -> ACK); UDP is connectionless & low-latency.',
              'HTTPS adds TLS encryption + certificate verification over TCP.',
            ],
            notes: [
              'Know what happens when you type a URL in the browser: DNS Lookup -> TCP Handshake -> TLS Handshake -> HTTP Request -> Server Response.',
            ],
            codeTitle: 'Inspect HTTP Status Code Categories',
            code: `const statusCodes = {
  200: "OK", 201: "Created", 301: "Moved Permanently",
  401: "Unauthorized", 404: "Not Found", 429: "Too Many Requests",
  500: "Internal Server Error", 503: "Service Unavailable"
};
console.log("Rate Limit Status:", statusCodes[429]);`,
            output: 'Rate Limit Status: Too Many Requests',
            vivaQuestions: [
              'Difference between TCP and UDP with real-world examples?',
              'How does DNS resolution work?',
            ],
            quiz: [
              {
                q: 'Which HTTP status code indicates rate limiting (used by API Gateways)?',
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
            title: 'Dynamic Programming vs Greedy Algorithms',
            readTime: '13 min',
            keyTakeaways: [
              'Greedy makes the locally optimal choice (e.g., Interval Scheduling, Dijkstra, Jump Game).',
              'Dynamic Programming solves overlapping subproblems with optimal substructure (Memoization / Tabulation).',
            ],
            notes: [
              'Always identify the DP state (`dp[i]` or `dp[i][j]`), recurrence relation, and base cases before coding.',
            ],
            codeTitle: '0/1 Knapsack Space-Optimized 1D DP (JavaScript)',
            code: `function knapsack(weights, values, W) {
  const dp = new Array(W + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = W; w >= weights[i]; w--) {
      dp[w] = Math.max(dp[w], values[i] + dp[w - weights[i]]);
    }
  }
  return dp[W];
}
console.log("Max Value:", knapsack([1, 3, 4], [15, 20, 30], 4));`,
            output: 'Max Value: 35',
            vivaQuestions: ['Difference between Fractional Knapsack (Greedy) and 0/1 Knapsack (DP)?'],
            quiz: [
              {
                q: 'What are the two defining properties required for Dynamic Programming?',
                options: [
                  'Sorting & Hashing',
                  'Overlapping Subproblems & Optimal Substructure',
                  'Recursion & Pointers',
                  'Divide & Merge',
                ],
                answerIndex: 1,
              },
            ],
            linkedProblemId: 'edit-distance-query',
          },
        ],
      },
    ],
  },
  {
    id: 'sem-6',
    year: 3,
    semNumber: 6,
    title: 'Semester 6 — Web Engineering, Software Engg & TOC',
    badge: '3RD YEAR • INTERNSHIP READY',
    summary: 'Full-stack web architectures, REST APIs, SDLC/Agile, and Automata.',
    subjects: [
      {
        id: 'sem6-web',
        code: 'CS304',
        name: 'Web Technologies & APIs',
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
            notes: [
              'Never store sensitive unencrypted passwords in DB—always hash with `bcrypt` or `argon2` with per-user salts.',
            ],
            codeTitle: 'Idempotent Express REST Endpoint Pattern',
            code: `// PUT /api/orders/:id is idempotent; repeated retries yield same state
function handlePaymentWebhook(seenKeys, idempotencyKey, amount) {
  if (seenKeys.has(idempotencyKey)) {
    return { status: "ALREADY_PROCESSED", debited: 0 };
  }
  seenKeys.add(idempotencyKey);
  return { status: "CHARGED", debited: amount };
}
const keys = new Set();
console.log(handlePaymentWebhook(keys, "tx_99", 500));
console.log(handlePaymentWebhook(keys, "tx_99", 500));`,
            output: '{ status: "CHARGED", debited: 500 } | { status: "ALREADY_PROCESSED", debited: 0 }',
            vivaQuestions: ['Difference between Authentication (AuthN) and Authorization (AuthZ)?'],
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
    ],
  },
  {
    id: 'sem-7',
    year: 4,
    semNumber: 7,
    title: 'Semester 7 — Machine Learning, Cloud & System Design',
    badge: '4TH YEAR • SPECIALIZATION',
    summary: 'Supervised/unsupervised ML, Docker/Kubernetes, and scalable System Design.',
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
              'Consistent Hashing minimizes key remapping when cache/DB nodes scale up or down.',
              'Write-Aside (Cache-Aside) checks Redis first -> on miss, queries DB and populates Redis with TTL.',
            ],
            notes: [
              'Atlassian, Amazon, and Razorpay test Low-Level Design (Rate Limiter, LRU Cache) and High-Level Design (URL Shortener, Notification Queue).',
            ],
            codeTitle: 'Token Bucket / Sliding Window Rate Check',
            code: `function allowRequest(windowLog, nowSec, limit = 3, windowSec = 10) {
  while (windowLog.length && windowLog[0] <= nowSec - windowSec) {
    windowLog.shift();
  }
  if (windowLog.length < limit) {
    windowLog.push(nowSec);
    return true;
  }
  return false;
}
const log = [];
console.log([1, 2, 3, 4, 12].map(t => allowRequest(log, t)));`,
            output: '[true, true, true, false, true]',
            vivaQuestions: ['Explain CAP Theorem and why network partitions force a CP vs AP tradeoff.'],
            quiz: [
              {
                q: 'Which caching strategy avoids caching unused data by loading into Redis only on cache miss?',
                options: ['Write-Through', 'Cache-Aside (Lazy Loading)', 'Write-Behind', 'Broadcast'],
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
              'High Bias = Underfitting; High Variance = Overfitting (fix with regularization L1/L2 or more data).',
              'Use Precision/Recall/F1-Score (not Accuracy) on imbalanced classification datasets.',
            ],
            notes: [
              'Gradient Descent updates weights iteratively: `w = w - lr * dLoss/dw`.',
            ],
            codeTitle: '1-Step Mean Squared Error & Gradient Update (Python)',
            code: `w, lr = 0.0, 0.1
x, y_true = 2.0, 6.0
y_pred = w * x
grad = 2 * (y_pred - y_true) * x
w = w - lr * grad
print(f"Updated weight w = {w:.2f}")`,
            output: 'Updated weight w = 2.40',
            vivaQuestions: ['Difference between L1 (Lasso) and L2 (Ridge) regularization?'],
            quiz: [
              {
                q: 'A model gets 99% training accuracy but 62% validation accuracy. This indicates:',
                options: ['Underfitting (High Bias)', 'Overfitting (High Variance)', 'Data Leakage', 'Zero Gradient'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sem-8',
    year: 4,
    semNumber: 8,
    title: 'Semester 8 — Cloud DevOps, Security & Capstone',
    badge: '4TH YEAR • PRODUCTION READY',
    summary: 'Containerization with Docker, CI/CD pipelines, cybersecurity, and final placement.',
    subjects: [
      {
        id: 'sem8-cloud',
        code: 'CS405',
        name: 'Cloud Computing & DevOps',
        credits: 3,
        chapters: [
          {
            id: 'cloud-docker',
            number: '01',
            title: 'Containers, Dockerfiles & CI/CD Pipelines',
            readTime: '10 min',
            keyTakeaways: [
              'Containers share the host OS kernel (lightweight, millisecond boot) unlike VMs which virtualize full guest OS.',
              'Multi-stage Docker builds shrink production Node/Go images by up to 80%.',
            ],
            notes: [
              'Understanding `Dockerfile`, `docker-compose`, and GitHub Actions makes your resume stand out in Tier-1 FinTech & SaaS interviews.',
            ],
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
                  'To run multiple databases in one container',
                  'To exclude build tools/devDependencies and shrink final image size',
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
    ],
  },
];
