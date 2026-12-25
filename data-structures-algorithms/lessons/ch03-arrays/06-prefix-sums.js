window.LESSONS.push({
  id: 'prefix-sums',
  title: 'Prefix Sums',
  summary: 'Add everything up once, and then answer "how much from here to there?" in one step.',
  sections: [
    {
      heading: 'The running total',
      html: `
        <p>A shop has the sales of every day. People keep asking: how much from day 3 to day 7? Adding them up each time is <code>O(n)</code> for each question.</p>
        <p>Write down the <b>running total</b> once. <code>total[i]</code> is the sum of the first <code>i</code> values. Then the sum of a range is one subtraction: everything up to the end, minus everything before the start.</p>
        <p>The extra 0 at the front is worth it. It means "nothing yet", and ranges that start at 0 need no special case.</p>`,
      examples: [
        { code: py`
sales = [3, 1, 4, 1, 5, 9, 2]

total = [0]
for x in sales:
    total.append(total[-1] + x)
print(total)

def range_sum(a, b):              # from position a up to and including b
    return total[b + 1] - total[a]

print(range_sum(2, 4), "=", 4 + 1 + 5)
` }
      ]
    },
    {
      heading: 'How many ranges have this sum?',
      html: `
        <p>Prefix sums and a dictionary together answer harder questions. How many ranges add up to <code>k</code>? A range ends at <code>i</code> with sum <code>k</code> when some earlier running total was exactly <code>now - k</code>. So count the running totals you have seen.</p>`,
      examples: [
        { code: py`
def count_ranges(numbers, k):
    seen = {0: 1}                 # the empty start
    now = count = 0
    for x in numbers:
        now += x
        count += seen.get(now - k, 0)
        seen[now] = seen.get(now, 0) + 1
    return count

print(count_ranges([1, 2, 3, -2, 2], 3))
` }
      ]
    },
    {
      heading: 'The difference array: the same trick backwards',
      html: `
        <p>"Add 5 to days 2 to 6", a thousand times. Do not touch every day. Write <code>+5</code> at the start and <code>-5</code> just after the end. When all changes are noted, one running total gives the final values.</p>`,
      examples: [
        { code: py`
def apply(n, changes):
    diff = [0] * (n + 1)
    for a, b, amount in changes:
        diff[a] += amount
        diff[b + 1] -= amount
    result, now = [], 0
    for i in range(n):
        now += diff[i]
        result.append(now)
    return result

print(apply(8, [(2, 6, 5), (0, 3, 1)]))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Prepare <code>O(n)</code></li><li>Each range question <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n) for the running total</p></div><div style="--cc:#48691f"><b>Use it when</b><p>many range questions, and the values do not change</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>values change between questions: use a Fenwick tree (Chapter 20)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'prefix-sums-1',
      title: 'Balance point',
      instructions: `<p>Write <code>balance(numbers)</code>: the first position where the sum of everything on the left equals the sum of everything on the right. The number itself belongs to neither side. Return -1 if there is none. <code>O(n)</code> time.</p>`,
      starter: py`
def balance(numbers):
    pass

print(balance([1, 7, 3, 6, 5, 6]))
`,
      hint: 'Work out the whole sum once. Keep the left sum while you walk. The right sum is whole - left - numbers[i].',
      solution: py`
def balance(numbers):
    whole, left = sum(numbers), 0
    for i, x in enumerate(numbers):
        if left == whole - left - x:
            return i
        left += x
    return -1

print(balance([1, 7, 3, 6, 5, 6]))
`,
      tests: py`
test('balance([1, 7, 3, 6, 5, 6]) gives 3', lambda: assert_equal(balance([1, 7, 3, 6, 5, 6]), 3))
test('balance([1, 2, 3]) gives -1', lambda: assert_equal(balance([1, 2, 3]), -1))
test('balance([2, 1, -1]) gives 0', lambda: assert_equal(balance([2, 1, -1]), 0))
test('balance([]) gives -1', lambda: assert_equal(balance([]), -1))
test('balance([5]) gives 0', lambda: assert_equal(balance([5]), 0))
`
    },
    {
      id: 'prefix-sums-2',
      title: 'Bus seats',
      instructions: `<p>Trips are <code>(people, on, off)</code>: the group gets on at stop <code>on</code> and leaves at stop <code>off</code>. They need seats at the stops from <code>on</code> up to <code>off - 1</code>. Write <code>fits(trips, seats, stops)</code>: is there always enough room? Use a difference array.</p>`,
      starter: py`
def fits(trips, seats, stops):
    pass

print(fits([(2, 1, 5), (3, 3, 7)], 4, 10))
`,
      hint: 'diff[on] += people and diff[off] -= people. Then walk with a running total and compare with seats.',
      solution: py`
def fits(trips, seats, stops):
    diff = [0] * (stops + 1)
    for people, on, off in trips:
        diff[on] += people
        diff[off] -= people
    now = 0
    for change in diff:
        now += change
        if now > seats:
            return False
    return True

print(fits([(2, 1, 5), (3, 3, 7)], 4, 10))
`,
      tests: py`
test('fits([(2, 1, 5), (3, 3, 7)], 4, 10) gives False', lambda: assert_equal(fits([(2, 1, 5), (3, 3, 7)], 4, 10), False))
test('fits([(2, 1, 5), (3, 3, 7)], 5, 10) gives True', lambda: assert_equal(fits([(2, 1, 5), (3, 3, 7)], 5, 10), True))
test('fits([(2, 1, 5), (3, 5, 7)], 3, 10) gives True', lambda: assert_equal(fits([(2, 1, 5), (3, 5, 7)], 3, 10), True))
test('fits([], 0, 5) gives True', lambda: assert_equal(fits([], 0, 5), True))
`
    }
  ],
  quiz: [
    { q: 'With <code>total = [0, 3, 4, 8, 9]</code>, what is the sum of positions 1 to 2?', options: ['4', '5', '8'], answer: 1, explain: 'total[3] - total[1] = 8 - 3 = 5.' },
    { q: 'When do prefix sums pay off?', options: ['When there are many questions about the same values', 'When there is only one question', 'When the values are sorted'], answer: 0, explain: 'For one question you can simply add. The preparation costs O(n) as well.' },
    { q: 'What does a difference array make cheap?', options: ['Reading one value', 'Adding something to a whole range', 'Sorting'], answer: 1, explain: 'Two small notes instead of touching every place in the range.' }
  ],
  project: {
    id: 'prefix-sums-p',
    title: 'Sums in a picture',
    instructions: `<p>Write a class <code>Picture(grid)</code> with a method <code>total(r1, c1, r2, c2)</code>: the sum of the rectangle with these corners, both included. Prepare a table once, so that every question needs only four reads. <code>table[r][c]</code> is the sum of everything above row r and left of column c.</p>`,
    starter: py`
class Picture:
    def __init__(self, grid):
        self.grid = grid

    def total(self, r1, c1, r2, c2):
        pass
`,
    hint: 'table[r+1][c+1] = grid[r][c] + table[r][c+1] + table[r+1][c] - table[r][c]. The part above and left is counted twice, so take it away once. The answer uses the same idea with the four corners.',
    solution: py`
class Picture:
    def __init__(self, grid):
        rows, cols = len(grid), len(grid[0])
        self.table = t = [[0] * (cols + 1) for _ in range(rows + 1)]
        for r in range(rows):
            for c in range(cols):
                t[r + 1][c + 1] = grid[r][c] + t[r][c + 1] + t[r + 1][c] - t[r][c]

    def total(self, r1, c1, r2, c2):
        t = self.table
        return t[r2 + 1][c2 + 1] - t[r1][c2 + 1] - t[r2 + 1][c1] + t[r1][c1]
`,
    tests: py`
g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
@test("The whole picture")
def _(): assert_equal(Picture(g).total(0, 0, 2, 2), 45)
@test("A small rectangle")
def _(): assert_equal(Picture(g).total(1, 1, 2, 2), 28)
@test("One cell")
def _(): assert_equal(Picture(g).total(2, 0, 2, 0), 7)
@test("Many questions about a big picture are quick")
def _():
    from time import perf_counter
    p = Picture([[1] * 200 for _ in range(200)])
    start = perf_counter()
    for i in range(20000): p.total(0, 0, 199, i % 200)
    assert_true(perf_counter() - start < 1.5, "Each question should need only four reads.")
`
  }
});
