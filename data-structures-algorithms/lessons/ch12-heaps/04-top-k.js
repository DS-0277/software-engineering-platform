window.LESSONS.push({
  id: 'top-k',
  title: 'Top k and Merging Lists',
  summary: 'The 10 best of a billion, and one long row made from many short ones.',
  sections: [
    {
      heading: 'The podium',
      html: `
        <p>You want the 3 best runners of a million. Do not sort all of them. Keep a podium with 3 places. A new runner is compared only with the <b>weakest on the podium</b>. If the new one is better, the weakest leaves.</p>
        <p>So you need the smallest of the podium again and again. That is a <b>min-heap with k items</b>. It sounds wrong at first: a min-heap for the biggest items. But the smallest one is the guard at the door.</p>
        <p>This needs <code>O(n log k)</code> time and only <code>O(k)</code> memory. The numbers may come from a stream that never ends.</p>`,
      examples: [
        { code: py`
import heapq

def top_k(numbers, k):
    podium = []
    for x in numbers:
        if len(podium) < k:
            heapq.heappush(podium, x)
        elif x > podium[0]:                    # better than the weakest
            heapq.heapreplace(podium, x)       # out with it, in with x
    return sorted(podium, reverse=True)

print(top_k([42, 17, 88, 5, 63, 91, 30], 3))
` }
      ]
    },
    {
      heading: 'Merging k sorted lists',
      html: `
        <p>Merge sort joined two lists. With <code>k</code> lists, a heap holds the <b>front item of each list</b>. Take the smallest, and put the next one from the same list into the heap.</p>
        <p>Python has both built in: <code>heapq.nlargest(k, a)</code> and <code>heapq.merge(*lists)</code>.</p>`,
      examples: [
        { code: py`
import heapq

def merge_all(lists):
    heap = [(row[0], i, 0) for i, row in enumerate(lists) if row]
    heapq.heapify(heap)
    out = []
    while heap:
        value, i, j = heapq.heappop(heap)
        out.append(value)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out

print(merge_all([[1, 5, 9], [2, 3], [4, 6, 7]]))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Top k <code>O(n log k)</code></li><li>Merge k lists <code>O(n log k)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(k)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>big data, small k, streams</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>k is nearly n: just sort</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'top-k-1',
      title: 'k closest to home',
      instructions: `<p><code>houses</code> is a list of points <code>(x, y)</code>. Write <code>closest(houses, k)</code>: the <code>k</code> houses nearest to <code>(0, 0)</code>, nearest first. In a tie, the smaller point first. Use a heap with at most <code>k</code> items.</p>`,
      starter: py`
import heapq

def closest(houses, k):
    pass
`,
      hint: 'nsmallest with a key does it. By hand: a max-heap of the k best, with negative distances.',
      solution: py`
import heapq

def closest(houses, k):
    return heapq.nsmallest(k, houses, key=lambda p: (p[0] ** 2 + p[1] ** 2, p))
`,
      tests: py`
test('closest([(3, 3), (1, 1), (0, 2)], 2) gives [(1, 1), (0, 2)]', lambda: assert_equal(closest([(3, 3), (1, 1), (0, 2)], 2), [(1, 1), (0, 2)]))
test('closest([(5, 0), (0, 5), (3, 4)], 2) gives [(0, 5), (3, 4)]', lambda: assert_equal(closest([(5, 0), (0, 5), (3, 4)], 2), [(0, 5), (3, 4)]))
test('closest([(1, 0)], 3) gives [(1, 0)]', lambda: assert_equal(closest([(1, 0)], 3), [(1, 0)]))
test('closest([], 1) gives []', lambda: assert_equal(closest([], 1), []))
`
    },
    {
      id: 'top-k-2',
      title: 'The best of a stream',
      instructions: `<p>Write a class <code>BestOf(k)</code>: <code>add(x)</code> takes the next number and returns the <b>k-th biggest so far</b>, or <code>None</code> while there are fewer than <code>k</code>.</p>`,
      starter: py`
import heapq

class BestOf:
    def __init__(self, k):
        self.k = k
`,
      hint: 'The top of a min-heap with the k biggest numbers is exactly the k-th biggest.',
      solution: py`
import heapq

class BestOf:
    def __init__(self, k):
        self.k, self.heap = k, []

    def add(self, x):
        heapq.heappush(self.heap, x)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0] if len(self.heap) == self.k else None
`,
      tests: py`
@test("The second biggest so far")
def _(): b = BestOf(2); assert_equal([b.add(x) for x in (5, 3, 9, 7, 1)], [None, 3, 5, 7, 7])
@test("The biggest so far")
def _(): b = BestOf(1); assert_equal([b.add(x) for x in (2, 1, 4)], [2, 2, 4])
@test("It forgets the rest")
def _():
    b = BestOf(3)
    for x in range(1000): b.add(x)
    assert_true(all(len(v) <= 4 for v in vars(b).values() if isinstance(v, (list, set, dict))), "Keep only k numbers.")
`
    }
  ],
  quiz: [
    { q: 'For the 10 <b>biggest</b> numbers of a stream, which heap do you use?', options: ['A min-heap with 10 items', 'A max-heap with all items', 'Two heaps'], answer: 0, explain: 'The weakest of the best ten must be found and replaced quickly.' },
    { q: 'Merging 100 sorted lists: how many items are in the heap at most?', options: ['All', '100', '2'], answer: 1, explain: 'Only the front item of each list.' },
    { q: '<code>heapq.nlargest(k, a)</code> is best when', options: ['k is nearly as big as the list', 'k is 1', 'k is small compared with the list'], answer: 2, explain: 'For k = 1 use max(), for a big k use sorted().' }
  ],
  project: {
    id: 'top-k-p',
    title: 'Close friends in many lists',
    instructions: `<p>You have <code>k</code> sorted lists. Write <code>smallest_range(lists)</code>: the smallest range <code>(a, b)</code> that contains at least one number from <b>each</b> list. Smallest means <code>b − a</code>, and in a tie the smaller <code>a</code>. No list is empty.</p>`,
    starter: py`
import heapq

def smallest_range(lists):
    pass
`,
    hint: 'Put the first item of each list in a heap and remember the biggest of them. The range from the heap\'s smallest to the biggest contains all lists. To make it smaller, only the smallest can move on in its list. Stop when that list is at its end.',
    solution: py`
import heapq

def smallest_range(lists):
    heap = [(row[0], i, 0) for i, row in enumerate(lists)]
    heapq.heapify(heap)
    biggest = max(row[0] for row in lists)
    best = (heap[0][0], biggest)
    while True:
        value, i, j = heap[0]
        if biggest - value < best[1] - best[0]:
            best = (value, biggest)
        if j + 1 == len(lists[i]):
            return best
        nxt = lists[i][j + 1]
        biggest = max(biggest, nxt)
        heapq.heapreplace(heap, (nxt, i, j + 1))
`,
    tests: py`
test('smallest_range([[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]]) gives (20, 24)', lambda: assert_equal(smallest_range([[4, 10, 15, 24, 26], [0, 9, 12, 20], [5, 18, 22, 30]]), (20, 24)))
test('smallest_range([[1, 2, 3], [1, 2, 3]]) gives (1, 1)', lambda: assert_equal(smallest_range([[1, 2, 3], [1, 2, 3]]), (1, 1)))
test('smallest_range([[7]]) gives (7, 7)', lambda: assert_equal(smallest_range([[7]]), (7, 7)))
test('smallest_range([[1, 9], [5]]) gives (1, 5)', lambda: assert_equal(smallest_range([[1, 9], [5]]), (1, 5)))
def _quick():
    from time import perf_counter
    L = [list(range(i, 200000, 50)) for i in range(50)]; s = perf_counter(); assert_equal(smallest_range(L), (0, 49)); assert_true(perf_counter() - s < 2)
test("50 lists with 4000 numbers", _quick)
`
  }
});
