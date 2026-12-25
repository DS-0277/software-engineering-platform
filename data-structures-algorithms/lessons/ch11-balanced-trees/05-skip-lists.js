window.LESSONS.push({
  id: 'skip-lists',
  title: 'Skip Lists',
  summary: 'A linked list with express lanes. Coins decide who gets a lane, and nobody ever has to rotate.',
  sections: [
    {
      heading: 'Express lanes',
      html: `
        <p>A sorted linked list must be walked step by step. Now build a second lane above it that stops only at every second node. Above it a third one, which stops at every fourth. Start in the top lane. Go right as long as the next stop is not too far. Then go one lane down.</p>`
    },
    {
      heading: 'Coins, not rules',
      html: `
        <p>If lanes had to be exact, one insert would destroy the order of all lanes. So we do it by chance. For each new node, throw a coin: heads means "one lane higher", and throw again. About half of the nodes reach lane 2, a quarter lane 3, and so on. On average this gives <code>O(log n)</code>, without any balancing.</p>`,
      examples: [
        { code: py`
import random

class Node:
    def __init__(self, key, height):
        self.key, self.next = key, [None] * height

class SkipList:
    LANES = 16

    def __init__(self, seed=None):
        self.head = Node(None, self.LANES)
        self.coin = random.Random(seed)

    def _before(self, key):
        """In each lane: the last node with a smaller key."""
        node, before = self.head, [None] * self.LANES
        for lane in range(self.LANES - 1, -1, -1):
            while node.next[lane] and node.next[lane].key < key:
                node = node.next[lane]
            before[lane] = node
        return before

    def add(self, key):
        before = self._before(key)
        after = before[0].next[0]
        if after and after.key == key:
            return
        height = 1
        while height < self.LANES and self.coin.random() < 0.5:
            height += 1
        new = Node(key, height)
        for lane in range(height):
            new.next[lane], before[lane].next[lane] = before[lane].next[lane], new

    def __contains__(self, key):
        node = self._before(key)[0].next[0]
        return node is not None and node.key == key

s = SkipList(seed=3)
for key in (30, 10, 45, 20, 60, 50):
    s.add(key)
print(45 in s, 44 in s)
node, heights = s.head.next[0], []
while node:
    heights.append((node.key, len(node.next)))
    node = node.next[0]
print("key and number of lanes:", heights)
` }
      ]
    },
    {
      heading: 'Who uses it?',
      html: `
        <p>Redis uses skip lists for its sorted sets, and databases such as LevelDB and RocksDB keep new entries in one. The code is short. And if many threads work at the same time, only a few links change, which is easier to make safe than rotations.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find, add, remove <code>O(log n) on average</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n), about 2 links for each node</p></div><div style="--cc:#48691f"><b>Use it when</b><p>an ordered structure with simple code or many threads</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need a guaranteed time for each single step</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'skip-lists-1',
      title: 'Throw the coins',
      instructions: `<p>Write <code>lanes(coin, most)</code>: <code>coin()</code> returns <code>True</code> for heads. Start with 1 lane, and add one for each heads until the first tails or until <code>most</code> is reached.</p>`,
      starter: py`
def lanes(coin, most):
    pass
`,
      hint: 'while height < most and coin(): height += 1',
      solution: py`
def lanes(coin, most):
    height = 1
    while height < most and coin():
        height += 1
    return height
`,
      tests: py`
def coins(text): it = iter(text); return lambda: next(it) == "H"
@test("Heads, heads, tails")
def _(): assert_equal(lanes(coins("HHT"), 10), 3)
@test("Tails at once")
def _(): assert_equal(lanes(coins("T"), 10), 1)
@test("The roof")
def _(): assert_equal(lanes(coins("HHHHHH"), 4), 4)
`
    },
    {
      id: 'skip-lists-2',
      title: 'Count the hops',
      instructions: `<p><code>lanes</code> is a list of sorted lists, the <b>top</b> lane first, the bottom lane with all keys last. Each lane is a part of the one below. Write <code>hops(lanes, key)</code>: how many moves to the right do you make until you stand on the last key that is <b>less than or equal to</b> <code>key</code>? Moves down are free. You start in front of the first key.</p>`,
      starter: py`
def hops(lanes, key):
    pass
`,
      hint: 'Remember where you stand (start with -infinity). In each lane, count the keys that are bigger than your place and at most key, and move to the last of them.',
      solution: py`
def hops(lanes, key):
    here, count = float("-inf"), 0
    for lane in lanes:
        for stop in lane:
            if here < stop <= key:
                here = stop
                count += 1
    return count
`,
      tests: py`
test('hops([[30], [10, 30, 50], [10, 20, 30, 45, 50, 60]], 45) gives 2', lambda: assert_equal(hops([[30], [10, 30, 50], [10, 20, 30, 45, 50, 60]], 45), 2))
test('hops([[10, 20, 30, 45, 50, 60]], 45) gives 4', lambda: assert_equal(hops([[10, 20, 30, 45, 50, 60]], 45), 4))
test('hops([[30], [10, 30, 50], [10, 20, 30, 45, 50, 60]], 5) gives 0', lambda: assert_equal(hops([[30], [10, 30, 50], [10, 20, 30, 45, 50, 60]], 5), 0))
test('hops([[30], [10, 30, 50], [10, 20, 30, 45, 50, 60]], 60) gives 3', lambda: assert_equal(hops([[30], [10, 30, 50], [10, 20, 30, 45, 50, 60]], 60), 3))
`
    }
  ],
  quiz: [
    { q: 'Who decides how many lanes a node gets?', options: ['Its key', 'Chance: a coin for each further lane', 'The user'], answer: 1, explain: 'So no later change can make the lanes bad on purpose.' },
    { q: 'What share of the nodes reaches the third lane?', options: ['A half', 'A third', 'About a quarter'], answer: 2, explain: 'Two heads in a row: 1/2 × 1/2.' },
    { q: 'What is an advantage over balanced trees?', options: ['The code is short, and no rotations are needed', 'It uses no memory', 'It is never slower'], answer: 0, explain: 'Its good time is an average. Bad luck is possible but very rare.' }
  ],
  project: {
    id: 'skip-lists-p',
    title: 'A skip list with ranges',
    instructions: `<p>Write a class <code>SkipSet(seed)</code> with <code>add(key)</code>, <code>remove(key)</code> (returns <code>True</code> if it was there), <code>key in s</code>, and <code>between(lo, hi)</code>: the sorted keys from <code>lo</code> to <code>hi</code>, by jumping to <code>lo</code> and then walking in the bottom lane.</p>`,
    starter: py`
import random

class SkipSet:
    def __init__(self, seed):
        self.coin = random.Random(seed)
`,
    hint: 'Take _before from the lesson. To remove, change the link in every lane where before[lane].next[lane] is the node.',
    solution: py`
import random

class Node:
    def __init__(self, key, height):
        self.key, self.next = key, [None] * height

class SkipSet:
    LANES = 16

    def __init__(self, seed):
        self.coin = random.Random(seed)
        self.head = Node(None, self.LANES)

    def _before(self, key):
        node, before = self.head, [None] * self.LANES
        for lane in range(self.LANES - 1, -1, -1):
            while node.next[lane] and node.next[lane].key < key:
                node = node.next[lane]
            before[lane] = node
        return before

    def add(self, key):
        before = self._before(key)
        after = before[0].next[0]
        if after and after.key == key:
            return
        height = 1
        while height < self.LANES and self.coin.random() < 0.5:
            height += 1
        new = Node(key, height)
        for lane in range(height):
            new.next[lane], before[lane].next[lane] = before[lane].next[lane], new

    def remove(self, key):
        before = self._before(key)
        node = before[0].next[0]
        if node is None or node.key != key:
            return False
        for lane in range(len(node.next)):
            before[lane].next[lane] = node.next[lane]
        return True

    def __contains__(self, key):
        node = self._before(key)[0].next[0]
        return node is not None and node.key == key

    def between(self, lo, hi):
        out, node = [], self._before(lo)[0].next[0]
        while node and node.key <= hi:
            out.append(node.key)
            node = node.next[0]
        return out
`,
    tests: py`
@test("Add, find, remove")
def _():
    s = SkipSet(1)
    for k in (5, 1, 9, 5): s.add(k)
    assert_equal([1 in s, 2 in s, s.remove(5), s.remove(5), s.between(0, 99)], [True, False, True, False, [1, 9]])
@test("Ranges")
def _():
    s = SkipSet(2)
    for k in range(0, 100, 5): s.add(k)
    assert_equal([s.between(12, 30), s.between(200, 300), s.between(50, 50)], [[15, 20, 25, 30], [], [50]])
@test("Random changes, and quick")
def _():
    from time import perf_counter
    r = random.Random(8); s, t = SkipSet(3), set(); start = perf_counter()
    for _ in range(6000):
        x = r.randrange(5000)
        if r.random() < 0.7: s.add(x); t.add(x)
        else: assert_equal(s.remove(x), x in t); t.discard(x)
    assert_equal(s.between(-1, 9999), sorted(t)); assert_true(perf_counter() - start < 3)
`
  }
});
