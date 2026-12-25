window.LESSONS.push({
  id: 'problem-to-plan',
  title: 'From Problem to Plan',
  summary: 'Before you write code, say what goes in, what comes out and what could be strange. Then write the steps in plain words.',
  sections: [
    {
      heading: 'Five questions before the first line',
      html: `
        <ol><li><b>What goes in?</b> A list of numbers? Can it be empty? Can numbers repeat?</li><li><b>What comes out?</b> One number, a position, a new list?</li><li><b>Do one small example by hand.</b> Use pen and paper. How did you do it?</li><li><b>What could be strange?</b> Empty input, one item, all equal, negative numbers, very large input. These are the <b>edge cases</b>.</li><li><b>What is the simplest way that works?</b> Start there. Make it faster later.</li></ol>`
    },
    {
      heading: 'Pseudocode',
      html: `
        <p><b>Pseudocode</b> is a plan in short plain lines, half English and half code. It has no rules. It helps you think about the steps without thinking about brackets.</p>
        <p>The problem: find the second biggest number in a list.</p>`,
      examples: [
        { caption: 'A plan in plain words', noRun: true, lang: 'text', code: py`
look at the list
if there are not two different numbers:
    no answer

biggest = nothing yet, second = nothing yet
for each number:
    if it is bigger than biggest:
        the old biggest becomes second
        this number becomes biggest
    else if it is smaller than biggest and bigger than second:
        this number becomes second
answer: second
` },
        { code: py`
def second_biggest(numbers):
    biggest = second = None
    for x in numbers:
        if biggest is None or x > biggest:
            biggest, second = x, biggest
        elif x < biggest and (second is None or x > second):
            second = x
    return second

for test in ([3, 9, 4], [9, 9, 4], [5], [], [-2, -7]):
    print(test, "->", second_biggest(test))
` }
      ],
      tip: 'Ask "what should happen with an empty list?" before you start. It is the most common crash in this whole course, and the easiest to avoid.'
    },
    {
      heading: 'Read the limits',
      html: `
        <p>Problems often say how big the input can be. That is a hint about the plan. With 20 items you may try everything. With 100,000 items you can only go over them a few times. The next chapter makes this exact.</p>`
    }
  ],
  exercises: [
    {
      id: 'problem-to-plan-1',
      title: 'Smallest gap',
      instructions: `<p>Write <code>smallest_gap(numbers)</code>: the smallest difference between any two numbers in the list. With fewer than two numbers, return <code>None</code>. The simple way is fine: compare every pair.</p>`,
      starter: py`
def smallest_gap(numbers):
    # 1. what if there are fewer than two numbers?
    # 2. for every pair: how far apart are they?
    # 3. keep the smallest distance
    pass

print(smallest_gap([8, 1, 5, 20]))
`,
      hint: 'Use two loops, the second one starting at i + 1. The distance is abs(a - b).',
      solution: py`
def smallest_gap(numbers):
    best = None
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            gap = abs(numbers[i] - numbers[j])
            if best is None or gap < best:
                best = gap
    return best

print(smallest_gap([8, 1, 5, 20]))
`,
      tests: py`
test('smallest_gap([8, 1, 5, 20]) gives 3', lambda: assert_equal(smallest_gap([8, 1, 5, 20]), 3))
test('smallest_gap([4, 4]) gives 0', lambda: assert_equal(smallest_gap([4, 4]), 0))
test('smallest_gap([-5, 5]) gives 10', lambda: assert_equal(smallest_gap([-5, 5]), 10))
test('smallest_gap([7]) gives None', lambda: assert_equal(smallest_gap([7]), None))
test('smallest_gap([]) gives None', lambda: assert_equal(smallest_gap([]), None))
`
    },
    {
      id: 'problem-to-plan-2',
      title: 'Longest run',
      instructions: `<p>Write <code>longest_run(items)</code>: the length of the longest row of equal neighbours. For <code>[1, 1, 2, 2, 2, 1]</code> it is 3. An empty list gives 0. Write your plan in comments first.</p>`,
      starter: py`
def longest_run(items):
    # my plan:
    pass

print(longest_run([1, 1, 2, 2, 2, 1]))
`,
      hint: 'Keep two numbers: the length of the run you are in, and the best so far. When an item differs from the one before, the current run starts again at 1.',
      solution: py`
def longest_run(items):
    best = run = 0
    for i, item in enumerate(items):
        if i > 0 and item == items[i - 1]:
            run += 1
        else:
            run = 1
        best = max(best, run)
    return best

print(longest_run([1, 1, 2, 2, 2, 1]))
`,
      tests: py`
test('longest_run([1, 1, 2, 2, 2, 1]) gives 3', lambda: assert_equal(longest_run([1, 1, 2, 2, 2, 1]), 3))
test('longest_run([5]) gives 1', lambda: assert_equal(longest_run([5]), 1))
test('longest_run([]) gives 0', lambda: assert_equal(longest_run([]), 0))
test('longest_run([1, 2, 3]) gives 1', lambda: assert_equal(longest_run([1, 2, 3]), 1))
test('longest_run([4, 4, 4]) gives 3', lambda: assert_equal(longest_run([4, 4, 4]), 3))
test('longest_run("aabbbb") gives 4', lambda: assert_equal(longest_run("aabbbb"), 4))
`
    }
  ],
  quiz: [
    { q: 'Which of these is an edge case for "find the biggest number"?', options: ['A list with ten numbers', 'An empty list', 'A list that starts with 3'], answer: 1, explain: 'There is no biggest number in an empty list, so you must decide what to return.' },
    { q: 'What is pseudocode for?', options: ['Running faster', 'Hiding your code', 'Planning the steps in plain words before writing them in a language'], answer: 2, explain: 'It lets you find mistakes in the idea while they are still cheap.' },
    { q: 'A problem says the list can have a million items. What does that tell you?', options: ['Comparing every pair will be too slow', 'You need more memory', 'The answer is a big number'], answer: 0, explain: 'A million items have about 500 billion pairs. You need a plan that goes over the list only a few times.' }
  ],
  project: {
    id: 'problem-to-plan-p',
    title: 'Receipt checker',
    instructions: `<p>A shop sends a receipt as a list of <code>(name, price, amount)</code>. Write <code>check(receipt, total)</code>. Return <code>"ok"</code> when the sum is right, <code>"too high"</code> when <code>total</code> is more than the real sum, and <code>"too low"</code> when it is less. An empty receipt should have total 0. An amount below 1 makes the answer <code>"bad line"</code>.</p>`,
    starter: py`
def check(receipt, total):
    pass

print(check([("tea", 3, 2), ("bread", 4, 1)], 10))
`,
    hint: 'First look for a bad line. Then add price times amount for each line and compare the sum with total.',
    solution: py`
def check(receipt, total):
    real = 0
    for name, price, amount in receipt:
        if amount < 1:
            return "bad line"
        real += price * amount
    if total > real:
        return "too high"
    if total < real:
        return "too low"
    return "ok"

print(check([("tea", 3, 2), ("bread", 4, 1)], 10))
`,
    tests: py`
test('check([("tea", 3, 2), ("bread", 4, 1)], 10) gives "ok"', lambda: assert_equal(check([("tea", 3, 2), ("bread", 4, 1)], 10), "ok"))
test('check([("tea", 3, 2)], 7) gives "too high"', lambda: assert_equal(check([("tea", 3, 2)], 7), "too high"))
test('check([("tea", 3, 2)], 5) gives "too low"', lambda: assert_equal(check([("tea", 3, 2)], 5), "too low"))
test('check([], 0) gives "ok"', lambda: assert_equal(check([], 0), "ok"))
test('check([], 1) gives "too high"', lambda: assert_equal(check([], 1), "too high"))
test('check([("tea", 3, 0)], 0) gives "bad line"', lambda: assert_equal(check([("tea", 3, 0)], 0), "bad line"))
test('check([("tea", 3, 1), ("jam", 2, -1)], 1) gives "bad line"', lambda: assert_equal(check([("tea", 3, 1), ("jam", 2, -1)], 1), "bad line"))
`
  }
});
