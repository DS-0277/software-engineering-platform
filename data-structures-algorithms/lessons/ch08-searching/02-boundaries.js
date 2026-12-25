window.LESSONS.push({
  id: 'boundaries',
  title: 'First, Last and Insert Position',
  summary: '"Is it there?" is rarely the real question. Mostly you want to know where something begins.',
  sections: [
    {
      heading: 'Look for a border, not for a number',
      html: `
        <p>Take the question "Is this number at least 7?" for each item of a sorted list. The answers are always no, no, no, <b>yes, yes, yes</b>. Never mixed. Somewhere there is a border. Binary search finds this border.</p>`,
      examples: [
        { code: py`
def first_at_least(numbers, x):
    lo, hi = 0, len(numbers)            # hi may be the answer: "after the end"
    while lo < hi:
        mid = (lo + hi) // 2
        if numbers[mid] >= x:
            hi = mid                    # yes: mid may be the border, keep it
        else:
            lo = mid + 1                # no: the border is further right
    return lo

a = [2, 4, 7, 7, 7, 9]
print(first_at_least(a, 7), first_at_least(a, 8), first_at_least(a, 100))
` }
      ]
    },
    {
      heading: 'One function for everything',
      html: `
        <ul><li><b>First 7</b>: <code>first_at_least(a, 7)</code>, if there is a 7 at that place.</li><li><b>Last 7</b>: <code>first_at_least(a, 8) - 1</code> for whole numbers. In general: the first item that is <b>greater</b> than 7, minus one.</li><li><b>How many 7s</b>: the difference of the two borders.</li><li><b>Where to insert 5</b> so that it stays sorted: <code>first_at_least(a, 5)</code>.</li></ul>
        <p>Python has these ready in the module <code>bisect</code>:</p>`,
      examples: [
        { code: py`
from bisect import bisect_left, bisect_right, insort

a = [2, 4, 7, 7, 7, 9]
print(bisect_left(a, 7), bisect_right(a, 7))        # first 7, and after the last 7
print(bisect_right(a, 7) - bisect_left(a, 7))       # how many
insort(a, 5)                                        # insert and stay sorted
print(a)
` }
      ],
      tip: 'This form with <code>lo &lt; hi</code> and <code>hi = mid</code> has no special cases. Many people learn only this one and use it for everything.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find a border <code>O(log n)</code></li><li>Insert into a list <code>O(n), because things must move</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>how many, first, last, nearest, between two values</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you insert very often: use a balanced tree (Chapter 11)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'boundaries-1',
      title: 'First and last',
      instructions: `<p>Write <code>first_last(numbers, x)</code>: the pair of the first and last position of <code>x</code>, or <code>(-1, -1)</code>. <code>O(log n)</code>, also when all items are <code>x</code>.</p>`,
      starter: py`
def first_last(numbers, x):
    pass

print(first_last([2, 4, 7, 7, 7, 9], 7))
`,
      hint: 'Use bisect_left and bisect_right. If both are the same, x is not there.',
      solution: py`
from bisect import bisect_left, bisect_right

def first_last(numbers, x):
    a, b = bisect_left(numbers, x), bisect_right(numbers, x)
    return (a, b - 1) if a < b else (-1, -1)

print(first_last([2, 4, 7, 7, 7, 9], 7))
`,
      tests: py`
test('first_last([2, 4, 7, 7, 7, 9], 7) gives (2, 4)', lambda: assert_equal(first_last([2, 4, 7, 7, 7, 9], 7), (2, 4)))
test('first_last([2, 4, 7, 7, 7, 9], 5) gives (-1, -1)', lambda: assert_equal(first_last([2, 4, 7, 7, 7, 9], 5), (-1, -1)))
test('first_last([], 1) gives (-1, -1)', lambda: assert_equal(first_last([], 1), (-1, -1)))
test('first_last([1], 1) gives (0, 0)', lambda: assert_equal(first_last([1], 1), (0, 0)))
`
    },
    {
      id: 'boundaries-2',
      title: 'The nearest number',
      instructions: `<p>Write <code>nearest(numbers, x)</code>: the item of the sorted, non-empty list that is closest to <code>x</code>. In a tie, the smaller one. <code>O(log n)</code>.</p>`,
      starter: py`
def nearest(numbers, x):
    pass

print(nearest([1, 5, 9], 6))
`,
      hint: 'Find the border for x. Only the item at the border and the one before it can be the nearest.',
      solution: py`
from bisect import bisect_left

def nearest(numbers, x):
    i = bisect_left(numbers, x)
    if i == 0:
        return numbers[0]
    if i == len(numbers):
        return numbers[-1]
    before, after = numbers[i - 1], numbers[i]
    return before if x - before <= after - x else after

print(nearest([1, 5, 9], 6))
`,
      tests: py`
test('nearest([1, 5, 9], 6) gives 5', lambda: assert_equal(nearest([1, 5, 9], 6), 5))
test('nearest([1, 5, 9], 7) gives 5', lambda: assert_equal(nearest([1, 5, 9], 7), 5))
test('nearest([1, 5, 9], 8) gives 9', lambda: assert_equal(nearest([1, 5, 9], 8), 9))
test('nearest([1, 5, 9], -3) gives 1', lambda: assert_equal(nearest([1, 5, 9], -3), 1))
test('nearest([1, 5, 9], 50) gives 9', lambda: assert_equal(nearest([1, 5, 9], 50), 9))
`
    }
  ],
  quiz: [
    { q: 'What must be true so that binary search finds a border?', options: ['All "no" answers come before all "yes" answers', 'There are as many yes as no', 'The list has no doubles'], answer: 0, explain: 'Then one look tells you on which side the border lies.' },
    { q: 'Why does <code>hi</code> start at <code>len(numbers)</code> and not at the last position?', options: ['It is a mistake', 'The answer can be "after the end", when every item is too small', 'To save a step'], answer: 1, explain: 'For x = 100 in the example the answer is 6, which is no valid position.' },
    { q: '<code>insort</code> finds the place in O(log n). Why is it O(n) in total?', options: ['It sorts everything again', 'The search is slow', 'Everything behind the place moves one step'], answer: 2, explain: 'It is still an array.' }
  ],
  project: {
    id: 'boundaries-p',
    title: 'Prices in a range',
    instructions: `<p>Write a class <code>PriceList(prices)</code> for unsorted prices. <code>between(lo, hi)</code> returns <b>how many</b> prices are from <code>lo</code> to <code>hi</code>, both included. <code>cheapest(n)</code> returns the <code>n</code> cheapest, and <code>above(x)</code> returns the first price greater than <code>x</code>, or <code>None</code>. Sort once. <code>between</code> and <code>above</code> must be <code>O(log n)</code>.</p>`,
    starter: py`
class PriceList:
    def __init__(self, prices):
        self.prices = prices
`,
    hint: 'between: bisect_right(hi) - bisect_left(lo). above: the item at bisect_right(x), if there is one.',
    solution: py`
from bisect import bisect_left, bisect_right

class PriceList:
    def __init__(self, prices):
        self.prices = sorted(prices)

    def between(self, lo, hi):
        return max(0, bisect_right(self.prices, hi) - bisect_left(self.prices, lo))

    def cheapest(self, n):
        return self.prices[:n]

    def above(self, x):
        i = bisect_right(self.prices, x)
        return self.prices[i] if i < len(self.prices) else None
`,
    tests: py`
p = PriceList([30, 5, 12, 12, 48, 7])
@test("Between")
def _(): assert_equal([p.between(7, 12), p.between(13, 29), p.between(0, 99), p.between(12, 12), p.between(20, 10)], [3, 0, 6, 2, 0])
@test("The cheapest")
def _(): assert_equal([p.cheapest(2), p.cheapest(0)], [[5, 7], []])
@test("The next higher price")
def _(): assert_equal([p.above(12), p.above(11), p.above(48)], [30, 12, None])
@test("Many questions are quick")
def _():
    from time import perf_counter
    q = PriceList(range(200000)); s = perf_counter()
    for i in range(5000): q.between(i, 150000)
    assert_true(perf_counter() - s < 0.5, "Do not walk through the list in between.")
`
  }
});
