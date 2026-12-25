window.LESSONS.push({
  id: 'tree-problems-method',
  title: 'Solving Problems on Trees',
  summary: 'Height, diameter, path sums. One question solves them all: what does a child have to tell its parent?',
  sections: [
    {
      heading: 'Values travel up',
      html: `
        <p>Ask each subtree for a small answer. Combine the two answers with your own value, and give the result to your parent. That is postorder.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def height(node):
    if node is None:
        return -1                    # so that a leaf gets height 0
    return 1 + max(height(node.left), height(node.right))

print(height(Node(1, Node(2, Node(3)), Node(4))))
` }
      ]
    },
    {
      heading: 'What you report is not always what you want',
      html: `
        <p>The <b>diameter</b> is the longest way between any two nodes, counted in steps. It may not touch the root at all. At each node the longest way <b>through this node</b> is <code>left height + right height + 2</code>. But to the parent you can report only one arm: the height.</p>
        <p>So there are two values: one for the parent, and the best answer so far.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def diameter(root):
    best = 0

    def height(node):
        nonlocal best
        if node is None:
            return -1
        left, right = height(node.left), height(node.right)
        best = max(best, left + right + 2)      # the way through this node
        return 1 + max(left, right)             # the parent can use one arm
    height(root)
    return best

deep = Node(2, Node(3, Node(4, Node(5))), Node(6, None, Node(7, Node(8))))
print(diameter(Node(1, deep)))
` }
      ]
    },
    {
      heading: 'Values travel down',
      html: `
        <p>Sometimes a child needs something from above, for example the sum on the way from the root. Then give it down as a parameter: <code>walk(node, so_far)</code>.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(n), each node once</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(height)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>nearly every question about a tree</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><ul><li>calling <code>height</code> again in each node makes it <code>O(n²): report several values at once</code></li></ul></div></div>`
    }
  ],
  exercises: [
    {
      id: 'tree-problems-method-1',
      title: 'Is there a path with this sum?',
      instructions: `<p>Write <code>has_path(node, target)</code>: is there a way from the root down to a <b>leaf</b> whose values add up to <code>target</code>?</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def has_path(node, target):
    pass
`,
      hint: 'Give the rest down: target - node.value. At a leaf the rest must be exactly the value of the leaf.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def has_path(node, target):
    if node is None:
        return False
    if node.left is None and node.right is None:
        return node.value == target
    rest = target - node.value
    return has_path(node.left, rest) or has_path(node.right, rest)
`,
      tests: py`
test('has_path(Node(5, Node(4, Node(11)), Node(8)), 20) gives True', lambda: assert_equal(has_path(Node(5, Node(4, Node(11)), Node(8)), 20), True))
test('has_path(Node(5, Node(4, Node(11)), Node(8)), 13) gives True', lambda: assert_equal(has_path(Node(5, Node(4, Node(11)), Node(8)), 13), True))
test('has_path(Node(5, Node(4, Node(11)), Node(8)), 9) gives False', lambda: assert_equal(has_path(Node(5, Node(4, Node(11)), Node(8)), 9), False))
test('has_path(None, 0) gives False', lambda: assert_equal(has_path(None, 0), False))
test('has_path(Node(1, Node(2)), 1) gives False', lambda: assert_equal(has_path(Node(1, Node(2)), 1), False))
`
    },
    {
      id: 'tree-problems-method-2',
      title: 'Is it balanced?',
      instructions: `<p>A tree is balanced when at <b>every</b> node the heights of both subtrees differ by at most 1. Write <code>is_balanced(root)</code> in <code>O(n)</code>.</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def is_balanced(root):
    pass
`,
      hint: 'Let the helper return the height, or None when the subtree is not balanced. Then the parent knows at once.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def is_balanced(root):
    def height(node):
        if node is None:
            return -1
        a, b = height(node.left), height(node.right)
        if a is None or b is None or abs(a - b) > 1:
            return None
        return 1 + max(a, b)

    return height(root) is not None
`,
      tests: py`
test('is_balanced(None) gives True', lambda: assert_equal(is_balanced(None), True))
test('is_balanced(Node(1, Node(2), Node(3, Node(4)))) gives True', lambda: assert_equal(is_balanced(Node(1, Node(2), Node(3, Node(4)))), True))
test('is_balanced(Node(1, Node(2, Node(3)))) gives False', lambda: assert_equal(is_balanced(Node(1, Node(2, Node(3)))), False))
test('is_balanced(Node(1, Node(2, Node(3, Node(4))), Node(2, None, Node(3, None, Node(4))))) gives False', lambda: assert_equal(is_balanced(Node(1, Node(2, Node(3, Node(4))), Node(2, None, Node(3, None, Node(4))))), False))
def _full():
    from time import perf_counter
    def full(h): return Node(0, full(h - 1), full(h - 1)) if h else None
    t = full(13); s = perf_counter(); assert_true(is_balanced(t)); assert_true(perf_counter() - s < 0.5)
test("A big tree", _full)
`
    }
  ],
  quiz: [
    { q: 'What is the key question for tree problems?', options: ['How many nodes are there?', 'What must a child report so that the parent can work out its answer?', 'Is the tree sorted?'], answer: 1, explain: 'Then you write the empty case and the combining step, and you are done.' },
    { q: 'Why does the diameter need two values?', options: ['The best way may bend at a node, but the parent can only go on with one arm', 'The tree has two sides', 'One is only for checking'], answer: 0, explain: 'A way that bends below cannot go up to the parent as well.' },
    { q: 'A function calls <code>height()</code> at every node of a thin tree. What does it cost?', options: ['O(n)', 'O(log n)', 'O(n²)'], answer: 2, explain: 'Each call walks through the whole rest below.' }
  ],
  project: {
    id: 'tree-problems-method-p',
    title: 'The best path',
    instructions: `<p>Each node has a value, also negative ones. A path goes from node to node along the links, visits no node twice, and may start and end anywhere. Write <code>best_path(root)</code>: the biggest sum of a path with at least one node. Then write <code>longest_same(root)</code>: the biggest number of <b>steps</b> on a path whose nodes all have the same value.</p>`,
    starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def best_path(root):
    pass

def longest_same(root):
    pass
`,
    hint: 'best_path: report the best arm, value + max(0, left, right). An arm below 0 is not worth it. longest_same: an arm counts only if the child has the same value.',
    solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def best_path(root):
    best = root.value

    def arm(node):
        nonlocal best
        if node is None:
            return 0
        a, b = max(0, arm(node.left)), max(0, arm(node.right))
        best = max(best, node.value + a + b)
        return node.value + max(a, b)

    arm(root)
    return best

def longest_same(root):
    best = 0

    def arm(node):
        nonlocal best
        if node is None:
            return 0
        a, b = arm(node.left), arm(node.right)
        a = a + 1 if node.left and node.left.value == node.value else 0
        b = b + 1 if node.right and node.right.value == node.value else 0
        best = max(best, a + b)
        return max(a, b)

    arm(root)
    return best
`,
    tests: py`
test('best_path(Node(1, Node(2), Node(3))) gives 6', lambda: assert_equal(best_path(Node(1, Node(2), Node(3))), 6))
test('best_path(Node(-10, Node(9), Node(20, Node(15), Node(7)))) gives 42', lambda: assert_equal(best_path(Node(-10, Node(9), Node(20, Node(15), Node(7)))), 42))
test('best_path(Node(-3)) gives -3', lambda: assert_equal(best_path(Node(-3)), -3))
test('best_path(Node(2, Node(-1))) gives 2', lambda: assert_equal(best_path(Node(2, Node(-1))), 2))
test('longest_same(Node(5, Node(4, Node(1), Node(1)), Node(5, None, Node(5)))) gives 2', lambda: assert_equal(longest_same(Node(5, Node(4, Node(1), Node(1)), Node(5, None, Node(5)))), 2))
test('longest_same(Node(1, Node(1), Node(1))) gives 2', lambda: assert_equal(longest_same(Node(1, Node(1), Node(1))), 2))
test('longest_same(None) gives 0', lambda: assert_equal(longest_same(None), 0))
`
  }
});
