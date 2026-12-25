window.LESSONS.push({
  id: 'choose-ordered',
  title: 'Choosing an Ordered Structure',
  summary: 'Sorted list, balanced tree, B-tree, skip list or hash table? Ask four questions.',
  sections: [
    {
      heading: 'The four questions',
      html: `
        <ol><li>Do I need <b>order</b> at all? If I only ask "is it there?", a hash table is enough.</li><li>Do the keys <b>change</b>? If not, a sorted array with binary search is unbeatable.</li><li>Does the data live in <b>memory</b> or on a <b>disk</b>?</li><li>How much is there <b>really</b>? For a thousand items, everything is quick.</li></ol>`
    },
    {
      heading: 'What your language offers',
      html: `
        <ul><li><b>Python</b> has no balanced tree. Use <code>bisect</code> with a list. Inserting is <code>O(n)</code>, but moving items in memory is so quick that it is fine up to about a hundred thousand items. The package <code>sortedcontainers</code> goes further.</li><li><b>Java</b>: <code>TreeMap</code>. <b>C++</b>: <code>std::map</code>. <b>Rust</b>: <code>BTreeMap</code>, a B-tree in memory. <b>JavaScript</b>: nothing built in. <code>Map</code> keeps the order of insertion, not the sorted order.</li></ul>
        <p>In theory a balanced tree is far better. In practice the simple list wins for a long time, because computers are very quick at moving neighbouring memory. Measure before you build something clever.</p>`,
      examples: [
        { code: py`
from bisect import insort
from time import perf_counter
import random

random.seed(1)
for n in (1_000, 10_000, 50_000):
    numbers = [random.random() for _ in range(n)]
    start, kept = perf_counter(), []
    for x in numbers:
        insort(kept, x)
    print(f"{n:>6} inserts: {(perf_counter() - start) * 1000:7.1f} ms")
` }
      ]
    },
    {
      heading: 'A sorted list in blocks',
      html: `
        <p>There is a nice idea between both worlds: keep many short sorted lists of about 1000 items. To insert, find the right block with binary search and insert there. If a block gets too long, split it. This is a B-tree with two levels, and it is how <code>sortedcontainers</code> works.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Sorted array: find <code>O(log n), insert O(n)</code></li><li>Balanced tree, skip list, B-tree: all <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>see the four questions</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>choosing the most complicated one first</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'choose-ordered-1',
      title: 'Choose for me',
      instructions: `<p>Write <code>choose(needs_order, changes, on_disk)</code>: returns <code>"hash table"</code> if no order is needed. Otherwise <code>"B-tree"</code> if it is on a disk. Otherwise <code>"sorted array"</code> if nothing changes, else <code>"balanced tree"</code>.</p>`,
      starter: py`
def choose(needs_order, changes, on_disk):
    pass
`,
      hint: 'Ask in the same order as in the text.',
      solution: py`
def choose(needs_order, changes, on_disk):
    if not needs_order:
        return "hash table"
    if on_disk:
        return "B-tree"
    return "balanced tree" if changes else "sorted array"
`,
      tests: py`
test('choose(False, True, False) gives "hash table"', lambda: assert_equal(choose(False, True, False), "hash table"))
test('choose(True, True, True) gives "B-tree"', lambda: assert_equal(choose(True, True, True), "B-tree"))
test('choose(True, False, False) gives "sorted array"', lambda: assert_equal(choose(True, False, False), "sorted array"))
test('choose(True, True, False) gives "balanced tree"', lambda: assert_equal(choose(True, True, False), "balanced tree"))
`
    },
    {
      id: 'choose-ordered-2',
      title: 'Nearest appointment',
      instructions: `<p>A calendar holds start times as numbers. Write a class <code>Calendar</code> with <code>add(time)</code> and <code>next_after(time)</code>: the first time that is <b>later</b>, or <code>None</code>. Use a sorted list.</p>`,
      starter: py`
class Calendar:
    pass
`,
      hint: 'insort for add, bisect_right for next_after.',
      solution: py`
from bisect import bisect_right, insort

class Calendar:
    def __init__(self):
        self.times = []

    def add(self, time):
        insort(self.times, time)

    def next_after(self, time):
        i = bisect_right(self.times, time)
        return self.times[i] if i < len(self.times) else None
`,
      tests: py`
@test("The next one")
def _():
    c = Calendar()
    for t in (900, 1430, 1100): c.add(t)
    assert_equal([c.next_after(800), c.next_after(900), c.next_after(1200), c.next_after(1430)], [900, 1100, 1430, None])
@test("Empty")
def _(): assert_equal(Calendar().next_after(0), None)
`
    }
  ],
  quiz: [
    { q: 'You need to look up customers by number, nothing else. Which one?', options: ['A hash table', 'A red-black tree', 'A skip list'], answer: 0, explain: 'Without a need for order, it is the simplest and the quickest.' },
    { q: 'Why does a plain sorted list in Python do so well in practice?', options: ['Inserting is O(1)', 'Moving neighbouring items in memory is extremely quick', 'It is a hidden tree'], answer: 1, explain: 'The O(n) has a very small constant.' },
    { q: 'A database index on a disk with ranges such as "orders in May". Which one?', options: ['A hash table', 'An AVL tree', 'A B+ tree'], answer: 2, explain: 'Few levels, and linked leaves for ranges.' }
  ],
  project: {
    id: 'choose-ordered-p',
    title: 'A block list',
    instructions: `<p>Write a class <code>BlockList(size)</code>: <code>add(x)</code> keeps everything sorted in blocks of at most <code>size</code> items. If a block gets longer, split it in half. Also <code>x in b</code>, <code>len(b)</code>, <code>to_list()</code> and <code>kth(k)</code> (the k-th smallest, from 0). Equal items are allowed.</p>`,
    starter: py`
class BlockList:
    def __init__(self, size):
        self.size = size
`,
    hint: 'Keep self.blocks, a list of lists. The right block for x is the first one whose last item is at least x, or else the last block. kth goes over the lengths of the blocks.',
    solution: py`
from bisect import bisect_left, insort

class BlockList:
    def __init__(self, size):
        self.size, self.blocks, self.n = size, [], 0

    def _block(self, x):
        i = bisect_left([b[-1] for b in self.blocks], x)
        return min(i, len(self.blocks) - 1)

    def add(self, x):
        self.n += 1
        if not self.blocks:
            self.blocks.append([x])
            return
        i = self._block(x)
        block = self.blocks[i]
        insort(block, x)
        if len(block) > self.size:
            half = len(block) // 2
            self.blocks[i:i + 1] = [block[:half], block[half:]]

    def __contains__(self, x):
        if not self.blocks:
            return False
        block = self.blocks[self._block(x)]
        i = bisect_left(block, x)
        return i < len(block) and block[i] == x

    def __len__(self):
        return self.n

    def to_list(self):
        return [x for b in self.blocks for x in b]

    def kth(self, k):
        for block in self.blocks:
            if k < len(block):
                return block[k]
            k -= len(block)
        return None
`,
    tests: py`
import random
@test("Sorted, with doubles")
def _():
    b = BlockList(3)
    for x in (5, 1, 4, 1, 9, 5, 2): b.add(x)
    assert_equal([b.to_list(), len(b), 4 in b, 3 in b], [[1, 1, 2, 4, 5, 5, 9], 7, True, False])
@test("The k-th one")
def _():
    b = BlockList(4)
    for x in range(20, 0, -1): b.add(x)
    assert_equal([b.kth(0), b.kth(7), b.kth(19), b.kth(20)], [1, 8, 20, None])
@test("Empty")
def _(): b = BlockList(2); assert_equal([len(b), 1 in b, b.to_list()], [0, False, []])
@test("5000 random numbers")
def _():
    r = random.Random(2); xs = [r.randrange(10 ** 6) for _ in range(5000)]; b = BlockList(100)
    for x in xs: b.add(x)
    assert_equal(b.to_list(), sorted(xs))
`
  }
});
