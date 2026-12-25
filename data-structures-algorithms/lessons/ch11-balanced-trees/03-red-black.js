window.LESSONS.push({
  id: 'red-black',
  title: 'Red-Black Trees',
  summary: 'Two colours and four rules. This is the tree inside many standard libraries.',
  sections: [
    {
      heading: 'The rules',
      html: `
        <ol><li>Every node is <b>red</b> or <b>black</b>.</li><li>The root is black. (Empty places count as black.)</li><li>A red node has no red child.</li><li>Every way from the root down to an empty place passes the <b>same number of black nodes</b>.</li></ol>`
    },
    {
      heading: 'Why this keeps the tree low',
      html: `
        <p>By rule 4, all ways have the same number of black nodes, say <code>b</code>. By rule 3, red nodes can only stand between black ones. So the longest way has at most twice as many nodes as the shortest one. That gives a height of at most <code>2 · log₂(n + 1)</code>.</p>`
    },
    {
      heading: 'Repairing',
      html: `
        <p>A new node comes in <b>red</b>, so rule 4 stays true. Only rule 3 can break: red under red. Then look at the <b>uncle</b>, the brother of the parent:</p>
        <ul><li>The uncle is red: make parent and uncle black and the grandparent red. The problem moves up two levels.</li><li>The uncle is black: one or two rotations and a change of colours. Finished.</li></ul>`
    },
    {
      heading: 'AVL or red-black?',
      html: `
        <p>An AVL tree is a little lower, so searching is a little faster. A red-black tree does at most two rotations for an insert and three for a delete, so changing it is cheap. That is why it is found in Java's <code>TreeMap</code>, in most C++ <code>std::map</code> versions, and in the Linux kernel.</p>
        <p>You will hardly ever write one yourself. But you should know what it promises and be able to read the rules.</p>`,
      examples: [
        { code: py`
def black_height(node, parent_red=False):
    """The number of black nodes on each way, or None if a rule is broken."""
    if node is None:
        return 0
    colour, key, left, right = node
    if colour == "red" and parent_red:
        return None                                       # rule 3
    a = black_height(left, colour == "red")
    b = black_height(right, colour == "red")
    if a is None or b is None or a != b:
        return None                                       # rule 4
    return a + (colour == "black")

good = ("black", 20, ("red", 10, ("black", 5, None, None), ("black", 15, None, None)), ("black", 30, None, None))
bad = ("black", 20, ("red", 10, ("red", 5, None, None), None), ("black", 30, None, None))
print(black_height(good), black_height(bad))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find, add, remove <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n), plus one bit per node</p></div><div style="--cc:#48691f"><b>Use it when</b><p>an ordered map in memory with many changes</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>data on a disk: use a B-tree</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'red-black-1',
      title: 'Three missing rules',
      instructions: `<p><code>black_height</code> does not check everything. Write <code>is_red_black(root)</code>, which checks: the root is black, no red under red, the same number of blacks on each way, and the keys are in search-tree order.</p>`,
      starter: py`
def is_red_black(root):
    pass
`,
      hint: 'Take black_height from the lesson and give it two limits, low and high, for the keys.',
      solution: py`
def is_red_black(root):
    def blacks(node, parent_red, low, high):
        if node is None:
            return 0
        colour, key, left, right = node
        if not low < key < high or (colour == "red" and parent_red):
            return None
        a = blacks(left, colour == "red", low, key)
        b = blacks(right, colour == "red", key, high)
        if a is None or a != b:
            return None
        return a + (colour == "black")

    if root is not None and root[0] != "black":
        return False
    return blacks(root, False, float("-inf"), float("inf")) is not None
`,
      tests: py`
def B(k, l=None, r=None): return ("black", k, l, r)
def R(k, l=None, r=None): return ("red", k, l, r)
for name, t, want in (("a good tree", B(20, R(10, B(5), B(15)), B(30)), True), ("empty", None, True), ("red root", R(1), False), ("red under red", B(3, R(2, R(1))), False), ("different black counts", B(3, B(1), None), False), ("keys in the wrong order", B(5, R(7), R(9)), False), ("wrong deep inside", B(20, R(10, B(5), B(25)), B(30)), False)):
    test(name, lambda t=t, want=want: assert_equal(is_red_black(t), want))
`
    },
    {
      id: 'red-black-2',
      title: 'The highest possible tree',
      instructions: `<p>Write <code>max_height_nodes(b)</code>: how many nodes are on the <b>longest</b> possible way in a red-black tree with <code>b</code> black nodes on each way (the root is black)? And <code>min_nodes(b)</code>: how many nodes does such a tree have at least?</p>`,
      starter: py`
def max_height_nodes(b):
    pass

def min_nodes(b):
    pass
`,
      hint: 'On the longest way, a red node follows every black one. The smallest tree has only black nodes, and it must be full.',
      solution: py`
def max_height_nodes(b):
    return 2 * b

def min_nodes(b):
    return 2 ** b - 1
`,
      tests: py`
test('[max_height_nodes(b) for b in (1, 2, 5)] gives [2, 4, 10]', lambda: assert_equal([max_height_nodes(b) for b in (1, 2, 5)], [2, 4, 10]))
test('[min_nodes(b) for b in (1, 2, 5)] gives [1, 3, 31]', lambda: assert_equal([min_nodes(b) for b in (1, 2, 5)], [1, 3, 31]))
`
    }
  ],
  quiz: [
    { q: 'Why does a new node come in red?', options: ['The number of black nodes stays the same on every way', 'Red is faster', 'The root is red'], answer: 0, explain: 'Only "no red under red" can break then, and that is easy to repair.' },
    { q: 'What does "every way has the same number of black nodes" give us?', options: ['Sorted keys', 'No way can be more than about twice as long as another', 'Fewer nodes'], answer: 1, explain: 'Red ones can only stand between black ones.' },
    { q: 'Where would you meet a red-black tree?', options: ['In a Python dict', 'In a JPEG file', 'In Java\'s <code>TreeMap</code>'], answer: 2, explain: 'A dict is a hash table. Ordered maps in memory are often red-black trees.' }
  ],
  project: {
    id: 'red-black-p',
    title: 'A left-leaning red-black tree',
    instructions: `<p>There is a short version by Robert Sedgewick, in which red nodes are only allowed on the <b>left</b>. Write <code>insert(root, key)</code>, which returns the new root (black). Nodes have <code>key, left, right, red</code>. After the normal insert, three steps at each node on the way back up:</p>
      <ol><li>Right child red and left child not red: turn left.</li><li>Left child red and its left child red: turn right.</li><li>Both children red: make both black and the node red.</li></ol>
      <p>In a turn, the new top takes the colour of the old top, and the old top becomes red.</p>`,
    starter: py`
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.red = key, None, None, True

def insert(root, key):
    pass
`,
    hint: 'Write a helper red(n) that is False for None. The outer function calls the recursive one and then sets root.red = False.',
    solution: py`
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.red = key, None, None, True

def red(n):
    return n is not None and n.red

def turn_left(n):
    x = n.right
    n.right, x.left = x.left, n
    x.red, n.red = n.red, True
    return x

def turn_right(n):
    x = n.left
    n.left, x.right = x.right, n
    x.red, n.red = n.red, True
    return x

def insert(root, key):
    def put(n):
        if n is None:
            return Node(key)
        if key < n.key:
            n.left = put(n.left)
        elif key > n.key:
            n.right = put(n.right)
        if red(n.right) and not red(n.left):
            n = turn_left(n)
        if red(n.left) and red(n.left.left):
            n = turn_right(n)
        if red(n.left) and red(n.right):
            n.red, n.left.red, n.right.red = True, False, False
        return n

    root = put(root)
    root.red = False
    return root
`,
    tests: py`
import random
def check(n, parent_red=False, lo=-1, hi=10 ** 9):
    if n is None: return 0
    assert_true(lo < n.key < hi, "The keys are not in order."); assert_true(not (n.red and parent_red), "Red under red.")
    a, b = check(n.left, n.red, lo, n.key), check(n.right, n.red, n.key, hi)
    assert_equal(a, b, "Different numbers of black nodes."); return a + (not n.red)
def build(ks):
    t = None
    for k in ks: t = insert(t, k)
    return t
def height(n): return 1 + max(height(n.left), height(n.right)) if n else -1
def keys(n): return keys(n.left) + [n.key] + keys(n.right) if n else []
@test("Three keys")
def _(): t = build([1, 2, 3]); check(t); assert_equal([t.key, t.red, keys(t)], [2, False, [1, 2, 3]])
@test("1000 sorted keys")
def _(): t = build(range(1000)); check(t); assert_true(height(t) <= 20)
@test("Random keys with doubles")
def _():
    r = random.Random(7); ks = [r.randrange(500) for _ in range(800)]; t = build(ks); check(t); assert_equal(keys(t), sorted(set(ks)))
`
  }
});
