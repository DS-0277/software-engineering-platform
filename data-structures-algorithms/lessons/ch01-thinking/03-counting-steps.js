window.LESSONS.push({
  id: 'counting-steps',
  title: 'Counting Steps',
  summary: 'Seconds depend on the computer. Steps do not. Learn to count them for the best, the worst and the usual case.',
  sections: [
    {
      heading: 'Why not just use a stopwatch?',
      html: `
        <p>A stopwatch measures your laptop, the programs beside it and the weather in the processor. Run the same code twice and you get two times. So we count <b>steps</b>: one comparison, one addition, one look at a list. The number of steps is the same everywhere.</p>
        <p>We write <b>n</b> for the size of the input. For a list, n is its length.</p>`,
      examples: [
        { code: py`
def contains(items, wanted):
    steps = 0
    for item in items:
        steps += 1
        if item == wanted:
            return True, steps
    return False, steps

items = [4, 8, 15, 16, 23, 42]
print(contains(items, 4))
print(contains(items, 42))
print(contains(items, 99))
` }
      ]
    },
    {
      heading: 'Best, worst and usual',
      html: `
        <ul><li><b>Best case</b>: the item is first. 1 step.</li><li><b>Worst case</b>: the item is last or missing. n steps.</li><li><b>Average case</b>: somewhere in the middle, about n / 2 steps.</li></ul>
        <p>We talk mostly about the worst case. It is a promise: it will never be slower than this.</p>`
    },
    {
      heading: 'Loops inside loops',
      html: `
        <p>Two loops one after the other <b>add</b> their steps. A loop inside a loop <b>multiplies</b> them.</p>
        <p>Look at the output. Twice as many items gives about <b>four</b> times as many pairs. That pattern is the topic of the next chapter.</p>`,
      examples: [
        { code: py`
def count_pairs(n):
    steps = 0
    for i in range(n):
        for j in range(i + 1, n):
            steps += 1
    return steps

for n in (10, 20, 40, 80):
    print(n, "items:", count_pairs(n), "pairs")
` }
      ],
      tip: 'You do not have to count every tiny step. Count the step that happens most often. The rest does not change the picture.'
    }
  ],
  exercises: [
    {
      id: 'counting-steps-1',
      title: 'Count the comparisons',
      instructions: `<p>Write <code>comparisons(items, wanted)</code>. It searches from the start and returns only how many items it had to compare. It stops when it finds the item.</p>`,
      starter: py`
def comparisons(items, wanted):
    pass

print(comparisons([4, 8, 15], 8))
`,
      hint: 'Add 1 at the start of every round of the loop. Return the count when you find the item, and also after the loop.',
      solution: py`
def comparisons(items, wanted):
    steps = 0
    for item in items:
        steps += 1
        if item == wanted:
            return steps
    return steps

print(comparisons([4, 8, 15], 8))
`,
      tests: py`
test('comparisons([4, 8, 15], 8) gives 2', lambda: assert_equal(comparisons([4, 8, 15], 8), 2))
test('comparisons([4, 8, 15], 4) gives 1', lambda: assert_equal(comparisons([4, 8, 15], 4), 1))
test('comparisons([4, 8, 15], 99) gives 3', lambda: assert_equal(comparisons([4, 8, 15], 99), 3))
test('comparisons([], 1) gives 0', lambda: assert_equal(comparisons([], 1), 0))
`
    },
    {
      id: 'counting-steps-2',
      title: 'Add or multiply?',
      instructions: `<p>Two loops run one after the other, each <code>n</code> times. Then one loop of <code>n</code> rounds has a loop of <code>m</code> rounds inside. Write <code>total_steps(n, m)</code>, which returns how many rounds of the innermost lines there are in total. Use a formula, not a loop.</p>`,
      starter: py`
def total_steps(n, m):
    pass
`,
      hint: 'The first two loops add up to n + n. The nested pair is n times m.',
      solution: py`
def total_steps(n, m):
    return n + n + n * m
`,
      tests: py`
test('total_steps(10, 5) gives 70', lambda: assert_equal(total_steps(10, 5), 70))
test('total_steps(0, 5) gives 0', lambda: assert_equal(total_steps(0, 5), 0))
test('total_steps(3, 0) gives 6', lambda: assert_equal(total_steps(3, 0), 6))
test("It uses a formula", lambda: assert_true(not uses("For") and not uses("While"), "Work it out without a loop."))
`
    }
  ],
  quiz: [
    { q: 'Why do we count steps instead of seconds?', options: ['Steps are the same on every computer', 'Seconds are hard to measure', 'Python has no clock'], answer: 0, explain: 'The clock depends on the machine and on what else it is doing.' },
    { q: 'You search a list of 500 items for one that is not there. How many comparisons?', options: ['1', '250', '500'], answer: 2, explain: 'Only after looking at all of them do you know that it is missing. This is the worst case.' },
    { q: 'A loop of 20 rounds stands inside a loop of 30 rounds. How often does the inner line run?', options: ['50 times', '600 times', '30 times'], answer: 1, explain: 'Nested loops multiply: 30 times 20.' }
  ],
  project: {
    id: 'counting-steps-p',
    title: 'A race between two searches',
    instructions: `<p>Write <code>race(items, wanted)</code>. Return a pair: how many comparisons a search from the <b>front</b> needs, and how many a search from the <b>back</b> needs. Both stop when they find the item, and both look at everything when it is missing.</p>`,
    starter: py`
def race(items, wanted):
    pass

print(race([5, 6, 7, 8], 7))
`,
    hint: 'Write one helper that counts comparisons in any order. Call it with items and with reversed(items).',
    solution: py`
def race(items, wanted):
    def count(order):
        steps = 0
        for item in order:
            steps += 1
            if item == wanted:
                break
        return steps
    return count(items), count(reversed(items))

print(race([5, 6, 7, 8], 7))
`,
    tests: py`
test('race([5, 6, 7, 8], 7) gives (3, 2)', lambda: assert_equal(race([5, 6, 7, 8], 7), (3, 2)))
test('race([5, 6, 7, 8], 5) gives (1, 4)', lambda: assert_equal(race([5, 6, 7, 8], 5), (1, 4)))
test('race([5, 6], 9) gives (2, 2)', lambda: assert_equal(race([5, 6], 9), (2, 2)))
test('race([5, 6, 5], 5) gives (1, 1)', lambda: assert_equal(race([5, 6, 5], 5), (1, 1)))
test('race([], 5) gives (0, 0)', lambda: assert_equal(race([], 5), (0, 0)))
`
  }
});
