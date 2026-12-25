window.LESSONS.push({
  id: 'bellman-ford',
  title: 'Negative Weights: Bellman-Ford',
  summary: 'Some roads give you something back. Then the greedy van can be wrong, and you need patience.',
  sections: [
    {
      heading: 'Can a road be negative?',
      html: `
        <p>Not in minutes. But think of money: a road costs 5, and on another one you deliver something and <b>earn</b> 3. Or think of energy: an electric car charges its battery when it rolls downhill.</p>
        <p>Dijkstra calls a place finished too early here. It cannot know that a later road makes everything cheaper.</p>`
    },
    {
      heading: 'Relax every edge, again and again',
      html: `
        <p>Bellman-Ford does not choose. It relaxes <b>all</b> edges, one after the other. And then again.</p>
        <p>After round 1, all best ways with one edge are right. After round 2, those with two edges, and so on. A best way without a circle has at most <code>V − 1</code> edges. So <code>V − 1</code> rounds are enough. If nothing changes in a round, you can stop earlier.</p>`,
      examples: [
        { code: py`
def bellman_ford(nodes, edges, start):
    cost = {n: float("inf") for n in nodes}
    cost[start] = 0
    for _ in range(len(nodes) - 1):
        changed = False
        for a, b, w in edges:
            if cost[a] + w < cost[b]:
                cost[b] = cost[a] + w
                changed = True
        if not changed:
            break
    for a, b, w in edges:                       # one more round: still better?
        if cost[a] + w < cost[b]:
            return None                         # a negative cycle
    return cost

print(bellman_ford("SABC", [("S", "A", 4), ("S", "B", 5), ("B", "A", -3), ("A", "C", 2)], "S"))
print(bellman_ford("SAB", [("S", "A", 1), ("A", "B", -2), ("B", "A", 1)], "S"))
` }
      ]
    },
    {
      heading: 'Negative cycles',
      html: `
        <p>If a circle has a sum below 0, you can drive around it for ever and get richer each time. Then there is <b>no</b> cheapest way. Bellman-Ford notices this: in one extra round, something still gets better.</p>
        <p>This finds real things. If you can change money euro → dollar → yen → euro and have more than before, the exchange rates contain a negative cycle.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>V − 1 rounds <code>O(V · E)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>negative costs, finding negative cycles, at most k edges</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>all costs are 0 or more: Dijkstra is much faster</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'bellman-ford-1',
      title: 'One round',
      instructions: `<p>Write <code>one_round(cost, edges)</code>: relaxes all edges once, in the given order, and returns how many times a cost was improved. <code>cost</code> is a dictionary and changes.</p>`,
      starter: py`
def one_round(cost, edges):
    pass
`,
      hint: 'If cost[a] + w < cost[b], write the new cost and count.',
      solution: py`
def one_round(cost, edges):
    better = 0
    for a, b, w in edges:
        if cost[a] + w < cost[b]:
            cost[b] = cost[a] + w
            better += 1
    return better
`,
      tests: py`
INF = float("inf")
@test("Good order: all in one round")
def _(): c = {"S": 0, "A": INF, "B": INF}; assert_equal([one_round(c, [("S", "A", 2), ("A", "B", 3)]), c], [2, {"S": 0, "A": 2, "B": 5}])
@test("Bad order: more rounds")
def _(): c = {"S": 0, "A": INF, "B": INF}; E = [("A", "B", 3), ("S", "A", 2)]; assert_equal([one_round(c, E), one_round(c, E), one_round(c, E), c["B"]], [1, 1, 0, 5])
`
    },
    {
      id: 'bellman-ford-2',
      title: 'Few stops, please',
      instructions: `<p>Flights <code>(from, to, price)</code>. Write <code>cheapest(flights, start, goal, stops)</code>: the lowest price with <b>at most</b> <code>stops</code> stops on the way, or <code>-1</code>. At most <code>stops</code> stops means at most <code>stops + 1</code> flights.</p>`,
      starter: py`
def cheapest(flights, start, goal, stops):
    pass
`,
      hint: 'Do stops + 1 rounds. In each round, read from a copy of the old costs. Otherwise one round could use several flights in a row.',
      solution: py`
def cheapest(flights, start, goal, stops):
    cost = {start: 0}
    for _ in range(stops + 1):
        old = dict(cost)
        for a, b, price in flights:
            if a in old and old[a] + price < cost.get(b, float("inf")):
                cost[b] = old[a] + price
    return cost.get(goal, -1)
`,
      tests: py`
test('cheapest([("A", "B", 100), ("B", "C", 100), ("A", "C", 500)], "A", "C", 1) gives 200', lambda: assert_equal(cheapest([("A", "B", 100), ("B", "C", 100), ("A", "C", 500)], "A", "C", 1), 200))
test('cheapest([("A", "B", 100), ("B", "C", 100), ("A", "C", 500)], "A", "C", 0) gives 500', lambda: assert_equal(cheapest([("A", "B", 100), ("B", "C", 100), ("A", "C", 500)], "A", "C", 0), 500))
test('cheapest([("A", "B", 1), ("B", "C", 1), ("C", "D", 1)], "A", "D", 1) gives -1', lambda: assert_equal(cheapest([("A", "B", 1), ("B", "C", 1), ("C", "D", 1)], "A", "D", 1), -1))
test('cheapest([], "A", "A", 0) gives 0', lambda: assert_equal(cheapest([], "A", "A", 0), 0))
`
    }
  ],
  quiz: [
    { q: 'Why are V − 1 rounds enough?', options: ['A best way without a circle has at most V − 1 edges', 'There are V − 1 nodes to finish', 'The heap is empty then'], answer: 0, explain: 'Each round makes the ways with one more edge right.' },
    { q: 'Something still improves in round V. What does it mean?', options: ['The code is wrong', 'There is a negative cycle', 'One more round is needed'], answer: 1, explain: 'You can go round and round, and it gets cheaper each time.' },
    { q: 'All roads cost 0 or more. What do you take?', options: ['Bellman-Ford, it is always right', 'BFS', 'Dijkstra, it is right too and much faster'], answer: 2, explain: 'O((V + E) log V) against O(V · E).' }
  ],
  project: {
    id: 'bellman-ford-p',
    title: 'Free money',
    instructions: `<p>Write <code>free_money(rates)</code>: <code>rates</code> is a dictionary <code>(from, to): rate</code>. With <code>("EUR", "USD"): 1.1</code> you get 1.1 dollars for one euro. Is there a round trip after which you have <b>more</b> than before (at least a factor of 1.000001 more)?</p>
      <p>The trick: the logarithm turns multiplying into adding. The product of the rates is above 1 exactly when the sum of <code>-log(rate)</code> is below 0. So look for a negative cycle. Start with cost 0 for <b>all</b> currencies.</p>`,
    starter: py`
from math import log

def free_money(rates):
    pass
`,
    hint: 'Edges: (a, b, -log(rate)). V − 1 rounds. Then one more: if an edge still improves by more than a tiny amount such as 1e-9, the answer is True.',
    solution: py`
from math import log

def free_money(rates):
    edges = [(a, b, -log(r)) for (a, b), r in rates.items()]
    cost = {n: 0.0 for pair in rates for n in pair}
    for _ in range(len(cost)):
        for a, b, w in edges:
            if cost[a] + w < cost[b] - 1e-9:
                cost[b] = cost[a] + w
    return any(cost[a] + w < cost[b] - 1e-9 for a, b, w in edges)
`,
    tests: py`
test('free_money({("EUR", "USD"): 1.1, ("USD", "EUR"): 0.9}) gives False', lambda: assert_equal(free_money({("EUR", "USD"): 1.1, ("USD", "EUR"): 0.9}), False))
test('free_money({("EUR", "USD"): 1.1, ("USD", "JPY"): 150, ("JPY", "EUR"): 0.0062}) gives True', lambda: assert_equal(free_money({("EUR", "USD"): 1.1, ("USD", "JPY"): 150, ("JPY", "EUR"): 0.0062}), True))
test('free_money({("EUR", "USD"): 1.25, ("USD", "EUR"): 0.8}) gives False', lambda: assert_equal(free_money({("EUR", "USD"): 1.25, ("USD", "EUR"): 0.8}), False))
test('free_money({}) gives False', lambda: assert_equal(free_money({}), False))
test('free_money({("A", "B"): 2, ("B", "C"): 2, ("C", "A"): 0.2, ("C", "D"): 1, ("D", "C"): 1.01}) gives True', lambda: assert_equal(free_money({("A", "B"): 2, ("B", "C"): 2, ("C", "A"): 0.2, ("C", "D"): 1, ("D", "C"): 1.01}), True))
`
  }
});
