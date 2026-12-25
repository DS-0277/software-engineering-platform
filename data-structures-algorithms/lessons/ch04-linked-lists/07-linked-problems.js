window.LESSONS.push({
  id: 'linked-problems',
  title: 'Problem Set: Linked Lists',
  summary: 'Six problems from easy to hard. Draw boxes and arrows before you write.',
  sections: [
    {
      heading: 'Before you start',
      html: `
        <p>Every problem uses the same small <code>Node</code> class. Three tools solve nearly all of them: a <b>dummy node</b>, <b>two speeds</b>, and <b>turning round</b>. Check your answer with an empty list and with one single node.</p>`
    }
  ],
  exercises: [
    {
      id: 'linked-problems-1',
      title: '1. Remove doubles',
      instructions: `<p>The list is sorted. Write <code>unique(head)</code>: keep each value once.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def unique(head):
    pass
`,
      hint: 'Compare each node with the next one. If they are equal, link past the next one and stay.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def unique(head):
    node = head
    while node is not None and node.next is not None:
        if node.next.value == node.value:
            node.next = node.next.next
        else:
            node = node.next
    return head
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
for v, want in (([1, 1, 2, 3, 3], [1, 2, 3]), ([1, 1, 1], [1]), ([], []), ([4], [4])):
    test(f"{v} gives {want}", lambda v=v, w=want: assert_equal(items(unique(make(v))), w))
`
    },
    {
      id: 'linked-problems-2',
      title: '2. Delete from the end',
      instructions: `<p>Write <code>delete_from_end(head, k)</code>: remove the node that is <code>k</code> from the end (1 is the last) and return the head. <code>k</code> always fits.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def delete_from_end(head, k):
    pass
`,
      hint: 'Start both pointers at a dummy. Send one of them k + 1 steps ahead. When it falls off, the other stands just before the node to remove.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def delete_from_end(head, k):
    dummy = Node(0, head)
    ahead = behind = dummy
    for _ in range(k + 1):
        ahead = ahead.next
    while ahead is not None:
        ahead, behind = ahead.next, behind.next
    behind.next = behind.next.next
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
for v, k, want in (([1, 2, 3, 4, 5], 2, [1, 2, 3, 5]), ([1], 1, []), ([1, 2], 2, [2]), ([1, 2], 1, [1])):
    test(f"{v} without number {k} from the end", lambda v=v, k=k, w=want: assert_equal(items(delete_from_end(make(v), k)), w))
`
    },
    {
      id: 'linked-problems-3',
      title: '3. Where do they meet?',
      instructions: `<p>Two lists share their last nodes, like two roads that become one. Write <code>meeting(a, b)</code>: the first shared <b>node</b>, or <code>None</code>. <code>O(1)</code> memory.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def meeting(a, b):
    pass
`,
      hint: 'Walk along a and then along b, and at the same time along b and then along a. Both ways are equally long, so they arrive at the meeting point together.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def meeting(a, b):
    x, y = a, b
    while x is not y:
        x = x.next if x is not None else b
        y = y.next if y is not None else a
    return x
`,
      tests: py`
def make(v, tail=None):
    h = tail
    for x in reversed(v): h = Node(x, h)
    return h
@test("Roads of different length")
def _():
    t = make([8, 9]); assert_true(meeting(make([1, 2, 3], t), make([5], t)) is t, "Return the first shared node.")
@test("They never meet")
def _(): assert_equal(meeting(make([1, 2]), make([1, 2, 3])), None)
@test("The same list")
def _():
    t = make([1]); assert_true(meeting(t, t) is t)
@test("One is empty")
def _(): assert_equal(meeting(None, make([1])), None)
`
    },
    {
      id: 'linked-problems-4',
      title: '4. Add two numbers',
      instructions: `<p>Each list holds the digits of a number, <b>last digit first</b>: 342 is <code>2 -&gt; 4 -&gt; 3</code>. Write <code>add(a, b)</code>, which returns the sum in the same form.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def add(a, b):
    pass
`,
      hint: 'Add digit by digit with a carry, as on paper. Go on while a, b or the carry still has something.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def add(a, b):
    dummy = tail = Node(0)
    carry = 0
    while a or b or carry:
        s = carry + (a.value if a else 0) + (b.value if b else 0)
        carry, digit = divmod(s, 10)
        tail.next = Node(digit)
        tail = tail.next
        a = a.next if a else None
        b = b.next if b else None
    return dummy.next
`,
      tests: py`
def num(n):
    h = None
    for d in str(n): h = Node(int(d), h)
    return h
def back(h):
    out = ""
    while h: out = str(h.value) + out; h = h.next
    return int(out)
for x, y in ((342, 465), (999, 1), (0, 0), (5, 995), (10 ** 20, 7)):
    test(f"{x} + {y}", lambda x=x, y=y: assert_equal(back(add(num(x), num(y))), x + y))
`
    },
    {
      id: 'linked-problems-5',
      title: '5. Fold the list',
      instructions: `<p><code>1 2 3 4 5</code> becomes <code>1 5 2 4 3</code>: the first, the last, the second, the one before the last, and so on. Write <code>fold(head)</code>, which changes the links and returns nothing. <code>O(1)</code> memory.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def fold(head):
    pass
`,
      hint: 'Three known steps: find the middle, turn the second half round, then take one node from each half in turn.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def fold(head):
    if head is None:
        return
    slow = fast = head
    while fast.next is not None and fast.next.next is not None:
        slow, fast = slow.next, fast.next.next
    second, slow.next = slow.next, None
    before = None
    while second is not None:
        second.next, before, second = before, second, second.next
    first, second = head, before
    while second is not None:
        a, b = first.next, second.next
        first.next, second.next = second, a
        first, second = a, b
`,
      tests: py`
def make(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
def after(v):
    h = make(v); fold(h); out = []
    while h is not None and len(out) < 50: out.append(h.value); h = h.next
    return out
for v, want in (([1, 2, 3, 4, 5], [1, 5, 2, 4, 3]), ([1, 2, 3, 4], [1, 4, 2, 3]), ([1], [1]), ([], []), ([1, 2], [1, 2])):
    test(f"{v} gives {want}", lambda v=v, w=want: assert_equal(after(v), w))
`
    }
  ],
  quiz: [
    { q: 'Which tool finds the middle of a linked list in one pass?', options: ['A dummy node', 'Two speeds', 'Turning round'], answer: 1, explain: 'When the fast one arrives, the slow one is in the middle.' },
    { q: 'Your function crashes with <code>\'NoneType\' object has no attribute \'next\'</code>. What is most likely?', options: ['You used <code>.next</code> on the end of the list', 'The list is too long', 'The class has no next'], answer: 0, explain: 'Check <code>node is not None</code> before you go on, or look only at <code>node.next</code> when <code>node</code> exists.' },
    { q: 'Why does a dictionary help to copy a list with extra links?', options: ['It sorts the nodes', 'It saves memory', 'It tells you which new node belongs to an old node'], answer: 2, explain: 'Links can point forward, to nodes that do not exist yet in a single pass.' }
  ],
  project: {
    id: 'linked-problems-p',
    title: '6. Copy with secret links',
    instructions: `<p>Every node has a <code>next</code> and also a <code>secret</code> link to any node of the list, or to <code>None</code>. Write <code>copy(head)</code>: a completely new list with the same values and the same links between the new nodes.</p>`,
    starter: py`
class Node:
    def __init__(self, value):
        self.value, self.next, self.secret = value, None, None

def copy(head):
    pass
`,
    hint: 'In a first pass make a new node for each old one and remember the pairs in a dictionary: old -> new. In a second pass set both links with the help of the dictionary.',
    solution: py`
class Node:
    def __init__(self, value):
        self.value, self.next, self.secret = value, None, None

def copy(head):
    new = {None: None}
    node = head
    while node is not None:
        new[node] = Node(node.value)
        node = node.next
    node = head
    while node is not None:
        new[node].next = new[node.next]
        new[node].secret = new[node.secret]
        node = node.next
    return new[head]
`,
    tests: py`
def build(vals, secret):
    ns = [Node(v) for v in vals]
    for a, b in zip(ns, ns[1:]): a.next = b
    for i, s in enumerate(secret): ns[i].secret = None if s is None else ns[s]
    return ns
def walk(h):
    out = []
    while h is not None and len(out) < 50: out.append(h); h = h.next
    return out
def shape(ns):
    pos = {id(n): i for i, n in enumerate(ns)}
    return [(n.value, None if n.secret is None else pos.get(id(n.secret), "outside")) for n in ns]
@test("Same values, same links")
def _():
    old = build([7, 13, 11], [None, 0, 2])
    assert_equal(shape(walk(copy(old[0]))), [(7, None), (13, 0), (11, 2)])
@test("Only new nodes")
def _():
    old = build([1, 2], [1, 1]); ids = {id(n) for n in old}
    new = walk(copy(old[0]))
    assert_true(new and all(id(n) not in ids for n in new), "Some nodes belong to the old list.")
@test("The old list is not changed")
def _():
    old = build([1, 2], [1, 0]); copy(old[0])
    assert_equal(shape(walk(old[0])), [(1, 1), (2, 0)])
@test("An empty list")
def _(): assert_equal(copy(None), None)
`
  }
});
