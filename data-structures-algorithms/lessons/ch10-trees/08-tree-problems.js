window.LESSONS.push({
  id: 'tree-problems',
  title: 'Problem Set: Trees',
  summary: 'Six problems from easy to hard. What goes down, and what comes up?',
  sections: [
    {
      heading: 'Four questions',
      html: `
        <ol><li>What is the answer for the empty tree?</li><li>What does each child report?</li><li>Does a child need something from above?</li><li>Does the order of the levels matter? Then use a queue.</li></ol>`
    }
  ],
  exercises: [
    {
      id: 'tree-problems-1',
      title: '1. Mirror',
      instructions: `<p>Write <code>mirror(root)</code>: swaps left and right at every node and returns the root.</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def mirror(root):
    pass
`,
      hint: 'Swap the two mirrored subtrees.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def mirror(root):
    if root:
        root.left, root.right = mirror(root.right), mirror(root.left)
    return root
`,
      tests: py`
def pre(n): return [n.value, pre(n.left), pre(n.right)] if n else None
@test("A small tree")
def _(): assert_equal(pre(mirror(Node(1, Node(2, Node(4)), Node(3)))), pre(Node(1, Node(3), Node(2, None, Node(4)))))
@test("Empty")
def _(): assert_equal(mirror(None), None)
`
    },
    {
      id: 'tree-problems-2',
      title: '2. Same on both sides',
      instructions: `<p>Write <code>is_symmetric(root)</code>: is the left side the mirror picture of the right side?</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def is_symmetric(root):
    pass
`,
      hint: 'Write a helper with two nodes: same value, and a.left mirrors b.right, and a.right mirrors b.left.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def is_symmetric(root):
    def mirrored(a, b):
        if a is None or b is None:
            return a is b
        return a.value == b.value and mirrored(a.left, b.right) and mirrored(a.right, b.left)

    return root is None or mirrored(root.left, root.right)
`,
      tests: py`
test('is_symmetric(Node(1, Node(2, Node(3)), Node(2, None, Node(3)))) gives True', lambda: assert_equal(is_symmetric(Node(1, Node(2, Node(3)), Node(2, None, Node(3)))), True))
test('is_symmetric(Node(1, Node(2, Node(3)), Node(2, Node(3)))) gives False', lambda: assert_equal(is_symmetric(Node(1, Node(2, Node(3)), Node(2, Node(3)))), False))
test('is_symmetric(None) gives True', lambda: assert_equal(is_symmetric(None), True))
test('is_symmetric(Node(1, Node(2))) gives False', lambda: assert_equal(is_symmetric(Node(1, Node(2))), False))
`
    },
    {
      id: 'tree-problems-3',
      title: '3. All ways down',
      instructions: `<p>Write <code>paths(root)</code>: all ways from the root to a leaf as texts like <code>"1&gt;2&gt;5"</code>, from left to right.</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def paths(root):
    pass
`,
      hint: 'Ask the children for their paths and put your own value in front of each.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def paths(root):
    if root is None:
        return []
    below = paths(root.left) + paths(root.right)
    return [f"{root.value}>{p}" for p in below] or [str(root.value)]
`,
      tests: py`
test('paths(Node(1, Node(2, None, Node(5)), Node(3))) gives ["1>2>5", "1>3"]', lambda: assert_equal(paths(Node(1, Node(2, None, Node(5)), Node(3))), ["1>2>5", "1>3"]))
test('paths(Node(7)) gives ["7"]', lambda: assert_equal(paths(Node(7)), ["7"]))
test('paths(None) gives []', lambda: assert_equal(paths(None), []))
`
    },
    {
      id: 'tree-problems-4',
      title: '4. Two mixed-up keys',
      instructions: `<p>In a search tree, exactly two keys were swapped by mistake. Write <code>repair(root)</code>: finds the two nodes, swaps their keys back and returns the two keys as a sorted list.</p>`,
      starter: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def repair(root):
    pass
`,
      hint: 'Walk inorder and collect the nodes. The keys should rise. The first wrong node is the one before the first fall, the second is the one after the last fall.',
      solution: py`
class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def repair(root):
    nodes = []

    def walk(n):
        if n:
            walk(n.left)
            nodes.append(n)
            walk(n.right)

    walk(root)
    falls = [i for i in range(len(nodes) - 1) if nodes[i].key > nodes[i + 1].key]
    a, b = nodes[falls[0]], nodes[falls[-1] + 1]
    a.key, b.key = b.key, a.key
    return sorted((a.key, b.key))
`,
      tests: py`
def keys(n): return keys(n.left) + [n.key] + keys(n.right) if n else []
@test("Far apart")
def _():
    t = Node(50, Node(80, Node(20), Node(40)), Node(70, Node(60), Node(30))); assert_equal([repair(t), keys(t)], [[30, 80], [20, 30, 40, 50, 60, 70, 80]])
@test("Neighbours")
def _():
    t = Node(1, Node(2)); assert_equal([repair(t), keys(t)], [[1, 2], [1, 2]])
`
    },
    {
      id: 'tree-problems-5',
      title: '5. Paths that add up',
      instructions: `<p>Write <code>count_paths(root, target)</code>: how many ways that go <b>downwards</b> (starting anywhere, ending anywhere) have the sum <code>target</code>? <code>O(n)</code>. Think of prefix sums from Chapter 3.</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def count_paths(root, target):
    pass
`,
      hint: 'Carry the sum from the root. Keep a counter of the sums on the current way, beginning with {0: 1}. Look up sum - target. After both children, take your own sum out again.',
      solution: py`
from collections import Counter

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def count_paths(root, target):
    seen = Counter({0: 1})

    def walk(node, total):
        if node is None:
            return 0
        total += node.value
        found = seen[total - target]
        seen[total] += 1
        found += walk(node.left, total) + walk(node.right, total)
        seen[total] -= 1
        return found

    return walk(root, 0)
`,
      tests: py`
test('count_paths(Node(10, Node(5, Node(3, Node(3), Node(-2)), Node(2, None, Node(1))), Node(-3, None, Node(11)))...', lambda: assert_equal(count_paths(Node(10, Node(5, Node(3, Node(3), Node(-2)), Node(2, None, Node(1))), Node(-3, None, Node(11))), 8), 3))
test('count_paths(None, 0) gives 0', lambda: assert_equal(count_paths(None, 0), 0))
test('count_paths(Node(1, Node(-1), Node(-1)), 0) gives 2', lambda: assert_equal(count_paths(Node(1, Node(-1), Node(-1)), 0), 2))
test('count_paths(Node(4), 4) gives 1', lambda: assert_equal(count_paths(Node(4), 4), 1))
`
    }
  ],
  quiz: [
    { q: '"Find the depth of the nearest leaf." Which walk?', options: ['Level by level', 'Postorder', 'Inorder'], answer: 0, explain: 'The first leaf that you meet is the nearest one.' },
    { q: '"Each folder shows the total size of its content." Which walk?', options: ['Preorder', 'Level by level', 'Postorder'], answer: 2, explain: 'The parent needs the answers of all children first.' },
    { q: '"Print all keys of a search tree between 20 and 60 in order."', options: ['Postorder', 'Inorder, and skip branches that cannot matter', 'Put everything in a list and sort it'], answer: 1, explain: 'Inorder is already sorted.' }
  ],
  project: {
    id: 'tree-problems-p',
    title: '6. Cameras in the tree',
    instructions: `<p>A camera in a node watches the node itself, its parent and its children. Write <code>cameras(root)</code>: the smallest number of cameras so that every node is watched.</p>`,
    starter: py`
class Node:
    def __init__(self, value=0, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def cameras(root):
    pass
`,
    hint: 'Work from the leaves up. A camera in a leaf is a waste; its parent is better. Report one of three: "I need somebody", "I have a camera", "I am watched". The empty tree is "watched".',
    solution: py`
class Node:
    def __init__(self, value=0, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def cameras(root):
    count = 0

    def state(node):
        nonlocal count
        if node is None:
            return "watched"
        below = (state(node.left), state(node.right))
        if "needs" in below:
            count += 1
            return "camera"
        return "watched" if "camera" in below else "needs"

    if state(root) == "needs":
        count += 1
    return count
`,
    tests: py`
test('cameras(None) gives 0', lambda: assert_equal(cameras(None), 0))
test('cameras(Node()) gives 1', lambda: assert_equal(cameras(Node()), 1))
test('cameras(Node(0, Node(0, Node(), Node()))) gives 1', lambda: assert_equal(cameras(Node(0, Node(0, Node(), Node()))), 1))
test('cameras(Node(0, Node(0, Node(0, None, Node())))) gives 2', lambda: assert_equal(cameras(Node(0, Node(0, Node(0, None, Node())))), 2))
test('cameras(Node(0, Node(0, Node(), Node()), Node(0, Node(), Node()))) gives 2', lambda: assert_equal(cameras(Node(0, Node(0, Node(), Node()), Node(0, Node(), Node()))), 2))
`
  }
});
