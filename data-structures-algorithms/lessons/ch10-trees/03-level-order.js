window.LESSONS.push({
  id: 'level-order',
  title: 'Level by Level',
  summary: 'The lanterns light up row by row. A queue makes it happen.',
  sections: [
    {
      heading: 'First come, first served',
      html: `
        <p>Sometimes you want all nodes with depth 1, then all with depth 2, and so on. Recursion runs down one branch, so it is no help. Use a <b>queue</b>: visit the oldest node and put its children at the back. All nodes of one level stand in front of all nodes of the next level.</p>
        <p>The trick is <code>range(len(queue))</code>. It is worked out <b>once</b>, before the children come in. So the inner loop handles exactly one level.</p>`,
      examples: [
        { code: py`
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def levels(root):
    result, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):          # exactly this level
            node = queue.popleft()
            level.append(node.value)
            for child in (node.left, node.right):
                if child:
                    queue.append(child)
        result.append(level)
    return result

root = Node(1, Node(2, Node(4), Node(5)), Node(3, None, Node(6)))
print(levels(root))
` }
      ]
    },
    {
      heading: 'The nearest first',
      html: `
        <p>This walk is called <b>breadth-first</b>. It finds things that are close to the root first. If you look for the nearest leaf, you can stop at the first one that you meet. In Chapter 14 the same idea finds the shortest way in a graph.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(n)</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(width): the biggest level, up to n / 2</p></div><div style="--cc:#48691f"><b>Use it when</b><p>nearest, shallowest, or anything about levels</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the tree is very wide and memory is tight</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'level-order-1',
      title: 'The view from the right',
      instructions: `<p>You stand to the right of the tree. On each level you see only the last node. Write <code>right_view(root)</code>: the values from top to bottom.</p>`,
      starter: py`
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def right_view(root):
    pass
`,
      hint: 'Go level by level and keep the last value of each level.',
      solution: py`
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def right_view(root):
    view, queue = [], deque([root] if root else [])
    while queue:
        view.append(queue[-1].value)
        for _ in range(len(queue)):
            node = queue.popleft()
            queue.extend(c for c in (node.left, node.right) if c)
    return view
`,
      tests: py`
test('right_view(None) gives []', lambda: assert_equal(right_view(None), []))
test('right_view(Node(1, Node(2, None, Node(5)), Node(3))) gives [1, 3, 5]', lambda: assert_equal(right_view(Node(1, Node(2, None, Node(5)), Node(3))), [1, 3, 5]))
test('right_view(Node(1, Node(2, Node(4)))) gives [1, 2, 4]', lambda: assert_equal(right_view(Node(1, Node(2, Node(4)))), [1, 2, 4]))
`
    },
    {
      id: 'level-order-2',
      title: 'The nearest leaf',
      instructions: `<p>Write <code>min_depth(root)</code>: the number of nodes on the shortest way from the root to a leaf. Empty tree: 0. Stop as soon as you know the answer.</p>`,
      starter: py`
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def min_depth(root):
    pass
`,
      hint: 'Put pairs (node, depth) into the queue. The first leaf that comes out is the nearest.',
      solution: py`
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def min_depth(root):
    queue = deque([(root, 1)] if root else [])
    while queue:
        node, depth = queue.popleft()
        if not node.left and not node.right:
            return depth
        queue.extend((c, depth + 1) for c in (node.left, node.right) if c)
    return 0
`,
      tests: py`
test('min_depth(None) gives 0', lambda: assert_equal(min_depth(None), 0))
test('min_depth(Node(1)) gives 1', lambda: assert_equal(min_depth(Node(1)), 1))
test('min_depth(Node(1, Node(2), Node(3, Node(4), Node(5)))) gives 2', lambda: assert_equal(min_depth(Node(1, Node(2), Node(3, Node(4), Node(5)))), 2))
test('min_depth(Node(1, None, Node(2, None, Node(3)))) gives 3', lambda: assert_equal(min_depth(Node(1, None, Node(2, None, Node(3)))), 3))
`
    }
  ],
  quiz: [
    { q: 'Which structure do you need for level order?', options: ['A stack', 'A queue', 'A set'], answer: 1, explain: 'With a stack the same code would go depth-first.' },
    { q: 'Why <code>for _ in range(len(queue))</code>?', options: ['It handles exactly the nodes of one level, although new ones are added', 'It is faster than while', 'It sorts the level'], answer: 0, explain: 'The length is read once, before the loop starts.' },
    { q: 'You look for the leaf nearest to the root in a huge tree. What is best?', options: ['Postorder', 'Inorder', 'Breadth-first, and stop at the first leaf'], answer: 2, explain: 'Depth-first might first run down a very long branch.' }
  ],
  project: {
    id: 'level-order-p',
    title: 'Zigzag and averages',
    instructions: `<p>Write <code>zigzag(root)</code>: the levels as lists, but every second level from right to left: <code>[[1], [3, 2], [4, 5, 6]]</code>. Then write <code>widest(root)</code>: the depth (root = 0) of the level with the most nodes. In a tie the upper one. Empty tree: -1.</p>`,
    starter: py`
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def zigzag(root):
    pass

def widest(root):
    pass
`,
    hint: 'Write one helper levels(root) and use it in both. Reverse the lists with an odd number.',
    solution: py`
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def levels(root):
    result, queue = [], deque([root] if root else [])
    while queue:
        result.append([n.value for n in queue])
        for _ in range(len(queue)):
            node = queue.popleft()
            queue.extend(c for c in (node.left, node.right) if c)
    return result

def zigzag(root):
    return [level[::-1] if i % 2 else level for i, level in enumerate(levels(root))]

def widest(root):
    sizes = [len(level) for level in levels(root)]
    return sizes.index(max(sizes)) if sizes else -1
`,
    tests: py`
T = Node(1, Node(2, Node(4), Node(5)), Node(3, None, Node(6)))
@test("Zigzag")
def _(): assert_equal([zigzag(T), zigzag(None)], [[[1], [3, 2], [4, 5, 6]], []])
@test("The widest level")
def _(): assert_equal([widest(T), widest(None), widest(Node(1, Node(2)))], [2, -1, 0])
`
  }
});
