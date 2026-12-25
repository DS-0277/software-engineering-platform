window.LESSONS.push({
  id: 'queues',
  title: 'Queues and Ring Buffers',
  summary: 'First come, first served. And a trick to do it in a fixed row of boxes.',
  sections: [
    {
      heading: 'First in, first out',
      html: `
        <p>A <b>queue</b> works like a line at a counter. New people join at the <b>back</b> (enqueue). The one at the <b>front</b> is served next (dequeue). The order is FIFO: first in, first out.</p>
        <p>With a Python list there is a problem. <code>pop(0)</code> takes the front, but then everybody moves up one place: <code>O(n)</code>.</p>`
    },
    {
      heading: 'A round counter',
      html: `
        <p>Let nobody move. Let the <b>front</b> move instead. Imagine a round counter with 8 places. One number says where the front is, another says how many are waiting. When the positions reach the last place, they go on at place 0. This is a <b>ring buffer</b>.</p>
        <p><code>(front + count) % capacity</code> is the next free place. The <code>%</code> takes you round the corner.</p>
        <p>In JavaScript this matters even more, because there is no ready queue in the language. <code>shift()</code> on a long array moves every item.</p>`,
      examples: [
        { code: py`
class RingQueue:
    def __init__(self, capacity=4):
        self.boxes = [None] * capacity
        self.front = 0
        self.count = 0

    def enqueue(self, value):
        if self.count == len(self.boxes):
            self._grow()
        self.boxes[(self.front + self.count) % len(self.boxes)] = value
        self.count += 1

    def dequeue(self):
        if self.count == 0:
            raise IndexError("the queue is empty")
        value = self.boxes[self.front]
        self.boxes[self.front] = None
        self.front = (self.front + 1) % len(self.boxes)
        self.count -= 1
        return value

    def _grow(self):
        n = len(self.boxes)
        self.boxes = [self.boxes[(self.front + i) % n] for i in range(n)] + [None] * n
        self.front = 0

q = RingQueue()
for x in "ABCD":
    q.enqueue(x)
print(q.dequeue(), q.dequeue(), q.boxes)
q.enqueue("E")
print(q.boxes, "front is at", q.front)
`, js: `
class RingQueue {
  constructor(capacity = 4) {
    this.boxes = new Array(capacity).fill(null);
    this.front = 0;
    this.count = 0;
  }
  enqueue(value) {
    if (this.count === this.boxes.length) this.grow();
    this.boxes[(this.front + this.count) % this.boxes.length] = value;
    this.count++;
  }
  dequeue() {
    if (this.count === 0) throw new RangeError("the queue is empty");
    const value = this.boxes[this.front];
    this.boxes[this.front] = null;
    this.front = (this.front + 1) % this.boxes.length;
    this.count--;
    return value;
  }
  grow() {
    const n = this.boxes.length;
    const inOrder = this.boxes.map((_, i) => this.boxes[(this.front + i) % n]);
    this.boxes = [...inOrder, ...new Array(n).fill(null)];
    this.front = 0;
  }
}

const q = new RingQueue();
for (const x of "ABCD") q.enqueue(x);
console.log(q.dequeue(), q.dequeue(), q.boxes);
q.enqueue("E");
console.log(q.boxes, "front is at", q.front);
` }
      ],
      tip: 'In Python use <code>collections.deque</code>: <code>append</code> at the back and <code>popleft</code> at the front, both <code>O(1)</code>.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Enqueue <code>O(1) amortized</code></li><li>Dequeue <code>O(1)</code></li><li>Look at the front <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the oldest thing comes first: jobs, printers, breadth-first search</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the most urgent comes first: use a heap (Chapter 12)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'queues-1',
      title: 'Fixed ring',
      instructions: `<p>Write a class <code>Ring(capacity)</code> that never grows. <code>add(value)</code> returns <code>True</code>, or <code>False</code> when it is full. <code>take()</code> returns the oldest value, or <code>None</code> when it is empty.</p>`,
      starter: py`
class Ring:
    def __init__(self, capacity):
        pass
`,
      hint: 'Keep boxes, front and count. The next free place is (front + count) % capacity.',
      solution: py`
class Ring:
    def __init__(self, capacity):
        self.boxes = [None] * capacity
        self.front = self.count = 0

    def add(self, value):
        if self.count == len(self.boxes):
            return False
        self.boxes[(self.front + self.count) % len(self.boxes)] = value
        self.count += 1
        return True

    def take(self):
        if self.count == 0:
            return None
        value = self.boxes[self.front]
        self.front = (self.front + 1) % len(self.boxes)
        self.count -= 1
        return value
`,
      tests: py`
@test("Oldest first")
def _():
    r = Ring(3); r.add(1); r.add(2)
    assert_equal([r.take(), r.take(), r.take()], [1, 2, None])
@test("Full means False")
def _():
    r = Ring(2); assert_equal([r.add(1), r.add(2), r.add(3), r.take()], [True, True, False, 1])
@test("Round the corner many times")
def _():
    r = Ring(3); out = []
    for i in range(20): r.add(i); r.add(100 + i); out += [r.take(), r.take()]
    assert_equal(out, [v for i in range(20) for v in (i, 100 + i)])
`
    },
    {
      id: 'queues-2',
      title: 'A queue from two stacks',
      instructions: `<p>Write a class <code>TwoStackQueue</code> with <code>enqueue(value)</code> and <code>dequeue()</code> (returns <code>None</code> when empty). Inside there are only two lists, used as stacks: only <code>append</code> and <code>pop()</code> at the end.</p>`,
      starter: py`
class TwoStackQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []
`,
      hint: 'New items go to the inbox. When you need one and the outbox is empty, tip the whole inbox into the outbox. That turns the order round.',
      solution: py`
class TwoStackQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def enqueue(self, value):
        self.inbox.append(value)

    def dequeue(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        return self.outbox.pop() if self.outbox else None
`,
      tests: py`
@test("First in, first out")
def _():
    q = TwoStackQueue(); q.enqueue(1); q.enqueue(2); a = q.dequeue(); q.enqueue(3)
    assert_equal([a, q.dequeue(), q.dequeue(), q.dequeue()], [1, 2, 3, None])
@test("Long rows stay quick")
def _():
    from time import perf_counter
    q = TwoStackQueue(); start = perf_counter()
    for i in range(20000): q.enqueue(i)
    ok = all(q.dequeue() == i for i in range(20000))
    assert_true(ok and perf_counter() - start < 1, "Tip the inbox over only when the outbox is empty.")
@test("No taking from the front")
def _(): assert_true("pop(0)" not in source and not calls("insert") and not calls("popleft"), "Only append and pop() at the end.")
`
    }
  ],
  quiz: [
    { q: 'Why is <code>list.pop(0)</code> a bad dequeue?', options: ['It returns the wrong item', 'All other items move one place: O(n)', 'It empties the list'], answer: 1, explain: 'With 100,000 people in line, everybody moves for each one who is served.' },
    { q: 'A ring has 8 places, front is 6, and 3 items are waiting. Where does the next one go?', options: ['9', '1', '0'], answer: 1, explain: '(6 + 3) % 8 = 1.' },
    { q: 'What does the two-stack queue cost for each operation?', options: ['O(1) amortized: every item is moved at most twice', 'O(n) always', 'O(log n)'], answer: 0, explain: 'In, over, out. Sometimes many are tipped at once, but each item only once.' }
  ],
  project: {
    id: 'queues-p',
    title: 'Pass the parcel',
    instructions: `<p>Children sit in a circle and pass a parcel. After <code>k</code> passes, the child who holds it leaves the circle, and the next child goes on with it. Write <code>last_child(names, k)</code> with a queue: a pass moves the front child to the back. With names A B C D and k = 2: A passes to B, B passes to C, C leaves. Return the last child.</p>`,
    starter: py`
from collections import deque

def last_child(names, k):
    pass

print(last_child(["A", "B", "C", "D"], 2))
`,
    hint: 'While more than one child is left: k times move the front to the back, then popleft.',
    solution: py`
from collections import deque

def last_child(names, k):
    circle = deque(names)
    while len(circle) > 1:
        for _ in range(k):
            circle.append(circle.popleft())
        circle.popleft()
    return circle[0]

print(last_child(["A", "B", "C", "D"], 2))
`,
    tests: py`
test('last_child(["A", "B", "C", "D"], 2) gives "A"', lambda: assert_equal(last_child(["A", "B", "C", "D"], 2), "A"))
test('last_child(["A"], 5) gives "A"', lambda: assert_equal(last_child(["A"], 5), "A"))
test('last_child(["A", "B"], 1) gives "A"', lambda: assert_equal(last_child(["A", "B"], 1), "A"))
test('last_child(["A", "B", "C"], 0) gives "C"', lambda: assert_equal(last_child(["A", "B", "C"], 0), "C"))
`
  }
});
