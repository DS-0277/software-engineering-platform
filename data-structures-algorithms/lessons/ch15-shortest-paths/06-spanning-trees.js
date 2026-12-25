window.LESSONS.push({
  id: 'spanning-trees',
  title: 'Minimum Spanning Trees',
  summary: 'Connect all houses with as little cable as possible.',
  sections: [
    {
      heading: 'The cheapest net',
      html: `
        <p>Every house in Parcel Town should get a fast connection. Laying cable costs money. You need just enough cable that everybody is connected. A circle would be a waste: you could leave out its longest cable. So the best net is a tree: a <b>minimum spanning tree</b> (MST). With <code>V</code> houses it has <code>V − 1</code> cables.</p>`
    },
    {
      heading: 'Kruskal: the cheapest cable first',
      html: `
        <p>Sort all possible cables by price. Take them one by one, from cheap to expensive. Skip a cable if its two ends are <b>already connected</b>. For this question you use union-find.</p>`,
      examples: [
        { code: py`
def kruskal(houses, cables):                      # cables: (price, a, b)
    parent = {h: h for h in houses}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total, net = 0, []
    for price, a, b in sorted(cables):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            net.append(a + b)
            total += price
    return total, net

cables = [(4, "A", "B"), (1, "A", "C"), (2, "B", "C"), (7, "B", "D"), (3, "C", "D"), (6, "D", "E"), (5, "C", "E")]
print(kruskal("ABCDE", cables))
` }
      ]
    },
    {
      heading: 'Prim: let the net grow',
      html: `
        <p>Prim's method starts with one house. In each step it takes the <b>cheapest cable that leads out of the net</b> to a new house. A heap gives this cable. It looks almost like Dijkstra. The difference: Dijkstra compares the whole way from the start, Prim only the one cable.</p>`,
      examples: [
        { code: py`
import heapq

def prim(graph, start):                           # graph: {house: {neighbour: price}}
    inside, total = set(), 0
    heap = [(0, start)]
    while heap:
        price, house = heapq.heappop(heap)
        if house in inside:
            continue
        inside.add(house)
        total += price
        for near, p in graph[house].items():
            if near not in inside:
                heapq.heappush(heap, (p, near))
    return total if len(inside) == len(graph) else None

graph = {"A": {"B": 4, "C": 1}, "B": {"A": 4, "C": 2, "D": 7}, "C": {"A": 1, "B": 2, "D": 3, "E": 5},
         "D": {"B": 7, "C": 3, "E": 6}, "E": {"D": 6, "C": 5}}
print(prim(graph, "A"))
` }
      ]
    },
    {
      heading: 'Why is greedy right here?',
      html: `
        <p>Split the houses into any two groups. Some cable must connect the groups. The <b>cheapest</b> one between them is always a good choice: if a net used another one, you could swap it for the cheaper one. This is an exchange argument. You meet it again in Chapter 16.</p>`,
      tip: 'A minimum spanning tree does <b>not</b> give the shortest way between two houses. It makes the sum of all cables small, and some ways become long.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Kruskal <code>O(E log E)</code></li><li>Prim <code>O(E log V)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V + E)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>cables, pipes, roads</li><li>splitting data into groups</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you want shortest ways: that is Dijkstra</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'spanning-trees-1',
      title: 'Is it a good net?',
      instructions: `<p>Write <code>is_tree(houses, net)</code>: does the list of pairs connect <b>all</b> houses <b>without</b> a circle?</p>`,
      starter: py`
def is_tree(houses, net):
    pass
`,
      hint: 'Exactly len(houses) − 1 cables, and none of them connects two houses that were already together.',
      solution: py`
def is_tree(houses, net):
    if len(net) != len(houses) - 1:
        return False
    parent = {h: h for h in houses}
    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x
    for a, b in net:
        a, b = find(a), find(b)
        if a == b:
            return False
        parent[a] = b
    return True
`,
      tests: py`
test('is_tree("ABC", ["AB", "BC"]) gives True', lambda: assert_equal(is_tree("ABC", ["AB", "BC"]), True))
test('is_tree("ABC", ["AB", "BC", "CA"]) gives False', lambda: assert_equal(is_tree("ABC", ["AB", "BC", "CA"]), False))
test('is_tree("ABCD", ["AB", "BC", "CA"]) gives False', lambda: assert_equal(is_tree("ABCD", ["AB", "BC", "CA"]), False))
test('is_tree("A", []) gives True', lambda: assert_equal(is_tree("A", []), True))
test('is_tree("AB", []) gives False', lambda: assert_equal(is_tree("AB", []), False))
`
    },
    {
      id: 'spanning-trees-2',
      title: 'Points on a map',
      instructions: `<p><code>points</code> are <code>(x, y)</code>. A cable between two points costs <code>|x1 − x2| + |y1 − y2|</code>. Every pair may be connected. Write <code>wire_points(points)</code>: the lowest total cost.</p>`,
      starter: py`
def wire_points(points):
    pass
`,
      hint: 'Prim with a table: keep for each point outside the cheapest cable into the net. Take the smallest, then update the others. O(n²).',
      solution: py`
def wire_points(points):
    if not points:
        return 0
    cost = {p: float("inf") for p in points}
    now, total = points[0], 0
    del cost[now]
    while cost:
        for p in cost:
            cost[p] = min(cost[p], abs(p[0] - now[0]) + abs(p[1] - now[1]))
        now = min(cost, key=cost.get)
        total += cost.pop(now)
    return total
`,
      tests: py`
test('wire_points([(0, 0), (2, 2), (3, 10), (5, 2), (7, 0)]) gives 20', lambda: assert_equal(wire_points([(0, 0), (2, 2), (3, 10), (5, 2), (7, 0)]), 20))
test('wire_points([(3, 12), (-2, 5), (-4, 1)]) gives 18', lambda: assert_equal(wire_points([(3, 12), (-2, 5), (-4, 1)]), 18))
test('wire_points([(0, 0)]) gives 0', lambda: assert_equal(wire_points([(0, 0)]), 0))
test('wire_points([]) gives 0', lambda: assert_equal(wire_points([]), 0))
`
    }
  ],
  quiz: [
    { q: '20 houses. How many cables does a minimum spanning tree have?', options: ['20', '19', '190'], answer: 1, explain: 'One less than houses, as in every tree.' },
    { q: 'When does Kruskal skip a cable?', options: ['When both ends are already connected', 'When it is longer than the last one', 'When one end is new'], answer: 0, explain: 'It would only close a circle.' },
    { q: 'Dijkstra and Prim look alike. What is different?', options: ['Prim needs no heap', 'Dijkstra is for trees only', 'Dijkstra compares the whole way from the start, Prim only the next cable'], answer: 2, explain: 'Short ways, or a cheap net: two different goals.' }
  ],
  project: {
    id: 'spanning-trees-p',
    title: 'Wells and pipes',
    instructions: `<p>Each house needs water. House <code>i</code> can dig its own well for <code>wells[i]</code>, or get a pipe <code>(a, b, price)</code> from another house that has water. Write <code>water(wells, pipes)</code>: the lowest total cost so that every house has water. The trick: add one more node, "under the ground". A well is a pipe from there.</p>`,
    starter: py`
def water(wells, pipes):
    pass

print(water([1, 2, 2], [(0, 1, 1), (1, 2, 1)]))
`,
    hint: 'Make a list of (price, a, b) with the pipes and, for each house i, (wells[i], i, n). Then use Kruskal for n + 1 nodes.',
    solution: py`
def water(wells, pipes):
    n = len(wells)
    edges = [(price, a, b) for a, b, price in pipes] + [(w, i, n) for i, w in enumerate(wells)]
    parent, total = list(range(n + 1)), 0
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for price, a, b in sorted(edges):
        a, b = find(a), find(b)
        if a != b:
            parent[a] = b
            total += price
    return total

print(water([1, 2, 2], [(0, 1, 1), (1, 2, 1)]))
`,
    tests: py`
test('water([1, 2, 2], [(0, 1, 1), (1, 2, 1)]) gives 3', lambda: assert_equal(water([1, 2, 2], [(0, 1, 1), (1, 2, 1)]), 3))
test('water([1, 1], [(0, 1, 5)]) gives 2', lambda: assert_equal(water([1, 1], [(0, 1, 5)]), 2))
test('water([9], []) gives 9', lambda: assert_equal(water([9], []), 9))
test('water([10, 10, 10, 1], [(0, 1, 1), (1, 2, 1), (2, 3, 100)]) gives 13', lambda: assert_equal(water([10, 10, 10, 1], [(0, 1, 1), (1, 2, 1), (2, 3, 100)]), 13))
test('water([], []) gives 0', lambda: assert_equal(water([], []), 0))
`
  }
});
