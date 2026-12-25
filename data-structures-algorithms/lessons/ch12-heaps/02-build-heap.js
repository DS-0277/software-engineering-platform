window.LESSONS.push({
  id: 'build-heap',
  title: 'Building a Heap Quickly',
  summary: 'A million numbers are already there. Pushing them one by one is not the best way.',
  sections: [
    {
      heading: 'From the bottom up',
      html: `
        <p>Pushing <code>n</code> items costs <code>O(n log n)</code>. There is a better way, called <b>heapify</b>. Take the list as it is. The leaves are already small heaps. Start at the last node <b>with</b> a child, and let it sink. Then the one before it, and so on up to the root.</p>`,
      examples: [
        { code: py`
def sink(a, i, end):
    while (child := 2 * i + 1) < end:
        if child + 1 < end and a[child + 1] < a[child]:
            child += 1
        if a[i] <= a[child]:
            return
        a[i], a[child] = a[child], a[i]
        i = child

def heapify(a):
    for i in range(len(a) // 2 - 1, -1, -1):
        sink(a, i, len(a))
    return a

print(heapify([9, 4, 7, 1, 8, 2, 6]))
` }
      ]
    },
    {
      heading: 'Why is this O(n)?',
      html: `
        <p>It looks like <code>n/2</code> times <code>log n</code>. But look closer: half of the nodes are leaves and do not move at all. A quarter can sink one step, an eighth two steps, and so on. Only the root can sink the whole way. The sum <code>n/4 · 1 + n/8 · 2 + n/16 · 3 + …</code> is less than <code>n</code>.</p>
        <p>With pushing it is the other way round: the many items at the bottom may have to climb the whole way up.</p>`,
      examples: [
        { code: py`
import heapq

def swaps_push(numbers):
    a, swaps = [], 0
    for x in numbers:
        a.append(x)
        i = len(a) - 1
        while i and a[i] < a[(i - 1) // 2]:
            a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]
            i, swaps = (i - 1) // 2, swaps + 1
    return swaps

def swaps_heapify(a):
    swaps = 0
    for start in range(len(a) // 2 - 1, -1, -1):
        i = start
        while (c := 2 * i + 1) < len(a):
            c += c + 1 < len(a) and a[c + 1] < a[c]
            if a[i] <= a[c]:
                break
            a[i], a[c] = a[c], a[i]
            i, swaps = c, swaps + 1
    return swaps

for n in (1000, 10000):
    print(n, "push:", swaps_push(range(n, 0, -1)), " heapify:", swaps_heapify(list(range(n, 0, -1))))
` }
      ],
      tip: 'In Python: <code>heapq.heapify(a)</code>. It changes the list itself and returns <code>None</code>.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Heapify <code>O(n)</code></li><li>n pushes <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>all items are known at the start</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>they arrive one by one: push</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'build-heap-1',
      title: 'One sinks',
      instructions: `<p>Write <code>sink(a, i)</code>: lets item <code>i</code> sink until the heap rule holds below it, and returns its new position.</p>`,
      starter: py`
def sink(a, i):
    pass
`,
      hint: 'Choose the smaller child. Stop if there is none or if it is not smaller.',
      solution: py`
def sink(a, i):
    while (child := 2 * i + 1) < len(a):
        if child + 1 < len(a) and a[child + 1] < a[child]:
            child += 1
        if a[i] <= a[child]:
            break
        a[i], a[child] = a[child], a[i]
        i = child
    return i
`,
      tests: py`
def go(a, i): return [sink(a, i), a]
@test("Two steps down")
def _(): assert_equal(go([9, 1, 2, 3, 4], 0), [3, [1, 3, 2, 9, 4]])
@test("Already right")
def _(): assert_equal(go([1, 5, 2], 0), [0, [1, 5, 2]])
@test("A leaf")
def _(): assert_equal(go([1, 5, 2], 2), [2, [1, 5, 2]])
@test("Only one child")
def _(): assert_equal(go([3, 1], 0), [1, [1, 3]])
`
    },
    {
      id: 'build-heap-2',
      title: 'How far can they sink?',
      instructions: `<p>Write <code>most_steps(n)</code>: add up for a heap with <code>n</code> items how many steps each node can sink at most (the height of its subtree). It must be less than <code>n</code>.</p>`,
      starter: py`
def most_steps(n):
    pass

print(most_steps(7))
`,
      hint: 'For each i, go to the left child 2i + 1 as long as it exists, and count.',
      solution: py`
def most_steps(n):
    total = 0
    for i in range(n // 2):
        while (i := 2 * i + 1) < n:
            total += 1
    return total

print(most_steps(7))
`,
      tests: py`
test('most_steps(1) gives 0', lambda: assert_equal(most_steps(1), 0))
test('most_steps(7) gives 4', lambda: assert_equal(most_steps(7), 4))
test('most_steps(15) gives 11', lambda: assert_equal(most_steps(15), 11))
test('most_steps(1000) < 1000 gives True', lambda: assert_equal(most_steps(1000) < 1000, True))
`
    }
  ],
  quiz: [
    { q: 'Where does heapify start?', options: ['At the root', 'At the last node that has a child', 'At the last leaf'], answer: 1, explain: 'The leaves are already heaps with one item.' },
    { q: 'Why is heapify O(n)?', options: ['Most nodes are near the bottom and can sink only a little', 'It skips half of the numbers for ever', 'The list is sorted before'], answer: 0, explain: 'Only one node, the root, can sink the full height.' },
    { q: 'What does <code>heapq.heapify(a)</code> return?', options: ['The heap', 'The smallest item', '<code>None</code>, because it changes <code>a</code> itself'], answer: 2, explain: 'A classic mistake is <code>a = heapq.heapify(a)</code>.' }
  ],
  project: {
    id: 'build-heap-p',
    title: 'A heap with more children',
    instructions: `<p>In a <b>d-ary heap</b> every node has <code>d</code> children. The tree is flatter: pushing is cheaper, popping compares more. The children of <code>i</code> are <code>d·i + 1</code> to <code>d·i + d</code>, the parent is <code>(i − 1) // d</code>. Write a class <code>DHeap(items, d)</code> that builds the heap in <code>O(n)</code>, with <code>push(x)</code>, <code>pop()</code> and <code>peek()</code>.</p>`,
    starter: py`
class DHeap:
    def __init__(self, items, d):
        self.a, self.d = list(items), d
`,
    hint: 'The smallest child is min(range(first, last), key=self.a.__getitem__). Heapify starts at (n - 2) // d.',
    solution: py`
class DHeap:
    def __init__(self, items, d):
        self.a, self.d = list(items), d
        for i in range((len(self.a) - 2) // d, -1, -1):
            self._sink(i)

    def _sink(self, i):
        a, d = self.a, self.d
        while d * i + 1 < len(a):
            child = min(range(d * i + 1, min(d * i + d + 1, len(a))), key=a.__getitem__)
            if a[i] <= a[child]:
                return
            a[i], a[child] = a[child], a[i]
            i = child

    def push(self, x):
        a, i = self.a, len(self.a)
        a.append(x)
        while i and a[i] < a[(i - 1) // self.d]:
            p = (i - 1) // self.d
            a[i], a[p] = a[p], a[i]
            i = p

    def pop(self):
        a = self.a
        a[0], a[-1] = a[-1], a[0]
        smallest = a.pop()
        self._sink(0)
        return smallest

    def peek(self):
        return self.a[0]
`,
    tests: py`
import random
def rule(h): return all(h.a[(i - 1) // h.d] <= h.a[i] for i in range(1, len(h.a)))
for d in (2, 3, 4, 8):
    def check(d=d):
        r = random.Random(d); xs = [r.randrange(99) for _ in range(200)]; h = DHeap(xs, d); assert_true(rule(h), "The heap rule is broken after building.")
        h.push(-5); h.push(50); assert_equal(h.peek(), -5); assert_true(rule(h), "The heap rule is broken after push.")
        assert_equal([h.pop() for _ in range(202)], sorted(xs + [-5, 50]))
    test(f"{d} children", check)
@test("Empty and one")
def _(): h = DHeap([], 3); h.push(4); assert_equal(h.pop(), 4)
`
  }
});
