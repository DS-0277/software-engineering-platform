window.LESSONS.push({
  id: 'memoization',
  title: 'Remembering Answers',
  summary: 'The same question again? Look at your note instead of working it out again.',
  sections: [
    {
      heading: 'The same question a thousand times',
      html: `
        <p>In how many ways can you climb a stair with <code>n</code> steps, if you take 1 or 2 steps at a time? Think about the last move: you came from step <code>n − 1</code> or from step <code>n − 2</code>. So</p>
        <p><code>ways(n) = ways(n − 1) + ways(n − 2)</code></p>
        <p>That is a short program. But it is terribly slow. <code>ways(30)</code> asks for <code>ways(28)</code> two times, for <code>ways(27)</code> three times, and for <code>ways(2)</code> more than 500,000 times. It is always the same answer.</p>
        <p>Writing answers down is called <b>memoization</b> (from "memo", without an r). Now each question is worked out only once: <code>n</code> questions, <code>O(n)</code>.</p>`,
      examples: [
        { code: py`
from functools import cache

calls = 0

def ways_slow(n):
    global calls
    calls += 1
    if n <= 1:
        return 1
    return ways_slow(n - 1) + ways_slow(n - 2)

print(ways_slow(20), "with", calls, "calls")

def ways(n, notes={}):
    if n <= 1:
        return 1
    if n not in notes:                                 # not yet known?
        notes[n] = ways(n - 1) + ways(n - 2)           # work it out once
    return notes[n]

print(ways(20), "and even", ways(90))

@cache                                                 # Python keeps the notes for you
def ways_cached(n):
    return 1 if n <= 1 else ways_cached(n - 1) + ways_cached(n - 2)

print(ways_cached(90))
`, js: `
let calls = 0;
function waysSlow(n) {
  calls++;
  return n <= 1 ? 1 : waysSlow(n - 1) + waysSlow(n - 2);
}
console.log(waysSlow(20), "with", calls, "calls");

const notes = new Map();
function ways(n) {
  if (n <= 1) return 1n;                              // BigInt: these numbers get very big
  if (!notes.has(n)) notes.set(n, ways(n - 1) + ways(n - 2));
  return notes.get(n);
}
console.log(String(ways(20)), "and even", String(ways(90)));
` }
      ]
    },
    {
      heading: 'When does it help?',
      html: `
        <p>Two things must come together:</p>
        <ol><li><b>The big answer is built from smaller answers of the same kind.</b> This is called optimal substructure.</li><li><b>The same small questions come again and again.</b> They overlap.</li></ol>
        <p>If both are true, you can use <b>dynamic programming</b>, short <b>DP</b>. If the small questions are all different, as in merge sort, notes are useless.</p>`,
      tip: '<code>@cache</code> needs arguments that can be keys of a dictionary: numbers, texts, tuples. A list gives the error "unhashable type". And very deep recursion is still a problem. With <code>@cache</code> this page allows only a few hundred calls inside each other. The next lesson shows how to do it without recursion.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>Number of different questions × work for each</p></div><div style="--cc:#5c3559"><b>Memory</b><p>one note per question</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the same questions come again</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>all questions are different</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'memoization-1',
      title: 'Three steps at a time',
      instructions: `<p>Now you may take 1, 2 or 3 steps. Write <code>ways3(n)</code>. It must be quick for <code>n = 60</code>.</p>`,
      starter: py`
def ways3(n):
    pass

print(ways3(4))
`,
      hint: 'The last move came from n − 1, n − 2 or n − 3. ways3(0) is 1, and for negative numbers it is 0.',
      solution: py`
from functools import cache

@cache
def ways3(n):
    if n < 0:
        return 0
    if n == 0:
        return 1
    return ways3(n - 1) + ways3(n - 2) + ways3(n - 3)

print(ways3(4))
`,
      tests: py`
test('ways3(4) gives 7', lambda: assert_equal(ways3(4), 7))
test('ways3(1) gives 1', lambda: assert_equal(ways3(1), 1))
test('ways3(0) gives 1', lambda: assert_equal(ways3(0), 1))
test('ways3(60) gives 4680045560037375', lambda: assert_equal(ways3(60), 4680045560037375))
`
    },
    {
      id: 'memoization-2',
      title: 'Your own cache',
      instructions: `<p>Write <code>remember(fn)</code>: takes a function and returns a new one that keeps answers in a dictionary. It must work for any number of (hashable) arguments.</p>`,
      starter: py`
def remember(fn):
    pass
`,
      hint: 'Inside, define a function with *args. The tuple args is the key.',
      solution: py`
def remember(fn):
    notes = {}
    def inner(*args):
        if args not in notes:
            notes[args] = fn(*args)
        return notes[args]
    return inner
`,
      tests: py`
@test("Each question only once")
def _():
    log = []
    f = remember(lambda a, b: log.append((a, b)) or a * b)
    assert_equal([f(2, 3), f(2, 3), f(3, 2), f(2, 3)], [6, 6, 6, 6]); assert_equal(log, [(2, 3), (3, 2)])
@test("None is an answer too")
def _():
    log = []
    f = remember(lambda x: log.append(x)); f(1); f(1); assert_equal(len(log), 1)
@test("With recursion")
def _():
    @remember
    def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)
    assert_equal(fib(80), 23416728348467685)
`
    }
  ],
  quiz: [
    { q: 'What makes <code>ways_slow</code> slow?', options: ['Recursion is always slow', 'It works out the same small answers again and again', 'Adding is slow'], answer: 1, explain: 'With notes, the same recursion is quick.' },
    { q: 'Does memoization help merge sort?', options: ['Yes, a lot', 'No, all its small lists are different questions', 'Only for sorted lists'], answer: 1, explain: 'Notes help only if questions come again.' },
    { q: '<code>@cache</code> says "unhashable type: \'list\'". What do you do?', options: ['Pass a tuple, or an index into the list', 'Remove the base case', 'Use a bigger cache'], answer: 0, explain: 'The arguments are the key of a dictionary.' }
  ],
  project: {
    id: 'memoization-p',
    title: 'Longest walk uphill',
    instructions: `<p><code>heights</code> is a grid of numbers. You start anywhere and always step to a neighbour (up, down, left, right) that is <b>higher</b>. Write <code>longest_climb(heights)</code>: how many fields does the longest walk have? Ask for each field: how long is the longest walk that <b>starts here</b>? Many walks ask for the same field.</p>`,
    starter: py`
def longest_climb(heights):
    pass

print(longest_climb([[9, 9, 4], [6, 6, 8], [2, 1, 1]]))
`,
    hint: 'longest(r, c) = 1 + the biggest longest(…) of all higher neighbours, or 1 if there is none. No "used" set is needed, because you can never come back uphill.',
    solution: py`
from functools import cache

def longest_climb(heights):
    rows, cols = len(heights), len(heights[0])
    @cache
    def longest(r, c):
        best = 0
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols and heights[y][x] > heights[r][c]:
                best = max(best, longest(y, x))
        return best + 1
    return max(longest(r, c) for r in range(rows) for c in range(cols))

print(longest_climb([[9, 9, 4], [6, 6, 8], [2, 1, 1]]))
`,
    tests: py`
test('longest_climb([[9, 9, 4], [6, 6, 8], [2, 1, 1]]) gives 4', lambda: assert_equal(longest_climb([[9, 9, 4], [6, 6, 8], [2, 1, 1]]), 4))
test('longest_climb([[3, 4, 5], [3, 2, 6], [2, 2, 1]]) gives 4', lambda: assert_equal(longest_climb([[3, 4, 5], [3, 2, 6], [2, 2, 1]]), 4))
test('longest_climb([[7]]) gives 1', lambda: assert_equal(longest_climb([[7]]), 1))
test('longest_climb([[5, 5], [5, 5]]) gives 1', lambda: assert_equal(longest_climb([[5, 5], [5, 5]]), 1))
test('longest_climb([[r + c for c in range(40)] for r in range(40)]) gives 79', lambda: assert_equal(longest_climb([[r + c for c in range(40)] for r in range(40)]), 79))
`
  }
});
