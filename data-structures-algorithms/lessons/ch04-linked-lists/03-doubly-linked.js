window.LESSONS.push({
  id: 'doubly-linked',
  title: 'Doubly Linked Lists and Sentinels',
  summary: 'One more link, back to the node before. Now you can remove any node you hold in one step.',
  sections: [
    {
      heading: 'Links in both directions',
      html: `
        <p>In a <b>doubly linked list</b> every node has <code>prev</code> and <code>next</code>. You can walk both ways, and you can remove a node without searching for the one before it, because the node knows it.</p>
        <p>The price: one more link for each node, and four links to keep right when you insert.</p>`
    },
    {
      heading: 'Sentinels: no more empty cases',
      html: `
        <p>A <b>sentinel</b> is a dummy node that is always there. Join its two ends into a ring: an empty list is a sentinel that links to itself. Then "first", "last" and "empty" need no special code at all.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value):
        self.value = value
        self.prev = self.next = self

class DoubleList:
    def __init__(self):
        self.end = Node(None)              # the sentinel

    def _insert_before(self, node, value):
        new = Node(value)
        new.prev, new.next = node.prev, node
        node.prev.next = new
        node.prev = new
        return new

    def push_back(self, value):
        return self._insert_before(self.end, value)

    def push_front(self, value):
        return self._insert_before(self.end.next, value)

    def remove(self, node):                # O(1): the node knows its neighbours
        node.prev.next = node.next
        node.next.prev = node.prev

    def __iter__(self):
        node = self.end.next
        while node is not self.end:
            yield node.value
            node = node.next

d = DoubleList()
b = d.push_back("B")
d.push_back("C")
d.push_front("A")
print(list(d))
d.remove(b)
print(list(d))
`, js: `
class Node {
  constructor(value) {
    this.value = value;
    this.prev = this.next = this;
  }
}

class DoubleList {
  constructor() { this.end = new Node(null); }        // the sentinel
  insertBefore(node, value) {
    const fresh = new Node(value);
    fresh.prev = node.prev;
    fresh.next = node;
    node.prev.next = fresh;
    node.prev = fresh;
    return fresh;
  }
  pushBack(value) { return this.insertBefore(this.end, value); }
  pushFront(value) { return this.insertBefore(this.end.next, value); }
  remove(node) {                                      // O(1)
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }
  *[Symbol.iterator]() {
    for (let n = this.end.next; n !== this.end; n = n.next) yield n.value;
  }
}

const d = new DoubleList();
const b = d.pushBack("B");
d.pushBack("C");
d.pushFront("A");
console.log([...d]);
d.remove(b);
console.log([...d]);
` }
      ]
    },
    {
      heading: 'Where it is used',
      html: `
        <p>The "recently used" list of an app, the back and forward buttons of a browser, and the cache in Chapter 20: whenever you hold an item and must move it at once, this is the structure. Python's <code>deque</code> and <code>OrderedDict</code> are built on doubly linked nodes.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add or remove at both ends <code>O(1)</code></li><li>Remove a node you hold <code>O(1)</code></li><li>Reach item i <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n), two links for each item</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you hold a node and want to move or remove it</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>memory is tight, or you need item number i</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'doubly-linked-1',
      title: 'Move to the front',
      instructions: `<p>Write <code>move_to_front(items, node)</code> for the class below: the node leaves its place and becomes the first one. Do not create a node.</p>`,
      starter: py`
class Node:
    def __init__(self, value):
        self.value = value
        self.prev = self.next = self

class DoubleList:
    def __init__(self, values=()):
        self.end = Node(None)
        self.nodes = [self.push_back(v) for v in values]

    def push_back(self, value):
        new, end = Node(value), self.end
        new.prev, new.next = end.prev, end
        end.prev.next = new
        end.prev = new
        return new

    def __iter__(self):
        node = self.end.next
        while node is not self.end:
            yield node.value
            node = node.next

def move_to_front(items, node):
    pass

d = DoubleList("ABC")
move_to_front(d, d.nodes[2])
print(list(d))
`,
      hint: 'First take it out: its two neighbours link to each other. Then put it between items.end and items.end.next.',
      solution: py`
class Node:
    def __init__(self, value):
        self.value = value
        self.prev = self.next = self

class DoubleList:
    def __init__(self, values=()):
        self.end = Node(None)
        self.nodes = [self.push_back(v) for v in values]

    def push_back(self, value):
        new, end = Node(value), self.end
        new.prev, new.next = end.prev, end
        end.prev.next = new
        end.prev = new
        return new

    def __iter__(self):
        node = self.end.next
        while node is not self.end:
            yield node.value
            node = node.next

def move_to_front(items, node):
    node.prev.next = node.next
    node.next.prev = node.prev
    end = items.end
    node.prev, node.next = end, end.next
    end.next.prev = node
    end.next = node

d = DoubleList("ABC")
move_to_front(d, d.nodes[2])
print(list(d))
`,
      tests: py`
def after(text, i):
    d = DoubleList(text); move_to_front(d, d.nodes[i])
    back, n = [], d.end.prev
    while n is not d.end and len(back) < 20: back.append(n.value); n = n.prev
    return "".join(d), "".join(back)
@test("The last one moves to the front")
def _(): assert_equal(after("ABC", 2), ("CAB", "BAC"))
@test("The middle one")
def _(): assert_equal(after("ABC", 1), ("BAC", "CAB"))
@test("The first one stays")
def _(): assert_equal(after("ABC", 0), ("ABC", "CBA"))
@test("One single node")
def _(): assert_equal(after("A", 0), ("A", "A"))
`
    },
    {
      id: 'doubly-linked-2',
      title: 'Are the links right?',
      instructions: `<p>A list has a mistake when <code>node.next.prev</code> is not <code>node</code>. Write <code>is_sound(end)</code>: walk once round the ring, starting at the sentinel <code>end</code>, and return <code>False</code> if any link back is wrong.</p>`,
      starter: py`
class Node:
    def __init__(self, value):
        self.value = value
        self.prev = self.next = self

def is_sound(end):
    pass
`,
      hint: 'Start with node = end. In each round check node.next.prev is node, then go to node.next. Stop when you are back at end.',
      solution: py`
class Node:
    def __init__(self, value):
        self.value = value
        self.prev = self.next = self

def is_sound(end):
    node = end
    while True:
        if node.next.prev is not node:
            return False
        node = node.next
        if node is end:
            return True
`,
      tests: py`
def ring(k):
    ns = [Node(i) for i in range(k)]
    for i in range(k): ns[i].next = ns[(i + 1) % k]; ns[(i + 1) % k].prev = ns[i]
    return ns
@test("An empty list is sound")
def _(): assert_equal(is_sound(Node(None)), True)
@test("A good ring")
def _(): assert_equal(is_sound(ring(4)[0]), True)
@test("One wrong link back")
def _():
    n = ring(5); n[3].prev = n[1]
    assert_equal(is_sound(n[0]), False)
@test("The sentinel's own link is wrong")
def _():
    n = ring(3); n[0].prev = n[1]
    assert_equal(is_sound(n[0]), False)
`
    }
  ],
  quiz: [
    { q: 'Why can a doubly linked list remove a node in <code>O(1)</code>?', options: ['The node knows its neighbour on both sides', 'It counts its nodes', 'Because it is a ring'], answer: 0, explain: 'No search for the node before it is needed.' },
    { q: 'What does an empty list with a sentinel ring look like?', options: ['<code>None</code>', 'The sentinel links to itself on both sides', 'Two sentinels'], answer: 1, explain: 'So <code>end.next</code> always exists and you never test for None.' },
    { q: 'How many links are set when you insert between two nodes?', options: ['1', '2', '4'], answer: 2, explain: 'Two in the new node, and one in each neighbour.' }
  ],
  project: {
    id: 'doubly-linked-p',
    title: 'Back and forward',
    instructions: `<p>Write a class <code>Browser(home)</code>. <code>visit(page)</code> opens a page behind the current one and forgets everything that was forward. <code>back(steps)</code> and <code>forward(steps)</code> move at most as far as possible and return the current page. Use nodes with <code>prev</code> and <code>next</code>.</p>`,
    starter: py`
class Browser:
    def __init__(self, home):
        pass
`,
    hint: 'Keep self.here. In visit, make a node with prev = here and next = None, link here.next to it and move there. In back, walk while steps > 0 and here.prev exists.',
    solution: py`
class Page:
    def __init__(self, name, prev=None):
        self.name, self.prev, self.next = name, prev, None

class Browser:
    def __init__(self, home):
        self.here = Page(home)

    def visit(self, page):
        self.here.next = Page(page, self.here)
        self.here = self.here.next

    def back(self, steps):
        while steps > 0 and self.here.prev is not None:
            self.here, steps = self.here.prev, steps - 1
        return self.here.name

    def forward(self, steps):
        while steps > 0 and self.here.next is not None:
            self.here, steps = self.here.next, steps - 1
        return self.here.name
`,
    tests: py`
@test("Back and forward")
def _():
    b = Browser("home"); b.visit("a"); b.visit("b"); b.visit("c")
    assert_equal([b.back(1), b.back(1), b.forward(1)], ["b", "a", "b"])
@test("A new page forgets the forward pages")
def _():
    b = Browser("home"); b.visit("a"); b.visit("b"); b.back(1); b.visit("x")
    assert_equal([b.forward(3), b.back(1), b.back(9)], ["x", "a", "home"])
@test("A new browser")
def _(): assert_equal([Browser("h").back(2), Browser("h").forward(2)], ["h", "h"])
`
  }
});
