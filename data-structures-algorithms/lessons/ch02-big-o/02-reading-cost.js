window.LESSONS.push({
  id: 'reading-cost',
  title: 'Reading Code for Its Cost',
  summary: 'Look at loops, calls and hidden loops, and write down the Big-O without running anything.',
  sections: [
    {
      heading: 'Four patterns',
      html: `
        <ul><li>No loop over the input: <code>O(1)</code>.</li><li>One loop over the input: <code>O(n)</code>. Two loops one after the other are still <code>O(n)</code>.</li><li>A loop inside a loop, both over the input: <code>O(n²)</code>.</li><li>A loop that <b>halves</b> what is left: <code>O(log n)</code>.</li></ul>`
    },
    {
      heading: 'Loops that hide',
      html: `
        <p>Some single lines are loops in disguise. In Python these all look at up to n items:</p>
        <ul><li><code>x in items</code> when <code>items</code> is a list</li><li><code>items.index(x)</code>, <code>items.count(x)</code>, <code>min(items)</code>, <code>sum(items)</code></li><li><code>items.insert(0, x)</code> and <code>items.pop(0)</code>, because everything moves</li><li><code>items[a:b]</code> and <code>items + other</code>, because they copy</li></ul>
        <p><code>x in s</code> for a <b>set</b> or a dictionary is <code>O(1)</code>. That one letter of difference decides many programs.</p>`,
      examples: [
        { code: py`
from time import perf_counter

def common_slow(a, b):
    return sum(1 for x in a if x in b)          # "in" on a list: a loop in a loop

def common_fast(a, b):
    b = set(b)                                  # one pass
    return sum(1 for x in a if x in b)          # one pass

a, b = list(range(3000)), list(range(1500, 4500))
for f in (common_slow, common_fast):
    start = perf_counter()
    print(f.__name__, f(a, b), f"{(perf_counter() - start) * 1000:.1f} ms")
` }
      ]
    },
    {
      heading: 'Two inputs, two letters',
      html: `
        <p>When there are two lists, give each its own letter. A loop over <code>a</code> and then a loop over <code>b</code> is <code>O(a + b)</code>. A loop over <code>b</code> <b>inside</b> a loop over <code>a</code> is <code>O(a × b)</code>. Do not call both of them n if one can be much bigger.</p>`,
      tip: 'Ask of every line: "how often does this run?" and "is there a hidden loop in it?" Multiply the two answers.'
    }
  ],
  exercises: [
    {
      id: 'reading-cost-1',
      title: 'Cure the hidden loop',
      instructions: `<p><code>missing(a, b)</code> returns the items of <code>a</code> that are not in <code>b</code>, in the order of <code>a</code>. It works, but it is <code>O(a × b)</code>. Make it <code>O(a + b)</code>.</p>`,
      starter: py`
def missing(a, b):
    result = []
    for x in a:
        if x not in b:
            result.append(x)
    return result

print(missing([1, 2, 3, 4], [2, 4]))
`,
      hint: 'Turn b into a set once, before the loop.',
      solution: py`
def missing(a, b):
    have = set(b)
    result = []
    for x in a:
        if x not in have:
            result.append(x)
    return result

print(missing([1, 2, 3, 4], [2, 4]))
`,
      tests: py`
test('missing([1, 2, 3, 4], [2, 4]) gives [1, 3]', lambda: assert_equal(missing([1, 2, 3, 4], [2, 4]), [1, 3]))
test('missing([], [1]) gives []', lambda: assert_equal(missing([], [1]), []))
test('missing([5, 5], []) gives [5, 5]', lambda: assert_equal(missing([5, 5], []), [5, 5]))
def _quick():
    from time import perf_counter
    a, b = list(range(20000)), list(range(20000, 40000))
    start = perf_counter(); missing(a, b)
    assert_true(perf_counter() - start < 1, "20,000 items took too long. There is still a hidden loop.")
test("20,000 items are no problem", _quick)
`
    },
    {
      id: 'reading-cost-2',
      title: 'Read three programs',
      instructions: `<p>Write <code>answers()</code>, which returns a list with the Big-O of these three as text. Use <code>"O(1)"</code>, <code>"O(log n)"</code>, <code>"O(n)"</code>, <code>"O(n log n)"</code> or <code>"O(n^2)"</code>.</p>
        <ol><li><code>for x in items: print(x)</code> and then <code>for x in items: print(x * 2)</code></li><li><code>while n &gt; 1: n = n // 2</code></li><li><code>for x in items: print(items.count(x))</code></li></ol>`,
      starter: py`
def answers():
    return ["?", "?", "?"]
`,
      hint: 'Loops one after the other do not multiply. Halving is a logarithm. count is a hidden loop.',
      solution: py`
def answers():
    return ["O(n)", "O(log n)", "O(n^2)"]
`,
      tests: py`
@test("Program 1")
def _(): assert_true(answers()[0] == "O(n)", "Two loops one after the other: n + n steps.")
@test("Program 2")
def _(): assert_true(answers()[1] == "O(log n)", "How often can you halve n before it is 1?")
@test("Program 3")
def _(): assert_true(answers()[2] == "O(n^2)", "count looks at the whole list, for every item.")
`
    }
  ],
  quiz: [
    { q: 'What does <code>if x in items</code> cost when <code>items</code> is a list?', options: ['<code>O(1)</code>', '<code>O(n)</code>', '<code>O(log n)</code>'], answer: 1, explain: 'Python looks through the list from the start. For a set it would be <code>O(1)</code>.' },
    { q: 'A loop over 1,000 customers calls <code>min(prices)</code> on 1,000 prices. How many steps?', options: ['About 2,000', 'About 1,000', 'About 1,000,000'], answer: 2, explain: '<code>min</code> is a loop, and it runs again for every customer. Work it out once before the loop.' },
    { q: 'What is <code>for i in range(n): for j in range(10): ...</code>?', options: ['<code>O(n)</code>', '<code>O(n²)</code>', '<code>O(10n²)</code>'], answer: 0, explain: 'The inner loop always has 10 rounds, whatever n is. Constants are dropped.' }
  ],
  project: {
    id: 'reading-cost-p',
    title: 'Speed up the report',
    instructions: `<p><code>report(orders, vip)</code> counts for every customer in <code>vip</code> how many orders they have. It is <code>O(orders × vip)</code>. Rewrite it so that it goes over the orders only once. Keep the result the same: a list of <code>(name, count)</code> in the order of <code>vip</code>.</p>`,
    starter: py`
def report(orders, vip):
    result = []
    for name in vip:
        result.append((name, orders.count(name)))
    return result

print(report(["Ann", "Ben", "Ann"], ["Ann", "Cleo"]))
`,
    hint: 'Count all orders first with a dictionary or Counter, then look each name up.',
    solution: py`
from collections import Counter

def report(orders, vip):
    counts = Counter(orders)
    return [(name, counts[name]) for name in vip]

print(report(["Ann", "Ben", "Ann"], ["Ann", "Cleo"]))
`,
    tests: py`
test('report(["Ann", "Ben", "Ann"], ["Ann", "Cleo"]) gives [("Ann", 2), ("Cleo", 0)]', lambda: assert_equal(report(["Ann", "Ben", "Ann"], ["Ann", "Cleo"]), [("Ann", 2), ("Cleo", 0)]))
test('report([], ["Ann"]) gives [("Ann", 0)]', lambda: assert_equal(report([], ["Ann"]), [("Ann", 0)]))
test('report(["Ann"], []) gives []', lambda: assert_equal(report(["Ann"], []), []))
def _quick():
    from time import perf_counter
    orders = [str(i % 9000) for i in range(18000)]; vip = [str(i) for i in range(9000)]
    start = perf_counter(); report(orders, vip)
    assert_true(perf_counter() - start < 1, "That took too long. Count everything once first.")
test("9,000 customers are no problem", _quick)
`
  }
});
