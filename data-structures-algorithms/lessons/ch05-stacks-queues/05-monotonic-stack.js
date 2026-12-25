window.LESSONS.push({
  id: 'monotonic-stack',
  title: 'Monotonic Stacks',
  summary: 'A stack that stays sorted. It answers "who is the next bigger one?" for everybody, in one pass.',
  sections: [
    {
      heading: 'The next warmer day',
      html: `
        <p>For each day: how many days until it is warmer? The simple way looks ahead from every day: <code>O(n²)</code>.</p>
        <p>Turn it round. Keep a stack of days that are still <b>waiting</b> for a warmer one. When a new day comes, all waiting days that are colder get their answer now, and leave. The new day then waits itself. So the waiting temperatures always go down from bottom to top. This is why it is called <b>monotonic</b>.</p>
        <p>Every day goes on the stack once and leaves at most once. So the inner loop runs at most n times in total: <code>O(n)</code>.</p>`,
      examples: [
        { code: py`
def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []                                   # positions
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()
            answer[j] = i - j
        waiting.append(i)
    return answer

print(days_until_warmer([20, 21, 19, 18, 22, 17]))
` }
      ]
    },
    {
      heading: 'The largest rectangle under a skyline',
      html: `
        <p>Houses stand side by side. What is the largest rectangle that fits under their roofs? For each house as the <b>lowest</b> one: how far can the rectangle stretch to the left and right? Until the next lower house on both sides. A stack of rising houses finds both.</p>`,
      examples: [
        { code: py`
def largest_rectangle(heights):
    best = 0
    stack = []                                      # positions, heights go up
    for i, h in enumerate(heights + [0]):           # the 0 closes everything at the end
        while stack and heights[stack[-1]] >= h:
            height = heights[stack.pop()]
            left = stack[-1] + 1 if stack else 0
            best = max(best, height * (i - left))
        stack.append(i)
    return best

print(largest_rectangle([2, 1, 5, 6, 2, 3]))
` }
      ],
      tip: 'Store <b>positions</b>, not values. From the position you get the value, but not the other way round.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Whole pass <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>next bigger, next smaller, how far can I stretch</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the k-th bigger one: use a heap or a sorted structure</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'monotonic-stack-1',
      title: 'Next bigger',
      instructions: `<p>Write <code>next_bigger(numbers)</code>: for each number the first bigger number to its right, or -1.</p>`,
      starter: py`
def next_bigger(numbers):
    pass

print(next_bigger([2, 1, 2, 4, 3]))
`,
      hint: 'The same loop as for the temperatures, but write the value instead of the distance.',
      solution: py`
def next_bigger(numbers):
    answer, waiting = [-1] * len(numbers), []
    for i, x in enumerate(numbers):
        while waiting and numbers[waiting[-1]] < x:
            answer[waiting.pop()] = x
        waiting.append(i)
    return answer

print(next_bigger([2, 1, 2, 4, 3]))
`,
      tests: py`
test('next_bigger([2, 1, 2, 4, 3]) gives [4, 2, 4, -1, -1]', lambda: assert_equal(next_bigger([2, 1, 2, 4, 3]), [4, 2, 4, -1, -1]))
test('next_bigger([3, 2, 1]) gives [-1, -1, -1]', lambda: assert_equal(next_bigger([3, 2, 1]), [-1, -1, -1]))
test('next_bigger([1, 2, 3]) gives [2, 3, -1]', lambda: assert_equal(next_bigger([1, 2, 3]), [2, 3, -1]))
test('next_bigger([]) gives []', lambda: assert_equal(next_bigger([]), []))
def _quick():
    from time import perf_counter
    start = perf_counter(); next_bigger(list(range(30000, 0, -1)))
    assert_true(perf_counter() - start < 1, "Falling numbers make the simple way slow. Use the stack.")
test("30,000 falling numbers", _quick)
`
    },
    {
      id: 'monotonic-stack-2',
      title: 'Sea view',
      instructions: `<p>Houses stand in a row, and the sea is on the <b>right</b>. A house has a sea view if all houses to its right are lower. Write <code>sea_view(heights)</code>: the positions with a view, from left to right.</p>`,
      starter: py`
def sea_view(heights):
    pass

print(sea_view([4, 2, 3, 1]))
`,
      hint: 'When a new house comes, all waiting houses that are not higher lose their view. What is left at the end has a view.',
      solution: py`
def sea_view(heights):
    stack = []
    for i, h in enumerate(heights):
        while stack and heights[stack[-1]] <= h:
            stack.pop()
        stack.append(i)
    return stack

print(sea_view([4, 2, 3, 1]))
`,
      tests: py`
test('sea_view([4, 2, 3, 1]) gives [0, 2, 3]', lambda: assert_equal(sea_view([4, 2, 3, 1]), [0, 2, 3]))
test('sea_view([1, 2, 3]) gives [2]', lambda: assert_equal(sea_view([1, 2, 3]), [2]))
test('sea_view([2, 2]) gives [1]', lambda: assert_equal(sea_view([2, 2]), [1]))
test('sea_view([]) gives []', lambda: assert_equal(sea_view([]), []))
`
    }
  ],
  quiz: [
    { q: 'What waits on the stack in the temperature problem?', options: ['Days that have not found a warmer day yet', 'All warm days', 'The answers'], answer: 0, explain: 'Each new day answers some of them.' },
    { q: 'Why is it O(n) although there is a while in a for?', options: ['The while never runs twice', 'Every position is pushed once and popped at most once', 'The stack is short'], answer: 1, explain: 'Count the total work, not the work in the worst round.' },
    { q: 'In the skyline problem, when is the rectangle of a house finished?', options: ['When a higher house comes', 'When a lower house comes', 'At the end only'], answer: 1, explain: 'A lower roof stops the rectangle from stretching further.' }
  ],
  project: {
    id: 'monotonic-stack-p',
    title: 'Stock price span',
    instructions: `<p>Write a class <code>Span</code>. <code>next(price)</code> is called once a day. It returns how many days in a row, up to and including today, the price was <b>not higher</b> than today. Prices 100, 80, 60, 70, 60, 75, 85 give 1, 1, 1, 2, 1, 4, 6. Amortized <code>O(1)</code>.</p>`,
    starter: py`
class Span:
    pass
`,
    hint: 'Keep a stack of (price, span). While the top price is not higher than today, pop it and add its span to yours.',
    solution: py`
class Span:
    def __init__(self):
        self.stack = []

    def next(self, price):
        span = 1
        while self.stack and self.stack[-1][0] <= price:
            span += self.stack.pop()[1]
        self.stack.append((price, span))
        return span
`,
    tests: py`
def run(prices):
    s = Span(); return [s.next(p) for p in prices]
@test("The example")
def _(): assert_equal(run([100, 80, 60, 70, 60, 75, 85]), [1, 1, 1, 2, 1, 4, 6])
@test("Equal prices count")
def _(): assert_equal(run([5, 5, 5]), [1, 2, 3])
@test("Always falling")
def _(): assert_equal(run([3, 2, 1]), [1, 1, 1])
@test("Always rising is quick")
def _():
    from time import perf_counter
    start = perf_counter(); r = run(range(30000))
    assert_true(r[-1] == 30000 and perf_counter() - start < 1, "Jump over days you already counted.")
`
  }
});
