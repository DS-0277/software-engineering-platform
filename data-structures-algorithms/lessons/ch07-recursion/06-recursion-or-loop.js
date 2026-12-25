window.LESSONS.push({
  id: 'recursion-or-loop',
  title: 'Recursion or a Loop?',
  summary: 'Every recursion can become a loop, and every loop a recursion. Which one is better here?',
  sections: [
    {
      heading: 'Three cases',
      html: `
        <ol><li><b>The call is the last thing</b> that happens. Then nothing is waiting, and a simple <code>while</code> loop does the same with <code>O(1)</code> memory.</li><li><b>There is work after the call</b>, but only one call. Often a loop from the other end works.</li><li><b>Two or more calls</b>, as in trees. A loop then needs its own stack.</li></ol>`,
      examples: [
        { code: py`
def gcd(a, b):                       # the call is the last thing
    return a if b == 0 else gcd(b, a % b)

def gcd_loop(a, b):
    while b:
        a, b = b, a % b              # new values for the same names
    return a

def count_letters(crate):            # several calls: our own stack
    stack, letters = [crate], 0
    while stack:
        for thing in stack.pop():
            if isinstance(thing, list):
                stack.append(thing)
            else:
                letters += 1
    return letters

print(gcd(48, 36), gcd_loop(48, 36), count_letters(["a", ["b", ["c"]]]))
` }
      ]
    },
    {
      heading: 'Python\'s limit',
      html: `
        <p>Python allows about 1000 waiting calls. You can raise it, carefully:</p>
        <p>This is fine for a one-time script with a known depth. For a program that gets unknown data, a loop with its own stack is safer. If the stack of the computer itself is full, the program crashes without a readable error.</p>
        <p>Some languages turn case 1 into a loop by themselves. This is called <b>tail call optimization</b>. Python and most JavaScript engines do not.</p>`,
      examples: [
        { code: py`
import sys

def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)

sys.setrecursionlimit(5000)
print(depth(4000))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>Same time in both forms</p></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>recursion: <code>O(depth) on the small call stack</code></li><li>own stack: <code>O(depth) on the big heap</code></li><li>loop: <code>O(1)</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>recursion: trees and nested data with small depth</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>recursion: a chain with 100,000 nodes</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'recursion-or-loop-1',
      title: 'Without recursion',
      instructions: `<p>Rewrite this as <code>digits_sum(n)</code> with a loop: <code>0 if n == 0 else n % 10 + digits_sum(n // 10)</code>.</p>`,
      starter: py`
def digits_sum(n):
    return 0 if n == 0 else n % 10 + digits_sum(n // 10)
`,
      hint: 'Keep a running total. In each round add n % 10 and set n to n // 10.',
      solution: py`
def digits_sum(n):
    total = 0
    while n:
        total += n % 10
        n //= 10
    return total
`,
      tests: py`
test('digits_sum(0) gives 0', lambda: assert_equal(digits_sum(0), 0))
test('digits_sum(1234) gives 10', lambda: assert_equal(digits_sum(1234), 10))
test('digits_sum(10 ** 3000 + 5) gives 6', lambda: assert_equal(digits_sum(10 ** 3000 + 5), 6))
test("No recursion", lambda: assert_equal(source.count("digits_sum("), 1))
`
    },
    {
      id: 'recursion-or-loop-2',
      title: 'Deep crates',
      instructions: `<p>Write <code>deepest(crate)</code> without recursion: the nesting depth of a list, as in Lesson 1. It must work for 5,000 lists inside each other.</p>`,
      starter: py`
def deepest(crate):
    pass
`,
      hint: 'Put pairs on your stack: (list, its depth).',
      solution: py`
def deepest(crate):
    stack, best = [(crate, 1)], 0
    while stack:
        box, d = stack.pop()
        best = max(best, d)
        for x in box:
            if isinstance(x, list):
                stack.append((x, d + 1))
    return best
`,
      tests: py`
test('deepest([]) gives 1', lambda: assert_equal(deepest([]), 1))
test('deepest([1, [2, [3]], [4]]) gives 3', lambda: assert_equal(deepest([1, [2, [3]], [4]]), 3))
def _deep():
    c = []
    for _ in range(4999): c = [c]
    assert_equal(deepest(c), 5000)
    while c: c = c[0]
test("5,000 lists inside each other", _deep)
`
    }
  ],
  quiz: [
    { q: 'The recursive call is the very last thing. What replaces it best?', options: ['A while loop with new values for the same names', 'A stack', 'Two functions'], answer: 0, explain: 'No work is waiting, so nothing has to be remembered.' },
    { q: 'Why is your own stack safer than deep recursion?', options: ['It is faster', 'It lives in the big memory of the program, not in the small call stack', 'It needs no memory'], answer: 1, explain: 'A list can grow to millions of items.' },
    { q: 'When is recursion clearly the better choice?', options: ['For a sum from 1 to n', 'For a list with a million nodes', 'For a tree with small depth, because the code follows the shape of the data'], answer: 2, explain: 'Clear code matters, and the depth is no danger there.' }
  ],
  project: {
    id: 'recursion-or-loop-p',
    title: 'The towers',
    instructions: `<p>Three posts A, B, C. On A lie <code>n</code> discs, the smallest on top. Move all to C. One disc at a time, and never a bigger one on a smaller one. Write <code>hanoi(n)</code>, which returns the list of moves such as <code>("A", "C")</code>, with recursion. Then <code>hanoi_loop(n)</code> with your own stack and without recursion, giving the same list.</p>`,
    starter: py`
def hanoi(n, a="A", b="B", c="C"):
    pass

def hanoi_loop(n):
    pass
`,
    hint: 'Move n - 1 discs from a to b, then one from a to c, then n - 1 from b to c. In the loop, put jobs (n, a, b, c) on the stack, in reverse order. A job with n == 1 is a real move.',
    solution: py`
def hanoi(n, a="A", b="B", c="C"):
    if n == 0:
        return []
    return hanoi(n - 1, a, c, b) + [(a, c)] + hanoi(n - 1, b, a, c)

def hanoi_loop(n):
    moves, jobs = [], [(n, "A", "B", "C")]
    while jobs:
        k, a, b, c = jobs.pop()
        if k == 1:
            moves.append((a, c))
        elif k > 1:
            jobs += [(k - 1, b, a, c), (1, a, b, c), (k - 1, a, c, b)]
    return moves
`,
    tests: py`
@test("Two discs")
def _(): assert_equal(hanoi(2), [("A", "B"), ("A", "C"), ("B", "C")])
@test("The rules are kept with 6 discs")
def _():
    p = {"A": list(range(6, 0, -1)), "B": [], "C": []}
    for a, b in hanoi(6):
        d = p[a].pop(); assert_true(not p[b] or p[b][-1] > d, "A big disc lies on a small one."); p[b].append(d)
    assert_equal(p["C"], [6, 5, 4, 3, 2, 1])
@test("The loop does the same")
def _(): assert_equal([hanoi_loop(n) == hanoi(n) for n in range(9)], [True] * 9)
@test("The number of moves is 2^n - 1")
def _(): assert_equal(len(hanoi_loop(12)), 4095)
`
  }
});
