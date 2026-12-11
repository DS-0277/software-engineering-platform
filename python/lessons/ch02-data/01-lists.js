window.LESSONS.push({
  id: 'lists',
  title: 'Lists',
  summary: 'Store many values in order: create lists, index and slice them, add, remove, sort and search.',
  sections: [
    {
      heading: 'A list holds many values',
      html: `
        <p>A <b>list</b> is an ordered collection written in square brackets: <code>[1, 2, 3]</code>. Lists can hold any values, even a mix of types, and they can grow and shrink.</p>
        <p>Lists use the same indexing and slicing as strings: the first item is <code>items[0]</code>, the last is <code>items[-1]</code>, and <code>items[1:3]</code> is a slice. <code>len(items)</code> counts them.</p>`,
      examples: [
        {
          code: py`fruits = ["apple", "banana", "cherry"]
print(fruits)
print(len(fruits))
print(fruits[0], fruits[-1])
print(fruits[1:])
mixed = [1, "two", 3.0, True, None, [5, 6]]
print(mixed)
empty = []
print(empty, len(empty))`
        }
      ]
    },
    {
      heading: 'Lists are mutable',
      html: `
        <p>Unlike strings, lists are <b>mutable</b>: you can change them in place. Assign to an index to replace an item, or to a slice to replace a whole piece.</p>`,
      examples: [
        {
          code: py`colors = ["red", "green", "blue"]
colors[1] = "yellow"
print(colors)
colors[0:2] = ["black", "white", "grey"]   # replace a slice (sizes may differ)
print(colors)`
        }
      ]
    },
    {
      heading: 'Adding and removing items',
      html: `
        <table class="tbl">
          <tr><th>Method</th><th>Does</th></tr>
          <tr><td><code>append(x)</code></td><td>add x at the end</td></tr>
          <tr><td><code>insert(i, x)</code></td><td>add x at position i (the rest shift right)</td></tr>
          <tr><td><code>extend(other)</code></td><td>add every item of another collection</td></tr>
          <tr><td><code>pop()</code> / <code>pop(i)</code></td><td>remove and <b>return</b> the last item / the item at i</td></tr>
          <tr><td><code>remove(x)</code></td><td>remove the first item equal to x (ValueError if missing)</td></tr>
          <tr><td><code>del items[i]</code></td><td>delete by position (or a slice)</td></tr>
          <tr><td><code>clear()</code></td><td>remove everything</td></tr>
        </table>
        <p>Try every one of them in the 3D list lab below.</p>`,
      examples: [
        {
          code: py`stack = [1, 2]
stack.append(3)
print(stack)
stack.insert(0, 0)
print(stack)
stack.extend([4, 5])
print(stack)
last = stack.pop()
print(last, stack)
first = stack.pop(0)
print(first, stack)
stack.remove(3)
print(stack)
del stack[0]
print(stack)`
        }
      ],
      tip: '<code>append</code> adds <b>one</b> item. <code>a.append([4, 5])</code> adds a single list as one item; <code>a.extend([4, 5])</code> adds 4 and 5 separately.'
    },
    {
      heading: 'Searching and counting',
      html: `
        <ul>
          <li><code>x in items</code>: is it there?</li>
          <li><code>items.index(x)</code>: the position of the first x (ValueError if missing).</li>
          <li><code>items.count(x)</code>: how many times x appears.</li>
          <li><code>min()</code>, <code>max()</code>, <code>sum()</code> work on lists of numbers.</li>
        </ul>`,
      examples: [
        {
          code: py`scores = [88, 92, 75, 92, 60]
print(92 in scores, 100 in scores)
print(scores.index(92))
print(scores.count(92))
print(min(scores), max(scores), sum(scores))
print("average:", sum(scores) / len(scores))`
        }
      ]
    },
    {
      heading: 'Sorting and reversing',
      html: `
        <p>There are two ways to sort:</p>
        <ul>
          <li><code>items.sort()</code> sorts the list <b>in place</b> and returns <code>None</code>.</li>
          <li><code>sorted(items)</code> returns a <b>new</b> sorted list and leaves the original alone.</li>
        </ul>
        <p>Both accept <code>reverse=True</code> and a <code>key=</code> function that says what to sort by (more on <code>key</code> in Lesson 3.4). Likewise <code>items.reverse()</code> flips in place and <code>reversed(items)</code> gives a reversed view.</p>`,
      examples: [
        {
          code: py`nums = [5, 2, 9, 1]
print(sorted(nums))          # new list
print(nums)                  # unchanged
nums.sort(reverse=True)      # in place
print(nums)

words = ["banana", "Apple", "cherry", "fig"]
print(sorted(words))                  # capitals first!
print(sorted(words, key=str.lower))   # ignore case
print(sorted(words, key=len))         # shortest first`
        },
        {
          caption: 'A classic bug: sort() returns None.',
          code: py`nums = [3, 1, 2]
result = nums.sort()
print(result)     # None!
print(nums)`
        }
      ]
    },
    {
      heading: 'Looping over lists',
      html: `
        <p>Use <code>for item in items</code>. If you also need the position, use <code>enumerate</code>. To build a new list, start empty and <code>append</code> (Lesson 2.5 shows a shorter way: comprehensions).</p>`,
      examples: [
        {
          code: py`prices = [4.5, 12.0, 3.25]
for i, p in enumerate(prices):
    print(f"item {i}: \${p:.2f}")

doubled = []
for p in prices:
    doubled.append(p * 2)
print(doubled)`
        }
      ]
    },
    {
      heading: 'Copies and nested lists',
      html: `
        <p>Remember: <code>b = a</code> does not copy. To copy a list, use <code>a.copy()</code>, <code>list(a)</code> or <code>a[:]</code>. These are <b>shallow</b> copies: the new list holds the same inner objects. For lists inside lists, use <code>copy.deepcopy</code> (Lesson 7.1 covers this deeply).</p>
        <p>A list of lists makes a grid: <code>grid[row][col]</code>.</p>`,
      examples: [
        {
          code: py`a = [1, 2, 3]
b = a.copy()
b.append(4)
print(a, b)        # a is untouched

grid = [[1, 2, 3],
        [4, 5, 6],
        [7, 8, 9]]
print(grid[1])      # the middle row
print(grid[1][2])   # row 1, column 2 -> 6
for row in grid:
    print(" ".join(str(n) for n in row))`
        },
        {
          caption: 'A famous trap: * copies references, not rows.',
          code: py`bad = [[0] * 3] * 3     # three references to ONE row
bad[0][0] = 9
print(bad)               # every row changed!
good = [[0] * 3 for _ in range(3)]
good[0][0] = 9
print(good)`
        }
      ]
    }
  ],
  mistakes: [
    '<code>x = items.sort()</code> makes x None. Use <code>sorted(items)</code> when you want a new list.',
    'Index out of range: a list of 3 items has indexes 0, 1, 2 only.',
    'Removing items from a list while looping over it skips items. Loop over a copy (<code>for x in items[:]</code>) or build a new list.',
    '<code>[[0] * 3] * 3</code> repeats one inner list three times. Use a comprehension.'
  ],
  recap: [
    'Lists are ordered, mutable collections: <code>[a, b, c]</code>.',
    'Index, slice and <code>len()</code> just like strings.',
    '<code>append</code>, <code>insert</code>, <code>extend</code> add; <code>pop</code>, <code>remove</code>, <code>del</code> remove.',
    '<code>sort()</code> changes the list; <code>sorted()</code> returns a new one. Both take <code>key=</code> and <code>reverse=</code>.',
    '<code>copy()</code> makes a (shallow) copy; <code>grid[r][c]</code> for nested lists.'
  ],
  exercises: [
    {
      id: 'list-stats',
      title: 'Score statistics',
      instructions: `<p>Finish <code>stats(scores)</code>. Return a tuple <code>(lowest, highest, average)</code>, with the average rounded to 1 decimal place. <code>stats([70, 80, 95])</code> returns <code>(70, 95, 81.7)</code>.</p>`,
      starter: py`def stats(scores):
    return (0, 0, 0)`,
      hint: 'min(scores), max(scores), round(sum(scores) / len(scores), 1)',
      solution: py`def stats(scores):
    return (min(scores), max(scores), round(sum(scores) / len(scores), 1))`,
      tests: py`
test('stats([70, 80, 95])', lambda: assert_equal(stats([70, 80, 95]), (70, 95, 81.7)))
test('stats([5])', lambda: assert_equal(stats([5]), (5, 5, 5.0)))
`
    },
    {
      id: 'list-evens',
      title: 'Keep the even numbers',
      instructions: `<p>Finish <code>evens(numbers)</code>. Return a <b>new</b> list with only the even numbers, in the same order. Do not change the list you are given.</p>`,
      starter: py`def evens(numbers):
    result = []
    return result`,
      hint: 'Loop over numbers; if n % 2 == 0: result.append(n)',
      solution: py`def evens(numbers):
    result = []
    for n in numbers:
        if n % 2 == 0:
            result.append(n)
    return result`,
      tests: py`
test('evens([1, 2, 3, 4, 6])', lambda: assert_equal(evens([1, 2, 3, 4, 6]), [2, 4, 6]))
test('no evens', lambda: assert_equal(evens([1, 3]), []))
def untouched():
    data = [1, 2, 3]
    evens(data)
    assert_equal(data, [1, 2, 3], "The original list must not change.")
test('does not change the input', untouched)
`
    },
    {
      id: 'list-rotate',
      title: 'Rotate a list',
      instructions: `<p>Finish <code>rotate(items, k)</code>. Return a new list with the last <code>k</code> items moved to the front. <code>rotate([1, 2, 3, 4, 5], 2)</code> returns <code>[4, 5, 1, 2, 3]</code>. <code>k</code> may be bigger than the length (rotating by 7 is the same as by 2 for 5 items). An empty list stays empty.</p>`,
      starter: py`def rotate(items, k):
    return items`,
      hint: 'if not items: return []. k = k % len(items). Then return items[-k:] + items[:-k] (careful when k is 0!).',
      solution: py`def rotate(items, k):
    if not items:
        return []
    k = k % len(items)
    return items[len(items) - k:] + items[:len(items) - k]`,
      tests: py`
test('rotate by 2', lambda: assert_equal(rotate([1, 2, 3, 4, 5], 2), [4, 5, 1, 2, 3]))
test('rotate by 0', lambda: assert_equal(rotate([1, 2, 3], 0), [1, 2, 3]))
test('rotate by 7 (more than the length)', lambda: assert_equal(rotate([1, 2, 3, 4, 5], 7), [4, 5, 1, 2, 3]))
test('empty list', lambda: assert_equal(rotate([], 3), []))
`
    },
    {
      id: 'list-dedupe',
      title: 'Remove duplicates, keep order',
      instructions: `<p>Finish <code>unique(items)</code>. Return a new list without duplicates, keeping the <b>first</b> time each item appears. <code>unique([3, 1, 3, 2, 1])</code> returns <code>[3, 1, 2]</code>.</p>`,
      starter: py`def unique(items):
    return items`,
      hint: 'Start with result = []. For each item: if item not in result: result.append(item).',
      solution: py`def unique(items):
    result = []
    for item in items:
        if item not in result:
            result.append(item)
    return result`,
      tests: py`
test('numbers', lambda: assert_equal(unique([3, 1, 3, 2, 1]), [3, 1, 2]))
test('words', lambda: assert_equal(unique(["a", "b", "a"]), ["a", "b"]))
test('empty', lambda: assert_equal(unique([]), []))
`
    }
  ],
  quiz: [
    { q: 'After <code>a = [1, 2]</code> and <code>a.append([3, 4])</code>, what is <code>len(a)</code>?', options: ['2', '3', '4', 'An error'], answer: 1, explain: 'append adds ONE item: the list [3, 4]. So a is [1, 2, [3, 4]].' },
    { q: 'What does <code>[5, 3, 8].sort()</code> return?', options: ['[3, 5, 8]', '[8, 5, 3]', 'None', 'An error'], answer: 2, explain: 'sort() works in place and returns None. Use sorted() for a new list.' },
    { q: 'What does <code>a.pop()</code> do?', options: ['Removes the first item', 'Removes and returns the last item', 'Returns the last item without removing it', 'Empties the list'], answer: 1, explain: 'pop() removes the last item and gives it back to you.' },
    { q: 'With <code>g = [[1, 2], [3, 4]]</code>, what is <code>g[1][0]</code>?', options: ['1', '2', '3', '4'], answer: 2, explain: 'g[1] is [3, 4], and its item 0 is 3.' },
    { q: 'Which line makes a real copy of list <code>a</code>?', options: ['b = a', 'b = a.copy()', 'b == a', 'b = a.sort()'], answer: 1, explain: 'b = a only adds a second name. copy(), list(a) or a[:] make a new list.' },
    { q: 'What is <code>sorted(["b", "C", "a"])</code>?', options: ["['a', 'b', 'C']", "['C', 'a', 'b']", "['a', 'C', 'b']", "['b', 'C', 'a']"], answer: 1, explain: 'Capital letters sort before lowercase ones. Use key=str.lower to ignore case.' }
  ],
  project: {
    id: 'list-todo',
    title: 'Project: To-do list manager',
    instructions: `<p>Build the brain of a to-do app. The list of tasks is a list of strings called <code>tasks</code>. Write these functions; each one changes <code>tasks</code> in place (except <code>show</code>):</p>
      <ul>
        <li><code>add(tasks, task)</code>: add the task at the end, but only if it is not already in the list. Return <code>True</code> if added, <code>False</code> if it was a duplicate.</li>
        <li><code>done(tasks, task)</code>: remove the task. Return <code>True</code>, or <code>False</code> if it was not there (no error!).</li>
        <li><code>move_to_top(tasks, task)</code>: move an existing task to position 0. Do nothing if it is missing.</li>
        <li><code>show(tasks)</code>: <b>return</b> a string with one numbered line per task, starting at 1, like <code>"1. Buy milk\\n2. Walk dog"</code>. For an empty list return <code>"Nothing to do!"</code>.</li>
      </ul>`,
    starter: py`def add(tasks, task):
    pass

def done(tasks, task):
    pass

def move_to_top(tasks, task):
    pass

def show(tasks):
    pass`,
    hint: 'done: if task in tasks: tasks.remove(task). move_to_top: remove it, then insert(0, task). show: build a list of f"{i}. {t}" with enumerate(tasks, start=1) and "\\n".join(...) it.',
    solution: py`def add(tasks, task):
    if task in tasks:
        return False
    tasks.append(task)
    return True

def done(tasks, task):
    if task not in tasks:
        return False
    tasks.remove(task)
    return True

def move_to_top(tasks, task):
    if task in tasks:
        tasks.remove(task)
        tasks.insert(0, task)

def show(tasks):
    if not tasks:
        return "Nothing to do!"
    lines = []
    for i, t in enumerate(tasks, start=1):
        lines.append(f"{i}. {t}")
    return "\n".join(lines)`,
    tests: py`
def t_add():
    t = []
    assert_equal(add(t, "Buy milk"), True)
    assert_equal(add(t, "Walk dog"), True)
    assert_equal(add(t, "Buy milk"), False)
    assert_equal(t, ["Buy milk", "Walk dog"])
test('add (and no duplicates)', t_add)
def t_done():
    t = ["a", "b", "c"]
    assert_equal(done(t, "b"), True)
    assert_equal(done(t, "zzz"), False)
    assert_equal(t, ["a", "c"])
test('done', t_done)
def t_top():
    t = ["a", "b", "c"]
    move_to_top(t, "c")
    assert_equal(t, ["c", "a", "b"])
    move_to_top(t, "nope")
    assert_equal(t, ["c", "a", "b"])
test('move_to_top', t_top)
test('show', lambda: assert_equal(show(["Buy milk", "Walk dog"]), "1. Buy milk\n2. Walk dog"))
test('show (empty)', lambda: assert_equal(show([]), "Nothing to do!"))
`,
    stretch: ['Add <code>rename(tasks, old, new)</code>.', 'Store priority too, as a list of <code>[priority, task]</code> pairs, and sort by priority.']
  }
});
