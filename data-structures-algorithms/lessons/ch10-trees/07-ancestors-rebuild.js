window.LESSONS.push({
  id: 'ancestors-rebuild',
  title: 'Common Ancestors and Rebuilding',
  summary: 'Who is the nearest shared boss? And how can two lists bring a whole tree back?',
  sections: [
    {
      heading: 'The lowest common ancestor',
      html: `
        <p>Two workers look for their nearest shared boss. This node is the <b>lowest common ancestor</b> (LCA). A node counts as its own ancestor.</p>
        <p>Ask each subtree: "Do you hold <code>p</code> or <code>q</code>?" If both sides say yes, then <b>this</b> node is the place where the two ways meet.</p>
        <p>In a <b>search tree</b> it is even easier. Walk down from the root. The first key that lies between <code>p</code> and <code>q</code> is the answer.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def common(node, p, q):
    if node is None or node.value in (p, q):
        return node
    left, right = common(node.left, p, q), common(node.right, p, q)
    if left and right:
        return node                  # one on each side: they meet here
    return left or right             # give up what was found

boss = Node("Ann", Node("Ben", Node("Dora"), Node("Eli")), Node("Cleo", None, Node("Finn")))
print(common(boss, "Dora", "Eli").value, common(boss, "Eli", "Finn").value, common(boss, "Ben", "Dora").value)
` }
      ]
    },
    {
      heading: 'Rebuild a tree from two lists',
      html: `
        <p>One list is not enough, because different trees can have the same preorder. But <b>preorder and inorder together</b> describe exactly one tree (if all values are different):</p>
        <ul><li>The first value in preorder is the root.</li><li>In inorder, everything to the left of the root is the left subtree, everything to the right is the right subtree.</li><li>Repeat for both parts.</li></ul>
        <p>The dictionary <code>place</code> avoids searching in <code>ino</code> each time. So it is <code>O(n)</code> and not <code>O(n²)</code>.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def rebuild(pre, ino):
    place = {value: i for i, value in enumerate(ino)}
    values = iter(pre)

    def build(lo, hi):                  # the part of ino from lo to hi - 1
        if lo == hi:
            return None
        node = Node(next(values))
        mid = place[node.value]
        node.left = build(lo, mid)      # left first, because pre goes left first
        node.right = build(mid + 1, hi)
        return node

    return build(0, len(ino))

t = rebuild(list("FBADGI"), list("ABDFGI"))
print(t.value, t.left.value, t.left.right.value, t.right.right.value)
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>LCA <code>O(n), in a search tree O(height)</code></li><li>Rebuild <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>O(height) and <code>O(n)</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>nearest shared folder, shared class, shared branch in Git</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>many LCA questions on one tree: prepare it first (jump tables)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'ancestors-rebuild-1',
      title: 'LCA with parent links',
      instructions: `<p>Each person knows only their boss: <code>boss</code> is a dictionary from name to boss, and the top one is missing in it. Write <code>shared_boss(boss, a, b)</code>. A person counts as their own boss here.</p>`,
      starter: py`
def shared_boss(boss, a, b):
    pass
`,
      hint: 'Collect a and all bosses above in a set. Then go up from b until you are in the set.',
      solution: py`
def shared_boss(boss, a, b):
    above = {a}
    while a in boss:
        a = boss[a]
        above.add(a)
    while b not in above:
        b = boss[b]
    return b
`,
      tests: py`
B = {"Ben": "Ann", "Cleo": "Ann", "Dora": "Ben", "Eli": "Ben", "Finn": "Cleo"}
@test("Same team")
def _(): assert_equal(shared_boss(B, "Dora", "Eli"), "Ben")
@test("Different teams")
def _(): assert_equal(shared_boss(B, "Dora", "Finn"), "Ann")
@test("One is the boss of the other")
def _(): assert_equal([shared_boss(B, "Ben", "Dora"), shared_boss(B, "Ann", "Ann")], ["Ben", "Ann"])
`
    },
    {
      id: 'ancestors-rebuild-2',
      title: 'Sorted list to bushy tree',
      instructions: `<p>Write <code>to_tree(a)</code>: makes a search tree with the smallest possible height from a sorted list, and returns its root.</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def to_tree(a):
    pass
`,
      hint: 'The middle item is the root. Do the same with the left part and the right part.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def to_tree(a):
    if not a:
        return None
    mid = len(a) // 2
    return Node(a[mid], to_tree(a[:mid]), to_tree(a[mid + 1:]))
`,
      tests: py`
def keys(n): return keys(n.left) + [n.value] + keys(n.right) if n else []
def height(n): return 1 + max(height(n.left), height(n.right)) if n else -1
for n in (0, 1, 2, 7, 8, 1000):
    test(f"{n} numbers", lambda n=n: assert_equal([keys(to_tree(list(range(n)))), height(to_tree(list(range(n))))], [list(range(n)), n.bit_length() - 1]))
`
    }
  ],
  quiz: [
    { q: 'In the LCA search, both sides report something. What does it mean?', options: ['This node is the lowest common ancestor', 'There is a mistake', 'p and q are the same'], answer: 0, explain: 'One of them is on each side, so the ways meet here.' },
    { q: 'Which two lists describe a tree completely?', options: ['Preorder twice', 'Preorder and inorder', 'The number of nodes and the height'], answer: 1, explain: 'Preorder names the root, inorder shows what is left and right of it.' },
    { q: 'What is the preorder <code>[2, 1, 3]</code> as a search tree?', options: ['2 on top, 1 left, 3 right', 'A chain', 'Nobody can know'], answer: 0, explain: 'For a search tree, preorder alone is enough, because the inorder is the sorted list.' }
  ],
  project: {
    id: 'ancestors-rebuild-p',
    title: 'How far apart?',
    instructions: `<p>Write <code>distance(root, a, b)</code>: the number of steps between two values of a binary tree, all values different, both present. Then write <code>from_post(ino, post)</code>: rebuilds the tree from inorder and <b>postorder</b>.</p>`,
    starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def distance(root, a, b):
    pass

def from_post(ino, post):
    pass
`,
    hint: 'distance: find the common ancestor, then add the depths of a and b below it. from_post: the last value in postorder is the root, so read post from the back and build the right side first.',
    solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def distance(root, a, b):
    def common(node):
        if node is None or node.value in (a, b):
            return node
        x, y = common(node.left), common(node.right)
        return node if x and y else x or y

    def depth(node, v):
        if node is None:
            return None
        if node.value == v:
            return 0
        for child in (node.left, node.right):
            d = depth(child, v)
            if d is not None:
                return d + 1
        return None

    top = common(root)
    return depth(top, a) + depth(top, b)

def from_post(ino, post):
    place = {v: i for i, v in enumerate(ino)}
    values = iter(post[::-1])

    def build(lo, hi):
        if lo == hi:
            return None
        node = Node(next(values))
        mid = place[node.value]
        node.right = build(mid + 1, hi)
        node.left = build(lo, mid)
        return node

    return build(0, len(ino))
`,
    tests: py`
T = Node(1, Node(2, Node(4), Node(5, Node(7))), Node(3, None, Node(6)))
def pre(n): return [n.value] + pre(n.left) + pre(n.right) if n else []
@test("Distances")
def _(): assert_equal([distance(T, 4, 5), distance(T, 7, 6), distance(T, 2, 7), distance(T, 3, 3)], [2, 5, 2, 0])
@test("Rebuild from postorder")
def _(): assert_equal(pre(from_post([4, 2, 7, 5, 1, 3, 6], [4, 7, 5, 2, 6, 3, 1])), pre(T))
@test("Empty")
def _(): assert_equal(from_post([], []), None)
`
  }
});
