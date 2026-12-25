window.LESSONS.push({
  id: 'which-graph-algorithm',
  title: 'Which Graph Algorithm?',
  summary: 'One map for two chapters. A few questions lead you to the right method.',
  sections: [
    {
      heading: 'Ask in this order',
      html: `
        <ol><li>Do I want a <b>way</b>, a <b>net</b>, an <b>order</b>, <b>groups</b> or a <b>flow</b>?</li><li>For a way: do all edges cost the same? Can a cost be negative? One start or all pairs?</li><li>How big is the graph? <code>O(V³)</code> is fine for 200 nodes, but not for 200,000.</li></ol>
        <p>Look at the last three: one function, and only the rule for the new value changes. "Lowest highest" is the way whose biggest road is as small as possible.</p>`,
      examples: [
        { code: py`
import heapq
from collections import deque

graph = {"A": {"B": 7, "C": 2}, "B": {"A": 7, "C": 1, "D": 2}, "C": {"A": 2, "B": 1, "D": 9}, "D": {"B": 2, "C": 9}}

def bfs(start):                             # fewest roads
    d, q = {start: 0}, deque([start])
    while q:
        a = q.popleft()
        for b in graph[a]:
            if b not in d:
                d[b] = d[a] + 1
                q.append(b)
    return d

def best_first(start, value):               # Dijkstra and Prim differ in ONE thing
    done, heap = {}, [(0, start)]
    while heap:
        v, a = heapq.heappop(heap)
        if a not in done:
            done[a] = v
            for b, w in graph[a].items():
                heapq.heappush(heap, (value(v, w), b))
    return done

print("fewest roads:  ", bfs("A"))
print("shortest ways: ", best_first("A", lambda v, w: v + w))
print("cheapest net:  ", sum(best_first("A", lambda v, w: w).values()))
print("lowest highest:", best_first("A", max))
` }
      ]
    }
  ],
  exercises: [
    {
      id: 'which-graph-algorithm-1',
      title: 'The right tool',
      instructions: `<p>Write <code>choose(question, same_cost, negative)</code>. <code>question</code> is one of <code>"way"</code>, <code>"all ways"</code>, <code>"net"</code>, <code>"order"</code>, <code>"groups"</code>. Return the name:</p>
        <ul><li><code>"net"</code>: <code>"Kruskal"</code>; <code>"order"</code>: <code>"topological sort"</code>; <code>"groups"</code>: <code>"union-find"</code>; <code>"all ways"</code>: <code>"Floyd-Warshall"</code></li><li><code>"way"</code>: <code>"BFS"</code> if all costs are the same, otherwise <code>"Bellman-Ford"</code> if some are negative, otherwise <code>"Dijkstra"</code>.</li></ul>`,
      starter: py`
def choose(question, same_cost=False, negative=False):
    pass
`,
      hint: 'A dictionary for the simple ones, then two ifs.',
      solution: py`
def choose(question, same_cost=False, negative=False):
    simple = {"net": "Kruskal", "order": "topological sort", "groups": "union-find", "all ways": "Floyd-Warshall"}
    if question in simple:
        return simple[question]
    if same_cost:
        return "BFS"
    return "Bellman-Ford" if negative else "Dijkstra"
`,
      tests: py`
test('choose("net") gives "Kruskal"', lambda: assert_equal(choose("net"), "Kruskal"))
test('choose("way", same_cost=True) gives "BFS"', lambda: assert_equal(choose("way", same_cost=True), "BFS"))
test('choose("way", negative=True) gives "Bellman-Ford"', lambda: assert_equal(choose("way", negative=True), "Bellman-Ford"))
test('choose("way") gives "Dijkstra"', lambda: assert_equal(choose("way"), "Dijkstra"))
test('choose("order") gives "topological sort"', lambda: assert_equal(choose("order"), "topological sort"))
test('choose("all ways") gives "Floyd-Warshall"', lambda: assert_equal(choose("all ways"), "Floyd-Warshall"))
`
    },
    {
      id: 'which-graph-algorithm-2',
      title: 'Roads that cost 0 or 1',
      instructions: `<p>Some roads are free (0), the others cost 1. Write <code>zero_one(graph, start)</code>: the costs to all places. <code>graph</code> is <code>{a: [(b, cost), …]}</code>. You need no heap: use a deque. A place reached for free goes to the <b>front</b>, the others to the back.</p>`,
      starter: py`
from collections import deque

def zero_one(graph, start):
    pass
`,
      hint: 'If the new cost is better: appendleft for cost 0, append for cost 1. It works like Dijkstra, in O(V + E).',
      solution: py`
from collections import deque

def zero_one(graph, start):
    best, queue = {start: 0}, deque([start])
    while queue:
        a = queue.popleft()
        for b, w in graph[a]:
            if best[a] + w < best.get(b, float("inf")):
                best[b] = best[a] + w
                if w:
                    queue.append(b)
                else:
                    queue.appendleft(b)
    return best
`,
      tests: py`
test('zero_one({"A": [("B", 1), ("C", 0)], "B": [], "C": [("B", 0)]}, "A") gives {"A": 0, "C": 0, "B": 0}', lambda: assert_equal(zero_one({"A": [("B", 1), ("C", 0)], "B": [], "C": [("B", 0)]}, "A"), {"A": 0, "C": 0, "B": 0}))
test('zero_one({"A": [("B", 1)], "B": [("C", 1)], "C": [("A", 0)]}, "A") gives {"A": 0, "B": 1, "C": 2}', lambda: assert_equal(zero_one({"A": [("B", 1)], "B": [("C", 1)], "C": [("A", 0)]}, "A"), {"A": 0, "B": 1, "C": 2}))
test('zero_one({"A": []}, "A") gives {"A": 0}', lambda: assert_equal(zero_one({"A": []}, "A"), {"A": 0}))
`
    }
  ],
  quiz: [
    { q: '"Lay water pipes to all farms with as little pipe as possible." Which method?', options: ['Dijkstra', 'Kruskal or Prim', 'Maximum flow'], answer: 1, explain: 'A net that connects everybody: a minimum spanning tree.' },
    { q: '"The way with the fewest changes of train." Which method?', options: ['BFS', 'Bellman-Ford', 'Floyd-Warshall'], answer: 0, explain: 'Every train counts as one step.' },
    { q: '"A table with all distances between 80 towns." Which method?', options: ['80 times Bellman-Ford', 'Topological sort', 'Floyd-Warshall'], answer: 2, explain: '80³ is about half a million steps: quick, and only a few lines.' }
  ],
  project: {
    id: 'which-graph-algorithm-p',
    title: 'A small atlas',
    instructions: `<p>Write a class <code>Atlas(roads)</code> for roads <code>(a, b, km)</code> in both directions, with</p>
      <ul><li><code>km(a, b)</code>: the shortest distance, or <code>None</code></li><li><code>steps(a, b)</code>: the fewest roads, or <code>None</code></li><li><code>net()</code>: the total length of the cheapest net, or <code>None</code> if not everything is connected</li></ul>
      <p>Choose the right method for each one. Unknown places never appear.</p>`,
    starter: py`
class Atlas:
    def __init__(self, roads):
        pass
`,
    hint: 'Store {a: {b: km}}. If there are two roads between the same places, keep the shorter one. One helper with a heap and a rule can answer all three.',
    solution: py`
import heapq

class Atlas:
    def __init__(self, roads):
        self.graph = {}
        for a, b, km in roads:
            for x, y in ((a, b), (b, a)):
                near = self.graph.setdefault(x, {})
                near[y] = min(km, near.get(y, km))

    def _search(self, start, value):
        done, heap = {}, [(0, start)]
        while heap:
            v, a = heapq.heappop(heap)
            if a not in done:
                done[a] = v
                for b, w in self.graph[a].items():
                    if b not in done:
                        heapq.heappush(heap, (value(v, w), b))
        return done

    def km(self, a, b):
        return self._search(a, lambda v, w: v + w).get(b)

    def steps(self, a, b):
        return self._search(a, lambda v, w: v + 1).get(b)

    def net(self):
        if not self.graph:
            return 0
        done = self._search(next(iter(self.graph)), lambda v, w: w)
        return sum(done.values()) if len(done) == len(self.graph) else None
`,
    tests: py`
@test("Short and few are different")
def _(): t = Atlas([("A", "B", 7), ("A", "C", 2), ("B", "C", 1), ("B", "D", 2), ("C", "D", 9)]); assert_equal([t.km("A", "D"), t.steps("A", "D"), t.net()], [5, 2, 5])
@test("Two separate parts")
def _(): t = Atlas([("A", "B", 1), ("C", "D", 1)]); assert_equal([t.km("A", "C"), t.steps("A", "D"), t.net(), t.km("A", "A")], [None, None, None, 0])
@test("Two roads between the same places")
def _(): t = Atlas([("A", "B", 9), ("A", "B", 4), ("B", "A", 6)]); assert_equal([t.km("B", "A"), t.net()], [4, 4])
`
  }
});
