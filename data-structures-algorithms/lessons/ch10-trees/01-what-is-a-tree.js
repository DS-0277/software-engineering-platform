window.LESSONS.push({
  id: 'what-is-a-tree',
  title: 'What a Tree Is',
  summary: 'The town\'s oldest oak has a name for every part. Computer trees use the same words, only upside down.',
  sections: [
    {
      heading: 'Nodes, parents, children',
      html: `
        <p>A <b>tree</b> is made of nodes. One node is the <b>root</b>. Every other node has exactly one <b>parent</b>. A node can have many <b>children</b>. A node without children is a <b>leaf</b>.</p>
        <p>Folders on your computer are a tree. So are the parts of a web page, the chapters of this course, and the replies under a message.</p>`
    },
    {
      heading: 'Depth and height',
      html: `
        <ul><li><b>Depth</b> of a node: how many steps from the root. The root has depth 0.</li><li><b>Height</b> of a tree: the number of steps on the longest way down.</li><li><b>Subtree</b>: a node with everything below it. Each subtree is a tree again. That is why recursion fits so well.</li></ul>`
    },
    {
      heading: 'A binary tree',
      html: `
        <p>In a <b>binary tree</b> each node has at most two children, <code>left</code> and <code>right</code>. Most of this chapter is about binary trees.</p>
        <p>Look at the base case: <code>None</code>, the <b>empty tree</b>. If you handle it, then nodes with zero, one or two children need no special cases.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

root = Node("A", Node("B", Node("D"), Node("E")), Node("C"))

def size(node):
    if node is None:                      # an empty tree
        return 0
    return 1 + size(node.left) + size(node.right)

print(size(root), root.left.right.value)
` }
      ]
    },
    {
      heading: 'Bushy or thin?',
      html: `
        <p>A full binary tree of height <code>h</code> has <code>2^(h+1) − 1</code> nodes. So a million nodes fit into height 19. This is the reason why trees are quick, <b>if</b> they are bushy. A tree in which each node has only one child is just a linked list.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Visit all <code>O(n)</code></li><li>Walk from the root down <code>O(height)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>data with levels: folders, menus, families</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>things are linked in all directions: that is a graph (Chapter 14)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'what-is-a-tree-1',
      title: 'Count the leaves',
      instructions: `<p>Write <code>leaves(node)</code>: the number of leaves. An empty tree has 0.</p>`,
      starter: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def leaves(node):
    pass
`,
      hint: 'Three cases: the empty tree, a node without children, and everything else.',
      solution: py`
class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def leaves(node):
    if node is None:
        return 0
    if node.left is None and node.right is None:
        return 1
    return leaves(node.left) + leaves(node.right)
`,
      tests: py`
test('leaves(None) gives 0', lambda: assert_equal(leaves(None), 0))
test('leaves(Node(1)) gives 1', lambda: assert_equal(leaves(Node(1)), 1))
test('leaves(Node(1, Node(2, Node(4), Node(5)), Node(3))) gives 3', lambda: assert_equal(leaves(Node(1, Node(2, Node(4), Node(5)), Node(3))), 3))
test('leaves(Node(1, Node(2, Node(3)))) gives 1', lambda: assert_equal(leaves(Node(1, Node(2, Node(3)))), 1))
`
    },
    {
      id: 'what-is-a-tree-2',
      title: 'How big is the folder?',
      instructions: `<p>A folder tree with many children: <code>("photos", [children])</code> is a folder, <code>("cat.jpg", 300)</code> is a file with its size. Write <code>total(item)</code>: the size of everything inside.</p>`,
      starter: py`
def total(item):
    pass

print(total(("photos", [("cat.jpg", 300), ("trip", [("sea.jpg", 500)])])))
`,
      hint: 'Look at the second part. Is it a list? Then add up the totals of the children.',
      solution: py`
def total(item):
    name, content = item
    if isinstance(content, list):
        return sum(total(child) for child in content)
    return content

print(total(("photos", [("cat.jpg", 300), ("trip", [("sea.jpg", 500)])])))
`,
      tests: py`
test('total(("photos", [("cat.jpg", 300), ("trip", [("sea.jpg", 500)])])) gives 800', lambda: assert_equal(total(("photos", [("cat.jpg", 300), ("trip", [("sea.jpg", 500)])])), 800))
test('total(("empty", [])) gives 0', lambda: assert_equal(total(("empty", [])), 0))
test('total(("a.txt", 7)) gives 7', lambda: assert_equal(total(("a.txt", 7)), 7))
`
    }
  ],
  quiz: [
    { q: 'How many parents does a node have?', options: ['One, and the root has none', 'Any number', 'Two'], answer: 0, explain: 'With two parents it would be a graph and not a tree.' },
    { q: 'What is the best base case for tree functions?', options: ['The root', 'The empty tree, <code>None</code>', 'A tree with two nodes'], answer: 1, explain: 'Then missing children are handled by themselves.' },
    { q: 'About how high is a full binary tree with a million nodes?', options: ['1000', '500,000', '19'], answer: 2, explain: 'Each level doubles the number of nodes.' }
  ],
  project: {
    id: 'what-is-a-tree-p',
    title: 'Print the folder tree',
    instructions: `<p>Write <code>show(item)</code>: returns a text with one line per item, indented by two spaces per level. Folders end with <code>/</code>. Folder contents are shown sorted by name. Then write <code>find(item, name)</code>: the path to the first item with this name (searching in sorted order) as <code>"photos/trip/sea.jpg"</code>, or <code>None</code>.</p>`,
    starter: py`
def show(item, depth=0):
    pass

def find(item, name):
    pass
`,
    hint: 'In find: if the item itself has the name, return it. Otherwise ask each child, and put your own name and "/" in front of the first answer that is not None.',
    solution: py`
def show(item, depth=0):
    name, content = item
    if not isinstance(content, list):
        return "  " * depth + name
    lines = ["  " * depth + name + "/"]
    for child in sorted(content, key=lambda c: c[0]):
        lines.append(show(child, depth + 1))
    return "\n".join(lines)

def find(item, name):
    if item[0] == name:
        return name
    if isinstance(item[1], list):
        for child in sorted(item[1], key=lambda c: c[0]):
            path = find(child, name)
            if path is not None:
                return item[0] + "/" + path
    return None
`,
    tests: py`
T = ("photos", [("trip", [("sea.jpg", 500), ("map", [])]), ("cat.jpg", 300)])
@test("The picture")
def _(): assert_equal(show(T), "photos/\n  cat.jpg\n  trip/\n    map/\n    sea.jpg")
@test("Find a path")
def _(): assert_equal([find(T, "sea.jpg"), find(T, "photos"), find(T, "dog.jpg")], ["photos/trip/sea.jpg", "photos", None])
@test("One file")
def _(): assert_equal(show(("a.txt", 1)), "a.txt")
`
  }
});
