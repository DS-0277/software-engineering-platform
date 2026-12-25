window.LESSONS.push({
  id: 'stacks',
  title: 'Stacks',
  summary: 'The last thing you put on is the first thing you take off. Like trays in a canteen.',
  sections: [
    {
      heading: 'Last in, first out',
      html: `
        <p>A <b>stack</b> allows only three things: put something on top (<b>push</b>), take the top off (<b>pop</b>), and look at the top (<b>peek</b>). You never touch the middle. The order is called LIFO: last in, first out.</p>
        <p>It sounds like a weakness. It is a strength: with fewer possibilities there are fewer mistakes, and every operation is <code>O(1)</code>.</p>`,
      examples: [
        { code: py`
class Stack:
    def __init__(self):
        self.items = []

    def push(self, value):
        self.items.append(value)

    def pop(self):
        if not self.items:
            raise IndexError("the stack is empty")
        return self.items.pop()

    def peek(self):
        return self.items[-1] if self.items else None

    def is_empty(self):
        return not self.items

trays = Stack()
for colour in ("red", "green", "blue"):
    trays.push(colour)
print(trays.pop(), trays.pop(), trays.peek(), trays.is_empty())
`, js: `
class Stack {
  constructor() { this.items = []; }
  push(value) { this.items.push(value); }
  pop() {
    if (!this.items.length) throw new RangeError("the stack is empty");
    return this.items.pop();
  }
  peek() { return this.items.at(-1); }
  isEmpty() { return this.items.length === 0; }
}

const trays = new Stack();
for (const colour of ["red", "green", "blue"]) trays.push(colour);
console.log(trays.pop(), trays.pop(), trays.peek(), trays.isEmpty());
` }
      ]
    },
    {
      heading: 'Stacks are everywhere',
      html: `
        <ul><li><b>Undo</b>: the last change is taken back first.</li><li><b>Function calls</b>: the last function called is the first to finish. That is the call stack.</li><li><b>Brackets</b>: the last one opened must be closed first.</li><li><b>Depth-first search</b> in Chapter 14.</li></ul>`,
      tip: 'In Python just use a list with <code>append</code> and <code>pop</code>. You only need your own class when you want to forbid everything else, or add something like the minimum below.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Push, pop, peek <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the newest thing matters first, or things are nested in each other</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the oldest thing matters first: use a queue</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'stacks-1',
      title: 'Reverse with a stack',
      instructions: `<p>Write <code>reverse(text)</code> with a stack: push all letters, then pop them all. Do not use slices or <code>reversed</code>.</p>`,
      starter: py`
def reverse(text):
    stack = []
    pass

print(reverse("parcel"))
`,
      hint: 'Two loops: for each letter append, then while the stack is not empty pop. Collect in a list and join.',
      solution: py`
def reverse(text):
    stack = []
    for c in text:
        stack.append(c)
    out = []
    while stack:
        out.append(stack.pop())
    return "".join(out)

print(reverse("parcel"))
`,
      tests: py`
test('reverse("parcel") gives "lecrap"', lambda: assert_equal(reverse("parcel"), "lecrap"))
test('reverse("") gives ""', lambda: assert_equal(reverse(""), ""))
test('reverse("a") gives "a"', lambda: assert_equal(reverse("a"), "a"))
test("It uses pop", lambda: assert_true(calls("pop") and not uses("Slice") and not calls("reversed"), "Use push and pop."))
`
    },
    {
      id: 'stacks-2',
      title: 'Backspace',
      instructions: `<p>Someone types on a keyboard. <code>#</code> means backspace: it deletes the letter before it, if there is one. Write <code>typed(keys)</code>, which returns the final text.</p>`,
      starter: py`
def typed(keys):
    pass

print(typed("ab#c"))
`,
      hint: 'Push letters. On # pop, but only when the stack is not empty.',
      solution: py`
def typed(keys):
    stack = []
    for k in keys:
        if k != "#":
            stack.append(k)
        elif stack:
            stack.pop()
    return "".join(stack)

print(typed("ab#c"))
`,
      tests: py`
test('typed("ab#c") gives "ac"', lambda: assert_equal(typed("ab#c"), "ac"))
test('typed("##a") gives "a"', lambda: assert_equal(typed("##a"), "a"))
test('typed("ab##") gives ""', lambda: assert_equal(typed("ab##"), ""))
test('typed("xy#z#") gives "x"', lambda: assert_equal(typed("xy#z#"), "x"))
`
    }
  ],
  quiz: [
    { q: 'You push 1, 2, 3 and then pop twice. What is on top?', options: ['1', '2', '3'], answer: 0, explain: '3 and 2 are gone, so 1 is left.' },
    { q: 'Which one is a stack?', options: ['People waiting at a counter', 'The undo list of an editor', 'A phone book'], answer: 1, explain: 'The last change is the first one to be undone.' },
    { q: 'Why do we use the <b>end</b> of a list as the top?', options: ['It looks nicer', 'append and pop at the end are O(1), at the front everything moves', 'Python forbids the front'], answer: 1, explain: 'insert(0, x) and pop(0) are O(n).' }
  ],
  project: {
    id: 'stacks-p',
    title: 'A stack that knows its smallest',
    instructions: `<p>Write a class <code>MinStack</code> with <code>push(value)</code>, <code>pop()</code>, <code>peek()</code> and <code>smallest()</code>. <b>All four</b> must be <code>O(1)</code>. <code>pop</code> on an empty stack returns <code>None</code>, and so do <code>peek</code> and <code>smallest</code>.</p>`,
    starter: py`
class MinStack:
    pass
`,
    hint: 'Keep a second stack that holds the smallest value at each height. Push min(value, old smallest) there, and pop both together.',
    solution: py`
class MinStack:
    def __init__(self):
        self.items, self.mins = [], []

    def push(self, value):
        self.items.append(value)
        self.mins.append(value if not self.mins else min(value, self.mins[-1]))

    def pop(self):
        if not self.items:
            return None
        self.mins.pop()
        return self.items.pop()

    def peek(self):
        return self.items[-1] if self.items else None

    def smallest(self):
        return self.mins[-1] if self.mins else None
`,
    tests: py`
@test("The smallest comes back after a pop")
def _():
    s = MinStack()
    for x in (5, 3, 7, 2): s.push(x)
    got = [s.smallest()]
    for _ in range(3): s.pop(); got.append(s.smallest())
    assert_equal(got, [2, 3, 3, 5])
@test("Equal values are no problem")
def _():
    s = MinStack(); s.push(1); s.push(1); s.pop()
    assert_equal([s.smallest(), s.peek()], [1, 1])
@test("An empty stack")
def _():
    s = MinStack(); assert_equal([s.pop(), s.peek(), s.smallest()], [None, None, None])
@test("It is quick")
def _():
    from time import perf_counter
    s = MinStack()
    for x in range(20000): s.push(-x)
    start = perf_counter()
    for _ in range(20000): s.smallest(); s.pop()
    assert_true(perf_counter() - start < 1, "smallest() should not look through the whole stack.")
`
  }
});
