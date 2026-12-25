window.LESSONS.push({
  id: 'reverse-merge',
  title: 'Reversing a List',
  summary: 'The classic interview question: turn all arrows round, in one pass and with three names.',
  sections: [
    {
      heading: 'Three names are enough',
      html: `
        <p>Walk through the list and turn each arrow round. As soon as you turn it, you lose the way forward. So keep three names:</p>
        <ul><li><code>before</code>: the part that is already turned</li><li><code>node</code>: where you stand</li><li><code>after</code>: the rest, saved <b>before</b> you turn the arrow</li></ul>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse(head):
    before, node = None, head
    while node is not None:
        after = node.next        # save the way
        node.next = before       # turn the arrow
        before, node = node, after
    return before

node = reverse(Node(1, Node(2, Node(3))))
while node:
    print(node.value, end=" ")
    node = node.next
print()
` }
      ]
    },
    {
      heading: 'Turn round only a part',
      html: `
        <p>Many problems are built from this one: turn round the second half, turn round groups of k, or turn round from position a to b. Always do the same: find the node <b>before</b> the part, turn the part, and link both ends again.</p>`
    },
    {
      heading: 'The recursive way',
      html: `
        <p>Recursion can do it in four lines, but every node waits on the call stack. That is <code>O(n)</code> memory, and Python stops at about 1,000 nodes. For lists, prefer the loop.</p>`,
      tip: 'Say the invariant: "everything before <code>node</code> is already turned round, and <code>before</code> is its head". Then the end is clear: <code>node</code> is None and <code>before</code> is the answer.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Reverse <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>O(1) with a loop</li><li>O(n) with recursion</li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>you need the last items first, without extra memory</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>an array: use two pointers from both ends</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'reverse-merge-1',
      title: 'Is it a palindrome?',
      instructions: `<p>Write <code>is_palindrome(head)</code> for a linked list. You may turn the list, or half of it, round. <code>O(n)</code> time. Extra lists are allowed here, but try it without.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def is_palindrome(head):
    pass
`,
      hint: 'Find the middle: walk with one pointer that takes one step and one that takes two. Turn the second half round, then compare both halves.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def is_palindrome(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow, fast = slow.next, fast.next.next
    before = None
    while slow is not None:
        slow.next, before, slow = before, slow, slow.next
    while before is not None:
        if head.value != before.value:
            return False
        head, before = head.next, before.next
    return True
`,
      tests: py`
def make(v):
    h = None
    for x in reversed(v): h = Node(x, h)
    return h
for v, want in (([1, 2, 2, 1], True), ([1, 2, 3, 2, 1], True), ([1, 2], False), ([7], True), ([], True), ([1, 1, 2, 1], False)):
    test(f"{v} gives {want}", lambda v=v, w=want: assert_equal(is_palindrome(make(v)), w))
`
    },
    {
      id: 'reverse-merge-2',
      title: 'Turn the first k round',
      instructions: `<p>Write <code>reverse_first(head, k)</code>: turn the first <code>k</code> nodes round and leave the rest. If there are fewer than <code>k</code>, turn all of them. <code>k</code> is at least 1.</p>`,
      starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse_first(head, k):
    pass
`,
      hint: 'After turning, the old head is the last node of the turned part. Link it to the node where you stopped.',
      solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse_first(head, k):
    before, node = None, head
    while node is not None and k > 0:
        node.next, before, node = before, node, node.next
        k -= 1
    if head is not None:
        head.next = node
    return before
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
for v, k, want in (([1, 2, 3, 4, 5], 3, [3, 2, 1, 4, 5]), ([1, 2], 9, [2, 1]), ([1, 2, 3], 1, [1, 2, 3]), ([], 2, [])):
    test(f"first {k} of {v} gives {want}", lambda v=v, k=k, w=want: assert_equal(items(reverse_first(make(v), k)), w))
`
    }
  ],
  quiz: [
    { q: 'Why is <code>after = node.next</code> the first line in the loop?', options: ['Turning the arrow destroys the only way forward', 'It makes the loop shorter', 'To count the nodes'], answer: 0, explain: 'Save the way before you cut it.' },
    { q: 'The loop is over. Which name holds the new head?', options: ['<code>node</code>', '<code>before</code>', '<code>head</code>'], answer: 1, explain: '<code>node</code> is None, and <code>before</code> is the last node you turned.' },
    { q: 'What is the danger of the recursive version in Python?', options: ['It gives another order', 'It changes the values', 'A long list goes deeper than the recursion limit'], answer: 2, explain: 'Each node needs an open call. A loop needs only three names.' }
  ],
  project: {
    id: 'reverse-merge-p',
    title: 'Turn round in groups',
    instructions: `<p>Write <code>reverse_groups(head, k)</code>: turn every full group of <code>k</code> nodes round. What is left at the end and is shorter than <code>k</code> stays as it is. <code>1 2 3 4 5</code> with <code>k = 2</code> becomes <code>2 1 4 3 5</code>. Change links only.</p>`,
    starter: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse_groups(head, k):
    pass
`,
    hint: 'Use a dummy in front. For each group, first check that k nodes are there. Then turn them round, link the node before the group to the new first one, and move on to the new last one.',
    solution: py`
class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def reverse_groups(head, k):
    dummy = Node(0, head)
    prev = dummy
    while True:
        end = prev
        for _ in range(k):
            end = end.next
            if end is None:
                return dummy.next
        first, rest = prev.next, end.next
        before, node = rest, first
        while node is not rest:
            node.next, before, node = before, node, node.next
        prev.next = before
        prev = first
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
for v, k, want in (([1, 2, 3, 4, 5], 2, [2, 1, 4, 3, 5]), ([1, 2, 3, 4, 5], 3, [3, 2, 1, 4, 5]), ([1, 2], 3, [1, 2]), ([1, 2, 3, 4], 4, [4, 3, 2, 1]), ([], 2, []), ([1, 2], 1, [1, 2])):
    test(f"{v} in groups of {k}", lambda v=v, k=k, w=want: assert_equal(items(reverse_groups(make(v), k)), w))
`
  }
});
