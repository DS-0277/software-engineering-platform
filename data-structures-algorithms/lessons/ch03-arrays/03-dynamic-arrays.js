window.LESSONS.push({
  id: 'dynamic-arrays',
  title: 'Dynamic Arrays',
  summary: 'How a list can grow although memory has fixed places. You build your own.',
  sections: [
    {
      heading: 'The problem with fixed boxes',
      html: `
        <p>An array has a fixed size, because the places right behind it may belong to someone else. A list in Python or an array in JavaScript seems to grow for ever. How?</p>
        <p>It keeps <b>spare room</b>. It takes more boxes than it needs. When they are full, it takes a new and bigger piece of memory, moves everything over and gives the old piece back. The number of used boxes is the <b>length</b>. The number of boxes it owns is the <b>capacity</b>.</p>`
    },
    {
      heading: 'Build one',
      html: `
        <p></p>`,
      examples: [
        { code: py`
class DynamicArray:
    def __init__(self):
        self.length = 0
        self.boxes = [None] * 2          # capacity 2 to start with

    def append(self, value):
        if self.length == len(self.boxes):
            self._grow()
        self.boxes[self.length] = value
        self.length += 1

    def _grow(self):
        bigger = [None] * (2 * len(self.boxes))
        for i in range(self.length):
            bigger[i] = self.boxes[i]
        self.boxes = bigger

    def get(self, i):
        if not 0 <= i < self.length:
            raise IndexError("no such box")
        return self.boxes[i]

a = DynamicArray()
for x in "PARCEL":
    a.append(x)
    print(a.boxes)
`, js: `
class DynamicArray {
  constructor() {
    this.length = 0;
    this.boxes = new Array(2).fill(null);   // capacity 2 to start with
  }
  append(value) {
    if (this.length === this.boxes.length) this.grow();
    this.boxes[this.length++] = value;
  }
  grow() {
    const bigger = new Array(2 * this.boxes.length).fill(null);
    for (let i = 0; i < this.length; i++) bigger[i] = this.boxes[i];
    this.boxes = bigger;
  }
  get(i) {
    if (i < 0 || i >= this.length) throw new RangeError("no such box");
    return this.boxes[i];
  }
}

const a = new DynamicArray();
for (const x of "PARCEL") {
  a.append(x);
  console.log(a.boxes);
}
` }
      ]
    },
    {
      heading: 'Why doubling, and not "ten more"?',
      html: `
        <p>If you add only ten boxes each time, you move everything every ten appends. For n items that is about <code>n² / 20</code> moves: <code>O(n²)</code>. If you double, all moves together are less than <code>2n</code>. So each append costs <code>O(1)</code> <b>amortized</b>.</p>
        <p>Python grows by about one eighth, JavaScript engines by about one half. Any <b>factor</b> works. A fixed amount does not.</p>`,
      examples: [
        { code: py`
def moves(n, grow):
    capacity, total = 1, 0
    for length in range(n):
        if length == capacity:
            total += length
            capacity = grow(capacity)
    return total

for n in (1000, 2000, 4000):
    print(n, "| ten more:", moves(n, lambda c: c + 10), "| double:", moves(n, lambda c: 2 * c))
` }
      ],
      tip: 'If you know the size in advance, make the list in one go: <code>[0] * n</code>. Then nothing has to move.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Append <code>O(1) amortized</code></li><li>Read by index <code>O(1)</code></li><li>Insert at the front <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>up to about twice the items</p></div><div style="--cc:#48691f"><b>Use it when</b><p>a growing row of things, which is nearly always</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>every single append must be quick, for example in a heart monitor</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'dynamic-arrays-1',
      title: 'Pop with shrinking',
      instructions: `<p>Add <code>pop()</code> to the class. It removes and returns the last item. When only a quarter of the boxes is still used, cut the capacity in half (never below 2). On an empty array raise <code>IndexError</code>.</p>`,
      starter: py`
class DynamicArray:
    def __init__(self):
        self.length = 0
        self.boxes = [None] * 2

    def append(self, value):
        if self.length == len(self.boxes):
            self._resize(2 * len(self.boxes))
        self.boxes[self.length] = value
        self.length += 1

    def _resize(self, capacity):
        new = [None] * capacity
        new[:self.length] = self.boxes[:self.length]
        self.boxes = new

    def pop(self):
        pass
`,
      hint: 'First check for empty. Make length smaller by 1, take the value, put None into the box. Then, if length <= capacity // 4 and capacity // 2 >= 2, resize to half.',
      solution: py`
class DynamicArray:
    def __init__(self):
        self.length = 0
        self.boxes = [None] * 2

    def append(self, value):
        if self.length == len(self.boxes):
            self._resize(2 * len(self.boxes))
        self.boxes[self.length] = value
        self.length += 1

    def _resize(self, capacity):
        new = [None] * capacity
        new[:self.length] = self.boxes[:self.length]
        self.boxes = new

    def pop(self):
        if self.length == 0:
            raise IndexError("pop from an empty array")
        self.length -= 1
        value = self.boxes[self.length]
        self.boxes[self.length] = None
        half = len(self.boxes) // 2
        if self.length <= len(self.boxes) // 4 and half >= 2:
            self._resize(half)
        return value
`,
      tests: py`
def full(n):
    a = DynamicArray()
    for i in range(n): a.append(i)
    return a
@test("pop returns the last item")
def _():
    a = full(3); assert_equal([a.pop(), a.pop(), a.length], [2, 1, 1])
@test("The array shrinks when it is a quarter full")
def _():
    a = full(8)
    for _ in range(6): a.pop()
    assert_equal([a.length, len(a.boxes)], [2, 4])
@test("The items survive the shrinking")
def _():
    a = full(16)
    got = [a.pop() for _ in range(16)]
    assert_equal(got, list(range(15, -1, -1)))
@test("An empty array raises IndexError")
def _(): assert_raises(IndexError, full(0).pop)
`
    },
    {
      id: 'dynamic-arrays-2',
      title: 'Count the moves',
      instructions: `<p>Write <code>total_moves(n)</code>: how many items are moved in total when you append <code>n</code> items to an array that starts with capacity 1 and doubles.</p>`,
      starter: py`
def total_moves(n):
    pass

print(total_moves(9))
`,
      hint: 'The moves are 1 + 2 + 4 + 8 and so on, for each capacity that was full before the last append.',
      solution: py`
def total_moves(n):
    capacity, moves = 1, 0
    while capacity < n:
        moves += capacity
        capacity *= 2
    return moves

print(total_moves(9))
`,
      tests: py`
test('total_moves(9) gives 15', lambda: assert_equal(total_moves(9), 15))
test('total_moves(1) gives 0', lambda: assert_equal(total_moves(1), 0))
test('total_moves(2) gives 1', lambda: assert_equal(total_moves(2), 1))
test('total_moves(8) gives 7', lambda: assert_equal(total_moves(8), 7))
`
    }
  ],
  quiz: [
    { q: 'What is the difference between length and capacity?', options: ['Length is how many boxes are used, capacity is how many there are', 'They are the same', 'Capacity counts bytes'], answer: 0, explain: 'The difference is the spare room.' },
    { q: 'Why does growing by a fixed amount turn out badly?', options: ['It wastes memory', 'All the moves together become O(n²)', 'Python forbids it'], answer: 1, explain: 'You move everything again and again, after every few appends.' },
    { q: 'Why wait until a quarter is used before shrinking, and not half?', options: ['Memory is cheap', 'Otherwise append and pop at the border would resize every time', 'A quarter is easier to calculate'], answer: 1, explain: 'With "half", pop then append then pop would move everything each time.' }
  ],
  project: {
    id: 'dynamic-arrays-p',
    title: 'A list with room at both ends',
    instructions: `<p>Write a class <code>Roomy</code> with <code>push_front(value)</code>, <code>push_back(value)</code>, <code>get(i)</code> and <code>size()</code>. Keep the items in the <b>middle</b> of a bigger array <code>boxes</code>, so that both ends have spare room. When one end is full, move everything to the middle of an array twice as big. Do not use <code>insert</code>.</p>`,
    starter: py`
class Roomy:
    def __init__(self):
        self.boxes = [None] * 4
        self.first = 2       # index of the first item
        self.length = 0
`,
    hint: 'push_front needs first > 0, push_back needs first + length < len(boxes). A helper _grow makes a new array and starts at (new capacity - length) // 2.',
    solution: py`
class Roomy:
    def __init__(self):
        self.boxes = [None] * 4
        self.first = 2
        self.length = 0

    def _grow(self):
        new = [None] * (2 * len(self.boxes))
        start = (len(new) - self.length) // 2
        for i in range(self.length):
            new[start + i] = self.boxes[self.first + i]
        self.boxes, self.first = new, start

    def push_front(self, value):
        if self.first == 0:
            self._grow()
        self.first -= 1
        self.boxes[self.first] = value
        self.length += 1

    def push_back(self, value):
        if self.first + self.length == len(self.boxes):
            self._grow()
        self.boxes[self.first + self.length] = value
        self.length += 1

    def get(self, i):
        return self.boxes[self.first + i]

    def size(self):
        return self.length
`,
    tests: py`
@test("Both ends work")
def _():
    r = Roomy(); r.push_back(2); r.push_front(1); r.push_back(3)
    assert_equal([r.get(i) for i in range(r.size())], [1, 2, 3])
@test("It grows as far as needed")
def _():
    from collections import deque
    r, d = Roomy(), deque()
    for i in range(200):
        if i % 3: r.push_front(i); d.appendleft(i)
        else: r.push_back(i); d.append(i)
    assert_equal([r.get(i) for i in range(r.size())], list(d))
@test("No insert")
def _(): assert_true(not calls("insert"), "Use the spare room instead of insert.")
`
  }
});
