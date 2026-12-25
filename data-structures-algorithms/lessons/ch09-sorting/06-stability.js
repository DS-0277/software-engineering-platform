window.LESSONS.push({
  id: 'stability',
  title: 'Stability and the Speed Limit',
  summary: 'What happens to equal items? And why can nobody sort faster than n log n?',
  sections: [
    {
      heading: 'Stable or not',
      html: `
        <p>A sort is <b>stable</b> when equal items keep the order they had before. For plain numbers nobody can see a difference. For records it matters a lot.</p>
        <p>So you can sort by several things: sort by the <b>least important</b> one first, and by the most important one last. With an unstable sort, the second sort would destroy the first one.</p>
        <ul><li>Stable: insertion, bubble, merge, counting and radix sort. Also Python's <code>sort</code> and JavaScript's <code>sort</code> (since 2019).</li><li>Not stable: quicksort, selection sort, heapsort.</li></ul>`,
      examples: [
        { code: py`
people = [("Dora", "Lund"), ("Ann", "Oslo"), ("Ben", "Lund"), ("Cleo", "Oslo")]
people.sort(key=lambda p: p[0])      # by name
people.sort(key=lambda p: p[1])      # by town: stable, so names stay in order
for name, town in people:
    print(town, name)
` }
      ]
    },
    {
      heading: 'The speed limit',
      html: `
        <p>A sort that only compares can ask just one kind of question: "Is a smaller than b?" Each answer is yes or no. With <code>q</code> questions there are at most <code>2^q</code> different ways through the program.</p>
        <p>But <code>n</code> items can come in <code>n!</code> different orders, and each order needs its own way. So <code>2^q</code> must be at least <code>n!</code>. That means <code>q</code> is at least <code>log₂(n!)</code>, and this is about <code>n log₂ n</code>.</p>
        <p><b>No comparison sort can beat <code>n log n</code></b>, not today and not in a hundred years. Merge sort is already as good as possible, apart from a constant factor. Counting sort is no contradiction. It does not compare.</p>`,
      examples: [
        { code: py`
from math import ceil, factorial, log2

for n in (3, 5, 10, 100, 1000):
    print(f"{n:>5} items: at least {ceil(log2(factorial(n))):>5} questions,  n log n = {n * log2(n):7.0f}")
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Lower limit for sorts that compare: <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>stability often costs <code>O(n) memory</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>stable: several sort keys, tables that people click on</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>unstable is fine: plain numbers, or all keys are different</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'stability-1',
      title: 'Two keys at once',
      instructions: `<p><code>parcels</code> is a list of <code>(town, weight)</code>. Write <code>order(parcels)</code>: sorted by town from A to Z, and inside a town from heavy to light.</p>`,
      starter: py`
def order(parcels):
    pass
`,
      hint: 'One key function can return a tuple. For "heavy first" use the negative weight.',
      solution: py`
def order(parcels):
    return sorted(parcels, key=lambda p: (p[0], -p[1]))
`,
      tests: py`
test('order([("Oslo", 2), ("Lund", 5), ("Oslo", 9), ("Lund", 7)]) gives [("Lund", 7), ("Lund", 5), ("Oslo", 9), (...', lambda: assert_equal(order([("Oslo", 2), ("Lund", 5), ("Oslo", 9), ("Lund", 7)]), [("Lund", 7), ("Lund", 5), ("Oslo", 9), ("Oslo", 2)]))
test('order([]) gives []', lambda: assert_equal(order([]), []))
`
    },
    {
      id: 'stability-2',
      title: 'Is it stable?',
      instructions: `<p>Write <code>is_stable(sort)</code>. <code>sort(items, key)</code> returns a sorted list. Test it with a list of pairs that has many equal keys, and return <code>True</code> if equal ones kept their order. It must catch an unstable sort.</p>`,
      starter: py`
def is_stable(sort):
    pass
`,
      hint: 'Take pairs like (i % 3, i) for i in range(30) and sort by the first part only. Compare with sorted(), which is known to be stable.',
      solution: py`
def is_stable(sort):
    items = [(i * 7 % 3, i) for i in range(40)]
    key = lambda p: p[0]
    return sort(items[:], key) == sorted(items, key=key)
`,
      tests: py`
def selection(a, key):
    a = a[:]
    for i in range(len(a)):
        m = min(range(i, len(a)), key=lambda j: key(a[j])); a[i], a[m] = a[m], a[i]
    return a
@test("Python's sort is stable")
def _(): assert_equal(is_stable(lambda a, key: sorted(a, key=key)), True)
@test("Selection sort is not")
def _(): assert_equal(is_stable(selection), False)
@test("Equal ones backwards: not stable")
def _(): assert_equal(is_stable(lambda a, key: sorted(a[::-1], key=key)), False)
`
    }
  ],
  quiz: [
    { q: 'What does "stable" mean?', options: ['It never crashes', 'Equal items keep their old order', 'It always takes the same time'], answer: 1, explain: 'It matters when items have more than the sort key.' },
    { q: 'You want people sorted by town, and by name inside a town. Two stable sorts: which one first?', options: ['By name, then by town', 'By town, then by name', 'It does not matter'], answer: 0, explain: 'The last sort is the most important one, and it keeps the order of the first inside each town.' },
    { q: 'Why can no comparison sort be faster than n log n?', options: ['Nobody has found it yet', 'Computers are too slow', 'There are n! possible orders, and each question only halves the possibilities'], answer: 2, explain: 'It is a proof, not a matter of effort.' }
  ],
  project: {
    id: 'stability-p',
    title: 'Sort by several columns',
    instructions: `<p>Write <code>sort_table(rows, columns)</code>. <code>rows</code> is a list of dictionaries. <code>columns</code> is a list such as <code>["town", "-price"]</code>: first by town, then by price from big to small (the minus means backwards). Rows that are equal in all columns keep their order. It must also work for texts with a minus. Tip: use the stability.</p>`,
    starter: py`
def sort_table(rows, columns):
    pass
`,
    hint: 'Go through the columns from the last to the first and sort each time. reverse=True keeps equal rows in their order.',
    solution: py`
def sort_table(rows, columns):
    rows = list(rows)
    for col in reversed(columns):
        name = col.lstrip("-")
        rows.sort(key=lambda r: r[name], reverse=col.startswith("-"))
    return rows
`,
    tests: py`
T = [{"id": 1, "town": "Oslo", "price": 5}, {"id": 2, "town": "Lund", "price": 9}, {"id": 3, "town": "Oslo", "price": 8}, {"id": 4, "town": "Lund", "price": 9}]
def ids(c): return [r["id"] for r in sort_table(T, c)]
@test("Two columns")
def _(): assert_equal(ids(["town", "-price"]), [2, 4, 3, 1])
@test("Text backwards")
def _(): assert_equal(ids(["-town", "price"]), [1, 3, 2, 4])
@test("Equal rows keep their order")
def _(): assert_equal(ids(["-price"]), [2, 4, 3, 1])
@test("No column, and the old list stays")
def _(): assert_equal([ids([]), [r["id"] for r in T]], [[1, 2, 3, 4], [1, 2, 3, 4]])
`
  }
});
