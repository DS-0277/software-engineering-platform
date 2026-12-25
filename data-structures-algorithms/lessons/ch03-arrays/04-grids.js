window.LESSONS.push({
  id: 'grids',
  title: 'Grids',
  summary: 'Maps, pictures and boards are lists of lists. Learn the neighbours, the edges and two ways to walk through.',
  sections: [
    {
      heading: 'Rows of rows',
      html: `
        <p>A grid is a list of rows. <code>grid[r][c]</code> is the cell in row <code>r</code> and column <code>c</code>. Row first, then column. Row 0 is at the top.</p>`,
      examples: [
        { code: py`
grid = [[1, 2, 3],
        [4, 5, 6]]
rows, cols = len(grid), len(grid[0])
print(rows, "rows,", cols, "columns, grid[1][2] =", grid[1][2])
for c in range(cols):
    print("column", c, [grid[r][c] for r in range(rows)])
` }
      ],
      tip: '<code>[[0] * 3] * 2</code> is a trap: it holds the <b>same</b> row twice. Write <code>[[0] * 3 for _ in range(2)]</code>.'
    },
    {
      heading: 'The four neighbours',
      html: `
        <p>Many problems ask about the cells next to a cell. Keep the four directions in a list, add each one, and check that you are still inside.</p>`,
      examples: [
        { code: py`
def neighbours(grid, r, c):
    result = []
    for dr, dc in ((-1, 0), (0, 1), (1, 0), (0, -1)):   # up, right, down, left
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]):
            result.append(grid[nr][nc])
    return result

grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print(neighbours(grid, 1, 1), neighbours(grid, 0, 0))
` }
      ]
    },
    {
      heading: 'Turn and rotate',
      html: `
        <p>Swapping rows and columns is called <b>transposing</b>. A quarter turn to the right is: transpose, then reverse every row. In Python <code>zip(*grid)</code> gives the columns.</p>`,
      examples: [
        { code: py`
grid = [[1, 2, 3], [4, 5, 6]]
print("transposed:", [list(row) for row in zip(*grid)])
print("turned:    ", [list(row) for row in zip(*grid[::-1])])
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Read one cell <code>O(1)</code></li><li>Visit every cell <code>O(rows × cols)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(rows × cols) for the grid</p></div><div style="--cc:#48691f"><b>Use it when</b><p>maps, boards, pictures, tables</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>most cells are empty: use a dictionary with (row, col) as key</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'grids-1',
      title: 'Count the live neighbours',
      instructions: `<p>Write <code>live(grid, r, c)</code>: how many of the <b>eight</b> cells around <code>(r, c)</code> are 1. Cells outside the grid do not count.</p>`,
      starter: py`
def live(grid, r, c):
    pass

print(live([[1, 1, 0], [0, 1, 0], [0, 0, 1]], 1, 1))
`,
      hint: 'Two loops over -1, 0, 1 give nine cells. Skip the middle one and the ones outside.',
      solution: py`
def live(grid, r, c):
    count = 0
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            nr, nc = r + dr, c + dc
            if (dr or dc) and 0 <= nr < len(grid) and 0 <= nc < len(grid[0]):
                count += grid[nr][nc]
    return count

print(live([[1, 1, 0], [0, 1, 0], [0, 0, 1]], 1, 1))
`,
      tests: py`
test('live([[1, 1, 0], [0, 1, 0], [0, 0, 1]], 1, 1) gives 3', lambda: assert_equal(live([[1, 1, 0], [0, 1, 0], [0, 0, 1]], 1, 1), 3))
test('live([[1, 1], [1, 1]], 0, 0) gives 3', lambda: assert_equal(live([[1, 1], [1, 1]], 0, 0), 3))
test('live([[1]], 0, 0) gives 0', lambda: assert_equal(live([[1]], 0, 0), 0))
test('live([[0, 1, 1]], 0, 0) gives 1', lambda: assert_equal(live([[0, 1, 1]], 0, 0), 1))
`
    },
    {
      id: 'grids-2',
      title: 'Spiral',
      instructions: `<p>Write <code>spiral(grid)</code>: all values in spiral order, starting at the top left and going right.</p>`,
      starter: py`
def spiral(grid):
    result = []
    top, bottom = 0, len(grid) - 1
    left, right = 0, len(grid[0]) - 1
    # while there is something left: top row, right column, bottom row, left column
    return result

print(spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))
`,
      hint: 'After each side, move that border inwards. Before the bottom row check top <= bottom, and before the left column check left <= right.',
      solution: py`
def spiral(grid):
    result = []
    top, bottom = 0, len(grid) - 1
    left, right = 0, len(grid[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            result.append(grid[top][c])
        top += 1
        for r in range(top, bottom + 1):
            result.append(grid[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                result.append(grid[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                result.append(grid[r][left])
            left += 1
    return result

print(spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))
`,
      tests: py`
test('spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) gives [1, 2, 3, 6, 9, 8, 7, 4, 5]', lambda: assert_equal(spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), [1, 2, 3, 6, 9, 8, 7, 4, 5]))
test('spiral([[1, 2, 3, 4]]) gives [1, 2, 3, 4]', lambda: assert_equal(spiral([[1, 2, 3, 4]]), [1, 2, 3, 4]))
test('spiral([[1], [2], [3]]) gives [1, 2, 3]', lambda: assert_equal(spiral([[1], [2], [3]]), [1, 2, 3]))
test('spiral([[1, 2], [3, 4]]) gives [1, 2, 4, 3]', lambda: assert_equal(spiral([[1, 2], [3, 4]]), [1, 2, 4, 3]))
`
    }
  ],
  quiz: [
    { q: 'What does <code>grid[2][0]</code> mean?', options: ['Column 2, row 0', 'Row 2, first column', 'The second cell of row 0'], answer: 1, explain: 'Row first, then column, and both count from 0.' },
    { q: 'What is wrong with <code>[[0] * 3] * 2</code>?', options: ['Both rows are the same list, so a change shows up twice', 'It has three rows', 'Nothing'], answer: 0, explain: 'The outer × 2 copies the arrow, not the row.' },
    { q: 'You visit every cell of a grid with r rows and c columns once. What does it cost?', options: ['<code>O(r + c)</code>', '<code>O(r × c)</code>', '<code>O(r²)</code>'], answer: 1, explain: 'That is simply the number of cells.' }
  ],
  project: {
    id: 'grids-p',
    title: 'Rotate a picture in place',
    instructions: `<p>Write <code>turn(picture)</code>, which rotates a square grid a quarter turn to the right <b>in place</b>. The same list objects must hold the result. Transpose first, then reverse each row.</p>`,
    starter: py`
def turn(picture):
    pass

p = [[1, 2], [3, 4]]
turn(p)
print(p)
`,
    hint: 'When you transpose, swap picture[r][c] with picture[c][r] only for c > r, or everything is swapped back again.',
    solution: py`
def turn(picture):
    n = len(picture)
    for r in range(n):
        for c in range(r + 1, n):
            picture[r][c], picture[c][r] = picture[c][r], picture[r][c]
    for row in picture:
        row.reverse()

p = [[1, 2], [3, 4]]
turn(p)
print(p)
`,
    tests: py`
@test("Two by two")
def _():
    p = [[1, 2], [3, 4]]; turn(p); assert_equal(p, [[3, 1], [4, 2]])
@test("Three by three")
def _():
    p = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]; turn(p)
    assert_equal(p, [[7, 4, 1], [8, 5, 2], [9, 6, 3]])
@test("The same rows are used")
def _():
    a, b = [1, 2], [3, 4]; p = [a, b]; turn(p)
    assert_true(p[0] is a and p[1] is b, "Change the rows, do not replace them.")
@test("Four turns change nothing")
def _():
    p = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    for _ in range(4): turn(p)
    assert_equal(p, [[1, 2, 3], [4, 5, 6], [7, 8, 9]])
`
  }
});
