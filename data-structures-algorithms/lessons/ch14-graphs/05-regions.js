window.LESSONS.push({
  id: 'regions',
  title: 'Regions and Islands',
  summary: 'How many islands are on the map? Pour water on the first field and see how far it runs.',
  sections: [
    {
      heading: 'Connected parts',
      html: `
        <p>A graph can fall into separate parts. Inside a part you can reach everything, but there is no way to another part. They are called <b>connected components</b>.</p>
        <p>To count them: go through all nodes. At each one that was not visited yet, start a search. It visits the whole part. The number of starts is the number of parts.</p>`
    },
    {
      heading: 'Maps and pictures',
      html: `
        <p>A grid is a graph too: each field has up to four neighbours. So "count the islands" is counting components. And the paint bucket in a drawing program does the same: it fills everything of one colour that hangs together. That is why this is also called <b>flood fill</b>.</p>
        <p>There are two loops around a <code>while</code>, but each field is flooded only once. So it is <code>O(rows · cols)</code>.</p>`,
      examples: [
        { code: py`
def count_islands(grid):
    rows, cols = len(grid), len(grid[0])
    seen, islands = set(), 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "#" or (r, c) in seen:
                continue
            islands += 1                              # a new island: flood it
            seen.add((r, c))
            stack = [(r, c)]
            while stack:
                y, x = stack.pop()
                for p in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= p[0] < rows and 0 <= p[1] < cols and grid[p[0]][p[1]] == "#" and p not in seen:
                        seen.add(p)
                        stack.append(p)
    return islands

print(count_islands(["##..",
                     "#..#",
                     "..##"]))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Count all parts <code>O(V + E)</code></li><li>In a grid <code>O(rows · cols)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>islands, paint bucket, groups of friends</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>new edges arrive all the time: use union-find (Chapter 15)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'regions-1',
      title: 'The paint bucket',
      instructions: `<p>Write <code>fill(picture, r, c, colour)</code>: the field <code>(r, c)</code> and everything with the same old colour that hangs together with it gets the new colour. <code>picture</code> is a list of lists. Change it and return it. Careful: what if the new colour is the old one?</p>`,
      starter: py`
def fill(picture, r, c, colour):
    pass
`,
      hint: 'Remember the old colour. If it equals the new one, return at once, otherwise your search never ends.',
      solution: py`
def fill(picture, r, c, colour):
    old = picture[r][c]
    if old == colour:
        return picture
    stack = [(r, c)]
    while stack:
        y, x = stack.pop()
        if 0 <= y < len(picture) and 0 <= x < len(picture[0]) and picture[y][x] == old:
            picture[y][x] = colour
            stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return picture
`,
      tests: py`
test('fill([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2) gives [[2, 2, 2], [2, 2, 0], [2, 0, 1]]', lambda: assert_equal(fill([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2), [[2, 2, 2], [2, 2, 0], [2, 0, 1]]))
test('fill([[0, 0]], 0, 0, 0) gives [[0, 0]]', lambda: assert_equal(fill([[0, 0]], 0, 0, 0), [[0, 0]]))
test('fill([[5]], 0, 0, 7) gives [[7]]', lambda: assert_equal(fill([[5]], 0, 0, 7), [[7]]))
test('fill([[1, 2, 1]], 0, 2, 9) gives [[1, 2, 9]]', lambda: assert_equal(fill([[1, 2, 1]], 0, 2, 9), [[1, 2, 9]]))
`
    },
    {
      id: 'regions-2',
      title: 'The biggest group',
      instructions: `<p><code>friends</code> is a list of pairs, <code>people</code> a list of names. Write <code>biggest_group(people, friends)</code>: how many people are in the biggest group that hangs together?</p>`,
      starter: py`
def biggest_group(people, friends):
    pass
`,
      hint: 'Build the lists of neighbours. Start a search at each person who was not visited, and count.',
      solution: py`
def biggest_group(people, friends):
    near = {p: [] for p in people}
    for a, b in friends:
        near[a].append(b)
        near[b].append(a)
    seen, best = set(), 0
    for p in people:
        if p in seen:
            continue
        seen.add(p)
        stack, size = [p], 0
        while stack:
            size += 1
            for q in near[stack.pop()]:
                if q not in seen:
                    seen.add(q)
                    stack.append(q)
        best = max(best, size)
    return best
`,
      tests: py`
test('biggest_group(["a", "b", "c", "d", "e"], [("a", "b"), ("c", "d"), ("d", "e")]) gives 3', lambda: assert_equal(biggest_group(["a", "b", "c", "d", "e"], [("a", "b"), ("c", "d"), ("d", "e")]), 3))
test('biggest_group(["a"], []) gives 1', lambda: assert_equal(biggest_group(["a"], []), 1))
test('biggest_group([], []) gives 0', lambda: assert_equal(biggest_group([], []), 0))
test('biggest_group([1, 2, 3, 4], [(1, 2), (2, 3), (3, 1)]) gives 3', lambda: assert_equal(biggest_group([1, 2, 3, 4], [(1, 2), (2, 3), (3, 1)]), 3))
`
    }
  ],
  quiz: [
    { q: 'How do you count connected parts?', options: ['Count how often you must start a new search', 'Count the nodes with degree 0', 'Count the edges'], answer: 0, explain: 'Each search visits exactly one part.' },
    { q: 'Three loops inside each other in <code>count_islands</code>. Is it O(n³)?', options: ['Yes', 'No, each field is flooded only once', 'Only for big islands'], answer: 1, explain: 'The work of all floods together is the number of fields.' },
    { q: 'What does the paint bucket need to avoid an endless search?', options: ['A queue', 'A sorted picture', 'A mark, or a new colour that is different from the old one'], answer: 2, explain: 'When the new colour equals the old one, there is nothing to do.' }
  ],
  project: {
    id: 'regions-p',
    title: 'Rotting oranges',
    instructions: `<p>In a box (a list of lists), 0 is empty, 1 is a fresh orange and 2 is a rotten one. Every minute, each rotten orange infects its fresh neighbours (up, down, left, right). Write <code>minutes(box)</code>: after how many minutes is no orange fresh? <code>-1</code> if some stay fresh for ever. Start the search from <b>all</b> rotten oranges at once.</p>`,
    starter: py`
def minutes(box):
    pass

print(minutes([[2, 1, 1], [1, 1, 0], [0, 1, 1]]))
`,
    hint: 'Put all rotten ones into the queue at the start. Each ring is one minute. Count the fresh ones, and stop when none is left.',
    solution: py`
from collections import deque

def minutes(box):
    rows, cols = len(box), len(box[0])
    when = {(r, c): 0 for r in range(rows) for c in range(cols) if box[r][c] == 2}
    fresh = sum(row.count(1) for row in box)
    queue, last = deque(when), 0
    while queue:
        r, c = queue.popleft()
        for p in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= p[0] < rows and 0 <= p[1] < cols and box[p[0]][p[1]] == 1 and p not in when:
                when[p] = last = when[r, c] + 1
                fresh -= 1
                queue.append(p)
    return -1 if fresh else last

print(minutes([[2, 1, 1], [1, 1, 0], [0, 1, 1]]))
`,
    tests: py`
test('minutes([[2, 1, 1], [1, 1, 0], [0, 1, 1]]) gives 4', lambda: assert_equal(minutes([[2, 1, 1], [1, 1, 0], [0, 1, 1]]), 4))
test('minutes([[2, 1, 1], [0, 1, 1], [1, 0, 1]]) gives -1', lambda: assert_equal(minutes([[2, 1, 1], [0, 1, 1], [1, 0, 1]]), -1))
test('minutes([[0, 2]]) gives 0', lambda: assert_equal(minutes([[0, 2]]), 0))
test('minutes([[2, 1, 1, 1, 2]]) gives 2', lambda: assert_equal(minutes([[2, 1, 1, 1, 2]]), 2))
test('minutes([[1]]) gives -1', lambda: assert_equal(minutes([[1]]), -1))
`
  }
});
