window.LESSONS.push({
  id: 'remainders',
  title: 'Remainders and Fast Powers',
  summary: 'A clock forgets full rounds. That keeps huge numbers small.',
  sections: [
    {
      heading: 'Calculating with a clock',
      html: `
        <p>It is 10 o'clock. What time is it in 5 hours? Not 15, but 3. A clock keeps only the <b>remainder</b> after dividing by 12. In code: <code>(10 + 5) % 12</code>.</p>
        <p>The nice thing: you may take the remainder <b>after every step</b>, and the end result stays right.</p>
        <ul><li><code>(a + b) % m = ((a % m) + (b % m)) % m</code></li><li><code>(a · b) % m = ((a % m) · (b % m)) % m</code></li></ul>
        <p>So numbers never grow. Many problems ask for the answer "modulo 1,000,000,007" for exactly this reason.</p>`,
      examples: [
        { code: py`
import math

m = 1_000_000_007
slow = math.factorial(200) % m             # a number with 375 digits, then the remainder

quick = 1
for i in range(1, 201):
    quick = quick * i % m                  # always small

print(slow, quick, slow == quick)
print("In 100 days it is weekday", (3 + 100) % 7)
print("Python: -1 % 12 =", -1 % 12)
` }
      ],
      tip: 'In Python <code>-1 % 12</code> is 11, as on a clock. In JavaScript, Java and C it is −1. There you write <code>((x % m) + m) % m</code>.'
    },
    {
      heading: 'Fast powers',
      html: `
        <p>What is <code>3¹³</code>? Multiplying 12 times is slow. <b>Square</b> instead: 3¹, 3², 3⁴, 3⁸. Now look at 13 as bits: <code>1101</code>, so 13 = 8 + 4 + 1. Then <code>3¹³ = 3⁸ · 3⁴ · 3¹</code>.</p>
        <p>For an exponent of a billion you need only 30 squares. Python has it built in: <code>pow(a, n, m)</code>.</p>
        <p>You may divide on a clock only in a special way. If <code>m</code> is a prime, then <code>pow(a, -1, m)</code> gives the number that undoes "times a".</p>`,
      examples: [
        { code: py`
def power(a, n, m):
    result, square = 1, a % m
    while n:
        if n & 1:                          # this bit is on
            result = result * square % m
        square = square * square % m
        n >>= 1
    return result

print(power(3, 13, 1000), pow(3, 13, 1000), 3 ** 13)
print(power(2, 10 ** 18, 1_000_000_007))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Fast power <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>huge powers, counting modulo m, hashes, secret codes</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the real number is small and needed exactly</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'remainders-1',
      title: 'The last digit',
      instructions: `<p>Write <code>last_digit(a, n)</code>: the last digit of <code>a</code> to the power of <code>n</code>. Both can have 100 digits. Do not use Python's <code>pow</code> or <code>**</code>.</p>`,
      starter: py`
def last_digit(a, n):
    pass
`,
      hint: 'The last digit is the remainder with 10. Square and halve.',
      solution: py`
def last_digit(a, n):
    result, square = 1, a % 10
    while n:
        if n & 1:
            result = result * square % 10
        square = square * square % 10
        n >>= 1
    return result
`,
      tests: py`
test('last_digit(2, 10) gives 4', lambda: assert_equal(last_digit(2, 10), 4))
test('last_digit(7, 0) gives 1', lambda: assert_equal(last_digit(7, 0), 1))
test('last_digit(3, 13) gives 3', lambda: assert_equal(last_digit(3, 13), 3))
test('last_digit(10 ** 90 + 7, 10 ** 99 + 1) gives 7', lambda: assert_equal(last_digit(10 ** 90 + 7, 10 ** 99 + 1), 7))
test('last_digit(9, 10 ** 60 + 1) gives 9', lambda: assert_equal(last_digit(9, 10 ** 60 + 1), 9))
test("Without pow")(lambda: assert_true(not calls("pow") and not uses("Pow"), "Write the squaring yourself."))
`
    },
    {
      id: 'remainders-2',
      title: 'Runs that can be divided',
      instructions: `<p>Write <code>divisible_runs(a, k)</code>: how many runs of neighbours have a sum that can be divided by <code>k</code>? In <code>O(n)</code>. Think of prefix sums (Chapter 3): two prefix sums with the <b>same remainder</b> have a run between them that divides.</p>`,
      starter: py`
def divisible_runs(a, k):
    pass

print(divisible_runs([4, 5, 0, -2, -3, 1], 5))
`,
      hint: 'Count how often each remainder came so far, beginning with remainder 0 once. For each number: total = (total + x) % k, add seen[total] to the answer, then count it.',
      solution: py`
def divisible_runs(a, k):
    seen, total, runs = {0: 1}, 0, 0
    for x in a:
        total = (total + x) % k
        runs += seen.get(total, 0)
        seen[total] = seen.get(total, 0) + 1
    return runs

print(divisible_runs([4, 5, 0, -2, -3, 1], 5))
`,
      tests: py`
test('divisible_runs([4, 5, 0, -2, -3, 1], 5) gives 7', lambda: assert_equal(divisible_runs([4, 5, 0, -2, -3, 1], 5), 7))
test('divisible_runs([5], 9) gives 0', lambda: assert_equal(divisible_runs([5], 9), 0))
test('divisible_runs([], 3) gives 0', lambda: assert_equal(divisible_runs([], 3), 0))
test('divisible_runs([0] * 1000, 7) gives 500500', lambda: assert_equal(divisible_runs([0] * 1000, 7), 500500))
`
    }
  ],
  quiz: [
    { q: 'It is Tuesday (2). Which weekday is it in 30 days? (Sunday = 0)', options: ['Tuesday', 'Thursday', 'Wednesday'], answer: 1, explain: '(2 + 30) % 7 = 4.' },
    { q: 'How many squares do you need for a power with n = 1,000,000?', options: ['1,000,000', '1,000', 'About 20'], answer: 2, explain: 'The exponent is halved each time.' },
    { q: 'What is <code>-3 % 5</code> in Python?', options: ['2', '−3', '3'], answer: 0, explain: 'Go 3 back from 0 on a clock with 5 places.' }
  ],
  project: {
    id: 'remainders-p',
    title: 'A big Fibonacci number',
    instructions: `<p>Write <code>fib(n, m)</code>: the n-th Fibonacci number modulo <code>m</code>, for <code>n</code> up to 10¹⁸. (<code>fib(0) = 0</code>, <code>fib(1) = 1</code>.) A loop is far too slow. Use these two rules:</p>
      <ul><li><code>F(2k) = F(k) · (2 · F(k + 1) − F(k))</code></li><li><code>F(2k + 1) = F(k)² + F(k + 1)²</code></li></ul>`,
    starter: py`
def fib(n, m):
    pass

print(fib(10, 1000))
`,
    hint: 'Write a helper pair(n) that returns (F(n), F(n + 1)). Call pair(n // 2) once and use the two rules. For an odd n, move one further.',
    solution: py`
def fib(n, m):
    def pair(n):
        if n == 0:
            return 0, 1
        a, b = pair(n // 2)
        c = a * (2 * b - a) % m
        d = (a * a + b * b) % m
        return (d, (c + d) % m) if n % 2 else (c, d)
    return pair(n)[0] % m

print(fib(10, 1000))
`,
    tests: py`
test('[fib(n, 1000) for n in range(11)] gives [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]', lambda: assert_equal([fib(n, 1000) for n in range(11)], [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]))
test('fib(100, 10 ** 30) gives 354224848179261915075', lambda: assert_equal(fib(100, 10 ** 30), 354224848179261915075))
test('fib(10 ** 18, 1_000_000_007) gives 209783453', lambda: assert_equal(fib(10 ** 18, 1_000_000_007), 209783453))
test('fib(1, 1) gives 0', lambda: assert_equal(fib(1, 1), 0))
`
  }
});
