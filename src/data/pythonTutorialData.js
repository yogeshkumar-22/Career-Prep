// Original, section-by-section Python Programming Tutorial for CampusStack Tech Docs
export const PYTHON_TUTORIAL_SECTIONS = [
  {
    id: 'py-sec-1',
    title: '1. Python Fundamentals & I/O',
    chapters: [
      {
        slug: 'py-intro-execution',
        title: '1.1 Introduction & How Python Executes Code',
        level: 'Beginner',
        explanationMd:
          'Python is a high-level, dynamically typed, interpreted language created by Guido van Rossum. Rather than compiling directly to CPU machine instructions ahead of time, CPython translates your `.py` source into platform-neutral bytecode (`.pyc`) and executes it inside the Python Virtual Machine (PVM).',
        subtopics: ['CPython Bytecode', 'PVM', 'Dynamic Typing', 'REPL & Scripts'],
        syntaxBlock: `# Run a script from terminal\npython3 app.py\n\n# Check installed version\npython3 --version`,
        codeExample: `def greet(learner: str) -> str:\n    return f"Welcome to CampusStack, {learner}!"\n\nif __name__ == "__main__":\n    print(greet("Aarav"))`,
        expectedOutput: 'Welcome to CampusStack, Aarav!',
        stepByStep: [
          'CPython parses source text into an Abstract Syntax Tree (AST).',
          'The AST compiles into bytecode instructions stored in `__pycache__/`.',
          'The PVM stack-based interpreter executes each bytecode instruction at runtime.',
        ],
        practicalExample:
          'Interview tip: Explain that Python is both compiled (to bytecode) and interpreted (by the PVM), and its Global Interpreter Lock (GIL) serializes bytecode execution per process.',
      },
      {
        slug: 'py-syntax-variables',
        title: '1.2 Syntax, Indentation, Comments & Variables',
        level: 'Beginner',
        explanationMd:
          'Python uses whitespace indentation (4 spaces by convention per PEP 8) instead of curly braces to define code blocks. Variables are name-bindings pointing to objects in heap memory—you do not declare types upfront, and a name can be rebound to another object type.',
        subtopics: ['PEP 8 Indentation', 'Reserved Keywords', 'Multiple Assignment', 'Dynamic Binding'],
        syntaxBlock: `# Single-line comment\nx = 10\na, b, c = 1, 2.5, "CS301"\nfirst = second = 0`,
        codeExample: `course_code = "CS201"\ncredits = 4\na, b = 12, 25\na, b = b, a  # Pythonic swap without a temp variable\nprint(f"{course_code} ({credits} cr) -> swapped: a={a}, b={b}")`,
        expectedOutput: 'CS201 (4 cr) -> swapped: a=25, b=12',
        stepByStep: [
          'Tuple unpacking `a, b = b, a` evaluates the right-hand tuple `(25, 12)` first.',
          'Names `a` and `b` are then rebound simultaneously.',
          'Mixing tabs and spaces in the same block raises `TabError`.',
        ],
        practicalExample:
          'Always use `snake_case` for variables/functions and `UPPER_SNAKE_CASE` for module constants.',
      },
      {
        slug: 'py-io-formatting',
        title: '1.3 Input, Output & String Formatting',
        level: 'Beginner',
        explanationMd:
          '`print()` writes formatted output to stdout using `sep` (default space) and `end` (default newline). `input()` pauses execution and always returns a `str`, so numeric inputs must be explicitly cast using `int()` or `float()`.',
        subtopics: ['print(sep, end)', 'input() Casting', 'f-strings', 'Number Precision'],
        syntaxBlock: `name = input("Enter name: ")\ncgpa = float(input("Enter CGPA: "))\nprint(name, cgpa, sep=" | ", end="\\n")`,
        codeExample: `student = "Priya"\nsolved = 42\ntotal = 50\naccuracy = (solved / total) * 100\nprint("Status", "Ready", sep=": ", end=" -> ")\nprint(f"{student}: {solved}/{total} ({accuracy:.1f}%)")`,
        expectedOutput: 'Status: Ready -> Priya: 42/50 (84.0%)',
        stepByStep: [
          '`sep=": "` joins multiple positional arguments with `: ` instead of a space.',
          '`end=" -> "` replaces the trailing newline so the next `print()` continues on the same line.',
          '`:.1f` inside an f-string rounds floating-point output to 1 decimal place.',
        ],
        practicalExample:
          'In competitive coding OAs, `sys.stdin.readline()` is significantly faster than `input()` when reading 10^5+ lines.',
      },
      {
        slug: 'py-datatypes-casting',
        title: '1.4 Built-in Data Types & Type Conversion',
        level: 'Beginner',
        explanationMd:
          'Python provides arbitrary-precision integers (`int`), IEEE-754 `float`, `complex`, `bool` (a subclass of `int`), `str`, `NoneType`, and container types (`list`, `tuple`, `set`, `dict`). Implicit widening happens in mixed `int + float` expressions; explicit conversion uses constructors like `int()`, `str()`, `list()`.',
        subtopics: ['int / float / bool', 'NoneType', 'type() vs isinstance()', 'Implicit vs Explicit Casting'],
        syntaxBlock: `count = int("42")\nratio = float(count) / 5\nflag = bool(count)  # True for non-zero numbers`,
        codeExample: `samples = [10, 3.14, "99", True, None]\nfor item in samples:\n    print(f"{repr(item):>6} -> {type(item).__name__}")\nprint("Cast sum:", int("99") + 1)`,
        expectedOutput: `    10 -> int\n  3.14 -> float\n  '99' -> str\n  True -> bool\n  None -> NoneType\nCast sum: 100`,
        stepByStep: [
          '`type(x).__name__` prints the runtime class name of the object.',
          '`isinstance(True, int)` evaluates to `True` because `bool` inherits from `int`.',
          'Empty sequences (`""`, `[]`, `{}`), `0`, and `None` are falsy in boolean contexts.',
        ],
        practicalExample:
          'Prefer `isinstance(obj, int)` over `type(obj) == int` when you want inheritance-aware type checks.',
      },
      {
        slug: 'py-operators',
        title: '1.5 Operators: Arithmetic, Logic, Identity & Membership',
        level: 'Beginner',
        explanationMd:
          'Beyond standard math (`+`, `-`, `*`, `/`, `//` floor division, `%`, `**` power), Python offers chained comparisons (`0 <= x <= 100`), short-circuiting boolean operators (`and`, `or`, `not`), identity checks (`is` / `is not`), and membership tests (`in` / `not in`).',
        subtopics: ['/ vs //', 'Chained Comparisons', 'is vs ==', 'in Membership'],
        syntaxBlock: `7 / 2    # 3.5 (true division)\n7 // 2   # 3   (floor division)\n2 ** 5   # 32  (exponentiation)`,
        codeExample: `a = [1, 2, 3]\nb = [1, 2, 3]\nc = a\nprint("Value equal:", a == b, "| Same object:", a is b, "| Alias:", a is c)\nprint("Membership:", 2 in a, "| Floor div:", -7 // 2)`,
        expectedOutput: 'Value equal: True | Same object: False | Alias: True\nMembership: True | Floor div: -4',
        stepByStep: [
          '`a == b` compares contents; `a is b` compares memory identity (`id(a) == id(b)`).',
          'Floor division `//` rounds toward negative infinity, so `-7 // 2` yields `-4`.',
          'Always compare against singletons using `is None` rather than `== None`.',
        ],
        practicalExample:
          'Testing `x in my_set` is O(1) average hash lookup, whereas `x in my_list` is an O(n) linear scan.',
      },
    ],
  },
  {
    id: 'py-sec-2',
    title: '2. Control Flow & Loops',
    chapters: [
      {
        slug: 'py-conditionals',
        title: '2.1 Conditional Statements & Match-Case',
        level: 'Beginner',
        explanationMd:
          'Python executes branching logic via `if`, `elif`, and `else`. For concise single-value selection, use the inline conditional expression (`a if cond else b`). Python 3.10+ also supports structural pattern matching via `match ... case`.',
        subtopics: ['if / elif / else', 'Ternary Expression', 'Truthiness', 'match-case (3.10+)'],
        syntaxBlock: `status = "Eligible" if cgpa >= 7.5 else "Review"`,
        codeExample: `cgpa = 8.4\nbacklogs = 0\nif cgpa >= 8.5 and backlogs == 0:\n    tier = "Super Dream"\nelif cgpa >= 7.5 and backlogs == 0:\n    tier = "Dream"\nelse:\n    tier = "Standard"\nprint("Placement Tier:", tier)`,
        expectedOutput: 'Placement Tier: Dream',
        stepByStep: [
          'Conditions are evaluated top-to-bottom; the first truthy branch executes.',
          '`and` / `or` short-circuit: if the left operand decides the result, the right side is skipped.',
          'Trailing `else` acts as the catch-all fallback.',
        ],
        practicalExample:
          'Keep guard clauses flat with early returns inside functions instead of deeply nested `if` blocks.',
      },
      {
        slug: 'py-loops-range',
        title: '2.2 Loops: for, while, range() & enumerate()',
        level: 'Beginner',
        explanationMd:
          '`for` iterates directly over any iterable (lists, strings, ranges, files) without manual index counters. Use `range(start, stop, step)` for arithmetic sequences, `enumerate(seq)` for `(index, value)` pairs, and `while` when termination depends on a dynamic condition.',
        subtopics: ['for-in Iteration', 'range(start, stop, step)', 'enumerate()', 'while Loop'],
        syntaxBlock: `for idx, val in enumerate(items, start=1):\n    print(idx, val)`,
        codeExample: `skills = ["SQL", "Python", "Docker"]\nfor idx, skill in enumerate(skills, start=1):\n    print(f"{idx}. {skill}")\n\nn, total = 4, 0\nwhile n > 0:\n    total += n\n    n -= 1\nprint("Sum:", total)`,
        expectedOutput: '1. SQL\n2. Python\n3. Docker\nSum: 10',
        stepByStep: [
          '`range(n)` generates `0` through `n - 1` lazily in O(1) memory.',
          '`enumerate(skills, start=1)` eliminates error-prone `range(len(skills))` indexing.',
          'Every `while` loop must mutate state toward its exit condition to avoid infinite loops.',
        ],
        practicalExample:
          'Use `zip(list_a, list_b)` to iterate two parallel sequences together cleanly.',
      },
      {
        slug: 'py-loop-control',
        title: '2.3 Loop Control: break, continue, pass & for-else',
        level: 'Beginner',
        explanationMd:
          '`break` exits the innermost loop immediately, `continue` skips to the next iteration, and `pass` is a syntactic no-op placeholder. Uniquely, Python supports an `else` clause on loops that runs only if the loop finished normally without hitting `break`.',
        subtopics: ['break', 'continue', 'pass Stub', 'for-else Pattern'],
        syntaxBlock: `for item in seq:\n    if item == target:\n        break\nelse:\n    print("Target not found")`,
        codeExample: `nums = [4, 6, 9, 12]\nfor x in nums:\n    if x % 2 == 1:\n        print("First odd:", x)\n        break\nelse:\n    print("All even")`,
        expectedOutput: 'First odd: 9',
        stepByStep: [
          'The loop inspects `4` and `6` (even), then finds `9` (odd).',
          '`break` exits the loop immediately, so the `else` block is skipped.',
          'If `nums` had only even values, the `else` block would execute.',
        ],
        practicalExample:
          'The `for-else` pattern replaces manual `found = False` boolean flags in search loops.',
      },
    ],
  },
  {
    id: 'py-sec-3',
    title: '3. Functions, Scope & Functional Tools',
    chapters: [
      {
        slug: 'py-functions-basics',
        title: '3.1 Defining Functions & Returning Values',
        level: 'Beginner',
        explanationMd:
          'Functions are first-class objects created with `def`. A function can return a single value, `None` (by default), or multiple values packed automatically into a tuple. Docstrings (`"""..."""`) right below `def` document behavior for `help()` and IDEs.',
        subtopics: ['def Keyword', 'Multiple Returns', 'Docstrings', 'First-Class Functions'],
        syntaxBlock: `def min_max(nums: list[int]) -> tuple[int, int]:\n    return min(nums), max(nums)`,
        codeExample: `def summarize_scores(scores):\n    """Return count and average of numeric scores."""\n    if not scores:\n        return 0, 0.0\n    return len(scores), sum(scores) / len(scores)\n\ncount, avg = summarize_scores([80, 90, 85])\nprint(f"Count={count}, Avg={avg:.1f}")`,
        expectedOutput: 'Count=3, Avg=85.0',
        stepByStep: [
          '`return len(scores), ...` packs two values into a 2-tuple.',
          'Caller unpacks them directly into `count, avg`.',
          'Returning early on empty input prevents `ZeroDivisionError`.',
        ],
        practicalExample:
          'Keep functions single-purpose with clear type hints so static checkers and teammates can read signatures instantly.',
      },
      {
        slug: 'py-arguments-args-kwargs',
        title: '3.2 Arguments: Default, Keyword, *args & **kwargs',
        level: 'Intermediate',
        explanationMd:
          'Python functions accept positional, keyword, default, variable positional (`*args` as a tuple), and variable keyword (`**kwargs` as a dict) arguments. Never use a mutable object like `[]` or `{}` as a default parameter—it is shared across all calls!',
        subtopics: ['Default Pitfall', 'Keyword Arguments', '*args Tuple', '**kwargs Dict'],
        syntaxBlock: `def log_event(event, *tags, **meta):\n    pass`,
        codeExample: `def add_item(item, bucket=None):\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket\n\ndef build_query(table, *cols, **filters):\n    return f"SELECT {','.join(cols)} FROM {table} WHERE {filters}"\n\nprint(add_item("SQL"), add_item("DSA"))\nprint(build_query("students", "id", "name", branch="CSE"))`,
        expectedOutput: "['SQL'] ['DSA']\nSELECT id,name FROM students WHERE {'branch': 'CSE'}",
        stepByStep: [
          'Using `bucket=None` creates a fresh list on every call instead of mutating a shared default.',
          '`*cols` collects extra positional arguments into `("id", "name")`.',
          '`**filters` collects extra keyword arguments into `{"branch": "CSE"}`.',
        ],
        practicalExample:
          'Classic Python interview trap: `def f(x, arr=[]): arr.append(x); return arr` reuses the same list across calls because default arguments are evaluated once at function definition time.',
      },
      {
        slug: 'py-scope-legb',
        title: '3.3 Variable Scope & The LEGB Rule',
        level: 'Intermediate',
        explanationMd:
          'Python resolves variable names in strict **LEGB** order: **L**ocal (inside current function), **E**nclosing (outer nested function), **G**lobal (module level), and **B**uilt-in (`len`, `sum`). Assigning to a name inside a function makes it local unless declared `global` or `nonlocal`.',
        subtopics: ['LEGB Resolution', 'global vs nonlocal', 'Closures'],
        syntaxBlock: `def outer():\n    count = 0\n    def inc():\n        nonlocal count\n        count += 1\n        return count\n    return inc`,
        codeExample: `def make_counter():\n    total = 0\n    def step(by=1):\n        nonlocal total\n        total += by\n        return total\n    return step\n\nc = make_counter()\nprint(c(), c(5), c(2))`,
        expectedOutput: '1 6 8',
        stepByStep: [
          '`step` captures `total` from its enclosing `make_counter` scope (a closure).',
          '`nonlocal total` allows `step` to rebind `total` instead of creating a new local variable.',
          'Each call to `make_counter()` produces an independent counter state.',
        ],
        practicalExample:
          'Avoid shadowing built-ins like `list`, `id`, or `sum` with local variable names.',
      },
      {
        slug: 'py-lambda-functional',
        title: '3.4 Lambda, map(), filter() & reduce()',
        level: 'Intermediate',
        explanationMd:
          '`lambda` creates small single-expression anonymous functions, ideal as sort keys (`sorted(rows, key=lambda r: r["score"])`). `map()` transforms items lazily, `filter()` keeps truthy matches lazily, and `functools.reduce()` folds a sequence into one summary value.',
        subtopics: ['lambda Syntax', 'sorted(..., key=...)', 'map & filter', 'functools.reduce'],
        syntaxBlock: `from functools import reduce\nsquare = lambda x: x * x`,
        codeExample: `from functools import reduce\n\nscores = [45, 82, 91, 60, 74]\npassed = list(filter(lambda s: s >= 70, scores))\ncurved = list(map(lambda s: min(100, s + 5), passed))\ntotal = reduce(lambda a, b: a + b, curved)\nprint("Passed:", passed, "| Curved:", curved, "| Sum:", total)`,
        expectedOutput: 'Passed: [82, 91, 74] | Curved: [87, 96, 79] | Sum: 262',
        stepByStep: [
          '`filter()` returns a lazy iterator yielding elements where `s >= 70`.',
          '`map()` applies the curve function to each passing score.',
          '`reduce()` accumulates pairwise sums left-to-right.',
        ],
        practicalExample:
          'In everyday Python, list comprehensions (`[s + 5 for s in scores if s >= 70]`) are often clearer than chained `map`/`filter`.',
      },
      {
        slug: 'py-decorators-generators',
        title: '3.5 Decorators, Generators (yield) & Iterators',
        level: 'Expert',
        explanationMd:
          'A **Decorator** wraps a function to add cross-cutting behavior (logging, timing, auth) without editing its body—always use `@functools.wraps(fn)` to preserve metadata. A **Generator** uses `yield` to pause and resume state lazily, producing massive sequences in O(1) memory.',
        subtopics: ['@decorator & wraps', 'yield Generators', 'Generator Expressions', 'O(1) Memory'],
        syntaxBlock: `from functools import wraps\ndef timer(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper`,
        codeExample: `from functools import wraps\n\ndef trace(fn):\n    @wraps(fn)\n    def inner(*args, **kwargs):\n        print(f"Calling {fn.__name__}{args}")\n        return fn(*args, **kwargs)\n    return inner\n\n@trace\ndef fib_gen(limit):\n    a, b = 0, 1\n    for _ in range(limit):\n        yield a\n        a, b = b, a + b\n\nprint(list(fib_gen(6)))`,
        expectedOutput: 'Calling fib_gen(6,)\n[0, 1, 1, 2, 3, 5]',
        stepByStep: [
          '`@trace` replaces `fib_gen` with `inner`, while `@wraps` keeps `__name__ == "fib_gen"`.',
          '`yield a` pauses execution and emits one Fibonacci number per iteration.',
          'Calling `list(...)` consumes the generator cleanly into `[0, 1, 1, 2, 3, 5]`.',
        ],
        practicalExample:
          'Use generators when streaming multi-gigabyte log files so RAM usage stays constant regardless of file size.',
      },
    ],
  },
  {
    id: 'py-sec-4',
    title: '4. Core Data Structures & Comprehensions',
    chapters: [
      {
        slug: 'py-strings',
        title: '4.1 Strings: Slicing, Immutability & Methods',
        level: 'Beginner',
        explanationMd:
          'Python `str` is an immutable sequence of Unicode characters. Slicing `s[start:stop:step]` extracts substrings in O(k) without mutating the original string. Built-in methods like `.strip()`, `.split()`, `.join()`, and `.lower()` power text parsing.',
        subtopics: ['Immutability', 'Negative Indexing & Slicing', 'split() & join()', 'String Methods'],
        syntaxBlock: `s[start:stop:step]  # s[::-1] reverses a string`,
        codeExample: `raw = "  Alice,Bob,Charlie  "\nnames = [n.upper() for n in raw.strip().split(",")]\nprint(" | ".join(names))\nprint("Reversed first:", names[0][::-1])`,
        expectedOutput: 'ALICE | BOB | CHARLIE\nReversed first: ECILA',
        stepByStep: [
          '`.strip()` removes leading and trailing whitespace.',
          '`.split(",")` breaks the string into a list of tokens.',
          '`" | ".join(names)` joins tokens in O(n) rather than quadratic `+=` string concatenation.',
        ],
        practicalExample:
          'Never build large strings in a loop with `res += chunk`; collect chunks in a list and call `"".join(chunks)` once.',
      },
      {
        slug: 'py-lists-comprehensions',
        title: '4.2 Lists & List Comprehensions',
        level: 'Beginner',
        explanationMd:
          'A `list` is a mutable, ordered dynamic array supporting O(1) amortized `.append()`, O(1) index access, and O(n) middle insertions/deletions. List comprehensions `[expr for x in iter if cond]` build transformed lists concisely and faster than manual `append` loops.',
        subtopics: ['Dynamic Array', 'append vs extend', 'Slicing', 'List Comprehensions'],
        syntaxBlock: `evens = [x * x for x in range(10) if x % 2 == 0]`,
        codeExample: `nums = [3, 1, 4]\nnums.append(1)\nnums.extend([5, 9])\nsquared_odds = [x ** 2 for x in nums if x % 2 == 1]\nprint("List:", nums)\nprint("Squared odds:", squared_odds)`,
        expectedOutput: 'List: [3, 1, 4, 1, 5, 9]\nSquared odds: [9, 1, 1, 25, 81]',
        stepByStep: [
          '`.append(1)` adds one element; `.extend([5, 9])` unpacks and appends multiple items.',
          'The comprehension filters odd numbers and squares them in one pass.',
          'Use `nums.sort()` for in-place sorting or `sorted(nums)` to keep the original intact.',
        ],
        practicalExample:
          'Shallow copy a list with `nums.copy()` or `nums[:]`; for nested 2D lists, use `copy.deepcopy()`.',
      },
      {
        slug: 'py-tuples',
        title: '4.3 Tuples, Packing & Unpacking',
        level: 'Beginner',
        explanationMd:
          'A `tuple` is an immutable, ordered sequence. Because tuples cannot be modified after creation, they consume less memory than lists and can serve as dictionary keys or set elements whenever all their items are hashable.',
        subtopics: ['Immutability', 'Single-Element Trailing Comma', 'Extended Unpacking (*rest)', 'Hashable Keys'],
        syntaxBlock: `single = (42,)  # comma required!\nhead, *mid, tail = [10, 20, 30, 40]`,
        codeExample: `coords = (20.2961, 85.8245)\nlat, lon = coords\nfirst, *rest = ("C", "Python", "SQL", "Go")\nvisited = {coords: "Bhubaneswar"}\nprint(f"Lat={lat}, First={first}, Rest={rest}, City={visited[coords]}")`,
        expectedOutput: "Lat=20.2961, First=C, Rest=['Python', 'SQL', 'Go'], City=Bhubaneswar",
        stepByStep: [
          'A 1-element tuple requires a trailing comma `(42,)`; `(42)` is just an `int`.',
          '`*rest` captures remaining unpacked elements as a list.',
          'Tuples of immutable elements are hashable and valid dict keys.',
        ],
        practicalExample:
          'Use `collections.namedtuple` or `@dataclass(frozen=True)` when tuple fields need readable names.',
      },
      {
        slug: 'py-sets',
        title: '4.4 Sets & Set Operations',
        level: 'Intermediate',
        explanationMd:
          'A `set` is an unordered collection of unique, hashable items backed by a hash table. Membership testing (`x in s`), insertion, and deletion run in O(1) average time, and sets natively support union (`|`), intersection (`&`), and difference (`-`).',
        subtopics: ['Deduplication', 'O(1) Membership', 'Union | Intersection & Difference -', 'frozenset'],
        syntaxBlock: `empty_set = set()  # {} creates an empty dict!`,
        codeExample: `req = {"SQL", "Python", "DSA"}\ncandidate = {"Python", "React", "DSA"}\nprint("Matched:", sorted(req & candidate))\nprint("Missing:", sorted(req - candidate))`,
        expectedOutput: "Matched: ['DSA', 'Python']\nMissing: ['SQL']",
        stepByStep: [
          '`req & candidate` computes the intersection in O(min(len(a), len(b))).',
          '`req - candidate` finds skills required but absent from the candidate set.',
          'Remember: `{}` creates an empty `dict`, so always use `set()` for an empty set.',
        ],
        practicalExample:
          'Deduplicate a list while preserving order with `list(dict.fromkeys(items))`.',
      },
      {
        slug: 'py-dicts',
        title: '4.5 Dictionaries & Dict Comprehensions',
        level: 'Intermediate',
        explanationMd:
          'A `dict` maps unique hashable keys to values in O(1) average time and preserves insertion order (guaranteed since Python 3.7). Safe lookups with `.get(key, default)` or `collections.Counter` prevent `KeyError` crashes.',
        subtopics: ['O(1) Hash Map', 'Insertion Order', '.get() & .items()', 'Dict Comprehensions'],
        syntaxBlock: `freq = {}\nfor ch in word:\n    freq[ch] = freq.get(ch, 0) + 1`,
        codeExample: `marks = {"OS": 88, "DBMS": 94, "CN": 79}\nhigh = {k: v for k, v in marks.items() if v >= 85}\nprint("High:", high, "| ML:", marks.get("ML", "N/A"))`,
        expectedOutput: "High: {'OS': 88, 'DBMS': 94} | ML: N/A",
        stepByStep: [
          '`.items()` yields `(key, value)` pairs without extra key lookups.',
          'Dict comprehension filters subjects scoring `>= 85`.',
          '`.get("ML", "N/A")` returns `"N/A"` instead of raising `KeyError`.',
        ],
        practicalExample:
          'Merge two dicts cleanly in Python 3.9+ using the union operator: `merged = defaults | overrides`.',
      },
    ],
  },
  {
    id: 'py-sec-5',
    title: '5. Object-Oriented Programming (OOP)',
    chapters: [
      {
        slug: 'py-classes-objects',
        title: '5.1 Classes, Objects, self & __init__',
        level: 'Intermediate',
        explanationMd:
          'A `class` is a blueprint for creating instances (objects). `__init__(self, ...)` initializes each new instance’s attributes, where `self` explicitly references the current object. Class attributes are shared across all instances, whereas instance attributes belong to each object.',
        subtopics: ['class & Instance', '__init__ Constructor', 'self Parameter', 'Class vs Instance Attrs'],
        syntaxBlock: `class Student:\n    university = "SOA"\n    def __init__(self, name):\n        self.name = name`,
        codeExample: `class Candidate:\n    platform = "CampusStack"\n    def __init__(self, name, branch):\n        self.name = name\n        self.branch = branch\n    def badge(self):\n        return f"{self.name} ({self.branch}) @ {self.platform}"\n\nc = Candidate("Rohan", "CSE")\nprint(c.badge())`,
        expectedOutput: 'Rohan (CSE) @ CampusStack',
        stepByStep: [
          '`Candidate("Rohan", "CSE")` allocates the object and passes it as `self` to `__init__`.',
          '`self.name` and `self.branch` are stored in the instance dictionary `c.__dict__`.',
          '`self.platform` resolves to the shared class attribute on `Candidate`.',
        ],
        practicalExample:
          'For data-heavy classes, `@dataclass` auto-generates `__init__`, `__repr__`, and `__eq__` without boilerplate.',
      },
      {
        slug: 'py-encapsulation-property',
        title: '5.2 Encapsulation, Name Mangling & @property',
        level: 'Intermediate',
        explanationMd:
          'Python signals internal attributes using a single underscore (`_score`) by convention, and applies name mangling (`__pin` -> `_ClassName__pin`) for double underscores to prevent accidental subclass collisions. `@property` exposes validated getters and setters cleanly.',
        subtopics: ['_protected Convention', '__private Name Mangling', '@property Getter/Setter'],
        syntaxBlock: `class Account:\n    @property\n    def balance(self):\n        return self._balance`,
        codeExample: `class Profile:\n    def __init__(self, cgpa):\n        self.cgpa = cgpa\n    @property\n    def cgpa(self):\n        return self._cgpa\n    @cgpa.setter\n    def cgpa(self, value):\n        if not (0.0 <= value <= 10.0):\n            raise ValueError("CGPA must be 0..10")\n        self._cgpa = value\n\np = Profile(8.9)\nprint("Validated CGPA:", p.cgpa)`,
        expectedOutput: 'Validated CGPA: 8.9',
        stepByStep: [
          'Assigning `self.cgpa = cgpa` inside `__init__` invokes the `@cgpa.setter` validator.',
          'Reading `p.cgpa` invokes the getter transparently.',
          'Invalid values raise `ValueError` immediately before corrupting object state.',
        ],
        practicalExample:
          'Start with plain public attributes; add `@property` later when validation or computed values are needed without breaking callers.',
      },
      {
        slug: 'py-inheritance-super',
        title: '5.3 Inheritance, super() & MRO',
        level: 'Intermediate',
        explanationMd:
          'Subclasses inherit attributes and methods from parent classes (`class Child(Parent):`). Python supports single and multiple inheritance, resolving method lookup order deterministically via C3 Linearization (`ClassName.mro()`). Always call `super()` to initialize parent classes cooperatively.',
        subtopics: ['Single & Multiple Inheritance', 'super()', 'C3 Method Resolution Order'],
        syntaxBlock: `class Sub(Base):\n    def __init__(self, x, y):\n        super().__init__(x)\n        self.y = y`,
        codeExample: `class User:\n    def __init__(self, name):\n        self.name = name\n\nclass Student(User):\n    def __init__(self, name, sem):\n        super().__init__(name)\n        self.sem = sem\n    def info(self):\n        return f"{self.name} - Sem {self.sem}"\n\ns = Student("Ananya", 5)\nprint(s.info(), "| MRO:", [c.__name__ for c in Student.mro()])`,
        expectedOutput: "Ananya - Sem 5 | MRO: ['Student', 'User', 'object']",
        stepByStep: [
          '`super().__init__(name)` delegates parent initialization without hardcoding `User`.',
          '`Student.mro()` shows the exact lookup chain: `Student -> User -> object`.',
          'All classes in Python 3 implicitly inherit from `object`.',
        ],
        practicalExample:
          'Prefer composition ("has-a") over deep inheritance hierarchies when sharing utility behaviors.',
      },
      {
        slug: 'py-polymorphism-dunder',
        title: '5.4 Polymorphism, Duck Typing & Dunder Methods',
        level: 'Intermediate',
        explanationMd:
          'Python embraces **Duck Typing**: if an object implements the expected methods, it works regardless of inheritance. Operator overloading and built-in integration (`len()`, `+`, `==`, `str()`) are powered by special dunder methods like `__len__`, `__add__`, and `__repr__`.',
        subtopics: ['Duck Typing', 'Method Overriding', '__repr__ & __str__', 'Operator Overloading'],
        syntaxBlock: `class Vector:\n    def __add__(self, other):\n        return Vector(self.x + other.x, self.y + other.y)`,
        codeExample: `class Money:\n    def __init__(self, amount):\n        self.amount = amount\n    def __add__(self, other):\n        return Money(self.amount + other.amount)\n    def __repr__(self):\n        return f"INR {self.amount}"\n\ntotal = Money(1200) + Money(800)\nprint("Package:", total)`,
        expectedOutput: 'Package: INR 2000',
        stepByStep: [
          'The `+` operator invokes `Money.__add__(self, other)`.',
          '`print()` formats the resulting `Money` object using `__repr__`.',
          'If `__str__` is omitted, Python falls back to `__repr__`.',
        ],
        practicalExample:
          'Implementing `__repr__` on every custom class makes debugging and logging dramatically clearer.',
      },
      {
        slug: 'py-abstraction-abc',
        title: '5.5 Abstraction with abc.ABC',
        level: 'Expert',
        explanationMd:
          'Python enforces interface contracts using Abstract Base Classes from the `abc` module. Any subclass of `ABC` that fails to override all `@abstractmethod` definitions raises `TypeError` upon instantiation.',
        subtopics: ['abc.ABC', '@abstractmethod', 'Interface Contracts'],
        syntaxBlock: `from abc import ABC, abstractmethod\nclass Storage(ABC):\n    @abstractmethod\n    def save(self, key, val): pass`,
        codeExample: `from abc import ABC, abstractmethod\n\nclass Notifier(ABC):\n    @abstractmethod\n    def send(self, msg: str) -> str:\n        pass\n\nclass EmailNotifier(Notifier):\n    def send(self, msg: str) -> str:\n        return f"Email sent: {msg}"\n\nprint(EmailNotifier().send("Interview at 10 AM"))`,
        expectedOutput: 'Email sent: Interview at 10 AM',
        stepByStep: [
          '`Notifier` cannot be instantiated directly because `send` is abstract.',
          '`EmailNotifier` implements `send`, satisfying the contract.',
          'For structural typing without inheritance, Python 3.8+ also offers `typing.Protocol`.',
        ],
        practicalExample:
          'Use `ABC` when building pluggable backends (e.g., swapping local disk storage for S3 storage).',
      },
    ],
  },
  {
    id: 'py-sec-6',
    title: '6. Exception Handling & File I/O',
    chapters: [
      {
        slug: 'py-exceptions',
        title: '6.1 Exception Handling: try, except, else, finally',
        level: 'Intermediate',
        explanationMd:
          'Exceptions separate error-handling logic from happy-path code. Catch specific exception types (`ValueError`, `ZeroDivisionError`) instead of bare `except:`. The `else` block runs only when no exception occurred, and `finally` always runs for cleanup.',
        subtopics: ['Specific except Clauses', 'else vs finally', 'raise & Custom Exceptions'],
        syntaxBlock: `try:\n    val = int(raw)\nexcept ValueError as err:\n    print("Invalid:", err)\nelse:\n    print("Parsed:", val)\nfinally:\n    print("Cleanup done")`,
        codeExample: `class InsufficientScoreError(Exception):\n    pass\n\ndef check_cutoff(cgpa, min_bar=7.5):\n    if cgpa < min_bar:\n        raise InsufficientScoreError(f"{cgpa} < {min_bar}")\n    return "Eligible"\n\ntry:\n    print(check_cutoff(7.1))\nexcept InsufficientScoreError as e:\n    print("Blocked:", e)\nfinally:\n    print("Audit complete")`,
        expectedOutput: 'Blocked: 7.1 < 7.5\nAudit complete',
        stepByStep: [
          'Custom exceptions inherit from `Exception` with descriptive names.',
          '`check_cutoff(7.1)` raises `InsufficientScoreError`, jumping straight to `except`.',
          '`finally` executes regardless of whether an exception was raised.',
        ],
        practicalExample:
          'Never write bare `except:`—it swallows `KeyboardInterrupt` and hides real bugs.',
      },
      {
        slug: 'py-file-handling',
        title: '6.2 File Handling Modes & Context Managers (with)',
        level: 'Intermediate',
        explanationMd:
          '`open(path, mode, encoding="utf-8")` opens text (`r`, `w`, `a`, `r+`) or binary (`rb`, `wb`) streams. Always wrap file operations in a `with` statement (context manager) so Python closes the file descriptor automatically even if an exception occurs.',
        subtopics: ['r / w / a / rb Modes', 'with Context Manager', 'read / readline / write'],
        syntaxBlock: `with open("notes.txt", "r", encoding="utf-8") as f:\n    for line in f:\n        process(line)`,
        codeExample: `import io\n\n# Simulating a file stream with StringIO\nbuf = io.StringIO("SQL\\nPython\\nDocker\\n")\nlines = [line.strip() for line in buf]\nprint("Read lines:", lines)`,
        expectedOutput: "Read lines: ['SQL', 'Python', 'Docker']",
        stepByStep: [
          'Iterating `for line in f:` streams a file line-by-line in O(1) memory.',
          '`w` overwrites/creates a file; `a` appends to the end; `r+` allows read & write.',
          'Always specify `encoding="utf-8"` for cross-platform consistency.',
        ],
        practicalExample:
          'Using `.read()` on a 5GB file loads all 5GB into RAM; iterating `for line in f:` avoids out-of-memory crashes.',
      },
      {
        slug: 'py-os-pathlib-json',
        title: '6.3 Paths, JSON & CSV Processing',
        level: 'Intermediate',
        explanationMd:
          'Modern Python uses `pathlib.Path` for OS-independent filesystem paths (`/`, `.exists()`, `.read_text()`), `json` for API/config serialization (`dumps`/`loads`), and `csv.DictReader` for structured tabular text.',
        subtopics: ['pathlib.Path', 'json.dumps / loads', 'csv.DictReader'],
        syntaxBlock: `from pathlib import Path\np = Path("data") / "students.json"`,
        codeExample: `import json\n\nrecord = {"name": "Aarav", "skills": ["Python", "SQL"], "cgpa": 8.42}\npayload = json.dumps(record)\nrestored = json.loads(payload)\nprint("JSON:", payload)\nprint("Restored skills:", restored["skills"])`,
        expectedOutput: 'JSON: {"name": "Aarav", "skills": ["Python", "SQL"], "cgpa": 8.42}\nRestored skills: [\'Python\', \'SQL\']',
        stepByStep: [
          '`json.dumps()` serializes a Python dict to a JSON string.',
          '`json.loads()` parses a JSON string back into native Python objects.',
          '`Path("a") / "b.txt"` works seamlessly on Windows and Linux.',
        ],
        practicalExample:
          'Prefer `json` over `pickle` for external data exchange—`pickle` can execute arbitrary code when loading untrusted bytes.',
      },
    ],
  },
  {
    id: 'py-sec-7',
    title: '7. Modules, Packages & Standard Library',
    chapters: [
      {
        slug: 'py-modules-packages',
        title: '7.1 Modules, Packages, __name__ & Virtual Envs',
        level: 'Intermediate',
        explanationMd:
          'Every `.py` file is a module; a folder of modules is a package. Guard runnable script entrypoints with `if __name__ == "__main__":` so importing the module in tests does not trigger side effects. Always isolate project dependencies inside a virtual environment (`python -m venv .venv`).',
        subtopics: ['import & from ... import', '__name__ == "__main__"', 'venv & pip'],
        syntaxBlock: `python -m venv .venv\npip install -r requirements.txt`,
        codeExample: `def add(a, b):\n    return a + b\n\n# Only runs when executed directly, not when imported\nif __name__ == "__main__":\n    print("Module name:", __name__, "| 3+4 =", add(3, 4))`,
        expectedOutput: 'Module name: __main__ | 3+4 = 7',
        stepByStep: [
          'When run directly, `__name__` is `"__main__"`.',
          'When imported by another file, `__name__` equals the module filename.',
          'Virtual environments prevent version conflicts across projects.',
        ],
        practicalExample:
          'Avoid `from module import *`—explicit imports keep namespaces clean and readable.',
      },
      {
        slug: 'py-stdlib-powertools',
        title: '7.2 Standard Library Powertools (collections, heapq, re)',
        level: 'Expert',
        explanationMd:
          'Python’s "batteries-included" standard library solves most interview and backend tasks without external packages: `collections.Counter` & `deque`, `heapq` (min-heap), `itertools`, `datetime`, and `re` (regular expressions).',
        subtopics: ['Counter & deque', 'heapq Priority Queue', 'itertools', 're Regex'],
        syntaxBlock: `from collections import Counter, deque\nimport heapq, re`,
        codeExample: `from collections import Counter, deque\nimport heapq\n\ncounts = Counter("campusstack")\nq = deque(["t1", "t2"])\nq.append("t3")\nfirst = q.popleft()\nnums = [9, 2, 7, 4]\nheapq.heapify(nums)\nprint("Top 2 chars:", counts.most_common(2), "| Popped:", first, "| Min:", heapq.heappop(nums))`,
        expectedOutput: "Top 2 chars: [('a', 2), ('c', 2)] | Popped: t1 | Min: 2",
        stepByStep: [
          '`Counter` counts frequencies in O(n) and `.most_common(k)` returns top-k items.',
          '`deque.popleft()` pops from the front in O(1), unlike `list.pop(0)` which is O(n).',
          '`heapq` turns a list into a min-heap in O(n) time.',
        ],
        practicalExample:
          'For a Max-Heap with `heapq`, push negated values `-x` and negate again when popping.',
      },
    ],
  },
];
