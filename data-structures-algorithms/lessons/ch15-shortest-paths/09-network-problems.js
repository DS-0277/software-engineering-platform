window.LESSONS.push({
  id: 'network-problems',
  title: 'Problem Set: Paths and Networks',
  summary: 'Six problems from easy to hard. The names of the methods are not given.',
  sections: [
    {
      heading: 'Before you begin',
      html: `
        <ul><li>What is the cost of a way: a <b>sum</b>, a <b>count</b> or a <b>maximum</b>?</li><li>Is everything connected, and does it matter?</li><li>Are there extra rules? Then perhaps the <b>node</b> must hold more: not only where you are, but also what you have left.</li></ul>`
    }
  ],
  exercises: [
    {
      id: 'network-problems-1',
      title: '1. Neighbours in reach',
      instructions: `<p>Roads <code>(a, b, km)</code> in both directions. Write <code>in_reach(n, roads, limit)</code>: for each town 0 to <code>n − 1</code>, how many <b>other</b> towns are at most <code>limit</code> km away? Return the list.</p>`,
      starter: py`
def in_reach(n, roads, limit):
    pass
`,
      hint: 'You need the distance between all pairs, and n is small.',
      solution: py`
def in_reach(n, roads, limit):
    INF = float("inf")
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for a, b, km in roads:
        d[a][b] = d[b][a] = min(d[a][b], km)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return [sum(x <= limit for x in row) - 1 for row in d]
`,
      tests: py`
test('in_reach(4, [(0, 1, 3), (1, 2, 1), (1, 3, 4), (2, 3, 1)], 4) gives [2, 3, 3, 2]', lambda: assert_equal(in_reach(4, [(0, 1, 3), (1, 2, 1), (1, 3, 4), (2, 3, 1)], 4), [2, 3, 3, 2]))
test('in_reach(2, [], 9) gives [0, 0]', lambda: assert_equal(in_reach(2, [], 9), [0, 0]))
test('in_reach(3, [(0, 1, 2), (1, 2, 2), (0, 2, 9)], 4) gives [2, 2, 2]', lambda: assert_equal(in_reach(3, [(0, 1, 2), (1, 2, 2), (0, 2, 9)], 4), [2, 2, 2]))
`
    },
    {
      id: 'network-problems-2',
      title: '2. Broken cables',
      instructions: `<p>A network has computers 0 to <code>n − 1</code> and <code>cables</code> (pairs). You may unplug a cable and plug it in somewhere else. Write <code>moves_needed(n, cables)</code>: the fewest moves so that all are connected, or <code>-1</code>.</p>`,
      starter: py`
def moves_needed(n, cables):
    pass
`,
      hint: 'You need at least n − 1 cables. Each move can join two groups, so the answer is the number of groups minus 1.',
      solution: py`
def moves_needed(n, cables):
    if len(cables) < n - 1:
        return -1
    parent, groups = list(range(n)), n
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in cables:
        a, b = find(a), find(b)
        if a != b:
            parent[a] = b
            groups -= 1
    return groups - 1
`,
      tests: py`
test('moves_needed(4, [(0, 1), (0, 2), (1, 2)]) gives 1', lambda: assert_equal(moves_needed(4, [(0, 1), (0, 2), (1, 2)]), 1))
test('moves_needed(6, [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3)]) gives 2', lambda: assert_equal(moves_needed(6, [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3)]), 2))
test('moves_needed(6, [(0, 1), (0, 2), (0, 3), (1, 2)]) gives -1', lambda: assert_equal(moves_needed(6, [(0, 1), (0, 2), (0, 3), (1, 2)]), -1))
test('moves_needed(1, []) gives 0', lambda: assert_equal(moves_needed(1, []), 0))
`
    },
    {
      id: 'network-problems-3',
      title: '3. The safest way',
      instructions: `<p>Each road has a chance (0 to 1) that you get through. Write <code>safest(n, roads, start, goal)</code>: roads are <code>(a, b, chance)</code> in both directions. The chance of a way is the <b>product</b>. Return the best chance, or 0.</p>`,
      starter: py`
import heapq

def safest(n, roads, start, goal):
    pass
`,
      hint: 'Dijkstra with the biggest chance first: put the negative chance into the heap and multiply. A chance never grows when you multiply by at most 1.',
      solution: py`
import heapq

def safest(n, roads, start, goal):
    near = {i: [] for i in range(n)}
    for a, b, p in roads:
        near[a].append((b, p))
        near[b].append((a, p))
    done, heap = set(), [(-1.0, start)]
    while heap:
        p, a = heapq.heappop(heap)
        if a == goal:
            return -p
        if a in done:
            continue
        done.add(a)
        for b, q in near[a]:
            if b not in done:
                heapq.heappush(heap, (p * q, b))
    return 0
`,
      tests: py`
@test("Two good roads beat a bad one")
def _(): assert_close(safest(3, [(0, 1, 0.5), (1, 2, 0.5), (0, 2, 0.2)], 0, 2), 0.25)
@test("The direct road is better")
def _(): assert_close(safest(3, [(0, 1, 0.5), (1, 2, 0.5), (0, 2, 0.3)], 0, 2), 0.3)
@test("No way")
def _(): assert_equal(safest(3, [(0, 1, 0.5)], 0, 2), 0)
`
    },
    {
      id: 'network-problems-4',
      title: '4. Break some walls',
      instructions: `<p>In a grid, <code>#</code> is a wall. You may break at most <code>k</code> walls on your way from top left to bottom right. Write <code>with_breaks(grid, k)</code>: the fewest steps, or <code>-1</code>.</p>`,
      starter: py`
from collections import deque

def with_breaks(grid, k):
    pass
`,
      hint: 'A node is (row, column, breaks left). BFS over these.',
      solution: py`
from collections import deque

def with_breaks(grid, k):
    rows, cols = len(grid), len(grid[0])
    seen, queue = {(0, 0, k)}, deque([(0, 0, k, 0)])
    while queue:
        r, c, left, steps = queue.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return steps
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols:
                rest = left - (grid[y][x] == "#")
                if rest >= 0 and (y, x, rest) not in seen:
                    seen.add((y, x, rest))
                    queue.append((y, x, rest, steps + 1))
    return -1
`,
      tests: py`
test('with_breaks(["...", "##.", "...", ".##", "..."], 1) gives 6', lambda: assert_equal(with_breaks(["...", "##.", "...", ".##", "..."], 1), 6))
test('with_breaks(["...", "##.", "...", ".##", "..."], 0) gives 10', lambda: assert_equal(with_breaks(["...", "##.", "...", ".##", "..."], 0), 10))
test('with_breaks([".##", "###", "##."], 1) gives -1', lambda: assert_equal(with_breaks([".##", "###", "##."], 1), -1))
test('with_breaks(["."], 0) gives 0', lambda: assert_equal(with_breaks(["."], 0), 0))
`
    },
    {
      id: 'network-problems-5',
      title: '5. The most important cable',
      instructions: `<p>Cables are <code>(a, b, price)</code> between houses 0 to <code>n − 1</code>. Write <code>must_have(n, cables)</code>: the sorted list of the <b>indexes</b> of cables that are in <b>every</b> cheapest net. Leave one out: if the net becomes more expensive or impossible, it is one of them.</p>`,
      starter: py`
def must_have(n, cables):
    pass
`,
      hint: 'Write cost(skip) with Kruskal, sort the indexes once, and call it for each cable.',
      solution: py`
def must_have(n, cables):
    order = sorted(range(len(cables)), key=lambda i: cables[i][2])
    def cost(skip):
        parent, total, joined = list(range(n)), 0, 0
        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x
        for i in order:
            a, b, price = cables[i]
            a, b = find(a), find(b)
            if i != skip and a != b:
                parent[a] = b
                total, joined = total + price, joined + 1
        return total if joined == n - 1 else float("inf")
    best = cost(None)
    return [i for i in range(len(cables)) if cost(i) > best]
`,
      tests: py`
test('must_have(5, [(0, 1, 1), (1, 2, 1), (2, 3, 2), (0, 3, 2), (0, 4, 3), (3, 4, 3), (1, 4, 6)]) gives [0, 1]', lambda: assert_equal(must_have(5, [(0, 1, 1), (1, 2, 1), (2, 3, 2), (0, 3, 2), (0, 4, 3), (3, 4, 3), (1, 4, 6)]), [0, 1]))
test('must_have(4, [(0, 1, 1), (1, 2, 1), (2, 3, 1), (0, 3, 1)]) gives []', lambda: assert_equal(must_have(4, [(0, 1, 1), (1, 2, 1), (2, 3, 1), (0, 3, 1)]), []))
test('must_have(2, [(0, 1, 5)]) gives [0]', lambda: assert_equal(must_have(2, [(0, 1, 5)]), [0]))
`
    }
  ],
  quiz: [
    { q: 'The cost of a way is its <b>highest</b> toll, not the sum. Can Dijkstra still help?', options: ['Yes: the new value is max(value, toll), and it never gets smaller', 'No, only sums work', 'Only for trees'], answer: 0, explain: 'Dijkstra works for every rule in which a way never becomes better by getting longer.' },
    { q: '"At most 3 stops" changes a problem because', options: ['the graph gets smaller', 'the number of stops belongs to the situation too', 'BFS is then impossible'], answer: 1, explain: 'A node becomes (place, stops left).' },
    { q: 'New roads open one by one, and after each one you must say if A and B are connected. What do you use?', options: ['A new BFS after each road', 'Floyd-Warshall', 'Union-find'], answer: 2, explain: 'Groups only grow, and each question costs nearly nothing.' }
  ],
  project: {
    id: 'network-problems-p',
    title: '6. Rising water',
    instructions: `<p>A field has heights, all different, in a grid. At time <code>t</code> the water stands at height <code>t</code> everywhere, and you can swim between neighbours if <b>both</b> are at most <code>t</code> high. Swimming takes no time. Write <code>earliest(grid)</code>: the earliest time to get from top left to bottom right. There are at least three good ways: a heap, union-find, or binary search with a flood. Choose one, and make it quick for 60 × 60.</p>`,
    starter: py`
def earliest(grid):
    pass

print(earliest([[0, 2], [1, 3]]))
`,
    hint: 'Heap: the value of a way is the highest field on it. Always go on from the lowest value. The answer is the value of the last field.',
    solution: py`
import heapq

def earliest(grid):
    n = len(grid)
    seen, heap = {(0, 0)}, [(grid[0][0], 0, 0)]
    while heap:
        t, r, c = heapq.heappop(heap)
        if r == c == n - 1:
            return t
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < n and 0 <= x < n and (y, x) not in seen:
                seen.add((y, x))
                heapq.heappush(heap, (max(t, grid[y][x]), y, x))

print(earliest([[0, 2], [1, 3]]))
`,
    tests: py`
test('earliest([[0, 2], [1, 3]]) gives 3', lambda: assert_equal(earliest([[0, 2], [1, 3]]), 3))
test('earliest([[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6...', lambda: assert_equal(earliest([[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]), 16))
test('earliest([[7]]) gives 7', lambda: assert_equal(earliest([[7]]), 7))
test('earliest([[(r * 60 + c) * 7 % 3600 for c in range(60)] for r in range(60)]) gives 3593', lambda: assert_equal(earliest([[(r * 60 + c) * 7 % 3600 for c in range(60)] for r in range(60)]), 3593))
`
  }
});
