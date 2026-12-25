window.LESSONS.push({
  id: 'fast-slow',
  title: 'Fast and Slow Pointers',
  summary: 'Two trains on one track. If the track is a loop, the fast one comes round and catches the slow one.',
  sections: [
    {
      heading: 'The middle in one pass',
      html: `
        <p>Let <code>slow</code> take one step and <code>fast</code> two. When <code>fast</code> reaches the end, <code>slow</code> is in the middle. You did not have to count first.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def middle(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    return slow.value

print(middle(Node(1, Node(2, Node(3, Node(4, Node(5)))))))
` }
      ]
    },
    {
      heading: 'Is there a loop?',
      html: `
        <p>Sometimes a mistake links a node back to an earlier one. Now a normal walk never ends. You could remember every node in a set: <code>O(n)</code> memory. Or use two speeds, with <code>O(1)</code> memory. This is <b>Floyd's</b> idea.</p>
        <ul><li>No loop: <code>fast</code> arrives at the end.</li><li>A loop: both go round. In each step <code>fast</code> comes one place closer to <code>slow</code>, so it must catch it.</li></ul>`
    },
    {
      heading: 'Where does the loop begin?',
      html: `
        <p>When they meet, put one train back to the start. Now let both move <b>one</b> step at a time. They meet again exactly where the loop begins.</p>
        <p>Why? Say the way to the loop is <code>a</code> long and the loop has <code>c</code> nodes. When they met, <code>fast</code> had gone twice as far as <code>slow</code>, and the difference is whole rounds. So <code>slow</code> has gone a number of steps that is a multiple of <code>c</code>. After <code>a</code> more steps, <code>slow</code> stands at the beginning of the loop, and so does the one that started at the head.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value):
        self.value, self.next = value, None

def loop_start(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            slow = head
            while slow is not fast:
                slow, fast = slow.next, fast.next
            return slow
    return None

nodes = [Node(x) for x in "ABCDEF"]
for a, b in zip(nodes, nodes[1:]):
    a.next = b
nodes[-1].next = nodes[2]                # F links back to C
print("The loop begins at", loop_start(nodes[0]).value)
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Middle or loop test <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the middle of a chain, loops, "k from the end"</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you have an array: positions are quicker</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'fast-slow-1',
      title: 'From the end',
      instructions: `<p>Write <code>from_end(head, k)</code>: the value of the node that is <code>k</code> from the end (<code>k = 1</code> is the last one). Return <code>None</code> when the list is too short. One pass.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def from_end(head, k):
    pass
`,
      hint: 'Let the first pointer go k steps ahead. Then move both together until the first one falls off the end.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def from_end(head, k):
    ahead = head
    for _ in range(k):
        if ahead is None:
            return None
        ahead = ahead.next
    while ahead is not None:
        ahead, head = ahead.next, head.next
    return head.value
`,
      tests: py`
def make(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
for v, k, want in (([1, 2, 3, 4, 5], 2, 4), ([1, 2, 3], 3, 1), ([1, 2], 3, None), ([9], 1, 9), ([], 1, None)):
    test(f"{k} from the end of {v} gives {want}", lambda v=v, k=k, w=want: assert_equal(from_end(make(v), k), w))
`
    },
    {
      id: 'fast-slow-2',
      title: 'Does it have a loop?',
      instructions: `<p>Write <code>has_loop(head)</code> with two speeds and without a set or a list.</p>`,
      starter: py`
class Node:
    def __init__(self, value):
        self.value, self.next = value, None

def has_loop(head):
    pass
`,
      hint: 'Check that fast and fast.next exist before you jump. If slow is fast after a step, there is a loop.',
      solution: py`
class Node:
    def __init__(self, value):
        self.value, self.next = value, None

def has_loop(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False
`,
      tests: py`
def chain(n, back=None):
    ns = [Node(i) for i in range(n)]
    for a, b in zip(ns, ns[1:]): a.next = b
    if back is not None: ns[-1].next = ns[back]
    return ns[0] if ns else None
for n, back in ((6, 2), (1, 0), (2, 0), (7, 6)):
    test(f"{n} nodes, the last links to node {back}", lambda n=n, b=back: assert_equal(has_loop(chain(n, b)), True))
for n in (0, 1, 2, 7):
    test(f"{n} nodes without a loop", lambda n=n: assert_equal(has_loop(chain(n)), False))
@test("No set and no list")
def _(): assert_true(not calls("set", ) and not calls("append") and not calls("add"), "Two speeds are enough.")
`
    }
  ],
  quiz: [
    { q: '<code>fast</code> reaches the end of a list with 9 nodes. Where is <code>slow</code>?', options: ['On the 5th node, the middle', 'On the last node', 'On the 3rd node'], answer: 0, explain: 'It went half as far.' },
    { q: 'Why must the fast train catch the slow one inside a loop?', options: ['It is lucky', 'In each step the distance between them gets one smaller', 'The loop gets shorter'], answer: 1, explain: 'A distance that shrinks by one reaches zero. It cannot jump over.' },
    { q: 'What does Floyd\'s way save compared with a set of visited nodes?', options: ['Time', 'Memory: <code>O(1)</code> instead of <code>O(n)</code>', 'Nothing'], answer: 1, explain: 'Both take <code>O(n)</code> time.' }
  ],
  project: {
    id: 'fast-slow-p',
    title: 'Happy numbers',
    instructions: `<p>Take a number and add up the squares of its digits. Repeat. If you reach 1, the number is <b>happy</b>. If not, you run in a loop for ever. Write <code>is_happy(n)</code> with two speeds and no set. There are no nodes here, but "the next number" is a link all the same.</p>`,
    starter: py`
def is_happy(n):
    pass

print([n for n in range(1, 30) if is_happy(n)])
`,
    hint: 'Write step(n), the sum of the squared digits. slow = step(slow), fast = step(step(fast)). When they meet, look whether it is at 1.',
    solution: py`
def is_happy(n):
    def step(n):
        return sum(int(d) ** 2 for d in str(n))
    slow, fast = n, step(n)
    while slow != fast:
        slow, fast = step(slow), step(step(fast))
    return fast == 1

print([n for n in range(1, 30) if is_happy(n)])
`,
    tests: py`
test('is_happy(19) gives True', lambda: assert_equal(is_happy(19), True))
test('is_happy(2) gives False', lambda: assert_equal(is_happy(2), False))
test('is_happy(1) gives True', lambda: assert_equal(is_happy(1), True))
test('[n for n in range(1, 30) if is_happy(n)] gives [1, 7, 10, 13, 19, 23, 28]', lambda: assert_equal([n for n in range(1, 30) if is_happy(n)], [1, 7, 10, 13, 19, 23, 28]))
test("No memory of old numbers", lambda: assert_true(not calls("set") and not calls("add") and not calls("append"), "Use two speeds."))
`
  }
});
