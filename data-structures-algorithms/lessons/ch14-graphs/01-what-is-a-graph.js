window.LESSONS.push({
  id: 'what-is-a-graph',
  title: 'What a Graph Is',
  summary: 'Things, and the connections between them. That is all, and it describes half the world.',
  sections: [
    {
      heading: 'Nodes and edges',
      html: `
        <p>A <b>graph</b> has <b>nodes</b> (also called vertices) and <b>edges</b> between them. In Parcel Town, the houses are the nodes and the roads are the edges. In a social network, the people are the nodes and the friendships are the edges.</p>
        <p>A tree is a graph too: one that is connected and has no circle.</p>`
    },
    {
      heading: 'The important words',
      html: `
        <ul><li><b>Neighbour</b>: two nodes with an edge between them.</li><li><b>Degree</b>: how many edges a node has.</li><li><b>Directed</b>: the edges have a direction, like one-way streets. "A follows B" does not mean that B follows A.</li><li><b>Weighted</b>: each edge has a number, such as metres or minutes.</li><li><b>Path</b>: a way from node to node along edges.</li><li><b>Cycle</b>: a path that comes back to its start without using an edge twice.</li><li><b>Connected</b>: from every node you can reach every other one.</li></ul>
        <p>The sum of all degrees is always twice the number of edges, because each edge has two ends.</p>`,
      examples: [
        { code: py`
roads = [("Ann", "Ben"), ("Ben", "Cleo"), ("Cleo", "Ann"), ("Cleo", "Dan")]

degree = {}
for a, b in roads:
    degree[a] = degree.get(a, 0) + 1
    degree[b] = degree.get(b, 0) + 1
print(degree)
print("sum of all degrees:", sum(degree.values()), " roads:", len(roads))
` }
      ]
    },
    {
      heading: 'How big can it get?',
      html: `
        <p>We write <code>V</code> for the number of nodes and <code>E</code> for the number of edges. With <code>V</code> nodes there can be up to <code>V · (V − 1) / 2</code> edges without direction. A road map is <b>sparse</b>: few edges for each node. A graph where nearly all are connected is <b>dense</b>. This decides which way of storing it is good, as you see in the next lesson.</p>`
    }
  ],
  exercises: [
    {
      id: 'what-is-a-graph-1',
      title: 'Everybody\'s degree',
      instructions: `<p>Write <code>degrees(nodes, edges)</code>: a dictionary node to degree. Edges have no direction. Nodes without edges get 0.</p>`,
      starter: py`
def degrees(nodes, edges):
    pass

print(degrees(["A", "B", "C"], [("A", "B")]))
`,
      hint: 'Begin with 0 for every node. Then add 1 for both ends of each edge.',
      solution: py`
def degrees(nodes, edges):
    count = {n: 0 for n in nodes}
    for a, b in edges:
        count[a] += 1
        count[b] += 1
    return count

print(degrees(["A", "B", "C"], [("A", "B")]))
`,
      tests: py`
test('degrees(["A", "B", "C"], [("A", "B")]) gives {"A": 1, "B": 1, "C": 0}', lambda: assert_equal(degrees(["A", "B", "C"], [("A", "B")]), {"A": 1, "B": 1, "C": 0}))
test('degrees([], []) gives {}', lambda: assert_equal(degrees([], []), {}))
test('degrees([1, 2, 3], [(1, 2), (2, 3), (3, 1)]) gives {1: 2, 2: 2, 3: 2}', lambda: assert_equal(degrees([1, 2, 3], [(1, 2), (2, 3), (3, 1)]), {1: 2, 2: 2, 3: 2}))
`
    },
    {
      id: 'what-is-a-graph-2',
      title: 'The town judge',
      instructions: `<p>There are <code>n</code> people, 1 to <code>n</code>. A pair <code>(a, b)</code> means: a trusts b. The judge trusts nobody, and everybody else trusts the judge. Write <code>find_judge(n, trust)</code>: the judge's number, or <code>-1</code>.</p>`,
      starter: py`
def find_judge(n, trust):
    pass
`,
      hint: 'Count: +1 for being trusted, −1 for trusting. The judge has n − 1.',
      solution: py`
def find_judge(n, trust):
    score = [0] * (n + 1)
    for a, b in trust:
        score[a] -= 1
        score[b] += 1
    for person in range(1, n + 1):
        if score[person] == n - 1:
            return person
    return -1
`,
      tests: py`
test('find_judge(2, [(1, 2)]) gives 2', lambda: assert_equal(find_judge(2, [(1, 2)]), 2))
test('find_judge(3, [(1, 3), (2, 3)]) gives 3', lambda: assert_equal(find_judge(3, [(1, 3), (2, 3)]), 3))
test('find_judge(3, [(1, 3), (2, 3), (3, 1)]) gives -1', lambda: assert_equal(find_judge(3, [(1, 3), (2, 3), (3, 1)]), -1))
test('find_judge(1, []) gives 1', lambda: assert_equal(find_judge(1, []), 1))
`
    }
  ],
  quiz: [
    { q: '"Mia follows Tom" on a photo app. Which kind of graph is this?', options: ['Directed', 'Weighted', 'A tree'], answer: 0, explain: 'Tom does not have to follow Mia.' },
    { q: 'A graph without directions has 7 edges. What is the sum of all degrees?', options: ['7', '14', '49'], answer: 1, explain: 'Every edge has two ends.' },
    { q: 'What is a connected graph without a cycle?', options: ['A dense graph', 'A path', 'A tree'], answer: 2, explain: 'With V nodes it has exactly V − 1 edges.' }
  ],
  project: {
    id: 'what-is-a-graph-p',
    title: 'Can you walk every road once?',
    instructions: `<p>In the old town of Königsberg people asked: can you take a walk that uses <b>every bridge exactly once</b>? In 1736 Leonhard Euler found the rule. The town must be connected, and at most two nodes may have an odd degree. With <b>0</b> odd nodes you even come back to the start.</p>
      <p>Write <code>walk_kind(edges)</code>: <code>"round trip"</code>, <code>"one way"</code> or <code>"impossible"</code>. Edges have no direction, and there may be several between the same two nodes. No edges: <code>"round trip"</code>.</p>`,
    starter: py`
def walk_kind(edges):
    pass

print(walk_kind([("A", "B"), ("B", "C"), ("C", "A")]))
`,
    hint: 'Count the degrees. To check if all is connected, start at one node and collect everything that you can reach.',
    solution: py`
def walk_kind(edges):
    if not edges:
        return "round trip"
    near = {}
    for a, b in edges:
        near.setdefault(a, []).append(b)
        near.setdefault(b, []).append(a)
    seen = {edges[0][0]}
    stack = list(seen)
    while stack:
        for n in near[stack.pop()]:
            if n not in seen:
                seen.add(n)
                stack.append(n)
    odd = sum(len(ns) % 2 for ns in near.values())
    if len(seen) < len(near) or odd > 2:
        return "impossible"
    return "one way" if odd else "round trip"

print(walk_kind([("A", "B"), ("B", "C"), ("C", "A")]))
`,
    tests: py`
test('walk_kind([("A", "B"), ("B", "C"), ("C", "A")]) gives "round trip"', lambda: assert_equal(walk_kind([("A", "B"), ("B", "C"), ("C", "A")]), "round trip"))
test('walk_kind([("A", "B"), ("B", "C")]) gives "one way"', lambda: assert_equal(walk_kind([("A", "B"), ("B", "C")]), "one way"))
test('walk_kind([("N", "K"), ("N", "K"), ("S", "K"), ("S", "K"), ("N", "E"), ("S", "E"), ("K", "E")]) gives "impo...', lambda: assert_equal(walk_kind([("N", "K"), ("N", "K"), ("S", "K"), ("S", "K"), ("N", "E"), ("S", "E"), ("K", "E")]), "impossible"))
test('walk_kind([("A", "B"), ("B", "A"), ("C", "D"), ("D", "C")]) gives "impossible"', lambda: assert_equal(walk_kind([("A", "B"), ("B", "A"), ("C", "D"), ("D", "C")]), "impossible"))
test('walk_kind([]) gives "round trip"', lambda: assert_equal(walk_kind([]), "round trip"))
`
  }
});
