window.LESSONS.push({
  id: 'breadth-first',
  title: 'Breadth-First Search',
  summary: 'News spreads through town: first the neighbours, then their neighbours, ring by ring.',
  sections: [
    {
      heading: 'Ring by ring',
      html: `
        <p>Ann hears some news at 8:00. At 8:01 all her neighbours know it. At 8:02 the neighbours of the neighbours. So the news goes out in <b>rings</b>, and everybody hears it at the earliest possible moment.</p>
        <p>This is <b>breadth-first search</b>, short <b>BFS</b>. You know it from trees in Chapter 10. In a graph there is one new problem: circles. Without care, the news would run round for ever. So remember who knows it already.</p>
        <p>The dictionary <code>distance</code> does two jobs: it stores the answer, and it knows who has been visited.</p>`,
      examples: [
        { code: py`
from collections import deque

town = {"Ann": ["Ben", "Cleo"], "Ben": ["Ann", "Dan"], "Cleo": ["Ann", "Dan", "Eve"],
        "Dan": ["Ben", "Cleo", "Finn"], "Eve": ["Cleo"], "Finn": ["Dan"]}

def rings(graph, start):
    distance = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for near in graph[node]:
            if near not in distance:               # hears it for the first time
                distance[near] = distance[node] + 1
                queue.append(near)
    return distance

print(rings(town, "Ann"))
`, js: `
const town = { Ann: ["Ben", "Cleo"], Ben: ["Ann", "Dan"], Cleo: ["Ann", "Dan", "Eve"],
  Dan: ["Ben", "Cleo", "Finn"], Eve: ["Cleo"], Finn: ["Dan"] };

function rings(graph, start) {
  const distance = new Map([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {        // a moving index instead of shift()
    const node = queue[i];
    for (const near of graph[node]) {
      if (!distance.has(near)) {
        distance.set(near, distance.get(node) + 1);
        queue.push(near);
      }
    }
  }
  return distance;
}

console.log([...rings(town, "Ann")].map((p) => p.join(" ")).join(", "));
` }
      ],
      tip: 'Mark a node when it goes <b>into</b> the queue, not when it comes out. Otherwise the same node can enter the queue many times.'
    },
    {
      heading: 'The shortest path',
      html: `
        <p>When you also note <b>from whom</b> each one heard the news, you can walk back from the goal to the start. That is a path with the <b>fewest edges</b>. This works when all roads count the same. For roads with different lengths you need Dijkstra, in the next chapter.</p>`,
      examples: [
        { code: py`
from collections import deque

def shortest_path(graph, start, goal):
    came_from = {start: None}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node == goal:
            path = []
            while node is not None:
                path.append(node)
                node = came_from[node]
            return path[::-1]
        for near in graph[node]:
            if near not in came_from:
                came_from[near] = node
                queue.append(near)
    return None

town = {"Ann": ["Ben", "Cleo"], "Ben": ["Ann", "Dan"], "Cleo": ["Ann", "Dan", "Eve"],
        "Dan": ["Ben", "Cleo", "Finn"], "Eve": ["Cleo"], "Finn": ["Dan"]}
print(shortest_path(town, "Ann", "Finn"))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Visit all <code>O(V + E)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V) for queue and marks</p></div><div style="--cc:#48691f"><b>Use it when</b><p>fewest steps, rings, "nearest one"</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the edges have different weights</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'breadth-first-1',
      title: 'Within k steps',
      instructions: `<p>Write <code>within(graph, start, k)</code>: the sorted list of all nodes that you can reach in <b>at most</b> <code>k</code> steps, without the start itself.</p>`,
      starter: py`
def within(graph, start, k):
    pass
`,
      hint: 'BFS with distances. Do not go on from a node that already has distance k.',
      solution: py`
from collections import deque

def within(graph, start, k):
    distance, queue = {start: 0}, deque([start])
    while queue:
        node = queue.popleft()
        if distance[node] == k:
            continue
        for near in graph[node]:
            if near not in distance:
                distance[near] = distance[node] + 1
                queue.append(near)
    del distance[start]
    return sorted(distance)
`,
      tests: py`
G = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D"], "D": ["B", "C", "E"], "E": ["D"], "X": []}
@test("Rings")
def _(): assert_equal([within(G, "A", 0), within(G, "A", 1), within(G, "A", 2), within(G, "A", 9)], [[], ["B", "C"], ["B", "C", "D"], ["B", "C", "D", "E"]])
@test("Alone")
def _(): assert_equal(within(G, "X", 5), [])
`
    },
    {
      id: 'breadth-first-2',
      title: 'Out of the maze',
      instructions: `<p><code>maze</code> is a list of texts. <code>#</code> is a wall, <code>.</code> is free. Write <code>steps_out(maze, start)</code>: the fewest steps from <code>start</code> (row, column) to <b>any</b> free field on the edge of the maze, but not the start itself. Or <code>-1</code>.</p>`,
      starter: py`
def steps_out(maze, start):
    pass
`,
      hint: 'The fields are nodes. The neighbours are the four fields around. The first edge field that you find is the nearest.',
      solution: py`
from collections import deque

def steps_out(maze, start):
    rows, cols = len(maze), len(maze[0])
    distance, queue = {start: 0}, deque([start])
    while queue:
        r, c = queue.popleft()
        if (r, c) != start and (r in (0, rows - 1) or c in (0, cols - 1)):
            return distance[r, c]
        for p in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= p[0] < rows and 0 <= p[1] < cols and maze[p[0]][p[1]] == "." and p not in distance:
                distance[p] = distance[r, c] + 1
                queue.append(p)
    return -1
`,
      tests: py`
test('steps_out(["##.#", "...#", "###."], (1, 2)) gives 1', lambda: assert_equal(steps_out(["##.#", "...#", "###."], (1, 2)), 1))
test('steps_out(["###", "..#", "###"], (1, 0)) gives -1', lambda: assert_equal(steps_out(["###", "..#", "###"], (1, 0)), -1))
test('steps_out(["#####", "#...#", "###.#", "###.#"], (1, 1)) gives 4', lambda: assert_equal(steps_out(["#####", "#...#", "###.#", "###.#"], (1, 1)), 4))
test('steps_out(["###", "#.#", "###"], (1, 1)) gives -1', lambda: assert_equal(steps_out(["###", "#.#", "###"], (1, 1)), -1))
`
    }
  ],
  quiz: [
    { q: 'Which helper does BFS use?', options: ['A stack', 'A queue', 'A heap'], answer: 1, explain: 'First in, first out. So the near ones come before the far ones.' },
    { q: 'Why must you remember visited nodes?', options: ['To print them', 'To save memory', 'Because a graph can have circles'], answer: 2, explain: 'Otherwise the search runs round for ever.' },
    { q: 'BFS finds the shortest path if', options: ['all edges count the same', 'the graph is a tree only', 'the graph is sorted'], answer: 0, explain: 'It counts edges, not metres.' }
  ],
  project: {
    id: 'breadth-first-p',
    title: 'The word ladder',
    instructions: `<p>Change one letter at a time, and every word on the way must be in the list. From <code>cold</code> to <code>warm</code>: cold, cord, card, ward, warm. Write <code>ladder(start, goal, words)</code>: one shortest ladder as a list of words, or <code>[]</code>. The start does not have to be in <code>words</code>. If several are shortest, any of them is right. It must stay quick with thousands of words.</p>`,
    starter: py`
def ladder(start, goal, words):
    pass

print(ladder("cold", "warm", ["cord", "card", "ward", "warm", "word", "worm"]))
`,
    hint: 'Words are nodes. Neighbours differ in one letter. To find them quickly, try all 26 letters at each place and look into a set.',
    solution: py`
from collections import deque
from string import ascii_lowercase

def ladder(start, goal, words):
    words, came_from, queue = set(words), {start: None}, deque([start])
    while queue:
        word = queue.popleft()
        if word == goal:
            path = []
            while word is not None:
                path.append(word)
                word = came_from[word]
            return path[::-1]
        for i in range(len(word)):
            for letter in ascii_lowercase:
                new = word[:i] + letter + word[i + 1:]
                if new in words and new not in came_from:
                    came_from[new] = word
                    queue.append(new)
    return []

print(ladder("cold", "warm", ["cord", "card", "ward", "warm", "word", "worm"]))
`,
    tests: py`
def good(path, start, goal, words):
    return path[0] == start and path[-1] == goal and all(w in words for w in path[1:]) and all(sum(x != y for x, y in zip(a, b)) == 1 for a, b in zip(path, path[1:]))
@test("Cold to warm")
def _(): W = ["cord", "card", "ward", "warm", "word", "worm"]; p = ladder("cold", "warm", W); assert_equal(len(p), 5); assert_true(good(p, "cold", "warm", W), f"Not a ladder: {p}")
@test("No way")
def _(): assert_equal([ladder("cat", "dog", ["cot", "dog"]), ladder("cat", "cow", ["cot"])], [[], []])
@test("Already there")
def _(): assert_equal(ladder("cat", "cat", ["cat"]), ["cat"])
@test("Many words")
def _():
    from itertools import product
    from time import perf_counter
    W = ["".join(p) for p in product("abcdefghij", repeat=4)]; s = perf_counter(); p = ladder("aaaa", "jjjj", W); took = perf_counter() - s; assert_equal(len(p), 5)
    # how fast is this computer? A million look-ups, so that a slow one gets more time
    S = set(W); s = perf_counter(); n = sum(1 for i in range(1000000) if W[i % 10000][:2] + "zz" in S); look = perf_counter() - s
    assert_true(took < max(3, 12 * look), "Too slow. Do not compare every word with every word.")
`
  }
});
