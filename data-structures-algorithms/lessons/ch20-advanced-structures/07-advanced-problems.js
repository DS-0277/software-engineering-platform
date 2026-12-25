window.LESSONS.push({
  id: 'advanced-problems',
  title: 'Problem Set: Advanced Structures',
  summary: 'Six problems from easy to hard. Choose the tool first.',
  sections: [
    {
      heading: 'Signs',
      html: `
        <p>Read what is asked, how often, and what changes in between. "Parts and changes" wants a tree. "A little memory" wants a card with stamps or a sketch. "How many at the same time" wants a line that sweeps.</p>`
    }
  ],
  exercises: [
    {
      id: 'advanced-problems-1',
      title: '1. The shared calendar',
      instructions: `<p><code>meetings</code> is a list of <code>(start, end)</code>. Write <code>rooms(meetings)</code>: how many rooms are needed so that no two meetings share a room at the same time? A room is free again exactly at <code>end</code>.</p>`,
      starter: py`
def rooms(meetings):
    pass
`,
      hint: '+1 at each start, −1 at each end. Sorted, −1 comes first at the same time.',
      solution: py`
def rooms(meetings):
    now = most = 0
    for _, change in sorted([(s, 1) for s, _ in meetings] + [(e, -1) for _, e in meetings]):
        now += change
        most = max(most, now)
    return most
`,
      tests: py`
test('rooms([(9, 12), (10, 11), (11, 14)]) gives 2', lambda: assert_equal(rooms([(9, 12), (10, 11), (11, 14)]), 2))
test('rooms([(0, 30), (5, 10), (15, 20)]) gives 2', lambda: assert_equal(rooms([(0, 30), (5, 10), (15, 20)]), 2))
test('rooms([(1, 2), (2, 3)]) gives 1', lambda: assert_equal(rooms([(1, 2), (2, 3)]), 1))
test('rooms([]) gives 0', lambda: assert_equal(rooms([]), 0))
`
    },
    {
      id: 'advanced-problems-2',
      title: '2. The browser history',
      instructions: `<p>Write the class <code>Recent(room)</code>: <code>visit(page)</code> notes a visit. <code>pages()</code> returns the last <code>room</code> <b>different</b> pages, the newest first.</p>`,
      starter: py`
class Recent:
    def __init__(self, room):
        pass

    def visit(self, page):
        pass

    def pages(self):
        pass
`,
      hint: 'A dictionary keeps the order. Take the page out, put it in again, and drop the oldest if there are too many.',
      solution: py`
class Recent:
    def __init__(self, room):
        self.room, self.seen = room, {}

    def visit(self, page):
        self.seen.pop(page, None)
        self.seen[page] = True
        if len(self.seen) > self.room:
            del self.seen[next(iter(self.seen))]

    def pages(self):
        return list(self.seen)[::-1]
`,
      tests: py`
@test("The newest first, each one once")
def _():
    r = Recent(3)
    for p in "abacad": r.visit(p)
    assert_equal(r.pages(), ["d", "a", "c"])
@test("Empty")
def _(): assert_equal(Recent(5).pages(), [])
@test("Many visits")
def _():
    r = Recent(1000)
    for i in range(50000): r.visit(i % 1500)
    assert_equal(r.pages()[:2], [499, 498]); assert_equal(len(r.pages()), 1000)
`
    },
    {
      id: 'advanced-problems-3',
      title: '3. Scores that change',
      instructions: `<p>Write the class <code>Scores(n)</code> for players 0 to <code>n − 1</code>, all with 0 points. <code>add(player, points)</code> and <code>group(first, last)</code>: the sum of the points of these players, both included. There are 50,000 players and thousands of calls.</p>`,
      starter: py`
class Scores:
    def __init__(self, n):
        pass

    def add(self, player, points):
        pass

    def group(self, first, last):
        pass
`,
      hint: 'This is a Fenwick tree. Player p sits at place p + 1.',
      solution: py`
class Scores:
    def __init__(self, n):
        self.box = [0] * (n + 1)

    def add(self, player, points):
        i = player + 1
        while i < len(self.box):
            self.box[i] += points
            i += i & -i

    def upto(self, i):
        total = 0
        while i:
            total += self.box[i]
            i -= i & -i
        return total

    def group(self, first, last):
        return self.upto(last + 1) - self.upto(first)
`,
      tests: py`
@test("Small")
def _(): s = Scores(5); s.add(0, 3); s.add(4, 2); s.add(2, 5); s.add(2, -1); assert_equal([s.group(0, 4), s.group(1, 2), s.group(3, 3), s.group(4, 4)], [9, 4, 0, 2])
@test("Many players and calls")
def _():
    s = Scores(50000)
    for i in range(4000): s.add(i * 12, 1); assert_equal(s.group(0, 49999), i + 1)
`
    },
    {
      id: 'advanced-problems-4',
      title: '4. Later and smaller',
      instructions: `<p>Write <code>later_smaller(a)</code>: for each number, how many numbers <b>after</b> it are smaller? In <code>O(n log n)</code>. (A merge sort can do it too, as you saw in Chapter 9.)</p>`,
      starter: py`
def later_smaller(a):
    pass

print(later_smaller([5, 2, 6, 1]))
`,
      hint: 'Go from right to left. Count with a Fenwick tree over the ranks.',
      solution: py`
def later_smaller(a):
    rank = {x: i for i, x in enumerate(sorted(set(a)), start=1)}
    box, out = [0] * (len(rank) + 1), []
    for x in reversed(a):
        i, n = rank[x] - 1, 0
        while i:
            n += box[i]
            i -= i & -i
        out.append(n)
        i = rank[x]
        while i < len(box):
            box[i] += 1
            i += i & -i
    return out[::-1]

print(later_smaller([5, 2, 6, 1]))
`,
      tests: py`
test('later_smaller([5, 2, 6, 1]) gives [2, 1, 1, 0]', lambda: assert_equal(later_smaller([5, 2, 6, 1]), [2, 1, 1, 0]))
test('later_smaller([-1, -1]) gives [0, 0]', lambda: assert_equal(later_smaller([-1, -1]), [0, 0]))
test('later_smaller([]) gives []', lambda: assert_equal(later_smaller([]), []))
test('later_smaller(list(range(20000, 0, -1)))[:3] gives [19999, 19998, 19997]', lambda: assert_equal(later_smaller(list(range(20000, 0, -1)))[:3], [19999, 19998, 19997]))
`
    },
    {
      id: 'advanced-problems-5',
      title: '5. The shortest fence',
      instructions: `<p>Trees stand at the points <code>trees</code>. A fence with straight pieces shall surround all of them. Write <code>fence_length(trees)</code>: the length of the shortest fence, rounded to 2 digits. For one tree it is 0. If all stand in one line, the fence goes there and back.</p>`,
      starter: py`
import math

def fence_length(trees):
    pass

print(fence_length([(0, 0), (4, 0), (4, 3), (0, 3), (2, 1)]))
`,
      hint: 'Compute the convex hull, then add up math.dist of neighbours, and from the last corner to the first.',
      solution: py`
import math

def fence_length(trees):
    points = sorted(set(trees))
    def half(points):
        posts = []
        for x, y in points:
            while len(posts) > 1 and (posts[-1][0] - posts[-2][0]) * (y - posts[-2][1]) - (posts[-1][1] - posts[-2][1]) * (x - posts[-2][0]) <= 0:
                posts.pop()
            posts.append((x, y))
        return posts[:-1]
    ring = half(points) + half(points[::-1])
    return round(sum(math.dist(a, b) for a, b in zip(ring, ring[1:] + ring[:1])), 2)

print(fence_length([(0, 0), (4, 0), (4, 3), (0, 3), (2, 1)]))
`,
      tests: py`
test('fence_length([(0, 0), (4, 0), (4, 3), (0, 3), (2, 1)]) gives 14.0', lambda: assert_equal(fence_length([(0, 0), (4, 0), (4, 3), (0, 3), (2, 1)]), 14.0))
test('fence_length([(5, 5)]) gives 0', lambda: assert_equal(fence_length([(5, 5)]), 0))
test('fence_length([(0, 0), (3, 4)]) gives 10.0', lambda: assert_equal(fence_length([(0, 0), (3, 4)]), 10.0))
test('fence_length([(0, 0), (1, 1), (2, 2), (3, 3)]) gives 8.49', lambda: assert_equal(fence_length([(0, 0), (1, 1), (2, 2), (3, 3)]), 8.49))
test('fence_length([(x, y) for x in range(100) for y in range(100)]) gives 396.0', lambda: assert_equal(fence_length([(x, y) for x in range(100) for y in range(100)]), 396.0))
`
    }
  ],
  quiz: [
    { q: 'You need the biggest number of any part, and numbers change. What do you use?', options: ['A Bloom filter', 'A segment tree', 'Prefix sums'], answer: 1, explain: 'It works for everything that can be joined from two halves.' },
    { q: 'A filter with 10 bits for each name makes a mistake for about 1 of 100 strangers. In which direction?', options: ['It says "probably known" for a stranger', 'It says "never seen" for a known name', 'In both directions'], answer: 0, explain: 'A "no" is always right.' },
    { q: 'What do you need for a sweep line?', options: ['A tree of all points', 'A hash function', 'Sorted events and a structure for what is open now'], answer: 2, explain: 'Often a counter, a heap or a sorted list.' }
  ],
  project: {
    id: 'advanced-problems-p',
    title: '6. The town clock of parcels',
    instructions: `<p>Parcels arrive and leave all day. Write the class <code>Weights()</code> with</p>
      <ul><li><code>arrive(w)</code>: a parcel with the weight <code>w</code> (1 to 100,000) comes in,</li><li><code>leave(w)</code>: one with this weight goes,</li><li><code>kth(k)</code>: the <code>k</code>-th lightest one that is there now, counting from 1.</li></ul>
      <p>All in <code>O(log W)</code> for the greatest weight W. For <code>kth</code>, do not use a binary search with sums. Walk <b>through the bits</b> of the Fenwick tree: start with the biggest power of two and jump forward while the sum stays below <code>k</code>.</p>`,
    starter: py`
class Weights:
    def __init__(self):
        pass

    def arrive(self, w):
        pass

    def leave(self, w):
        pass

    def kth(self, k):
        pass
`,
    hint: 'Use 2¹⁷ = 131,072 boxes. place = 0. For step in 2¹⁶, 2¹⁵, …, 1: if box[place + step] < k, then place += step and k −= box[place]. The answer is place + 1.',
    solution: py`
class Weights:
    SIZE = 1 << 17

    def __init__(self):
        self.box = [0] * (self.SIZE + 1)

    def change(self, i, x):
        while i <= self.SIZE:
            self.box[i] += x
            i += i & -i

    def arrive(self, w):
        self.change(w, 1)

    def leave(self, w):
        self.change(w, -1)

    def kth(self, k):
        place, step = 0, self.SIZE // 2
        while step:
            if self.box[place + step] < k:
                place += step
                k -= self.box[place]
            step //= 2
        return place + 1
`,
    tests: py`
import random, bisect
@test("Small")
def _():
    w = Weights()
    for x in (50, 10, 30, 10): w.arrive(x)
    a = [w.kth(k) for k in (1, 2, 3, 4)]; w.leave(10); assert_equal([a, w.kth(1), w.kth(2)], [[10, 10, 30, 50], 10, 30])
@test("Same as a sorted list")
def _():
    r, w, s = random.Random(7), Weights(), []
    for _ in range(3000):
        if s and r.random() < .4: x = r.choice(s); s.remove(x); w.leave(x)
        else: x = r.randint(1, 100000); bisect.insort(s, x); w.arrive(x)
        if s: k = r.randint(1, len(s)); assert_equal(w.kth(k), s[k - 1])
`
  }
});
