window.LESSONS.push({
  id: 'search-problems',
  title: 'Problem Set: Searching',
  summary: 'Six problems from easy to hard. Look for the border between no and yes.',
  sections: [
    {
      heading: 'Before you start',
      html: `
        <p>Ask: "What would I ask about one position, or one possible answer, so that the replies are no, no, yes, yes?" If you find this question, the rest is always the same loop.</p>`
    }
  ],
  exercises: [
    {
      id: 'search-problems-1',
      title: '1. The first bad version',
      instructions: `<p>Versions 1 to <code>n</code>. From some version on, all are bad. <code>is_bad(v)</code> tells you, but each question is expensive. Write <code>first_bad(n, is_bad)</code>. At least version <code>n</code> is bad.</p>`,
      starter: py`
def first_bad(n, is_bad):
    pass
`,
      hint: 'It is the border between good and bad.',
      solution: py`
def first_bad(n, is_bad):
    lo, hi = 1, n
    while lo < hi:
        mid = (lo + hi) // 2
        if is_bad(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
      tests: py`
@test("Every possible start")
def _(): assert_equal([first_bad(20, lambda v, b=b: v >= b) for b in range(1, 21)], list(range(1, 21)))
@test("Few questions")
def _():
    asked = []
    def bad(v): asked.append(v); return v >= 654321
    assert_equal(first_bad(10 ** 6, bad), 654321); assert_true(len(asked) <= 21, f"{len(asked)} questions are too many.")
`
    },
    {
      id: 'search-problems-2',
      title: '2. A sorted table',
      instructions: `<p>In <code>table</code> each row is sorted, and each row starts with a bigger number than the row before ended. Write <code>in_table(table, x)</code> in <code>O(log(rows × columns))</code>.</p>`,
      starter: py`
def in_table(table, x):
    pass
`,
      hint: 'Think of it as one long sorted list. Position i is table[i // columns][i % columns].',
      solution: py`
def in_table(table, x):
    if not table or not table[0]:
        return False
    cols = len(table[0])
    lo, hi = 0, len(table) * cols - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        value = table[mid // cols][mid % cols]
        if value == x:
            return True
        if value < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return False
`,
      tests: py`
test('in_table([[1, 3, 5], [7, 9, 11]], 9) gives True', lambda: assert_equal(in_table([[1, 3, 5], [7, 9, 11]], 9), True))
test('in_table([[1, 3, 5], [7, 9, 11]], 6) gives False', lambda: assert_equal(in_table([[1, 3, 5], [7, 9, 11]], 6), False))
test('in_table([], 1) gives False', lambda: assert_equal(in_table([], 1), False))
test('in_table([[1]], 1) gives True', lambda: assert_equal(in_table([[1]], 1), True))
test('in_table([[1, 3], [5, 7]], 8) gives False', lambda: assert_equal(in_table([[1, 3], [5, 7]], 8), False))
`
    },
    {
      id: 'search-problems-3',
      title: '3. The one that is alone',
      instructions: `<p>In a sorted list, every number comes exactly twice, but one comes only once. Write <code>single(a)</code> in <code>O(log n)</code>.</p>`,
      starter: py`
def single(a):
    pass
`,
      hint: 'Before the single one, pairs start at even positions. After it, at odd ones. Make mid even, and compare a[mid] with a[mid + 1].',
      solution: py`
def single(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        mid -= mid % 2
        if a[mid] == a[mid + 1]:
            lo = mid + 2
        else:
            hi = mid
    return a[lo]
`,
      tests: py`
test('single([1, 1, 2, 3, 3]) gives 2', lambda: assert_equal(single([1, 1, 2, 3, 3]), 2))
test('single([5]) gives 5', lambda: assert_equal(single([5]), 5))
test('single([1, 2, 2]) gives 1', lambda: assert_equal(single([1, 2, 2]), 1))
test('single([1, 1, 2, 2, 9]) gives 9', lambda: assert_equal(single([1, 1, 2, 2, 9]), 9))
test('single(sorted(list(range(1000)) + [x for x in range(1000) if x != 777])) gives 777', lambda: assert_equal(single(sorted(list(range(1000)) + [x for x in range(1000) if x != 777])), 777))
`
    },
    {
      id: 'search-problems-4',
      title: '4. The k closest',
      instructions: `<p>Write <code>k_closest(a, k, x)</code>: the <code>k</code> items of the sorted list that are closest to <code>x</code>, sorted. In a tie the smaller one wins. <code>O(log n + k)</code>.</p>`,
      starter: py`
def k_closest(a, k, x):
    pass
`,
      hint: 'The answer is a window of k neighbours. Search its start: if x - a[mid] > a[mid + k] - x, the window must start further right.',
      solution: py`
def k_closest(a, k, x):
    lo, hi = 0, len(a) - k
    while lo < hi:
        mid = (lo + hi) // 2
        if x - a[mid] > a[mid + k] - x:
            lo = mid + 1
        else:
            hi = mid
    return a[lo:lo + k]
`,
      tests: py`
test('k_closest([1, 2, 3, 4, 5], 4, 3) gives [1, 2, 3, 4]', lambda: assert_equal(k_closest([1, 2, 3, 4, 5], 4, 3), [1, 2, 3, 4]))
test('k_closest([1, 2, 3, 4, 5], 2, 10) gives [4, 5]', lambda: assert_equal(k_closest([1, 2, 3, 4, 5], 2, 10), [4, 5]))
test('k_closest([1, 2, 3, 4, 5], 2, -5) gives [1, 2]', lambda: assert_equal(k_closest([1, 2, 3, 4, 5], 2, -5), [1, 2]))
test('k_closest([1, 5, 9, 14], 1, 8) gives [9]', lambda: assert_equal(k_closest([1, 5, 9, 14], 1, 8), [9]))
test('k_closest([1, 5, 9, 14], 0, 8) gives []', lambda: assert_equal(k_closest([1, 5, 9, 14], 0, 8), []))
`
    },
    {
      id: 'search-problems-5',
      title: '5. Split the reading',
      instructions: `<p>Books with <code>pages</code> stand in a row. <code>k</code> readers share them, each takes a stretch of neighbouring books. Write <code>fairest(pages, k)</code>: the smallest possible number of pages for the reader who has the most.</p>`,
      starter: py`
def fairest(pages, k):
    pass
`,
      hint: 'Guess a limit and count how many readers you need if nobody may read more than that. More readers than k means: the limit is too small.',
      solution: py`
def fairest(pages, k):
    def readers(limit):
        count, left = 1, limit
        for p in pages:
            if p > left:
                count, left = count + 1, limit
            left -= p
        return count

    lo, hi = max(pages), sum(pages)
    while lo < hi:
        mid = (lo + hi) // 2
        if readers(mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
      tests: py`
test('fairest([7, 2, 5, 10, 8], 2) gives 18', lambda: assert_equal(fairest([7, 2, 5, 10, 8], 2), 18))
test('fairest([1, 2, 3], 3) gives 3', lambda: assert_equal(fairest([1, 2, 3], 3), 3))
test('fairest([4], 5) gives 4', lambda: assert_equal(fairest([4], 5), 4))
test('fairest([10, 10, 10, 10], 2) gives 20', lambda: assert_equal(fairest([10, 10, 10, 10], 2), 20))
`
    }
  ],
  quiz: [
    { q: '"Find the smallest speed so that everything is done in 8 hours." What do you search?', options: ['The list of jobs', 'The range of possible speeds', 'The hours'], answer: 1, explain: 'For each speed you can check easily whether it is enough.' },
    { q: 'When does the border method give a wrong answer?', options: ['When the list is long', 'When there are doubles', 'When yes and no are mixed'], answer: 2, explain: 'Then one look does not tell you which half to drop.' },
    { q: 'You search the same unsorted list 100,000 times. What is a good plan?', options: ['Sort it once, or put it in a set, and then ask', 'Linear search each time', 'Binary search without sorting'], answer: 0, explain: 'One sort is cheap compared with 100,000 walks.' }
  ],
  project: {
    id: 'search-problems-p',
    title: '6. The middle of two lists',
    instructions: `<p>Two sorted lists <code>a</code> and <code>b</code>, not both empty. Write <code>median(a, b)</code>: the middle value of all numbers together. With an even number of items it is the average of the two middle ones. The goal is <code>O(log(min(len(a), len(b))))</code>, without merging the lists.</p>`,
    starter: py`
def median(a, b):
    pass
`,
    hint: 'Let a be the shorter one. Take i items from a and half - i from b as the left side, with half = (len(a) + len(b) + 1) // 2. The cut is right when a[i-1] <= b[j] and b[j-1] <= a[i]. Search for i. Use -inf and +inf outside the lists.',
    solution: py`
def median(a, b):
    if len(a) > len(b):
        a, b = b, a
    total = len(a) + len(b)
    half = (total + 1) // 2
    inf = float("inf")
    lo, hi = 0, len(a)
    while True:
        i = (lo + hi) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else -inf
        a_right = a[i] if i < len(a) else inf
        b_left = b[j - 1] if j > 0 else -inf
        b_right = b[j] if j < len(b) else inf
        if a_left > b_right:
            hi = i - 1
        elif b_left > a_right:
            lo = i + 1
        elif total % 2:
            return max(a_left, b_left)
        else:
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
`,
    tests: py`
test('median([1, 3], [2]) gives 2', lambda: assert_equal(median([1, 3], [2]), 2))
test('median([1, 2], [3, 4]) gives 2.5', lambda: assert_equal(median([1, 2], [3, 4]), 2.5))
test('median([], [5]) gives 5', lambda: assert_equal(median([], [5]), 5))
test('median([1, 1, 1], [9]) gives 1', lambda: assert_equal(median([1, 1, 1], [9]), 1))
def _all():
    import random, statistics
    r = random.Random(8)
    for _ in range(300):
        a = sorted(r.randrange(20) for _ in range(r.randrange(0, 7))); b = sorted(r.randrange(20) for _ in range(r.randrange(1, 7)))
        assert_equal(median(a, b), statistics.median(a + b))
test("300 random pairs of lists", _all)
def _quick():
    from time import perf_counter
    a = range(0, 10 ** 7, 2); b = range(1, 10 ** 7, 2); s = perf_counter(); assert_equal(median(a, b), 4999999.5)
    assert_true(perf_counter() - s < 0.1, "Do not walk through the lists.")
test("Ten million numbers", _quick)
`
  }
});
