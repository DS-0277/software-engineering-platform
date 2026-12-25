window.LESSONS.push({
  id: 'quickselect',
  title: 'Quickselect',
  summary: 'You want only the 10th smallest. Why sort everything?',
  sections: [
    {
      heading: 'Half of quicksort',
      html: `
        <p>After one pass of the gate, the pivot stands at its final place <code>p</code>. You want place <code>k</code>.</p>
        <ul><li><code>p == k</code>: the pivot is the answer.</li><li><code>k &lt; p</code>: the answer is on the left. <b>Forget the right side.</b></li><li><code>k &gt; p</code>: the answer is on the right. Forget the left side.</li></ul>`,
      examples: [
        { code: py`
import random

def quickselect(a, k):                      # k = 0 is the smallest
    a = a[:]
    lo, hi = 0, len(a) - 1
    while True:
        p = random.randint(lo, hi)
        a[p], a[hi] = a[hi], a[p]
        border = lo
        for i in range(lo, hi):
            if a[i] < a[hi]:
                a[i], a[border] = a[border], a[i]
                border += 1
        a[border], a[hi] = a[hi], a[border]
        if border == k:
            return a[k]
        if k < border:
            hi = border - 1
        else:
            lo = border + 1

prices = [31, 5, 88, 17, 42, 9, 63]
print("smallest", quickselect(prices, 0))
print("median  ", quickselect(prices, len(prices) // 2))
` }
      ]
    },
    {
      heading: 'Why O(n)?',
      html: `
        <p>Quicksort works on both sides, quickselect only on one. On average the range halves: <code>n + n/2 + n/4 + … &lt; 2n</code>. It is the shape "the top wins" from Chapter 7. With very bad pivots it can be <code>O(n²)</code>, as in quicksort.</p>
        <p>There is also a way to choose a pivot that is always good enough, called <b>median of medians</b>. Then even the worst case is <code>O(n)</code>. It is more a proof than a daily tool, because the random pivot is quicker in practice.</p>`,
      tip: 'For the 10 biggest of a million, <code>heapq.nlargest(10, a)</code> is simple and quick. It uses a heap, which comes in Chapter 12.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>On average <code>O(n)</code></li><li>Worst case <code>O(n²)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1) in place</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the median, one certain rank, the k smallest in any order</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need many ranks: sort once</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'quickselect-1',
      title: 'The k smallest',
      instructions: `<p>Write <code>k_smallest(a, k)</code>: the <code>k</code> smallest numbers in any order, <code>O(n)</code> on average. Do not sort the whole list.</p>`,
      starter: py`
def k_smallest(a, k):
    pass

print(sorted(k_smallest([31, 5, 88, 17, 42], 2)))
`,
      hint: 'Split into smaller, equal and bigger with a random pivot. Enough smaller ones? Go on there. Otherwise take all smaller ones, then equal ones, then what is missing from the bigger ones.',
      solution: py`
import random

def k_smallest(a, k):
    taken = []
    while k > 0 and a:
        pivot = random.choice(a)
        less = [x for x in a if x < pivot]
        same = [x for x in a if x == pivot]
        if k <= len(less):
            a = less
            continue
        taken += less + same[:k - len(less)]
        k -= len(less) + len(same)
        a = [x for x in a if x > pivot]
    return taken

print(sorted(k_smallest([31, 5, 88, 17, 42], 2)))
`,
      tests: py`
test('sorted(k_smallest([31, 5, 88, 17, 42], 2)) gives [5, 17]', lambda: assert_equal(sorted(k_smallest([31, 5, 88, 17, 42], 2)), [5, 17]))
test('k_smallest([1, 2], 0) gives []', lambda: assert_equal(k_smallest([1, 2], 0), []))
test('sorted(k_smallest([2, 2, 2, 1], 3)) gives [1, 2, 2]', lambda: assert_equal(sorted(k_smallest([2, 2, 2, 1], 3)), [1, 2, 2]))
test('sorted(k_smallest(list(range(50000, 0, -1)), 5)) gives [1, 2, 3, 4, 5]', lambda: assert_equal(sorted(k_smallest(list(range(50000, 0, -1)), 5)), [1, 2, 3, 4, 5]))
test("No sorting inside", lambda: assert_true(source.count("sorted(") <= 1 and ".sort(" not in source, "sorted may only appear in the print line."))
`
    },
    {
      id: 'quickselect-2',
      title: 'The fairest place for the kiosk',
      instructions: `<p>Houses stand along a street at the positions <code>houses</code>. Where should the kiosk stand so that the sum of all distances is as small as possible? Write <code>kiosk(houses)</code>: return this smallest <b>sum</b>. Tip: the best place is a median.</p>`,
      starter: py`
def kiosk(houses):
    pass

print(kiosk([1, 2, 10]))
`,
      hint: 'Find the median, then add up the distances to it. Sorting is fine here, but quickselect would be enough.',
      solution: py`
def kiosk(houses):
    if not houses:
        return 0
    middle = sorted(houses)[len(houses) // 2]
    return sum(abs(h - middle) for h in houses)

print(kiosk([1, 2, 10]))
`,
      tests: py`
test('kiosk([1, 2, 10]) gives 9', lambda: assert_equal(kiosk([1, 2, 10]), 9))
test('kiosk([5]) gives 0', lambda: assert_equal(kiosk([5]), 0))
test('kiosk([]) gives 0', lambda: assert_equal(kiosk([]), 0))
test('kiosk([1, 1, 1, 100]) gives 99', lambda: assert_equal(kiosk([1, 1, 1, 100]), 99))
test('kiosk([0, 10]) gives 10', lambda: assert_equal(kiosk([0, 10]), 10))
`
    }
  ],
  quiz: [
    { q: 'Why is quickselect faster than quicksort?', options: ['It goes on with only one side', 'It has a better pivot', 'It uses more memory'], answer: 0, explain: 'The rest of the list does not matter for the answer.' },
    { q: 'n + n/2 + n/4 + … adds up to about', options: ['n²', 'n log n', '2n'], answer: 2, explain: 'So quickselect is O(n) on average.' },
    { q: 'You need the 1st, 10th, 50th, 90th and 99th percentile, again and again. What is best?', options: ['Quickselect for every question', 'Sort once and then read the positions', 'Bubble sort'], answer: 1, explain: 'After sorting, each question costs one step.' }
  ],
  project: {
    id: 'quickselect-p',
    title: 'Robust statistics',
    instructions: `<p>Write <code>percentile(a, p)</code>: the smallest item so that at least <code>p</code> percent of all items are less than or equal to it (<code>0 &lt; p &lt;= 100</code>). Its position in sorted order is <code>ceil(p / 100 * n) - 1</code>. Then write <code>trimmed_mean(a, cut)</code>: the average without the <code>cut</code> smallest and the <code>cut</code> biggest items. Use your own quickselect for <code>percentile</code>, without sorting.</p>`,
    starter: py`
from math import ceil

def quickselect(a, k):
    pass

def percentile(a, p):
    pass

def trimmed_mean(a, cut):
    pass
`,
    hint: 'Use whole numbers for the position: -(-p * n // 100) - 1. The trimmed mean may simply sort.',
    solution: py`
import random

def quickselect(a, k):
    while True:
        pivot = random.choice(a)
        less = [x for x in a if x < pivot]
        same = a.count(pivot)
        if k < len(less):
            a = less
        elif k < len(less) + same:
            return pivot
        else:
            k -= len(less) + same
            a = [x for x in a if x > pivot]

def percentile(a, p):
    return quickselect(a, -(-p * len(a) // 100) - 1)

def trimmed_mean(a, cut):
    rest = sorted(a)[cut:len(a) - cut]
    return sum(rest) / len(rest)
`,
    tests: py`
test('percentile(list(range(1, 101)), 50) gives 50', lambda: assert_equal(percentile(list(range(1, 101)), 50), 50))
test('percentile(list(range(1, 101)), 99) gives 99', lambda: assert_equal(percentile(list(range(1, 101)), 99), 99))
test('percentile([15, 20, 35, 40, 50], 30) gives 20', lambda: assert_equal(percentile([15, 20, 35, 40, 50], 30), 20))
test('percentile([7], 1) gives 7', lambda: assert_equal(percentile([7], 1), 7))
test('percentile([3, 3, 3], 100) gives 3', lambda: assert_equal(percentile([3, 3, 3], 100), 3))
test('trimmed_mean([1, 5, 6, 7, 1000], 1) gives 6', lambda: assert_equal(trimmed_mean([1, 5, 6, 7, 1000], 1), 6))
test('quickselect([9, 8, 7], 0) gives 7', lambda: assert_equal(quickselect([9, 8, 7], 0), 7))
`
  }
});
