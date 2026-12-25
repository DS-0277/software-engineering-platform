window.LESSONS.push({
  id: 'graph-problems',
  title: 'Problem Set: Graphs',
  summary: 'Six problems from easy to hard. The hard part is often to see the graph.',
  sections: [
    {
      heading: 'First ask: what is a node?',
      html: `
        <p>In many problems nobody says "graph". Ask yourself:</p>
        <ol><li>What are the <b>nodes</b>? People, fields, words, or whole situations ("I am here and have two keys").</li><li>What is an <b>edge</b>? What can change in one step?</li><li>What is the <b>question</b>? Fewest steps, everything reachable, an order, a cycle?</li></ol>`
    }
  ],
  exercises: [
    {
      id: 'graph-problems-1',
      title: '1. Where can you start?',
      instructions: `<p>In a directed graph without cycles, find the fewest nodes from which <b>all</b> others can be reached. Write <code>starts(n, edges)</code>: a sorted list. Nodes are 0 to <code>n − 1</code>.</p>`,
      starter: py`
def starts(n, edges):
    pass
`,
      hint: 'A node with an arrow coming in can be reached from another one. A node without must be a start.',
      solution: py`
def starts(n, edges):
    return sorted(set(range(n)) - {b for _, b in edges})
`,
      tests: py`
test('starts(6, [(0, 1), (0, 2), (2, 5), (3, 4), (4, 2)]) gives [0, 3]', lambda: assert_equal(starts(6, [(0, 1), (0, 2), (2, 5), (3, 4), (4, 2)]), [0, 3]))
test('starts(3, []) gives [0, 1, 2]', lambda: assert_equal(starts(3, []), [0, 1, 2]))
test('starts(2, [(1, 0)]) gives [1]', lambda: assert_equal(starts(2, [(1, 0)]), [1]))
`
    },
    {
      id: 'graph-problems-2',
      title: '2. A copy of the town',
      instructions: `<p>Nodes are objects with <code>name</code> and <code>near</code> (a list of nodes). Write <code>copy(node)</code>: a full copy of everything that can be reached, with <b>new</b> objects and the same connections. There can be cycles.</p>`,
      starter: py`
class Node:
    def __init__(self, name):
        self.name, self.near = name, []

def copy(node):
    pass
`,
      hint: 'Keep a dictionary old node -> new node. It is your "seen" at the same time.',
      solution: py`
class Node:
    def __init__(self, name):
        self.name, self.near = name, []

def copy(node):
    if node is None:
        return None
    new, stack = {node: Node(node.name)}, [node]
    while stack:
        old = stack.pop()
        for n in old.near:
            if n not in new:
                new[n] = Node(n.name)
                stack.append(n)
            new[old].near.append(new[n])
    return new[node]
`,
      tests: py`
def link(names, pairs):
    d = {n: Node(n) for n in names}
    for a, b in pairs: d[a].near.append(d[b]); d[b].near.append(d[a])
    return d
def walk(node):
    seen, st = {id(node): node}, [node]
    while st:
        for q in st.pop().near:
            if id(q) not in seen: seen[id(q)] = q; st.append(q)
    return seen
@test("The same town")
def _(): d = link("ABCD", ["AB", "BC", "CD", "DA", "AC"]); c = copy(d["A"]); f = lambda n: sorted((x.name, [y.name for y in x.near]) for x in walk(n).values()); assert_equal(f(c), f(d["A"]))
@test("But all houses are new")
def _(): d = link("ABC", ["AB", "BC", "CA"]); c = copy(d["A"]); assert_true(not set(walk(c)) & set(walk(d["A"])), "Some old nodes are still in the copy.")
@test("Nothing and one")
def _(): assert_equal([copy(None), copy(Node("X")).name], [None, "X"])
`
    },
    {
      id: 'graph-problems-3',
      title: '3. Closed-in land',
      instructions: `<p>In a grid of <code>#</code> (land) and <code>.</code> (water), write <code>closed_land(grid)</code>: how many land fields belong to islands that <b>do not touch the edge</b> of the map?</p>`,
      starter: py`
def closed_land(grid):
    pass
`,
      hint: 'Turn it round: first flood all land that starts at the edge. What is left is the answer.',
      solution: py`
def closed_land(grid):
    rows, cols = len(grid), len(grid[0])
    land = {(r, c) for r in range(rows) for c in range(cols) if grid[r][c] == "#"}
    stack = [(r, c) for r, c in land if r in (0, rows - 1) or c in (0, cols - 1)]
    land -= set(stack)
    while stack:
        r, c = stack.pop()
        for p in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if p in land:
                land.remove(p)
                stack.append(p)
    return len(land)
`,
      tests: py`
test('closed_land(["....", "#.#.", ".##.", "...."]) gives 3', lambda: assert_equal(closed_land(["....", "#.#.", ".##.", "...."]), 3))
test('closed_land([".##.", "..#.", "..#.", "...."]) gives 0', lambda: assert_equal(closed_land([".##.", "..#.", "..#.", "...."]), 0))
test('closed_land(["#"]) gives 0', lambda: assert_equal(closed_land(["#"]), 0))
test('closed_land(["....." , ".#.#.", "....#"]) gives 2', lambda: assert_equal(closed_land(["....." , ".#.#.", "....#"]), 2))
`
    },
    {
      id: 'graph-problems-4',
      title: '4. The lock',
      instructions: `<p>A lock has 4 wheels with the digits 0 to 9. One step turns <b>one</b> wheel by one place, in either direction (9 is next to 0). It starts at <code>0000</code>. If it ever shows a number from <code>dead</code>, it jams for ever. Write <code>turns(dead, goal)</code>: the fewest steps, or <code>-1</code>.</p>`,
      starter: py`
def turns(dead, goal):
    pass
`,
      hint: 'Each of the 10,000 numbers is a node with 8 neighbours. Fewest steps means BFS.',
      solution: py`
from collections import deque

def turns(dead, goal):
    dead = set(dead)
    if "0000" in dead:
        return -1
    steps, queue = {"0000": 0}, deque(["0000"])
    while queue:
        now = queue.popleft()
        if now == goal:
            return steps[now]
        for i in range(4):
            for d in (1, 9):
                new = now[:i] + str((int(now[i]) + d) % 10) + now[i + 1:]
                if new not in dead and new not in steps:
                    steps[new] = steps[now] + 1
                    queue.append(new)
    return -1
`,
      tests: py`
test('turns(["0201", "0101", "0102", "1212", "2002"], "0202") gives 6', lambda: assert_equal(turns(["0201", "0101", "0102", "1212", "2002"], "0202"), 6))
test('turns(["8888"], "0009") gives 1', lambda: assert_equal(turns(["8888"], "0009"), 1))
test('turns(["0000"], "8888") gives -1', lambda: assert_equal(turns(["0000"], "8888"), -1))
test('turns(["8887", "8889", "8878", "8898", "8788", "8988", "7888", "9888"], "8888") gives -1', lambda: assert_equal(turns(["8887", "8889", "8878", "8898", "8788", "8988", "7888", "9888"], "8888"), -1))
test('turns([], "5555") gives 20', lambda: assert_equal(turns([], "5555"), 20))
`
    },
    {
      id: 'graph-problems-5',
      title: '5. Safe places',
      instructions: `<p>In a directed graph <code>{node: [next nodes]}</code>, a node is <b>safe</b> if every walk from it ends sooner or later. Write <code>safe(graph)</code>: the sorted list of all safe nodes.</p>`,
      starter: py`
def safe(graph):
    pass
`,
      hint: 'Turn the arrows round and use Kahn\'s way. Nodes without outgoing arrows are safe. A node is safe when all its next nodes are safe.',
      solution: py`
def safe(graph):
    left = {n: len(out) for n, out in graph.items()}
    back = {n: [] for n in graph}
    for n, out in graph.items():
        for m in out:
            back[m].append(n)
    good = [n for n in graph if left[n] == 0]
    for n in good:
        for m in back[n]:
            left[m] -= 1
            if left[m] == 0:
                good.append(m)
    return sorted(good)
`,
      tests: py`
test('safe({0: [1, 2], 1: [2, 3], 2: [5], 3: [0], 4: [5], 5: [], 6: []}) gives [2, 4, 5, 6]', lambda: assert_equal(safe({0: [1, 2], 1: [2, 3], 2: [5], 3: [0], 4: [5], 5: [], 6: []}), [2, 4, 5, 6]))
test('safe({0: [0]}) gives []', lambda: assert_equal(safe({0: [0]}), []))
test('safe({0: [1], 1: []}) gives [0, 1]', lambda: assert_equal(safe({0: [1], 1: []}), [0, 1]))
test('safe({}) gives []', lambda: assert_equal(safe({}), []))
`
    }
  ],
  quiz: [
    { q: '"Fewest moves to solve a puzzle." What are the nodes?', options: ['The moves', 'The situations of the puzzle', 'The players'], answer: 1, explain: 'A move is an edge: it leads from one situation to the next.' },
    { q: '"Which courses must I take first?" Which method?', options: ['BFS', 'Two colours', 'Topological sort'], answer: 2, explain: 'Tasks that wait for others.' },
    { q: '"Which computers are cut off from the network?" Which method?', options: ['Any search from one computer: what is not reached is cut off', 'A heap', 'Binary search'], answer: 0, explain: 'BFS and DFS both find everything that can be reached.' }
  ],
  project: {
    id: 'graph-problems-p',
    title: '6. Flights with every ticket',
    instructions: `<p>You have a list of tickets <code>(from, to)</code>. Write <code>route(tickets, start)</code>: a journey that begins at <code>start</code> and uses <b>every ticket exactly once</b>, as a list of airports. The tests always allow one. If several are possible, take the first in alphabetical order. Remember Euler from Lesson 1!</p>
      <p>Hierholzer's method: go on as long as you have tickets, always to the smallest airport. When you are stuck, write the airport down and go back one step. At the end, turn the written list round.</p>`,
    starter: py`
def route(tickets, start):
    pass

print(route([("MUC", "LHR"), ("JFK", "MUC"), ("SFO", "SJC"), ("LHR", "SFO")], "JFK"))
`,
    hint: 'Sort each list of destinations backwards, so that pop() gives the smallest. Use a stack: while the top has tickets, push the next one. Otherwise move the top to the answer.',
    solution: py`
def route(tickets, start):
    to = {}
    for a, b in sorted(tickets, reverse=True):
        to.setdefault(a, []).append(b)
    stack, out = [start], []
    while stack:
        if to.get(stack[-1]):
            stack.append(to[stack[-1]].pop())
        else:
            out.append(stack.pop())
    return out[::-1]

print(route([("MUC", "LHR"), ("JFK", "MUC"), ("SFO", "SJC"), ("LHR", "SFO")], "JFK"))
`,
    tests: py`
test('route([("MUC", "LHR"), ("JFK", "MUC"), ("SFO", "SJC"), ("LHR", "SFO")], "JFK") gives ["JFK", "MUC", "LHR", ...', lambda: assert_equal(route([("MUC", "LHR"), ("JFK", "MUC"), ("SFO", "SJC"), ("LHR", "SFO")], "JFK"), ["JFK", "MUC", "LHR", "SFO", "SJC"]))
test('route([("JFK", "SFO"), ("JFK", "ATL"), ("SFO", "ATL"), ("ATL", "JFK"), ("ATL", "SFO")], "JFK") gives ["JFK"...', lambda: assert_equal(route([("JFK", "SFO"), ("JFK", "ATL"), ("SFO", "ATL"), ("ATL", "JFK"), ("ATL", "SFO")], "JFK"), ["JFK", "ATL", "JFK", "SFO", "ATL", "SFO"]))
test('route([("A", "K"), ("A", "N"), ("N", "A")], "A") gives ["A", "N", "A", "K"]', lambda: assert_equal(route([("A", "K"), ("A", "N"), ("N", "A")], "A"), ["A", "N", "A", "K"]))
test('route([], "A") gives ["A"]', lambda: assert_equal(route([], "A"), ["A"]))
test('len(route([(0, 0)] * 3000, 0)) gives 3001', lambda: assert_equal(len(route([(0, 0)] * 3000, 0)), 3001))
`
  }
});
