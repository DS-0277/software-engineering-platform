window.LESSONS.push({
  id: 'heapsort',
  title: 'Heapsort',
  summary: 'Take the biggest again and again. All in the same list, and never slow.',
  sections: [
    {
      heading: 'The idea',
      html: `
        <ol><li>Build a <b>max-heap</b>: the biggest at the top. That is <code>O(n)</code>.</li><li>Swap the top with the last item. The biggest is now at its final place at the end.</li><li>The heap is one shorter. Let the new top sink.</li><li>Repeat until the heap has one item.</li></ol>`,
      examples: [
        { code: py`
def heapsort(a):
    def sink(i, end):
        while (child := 2 * i + 1) < end:
            if child + 1 < end and a[child + 1] > a[child]:   # now the BIGGER child
                child += 1
            if a[i] >= a[child]:
                return
            a[i], a[child] = a[child], a[i]
            i = child

    for i in range(len(a) // 2 - 1, -1, -1):
        sink(i, len(a))
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sink(0, end)
    return a

print(heapsort([5, 2, 9, 1, 7, 3]))
` }
      ]
    },
    {
      heading: 'Good and not so good',
      html: `
        <p>Heapsort is the only one that has both: always <code>O(n log n)</code> <b>and</b> <code>O(1)</code> extra memory. So it is the safety net in introsort (Chapter 9).</p>
        <p>But it jumps around in memory, from <code>i</code> to <code>2i + 1</code>. Computers like to read neighbours. So in practice a good quicksort is usually two or three times faster. And it is not stable.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Always <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>memory is tight and it must never be slow</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>equal items must keep their order</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'heapsort-1',
      title: 'Only the biggest k',
      instructions: `<p>Write <code>biggest_k(a, k)</code>: the <code>k</code> biggest items, the biggest first. Build a heap in <code>O(n)</code> and take <code>k</code> items: <code>O(n + k log n)</code>. Use <code>heapq</code> with the <b>negative numbers trick</b>: a min-heap of <code>-x</code> has the biggest at the top.</p>`,
      starter: py`
import heapq

def biggest_k(a, k):
    pass

print(biggest_k([5, 2, 9, 1, 7], 2))
`,
      hint: 'heap = [-x for x in a], heapify, then pop k times and turn the sign back.',
      solution: py`
import heapq

def biggest_k(a, k):
    heap = [-x for x in a]
    heapq.heapify(heap)
    return [-heapq.heappop(heap) for _ in range(min(k, len(heap)))]

print(biggest_k([5, 2, 9, 1, 7], 2))
`,
      tests: py`
test('biggest_k([5, 2, 9, 1, 7], 2) gives [9, 7]', lambda: assert_equal(biggest_k([5, 2, 9, 1, 7], 2), [9, 7]))
test('biggest_k([1], 5) gives [1]', lambda: assert_equal(biggest_k([1], 5), [1]))
test('biggest_k([], 3) gives []', lambda: assert_equal(biggest_k([], 3), []))
test('biggest_k([3, 3, 1], 2) gives [3, 3]', lambda: assert_equal(biggest_k([3, 3, 1], 2), [3, 3]))
`
    },
    {
      id: 'heapsort-2',
      title: 'Almost sorted',
      instructions: `<p>In this list, every item is at most <code>k</code> places away from its sorted place. Write <code>sort_near(a, k)</code>: sorts it in <code>O(n log k)</code> with a small heap.</p>`,
      starter: py`
import heapq

def sort_near(a, k):
    pass
`,
      hint: 'The smallest item is among the first k + 1. Keep a heap with k + 1 items: push the next one, pop the smallest.',
      solution: py`
import heapq

def sort_near(a, k):
    heap, out = a[:k + 1], []
    heapq.heapify(heap)
    for x in a[k + 1:]:
        out.append(heapq.heappushpop(heap, x))
    while heap:
        out.append(heapq.heappop(heap))
    return out
`,
      tests: py`
test('sort_near([3, 1, 2, 5, 4], 2) gives [1, 2, 3, 4, 5]', lambda: assert_equal(sort_near([3, 1, 2, 5, 4], 2), [1, 2, 3, 4, 5]))
test('sort_near([1, 2, 3], 0) gives [1, 2, 3]', lambda: assert_equal(sort_near([1, 2, 3], 0), [1, 2, 3]))
test('sort_near([], 3) gives []', lambda: assert_equal(sort_near([], 3), []))
test('sort_near([2, 1, 4, 3, 6, 5], 1) gives [1, 2, 3, 4, 5, 6]', lambda: assert_equal(sort_near([2, 1, 4, 3, 6, 5], 1), [1, 2, 3, 4, 5, 6]))
`
    }
  ],
  quiz: [
    { q: 'Why does heapsort use a <b>max</b>-heap to sort from small to big?', options: ['The biggest item goes to the free place at the end', 'A min-heap cannot be sorted', 'It is a mistake in the books'], answer: 0, explain: 'The sorted part grows from the right, inside the same list.' },
    { q: 'What is special about heapsort?', options: ['It is stable', 'It needs no comparisons', 'It is never slow and needs no extra memory'], answer: 2, explain: 'Merge sort needs O(n) memory, and quicksort can be slow.' },
    { q: 'Why is it often slower than quicksort in practice?', options: ['It does more rounds', 'It jumps around in memory', 'It uses recursion'], answer: 1, explain: 'Processors read neighbouring memory much faster.' }
  ],
  project: {
    id: 'heapsort-p',
    title: 'Python\'s new max-heap, by hand',
    instructions: `<p>Since Python 3.14, <code>heapq</code> has functions for max-heaps, such as <code>heapify_max</code> and <code>heappop_max</code>. This page runs Python 3.13, so write them yourself: <code>heapify_max(a)</code>, <code>heappush_max(a, x)</code>, <code>heappop_max(a)</code>. They change the list, and the biggest is always <code>a[0]</code>. They must also work for texts, so the trick with the minus sign does not help.</p>`,
    starter: py`
def heapify_max(a):
    pass

def heappush_max(a, x):
    pass

def heappop_max(a):
    pass
`,
    hint: 'Take the code from Lesson 1 and turn the comparisons round.',
    solution: py`
def _sink(a, i):
    while (child := 2 * i + 1) < len(a):
        if child + 1 < len(a) and a[child + 1] > a[child]:
            child += 1
        if a[i] >= a[child]:
            return
        a[i], a[child] = a[child], a[i]
        i = child

def heapify_max(a):
    for i in range(len(a) // 2 - 1, -1, -1):
        _sink(a, i)

def heappush_max(a, x):
    a.append(x)
    i = len(a) - 1
    while i and a[i] > a[(i - 1) // 2]:
        a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]
        i = (i - 1) // 2

def heappop_max(a):
    a[0], a[-1] = a[-1], a[0]
    biggest = a.pop()
    _sink(a, 0)
    return biggest
`,
    tests: py`
import random
@test("Texts")
def _():
    a = ["pen", "map", "tea", "cup"]; heapify_max(a); heappush_max(a, "zoo"); assert_equal([heappop_max(a) for _ in range(5)], ["zoo", "tea", "pen", "map", "cup"])
@test("The rule holds after building")
def _():
    r = random.Random(1); a = [r.randrange(50) for _ in range(60)]; heapify_max(a); assert_true(all(a[(i - 1) // 2] >= a[i] for i in range(1, 60)))
@test("Random numbers")
def _():
    r = random.Random(2); xs = [r.randrange(50) for _ in range(100)]; a = []
    for x in xs: heappush_max(a, x)
    assert_equal([heappop_max(a) for _ in xs], sorted(xs, reverse=True))
`
  }
});
