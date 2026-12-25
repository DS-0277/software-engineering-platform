window.LESSONS.push({
  id: 'queens-sudoku',
  title: 'Queens, Sudoku and Word Search',
  summary: 'Eight queens on a board, and none of them may see another one.',
  sections: [
    {
      heading: 'The queens',
      html: `
        <p>Put 8 queens on a chess board so that no two stand in the same row, column or diagonal. There are more than 4 billion ways to put 8 queens somewhere. But choose cleverly: there must be exactly <b>one queen in each row</b>. So go row by row, and choose only the column.</p>
        <p>How do you check diagonals quickly? On one diagonal, <code>row − column</code> is always the same. On the other one, <code>row + column</code> is. So three sets are enough: columns, <code>r − c</code>, and <code>r + c</code>.</p>
        <p><code>[1, 3, 0, 2]</code> means: in row 0 the queen stands in column 1, in row 1 in column 3, and so on.</p>`,
      examples: [
        { code: py`
def queens(n):
    cols, down, up, place, out = set(), set(), set(), [], []
    def row(r):
        if r == n:
            out.append(place[:])
            return
        for c in range(n):
            if c in cols or r - c in down or r + c in up:
                continue                                     # somebody sees this field
            cols.add(c); down.add(r - c); up.add(r + c); place.append(c)
            row(r + 1)
            cols.remove(c); down.remove(r - c); up.remove(r + c); place.pop()
    row(0)
    return out

print(queens(4))
print([len(queens(n)) for n in range(1, 9)])
` }
      ]
    },
    {
      heading: 'Sudoku',
      html: `
        <p>Fill the empty fields with 1 to 9. No number may appear twice in a row, a column or a 3 × 3 box. It is the same pattern: choose a field, try each number that is allowed, go on, take it back.</p>
        <p>The best scissors here: always take the empty field with the <b>fewest allowed numbers</b>. Often there is only one, and then there is nothing to try at all.</p>`
    },
    {
      heading: 'Words in a grid',
      html: `
        <p>You built this in the problem set of Chapter 13: mark the field, go to the neighbours, free it again. With a trie, all words are searched at the same time.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Queens far less than <code>O(n!)</code></li><li>Sudoku with "fewest first" usually a few hundred steps</li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>rules that forbid a lot early</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>n is big and you need <b>all</b> solutions: their number explodes</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'queens-sudoku-1',
      title: 'May it stand here?',
      instructions: `<p>Write <code>is_safe(place, c)</code>: <code>place</code> holds the columns of the queens in the rows 0, 1, 2…. May the next queen (in the next row) stand in column <code>c</code>?</p>`,
      starter: py`
def is_safe(place, c):
    pass
`,
      hint: 'The new row is len(place). Two queens are on one diagonal if the distance of the rows equals the distance of the columns.',
      solution: py`
def is_safe(place, c):
    r = len(place)
    return all(col != c and abs(col - c) != r - row for row, col in enumerate(place))
`,
      tests: py`
test('is_safe([], 3) gives True', lambda: assert_equal(is_safe([], 3), True))
test('is_safe([1], 1) gives False', lambda: assert_equal(is_safe([1], 1), False))
test('is_safe([1], 2) gives False', lambda: assert_equal(is_safe([1], 2), False))
test('is_safe([1], 3) gives True', lambda: assert_equal(is_safe([1], 3), True))
test('is_safe([1, 3], 0) gives True', lambda: assert_equal(is_safe([1, 3], 0), True))
test('is_safe([0, 2], 4) gives True', lambda: assert_equal(is_safe([0, 2], 4), True))
test('is_safe([0, 2], 1) gives False', lambda: assert_equal(is_safe([0, 2], 1), False))
`
    },
    {
      id: 'queens-sudoku-2',
      title: 'Is the Sudoku still fine?',
      instructions: `<p>Write <code>valid(board)</code>: 9 texts with 9 letters, <code>.</code> is empty. Does no digit appear twice in a row, column or box? It does not have to be solvable.</p>`,
      starter: py`
def valid(board):
    pass
`,
      hint: 'For each digit put three things into one set: ("row", r, d), ("column", c, d), ("box", r // 3, c // 3, d). If one is already there, the answer is False.',
      solution: py`
def valid(board):
    seen = set()
    for r, row in enumerate(board):
        for c, d in enumerate(row):
            if d != ".":
                for key in (("row", r, d), ("column", c, d), ("box", r // 3, c // 3, d)):
                    if key in seen:
                        return False
                    seen.add(key)
    return True
`,
      tests: py`
E = "." * 9
@test("Fine")
def _(): assert_equal(valid(["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]), True)
@test("Twice in a row")
def _(): assert_equal(valid(["5.......5"] + [E] * 8), False)
@test("Twice in a column")
def _(): assert_equal(valid(["5........"] + [E] * 6 + ["5........", E]), False)
@test("Twice in a box")
def _(): assert_equal(valid(["5........", E, "..5......"] + [E] * 6), False)
@test("Empty")
def _(): assert_equal(valid([E] * 9), True)
`
    }
  ],
  quiz: [
    { q: 'Why does the program choose only a <b>column</b> for each row?', options: ['Queens cannot move in rows', 'There must be exactly one queen in each row anyway', 'To save a set'], answer: 1, explain: 'That alone cuts the possibilities from billions to 8⁸, about 17 million. The rest is done by pruning.' },
    { q: 'What is the same for all fields of one diagonal?', options: ['r − c, or r + c for the other direction', 'r · c', 'r'], answer: 0, explain: 'So one look into a set tells you if the diagonal is free.' },
    { q: 'Which Sudoku field do you fill first?', options: ['The first empty one', 'The one in the middle', 'The one with the fewest allowed numbers'], answer: 2, explain: 'Then a mistake shows up at once.' }
  ],
  project: {
    id: 'queens-sudoku-p',
    title: 'A Sudoku solver',
    instructions: `<p>Write <code>solve(board)</code>: <code>board</code> is a list of 9 texts, <code>.</code> is empty. Return the solved board as a list of 9 texts. All test boards have exactly one solution. Always take the field with the fewest allowed numbers. Otherwise the hard board takes too long.</p>`,
    starter: py`
def solve(board):
    pass
`,
    hint: 'Keep for each row, column and box a set of the used digits. In each call, look through all empty fields and find the one with the fewest allowed digits.',
    solution: py`
def solve(board):
    grid = [list(row) for row in board]
    rows, cols, boxes = ([set() for _ in range(9)] for _ in range(3))
    empty = set()
    for r in range(9):
        for c in range(9):
            if grid[r][c] == ".":
                empty.add((r, c))
            else:
                for group in (rows[r], cols[c], boxes[r // 3 * 3 + c // 3]):
                    group.add(grid[r][c])

    def go():
        if not empty:
            return True
        best = None
        for r, c in empty:
            allowed = set("123456789") - rows[r] - cols[c] - boxes[r // 3 * 3 + c // 3]
            if best is None or len(allowed) < len(best[1]):
                best = ((r, c), allowed)
                if len(allowed) < 2:
                    break
        (r, c), allowed = best
        groups = (rows[r], cols[c], boxes[r // 3 * 3 + c // 3])
        empty.remove((r, c))
        for d in sorted(allowed):
            grid[r][c] = d
            for g in groups:
                g.add(d)
            if go():
                return True
            for g in groups:
                g.remove(d)
        empty.add((r, c))
        return False

    go()
    return ["".join(row) for row in grid]
`,
    tests: py`
def check(board):
    out = solve(board)
    assert_true(len(out) == 9 and all(len(row) == 9 for row in out), "Nine texts with nine digits, please.")
    assert_true(all(b in (".", a) for x, y in zip(out, board) for a, b in zip(x, y)), "A given number was changed.")
    groups = [list(r) for r in out] + [list(c) for c in zip(*out)] + [[out[r + i][c + j] for i in range(3) for j in range(3)] for r in (0, 3, 6) for c in (0, 3, 6)]
    assert_true(all(sorted(g) == list("123456789") for g in groups), "A rule is broken.")
@test("An easy one")
def _(): check(["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"])
@test("A hard one")
def _(): check(["8........", "..36.....", ".7..9.2..", ".5...7...", "....457..", "...1...3.", "..1....68", "..85...1.", ".9....4.."])
@test("Already full")
def _(): check(["534678912", "672195348", "198342567", "859761423", "426853791", "713924856", "961537284", "287419635", "345286179"])
`
  }
});
