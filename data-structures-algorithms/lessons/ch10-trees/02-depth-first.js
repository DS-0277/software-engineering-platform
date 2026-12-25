window.LESSONS.push({
  id: 'depth-first',
  title: 'Depth-First Traversals',
  summary: 'Go down one branch to its end before you try the next one. When do you say the name of the node?',
  sections: [
    {
      heading: 'Three orders',
      html: `
        <p>The walk is always the same: first the left subtree, then the right one. Each node is passed three times. The only question is when you <b>visit</b> it, for example print it.</p>
        <ul><li><b>Preorder</b>: visit the node <b>before</b> its subtrees. Good for copying and for showing folders.</li><li><b>Inorder</b>: visit it <b>between</b> left and right. In a search tree this gives sorted order.</li><li><b>Postorder</b>: visit it <b>after</b> both. Good when the parent needs the answers of its children, such as folder sizes.</li></ul>
        <p>The JavaScript version puts everything in one list. This is better for big trees, because gluing lists together copies them again and again.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def preorder(node):
    return [node.value] + preorder(node.left) + preorder(node.right) if node else []

def inorder(node):
    return inorder(node.left) + [node.value] + inorder(node.right) if node else []

def postorder(node):
    return postorder(node.left) + postorder(node.right) + [node.value] if node else []

root = Node("F", Node("B", Node("A"), Node("D")), Node("G", None, Node("I")))
print("pre ", preorder(root))
print("in  ", inorder(root))
print("post", postorder(root))
`, js: `
const node = (value, left = null, right = null) => ({ value, left, right });

function inorder(n, out = []) {
  if (n) {
    inorder(n.left, out);
    out.push(n.value);          // before the two calls: preorder, after: postorder
    inorder(n.right, out);
  }
  return out;
}

const root = node("F", node("B", node("A"), node("D")), node("G", null, node("I")));
console.log(inorder(root).join(" "));
` }
      ]
    },
    {
      heading: 'Without recursion',
      html: `
        <p>Use your own stack. For preorder: take a node, visit it, push <b>right first</b>, then left. The left one lies on top and is done first.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def inorder(root):
    out, stack, node = [], [], root
    while stack or node:
        while node:                 # go left as far as possible
            stack.append(node)
            node = node.left
        node = stack.pop()          # nothing more on the left: visit
        out.append(node.value)
        node = node.right           # then the right subtree
    return out

print(inorder(Node(4, Node(2, Node(1), Node(3)), Node(6))))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(n), each node once</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(height) for the stack</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the answer lies in whole branches</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the nearest node: go level by level (next lesson)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'depth-first-1',
      title: 'Preorder with a stack',
      instructions: `<p>Write <code>preorder(root)</code> without recursion: a list of the values.</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def preorder(root):
    pass
`,
      hint: 'Start with [root] if there is one. Pop, append the value, push right, push left.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def preorder(root):
    out, stack = [], [root]
    while stack:
        node = stack.pop()
        if node:
            out.append(node.value)
            stack.append(node.right)
            stack.append(node.left)
    return out
`,
      tests: py`
test('preorder(None) gives []', lambda: assert_equal(preorder(None), []))
test('preorder(Node(1, Node(2, Node(4), Node(5)), Node(3))) gives [1, 2, 4, 5, 3]', lambda: assert_equal(preorder(Node(1, Node(2, Node(4), Node(5)), Node(3))), [1, 2, 4, 5, 3]))
test('preorder(Node(1, None, Node(2, None, Node(3)))) gives [1, 2, 3]', lambda: assert_equal(preorder(Node(1, None, Node(2, None, Node(3)))), [1, 2, 3]))
test("No recursion", lambda: assert_equal(source.count("preorder("), 1))
`
    },
    {
      id: 'depth-first-2',
      title: 'Calculate a formula tree',
      instructions: `<p>In a formula tree the leaves are numbers and the inner nodes are <code>"+"</code>, <code>"-"</code> or <code>"*"</code>. Write <code>calculate(node)</code>. Which order do you need?</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def calculate(node):
    pass
`,
      hint: 'Postorder: first the two results, then the operator.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def calculate(node):
    if node.left is None:
        return node.value
    a, b = calculate(node.left), calculate(node.right)
    return a + b if node.value == "+" else a - b if node.value == "-" else a * b
`,
      tests: py`
test('calculate(Node(7)) gives 7', lambda: assert_equal(calculate(Node(7)), 7))
test('calculate(Node("+", Node(2), Node("*", Node(3), Node(4)))) gives 14', lambda: assert_equal(calculate(Node("+", Node(2), Node("*", Node(3), Node(4)))), 14))
test('calculate(Node("*", Node("-", Node(9), Node(4)), Node(2))) gives 10', lambda: assert_equal(calculate(Node("*", Node("-", Node(9), Node(4)), Node(2))), 10))
`
    }
  ],
  quiz: [
    { q: 'You want to delete a folder with everything inside. Which order?', options: ['Preorder', 'Inorder', 'Postorder'], answer: 2, explain: 'The content must be gone before the folder itself can go.' },
    { q: 'Preorder with a stack: why is the right child pushed first?', options: ['The stack gives back the newest first, so left comes out first', 'The right one is bigger', 'It is only a habit'], answer: 0, explain: 'Last in, first out.' },
    { q: 'How much memory does a depth-first walk need?', options: ['O(1)', 'O(height)', 'Always O(n)'], answer: 1, explain: 'Only the nodes on the way down are waiting.' }
  ],
  project: {
    id: 'depth-first-p',
    title: 'Save and load a tree',
    instructions: `<p>Write <code>save(root)</code>: turns a tree of whole numbers into a text, and <code>load(text)</code>: builds the same tree again. Use preorder and write <code>#</code> for an empty tree, with spaces between. <code>Node(1, Node(2))</code> becomes <code>"1 2 # # #"</code>.</p>`,
    starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def save(root):
    pass

def load(text):
    pass
`,
    hint: 'In load, make an iterator over the words. The helper takes the next word: "#" means None, otherwise a node whose left and right are two more calls.',
    solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def save(root):
    if root is None:
        return "#"
    return f"{root.value} {save(root.left)} {save(root.right)}"

def load(text):
    words = iter(text.split())

    def build():
        word = next(words)
        if word == "#":
            return None
        return Node(int(word), build(), build())

    return build()
`,
    tests: py`
def same(a, b):
    if a is None or b is None: return a is b
    return a.value == b.value and same(a.left, b.left) and same(a.right, b.right)
T = Node(5, Node(-3, None, Node(12)), Node(8, Node(7), None))
@test("Save")
def _(): assert_equal([save(None), save(Node(1, Node(2)))], ["#", "1 2 # # #"])
@test("Load")
def _():
    t = load("1 2 # # 3 # #"); assert_equal([t.value, t.left.value, t.right.value, t.left.left], [1, 2, 3, None])
@test("There and back")
def _(): assert_true(same(load(save(T)), T) and load(save(None)) is None)
`
  }
});
