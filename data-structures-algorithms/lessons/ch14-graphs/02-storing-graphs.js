window.LESSONS.push({
  id: 'storing-graphs',
  title: 'Storing a Graph',
  summary: 'A list of edges, a table, or a list of neighbours for each node. The choice decides how quick everything else is.',
  sections: [
    {
      heading: 'Three ways',
      html: `
        <p><b>1. Edge list.</b> Just write down all the edges: <code>[("A", "B"), ("B", "C")]</code>. Short and simple. But to find the neighbours of <code>A</code> you must read all of it.</p>
        <p><b>2. Adjacency matrix.</b> A table with a row and a column for each node. A 1 means: there is an edge. To check one edge costs <code>O(1)</code>. But the table has <code>V²</code> boxes, even if there are only a few roads.</p>
        <p><b>3. Adjacency list.</b> For each node a list of its neighbours. It needs only as much space as there are nodes and edges, and the neighbours are ready. <b>This is the usual way.</b> In Python it is a dictionary of lists or sets.</p>`,
      examples: [
        { code: py`
from collections import defaultdict

def neighbours(edges, directed=False):
    graph = defaultdict(list)
    for a, b in edges:
        graph[a].append(b)
        if not directed:
            graph[b].append(a)        # the road goes both ways
    return graph

town = neighbours([("A", "B"), ("B", "C"), ("C", "A"), ("C", "D")])
for node, near in town.items():
    print(node, near)
` }
      ],
      tip: '<code>defaultdict</code> makes a new entry when you only <b>look</b> at a missing key. While you loop over the graph, that can cause the error "dictionary changed size during iteration". Use <code>graph.get(node, [])</code> there.'
    },
    {
      heading: 'Weights',
      html: `
        <p>For a weighted graph, store pairs: <code>graph["A"] = [("B", 4), ("C", 7)]</code>, or a dictionary inside: <code>graph["A"]["B"] = 4</code>.</p>`
    },
    {
      heading: 'Graphs that nobody stores',
      html: `
        <p>Often you do not need to store anything. In a maze, the neighbours of a field are the four fields around it. You compute them when you need them. A graph can even be endless, such as all positions of a chess game.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>List: all neighbours <code>O(degree)</code></li><li>Matrix: is there an edge? <code>O(1)</code></li><li>Edge list: anything <code>O(E)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>list V + E, matrix V², edge list E</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>list: nearly always</li><li>matrix: small or dense graphs</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>matrix for a big road map</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'storing-graphs-1',
      title: 'Build it',
      instructions: `<p>Write <code>build(nodes, edges)</code>: a dictionary node to <b>sorted list</b> of neighbours, without directions. Nodes without edges must be there too.</p>`,
      starter: py`
def build(nodes, edges):
    pass

print(build(["A", "B", "C", "D"], [("C", "A"), ("A", "B")]))
`,
      hint: 'Start with an empty list for each node. Add both directions. Sort at the end.',
      solution: py`
def build(nodes, edges):
    graph = {n: [] for n in nodes}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    for near in graph.values():
        near.sort()
    return graph

print(build(["A", "B", "C", "D"], [("C", "A"), ("A", "B")]))
`,
      tests: py`
test('build(["A", "B", "C", "D"], [("C", "A"), ("A", "B")]) gives {"A": ["B", "C"], "B": ["A"], "C": ["A"], "D": []}', lambda: assert_equal(build(["A", "B", "C", "D"], [("C", "A"), ("A", "B")]), {"A": ["B", "C"], "B": ["A"], "C": ["A"], "D": []}))
test('build([], []) gives {}', lambda: assert_equal(build([], []), {}))
test('build([1, 2], [(2, 1)]) gives {1: [2], 2: [1]}', lambda: assert_equal(build([1, 2], [(2, 1)]), {1: [2], 2: [1]}))
`
    },
    {
      id: 'storing-graphs-2',
      title: 'Table and list',
      instructions: `<p>Write <code>to_matrix(graph)</code> for a graph <code>{0: [1, 2], 1: [0], …}</code> with the nodes <code>0</code> to <code>n − 1</code>: a list of rows with 0 and 1. And <code>to_list(matrix)</code>: the way back.</p>`,
      starter: py`
def to_matrix(graph):
    pass

def to_list(matrix):
    pass
`,
      hint: 'Make a table full of zeros with [[0] * n for _ in range(n)], not [[0] * n] * n. The second one has the same row n times!',
      solution: py`
def to_matrix(graph):
    n = len(graph)
    table = [[0] * n for _ in range(n)]
    for a, near in graph.items():
        for b in near:
            table[a][b] = 1
    return table

def to_list(matrix):
    return {a: [b for b, x in enumerate(row) if x] for a, row in enumerate(matrix)}
`,
      tests: py`
test('to_matrix({0: [1, 2], 1: [0], 2: [0]}) gives [[0, 1, 1], [1, 0, 0], [1, 0, 0]]', lambda: assert_equal(to_matrix({0: [1, 2], 1: [0], 2: [0]}), [[0, 1, 1], [1, 0, 0], [1, 0, 0]]))
test('to_list([[0, 1], [0, 0]]) gives {0: [1], 1: []}', lambda: assert_equal(to_list([[0, 1], [0, 0]]), {0: [1], 1: []}))
test('to_matrix({}) gives []', lambda: assert_equal(to_matrix({}), []))
test('to_list(to_matrix({0: [2], 1: [], 2: [0, 1]})) gives {0: [2], 1: [], 2: [0, 1]}', lambda: assert_equal(to_list(to_matrix({0: [2], 1: [], 2: [0, 1]})), {0: [2], 1: [], 2: [0, 1]}))
`
    }
  ],
  quiz: [
    { q: 'A road map with 1,000,000 towns and 3,000,000 roads. How do you store it?', options: ['As a matrix', 'As lists of neighbours', 'As one long text'], answer: 1, explain: 'The matrix would have 1,000,000,000,000 boxes, nearly all of them 0.' },
    { q: 'What is the matrix best at?', options: ['Saving memory', 'Going through all neighbours', 'Checking at once if there is an edge between two nodes'], answer: 2, explain: 'It is one look into a table. A set of neighbours for each node can do it too, on average.' },
    { q: 'The road goes both ways. How often does it appear in the adjacency list?', options: ['Twice', 'Once', 'Four times'], answer: 0, explain: 'Once in the list of each end.' }
  ],
  project: {
    id: 'storing-graphs-p',
    title: 'Turn all arrows round',
    instructions: `<p>Write a class <code>Links</code> for web pages: <code>add(a, b)</code>: page <code>a</code> links to page <code>b</code>. <code>out(a)</code> and <code>into(a)</code>: sorted lists of the pages that <code>a</code> links to, and of those that link to <code>a</code>. <code>drop(a)</code>: the page disappears with all its links. Each method must only touch what it needs, not all links.</p>`,
    starter: py`
class Links:
    def __init__(self):
        pass
`,
    hint: 'Keep two dictionaries of sets: one for the arrows as they are, one for the arrows turned round. Change both each time.',
    solution: py`
class Links:
    def __init__(self):
        self.to, self.back = {}, {}

    def add(self, a, b):
        self.to.setdefault(a, set()).add(b)
        self.back.setdefault(b, set()).add(a)

    def out(self, a):
        return sorted(self.to.get(a, ()))

    def into(self, a):
        return sorted(self.back.get(a, ()))

    def drop(self, a):
        for b in self.to.pop(a, set()):
            self.back[b].discard(a)
        for b in self.back.pop(a, set()):
            if b in self.to:
                self.to[b].discard(a)
`,
    tests: py`
def web():
    w = Links()
    for a, b in ("ab", "ac", "bc", "ca", "dc", "aa"): w.add(a, b)
    return w
@test("Out and in")
def _(): w = web(); assert_equal([w.out("a"), w.into("c"), w.out("x"), w.into("d")], [["a", "b", "c"], ["a", "b", "d"], [], []])
@test("The same link twice")
def _(): w = web(); w.add("a", "b"); assert_equal(w.into("b"), ["a"])
@test("Drop a page")
def _(): w = web(); w.drop("a"); assert_equal([w.out("a"), w.into("b"), w.out("c"), w.into("c"), w.into("a")], [[], [], [], ["b", "d"], []])
@test("Drop touches only what it needs")
def _():
    from time import perf_counter
    w = Links()
    for i in range(20000): w.add(i, i + 1)
    s = perf_counter()
    for i in range(0, 20000, 2): w.drop(i)
    assert_true(perf_counter() - s < 1, "Too slow: drop must not go through all pages.")
`
  }
});
