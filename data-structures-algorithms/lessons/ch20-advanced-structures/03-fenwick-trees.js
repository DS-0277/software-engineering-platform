window.LESSONS.push({
  id: 'fenwick-trees',
  title: 'Fenwick Trees',
  summary: 'The same power for sums, in ten lines. The lowest bit shows the way.',
  sections: [
    {
      heading: 'A row of boxes with a secret',
      html: `
        <p>A <b>Fenwick tree</b> (also called binary indexed tree) does two things in <code>O(log n)</code>: add to one number, and give the sum of the first <code>i</code> numbers. It needs just one list, and much less code than a segment tree.</p>
        <p>The boxes count from 1. Box <code>i</code> holds the sum of the last <code>i &amp; -i</code> numbers up to <code>i</code>. This is the trick from Chapter 19: the value of the <b>lowest bit</b>.</p>
        <ul><li>Box 6 = <code>110</code>: the lowest bit is 2, so it holds the numbers 5 and 6.</li><li>Box 8 = <code>1000</code>: the lowest bit is 8, so it holds the numbers 1 to 8.</li><li>Box 7 = <code>111</code>: the lowest bit is 1, so it holds only number 7.</li></ul>
        <p>For the first 13 numbers (<code>1101</code>) you add the boxes <code>1101</code>, <code>1100</code> and <code>1000</code>: 13, 12 and 8. One box for each bit that is on.</p>`,
      examples: [
        { code: py`
class Fenwick:
    def __init__(self, n):
        self.box = [0] * (n + 1)              # box 0 is not used

    def add(self, i, x):                      # i counts from 1
        while i < len(self.box):
            self.box[i] += x
            i += i & -i                       # the next bigger box that contains i

    def first(self, i):                       # the sum of the numbers 1 to i
        total = 0
        while i:
            total += self.box[i]
            i -= i & -i                       # turn off the lowest bit
        return total

f = Fenwick(8)
for i, x in enumerate([5, 3, 8, 1, 9, 2, 7, 4], start=1):
    f.add(i, x)
print("first 6:", f.first(6), "   4 to 6:", f.first(6) - f.first(3))
print("boxes:", f.box[1:])
` }
      ]
    },
    {
      heading: 'Counting what is smaller',
      html: `
        <p>A Fenwick tree is great for <b>counting</b>. How many people before me are smaller than I am? Use the size as the place: <code>first(size − 1)</code> says how many smaller ones there were, then <code>add(size, 1)</code>. If the sizes are huge, replace them by their rank in the sorted order first.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add <code>O(log n)</code></li><li>Sum of the first i <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>n + 1 numbers</p></div><div style="--cc:#48691f"><b>Use it when</b><p>sums that change, counting smaller or bigger ones</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>smallest or biggest of a part: use a segment tree</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'fenwick-trees-1',
      title: 'Build it in one go',
      instructions: `<p>Adding <code>n</code> numbers one after the other costs <code>O(n log n)</code>. Write <code>build(numbers)</code> in <code>O(n)</code>: it returns the list of boxes (box 0 is 0). Each finished box gives its sum on to the <b>next</b> box <code>i + (i &amp; -i)</code>.</p>`,
      starter: py`
def build(numbers):
    pass

print(build([5, 3, 8, 1, 9, 2, 7, 4]))
`,
      hint: 'Begin with box = [0] + numbers. For i from 1: j = i + (i & -i). If j is still in the list, box[j] += box[i].',
      solution: py`
def build(numbers):
    box = [0, *numbers]
    for i in range(1, len(box)):
        j = i + (i & -i)
        if j < len(box):
            box[j] += box[i]
    return box

print(build([5, 3, 8, 1, 9, 2, 7, 4]))
`,
      tests: py`
test('build([5, 3, 8, 1, 9, 2, 7, 4]) gives [0, 5, 8, 8, 17, 9, 11, 7, 39]', lambda: assert_equal(build([5, 3, 8, 1, 9, 2, 7, 4]), [0, 5, 8, 8, 17, 9, 11, 7, 39]))
test('build([]) gives [0]', lambda: assert_equal(build([]), [0]))
test('build([1] * 16)[16] gives 16', lambda: assert_equal(build([1] * 16)[16], 16))
test('build([1] * 12)[12] gives 4', lambda: assert_equal(build([1] * 12)[12], 4))
`
    },
    {
      id: 'fenwick-trees-2',
      title: 'Smaller ones before me',
      instructions: `<p>Write <code>smaller_before(a)</code>: for each number, how many numbers <b>before</b> it are smaller? In <code>O(n log n)</code>. The numbers can be huge or negative.</p>`,
      starter: py`
def smaller_before(a):
    pass

print(smaller_before([30, 10, 20, 40, 20]))
`,
      hint: 'rank = place in sorted(set(a)), counting from 1. Then for each number: ask first(rank − 1), then add(rank, 1).',
      solution: py`
def smaller_before(a):
    rank = {x: i for i, x in enumerate(sorted(set(a)), start=1)}
    box, out = [0] * (len(rank) + 1), []
    for x in a:
        i, n = rank[x] - 1, 0
        while i:
            n += box[i]
            i -= i & -i
        out.append(n)
        i = rank[x]
        while i < len(box):
            box[i] += 1
            i += i & -i
    return out

print(smaller_before([30, 10, 20, 40, 20]))
`,
      tests: py`
test('smaller_before([30, 10, 20, 40, 20]) gives [0, 0, 1, 3, 1]', lambda: assert_equal(smaller_before([30, 10, 20, 40, 20]), [0, 0, 1, 3, 1]))
test('smaller_before([]) gives []', lambda: assert_equal(smaller_before([]), []))
test('smaller_before([-5, 10 ** 12, 0]) gives [0, 1, 1]', lambda: assert_equal(smaller_before([-5, 10 ** 12, 0]), [0, 1, 1]))
test('smaller_before(list(range(20000))) gives list(range(20000))', lambda: assert_equal(smaller_before(list(range(20000))), list(range(20000))))
`
    }
  ],
  quiz: [
    { q: 'Which numbers does box 12 (<code>1100</code>) hold?', options: ['1 to 12', '9 to 12', '11 and 12'], answer: 1, explain: 'The lowest bit is worth 4: the last four numbers.' },
    { q: 'Which boxes make the sum of the first 7 numbers?', options: ['7, 6 and 4', '1 to 7', '7 and 1'], answer: 0, explain: '111, 110, 100: turn off the lowest bit each time.' },
    { q: 'What can a Fenwick tree <b>not</b> do easily?', options: ['Sums of the first i', 'Changing one number', 'The smallest number of a part'], answer: 2, explain: 'You cannot subtract a minimum. Use a segment tree.' }
  ],
  project: {
    id: 'fenwick-trees-p',
    title: 'Sums on a map',
    instructions: `<p>Write <code>Map2D(rows, cols)</code>: a grid of zeros. <code>add(r, c, x)</code> adds <code>x</code> to one field, <code>total(r1, c1, r2, c2)</code> gives the sum of a rectangle, all edges included. Fields count from 0. Both in <code>O(log² n)</code>. It is a Fenwick tree of Fenwick trees: two loops, one inside the other. For the rectangle use four corners, as in Chapter 3.</p>`,
    starter: py`
class Map2D:
    def __init__(self, rows, cols):
        pass

    def add(self, r, c, x):
        pass

    def total(self, r1, c1, r2, c2):
        pass
`,
    hint: 'first(r, c) = sum of all fields above r and left of c. Then total = first(r2 + 1, c2 + 1) − first(r1, c2 + 1) − first(r2 + 1, c1) + first(r1, c1).',
    solution: py`
class Map2D:
    def __init__(self, rows, cols):
        self.box = [[0] * (cols + 1) for _ in range(rows + 1)]

    def add(self, r, c, x):
        i = r + 1
        while i < len(self.box):
            j = c + 1
            while j < len(self.box[0]):
                self.box[i][j] += x
                j += j & -j
            i += i & -i

    def first(self, r, c):
        total = 0
        while r:
            j = c
            while j:
                total += self.box[r][j]
                j -= j & -j
            r -= r & -r
        return total

    def total(self, r1, c1, r2, c2):
        return self.first(r2 + 1, c2 + 1) - self.first(r1, c2 + 1) - self.first(r2 + 1, c1) + self.first(r1, c1)
`,
    tests: py`
import random
@test("Small")
def _(): m = Map2D(3, 3); m.add(0, 0, 5); m.add(1, 1, 3); m.add(2, 2, 1); assert_equal([m.total(0, 0, 2, 2), m.total(1, 1, 1, 1), m.total(0, 1, 1, 2)], [9, 3, 3])
@test("Same as adding all fields")
def _():
    r = random.Random(9); m, g = Map2D(9, 13), [[0] * 13 for _ in range(9)]
    for _ in range(600):
        a, b, x = r.randrange(9), r.randrange(13), r.randint(-5, 9); m.add(a, b, x); g[a][b] += x
        c, d = r.randrange(a, 9), r.randrange(b, 13); assert_equal(m.total(a, b, c, d), sum(sum(row[b:d + 1]) for row in g[a:c + 1]))
@test("A big map")
def _():
    m = Map2D(500, 500)
    for i in range(500): m.add(i, i, 1)
    assert_equal([m.total(0, 0, 499, 499), m.total(100, 100, 199, 499)], [500, 100])
`
  }
});
