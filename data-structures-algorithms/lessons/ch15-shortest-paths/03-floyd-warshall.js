window.LESSONS.push({
  id: 'floyd-warshall',
  title: 'Every Pair: Floyd-Warshall',
  summary: 'Three short loops, and you know the distance between any two places.',
  sections: [
    {
      heading: 'A table of all distances',
      html: `
        <p>Sometimes you need the distance from everywhere to everywhere, like the table in a road atlas. The method of Floyd and Warshall fills it with one simple question:</p>
        <p><b>Is it shorter if we go through place <code>k</code>?</b></p>
        <p>At the start the table has only the direct roads. Then allow place 0 as a stop on the way and improve all pairs. Then also allow place 1, and so on. After the last place, all ways are allowed.</p>`,
      examples: [
        { code: py`
INF = float("inf")

def all_distances(table):
    d = [row[:] for row in table]
    n = len(d)
    for k in range(n):                          # the new stop: the OUTER loop
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d

roads = [[0, 3, INF, 7],
         [3, 0, 2, INF],
         [INF, 2, 0, 1],
         [7, INF, 1, 0]]
for row in all_distances(roads):
    print(row)
` }
      ],
      tip: '<code>k</code> must be the <b>outermost</b> loop. If you put it inside, some ways are missed. This is the most common mistake.'
    },
    {
      heading: 'What else it can do',
      html: `
        <p>Negative edges are fine. If a number on the diagonal falls below 0 (<code>d[i][i] &lt; 0</code>), then <code>i</code> lies on a negative cycle.</p>
        <p>With <code>True</code> and <code>False</code> instead of numbers, the same loops tell you <b>who can reach whom</b>.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>All pairs <code>O(V³)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V²)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>up to a few hundred places</li><li>all pairs needed</li><li>dense graphs</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>big sparse maps: run Dijkstra from each place that you need</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'floyd-warshall-1',
      title: 'Who can reach whom?',
      instructions: `<p>Write <code>reach(n, edges)</code>: a table of <code>True</code> and <code>False</code>. <code>table[i][j]</code> says if you can get from <code>i</code> to <code>j</code> along the arrows. Everybody reaches themselves.</p>`,
      starter: py`
def reach(n, edges):
    pass
`,
      hint: 'Start with the direct arrows and the diagonal. Then: t[i][j] = t[i][j] or (t[i][k] and t[k][j]).',
      solution: py`
def reach(n, edges):
    t = [[i == j for j in range(n)] for i in range(n)]
    for a, b in edges:
        t[a][b] = True
    for k in range(n):
        for i in range(n):
            if t[i][k]:
                for j in range(n):
                    t[i][j] = t[i][j] or t[k][j]
    return t
`,
      tests: py`
test('reach(3, [(0, 1), (1, 2)]) gives [[True, True, True], [False, True, True], [False, False, True]]', lambda: assert_equal(reach(3, [(0, 1), (1, 2)]), [[True, True, True], [False, True, True], [False, False, True]]))
test('reach(2, []) gives [[True, False], [False, True]]', lambda: assert_equal(reach(2, []), [[True, False], [False, True]]))
test('reach(3, [(0, 1), (1, 0)])[0] gives [True, True, False]', lambda: assert_equal(reach(3, [(0, 1), (1, 0)])[0], [True, True, False]))
`
    },
    {
      id: 'floyd-warshall-2',
      title: 'The best place for the post office',
      instructions: `<p><code>roads</code> is a list <code>(a, b, km)</code> in both directions between places 0 to <code>n − 1</code>. Everything is connected. Write <code>best_place(n, roads)</code>: the place whose <b>longest</b> way to any other place is the shortest. In a tie, the smallest number.</p>`,
      starter: py`
def best_place(n, roads):
    pass
`,
      hint: 'Compute all distances. For each place take the biggest number in its row. Then find the smallest of these.',
      solution: py`
def best_place(n, roads):
    INF = float("inf")
    d = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for a, b, km in roads:
        d[a][b] = min(d[a][b], km)
        d[b][a] = min(d[b][a], km)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                d[i][j] = min(d[i][j], d[i][k] + d[k][j])
    return min(range(n), key=lambda i: (max(d[i]), i))
`,
      tests: py`
test('best_place(3, [(0, 1, 5), (1, 2, 5)]) gives 1', lambda: assert_equal(best_place(3, [(0, 1, 5), (1, 2, 5)]), 1))
test('best_place(4, [(0, 1, 1), (1, 2, 1), (2, 3, 10)]) gives 2', lambda: assert_equal(best_place(4, [(0, 1, 1), (1, 2, 1), (2, 3, 10)]), 2))
test('best_place(1, []) gives 0', lambda: assert_equal(best_place(1, []), 0))
test('best_place(4, [(0, 1, 1), (1, 2, 1), (2, 3, 1), (3, 0, 1)]) gives 0', lambda: assert_equal(best_place(4, [(0, 1, 1), (1, 2, 1), (2, 3, 1), (3, 0, 1)]), 0))
`
    }
  ],
  quiz: [
    { q: 'Which loop must be outside?', options: ['The start <code>i</code>', 'The goal <code>j</code>', 'The stop on the way <code>k</code>'], answer: 2, explain: 'After round k, all ways that use only the stops 0 to k are right.' },
    { q: 'There are 100,000 places. Is Floyd-Warshall a good idea?', options: ['No: 100,000³ steps, and a table with 10 billion boxes', 'Yes, it has only three loops', 'Only if the graph has directions'], answer: 0, explain: 'Use it for a few hundred places.' },
    { q: 'What does <code>d[i][i] &lt; 0</code> mean?', options: ['Nothing, it is a rounding error', 'There is a negative cycle through i', 'i has no roads'], answer: 1, explain: 'You left home, came back, and it cost less than nothing.' }
  ],
  project: {
    id: 'floyd-warshall-p',
    title: 'A road is built',
    instructions: `<p>You already have the finished table <code>d</code> of all distances (both directions the same). Now one new road <code>(a, b, km)</code> opens. Do not run three loops again! Write <code>add_road(d, a, b, km)</code>: changes the table in <code>O(V²)</code> and returns how many <b>pairs</b> of places (<code>i &lt; j</code>) are now nearer to each other.</p>`,
    starter: py`
def add_road(d, a, b, km):
    pass
`,
    hint: 'A new shortest way uses the new road once: i to a, the road, b to j. Or the other way round. Read old numbers from the rows of a and b, so copy these first.',
    solution: py`
def add_road(d, a, b, km):
    n, better = len(d), 0
    from_a, from_b = d[a][:], d[b][:]
    for i in range(n):
        for j in range(i + 1, n):
            new = min(from_a[i] + km + from_b[j], from_b[i] + km + from_a[j])
            if new < d[i][j]:
                d[i][j] = d[j][i] = new
                better += 1
    return better
`,
    tests: py`
INF = float("inf")
@test("A short cut")
def _(): d = [[0, 3, 5, 6], [3, 0, 2, 3], [5, 2, 0, 1], [6, 3, 1, 0]]; assert_equal([add_road(d, 0, 3, 1), d], [2, [[0, 3, 2, 1], [3, 0, 2, 3], [2, 2, 0, 1], [1, 3, 1, 0]]])
@test("A useless road")
def _(): d = [[0, 1], [1, 0]]; assert_equal([add_road(d, 0, 1, 5), d], [0, [[0, 1], [1, 0]]])
@test("Two towns become one")
def _(): d = [[0, 2, INF, INF], [2, 0, INF, INF], [INF, INF, 0, 3], [INF, INF, 3, 0]]; assert_equal([add_road(d, 1, 2, 1), d[0]], [4, [0, 2, 3, 6]])
@test("Same as computing everything again")
def _():
    import random
    r = random.Random(3)
    def full(d):
        d = [x[:] for x in d]; n = len(d)
        for k in range(n):
            for i in range(n):
                for j in range(n): d[i][j] = min(d[i][j], d[i][k] + d[k][j])
        return d
    for _ in range(20):
        n = 7; d = [[0] * n for _ in range(n)]
        for i in range(n):
            for j in range(i): d[i][j] = d[j][i] = r.choice([INF, r.randrange(1, 30)])
        d = full(d); a, b = r.sample(range(n), 2); km = r.randrange(1, 9); e = [x[:] for x in d]; e[a][b] = min(e[a][b], km); e[b][a] = e[a][b]; add_road(d, a, b, km); assert_equal(d, full(e))
`
  }
});
