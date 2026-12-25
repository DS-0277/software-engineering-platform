window.LESSONS.push({
  id: 'collisions',
  title: 'Collisions',
  summary: 'Two keys, one box. It always happens sooner or later, and there are two good answers.',
  sections: [
    {
      heading: 'It is not bad luck',
      html: `
        <p>There are endlessly many possible names, and only a few boxes. So two keys must share a box at some point. And it happens earlier than you think: with 23 people in a room, the chance that two share a birthday is already over 50 %. This is the <b>birthday paradox</b>.</p>`
    },
    {
      heading: 'Answer 1: a small list in each box (chaining)',
      html: `
        <p>Each box holds a short list. All keys with the same box number go into this list. To find one, go to the box and look through its short list.</p>
        <p>Note the comparison <code>k == key</code>. The box number alone is not enough, because other keys live there too. So we always store the <b>key</b> together with the value.</p>`,
      examples: [
        { code: py`
boxes = [[] for _ in range(4)]

def put(key, value):
    chain = boxes[key % 4]
    for i, (k, v) in enumerate(chain):
        if k == key:
            chain[i] = (key, value)       # same key: replace
            return
    chain.append((key, value))

for key, value in ((1, "tea"), (5, "pen"), (9, "map"), (2, "key"), (5, "cup")):
    put(key, value)
print(boxes)
` }
      ]
    },
    {
      heading: 'Answer 2: take the next free box (open addressing)',
      html: `
        <p>Everything stays in one flat array. If the box is taken, try the next one, and the next one. This is called <b>linear probing</b>. To find a key, start at its box and go on until you meet the key, or an empty box. An empty box means: it is not here.</p>
        <p>The 4 did not get its own box, because 11 already sat there. Full boxes grow into groups, and groups make it slower. So open addressing needs more free room.</p>`,
      examples: [
        { code: py`
boxes = [None] * 8

def put(key, value):
    i = key % 8
    while boxes[i] is not None and boxes[i][0] != key:
        i = (i + 1) % 8                   # the next one, round the corner
    boxes[i] = (key, value)

for key, value in ((3, "tea"), (11, "pen"), (19, "map"), (4, "key")):
    put(key, value)
print(boxes)
` }
      ],
      tip: 'Python\'s dictionary uses open addressing, with cleverer jumps than "the next one". Java uses chains.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Chaining: find <code>O(1 + length of the chain)</code></li><li>Probing: find <code>O(1) while enough is free</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>Chaining: links</li><li>probing: free boxes</li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>chaining: simple, and removing is easy</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>probing: when the table is nearly full it becomes very slow</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'collisions-1',
      title: 'Chained lookup',
      instructions: `<p><code>boxes</code> is a list of chains, each a list of <code>(key, value)</code>. Write <code>get(boxes, key)</code>: the value, or <code>None</code>. The box is <code>key % len(boxes)</code>.</p>`,
      starter: py`
def get(boxes, key):
    pass

print(get([[(4, "a")], [(1, "b"), (5, "c")]], 5))
`,
      hint: 'Go through only the one chain and compare the keys.',
      solution: py`
def get(boxes, key):
    for k, v in boxes[key % len(boxes)]:
        if k == key:
            return v
    return None

print(get([[(4, "a")], [(1, "b"), (5, "c")]], 5))
`,
      tests: py`
test('get([[(4, "a")], [(1, "b"), (5, "c")]], 5) gives "c"', lambda: assert_equal(get([[(4, "a")], [(1, "b"), (5, "c")]], 5), "c"))
test('get([[(4, "a")], [(1, "b"), (5, "c")]], 4) gives "a"', lambda: assert_equal(get([[(4, "a")], [(1, "b"), (5, "c")]], 4), "a"))
test('get([[(4, "a")], [(1, "b"), (5, "c")]], 7) gives None', lambda: assert_equal(get([[(4, "a")], [(1, "b"), (5, "c")]], 7), None))
test('get([[], []], 0) gives None', lambda: assert_equal(get([[], []], 0), None))
`
    },
    {
      id: 'collisions-2',
      title: 'Count the probes',
      instructions: `<p><code>boxes</code> is a flat list with keys or <code>None</code>. Write <code>probes(boxes, key)</code>: how many boxes do you look at with linear probing until you find the key or an empty box? There is always at least one empty box.</p>`,
      starter: py`
def probes(boxes, key):
    pass

print(probes([None, None, None, 3, 11, 19, None, None], 19))
`,
      hint: 'Start at key % len(boxes) with a count of 1. Go on while the box is neither empty nor the key.',
      solution: py`
def probes(boxes, key):
    n, i, count = len(boxes), key % len(boxes), 1
    while boxes[i] is not None and boxes[i] != key:
        i = (i + 1) % n
        count += 1
    return count

print(probes([None, None, None, 3, 11, 19, None, None], 19))
`,
      tests: py`
test('probes([None, None, None, 3, 11, 19, None, None], 19) gives 3', lambda: assert_equal(probes([None, None, None, 3, 11, 19, None, None], 19), 3))
test('probes([None, None, None, 3, 11, 19, None, None], 3) gives 1', lambda: assert_equal(probes([None, None, None, 3, 11, 19, None, None], 3), 1))
test('probes([None, None, None, 3, 11, 19, None, None], 27) gives 4', lambda: assert_equal(probes([None, None, None, 3, 11, 19, None, None], 27), 4))
test('probes([14, None, None, None, None, None, 6, 7], 14) gives 3', lambda: assert_equal(probes([14, None, None, None, None, None, 6, 7], 14), 3))
test('probes([None] * 4, 2) gives 1', lambda: assert_equal(probes([None] * 4, 2), 1))
`
    }
  ],
  quiz: [
    { q: 'Why must the key be stored together with the value?', options: ['Different keys can land in the same box, so we must check which one it is', 'To save memory', 'To sort the boxes'], answer: 0, explain: 'The box number only says where to look.' },
    { q: 'When does a search with linear probing stop without success?', options: ['After one box', 'At the first empty box', 'Only after all boxes'], answer: 1, explain: 'If the key were there, it would have been put in this empty box.' },
    { q: '23 people, 365 birthdays. Why is a shared birthday likely?', options: ['Because 23 is a big number', 'It is not', 'Because there are 253 pairs of people, and each pair may match'], answer: 2, explain: 'Collisions depend on pairs, and pairs grow with n².' }
  ],
  project: {
    id: 'collisions-p',
    title: 'Two halls',
    instructions: `<p>Write a class <code>Chained(size)</code> with <code>put(key, value)</code>, <code>get(key)</code> (<code>None</code> if missing), <code>remove(key)</code> (returns <code>True</code> if it was there) and <code>longest()</code>: the length of the longest chain. Keys are whole numbers, and the box is <code>key % size</code>.</p>`,
    starter: py`
class Chained:
    def __init__(self, size):
        self.boxes = [[] for _ in range(size)]
`,
    hint: 'Write a helper that finds the position of a key in its chain. put, get and remove can all use it.',
    solution: py`
class Chained:
    def __init__(self, size):
        self.boxes = [[] for _ in range(size)]

    def _find(self, key):
        chain = self.boxes[key % len(self.boxes)]
        for i, (k, v) in enumerate(chain):
            if k == key:
                return chain, i
        return chain, -1

    def put(self, key, value):
        chain, i = self._find(key)
        if i >= 0:
            chain[i] = (key, value)
        else:
            chain.append((key, value))

    def get(self, key):
        chain, i = self._find(key)
        return chain[i][1] if i >= 0 else None

    def remove(self, key):
        chain, i = self._find(key)
        if i < 0:
            return False
        chain.pop(i)
        return True

    def longest(self):
        return max(len(c) for c in self.boxes)
`,
    tests: py`
@test("Keys in the same box do not disturb each other")
def _():
    t = Chained(4); t.put(1, "a"); t.put(5, "b")
    assert_equal([t.get(1), t.get(5), t.get(9)], ["a", "b", None])
@test("The same key is replaced")
def _():
    t = Chained(4); t.put(1, "a"); t.put(1, "z")
    assert_equal([t.get(1), t.longest()], ["z", 1])
@test("Remove")
def _():
    t = Chained(2); t.put(1, "a"); t.put(3, "b")
    assert_equal([t.remove(1), t.remove(1), t.get(3)], [True, False, "b"])
@test("The longest chain")
def _():
    t = Chained(3)
    for k in (0, 3, 6, 1): t.put(k, k)
    assert_equal(t.longest(), 3)
`
  }
});
