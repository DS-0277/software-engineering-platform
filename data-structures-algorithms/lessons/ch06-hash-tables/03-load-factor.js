window.LESSONS.push({
  id: 'load-factor',
  title: 'Load and Resizing',
  summary: 'A hash table is quick only while it has room. So it measures how full it is, and moves in time.',
  sections: [
    {
      heading: 'How full is it?',
      html: `
        <p>The <b>load factor</b> is the number of keys divided by the number of boxes. With 6 keys in 8 boxes it is 0.75.</p>
        <ul><li>With chaining it is also the average length of a chain. A load of 2 means about two keys in each box.</li><li>With open addressing it can never be more than 1, and it gets very slow near 1.</li></ul>
        <p>Up to about three quarters it is fine. Then it explodes.</p>`,
      examples: [
        { code: py`
import random

def average_probes(load, size=4096):
    random.seed(2)
    boxes = [False] * size
    for _ in range(int(size * load)):
        i = random.randrange(size)
        while boxes[i]:
            i = (i + 1) % size
        boxes[i] = True
    total = 0
    for start in range(size):
        i = start
        total += 1
        while boxes[i]:
            i = (i + 1) % size
            total += 1
    return total / size

for load in (0.25, 0.5, 0.75, 0.9, 0.95):
    print(f"load {load:.2f}: {average_probes(load):6.1f} boxes")
` }
      ]
    },
    {
      heading: 'Growing: everybody gets a new number',
      html: `
        <p>When the load passes a limit, the table takes twice as many boxes. But you cannot just copy the old boxes. The box number is <code>hash % size</code>, and <code>size</code> has changed. Every key must be placed again. This is called <b>rehashing</b>.</p>
        <p>One rehash costs <code>O(n)</code>. Because the size doubles, it is rare, and adding is still <code>O(1)</code> <b>amortized</b>. It is the same argument as for dynamic arrays.</p>`,
      tip: 'If you know that a million keys will come, many languages let you ask for the size at once. Then nothing has to move.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add <code>O(1) amortized</code></li><li>One rehash <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>about 1.3 to 2 boxes for each key</p></div><div style="--cc:#48691f"><b>Use it when</b><p>almost always: the table does it for you</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>a program may never stop for a moment: grow in small steps instead</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'load-factor-1',
      title: 'Time to grow?',
      instructions: `<p>Write <code>should_grow(keys, boxes)</code>: <code>True</code> when the load is <b>above</b> two thirds. Use whole numbers only, no division.</p>`,
      starter: py`
def should_grow(keys, boxes):
    pass

print(should_grow(6, 8))
`,
      hint: 'keys / boxes > 2 / 3 is the same as 3 * keys > 2 * boxes.',
      solution: py`
def should_grow(keys, boxes):
    return 3 * keys > 2 * boxes

print(should_grow(6, 8))
`,
      tests: py`
test('should_grow(6, 8) gives True', lambda: assert_equal(should_grow(6, 8), True))
test('should_grow(5, 8) gives False', lambda: assert_equal(should_grow(5, 8), False))
test('should_grow(2, 3) gives False', lambda: assert_equal(should_grow(2, 3), False))
test('should_grow(0, 8) gives False', lambda: assert_equal(should_grow(0, 8), False))
`
    },
    {
      id: 'load-factor-2',
      title: 'Rehash',
      instructions: `<p><code>boxes</code> is a flat list with whole numbers or <code>None</code> (linear probing). Write <code>rehash(boxes)</code>: a new list with twice as many boxes, in which every key has its correct place. Go through the old boxes from left to right.</p>`,
      starter: py`
def rehash(boxes):
    pass

print(rehash([8, 4, None, 7]))
`,
      hint: 'For each key start at key % (2 * old size) and go on to the next free box.',
      solution: py`
def rehash(boxes):
    size = 2 * len(boxes)
    new = [None] * size
    for key in boxes:
        if key is not None:
            i = key % size
            while new[i] is not None:
                i = (i + 1) % size
            new[i] = key
    return new

print(rehash([8, 4, None, 7]))
`,
      tests: py`
test('rehash([8, 4, None, 7]) gives [8, None, None, None, 4, None, None, 7]', lambda: assert_equal(rehash([8, 4, None, 7]), [8, None, None, None, 4, None, None, 7]))
test('rehash([None]) gives [None, None]', lambda: assert_equal(rehash([None]), [None, None]))
test('rehash([2, 0]) gives [0, None, 2, None]', lambda: assert_equal(rehash([2, 0]), [0, None, 2, None]))
test('rehash([8, 16, None, None]) gives [8, 16, None, None, None, None, None, None]', lambda: assert_equal(rehash([8, 16, None, None]), [8, 16, None, None, None, None, None, None]))
`
    }
  ],
  quiz: [
    { q: 'A table has 12 keys and 16 boxes. What is the load factor?', options: ['1.33', '0.75', '12'], answer: 1, explain: 'Keys divided by boxes.' },
    { q: 'Why can you not just copy the boxes when the table grows?', options: ['The box number depends on the size, so the keys belong elsewhere now', 'Copying is forbidden', 'The keys would be sorted'], answer: 0, explain: 'hash % 8 and hash % 16 are often different.' },
    { q: 'Why is the load kept below about 3/4 with open addressing?', options: ['To save memory', 'To keep the keys sorted', 'Near 1 the searches become very long'], answer: 2, explain: 'Full boxes join into long groups.' }
  ],
  project: {
    id: 'load-factor-p',
    title: 'Grow like a pro',
    instructions: `<p>Write a class <code>GrowingSet</code> for whole numbers, with chaining. Start with 4 boxes. <code>add(x)</code>, <code>has(x)</code>, <code>size()</code> (number of keys) and <code>boxes()</code> (number of boxes). Double the boxes when, <b>after</b> an add, there are more keys than boxes.</p>`,
    starter: py`
class GrowingSet:
    pass
`,
    hint: 'Keep self.table and self.n. In add: leave if it is there. Append, count, and when n > len(table) build a new table with twice the size and place every key again.',
    solution: py`
class GrowingSet:
    def __init__(self):
        self.table, self.n = [[] for _ in range(4)], 0

    def has(self, x):
        return x in self.table[x % len(self.table)]

    def add(self, x):
        if self.has(x):
            return
        self.table[x % len(self.table)].append(x)
        self.n += 1
        if self.n > len(self.table):
            old = self.table
            self.table = [[] for _ in range(2 * len(old))]
            for chain in old:
                for y in chain:
                    self.table[y % len(self.table)].append(y)

    def size(self):
        return self.n

    def boxes(self):
        return len(self.table)
`,
    tests: py`
@test("It finds what was added")
def _():
    s = GrowingSet()
    for x in range(0, 50, 3): s.add(x)
    assert_equal([x for x in range(50) if s.has(x)], list(range(0, 50, 3)))
@test("Doubles are counted once")
def _():
    s = GrowingSet(); s.add(5); s.add(5); assert_equal(s.size(), 1)
@test("It doubles at the right moment")
def _():
    s = GrowingSet(); got = []
    for x in range(9): s.add(x); got.append(s.boxes())
    assert_equal(got, [4, 4, 4, 4, 8, 8, 8, 8, 16])
@test("20,000 keys are quick")
def _():
    from time import perf_counter
    s = GrowingSet(); t = perf_counter()
    for x in range(20000): s.add(x)
    assert_true(perf_counter() - t < 1.5, "Is every key placed again when the table grows?")
`
  }
});
