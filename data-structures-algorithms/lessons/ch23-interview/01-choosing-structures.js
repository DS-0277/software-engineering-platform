window.LESSONS.push({
  id: 'choosing-structures',
  title: 'Choosing the Right Structure',
  summary: 'Not "which one do I like?", but "what will I ask it, and how often?"',
  sections: [
    {
      heading: 'Ask about the work, not about the data',
      html: `
        <p>"I have a list of customers" says nothing. The question is what you <b>do</b> with them. Write down every operation and how often it happens:</p>
        <ul><li>Find by number: a million times a day</li><li>Add: a thousand times a day</li><li>Show all sorted by name: once a day</li></ul>
        <p>The frequent operation decides. The rare one may be slow.</p>`
    },
    {
      heading: 'Two structures together',
      html: `
        <p>Often one is not enough. The LRU cache was a dictionary <b>and</b> a list. A shop needs products by number <b>and</b> the cheapest first: a dictionary <b>and</b> a heap. That is allowed. You pay with memory, and with care: both must always be changed <b>together</b>.</p>
        <p>Not deleting at once, but later when it reaches the top, is called <b>lazy deletion</b>. You will need it again and again.</p>`,
      examples: [
        { code: py`
import heapq

class Offers:                                    # find by number, and always know the cheapest
    def __init__(self):
        self.price, self.heap = {}, []

    def set(self, number, price):
        self.price[number] = price
        heapq.heappush(self.heap, (price, number))        # the old entry stays in the heap

    def cheapest(self):
        while self.heap and self.price.get(self.heap[0][1]) != self.heap[0][0]:
            heapq.heappop(self.heap)                      # out of date: throw it away now
        return self.heap[0][1] if self.heap else None

o = Offers()
o.set("lamp", 30)
o.set("pen", 2)
o.set("pen", 40)
print(o.cheapest(), o.price["pen"])
` }
      ]
    },
    {
      heading: 'Start simple',
      html: `
        <p>For 50 things a plain list is quickest, whatever the theory says. A dictionary and a sorted list solve nine of ten daily tasks. Take a special structure when you have <b>measured</b> that you need it.</p>`,
      tip: 'In Python, most of the work is already done: <code>dict</code>, <code>set</code>, <code>deque</code>, <code>heapq</code>, <code>bisect</code>, <code>Counter</code>, <code>defaultdict</code>, <code>OrderedDict</code>. Know them well before you build your own.'
    }
  ],
  exercises: [
    {
      id: 'choosing-structures-1',
      title: 'Fix the slow parts',
      instructions: `<p>This program works, but it is slow for 20,000 visits. Write <code>first_twice(names)</code> with the same answer: the first name that comes for the <b>second</b> time, or <code>None</code>.</p>`,
      starter: py`
def slow(names):
    for i in range(len(names)):
        if names[i] in names[:i]:
            return names[i]
    return None

def first_twice(names):
    pass
`,
      hint: '"Was it here before?" is a question for a set.',
      solution: py`
def first_twice(names):
    seen = set()
    for n in names:
        if n in seen:
            return n
        seen.add(n)
    return None
`,
      tests: py`
test('first_twice(["Ann", "Ben", "Cleo", "Ben", "Ann"]) gives "Ben"', lambda: assert_equal(first_twice(["Ann", "Ben", "Cleo", "Ben", "Ann"]), "Ben"))
test('first_twice(["Ann"]) gives None', lambda: assert_equal(first_twice(["Ann"]), None))
test('first_twice([]) gives None', lambda: assert_equal(first_twice([]), None))
test('first_twice(list(range(200000)) + [7]) gives 7', lambda: assert_equal(first_twice(list(range(200000)) + [7]), 7))
`
    },
    {
      id: 'choosing-structures-2',
      title: 'A queue with a biggest one',
      instructions: `<p>Write the class <code>MaxQueue</code>: <code>push(x)</code>, <code>pop()</code> (takes the oldest out and returns it) and <code>biggest()</code>. All in <code>O(1)</code> on average. Which two structures help? Think of the window in Chapter 5.</p>`,
      starter: py`
from collections import deque

class MaxQueue:
    def __init__(self):
        pass

    def push(self, x):
        pass

    def pop(self):
        pass

    def biggest(self):
        pass
`,
      hint: 'One deque with all numbers and one with candidates that only fall. On push throw smaller candidates away at the back. On pop: if the first candidate is the number that leaves, take it away too.',
      solution: py`
from collections import deque

class MaxQueue:
    def __init__(self):
        self.all, self.best = deque(), deque()

    def push(self, x):
        self.all.append(x)
        while self.best and self.best[-1] < x:
            self.best.pop()
        self.best.append(x)

    def pop(self):
        x = self.all.popleft()
        if x == self.best[0]:
            self.best.popleft()
        return x

    def biggest(self):
        return self.best[0]
`,
      tests: py`
import random
@test("Small")
def _():
    q = MaxQueue()
    for x in (3, 5, 5, 2): q.push(x)
    a = [q.biggest(), q.pop(), q.pop(), q.biggest(), q.pop(), q.biggest()]; assert_equal(a, [5, 3, 5, 5, 5, 2])
@test("Same as a list")
def _():
    r, q, l = random.Random(1), MaxQueue(), []
    for _ in range(3000):
        if l and r.random() < .45: assert_equal(q.pop(), l.pop(0))
        else: x = r.randrange(50); q.push(x); l.append(x)
        if l: assert_equal(q.biggest(), max(l))
@test("Quick")
def _():
    q = MaxQueue()
    for i in range(60000): q.push(-i)
    for i in range(60000): assert_equal(q.biggest(), -i); q.pop()
`
    }
  ],
  quiz: [
    { q: 'You look up customers by number a million times a day and never need an order. What do you take?', options: ['A sorted list', 'A dictionary', 'A balanced tree'], answer: 1, explain: 'O(1) for each look, and no order is needed.' },
    { q: 'You need "all prices between 10 and 20", and prices come and go. What fits?', options: ['A balanced tree', 'A hash table', 'A stack'], answer: 0, explain: 'Only a sorted structure can walk through a range.' },
    { q: 'What is lazy deletion?', options: ['Never deleting anything', 'Deleting at night', 'An old entry stays until it comes to the top, and is thrown away then'], answer: 2, explain: 'It makes heaps useful when values change.' }
  ],
  project: {
    id: 'choosing-structures-p',
    title: 'The ticket machine',
    instructions: `<p>At a big office people take a number. Some are urgent. Write the class <code>Tickets</code>:</p>
      <ul><li><code>take(name, urgent=False)</code>: this person joins.</li><li><code>next()</code>: the next one: first the urgent ones in the order in which they came, then the others in their order. <code>None</code> if nobody waits.</li><li><code>leave(name)</code>: gives up and goes home. Unknown names are ignored.</li><li><code>upgrade(name)</code>: is urgent now, and stands <b>behind</b> the urgent ones who are already waiting. For someone who is already urgent nothing changes.</li><li><code>len(t)</code>: how many are waiting.</li></ul>
      <p>Names are unique among the people who wait. Everything in <code>O(1)</code>. A dictionary keeps the order in which keys came in!</p>`,
    starter: py`
class Tickets:
    def __init__(self):
        pass

    def take(self, name, urgent=False):
        pass

    def next(self):
        pass

    def leave(self, name):
        pass

    def upgrade(self, name):
        pass

    def __len__(self):
        return 0
`,
    hint: 'Two dictionaries, urgent and normal, with the names as keys. next(iter(d), None) is the first key. d.pop(name, None) takes a name out of the middle.',
    solution: py`
class Tickets:
    def __init__(self):
        self.urgent, self.normal = {}, {}

    def take(self, name, urgent=False):
        (self.urgent if urgent else self.normal)[name] = True

    def next(self):
        for queue in (self.urgent, self.normal):
            for name in queue:
                del queue[name]
                return name
        return None

    def leave(self, name):
        self.urgent.pop(name, None)
        self.normal.pop(name, None)

    def upgrade(self, name):
        if self.normal.pop(name, None):
            self.urgent[name] = True

    def __len__(self):
        return len(self.urgent) + len(self.normal)
`,
    tests: py`
@test("Urgent first")
def _():
    t = Tickets(); t.take("Ann"); t.take("Ben", True); t.take("Cleo"); t.take("Dan", True); assert_equal(len(t), 4); assert_equal([t.next() for _ in range(5)], ["Ben", "Dan", "Ann", "Cleo", None])
@test("Leaving and upgrading")
def _():
    t = Tickets()
    for n in "ABCD": t.take(n)
    t.take("U", True); t.upgrade("C"); t.upgrade("U"); t.leave("A"); t.leave("nobody"); t.upgrade("nobody"); assert_equal(len(t), 4); assert_equal([t.next() for _ in range(5)], ["U", "C", "B", "D", None])
@test("Many people")
def _():
    t = Tickets()
    for i in range(40000): t.take(i)
    for i in range(0, 40000, 2): t.leave(i)
    assert_equal([t.next(), t.next(), len(t)], [1, 3, 19998])
`
  }
});
