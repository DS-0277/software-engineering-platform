window.LESSONS.push({
  id: 'performance',
  title: 'Performance and Big-O',
  summary: 'Make code fast where it matters: measure with timeit and cProfile, think in Big-O, pick the right data structure, use built-ins and generators, cache results, and avoid common slow patterns.',
  sections: [
    {
      heading: 'Measure first',
      html: `
        <p>"Premature optimisation is the root of all evil" (Donald Knuth). Write clear code first, then <b>measure</b> to find the slow part; it is rarely where you guess. <code>timeit</code> runs a snippet many times and reports the time, which smooths out noise.</p>`,
      examples: [
        {
          code: py`import timeit

setup = "data = list(range(1000))"
loop = '''
total = 0
for x in data:
    total += x
'''
print(f"for loop:  {timeit.timeit(loop, setup, number=2000):.4f}s")
print(f"sum():     {timeit.timeit('sum(data)', setup, number=2000):.4f}s")
print(f"comprehension: {timeit.timeit('[x * 2 for x in data]', setup, number=2000):.4f}s")
print(f"map+lambda:    {timeit.timeit('list(map(lambda x: x * 2, data))', setup, number=2000):.4f}s")`
        }
      ],
      tip: 'Timings depend on the machine; this course runs Python inside your browser, which is slower than normal Python. Compare numbers with each other, not with other computers.'
    },
    {
      heading: 'Big-O: how time grows',
      html: `
        <p><b>Big-O notation</b> describes how the work grows as the input size <i>n</i> grows, ignoring constant factors:</p>
        <table class="tbl">
          <tr><th>Big-O</th><th>Name</th><th>Example</th></tr>
          <tr><td>O(1)</td><td>constant</td><td>dict lookup, list index, <code>append</code></td></tr>
          <tr><td>O(log n)</td><td>logarithmic</td><td>binary search (<code>bisect</code>)</td></tr>
          <tr><td>O(n)</td><td>linear</td><td>loop over a list, <code>x in list</code>, <code>sum</code></td></tr>
          <tr><td>O(n log n)</td><td>"n log n"</td><td><code>sorted()</code></td></tr>
          <tr><td>O(n²)</td><td>quadratic</td><td>a loop inside a loop over the same data</td></tr>
          <tr><td>O(2ⁿ)</td><td>exponential</td><td>naive recursive Fibonacci</td></tr>
        </table>
        <p>With n = 1,000,000, an O(n) algorithm does about a million steps; an O(n²) one does a <b>trillion</b>. The chart below lets you compare the curves.</p>`,
      examples: [
        {
          caption: 'Counting steps instead of seconds shows the growth clearly.',
          code: py`def has_duplicate_slow(items):          # O(n²): compare every pair
    steps = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            steps += 1
            if items[i] == items[j]:
                return True, steps
    return False, steps

def has_duplicate_fast(items):          # O(n): remember what we've seen
    steps, seen = 0, set()
    for x in items:
        steps += 1
        if x in seen:
            return True, steps
        seen.add(x)
    return False, steps

for n in [10, 100, 1000]:
    data = list(range(n))               # no duplicates: the worst case
    print(f"n={n:>5}: slow {has_duplicate_slow(data)[1]:>7} steps, fast {has_duplicate_fast(data)[1]:>5} steps")`
        }
      ]
    },
    {
      heading: 'The right data structure',
      html: `
        <p>The biggest speed-ups usually come from choosing a better data structure:</p>
        <ul>
          <li><code>x in a_set</code> / <code>key in a_dict</code> are O(1); <code>x in a_list</code> is O(n).</li>
          <li><code>deque.popleft()</code> is O(1); <code>list.pop(0)</code> is O(n).</li>
          <li><code>heapq</code> gets the smallest item in O(log n) for priority queues.</li>
          <li><code>bisect</code> searches a sorted list in O(log n).</li>
        </ul>`,
      examples: [
        {
          code: py`import timeit

setup = "items = list(range(20000)); as_set = set(items)"
print(f"in list: {timeit.timeit('19999 in items', setup, number=300):.4f}s")
print(f"in set:  {timeit.timeit('19999 in as_set', setup, number=300):.4f}s")

import bisect, heapq
scores = sorted([88, 42, 97, 63, 71, 55])
print(bisect.bisect_left(scores, 70), "scores are below 70")
tasks = [(3, "write"), (1, "urgent bug"), (2, "review")]
heapq.heapify(tasks)
print([heapq.heappop(tasks)[1] for _ in range(3)])`
        }
      ]
    },
    {
      heading: 'Profiling: where does the time go?',
      html: `
        <p>For a whole program, <code>cProfile</code> counts how many times each function is called and how long it takes. Look for the functions with the largest <b>cumulative</b> time, and for functions called far more often than you expected.</p>`,
      examples: [
        {
          code: py`import cProfile, pstats, io

def slow_fib(n):
    return n if n < 2 else slow_fib(n - 1) + slow_fib(n - 2)

def report():
    return [slow_fib(n) for n in range(18)]

profiler = cProfile.Profile()
profiler.enable()
report()
profiler.disable()

out = io.StringIO()
pstats.Stats(profiler, stream=out).sort_stats("cumulative").print_stats(4)
print("\n".join(line for line in out.getvalue().splitlines() if line.strip())[:900])`
        }
      ]
    },
    {
      heading: 'Everyday speed tips',
      html: `
        <ul>
          <li>Use built-ins (<code>sum</code>, <code>min</code>, <code>sorted</code>, <code>any</code>, <code>"".join</code>): they run in fast C code.</li>
          <li>Build strings with <code>"".join(parts)</code>, not <code>+=</code> in a loop.</li>
          <li>Comprehensions are faster than <code>append</code> loops.</li>
          <li>Move work that does not change out of loops.</li>
          <li>Cache repeated expensive calls with <code>@functools.cache</code>.</li>
          <li>Use generators to avoid building huge lists you only loop over once.</li>
          <li>For heavy number crunching, libraries like <b>NumPy</b> do the loops in C and can be 100&times; faster.</li>
        </ul>`,
      examples: [
        {
          code: py`import timeit

setup = "words = ['word'] * 5000"
plus = '''
s = ""
for w in words:
    s += w + " "
'''
print(f"+= in a loop: {timeit.timeit(plus, setup, number=200):.4f}s")
print(f"' '.join:     {timeit.timeit('\" \".join(words)', setup, number=200):.4f}s")

setup2 = "import math; nums = list(range(3000))"
inside = "[x * math.sqrt(2) for x in nums]"
hoisted = "r = math.sqrt(2); [x * r for x in nums]"
print(f"recompute:    {timeit.timeit(inside, setup2, number=200):.4f}s")
print(f"hoisted:      {timeit.timeit(hoisted, setup2, number=200):.4f}s")`
        }
      ]
    }
  ],
  mistakes: [
    'Optimising before measuring, and making code harder to read for no real gain.',
    'Checking <code>x in big_list</code> inside a loop (O(n²) overall) instead of using a set.',
    'Building strings with <code>+=</code> in long loops.',
    'Sorting inside a loop when sorting once outside would do.',
    'Forgetting that recursion without memoization can be exponential.'
  ],
  recap: [
    'Measure with <code>timeit</code> and <code>cProfile</code> before optimising.',
    'Big-O: O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²) &lt; O(2ⁿ).',
    'Sets and dicts give O(1) membership; deque, heapq and bisect have their own strengths.',
    'Built-ins, join, comprehensions and caching are easy wins.',
    'The best optimisation is usually a better algorithm.'
  ],
  exercises: [
    {
      id: 'perf-common',
      title: 'Common elements, fast',
      instructions: `<p><code>common(a, b)</code> returns the items of <code>a</code> that are also in <code>b</code>, in <code>a</code>'s order. The starter is O(n&times;m) because <code>x in b</code> scans a list. Make it fast by converting <code>b</code> to a set <b>once</b>. The test uses lists of 20,000 items.</p>`,
      starter: py`def common(a, b):
    return [x for x in a if x in b]`,
      hint: 'lookup = set(b), then [x for x in a if x in lookup].',
      solution: py`def common(a, b):
    lookup = set(b)
    return [x for x in a if x in lookup]`,
      tests: py`
test('small', lambda: assert_equal(common([1, 2, 3, 4], [4, 2, 9]), [2, 4]))
def big():
    a = list(range(0, 40000, 2))
    b = list(range(0, 40000, 3))
    assert_true("set(" in source, "Convert b to a set once.")
    assert_equal(len(common(a, b)), 6667)
test('20,000 items quickly', big)
`
    },
    {
      id: 'perf-join',
      title: 'Build a big string',
      instructions: `<p>Write <code>csv_line(values)</code> that turns a list of numbers into one comma-separated string, like <code>"1,2,3"</code>, using <code>",".join</code> and a generator expression (no <code>+=</code>).</p>`,
      starter: py`def csv_line(values):
    s = ""
    for v in values:
        s += str(v) + ","
    return s[:-1]`,
      hint: 'return ",".join(str(v) for v in values)',
      solution: py`def csv_line(values):
    return ",".join(str(v) for v in values)`,
      tests: py`
test('values', lambda: assert_equal(csv_line([1, 2.5, 3]), "1,2.5,3"))
test('empty', lambda: assert_equal(csv_line([]), ""))
test('uses join, no +=', lambda: assert_true(".join(" in source and "+=" not in source))
`
    },
    {
      id: 'perf-two-sum',
      title: 'Two-sum in O(n)',
      instructions: `<p>Write <code>two_sum(nums, target)</code> returning the indexes <code>(i, j)</code>, i &lt; j, of the first pair (by j) that adds up to <code>target</code>, or <code>None</code>. Do it in <b>one pass</b> with a dict that remembers the index of each number seen so far (no nested loops). The test uses 50,000 numbers.</p>`,
      starter: py`def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return (i, j)
    return None`,
      hint: 'seen = {}; for j, x in enumerate(nums): if target - x in seen: return (seen[target - x], j); seen.setdefault(x, j)',
      solution: py`def two_sum(nums, target):
    seen = {}
    for j, x in enumerate(nums):
        if target - x in seen:
            return (seen[target - x], j)
        seen.setdefault(x, j)
    return None`,
      tests: py`
test('example', lambda: assert_equal(two_sum([2, 7, 11, 15], 9), (0, 1)))
test('later pair', lambda: assert_equal(two_sum([3, 2, 4], 6), (1, 2)))
test('none', lambda: assert_equal(two_sum([1, 2], 10), None))
def big():
    assert_true(not uses("For") or source.count("for ") == 1, "Use one loop and a dict.")
    nums = list(range(50000))
    assert_equal(two_sum(nums, 99997), (49998, 49999))
test('50,000 numbers', big)
`
    },
    {
      id: 'perf-topk',
      title: 'Top 3 with heapq',
      instructions: `<p>Write <code>top3(scores)</code> returning the three highest <code>(name, score)</code> pairs from a dict, highest first, using <code>heapq.nlargest</code> instead of sorting everything.</p>`,
      starter: py`import heapq

def top3(scores):
    pass

print(top3({"ann": 81, "bo": 95, "cy": 67, "di": 88, "ed": 90}))`,
      hint: 'heapq.nlargest(3, scores.items(), key=lambda kv: kv[1])',
      solution: py`import heapq

def top3(scores):
    return heapq.nlargest(3, scores.items(), key=lambda kv: kv[1])

print(top3({"ann": 81, "bo": 95, "cy": 67, "di": 88, "ed": 90}))`,
      tests: py`
test('top 3', lambda: assert_equal(top3({"ann": 81, "bo": 95, "cy": 67, "di": 88, "ed": 90}), [("bo", 95), ("ed", 90), ("di", 88)]))
test('fewer than 3', lambda: assert_equal(top3({"x": 1}), [("x", 1)]))
test('uses nlargest', lambda: assert_true(calls("nlargest")))
`
    }
  ],
  quiz: [
    { q: 'What is the Big-O of looking up a key in a dict?', options: ['O(n)', 'O(1) on average', 'O(log n)', 'O(n²)'], answer: 1, explain: 'Hashing jumps straight to the slot.' },
    { q: 'A loop inside a loop over the same n items is usually...', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], answer: 1, explain: 'n times n steps.' },
    { q: 'What should you do before optimising?', options: ['Rewrite in C', 'Measure to find the real bottleneck', 'Remove comments', 'Use more classes'], answer: 1, explain: 'Profile first; the slow part is often a surprise.' },
    { q: 'Fastest way to build a long string from many pieces?', options: ['+= in a loop', '"".join(pieces)', 'str.format repeatedly', 'print'], answer: 1, explain: 'join builds the result once.' },
    { q: 'What does <code>sorted()</code> cost?', options: ['O(1)', 'O(n)', 'O(n log n)', 'O(2ⁿ)'], answer: 2, explain: 'Comparison sorting is O(n log n).' },
    { q: 'Which tool shows how often each function was called?', options: ['timeit', 'cProfile', 'doctest', 'pdb'], answer: 1, explain: 'cProfile records calls and times per function.' }
  ],
  project: {
    id: 'perf-optimize',
    title: 'Project: Speed up a slow report',
    instructions: `<p>The function <code>slow_report</code> below is correct but much too slow for big inputs. Write <code>fast_report(orders, customers)</code> that returns <b>exactly the same result</b> but runs in roughly linear time. It must handle 30,000 orders quickly.</p>
      <p><code>orders</code> is a list of <code>(customer_id, amount)</code>; <code>customers</code> is a list of <code>(customer_id, name)</code>. The result is a list of <code>(name, total, order_count)</code> for customers with at least one order, sorted by total (highest first), then name.</p>
      <p>Find the three slow spots in <code>slow_report</code>: the repeated linear search, the list used as a "seen" check, and the repeated full scans.</p>`,
    starter: py`def slow_report(orders, customers):
    seen = []
    for cid, _ in orders:
        if cid not in seen:
            seen.append(cid)
    rows = []
    for cid in seen:
        name = [n for c, n in customers if c == cid][0]
        total = sum(a for c, a in orders if c == cid)
        count = len([1 for c, _ in orders if c == cid])
        rows.append((name, round(total, 2), count))
    return sorted(rows, key=lambda r: (-r[1], r[0]))

def fast_report(orders, customers):
    pass`,
    hint: 'names = dict(customers). One pass over orders filling totals[cid] += amount and counts[cid] += 1 (defaultdicts). Then build rows from those dicts and sort once.',
    solution: py`from collections import defaultdict

def slow_report(orders, customers):
    seen = []
    for cid, _ in orders:
        if cid not in seen:
            seen.append(cid)
    rows = []
    for cid in seen:
        name = [n for c, n in customers if c == cid][0]
        total = sum(a for c, a in orders if c == cid)
        count = len([1 for c, _ in orders if c == cid])
        rows.append((name, round(total, 2), count))
    return sorted(rows, key=lambda r: (-r[1], r[0]))

def fast_report(orders, customers):
    names = dict(customers)
    totals = defaultdict(float)
    counts = defaultdict(int)
    for cid, amount in orders:
        totals[cid] += amount
        counts[cid] += 1
    rows = [(names[cid], round(totals[cid], 2), counts[cid]) for cid in totals]
    return sorted(rows, key=lambda r: (-r[1], r[0]))`,
    tests: py`
import random
random.seed(42)
small_c = [(i, f"cust{i:03}") for i in range(50)]
small_o = [(random.randrange(40), round(random.uniform(1, 100), 2)) for _ in range(400)]
test('same result as slow_report', lambda: assert_equal(fast_report(small_o, small_c), slow_report(small_o, small_c)))
test('tiny example', lambda: assert_equal(fast_report([(1, 5.0), (2, 7.5), (1, 2.5)], [(1, "Ann"), (2, "Bo"), (3, "Cy")]), [("Ann", 7.5, 2), ("Bo", 7.5, 1)]))
def big():
    cs = [(i, f"c{i}") for i in range(5000)]
    os_ = [(random.randrange(5000), 1.0) for _ in range(30000)]
    r = fast_report(os_, cs)
    assert_equal(sum(row[2] for row in r), 30000)
test('30,000 orders quickly', big)
`,
    stretch: ['Use <code>timeit</code> to measure both versions at n = 2,000.', 'Add the average order value per customer without a second pass.']
  }
});
