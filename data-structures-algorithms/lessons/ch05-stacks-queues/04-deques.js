window.LESSONS.push({
  id: 'deques',
  title: 'Deques',
  summary: 'A line with two ends. It can play the stack and the queue, and it is Python\'s best tool for both.',
  sections: [
    {
      heading: 'Open at both ends',
      html: `
        <p>A <b>deque</b> (say "deck") is a double-ended queue. You can add and remove at both ends, each in <code>O(1)</code>.</p>
        <ul><li>Use only one end: it is a stack.</li><li>Add at one end, remove at the other: it is a queue.</li></ul>`,
      examples: [
        { code: py`
from collections import deque

line = deque(["Ben", "Cleo"])
line.append("Dora")               # back
line.appendleft("Ann")            # front
print(line)
print(line.popleft(), line.pop(), list(line))

line.rotate(1)                    # the last one comes to the front
print(list(line))
` }
      ]
    },
    {
      heading: 'A memory with a limit',
      html: `
        <p><code>deque(maxlen=3)</code> keeps only the last three. When a fourth one comes, the oldest falls out at the other end. That is perfect for "the last 10 messages" or a moving average.</p>`,
      examples: [
        { code: py`
from collections import deque

last = deque(maxlen=3)
for temperature in (18, 21, 24, 19, 17):
    last.append(temperature)
    print(list(last), "average", round(sum(last) / len(last), 1))
` }
      ]
    },
    {
      heading: 'What it cannot do well',
      html: `
        <p>Python's deque is made of linked blocks. The two ends are quick. The <b>middle</b> is slow: <code>d[len(d) // 2]</code> is <code>O(n)</code>. If you need positions, use a list.</p>`,
      tip: 'Every breadth-first search in this course uses <code>deque</code>. <code>append</code> at the back, <code>popleft</code> at the front.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add or remove at both ends <code>O(1)</code></li><li>Read in the middle <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>queues, "last k items", sliding windows</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you read by position in the middle: use a list</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'deques-1',
      title: 'Palindrome with a deque',
      instructions: `<p>Write <code>is_palindrome(text)</code>: put all letters in a deque and compare the two ends while you take them off.</p>`,
      starter: py`
from collections import deque

def is_palindrome(text):
    pass
`,
      hint: 'While more than one letter is left, popleft and pop must give the same letter.',
      solution: py`
from collections import deque

def is_palindrome(text):
    d = deque(text)
    while len(d) > 1:
        if d.popleft() != d.pop():
            return False
    return True
`,
      tests: py`
test('is_palindrome("level") gives True', lambda: assert_equal(is_palindrome("level"), True))
test('is_palindrome("abba") gives True', lambda: assert_equal(is_palindrome("abba"), True))
test('is_palindrome("ab") gives False', lambda: assert_equal(is_palindrome("ab"), False))
test('is_palindrome("") gives True', lambda: assert_equal(is_palindrome(""), True))
`
    },
    {
      id: 'deques-2',
      title: 'Moving average',
      instructions: `<p>Write a class <code>Average(size)</code>. <code>add(value)</code> returns the average of the last <code>size</code> values. Make it <code>O(1)</code>: keep the sum, and do not add everything again.</p>`,
      starter: py`
from collections import deque

class Average:
    def __init__(self, size):
        pass

    def add(self, value):
        pass
`,
      hint: 'Add the new value to the total. When there are more than size values, popleft the oldest and subtract it.',
      solution: py`
from collections import deque

class Average:
    def __init__(self, size):
        self.size, self.values, self.total = size, deque(), 0

    def add(self, value):
        self.values.append(value)
        self.total += value
        if len(self.values) > self.size:
            self.total -= self.values.popleft()
        return self.total / len(self.values)
`,
      tests: py`
@test("The window moves on")
def _():
    a = Average(3); assert_equal([a.add(x) for x in (1, 10, 3, 5)], [1.0, 5.5, 14 / 3, 6.0])
@test("Size 1 gives the value itself")
def _():
    a = Average(1); assert_equal([a.add(4), a.add(9)], [4.0, 9.0])
@test("A big window is quick")
def _():
    from time import perf_counter
    a = Average(5000); start = perf_counter()
    for i in range(20000): a.add(i)
    assert_true(perf_counter() - start < 1, "Keep the total instead of adding everything again.")
`
    }
  ],
  quiz: [
    { q: 'What is slow in a Python deque?', options: ['appendleft', 'pop', 'Reading an item in the middle'], answer: 2, explain: 'It has to walk through its blocks from the nearer end.' },
    { q: '<code>d = deque([1, 2, 3], maxlen=3)</code>, then <code>d.append(4)</code>. What is in it?', options: ['1, 2, 3', '2, 3, 4', '1, 2, 3, 4'], answer: 1, explain: 'The oldest one falls out at the other end.' },
    { q: 'How do you use a deque as a queue?', options: ['append and popleft', 'append and pop', 'appendleft and popleft'], answer: 0, explain: 'The other two pairs use the same end, so they make a stack.' }
  ],
  project: {
    id: 'deques-p',
    title: 'Snake',
    instructions: `<p>A snake moves on a line-by-line grid. Write a class <code>Snake(body)</code>: <code>body</code> is a list of <code>(row, col)</code> from <b>tail to head</b>. <code>move(direction, eats=False)</code> adds the new head (<code>"up"</code>, <code>"down"</code>, <code>"left"</code>, <code>"right"</code>). If the snake does not eat, the tail moves on. Return <code>False</code> if the head hits the body, otherwise <code>True</code>. The cell that the tail is just leaving is free. <code>cells()</code> returns the body from tail to head. Use a deque and a set, so that every move is <code>O(1)</code>.</p>`,
    starter: py`
from collections import deque

class Snake:
    pass
`,
    hint: 'First work out the new head. If it does not eat, popleft the tail and remove it from the set. Then test whether the new head is in the set. Then add it to both.',
    solution: py`
from collections import deque

class Snake:
    def __init__(self, body):
        self.body, self.taken = deque(body), set(body)

    def move(self, direction, eats=False):
        dr, dc = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}[direction]
        row, col = self.body[-1]
        head = (row + dr, col + dc)
        if not eats:
            self.taken.discard(self.body.popleft())
        if head in self.taken:
            return False
        self.body.append(head)
        self.taken.add(head)
        return True

    def cells(self):
        return list(self.body)
`,
    tests: py`
@test("It moves without growing")
def _():
    s = Snake([(0, 0), (0, 1)])
    assert_equal([s.move("right"), s.cells()], [True, [(0, 1), (0, 2)]])
@test("It grows when it eats")
def _():
    s = Snake([(0, 0)]); s.move("down", True)
    assert_equal(s.cells(), [(0, 0), (1, 0)])
@test("It hits itself")
def _():
    s = Snake([(0, 0), (0, 1), (0, 2), (1, 2), (1, 1)])
    assert_equal(s.move("up", True), False)
@test("It may follow its own tail")
def _():
    s = Snake([(0, 0), (0, 1), (1, 1), (1, 0)])
    assert_equal(s.move("up"), True)
`
  }
});
