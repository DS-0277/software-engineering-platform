window.LESSONS.push({
  id: 'sorting-problems',
  title: 'Problem Set: Sorting',
  summary: 'Six problems from easy to hard. Sorting is often the first step, not the last one.',
  sections: [
    {
      heading: 'What does sorting give you?',
      html: `
        <ul><li>Equal things stand together.</li><li>The smallest and the biggest are at the ends.</li><li>Neighbours in value are neighbours in the list.</li><li>You can search with halves.</li></ul>
        <p>In each problem ask which of these helps. And ask <b>by what</b> you should sort.</p>`
    }
  ],
  exercises: [
    {
      id: 'sorting-problems-1',
      title: '1. The biggest gap',
      instructions: `<p>Write <code>biggest_gap(a)</code>: the biggest difference between two neighbours in <b>sorted</b> order. Fewer than two numbers: 0.</p>`,
      starter: py`
def biggest_gap(a):
    pass
`,
      hint: 'Sort, then compare neighbours.',
      solution: py`
def biggest_gap(a):
    a = sorted(a)
    return max((y - x for x, y in zip(a, a[1:])), default=0)
`,
      tests: py`
test('biggest_gap([3, 6, 9, 1]) gives 3', lambda: assert_equal(biggest_gap([3, 6, 9, 1]), 3))
test('biggest_gap([10]) gives 0', lambda: assert_equal(biggest_gap([10]), 0))
test('biggest_gap([]) gives 0', lambda: assert_equal(biggest_gap([]), 0))
test('biggest_gap([5, 100, 6]) gives 94', lambda: assert_equal(biggest_gap([5, 100, 6]), 94))
`
    },
    {
      id: 'sorting-problems-2',
      title: '2. Zigzag',
      instructions: `<p>Write <code>zigzag(a)</code>: returns the numbers so that <code>a[0] &lt;= a[1] &gt;= a[2] &lt;= a[3] …</code>. Many answers are right.</p>`,
      starter: py`
def zigzag(a):
    pass
`,
      hint: 'Sort, then swap positions 1 and 2, 3 and 4 and so on. (It even works without sorting: swap neighbours that are wrong.)',
      solution: py`
def zigzag(a):
    a = sorted(a)
    for i in range(1, len(a) - 1, 2):
        a[i], a[i + 1] = a[i + 1], a[i]
    return a
`,
      tests: py`
def good(a):
    b = zigzag(a[:]); return sorted(b) == sorted(a) and all(b[i] <= b[i + 1] if i % 2 == 0 else b[i] >= b[i + 1] for i in range(len(b) - 1))
for case in ([3, 5, 2, 1, 6, 4], [1, 2, 3], [], [7], [2, 2, 2, 1], [9, 8, 7, 6, 5]):
    test(f"zigzag({case})", lambda c=case: assert_true(good(c), f"Your answer {zigzag(c[:])} does not go up and down."))
`
    },
    {
      id: 'sorting-problems-3',
      title: '3. The biggest number',
      instructions: `<p>Write <code>biggest_number(numbers)</code>: glue the numbers together so that the result is as big as possible, as a text. <code>[3, 30, 34]</code> gives <code>"34330"</code>.</p>`,
      starter: py`
def biggest_number(numbers):
    pass
`,
      hint: 'a comes before b if the text a + b is bigger than b + a. Use functools.cmp_to_key. All zeros give "0".',
      solution: py`
from functools import cmp_to_key

def biggest_number(numbers):
    texts = [str(x) for x in numbers]
    texts.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else 1 if a + b < b + a else 0))
    return "".join(texts).lstrip("0") or "0"
`,
      tests: py`
test('biggest_number([3, 30, 34]) gives "34330"', lambda: assert_equal(biggest_number([3, 30, 34]), "34330"))
test('biggest_number([10, 2]) gives "210"', lambda: assert_equal(biggest_number([10, 2]), "210"))
test('biggest_number([0, 0]) gives "0"', lambda: assert_equal(biggest_number([0, 0]), "0"))
test('biggest_number([3, 30, 34, 5, 9]) gives "9534330"', lambda: assert_equal(biggest_number([3, 30, 34, 5, 9]), "9534330"))
`
    },
    {
      id: 'sorting-problems-4',
      title: '4. Sort by another list',
      instructions: `<p>Write <code>sort_like(a, order)</code>: first the numbers that are in <code>order</code>, in that order (with all their doubles). Then the rest, from small to big.</p>`,
      starter: py`
def sort_like(a, order):
    pass
`,
      hint: 'Make a dictionary number -> rank. The key is (rank, number), and the rank of the rest is len(order).',
      solution: py`
def sort_like(a, order):
    rank = {x: i for i, x in enumerate(order)}
    return sorted(a, key=lambda x: (rank.get(x, len(order)), x))
`,
      tests: py`
test('sort_like([2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]) gives [2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19]', lambda: assert_equal(sort_like([2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]), [2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19]))
test('sort_like([5, 4], []) gives [4, 5]', lambda: assert_equal(sort_like([5, 4], []), [4, 5]))
test('sort_like([], [1]) gives []', lambda: assert_equal(sort_like([], [1]), []))
`
    },
    {
      id: 'sorting-problems-5',
      title: '5. The h-index',
      instructions: `<p><code>citations</code> tells how often each paper of a scientist was quoted. The h-index is the biggest <code>h</code> so that at least <code>h</code> papers were quoted at least <code>h</code> times. Write <code>h_index(citations)</code> in <code>O(n)</code>.</p>`,
      starter: py`
def h_index(citations):
    pass
`,
      hint: 'Nobody can have h bigger than n. So count in n + 1 bins, and put everything above n into the last one. Then add up from the top.',
      solution: py`
def h_index(citations):
    n = len(citations)
    bins = [0] * (n + 1)
    for c in citations:
        bins[min(c, n)] += 1
    papers = 0
    for h in range(n, -1, -1):
        papers += bins[h]
        if papers >= h:
            return h
    return 0
`,
      tests: py`
test('h_index([3, 0, 6, 1, 5]) gives 3', lambda: assert_equal(h_index([3, 0, 6, 1, 5]), 3))
test('h_index([]) gives 0', lambda: assert_equal(h_index([]), 0))
test('h_index([100]) gives 1', lambda: assert_equal(h_index([100]), 1))
test('h_index([0, 0]) gives 0', lambda: assert_equal(h_index([0, 0]), 0))
test('h_index([4, 4, 4, 4]) gives 4', lambda: assert_equal(h_index([4, 4, 4, 4]), 4))
`
    }
  ],
  quiz: [
    { q: 'You want to know whether a list has doubles, and you may not use extra memory. What helps?', options: ['Sort it, then compare neighbours', 'Compare all pairs', 'Nothing'], answer: 0, explain: 'Equal things stand together after sorting.' },
    { q: '"Sort 10 million ages." Which one is quickest?', options: ['Merge sort', 'Quicksort', 'Counting sort'], answer: 2, explain: 'There are only about 120 different values.' },
    { q: 'Why is sorting in this problem set "often the first step"?', options: ['It makes programs longer', 'It brings order that makes the real question easy', 'Every problem needs a sorted answer'], answer: 1, explain: 'Neighbours, ends and equal groups become visible.' }
  ],
  project: {
    id: 'sorting-problems-p',
    title: '6. How many smaller ones come later?',
    instructions: `<p>Write <code>smaller_after(a)</code>: for each number, how many smaller numbers stand to the right of it? <code>[5, 2, 6, 1]</code> gives <code>[2, 1, 1, 0]</code>. <code>O(n log n)</code>: 20,000 numbers must be quick.</p>`,
    starter: py`
def smaller_after(a):
    pass
`,
    hint: 'Merge sort with positions. Sort pairs (value, position). While merging, when a left item is taken, all right items that were already taken are smaller and stood to its right.',
    solution: py`
def smaller_after(a):
    counts = [0] * len(a)

    def sort(items):
        if len(items) <= 1:
            return items
        mid = len(items) // 2
        left, right = sort(items[:mid]), sort(items[mid:])
        out, j = [], 0
        for value, i in left:
            while j < len(right) and right[j][0] < value:
                out.append(right[j])
                j += 1
            counts[i] += j
            out.append((value, i))
        return out + right[j:]

    sort([(x, i) for i, x in enumerate(a)])
    return counts
`,
    tests: py`
test('smaller_after([5, 2, 6, 1]) gives [2, 1, 1, 0]', lambda: assert_equal(smaller_after([5, 2, 6, 1]), [2, 1, 1, 0]))
test('smaller_after([]) gives []', lambda: assert_equal(smaller_after([]), []))
test('smaller_after([1, 1, 1]) gives [0, 0, 0]', lambda: assert_equal(smaller_after([1, 1, 1]), [0, 0, 0]))
test('smaller_after([3, 2, 1]) gives [2, 1, 0]', lambda: assert_equal(smaller_after([3, 2, 1]), [2, 1, 0]))
def _quick():
    from time import perf_counter
    n = 20000; s = perf_counter(); assert_equal(smaller_after(list(range(n, 0, -1))), list(range(n - 1, -1, -1)))
    assert_true(perf_counter() - s < 1.5, "Two loops inside each other are too slow.")
test("20,000 numbers", _quick)
`
  }
});
