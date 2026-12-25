window.LESSONS.push({
  id: 'best-subarray',
  title: 'Best Subarray and In-Place Tricks',
  summary: 'Kadane\'s running best and the Dutch flag: two famous one-pass ideas.',
  sections: [
    {
      heading: 'Is my past worth keeping?',
      html: `
        <p>Every day has a gain or a loss. Which row of neighbouring days was the best? There are about n² / 2 rows. <b>Kadane's algorithm</b> needs one pass.</p>
        <p>At each day ask one question: is the best row that ends <b>yesterday</b> worth taking along? If its sum is above 0, it helps. If not, start fresh today.</p>
        <p>Note the start. <code>best</code> begins with the first number and not with 0. Otherwise a list of only losses would give 0, which is not in the list.</p>`,
      examples: [
        { code: py`
def best_row(days):
    here = best = days[0]
    for x in days[1:]:
        here = max(x, here + x)      # start fresh, or go on
        best = max(best, here)
    return best

print(best_row([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
print(best_row([-3, -1, -2]))
` }
      ]
    },
    {
      heading: 'The Dutch flag',
      html: `
        <p>A list holds only 0, 1 and 2. Sort it in one pass, in place. Three positions divide the list into four parts: zeros, ones, not seen yet, twos.</p>
        <ul><li>See a 0: swap it to the end of the zeros.</li><li>See a 1: leave it.</li><li>See a 2: swap it to the front of the twos, and look at the <b>same</b> place again, because something new arrived there.</li></ul>
        <p>This partition is also the heart of quicksort in Chapter 9.</p>`,
      examples: [
        { code: py`
def flag(items):
    low, i, high = 0, 0, len(items) - 1
    while i <= high:
        if items[i] == 0:
            items[low], items[i] = items[i], items[low]
            low += 1
            i += 1
        elif items[i] == 2:
            items[high], items[i] = items[i], items[high]
            high -= 1
        else:
            i += 1

a = [2, 0, 2, 1, 1, 0]
flag(a)
print(a)
` }
      ],
      tip: 'Kadane is your first piece of <b>dynamic programming</b>: the answer for today comes from the answer for yesterday. Chapter 18 is all about it.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Kadane <code>O(n)</code></li><li>Dutch flag <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the best row of neighbours, or sorting into two or three groups</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the items do not have to be neighbours</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'best-subarray-1',
      title: 'Buy low, sell high',
      instructions: `<p><code>prices[i]</code> is the price on day <code>i</code>. Buy once and sell once on a later day. Write <code>best_profit(prices)</code>, or 0 if no profit is possible. One pass.</p>`,
      starter: py`
def best_profit(prices):
    pass

print(best_profit([7, 1, 5, 3, 6, 4]))
`,
      hint: 'Remember the lowest price so far. Selling today would bring today\'s price minus that.',
      solution: py`
def best_profit(prices):
    lowest, best = float("inf"), 0
    for price in prices:
        lowest = min(lowest, price)
        best = max(best, price - lowest)
    return best

print(best_profit([7, 1, 5, 3, 6, 4]))
`,
      tests: py`
test('best_profit([7, 1, 5, 3, 6, 4]) gives 5', lambda: assert_equal(best_profit([7, 1, 5, 3, 6, 4]), 5))
test('best_profit([7, 6, 4, 3]) gives 0', lambda: assert_equal(best_profit([7, 6, 4, 3]), 0))
test('best_profit([]) gives 0', lambda: assert_equal(best_profit([]), 0))
test('best_profit([2, 4, 1, 7]) gives 6', lambda: assert_equal(best_profit([2, 4, 1, 7]), 6))
`
    },
    {
      id: 'best-subarray-2',
      title: 'Zeros to the end',
      instructions: `<p>Write <code>move_zeros(items)</code>. Move all zeros to the end in place and keep the order of the others.</p>`,
      starter: py`
def move_zeros(items):
    pass

a = [0, 1, 0, 3, 12]
move_zeros(a)
print(a)
`,
      hint: 'A write position for the next value that is not 0. When you find one, swap it there.',
      solution: py`
def move_zeros(items):
    write = 0
    for read in range(len(items)):
        if items[read] != 0:
            items[write], items[read] = items[read], items[write]
            write += 1

a = [0, 1, 0, 3, 12]
move_zeros(a)
print(a)
`,
      tests: py`
def after(a):
    move_zeros(a); return a
@test("The others keep their order")
def _(): assert_equal(after([0, 1, 0, 3, 12]), [1, 3, 12, 0, 0])
@test("Only zeros")
def _(): assert_equal(after([0, 0]), [0, 0])
@test("No zeros")
def _(): assert_equal(after([4, 5]), [4, 5])
@test("Empty")
def _(): assert_equal(after([]), [])
`
    }
  ],
  quiz: [
    { q: 'When does Kadane start a new row?', options: ['When the number is negative', 'When the row so far has a sum below 0', 'After every third number'], answer: 1, explain: 'A single loss is fine, as long as the row before it is still worth something.' },
    { q: 'In the Dutch flag, why does <code>i</code> stay in place after a swap with the back?', options: ['The item that arrived there has not been looked at yet', 'To save time', 'Because it is a 1'], answer: 0, explain: 'It could be a 0, a 1 or a 2.' },
    { q: 'What should the best row of <code>[-5, -2, -9]</code> give?', options: ['0', '-2', '-16'], answer: 1, explain: 'At least one day must be chosen, and -2 is the smallest loss.' }
  ],
  project: {
    id: 'best-subarray-p',
    title: 'Where was the best row?',
    instructions: `<p>Write <code>best_part(days)</code>, which returns <code>(sum, start, end)</code> for the best row, with both ends included. If several are equally good, return the one you find first. One pass.</p>`,
    starter: py`
def best_part(days):
    pass

print(best_part([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
`,
    hint: 'Remember where the current row started. When you start fresh at i, start becomes i. Update the best only when here is strictly bigger. Go on with the old row when its sum is above 0.',
    solution: py`
def best_part(days):
    here, start = days[0], 0
    best = (days[0], 0, 0)
    for i in range(1, len(days)):
        if here > 0:
            here += days[i]
        else:
            here, start = days[i], i
        if here > best[0]:
            best = (here, start, i)
    return best

print(best_part([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
`,
    tests: py`
test('best_part([-2, 1, -3, 4, -1, 2, 1, -5, 4]) gives (6, 3, 6)', lambda: assert_equal(best_part([-2, 1, -3, 4, -1, 2, 1, -5, 4]), (6, 3, 6)))
test('best_part([-3, -1, -2]) gives (-1, 1, 1)', lambda: assert_equal(best_part([-3, -1, -2]), (-1, 1, 1)))
test('best_part([5]) gives (5, 0, 0)', lambda: assert_equal(best_part([5]), (5, 0, 0)))
test('best_part([1, 2, 3]) gives (6, 0, 2)', lambda: assert_equal(best_part([1, 2, 3]), (6, 0, 2)))
`
  }
});
