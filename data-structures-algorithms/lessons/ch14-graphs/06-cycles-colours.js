window.LESSONS.push({
  id: 'cycles-colours',
  title: 'Cycles and Two Colours',
  summary: 'Is there a circle somewhere? And can you paint all houses in two colours, so that no neighbours match?',
  sections: [
    {
      heading: 'A cycle without directions',
      html: `
        <p>Search through the graph. If you meet a node that you know already, and it is <b>not the one you just came from</b>, there is a cycle.</p>`
    },
    {
      heading: 'A cycle with directions',
      html: `
        <p>With arrows it is different. If you meet a finished node again, that is fine: two ways can lead to the same place. It is a cycle only if you meet a node that is <b>still on your current way</b>. So use three states: new, on the way, finished.</p>
        <p>In the second graph the key lies in the locked car, and you need the key to open the car. Nothing can ever happen. This is called a <b>deadlock</b>, and it is a cycle in a directed graph.</p>`,
      examples: [
        { code: py`
def has_cycle(graph):
    ON_THE_WAY, FINISHED = 1, 2
    state = {}
    def visit(node):
        state[node] = ON_THE_WAY
        for near in graph.get(node, []):
            if state.get(near) == ON_THE_WAY:
                return True                       # back to our own way
            if near not in state and visit(near):
                return True
        state[node] = FINISHED
        return False
    return any(visit(node) for node in graph if node not in state)

print(has_cycle({"eggs": ["bowl"], "flour": ["bowl"], "bowl": ["oven"]}))
print(has_cycle({"key": ["car"], "car": ["key"]}))
` }
      ]
    },
    {
      heading: 'Two colours',
      html: `
        <p>Can you paint every house blue or orange so that neighbours always differ? Then the graph is called <b>bipartite</b>: it has two sides, and edges go only from one side to the other. Examples: students and courses, workers and jobs.</p>
        <p>Just try it. Paint the first house blue, its neighbours orange, their neighbours blue, and so on. If two neighbours get the same colour, it is impossible. The rule behind it: it works exactly when there is <b>no cycle with an odd number of nodes</b>.</p>`,
      examples: [
        { code: py`
def two_colours(graph):
    colour = {}
    for start in graph:
        if start in colour:
            continue
        colour[start] = "blue"
        stack = [start]
        while stack:
            node = stack.pop()
            for near in graph[node]:
                if near not in colour:
                    colour[near] = "orange" if colour[node] == "blue" else "blue"
                    stack.append(near)
                elif colour[near] == colour[node]:
                    return None
    return colour

print(two_colours({"A": ["B", "D"], "B": ["A", "C"], "C": ["B", "D"], "D": ["A", "C"]}))
print(two_colours({"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B"]}))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Cycle check, two colours <code>O(V + E)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>deadlocks, imports that go in a circle, splitting into two teams</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>three or more colours: that is a really hard problem (Chapter 21)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'cycles-colours-1',
      title: 'A circle of friends',
      instructions: `<p>Write <code>has_circle(n, edges)</code>: nodes 0 to <code>n − 1</code>, edges without direction, no edge twice. Is there a cycle anywhere?</p>`,
      starter: py`
def has_circle(n, edges):
    pass
`,
      hint: 'Remember from where you came. Or count: a part with k nodes and k or more edges has a cycle.',
      solution: py`
def has_circle(n, edges):
    near = {i: [] for i in range(n)}
    for a, b in edges:
        near[a].append(b)
        near[b].append(a)
    seen = set()
    for start in range(n):
        if start in seen:
            continue
        seen.add(start)
        stack = [(start, None)]
        while stack:
            node, before = stack.pop()
            for q in near[node]:
                if q == before:
                    continue
                if q in seen:
                    return True
                seen.add(q)
                stack.append((q, node))
    return False
`,
      tests: py`
test('has_circle(3, [(0, 1), (1, 2), (2, 0)]) gives True', lambda: assert_equal(has_circle(3, [(0, 1), (1, 2), (2, 0)]), True))
test('has_circle(3, [(0, 1), (1, 2)]) gives False', lambda: assert_equal(has_circle(3, [(0, 1), (1, 2)]), False))
test('has_circle(5, [(0, 1), (2, 3), (3, 4), (4, 2)]) gives True', lambda: assert_equal(has_circle(5, [(0, 1), (2, 3), (3, 4), (4, 2)]), True))
test('has_circle(1, []) gives False', lambda: assert_equal(has_circle(1, []), False))
`
    },
    {
      id: 'cycles-colours-2',
      title: 'Two teams',
      instructions: `<p>Some people do not like each other: <code>pairs</code>. Write <code>two_teams(n, pairs)</code>: can people 1 to <code>n</code> be split into two teams, so that nobody is with someone they do not like?</p>`,
      starter: py`
def two_teams(n, pairs):
    pass
`,
      hint: 'It is the question of the two colours. Do not forget separate parts.',
      solution: py`
def two_teams(n, pairs):
    near = {i: [] for i in range(1, n + 1)}
    for a, b in pairs:
        near[a].append(b)
        near[b].append(a)
    team = {}
    for start in near:
        if start in team:
            continue
        team[start], stack = 0, [start]
        while stack:
            p = stack.pop()
            for q in near[p]:
                if q not in team:
                    team[q] = 1 - team[p]
                    stack.append(q)
                elif team[q] == team[p]:
                    return False
    return True
`,
      tests: py`
test('two_teams(4, [(1, 2), (1, 3), (2, 4)]) gives True', lambda: assert_equal(two_teams(4, [(1, 2), (1, 3), (2, 4)]), True))
test('two_teams(3, [(1, 2), (1, 3), (2, 3)]) gives False', lambda: assert_equal(two_teams(3, [(1, 2), (1, 3), (2, 3)]), False))
test('two_teams(5, [(1, 2), (2, 3), (3, 4), (4, 5), (1, 5)]) gives False', lambda: assert_equal(two_teams(5, [(1, 2), (2, 3), (3, 4), (4, 5), (1, 5)]), False))
test('two_teams(3, []) gives True', lambda: assert_equal(two_teams(3, []), True))
`
    }
  ],
  quiz: [
    { q: 'In a directed graph you meet a <b>finished</b> node again. Is it a cycle?', options: ['No, only a second way to the same place', 'Yes', 'Only if it is the start'], answer: 0, explain: 'It is a cycle only if the node is still on your current way.' },
    { q: 'Which graph cannot be painted in two colours?', options: ['A square', 'A tree', 'A triangle'], answer: 2, explain: 'It is a cycle with an odd number of nodes.' },
    { q: 'Program a waits for b, b waits for c, c waits for a. What is this?', options: ['A tree', 'A deadlock: a cycle of waiting', 'A queue'], answer: 1, explain: 'Nobody can ever go on. Databases search for such cycles and stop one of the programs.' }
  ],
  project: {
    id: 'cycles-colours-p',
    title: 'Show me the circle',
    instructions: `<p>Programs import each other. Write <code>import_circle(imports)</code>: <code>imports</code> is a dictionary name to list of names. Return one cycle as a list that starts and ends with the same name, for example <code>["a", "b", "a"]</code>. Or <code>[]</code> if there is none. A good error message needs this!</p>`,
    starter: py`
def import_circle(imports):
    pass

print(import_circle({"a": ["b"], "b": ["c"], "c": ["a"]}))
`,
    hint: 'Keep the current way as a list. When the next name is already on the way at position i, the answer is way[i:] + [name].',
    solution: py`
def import_circle(imports):
    finished, way = set(), []
    def visit(name):
        if name in way:
            return way[way.index(name):] + [name]
        if name in finished:
            return []
        way.append(name)
        for other in imports.get(name, []):
            if circle := visit(other):
                return circle
        way.pop()
        finished.add(name)
        return []
    for name in imports:
        if circle := visit(name):
            return circle
    return []

print(import_circle({"a": ["b"], "b": ["c"], "c": ["a"]}))
`,
    tests: py`
def good(c, g): return len(c) > 1 and c[0] == c[-1] and all(b in g.get(a, []) for a, b in zip(c, c[1:])) and len(set(c)) == len(c) - 1
@test("Three in a circle")
def _(): g = {"a": ["b"], "b": ["c"], "c": ["a"]}; c = import_circle(g); assert_true(good(c, g), f"Not a circle: {c}")
@test("The way into the circle is not part of it")
def _(): g = {"main": ["x"], "x": ["y"], "y": ["z", "x"], "z": []}; c = import_circle(g); assert_true(good(c, g) and "main" not in c, f"Not a circle: {c}")
@test("Two ways are no circle")
def _(): assert_equal(import_circle({"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}), [])
@test("It imports itself")
def _(): assert_equal(import_circle({"a": ["a"]}), ["a", "a"])
@test("Quick with many ways")
def _(): assert_equal(import_circle({i: [i + 1, i + 2] for i in range(300)}), [])
`
  }
});
