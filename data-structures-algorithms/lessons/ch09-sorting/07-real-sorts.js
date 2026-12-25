window.LESSONS.push({
  id: 'real-sorts',
  title: 'What Real Languages Use',
  summary: 'Nobody writes `sort()` with one method only. The best ones look at your data first.',
  sections: [
    {
      heading: 'Real data has runs',
      html: `
        <p>Real data is rarely random. Often it has parts that are already sorted, called <b>runs</b>: old records sorted, and new ones added at the end. <b>Timsort</b> makes use of this:</p>
        <ol><li>Look for runs that are already there. A falling run is simply turned round.</li><li>Make short runs longer with insertion sort.</li><li>Merge the runs, as in merge sort, in a clever order.</li></ol>
        <p>If the list is already sorted, there is only one run, and it is finished after <code>n − 1</code> comparisons. Tim Peters wrote it for Python in 2002. Since version 3.11, Python uses a better plan for the order of merging, called <b>Powersort</b>. Java uses Timsort for objects, and so do Chrome and Node.js.</p>`,
      examples: [
        { code: py`
class Counted:
    count = 0
    def __init__(self, x): self.x = x
    def __lt__(self, other):
        Counted.count += 1
        return self.x < other.x

import random
n = 1000
shuffled = random.sample(range(n), n)
for name, data in (("sorted", range(n)), ("reversed", range(n, 0, -1)), ("two runs", [*range(500), *range(500)]), ("random", shuffled)):
    Counted.count = 0
    sorted(Counted(x) for x in data)
    print(f"{name:9} {Counted.count:>6} comparisons")
` }
      ]
    },
    {
      heading: 'Introsort: quicksort with a safety net',
      html: `
        <p>C++ and .NET use <b>introsort</b>. It starts as quicksort. If the recursion gets too deep, which means bad pivots, it changes to heapsort (Chapter 12), which is never slow. Small pieces are finished with insertion sort. Go uses a further development of this idea, called pattern-defeating quicksort, and the unstable sort of Rust grew out of it too.</p>`
    },
    {
      heading: 'What you should do',
      html: `
        <p>Use the sort of your language. It is well tested and written in a fast language. What you must know is how to use it:</p>
        <ul><li><code>key=</code> is called once for each item. This is better than comparing with your own function.</li><li><code>sorted(a)</code> makes a new list, <code>a.sort()</code> changes the list.</li><li>JavaScript sorts <b>as text</b> by default: <code>[10, 9, 1].sort()</code> gives <code>[1, 10, 9]</code>. Write <code>.sort((a, b) =&gt; a - b)</code>.</li></ul>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Timsort and Powersort: <code>O(n log n), sorted data O(n)</code></li><li>Introsort: <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>Timsort <code>O(n)</code></li><li>introsort <code>O(log n)</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>nearly always: call the sort of your language</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need only the smallest few: heap or quickselect</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'real-sorts-1',
      title: 'Find the runs',
      instructions: `<p>Write <code>runs(a)</code>: splits the list into its rising runs. A new run starts when a number is smaller than the one before.</p>`,
      starter: py`
def runs(a):
    pass

print(runs([1, 4, 6, 2, 3, 9, 5]))
`,
      hint: 'Go through the numbers. Append to the last run, or start a new one.',
      solution: py`
def runs(a):
    result = []
    for x in a:
        if result and x >= result[-1][-1]:
            result[-1].append(x)
        else:
            result.append([x])
    return result

print(runs([1, 4, 6, 2, 3, 9, 5]))
`,
      tests: py`
test('runs([1, 4, 6, 2, 3, 9, 5]) gives [[1, 4, 6], [2, 3, 9], [5]]', lambda: assert_equal(runs([1, 4, 6, 2, 3, 9, 5]), [[1, 4, 6], [2, 3, 9], [5]]))
test('runs([]) gives []', lambda: assert_equal(runs([]), []))
test('runs([1, 1, 2]) gives [[1, 1, 2]]', lambda: assert_equal(runs([1, 1, 2]), [[1, 1, 2]]))
test('runs([3, 2, 1]) gives [[3], [2], [1]]', lambda: assert_equal(runs([3, 2, 1]), [[3], [2], [1]]))
`
    },
    {
      id: 'real-sorts-2',
      title: 'A key for file names',
      instructions: `<p>People expect <code>file2</code> before <code>file10</code>, but texts compare letter by letter. Write <code>natural(name)</code>: a key function, so that <code>sorted(names, key=natural)</code> puts numbers in number order. Names look like letters followed by digits.</p>`,
      starter: py`
def natural(name):
    pass

print(sorted(["file10", "file2", "file1"], key=natural))
`,
      hint: 'Return a tuple: the letters, and the digits as an int. rstrip("0123456789") cuts the digits off at the end.',
      solution: py`
def natural(name):
    letters = name.rstrip("0123456789")
    return letters, int(name[len(letters):] or 0)

print(sorted(["file10", "file2", "file1"], key=natural))
`,
      tests: py`
test('sorted(["file10", "file2", "file1"], key=natural) gives ["file1", "file2", "file10"]', lambda: assert_equal(sorted(["file10", "file2", "file1"], key=natural), ["file1", "file2", "file10"]))
test('sorted(["b1", "a20", "a3"], key=natural) gives ["a3", "a20", "b1"]', lambda: assert_equal(sorted(["b1", "a20", "a3"], key=natural), ["a3", "a20", "b1"]))
test('sorted(["x9", "x", "x10"], key=natural) gives ["x", "x9", "x10"]', lambda: assert_equal(sorted(["x9", "x", "x10"], key=natural), ["x", "x9", "x10"]))
`
    }
  ],
  quiz: [
    { q: 'What does Timsort look for first?', options: ['The smallest item', 'Parts that are already sorted', 'Equal items'], answer: 1, explain: 'Real data often has such runs.' },
    { q: 'Why does introsort change to heapsort?', options: ['To avoid the O(n²) of quicksort when the pivots are bad', 'To keep equal items in order', 'To use more memory'], answer: 0, explain: 'Heapsort is always O(n log n).' },
    { q: 'What does <code>[10, 9, 1].sort()</code> give in JavaScript?', options: ['<code>[1, 9, 10]</code>', 'An error', '<code>[1, 10, 9]</code>'], answer: 2, explain: 'Without a compare function it compares texts, and "10" comes before "9".' }
  ],
  project: {
    id: 'real-sorts-p',
    title: 'Your own small Timsort',
    instructions: `<p>Write <code>tim_sort(a)</code>: returns a new sorted list. Find the rising runs. Then merge neighbouring runs until one is left. Also count: <code>tim_sort.merges</code> must hold the number of merges of the last call. It must be stable, and an already sorted list needs 0 merges.</p>`,
    starter: py`
def tim_sort(a):
    pass

tim_sort.merges = 0
`,
    hint: 'Take the function runs from the first exercise. Merge runs 0 and 1, 2 and 3 … in rounds. A function can have attributes: tim_sort.merges += 1.',
    solution: py`
def merge(left, right):
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if right[j] < left[i]:
            out.append(right[j])
            j += 1
        else:
            out.append(left[i])
            i += 1
    return out + left[i:] + right[j:]

def tim_sort(a):
    tim_sort.merges = 0
    rows = []
    for x in a:
        if rows and not x < rows[-1][-1]:
            rows[-1].append(x)
        else:
            rows.append([x])
    while len(rows) > 1:
        next_rows = []
        for i in range(0, len(rows), 2):
            if i + 1 < len(rows):
                tim_sort.merges += 1
                next_rows.append(merge(rows[i], rows[i + 1]))
            else:
                next_rows.append(rows[i])
        rows = next_rows
    return rows[0] if rows else []

tim_sort.merges = 0
`,
    tests: py`
@test("It sorts")
def _(): assert_equal([tim_sort([5, 2, 9, 1]), tim_sort([]), tim_sort([1, 1])], [[1, 2, 5, 9], [], [1, 1]])
@test("Sorted data needs no merge")
def _(): tim_sort(list(range(100))); assert_equal(tim_sort.merges, 0)
@test("Three runs need two merges")
def _(): tim_sort([1, 5, 9, 2, 3, 0, 7]); assert_equal(tim_sort.merges, 2)
@test("It is stable")
def _():
    class P:
        def __init__(self, k, n): self.k, self.n = k, n
        def __lt__(self, o): return self.k < o.k
    ps = [P(i * 7 % 3, i) for i in range(30)]
    assert_equal([p.n for p in tim_sort(ps)], [p.n for p in sorted(ps, key=lambda p: p.k)])
@test("No sorted() inside")
def _(): assert_true(not calls("sorted") and ".sort(" not in source)
`
  }
});
