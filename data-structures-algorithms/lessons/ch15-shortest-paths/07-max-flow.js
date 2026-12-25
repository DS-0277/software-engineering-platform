window.LESSONS.push({
  id: 'max-flow',
  title: 'Maximum Flow',
  summary: 'How much water can run from the lake to the town, if every pipe has its limit?',
  sections: [
    {
      heading: 'Pipes with limits',
      html: `
        <p>Each pipe can carry only so many litres per second: its <b>capacity</b>. Water starts at the <b>source</b> and must reach the <b>sink</b>. At every other place, exactly as much comes in as goes out. How much can arrive at most?</p>
        <p>The same question stands behind traffic, data in networks and the question of who gets which job.</p>`
    },
    {
      heading: 'Find a way, fill it, repeat',
      html: `
        <ol><li>Find any way from source to sink on which every pipe has room left.</li><li>Send as much as the <b>narrowest</b> pipe on this way allows.</li><li>Repeat until there is no way left.</li></ol>
        <p>There is one clever detail. When you send 3 litres from <code>a</code> to <code>b</code>, you also add 3 litres of room <b>backwards</b>, from <code>b</code> to <code>a</code>. This means: "this flow can be taken back." So a bad early choice is repaired later.</p>
        <p>Taking the way with the fewest pipes (BFS) is called the Edmonds-Karp method.</p>`,
      examples: [
        { code: py`
from collections import deque

def max_flow(pipes, source, sink):                 # pipes: {(a, b): capacity}
    room = {}
    for (a, b), c in pipes.items():
        room.setdefault(a, {})[b] = room.get(a, {}).get(b, 0) + c
        room.setdefault(b, {}).setdefault(a, 0)     # the way back, empty at first
    total = 0
    while True:
        came_from, queue = {source: None}, deque([source])
        while queue and sink not in came_from:       # BFS over pipes with room
            a = queue.popleft()
            for b, c in room[a].items():
                if c > 0 and b not in came_from:
                    came_from[b] = a
                    queue.append(b)
        if sink not in came_from:
            return total
        way, b = [], sink
        while came_from[b] is not None:
            way.append((came_from[b], b))
            b = came_from[b]
        send = min(room[a][b] for a, b in way)
        for a, b in way:
            room[a][b] -= send
            room[b][a] += send
        total += send

pipes = {("lake", "A"): 10, ("lake", "B"): 5, ("A", "B"): 4, ("A", "town"): 5, ("B", "town"): 8}
print(max_flow(pipes, "lake", "town"))
` }
      ]
    },
    {
      heading: 'The narrow place: minimum cut',
      html: `
        <p>Cut some pipes so that no water arrives at all. What is the smallest capacity that you must cut? Surprise: it is <b>always equal to the maximum flow</b>. So the cut also proves that more is impossible.</p>`
    },
    {
      heading: 'Pairs: who gets which job?',
      html: `
        <p>Three workers, three jobs, and each worker can do only some of them. How many pairs can you make at most? This is a flow. Connect the source to every worker, every worker to the jobs that they can do, and every job to the sink. Each pipe has capacity 1. This is called <b>bipartite matching</b>.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Edmonds-Karp <code>O(V · E²), usually much faster</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V + E)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>capacities, pairing people with jobs, cutting a network cheaply</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>each way has a price too: that is "minimum cost flow", a bigger topic</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'max-flow-1',
      title: 'The narrowest pipe',
      instructions: `<p>Write <code>narrowest(room, way)</code>: <code>room</code> is <code>{(a, b): litres}</code>, <code>way</code> is a list of places. How much can you send along this way? 0 if a pipe is missing.</p>`,
      starter: py`
def narrowest(room, way):
    pass
`,
      hint: 'zip(way, way[1:]) gives the pipes of the way.',
      solution: py`
def narrowest(room, way):
    return min((room.get(pipe, 0) for pipe in zip(way, way[1:])), default=0)
`,
      tests: py`
test('narrowest({("S", "A"): 5, ("A", "T"): 3}, ["S", "A", "T"]) gives 3', lambda: assert_equal(narrowest({("S", "A"): 5, ("A", "T"): 3}, ["S", "A", "T"]), 3))
test('narrowest({("S", "A"): 5}, ["S", "A", "T"]) gives 0', lambda: assert_equal(narrowest({("S", "A"): 5}, ["S", "A", "T"]), 0))
test('narrowest({("S", "T"): 7}, ["S", "T"]) gives 7', lambda: assert_equal(narrowest({("S", "T"): 7}, ["S", "T"]), 7))
`
    },
    {
      id: 'max-flow-2',
      title: 'Pair them up',
      instructions: `<p>Write <code>most_pairs(can)</code>: <code>can[i]</code> is a list of jobs that worker <code>i</code> can do. How many workers can get a job, if each job goes to one person only? A short way: for each worker, try each job. If it is taken, ask its owner to move to another one.</p>`,
      starter: py`
def most_pairs(can):
    pass
`,
      hint: 'give(i, seen): for each job of i that is not in seen: add it to seen; if it is free or give(owner[job], seen) works, owner[job] = i and return True.',
      solution: py`
def most_pairs(can):
    owner = {}
    def give(i, seen):
        for job in can[i]:
            if job not in seen:
                seen.add(job)
                if job not in owner or give(owner[job], seen):
                    owner[job] = i
                    return True
        return False
    return sum(give(i, set()) for i in range(len(can)))
`,
      tests: py`
test('most_pairs([["a", "b"], ["a"], ["b", "c"]]) gives 3', lambda: assert_equal(most_pairs([["a", "b"], ["a"], ["b", "c"]]), 3))
test('most_pairs([["a"], ["a"], ["a"]]) gives 1', lambda: assert_equal(most_pairs([["a"], ["a"], ["a"]]), 1))
test('most_pairs([[], ["x"]]) gives 1', lambda: assert_equal(most_pairs([[], ["x"]]), 1))
test('most_pairs([]) gives 0', lambda: assert_equal(most_pairs([]), 0))
test('most_pairs([["a", "b"], ["a", "b"], ["a", "b"], ["c"]]) gives 3', lambda: assert_equal(most_pairs([["a", "b"], ["a", "b"], ["a", "b"], ["c"]]), 3))
`
    }
  ],
  quiz: [
    { q: 'Why do you add room backwards?', options: ['So that an earlier choice can be taken back', 'Water flows back at night', 'To make the pipes stronger'], answer: 0, explain: 'Without it, the method can get stuck with too little flow.' },
    { q: 'The maximum flow is 12. What is the smallest cut?', options: ['Less than 12', 'Exactly 12', 'It depends on the map'], answer: 1, explain: 'That is the max-flow min-cut theorem.' },
    { q: 'Pairing workers and jobs: which capacity do the pipes have?', options: ['The salary', 'As big as possible', '1'], answer: 2, explain: 'Each worker takes one job, and each job is given once.' }
  ],
  project: {
    id: 'max-flow-p',
    title: 'Where is the narrow place?',
    instructions: `<p>Write <code>min_cut(pipes, source, sink)</code>: a pair <code>(litres, cut)</code>, where <code>cut</code> is the sorted list of pipes <code>(a, b)</code> that you must close. First compute the maximum flow. Then collect all places that the source can still reach through pipes with room. The cut are the pipes that lead <b>out</b> of this group.</p>`,
    starter: py`
from collections import deque

def min_cut(pipes, source, sink):
    pass
`,
    hint: 'After the last BFS (the one that does not reach the sink), came_from holds exactly this group.',
    solution: py`
from collections import deque

def min_cut(pipes, source, sink):
    room = {source: {}, sink: {}}
    for (a, b), c in pipes.items():
        room.setdefault(a, {})
        room.setdefault(b, {})
        room[a][b] = room[a].get(b, 0) + c
        room[b].setdefault(a, 0)
    total = 0
    while True:
        came_from, queue = {source: None}, deque([source])
        while queue:
            a = queue.popleft()
            for b, c in room[a].items():
                if c > 0 and b not in came_from:
                    came_from[b] = a
                    queue.append(b)
        if sink not in came_from:
            return total, sorted((a, b) for a, b in pipes if a in came_from and b not in came_from)
        way, b = [], sink
        while came_from[b] is not None:
            way.append((came_from[b], b))
            b = came_from[b]
        send = min(room[a][b] for a, b in way)
        for a, b in way:
            room[a][b] -= send
            room[b][a] += send
        total += send
`,
    tests: py`
test('min_cut({("S", "A"): 10, ("S", "B"): 5, ("A", "B"): 4, ("A", "T"): 5, ("B", "T"): 8}, "S", "T") gives (13, ...', lambda: assert_equal(min_cut({("S", "A"): 10, ("S", "B"): 5, ("A", "B"): 4, ("A", "T"): 5, ("B", "T"): 8}, "S", "T"), (13, [("A", "T"), ("B", "T")])))
test('min_cut({("S", "A"): 3, ("A", "T"): 9}, "S", "T") gives (3, [("S", "A")])', lambda: assert_equal(min_cut({("S", "A"): 3, ("A", "T"): 9}, "S", "T"), (3, [("S", "A")])))
test('min_cut({("S", "A"): 3}, "S", "T") gives (0, [])', lambda: assert_equal(min_cut({("S", "A"): 3}, "S", "T"), (0, [])))
test('min_cut({("S", "A"): 1, ("S", "B"): 1, ("A", "B"): 1, ("A", "T"): 1, ("B", "T"): 1}, "S", "T") gives (2, [(...', lambda: assert_equal(min_cut({("S", "A"): 1, ("S", "B"): 1, ("A", "B"): 1, ("A", "T"): 1, ("B", "T"): 1}, "S", "T"), (2, [("S", "A"), ("S", "B")])))
`
  }
});
