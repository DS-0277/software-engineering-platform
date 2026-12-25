window.LESSONS.push({
  id: 'hash-problems',
  title: 'Problem Set: Hash Tables',
  summary: 'Six problems from easy to hard. What would you like to look up in one step?',
  sections: [
    {
      heading: 'The question that helps',
      html: `
        <p>In each problem ask: "If I could look up <b>one thing</b> at once, what would it be?" That thing is the key. What do you want to know about it? That is the value.</p>`
    }
  ],
  exercises: [
    {
      id: 'hash-problems-1',
      title: '1. Words in the headline',
      instructions: `<p>Can you cut the letters of <code>note</code> out of <code>paper</code>? Each letter in <code>paper</code> can be used once. Write <code>can_write(note, paper)</code>.</p>`,
      starter: py`
def can_write(note, paper):
    pass
`,
      hint: 'Count the letters of the paper, then use them up.',
      solution: py`
from collections import Counter

def can_write(note, paper):
    have = Counter(paper)
    for c in note:
        if have[c] == 0:
            return False
        have[c] -= 1
    return True
`,
      tests: py`
test('can_write("aab", "baa") gives True', lambda: assert_equal(can_write("aab", "baa"), True))
test('can_write("aa", "ab") gives False', lambda: assert_equal(can_write("aa", "ab"), False))
test('can_write("", "x") gives True', lambda: assert_equal(can_write("", "x"), True))
test('can_write("a", "") gives False', lambda: assert_equal(can_write("a", ""), False))
`
    },
    {
      id: 'hash-problems-2',
      title: '2. Same pattern',
      instructions: `<p><code>"egg"</code> and <code>"add"</code> have the same pattern: replace each letter by one other letter, always the same. Two letters may not become the same one. Write <code>same_pattern(a, b)</code>.</p>`,
      starter: py`
def same_pattern(a, b):
    pass
`,
      hint: 'You need a look-up in both directions: from a to b and from b to a.',
      solution: py`
def same_pattern(a, b):
    if len(a) != len(b):
        return False
    there, back = {}, {}
    for x, y in zip(a, b):
        if there.setdefault(x, y) != y or back.setdefault(y, x) != x:
            return False
    return True
`,
      tests: py`
test('same_pattern("egg", "add") gives True', lambda: assert_equal(same_pattern("egg", "add"), True))
test('same_pattern("foo", "bar") gives False', lambda: assert_equal(same_pattern("foo", "bar"), False))
test('same_pattern("ab", "aa") gives False', lambda: assert_equal(same_pattern("ab", "aa"), False))
test('same_pattern("paper", "title") gives True', lambda: assert_equal(same_pattern("paper", "title"), True))
test('same_pattern("a", "ab") gives False', lambda: assert_equal(same_pattern("a", "ab"), False))
`
    },
    {
      id: 'hash-problems-3',
      title: '3. Doubles nearby',
      instructions: `<p>Write <code>near_double(items, k)</code>: are there two equal items whose positions are at most <code>k</code> apart?</p>`,
      starter: py`
def near_double(items, k):
    pass
`,
      hint: 'Remember for each value the last position where you saw it.',
      solution: py`
def near_double(items, k):
    last = {}
    for i, x in enumerate(items):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False
`,
      tests: py`
test('near_double([1, 2, 3, 1], 3) gives True', lambda: assert_equal(near_double([1, 2, 3, 1], 3), True))
test('near_double([1, 2, 3, 1, 2, 3], 2) gives False', lambda: assert_equal(near_double([1, 2, 3, 1, 2, 3], 2), False))
test('near_double([1, 0, 1, 1], 1) gives True', lambda: assert_equal(near_double([1, 0, 1, 1], 1), True))
test('near_double([], 5) gives False', lambda: assert_equal(near_double([], 5), False))
`
    },
    {
      id: 'hash-problems-4',
      title: '4. The k most common',
      instructions: `<p>Write <code>most_common(items, k)</code>: the <code>k</code> most common items, most common first. In a tie, the smaller item first. <code>O(n)</code> counting is expected, and sorting the different items is fine.</p>`,
      starter: py`
def most_common(items, k):
    pass
`,
      hint: 'Count, then sort the different items by (-count, item) and take the first k.',
      solution: py`
def most_common(items, k):
    counts = {}
    for x in items:
        counts[x] = counts.get(x, 0) + 1
    return sorted(counts, key=lambda x: (-counts[x], x))[:k]
`,
      tests: py`
test('most_common([1, 1, 1, 2, 2, 3], 2) gives [1, 2]', lambda: assert_equal(most_common([1, 1, 1, 2, 2, 3], 2), [1, 2]))
test('most_common(["b", "a"], 1) gives ["a"]', lambda: assert_equal(most_common(["b", "a"], 1), ["a"]))
test('most_common([5], 1) gives [5]', lambda: assert_equal(most_common([5], 1), [5]))
test('most_common([4, 4, 2, 2, 9], 3) gives [2, 4, 9]', lambda: assert_equal(most_common([4, 4, 2, 2, 9], 3), [2, 4, 9]))
`
    },
    {
      id: 'hash-problems-5',
      title: '5. Four rows of numbers',
      instructions: `<p>Four lists of the same length n. How many ways are there to take one number from each list so that the sum is 0? Write <code>four_ways(a, b, c, d)</code> in <code>O(n²)</code>. All positions count separately.</p>`,
      starter: py`
def four_ways(a, b, c, d):
    pass
`,
      hint: 'Split the job in half. Count all sums of a and b in a dictionary. For each sum of c and d, look up how often its opposite came.',
      solution: py`
from collections import Counter

def four_ways(a, b, c, d):
    first = Counter(x + y for x in a for y in b)
    return sum(first[-(x + y)] for x in c for y in d)
`,
      tests: py`
test('four_ways([1, 2], [-2, -1], [-1, 2], [0, 2]) gives 2', lambda: assert_equal(four_ways([1, 2], [-2, -1], [-1, 2], [0, 2]), 2))
test('four_ways([0], [0], [0], [0]) gives 1', lambda: assert_equal(four_ways([0], [0], [0], [0]), 1))
test('four_ways([1], [1], [1], [1]) gives 0', lambda: assert_equal(four_ways([1], [1], [1], [1]), 0))
test('four_ways([0, 0], [0, 0], [0], [0]) gives 4', lambda: assert_equal(four_ways([0, 0], [0, 0], [0], [0]), 4))
def _quick():
    from time import perf_counter
    r = list(range(-60, 60)); s = perf_counter(); four_ways(r, r, r, r)
    assert_true(perf_counter() - s < 2, "Four loops inside each other are too slow.")
test("120 numbers in each list", _quick)
`
    }
  ],
  quiz: [
    { q: 'You want to know whether two equal items are close together. What do you store?', options: ['item -> how often', 'item -> last position', 'position -> item'], answer: 1, explain: 'The last position is the nearest one so far.' },
    { q: 'Why did the bag need a list <b>and</b> a dictionary?', options: ['The list can pick by position, and the dictionary finds the position for removing', 'To store everything twice for safety', 'Because sets are slow'], answer: 0, explain: 'Each one covers the weak side of the other.' },
    { q: 'When is a hash table the wrong tool?', options: ['To count words', 'To find doubles', 'To find the smallest key above 50'], answer: 2, explain: 'It has no order. A sorted structure can do that.' }
  ],
  project: {
    id: 'hash-problems-p',
    title: '6. A bag with a lucky dip',
    instructions: `<p>Write a class <code>Bag</code>. <code>add(x)</code> returns <code>False</code> if <code>x</code> is already in it. <code>remove(x)</code> returns <code>False</code> if it is not. <code>pick()</code> returns a <b>random</b> item, each with the same chance. All three in <code>O(1)</code>. A dictionary alone cannot pick at random, and a list alone cannot remove quickly. Use both.</p>`,
    starter: py`
import random

class Bag:
    pass
`,
    hint: 'The list holds the items, the dictionary holds the position of each item. To remove, put the last item of the list into the gap and correct its position.',
    solution: py`
import random

class Bag:
    def __init__(self):
        self.items, self.where = [], {}

    def add(self, x):
        if x in self.where:
            return False
        self.where[x] = len(self.items)
        self.items.append(x)
        return True

    def remove(self, x):
        if x not in self.where:
            return False
        i, last = self.where.pop(x), self.items.pop()
        if last != x:
            self.items[i] = last
            self.where[last] = i
        return True

    def pick(self):
        return random.choice(self.items)
`,
    tests: py`
@test("Add and remove say what happened")
def _():
    b = Bag(); assert_equal([b.add(1), b.add(1), b.remove(1), b.remove(1), b.add(1)], [True, False, True, False, True])
@test("Everything has the same chance")
def _():
    b = Bag()
    for x in range(5): b.add(x)
    b.remove(2); n = [0] * 5
    for _ in range(4000): n[b.pick()] += 1
    assert_true(n[2] == 0 and all(800 < n[i] < 1200 for i in (0, 1, 3, 4)), f"The counts were {n}.")
@test("The last item can be removed too")
def _():
    b = Bag(); b.add(1); b.add(2); b.remove(2); assert_equal(b.pick(), 1)
@test("Big bags are quick")
def _():
    from time import perf_counter
    b = Bag()
    for x in range(20000): b.add(x)
    s = perf_counter()
    for x in range(20000): b.remove(x)
    assert_true(perf_counter() - s < 1, "remove should not search the list.")
`
  }
});
