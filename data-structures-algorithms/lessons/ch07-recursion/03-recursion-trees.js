window.LESSONS.push({
  id: 'recursion-trees',
  title: 'Recursion Trees',
  summary: 'One call makes two, two make four. Draw the calls as a tree, and you see the cost.',
  sections: [
    {
      heading: 'Two calls inside one',
      html: `
        <p>The Fibonacci numbers are 0, 1, 1, 2, 3, 5, 8 … Each is the sum of the two before it. Written as recursion, it looks harmless:</p>
        <p>Five more, and about eleven times as many calls. This is exponential growth.</p>`,
      examples: [
        { code: py`
calls_made = 0

def fib(n):
    global calls_made
    calls_made += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

for n in (5, 10, 15, 20):
    calls_made = 0
    print(f"fib({n}) = {fib(n):5}   {calls_made:6} calls")
` }
      ]
    },
    {
      heading: 'How to read the tree',
      html: `
        <ul><li>The <b>depth</b> tells the memory: only one path is waiting at any time. For <code>fib(n)</code> that is <code>O(n)</code>.</li><li>The <b>number of balls</b> tells the time. For <code>fib(n)</code> it grows like 1.618ⁿ. <code>O(2ⁿ)</code> is a simple upper bound.</li></ul>`
    },
    {
      heading: 'The same work again and again',
      html: `
        <p>In the tree of <code>fib(5)</code>, <code>fib(2)</code> appears three times. It is computed from zero each time. If you write each answer down the first time, each number is computed only once:</p>
        <p>From 1.618ⁿ to <code>n</code>. This trick is the start of dynamic programming, and Chapter 18 is all about it.</p>`,
      examples: [
        { code: py`
def fib(n, notes={0: 0, 1: 1}):
    if n not in notes:
        notes[n] = fib(n - 1) + fib(n - 2)
    return notes[n]

print(fib(80))
` }
      ],
      tip: 'Python has it built in: write <code>@functools.cache</code> over your function.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Plain fib: <code>O(1.618ⁿ)</code></li><li>With notes: <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the branches are all different</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the same small problems come again: write the answers down</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'recursion-trees-1',
      title: 'Climb the stairs',
      instructions: `<p>You climb <code>n</code> steps. Each time you take 1 or 2 steps. Write <code>ways(n)</code>: in how many ways can you reach the top? It must be quick for <code>n = 80</code>.</p>`,
      starter: py`
def ways(n):
    pass

print(ways(4))
`,
      hint: 'The last move was 1 step or 2 steps, so ways(n) = ways(n - 1) + ways(n - 2). ways(0) and ways(1) are 1. Keep the answers.',
      solution: py`
from functools import cache

@cache
def ways(n):
    return 1 if n < 2 else ways(n - 1) + ways(n - 2)

print(ways(4))
`,
      tests: py`
test('ways(0) gives 1', lambda: assert_equal(ways(0), 1))
test('ways(1) gives 1', lambda: assert_equal(ways(1), 1))
test('ways(4) gives 5', lambda: assert_equal(ways(4), 5))
test('ways(80) gives 37889062373143906', lambda: assert_equal(ways(80), 37889062373143906))
`
    },
    {
      id: 'recursion-trees-2',
      title: 'Count the calls',
      instructions: `<p>Without running fib: write <code>fib_calls(n)</code>, the number of calls that the plain <code>fib(n)</code> makes, including the first one.</p>`,
      starter: py`
def fib_calls(n):
    pass

print(fib_calls(5))
`,
      hint: 'One for itself, plus the calls of n - 1, plus the calls of n - 2. For n < 2 it is only 1.',
      solution: py`
from functools import cache

@cache
def fib_calls(n):
    return 1 if n < 2 else 1 + fib_calls(n - 1) + fib_calls(n - 2)

print(fib_calls(5))
`,
      tests: py`
test('fib_calls(0) gives 1', lambda: assert_equal(fib_calls(0), 1))
test('fib_calls(5) gives 15', lambda: assert_equal(fib_calls(5), 15))
test('fib_calls(20) gives 21891', lambda: assert_equal(fib_calls(20), 21891))
test('fib_calls(60) gives 5009461563921', lambda: assert_equal(fib_calls(60), 5009461563921))
`
    }
  ],
  quiz: [
    { q: 'What does the depth of a recursion tree tell you?', options: ['The time', 'The memory for waiting calls', 'The answer'], answer: 1, explain: 'Only the calls on one path wait at the same time.' },
    { q: 'Why is plain <code>fib(50)</code> so slow?', options: ['It computes the same small numbers again and again', 'The numbers are too big', 'Python has a bug'], answer: 0, explain: 'There are only 51 different questions, but about 40 billion calls.' },
    { q: 'Each call makes 3 calls, and the depth is n. How many calls are there at the bottom?', options: ['3n', 'n³', '3ⁿ'], answer: 2, explain: 'The number is multiplied by 3 on every level.' }
  ],
  project: {
    id: 'recursion-trees-p',
    title: 'Draw the tree as text',
    instructions: `<p>Write <code>call_tree(n)</code>: returns a text with one line for each call of <code>fib</code>, in the order they start, indented by two spaces for each level. For 2:</p>
      <pre>fib(2)
  fib(1)
  fib(0)</pre>
Then write <code>repeats(n)</code>: a dictionary of how often each <code>fib(k)</code> is called in total.`,
    starter: py`
def call_tree(n, depth=0):
    pass

def repeats(n):
    pass
`,
    hint: 'call_tree: own line, then the trees of n - 1 and n - 2 with depth + 1, joined with "\\n". repeats can count the lines of the tree.',
    solution: py`
from collections import Counter

def call_tree(n, depth=0):
    lines = ["  " * depth + f"fib({n})"]
    if n >= 2:
        lines += [call_tree(n - 1, depth + 1), call_tree(n - 2, depth + 1)]
    return "\n".join(lines)

def repeats(n):
    return dict(Counter(int(line.strip()[4:-1]) for line in call_tree(n).split("\n")))
`,
    tests: py`
test('call_tree(0) gives "fib(0)"', lambda: assert_equal(call_tree(0), "fib(0)"))
test('call_tree(2) gives "fib(2)\\n  fib(1)\\n  fib(0)"', lambda: assert_equal(call_tree(2), "fib(2)\n  fib(1)\n  fib(0)"))
test('call_tree(3).split("\\n")[2] gives "    fib(1)"', lambda: assert_equal(call_tree(3).split("\n")[2], "    fib(1)"))
test('repeats(5) gives {5: 1, 4: 1, 3: 2, 2: 3, 1: 5, 0: 3}', lambda: assert_equal(repeats(5), {5: 1, 4: 1, 3: 2, 2: 3, 1: 5, 0: 3}))
`
  }
});
