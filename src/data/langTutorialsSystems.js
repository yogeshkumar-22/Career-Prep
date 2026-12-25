// Original section-by-section tutorials for C, C++, Java, and Go
export const SYSTEMS_LANGUAGE_TUTORIALS = {
  'lang-c': [
    {
      id: 'c-sec-1',
      title: '1. C Foundations & Compilation',
      chapters: [
        {
          slug: 'c-intro-compilation',
          title: '1.1 Compilation Pipeline & main()',
          level: 'Beginner',
          explanationMd:
            'C is a statically typed procedural language compiled directly to native machine code. Every source file passes through four stages: Preprocessing (`#include`, `#define`), Compilation (to assembly), Assembly (to `.o` object code), and Linking (combining object files and `libc` into an executable).',
          subtopics: ['Preprocessor', 'Compiler & Linker', 'main() Entrypoint', 'Exit Status'],
          syntaxBlock: `gcc -Wall -Wextra -O2 main.c -o app\n./app`,
          codeExample: `#include <stdio.h>\n\nint main(void) {\n    printf("CampusStack C11 Ready\\n");\n    return 0;\n}`,
          expectedOutput: 'CampusStack C11 Ready',
          stepByStep: [
            '`#include <stdio.h>` inserts standard I/O declarations during preprocessing.',
            '`main(void)` is the OS entrypoint; returning `0` signals success.',
            'Compile with `-Wall -Wextra` to catch uninitialized variables and type mismatches early.',
          ],
          practicalExample: 'Always inspect compiler warnings—in C, undefined behavior often compiles silently without errors.',
        },
        {
          slug: 'c-types-io',
          title: '1.2 Data Types, sizeof & printf/scanf',
          level: 'Beginner',
          explanationMd:
            'C provides fixed-semantic primitive types (`char`, `int`, `long`, `float`, `double`) whose exact byte sizes depend on architecture (use `<stdint.h>` types like `int32_t` for portable widths). `printf` and `scanf` use format specifiers (`%d`, `%ld`, `%f`, `%s`).',
          subtopics: ['int / float / char', 'stdint.h', 'sizeof Operator', 'printf & scanf'],
          syntaxBlock: `int x;\nscanf("%d", &x); // pass address with &`,
          codeExample: `#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    int32_t id = 104;\n    double cgpa = 8.75;\n    printf("ID=%d | CGPA=%.2f | sizeof(int32_t)=%zu\\n", id, cgpa, sizeof(id));\n    return 0;\n}`,
          expectedOutput: 'ID=104 | CGPA=8.75 | sizeof(int32_t)=4',
          stepByStep: [
            '`sizeof` is evaluated at compile time and returns `size_t` (printed with `%zu`).',
            '`scanf` requires `&` (pointer) so it can write into the caller’s variable.',
            'Using `%.2f` formats floating-point output to 2 decimal places.',
          ],
          practicalExample: 'Never use `gets()`—it causes buffer overflows. Use `fgets(buf, sizeof(buf), stdin)` instead.',
        },
        {
          slug: 'c-control-loops',
          title: '1.3 Conditionals, switch & Loops',
          level: 'Beginner',
          explanationMd:
            'C treats `0` as false and any non-zero value as true. Control flow uses `if/else`, `switch` (on integer/char constants with `break` to prevent fall-through), `for`, `while`, and `do-while` (guaranteed at least one execution).',
          subtopics: ['if / else', 'switch-case', 'for / while / do-while', 'break & continue'],
          syntaxBlock: `switch (grade) {\n    case 'A': /* ... */ break;\n    default:  /* ... */ break;\n}`,
          codeExample: `#include <stdio.h>\n\nint main(void) {\n    int sum = 0;\n    for (int i = 1; i <= 5; i++) {\n        if (i == 3) continue;\n        sum += i;\n    }\n    printf("Sum skipping 3 = %d\\n", sum);\n    return 0;\n}`,
          expectedOutput: 'Sum skipping 3 = 12',
          stepByStep: [
            'When `i == 3`, `continue` jumps straight to `i++`.',
            'Remaining values `1 + 2 + 4 + 5` sum to `12`.',
            'Missing `break` inside a `switch` causes accidental fall-through to the next case.',
          ],
          practicalExample: 'Use `do-while` for menu/retry loops where the body must execute at least once.',
        },
      ],
    },
    {
      id: 'c-sec-2',
      title: '2. Functions, Arrays & Strings',
      chapters: [
        {
          slug: 'c-functions-recursion',
          title: '2.1 Functions, Pass-by-Value & Recursion',
          level: 'Beginner',
          explanationMd:
            'C passes all arguments by value (copying the value onto the call stack). To mutate a caller’s variable, pass its address (pointer). Recursion calls the same function with a smaller subproblem until reaching a base case.',
          subtopics: ['Function Prototypes', 'Call Stack', 'Pass-by-Value', 'Recursion'],
          syntaxBlock: `int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }`,
          codeExample: `#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\n\nint main(void) {\n    int x = 10, y = 20;\n    swap(&x, &y);\n    printf("x=%d, y=%d\\n", x, y);\n    return 0;\n}`,
          expectedOutput: 'x=20, y=10',
          stepByStep: [
            '`&x` and `&y` pass the memory addresses of `x` and `y`.',
            'Dereferencing `*a` and `*b` reads and writes the original stack variables.',
            'Without pointers, `swap(x, y)` would only swap local copies.',
          ],
          practicalExample: 'Declare function prototypes in `.h` header files and implementations in `.c` files.',
        },
        {
          slug: 'c-arrays-strings',
          title: '2.2 Arrays & Null-Terminated Strings',
          level: 'Beginner',
          explanationMd:
            'Arrays store contiguous elements of the same type. Strings in C are `char` arrays terminated by a null byte `\'\\0\'`. When an array is passed to a function, it decays to a pointer to its first element, so always pass the array length alongside it.',
          subtopics: ['Contiguous Memory', 'Array Decay', 'Null Terminator \\0', 'string.h'],
          syntaxBlock: `char name[16] = "Campus"; // 7 bytes used incl. '\\0'`,
          codeExample: `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char lang[20] = "C";\n    strcat(lang, "11");\n    printf("String=%s | len=%zu\\n", lang, strlen(lang));\n    return 0;\n}`,
          expectedOutput: 'String=C11 | len=3',
          stepByStep: [
            '`strlen` scans until `\'\\0\'` in O(n) time (not including the null byte).',
            '`lang` has capacity 20, safely holding `"C11\\0"`.',
            'Prefer `snprintf` or `strncat` in production to prevent buffer overruns.',
          ],
          practicalExample: 'Forgetting space for `\'\\0\'` is one of the most common C bugs (`char s[3] = "abc"` leaves no room for `\'\\0\'`).',
        },
      ],
    },
    {
      id: 'c-sec-3',
      title: '3. Pointers & Dynamic Memory',
      chapters: [
        {
          slug: 'c-pointers-arithmetic',
          title: '3.1 Pointers, Dereferencing & Pointer Arithmetic',
          level: 'Intermediate',
          explanationMd:
            'A pointer holds a memory address. Adding `1` to an `int *p` advances the address by `sizeof(int)` bytes (typically 4 bytes), not 1 byte. Always initialize unused pointers to `NULL` and never dereference a `NULL` or dangling pointer.',
          subtopics: ['& Address-Of', '* Dereference', 'Pointer Arithmetic', 'NULL Safety'],
          syntaxBlock: `int arr[] = {10, 20, 30};\nint *p = arr; // *(p + 1) == 20`,
          codeExample: `#include <stdio.h>\n\nint main(void) {\n    int nums[] = {5, 10, 15};\n    int *p = nums;\n    for (int i = 0; i < 3; i++) {\n        printf("%d ", *(p + i));\n    }\n    return 0;\n}`,
          expectedOutput: '5 10 15',
          stepByStep: [
            '`p` points to `nums[0]`.',
            '`p + i` advances by `i * sizeof(int)` bytes.',
            '`*(p + i)` is semantically identical to `nums[i]`.',
          ],
          practicalExample: 'Returning a pointer to a local stack variable causes undefined behavior once the function returns.',
        },
        {
          slug: 'c-malloc-free',
          title: '3.2 Heap Allocation: malloc, calloc, realloc & free',
          level: 'Intermediate',
          explanationMd:
            'Heap memory persists across function calls until explicitly freed. `malloc(bytes)` allocates uninitialized memory; `calloc(n, size)` zeroes every byte; `realloc(ptr, new_bytes)` resizes a block. Always check for `NULL` and pair every allocation with `free()`.',
          subtopics: ['malloc vs calloc', 'realloc', 'Memory Leaks', 'Double-Free'],
          syntaxBlock: `int *buf = calloc(n, sizeof(int));\nif (!buf) return 1;\nfree(buf); buf = NULL;`,
          codeExample: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *arr = (int *)calloc(4, sizeof(int));\n    if (!arr) return 1;\n    arr[0] = 42;\n    printf("arr[0]=%d, arr[3]=%d\\n", arr[0], arr[3]);\n    free(arr);\n    arr = NULL;\n    return 0;\n}`,
          expectedOutput: 'arr[0]=42, arr[3]=0',
          stepByStep: [
            '`calloc` allocates 4 ints and zero-initializes them.',
            '`if (!arr)` guards against out-of-memory allocation failure.',
            'Setting `arr = NULL` after `free(arr)` prevents accidental use-after-free.',
          ],
          practicalExample: 'Run `valgrind` or AddressSanitizer (`-fsanitize=address`) to catch leaks and out-of-bounds reads.',
        },
      ],
    },
    {
      id: 'c-sec-4',
      title: '4. Structs, Unions, Bitwise & File I/O',
      chapters: [
        {
          slug: 'c-structs-unions',
          title: '4.1 Structs, Typedef & Unions',
          level: 'Intermediate',
          explanationMd:
            '`struct` groups heterogeneous fields under one composite type (with compiler padding for alignment). `union` overlays all fields at the same memory offset, so its size equals its largest member—useful for tagged variants and hardware registers.',
          subtopics: ['struct & -> Arrow', 'typedef', 'Memory Alignment', 'union'],
          syntaxBlock: `typedef struct { int id; double gpa; } Student;`,
          codeExample: `#include <stdio.h>\n\ntypedef struct {\n    int id;\n    double gpa;\n} Student;\n\nint main(void) {\n    Student s = {101, 8.95};\n    Student *ptr = &s;\n    printf("ID=%d, GPA=%.2f\\n", ptr->id, ptr->gpa);\n    return 0;\n}`,
          expectedOutput: 'ID=101, GPA=8.95',
          stepByStep: [
            '`typedef` lets you write `Student` instead of `struct Student`.',
            '`ptr->id` is shorthand for `(*ptr).id`.',
            'Pass large structs by `const Student *` to avoid copying.',
          ],
          practicalExample: 'Order struct fields from largest alignment to smallest to minimize padding waste.',
        },
        {
          slug: 'c-bitwise-fnptrs',
          title: '4.2 Bitwise Masks, Function Pointers & File I/O',
          level: 'Expert',
          explanationMd:
            'Bitwise operators (`&`, `|`, `^`, `~`, `<<`, `>>`) manipulate individual flags and hardware registers in O(1). Function pointers store executable addresses for callbacks and `qsort` comparators. File I/O uses `FILE *` via `fopen`, `fprintf`/`fread`, and `fclose`.',
          subtopics: ['Bitmasks', 'Power-of-Two Check', 'Function Pointers', 'FILE *'],
          syntaxBlock: `int (*op)(int, int) = add;\nFILE *f = fopen("log.txt", "w");`,
          codeExample: `#include <stdio.h>\n\nint add(int a, int b) { return a + b; }\nint mul(int a, int b) { return a * b; }\n\nint main(void) {\n    int (*ops[2])(int, int) = {add, mul};\n    int n = 64;\n    printf("ops: %d, %d | pow2: %d\\n", ops[0](3, 4), ops[1](3, 4), n > 0 && (n & (n - 1)) == 0);\n    return 0;\n}`,
          expectedOutput: 'ops: 7, 12 | pow2: 1',
          stepByStep: [
            '`ops` is an array of 2 function pointers taking `(int, int)` and returning `int`.',
            '`n & (n - 1) == 0` checks if a positive integer has exactly one set bit.',
            'Always `fclose(f)` after `fopen` to flush buffered writes.',
          ],
          practicalExample: 'Heavily tested in embedded & systems interviews (NVIDIA, Qualcomm, Texas Instruments).',
        },
      ],
    },
  ],

  'lang-cpp': [
    {
      id: 'cpp-sec-1',
      title: '1. Modern C++20 Basics & References',
      chapters: [
        {
          slug: 'cpp-basics-fastio',
          title: '1.1 C++ Structure, References & Fast I/O',
          level: 'Beginner',
          explanationMd:
            'C++ combines zero-overhead systems control with abstractions like references (`&`), `std::string`, and type-safe `iostream`. A reference is a non-null alias to an existing variable—prefer `const T&` when passing large objects to functions.',
          subtopics: ['iostream & Fast I/O', 'References (&)', 'auto Type Deduction', 'Namespaces'],
          syntaxBlock: `ios::sync_with_stdio(false);\ncin.tie(nullptr);`,
          codeExample: `#include <iostream>\n#include <string>\nusing namespace std;\n\nvoid appendTag(string& s) { s += " [C++20]"; }\n\nint main() {\n    string title = "CampusStack";\n    appendTag(title);\n    cout << title << "\\n";\n    return 0;\n}`,
          expectedOutput: 'CampusStack [C++20]',
          stepByStep: [
            '`string& s` binds directly to `title` with zero copy.',
            'Use `"\\n"` instead of `endl` in loops because `endl` flushes the buffer every time.',
            '`sync_with_stdio(false)` speeds up `cin`/`cout` for competitive coding.',
          ],
          practicalExample: 'Never return a reference to a local variable created inside a function.',
        },
        {
          slug: 'cpp-vectors-strings',
          title: '1.2 std::vector, std::string & Range-Based for',
          level: 'Beginner',
          explanationMd:
            '`std::vector<T>` is a contiguous, dynamically resizing array with O(1) amortized `push_back` and O(1) random access. Use `.reserve(n)` when final size is known to prevent repeated heap reallocations.',
          subtopics: ['std::vector', 'reserve() vs resize()', 'Range-for Loop', 'std::string'],
          syntaxBlock: `vector<int> v;\nv.reserve(100);`,
          codeExample: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {3, 1, 4};\n    nums.push_back(1);\n    nums.push_back(5);\n    for (int x : nums) cout << x << " ";\n    return 0;\n}`,
          expectedOutput: '3 1 4 1 5',
          stepByStep: [
            '`vector<int>` manages heap memory automatically via RAII.',
            '`for (int x : nums)` iterates cleanly without index bounds bugs.',
            'Use `for (const auto& item : vec)` for non-primitive types.',
          ],
          practicalExample: 'Calling `push_back` when `size() == capacity()` reallocates the buffer and invalidates existing iterators.',
        },
      ],
    },
    {
      id: 'cpp-sec-2',
      title: '2. STL Containers & Algorithms',
      chapters: [
        {
          slug: 'cpp-maps-sets-heaps',
          title: '2.1 map, unordered_map, set & priority_queue',
          level: 'Intermediate',
          explanationMd:
            'The STL gives you battle-tested data structures: `unordered_map`/`unordered_set` (hash table, O(1) average), `map`/`set` (Red-Black Tree, O(log n) sorted keys), and `priority_queue` (Max-Heap by default; pass `greater<int>` for Min-Heap).',
          subtopics: ['unordered_map vs map', 'set', 'Min-Heap & Max-Heap', 'emplace'],
          syntaxBlock: `priority_queue<int, vector<int>, greater<int>> minHeap;`,
          codeExample: `#include <iostream>\n#include <unordered_map>\n#include <queue>\nusing namespace std;\n\nint main() {\n    unordered_map<string, int> freq = {{"SQL", 3}, {"DSA", 5}};\n    priority_queue<int, vector<int>, greater<int>> minH;\n    minH.push(30); minH.push(10); minH.push(20);\n    cout << "DSA=" << freq["DSA"] << " | Min=" << minH.top() << "\\n";\n    return 0;\n}`,
          expectedOutput: 'DSA=5 | Min=10',
          stepByStep: [
            '`freq["DSA"]` looks up key `"DSA"` in O(1) average time.',
            '`minH.top()` returns `10`, the smallest element in the Min-Heap.',
            'Use `.find(key) != .end()` if you want to check existence without inserting a default `0`.',
          ],
          practicalExample: 'In C++17+, structured bindings `for (const auto& [k, v] : freq)` make map iteration effortless.',
        },
        {
          slug: 'cpp-algorithms-lambdas',
          title: '2.2 STL Algorithms, sort & Custom Comparators',
          level: 'Intermediate',
          explanationMd:
            '`<algorithm>` provides O(n log n) `sort`, `lower_bound`/`upper_bound` (binary search), `reverse`, and `accumulate`. Pass a lambda comparator `[](const auto& a, const auto& b) { ... }` enforcing strict weak ordering (`<`, never `<=`).',
          subtopics: ['std::sort', 'Lambda Comparators', 'lower_bound / upper_bound', 'Strict Weak Ordering'],
          syntaxBlock: `sort(v.begin(), v.end(), [](int a, int b) { return a > b; });`,
          codeExample: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> a = {10, 20, 20, 35};\n    auto it = lower_bound(a.begin(), a.end(), 20);\n    cout << "First >= 20 at index: " << (it - a.begin()) << "\\n";\n    return 0;\n}`,
          expectedOutput: 'First >= 20 at index: 1',
          stepByStep: [
            '`lower_bound` finds the first element `>= target` in O(log n).',
            '`upper_bound` finds the first element `> target`.',
            'Subtracting `a.begin()` converts the iterator to a 0-based index.',
          ],
          practicalExample: 'A comparator returning `true` for equal elements (`<=`) violates strict weak ordering and can crash `std::sort`.',
        },
      ],
    },
    {
      id: 'cpp-sec-3',
      title: '3. OOP, Virtual Dispatch & Modern RAII',
      chapters: [
        {
          slug: 'cpp-oop-virtual',
          title: '3.1 Classes, Inheritance, Virtual Functions & vtable',
          level: 'Intermediate',
          explanationMd:
            'C++ supports both compile-time polymorphism (templates, overloading) and runtime polymorphism via `virtual` functions and vtable dispatch. Any base class with virtual methods MUST declare a `virtual` destructor so deleting through a base pointer cleans up derived resources.',
          subtopics: ['virtual & override', 'vtable Dispatch', 'Virtual Destructor', 'Pure Virtual (= 0)'],
          syntaxBlock: `class Base {\npublic:\n    virtual ~Base() = default;\n    virtual void run() = 0;\n};`,
          codeExample: `#include <iostream>\nusing namespace std;\n\nstruct Shape {\n    virtual ~Shape() = default;\n    virtual int area() const = 0;\n};\nstruct Square : Shape {\n    int s;\n    Square(int side) : s(side) {}\n    int area() const override { return s * s; }\n};\n\nint main() {\n    Shape* p = new Square(5);\n    cout << "Area=" << p->area() << "\\n";\n    delete p;\n    return 0;\n}`,
          expectedOutput: 'Area=25',
          stepByStep: [
            '`area() const = 0` makes `Shape` an abstract base class.',
            '`override` lets the compiler verify the signature matches the base class.',
            '`virtual ~Shape()` ensures `delete p` invokes `Square`’s destructor chain.',
          ],
          practicalExample: 'Prefer smart pointers over raw `new`/`delete` in modern C++.',
        },
        {
          slug: 'cpp-raii-smart-pointers',
          title: '3.2 RAII, Move Semantics & Smart Pointers',
          level: 'Expert',
          explanationMd:
            'RAII (Resource Acquisition Is Initialization) ties resource lifetime to object scope so destructors release memory/locks automatically even on exceptions. Use `std::unique_ptr` for exclusive ownership (`std::move` to transfer) and `std::shared_ptr` for shared reference-counted ownership.',
          subtopics: ['RAII', 'unique_ptr & make_unique', 'shared_ptr & weak_ptr', 'std::move'],
          syntaxBlock: `auto ptr = std::make_unique<Node>(42);`,
          codeExample: `#include <iostream>\n#include <memory>\nusing namespace std;\n\nint main() {\n    auto p1 = make_unique<int>(99);\n    auto p2 = std::move(p1); // p1 becomes nullptr\n    cout << "p1=" << (p1 ? 1 : 0) << " | *p2=" << *p2 << "\\n";\n    return 0;\n}`,
          expectedOutput: 'p1=0 | *p2=99',
          stepByStep: [
            '`make_unique` allocates an `int` on the heap safely.',
            '`std::move(p1)` transfers ownership to `p2` in O(1) without copying.',
            'When `p2` leaves scope, the heap memory is freed automatically.',
          ],
          practicalExample: 'Break cyclic `shared_ptr` references (e.g., parent <-> child nodes) using `std::weak_ptr`.',
        },
      ],
    },
  ],

  'lang-java': [
    {
      id: 'java-sec-1',
      title: '1. Java Platform & Core Syntax',
      chapters: [
        {
          slug: 'java-jvm-basics',
          title: '1.1 JDK, JRE, JVM & Class Structure',
          level: 'Beginner',
          explanationMd:
            'Java compiles `.java` files with `javac` into platform-independent bytecode (`.class`), which the JVM executes using JIT compilation. The JDK includes development tools (`javac`, debugger) + JRE (JVM + core standard libraries).',
          subtopics: ['JDK vs JRE vs JVM', 'Bytecode & JIT', 'Primitives vs References', 'main()'],
          syntaxBlock: `javac Main.java && java Main`,
          codeExample: `public class Main {\n    public static void main(String[] args) {\n        int year = 2026;\n        System.out.println("CampusStack Java " + year);\n    }\n}`,
          expectedOutput: 'CampusStack Java 2026',
          stepByStep: [
            'Every Java application starts at `public static void main(String[] args)`.',
            'Primitives (`int`, `double`, `boolean`) live on the stack/inline; objects live on the heap.',
            'JIT compiles hot bytecode paths to native machine code at runtime.',
          ],
          practicalExample: 'Java passes object references by value—reassigning a parameter inside a method does not change the caller’s reference.',
        },
        {
          slug: 'java-strings-pool',
          title: '1.2 String Pool, StringBuilder & Immutability',
          level: 'Beginner',
          explanationMd:
            '`String` is immutable and interned in the String Pool, making it thread-safe and cacheable. Never concatenate strings in a loop with `+` (creates O(n^2) garbage); use `StringBuilder` (fast, non-synchronized) or `StringBuffer` (synchronized).',
          subtopics: ['String Pool', 'equals() vs ==', 'StringBuilder', 'StringBuffer'],
          syntaxBlock: `StringBuilder sb = new StringBuilder();`,
          codeExample: `public class StringDemo {\n    public static void main(String[] args) {\n        String a = new String("Java");\n        String b = "Java";\n        StringBuilder sb = new StringBuilder("Core ");\n        sb.append(b);\n        System.out.println((a == b) + " | " + a.equals(b) + " | " + sb);\n    }\n}`,
          expectedOutput: 'false | true | Core Java',
          stepByStep: [
            '`a == b` compares object references (`false` because `new String()` allocates on heap).',
            '`a.equals(b)` compares character contents (`true`).',
            '`StringBuilder.append()` mutates an internal resizable char/byte buffer in O(1) amortized.',
          ],
          practicalExample: 'Always compare Strings with `.equals()` or `Objects.equals(a, b)` to avoid `NullPointerException`.',
        },
      ],
    },
    {
      id: 'java-sec-2',
      title: '2. OOP, Interfaces & Exceptions',
      chapters: [
        {
          slug: 'java-oop-interfaces',
          title: '2.1 Encapsulation, Inheritance, Abstract Class & Interface',
          level: 'Intermediate',
          explanationMd:
            'Java supports single class inheritance (`extends`) and multiple interface implementation (`implements`). An `abstract class` can hold instance fields and constructors, whereas an `interface` defines pure contracts (plus `default`/`static` methods since Java 8).',
          subtopics: ['extends vs implements', 'super & this', 'final / static', 'Covariant Return'],
          syntaxBlock: `interface Service { void execute(); }`,
          codeExample: `interface Scorer { int score(); }\nclass CodingScorer implements Scorer {\n    public int score() { return 95; }\n}\npublic class OopDemo {\n    public static void main(String[] args) {\n        Scorer s = new CodingScorer();\n        System.out.println("Score=" + s.score());\n    }\n}`,
          expectedOutput: 'Score=95',
          stepByStep: [
            '`Scorer s = new CodingScorer()` uses interface polymorphism.',
            'JVM dispatches `s.score()` dynamically to `CodingScorer` at runtime.',
            'Mark fields `private` and expose validated getters/setters for encapsulation.',
          ],
          practicalExample: 'Remember `final` (constant/no-override/no-inherit) vs `finally` (cleanup block) vs `finalize()` (deprecated GC hook).',
        },
        {
          slug: 'java-exceptions',
          title: '2.2 Checked vs Unchecked Exceptions & Try-With-Resources',
          level: 'Intermediate',
          explanationMd:
            'Checked exceptions (`IOException`, `SQLException`) must be caught or declared with `throws`. Unchecked exceptions (`RuntimeException`, `NullPointerException`) occur at runtime. Use `try (Resource r = ...)` (AutoCloseable) to close streams automatically.',
          subtopics: ['Checked vs Unchecked', 'try-catch-finally', 'Try-With-Resources', 'throw vs throws'],
          syntaxBlock: `try (var br = new BufferedReader(fr)) { /* auto-closed */ }`,
          codeExample: `public class ExDemo {\n    public static void main(String[] args) {\n        try {\n            int x = Integer.parseInt("abc");\n            System.out.println(x);\n        } catch (NumberFormatException e) {\n            System.out.println("Handled: " + e.getClass().getSimpleName());\n        }\n    }\n}`,
          expectedOutput: 'Handled: NumberFormatException',
          stepByStep: [
            '`Integer.parseInt("abc")` throws unchecked `NumberFormatException`.',
            'The `catch` block handles it cleanly without crashing the JVM.',
            'Always place more specific `catch` blocks before general `Exception`.',
          ],
          practicalExample: 'Never catch `Throwable` or `Error` (like `OutOfMemoryError`) in normal business logic.',
        },
      ],
    },
    {
      id: 'java-sec-3',
      title: '3. Collections, Streams & Concurrency',
      chapters: [
        {
          slug: 'java-collections',
          title: '3.1 Collections: List, Set, Map & ConcurrentHashMap',
          level: 'Intermediate',
          explanationMd:
            '`ArrayList` gives O(1) random access; `LinkedList` gives O(1) head/tail ops. `HashSet`/`HashMap` use `hashCode()` + `equals()` for O(1) average lookup (Treeify buckets in Java 8+ when collisions >= 8). For multi-threaded code, use `ConcurrentHashMap` instead of legacy `Hashtable`.',
          subtopics: ['ArrayList vs LinkedList', 'HashMap Internals', 'Comparable vs Comparator', 'Fail-Fast vs Fail-Safe'],
          syntaxBlock: `Map<String, Integer> map = new HashMap<>();`,
          codeExample: `import java.util.*;\n\npublic class CollDemo {\n    public static void main(String[] args) {\n        List<String> list = Arrays.asList("SQL", "Java", "SQL");\n        Set<String> unique = new LinkedHashSet<>(list);\n        System.out.println("Unique ordered: " + unique);\n    }\n}`,
          expectedOutput: 'Unique ordered: [SQL, Java]',
          stepByStep: [
            '`LinkedHashSet` removes duplicates while preserving insertion order.',
            'Overriding `equals()` on custom keys requires overriding `hashCode()` consistently.',
            '`CopyOnWriteArrayList` provides fail-safe iteration in concurrent readers.',
          ],
          practicalExample: 'Classic interview Q: `HashMap` allows 1 `null` key; `ConcurrentHashMap` and `Hashtable` disallow `null` keys/values.',
        },
        {
          slug: 'java-streams-threads',
          title: '3.2 Java 8 Streams, Lambdas & Thread Synchronization',
          level: 'Expert',
          explanationMd:
            'Streams (`stream().filter().map().toList()`) enable declarative data pipelines. In concurrency, `sleep()` pauses without releasing locks, whereas `wait()`/`notify()` (called inside `synchronized`) release the object monitor lock for inter-thread coordination.',
          subtopics: ['Lambdas & Streams', 'ExecutorService', 'synchronized & Lock', 'wait() vs sleep()'],
          syntaxBlock: `list.stream().filter(x -> x > 10).map(x -> x * 2).toList();`,
          codeExample: `import java.util.*;\n\npublic class StreamDemo {\n    public static void main(String[] args) {\n        List<Integer> nums = List.of(5, 12, 8, 20);\n        int sum = nums.stream().filter(n -> n >= 10).mapToInt(Integer::intValue).sum();\n        System.out.println("Filtered sum = " + sum);\n    }\n}`,
          expectedOutput: 'Filtered sum = 32',
          stepByStep: [
            '`filter(n -> n >= 10)` keeps `12` and `20`.',
            '`mapToInt` avoids boxing overhead before `.sum()`.',
            'Streams are lazy—intermediate ops only run when a terminal op (`sum`, `toList`) executes.',
          ],
          practicalExample: 'Prefer `ExecutorService` thread pools and `CompletableFuture` over manually spawning `new Thread()`.',
        },
      ],
    },
  ],

  'lang-go': [
    {
      id: 'go-sec-1',
      title: '1. Go Basics, Slices & Maps',
      chapters: [
        {
          slug: 'go-basics-errors',
          title: '1.1 Packages, Functions & Explicit Error Handling',
          level: 'Beginner',
          explanationMd:
            'Go compiles to a single static binary in milliseconds and powers Docker, Kubernetes, and modern cloud backends. Go omits exceptions and `while` loops—functions return `(value, error)` pairs and `for` handles all loop forms.',
          subtopics: ['package main', 'Multiple Returns', 'Explicit Errors', 'for Loops'],
          syntaxBlock: `res, err := doWork()\nif err != nil { return err }`,
          codeExample: `package main\nimport "fmt"\n\nfunc divide(a, b float64) (float64, error) {\n    if b == 0 { return 0, fmt.Errorf("division by zero") }\n    return a / b, nil\n}\n\nfunc main() {\n    if v, err := divide(10, 2); err == nil {\n        fmt.Println("Result:", v)\n    }\n}`,
          expectedOutput: 'Result: 5',
          stepByStep: [
            '`divide` returns both the result and an `error` value.',
            'Idiomatic Go checks `err != nil` immediately and returns early.',
            'Exported identifiers start with an Uppercase letter; lowercase is package-private.',
          ],
          practicalExample: 'Use `defer file.Close()` right after opening a resource so cleanup runs when the enclosing function returns.',
        },
        {
          slug: 'go-slices-maps',
          title: '1.2 Slices, Maps & Structs',
          level: 'Beginner',
          explanationMd:
            'A slice (`[]T`) is a lightweight 3-word descriptor `(ptr, len, cap)` backed by an array. Maps (`map[K]V`) are hash maps—reading a `nil` map is safe, but writing to a `nil` map panics unless initialized with `make()`.',
          subtopics: ['Slice Header (ptr, len, cap)', 'append()', 'make() Maps', 'Structs'],
          syntaxBlock: `m := make(map[string]int)\ns := append(s, 42)`,
          codeExample: `package main\nimport "fmt"\n\nfunc main() {\n    scores := make(map[string]int)\n    scores["SQL"] = 95\n    tags := []string{"Go", "Cloud"}\n    tags = append(tags, "Docker")\n    fmt.Println(scores["SQL"], len(tags))\n}`,
          expectedOutput: '95 3',
          stepByStep: [
            '`make(map[string]int)` allocates an initialized hash map.',
            '`append` grows the slice capacity automatically when needed.',
            'Check key presence with the comma-ok idiom: `v, ok := scores["Go"]`.',
          ],
          practicalExample: 'Always capture the return value of `append(s, x)` because `append` may allocate a new backing array.',
        },
      ],
    },
    {
      id: 'go-sec-2',
      title: '2. Interfaces, Goroutines & Channels',
      chapters: [
        {
          slug: 'go-interfaces',
          title: '2.1 Implicit Interfaces & Composition',
          level: 'Intermediate',
          explanationMd:
            'Go interfaces are satisfied implicitly: any type implementing the required methods implements the interface without an `implements` keyword. Prefer small 1–2 method interfaces like `io.Reader` and struct embedding for composition.',
          subtopics: ['Duck Typing at Compile Time', 'Small Interfaces', 'Struct Embedding'],
          syntaxBlock: `type Notifier interface { Send(msg string) }`,
          codeExample: `package main\nimport "fmt"\n\ntype Notifier interface { Send(string) }\ntype Email struct{}\nfunc (Email) Send(msg string) { fmt.Println("Email:", msg) }\n\nfunc notify(n Notifier) { n.Send("Build Passed") }\nfunc main() { notify(Email{}) }`,
          expectedOutput: 'Email: Build Passed',
          stepByStep: [
            '`Email` defines `Send(string)`, automatically satisfying `Notifier`.',
            '`notify` accepts any `Notifier` implementation.',
            'Value receivers work on both values and pointers; pointer receivers mutate state.',
          ],
          practicalExample: 'Accept interfaces as parameters and return concrete structs from constructors.',
        },
        {
          slug: 'go-goroutines-channels',
          title: '2.2 Goroutines, Channels, select & WaitGroup',
          level: 'Expert',
          explanationMd:
            'Goroutines are lightweight user-space tasks multiplexed onto OS threads by the Go runtime scheduler (starting at ~2KB stack). Communicate between goroutines via typed channels (`chan T`), coordinate completion with `sync.WaitGroup`, and propagate timeouts with `context.Context`.',
          subtopics: ['go func()', 'Buffered vs Unbuffered Channels', 'select Statement', 'sync.WaitGroup'],
          syntaxBlock: `ch := make(chan int, 1)\ngo func() { ch <- 42 }()\nval := <-ch`,
          codeExample: `package main\nimport (\n    "fmt"\n    "sync"\n)\n\nfunc main() {\n    var wg sync.WaitGroup\n    ch := make(chan string, 1)\n    wg.Add(1)\n    go func() {\n        defer wg.Done()\n        ch <- "Worker finished"\n    }()\n    wg.Wait()\n    fmt.Println(<-ch)\n}`,
          expectedOutput: 'Worker finished',
          stepByStep: [
            '`wg.Add(1)` increments the counter before launching the goroutine.',
            '`defer wg.Done()` guarantees the counter decrements when the goroutine exits.',
            '`wg.Wait()` blocks `main` until all workers finish.',
          ],
          practicalExample: 'Run `go test -race ./...` in CI to detect data races before deploying.',
        },
      ],
    },
  ],
};
