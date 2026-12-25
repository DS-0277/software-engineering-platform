window.LESSONS.push({
  id: 'array-memory',
  title: 'How Arrays Sit in Memory',
  summary: 'An array is a row of boxes of the same size, side by side. That is why any box can be reached in one step.',
  sections: [
    {
      heading: 'A row of equal boxes',
      html: `
        <p>The computer's memory is one very long row of numbered places. The number of a place is its <b>address</b>. An <b>array</b> takes a piece of this row and divides it into boxes of the same size.</p>
        <p>To find box <code>i</code> the computer does not walk. It calculates: <code>start + i × size</code>. One multiplication and one addition, for box 3 and for box 3 million. So reading by position is <code>O(1)</code>.</p>`
    },
    {
      heading: 'Do the calculation yourself',
      html: `
        <p>This is also why counting starts at 0. The index says how many boxes to <b>skip</b>. For the first one you skip none.</p>`,
      examples: [
        { code: py`
start = 1000        # address of the first box
size = 8            # every box has 8 bytes

def address(i):
    return start + i * size

for i in (0, 1, 5, 3_000_000):
    print(f"box {i:>9}: address {address(i):,}")
` }
      ]
    },
    {
      heading: 'What a Python list really is',
      html: `
        <p>A Python list is an array of <b>arrows</b>. Each box holds the address of an object that lives somewhere else. All arrows have the same size, so a list can hold a number, a text and another list side by side. The price is one extra jump for each item.</p>
        <p>When you need millions of plain numbers, the <code>array</code> module or NumPy keeps the numbers themselves side by side, which is smaller and faster.</p>`,
      examples: [
        { code: py`
import sys
from array import array

n = 10_000
as_list = [1000 + i for i in range(n)]
as_array = array("q", as_list)          # 8 bytes for each number

list_bytes = sys.getsizeof(as_list) + sum(sys.getsizeof(x) for x in as_list)
print("list: ", list_bytes // 1024, "KB")
print("array:", sys.getsizeof(as_array) // 1024, "KB")
` }
      ],
      tip: 'If you ask for a box behind the end, Python stops with <code>IndexError</code>. In the language C nothing stops you, and you read somebody else\'s memory. Many security holes began that way.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Read or write by index <code>O(1)</code></li><li>Search for a value <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n) for n items</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you know positions, or you go through everything in order</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you often insert or delete at the front or in the middle</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'array-memory-1',
      title: 'Where does it live?',
      instructions: `<p>A grid is stored in one array, row after row. Each row has <code>width</code> boxes. Write <code>position(row, col, width)</code>: the index in the one long array.</p>`,
      starter: py`
def position(row, col, width):
    pass

print(position(2, 3, 10))
`,
      hint: 'Skip all full rows above it, then skip col more boxes.',
      solution: py`
def position(row, col, width):
    return row * width + col

print(position(2, 3, 10))
`,
      tests: py`
test('position(2, 3, 10) gives 23', lambda: assert_equal(position(2, 3, 10), 23))
test('position(0, 0, 10) gives 0', lambda: assert_equal(position(0, 0, 10), 0))
test('position(1, 0, 4) gives 4', lambda: assert_equal(position(1, 0, 4), 4))
`
    },
    {
      id: 'array-memory-2',
      title: 'And back again',
      instructions: `<p>Now the other way. Write <code>row_col(index, width)</code>, which returns <code>(row, col)</code>.</p>`,
      starter: py`
def row_col(index, width):
    pass

print(row_col(23, 10))
`,
      hint: 'How many full rows fit into the index? What is left over? // and % answer that.',
      solution: py`
def row_col(index, width):
    return index // width, index % width

print(row_col(23, 10))
`,
      tests: py`
test('row_col(23, 10) gives (2, 3)', lambda: assert_equal(row_col(23, 10), (2, 3)))
test('row_col(0, 5) gives (0, 0)', lambda: assert_equal(row_col(0, 5), (0, 0)))
test('row_col(9, 5) gives (1, 4)', lambda: assert_equal(row_col(9, 5), (1, 4)))
`
    }
  ],
  quiz: [
    { q: 'Why is reading <code>items[1000]</code> as fast as reading <code>items[0]</code>?', options: ['The address is calculated, so nobody walks through the boxes', 'Python keeps the first 1,000 items ready', 'The list is sorted'], answer: 0, explain: 'start + i × size is the same small calculation for every i.' },
    { q: 'An array starts at address 200 and each box has 4 bytes. Where is box 5?', options: ['205', '220', '216'], answer: 1, explain: '200 + 5 × 4.' },
    { q: 'What is in the boxes of a Python list?', options: ['The objects themselves', 'Arrows (addresses) to the objects', 'Only numbers'], answer: 1, explain: 'That is how a list can hold things of different sizes.' }
  ],
  project: {
    id: 'array-memory-p',
    title: 'A grid in one list',
    instructions: `<p>Write a class <code>Grid(width, height)</code> that keeps all cells in <b>one</b> list <code>cells</code>, filled with 0. Add <code>get(row, col)</code>, <code>set(row, col, value)</code> and <code>row(r)</code>, which returns row <code>r</code> as a list.</p>`,
    starter: py`
class Grid:
    def __init__(self, width, height):
        self.width = width
        self.cells = []
`,
    hint: '[0] * (width * height) makes the cells. Row r starts at r * width and ends before (r + 1) * width.',
    solution: py`
class Grid:
    def __init__(self, width, height):
        self.width = width
        self.cells = [0] * (width * height)

    def get(self, row, col):
        return self.cells[row * self.width + col]

    def set(self, row, col, value):
        self.cells[row * self.width + col] = value

    def row(self, r):
        return self.cells[r * self.width:(r + 1) * self.width]
`,
    tests: py`
@test("There is one flat list of cells")
def _(): assert_equal(Grid(3, 2).cells, [0] * 6)
@test("set and get agree")
def _():
    g = Grid(3, 2); g.set(1, 2, 7)
    assert_equal([g.get(1, 2), g.get(0, 2)], [7, 0])
@test("row gives one row")
def _():
    g = Grid(3, 2); g.set(1, 0, 4); g.set(1, 2, 5)
    assert_equal([g.row(0), g.row(1)], [[0, 0, 0], [4, 0, 5]])
`
  }
});
