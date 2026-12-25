window.LESSONS.push({
  id: 'growth',
  title: 'Growth and Big-O',
  summary: 'Big-O says how the work grows when the input grows. It is the most useful habit in this whole course.',
  sections: [
    {
      heading: 'The question behind Big-O',
      html: `
        <p>When the input gets twice as big, what happens to the work? Does it stay the same, double, or become four times as much? <b>Big-O</b> is a short name for the answer.</p>
        <ul><li><code>O(1)</code>: constant. The work stays the same. Reading <code>items[5]</code>.</li><li><code>O(log n)</code>: logarithmic. Twice the input, one step more. Binary search.</li><li><code>O(n)</code>: linear. Twice the input, twice the work. Looking at every item.</li><li><code>O(n log n)</code>: a little more than linear. Good sorting.</li><li><code>O(n²)</code>: quadratic. Twice the input, four times the work. Comparing all pairs.</li><li><code>O(2ⁿ)</code>: exponential. <b>One</b> more item, twice the work. Trying every subset.</li></ul>`
    },
    {
      heading: 'See the numbers',
      html: `
        <p>At n = 32 the last column already needs four billion steps. At n = 100 it needs more steps than there are drops of water in the sea. This is why the growth matters more than the speed of the computer.</p>`,
      examples: [
        { code: py`
from math import log2

print(f"{'n':>4} {'log n':>6} {'n log n':>8} {'n*n':>6} {'2**n':>12}")
for n in (4, 8, 16, 32):
    print(f"{n:>4} {log2(n):>6.0f} {n * log2(n):>8.0f} {n * n:>6} {2 ** n:>12}")
` }
      ]
    },
    {
      heading: 'Two rules for writing Big-O',
      html: `
        <ol><li><b>Drop the constants.</b> <code>3n</code> steps and <code>100n</code> steps are both <code>O(n)</code>. Both double when n doubles.</li><li><b>Keep only the biggest part.</b> <code>n² + 50n + 7</code> is <code>O(n²)</code>. For big n the other parts hardly count.</li></ol>`,
      examples: [
        { code: py`
for n in (10, 100, 1000, 10_000):
    whole = n * n + 50 * n + 7
    print(f"n = {n:>6}: n*n is {n * n / whole:6.1%} of the work")
` }
      ],
      tip: 'Big-O is about growth, not about speed. For 10 items an <code>O(n²)</code> program can beat an <code>O(n)</code> program. For a million items it never will.'
    }
  ],
  exercises: [
    {
      id: 'growth-1',
      title: 'Name the growth',
      instructions: `<p>You are told how many steps a program took for <code>n</code> items and for <code>2n</code> items. Write <code>growth(steps, steps_double)</code>, which returns <code>"O(1)"</code> when the steps stay the same, <code>"O(n)"</code> when they double, <code>"O(n^2)"</code> when they become four times as many, and <code>"something else"</code> otherwise.</p>`,
      starter: py`
def growth(steps, steps_double):
    pass

print(growth(100, 400))
`,
      hint: 'Divide the second number by the first, or compare steps_double with steps, 2 * steps and 4 * steps.',
      solution: py`
def growth(steps, steps_double):
    if steps_double == steps:
        return "O(1)"
    if steps_double == 2 * steps:
        return "O(n)"
    if steps_double == 4 * steps:
        return "O(n^2)"
    return "something else"

print(growth(100, 400))
`,
      tests: py`
test('growth(100, 400) gives "O(n^2)"', lambda: assert_equal(growth(100, 400), "O(n^2)"))
test('growth(100, 200) gives "O(n)"', lambda: assert_equal(growth(100, 200), "O(n)"))
test('growth(7, 7) gives "O(1)"', lambda: assert_equal(growth(7, 7), "O(1)"))
test('growth(100, 230) gives "something else"', lambda: assert_equal(growth(100, 230), "something else"))
`
    },
    {
      id: 'growth-2',
      title: 'How much longer?',
      instructions: `<p>A program takes <code>seconds</code> for <code>n</code> items. Write <code>predict(seconds, kind, times)</code>, which says how long it takes when the input is <code>times</code> as big. <code>kind</code> is <code>"1"</code>, <code>"n"</code> or <code>"n2"</code>.</p>`,
      starter: py`
def predict(seconds, kind, times):
    pass

print(predict(2, "n2", 10))
`,
      hint: 'Constant stays the same. Linear multiplies by times. Quadratic multiplies by times * times.',
      solution: py`
def predict(seconds, kind, times):
    if kind == "1":
        return seconds
    if kind == "n":
        return seconds * times
    return seconds * times * times

print(predict(2, "n2", 10))
`,
      tests: py`
test('predict(2, "n2", 10) gives 200', lambda: assert_equal(predict(2, "n2", 10), 200))
test('predict(2, "n", 10) gives 20', lambda: assert_equal(predict(2, "n", 10), 20))
test('predict(2, "1", 10) gives 2', lambda: assert_equal(predict(2, "1", 10), 2))
test('predict(3, "n2", 2) gives 12', lambda: assert_equal(predict(3, "n2", 2), 12))
`
    }
  ],
  quiz: [
    { q: 'What is the Big-O of <code>5n² + 200n + 9</code>?', options: ['<code>O(5n²)</code>', '<code>O(n²)</code>', '<code>O(n)</code>'], answer: 1, explain: 'Drop the 5, and drop the smaller parts.' },
    { q: 'A program needs 10 seconds for 1,000 items and is <code>O(n²)</code>. About how long for 2,000 items?', options: ['20 seconds', '40 seconds', '100 seconds'], answer: 1, explain: 'Twice the input means four times the work.' },
    { q: 'Which one grows slowest?', options: ['<code>O(log n)</code>', '<code>O(n)</code>', '<code>O(n log n)</code>'], answer: 0, explain: 'Logarithms grow by 1 when n doubles.' }
  ],
  project: {
    id: 'growth-p',
    title: 'The growth table',
    instructions: `<p>Write <code>table(n)</code>. Return a dictionary with the steps for one input size: the keys <code>"log n"</code>, <code>"n"</code>, <code>"n log n"</code>, <code>"n^2"</code> and <code>"2^n"</code>. <code>n</code> is always a power of two, so use whole numbers only.</p>`,
    starter: py`
def table(n):
    pass

print(table(8))
`,
    hint: 'For a power of two, log2 is the number of times you can halve it: count in a loop with n // 2, or use n.bit_length() - 1.',
    solution: py`
def table(n):
    log = n.bit_length() - 1
    return {"log n": log, "n": n, "n log n": n * log, "n^2": n * n, "2^n": 2 ** n}

print(table(8))
`,
    tests: py`
test('table(8) gives {"log n": 3, "n": 8, "n log n": 24, "n^2": 64, "2^n": 256}', lambda: assert_equal(table(8), {"log n": 3, "n": 8, "n log n": 24, "n^2": 64, "2^n": 256}))
test('table(1) gives {"log n": 0, "n": 1, "n log n": 0, "n^2": 1, "2^n": 2}', lambda: assert_equal(table(1), {"log n": 0, "n": 1, "n log n": 0, "n^2": 1, "2^n": 2}))
test('table(32)["n log n"] gives 160', lambda: assert_equal(table(32)["n log n"], 160))
`
  }
});
