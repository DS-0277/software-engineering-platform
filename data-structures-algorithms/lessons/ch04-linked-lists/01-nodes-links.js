window.LESSONS.push({
  id: 'nodes-links',
  title: 'Nodes and Links',
  summary: 'Each item knows only the next one. The items can lie anywhere in memory.',
  sections: [
    {
      heading: 'A chain instead of a row',
      html: `
        <p>An array needs one long free piece of memory. A <b>linked list</b> does not. Every item sits in its own small box, called a <b>node</b>. A node holds two things: the <b>value</b>, and a <b>link</b> to the next node. The last node links to nothing (<code>None</code>).</p>
        <p>You only keep the first node, the <b>head</b>. From there you follow the links, one after the other.</p>
        <p>Learn this loop by heart: <code>while node is not None</code>, do something, <code>node = node.next</code>. Almost every linked list program contains it.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

head = Node("tea", Node("pen", Node("map")))

node = head
while node is not None:
    print(node.value)
    node = node.next
`, js: `
class Node {
  constructor(value, next = null) {
    this.value = value;
    this.next = next;
  }
}

const head = new Node("tea", new Node("pen", new Node("map")));

let node = head;
while (node !== null) {
  console.log(node.value);
  node = node.next;
}
` }
      ]
    },
    {
      heading: 'What is quick and what is slow',
      html: `
        <p>There is no formula for "where is item 500". You have to walk there: <code>O(n)</code>. But putting a new node in front is <code>O(1)</code>. It links to the old head, and nobody else moves.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

class LinkedList:
    def __init__(self):
        self.head = None

    def push_front(self, value):
        self.head = Node(value, self.head)     # new node links to the old head

    def __iter__(self):                        # makes "for x in list" work
        node = self.head
        while node is not None:
            yield node.value
            node = node.next

items = LinkedList()
for x in (3, 2, 1):
    items.push_front(x)
print(list(items))
` }
      ],
      tip: 'Draw boxes and arrows on paper. Linked list problems are easy with a drawing and very hard without one.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add in front <code>O(1)</code></li><li>Reach item i <code>O(n)</code></li><li>Search <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n), plus one link for each item</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you add and remove at the front all the time</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you often need item number i</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'nodes-links-1',
      title: 'Count the nodes',
      instructions: `<p>Write <code>length(head)</code>: how many nodes are in the list? An empty list is <code>None</code>.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def length(head):
    pass

print(length(Node(1, Node(2))))
`,
      hint: 'Walk with the loop you know and count one for each node.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def length(head):
    count = 0
    while head is not None:
        count += 1
        head = head.next
    return count

print(length(Node(1, Node(2))))
`,
      tests: py`
test('length(None) gives 0', lambda: assert_equal(length(None), 0))
test('length(Node(1)) gives 1', lambda: assert_equal(length(Node(1)), 1))
test('length(Node(1, Node(2, Node(3)))) gives 3', lambda: assert_equal(length(Node(1, Node(2, Node(3)))), 3))
`
    },
    {
      id: 'nodes-links-2',
      title: 'From list to chain',
      instructions: `<p>Write <code>build(values)</code>, which makes a linked list from a Python list and returns its head. <code>build([])</code> is <code>None</code>.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def build(values):
    pass
`,
      hint: 'Go through the values backwards. Each new node links to the head you have so far.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def build(values):
    head = None
    for value in reversed(values):
        head = Node(value, head)
    return head
`,
      tests: py`
def items(node):
    out = []
    while node is not None and len(out) < 50: out.append(node.value); node = node.next
    return out
@test("Three values")
def _(): assert_equal(items(build([1, 2, 3])), [1, 2, 3])
@test("One value")
def _(): assert_equal(items(build(["a"])), ["a"])
@test("No values")
def _(): assert_equal(build([]), None)
`
    }
  ],
  quiz: [
    { q: 'What does a node hold?', options: ['Its index and its value', 'A value and a link to the next node', 'All values of the list'], answer: 1, explain: 'A node does not know its position. It knows only its neighbour.' },
    { q: 'How do you reach the 500th item of a linked list?', options: ['Follow the links from the head, one by one', 'Calculate its address', 'Ask the tail'], answer: 0, explain: 'The nodes can lie anywhere, so there is nothing to calculate.' },
    { q: 'Why is adding in front <code>O(1)</code>?', options: ['The list is sorted', 'Python moves the others for us', 'Only one new link is made, and nobody moves'], answer: 2, explain: 'The new node links to the old head and becomes the head.' }
  ],
  project: {
    id: 'nodes-links-p',
    title: 'Your own list',
    instructions: `<p>Write a class <code>Chain</code> with <code>push_front(value)</code>, <code>pop_front()</code> (returns the first value, or <code>None</code> when empty), <code>find(value)</code> (returns the position, or -1), and <code>to_list()</code>.</p>`,
    starter: py`
class Chain:
    def __init__(self):
        self.head = None
`,
    hint: 'pop_front: remember the value, then self.head = self.head.next. find: walk and count.',
    solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

class Chain:
    def __init__(self):
        self.head = None

    def push_front(self, value):
        self.head = Node(value, self.head)

    def pop_front(self):
        if self.head is None:
            return None
        value = self.head.value
        self.head = self.head.next
        return value

    def find(self, value):
        node, i = self.head, 0
        while node is not None:
            if node.value == value:
                return i
            node, i = node.next, i + 1
        return -1

    def to_list(self):
        out, node = [], self.head
        while node is not None:
            out.append(node.value)
            node = node.next
        return out
`,
    tests: py`
def make(*v):
    c = Chain()
    for x in reversed(v): c.push_front(x)
    return c
@test("push_front and to_list")
def _(): assert_equal(make(1, 2, 3).to_list(), [1, 2, 3])
@test("pop_front")
def _():
    c = make(1, 2); assert_equal([c.pop_front(), c.pop_front(), c.pop_front()], [1, 2, None])
@test("find")
def _(): assert_equal([make(5, 6, 7).find(7), make(5).find(9), make().find(1)], [2, -1, -1])
@test("No Python list inside")
def _():
    assert_true(not any(isinstance(v, (list, dict)) for v in vars(make(1, 2)).values()), "Use nodes, not a list.")
`
  }
});
