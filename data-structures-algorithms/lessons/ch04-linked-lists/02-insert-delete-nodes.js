window.LESSONS.push({
  id: 'insert-delete-nodes',
  title: 'Insert and Delete',
  summary: 'Two links change, and the job is done. But change them in the wrong order and half the list is gone.',
  sections: [
    {
      heading: 'Insert after a node',
      html: `
        <p>You stand at a node and want a new one behind it.</p>
        <ol><li>The new node links to whatever came next.</li><li>Your node links to the new node.</li></ol>
        <p>The order matters. If you do step 2 first, nobody knows the rest of the list any more. That is the famous <b>lost tail</b>.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def insert_after(node, value):
    node.next = Node(value, node.next)     # right side first, so nothing gets lost

def show(node):
    out = []
    while node:
        out.append(node.value)
        node = node.next
    print(" -> ".join(out))

a = Node("A", Node("B", Node("C")))
insert_after(a.next, "X")
show(a)
` }
      ]
    },
    {
      heading: 'Delete a node',
      html: `
        <p>To remove a node, the one <b>before</b> it links past it. So you must find the node before it. Look one step ahead: check <code>node.next</code>, not <code>node</code>.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def remove(head, value):
    if head is not None and head.value == value:
        return head.next                       # the head itself goes
    node = head
    while node is not None and node.next is not None:
        if node.next.value == value:
            node.next = node.next.next         # link past it
            break
        node = node.next
    return head

head = remove(Node(1, Node(2, Node(3))), 2)
print(head.value, head.next.value)
print(remove(Node(1), 1))
` }
      ]
    },
    {
      heading: 'The dummy node',
      html: `
        <p>The head is always a special case. A trick removes it: put a <b>dummy</b> node in front of the list. Now every real node has a node before it. At the end, return <code>dummy.next</code>.</p>`,
      tip: 'If your linked list code has an <code>if</code> for the head, try a dummy node. It is often shorter and has fewer mistakes.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Insert or delete after a known node <code>O(1)</code></li><li>Find the place first <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1) extra</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you already hold the node before the place</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you only know the position number</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'insert-delete-nodes-1',
      title: 'Remove all of them',
      instructions: `<p>Write <code>remove_all(head, value)</code>: remove <b>every</b> node with this value and return the head. Use a dummy node.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def remove_all(head, value):
    dummy = Node(0, head)
    # walk with node = dummy
    return dummy.next
`,
      hint: 'While node.next exists: if node.next has the value, link past it and stay where you are. Only otherwise move on.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def remove_all(head, value):
    dummy = Node(0, head)
    node = dummy
    while node.next is not None:
        if node.next.value == value:
            node.next = node.next.next
        else:
            node = node.next
    return dummy.next
`,
      tests: py`
def make(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
def items(n):
    out = []
    while n is not None and len(out) < 50: out.append(n.value); n = n.next
    return out
for given, v, want in (([1, 2, 6, 3, 6], 6, [1, 2, 3]), ([7, 7, 7], 7, []), ([], 1, []), ([1, 2], 9, [1, 2]), ([6, 6, 1], 6, [1])):
    test(f"{given} without {v} gives {want}", lambda g=given, v=v, w=want: assert_equal(items(remove_all(make(g), v)), w))
`
    },
    {
      id: 'insert-delete-nodes-2',
      title: 'Insert in order',
      instructions: `<p>The list is sorted. Write <code>insert_sorted(head, value)</code>, which puts the value in its place and returns the head.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def insert_sorted(head, value):
    pass
`,
      hint: 'Start at a dummy. Go on while the next node exists and is smaller than the value. Then insert after the node you stand on.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def insert_sorted(head, value):
    dummy = Node(0, head)
    node = dummy
    while node.next is not None and node.next.value < value:
        node = node.next
    node.next = Node(value, node.next)
    return dummy.next
`,
      tests: py`
def make(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
def items(n):
    out = []
    while n is not None and len(out) < 50: out.append(n.value); n = n.next
    return out
for given, v in (([1, 3, 5], 4), ([1, 3], 0), ([1, 3], 9), ([], 2), ([2, 2], 2)):
    test(f"{v} into {given}", lambda g=given, v=v: assert_equal(items(insert_sorted(make(g), v)), sorted(g + [v])))
`
    }
  ],
  quiz: [
    { q: 'You write <code>b.next = x</code> and then <code>x.next = b.next</code>. What happens?', options: ['Nothing special', 'x links to itself, and the rest of the list is lost', 'The list gets a second head'], answer: 1, explain: 'After the first line, <code>b.next</code> is x. Set the new node\'s link first.' },
    { q: 'To delete a node from a singly linked list you need...', options: ['the head only', 'the node before it', 'the last node'], answer: 1, explain: 'That is the node whose link must change.' },
    { q: 'What is a dummy node good for?', options: ['The head is no longer a special case', 'It makes the list faster', 'It stores the length'], answer: 0, explain: 'Every real node now has a node before it.' }
  ],
  project: {
    id: 'insert-delete-nodes-p',
    title: 'Merge two chains',
    instructions: `<p>Write <code>merge(a, b)</code>. Both lists are sorted. Build one sorted list by <b>changing links only</b>: do not create nodes, except one dummy.</p>`,
    starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def merge(a, b):
    pass
`,
    hint: 'Keep a tail that starts at the dummy. Link the smaller front node behind the tail and move on. When one list is empty, link the whole rest of the other.',
    solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def merge(a, b):
    dummy = tail = Node(0)
    while a is not None and b is not None:
        if a.value <= b.value:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a if a is not None else b
    return dummy.next
`,
    tests: py`
def make(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
def nodes(n):
    out = []
    while n is not None and len(out) < 50: out.append(n); n = n.next
    return out
for x, y in (([1, 4, 9], [2, 3, 10]), ([], [1]), ([], []), ([5], [1, 2])):
    test(f"{x} and {y}", lambda x=x, y=y: assert_equal([n.value for n in nodes(merge(make(x), make(y)))], sorted(x + y)))
@test("The old nodes are used again")
def _():
    a, b = make([1, 3]), make([2])
    old = {id(n) for n in nodes(a) + nodes(b)}
    assert_true(all(id(n) in old for n in nodes(merge(a, b))), "Change links, do not make new nodes.")
`
  }
});
