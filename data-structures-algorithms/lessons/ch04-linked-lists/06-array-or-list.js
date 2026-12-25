window.LESSONS.push({
  id: 'array-or-list',
  title: 'Array or Linked List?',
  summary: 'The table everybody learns, and what real computers add to it.',
  sections: [
    {
      heading: 'The table',
      html: `
        <p>On paper it looks even. In practice arrays win more often than the table says. Here is why.</p>`
    },
    {
      heading: 'Memory likes neighbours',
      html: `
        <p>The processor does not fetch one number. It fetches a whole block of neighbours into its <b>cache</b>. In an array the next item is already there. In a linked list the next node can be anywhere, so the processor waits. Read more about the <a href="../computer-fundamentals/index.html#/lesson/cpu-cache/learn">CPU cache</a> and the <a href="../computer-fundamentals/index.html#/lesson/memory-hierarchy/learn">memory hierarchy</a>.</p>
        <p>Each node also carries its links. In Python a small node takes about 48 bytes or more, and a place in a list takes 8.</p>`,
      examples: [
        { code: py`
from time import perf_counter

class Node:
    __slots__ = ("value", "next")
    def __init__(self, value, next):
        self.value, self.next = value, next

n = 100_000
items = list(range(n))
head = None
for x in reversed(items):
    head = Node(x, head)

def walk_list():
    total = 0
    for x in items:
        total += x
    return total

def walk_nodes():
    total, node = 0, head
    while node is not None:
        total += node.value
        node = node.next
    return total

for f in (walk_list, walk_nodes):
    best = 9
    for _ in range(3):
        start = perf_counter()
        f()
        best = min(best, perf_counter() - start)
    print(f"{f.__name__}: {best * 1000:.1f} ms")
` }
      ]
    },
    {
      heading: 'So when do you take a linked list?',
      html: `
        <ul><li>You hold a node and must remove or move it at once: caches, task lists of an operating system.</li><li>Nothing may ever be moved in memory, because others point to it.</li><li>You join and cut long lists often.</li><li>As a part of something bigger: hash tables with chains, graphs, LRU caches.</li></ul>
        <p>In all other cases start with an array.</p>`,
      tip: 'In an interview it is good to say: "Both are <code>O(n)</code> to walk through, but the array is faster in practice, because of the cache."'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Array: read item i <code>O(1)</code></li><li>Array: insert in the middle <code>O(n)</code></li><li>Linked list: read item i <code>O(n)</code></li><li>Linked list: insert at a node you hold <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>Array: only the items</li><li>linked list: one or two links more for each</li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>linked list: you hold the node and move it often</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>array: almost always the better first choice</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'array-or-list-1',
      title: 'Choose',
      instructions: `<p>Write <code>choose(needs)</code>. <code>needs</code> is a set of words. If it contains <code>"by index"</code> return <code>"array"</code>. Otherwise, if it contains <code>"remove a node I hold"</code> or <code>"never move items"</code>, return <code>"linked list"</code>. Otherwise return <code>"array"</code>.</p>`,
      starter: py`
def choose(needs):
    pass

print(choose({"remove a node I hold"}))
`,
      hint: 'Three returns are enough. Check "by index" first.',
      solution: py`
def choose(needs):
    if "by index" in needs:
        return "array"
    if "remove a node I hold" in needs or "never move items" in needs:
        return "linked list"
    return "array"

print(choose({"remove a node I hold"}))
`,
      tests: py`
test('choose({"remove a node I hold"}) gives "linked list"', lambda: assert_equal(choose({"remove a node I hold"}), "linked list"))
test('choose({"never move items"}) gives "linked list"', lambda: assert_equal(choose({"never move items"}), "linked list"))
test('choose({"by index", "never move items"}) gives "array"', lambda: assert_equal(choose({"by index", "never move items"}), "array"))
test('choose(set()) gives "array"', lambda: assert_equal(choose(set()), "array"))
`
    },
    {
      id: 'array-or-list-2',
      title: 'Compare the bill',
      instructions: `<p>Write <code>cheaper(reads, front_inserts, n)</code>. Reading an item by position costs 1 step in an array and <code>n / 2</code> steps on average in a linked list. Inserting in front costs <code>n</code> steps in an array and 1 step in a linked list. Return <code>"array"</code>, <code>"linked list"</code> or <code>"same"</code>.</p>`,
      starter: py`
def cheaper(reads, front_inserts, n):
    pass

print(cheaper(100, 1, 1000))
`,
      hint: 'Add up both bills: array = reads + front_inserts * n, chain = reads * n / 2 + front_inserts.',
      solution: py`
def cheaper(reads, front_inserts, n):
    array = reads + front_inserts * n
    chain = reads * n / 2 + front_inserts
    if array == chain:
        return "same"
    return "array" if array < chain else "linked list"

print(cheaper(100, 1, 1000))
`,
      tests: py`
test('cheaper(100, 1, 1000) gives "array"', lambda: assert_equal(cheaper(100, 1, 1000), "array"))
test('cheaper(1, 100, 1000) gives "linked list"', lambda: assert_equal(cheaper(1, 100, 1000), "linked list"))
test('cheaper(0, 0, 10) gives "same"', lambda: assert_equal(cheaper(0, 0, 10), "same"))
test('cheaper(5, 5, 100) gives "linked list"', lambda: assert_equal(cheaper(5, 5, 100), "linked list"))
`
    }
  ],
  quiz: [
    { q: 'Both walks are <code>O(n)</code>. Why is the array faster?', options: ['It has fewer items', 'Its neighbours are already in the cache of the processor', 'Python knows arrays better'], answer: 1, explain: 'The nodes of a linked list are spread over the memory.' },
    { q: 'Which job really fits a doubly linked list?', options: ['Reading item number 5,000', 'Sorting numbers', 'Moving an item you hold to the front, all the time'], answer: 2, explain: 'No search and no moving of others.' },
    { q: 'What is a good first choice for a row of things in Python?', options: ['A list', 'A linked list', 'A dictionary'], answer: 0, explain: 'Change it only when you measure a problem that another structure solves.' }
  ],
  project: {
    id: 'array-or-list-p',
    title: 'Skipping stones',
    instructions: `<p>A linked list with a helper: write a class <code>Indexed(values)</code>. It builds a linked list and also keeps an array with every 10th node. <code>get(i)</code> starts at the nearest helper node before <code>i</code> and walks the rest. Keep <code>self.steps</code>: how many links the last <code>get</code> followed.</p>`,
    starter: py`
class Indexed:
    def __init__(self, values):
        pass

    def get(self, i):
        pass
`,
    hint: 'While you build, append the node to self.marks when i % 10 == 0. In get, start at self.marks[i // 10] and follow i % 10 links.',
    solution: py`
class Node:
    def __init__(self, value):
        self.value, self.next = value, None

class Indexed:
    def __init__(self, values):
        self.marks, self.steps = [], 0
        last = None
        for i, value in enumerate(values):
            node = Node(value)
            if last is not None:
                last.next = node
            if i % 10 == 0:
                self.marks.append(node)
            last = node

    def get(self, i):
        node, self.steps = self.marks[i // 10], 0
        for _ in range(i % 10):
            node = node.next
            self.steps += 1
        return node.value
`,
    tests: py`
@test("It finds the right items")
def _():
    x = Indexed([v * v for v in range(95)])
    assert_equal([x.get(i) for i in (0, 9, 10, 57, 94)], [0, 81, 100, 3249, 8836])
@test("Never more than 9 steps")
def _():
    x = Indexed(list(range(1000)))
    worst = 0
    for i in range(1000): x.get(i); worst = max(worst, x.steps)
    assert_equal(worst, 9)
`
  }
});
