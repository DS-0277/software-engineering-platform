window.LESSONS.push({
  id: 'bits-problems',
  title: 'Problem Set: Bits, Numbers and Chance',
  summary: 'Six problems from easy to hard. Is there a trick that saves the big loop?',
  sections: [
    {
      heading: 'Before you start',
      html: `
        <p>Read the limits. If <code>n</code> can be a billion or more, no loop up to <code>n</code> will do. Then you need a formula, halving, or a remainder. If "appears twice" or "is missing" is in the text, think of <code>^</code>.</p>`
    }
  ],
  exercises: [
    {
      id: 'bits-problems-1',
      title: '1. The missing number',
      instructions: `<p>A list holds the numbers 0 to <code>n</code>, each once, but one is <b>missing</b>. The order is mixed. Write <code>missing(a)</code> in <code>O(n)</code> time and <code>O(1)</code> extra memory.</p>`,
      starter: py`
def missing(a):
    pass
`,
      hint: 'Compare the sum that you expect with the sum that you have. Or xor all numbers with all indexes.',
      solution: py`
def missing(a):
    left = len(a)
    for i, x in enumerate(a):
        left ^= i ^ x
    return left
`,
      tests: py`
test('missing([3, 0, 1]) gives 2', lambda: assert_equal(missing([3, 0, 1]), 2))
test('missing([0, 1]) gives 2', lambda: assert_equal(missing([0, 1]), 2))
test('missing([1]) gives 0', lambda: assert_equal(missing([1]), 0))
test('missing([]) gives 0', lambda: assert_equal(missing([]), 0))
test('missing([x for x in range(10000) if x != 777]) gives 777', lambda: assert_equal(missing([x for x in range(10000) if x != 777]), 777))
`
    },
    {
      id: 'bits-problems-2',
      title: '2. Zeros at the end',
      instructions: `<p>100! is a huge number with zeros at its end. Write <code>end_zeros(n)</code>: how many zeros does <code>n!</code> have at the end? <code>n</code> can be 10¹⁵. A zero comes from 2 · 5, and there are always enough twos.</p>`,
      starter: py`
def end_zeros(n):
    pass

print(end_zeros(100))
`,
      hint: 'Count the fives: n // 5 numbers have one, n // 25 have a second one, n // 125 a third one …',
      solution: py`
def end_zeros(n):
    zeros = 0
    while n:
        n //= 5
        zeros += n
    return zeros

print(end_zeros(100))
`,
      tests: py`
test('end_zeros(100) gives 24', lambda: assert_equal(end_zeros(100), 24))
test('end_zeros(4) gives 0', lambda: assert_equal(end_zeros(4), 0))
test('end_zeros(5) gives 1', lambda: assert_equal(end_zeros(5), 1))
test('end_zeros(25) gives 6', lambda: assert_equal(end_zeros(25), 6))
test('end_zeros(10 ** 15) gives 249999999999997', lambda: assert_equal(end_zeros(10 ** 15), 249999999999997))
`
    },
    {
      id: 'bits-problems-3',
      title: '3. Reverse the switches',
      instructions: `<p>A number has exactly 32 bits. Write <code>reverse_bits(x)</code>: the number with all 32 bits in the other direction. Do it without turning it into a text.</p>`,
      starter: py`
def reverse_bits(x):
    pass
`,
      hint: '32 times: push the result one to the left, add the last bit of x, then push x one to the right.',
      solution: py`
def reverse_bits(x):
    out = 0
    for _ in range(32):
        out = out << 1 | x & 1
        x >>= 1
    return out
`,
      tests: py`
test('reverse_bits(1) gives 2 ** 31', lambda: assert_equal(reverse_bits(1), 2 ** 31))
test('reverse_bits(0) gives 0', lambda: assert_equal(reverse_bits(0), 0))
test('reverse_bits(0b11) gives 0b11 << 30', lambda: assert_equal(reverse_bits(0b11), 0b11 << 30))
test('reverse_bits(43261596) gives 964176192', lambda: assert_equal(reverse_bits(43261596), 964176192))
test('reverse_bits(reverse_bits(123456789)) gives 123456789', lambda: assert_equal(reverse_bits(reverse_bits(123456789)), 123456789))
test("No text")(lambda: assert_true(not calls("bin") and not calls("format") and not calls("str") and "[::-1]" not in source, "Work with the bits themselves."))
`
    },
    {
      id: 'bits-problems-4',
      title: '4. Points on the map',
      instructions: `<p>You want a random point in one of several rectangles <code>(left, bottom, right, top)</code> with whole numbers. Every <b>whole point</b> (edges included) must have the same chance. The rectangles do not touch each other. So a bigger rectangle must come more often. Write a class <code>Points(rects)</code> with <code>pick(dice)</code> that returns <code>(x, y)</code>. There can be 10,000 rectangles and very many calls: <code>pick</code> must take <code>O(log n)</code>.</p>`,
      starter: py`
import random

class Points:
    def __init__(self, rects):
        pass

    def pick(self, dice=random):
        pass
`,
      hint: 'Points in a rectangle: (right − left + 1) · (top − bottom + 1). Build prefix sums. Throw a number from 0 to total − 1, find the rectangle with bisect_right. The rest of the number gives the point: divmod by the width.',
      solution: py`
import random
from bisect import bisect_right

class Points:
    def __init__(self, rects):
        self.rects, self.before, total = rects, [], 0
        for left, bottom, right, top in rects:
            self.before.append(total)
            total += (right - left + 1) * (top - bottom + 1)
        self.total = total

    def pick(self, dice=random):
        n = dice.randint(0, self.total - 1)
        i = bisect_right(self.before, n) - 1
        left, bottom, right, _ = self.rects[i]
        y, x = divmod(n - self.before[i], right - left + 1)
        return left + x, bottom + y
`,
      tests: py`
import random
from collections import Counter
@test("Every point comes, and only these")
def _():
    p, r = Points([(0, 0, 1, 1), (5, 5, 5, 7)]), random.Random(1); c = Counter(p.pick(r) for _ in range(7000)); want = {(0, 0), (0, 1), (1, 0), (1, 1), (5, 5), (5, 6), (5, 7)}
    assert_equal(set(c), want); assert_true(all(850 < n < 1150 for n in c.values()), f"Not all points have the same chance: {dict(c)}")
@test("One single point")
def _(): assert_equal(Points([(3, 4, 3, 4)]).pick(), (3, 4))
@test("Many rectangles, many calls")
def _():
    p, r = Points([(i * 3, 0, i * 3 + 1, 1) for i in range(10000)]), random.Random(2)
    for _ in range(20000): x, y = p.pick(r); assert_true(x % 3 < 2 and 0 <= y <= 1)
`
    },
    {
      id: 'bits-problems-5',
      title: '5. The biggest xor',
      instructions: `<p>Write <code>biggest_xor(a)</code>: the biggest value of <code>x ^ y</code> for two numbers of the list (numbers below 2²⁰, up to 20,000 of them). All pairs would be 200 million.</p>
        <p>Decide the answer bit by bit, from the highest: can this bit be on? Keep only the beginnings of the numbers in a set.</p>`,
      starter: py`
def biggest_xor(a):
    pass

print(biggest_xor([3, 10, 5, 25, 2, 8]))
`,
      hint: 'best = 0. For each bit from 19 to 0: starts = {x >> bit for x in a}. want = best · 2 + 1. If there is an s with s ^ want in starts, then best = want, otherwise best = want − 1.',
      solution: py`
def biggest_xor(a):
    best = 0
    for bit in range(19, -1, -1):
        starts = {x >> bit for x in a}
        want = best * 2 + 1
        best = want if any(s ^ want in starts for s in starts) else want - 1
    return best

print(biggest_xor([3, 10, 5, 25, 2, 8]))
`,
      tests: py`
import random
@test("The example")
def _(): assert_equal(biggest_xor([3, 10, 5, 25, 2, 8]), 28)
@test("Small lists")
def _(): assert_equal([biggest_xor([7]), biggest_xor([4, 4]), biggest_xor([0, 1])], [0, 0, 1])
@test("Same as trying all pairs")
def _():
    r = random.Random(3)
    for _ in range(30): a = [r.randrange(1 << 20) for _ in range(20)]; assert_equal(biggest_xor(a), max(x ^ y for x in a for y in a))
@test("Quick for 20,000 numbers")
def _(): r = random.Random(4); assert_true(biggest_xor([r.randrange(1 << 20) for _ in range(20000)]) > 1_000_000)
`
    }
  ],
  quiz: [
    { q: 'What does <code>n &gt;&gt; 1</code> do?', options: ['It divides by 2 and rounds down', 'It takes 1 away', 'It doubles n'], answer: 0, explain: 'All bits move one place to the right.' },
    { q: 'You need all primes up to a million. What do you use?', options: ['A test up to the root for each number', 'The sieve', '<code>gcd</code> of all pairs'], answer: 1, explain: 'It crosses out multiples and needs hardly more than n steps.' },
    { q: 'The problem says "return the answer modulo 1,000,000,007". When do you take the remainder?', options: ['Only at the very end', 'Never', 'After every multiplication'], answer: 2, explain: 'The result is the same, and the numbers stay small and quick.' }
  ],
  project: {
    id: 'bits-problems-p',
    title: '6. Two keys, one lock',
    instructions: `<p>A lock opens after the smallest number of days <code>x &gt;= 0</code> with <code>x % a == r</code> and <code>x % b == s</code>. Write <code>lock(a, r, b, s)</code>: this <code>x</code>, or <code>-1</code> if there is none. <code>a</code> and <code>b</code> can be a billion, so you cannot try the days.</p>
      <p>Write <code>x = r + a · k</code>. Then <code>a · k</code> must have the remainder <code>s − r</code> on the clock with <code>b</code> places. Let <code>g = gcd(a, b)</code>. If <code>s − r</code> cannot be divided by <code>g</code>, there is no answer. Otherwise divide everything by <code>g</code>, and <code>pow(a // g, -1, b // g)</code> undoes "times a".</p>`,
    starter: py`
import math

def lock(a, r, b, s):
    pass

print(lock(3, 2, 5, 3))
`,
    hint: 'k = (s − r) // g · pow(a // g, −1, b // g) % (b // g). The answer is r + a · k. If r is smaller than a, this is already the smallest one.',
    solution: py`
import math

def lock(a, r, b, s):
    g = math.gcd(a, b)
    if (s - r) % g:
        return -1
    m = b // g
    k = (s - r) // g * pow(a // g, -1, m) % m
    return r + a * k

print(lock(3, 2, 5, 3))
`,
    tests: py`
@test("The example")
def _(): assert_equal(lock(3, 2, 5, 3), 8)
@test("With a common divisor")
def _(): assert_equal([lock(4, 1, 6, 3), lock(4, 1, 6, 2)], [9, -1])
@test("Same as trying all days")
def _():
    for a in range(1, 10):
        for b in range(1, 10):
            for r in range(a):
                for s in range(b): assert_equal(lock(a, r, b, s), next((x for x in range(a * b) if x % a == r and x % b == s), -1), f"lock({a}, {r}, {b}, {s})")
@test("Huge")
def _(): x = lock(999999937, 5, 998244353, 77); assert_equal([x % 999999937, x % 998244353], [5, 77])
`
  }
});
