window.LESSONS.push({
  id: 'grid-dp',
  title: 'DP on Grids',
  summary: 'A robot walks over tiles, and each tile gets its answer from the one above and the one to the left.',
  sections: [
    {
      heading: 'Count the ways',
      html: `
        <p>A robot stands at the top left. It can only go <b>right</b> or <b>down</b>. In how many ways can it reach the bottom right?</p>
        <p>Look at any tile. The robot came from above or from the left. So the number of ways is the sum of these two. The tiles in the first row and first column have only one way.</p>
        <p>One row is enough. Before the change, <code>ways[c]</code> still holds the number from the row <b>above</b>.</p>`,
      examples: [
        { code: py`
def count_paths(grid):                          # "#" is a wall
    ways = [0] * len(grid[0])
    ways[0] = 1
    for row in grid:
        for c, field in enumerate(row):
            if field == "#":
                ways[c] = 0
            elif c:
                ways[c] += ways[c - 1]          # from above (old value) + from the left
    return ways[-1]

print(count_paths(["...", "...", "..."]))
print(count_paths(["...", ".#.", "..."]))
` }
      ]
    },
    {
      heading: 'The cheapest way',
      html: `
        <p>Each tile has a cost, and you want the lowest sum. Same table, other step: <code>cost + min(above, left)</code>.</p>
        <p>Is that not Dijkstra? Dijkstra would work too. But here you can only go right and down, so there are no circles, and the order of the tiles is clear. DP needs no heap: <code>O(rows · cols)</code>.</p>`,
      tip: 'If the robot could also go up and left, this table would not work. No tile would be "ready" before its neighbours. Then you need BFS or Dijkstra.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Fill all tiles <code>O(rows · cols)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>one row <code>O(cols)</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>moves in only two directions, tables of two things</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>moves in all directions: use a graph search</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'grid-dp-1',
      title: 'The cheapest way',
      instructions: `<p>Write <code>cheapest_path(costs)</code>: the lowest sum from top left to bottom right, only right and down, both ends included.</p>`,
      starter: py`
def cheapest_path(costs):
    pass

print(cheapest_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]]))
`,
      hint: 'Use one row filled with infinity. best[0] = 0 before the first row. Then best[c] = cost + min(best[c], best[c − 1]).',
      solution: py`
def cheapest_path(costs):
    INF = float("inf")
    best = [INF] * len(costs[0])
    best[0] = 0
    for row in costs:
        for c, cost in enumerate(row):
            best[c] = cost + min(best[c], best[c - 1] if c else INF)
    return best[-1]

print(cheapest_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]]))
`,
      tests: py`
test('cheapest_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]]) gives 7', lambda: assert_equal(cheapest_path([[1, 3, 1], [1, 5, 1], [4, 2, 1]]), 7))
test('cheapest_path([[1, 2, 3], [4, 5, 6]]) gives 12', lambda: assert_equal(cheapest_path([[1, 2, 3], [4, 5, 6]]), 12))
test('cheapest_path([[5]]) gives 5', lambda: assert_equal(cheapest_path([[5]]), 5))
test('cheapest_path([[1], [2], [3]]) gives 6', lambda: assert_equal(cheapest_path([[1], [2], [3]]), 6))
`
    },
    {
      id: 'grid-dp-2',
      title: 'The biggest square',
      instructions: `<p><code>grid</code> is a list of texts with <code>#</code> (land) and <code>.</code>. Write <code>biggest_square(grid)</code>: the side of the biggest square that is all land.</p>`,
      starter: py`
def biggest_square(grid):
    pass
`,
      hint: 'Meaning: side[r][c] is the biggest square whose bottom right corner is here. It is 1 + the smallest of the three neighbours: above, left, and above left.',
      solution: py`
def biggest_square(grid):
    above, best = [0] * (len(grid[0]) + 1), 0
    for row in grid:
        now = [0]
        for c, field in enumerate(row, start=1):
            now.append(1 + min(above[c], above[c - 1], now[c - 1]) if field == "#" else 0)
        best = max(best, max(now))
        above = now
    return best
`,
      tests: py`
test('biggest_square(["#.#..", "#.###", "#####", "#..#."]) gives 2', lambda: assert_equal(biggest_square(["#.#..", "#.###", "#####", "#..#."]), 2))
test('biggest_square(["###", "###", "###"]) gives 3', lambda: assert_equal(biggest_square(["###", "###", "###"]), 3))
test('biggest_square(["..", ".."]) gives 0', lambda: assert_equal(biggest_square(["..", ".."]), 0))
test('biggest_square(["#"]) gives 1', lambda: assert_equal(biggest_square(["#"]), 1))
test('biggest_square(["#" * 200] * 200) gives 200', lambda: assert_equal(biggest_square(["#" * 200] * 200), 200))
`
    }
  ],
  quiz: [
    { q: 'Only right and down, on a grid with 2 rows and 3 columns. How many ways?', options: ['2', '3', '6'], answer: 1, explain: 'You go down once: before, between or after the steps to the right.' },
    { q: 'Why is one row enough?', options: ['The robot moves only in one row', 'The other rows are empty', 'Each tile needs only the row above, and that is the old content of the same boxes'], answer: 2, explain: 'Overwrite from left to right.' },
    { q: 'The robot may now go in all four directions. Does the table still work?', options: ['No, there is no order in which every tile is ready', 'Yes, with four neighbours', 'Yes, with two tables'], answer: 0, explain: 'Use BFS or Dijkstra.' }
  ],
  project: {
    id: 'grid-dp-p',
    title: 'The knight in the cellar',
    instructions: `<p>A grid of rooms, each with a number. Negative numbers cost strength, positive ones give strength. The hero starts at the top left, goes only right or down, and must have <b>at least 1</b> strength at every moment. Write <code>strength_needed(rooms)</code>: the smallest starting strength to reach the bottom right alive (after the last room at least 1).</p>
      <p>Tip: from the front it does not work, because you need two numbers. Start at the <b>end</b> and go backwards.</p>`,
    starter: py`
def strength_needed(rooms):
    pass

print(strength_needed([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]))
`,
    hint: 'Meaning: need[r][c] is the strength that you must have when you enter this room. It is max(1, min(need below, need right) − rooms[r][c]).',
    solution: py`
def strength_needed(rooms):
    INF = float("inf")
    cols = len(rooms[0])
    need = [INF] * (cols + 1)
    need[cols - 1] = 1
    for row in reversed(rooms):
        need[cols] = INF
        for c in range(cols - 1, -1, -1):
            need[c] = max(1, min(need[c], need[c + 1]) - row[c])
    return need[0]

print(strength_needed([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]))
`,
    tests: py`
test('strength_needed([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]) gives 7', lambda: assert_equal(strength_needed([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]), 7))
test('strength_needed([[0]]) gives 1', lambda: assert_equal(strength_needed([[0]]), 1))
test('strength_needed([[-5]]) gives 6', lambda: assert_equal(strength_needed([[-5]]), 6))
test('strength_needed([[100, -150], [-1, -1]]) gives 1', lambda: assert_equal(strength_needed([[100, -150], [-1, -1]]), 1))
test('strength_needed([[-1, 5], [-9, -3]]) gives 2', lambda: assert_equal(strength_needed([[-1, 5], [-9, -3]]), 2))
`
  }
});
