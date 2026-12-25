window.LESSONS.push({
  id: 'rotations-avl',
  title: 'Rotations and AVL Trees',
  summary: 'One small turn makes a tree lower and keeps the order. The AVL tree does it whenever two brothers differ too much.',
  sections: [
    {
      heading: 'The rotation',
      html: `
        <p>A node leans to the left: its left child is too heavy. Then let the <b>left child move up</b>, and the node becomes its right child. The subtree in the middle changes its parent. The order of the keys stays exactly the same: <code>A &lt; x &lt; B &lt; y &lt; C</code>.</p>
        <pre>        y                x
       / \\              / \\
      x   C    →       A   y
     / \\                  / \\
    A   B                B   C</pre>
Two links change, so it is <code>O(1)</code>.`
    },
    {
      heading: 'The AVL rule',
      html: `
        <p>In an <b>AVL tree</b> the heights of the two subtrees of every node differ by at most 1. After adding a key, go back up and check. There are four ways to be wrong:</p>
        <ul><li><b>Left left</b>: the left child leans left. One rotation to the right.</li><li><b>Right right</b>: the mirror picture. One rotation to the left.</li><li><b>Left right</b>: the left child leans to the right. First turn the child to the left, then the node to the right.</li><li><b>Right left</b>: the mirror picture.</li></ul>
        <p>Adding needs at most one repair, which is one or two rotations. Deleting may need a repair on every level. All in all <code>O(log n)</code>.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.height = key, None, None, 0

def h(n):
    return n.height if n else -1

def fix(n):
    n.height = 1 + max(h(n.left), h(n.right))
    return n

def turn_right(y):
    x = y.left
    y.left, x.right = x.right, y            # the middle subtree changes its parent
    fix(y)
    return fix(x)                           # x is the new top

def turn_left(x):
    y = x.right
    x.right, y.left = y.left, x
    fix(x)
    return fix(y)

def balance(n):
    fix(n)
    lean = h(n.left) - h(n.right)
    if lean > 1:
        if h(n.left.left) < h(n.left.right):      # left right
            n.left = turn_left(n.left)
        return turn_right(n)
    if lean < -1:
        if h(n.right.right) < h(n.right.left):    # right left
            n.right = turn_right(n.right)
        return turn_left(n)
    return n

def add(n, key):
    if n is None:
        return Node(key)
    if key < n.key:
        n.left = add(n.left, key)
    elif key > n.key:
        n.right = add(n.right, key)
    return balance(n)

root = None
for key in range(1000):                     # sorted: the worst case of a plain tree
    root = add(root, key)
print("height", root.height, "root", root.key)
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find, add, remove <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n), plus a small number per node</p></div><div style="--cc:#48691f"><b>Use it when</b><p>many searches, few changes</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>very many changes: red-black trees repair less</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'rotations-avl-1',
      title: 'Turn right',
      instructions: `<p>Write <code>turn_right(y)</code>: returns the new top. Heights are not needed here.</p>`,
      starter: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def turn_right(y):
    pass
`,
      hint: 'x is y.left. The right subtree of x becomes the left subtree of y, and y becomes the right child of x.',
      solution: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def turn_right(y):
    x = y.left
    y.left = x.right
    x.right = y
    return x
`,
      tests: py`
def show(n): return f"({show(n.left)}{n.key}{show(n.right)})" if n else ""
@test("With a middle subtree")
def _(): assert_equal(show(turn_right(Node(5, Node(3, Node(2), Node(4)), Node(6)))), "((2)3((4)5(6)))")
@test("Without one")
def _(): assert_equal(show(turn_right(Node(2, Node(1)))), "(1(2))")
`
    },
    {
      id: 'rotations-avl-2',
      title: 'Which case is it?',
      instructions: `<p>Write <code>which_case(node)</code> for a node whose subtrees differ in height by 2: <code>"LL"</code>, <code>"LR"</code>, <code>"RR"</code>, <code>"RL"</code>, or <code>"ok"</code> when they differ by at most 1.</p>`,
      starter: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def which_case(node):
    pass
`,
      hint: 'Write height(n) with -1 for the empty tree. First find the heavy side, then the heavy side of that child.',
      solution: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def height(n):
    return 1 + max(height(n.left), height(n.right)) if n else -1

def which_case(node):
    lean = height(node.left) - height(node.right)
    if abs(lean) <= 1:
        return "ok"
    child = node.left if lean > 0 else node.right
    inner = "L" if height(child.left) >= height(child.right) else "R"
    if height(child.left) == height(child.right):
        inner = "L" if lean > 0 else "R"
    return ("L" if lean > 0 else "R") + inner
`,
      tests: py`
test('which_case(Node(3, Node(2, Node(1)))) gives "LL"', lambda: assert_equal(which_case(Node(3, Node(2, Node(1)))), "LL"))
test('which_case(Node(3, Node(1, None, Node(2)))) gives "LR"', lambda: assert_equal(which_case(Node(3, Node(1, None, Node(2)))), "LR"))
test('which_case(Node(1, None, Node(2, None, Node(3)))) gives "RR"', lambda: assert_equal(which_case(Node(1, None, Node(2, None, Node(3)))), "RR"))
test('which_case(Node(1, None, Node(3, Node(2)))) gives "RL"', lambda: assert_equal(which_case(Node(1, None, Node(3, Node(2)))), "RL"))
test('which_case(Node(2, Node(1), Node(3))) gives "ok"', lambda: assert_equal(which_case(Node(2, Node(1), Node(3))), "ok"))
`
    }
  ],
  quiz: [
    { q: 'What does a rotation change?', options: ['The order of the keys', 'The height, but not the order', 'The number of nodes'], answer: 1, explain: 'Inorder gives the same list before and after.' },
    { q: 'When does an AVL tree rotate?', options: ['After every search', 'When it has more than 100 nodes', 'When the two subtrees of a node differ by more than 1 in height'], answer: 2, explain: 'Then the lower side is lifted by a turn.' },
    { q: 'Why are two rotations needed in the case "left right"?', options: ['One rotation alone would only move the heavy part to the other side', 'To save time', 'Because there are two keys'], answer: 0, explain: 'The first turn makes it a "left left", and the second one repairs it.' }
  ],
  project: {
    id: 'rotations-avl-p',
    title: 'An AVL set',
    instructions: `<p>Write a class <code>AVLSet</code> with <code>add(key)</code>, <code>remove(key)</code>, <code>key in s</code>, <code>keys()</code> (sorted), and <code>height()</code> (−1 when empty). Every node must keep the AVL rule after each change.</p>`,
    starter: py`
class AVLSet:
    pass
`,
    hint: 'Take the functions from the lesson. Delete as in Chapter 10, but return balance(n) on the way back.',
    solution: py`
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.height = key, None, None, 0

def h(n):
    return n.height if n else -1

def fix(n):
    n.height = 1 + max(h(n.left), h(n.right))
    return n

def turn_right(y):
    x = y.left
    y.left, x.right = x.right, y
    fix(y)
    return fix(x)

def turn_left(x):
    y = x.right
    x.right, y.left = y.left, x
    fix(x)
    return fix(y)

def balance(n):
    fix(n)
    lean = h(n.left) - h(n.right)
    if lean > 1:
        if h(n.left.left) < h(n.left.right):
            n.left = turn_left(n.left)
        return turn_right(n)
    if lean < -1:
        if h(n.right.right) < h(n.right.left):
            n.right = turn_right(n.right)
        return turn_left(n)
    return n

def add(n, key):
    if n is None:
        return Node(key)
    if key < n.key:
        n.left = add(n.left, key)
    elif key > n.key:
        n.right = add(n.right, key)
    return balance(n)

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
    return balance(n)

class AVLSet:
    def __init__(self):
        self.root = None

    def add(self, key):
        self.root = add(self.root, key)

    def remove(self, key):
        self.root = delete(self.root, key)

    def __contains__(self, key):
        n = self.root
        while n and n.key != key:
            n = n.left if key < n.key else n.right
        return n is not None

    def keys(self):
        def walk(n):
            return walk(n.left) + [n.key] + walk(n.right) if n else []
        return walk(self.root)

    def height(self):
        return h(self.root)
`,
    tests: py`
import random
@test("Sorted keys stay low")
def _():
    s = AVLSet()
    for k in range(1000): s.add(k)
    assert_equal(s.keys(), list(range(1000))); assert_true(s.height() <= 13, f"The height is {s.height()}.")
@test("Add and remove")
def _():
    s = AVLSet(); assert_equal(s.height(), -1); s.add(2); s.add(1); s.add(2); s.remove(9); s.remove(2)
    assert_equal([s.keys(), 1 in s, 2 in s], [[1], True, False])
@test("2000 random changes")
def _():
    r = random.Random(3); s, t = AVLSet(), set()
    for _ in range(2000):
        x = r.randrange(300)
        if r.random() < 0.6: s.add(x); t.add(x)
        else: s.remove(x); t.discard(x)
    assert_equal(s.keys(), sorted(t)); assert_true(s.height() <= 1.45 * len(t).bit_length(), f"{len(t)} keys, but height {s.height()}.")
`
  }
});
