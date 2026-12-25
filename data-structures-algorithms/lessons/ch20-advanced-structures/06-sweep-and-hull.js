window.LESSONS.push({
  id: 'sweep-and-hull',
  title: 'Sweep Lines and Convex Hulls',
  summary: 'Move a line across the map, or pull a fence tight round the town.',
  sections: [
    {
      heading: 'The sweep line',
      html: `
        <p>Many shapes lie on a map. Comparing each with each is <code>O(n²)</code>. Instead, move a <b>line</b> from left to right, and stop only where something <b>happens</b>: a shape begins or ends. Between two stops nothing changes.</p>
        <p>You need two things: a <b>sorted list of events</b>, and a structure for everything that the line touches <b>now</b>.</p>`,
      examples: [
        { code: py`
def most_at_once(visits):                    # (from, to): how many guests at the same time?
    events = []
    for start, end in visits:
        events += [(start, 1), (end, -1)]
    here = most = 0
    for _, change in sorted(events):         # at the same time: -1 comes before 1
        here += change
        most = max(most, here)
    return most

print(most_at_once([(9, 12), (10, 11), (11, 14), (10, 13)]))
` }
      ]
    },
    {
      heading: 'Left turn or right turn?',
      html: `
        <p>You walk from <code>a</code> to <code>b</code> and then to <code>c</code>. Do you turn left or right? One small formula knows it, the <b>cross product</b>:</p>
        <p><code>(b.x − a.x) · (c.y − a.y) − (b.y − a.y) · (c.x − a.x)</code></p>
        <ul><li>bigger than 0: left turn</li><li>smaller than 0: right turn</li><li>0: straight on</li></ul>
        <p>No angles, no roots, no rounding. Most of geometry in programs is built on it.</p>`
    },
    {
      heading: 'The fence round the town',
      html: `
        <p>A rubber band around all houses pulls itself tight. This shape is the <b>convex hull</b>. Andrew's method finds it:</p>
        <ol><li>Sort the points from left to right.</li><li>Walk along them and keep a stack of fence posts. When the last three make a turn <b>to the wrong side</b>, the middle post is not needed. Take it out.</li><li>This gives the lower half. Do the same from right to left for the upper half.</li></ol>
        <p>Each point is put on the stack once and taken off at most once. So after sorting it is only <code>O(n)</code>.</p>`,
      examples: [
        { code: py`
def turn(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def fence(points):
    points = sorted(set(points))
    if len(points) < 3:
        return points
    def half(points):
        posts = []
        for p in points:
            while len(posts) > 1 and turn(posts[-2], posts[-1], p) <= 0:
                posts.pop()                         # not a left turn: not needed
            posts.append(p)
        return posts[:-1]                           # the last one begins the other half
    return half(points) + half(points[::-1])

print(fence([(0, 0), (4, 0), (2, 1), (4, 4), (0, 4), (2, 3), (3, 2)]))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Sweep <code>O(n log n)</code></li><li>Hull <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>intervals, rectangles, "how many at once?", outer border</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>few shapes: comparing all pairs is simpler</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'sweep-and-hull-1',
      title: 'Is it inside?',
      instructions: `<p><code>corners</code> are the corners of a convex shape, counterclockwise. Write <code>inside(corners, p)</code>: is the point inside or on the edge? Walk round the shape: the point must never be on the <b>right</b> side.</p>`,
      starter: py`
def inside(corners, p):
    pass
`,
      hint: 'For each edge (a, b): the turn a, b, p must be >= 0.',
      solution: py`
def inside(corners, p):
    for a, b in zip(corners, corners[1:] + corners[:1]):
        if (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) < 0:
            return False
    return True
`,
      tests: py`
test('inside([(0, 0), (4, 0), (4, 4), (0, 4)], (2, 2)) gives True', lambda: assert_equal(inside([(0, 0), (4, 0), (4, 4), (0, 4)], (2, 2)), True))
test('inside([(0, 0), (4, 0), (4, 4), (0, 4)], (5, 2)) gives False', lambda: assert_equal(inside([(0, 0), (4, 0), (4, 4), (0, 4)], (5, 2)), False))
test('inside([(0, 0), (4, 0), (4, 4), (0, 4)], (4, 1)) gives True', lambda: assert_equal(inside([(0, 0), (4, 0), (4, 4), (0, 4)], (4, 1)), True))
test('inside([(0, 0), (6, 0), (0, 6)], (4, 4)) gives False', lambda: assert_equal(inside([(0, 0), (6, 0), (0, 6)], (4, 4)), False))
`
    },
    {
      id: 'sweep-and-hull-2',
      title: 'Paint on the floor',
      instructions: `<p>Someone painted rectangles <code>(x1, y1, x2, y2)</code> on the floor. Some overlap. Write <code>painted(rects)</code>: the area that is covered, each part counted once. Up to 200 rectangles, with whole numbers of any size. Sweep over x: between two neighbouring x values the picture does not change, so there you only add up the covered length in y.</p>`,
      starter: py`
def painted(rects):
    pass

print(painted([(0, 0, 4, 4), (2, 2, 6, 6)]))
`,
      hint: 'xs = all x values, sorted. For each strip from x1 to x2: take the rectangles that cover it, sort their y intervals and add up the covered length. Then times the width of the strip.',
      solution: py`
def painted(rects):
    xs = sorted({x for r in rects for x in (r[0], r[2])})
    rects = sorted(rects, key=lambda r: r[1])
    area = 0
    for left, right in zip(xs, xs[1:]):
        covered, top = 0, float("-inf")
        for x1, y1, x2, y2 in rects:
            if x1 <= left and right <= x2 and y2 > top:
                covered += y2 - max(y1, top)
                top = y2
        area += covered * (right - left)
    return area

print(painted([(0, 0, 4, 4), (2, 2, 6, 6)]))
`,
      tests: py`
test('painted([(0, 0, 4, 4), (2, 2, 6, 6)]) gives 28', lambda: assert_equal(painted([(0, 0, 4, 4), (2, 2, 6, 6)]), 28))
test('painted([(0, 0, 1, 1)]) gives 1', lambda: assert_equal(painted([(0, 0, 1, 1)]), 1))
test('painted([(0, 0, 9, 9), (2, 2, 3, 3)]) gives 81', lambda: assert_equal(painted([(0, 0, 9, 9), (2, 2, 3, 3)]), 81))
test('painted([]) gives 0', lambda: assert_equal(painted([]), 0))
test('painted([(0, 0, 10 ** 9, 10 ** 9), (0, 0, 10 ** 9, 10 ** 9)]) gives 10 ** 18', lambda: assert_equal(painted([(0, 0, 10 ** 9, 10 ** 9), (0, 0, 10 ** 9, 10 ** 9)]), 10 ** 18))
test('painted([(i, 0, i + 2, 1) for i in range(200)]) gives 201', lambda: assert_equal(painted([(i, 0, i + 2, 1) for i in range(200)]), 201))
`
    }
  ],
  quiz: [
    { q: 'Where does a sweep line stop?', options: ['At every number', 'Where something begins or ends', 'Only at the end'], answer: 1, explain: 'Between two events nothing changes.' },
    { q: 'The cross product of a, b, c is 0. What does that mean?', options: ['a and b are the same', 'A left turn', 'The three points lie on one line'], answer: 2, explain: 'No turn at all.' },
    { q: 'Why is a post taken out again?', options: ['The new point makes it bend inwards', 'The stack is full', 'It was there twice'], answer: 0, explain: 'A tight rubber band has only turns to one side.' }
  ],
  project: {
    id: 'sweep-and-hull-p',
    title: 'The skyline',
    instructions: `<p>Buildings stand side by side and in front of each other: <code>(left, right, height)</code>. From far away you see only the outline. Write <code>skyline(buildings)</code>: a list of <code>(x, height)</code> for each place where the height of the outline changes, from left to right. At the end the height is 0. Up to 10,000 buildings.</p>
      <p>Sweep from left to right. Keep the heights of the buildings that you are in now in a heap. Throw away finished buildings only when they reach the top.</p>`,
    starter: py`
import heapq

def skyline(buildings):
    pass

print(skyline([(2, 9, 10), (3, 7, 15), (5, 12, 12)]))
`,
    hint: 'Events: all left and right edges, sorted. At each x: push all buildings that begin here as (−height, right). While the top of the heap ends at or before x, pop it. If the height is not the same as before, write it down.',
    solution: py`
import heapq

def skyline(buildings):
    buildings = sorted(buildings)
    out, now, i = [], [], 0
    for x in sorted({e for left, right, _ in buildings for e in (left, right)}):
        while i < len(buildings) and buildings[i][0] == x:
            heapq.heappush(now, (-buildings[i][2], buildings[i][1]))
            i += 1
        while now and now[0][1] <= x:
            heapq.heappop(now)
        height = -now[0][0] if now else 0
        if not out or out[-1][1] != height:
            out.append((x, height))
    return out

print(skyline([(2, 9, 10), (3, 7, 15), (5, 12, 12)]))
`,
    tests: py`
import random
@test("Three buildings")
def _(): assert_equal(skyline([(2, 9, 10), (3, 7, 15), (5, 12, 12)]), [(2, 10), (3, 15), (7, 12), (12, 0)])
@test("Side by side")
def _(): assert_equal([skyline([(0, 2, 3), (2, 5, 3)]), skyline([]), skyline([(0, 1, 5), (3, 4, 5)])], [[(0, 3), (5, 0)], [], [(0, 5), (1, 0), (3, 5), (4, 0)]])
@test("Same as looking at every metre")
def _():
    r = random.Random(5)
    for _ in range(60):
        b = []
        for _ in range(6): l = r.randrange(20); b.append((l, l + r.randint(1, 8), r.randint(1, 9)))
        h = [max((z for l, q, z in b if l <= x < q), default=0) for x in range(30)]; assert_equal(skyline(b), [(x, h[x]) for x in range(30) if h[x] != (h[x - 1] if x else 0)])
@test("Many buildings")
def _(): assert_equal(len(skyline([(i, i + 10, i + 1) for i in range(10000)])), 10001)
`
  }
});
