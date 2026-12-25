window.LESSONS.push({
  id: 'recursion-problems',
  title: 'Problem Set: Recursion',
  summary: 'Six problems from easy to hard. Find the base case first, then everything gets easier.',
  sections: [
    {
      heading: 'A recipe',
      html: `
        <ol><li>What is the smallest input, and its answer?</li><li>What is a slightly smaller problem?</li><li>If somebody gave you its answer, how would you make yours?</li></ol>`
    }
  ],
  exercises: [
    {
      id: 'recursion-problems-1',
      title: '1. Same from both sides',
      instructions: `<p>Write <code>is_palindrome(text)</code> with recursion. Only the letters as they are, no cleaning.</p>`,
      starter: py`
def is_palindrome(text):
    pass
`,
      hint: 'Texts with 0 or 1 letters are palindromes. Otherwise the outer letters must match, and the middle must be one too.',
      solution: py`
def is_palindrome(text):
    if len(text) < 2:
        return True
    return text[0] == text[-1] and is_palindrome(text[1:-1])
`,
      tests: py`
test('is_palindrome("level") gives True', lambda: assert_equal(is_palindrome("level"), True))
test('is_palindrome("town") gives False', lambda: assert_equal(is_palindrome("town"), False))
test('is_palindrome("") gives True', lambda: assert_equal(is_palindrome(""), True))
test('is_palindrome("ab") gives False', lambda: assert_equal(is_palindrome("ab"), False))
test('is_palindrome("abba") gives True', lambda: assert_equal(is_palindrome("abba"), True))
`
    },
    {
      id: 'recursion-problems-2',
      title: '2. Merge two chains',
      instructions: `<p>Two sorted lists. Write <code>merge(a, b)</code> with recursion: one sorted list. The lists are short.</p>`,
      starter: py`
def merge(a, b):
    pass
`,
      hint: 'If one is empty, the answer is the other. Otherwise take the smaller first item and merge the rest.',
      solution: py`
def merge(a, b):
    if not a or not b:
        return a + b
    if a[0] <= b[0]:
        return [a[0]] + merge(a[1:], b)
    return [b[0]] + merge(a, b[1:])
`,
      tests: py`
test('merge([1, 4], [2, 3, 9]) gives [1, 2, 3, 4, 9]', lambda: assert_equal(merge([1, 4], [2, 3, 9]), [1, 2, 3, 4, 9]))
test('merge([], [1]) gives [1]', lambda: assert_equal(merge([], [1]), [1]))
test('merge([], []) gives []', lambda: assert_equal(merge([], []), []))
test('merge([1, 1], [1]) gives [1, 1, 1]', lambda: assert_equal(merge([1, 1], [1]), [1, 1, 1]))
`
    },
    {
      id: 'recursion-problems-3',
      title: '3. Unpack the text',
      instructions: `<p><code>"3[ab]"</code> means <code>ababab</code>. The pieces can be nested: <code>"2[a2[b]]"</code> is <code>abbabb</code>. Write <code>unpack(text)</code>.</p>`,
      starter: py`
def unpack(text):
    pass
`,
      hint: 'Write a helper that reads from position i until a closing bracket or the end, and returns the text and the new position. At a number, read it, skip "[", and call the helper.',
      solution: py`
def unpack(text):
    def read(i):
        out, times = "", 0
        while i < len(text) and text[i] != "]":
            c = text[i]
            if c.isdigit():
                times = times * 10 + int(c)
            elif c == "[":
                inner, i = read(i + 1)
                out, times = out + inner * times, 0
            else:
                out += c
            i += 1
        return out, i

    return read(0)[0]
`,
      tests: py`
test('unpack("3[ab]") gives "ababab"', lambda: assert_equal(unpack("3[ab]"), "ababab"))
test('unpack("2[a2[b]]") gives "abbabb"', lambda: assert_equal(unpack("2[a2[b]]"), "abbabb"))
test('unpack("x10[y]z") gives "x" + "y" * 10 + "z"', lambda: assert_equal(unpack("x10[y]z"), "x" + "y" * 10 + "z"))
test('unpack("abc") gives "abc"', lambda: assert_equal(unpack("abc"), "abc"))
test('unpack("") gives ""', lambda: assert_equal(unpack(""), ""))
test('unpack("2[a]3[b]") gives "aabbb"', lambda: assert_equal(unpack("2[a]3[b]"), "aabbb"))
`
    },
    {
      id: 'recursion-problems-4',
      title: '4. How many differences?',
      instructions: `<p>Two nested lists. Write <code>differences(a, b)</code>: how many places differ? Two lists of the same length are compared place by place. Everything else counts as one difference if it is not equal.</p>`,
      starter: py`
def differences(a, b):
    pass
`,
      hint: 'Both lists with the same length: add up the differences of the pairs. Otherwise 0 if equal, else 1.',
      solution: py`
def differences(a, b):
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        return sum(differences(x, y) for x, y in zip(a, b))
    return 0 if a == b else 1
`,
      tests: py`
test('differences([1, [2, 3]], [1, [2, 4]]) gives 1', lambda: assert_equal(differences([1, [2, 3]], [1, [2, 4]]), 1))
test('differences([1, 2], [1, 2]) gives 0', lambda: assert_equal(differences([1, 2], [1, 2]), 0))
test('differences([1, [2, 3]], [5, [2]]) gives 2', lambda: assert_equal(differences([1, [2, 3]], [5, [2]]), 2))
test('differences(1, [1]) gives 1', lambda: assert_equal(differences(1, [1]), 1))
test('differences([[], [1]], [[], [2]]) gives 1', lambda: assert_equal(differences([[], [1]], [[], [2]]), 1))
`
    },
    {
      id: 'recursion-problems-5',
      title: '5. All bracket pairs',
      instructions: `<p>Write <code>brackets(n)</code>: all correct texts with <code>n</code> pairs of round brackets, sorted. For 2: <code>["(())", "()()"]</code>.</p>`,
      starter: py`
def brackets(n):
    pass
`,
      hint: 'Build the text letter by letter. You may open while fewer than n are open in total, and close while more are open than closed.',
      solution: py`
def brackets(n):
    found = []

    def grow(text, opened, closed):
        if closed == n:
            found.append(text)
            return
        if opened < n:
            grow(text + "(", opened + 1, closed)
        if closed < opened:
            grow(text + ")", opened, closed + 1)

    grow("", 0, 0)
    return found
`,
      tests: py`
test('brackets(1) gives ["()"]', lambda: assert_equal(brackets(1), ["()"]))
test('brackets(2) gives ["(())", "()()"]', lambda: assert_equal(brackets(2), ["(())", "()()"]))
test('brackets(3) gives ["((()))", "(()())", "(())()", "()(())", "()()()"]', lambda: assert_equal(brackets(3), ["((()))", "(()())", "(())()", "()(())", "()()()"]))
test('len(brackets(8)) gives 1430', lambda: assert_equal(len(brackets(8)), 1430))
`
    }
  ],
  quiz: [
    { q: 'A function on a list calls itself with <code>items[1:]</code>. What is the usual base case?', options: ['The empty list', 'A list with 10 items', 'There is none'], answer: 0, explain: 'The list gets one shorter each time, so it ends empty.' },
    { q: 'In the closest pair, why is the strip in the middle needed?', options: ['To sort the points', 'The closest pair can have one point in each half', 'To save memory'], answer: 1, explain: 'The two halves only know pairs on their own side.' },
    { q: '"All correct bracket texts with n pairs." Why is there no fast way?', options: ['Recursion is slow', 'The brackets must be sorted', 'The number of answers itself grows exponentially'], answer: 2, explain: 'You cannot write down more answers than you have time for.' }
  ],
  project: {
    id: 'recursion-problems-p',
    title: '6. The closest pair',
    instructions: `<p><code>points</code> is a list of at least two pairs <code>(x, y)</code>. Write <code>closest(points)</code>: the smallest distance between two points, in <code>O(n log n)</code> or <code>O(n log² n)</code>. 4,000 points must be quick. Split by x, solve both halves, and then look at the strip around the middle: sorted by y, each point needs to be compared only with the next 7.</p>`,
    starter: py`
from math import dist

def closest(points):
    pass
`,
    hint: 'Sort by x first. Up to 3 points: try all pairs. d = the smaller of both halves. The strip holds the points whose x is closer than d to the middle. Sort it by y, and compare each one with the next ones while their y differs by less than d.',
    solution: py`
from math import dist

def closest(points):
    points = sorted(points)

    def solve(p):
        if len(p) <= 3:
            return min(dist(a, b) for i, a in enumerate(p) for b in p[i + 1:])
        mid = len(p) // 2
        d = min(solve(p[:mid]) if mid > 1 else float("inf"), solve(p[mid:]))
        strip = sorted((q for q in p if abs(q[0] - p[mid][0]) < d), key=lambda q: q[1])
        for i, a in enumerate(strip):
            for b in strip[i + 1:i + 8]:
                if b[1] - a[1] >= d:
                    break
                d = min(d, dist(a, b))
        return d

    return solve(points)
`,
    tests: py`
import random
@test("Three points")
def _(): assert_close(closest([(0, 0), (3, 4), (10, 0)]), 5)
@test("The pair crosses the middle")
def _(): assert_close(closest([(0, 0), (4.9, 1), (5.1, 1), (10, 0), (0, 9), (10, 9)]), 0.2)
@test("Two points on the same place")
def _(): assert_close(closest([(1, 1), (5, 5), (1, 1), (9, 9)]), 0)
@test("Compared with the simple way")
def _():
    from math import dist
    r = random.Random(4)
    for _ in range(20):
        p = [(r.randrange(100), r.randrange(100)) for _ in range(25)]
        assert_close(closest(p), min(dist(a, b) for i, a in enumerate(p) for b in p[i + 1:]))
@test("4,000 points are quick")
def _():
    from time import perf_counter
    r = random.Random(5); p = [(r.random(), r.random()) for _ in range(4000)]
    s = perf_counter(); closest(p); assert_true(perf_counter() - s < 1.5, "All pairs are 8 million. Use the halves.")
`
  }
});
