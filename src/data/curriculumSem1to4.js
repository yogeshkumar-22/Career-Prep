export const SEMESTERS_1_TO_4 = [
  {
    id: 'sem-1',
    year: 1,
    semNumber: 1,
    title: 'Semester 1 — Engineering Foundations & C',
    badge: '1ST YEAR • 6 SUBJECTS',
    summary: 'C programming, Engineering Math I, Digital Logic, Physics, Electrical Engg & Technical Communication.',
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
        int tmp = *left; *left = *right; *right = tmp;
        left++; right--;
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
            ],
            codeTitle: 'Student Record Struct with Pointer Arrow Access',
            code: `#include <stdio.h>
struct Student { int roll; float cgpa; };
int main() {
    struct Student s1 = {104, 8.75};
    struct Student *ptr = &s1;
    printf("Roll: %d | CGPA: %.2f\\n", ptr->roll, ptr->cgpa);
    return 0;
}`,
            output: 'Roll: 104 | CGPA: 8.75',
            vivaQuestions: ['When would you use a `union` instead of a `struct`?'],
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
              'Eigenvalues satisfy `det(A - λI) = 0`. Sum = `Trace(A)`, Product = `det(A)`.',
            ],
            notes: [
              'Linear algebra powers computer graphics, PCA in Machine Learning, and Markov chains.',
            ],
            codeTitle: 'Verify Matrix Trace & Determinant (Python)',
            code: `A = [[4, 1], [2, 3]]
trace = A[0][0] + A[1][1]
det = A[0][0]*A[1][1] - A[0][1]*A[1][0]
print(f"Trace = {trace}, Det = {det}")`,
            output: 'Trace = 7, Det = 10  (λ = 5, 2)',
            vivaQuestions: ['State the Cayley-Hamilton Theorem and one practical use.'],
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
              'NAND and NOR are universal gates—any Boolean circuit can be built using only one of them.',
              'Karnaugh Maps group adjacent minterms in powers of 2 using Gray code order.',
            ],
            notes: ['De Morgan’s Laws: `(A·B)\' = A\' + B\'` and `(A+B)\' = A\' · B\'`.'],
            codeTitle: 'Half-Adder Combinational Logic',
            code: `def half_adder(a, b):
    return (a ^ b, a & b)
print(half_adder(1, 1))`,
            output: '(0, 1)',
            vivaQuestions: ['Why are NAND and NOR called universal gates?'],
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
      {
        id: 'sem1-physics',
        code: 'PH101',
        name: 'Engineering Physics',
        credits: 4,
        chapters: [
          {
            id: 'phy-semiconductors',
            number: '01',
            title: 'Quantum Mechanics & Semiconductor Band Theory',
            readTime: '10 min',
            keyTakeaways: [
              'De Broglie wavelength `λ = h / p` links wave-particle duality.',
              'Intrinsic semiconductors have equal electrons & holes; doping creates N-type or P-type.',
            ],
            notes: [
              'Energy band gap `Eg` separates the Valence Band from the Conduction Band (~1.1 eV for Silicon).',
            ],
            codeTitle: 'Compute De Broglie Wavelength (Python)',
            code: `h = 6.626e-34
m_e = 9.109e-31
v = 1e6
lam = h / (m_e * v)
print(f"Wavelength = {lam:.3e} m")`,
            output: 'Wavelength = 7.274e-10 m',
            vivaQuestions: ['How does the Fermi level shift in N-type vs P-type semiconductors?'],
            quiz: [
              {
                q: 'Silicon’s approximate energy band gap at room temperature is:',
                options: ['0.1 eV', '1.1 eV', '5.5 eV', '10 eV'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem1-bee',
        code: 'EE101',
        name: 'Basic Electrical Engineering',
        credits: 4,
        chapters: [
          {
            id: 'bee-thevenin',
            number: '01',
            title: 'Kirchhoff’s Laws, Thevenin & AC Circuits',
            readTime: '10 min',
            keyTakeaways: [
              'KCL: Algebraic sum of currents at a node is 0. KVL: Sum of voltages around a closed loop is 0.',
              'Power factor `cos(φ) = R / Z`; maximum power transfer occurs when `R_load = R_th`.',
            ],
            notes: [
              'Thevenin’s Theorem simplifies any linear two-terminal DC network into a single voltage source `V_th` in series with `R_th`.',
            ],
            codeTitle: 'Thevenin Load Current Calculator',
            code: `V_th, R_th, R_load = 12.0, 4.0, 8.0
I_load = V_th / (R_th + R_load)
print(f"Load Current = {I_load:.2f} A | Power = {I_load**2 * R_load:.2f} W")`,
            output: 'Load Current = 1.00 A | Power = 8.00 W',
            vivaQuestions: ['State Maximum Power Transfer Theorem.'],
            quiz: [
              {
                q: 'Maximum power is delivered to a DC load when R_load equals:',
                options: ['0', 'R_th / 2', 'R_th', '2 * R_th'],
                answerIndex: 2,
              },
            ],
          },
        ],
      },
      {
        id: 'sem1-comm',
        code: 'HS101',
        name: 'Technical Communication & Ethics',
        credits: 2,
        chapters: [
          {
            id: 'comm-writing',
            number: '01',
            title: 'Technical Reports, RFCs & Engineering Ethics',
            readTime: '8 min',
            keyTakeaways: [
              'Active voice and concise bullet structure double readability in engineering docs.',
              'Always cite data sources and state assumptions explicitly.',
            ],
            notes: [
              'Clear technical writing directly impacts how well you document projects on your resume and present in GD/HR rounds.',
            ],
            codeTitle: 'Structured Engineering Incident Summary Template',
            code: `Title: API Latency Spike Mitigation
1. Context: p95 latency rose from 45ms to 320ms at 1,500 RPS.
2. Root Cause: Unindexed WHERE clause on transactions table.
3. Action: Added composite B-Tree index -> latency dropped to 38ms.`,
            output: 'Concise, metric-backed engineering communication',
            vivaQuestions: ['What are the key elements of an abstract in a technical paper?'],
            quiz: [
              {
                q: 'Which voice is preferred for clear engineering documentation?',
                options: ['Passive voice', 'Active voice', 'Poetic prose', 'Ambiguous jargon'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sem-2',
    year: 1,
    semNumber: 2,
    title: 'Semester 2 — Python, Math II, Electronics & Workshop',
    badge: '1ST YEAR • 6 SUBJECTS',
    summary: 'Python, Engineering Math II, Basic Electronics, Mechanics, Chemistry & Linux/Git.',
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
            ],
            codeTitle: 'Frequency Counter & List Comprehension',
            code: `nums = [2, 7, 2, 11, 7, 2]
freq = {}
for x in nums: freq[x] = freq.get(x, 0) + 1
print(freq)`,
            output: '{2: 3, 7: 2, 11: 1}',
            vivaQuestions: ['Why can a tuple be used as a dict key while a list cannot?'],
            quiz: [
              {
                q: 'Average lookup complexity of `key in dict` in Python is:',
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
            notes: ['Second-order linear ODEs model RLC circuits and control systems.'],
            codeTitle: 'Euler Numerical Approximation Step (Python)',
            code: `y, h = 1.0, 0.1
for _ in range(5): y = y + h * y
print(f"y(0.5) approx = {y:.4f}")`,
            output: 'y(0.5) approx = 1.6105',
            vivaQuestions: ['What is the Laplace transform of `e^(at)`?'],
            quiz: [
              {
                q: 'Laplace Transform of unit step `1` (t >= 0) is:',
                options: ['s', '1/s', '1/s^2', 'e^-s'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem2-ece',
        code: 'EC102',
        name: 'Basic Electronics Engineering',
        credits: 4,
        chapters: [
          {
            id: 'ece-diodes-bjt',
            number: '01',
            title: 'PN Junction Diodes, BJTs & Op-Amps',
            readTime: '10 min',
            keyTakeaways: [
              'Forward-biased silicon diode drops ~0.7V; Zener diodes regulate voltage in reverse breakdown.',
              'Ideal Op-Amp has infinite open-loop gain and infinite input impedance.',
            ],
            notes: ['BJT acts as a current-controlled amplifier in the Active region and a switch in Cutoff/Saturation.'],
            codeTitle: 'Inverting Op-Amp Gain Formula',
            code: `R_in, R_f, V_in = 10e3, 100e3, 0.5
V_out = -(R_f / R_in) * V_in
print(f"V_out = {V_out:.2f} V")`,
            output: 'V_out = -5.00 V',
            vivaQuestions: ['Difference between BJT and MOSFET?'],
            quiz: [
              {
                q: 'Which diode is specifically designed to operate in reverse breakdown for voltage regulation?',
                options: ['LED', 'Zener Diode', 'Schottky Diode', 'Photodiode'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem2-mech',
        code: 'ME101',
        name: 'Engineering Mechanics & Graphics',
        credits: 3,
        chapters: [
          {
            id: 'mech-statics',
            number: '01',
            title: 'Free-Body Diagrams, Equilibrium & Friction',
            readTime: '9 min',
            keyTakeaways: [
              'Static equilibrium requires `ΣFx = 0`, `ΣFy = 0`, and `ΣM = 0`.',
              'Limiting friction `F_max = μ_s · N`.',
            ],
            notes: ['First-angle vs Third-angle orthographic projection conventions are standard in CAD drawings.'],
            codeTitle: 'Resultant Force Magnitude (Python)',
            code: `import math
Fx, Fy = 30.0, 40.0
print("Resultant =", math.hypot(Fx, Fy), "N")`,
            output: 'Resultant = 50.0 N',
            vivaQuestions: ['State Lami’s Theorem for three concurrent coplanar forces.'],
            quiz: [
              {
                q: 'For a rigid body in 2D static equilibrium, how many independent scalar equations apply?',
                options: ['1', '2', '3', '6'],
                answerIndex: 2,
              },
            ],
          },
        ],
      },
      {
        id: 'sem2-chem',
        code: 'CH101',
        name: 'Engineering Chemistry & Env Science',
        credits: 3,
        chapters: [
          {
            id: 'chem-batteries',
            number: '01',
            title: 'Electrochemistry, Li-Ion Cells & Corrosion',
            readTime: '8 min',
            keyTakeaways: [
              'Nernst equation relates cell potential to ion concentration.',
              'Cathodic protection and galvanization prevent metallic corrosion.',
            ],
            notes: ['Lithium-ion batteries rely on reversible intercalation of Li+ ions between cathode and graphite anode.'],
            codeTitle: 'Standard Cell EMF Calculation',
            code: `E_cathode, E_anode = 0.34, -0.76  # Cu / Zn
print(f"E_cell = {E_cathode - E_anode:.2f} V")`,
            output: 'E_cell = 1.10 V',
            vivaQuestions: ['Why is galvanized iron protected even if the zinc coating is scratched?'],
            quiz: [
              {
                q: 'In a Galvanic cell, oxidation occurs at the:',
                options: ['Cathode', 'Anode', 'Salt Bridge', 'Electrolyte'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem2-workshop',
        code: 'CS103',
        name: 'Linux, Git & Engineering Workshop',
        credits: 2,
        chapters: [
          {
            id: 'git-linux-basics',
            number: '01',
            title: 'Linux CLI, Permissions & Git Branching',
            readTime: '9 min',
            keyTakeaways: [
              '`chmod 755` grants rwx to owner, r-x to group & others.',
              'Always work on feature branches (`git checkout -b feat/x`) rather than `main`.',
            ],
            notes: ['Students who master Git & Linux in 1st year collaborate effortlessly in 2nd/3rd-year hackathons.'],
            codeTitle: 'Essential Git & Shell Workflow',
            code: `git checkout -b feat/lab-submission
git add src/ && git commit -m "Implement lab 4"
chmod +x run_tests.sh && ./run_tests.sh`,
            output: 'Clean feature branch commit + executable script run',
            vivaQuestions: ['Difference between `git merge` and `git rebase`?'],
            quiz: [
              {
                q: 'Which command lists all files including hidden dotfiles in Linux?',
                options: ['ls', 'ls -la', 'cd ~', 'pwd'],
                answerIndex: 1,
              },
            ],
            linkedDocId: 'tech-docker',
          },
        ],
      },
    ],
  },
  {
    id: 'sem-3',
    year: 2,
    semNumber: 3,
    title: 'Semester 3 — DSA, OOP, Discrete Math & COA',
    badge: '2ND YEAR • 6 SUBJECTS',
    summary: 'Data Structures, OOP, Discrete Math, Computer Architecture, Signals & Engineering Economics.',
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
              'Stack follows LIFO (`push`, `pop`, `peek` in O(1))—ideal for bracket matching.',
              'Queue/Deque follows FIFO—ideal for BFS and sliding window throttling.',
            ],
            notes: [
              'Over 35% of campus OA problems rely on Stack, Queue, or Sliding Window patterns.',
            ],
            codeTitle: 'Balanced Parentheses Check (JS)',
            code: `function isValid(s) {
  const st = [], map = { ')': '(', ']': '[', '}': '{' };
  for (const ch of s) {
    if ('([{'.includes(ch)) st.push(ch);
    else if (st.pop() !== map[ch]) return false;
  }
  return st.length === 0;
}
console.log(isValid("({[]})"), isValid("(]"));`,
            output: 'true false',
            vivaQuestions: ['How do you implement a Queue using two Stacks in O(1) amortized time?'],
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
              'BFS uses a Queue (shortest unweighted path); DFS uses Recursion/Stack.',
            ],
            notes: ['Adjacency List uses `O(V + E)` space and is preferred for sparse graphs.'],
            codeTitle: 'BFS Level Order Traversal',
            code: `function bfs(adj, start) {
  const vis = new Set([start]), q = [start], order = [];
  while (q.length) {
    const u = q.shift(); order.push(u);
    for (const v of adj[u] || []) if (!vis.has(v)) { vis.add(v); q.push(v); }
  }
  return order;
}
console.log(bfs({0:[1,2], 1:[3], 2:[3], 3:[]}, 0));`,
            output: '[0, 1, 2, 3]',
            vivaQuestions: ['When does DFS fail to find the shortest path in an unweighted graph?'],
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
              'Encapsulation, Abstraction, Inheritance, Polymorphism.',
              'Runtime polymorphism uses virtual dispatch (`vtable`).',
            ],
            notes: ['Every campus interview asks you to model real entities with the 4 pillars of OOP.'],
            codeTitle: 'Runtime Polymorphism via Virtual Dispatch (C++)',
            code: `class Payment { public: virtual void pay(int amt) {} };
class UPI : public Payment {
public: void pay(int amt) override { cout << "UPI Paid: " << amt; }
};`,
            output: 'UPI Paid: 500',
            vivaQuestions: ['Why should a base class destructor be declared `virtual` in C++?'],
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
      {
        id: 'sem3-discrete',
        code: 'MA201',
        name: 'Discrete Mathematics',
        credits: 4,
        chapters: [
          {
            id: 'dm-graphs-sets',
            number: '01',
            title: 'Propositional Logic, Relations & Graph Theory',
            readTime: '11 min',
            keyTakeaways: [
              'Handshaking Lemma: Sum of vertex degrees equals `2 * |E|`.',
              'A tree with `n` vertices always has `n - 1` edges and zero cycles.',
            ],
            notes: ['Pigeonhole Principle & Mathematical Induction are core proof tools for algorithms.'],
            codeTitle: 'Verify Handshaking Lemma on Undirected Graph',
            code: `edges = [(0,1), (1,2), (2,3), (0,3)]
deg = {}
for u, v in edges:
    deg[u] = deg.get(u, 0) + 1
    deg[v] = deg.get(v, 0) + 1
print("Sum of degrees:", sum(deg.values()), "== 2*|E|:", 2*len(edges))`,
            output: 'Sum of degrees: 8 == 2*|E|: 8',
            vivaQuestions: ['Difference between Eulerian path and Hamiltonian path?'],
            quiz: [
              {
                q: 'A connected acyclic graph with 12 vertices has how many edges?',
                options: ['10', '11', '12', '13'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem3-coa',
        code: 'CS203',
        name: 'Computer Organization & Architecture',
        credits: 4,
        chapters: [
          {
            id: 'coa-pipeline',
            number: '01',
            title: 'Instruction Pipelining & Cache Mapping',
            readTime: '10 min',
            keyTakeaways: [
              '5-stage RISC pipeline: IF -> ID -> EX -> MEM -> WB.',
              'Hazards: Structural, Data (RAW), and Control (Branch).',
            ],
            notes: ['L1/L2/L3 caches exploit temporal and spatial locality.'],
            codeTitle: 'Effective Memory Access Time (EMAT)',
            code: `const hitRate = 0.95, cacheNs = 2, ramNs = 100;
console.log("EMAT (ns):", (hitRate * cacheNs + (1 - hitRate) * (cacheNs + ramNs)).toFixed(2));`,
            output: 'EMAT (ns): 7.00',
            vivaQuestions: ['Difference between Write-Through and Write-Back cache policies?'],
            quiz: [
              {
                q: 'Spatial locality refers to accessing memory locations that are:',
                options: ['Frequently used recently', 'Near recently accessed addresses', 'On SSD', 'Unaligned'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem3-signals',
        code: 'EC201',
        name: 'Signals, Systems & Microprocessors',
        credits: 3,
        chapters: [
          {
            id: 'sig-nyquist',
            number: '01',
            title: 'Nyquist Sampling Theorem & 8086 Architecture',
            readTime: '9 min',
            keyTakeaways: [
              'Nyquist rate `fs >= 2 * f_max` prevents aliasing when digitizing analog signals.',
              '8086 separates Bus Interface Unit (BIU) and Execution Unit (EU) for instruction prefetching.',
            ],
            notes: ['Audio CDs sample at 44.1 kHz because human hearing tops out around 20 kHz.'],
            codeTitle: 'Nyquist Minimum Sampling Rate Check',
            code: `f_max_hz = 20000
print("Min Nyquist Sampling Rate:", 2 * f_max_hz, "Hz")`,
            output: 'Min Nyquist Sampling Rate: 40000 Hz',
            vivaQuestions: ['What is aliasing and how do anti-aliasing filters prevent it?'],
            quiz: [
              {
                q: 'To reconstruct a 5 kHz signal without aliasing, minimum sampling frequency is:',
                options: ['2.5 kHz', '5 kHz', '10 kHz', '20 kHz'],
                answerIndex: 2,
              },
            ],
          },
        ],
      },
      {
        id: 'sem3-econ',
        code: 'HS201',
        name: 'Engineering Economics & Management',
        credits: 2,
        chapters: [
          {
            id: 'econ-roi',
            number: '01',
            title: 'Break-Even Analysis & Cloud FinOps ROI',
            readTime: '8 min',
            keyTakeaways: [
              'Break-even point = `Fixed Costs / (Price per unit - Variable Cost per unit)`.',
              'Cloud FinOps compares reserved vs on-demand server economics.',
            ],
            notes: ['Helps engineers justify technical architecture decisions to product leadership.'],
            codeTitle: 'Break-Even Users Calculator',
            code: `fixed, price, var_cost = 50000, 500, 100
print("Break-even users:", fixed // (price - var_cost))`,
            output: 'Break-even users: 125',
            vivaQuestions: ['Difference between CapEx and OpEx in cloud infrastructure?'],
            quiz: [
              {
                q: 'Cloud pay-as-you-go server billing is classified as:',
                options: ['CapEx', 'OpEx', 'Sunk Cost', 'Depreciation'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sem-4',
    year: 2,
    semNumber: 4,
    title: 'Semester 4 — OS, Automata, Java, Stats & Embedded',
    badge: '2ND YEAR • 6 SUBJECTS',
    summary: 'Operating Systems, Automata Theory, Java Collections, Probability/Stats, Software Engg & Embedded.',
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
              'Processes have isolated address spaces; Threads share code, heap & files.',
              '4 Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
            ],
            notes: ['Virtual memory maps virtual pages to physical frames via Page Tables + TLB.'],
            codeTitle: 'Simulate LRU Page Replacement Fault Counter',
            code: `function countPageFaults(pages, cap) {
  const cache = new Map(); let faults = 0;
  for (const p of pages) {
    if (!cache.has(p)) {
      faults++;
      if (cache.size === cap) cache.delete(cache.keys().next().value);
    } else cache.delete(p);
    cache.set(p, true);
  }
  return faults;
}
console.log("Page Faults:", countPageFaults([7,0,1,2,0,3,0,4], 3));`,
            output: 'Page Faults: 6',
            vivaQuestions: ['Difference between Mutex and Binary Semaphore?'],
            quiz: [
              {
                q: 'Which is NOT one of the 4 Coffman conditions for deadlock?',
                options: ['Mutual Exclusion', 'Circular Wait', 'Starvation', 'Hold and Wait'],
                answerIndex: 2,
              },
            ],
            linkedInterviewTopic: 'OS',
          },
        ],
      },
      {
        id: 'sem4-toc',
        code: 'CS205',
        name: 'Formal Languages & Automata Theory',
        credits: 4,
        chapters: [
          {
            id: 'toc-dfa-cfg',
            number: '01',
            title: 'DFA, NFA, Regular Expressions & Pumping Lemma',
            readTime: '11 min',
            keyTakeaways: [
              'Every NFA has an equivalent DFA (via subset construction).',
              'Chomsky Hierarchy: Regular (DFA) ⊂ Context-Free (PDA) ⊂ Context-Sensitive ⊂ Recursively Enumerable (Turing Machine).',
            ],
            notes: ['Regex engines and lexical analyzers in compilers are built directly on finite automata.'],
            codeTitle: 'Simulate DFA Accepting Binary Strings Ending in "01"',
            code: `def accepts_01(s):
    state = 0
    for ch in s:
        if state == 0: state = 1 if ch == '0' else 0
        elif state == 1: state = 1 if ch == '0' else 2
        elif state == 2: state = 1 if ch == '0' else 0
    return state == 2
print(accepts_01("1001"), accepts_01("1010"))`,
            output: 'True False',
            vivaQuestions: ['Why can’t a DFA recognize `{a^n b^n | n >= 1}`?'],
            quiz: [
              {
                q: 'Which machine model recognizes Context-Free Languages?',
                options: ['Finite Automaton', 'Pushdown Automaton (PDA)', 'Mealy Machine', 'Combinational Gate'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
      {
        id: 'sem4-java',
        code: 'CS206',
        name: 'Java Programming & Collections',
        credits: 4,
        chapters: [
          {
            id: 'java-collections',
            number: '01',
            title: 'JVM Internals, HashMap & Concurrency',
            readTime: '12 min',
            keyTakeaways: [
              'Java `HashMap` converts long hash buckets into balanced Red-Black Trees when bucket size >= 8.',
              'Override both `equals()` and `hashCode()` together for custom Map keys.',
            ],
            notes: ['Core Java is heavily tested by JP Morgan, Infosys, and enterprise product teams.'],
            codeTitle: 'Frequency Map with getOrDefault (Java)',
            code: `Map<String, Integer> map = new HashMap<>();
for (String s : List.of("java", "dsa", "java")) {
    map.put(s, map.getOrDefault(s, 0) + 1);
}`,
            output: '{java=2, dsa=1}',
            vivaQuestions: ['What happens if two unequal objects return the same `hashCode()`?'],
            quiz: [
              {
                q: 'Which Java collection provides O(1) push/pop without legacy synchronization overhead?',
                options: ['Vector', 'Stack', 'ArrayDeque', 'LinkedHashSet'],
                answerIndex: 2,
              },
            ],
            linkedDocId: 'lang-java',
          },
        ],
      },
      {
        id: 'sem4-stats',
        code: 'MA202',
        name: 'Probability, Statistics & Numerical Methods',
        credits: 4,
        chapters: [
          {
            id: 'stats-bayes',
            number: '01',
            title: 'Bayes Theorem, Distributions & Newton-Raphson',
            readTime: '10 min',
            keyTakeaways: [
              'Bayes Theorem: `P(A|B) = P(B|A) · P(A) / P(B)`.',
              'Newton-Raphson converges quadratically: `x_{n+1} = x_n - f(x_n)/f\'(x_n)`.',
            ],
            notes: ['Forms the mathematical backbone of Naive Bayes, A/B testing, and ML optimization.'],
            codeTitle: 'Newton-Raphson Square Root of 25',
            code: `x = 10.0
for _ in range(5): x = x - (x*x - 25) / (2*x)
print(f"sqrt(25) = {x:.6f}")`,
            output: 'sqrt(25) = 5.000000',
            vivaQuestions: ['When does Newton-Raphson fail to converge?'],
            quiz: [
              {
                q: 'In a normal distribution, ~68% of data lies within:',
                options: ['±1σ', '±2σ', '±3σ', '±0.5σ'],
                answerIndex: 0,
              },
            ],
          },
        ],
      },
      {
        id: 'sem4-se',
        code: 'CS207',
        name: 'Software Engineering & Agile',
        credits: 3,
        chapters: [
          {
            id: 'se-agile-sdlc',
            number: '01',
            title: 'SDLC Models, Agile Scrum & SOLID Principles',
            readTime: '10 min',
            keyTakeaways: [
              'SOLID: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.',
              'Agile delivers working software in 2-week sprints with continuous feedback.',
            ],
            notes: ['SOLID principles show up directly in Microsoft & Atlassian Low-Level Design interviews.'],
            codeTitle: 'Dependency Inversion Example (Clean Interface)',
            code: `// High-level OrderService depends on PaymentGateway abstraction, not Stripe directly
class OrderService {
  constructor(gateway) { this.gateway = gateway; }
  checkout(amt) { return this.gateway.charge(amt); }
}`,
            output: 'Decouples business logic from concrete payment providers',
            vivaQuestions: ['Difference between Black-Box and White-Box testing?'],
            quiz: [
              {
                q: 'Which letter in SOLID stands for "A class should have only one reason to change"?',
                options: ['S (Single Responsibility)', 'O (Open/Closed)', 'L (Liskov)', 'D (Dependency Inversion)'],
                answerIndex: 0,
              },
            ],
          },
        ],
      },
      {
        id: 'sem4-embedded',
        code: 'CS208',
        name: 'Microcontrollers & Embedded Systems',
        credits: 3,
        chapters: [
          {
            id: 'emb-protocols',
            number: '01',
            title: 'Interrupts, Timers & UART / I2C / SPI Protocols',
            readTime: '10 min',
            keyTakeaways: [
              'Interrupts let the CPU respond to hardware events immediately without wasteful polling.',
              'SPI is full-duplex & fastest (4 wires); I2C uses only 2 wires (SDA, SCL) with 7-bit addressing.',
            ],
            notes: ['Keep Interrupt Service Routines (ISRs) ultra-short and never call blocking `sleep()` inside an ISR.'],
            codeTitle: 'Bitmask Register Toggle in Embedded C',
            code: `#define LED_BIT (1U << 3)
unsigned int PORTA = 0x00;
PORTA |= LED_BIT;   // Set bit 3 HIGH
PORTA &= ~LED_BIT;  // Clear bit 3 LOW`,
            output: 'Toggles hardware GPIO pin without disturbing other bits',
            vivaQuestions: ['Compare SPI, I2C, and UART on speed, wires, and clock line.'],
            quiz: [
              {
                q: 'Which serial protocol uses 2 bidirectional wires (SDA and SCL)?',
                options: ['SPI', 'I2C', 'UART', 'PCIe'],
                answerIndex: 1,
              },
            ],
          },
        ],
      },
    ],
  },
];
