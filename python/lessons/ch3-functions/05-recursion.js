window.LESSONS.push({
  id: 'recursion',
  title: 'Recursion',
  summary: 'Functions that call themselves: base cases, the call stack, recursion on lists and trees, memoization, and when to use a loop instead.',
  sections: [
    {
      heading: 'A function that calls itself',
      html: `
        <p>A <b>recursive</b> function solves a problem by calling itself on a <b>smaller</b> version of the same problem. Every recursive function needs two parts:</p>
        <ol>
          <li>A <b>base case</b>: a problem so small the answer is obvious, which stops the recursion.</li>
          <li>A <b>recursive case</b>: shrink the problem and call yourself.</li>
        </ol>
        <p>Example: 5! (5 factorial) = 5 &times; 4 &times; 3 &times; 2 &times; 1. Notice 5! = 5 &times; 4!, and 1! = 1.</p>`,
      examples: [
        {
          code: py`def factorial(n):
    if n <= 1:            # base case
        return 1
    return n * factorial(n - 1)   # recursive case: a smaller problem

print(factorial(5))
print(factorial(20))`
        }
      ]
    },
    {
      heading: 'The call stack',
      html: `
        <p>Each call gets its own <b>frame</b> holding its local variables, stacked on top of the caller. The calls pile up until a base case returns, then the stack <b>unwinds</b>: each frame finishes its multiplication with the answer from the frame above.</p>
        <p>Python allows about 1000 frames deep. Too deep (or a missing base case) gives a <code>RecursionError</code>.</p>`,
      examples: [
        {
          code: py`def countdown(n, depth=0):
    print("  " * depth + f"countdown({n})")
    if n == 0:
        print("  " * depth + "base case!")
        return
    countdown(n - 1, depth + 1)
    print("  " * depth + f"back in countdown({n})")

countdown(3)`
        },
        {
          caption: 'No base case: Python stops it with a RecursionError.',
          code: py`def forever(n):
    return forever(n + 1)

forever(0)`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Recursion on lists and strings',
      html: `
        <p>Many problems split naturally into "the first item" and "the rest". The base case is usually the empty list or string.</p>`,
      examples: [
        {
          code: py`def total(items):
    if not items:
        return 0
    return items[0] + total(items[1:])

def reverse(text):
    if len(text) <= 1:
        return text
    return reverse(text[1:]) + text[0]

print(total([4, 7, 1]))
print(reverse("recursion"))`
        }
      ]
    },
    {
      heading: 'Trees and nested data',
      html: `
        <p>Recursion really shines on data that contains smaller copies of itself: folders inside folders, comments with replies, nested lists, JSON. A loop struggles with unknown depth; recursion handles it naturally.</p>`,
      examples: [
        {
          code: py`def flatten(nested):
    result = []
    for item in nested:
        if isinstance(item, list):
            result.extend(flatten(item))   # recurse into sub-lists
        else:
            result.append(item)
    return result

print(flatten([1, [2, [3, [4, 5]], 6], [[7]]]))

folder = {"name": "root", "size": 0, "children": [
    {"name": "a.txt", "size": 120, "children": []},
    {"name": "pics", "size": 0, "children": [
        {"name": "cat.png", "size": 900, "children": []}]}]}

def du(node):
    return node["size"] + sum(du(c) for c in node["children"])
print(du(folder), "bytes")`
        }
      ]
    },
    {
      heading: 'Memoization: remember answers',
      html: `
        <p>The Fibonacci numbers go 0, 1, 1, 2, 3, 5, 8, 13... where each is the sum of the previous two. The obvious recursive version is <b>very slow</b>: <code>fib(30)</code> makes over a million calls, because it computes the same values again and again (see the 3D call tree below).</p>
        <p><b>Memoization</b> stores each answer the first time, and reuses it. <code>functools.lru_cache</code> (or <code>cache</code>) does it with one line.</p>`,
      examples: [
        {
          code: py`calls = 0
def slow_fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return slow_fib(n - 1) + slow_fib(n - 2)

print(slow_fib(20), "took", calls, "calls")

from functools import cache

@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(100))
print(fib.cache_info())`
        }
      ],
      tip: 'The <code>@cache</code> line is a <b>decorator</b>: it wraps the function with extra behaviour. Lesson 6.2 shows how they work.'
    },
    {
      heading: 'Recursion or a loop?',
      html: `
        <ul>
          <li>Use <b>recursion</b> for tree-shaped or nested problems, divide-and-conquer (like merge sort), and when it makes the code much clearer.</li>
          <li>Use a <b>loop</b> for simple repetition over a sequence. Python has no "tail call" optimisation, so deep linear recursion (thousands of levels) fails where a loop would not.</li>
        </ul>`,
      examples: [
        {
          caption: 'Binary search, recursive: split the sorted list in half each time.',
          code: py`def search(items, target, lo=0, hi=None):
    if hi is None:
        hi = len(items) - 1
    if lo > hi:
        return -1                       # not found
    mid = (lo + hi) // 2
    if items[mid] == target:
        return mid
    if items[mid] < target:
        return search(items, target, mid + 1, hi)
    return search(items, target, lo, mid - 1)

data = list(range(0, 100, 3))
print(search(data, 42), search(data, 43))`
        }
      ]
    }
  ],
  mistakes: [
    'No base case, or a base case that is never reached: RecursionError.',
    'Not making the problem smaller in the recursive call.',
    'Forgetting to <code>return</code> the recursive result: <code>factorial(n - 1)</code> on its own throws the answer away.',
    'Using plain recursion for something with overlapping sub-problems (like Fibonacci) without memoization.'
  ],
  recap: [
    'Recursion = base case + a call on a smaller problem.',
    'Each call gets a frame on the call stack; base cases make it unwind.',
    'Great for nested and tree-shaped data.',
    '<code>@cache</code> / <code>@lru_cache</code> memoize repeated sub-problems.',
    'Python limits depth (about 1000); use loops for long linear repetition.'
  ],
  exercises: [
    {
      id: 'rec-power',
      title: 'Power, recursively',
      instructions: `<p>Write <code>power(base, exp)</code> recursively (no <code>**</code> and no loops). <code>exp</code> is a whole number, 0 or more. Base case: anything to the power 0 is 1.</p>`,
      starter: py`def power(base, exp):
    pass`,
      hint: 'if exp == 0: return 1. Otherwise return base * power(base, exp - 1).',
      solution: py`def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)`,
      tests: py`
test('2 ** 10', lambda: assert_equal(power(2, 10), 1024))
test('5 ** 0', lambda: assert_equal(power(5, 0), 1))
test('3 ** 3', lambda: assert_equal(power(3, 3), 27))
test('is recursive, no loops, no **', lambda: assert_true(source.count("power(") >= 2 and not uses("For") and not uses("While") and "**" not in source, "Call power() inside itself; no loops or **."))
`
    },
    {
      id: 'rec-digits',
      title: 'Sum of digits',
      instructions: `<p>Write <code>digit_sum(n)</code> recursively: the sum of the digits of a non-negative whole number. <code>digit_sum(4096)</code> is 19. Use <code>%</code> and <code>//</code>.</p>`,
      starter: py`def digit_sum(n):
    pass`,
      hint: 'if n < 10: return n. Otherwise return n % 10 + digit_sum(n // 10).',
      solution: py`def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)`,
      tests: py`
test('4096', lambda: assert_equal(digit_sum(4096), 19))
test('7', lambda: assert_equal(digit_sum(7), 7))
test('0', lambda: assert_equal(digit_sum(0), 0))
test('recursive', lambda: assert_true(source.count("digit_sum(") >= 2, "Call digit_sum() inside itself."))
`
    },
    {
      id: 'rec-depth',
      title: 'How deep?',
      instructions: `<p>Write <code>depth(nested)</code>: how deeply lists are nested. A list with no lists inside has depth 1; <code>[1, [2, [3]]]</code> has depth 3; a non-list has depth 0.</p>`,
      starter: py`def depth(nested):
    pass`,
      hint: 'if not isinstance(nested, list): return 0. return 1 + max((depth(x) for x in nested), default=0)',
      solution: py`def depth(nested):
    if not isinstance(nested, list):
        return 0
    return 1 + max((depth(x) for x in nested), default=0)`,
      tests: py`
test('[1, [2, [3]]]', lambda: assert_equal(depth([1, [2, [3]]]), 3))
test('[1, 2]', lambda: assert_equal(depth([1, 2]), 1))
test('[]', lambda: assert_equal(depth([]), 1))
test('5', lambda: assert_equal(depth(5), 0))
test('[[], [[[]]]]', lambda: assert_equal(depth([[], [[[]]]]), 4))
`
    },
    {
      id: 'rec-climb',
      title: 'Climbing stairs (with memo)',
      instructions: `<p>You climb a staircase taking 1 or 2 steps at a time. <code>ways(n)</code> is how many different ways there are to reach step <code>n</code>: <code>ways(1)</code> = 1, <code>ways(2)</code> = 2, and <code>ways(n) = ways(n-1) + ways(n-2)</code>. Write it recursively and make it fast enough for <code>ways(80)</code> using <code>@cache</code>.</p>`,
      starter: py`def ways(n):
    if n <= 2:
        return n
    return ways(n - 1) + ways(n - 2)`,
      hint: 'from functools import cache, then put @cache on the line above def ways(n).',
      solution: py`from functools import cache

@cache
def ways(n):
    if n <= 2:
        return n
    return ways(n - 1) + ways(n - 2)`,
      tests: py`
test('ways(4)', lambda: assert_equal(ways(4), 5))
test('ways(10)', lambda: assert_equal(ways(10), 89))
def fast():
    # without memoization ways(80) would run for days, so check for the cache first
    assert_true(hasattr(ways, "cache_info"), "Add @cache above def ways(n) so ways(80) finishes quickly.")
    assert_equal(ways(80), 37889062373143906)
test('ways(80) is fast', fast)
`
    }
  ],
  quiz: [
    { q: 'What are the two parts every recursive function needs?', options: ['A loop and a counter', 'A base case and a recursive case', 'A class and a method', 'A try and an except'], answer: 1, explain: 'The base case stops it; the recursive case shrinks the problem.' },
    { q: 'What happens with no base case?', options: ['It returns None', 'It loops forever, silently', 'RecursionError', 'SyntaxError'], answer: 2, explain: 'Python stops after about 1000 nested calls with a RecursionError.' },
    { q: 'What does <code>f(3)</code> return?<pre>def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)</pre>', options: ['3', '6', '0', '9'], answer: 1, explain: '3 + 2 + 1 + 0 = 6.' },
    { q: 'Why is naive recursive Fibonacci slow?', options: ['Recursion is always slow', 'It recomputes the same values many times', 'Python cannot add big numbers', 'It uses floats'], answer: 1, explain: 'The call tree repeats the same sub-problems over and over; memoization fixes it.' },
    { q: 'What does <code>@cache</code> do?', options: ['Saves the file', 'Remembers results for arguments already seen', 'Makes the function run in parallel', 'Limits recursion depth'], answer: 1, explain: 'It stores return values by arguments and reuses them.' }
  ],
  project: {
    id: 'rec-files',
    title: 'Project: Folder explorer',
    instructions: `<p>A file system is a tree. Here a folder is a dict <code>{"name": ..., "children": [...]}</code> and a file is a dict <code>{"name": ..., "size": bytes}</code> (no <code>"children"</code> key). Write these <b>recursive</b> functions:</p>
      <ul>
        <li><code>total_size(node)</code>: the size of a file, or the total of everything inside a folder.</li>
        <li><code>count_files(node)</code>: how many files (not folders) are in the tree.</li>
        <li><code>find(node, ext, path="")</code>: a list of the full paths of files whose name ends with <code>ext</code>, like <code>"root/pics/cat.png"</code>, in tree order.</li>
        <li><code>tree(node, indent=0)</code>: a list of lines that draws the tree, two spaces per level, folders ending with <code>/</code>: <code>["root/", "  a.txt (120)", "  pics/", "    cat.png (900)"]</code>.</li>
      </ul>`,
    starter: py`def total_size(node):
    pass

def count_files(node):
    pass

def find(node, ext, path=""):
    pass

def tree(node, indent=0):
    pass`,
    hint: 'is_folder = "children" in node. For a folder, combine the results of calling the same function on each child. find: full = path + node["name"]; for children pass full + "/".',
    solution: py`def total_size(node):
    if "children" not in node:
        return node["size"]
    return sum(total_size(c) for c in node["children"])

def count_files(node):
    if "children" not in node:
        return 1
    return sum(count_files(c) for c in node["children"])

def find(node, ext, path=""):
    full = path + node["name"]
    if "children" not in node:
        return [full] if node["name"].endswith(ext) else []
    found = []
    for c in node["children"]:
        found.extend(find(c, ext, full + "/"))
    return found

def tree(node, indent=0):
    pad = "  " * indent
    if "children" not in node:
        return [f"{pad}{node['name']} ({node['size']})"]
    lines = [f"{pad}{node['name']}/"]
    for c in node["children"]:
        lines.extend(tree(c, indent + 1))
    return lines`,
    tests: py`
root = {"name": "root", "children": [
    {"name": "a.txt", "size": 120},
    {"name": "pics", "children": [
        {"name": "cat.png", "size": 900},
        {"name": "old", "children": [{"name": "dog.png", "size": 400}, {"name": "notes.txt", "size": 30}]}]},
    {"name": "empty", "children": []}]}
test('total_size', lambda: assert_equal(total_size(root), 1450))
test('total_size of a file', lambda: assert_equal(total_size({"name": "x", "size": 5}), 5))
test('count_files', lambda: assert_equal(count_files(root), 4))
test('find .png', lambda: assert_equal(find(root, ".png"), ["root/pics/cat.png", "root/pics/old/dog.png"]))
test('find .txt', lambda: assert_equal(find(root, ".txt"), ["root/a.txt", "root/pics/old/notes.txt"]))
test('tree', lambda: assert_equal(tree(root), ["root/", "  a.txt (120)", "  pics/", "    cat.png (900)", "    old/", "      dog.png (400)", "      notes.txt (30)", "  empty/"]))
`,
    stretch: ['Add <code>largest_file(node)</code> returning <code>(path, size)</code>.', 'Draw the tree with ├── and └── like the real <code>tree</code> command.']
  }
});
