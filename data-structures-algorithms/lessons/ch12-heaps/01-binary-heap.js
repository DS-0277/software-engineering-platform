window.LESSONS.push({
  id: 'binary-heap',
  title: 'The Binary Heap',
  summary: 'A tree with one simple rule, stored in a plain list.',
  sections: [
    {
      heading: 'Not everything must be sorted',
      html: `
        <p>At the post office, the most urgent parcel always goes next. New parcels arrive all the time. Keep everything sorted? That is more work than needed. We only want to know <b>the smallest one</b>.</p>`
    },
    {
      heading: 'The rule',
      html: `
        <p>A <b>heap</b> is a binary tree in which every parent is at most as big as its children. So the smallest stands at the top. Between brothers there is no order.</p>
        <p>The tree is always filled level by level, without gaps. So it needs no links. It fits in a list:</p>
        <ul><li>parent of <code>i</code>: <code>(i − 1) // 2</code></li><li>children of <code>i</code>: <code>2i + 1</code> and <code>2i + 2</code></li></ul>
        <p>Python has it ready in the module <code>heapq</code>. JavaScript has no heap, so there you need your own class or a package.</p>`,
      examples: [
        { code: py`
class Heap:
    def __init__(self):
        self.a = []

    def push(self, x):
        self.a.append(x)                          # last place
        i = len(self.a) - 1
        while i > 0 and self.a[i] < self.a[(i - 1) // 2]:
            p = (i - 1) // 2                      # smaller than the parent: climb
            self.a[i], self.a[p] = self.a[p], self.a[i]
            i = p

    def pop(self):
        a = self.a
        a[0], a[-1] = a[-1], a[0]                 # the last one goes to the top
        smallest = a.pop()
        i = 0
        while True:                               # and sinks
            child = 2 * i + 1
            if child >= len(a):
                return smallest
            if child + 1 < len(a) and a[child + 1] < a[child]:
                child += 1                        # the smaller of both children
            if a[i] <= a[child]:
                return smallest
            a[i], a[child] = a[child], a[i]
            i = child

h = Heap()
for x in (7, 3, 9, 1, 5):
    h.push(x)
print(h.a)
print([h.pop() for _ in range(5)])
`, js: `
class Heap {
  a = [];
  push(x) {
    const a = this.a;
    let i = a.push(x) - 1;
    while (i > 0 && a[i] < a[(i - 1) >> 1]) {
      const p = (i - 1) >> 1;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ; ) {
        let c = 2 * i + 1;
        if (c + 1 < a.length && a[c + 1] < a[c]) c++;
        if (c >= a.length || a[i] <= a[c]) break;
        [a[i], a[c]] = [a[c], a[i]];
        i = c;
      }
    }
    return top;
  }
}

const h = new Heap();
[7, 3, 9, 1, 5].forEach((x) => h.push(x));
console.log(h.a.join(" "), "|", [1, 2, 3, 4, 5].map(() => h.pop()).join(" "));
` }
      ]
    },
    {
      heading: 'A priority queue',
      html: `
        <p>A <b>priority queue</b> is the job: "add something" and "give me the most important one". The heap is the usual tool for it. Put pairs into it: <code>(priority, thing)</code>.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Push and pop <code>O(log n)</code></li><li>Look at the smallest <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1) extra</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you need the smallest again and again while new ones arrive</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><ul><li>you want to find or remove any item: that is <code>O(n)</code></li></ul></div></div>`
    }
  ],
  exercises: [
    {
      id: 'binary-heap-1',
      title: 'Is it a heap?',
      instructions: `<p>Write <code>is_heap(a)</code>: does the list keep the heap rule?</p>`,
      starter: py`
def is_heap(a):
    pass

print(is_heap([1, 3, 9, 7, 5]))
`,
      hint: 'Every item except the first must be at least as big as its parent at (i - 1) // 2.',
      solution: py`
def is_heap(a):
    return all(a[(i - 1) // 2] <= a[i] for i in range(1, len(a)))

print(is_heap([1, 3, 9, 7, 5]))
`,
      tests: py`
test('is_heap([1, 3, 9, 7, 5]) gives True', lambda: assert_equal(is_heap([1, 3, 9, 7, 5]), True))
test('is_heap([1, 3, 9, 2]) gives False', lambda: assert_equal(is_heap([1, 3, 9, 2]), False))
test('is_heap([]) gives True', lambda: assert_equal(is_heap([]), True))
test('is_heap([2, 2, 2]) gives True', lambda: assert_equal(is_heap([2, 2, 2]), True))
`
    },
    {
      id: 'binary-heap-2',
      title: 'The waiting room',
      instructions: `<p>Patients arrive with a level: 1 is the most urgent. Write a class <code>WaitingRoom</code> with <code>arrive(name, level)</code> and <code>next()</code>: the most urgent one. With the same level, who came first goes first. Use <code>heapq</code>.</p>`,
      starter: py`
import heapq

class WaitingRoom:
    pass
`,
      hint: 'Push (level, number, name), where number counts the arrivals. Then ties are decided by the arrival.',
      solution: py`
import heapq

class WaitingRoom:
    def __init__(self):
        self.heap, self.count = [], 0

    def arrive(self, name, level):
        self.count += 1
        heapq.heappush(self.heap, (level, self.count, name))

    def next(self):
        return heapq.heappop(self.heap)[2] if self.heap else None
`,
      tests: py`
@test("Urgent first, then by arrival")
def _():
    w = WaitingRoom()
    for n, l in (("Zoe", 3), ("Ben", 1), ("Ann", 3), ("Cleo", 1)): w.arrive(n, l)
    assert_equal([w.next() for _ in range(5)], ["Ben", "Cleo", "Zoe", "Ann", None])
@test("Things that cannot be compared")
def _():
    w = WaitingRoom(); a, b = object(), object(); w.arrive(a, 1); w.arrive(b, 1); assert_true(w.next() is a)
`
    }
  ],
  quiz: [
    { q: 'What does the heap rule say?', options: ['The list is sorted', 'Every parent is at most as big as its children', 'Left children are smaller than right ones'], answer: 1, explain: 'Between brothers there is no order.' },
    { q: 'Where are the children of position 3?', options: ['4 and 5', '6 and 7', '7 and 8'], answer: 2, explain: '2 × 3 + 1 and 2 × 3 + 2.' },
    { q: 'After taking the smallest, what goes to the top?', options: ['The last item, which then sinks', 'The left child', 'The biggest item'], answer: 0, explain: 'So the tree keeps its full shape, and only one way down must be repaired.' }
  ],
  project: {
    id: 'binary-heap-p',
    title: 'A heap that can change its mind',
    instructions: `<p>Write a class <code>PriorityQueue</code> with <code>put(thing, priority)</code> (a thing that is already in it gets the <b>new</b> priority), <code>take()</code>: the thing with the smallest priority, or <code>None</code>, and <code>len(q)</code>. Trick: do not search for the old entry. Push a new one, and when you take, throw away entries that are out of date.</p>`,
    starter: py`
import heapq

class PriorityQueue:
    pass
`,
    hint: 'Keep a dictionary thing -> its current entry number. An entry (priority, number, thing) is out of date if the dictionary holds another number.',
    solution: py`
import heapq

class PriorityQueue:
    def __init__(self):
        self.heap, self.current, self.n = [], {}, 0

    def put(self, thing, priority):
        self.n += 1
        self.current[thing] = self.n
        heapq.heappush(self.heap, (priority, self.n, thing))

    def take(self):
        while self.heap:
            _, n, thing = heapq.heappop(self.heap)
            if self.current.get(thing) == n:
                del self.current[thing]
                return thing
        return None

    def __len__(self):
        return len(self.current)
`,
    tests: py`
@test("The smallest first")
def _():
    q = PriorityQueue(); q.put("a", 5); q.put("b", 2); q.put("c", 9)
    assert_equal([len(q), q.take(), q.take(), q.take(), q.take()], [3, "b", "a", "c", None])
@test("More urgent now")
def _():
    q = PriorityQueue(); q.put("a", 5); q.put("b", 2); q.put("a", 1)
    assert_equal([len(q), q.take(), q.take(), q.take()], [2, "a", "b", None])
@test("Less urgent now, and back again")
def _():
    q = PriorityQueue(); q.put("a", 1); q.put("b", 2); q.put("a", 3); assert_equal([q.take(), q.take()], ["b", "a"]); q.put("a", 1); assert_equal([q.take(), len(q)], ["a", 0])
`
  }
});
