window.LESSONS.push({
  id: 'a-star',
  title: 'A*: Search Towards the Goal',
  summary: 'Dijkstra looks in all directions. A driver with a compass does not.',
  sections: [
    {
      heading: 'Wasted looks',
      html: `
        <p>You drive from the west side to the east side of town. Dijkstra also looks at every street in the far west, because they are near the start. But you know roughly where the goal is.</p>`
    },
    {
      heading: 'Add an estimate',
      html: `
        <p>Dijkstra takes the place with the smallest <code>g</code>: the cost <b>from the start</b>. A* (say "A star") takes the smallest <code>f = g + h</code>, where <code>h</code> is an <b>estimate of the rest</b> to the goal. For a map, this can be the straight line to the goal.</p>
        <p>If <code>h</code> is never bigger than the real rest, A* still finds a shortest way. With <code>h = 0</code> everywhere, A* is the same as Dijkstra.</p>
        <p>The first number is the length of the way: the same for both. The second one is how many fields were looked at.</p>`,
      examples: [
        { code: py`
import heapq

def a_star(grid, start, goal, estimate):
    best, heap, looked_at = {start: 0}, [(estimate(start, goal), 0, start)], 0
    done = set()
    while heap:
        f, g, (r, c) = heapq.heappop(heap)
        if (r, c) in done:
            continue
        done.add((r, c))
        looked_at += 1
        if (r, c) == goal:
            return g, looked_at
        for p in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= p[0] < len(grid) and 0 <= p[1] < len(grid[0]) and grid[p[0]][p[1]] != "#":
                if g + 1 < best.get(p, float("inf")):
                    best[p] = g + 1
                    heapq.heappush(heap, (g + 1 + estimate(p, goal), g + 1, p))
    return None, looked_at

def nothing(a, b): return 0
def blocks(a, b): return abs(a[0] - b[0]) + abs(a[1] - b[1])

grid = ["." * 21] * 21
print("Dijkstra:", a_star(grid, (10, 5), (10, 15), nothing))
print("A*:      ", a_star(grid, (10, 5), (10, 15), blocks))
` }
      ]
    },
    {
      heading: 'A good estimate',
      html: `
        <ul><li>Four directions on a grid: <code>|rows| + |columns|</code>, the city block distance.</li><li>Any direction on a map: the straight line.</li><li>Puzzles: the number of pieces that are not yet at their place.</li></ul>
        <p>An estimate that is <b>too big</b> makes the search quicker, but the way can be a detour. Games sometimes accept that.</p>
        <p>An estimate can also be never too big and still be uneven: it can jump by more than one step costs. The code above looks at each place only once, so its estimate should also be even (<b>consistent</b>): from one place to the next, <code>h</code> must never fall by more than the road costs. The estimates in the list above are all fine.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>In a good case far fewer looks than Dijkstra</li><li>Worst case the same as Dijkstra</li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(places looked at)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>one start, one goal, and you can estimate the rest</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the distances to all places</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'a-star-1',
      title: 'A fair estimate',
      instructions: `<p>Write <code>fair(estimates, real)</code>: two dictionaries place to number. Is the estimate never bigger than the real rest?</p>`,
      starter: py`
def fair(estimates, real):
    pass
`,
      hint: 'Compare each place.',
      solution: py`
def fair(estimates, real):
    return all(estimates[p] <= real[p] for p in estimates)
`,
      tests: py`
test('fair({"A": 3, "B": 0}, {"A": 5, "B": 0}) gives True', lambda: assert_equal(fair({"A": 3, "B": 0}, {"A": 5, "B": 0}), True))
test('fair({"A": 6, "B": 0}, {"A": 5, "B": 0}) gives False', lambda: assert_equal(fair({"A": 6, "B": 0}, {"A": 5, "B": 0}), False))
test('fair({}, {}) gives True', lambda: assert_equal(fair({}, {}), True))
`
    },
    {
      id: 'a-star-2',
      title: 'Also over the corners',
      instructions: `<p>Now a van can move in 8 directions, and each move costs 1. Write <code>king_steps(a, b)</code>: the best estimate for this, that is the real number of moves on an empty field, for <code>a</code> and <code>b</code> as <code>(row, column)</code>.</p>`,
      starter: py`
def king_steps(a, b):
    pass
`,
      hint: 'A diagonal move changes both numbers at once. So only the bigger difference counts.',
      solution: py`
def king_steps(a, b):
    return max(abs(a[0] - b[0]), abs(a[1] - b[1]))
`,
      tests: py`
test('king_steps((0, 0), (3, 3)) gives 3', lambda: assert_equal(king_steps((0, 0), (3, 3)), 3))
test('king_steps((0, 0), (2, 5)) gives 5', lambda: assert_equal(king_steps((0, 0), (2, 5)), 5))
test('king_steps((4, 4), (4, 4)) gives 0', lambda: assert_equal(king_steps((4, 4), (4, 4)), 0))
test('king_steps((5, 1), (0, 0)) gives 5', lambda: assert_equal(king_steps((5, 1), (0, 0)), 5))
`
    }
  ],
  quiz: [
    { q: 'What does A* take next from the heap?', options: ['The place nearest to the start', 'The place nearest to the goal', 'The place with the smallest cost so far plus estimated rest'], answer: 2, explain: 'f = g + h.' },
    { q: 'When is the way that A* finds surely a shortest one?', options: ['When the estimate is never bigger than the real rest', 'Always', 'When the estimate is as big as possible'], answer: 0, explain: 'An estimate that is too big can hide the best way.' },
    { q: 'What is A* with an estimate of 0?', options: ['Broken', 'Dijkstra', 'DFS'], answer: 1, explain: 'Then only the cost so far counts.' }
  ],
  project: {
    id: 'a-star-p',
    title: 'The sliding puzzle',
    instructions: `<p>A 3 × 3 puzzle has the tiles 1 to 8 and one gap (0). One move slides a neighbour of the gap into the gap. The goal is <code>"123456780"</code>, read row by row as text. Write <code>solve_puzzle(start)</code>: the fewest moves, or <code>-1</code> if it cannot be solved. Use A* with the sum of the city block distances of all tiles (not the gap). For a puzzle that cannot be solved, count the pairs of tiles in the wrong order: if the number is odd, return <code>-1</code> at once.</p>`,
    starter: py`
import heapq

def solve_puzzle(start):
    pass

print(solve_puzzle("123456708"))
`,
    hint: 'The estimate for a text s: for each tile t at position i, the goal position is t − 1. Add |i // 3 − goal // 3| + |i % 3 − goal % 3|. A move swaps the gap with a neighbour.',
    solution: py`
import heapq

def solve_puzzle(start):
    goal = "123456780"
    tiles = [t for t in start if t != "0"]
    if sum(a > b for i, a in enumerate(tiles) for b in tiles[i + 1:]) % 2:
        return -1
    def rest(s):
        total = 0
        for i, t in enumerate(s):
            if t != "0":
                g = int(t) - 1
                total += abs(i // 3 - g // 3) + abs(i % 3 - g % 3)
        return total
    best, heap = {start: 0}, [(rest(start), 0, start)]
    while heap:
        _, g, s = heapq.heappop(heap)
        if s == goal:
            return g
        if g > best[s]:
            continue
        gap = s.index("0")
        for step in (-3, 3, -1, 1):
            to = gap + step
            if not 0 <= to < 9 or abs(step) == 1 and to // 3 != gap // 3:
                continue
            new = list(s)
            new[gap], new[to] = new[to], "0"
            new = "".join(new)
            if g + 1 < best.get(new, 99):
                best[new] = g + 1
                heapq.heappush(heap, (g + 1 + rest(new), g + 1, new))
    return -1

print(solve_puzzle("123456708"))
`,
    tests: py`
test('solve_puzzle("123456780") gives 0', lambda: assert_equal(solve_puzzle("123456780"), 0))
test('solve_puzzle("123456708") gives 1', lambda: assert_equal(solve_puzzle("123456708"), 1))
test('solve_puzzle("123456870") gives -1', lambda: assert_equal(solve_puzzle("123456870"), -1))
test('solve_puzzle("013425786") gives 4', lambda: assert_equal(solve_puzzle("013425786"), 4))
test('solve_puzzle("876543210") gives 30', lambda: assert_equal(solve_puzzle("876543210"), 30))
`
  }
});
