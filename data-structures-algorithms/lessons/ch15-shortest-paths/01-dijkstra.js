window.LESSONS.push({
  id: 'dijkstra',
  title: 'Dijkstra',
  summary: 'The post van always finishes the nearest open place first. Then it never has to correct itself.',
  sections: [
    {
      heading: 'Why BFS is not enough',
      html: `
        <p>BFS counts roads. But one road can take 2 minutes and another one 20. The way with the fewest roads may be slow.</p>`
    },
    {
      heading: 'The idea',
      html: `
        <p>Keep the best time known so far for each place. At the start, only your own house has the time 0.</p>
        <ol><li>Take the open place with the <b>smallest</b> time. Its time is now final.</li><li>Look at its roads. If the way over this place is quicker, write down the better time. This is called to <b>relax</b> the road.</li><li>Repeat until all places are final.</li></ol>
        <p>Why is the smallest one final? Every other way to it would first go through a place that is already further away. And roads never have negative times, so it can only get longer.</p>
        <p>The JavaScript version searches the smallest one with a loop. That costs <code>O(V²)</code>, which is fine for small maps. For big ones, use the heap that you wrote in Chapter 12.</p>`,
      examples: [
        { code: py`
import heapq

roads = {"Post": {"Ann": 4, "Ben": 1}, "Ben": {"Post": 1, "Ann": 2, "Cleo": 5},
         "Ann": {"Post": 4, "Ben": 2, "Dan": 1}, "Cleo": {"Ben": 5, "Dan": 3}, "Dan": {"Ann": 1, "Cleo": 3}}

def dijkstra(graph, start):
    best = {start: 0}
    heap = [(0, start)]
    while heap:
        time, place = heapq.heappop(heap)
        if time > best[place]:
            continue                              # an old entry, already improved
        for near, minutes in graph[place].items():
            new = time + minutes
            if new < best.get(near, float("inf")):
                best[near] = new
                heapq.heappush(heap, (new, near))
    return best

print(dijkstra(roads, "Post"))
`, js: `
const roads = { Post: { Ann: 4, Ben: 1 }, Ben: { Post: 1, Ann: 2, Cleo: 5 },
  Ann: { Post: 4, Ben: 2, Dan: 1 }, Cleo: { Ben: 5, Dan: 3 }, Dan: { Ann: 1, Cleo: 3 } };

function dijkstra(graph, start) {
  const best = { [start]: 0 };
  const open = new Set([start]);
  while (open.size) {
    let place = null;                                  // JavaScript has no heap: look for the smallest
    for (const p of open) if (place === null || best[p] < best[place]) place = p;
    open.delete(place);
    for (const [near, minutes] of Object.entries(graph[place])) {
      const next = best[place] + minutes;
      if (next < (best[near] ?? Infinity)) {
        best[near] = next;
        open.add(near);
      }
    }
  }
  return best;
}

console.log(Object.entries(dijkstra(roads, "Post")).map((e) => e.join(" ")).sort().join(", "));
` }
      ]
    },
    {
      heading: 'The way, not only the time',
      html: `
        <p>Note for each place from where you came, just as with BFS. Then walk back from the goal.</p>`,
      tip: 'If you need only one goal, stop when the goal comes <b>out</b> of the heap. Not when it goes in: a better way may still come.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>With a heap <code>O((V + E) log V)</code></li><li>With a loop <code>O(V²)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V + E)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>roads, networks, anything with costs of 0 or more</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>negative costs: use Bellman-Ford. All edges equal: BFS is simpler</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'dijkstra-1',
      title: 'The quickest way',
      instructions: `<p>Write <code>quickest(graph, start, goal)</code>: a pair <code>(time, path)</code>, for example <code>(4, ["Post", "Ben", "Ann", "Dan"])</code>. No way: <code>(None, [])</code>. In the tests, the quickest way is always the only one.</p>`,
      starter: py`
import heapq

def quickest(graph, start, goal):
    pass
`,
      hint: 'Keep came_from[near] = place each time you improve a time. At the goal, walk back.',
      solution: py`
import heapq

def quickest(graph, start, goal):
    best, came_from, heap = {start: 0}, {start: None}, [(0, start)]
    while heap:
        time, place = heapq.heappop(heap)
        if place == goal:
            path = []
            while place is not None:
                path.append(place)
                place = came_from[place]
            return time, path[::-1]
        if time > best[place]:
            continue
        for near, minutes in graph[place].items():
            if time + minutes < best.get(near, float("inf")):
                best[near] = time + minutes
                came_from[near] = place
                heapq.heappush(heap, (time + minutes, near))
    return None, []
`,
      tests: py`
G = {"Post": {"Ann": 4, "Ben": 1}, "Ben": {"Post": 1, "Ann": 2, "Cleo": 5}, "Ann": {"Post": 4, "Ben": 2, "Dan": 1}, "Cleo": {"Ben": 5, "Dan": 3}, "Dan": {"Ann": 1, "Cleo": 3}, "Zoe": {}}
@test("Three roads are quicker than two")
def _(): assert_equal(quickest(G, "Post", "Dan"), (4, ["Post", "Ben", "Ann", "Dan"]))
@test("At home")
def _(): assert_equal(quickest(G, "Ann", "Ann"), (0, ["Ann"]))
@test("No way")
def _(): assert_equal(quickest(G, "Post", "Zoe"), (None, []))
@test("A direct road can be slow")
def _(): assert_equal(quickest({1: {2: 9, 3: 1}, 3: {4: 1}, 4: {2: 1}, 2: {}}, 1, 2), (3, [1, 3, 4, 2]))
`
    },
    {
      id: 'dijkstra-2',
      title: 'When has everybody heard?',
      instructions: `<p>A signal starts at node <code>start</code>. <code>times</code> is a list <code>(from, to, minutes)</code>, with directions. Nodes are 1 to <code>n</code>. Write <code>signal_time(n, times, start)</code>: when has the last node received it? <code>-1</code> if not all can.</p>`,
      starter: py`
import heapq

def signal_time(n, times, start):
    pass
`,
      hint: 'Dijkstra from the start. The answer is the biggest of the best times, if there are n of them.',
      solution: py`
import heapq

def signal_time(n, times, start):
    graph = {i: [] for i in range(1, n + 1)}
    for a, b, t in times:
        graph[a].append((b, t))
    best, heap = {}, [(0, start)]
    while heap:
        time, node = heapq.heappop(heap)
        if node in best:
            continue
        best[node] = time
        for near, t in graph[node]:
            if near not in best:
                heapq.heappush(heap, (time + t, near))
    return max(best.values()) if len(best) == n else -1
`,
      tests: py`
test('signal_time(4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], 2) gives 2', lambda: assert_equal(signal_time(4, [(2, 1, 1), (2, 3, 1), (3, 4, 1)], 2), 2))
test('signal_time(2, [(1, 2, 1)], 2) gives -1', lambda: assert_equal(signal_time(2, [(1, 2, 1)], 2), -1))
test('signal_time(3, [(1, 2, 1), (2, 3, 2), (1, 3, 4)], 1) gives 3', lambda: assert_equal(signal_time(3, [(1, 2, 1), (2, 3, 2), (1, 3, 4)], 1), 3))
test('signal_time(1, [], 1) gives 0', lambda: assert_equal(signal_time(1, [], 1), 0))
`
    }
  ],
  quiz: [
    { q: 'Which place is finished next?', options: ['The one with the shortest road from here', 'The open one with the smallest total time from the start', 'The one that was found first'], answer: 1, explain: 'The total from the start counts, not the last road.' },
    { q: 'Why must no road be negative?', options: ['Because a finished place could become better later', 'Because the heap cannot hold negative numbers', 'Because the map would have cycles'], answer: 0, explain: 'Dijkstra never looks at a finished place again.' },
    { q: 'Why can the same place be in the heap several times?', options: ['It is a mistake', 'To make it quicker', 'Each better time is pushed as a new entry, and old ones are skipped later'], answer: 2, explain: 'heapq cannot change an entry inside the heap.' }
  ],
  project: {
    id: 'dijkstra-p',
    title: 'The way with the least effort',
    instructions: `<p>You walk over a field of heights, a list of lists, from top left to bottom right, one step up, down, left or right at a time. The <b>effort</b> of a way is its biggest single difference in height. Write <code>effort(heights)</code>: the smallest possible effort. It is Dijkstra, but the "time" of a way is not a sum.</p>`,
    starter: py`
import heapq

def effort(heights):
    pass

print(effort([[1, 2, 2], [3, 8, 2], [5, 3, 5]]))
`,
    hint: 'The new value is max(value so far, difference of this step). Everything else stays the same.',
    solution: py`
import heapq

def effort(heights):
    rows, cols = len(heights), len(heights[0])
    done, heap = set(), [(0, 0, 0)]
    while heap:
        e, r, c = heapq.heappop(heap)
        if (r, c) == (rows - 1, cols - 1):
            return e
        if (r, c) in done:
            continue
        done.add((r, c))
        for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= y < rows and 0 <= x < cols and (y, x) not in done:
                heapq.heappush(heap, (max(e, abs(heights[y][x] - heights[r][c])), y, x))

print(effort([[1, 2, 2], [3, 8, 2], [5, 3, 5]]))
`,
    tests: py`
test('effort([[1, 2, 2], [3, 8, 2], [5, 3, 5]]) gives 2', lambda: assert_equal(effort([[1, 2, 2], [3, 8, 2], [5, 3, 5]]), 2))
test('effort([[1, 2, 3], [3, 8, 4], [5, 3, 5]]) gives 1', lambda: assert_equal(effort([[1, 2, 3], [3, 8, 4], [5, 3, 5]]), 1))
test('effort([[7]]) gives 0', lambda: assert_equal(effort([[7]]), 0))
test('effort([[1, 10]]) gives 9', lambda: assert_equal(effort([[1, 10]]), 9))
test('effort([[r * c % 7 for c in range(60)] for r in range(60)]) gives 4', lambda: assert_equal(effort([[r * c % 7 for c in range(60)] for r in range(60)]), 4))
`
  }
});
