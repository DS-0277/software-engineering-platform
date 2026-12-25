window.LESSONS.push({
  id: 'weak-points',
  title: 'Strong Parts and Weak Points',
  summary: 'Which road must never be closed? And in which part of town can everybody reach everybody?',
  sections: [
    {
      heading: 'Bridges and cut nodes',
      html: `
        <p>An edge is a <b>bridge</b> if the graph falls apart without it. A node is a <b>cut node</b> if the graph falls apart without it. In a computer network, these are the dangerous places. If one of them breaks, somebody is offline.</p>
        <p>A road that is part of a cycle is never a bridge: there is another way round.</p>`
    },
    {
      heading: 'Find all bridges with one search',
      html: `
        <p>You could close each road and search again: <code>O(E · (V + E))</code>. Tarjan's method needs only <b>one</b> DFS.</p>
        <p>Number the nodes in the order in which you find them. For each node note also <code>low</code>: the smallest number that you can reach from its subtree <b>with one extra edge back up</b>. Look at the tree edge from <code>a</code> down to <code>b</code>. If <code>low[b] &gt; number[a]</code>, then nothing below reaches up past this edge. So it is a bridge.</p>`,
      examples: [
        { code: py`
def bridges(graph):
    number, low, found = {}, {}, []
    def visit(node, parent):
        number[node] = low[node] = len(number)
        for near in graph[node]:
            if near == parent:
                continue
            if near in number:                             # an edge back up
                low[node] = min(low[node], number[near])
            else:
                visit(near, node)
                low[node] = min(low[node], low[near])
                if low[near] > number[node]:
                    found.append((node, near))
    for node in graph:
        if node not in number:
            visit(node, None)
    return found

town = {"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B", "D"], "D": ["C", "E", "F"],
        "E": ["D", "F"], "F": ["D", "E"]}
print(bridges(town))
` }
      ]
    },
    {
      heading: 'Strong parts, with one-way streets',
      html: `
        <p>In a directed graph, a <b>strongly connected component</b> (SCC) is a group in which everybody can reach everybody <b>and come back</b>. Kosaraju's method finds them with two searches:</p>
        <ol><li>DFS through the graph. Note the nodes in the order in which they are <b>finished</b>.</li><li>Turn all arrows round. Take the nodes from the last finished to the first, and search from each new one. Each search finds exactly one strong part.</li></ol>
        <p>If you make one big node from each strong part, the result has no cycles. So you can sort it topologically.</p>`,
      examples: [
        { code: py`
def strong_parts(graph):
    order, seen = [], set()
    def go(node, g, out):
        seen.add(node)
        for near in g.get(node, []):
            if near not in seen:
                go(near, g, out)
        out.append(node)                       # finished
    for node in graph:
        if node not in seen:
            go(node, graph, order)
    back = {n: [] for n in graph}
    for a in graph:
        for b in graph[a]:
            back[b].append(a)
    seen.clear()
    parts = []
    for node in reversed(order):
        if node not in seen:
            part = []
            go(node, back, part)
            parts.append(sorted(part))
    return parts

print(strong_parts({"A": ["B"], "B": ["C"], "C": ["A", "D"], "D": ["E"], "E": ["D"]}))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Bridges, cut nodes, strong parts <code>O(V + E)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>weak points in networks</li><li>groups of pages that link to each other</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>small graphs, once: closing each edge and searching again is simpler</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'weak-points-1',
      title: 'Is it a bridge?',
      instructions: `<p>Write <code>is_bridge(graph, a, b)</code> the simple way: can you still get from <code>a</code> to <code>b</code> without the edge between them?</p>`,
      starter: py`
def is_bridge(graph, a, b):
    pass
`,
      hint: 'Search from a, but never use the step a to b or b to a. If b is not reached, it is a bridge.',
      solution: py`
def is_bridge(graph, a, b):
    seen, stack = {a}, [a]
    while stack:
        node = stack.pop()
        for near in graph[node]:
            if {node, near} == {a, b} or near in seen:
                continue
            seen.add(near)
            stack.append(near)
    return b not in seen
`,
      tests: py`
G = {"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B", "D"], "D": ["C"]}
@test("In a triangle: no")
def _(): assert_equal([is_bridge(G, "A", "B"), is_bridge(G, "C", "A")], [False, False])
@test("The only way: yes")
def _(): assert_equal([is_bridge(G, "C", "D"), is_bridge(G, "D", "C")], [True, True])
`
    },
    {
      id: 'weak-points-2',
      title: 'Everybody can reach everybody',
      instructions: `<p>Write <code>all_strong(graph)</code>: is the whole directed graph one strong part? You do not need the full method. Search once from any node, turn the arrows round, and search again from the <b>same</b> node.</p>`,
      starter: py`
def all_strong(graph):
    pass
`,
      hint: 'If the start reaches all, and all reach the start (that is the search with turned arrows), then everybody can go to everybody through the start.',
      solution: py`
def all_strong(graph):
    def reach(g, start):
        seen, stack = {start}, [start]
        while stack:
            for near in g[stack.pop()]:
                if near not in seen:
                    seen.add(near)
                    stack.append(near)
        return len(seen) == len(g)
    if not graph:
        return True
    back = {n: [] for n in graph}
    for a in graph:
        for b in graph[a]:
            back[b].append(a)
    start = next(iter(graph))
    return reach(graph, start) and reach(back, start)
`,
      tests: py`
test('all_strong({"A": ["B"], "B": ["C"], "C": ["A"]}) gives True', lambda: assert_equal(all_strong({"A": ["B"], "B": ["C"], "C": ["A"]}), True))
test('all_strong({"A": ["B"], "B": []}) gives False', lambda: assert_equal(all_strong({"A": ["B"], "B": []}), False))
test('all_strong({"A": ["B", "C"], "B": ["A"], "C": []}) gives False', lambda: assert_equal(all_strong({"A": ["B", "C"], "B": ["A"], "C": []}), False))
test('all_strong({"A": []}) gives True', lambda: assert_equal(all_strong({"A": []}), True))
test('all_strong({}) gives True', lambda: assert_equal(all_strong({}), True))
`
    }
  ],
  quiz: [
    { q: 'When is a road surely <b>not</b> a bridge?', options: ['When it is part of a cycle', 'When it is long', 'When its ends have a high degree'], answer: 0, explain: 'Then there is another way round.' },
    { q: 'What does <code>low[b]</code> tell you?', options: ['The degree of b', 'How far up you can get from b\'s subtree with one edge back', 'The distance from the start'], answer: 1, explain: 'If it does not get past a, then the edge from a to b is the only connection.' },
    { q: 'What is true inside a strongly connected component?', options: ['All nodes are neighbours', 'There are no cycles', 'From each node you can get to each other node and back'], answer: 2, explain: 'This needs cycles, because the edges have a direction.' }
  ],
  project: {
    id: 'weak-points-p',
    title: 'Cut nodes',
    instructions: `<p>Write <code>cut_nodes(graph)</code>: the sorted list of all nodes whose removal makes the graph fall into more parts. The graph has no directions. Use <code>number</code> and <code>low</code>:</p>
      <ul><li>A node <code>a</code> that is <b>not</b> a start: it is a cut node if a child <code>b</code> has <code>low[b] &gt;= number[a]</code>.</li><li>A <b>start</b> node of the search is a cut node if it has two or more children in the search tree.</li></ul>`,
    starter: py`
def cut_nodes(graph):
    pass

print(cut_nodes({"A": ["B"], "B": ["A", "C"], "C": ["B"]}))
`,
    hint: 'Take the code for the bridges. Count the children in the search tree. Collect the nodes in a set, because one can be found several times.',
    solution: py`
def cut_nodes(graph):
    number, low, found = {}, {}, set()
    def visit(node, parent):
        number[node] = low[node] = len(number)
        children = 0
        for near in graph[node]:
            if near == parent:
                continue
            if near in number:
                low[node] = min(low[node], number[near])
            else:
                children += 1
                visit(near, node)
                low[node] = min(low[node], low[near])
                if parent is not None and low[near] >= number[node]:
                    found.add(node)
        if parent is None and children > 1:
            found.add(node)
    for node in graph:
        if node not in number:
            visit(node, None)
    return sorted(found)

print(cut_nodes({"A": ["B"], "B": ["A", "C"], "C": ["B"]}))
`,
    tests: py`
def slow(g):
    def parts(skip):
        seen, n = {skip}, 0
        for s in g:
            if s not in seen:
                n += 1; seen.add(s); st = [s]
                while st:
                    for q in g[st.pop()]:
                        if q not in seen: seen.add(q); st.append(q)
        return n
    return sorted(x for x in g if parts(x) > parts(object()) - (not g[x]))
@test("A chain")
def _(): assert_equal(cut_nodes({"A": ["B"], "B": ["A", "C"], "C": ["B"]}), ["B"])
@test("A triangle has none")
def _(): assert_equal(cut_nodes({1: [2, 3], 2: [1, 3], 3: [1, 2]}), [])
@test("Two triangles that share a node")
def _(): assert_equal(cut_nodes({1: [2, 3], 2: [1, 3], 3: [1, 2, 4, 5], 4: [3, 5], 5: [3, 4]}), [3])
@test("Alone")
def _(): assert_equal(cut_nodes({1: []}), [])
@test("Random towns")
def _():
    import random
    r = random.Random(4)
    for _ in range(60):
        n = r.randrange(2, 9); g = {i: [] for i in range(n)}
        for a in range(n):
            for b in range(a):
                if r.random() < 0.3: g[a].append(b); g[b].append(a)
        assert_equal(cut_nodes(g), slow(g), f"Wrong for {g}")
`
  }
});
