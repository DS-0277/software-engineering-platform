window.LESSONS.push({
  id: 'cap-maze',
  title: 'Maze Maker and Solver',
  summary: 'Random walls with exactly one way between any two places. Then find it.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A program that makes a new maze each time and draws the way out.</p>`,
      examples: [
        { caption: 'A small maze with its way', noRun: true, lang: 'text', code: py`
+--+--+--+
 **   |  |
+  +--+  +
|**|     |
+  +--+  +
|******** 
+--+--+--+
` }
      ]
    },
    {
      heading: 'A maze is a spanning tree',
      html: `
        <p>Begin with a grid in which <b>all</b> walls stand. Each cell is a node, each wall between two cells is a possible edge. Take walls down until all cells hang together, but never make a circle. That is a <b>spanning tree</b> (Chapter 15). So there is exactly one way between any two cells.</p>
        <p>Two ways to get there:</p>
        <ul><li><b>Union-find</b>: shuffle all walls. Take a wall down if the cells on its two sides are not yet connected. This gives many short dead ends.</li><li><b>Depth-first search</b> with random neighbours: long winding ways, few dead ends.</li></ul>`
    },
    {
      heading: 'Cells and walls',
      html: `
        <p>We number the cells: row <code>r</code>, column <code>c</code> is <code>r · cols + c</code>. An open wall is stored as a pair <code>(a, b)</code> with <code>a &lt; b</code>. A grid with <code>n</code> cells has exactly <code>n − 1</code> open walls when it is finished.</p>`,
      tip: 'Always pass the dice as an argument: <code>dice=random.Random(seed)</code>. With the same seed you get the same maze, and so you can test the program.'
    }
  ],
  exercises: [
    {
      id: 'cap-maze-1',
      title: 'Milestone 1: take walls down',
      instructions: `<p>Write <code>make_maze(rows, cols, dice)</code>: the set of open walls as pairs <code>(a, b)</code> with <code>a &lt; b</code>. All cells must hang together without a circle. Different dice must give different mazes. For big mazes (100 × 100) a recursive search is too deep: use union-find or your own stack.</p>`,
      starter: py`
import random

def make_maze(rows, cols, dice=random):
    pass

print(make_maze(2, 2, random.Random(1)))
`,
      hint: 'All walls: (n, n + 1) if n is not at the right edge, and (n, n + cols) if n is not in the last row. dice.shuffle(walls). Then as in Kruskal\'s method.',
      solution: py`
import random

def make_maze(rows, cols, dice=random):
    n = rows * cols
    walls = [(i, i + 1) for i in range(n) if (i + 1) % cols] + [(i, i + cols) for i in range(n - cols)]
    dice.shuffle(walls)
    boss = list(range(n))
    def find(x):
        while boss[x] != x:
            boss[x] = boss[boss[x]]
            x = boss[x]
        return x
    out = set()
    for a, b in walls:
        x, y = find(a), find(b)
        if x != y:
            boss[x] = y
            out.add((a, b))
    return out

print(make_maze(2, 2, random.Random(1)))
`,
      tests: py`
import random
def check(m, rows, cols):
    n = rows * cols; near = {i: [] for i in range(n)}
    for a, b in m:
        assert_true(0 <= a < b < n and (b == a + cols or b == a + 1 and b % cols), f"{(a, b)} are not neighbours."); near[a].append(b); near[b].append(a)
    seen, st = {0}, [0]
    while st:
        for q in near[st.pop()]:
            if q not in seen: seen.add(q); st.append(q)
    assert_equal(len(seen), n, "Not all cells can be reached."); assert_equal(len(m), n - 1, "There is a circle.")
@test("One way between any two cells")
def _():
    for r, c in ((1, 1), (1, 5), (5, 1), (4, 7), (9, 9)): check(make_maze(r, c, random.Random(r)), r, c)
@test("Different dice, different mazes")
def _(): assert_true(make_maze(6, 6, random.Random(1)) != make_maze(6, 6, random.Random(2))); assert_equal(make_maze(6, 6, random.Random(3)), make_maze(6, 6, random.Random(3)))
@test("Big")
def _(): check(make_maze(100, 100, random.Random(4)), 100, 100)
`
    },
    {
      id: 'cap-maze-2',
      title: 'Milestone 2: find the way',
      instructions: `<p>Write <code>solve(rows, cols, maze, start, goal)</code>: the list of cells from <code>start</code> to <code>goal</code>, both included. In a maze without circles every search finds the only way.</p>`,
      starter: py`
def solve(rows, cols, maze, start, goal):
    pass
`,
      hint: 'Build the neighbours from the pairs. Search from the start and remember where you came from. Then walk back from the goal.',
      solution: py`
def solve(rows, cols, maze, start, goal):
    near = {}
    for a, b in maze:
        near.setdefault(a, []).append(b)
        near.setdefault(b, []).append(a)
    came, stack = {start: None}, [start]
    while goal not in came:
        here = stack.pop()
        for q in near.get(here, []):
            if q not in came:
                came[q] = here
                stack.append(q)
    way, p = [], goal
    while p is not None:
        way.append(p)
        p = came[p]
    return way[::-1]
`,
      tests: py`
test('solve(2, 2, {(0, 2), (2, 3), (1, 3)}, 0, 1) gives [0, 2, 3, 1]', lambda: assert_equal(solve(2, 2, {(0, 2), (2, 3), (1, 3)}, 0, 1), [0, 2, 3, 1]))
test('solve(1, 1, set(), 0, 0) gives [0]', lambda: assert_equal(solve(1, 1, set(), 0, 0), [0]))
test('solve(1, 5, {(0, 1), (1, 2), (2, 3), (3, 4)}, 4, 1) gives [4, 3, 2, 1]', lambda: assert_equal(solve(1, 5, {(0, 1), (1, 2), (2, 3), (3, 4)}, 4, 1), [4, 3, 2, 1]))
test('len(solve(1, 9000, {(i, i + 1) for i in range(8999)}, 0, 8999)) gives 9000', lambda: assert_equal(len(solve(1, 9000, {(i, i + 1) for i in range(8999)}, 0, 8999)), 9000))
`
    },
    {
      id: 'cap-maze-3',
      title: 'Milestone 3: draw it',
      instructions: `<p>Write <code>draw(rows, cols, maze)</code>: the picture as a text. Each cell is two characters wide.</p>
        <ul><li>Lines with walls between rows: <code>+--+--+</code>, and <code>+  +</code> where the wall is open.</li><li>Lines with cells: <code>|</code> at the left edge, then for each cell two spaces and a <code>|</code>, or a space if the wall to the right is open.</li><li>The entrance is at the left of cell 0, the exit at the right of the last cell: a space instead of <code>|</code>.</li></ul>`,
      starter: py`
def draw(rows, cols, maze):
    pass

print(draw(2, 2, {(0, 2), (2, 3), (1, 3)}))
`,
      hint: 'Lines have no spaces to cut at the end: keep them all. For the last row there is no open wall below, so the same code draws the bottom line.',
      solution: py`
def draw(rows, cols, maze):
    lines = ["+" + "--+" * cols]
    for r in range(rows):
        cells, floor = "|" if r else " ", "+"
        for c in range(cols):
            n = r * cols + c
            out = n == rows * cols - 1
            cells += "  " + (" " if out or (n, n + 1) in maze and c < cols - 1 else "|")
            floor += ("  " if (n, n + cols) in maze and r < rows - 1 else "--") + "+"
        lines += [cells, floor]
    return "\n".join(lines)

print(draw(2, 2, {(0, 2), (2, 3), (1, 3)}))
`,
      tests: py`
test('draw(2, 2, {(0, 2), (2, 3), (1, 3)}).split("\\n") gives ["+--+--+", "   |  |", "+  +  +", "|      ", "+--+--+"]', lambda: assert_equal(draw(2, 2, {(0, 2), (2, 3), (1, 3)}).split("\n"), ["+--+--+", "   |  |", "+  +  +", "|      ", "+--+--+"]))
test('draw(1, 1, set()).split("\\n") gives ["+--+", "    ", "+--+"]', lambda: assert_equal(draw(1, 1, set()).split("\n"), ["+--+", "    ", "+--+"]))
test('draw(1, 3, {(0, 1), (1, 2)}).split("\\n") gives ["+--+--+--+", "          ", "+--+--+--+"]', lambda: assert_equal(draw(1, 3, {(0, 1), (1, 2)}).split("\n"), ["+--+--+--+", "          ", "+--+--+--+"]))
test('draw(2, 1, {(0, 1)}).split("\\n") gives ["+--+", "   |", "+  +", "|   ", "+--+"]', lambda: assert_equal(draw(2, 1, {(0, 1)}).split("\n"), ["+--+", "   |", "+  +", "|   ", "+--+"]))
`
    }
  ],
  quiz: [
    { q: 'How many walls are open in a finished maze with 10 × 10 cells?', options: ['100', '99', '180'], answer: 1, explain: 'A spanning tree with n nodes has n − 1 edges.' },
    { q: 'You take one more wall down. What happens?', options: ['There is a circle, and so two ways between some cells', 'Nothing', 'The maze falls apart'], answer: 0, explain: 'A tree plus one edge has exactly one circle.' },
    { q: 'Why do we pass the dice to the function?', options: ['It is quicker', 'Random numbers need it', 'With a fixed seed the result can be repeated and tested'], answer: 2, explain: 'A test that sometimes fails helps nobody.' }
  ],
  project: {
    id: 'cap-maze-p',
    title: 'The whole game',
    instructions: `<p>Write <code>puzzle(rows, cols, seed)</code>: returns a pair of texts: the empty maze, and the same maze with the way from cell 0 to the last cell drawn with stars. Use <code>random.Random(seed)</code>.</p>
      <ul><li>In each cell on the way, the two spaces become <code>**</code>.</li><li>Between two cells on the way that follow each other from left to right (or right to left), the space becomes <code>*</code>.</li><li>Openings up and down stay empty.</li></ul>`,
    starter: py`
import random

def puzzle(rows, cols, seed):
    pass

both = puzzle(3, 4, 7)
if both:
    print(both[1])
`,
    hint: 'Give draw one more argument: the way. Store it as a set of cells and a set of pairs (a, b) with a < b that follow each other.',
    solution: py`
import random

def make_maze(rows, cols, dice):
    n = rows * cols
    walls = [(i, i + 1) for i in range(n) if (i + 1) % cols] + [(i, i + cols) for i in range(n - cols)]
    dice.shuffle(walls)
    boss = list(range(n))
    def find(x):
        while boss[x] != x:
            boss[x] = boss[boss[x]]
            x = boss[x]
        return x
    out = set()
    for a, b in walls:
        x, y = find(a), find(b)
        if x != y:
            boss[x] = y
            out.add((a, b))
    return out

def solve(maze, start, goal):
    near = {}
    for a, b in maze:
        near.setdefault(a, []).append(b)
        near.setdefault(b, []).append(a)
    came, stack = {start: None}, [start]
    while goal not in came:
        here = stack.pop()
        for q in near.get(here, []):
            if q not in came:
                came[q] = here
                stack.append(q)
    way, p = [], goal
    while p is not None:
        way.append(p)
        p = came[p]
    return way[::-1]

def draw(rows, cols, maze, way=()):
    on, steps = set(way), {(min(p), max(p)) for p in zip(way, way[1:])}
    lines = ["+" + "--+" * cols]
    for r in range(rows):
        cells, floor = "|" if r else " ", "+"
        for c in range(cols):
            n = r * cols + c
            open_right = (n, n + 1) in maze and c < cols - 1
            right = "*" if open_right and (n, n + 1) in steps else " " if open_right or n == rows * cols - 1 else "|"
            cells += ("**" if n in on else "  ") + right
            floor += ("  " if (n, n + cols) in maze and r < rows - 1 else "--") + "+"
        lines += [cells, floor]
    return "\n".join(lines)

def puzzle(rows, cols, seed):
    maze = make_maze(rows, cols, random.Random(seed))
    return draw(rows, cols, maze), draw(rows, cols, maze, solve(maze, 0, rows * cols - 1))

both = puzzle(3, 4, 7)
if both:
    print(both[1])
`,
    tests: py`
def look(p, rows, cols):
    e, s = (x.split("\n") for x in p); assert_equal([len(e), {len(x) for x in e}], [2 * rows + 1, {3 * cols + 1}], "The size of the picture is wrong.")
    assert_equal([x.replace("*", " ") for x in s], e, "Without the stars both pictures must be equal.")
    stars = {(r, c) for r in range(rows) for c in range(cols) if s[2 * r + 1][3 * c + 1:3 * c + 3] == "**"}
    def near(r, c):
        for y, x, ok in ((r, c + 1, c + 1 < cols and e[2 * r + 1][3 * c + 3] == " "), (r, c - 1, c and e[2 * r + 1][3 * c] == " "), (r + 1, c, r + 1 < rows and e[2 * r + 2][3 * c + 1] == " "), (r - 1, c, r and e[2 * r][3 * c + 1] == " ")):
            if ok: yield y, x
    seen, st = {(0, 0)}, [(0, 0)]
    while st:
        for q in near(*st.pop()):
            if q not in seen: seen.add(q); st.append(q)
    assert_equal(len(seen), rows * cols, "Not all cells can be reached.")
    assert_true((0, 0) in stars and (rows - 1, cols - 1) in stars, "The way must go from the first to the last cell.")
    ends = [p for p in stars if sum(q in stars for q in near(*p)) == 1]; assert_true(len(stars) == 1 or sorted(ends) == [(0, 0), (rows - 1, cols - 1)], "The stars must form one way.")
    for r in range(rows):
        for c in range(cols - 1): assert_equal(s[2 * r + 1][3 * c + 3] == "*", (r, c) in stars and (r, c + 1) in stars and e[2 * r + 1][3 * c + 3] == " ")
@test("The picture is right")
def _():
    for r, c in ((1, 1), (1, 6), (6, 1), (3, 4), (8, 12)): look(puzzle(r, c, r * c), r, c)
@test("The same seed gives the same maze")
def _(): assert_equal(puzzle(6, 6, 5), puzzle(6, 6, 5)); assert_true(puzzle(6, 6, 5) != puzzle(6, 6, 6))
@test("A big one")
def _(): look(puzzle(60, 60, 1), 60, 60)
`
  }
});
