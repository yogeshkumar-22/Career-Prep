import { SQL_INTERVIEW_QUESTIONS } from './sqlInterviewData';
import { DRIVE_ALL_QUESTIONS } from './driveQuestionsAll';
import { FRESHER_INTERVIEW_BANK } from './fresherInterviewBank';
import { EXPANDED_CORE_CS_BANK } from './expandedCoreCSBank';
import { EXPANDED_DEV_DESIGN_BANK } from './expandedDevDesignBank';
import { EXPANDED_LANG_HR_BANK } from './expandedLangHRBank';
import { BANK_2000_QUESTIONS } from './bank2000';

export const TECH_DOCS_DATA = [
  {
    id: 'lang-c',
    category: 'Programming Languages',
    name: 'C Programming',
    badge: 'SYSTEMS CORE',
    summary: 'Manual memory management, pointers, structs, and low-level systems fundamentals.',
    levels: {
      Beginner: {
        title: 'Variables, Loops, Functions & Arrays',
        overview:
          'C is a compiled, statically typed procedural language. Every C program starts execution at `main()` and compiles directly to native machine code.',
        points: [
          'Always declare array bounds explicitly; C does not perform automatic bounds checking.',
          'Use `sizeof(arr) / sizeof(arr[0])` inside the declaring scope to compute array length.',
        ],
        code: `#include <stdio.h>

int sumArray(const int arr[], int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += arr[i];
    return total;
}

int main() {
    int scores[] = {85, 90, 78, 92};
    printf("Total = %d\\n", sumArray(scores, 4));
    return 0;
}`,
        output: 'Total = 345',
        pitfall: 'Returning a pointer to a local stack variable causes undefined behavior once the function frame pops.',
      },
      Intermediate: {
        title: 'Pointers, Dynamic Memory (malloc/free) & Structs',
        overview:
          'Heap memory allocated via `malloc` or `calloc` persists across function calls until explicitly released with `free()`.',
        points: [
          '`malloc(bytes)` leaves memory uninitialized; `calloc(count, size)` zeroes every byte.',
          'Always pair every `malloc` with a single `free` and set pointer to `NULL` afterward.',
        ],
        code: `#include <stdio.h>
#include <stdlib.h>

int* createBuffer(int n) {
    int *buf = (int*) calloc(n, sizeof(int));
    if (!buf) return NULL;
    buf[0] = 42;
    return buf;
}

int main() {
    int *p = createBuffer(5);
    printf("buf[0] = %d, buf[1] = %d\\n", p[0], p[1]);
    free(p);
    p = NULL;
    return 0;
}`,
        output: 'buf[0] = 42, buf[1] = 0',
        pitfall: 'Forgetting `free()` leaks memory; calling `free()` twice corrupts the allocator heap.',
      },
      Expert: {
        title: 'Function Pointers, Bitwise Masks & Aligned Memory',
        overview:
          'Expert C uses bitwise operations and function pointers for callbacks, custom allocators, and device drivers (heavily tested by NVIDIA & Qualcomm).',
        points: [
          'Check power-of-two in O(1): `n > 0 && (n & (n - 1)) == 0`.',
          'Function pointers enable polymorphic dispatch tables without C++ vtables.',
        ],
        code: `#include <stdio.h>

int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }

int main() {
    int (*ops[2])(int, int) = {add, mul};
    printf("Add: %d | Mul: %d\\n", ops[0](6, 7), ops[1](6, 7));
    printf("Is 64 pow2? %d\\n", (64 & 63) == 0);
    return 0;
}`,
        output: 'Add: 13 | Mul: 42 | Is 64 pow2? 1',
        pitfall: 'Bitwise shifts on negative signed integers or shifting by >= bit-width is undefined behavior.',
      },
    },
  },
  {
    id: 'lang-cpp',
    category: 'Programming Languages',
    name: 'C++ (Modern C++20)',
    badge: 'COMPETITIVE & DSA #1',
    summary: 'Zero-overhead abstractions, STL containers, OOP, and RAII smart pointers.',
    levels: {
      Beginner: {
        title: 'Fast I/O, References & Vectors',
        overview:
          'C++ extends C with references (`&`), `std::string`, and dynamic arrays (`std::vector`).',
        points: [
          'Pass large containers by `const vector<int>&` to avoid O(n) accidental copies.',
          'Use `ios::sync_with_stdio(false); cin.tie(nullptr);` in competitive coding OAs.',
        ],
        code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {3, 1, 4, 1, 5};
    nums.push_back(9);
    for (int x : nums) cout << x << " ";
    return 0;
}`,
        output: '3 1 4 1 5 9',
        pitfall: 'Pushing into a `vector` can reallocate its buffer and invalidate existing iterators/pointers.',
      },
      Intermediate: {
        title: 'STL Maps, Sets, Priority Queues & Custom Sort',
        overview:
          'The Standard Template Library (STL) gives you production-tested HashMaps, Red-Black Trees, and Heaps out of the box.',
        points: [
          '`unordered_map` = O(1) avg hash lookup; `map` = O(log n) sorted keys.',
          '`priority_queue<int, vector<int>, greater<int>>` creates a Min-Heap.',
        ],
        code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    unordered_map<string, int> freq;
    for (string s : {"oa", "dsa", "oa"}) freq[s]++;
    vector<int> v = {5, 2, 8, 1};
    sort(v.begin(), v.end(), greater<int>());
    cout << "oa=" << freq["oa"] << " max=" << v[0] << "\\n";
}`,
        output: 'oa=2 max=8',
        pitfall: 'Accessing `mp[key]` on an `unordered_map` inserts `0` if `key` was missing—use `mp.count(key)` or `mp.find(key)`.',
      },
      Expert: {
        title: 'RAII Smart Pointers, Move Semantics & Lambdas',
        overview:
          'Modern C++ eliminates manual `delete` leaks using `std::unique_ptr`, `std::shared_ptr`, and move semantics (`std::move`).',
        points: [
          '`unique_ptr` enforces single ownership with zero runtime overhead over raw pointers.',
          'Recursive lambdas (`auto dfs = [&](auto& self, int u) -> void`) simplify graph code.',
        ],
        code: `#include <iostream>
#include <memory>
#include <vector>
using namespace std;

struct Node { int val; Node(int v): val(v) {} };

int main() {
    auto ptr = make_unique<Node>(99);
    auto moved = std::move(ptr); // Ownership transferred, ptr is now null
    cout << "Moved val: " << moved->val << "\\n";
}`,
        output: 'Moved val: 99',
        pitfall: 'Circular `shared_ptr` references cause memory leaks—break cycles with `std::weak_ptr`.',
      },
    },
  },
  {
    id: 'lang-java',
    category: 'Programming Languages',
    name: 'Java (Java 21)',
    badge: 'ENTERPRISE & BACKEND',
    summary: 'JVM platform independence, Collections Framework, OOP design, and Streams.',
    levels: {
      Beginner: {
        title: 'Classes, Objects, Strings & Arrays',
        overview:
          'Java runs on the JVM with automatic Garbage Collection and strict object-oriented structure.',
        points: [
          'Compare strings with `.equals()`, NEVER `==` (which checks object reference equality).',
          'Use `StringBuilder` inside loops instead of `+` concatenation (`O(n)` vs `O(n^2)`).',
        ],
        code: `public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 3; i++) sb.append("Item").append(i).append(" ");
        System.out.println(sb.toString().trim());
    }
}`,
        output: 'Item1 Item2 Item3',
        pitfall: 'Using `==` on `Integer` objects > 127 compares references due to JVM Integer cache bounds (-128..127).',
      },
      Intermediate: {
        title: 'Collections Framework (HashMap, ArrayDeque, PriorityQueue)',
        overview:
          'Mastering `List`, `Set`, `Map`, and `Deque` solves 95% of Java campus OAs and LLD rounds.',
        points: [
          'Prefer `ArrayDeque<>` over legacy `Stack<>` (which is synchronized and slower).',
          'Use `map.getOrDefault(k, 0)` and `map.computeIfAbsent(...)` for clean code.',
        ],
        code: `import java.util.*;

public class Demo {
    public static void main(String[] args) {
        Map<String, List<String>> graph = new HashMap<>();
        graph.computeIfAbsent("A", k -> new ArrayList<>()).add("B");
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(10); stack.push(20);
        System.out.println(graph + " top=" + stack.peek());
    }
}`,
        output: '{A=[B]} top=20',
        pitfall: 'Modifying a `List` inside a `for-each` loop throws `ConcurrentModificationException`—use an `Iterator` or `removeIf`.',
      },
      Expert: {
        title: 'Streams API, Concurrency & Thread-Safe Collections',
        overview:
          'Enterprise Java (JP Morgan, Amazon, Spring Boot) relies on Streams, `CompletableFuture`, and `ConcurrentHashMap`.',
        points: [
          '`ConcurrentHashMap` uses fine-grained bucket locking instead of locking the entire table.',
          'Virtual Threads (Java 21) allow millions of lightweight concurrent I/O tasks.',
        ],
        code: `import java.util.*;

public class StreamDemo {
    public static void main(String[] args) {
        List<Integer> nums = List.of(1, 2, 3, 4, 5, 6);
        int evenSum = nums.stream()
            .filter(n -> n % 2 == 0)
            .mapToInt(Integer::intValue)
            .sum();
        System.out.println("Even sum: " + evenSum);
    }
}`,
        output: 'Even sum: 12',
        pitfall: 'Using `parallelStream()` on tiny lists or blocking I/O tasks can degrade performance due to ForkJoinPool contention.',
      },
    },
  },
  {
    id: 'lang-python',
    category: 'Programming Languages',
    name: 'Python 3.12',
    badge: 'AI / ML & RAPID DSA',
    summary: 'Clean syntax, built-in data structures, comprehensions, decorators, and generators.',
    levels: {
      Beginner: {
        title: 'Slicing, Lists, Dicts & Functions',
        overview:
          'Python is dynamically typed and prized for concise algorithm prototyping, scripting, and ML pipelines.',
        points: [
          'Slice notation `arr[start:stop:step]` reverses a list cleanly with `arr[::-1]`.',
          'Use `enumerate(arr)` instead of `range(len(arr))` when you need both index and value.',
        ],
        code: `arr = [10, 20, 30, 40]
for idx, val in enumerate(arr):
    print(f"{idx}:{val}", end=" ")
print("| Rev:", arr[::-1])`,
        output: '0:10 1:20 2:30 3:40 | Rev: [40, 30, 20, 10]',
        pitfall: 'Never use a mutable list as a default function argument (`def f(x=[])`)—default objects persist across calls!',
      },
      Intermediate: {
        title: 'Comprehensions, collections (Counter/deque) & heapq',
        overview:
          'Python’s `collections` and `heapq` modules turn 25-line algorithms into 8 readable lines.',
        points: [
          '`collections.deque` gives O(1) `popleft()` (whereas `list.pop(0)` is O(n)!).',
          '`heapq` implements a Min-Heap; negate values (`-x`) for a Max-Heap.',
        ],
        code: `from collections import Counter, deque
import heapq

counts = Counter("atlassian")
q = deque([1, 2, 3])
q.popleft()
h = [5, 1, 8]
heapq.heapify(h)
print("Top 'a':", counts['a'], "Min heap:", heapq.heappop(h), "Queue:", list(q))`,
        output: "Top 'a': 2 Min heap: 1 Queue: [2, 3]",
        pitfall: 'Shallow copy `b = a[:]` only copies outer references; use `copy.deepcopy()` for nested 2D DP grids.',
      },
      Expert: {
        title: 'Generators, Decorators & AsyncIO',
        overview:
          'Generators (`yield`) stream petabyte datasets in O(1) memory; decorators wrap cross-cutting caching/auth logic.',
        points: [
          '`@functools.lru_cache(maxsize=None)` turns naive recursive DP into instant memoized DP.',
          '`yield` pauses function execution lazily without allocating full lists in RAM.',
        ],
        code: `from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2: return n
    return fib(n - 1) + fib(n - 2)

def even_stream(limit):
    for i in range(0, limit + 1, 2):
        yield i

print("fib(35):", fib(35), "stream:", list(even_stream(6)))`,
        output: 'fib(35): 9227465 stream: [0, 2, 4, 6]',
        pitfall: 'Python’s GIL limits CPU-bound multithreading; use `multiprocessing` for parallel CPU math.',
      },
    },
  },
  {
    id: 'lang-js',
    category: 'Programming Languages',
    name: 'JavaScript (ES2024)',
    badge: 'FULL-STACK WEB',
    summary: 'Closures, asynchronous Promises/Async-Await, Event Loop, and modern ES6+ patterns.',
    levels: {
      Beginner: {
        title: 'let/const, Arrow Functions & Array Methods',
        overview:
          'JavaScript powers interactive web browsers and Node.js servers.',
        points: [
          'Always use `===` (strict equality) instead of `==` to avoid type coercion bugs.',
          'Master `.map()`, `.filter()`, and `.reduce()` for immutable data transformations.',
        ],
        code: `const scores = [45, 82, 91, 68];
const passed = scores.filter(s => s >= 70);
const avg = passed.reduce((a, b) => a + b, 0) / passed.length;
console.log({ passed, avg });`,
        output: '{ passed: [82, 91], avg: 86.5 }',
        pitfall: '`[10, 2, 1].sort()` sorts lexicographically (`[1, 10, 2]`) unless you pass `(a, b) => a - b`!',
      },
      Intermediate: {
        title: 'Closures, Destructuring & Async/Await',
        overview:
          'A closure lets an inner function remember variables from its outer lexical scope even after the outer function returns.',
        points: [
          'Use `Promise.all([...])` to run independent API fetches in parallel rather than sequential `await`.',
          'Always wrap `await` inside `try/catch` for resilient error handling.',
        ],
        code: `function createCounter() {
  let count = 0; // Private state via closure
  return () => ++count;
}
const next = createCounter();
console.log(next(), next(), next());`,
        output: '1 2 3',
        pitfall: 'Forgetting `await` before an async call assigns a pending `Promise` object instead of the resolved value.',
      },
      Expert: {
        title: 'Event Loop, Microtasks vs Macrotasks & Debouncing',
        overview:
          'Frontend & Node.js interviews frequently test Event Loop execution order: Call Stack -> Microtask Queue (`Promise.then`) -> Macrotask Queue (`setTimeout`).',
        points: [
          'All queued Microtasks drain completely before the next Macrotask (`setTimeout`) executes.',
          'Debounce delays execution until typing stops; Throttle caps execution rate.',
        ],
        code: `console.log("1. Sync");
setTimeout(() => console.log("4. Macrotask (setTimeout)"), 0);
Promise.resolve().then(() => console.log("3. Microtask (Promise)"));
console.log("2. Sync End");`,
        output: '1. Sync -> 2. Sync End -> 3. Microtask (Promise) -> 4. Macrotask (setTimeout)',
        pitfall: 'An infinite loop of `Promise.resolve().then(...)` starves the Macrotask queue and freezes UI rendering.',
      },
    },
  },
  {
    id: 'lang-ts',
    category: 'Programming Languages',
    name: 'TypeScript',
    badge: 'PRODUCTION FRONTEND',
    summary: 'Static type safety over JavaScript, Generics, Union Narrowing, and Utility Types.',
    levels: {
      Beginner: {
        title: 'Interfaces, Type Aliases & Union Types',
        overview:
          'TypeScript catches null/undefined and schema mismatch bugs at compile time before code ever ships.',
        points: [
          'Use `unknown` instead of `any` when receiving untyped external JSON.',
        ],
        code: `interface Student {
  id: string;
  cgpa: number;
  branch: 'CSE' | 'ECE' | 'MECH';
}
const s: Student = { id: 'u23', cgpa: 8.5, branch: 'CSE' };
console.log(s.branch, s.cgpa);`,
        output: 'CSE 8.5',
        pitfall: 'TypeScript types are erased at runtime—always validate external API payloads with Zod or runtime checks.',
      },
      Intermediate: {
        title: 'Generics & Type Narrowing',
        overview:
          'Generics (`<T>`) let you write reusable, type-safe API wrappers and data structures.',
        points: [
          'Discriminated unions (`status: "ok" | "error"`) allow exhaustive `switch` checks.',
        ],
        code: `function wrapResponse<T>(data: T): { ok: true; data: T } {
  return { ok: true, data };
}
const res = wrapResponse({ score: 94 });
console.log(res.data.score);`,
        output: '94',
        pitfall: 'Overusing type assertions (`as Foo`) bypasses compiler safety.',
      },
      Expert: {
        title: 'Utility Types (Pick, Omit, Partial, Record)',
        overview:
          'Transform existing domain interfaces cleanly without duplicating field definitions.',
        points: [
          '`Partial<T>` makes all fields optional (great for PATCH updates); `Omit<T, "password">` strips sensitive fields.',
        ],
        code: `interface User { id: string; email: string; passwordHash: string; }
type PublicUser = Omit<User, 'passwordHash'>;
const pub: PublicUser = { id: '1', email: 'dev@campus.edu' };`,
        output: '{ id: "1", email: "dev@campus.edu" }',
        pitfall: 'Deeply nested conditional types slow down IDE autocomplete—keep domain types readable.',
      },
    },
  },
  {
    id: 'lang-sql',
    category: 'Programming Languages',
    name: 'SQL (PostgreSQL / MySQL)',
    badge: 'DATABASE INTERVIEWS',
    summary: 'Joins, aggregations, window functions, indexing, and query optimization.',
    levels: {
      Beginner: {
        title: 'SELECT, WHERE, ORDER BY & INNER/LEFT JOIN',
        overview:
          'SQL is declarative: you describe *what* data you want, and the query planner decides *how* to fetch it.',
        points: [
          '`INNER JOIN` keeps matching rows; `LEFT JOIN` keeps all left-table rows (with `NULL` for unmatched right rows).',
        ],
        code: `SELECT s.name, d.dept_name, s.cgpa
FROM students s
INNER JOIN departments d ON s.dept_id = d.id
WHERE s.cgpa >= 8.0
ORDER BY s.cgpa DESC;`,
        output: 'Returns sorted list of eligible students with department names',
        pitfall: 'Putting a `WHERE` filter on a `LEFT JOIN` right-table column silently turns it into an `INNER JOIN`!',
      },
      Intermediate: {
        title: 'GROUP BY, HAVING & Subqueries',
        overview:
          '`WHERE` filters rows *before* grouping; `HAVING` filters groups *after* aggregation.',
        points: [
          'SQL Execution Order: `FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT`.',
        ],
        code: `SELECT company_id, COUNT(*) AS hired_count, AVG(ctc_lpa) AS avg_ctc
FROM campus_offers
GROUP BY company_id
HAVING COUNT(*) >= 5
ORDER BY avg_ctc DESC;`,
        output: 'Aggregated hiring stats for companies hiring >= 5 students',
        pitfall: 'Using `COUNT(column)` skips `NULL` values, whereas `COUNT(*)` counts all rows.',
      },
      Expert: {
        title: 'Window Functions (DENSE_RANK), CTEs & Composite Indexes',
        overview:
          'Window functions compute rankings and running totals *without* collapsing rows like `GROUP BY` does.',
        points: [
          'Leftmost prefix rule: an index on `(dept_id, cgpa)` speeds up `WHERE dept_id = ? AND cgpa > ?`, not `WHERE cgpa > ?` alone.',
        ],
        code: `WITH RankedOffers AS (
  SELECT student_id, company, ctc_lpa,
         DENSE_RANK() OVER (PARTITION BY company ORDER BY ctc_lpa DESC) AS rnk
  FROM campus_offers
)
SELECT * FROM RankedOffers WHERE rnk <= 2;`,
        output: 'Top 2 highest packages per company using CTE + DENSE_RANK',
        pitfall: 'Applying a function to an indexed column (`WHERE YEAR(created_at) = 2025`) disables index lookup—use range bounds instead.',
      },
    },
  },
  {
    id: 'lang-go',
    category: 'Programming Languages',
    name: 'Go (Golang)',
    badge: 'CLOUD & MICROSERVICES',
    summary: 'Simplicity, explicit errors, interfaces, goroutines, and high-concurrency servers.',
    levels: {
      Beginner: {
        title: 'Slices, Maps, Structs & Multiple Returns',
        overview:
          'Go compiles to a single static binary in milliseconds and powers Docker, Kubernetes, and modern FinTech backends (Razorpay, Zerodha).',
        points: [
          'Go has no `while` keyword—`for` handles all loops.',
          'Errors are returned as explicit values `(val, err)` rather than hidden exceptions.',
        ],
        code: `package main
import "fmt"

func divide(a, b float64) (float64, error) {
    if b == 0 { return 0, fmt.Errorf("cannot divide by zero") }
    return a / b, nil
}
func main() {
    if res, err := divide(10, 2); err == nil { fmt.Println(res) }
}`,
        output: '5',
        pitfall: 'Reading from a `nil` map works, but writing to an uninitialized `nil` map panics at runtime.',
      },
      Intermediate: {
        title: 'Implicit Interfaces & Composition',
        overview:
          'A type implements a Go interface automatically simply by defining its methods—no `implements` keyword needed.',
        points: [
          'Keep interfaces small (1–2 methods like `io.Reader`).',
        ],
        code: `type Notifier interface { Send(msg string) }
type Email struct{}
func (Email) Send(msg string) { fmt.Println("Email:", msg) }`,
        output: 'Email: Placement Drive Alert',
        pitfall: 'Mixing pointer receivers and value receivers inconsistently can break interface satisfaction.',
      },
      Expert: {
        title: 'Goroutines, Channels & Worker Pools',
        overview:
          'Goroutines cost ~2KB of stack and multiplex onto OS threads automatically, enabling massive concurrency.',
        points: [
          'Always pass `context.Context` to cancel goroutines cleanly and avoid leaks.',
        ],
        code: `ch := make(chan int, 2)
go func() { ch <- 101; ch <- 202 }()
fmt.Println(<-ch, <-ch)`,
        output: '101 202',
        pitfall: 'Unbuffered channels block the sender until a receiver is ready—use `sync.WaitGroup` or `select` with timeouts.',
      },
    },
  },
  {
    id: 'tech-react',
    category: 'Technologies & Stacks',
    name: 'React & Modern Frontend',
    badge: 'WEB ENGINEERING',
    summary: 'Component state, hooks, memoization, and accessible UI architecture.',
    levels: {
      Beginner: {
        title: 'JSX, Props & useState',
        overview:
          'React models UI as a deterministic function of state: `UI = f(state)`.',
        points: [
          'Always pass stable unique `key` props (never array index on dynamic lists) for reconciliation.',
        ],
        code: `function Counter() {
  const [count, setCount] = React.useState(0);
  return <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>;
}`,
        output: 'Renders reactive counter button incrementing reliably on click',
        pitfall: 'Mutating state arrays directly (`items.push(x)`) skips re-renders—always return a new array `[...items, x]`.',
      },
      Intermediate: {
        title: 'useEffect Cleanup, Custom Hooks & Derived State',
        overview:
          'Avoid storing values in `useState` if they can be computed directly from existing state during render.',
        points: [
          'Return a cleanup function from `useEffect` to clear timers, listeners, or abort stale `fetch` calls.',
        ],
        code: `useEffect(() => {
  const controller = new AbortController();
  fetch('/api/companies', { signal: controller.signal });
  return () => controller.abort();
}, []);`,
        output: 'Prevents race conditions and memory leaks on unmount',
        pitfall: 'Missing dependencies in `useEffect` causes stale closures reading outdated state.',
      },
      Expert: {
        title: 'Code Splitting, Virtualization & Render Optimization',
        overview:
          'Keep large tables and dashboards at 60fps with `React.lazy`, `useMemo`, and avoiding unnecessary context broadcasts.',
        points: [
          'Split state contexts from dispatch contexts so consumers that only trigger actions don’t re-render.',
        ],
        code: `const HeavyChart = React.lazy(() => import('./HeavyChart'));
// Wrap with <Suspense fallback={<div>Loading...</div>}>`,
        output: 'Defers heavy bundle download until chart enters view',
        pitfall: 'Wrapping everything in `useMemo` adds memory overhead—profile with React DevTools first.',
      },
    },
  },
  {
    id: 'tech-docker',
    category: 'Technologies & Stacks',
    name: 'Git, Linux & Docker',
    badge: 'DEVOPS & INFRA',
    summary: 'Version control workflows, essential Linux CLI debugging, and containerization.',
    levels: {
      Beginner: {
        title: 'Git Branching, Staging & Linux Basics',
        overview:
          'Every engineering team expects clean Git commits and basic Linux terminal fluency.',
        points: [
          'Use feature branches (`git checkout -b feat/ats-parser`) instead of committing directly to `main`.',
        ],
        code: `git status
git checkout -b feat/resume-diff
git add . && git commit -m "Add side-by-side ATS diff"
ls -la | grep "package.json"`,
        output: 'Cleanly creates feature branch and commits tracked changes',
        pitfall: 'Never commit `.env` secrets or `node_modules`—always configure `.gitignore` first.',
      },
      Intermediate: {
        title: 'Rebase vs Merge, Dockerfiles & Port Mapping',
        overview:
          '`docker build` packages your code + exact runtime dependencies so it runs identically on campus laptops and cloud servers.',
        points: [
          'Copy `package.json` and run `npm ci` *before* `COPY . .` to maximize Docker layer caching.',
        ],
        code: `docker build -t campus-api:v1 .
docker run -d -p 8080:8080 --name api campus-api:v1
docker logs -f api`,
        output: 'Builds container and exposes port 8080 with live logs',
        pitfall: 'Never run `git push --force` on shared `main`—use `--force-with-lease` only on personal feature branches.',
      },
      Expert: {
        title: 'Multi-Stage Containers, Healthchecks & Process Debugging',
        overview:
          'Diagnose production bottlenecks with `htop`, `lsof -i :port`, `curl -I`, and minimal Distroless/Alpine containers.',
        points: [
          'Use `docker-compose` healthchecks (`depends_on: condition: service_healthy`) so APIs wait for Postgres.',
        ],
        code: `lsof -i :5173
ps aux | grep node
docker stats --no-stream`,
        output: 'Inspects listening sockets, PIDs, and live container CPU/RAM',
        pitfall: 'Running containers as `root` increases blast radius—switch to a non-root `USER node` in production.',
      },
    },
  },
  {
    id: 'tech-sysdesign',
    category: 'Technologies & Stacks',
    name: 'System Design',
    badge: 'SENIOR & PRODUCT ROUNDS',
    summary: 'Scalability, Load Balancing, Caching, Database Sharding, and Message Queues.',
    levels: {
      Beginner: {
        title: 'Vertical vs Horizontal Scaling & Load Balancers',
        overview:
          'Vertical scaling upgrades one machine (CPU/RAM); Horizontal scaling adds multiple servers behind a Load Balancer (Nginx/ALB).',
        points: [
          'Stateless app servers let any instance handle any request (store sessions in Redis, not local RAM).',
        ],
        code: `Client -> DNS -> Load Balancer (Round Robin / Least Conn)
                   |--> App Server 1 --> Redis Cache
                   |--> App Server 2 --> Primary DB + Read Replicas`,
        output: 'Eliminates single point of failure at application tier',
        pitfall: 'Adding app servers without scaling the database creates a DB connection bottleneck.',
      },
      Intermediate: {
        title: 'Redis Caching, CDNs & Read Replicas',
        overview:
          'Most campus apps are 90% reads, 10% writes. Caching hot reads in Redis cuts DB load by 10x.',
        points: [
          'Use Cache-Aside with TTL expiration + cache invalidation on writes.',
        ],
        code: `async function getCompany(id) {
  const cached = await redis.get(\`comp:\${id}\`);
  if (cached) return JSON.parse(cached);
  const row = await db.query('SELECT * FROM companies WHERE id=$1', [id]);
  await redis.setex(\`comp:\${id}\`, 3600, JSON.stringify(row));
  return row;
}`,
        output: 'Sub-2ms cache hits for popular company pages',
        pitfall: 'Cache Stampede: if a popular key expires simultaneously for 10k users, use mutex locks or jittered TTLs.',
      },
      Expert: {
        title: 'Consistent Hashing, Sharding & Async Message Queues',
        overview:
          'At massive scale (Kafka/RabbitMQ), decouple slow work (PDF parsing, email, analytics) into background workers.',
        points: [
          'Consistent Hashing arranges nodes on a 0..2^32 ring so adding a node only moves `1/N` keys.',
        ],
        code: `API Gateway -> Rate Limiter (Redis) -> Enqueue Job (Kafka)
                                           |--> Worker Pool (ATS PDF Parser) -> Postgres`,
        output: 'Guarantees <50ms API response even under heavy PDF upload spikes',
        pitfall: 'Cross-shard SQL `JOIN`s are slow—choose a shard key (`university_id` or `user_id`) aligned with queries.',
      },
    },
  },
  {
    id: 'tech-os-cn',
    category: 'Core CS & Systems',
    name: 'OS & Computer Networks',
    badge: 'PLACEMENT CORE CS',
    summary: 'Kernel internals, Paging, Deadlock, Semaphores, OSI 7 Layers, TCP/UDP, DNS & Routing.',
    levels: {
      Beginner: {
        title: 'Processes, Threads, OSI 7 Layers & IP/MAC',
        overview:
          'Operating Systems manage CPU, memory, and I/O via the kernel (Monolithic vs Microkernel), while Computer Networks move data across 7 OSI layers from Physical bits to Application HTTP/DNS.',
        points: [
          'Threads share Code, Heap, and Global data within a process, while keeping private Stack, Registers, and PC.',
          'MAC (48-bit physical) identifies hardware on a LAN; IP (IPv4/IPv6 logical) routes packets across networks.',
        ],
        code: `OSI 7 Layers: Physical (Bits) -> Data Link (Frames/MAC) -> Network (Packets/IP)
  -> Transport (Segments/TCP-UDP) -> Session -> Presentation -> Application (HTTP/DNS)`,
        output: 'End-to-end packet encapsulation from App to Wire',
        pitfall: 'APIPA (169.254.x.x) means DHCP failed—a classic Networking interview troubleshooting check.',
      },
      Intermediate: {
        title: 'Paging, Virtual Memory, TCP 3-Way Handshake & DNS',
        overview:
          'Paging eliminates external fragmentation using fixed-size frames, while TCP guarantees reliable ordered delivery via SYN -> SYN-ACK -> ACK.',
        points: [
          'Belady’s Anomaly: FIFO page replacement can produce MORE page faults when given more frames; LRU does not.',
          'Hubs broadcast (L1), Bridges/Switches forward by MAC (L2), Routers route by IP (L3), Gateways translate protocols.',
        ],
        code: `Client --[SYN]--> Server --[SYN-ACK]--> Client --[ACK]--> Established
// DNS Forwarder: Local DNS Cache -> Upstream Forwarder -> Root Hints`,
        output: 'Reliable TCP session + hierarchical DNS resolution',
        pitfall: 'Overcommitting RAM triggers Thrashing—the OS spends more time paging than executing instructions.',
      },
      Expert: {
        title: 'Deadlock Avoidance, Semaphores, RAID & Network Topologies',
        overview:
          'Prevent/avoid deadlock by breaking one of the 4 Coffman conditions or running Banker’s Algorithm for safe-state verification.',
        points: [
          'Binary Semaphore (0/1) vs Counting Semaphore (N resources); Aging prevents Starvation.',
          'RAID 0 (striping), RAID 1 (mirroring), RAID 5 (single parity), RAID 6 (dual P+Q parity).',
        ],
        code: `// 4 Coffman Deadlock Conditions (ALL 4 must hold):
1. Mutual Exclusion  2. Hold & Wait  3. No Preemption  4. Circular Wait
// Break Circular Wait: enforce a strict global lock acquisition order!`,
        output: 'Deadlock-free concurrent resource allocation',
        pitfall: 'Calling sleep() in Java/C holds locks, whereas wait() releases the monitor lock.',
      },
    },
  },
  {
    id: 'tech-datascience',
    category: 'Data & Analytics',
    name: 'Data Science & Analytics',
    badge: 'DATA ROLES PREP',
    summary: 'Statistics, Selection Bias, ETL Pipelines, NoSQL vs RDBMS, Data Quality & BI Frameworks.',
    levels: {
      Beginner: {
        title: 'Descriptive Statistics, Data Quality & SQL Analytics',
        overview:
          'Data Analysts and Scientists rely on SQL (80%+ of day-to-day extraction), descriptive stats (mean, median, variance, correlation), and clean dashboards.',
        points: [
          '6 Data Quality Dimensions: Completeness, Uniqueness, Timeliness, Validity, Accuracy, Consistency.',
          'Always verify missing values, data types, and outlier patterns before modeling.',
        ],
        code: `SELECT cohort_date,
       COUNT(DISTINCT user_id) AS active_users,
       ROUND(1.0 * SUM(revenue) / NULLIF(COUNT(DISTINCT user_id), 0), 2) AS arpu
FROM user_events
GROUP BY cohort_date
ORDER BY cohort_date;`,
        output: 'Clean cohort ARPU table guarded against zero-division',
        pitfall: 'Integer division in SQL (`5 / 2 = 2`) silently truncates—multiply by `1.0` first.',
      },
      Intermediate: {
        title: 'Selection Bias, Hypothesis Testing & BI Frameworks',
        overview:
          'Flawed sampling invalidates even the best ML model. Watch for Sampling, Attrition (Survivorship), Exposure, and Observer bias.',
        points: [
          'Kano Model: Basic (expected), Performance (satisfiers), and Excitement (delighters) product attributes.',
          'INVEST user stories + PEST macro analysis guide BI & product analytics prioritization.',
        ],
        code: `// Avoiding Selection Bias in A/B & Survey Sampling:
1. Randomize assignment across all user segments (avoid Exposure bias)
2. Include churned/inactive users (avoid Attrition/Survivorship bias)
3. Pre-register hypotheses & sample size before running significance tests`,
        output: 'Statistically valid, unbiased experiment conclusions',
        pitfall: 'Correlation does not imply causation—always check for confounding variables and selection bias.',
      },
      Expert: {
        title: 'ETL Pipelines, Batch vs Real-Time & NoSQL vs RDBMS',
        overview:
          'Data Engineers & Architects design resilient ingestion pipelines and choose storage engines based on scale and consistency.',
        points: [
          'RDBMS excels at ACID transactions, complex joins, and BI; NoSQL excels at horizontal scale-out and unstructured/high-write loads.',
          'Batch processing handles billing/daily warehouses; Real-Time streaming handles POS/fraud alerts.',
        ],
        code: `// Resilient Data Pipeline Pattern:
Source Systems -> Schema/Format Validator -> Staging (Idempotent) -> Warehouse (OLAP)
                                         \\-> Dead-Letter Queue (Bad Records)`,
        output: 'Zero silent data corruption across multi-source ingestion',
        pitfall: 'Upstream schema changes break brittle ETL jobs—enforce schema contracts and automated data quality checks.',
      },
    },
  },
];

export const INTERVIEW_QUESTIONS_BANK = [
  {
    id: 'iq-os-1',
    topic: 'OS',
    difficulty: 'Core',
    companies: ['Amazon', 'Microsoft', 'NVIDIA'],
    question: 'Explain the difference between a Process and a Thread, and what they share.',
    shortAnswer:
      'A Process is an independent program in execution with its own isolated virtual address space, file descriptors, and PCB. A Thread is the smallest unit of CPU scheduling inside a process—threads of the same process share the Code segment, Heap, and Global data, while each thread keeps its own Stack, Registers, and Program Counter.',
    followUp: 'Why is context switching between threads faster than between processes? (No TLB flush / CR3 page table switch needed.)',
  },
  {
    id: 'iq-os-2',
    topic: 'OS',
    difficulty: 'Medium',
    companies: ['Microsoft', 'Amazon'],
    question: 'What happens step-by-step when a Page Fault occurs, and what is Thrashing?',
    shortAnswer:
      '1) CPU checks Page Table and sees valid/present bit = 0, raising a hardware trap to the OS. 2) OS locates the missing page on disk swap. 3) If RAM frames are full, OS runs a page replacement policy (e.g. LRU) to evict a frame. 4) OS loads the page into RAM, updates the Page Table, and restarts the instruction. Thrashing happens when RAM is overcommitted and the OS spends more time paging than executing.',
    followUp: 'How does a TLB (Translation Lookaside Buffer) speed up normal memory accesses?',
  },
  {
    id: 'iq-dbms-1',
    topic: 'DBMS',
    difficulty: 'Core',
    companies: ['Razorpay', 'JP Morgan', 'TCS Prime'],
    question: 'How do you prevent double-debiting in a payment API? Explain ACID & Idempotency.',
    shortAnswer:
      'Use two layers: 1) An Idempotency Key (unique per checkout attempt) checked atomically so retried network requests return the cached outcome instead of charging twice. 2) Inside PostgreSQL/MySQL, wrap the balance check and debit inside an ACID transaction using `SELECT ... FOR UPDATE` (pessimistic row lock) or `SERIALIZABLE` isolation so concurrent requests cannot read stale balances.',
    followUp: 'What is the difference between `REPEATABLE READ` and `SERIALIZABLE`?',
  },
  {
    id: 'iq-dbms-2',
    topic: 'DBMS',
    difficulty: 'Core',
    companies: ['Infosys SP', 'TCS Prime', 'Amazon'],
    question: 'Compare DELETE, TRUNCATE, and DROP, and explain B+ Tree vs Hash Indexing.',
    shortAnswer:
      '`DELETE` is DML (logs each row, supports `WHERE`, can be rolled back). `TRUNCATE` is DDL (deallocates all data pages instantly, resets identity, no `WHERE`). `DROP` removes both data and table schema. B+ Trees store sorted keys in linked leaf nodes so they support both `=` and range queries (`BETWEEN`, `>`), whereas Hash indexes only support `=`.',
    followUp: 'Write an SQL query to find the 2nd highest salary per department.',
  },
  {
    id: 'iq-cn-1',
    topic: 'CN',
    difficulty: 'Core',
    companies: ['Amazon', 'Microsoft', 'TCS Prime'],
    question: 'What happens under the hood from typing a URL until the webpage renders?',
    shortAnswer:
      '1) Browser checks local/OS DNS cache, then queries recursive DNS resolver for the IP. 2) Opens a TCP connection via 3-way handshake (`SYN -> SYN-ACK -> ACK`). 3) Negotiates TLS 1.3 handshake for HTTPS encryption. 4) Sends HTTP GET request; server responds with HTML/JSON. 5) Browser parses DOM, CSSOM, executes JS, and paints pixels.',
    followUp: 'Why does TCP use a 3-way handshake instead of 2-way?',
  },
  {
    id: 'iq-oop-1',
    topic: 'OOP',
    difficulty: 'Core',
    companies: ['JP Morgan', 'Microsoft', 'Infosys SP'],
    question: 'Explain the 4 pillars of OOP and Abstract Class vs Interface.',
    shortAnswer:
      'Encapsulation (binding data + methods with access control), Abstraction (exposing essential behavior while hiding implementation), Inheritance (reusing/extending parent behavior), and Polymorphism (same interface, different runtime behavior via overriding). An Abstract Class can have state (fields) and concrete methods (single inheritance); an Interface defines pure contracts (multiple implementation).',
    followUp: 'Why must a polymorphic base class destructor be `virtual` in C++?',
  },
  {
    id: 'iq-sys-1',
    topic: 'System Design',
    difficulty: 'Hard',
    companies: ['Atlassian', 'Razorpay', 'Amazon'],
    question: 'How would you design a distributed API Rate Limiter supporting 50k req/sec?',
    shortAnswer:
      'Place the rate limiter at the API Gateway backed by a Redis cluster. Use a Sliding Window Counter or Token Bucket implemented in an atomic Redis Lua script (`EVAL`) so check-and-increment is race-free. Partition Redis keys by `user_id` or `api_key`, set TTL equal to the window, and return HTTP `429 Too Many Requests` with `Retry-After` headers.',
    followUp: 'Should a rate limiter fail-open or fail-closed if Redis goes down temporarily?',
  },
  {
    id: 'iq-web-1',
    topic: 'Web Dev',
    difficulty: 'Medium',
    companies: ['JP Morgan', 'Razorpay'],
    question: 'Compare JWT vs Server-Side Sessions and how to mitigate XSS & CSRF.',
    shortAnswer:
      'Server sessions store state in Redis and send an opaque Session ID cookie (easy instant revocation). JWTs are self-contained signed tokens (stateless verification, harder to revoke before expiry without a short TTL + refresh token). Store tokens in `HttpOnly; Secure; SameSite=Lax` cookies to block XSS theft and CSRF.',
    followUp: 'How does CORS preflight (`OPTIONS`) work?',
  },
  {
    id: 'iq-hr-1',
    topic: 'HR / Behavioral',
    difficulty: 'Core',
    companies: ['Atlassian', 'Amazon', 'Microsoft', 'JP Morgan'],
    question: 'Tell me about a time you had a technical disagreement in a team project.',
    shortAnswer:
      'Use the STAR framework (Situation, Task, Action, Result): Frame the disagreement around data/benchmarks rather than ego—for example, benchmarking SQL indexing vs in-memory filtering, presenting p95 latency numbers to your teammate, agreeing on the faster architecture, and shipping on time.',
    followUp: 'What would you do differently if you rebuilt that project today?',
  },
  {
    id: 'iq-hr-2',
    topic: 'HR / Behavioral',
    difficulty: 'Core',
    companies: ['Amazon', 'TCS Prime', 'Infosys SP'],
    question: 'Walk me through the hardest bug you solved in your resume project.',
    shortAnswer:
      'Pick a real bug (e.g., WebSocket duplicate room joins, JWT race condition, or N+1 SQL query). Explain: 1) How you observed the symptom, 2) How you isolated the root cause using logs/DevTools/EXPLAIN, 3) The exact fix you shipped, and 4) The measurable improvement after.',
    followUp: 'How did you add automated checks so it wouldn’t regress?',
  },
  // Agent 3 Expansion: System Design (8), Web Dev (8), HR / STAR (2)
  {
    id: 'iq-sys-2',
    topic: 'System Design',
    difficulty: 'Medium',
    companies: ['Amazon', 'Atlassian', 'Microsoft'],
    question: 'Explain Cache-Aside vs Write-Through vs Write-Back caching and LRU eviction.',
    shortAnswer:
      'Cache-Aside: app checks Redis first, queries DB on miss, and populates cache with a TTL (best for read-heavy workloads). Write-Through: writes go to cache and DB synchronously (consistent, higher write latency). Write-Back: writes go to cache first and flush async (fast writes, risk of data loss). LRU evicts the least recently accessed key when memory is full.',
    followUp: 'How do you prevent a Cache Stampede when a hot key expires?',
  },
  {
    id: 'iq-sys-3',
    topic: 'System Design',
    difficulty: 'Hard',
    companies: ['Amazon', 'Atlassian', 'Razorpay'],
    question: 'How does Consistent Hashing work and why is it better than `hash(key) % N`?',
    shortAnswer:
      'Modulo hashing remaps almost all keys whenever server count N changes. Consistent Hashing maps both servers and keys onto a 0..2^32 ring; each key goes to the next clockwise server. Adding or removing a node only moves ~1/N keys. Virtual nodes (vnodes) ensure uniform load distribution across heterogeneous servers.',
    followUp: 'How do you handle a hot celebrity key even with Consistent Hashing?',
  },
  {
    id: 'iq-sys-4',
    topic: 'System Design',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'JP Morgan'],
    question: 'Explain the CAP Theorem and PACELC with real database examples.',
    shortAnswer:
      'CAP states that during a Network Partition (P), a distributed store must choose Consistency (CP — every read gets the latest write, e.g. ZooKeeper/etcd/HBase) or Availability (AP — every non-failing node responds, e.g. Cassandra/DynamoDB). PACELC adds: Else (when no partition), choose Latency vs Consistency.',
    followUp: 'Why is single-node PostgreSQL neither AP nor CP in the distributed CAP sense?',
  },
  {
    id: 'iq-sys-5',
    topic: 'System Design',
    difficulty: 'Medium',
    companies: ['Atlassian', 'Razorpay', 'Amazon'],
    question: 'Design a URL Shortener (like bit.ly) handling 100M URLs/month.',
    shortAnswer:
      'Use a 7-character Base62 key (`62^7 ≈ 3.5T` combinations) generated via a distributed ID generator (Snowflake/ZooKeeper counter ranges) or MD5+collision check. Store `(short_code, long_url, expires_at)` in a sharded DB/KV store, cache hot redirects in Redis, and serve `301` (browser-cached) or `302` (analytics-tracked) redirects.',
    followUp: 'When would you choose `302 Found` over `301 Moved Permanently`?',
  },
  {
    id: 'iq-sys-6',
    topic: 'System Design',
    difficulty: 'Hard',
    companies: ['Amazon', 'Razorpay', 'Atlassian'],
    question: 'When should you use a Message Queue (Kafka / RabbitMQ) vs synchronous REST?',
    shortAnswer:
      'Use synchronous REST/gRPC when the caller needs an immediate result (auth, checkout validation). Use a Message Queue to decouple slow/bursty work (PDF parsing, emails, webhooks, analytics), absorb traffic spikes via backpressure, and retry failed consumers with Dead-Letter Queues (DLQ).',
    followUp: 'How do you guarantee at-least-once delivery without duplicate side effects?',
  },
  {
    id: 'iq-sys-7',
    topic: 'System Design',
    difficulty: 'Medium',
    companies: ['Microsoft', 'Amazon', 'JP Morgan'],
    question: 'Compare Vertical Scaling vs Horizontal Scaling and L4 vs L7 Load Balancers.',
    shortAnswer:
      'Vertical scaling (bigger CPU/RAM) is simple but hits hardware limits and single-point-of-failure. Horizontal scaling adds stateless replicas behind a Load Balancer. L4 LBs route by IP/TCP port (ultra-fast packet forwarding); L7 LBs inspect HTTP headers, URLs, and cookies for smart routing and TLS termination.',
    followUp: 'Why must application servers be stateless to scale horizontally?',
  },
  {
    id: 'iq-sys-8',
    topic: 'System Design',
    difficulty: 'Hard',
    companies: ['Amazon', 'Atlassian'],
    question: 'What is Database Sharding vs Read Replicas, and what are the trade-offs?',
    shortAnswer:
      'Read Replicas copy writes asynchronously from Primary to followers to scale read-heavy workloads (risk: replication lag). Sharding horizontally partitions rows across independent DB nodes by a shard key (`user_id` or `tenant_id`) to scale writes and storage—trade-off: cross-shard JOINs and distributed transactions become complex.',
    followUp: 'How do you handle a celebrity user causing a hot shard?',
  },
  {
    id: 'iq-sys-9',
    topic: 'System Design',
    difficulty: 'Medium',
    companies: ['Atlassian', 'Amazon', 'Razorpay'],
    question: 'How does a CDN (Content Delivery Network) speed up global web apps?',
    shortAnswer:
      'A CDN caches static assets (JS/CSS/images/video) and edge-cacheable API responses at geographically distributed PoPs close to users, cutting RTT latency and offloading origin servers. Cache invalidation uses versioned content hashes (`app.8f2a1c.js`) plus `Cache-Control` headers.',
    followUp: 'What is the difference between Pull-based and Push-based CDN caching?',
  },
  {
    id: 'iq-web-2',
    topic: 'Web Dev',
    difficulty: 'Core',
    companies: ['Amazon', 'JP Morgan', 'TCS Prime'],
    question: 'Explain the JavaScript Event Loop, Call Stack, Microtasks, and Macrotasks.',
    shortAnswer:
      'JS runs synchronously on a single Call Stack. Async callbacks go to queues: Microtasks (`Promise.then`, `queueMicrotask`, `MutationObserver`) run to completion immediately after the current stack clears, BEFORE the next Macrotask (`setTimeout`, `setInterval`, I/O) executes.',
    followUp: 'What happens if a recursive `Promise.then()` keeps scheduling new microtasks?',
  },
  {
    id: 'iq-web-3',
    topic: 'Web Dev',
    difficulty: 'Core',
    companies: ['Atlassian', 'Razorpay', 'Infosys SP'],
    question: 'How does React’s Virtual DOM reconciliation work, and why do `key` props matter?',
    shortAnswer:
      'React builds a lightweight JS tree (Virtual DOM) on state/prop changes, diffs it against the previous tree in O(n) using heuristics (element type + `key`), and batches minimal DOM mutations. Stable unique `key`s let React match list items across reorders; using array index as `key` breaks component state on insertions/deletions.',
    followUp: 'When should you use `useMemo` or `useCallback` vs skipping premature memoization?',
  },
  {
    id: 'iq-web-4',
    topic: 'Web Dev',
    difficulty: 'Medium',
    companies: ['Razorpay', 'Atlassian', 'JP Morgan'],
    question: 'Compare REST vs GraphQL vs gRPC for modern backend APIs.',
    shortAnswer:
      'REST uses standard HTTP verbs and resource URLs (great caching, universal tooling, can over/under-fetch). GraphQL lets clients query exact fields from a single endpoint (great for complex UIs, harder HTTP caching & N+1 risk). gRPC uses HTTP/2 + Protobuf binary serialization (ultra-fast, strongly typed, ideal for internal microservices).',
    followUp: 'How do you solve the N+1 query problem in GraphQL?',
  },
  {
    id: 'iq-web-5',
    topic: 'Web Dev',
    difficulty: 'Medium',
    companies: ['Amazon', 'Razorpay', 'Atlassian'],
    question: 'Compare WebSockets, Server-Sent Events (SSE), and Long Polling.',
    shortAnswer:
      'Long Polling repeatedly opens HTTP requests held until data arrives (simple fallback, header overhead). SSE streams unidirectional server->client updates over standard HTTP (auto-reconnects, great for notifications/AI streaming). WebSockets upgrade to a full-duplex persistent TCP connection (best for chat, multiplayer, collaborative editing).',
    followUp: 'How do you scale WebSockets across multiple backend server instances?',
  },
  {
    id: 'iq-web-6',
    topic: 'Web Dev',
    difficulty: 'Core',
    companies: ['JP Morgan', 'TCS Prime', 'Infosys SP'],
    question: 'Compare `localStorage`, `sessionStorage`, and `HttpOnly` Cookies for auth.',
    shortAnswer:
      '`localStorage` persists across browser restarts (~5MB, readable by any JS -> vulnerable to XSS). `sessionStorage` is scoped to a single tab session. `HttpOnly; Secure; SameSite=Lax` cookies cannot be read by `document.cookie` JS (protecting tokens from XSS) and are sent automatically with same-site requests.',
    followUp: 'Why does `SameSite=Lax` still allow top-level GET navigations?',
  },
  {
    id: 'iq-web-7',
    topic: 'Web Dev',
    difficulty: 'Core',
    companies: ['Amazon', 'Razorpay', 'TCS Prime'],
    question: 'Which HTTP methods are Idempotent, and what do 401 vs 403 vs 429 status codes mean?',
    shortAnswer:
      '`GET`, `PUT`, and `DELETE` are idempotent (repeating the request produces the same server state); `POST` is not idempotent by default. `401 Unauthorized` = missing/invalid authentication; `403 Forbidden` = authenticated but lacking permission; `429 Too Many Requests` = rate limit exceeded.',
    followUp: 'How do you make a `POST /payments` endpoint idempotent in practice?',
  },
  {
    id: 'iq-web-8',
    topic: 'Web Dev',
    difficulty: 'Medium',
    companies: ['Razorpay', 'JP Morgan', 'Atlassian'],
    question: 'Why do Node.js/Postgres backends use Connection Pooling instead of opening a connection per request?',
    shortAnswer:
      'Each new TCP + TLS + Postgres auth handshake takes tens of milliseconds and consumes ~5–10MB RAM on the DB server. A Connection Pool (e.g., `pg.Pool` or PgBouncer) reuses a bounded set of warm connections, preventing connection exhaustion under traffic spikes.',
    followUp: 'What happens if an app opens connections without releasing them on errors?',
  },
  {
    id: 'iq-web-9',
    topic: 'Web Dev',
    difficulty: 'Core',
    companies: ['TCS Prime', 'Infosys SP', 'Amazon'],
    question: 'Compare Debouncing vs Throttling in frontend performance.',
    shortAnswer:
      'Debouncing delays execution until N ms have passed *after* the last event (ideal for search-as-you-type API calls). Throttling guarantees execution at most once every N ms during continuous events (ideal for scroll, resize, or analytics tracking).',
    followUp: 'How do you cancel stale in-flight fetch requests during search typing (`AbortController`)?',
  },
  {
    id: 'iq-hr-3',
    topic: 'HR / Behavioral',
    difficulty: 'Core',
    companies: ['Atlassian', 'Amazon', 'JP Morgan'],
    question: 'Tell me about a time you had to deliver a project under a tight deadline.',
    shortAnswer:
      'Use STAR: 1) Situation (hackathon or semester sprint with 48h left), 2) Task (ship core MVP without breaking auth/DB), 3) Action (cut non-essential polish, split API & UI tasks cleanly, wrote smoke tests for critical paths), 4) Result (shipped on time with zero crashes and added deferred features post-demo).',
    followUp: 'How did you decide which features to cut vs keep?',
  },
  {
    id: 'iq-hr-4',
    topic: 'HR / Behavioral',
    difficulty: 'Core',
    companies: ['Amazon', 'Microsoft', 'Atlassian', 'TCS Prime'],
    question: 'What smart questions should you ask the interviewer at the end of a round?',
    shortAnswer:
      'Ask role-specific questions that show engineering curiosity: 1) "What does a typical sprint or on-call rotation look like for a new grad on your team?" 2) "What is the biggest technical bottleneck the team is solving over the next 6 months?" 3) "How do you measure success in the first 90 days?"',
    followUp: 'Why should you avoid asking questions easily answered on the company’s homepage?',
  },
  ...FRESHER_INTERVIEW_BANK,
  ...EXPANDED_CORE_CS_BANK,
  ...EXPANDED_DEV_DESIGN_BANK,
  ...EXPANDED_LANG_HR_BANK,
  ...BANK_2000_QUESTIONS,
  ...SQL_INTERVIEW_QUESTIONS,
  ...DRIVE_ALL_QUESTIONS,
];
