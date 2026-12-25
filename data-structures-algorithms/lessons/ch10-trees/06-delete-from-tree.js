window.LESSONS.push({
  id: 'delete-from-tree',
  title: 'Deleting from a Search Tree',
  summary: 'Taking a leaf is easy. Taking a node in the middle needs a replacement.',
  sections: [
    {
      heading: 'Three cases',
      html: `
        <ol><li><b>No child</b>: just take the node away.</li><li><b>One child</b>: the child moves up into its place.</li><li><b>Two children</b>: we need a replacement that is bigger than everything on the left and smaller than everything on the right. The perfect one is the <b>next bigger</b> key: the smallest in the right subtree. Copy it into the node, then delete it from below. It has no left child, so that is case 1 or 2.</li></ol>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def delete(node, key):
    """Returns the root of the subtree without key."""
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    elif node.left is None:                 # no child, or only a right one
        return node.right
    elif node.right is None:                # only a left one
        return node.left
    else:                                   # two children
        after = node.right
        while after.left:
            after = after.left
        node.key = after.key
        node.right = delete(node.right, after.key)
    return node

def show(node):
    return f"({show(node.left)} {node.key} {show(node.right)})" if node else "."

tree = Node(50, Node(30, Node(20), Node(40)), Node(70, Node(60)))
for key in (20, 70, 50):
    tree = delete(tree, key)
    print("without", key, show(tree))
` }
      ]
    },
    {
      heading: 'Return the new root',
      html: `
        <p>Each call returns the subtree <b>after</b> the change, and the parent links to it. So the root needs no special case: <code>tree = delete(tree, key)</code>. The same style worked for adding.</p>`,
      tip: 'You can also take the next <b>smaller</b> key from the left side. Always using the same side makes the tree a little crooked after many deletions.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(height)</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(height) for the calls</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the order must be kept while keys come and go</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you delete nearly everything: build a new tree</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'delete-from-tree-1',
      title: 'Remove the smallest',
      instructions: `<p>Write <code>pop_smallest(root)</code>: returns the pair <code>(smallest key, new root)</code>. The tree is not empty.</p>`,
      starter: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def pop_smallest(root):
    pass
`,
      hint: 'If there is no left child, the root itself is the smallest, and its right child is the new root. Otherwise do it in the left subtree.',
      solution: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def pop_smallest(root):
    if root.left is None:
        return root.key, root.right
    key, root.left = pop_smallest(root.left)
    return key, root
`,
      tests: py`
def keys(n): return keys(n.left) + [n.key] + keys(n.right) if n else []
@test("Take one after the other")
def _():
    t = Node(50, Node(30, None, Node(40)), Node(70)); got = []
    while t: k, t = pop_smallest(t); got.append(k)
    assert_equal(got, [30, 40, 50, 70])
@test("The rest stays a tree")
def _(): k, t = pop_smallest(Node(5, Node(2, None, Node(3)))); assert_equal([k, keys(t), t.key], [2, [3, 5], 5])
`
    },
    {
      id: 'delete-from-tree-2',
      title: 'Keep a range',
      instructions: `<p>Write <code>trim(root, lo, hi)</code>: removes all keys outside <code>lo</code> to <code>hi</code> and returns the new root. <code>O(n)</code> at most.</p>`,
      starter: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def trim(root, lo, hi):
    pass
`,
      hint: 'If the key is too small, the whole left side goes too: the answer is the trimmed right side. The other way round for too big.',
      solution: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def trim(root, lo, hi):
    if root is None:
        return None
    if root.key < lo:
        return trim(root.right, lo, hi)
    if root.key > hi:
        return trim(root.left, lo, hi)
    root.left, root.right = trim(root.left, lo, hi), trim(root.right, lo, hi)
    return root
`,
      tests: py`
def keys(n): return keys(n.left) + [n.key] + keys(n.right) if n else []
def tree(): return Node(50, Node(30, Node(20), Node(40)), Node(70, Node(60), Node(80)))
for lo, hi, want in ((35, 65, [40, 50, 60]), (55, 99, [60, 70, 80]), (0, 10, []), (0, 99, [20, 30, 40, 50, 60, 70, 80])):
    test(f"{lo} to {hi}", lambda lo=lo, hi=hi, want=want: assert_equal(keys(trim(tree(), lo, hi)), want))
`
    }
  ],
  quiz: [
    { q: 'A node with two children is deleted. Which key takes its place?', options: ['The left child', 'The smallest key of the right subtree', 'The root'], answer: 1, explain: 'It is the next bigger key, so it fits between both sides.' },
    { q: 'Why is it easy to remove that next bigger key from its old place?', options: ['It has no left child', 'It is always a leaf', 'It is always a child of the node'], answer: 0, explain: 'If it had a left child, that one would be smaller, and so the better choice.' },
    { q: 'A node with only a right child is deleted. What happens?', options: ['The tree breaks', 'Two rotations', 'The right child moves up into its place'], answer: 2, explain: 'All keys in it are still on the correct side of the parent.' }
  ],
  project: {
    id: 'delete-from-tree-p',
    title: 'A tree with everything',
    instructions: `<p>Write a class <code>Tree</code> with <code>add(key)</code>, <code>remove(key)</code> (returns <code>True</code> if it was there), <code>keys()</code> (sorted) and <code>kth(k)</code>: the k-th smallest key (<code>k</code> starts at 0) or <code>None</code>, in <code>O(height)</code>. Tip: each node stores the size of its subtree.</p>`,
    starter: py`
class Tree:
    pass
`,
    hint: 'After each change below, set node.size = 1 + size(left) + size(right). kth: if k < size(left) go left; if equal, it is this node; otherwise go right with k - size(left) - 1.',
    solution: py`
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.size = key, None, None, 1

def size(n):
    return n.size if n else 0

def fix(n):
    n.size = 1 + size(n.left) + size(n.right)
    return n

def add(n, key):
    if n is None:
        return Node(key)
    if key < n.key:
        n.left = add(n.left, key)
    elif key > n.key:
        n.right = add(n.right, key)
    return fix(n)

def delete(n, key):
    if n is None:
        return None
    if key < n.key:
        n.left = delete(n.left, key)
    elif key > n.key:
        n.right = delete(n.right, key)
    elif n.left is None or n.right is None:
        return n.left or n.right
    else:
        after = n.right
        while after.left:
            after = after.left
        n.key = after.key
        n.right = delete(n.right, after.key)
    return fix(n)

class Tree:
    def __init__(self):
        self.root = None

    def add(self, key):
        self.root = add(self.root, key)

    def remove(self, key):
        before = size(self.root)
        self.root = delete(self.root, key)
        return size(self.root) < before

    def keys(self):
        def walk(n):
            return walk(n.left) + [n.key] + walk(n.right) if n else []
        return walk(self.root)

    def kth(self, k):
        n = self.root
        while n:
            if k < size(n.left):
                n = n.left
            elif k == size(n.left):
                return n.key
            else:
                k -= size(n.left) + 1
                n = n.right
        return None
`,
    tests: py`
import random
def make(ks):
    t = Tree()
    for k in ks: t.add(k)
    return t
@test("Add, remove, keys")
def _():
    t = make([5, 2, 8, 2]); assert_equal([t.remove(2), t.remove(2), t.keys()], [True, False, [5, 8]])
@test("The k-th smallest")
def _():
    t = make([50, 30, 70, 20, 40]); assert_equal([t.kth(k) for k in range(6)], [20, 30, 40, 50, 70, None])
@test("A thousand random changes")
def _():
    r = random.Random(9); t, s = Tree(), set()
    for _ in range(1000):
        x = r.randrange(120)
        if r.random() < 0.55: t.add(x); s.add(x)
        else: assert_equal(t.remove(x), x in s); s.discard(x)
    assert_equal(t.keys(), sorted(s)); assert_equal([t.kth(k) for k in range(len(s))], sorted(s))
`
  }
});
