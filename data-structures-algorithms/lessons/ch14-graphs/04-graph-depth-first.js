window.LESSONS.push({
  id: 'graph-depth-first',
  title: 'Depth-First Search',
  summary: 'One explorer, one long string. Go as deep as you can, then go back to the last crossing.',
  sections: [
    {
      heading: 'The explorer\'s string',
      html: `
        <p>An explorer walks into a cave with a long string. At every crossing they take the first way that is new. At a dead end they follow the string back to the last crossing and try the next way.</p>
        <p>This is <b>depth-first search</b>, short <b>DFS</b>. The string is a <b>stack</b>: it always leads back to the newest crossing. With recursion you get the stack for free.</p>
        <p>(In a big graph, use a <code>set</code> for <code>seen</code>. Looking into a list is slow.)</p>`,
      examples: [
        { code: py`
cave = {"A": ["B", "C"], "B": ["A", "D", "E"], "C": ["A", "F"],
        "D": ["B"], "E": ["B", "F"], "F": ["C", "E"]}

def explore(graph, node, seen=None):
    if seen is None:
        seen = []
    seen.append(node)
    for near in graph[node]:
        if near not in seen:
            explore(graph, near, seen)
    return seen

print(explore(cave, "A"))
`, js: `
const cave = { A: ["B", "C"], B: ["A", "D", "E"], C: ["A", "F"], D: ["B"], E: ["B", "F"], F: ["C", "E"] };

function explore(graph, node, seen = new Set()) {
  seen.add(node);                      // a Set remembers the order of adding
  for (const near of graph[node]) {
    if (!seen.has(near)) explore(graph, near, seen);
  }
  return [...seen];
}

console.log(explore(cave, "A").join(" "));
` }
      ]
    },
    {
      heading: 'With your own stack',
      html: `
        <p>A way of 100,000 rooms is too deep for recursion in Python: the limit is about 1000 calls. Then keep the stack yourself:</p>`,
      examples: [
        { code: py`
def explore(graph, start):
    seen, order, stack = set(), [], [start]
    while stack:
        node = stack.pop()
        if node in seen:
            continue
        seen.add(node)
        order.append(node)
        stack.extend(reversed(graph[node]))     # reversed: the first one is on top
    return order

cave = {"A": ["B", "C"], "B": ["A", "D", "E"], "C": ["A", "F"],
        "D": ["B"], "E": ["B", "F"], "F": ["C", "E"]}
print(explore(cave, "A"))
` }
      ]
    },
    {
      heading: 'BFS or DFS?',
      html: `
        <p>Both visit everything in <code>O(V + E)</code>. The difference is the order.</p>
        <ul><li><b>BFS</b> for the shortest path and for rings.</li><li><b>DFS</b> for questions about structure: is there a cycle? In which order can tasks be done? Which parts hang together? You see these in the next lessons.</li></ul>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Visit all <code>O(V + E)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V) for stack and marks</p></div><div style="--cc:#48691f"><b>Use it when</b><p>cycles, order of tasks, all ways, regions</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the shortest path</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'graph-depth-first-1',
      title: 'Can you get there?',
      instructions: `<p>Write <code>reachable(graph, start, goal)</code>: <code>True</code> or <code>False</code>. The graph is directed. The test has a chain with 50,000 nodes, so do not use recursion.</p>`,
      starter: py`
def reachable(graph, start, goal):
    pass
`,
      hint: 'Your own stack and a set. Some nodes may be missing as keys: use graph.get(node, []).',
      solution: py`
def reachable(graph, start, goal):
    seen, stack = {start}, [start]
    while stack:
        node = stack.pop()
        if node == goal:
            return True
        for near in graph.get(node, []):
            if near not in seen:
                seen.add(near)
                stack.append(near)
    return False
`,
      tests: py`
test('reachable({"A": ["B"], "B": ["C"]}, "A", "C") gives True', lambda: assert_equal(reachable({"A": ["B"], "B": ["C"]}, "A", "C"), True))
test('reachable({"A": ["B"], "B": ["C"]}, "C", "A") gives False', lambda: assert_equal(reachable({"A": ["B"], "B": ["C"]}, "C", "A"), False))
test('reachable({"A": ["A"]}, "A", "B") gives False', lambda: assert_equal(reachable({"A": ["A"]}, "A", "B"), False))
test('reachable({}, "A", "A") gives True', lambda: assert_equal(reachable({}, "A", "A"), True))
test('reachable({i: [i + 1] for i in range(50000)}, 0, 50000) gives True', lambda: assert_equal(reachable({i: [i + 1] for i in range(50000)}, 0, 50000), True))
`
    },
    {
      id: 'graph-depth-first-2',
      title: 'Locked rooms',
      instructions: `<p>Room 0 is open. In each room lie keys for other rooms: <code>keys[i]</code> is a list of room numbers. Write <code>all_open(keys)</code>: can you get into every room?</p>`,
      starter: py`
def all_open(keys):
    pass
`,
      hint: 'Rooms are nodes, keys are edges. Collect every room that you can reach from 0.',
      solution: py`
def all_open(keys):
    seen, stack = {0}, [0]
    while stack:
        for room in keys[stack.pop()]:
            if room not in seen:
                seen.add(room)
                stack.append(room)
    return len(seen) == len(keys)
`,
      tests: py`
test('all_open([[1], [2], [3], []]) gives True', lambda: assert_equal(all_open([[1], [2], [3], []]), True))
test('all_open([[1, 3], [3, 0, 1], [2], [0]]) gives False', lambda: assert_equal(all_open([[1, 3], [3, 0, 1], [2], [0]]), False))
test('all_open([[]]) gives True', lambda: assert_equal(all_open([[]]), True))
test('all_open([[2], [], [1]]) gives True', lambda: assert_equal(all_open([[2], [], [1]]), True))
`
    }
  ],
  quiz: [
    { q: 'Which helper does DFS use?', options: ['A stack, or recursion', 'A queue', 'A sorted list'], answer: 0, explain: 'Last in, first out: back to the newest crossing.' },
    { q: 'DFS found a path from A to B with 9 steps. Is it the shortest?', options: ['Yes, always', 'Not surely', 'Only if the graph is directed'], answer: 1, explain: 'DFS takes the first way that works. For the shortest one use BFS.' },
    { q: 'A graph has a chain of 100,000 nodes. What happens with recursive DFS in Python?', options: ['It is only slow', 'It works', 'RecursionError'], answer: 2, explain: 'Use your own stack for deep graphs.' }
  ],
  project: {
    id: 'graph-depth-first-p',
    title: 'All ways through',
    instructions: `<p>Write <code>all_ways(graph, start, goal)</code>: <b>all</b> ways from start to goal that visit no node twice, as a sorted list of lists. The graph is directed and may have cycles. Hint: here you must <b>forget</b> a node when you go back, so that another way may use it.</p>`,
    starter: py`
def all_ways(graph, start, goal):
    pass

print(all_ways({"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}, "A", "D"))
`,
    hint: 'Keep the current way as a list. At the goal, store a copy. Otherwise try each neighbour that is not on the way: append, go on, pop.',
    solution: py`
def all_ways(graph, start, goal):
    ways, way = [], [start]
    def go(node):
        if node == goal:
            ways.append(way[:])
            return
        for near in graph.get(node, []):
            if near not in way:
                way.append(near)
                go(near)
                way.pop()
    go(start)
    return sorted(ways)

print(all_ways({"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}, "A", "D"))
`,
    tests: py`
test('all_ways({"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}, "A", "D") gives [["A", "B", "D"], ["A", "C", "...', lambda: assert_equal(all_ways({"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}, "A", "D"), [["A", "B", "D"], ["A", "C", "D"]]))
test('all_ways({"A": ["B"], "B": ["A", "C"], "C": ["B"]}, "A", "C") gives [["A", "B", "C"]]', lambda: assert_equal(all_ways({"A": ["B"], "B": ["A", "C"], "C": ["B"]}, "A", "C"), [["A", "B", "C"]]))
test('all_ways({"A": []}, "A", "B") gives []', lambda: assert_equal(all_ways({"A": []}, "A", "B"), []))
test('all_ways({"A": ["B"]}, "A", "A") gives [["A"]]', lambda: assert_equal(all_ways({"A": ["B"]}, "A", "A"), [["A"]]))
test('len(all_ways({i: [j for j in range(6) if j != i] for i in range(6)}, 0, 5)) gives 65', lambda: assert_equal(len(all_ways({i: [j for j in range(6) if j != i] for i in range(6)}, 0, 5)), 65))
`
  }
});
