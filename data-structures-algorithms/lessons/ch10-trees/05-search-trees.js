window.LESSONS.push({
  id: 'search-trees',
  title: 'Binary Search Trees',
  summary: 'Smaller to the left, bigger to the right. Now the tree is a signpost.',
  sections: [
    {
      heading: 'One rule',
      html: `
        <p>In a <b>binary search tree</b> this holds for <b>every</b> node: all values in the left subtree are smaller, all values in the right subtree are bigger. So at each node one comparison tells you where to go. It is binary search, but in a structure where inserting is easy.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

class SearchTree:
    def __init__(self, keys=()):
        self.root = None
        for key in keys:
            self.add(key)

    def add(self, key):
        def put(node):
            if node is None:
                return Node(key)                 # the free place
            if key < node.key:
                node.left = put(node.left)
            elif key > node.key:
                node.right = put(node.right)
            return node                          # the same key: do nothing
        self.root = put(self.root)

    def __contains__(self, key):
        node = self.root
        while node and node.key != key:
            node = node.left if key < node.key else node.right
        return node is not None

    def __iter__(self):                          # inorder: sorted!
        def walk(node):
            if node:
                yield from walk(node.left)
                yield node.key
                yield from walk(node.right)
        return walk(self.root)

tree = SearchTree([50, 30, 70, 20, 40, 60, 80])
print(40 in tree, 45 in tree, list(tree))
`, js: `
class SearchTree {
  root = null;
  add(key) {
    const fresh = { key, left: null, right: null };
    if (!this.root) { this.root = fresh; return; }
    let node = this.root;
    while (node.key !== key) {
      const side = key < node.key ? "left" : "right";
      if (!node[side]) { node[side] = fresh; return; }
      node = node[side];
    }
  }
  has(key) {
    let node = this.root;
    while (node && node.key !== key) node = key < node.key ? node.left : node.right;
    return node !== null;
  }
  *keys(node = this.root) {
    if (node) { yield* this.keys(node.left); yield node.key; yield* this.keys(node.right); }
  }
}

const tree = new SearchTree();
[50, 30, 70, 20, 40, 60, 80].forEach((k) => tree.add(k));
console.log(tree.has(40), tree.has(45), [...tree.keys()].join(" "));
` }
      ]
    },
    {
      heading: 'What it can do that a hash table cannot',
      html: `
        <ul><li>Give all keys in sorted order.</li><li>Find the smallest and the biggest key: always left, or always right.</li><li>Find the next bigger key, or all keys between two values.</li></ul>`
    },
    {
      heading: 'The catch',
      html: `
        <p>All of this costs <code>O(height)</code>. If you add keys that are already sorted, each one goes to the right of the last. The tree becomes a long chain, and everything costs <code>O(n)</code>. Chapter 11 repairs this.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find, add, remove <code>O(height): O(log n) when bushy, O(n) when thin</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>keys in order, ranges, next bigger</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you only look up single keys: a hash table is simpler and faster</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'search-trees-1',
      title: 'Smallest and next',
      instructions: `<p>Write <code>smallest(root)</code> and <code>next_bigger(root, x)</code>: the smallest key that is greater than <code>x</code>, or <code>None</code>. Both <code>O(height)</code>.</p>`,
      starter: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def smallest(root):
    pass

def next_bigger(root, x):
    pass
`,
      hint: 'Walk down. If the key is bigger than x, it is a candidate: remember it and go left to look for a smaller one. Otherwise go right.',
      solution: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def smallest(root):
    while root.left:
        root = root.left
    return root.key

def next_bigger(root, x):
    best = None
    while root:
        if root.key > x:
            best, root = root.key, root.left
        else:
            root = root.right
    return best
`,
      tests: py`
T = Node(50, Node(30, Node(20), Node(40)), Node(70, Node(60), Node(80)))
@test("The smallest")
def _(): assert_equal([smallest(T), smallest(Node(5))], [20, 5])
@test("The next bigger one")
def _(): assert_equal([next_bigger(T, x) for x in (10, 20, 45, 50, 69, 80)], [20, 30, 50, 60, 70, None])
`
    },
    {
      id: 'search-trees-2',
      title: 'Is it a search tree?',
      instructions: `<p>Write <code>is_search_tree(root)</code>. Careful: comparing each node only with its two children is <b>not</b> enough.</p>`,
      starter: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def is_search_tree(root):
    pass
`,
      hint: 'Give limits down. Everything in the left subtree must be below the key, and everything in the right subtree above it. Start with -inf and +inf.',
      solution: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def is_search_tree(root, low=float("-inf"), high=float("inf")):
    if root is None:
        return True
    return low < root.key < high and is_search_tree(root.left, low, root.key) and is_search_tree(root.right, root.key, high)
`,
      tests: py`
test('is_search_tree(None) gives True', lambda: assert_equal(is_search_tree(None), True))
test('is_search_tree(Node(5, Node(3), Node(8))) gives True', lambda: assert_equal(is_search_tree(Node(5, Node(3), Node(8))), True))
test('is_search_tree(Node(5, Node(8), Node(3))) gives False', lambda: assert_equal(is_search_tree(Node(5, Node(8), Node(3))), False))
test('is_search_tree(Node(5, Node(3, None, Node(6)), Node(8))) gives False', lambda: assert_equal(is_search_tree(Node(5, Node(3, None, Node(6)), Node(8))), False))
test('is_search_tree(Node(5, Node(5))) gives False', lambda: assert_equal(is_search_tree(Node(5, Node(5))), False))
`
    }
  ],
  quiz: [
    { q: 'Which walk gives the keys of a search tree in sorted order?', options: ['Preorder', 'Inorder', 'Level by level'], answer: 1, explain: 'First everything smaller, then the node, then everything bigger.' },
    { q: 'You add 1, 2, 3, 4, 5 in this order. What does the tree look like?', options: ['Bushy', 'It is empty', 'A chain that only goes to the right'], answer: 2, explain: 'Its height is n − 1, so it is as slow as a linked list.' },
    { q: 'Where is the smallest key?', options: ['From the root always left, until there is no left child', 'At the root', 'At the lowest level'], answer: 0, explain: 'Only left children are smaller.' }
  ],
  project: {
    id: 'search-trees-p',
    title: 'An ordered dictionary',
    instructions: `<p>Write a class <code>TreeMap</code> on a search tree: <code>put(key, value)</code> (replaces an old value), <code>get(key)</code> (<code>None</code> if missing), <code>between(lo, hi)</code>: a list of the pairs with <code>lo &lt;= key &lt;= hi</code>, in order, and without looking into branches that cannot matter. And <code>floor(x)</code>: the biggest key that is at most <code>x</code>, or <code>None</code>.</p>`,
    starter: py`
class TreeMap:
    def __init__(self):
        self.root = None
`,
    hint: 'In between: go left only if the key is bigger than lo, and right only if it is smaller than hi. A node can be a small list [key, value, left, right] or a class.',
    solution: py`
class Node:
    def __init__(self, key, value):
        self.key, self.value, self.left, self.right = key, value, None, None

class TreeMap:
    def __init__(self):
        self.root = None

    def put(self, key, value):
        if self.root is None:
            self.root = Node(key, value)
            return
        node = self.root
        while node.key != key:
            side = "left" if key < node.key else "right"
            if getattr(node, side) is None:
                setattr(node, side, Node(key, value))
            node = getattr(node, side)
        node.value = value

    def get(self, key):
        node = self.root
        while node and node.key != key:
            node = node.left if key < node.key else node.right
        return node.value if node else None

    def between(self, lo, hi):
        out = []

        def walk(node):
            if node:
                if node.key > lo:
                    walk(node.left)
                if lo <= node.key <= hi:
                    out.append((node.key, node.value))
                if node.key < hi:
                    walk(node.right)

        walk(self.root)
        return out

    def floor(self, x):
        best, node = None, self.root
        while node:
            if node.key <= x:
                best, node = node.key, node.right
            else:
                node = node.left
        return best
`,
    tests: py`
def make():
    t = TreeMap()
    for k in (50, 30, 70, 20, 40, 60, 80): t.put(k, str(k))
    return t
@test("Put and get")
def _():
    t = make(); t.put(30, "new"); assert_equal([t.get(30), t.get(80), t.get(35)], ["new", "80", None])
@test("Between")
def _(): assert_equal([make().between(35, 60), make().between(81, 99), TreeMap().between(0, 9)], [[(40, "40"), (50, "50"), (60, "60")], [], []])
@test("Floor")
def _(): assert_equal([make().floor(x) for x in (10, 20, 55, 99)], [None, 20, 50, 80])
@test("Only useful branches are visited")
def _():
    import random
    class K:
        looks = 0
        def __init__(self, x): self.x = x
        def __lt__(self, o): K.looks += 1; return self.x < o.x
        def __le__(self, o): K.looks += 1; return self.x <= o.x
        def __eq__(self, o): K.looks += 1; return self.x == o.x
    r = random.Random(2); xs = r.sample(range(4000), 4000); t = TreeMap()
    for x in xs: t.put(K(x), x)
    K.looks = 0; got = [v for _, v in t.between(K(100), K(110))]
    assert_equal(got, list(range(100, 111))); assert_true(K.looks < 400, f"{K.looks} comparisons: you look into too many branches.")
`
  }
});
