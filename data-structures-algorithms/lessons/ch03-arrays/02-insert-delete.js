window.LESSONS.push({
  id: 'insert-delete',
  title: 'Inserting and Deleting',
  summary: 'Boxes have no gaps. To put something in the middle, everybody behind it has to move.',
  sections: [
    {
      heading: 'Everyone shuffles along',
      html: `
        <p>Ten people sit in a row of ten chairs. A new person wants the third chair. Now everybody from the third chair on has to move one place, starting at the <b>end</b>, or two people would sit on one chair.</p>
        <p>An array works the same way. Inserting at position <code>i</code> moves <code>n - i</code> items. At the end it costs nothing. At the front it moves everything.</p>`
    },
    {
      heading: 'Write it yourself',
      html: `
        <p></p>`,
      examples: [
        { code: py`
def insert(items, i, value):
    items.append(None)                      # one more box at the end
    moves = 0
    for k in range(len(items) - 1, i, -1):  # from the end back to i
        items[k] = items[k - 1]
        moves += 1
    items[i] = value
    return moves

line = [10, 20, 30, 40]
print("moves:", insert(line, 1, 15), line)
print("moves:", insert(line, 0, 5), line)
print("moves:", insert(line, len(line), 50), line)
` }
      ]
    },
    {
      heading: 'Deleting, and a trick',
      html: `
        <p>Deleting from the middle closes the gap: everybody behind moves one place to the left. That is <code>O(n)</code>.</p>
        <p>If the <b>order does not matter</b>, there is a trick. Put the last item into the gap and remove the last box. One move, <code>O(1)</code>.</p>`,
      examples: [
        { code: py`
def swap_delete(items, i):
    items[i] = items[-1]
    items.pop()

bag = ["a", "b", "c", "d", "e"]
swap_delete(bag, 1)
print(bag)
` }
      ]
    },
    {
      heading: 'Never delete while you walk forward',
      html: `
        <p>If you remove items from a list while you loop over it, the others move under your feet and you skip some. Copy the ones you want to <b>keep</b> instead.</p>`,
      examples: [
        { code: py`
numbers = [1, 2, 2, 3, 2]
for x in numbers:          # wrong: skips one
    if x == 2:
        numbers.remove(x)
print("wrong:", numbers)

numbers = [1, 2, 2, 3, 2]
print("right:", [x for x in numbers if x != 2])
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Insert or delete at the end <code>O(1)</code></li><li>At the front or in the middle <code>O(n)</code></li><li>Delete by swapping with the last <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1) extra</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you add and remove at the end</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you add and remove at the front: use a deque (Chapter 5)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'insert-delete-1',
      title: 'Keep only some',
      instructions: `<p>Write <code>remove_value(items, value)</code>. Remove every <code>value</code> from the list <b>in place</b>, keep the order of the others, and return the new length. Use one pass and <code>O(1)</code> extra space. Idea: a second position <code>write</code> says where the next kept item goes.</p>`,
      starter: py`
def remove_value(items, value):
    write = 0
    # go over the items; copy each one you keep to items[write]
    return write

a = [3, 1, 3, 2]
n = remove_value(a, 3)
print(n, a[:n])
`,
      hint: 'If items[read] is not the value, write it to items[write] and move write one place on. At the end cut the rest off with del items[write:].',
      solution: py`
def remove_value(items, value):
    write = 0
    for read in range(len(items)):
        if items[read] != value:
            items[write] = items[read]
            write += 1
    del items[write:]
    return write

a = [3, 1, 3, 2]
n = remove_value(a, 3)
print(n, a[:n])
`,
      tests: py`
def run(items, v):
    n = remove_value(items, v); return n, items[:n]
@test("The others keep their order")
def _(): assert_equal(run([3, 1, 3, 2], 3), (2, [1, 2]))
@test("Nothing to remove")
def _(): assert_equal(run([1, 2], 9), (2, [1, 2]))
@test("Everything is removed")
def _(): assert_equal(run([5, 5], 5), (0, []))
@test("An empty list")
def _(): assert_equal(run([], 5), (0, []))
`
    },
    {
      id: 'insert-delete-2',
      title: 'How many moves?',
      instructions: `<p>Write <code>moves(n, position)</code>: how many items have to move when you insert into a list of <code>n</code> items at <code>position</code>. A formula is enough.</p>`,
      starter: py`
def moves(n, position):
    pass
`,
      hint: 'Everybody from the position to the end moves by one place.',
      solution: py`
def moves(n, position):
    return n - position
`,
      tests: py`
test('moves(10, 0) gives 10', lambda: assert_equal(moves(10, 0), 10))
test('moves(10, 10) gives 0', lambda: assert_equal(moves(10, 10), 0))
test('moves(10, 9) gives 1', lambda: assert_equal(moves(10, 9), 1))
test('moves(0, 0) gives 0', lambda: assert_equal(moves(0, 0), 0))
`
    }
  ],
  quiz: [
    { q: 'Where is inserting into an array cheapest?', options: ['At the front', 'At the end', 'In the middle'], answer: 1, explain: 'At the end nobody has to move.' },
    { q: 'Why does an insert move the items starting from the last one?', options: ['Otherwise an item would be written over one that has not moved yet', 'It is faster', 'The first one is locked'], answer: 0, explain: 'Moving the first one first would destroy its neighbour.' },
    { q: 'When may you delete by swapping with the last item?', options: ['Always', 'When the order of the items does not matter', 'When the list is sorted'], answer: 1, explain: 'The last item lands in the middle, so the order changes.' }
  ],
  project: {
    id: 'insert-delete-p',
    title: 'A sorted guest list',
    instructions: `<p>Write a class <code>Guests</code> that keeps names in alphabetical order. <code>arrive(name)</code> puts the name in its place by moving the others, without calling <code>sort</code>, <code>sorted</code> or <code>insert</code>. <code>leave(name)</code> removes it and does nothing if it is not there. <code>names()</code> returns the list.</p>`,
    starter: py`
class Guests:
    pass
`,
    hint: 'In arrive, append the name, then walk from the end and swap it with its left neighbour while that neighbour is bigger.',
    solution: py`
class Guests:
    def __init__(self):
        self.list = []

    def arrive(self, name):
        items = self.list
        items.append(name)
        i = len(items) - 1
        while i > 0 and items[i - 1] > name:
            items[i] = items[i - 1]
            i -= 1
        items[i] = name

    def leave(self, name):
        if name in self.list:
            self.list.remove(name)

    def names(self):
        return self.list
`,
    tests: py`
def make(*names):
    g = Guests()
    for n in names: g.arrive(n)
    return g
@test("Names stay in order")
def _(): assert_equal(make("Mia", "Ben", "Zoe", "Cleo").names(), ["Ben", "Cleo", "Mia", "Zoe"])
@test("Someone leaves")
def _():
    g = make("Mia", "Ben"); g.leave("Mia"); g.leave("Nobody")
    assert_equal(g.names(), ["Ben"])
@test("No ready-made sorting or inserting")
def _(): assert_true(not calls("sort") and not calls("sorted") and not calls("insert") and not calls("insort"), "Move the names yourself.")
`
  }
});
