window.LESSONS.push({
  id: 'segment-trees',
  title: 'Segment Trees',
  summary: 'The sum of any part, although the numbers keep changing.',
  sections: [
    {
      heading: 'The gap that prefix sums leave',
      html: `
        <p>Prefix sums (Chapter 3) give the sum of any part in <code>O(1)</code>. But when <b>one</b> number changes, all sums behind it are wrong, and you must build them again: <code>O(n)</code>.</p>
        <p>A <b>segment tree</b> makes a deal: a question costs <code>O(log n)</code>, and a change also costs only <code>O(log n)</code>.</p>`
    },
    {
      heading: 'A tournament of sums',
      html: `
        <p>Put the numbers at the bottom. Each node above holds the sum of its two children. The root holds the sum of everything.</p>
        <ul><li><b>Change</b> a number: only the nodes on the way up change.</li><li><b>Ask</b> for a part: collect a few complete nodes that cover it exactly.</li></ul>
        <p>As in a heap, no links are needed: the children of node <code>i</code> are <code>2i</code> and <code>2i + 1</code>.</p>`,
      examples: [
        { code: py`
class SegmentTree:
    def __init__(self, numbers):
        self.n = len(numbers)
        self.tree = [0] * self.n + list(numbers)          # the numbers are the second half
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]

    def change(self, i, value):
        i += self.n
        self.tree[i] = value
        while i > 1:
            i //= 2
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]

    def total(self, start, end):                          # end is not included
        result, lo, hi = 0, start + self.n, end + self.n
        while lo < hi:
            if lo % 2:                                    # a right child: take it, step in
                result += self.tree[lo]
                lo += 1
            if hi % 2:
                hi -= 1
                result += self.tree[hi]
            lo, hi = lo // 2, hi // 2
        return result

st = SegmentTree([5, 3, 8, 1, 9, 2, 7, 4])
print(st.total(2, 6))
st.change(3, 11)
print(st.total(2, 6), st.total(0, 8))
` }
      ]
    },
    {
      heading: 'Not only sums',
      html: `
        <p>The tree works for everything that can be <b>joined</b> from two parts: smallest, biggest, greatest common divisor, product. Only the joining line changes. That is why it is so popular.</p>`
    },
    {
      heading: 'Lazy: change a whole part at once',
      html: `
        <p>"Add 10 to all prices from place 1000 to 90,000." Changing each one is slow. With a <b>lazy</b> tree you write a note at a few big nodes: "everything below me gets + 10". The note moves down only when somebody asks below. So a change of a whole part also costs <code>O(log n)</code>.</p>
        <p>Here the note stays where it is, and each question counts it on its way down. That is a simple form of the same idea.</p>`,
      examples: [
        { code: py`
class LazyTree:
    def __init__(self, n):
        self.n = n
        self.total = [0] * (4 * n)
        self.note = [0] * (4 * n)                        # "each number below gets this much more"

    def add(self, a, b, x, node=1, lo=0, hi=None):       # add x to all from a to b - 1
        hi = self.n if hi is None else hi
        if b <= lo or hi <= a:
            return                                       # outside
        if a <= lo and hi <= b:                          # completely inside: leave a note
            self.total[node] += x * (hi - lo)
            self.note[node] += x
            return
        mid = (lo + hi) // 2
        self.add(a, b, x, 2 * node, lo, mid)
        self.add(a, b, x, 2 * node + 1, mid, hi)
        self.total[node] = self.total[2 * node] + self.total[2 * node + 1] + self.note[node] * (hi - lo)

    def ask(self, a, b, node=1, lo=0, hi=None):
        hi = self.n if hi is None else hi
        if b <= lo or hi <= a:
            return 0
        if a <= lo and hi <= b:
            return self.total[node]
        mid = (lo + hi) // 2
        inside = min(b, hi) - max(a, lo)
        return self.ask(a, b, 2 * node, lo, mid) + self.ask(a, b, 2 * node + 1, mid, hi) + self.note[node] * inside

t = LazyTree(1000)
t.add(100, 900, 10)
t.add(0, 200, 5)
print(t.ask(0, 1000), t.ask(150, 152))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Build <code>O(n)</code></li><li>Ask <code>O(log n)</code></li><li>Change <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>questions about parts, and changes in between</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>nothing changes: prefix sums are quicker</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'segment-trees-1',
      title: 'The smallest in a part',
      instructions: `<p>Write the class <code>MinTree(numbers)</code> with <code>change(i, value)</code> and <code>smallest(start, end)</code> (end not included, never empty).</p>`,
      starter: py`
class MinTree:
    def __init__(self, numbers):
        pass

    def change(self, i, value):
        pass

    def smallest(self, start, end):
        pass
`,
      hint: 'Take the SegmentTree and replace + by min. The empty result is infinity, not 0.',
      solution: py`
class MinTree:
    def __init__(self, numbers):
        self.n = len(numbers)
        self.tree = [0] * self.n + list(numbers)
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = min(self.tree[2 * i], self.tree[2 * i + 1])

    def change(self, i, value):
        i += self.n
        self.tree[i] = value
        while i > 1:
            i //= 2
            self.tree[i] = min(self.tree[2 * i], self.tree[2 * i + 1])

    def smallest(self, start, end):
        best, lo, hi = float("inf"), start + self.n, end + self.n
        while lo < hi:
            if lo % 2:
                best = min(best, self.tree[lo])
                lo += 1
            if hi % 2:
                hi -= 1
                best = min(best, self.tree[hi])
            lo, hi = lo // 2, hi // 2
        return best
`,
      tests: py`
import random
@test("Small")
def _(): t = MinTree([5, 3, 8, 1, 9]); a = [t.smallest(0, 3), t.smallest(2, 5), t.smallest(4, 5)]; t.change(3, 20); assert_equal([a, t.smallest(2, 5)], [[3, 1, 9], 8])
@test("Many questions and changes")
def _():
    r = random.Random(2); a = [r.randrange(1000) for _ in range(300)]; t = MinTree(a)
    for _ in range(500):
        i, x = r.randrange(300), r.randrange(1000); a[i] = x; t.change(i, x); s = r.randrange(300); e = r.randrange(s + 1, 301); assert_equal(t.smallest(s, e), min(a[s:e]))
@test("Quick")
def _():
    n = 50000; t = MinTree(list(range(n)))
    for i in range(3000): t.change(i, n); assert_equal(t.smallest(0, n), i + 1)
`
    },
    {
      id: 'segment-trees-2',
      title: 'Which node is it?',
      instructions: `<p>In the array form with <code>n</code> numbers, number <code>i</code> sits at place <code>i + n</code>. Write <code>touched(n, i)</code>: the list of places that change when number <code>i</code> changes, from the bottom to the root (place 1).</p>`,
      starter: py`
def touched(n, i):
    pass

print(touched(8, 3))
`,
      hint: 'Start at i + n, halve until you reach 1.',
      solution: py`
def touched(n, i):
    place, places = i + n, []
    while place >= 1:
        places.append(place)
        place //= 2
    return places

print(touched(8, 3))
`,
      tests: py`
test('touched(8, 3) gives [11, 5, 2, 1]', lambda: assert_equal(touched(8, 3), [11, 5, 2, 1]))
test('touched(1, 0) gives [1]', lambda: assert_equal(touched(1, 0), [1]))
test('len(touched(1_000_000, 5)) gives 20', lambda: assert_equal(len(touched(1_000_000, 5)), 20))
`
    }
  ],
  quiz: [
    { q: '1,000,000 numbers. One changes. How many nodes must be corrected?', options: ['1,000,000', '1', 'About 20'], answer: 2, explain: 'Only the way from the leaf to the root.' },
    { q: 'Nothing ever changes, and you want sums of parts. What is best?', options: ['Prefix sums', 'A segment tree', 'A heap'], answer: 0, explain: 'O(1) for each question.' },
    { q: 'What is a lazy note?', options: ['A comment in the code', 'A change that is written at a big node and not yet carried down', 'A mistake'], answer: 1, explain: 'So a change of a whole part needs only a few steps.' }
  ],
  project: {
    id: 'segment-trees-p',
    title: 'Seats in a row',
    instructions: `<p>A cinema row has <code>n</code> seats, all free. Groups want to sit together. Write the class <code>Row(n)</code>:</p>
      <ul><li><code>book(k)</code>: finds the <b>leftmost</b> <code>k</code> free seats next to each other, books them and returns the first seat number, or <code>-1</code>.</li><li><code>free(start, k)</code>: these seats are free again.</li></ul>
      <p><code>n</code> can be 20,000, with thousands of calls. Each node stores three numbers: free seats at its <b>left edge</b>, at its <b>right edge</b>, and the <b>longest</b> free run inside. How are two children joined?</p>`,
    starter: py`
class Row:
    def __init__(self, n):
        pass

    def book(self, k):
        pass

    def free(self, start, k):
        pass
`,
    hint: 'Make n a power of two and mark the extra seats as taken. Joining: left = L.left, or L.size + R.left if L is all free. best = max(L.best, R.best, L.right + R.left). To find the place, walk down from the root: left child, then the middle, then right child. Setting a whole part: notes that are pushed down.',
    solution: py`
class Row:
    def __init__(self, n):
        self.n = n
        self.left, self.right, self.best = [0] * (4 * n), [0] * (4 * n), [0] * (4 * n)
        self.note = [None] * (4 * n)
        self.put(1, n, True)

    def put(self, node, size, free):
        self.left[node] = self.right[node] = self.best[node] = size if free else 0
        self.note[node] = free

    def push(self, node, a, b):
        if self.note[node] is not None:
            self.put(2 * node, a, self.note[node])
            self.put(2 * node + 1, b, self.note[node])
            self.note[node] = None

    def fill(self, start, end, free, node=1, lo=0, hi=None):
        hi = self.n if hi is None else hi
        if end <= lo or hi <= start:
            return
        if start <= lo and hi <= end:
            self.put(node, hi - lo, free)
            return
        mid = (lo + hi) // 2
        a, b, l, r = mid - lo, hi - mid, 2 * node, 2 * node + 1
        self.push(node, a, b)
        self.fill(start, end, free, l, lo, mid)
        self.fill(start, end, free, r, mid, hi)
        self.left[node] = a + self.left[r] if self.left[l] == a else self.left[l]
        self.right[node] = b + self.right[l] if self.right[r] == b else self.right[r]
        self.best[node] = max(self.best[l], self.best[r], self.right[l] + self.left[r])

    def book(self, k):
        if self.best[1] < k:
            return -1
        node, lo, hi = 1, 0, self.n
        while hi - lo > 1:
            mid = (lo + hi) // 2
            self.push(node, mid - lo, hi - mid)
            if self.best[2 * node] >= k:
                node, hi = 2 * node, mid
            elif self.right[2 * node] + self.left[2 * node + 1] >= k:
                lo = mid - self.right[2 * node]
                break
            else:
                node, lo = 2 * node + 1, mid
        self.fill(lo, lo + k, False)
        return lo

    def free(self, start, k):
        self.fill(start, start + k, True)
`,
    tests: py`
import random
@test("Groups come and go")
def _():
    r = Row(10); a = [r.book(3), r.book(3), r.book(3), r.book(3)]; r.free(3, 3); b = [r.book(2), r.book(2), r.book(1)]; assert_equal([a, b], [[0, 3, 6, -1], [3, -1, 5]])
@test("One seat")
def _(): r = Row(1); a = [r.book(1), r.book(1)]; r.free(0, 1); assert_equal([a, r.book(1)], [[0, -1], 0])
@test("Same as looking at every seat")
def _():
    d, r, s = random.Random(3), Row(23), "." * 23
    for _ in range(1500):
        k = d.randint(1, 5)
        if d.random() < .6:
            i = s.find("." * k); assert_equal(r.book(k), i)
            if i >= 0: s = s[:i] + "#" * k + s[i + k:]
        else:
            i = d.randrange(24 - k); r.free(i, k); s = s[:i] + "." * k + s[i + k:]
@test("A long row")
def _():
    r = Row(20000)
    for i in range(1500): assert_equal(r.book(7), i * 7)
`
  }
});
