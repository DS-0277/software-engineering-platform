window.LESSONS.push({
  id: 'running-median',
  title: 'The Running Median',
  summary: 'Numbers arrive one by one, and after each one you know the middle. Two heaps look at each other.',
  sections: [
    {
      heading: 'Two halves',
      html: `
        <p>Split the numbers into a small half and a big half. The middle lies exactly between them. So you need the <b>biggest of the small half</b> and the <b>smallest of the big half</b>. That is a max-heap and a min-heap, back to back.</p>
        <p>Two rules:</p>
        <ol><li>Everything in <code>low</code> is at most as big as everything in <code>high</code>.</li><li><code>low</code> has the same number of items as <code>high</code>, or one more.</li></ol>
        <p>Look at the steps 1 to 3. Each number travels through both heaps, and so rule 1 is always kept, without a single <code>if</code> about the value.</p>`,
      examples: [
        { code: py`
import heapq

class RunningMedian:
    def __init__(self):
        self.low, self.high = [], []        # low holds negative numbers: a max-heap

    def add(self, x):
        heapq.heappush(self.low, -x)                              # 1. into the low half
        heapq.heappush(self.high, -heapq.heappop(self.low))       # 2. its biggest goes over
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))   # 3. and one back if needed

    def median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2

m = RunningMedian()
for x in (5, 15, 1, 3, 8):
    m.add(x)
    print(x, "->", m.median())
` }
      ]
    },
    {
      heading: 'Compare the alternatives',
      html: `
        <ul><li>Sort again after each number: <code>O(n log n)</code> for each one.</li><li>Keep a sorted list with <code>insort</code>: <code>O(n)</code> for each one, fine for small <code>n</code>.</li><li>Two heaps: <code>O(log n)</code> for each one, and the median in <code>O(1)</code>.</li></ul>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add <code>O(log n)</code></li><li>Median <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>the middle of a stream</li><li>schedules with "best now" and "available later"</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>old numbers must leave again: more work, see the project</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'running-median-1',
      title: 'Which half?',
      instructions: `<p><code>low</code> is the sorted small half, <code>high</code> is the sorted big half (plain lists here). Write <code>balanced(low, high)</code>: are both rules kept?</p>`,
      starter: py`
def balanced(low, high):
    pass
`,
      hint: 'Rule 2: the difference len(low) - len(high) is 0 or 1. Rule 1: low[-1] <= high[0], if both have items.',
      solution: py`
def balanced(low, high):
    if len(low) - len(high) not in (0, 1):
        return False
    return not low or not high or low[-1] <= high[0]
`,
      tests: py`
test('balanced([1, 3], [5, 8]) gives True', lambda: assert_equal(balanced([1, 3], [5, 8]), True))
test('balanced([1, 3, 5], [8, 9]) gives True', lambda: assert_equal(balanced([1, 3, 5], [8, 9]), True))
test('balanced([1], [2, 3]) gives False', lambda: assert_equal(balanced([1], [2, 3]), False))
test('balanced([1, 6], [5, 8]) gives False', lambda: assert_equal(balanced([1, 6], [5, 8]), False))
test('balanced([], []) gives True', lambda: assert_equal(balanced([], []), True))
`
    },
    {
      id: 'running-median-2',
      title: 'The richest start-up',
      instructions: `<p>You have <code>money</code>. Each project <code>(cost, profit)</code> needs <code>cost</code> to start. You get the cost back and the profit on top. You can do at most <code>k</code> projects, one after the other. Write <code>richest(k, money, projects)</code>: the most money you can have at the end.</p>`,
      starter: py`
import heapq

def richest(k, money, projects):
    pass
`,
      hint: 'Sort by cost. Before each choice, move all projects that you can pay for now into a max-heap of profits, and take the best.',
      solution: py`
import heapq

def richest(k, money, projects):
    waiting = sorted(projects)
    heap, i = [], 0
    for _ in range(k):
        while i < len(waiting) and waiting[i][0] <= money:
            heapq.heappush(heap, -waiting[i][1])
            i += 1
        if not heap:
            break
        money -= heapq.heappop(heap)
    return money
`,
      tests: py`
test('richest(2, 0, [(0, 1), (1, 2), (1, 3)]) gives 4', lambda: assert_equal(richest(2, 0, [(0, 1), (1, 2), (1, 3)]), 4))
test('richest(3, 0, [(0, 1), (1, 2), (2, 3)]) gives 6', lambda: assert_equal(richest(3, 0, [(0, 1), (1, 2), (2, 3)]), 6))
test('richest(1, 5, []) gives 5', lambda: assert_equal(richest(1, 5, []), 5))
test('richest(5, 1, [(9, 100)]) gives 1', lambda: assert_equal(richest(5, 1, [(9, 100)]), 1))
`
    }
  ],
  quiz: [
    { q: 'Why is the low half a <b>max</b>-heap?', options: ['We need its biggest item, which stands next to the middle', 'It is smaller', 'Python has only max-heaps'], answer: 0, explain: 'The median is built from the two items that touch each other.' },
    { q: 'low has 4 items, high has 3. What is the median?', options: ['The smallest of high', 'The average of both tops', 'The biggest of low'], answer: 2, explain: 'With an odd number of items, the extra one is in the middle.' },
    { q: 'How do you make a max-heap with heapq in Python 3.13?', options: ['<code>heapq.maxheap()</code>', 'Store the negative numbers', 'Sort backwards'], answer: 1, explain: 'The smallest of the negatives is the biggest number. Since 3.14 there are functions with <code>_max</code>.' }
  ],
  project: {
    id: 'running-median-p',
    title: 'A sliding median',
    instructions: `<p>Write <code>sliding_median(numbers, k)</code>: the median of each window of <code>k</code> neighbours. Old numbers must leave. Use the two heaps and <b>lazy deletion</b>: count which numbers should be gone, and throw them away only when they come to the top. Or use a sorted window with <code>bisect</code>. That is <code>O(n · k)</code>, but quick enough for the tests here.</p>`,
    starter: py`
def sliding_median(numbers, k):
    pass

print(sliding_median([1, 3, -1, -3, 5, 3, 6, 7], 3))
`,
    hint: 'Sorted window: insort the new number, delete the old one at bisect_left. The median is window[k // 2], or the average of the two middle ones.',
    solution: py`
from bisect import bisect_left, insort

def sliding_median(numbers, k):
    window, out = [], []
    for i, x in enumerate(numbers):
        insort(window, x)
        if len(window) > k:
            window.pop(bisect_left(window, numbers[i - k]))
        if len(window) == k:
            mid = window[k // 2]
            out.append(mid if k % 2 else (window[k // 2 - 1] + mid) / 2)
    return out

print(sliding_median([1, 3, -1, -3, 5, 3, 6, 7], 3))
`,
    tests: py`
test('sliding_median([1, 3, -1, -3, 5, 3, 6, 7], 3) gives [1, -1, -1, 3, 5, 6]', lambda: assert_equal(sliding_median([1, 3, -1, -3, 5, 3, 6, 7], 3), [1, -1, -1, 3, 5, 6]))
test('sliding_median([1, 2, 3, 4], 2) gives [1.5, 2.5, 3.5]', lambda: assert_equal(sliding_median([1, 2, 3, 4], 2), [1.5, 2.5, 3.5]))
test('sliding_median([5], 1) gives [5]', lambda: assert_equal(sliding_median([5], 1), [5]))
test('sliding_median([2, 2, 2], 3) gives [2]', lambda: assert_equal(sliding_median([2, 2, 2], 3), [2]))
def _all():
    import random, statistics
    from time import perf_counter
    r = random.Random(5); a = [r.randrange(100) for _ in range(300)]
    for k in (1, 4, 7): assert_equal(sliding_median(a, k), [statistics.median(a[i:i + k]) for i in range(len(a) - k + 1)])
    b = [r.randrange(10 ** 6) for _ in range(20000)]; s = perf_counter(); sliding_median(b, 1000); assert_true(perf_counter() - s < 2, "Do not sort each window again.")
test("Random numbers, and a long stream", _all)
`
  }
});
