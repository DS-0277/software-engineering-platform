window.LESSONS.push({
  id: 'recursive-cost',
  title: 'Working Out Recursive Cost',
  summary: 'Three shapes of trees cover almost every recursive function you will meet.',
  sections: [
    {
      heading: 'Write down what one call does',
      html: `
        <p>For the cost you need three numbers:</p>
        <ul><li>How many calls does each call make? (<b>a</b>)</li><li>How much smaller does the problem get? (divided by <b>b</b>)</li><li>How much work does the call do <b>itself</b>, without the inner calls?</li></ul>
        <p>Merge sort makes 2 calls with half the size, and walks once through all items: <code>T(n) = 2 T(n/2) + n</code>.</p>`
    },
    {
      heading: 'Add up level by level',
      html: `
        <p>Draw the tree and add the work on each level. Then compare the levels:</p>
        <ul><li><b>All levels cost the same</b>: work of one level × number of levels. Merge sort: <code>n × log n</code>.</li><li><b>The top is the biggest</b>: each level is smaller than the one above. Only the top counts.</li><li><b>The bottom is the biggest</b>: the calls multiply faster than they shrink. The number of leaves counts.</li></ul>
        <p>This is the <b>master theorem</b> in plain words.</p>`,
      examples: [
        { code: py`
def levels(a, b, own_work, n):
    calls, total = 1, 0
    while n >= 1:
        level = calls * own_work(n)
        total += level
        print(f"{calls:>5} calls of size {n:<4}: {level:>6}")
        calls, n = calls * a, n // b
    print("total", total, "\n")

levels(2, 2, lambda n: n, 64)         # equal levels: n log n
levels(1, 2, lambda n: n, 64)         # the top wins: n
levels(4, 2, lambda n: n, 64)         # the bottom wins: n²
` }
      ]
    },
    {
      heading: 'Not divided, but minus one',
      html: `
        <p>If a call makes the problem only <b>one smaller</b>, the tree is deep. One call with <code>n - 1</code> and <code>O(1)</code> work gives <code>O(n)</code>. One call with <code>n - 1</code> and <code>O(n)</code> work gives <code>O(n²)</code>. Two calls with <code>n - 1</code> give <code>O(2ⁿ)</code>.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Equal levels: <code>O(n log n)</code></li><li>Top wins: <code>O(own work at the top)</code></li><li>Bottom wins: <code>O(number of leaves)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(depth)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>parts of equal size</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>very unequal parts: draw the tree yourself</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'recursive-cost-1',
      title: 'Name the cost',
      instructions: `<p>Fill in the dictionary with <code>"log n"</code>, <code>"n"</code>, <code>"n log n"</code> or <code>"n^2"</code>:</p>
        <ul><li><code>binary</code>: 1 call with n/2, own work 1</li><li><code>merge</code>: 2 calls with n/2, own work n</li><li><code>tree</code>: 2 calls with n/2, own work 1</li><li><code>halving</code>: 1 call with n/2, own work n</li><li><code>four</code>: 4 calls with n/2, own work n</li></ul>`,
      starter: py`
answers = {"binary": "", "merge": "", "tree": "", "halving": "", "four": ""}
`,
      hint: 'Try levels from the lesson with each one. tree: 1 + 2 + 4 + … + n calls.',
      solution: py`
answers = {"binary": "log n", "merge": "n log n", "tree": "n", "halving": "n", "four": "n^2"}
`,
      tests: py`
for key, want in (("binary", "log n"), ("merge", "n log n"), ("tree", "n"), ("halving", "n"), ("four", "n^2")):
    test(key, lambda key=key, want=want: assert_equal(answers[key].replace("²", "^2"), want))
`
    },
    {
      id: 'recursive-cost-2',
      title: 'The exact number',
      instructions: `<p>Write <code>work(n)</code> for a power of 2: <code>work(1) = 1</code> and <code>work(n) = 2 * work(n / 2) + n</code>. Then <code>formula(n)</code>, which gives the same number without recursion or a loop. Tip: <code>n.bit_length() - 1</code> is log₂ n.</p>`,
      starter: py`
def work(n):
    pass

def formula(n):
    pass
`,
      hint: 'There are log₂ n + 1 levels, and each costs n.',
      solution: py`
def work(n):
    return 1 if n == 1 else 2 * work(n // 2) + n

def formula(n):
    return n * n.bit_length()
`,
      tests: py`
test('work(8) gives 32', lambda: assert_equal(work(8), 32))
test('[formula(2 ** k) for k in range(8)] gives [work(2 ** k) for k in range(8)]', lambda: assert_equal([formula(2 ** k) for k in range(8)], [work(2 ** k) for k in range(8)]))
test('formula(2 ** 50) gives 2 ** 50 * 51', lambda: assert_equal(formula(2 ** 50), 2 ** 50 * 51))
test("formula has no loop", lambda: assert_true(source.count("formula(") == 1 and not uses("For") and not uses("While")))
`
    }
  ],
  quiz: [
    { q: '<code>T(n) = T(n/2) + 1</code>. What is it?', options: ['O(log n)', 'O(n)', 'O(n log n)'], answer: 0, explain: 'One call per level, and log n levels.' },
    { q: 'On which level is the most work for <code>T(n) = 4 T(n/2) + n</code>?', options: ['At the top', 'At the bottom', 'All the same'], answer: 1, explain: 'The work doubles on each level: n, 2n, 4n …' },
    { q: 'One call with n − 1, and own work n. The total?', options: ['O(n)', 'O(n log n)', 'O(n²)'], answer: 2, explain: 'n + (n − 1) + … + 1 is about n²/2.' }
  ],
  project: {
    id: 'recursive-cost-p',
    title: 'Multiply big numbers faster',
    instructions: `<p>At school you multiply every digit with every digit: <code>O(n²)</code>. <b>Karatsuba</b> splits each number into two halves and needs only <b>3</b> multiplications of half size, not 4. Write <code>karatsuba(x, y)</code> for whole numbers ≥ 0. Below 10 multiply directly. With <code>x = a·m + b</code> and <code>y = c·m + d</code>: <code>z2 = a·c</code>, <code>z0 = b·d</code>, <code>z1 = (a+b)·(c+d) − z2 − z0</code>, and the answer is <code>z2·m² + z1·m + z0</code>. Then set <code>cost</code> to the right text: <code>"n^1.58"</code>, <code>"n^2"</code> or <code>"n log n"</code>.</p>`,
    starter: py`
def karatsuba(x, y):
    pass

cost = ""
`,
    hint: 'Choose m = 10 <b> (half the number of digits of the longer one), and use divmod(x, m) for the two halves. 3 calls of half size: 3 </b> (log2 n) = n ** log2(3).',
    solution: py`
def karatsuba(x, y):
    if x < 10 or y < 10:
        return x * y
    m = 10 ** (max(len(str(x)), len(str(y))) // 2)
    a, b = divmod(x, m)
    c, d = divmod(y, m)
    z2, z0 = karatsuba(a, c), karatsuba(b, d)
    z1 = karatsuba(a + b, c + d) - z2 - z0
    return z2 * m * m + z1 * m + z0

cost = "n^1.58"
`,
    tests: py`
@test("Small numbers")
def _(): assert_equal([karatsuba(0, 5), karatsuba(12, 34), karatsuba(99, 99)], [0, 408, 9801])
@test("Big numbers")
def _(): assert_equal(karatsuba(3 ** 200, 7 ** 150), 3 ** 200 * 7 ** 150)
@test("Different lengths")
def _(): assert_equal(karatsuba(123456789, 11), 1358024679)
@test("Three calls and a name for the cost")
def _(): assert_equal([source.count("karatsuba(") - 1, cost], [3, "n^1.58"])
`
  }
});
