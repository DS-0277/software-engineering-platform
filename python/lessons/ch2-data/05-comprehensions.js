window.LESSONS.push({
  id: 'comprehensions',
  title: 'Comprehensions',
  summary: 'Build lists, dicts and sets in one readable line: transform, filter, nest, and know when a plain loop is better.',
  sections: [
    {
      heading: 'A loop in one line',
      html: `
        <p>A <b>list comprehension</b> builds a new list from an existing collection:</p>
        <pre>[expression for item in collection]</pre>
        <p>It does exactly what the "empty list + loop + append" pattern does, in one line. Read it as: "give me <i>expression</i>, for each <i>item</i> in <i>collection</i>".</p>`,
      examples: [
        {
          code: py`nums = [1, 2, 3, 4, 5]

# the long way
squares = []
for n in nums:
    squares.append(n * n)
print(squares)

# the comprehension way
squares = [n * n for n in nums]
print(squares)

print([w.upper() for w in ["hi", "there"]])
print([len(w) for w in "the quick brown fox".split()])`
        }
      ]
    },
    {
      heading: 'Filtering with if',
      html: `
        <p>Add an <code>if</code> at the end to keep only some items:</p>
        <pre>[expression for item in collection if condition]</pre>
        <p>To choose between two values instead (not filter), put a conditional expression at the <b>front</b>: <code>[a if cond else b for x in items]</code>.</p>`,
      examples: [
        {
          code: py`nums = range(1, 11)
print([n for n in nums if n % 2 == 0])             # filter
print([n * n for n in nums if n % 3 == 0])          # filter + transform
print(["even" if n % 2 == 0 else "odd" for n in range(4)])   # choose
words = ["apple", "", "kiwi", "", "plum"]
print([w for w in words if w])                     # drop empty strings`
        }
      ]
    },
    {
      heading: 'Dict and set comprehensions',
      html: `
        <p>Curly brackets make a <b>set</b> comprehension; add <code>key: value</code> for a <b>dict</b> comprehension.</p>`,
      examples: [
        {
          code: py`words = ["apple", "bob", "kiwi", "apple"]
print({len(w) for w in words})                 # set
print({w: len(w) for w in words})              # dict
prices = {"tea": 3.5, "cake": 4.0, "soup": 6.25}
print({k: round(v * 1.1, 2) for k, v in prices.items()})   # 10% rise
print({k: v for k, v in prices.items() if v < 5})          # filter a dict
print({v: k for k, v in {"a": 1, "b": 2}.items()})         # invert`
        }
      ]
    },
    {
      heading: 'Nested comprehensions',
      html: `
        <p>Several <code>for</code> parts work like nested loops, read <b>left to right</b> (outer loop first). Nesting a comprehension <i>inside</i> the expression builds nested lists, such as a grid.</p>`,
      examples: [
        {
          code: py`pairs = [(x, y) for x in range(3) for y in "ab"]
print(pairs)

matrix = [[1, 2, 3], [4, 5, 6]]
flat = [n for row in matrix for n in row]          # flatten
print(flat)

grid = [[r * 3 + c for c in range(3)] for r in range(3)]   # a 3x3 grid
print(grid)
transposed = [[row[i] for row in matrix] for i in range(3)]
print(transposed)`
        }
      ]
    },
    {
      heading: 'Generator expressions',
      html: `
        <p>Use round brackets and you get a <b>generator expression</b>. It does not build a list in memory; it produces values one at a time, on demand. Pass it straight into <code>sum</code>, <code>max</code>, <code>any</code>, <code>all</code> or <code>"".join</code>. (Lesson 6.1 explains generators.)</p>`,
      examples: [
        {
          code: py`print(sum(n * n for n in range(1, 101)))
print(any(n > 90 for n in [12, 95, 40]))
print(all(w.islower() for w in ["ok", "fine", "Nope"]))
print(", ".join(str(n) for n in range(5)))
gen = (n * 2 for n in range(3))
print(gen)           # a generator object
print(list(gen))`
        }
      ]
    },
    {
      heading: 'When not to use one',
      html: `
        <p>Comprehensions are for <b>building a collection</b>. Do not use them just to run code (like printing). And if one becomes long, with several conditions and loops, a plain <code>for</code> loop is clearer. Readability counts!</p>`,
      examples: [
        {
          noRun: true,
          caption: 'Avoid this: a list of Nones nobody wants.',
          code: py`[print(x) for x in items]      # don't
for x in items:                 # do
    print(x)`
        }
      ]
    }
  ],
  mistakes: [
    'Putting the filter <code>if</code> at the front: <code>[x if x &gt; 0 for x in xs]</code> is a SyntaxError. The filter goes at the end; front <code>if</code> needs an <code>else</code>.',
    'Reading nested comprehensions in the wrong order: the first <code>for</code> is the outer loop.',
    'Writing a huge comprehension nobody can read. Use a loop.'
  ],
  recap: [
    '<code>[expr for x in items]</code> transforms; add <code>if cond</code> at the end to filter.',
    '<code>{expr for ...}</code> makes a set, <code>{k: v for ...}</code> a dict.',
    'Multiple <code>for</code> parts nest left to right.',
    '<code>(expr for ...)</code> is a lazy generator: great inside <code>sum()</code>, <code>any()</code>, <code>join()</code>.'
  ],
  exercises: [
    {
      id: 'comp-squares',
      title: 'Squares of odd numbers',
      instructions: `<p>Finish <code>odd_squares(n)</code> with <b>one list comprehension</b>: return the squares of the odd numbers from 1 to n (inclusive). <code>odd_squares(7)</code> is <code>[1, 9, 25, 49]</code>.</p>`,
      starter: py`def odd_squares(n):
    return []`,
      hint: 'return [x * x for x in range(1, n + 1) if x % 2 == 1]',
      solution: py`def odd_squares(n):
    return [x * x for x in range(1, n + 1) if x % 2 == 1]`,
      tests: py`
test('odd_squares(7)', lambda: assert_equal(odd_squares(7), [1, 9, 25, 49]))
test('odd_squares(0)', lambda: assert_equal(odd_squares(0), []))
test('uses a list comprehension', lambda: assert_true(uses("ListComp"), "Use a list comprehension: [... for ... in ... if ...]"))
`
    },
    {
      id: 'comp-lengths',
      title: 'Word lengths dict',
      instructions: `<p>Finish <code>lengths(words)</code> with a <b>dict comprehension</b>: map each word, in lowercase, to its length. Skip words shorter than 3 letters.</p>`,
      starter: py`def lengths(words):
    return {}`,
      hint: '{w.lower(): len(w) for w in words if len(w) >= 3}',
      solution: py`def lengths(words):
    return {w.lower(): len(w) for w in words if len(w) >= 3}`,
      tests: py`
test('basic', lambda: assert_equal(lengths(["Hello", "to", "World", "a"]), {"hello": 5, "world": 5}))
test('uses a dict comprehension', lambda: assert_true(uses("DictComp"), "Use a dict comprehension: {key: value for ...}"))
`
    },
    {
      id: 'comp-flatten',
      title: 'Flatten and filter',
      instructions: `<p>Finish <code>positives(grid)</code>: <code>grid</code> is a list of lists of numbers. Return one flat list of all numbers greater than 0, row by row, using a single comprehension.</p>`,
      starter: py`def positives(grid):
    return []`,
      hint: '[n for row in grid for n in row if n > 0]',
      solution: py`def positives(grid):
    return [n for row in grid for n in row if n > 0]`,
      tests: py`
test('basic', lambda: assert_equal(positives([[1, -2, 3], [-4, 5], []]), [1, 3, 5]))
test('uses a comprehension', lambda: assert_true(uses("ListComp"), "Use one list comprehension."))
`
    },
    {
      id: 'comp-matrix',
      title: 'Multiplication table',
      instructions: `<p>Finish <code>table(n)</code>: return an n &times; n multiplication table as a list of lists, where <code>table(n)[r][c]</code> is <code>(r + 1) * (c + 1)</code>. Use a nested comprehension. <code>table(3)</code> is <code>[[1, 2, 3], [2, 4, 6], [3, 6, 9]]</code>.</p>`,
      starter: py`def table(n):
    return []`,
      hint: '[[r * c for c in range(1, n + 1)] for r in range(1, n + 1)]',
      solution: py`def table(n):
    return [[r * c for c in range(1, n + 1)] for r in range(1, n + 1)]`,
      tests: py`
test('table(3)', lambda: assert_equal(table(3), [[1, 2, 3], [2, 4, 6], [3, 6, 9]]))
test('table(1)', lambda: assert_equal(table(1), [[1]]))
test('rows are separate lists', lambda: assert_true(table(2)[0] is not table(2)[1]))
`
    }
  ],
  quiz: [
    { q: 'What is <code>[x * 2 for x in range(3)]</code>?', options: ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '(0, 2, 4)'], answer: 0, explain: 'range(3) is 0, 1, 2; doubled gives 0, 2, 4.' },
    { q: 'What is <code>[x for x in "hello" if x in "aeiou"]</code>?', options: ["['h', 'l', 'l']", "['e', 'o']", "'eo'", '2'], answer: 1, explain: 'It keeps only the vowels, as a list of characters.' },
    { q: 'Which makes a set?', options: ['[x for x in items]', '{x for x in items}', '(x for x in items)', '{x: x for x in items}'], answer: 1, explain: 'Curly brackets without a colon make a set comprehension.' },
    { q: 'What is <code>[(a, b) for a in [1, 2] for b in [3, 4]]</code>?', options: ['[(1, 3), (2, 4)]', '[(1, 3), (1, 4), (2, 3), (2, 4)]', '[(1, 3), (2, 3), (1, 4), (2, 4)]', 'An error'], answer: 1, explain: 'The first for is the outer loop.' },
    { q: 'What does <code>(n * n for n in range(5))</code> create?', options: ['A tuple', 'A list', 'A generator', 'A set'], answer: 2, explain: 'Round brackets make a lazy generator expression, not a tuple.' }
  ],
  project: {
    id: 'comp-report',
    title: 'Project: Student data cleaner',
    instructions: `<p>You receive messy student records as strings like <code>"  ann smith , 17, 88 "</code> (name, age, score). Use comprehensions to write:</p>
      <ul>
        <li><code>parse(lines)</code>: a list of dicts <code>{"name": "Ann Smith", "age": 17, "score": 88}</code>. Strip spaces, title-case names, convert numbers. Skip blank lines.</li>
        <li><code>passed(students, mark)</code>: the names of students with <code>score &gt;= mark</code>, sorted.</li>
        <li><code>by_age(students)</code>: a dict mapping each age to the average score of that age (rounded to 1 decimal).</li>
      </ul>`,
    starter: py`def parse(lines):
    pass

def passed(students, mark):
    pass

def by_age(students):
    pass`,
    hint: 'parse: [[part.strip() for part in line.split(",")] for line in lines if line.strip()] gives the pieces. by_age: ages = {s["age"] for s in students}; then a dict comprehension using a list comprehension of matching scores.',
    solution: py`def parse(lines):
    rows = [[part.strip() for part in line.split(",")] for line in lines if line.strip()]
    return [{"name": n.title(), "age": int(a), "score": int(s)} for n, a, s in rows]

def passed(students, mark):
    return sorted(s["name"] for s in students if s["score"] >= mark)

def by_age(students):
    ages = {s["age"] for s in students}
    result = {}
    for age in ages:
        scores = [s["score"] for s in students if s["age"] == age]
        result[age] = round(sum(scores) / len(scores), 1)
    return result`,
    tests: py`
raw = ["  ann smith , 17, 88 ", "", "BO LEE,16,72", "cy  ,17 , 95", "   "]
test('parse', lambda: assert_equal(parse(raw), [
    {"name": "Ann Smith", "age": 17, "score": 88},
    {"name": "Bo Lee", "age": 16, "score": 72},
    {"name": "Cy", "age": 17, "score": 95}]))
test('passed', lambda: assert_equal(passed(parse(raw), 80), ["Ann Smith", "Cy"]))
test('by_age', lambda: assert_equal(by_age(parse(raw)), {17: 91.5, 16: 72.0}))
test('uses comprehensions', lambda: assert_true(uses("ListComp"), "Use list comprehensions."))
`,
    stretch: ['Skip lines with a bad number instead of crashing (you will learn <code>try/except</code> in Lesson 4.1).', 'Rank students: return (rank, name) tuples.']
  }
});
