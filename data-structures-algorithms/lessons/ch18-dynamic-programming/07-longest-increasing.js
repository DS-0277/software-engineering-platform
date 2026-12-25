window.LESSONS.push({
  id: 'longest-increasing',
  title: 'The Longest Increasing Part',
  summary: 'From a mixed row, pick numbers that only go up. How many can you keep?',
  sections: [
    {
      heading: 'Pick, but keep the order',
      html: `
        <p><code>[3, 1, 8, 2, 5]</code>: you may leave numbers out, but not move them. The longest row that only goes up is <code>1, 2, 5</code>: length 3. This is the <b>longest increasing subsequence</b>, short <b>LIS</b>.</p>
        <ul><li><b>Meaning</b>: <code>length[i]</code> is the longest one that <b>ends with</b> number <code>i</code>.</li><li><b>Step</b>: which number came before it? Any earlier number that is smaller. Take the longest, plus 1.</li></ul>
        <p>That is <code>O(n²)</code>. The answer is the biggest number in the list, not the last one.</p>`,
      examples: [
        { code: py`
def lis_simple(a):
    length = []
    for i, x in enumerate(a):
        length.append(1 + max((length[j] for j in range(i) if a[j] < x), default=0))
    return length

print(lis_simple([3, 1, 8, 2, 5]))
` }
      ]
    },
    {
      heading: 'Patience piles',
      html: `
        <p>There is a much quicker way, and it comes from a card game. Put the cards on piles, one after the other:</p>
        <ul><li>A card goes on the <b>leftmost</b> pile whose top is <b>not smaller</b>.</li><li>If there is none, start a new pile on the right.</li></ul>
        <p>At the end, the <b>number of piles</b> is the answer. The tops always stand in sorted order, so you can find the right pile with binary search. That makes <code>O(n log n)</code>.</p>
        <p>Why does it work? <code>tops[i]</code> is the <b>smallest possible end</b> of a rising row with length <code>i + 1</code>. Smaller ends are better, because more numbers can follow.</p>`,
      examples: [
        { code: py`
from bisect import bisect_left

def lis(a):
    tops = []
    for x in a:
        i = bisect_left(tops, x)
        if i == len(tops):
            tops.append(x)                 # a new pile
        else:
            tops[i] = x                    # on an old pile
    return len(tops)

print(lis([3, 1, 8, 2, 5]), lis([5, 4, 3]), lis(range(100_000)))
` }
      ],
      tip: '<code>tops</code> is usually <b>not</b> the row itself. For <code>[3, 1, 8, 2, 5]</code> it happens to be <code>[1, 2, 5]</code>. For <code>[2, 5, 1]</code> it is <code>[1, 5]</code>, and this row does not exist.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Simple <code>O(n²)</code></li><li>With piles <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>rising rows, nested boxes, fewest changes to sort something</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the numbers must be neighbours: one simple loop is enough</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'longest-increasing-1',
      title: 'Not falling',
      instructions: `<p>Write <code>longest_not_falling(a)</code>: now equal numbers may follow each other: <code>[2, 2, 3]</code> has length 3.</p>`,
      starter: py`
def longest_not_falling(a):
    pass
`,
      hint: 'Only one word changes: bisect_right instead of bisect_left.',
      solution: py`
from bisect import bisect_right

def longest_not_falling(a):
    tops = []
    for x in a:
        i = bisect_right(tops, x)
        tops[i:i + 1] = [x]
    return len(tops)
`,
      tests: py`
test('longest_not_falling([2, 2, 3]) gives 3', lambda: assert_equal(longest_not_falling([2, 2, 3]), 3))
test('longest_not_falling([3, 1, 8, 2, 5]) gives 3', lambda: assert_equal(longest_not_falling([3, 1, 8, 2, 5]), 3))
test('longest_not_falling([1, 1, 1, 1]) gives 4', lambda: assert_equal(longest_not_falling([1, 1, 1, 1]), 4))
test('longest_not_falling([]) gives 0', lambda: assert_equal(longest_not_falling([]), 0))
test('longest_not_falling([5, 4, 4, 3]) gives 2', lambda: assert_equal(longest_not_falling([5, 4, 4, 3]), 2))
`
    },
    {
      id: 'longest-increasing-2',
      title: 'Boxes in boxes',
      instructions: `<p>A box <code>(width, height)</code> fits into another one if <b>both</b> numbers are smaller. Boxes cannot be turned. Write <code>nested(boxes)</code>: how many boxes can you put into each other at most?</p>`,
      starter: py`
def nested(boxes):
    pass
`,
      hint: 'Sort by width, and for equal widths by height from big to small. Then find the longest rising row of the heights. The falling order avoids taking two boxes with the same width.',
      solution: py`
from bisect import bisect_left

def nested(boxes):
    tops = []
    for _, h in sorted(boxes, key=lambda b: (b[0], -b[1])):
        i = bisect_left(tops, h)
        tops[i:i + 1] = [h]
    return len(tops)
`,
      tests: py`
test('nested([(5, 4), (6, 4), (6, 7), (2, 3)]) gives 3', lambda: assert_equal(nested([(5, 4), (6, 4), (6, 7), (2, 3)]), 3))
test('nested([(1, 1), (1, 1)]) gives 1', lambda: assert_equal(nested([(1, 1), (1, 1)]), 1))
test('nested([]) gives 0', lambda: assert_equal(nested([]), 0))
test('nested([(1, 5), (2, 4), (3, 3)]) gives 1', lambda: assert_equal(nested([(1, 5), (2, 4), (3, 3)]), 1))
test('nested([(4, 5), (4, 6), (6, 7), (2, 3), (1, 1)]) gives 4', lambda: assert_equal(nested([(4, 5), (4, 6), (6, 7), (2, 3), (1, 1)]), 4))
`
    }
  ],
  quiz: [
    { q: 'What is the longest increasing part of <code>[4, 5, 1, 2, 3]</code>?', options: ['2', '3', '5'], answer: 1, explain: '1, 2, 3.' },
    { q: 'Where does a card go in patience?', options: ['Always on a new pile', 'On the biggest pile', 'On the leftmost pile whose top is not smaller'], answer: 2, explain: 'So the tops stay sorted and as small as possible.' },
    { q: 'Which method finds the pile quickly?', options: ['Binary search in the tops', 'A heap', 'Sorting again'], answer: 0, explain: 'The tops are always sorted.' }
  ],
  project: {
    id: 'longest-increasing-p',
    title: 'Show the row',
    instructions: `<p>Write <code>longest_row(a)</code>: the longest rising row itself, in <code>O(n log n)</code>. If several are possible, any is right. Remember for each number which one was on top of the pile to its <b>left</b> when it was laid down. That is the number before it.</p>`,
    starter: py`
from bisect import bisect_left

def longest_row(a):
    pass

print(longest_row([3, 1, 8, 2, 5]))
`,
    hint: 'Keep the index of the top card of each pile, and before[i] for each number. At the end start with the top of the last pile and follow before.',
    solution: py`
from bisect import bisect_left

def longest_row(a):
    tops, index, before = [], [], []
    for n, x in enumerate(a):
        i = bisect_left(tops, x)
        tops[i:i + 1] = [x]
        index[i:i + 1] = [n]
        before.append(index[i - 1] if i else None)
    row, n = [], index[-1] if index else None
    while n is not None:
        row.append(a[n])
        n = before[n]
    return row[::-1]

print(longest_row([3, 1, 8, 2, 5]))
`,
    tests: py`
import random
def good(row, a):
    it = iter(a)
    return all(x < y for x, y in zip(row, row[1:])) and all(x in it for x in row)
def size(a):
    L = []
    for i, x in enumerate(a): L.append(1 + max((L[j] for j in range(i) if a[j] < x), default=0))
    return max(L, default=0)
@test("The example")
def _(): assert_equal([longest_row([3, 1, 8, 2, 5]), longest_row([]), longest_row([7])], [[1, 2, 5], [], [7]])
@test("The tops are not the answer")
def _(): r = longest_row([2, 5, 1]); assert_equal(r, [2, 5])
@test("Random rows")
def _():
    r = random.Random(8)
    for _ in range(100):
        a = [r.randrange(20) for _ in range(r.randrange(15))]; row = longest_row(a); assert_true(good(row, a) and len(row) == size(a), f"Wrong for {a}: {row}")
@test("Quick")
def _(): assert_equal(len(longest_row(list(range(50000)))), 50000)
`
  }
});
