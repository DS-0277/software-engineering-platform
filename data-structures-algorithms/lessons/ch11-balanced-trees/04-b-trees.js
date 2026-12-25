window.LESSONS.push({
  id: 'b-trees',
  title: 'B-Trees',
  summary: 'When every step means a visit to the disk, make the tree flat: hundreds of keys in one node.',
  sections: [
    {
      heading: 'Steps that cost a lot',
      html: `
        <p>In memory, one step down a tree takes less than a millionth of a second. On a disk, one read takes much longer: about 0.1 milliseconds on an SSD, and many milliseconds on a hard disk. But a disk always reads a whole <b>page</b>, for example 8 or 16 KB. So fill the whole page with keys!</p>`
    },
    {
      heading: 'The rules',
      html: `
        <p>In a <b>B-tree</b> a node holds many sorted keys, and one more child than keys. Between two keys hangs the child with everything in between.</p>
        <ul><li>Every node except the root is at least half full.</li><li>All leaves are at the <b>same depth</b>.</li><li>When a node is too full, it <b>splits</b>, and its middle key moves up. Only a split of the root makes the tree higher. So it grows at the top, and it stays balanced by itself.</li></ul>
        <p>A billion keys in four levels. The top levels stay in memory, so often a single read from the disk is enough.</p>`,
      examples: [
        { code: py`
def levels(keys, per_node):
    depth, room = 0, 0
    nodes = 1
    while room < keys:
        room += nodes * per_node
        nodes *= per_node + 1
        depth += 1
    return depth

for n in (1_000, 1_000_000, 1_000_000_000):
    print(f"{n:>13,} keys: binary {levels(n, 1):>2} levels, B-tree with 200 keys per node {levels(n, 200)}")
` }
      ]
    },
    {
      heading: 'The B+ tree',
      html: `
        <p>Databases mostly use a variant, the <b>B+ tree</b>. All data lies in the leaves, and the inner nodes are only signposts. The leaves are linked in a chain, so a range such as "all orders of May" is read from left to right.</p>
        <p>How databases store and use these trees is part of the Data Engineering course, in the chapter <a href="../data-engineering/index.html#/lesson/btree">Storage engines and indexes</a>. Here it is enough to know the structure.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find, add, remove <code>O(log n), with very few levels</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n), pages at least half full</p></div><div style="--cc:#48691f"><b>Use it when</b><p>data on disks, database indexes, file systems</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>small data in memory that you search only by key: a hash table</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'b-trees-1',
      title: 'Search in a B-tree',
      instructions: `<p>A node is a pair <code>(keys, children)</code>. <code>children</code> is an empty list in a leaf. Write <code>find(node, key)</code>: a pair (found?, number of nodes visited).</p>`,
      starter: py`
def find(node, key):
    pass

tree = ([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])])
print(find(tree, 30))
`,
      hint: 'bisect_left gives the position i in keys. If keys[i] is the key, it is found. Otherwise go to children[i], if there are children.',
      solution: py`
from bisect import bisect_left

def find(node, key):
    visited = 0
    while True:
        keys, children = node
        visited += 1
        i = bisect_left(keys, key)
        if i < len(keys) and keys[i] == key:
            return True, visited
        if not children:
            return False, visited
        node = children[i]

tree = ([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])])
print(find(tree, 30))
`,
      tests: py`
test('find(([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])]), 30) gives (True, 2)', lambda: assert_equal(find(([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])]), 30), (True, 2)))
test('find(([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])]), 40) gives (True, 1)', lambda: assert_equal(find(([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])]), 40), (True, 1)))
test('find(([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])]), 7) gives (False, 2)', lambda: assert_equal(find(([20, 40], [([5, 10], []), ([25, 30], []), ([50, 60], [])]), 7), (False, 2)))
test('find(([1], []), 9) gives (False, 1)', lambda: assert_equal(find(([1], []), 9), (False, 1)))
`
    },
    {
      id: 'b-trees-2',
      title: 'Split a full node',
      instructions: `<p>A node is too full. Write <code>split(node)</code>: returns <code>(left, middle_key, right)</code>. The middle key is <code>keys[len(keys) // 2]</code>. It works for leaves and for nodes with children.</p>`,
      starter: py`
def split(node):
    pass

print(split(([1, 2, 3, 4, 5], [])))
`,
      hint: 'With m as the middle: left gets keys[:m] and children[:m + 1], right gets keys[m + 1:] and children[m + 1:].',
      solution: py`
def split(node):
    keys, children = node
    m = len(keys) // 2
    return (keys[:m], children[:m + 1]), keys[m], (keys[m + 1:], children[m + 1:])

print(split(([1, 2, 3, 4, 5], [])))
`,
      tests: py`
test('split(([1, 2, 3, 4, 5], [])) gives (([1, 2], []), 3, ([4, 5], []))', lambda: assert_equal(split(([1, 2, 3, 4, 5], [])), (([1, 2], []), 3, ([4, 5], []))))
test('split(([1, 2, 3], ["a", "b", "c", "d"])) gives (([1], ["a", "b"]), 2, ([3], ["c", "d"]))', lambda: assert_equal(split(([1, 2, 3], ["a", "b", "c", "d"])), (([1], ["a", "b"]), 2, ([3], ["c", "d"]))))
test('split(([1, 2], [])) gives (([1], []), 2, ([], []))', lambda: assert_equal(split(([1, 2], [])), (([1], []), 2, ([], []))))
`
    }
  ],
  quiz: [
    { q: 'Why does a B-tree node hold hundreds of keys?', options: ['The disk reads a whole page at once, so one read should bring as much as possible', 'To save memory', 'Because keys are small numbers'], answer: 0, explain: 'Fewer levels mean fewer slow reads.' },
    { q: 'How does a B-tree get higher?', options: ['A new leaf is added below', 'The root splits, and a new root is made above', 'By a rotation'], answer: 1, explain: 'So all leaves are always on the same level.' },
    { q: 'What is different in a B+ tree?', options: ['It has no root', 'It is binary', 'All data is in the leaves, and the leaves are linked'], answer: 2, explain: 'That makes reading ranges very quick.' }
  ],
  project: {
    id: 'b-trees-p',
    title: 'Insert into a B-tree',
    instructions: `<p>Write a class <code>BTree(limit)</code>: a node may hold at most <code>limit</code> keys (<code>limit &gt;= 2</code>). <code>add(key)</code>, <code>key in tree</code>, <code>keys()</code> (sorted) and <code>height()</code> (number of levels, 0 when empty). Insert into the leaf. If a node then has more than <code>limit</code> keys, split it and give the middle key to the parent.</p>`,
    starter: py`
class BTree:
    def __init__(self, limit):
        self.limit = limit
`,
    hint: 'Let the recursive function return None, or (middle key, new right node) after a split. The parent inserts the key at i and the new node at i + 1. If the root splits, make a new root with one key and two children.',
    solution: py`
from bisect import bisect_left, insort

class BTree:
    def __init__(self, limit):
        self.limit = limit
        self.root = None

    def add(self, key):
        def put(node):
            keys, kids = node
            i = bisect_left(keys, key)
            if i < len(keys) and keys[i] == key:
                return None
            if kids:
                up = put(kids[i])
                if up:
                    keys.insert(i, up[0])
                    kids.insert(i + 1, up[1])
            else:
                keys.insert(i, key)
            if len(keys) > self.limit:
                m = len(keys) // 2
                middle, right = keys[m], [keys[m + 1:], kids[m + 1:]]
                node[0], node[1] = keys[:m], kids[:m + 1]
                return middle, right
            return None

        if self.root is None:
            self.root = [[key], []]
            return
        up = put(self.root)
        if up:
            self.root = [[up[0]], [self.root, up[1]]]

    def __contains__(self, key):
        node = self.root
        while node:
            keys, kids = node
            i = bisect_left(keys, key)
            if i < len(keys) and keys[i] == key:
                return True
            node = kids[i] if kids else None
        return False

    def keys(self):
        def walk(node):
            keys, kids = node
            if not kids:
                return keys[:]
            out = walk(kids[0])
            for key, kid in zip(keys, kids[1:]):
                out += [key] + walk(kid)
            return out
        return walk(self.root) if self.root else []

    def height(self):
        node, levels = self.root, 0
        while node:
            levels += 1
            node = node[1][0] if node[1] else None
        return levels
`,
    tests: py`
import random
def make(ks, limit):
    t = BTree(limit)
    for k in ks: t.add(k)
    return t
@test("A few keys")
def _():
    t = make([3, 1, 2, 3], 2); assert_equal([t.keys(), t.height(), 2 in t, 9 in t], [[1, 2, 3], 2, True, False])
@test("Empty")
def _(): t = BTree(4); assert_equal([t.keys(), t.height(), 1 in t], [[], 0, False])
@test("2000 sorted keys stay flat")
def _(): t = make(range(2000), 10); assert_equal(t.keys(), list(range(2000))); assert_true(t.height() <= 5, f"{t.height()} levels are too many.")
@test("Random keys")
def _():
    r = random.Random(4); ks = [r.randrange(3000) for _ in range(1500)]; t = make(ks, 4)
    assert_equal(t.keys(), sorted(set(ks))); assert_equal([x in t for x in range(0, 3000, 97)], [x in set(ks) for x in range(0, 3000, 97)])
`
  }
});
