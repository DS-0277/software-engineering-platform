window.LESSONS.push({
  id: 'cap-routes',
  title: 'Parcel Route Planner',
  summary: 'A map as text, shortest ways between all stops, and the best order for the van.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>The van starts at the depot, brings a parcel to each stop and comes home. The town map is a text. The program finds the best order of the stops and prints the way.</p>
        <p>In every capstone, the exercises are the <b>milestones</b>. Solve them in order. The project at the end puts them together. You may copy your own code from the milestones, and you should.</p>`,
      examples: [
        { caption: 'The map and the result', noRun: true, lang: 'text', code: py`
Depot-Mill 4
Mill-Park 3
Depot-Park 9

Depot > Mill > Park > Mill > Depot
14 km
` }
      ]
    },
    {
      heading: 'The plan',
      html: `
        <ol><li><b>Read</b> the map into a dictionary of neighbours (Chapter 14).</li><li><b>Dijkstra</b> from one place gives the shortest way to every other place (Chapter 15).</li><li>The stops are only a few. So we can find the <b>best order</b> exactly, with a table over sets (Chapter 18) or by trying all orders.</li><li>Put the pieces together. Between two stops the van drives through places where it does not stop.</li></ol>`
    },
    {
      heading: 'Who knows what?',
      html: `
        <p>Keep the parts apart. The function that finds the order should not know anything about roads. It gets only a table of distances. So you can test it with four numbers, and later use it for other things.</p>`,
      tip: 'For 8 stops there are 40,320 orders, for 12 already 479 million. The table over sets needs only about 600,000 steps for 12 stops.'
    }
  ],
  exercises: [
    {
      id: 'cap-routes-1',
      title: 'Milestone 1: read the map',
      instructions: `<p>Write <code>read_map(text)</code>. Each line is <code>A-B 4</code>: a road in both directions with 4 km. Empty lines are skipped, and so are lines that begin with <code>#</code>. Return <code>{"A": {"B": 4}, "B": {"A": 4}}</code>. If the same road appears twice, the shorter one counts. If a line is wrong, raise a <code>ValueError</code>.</p>`,
      starter: py`
def read_map(text):
    pass

print(read_map("Depot-Mill 4\nMill-Park 3"))
`,
      hint: 'road, km = line.rsplit(" ", 1), then a, b = road.split("-"). Both raise a ValueError by themselves if the number of parts is wrong, and float(km) does too. Use int(km).',
      solution: py`
def read_map(text):
    near = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        road, km = line.rsplit(" ", 1)
        a, b = (x.strip() for x in road.split("-"))
        km = int(km)
        for x, y in ((a, b), (b, a)):
            here = near.setdefault(x, {})
            here[y] = min(km, here.get(y, km))
    return near

print(read_map("Depot-Mill 4\nMill-Park 3"))
`,
      tests: py`
@test("Both directions")
def _(): assert_equal(read_map("Depot-Mill 4\nMill-Park 3"), {"Depot": {"Mill": 4}, "Mill": {"Depot": 4, "Park": 3}, "Park": {"Mill": 3}})
@test("Empty lines and notes")
def _(): assert_equal(read_map("# town\n\n A-B 2 \n"), {"A": {"B": 2}, "B": {"A": 2}}); assert_equal(read_map(""), {})
@test("The shorter road counts")
def _(): assert_equal(read_map("A-B 5\nB-A 3\nA-B 9"), {"A": {"B": 3}, "B": {"A": 3}})
@test("Wrong lines")
def _():
    for bad in ("A-B", "A B 3", "A-B x"): assert_raises(ValueError, read_map, bad)
`
    },
    {
      id: 'cap-routes-2',
      title: 'Milestone 2: shortest ways from one place',
      instructions: `<p>Write <code>ways_from(near, start)</code>: returns two dictionaries, <code>(km, before)</code>. <code>km[p]</code> is the shortest distance to <code>p</code>. <code>before[p]</code> is the place just before <code>p</code> on that way (<code>None</code> for the start). Places that cannot be reached are missing.</p>`,
      starter: py`
import heapq

def ways_from(near, start):
    pass
`,
      hint: 'Dijkstra with a heap of (km, place). Skip entries that are out of date.',
      solution: py`
import heapq

def ways_from(near, start):
    km, before, heap = {start: 0}, {start: None}, [(0, start)]
    while heap:
        d, p = heapq.heappop(heap)
        if d > km[p]:
            continue
        for q, road in near.get(p, {}).items():
            if q not in km or d + road < km[q]:
                km[q], before[q] = d + road, p
                heapq.heappush(heap, (d + road, q))
    return km, before
`,
      tests: py`
M = {"A": {"B": 4, "C": 9}, "B": {"A": 4, "C": 3}, "C": {"A": 9, "B": 3}, "X": {"Y": 1}, "Y": {"X": 1}}
@test("Distances and ways")
def _(): assert_equal(ways_from(M, "A"), ({"A": 0, "B": 4, "C": 7}, {"A": None, "B": "A", "C": "B"}))
@test("An island")
def _(): assert_equal(ways_from(M, "X")[0], {"X": 0, "Y": 1}); assert_equal(ways_from({}, "Q"), ({"Q": 0}, {"Q": None}))
@test("A long road")
def _():
    n = {i: {} for i in range(3000)}
    for i in range(2999): n[i][i + 1] = n[i + 1][i] = 1
    assert_equal(ways_from(n, 0)[0][2999], 2999)
`
    },
    {
      id: 'cap-routes-3',
      title: 'Milestone 3: the best order',
      instructions: `<p>Write <code>best_order(d)</code>: <code>d[i][j]</code> is the distance between stop <code>i</code> and stop <code>j</code>. Number 0 is the depot. Return <code>(km, order)</code>: the length of the shortest round trip and the order, beginning with 0 (without the 0 at the end). Up to 10 numbers. If several orders are equally short, any is right.</p>`,
      starter: py`
def best_order(d):
    pass

print(best_order([[0, 1, 9], [1, 0, 2], [9, 2, 0]]))
`,
      hint: 'best[(set, last)] = (km, before). Or simply itertools.permutations for up to 8 stops, but 9 stops are 362,880 orders: the table is safer. A short way: a function rest(here, left) with @cache, where left is a frozenset.',
      solution: py`
from functools import cache

def best_order(d):
    @cache
    def rest(here, left):                              # the best way through all of left, then home
        if not left:
            return d[here][0], ()
        return min((d[here][p] + rest(p, left - {p})[0], (p, *rest(p, left - {p})[1])) for p in left)
    km, order = rest(0, frozenset(range(1, len(d))))
    return km, [0, *order]

print(best_order([[0, 1, 9], [1, 0, 2], [9, 2, 0]]))
`,
      tests: py`
import random
from itertools import permutations
def ln(d, o): return sum(d[a][b] for a, b in zip(o, [*o[1:], 0]))
@test("Small")
def _(): assert_equal(best_order([[0, 5], [5, 0]]), (10, [0, 1])); assert_equal(best_order([[0]]), (0, [0]))
@test("As good as trying all orders")
def _():
    r = random.Random(1)
    for _ in range(5):
        n = 6; d = [[0] * n for _ in range(n)]
        for i in range(n):
            for j in range(i): d[i][j] = d[j][i] = r.randint(1, 30)
        km, o = best_order(d); assert_equal([km, o[0], sorted(o)], [min(ln(d, [0, *p]) for p in permutations(range(1, n))), 0, list(range(n))]); assert_equal(ln(d, o), km)
@test("Ten numbers")
def _(): d = [[abs(i - j) for j in range(10)] for i in range(10)]; assert_equal(best_order(d)[0], 18)
`
    }
  ],
  quiz: [
    { q: 'Why does <code>best_order</code> get only a table of numbers?', options: ['So it can be tested and used alone, without any map', 'Because roads are slow', 'Python cannot pass maps'], answer: 0, explain: 'Small parts with a clear job are easy to test.' },
    { q: 'Why can the van drive through a place twice?', options: ['That is a mistake', 'The shortest way between two stops may lead through a place that it passed before', 'The heap is not sorted'], answer: 1, explain: 'Only the stops are visited in a fixed order. The roads between them come from Dijkstra.' },
    { q: 'Now the town wants 40 stops. What do you change?', options: ['Nothing', 'Use a faster computer', 'Only <code>best_order</code>: nearest stop first, then 2-opt'], answer: 2, explain: 'The rest stays as it is. That is the reward for keeping the parts apart.' }
  ],
  project: {
    id: 'cap-routes-p',
    title: 'The planner',
    instructions: `<p>Write <code>plan(text, depot, stops, closed=())</code>:</p>
      <ul><li><code>text</code> is the map as in milestone 1, <code>closed</code> holds pairs of places whose road is closed today.</li><li>Return a text with two lines: all places in the order in which the van passes them, joined by <code> &gt; </code>, beginning and ending at the depot, and then the length: <code>14 km</code>.</li><li>If a stop cannot be reached, return <code>No way to </code> and the name of the first such stop in the list.</li><li>Without stops: <code>Depot</code> and <code>0 km</code> (with the name of the depot).</li></ul>
      <p>There are up to 9 stops. If several plans are equally short, any is right.</p>`,
    starter: py`
def plan(text, depot, stops, closed=()):
    pass

TOWN = """
Depot-Mill 4
Mill-Park 3
Depot-Park 9
Park-Lake 2
Lake-Depot 8
"""
print(plan(TOWN, "Depot", ["Park", "Mill"]))
`,
    hint: 'Remove the closed roads from the dictionary. Run ways_from for the depot and for each stop. Build the table for best_order. For each leg walk back over "before" and turn the list round.',
    solution: py`
import heapq
from functools import cache

def read_map(text):
    near = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        road, km = line.rsplit(" ", 1)
        a, b = (x.strip() for x in road.split("-"))
        km = int(km)
        for x, y in ((a, b), (b, a)):
            here = near.setdefault(x, {})
            here[y] = min(km, here.get(y, km))
    return near

def ways_from(near, start):
    km, before, heap = {start: 0}, {start: None}, [(0, start)]
    while heap:
        d, p = heapq.heappop(heap)
        if d > km[p]:
            continue
        for q, road in near.get(p, {}).items():
            if q not in km or d + road < km[q]:
                km[q], before[q] = d + road, p
                heapq.heappush(heap, (d + road, q))
    return km, before

def best_order(d):
    @cache
    def rest(here, left):
        if not left:
            return d[here][0], ()
        return min((d[here][p] + rest(p, left - {p})[0], (p, *rest(p, left - {p})[1])) for p in left)
    km, order = rest(0, frozenset(range(1, len(d))))
    return km, [0, *order]

def plan(text, depot, stops, closed=()):
    near = read_map(text)
    for a, b in closed:
        near.get(a, {}).pop(b, None)
        near.get(b, {}).pop(a, None)
    points = [depot, *stops]
    ways = [ways_from(near, p) for p in points]
    for s in stops:
        if s not in ways[0][0]:
            return f"No way to {s}"
    total, order = best_order([[km[q] for q in points] for km, _ in ways])
    route = [depot]
    for i, j in zip(order, [*order[1:], 0]):
        leg, p = [], points[j]
        while p != points[i]:
            leg.append(p)
            p = ways[i][1][p]
        route += leg[::-1]
    return " > ".join(route) + f"\n{total} km"

TOWN = """
Depot-Mill 4
Mill-Park 3
Depot-Park 9
Park-Lake 2
Lake-Depot 8
"""
print(plan(TOWN, "Depot", ["Park", "Mill"]))
`,
    tests: py`
import random
TOWN = "Depot-Mill 4\nMill-Park 3\nDepot-Park 9\nPark-Lake 2\nLake-Depot 8\nIsle-Rock 1"
def follow(text, answer, stops, start, closed=()):
    r = {}
    for l in text.splitlines(): ab, k = l.rsplit(" ", 1); a, b = ab.split("-"); r[a, b] = r[b, a] = int(k)
    for a, b in closed: r.pop((a, b)); r.pop((b, a))
    way, km = answer.split("\n"); p = way.split(" > ")
    assert_true(p[0] == p[-1] == start, "The way must begin and end at the depot."); assert_true(set(stops) <= set(p), "A stop is missing."); assert_true(all((a, b) in r for a, b in zip(p, p[1:])), f"There is a jump in: {way}")
    assert_equal(f"{sum(r[a, b] for a, b in zip(p, p[1:]))} km", km); return int(km.split()[0])
@test("Two stops")
def _(): assert_equal(follow(TOWN, plan(TOWN, "Depot", ["Park", "Mill"]), ["Park", "Mill"], "Depot"), 14)
@test("One stop")
def _(): assert_equal(plan("A-B 5", "A", ["B"]), "A > B > A\n10 km")
@test("A closed road")
def _(): c = [("Mill", "Depot")]; assert_equal(follow(TOWN, plan(TOWN, "Depot", ["Mill"], c), ["Mill"], "Depot", c), 24)
@test("No way")
def _(): assert_equal([plan(TOWN, "Depot", ["Mill", "Rock"]), plan(TOWN, "Depot", ["Moon"])], ["No way to Rock", "No way to Moon"])
@test("No stops")
def _(): assert_equal(plan(TOWN, "Depot", []), "Depot\n0 km")
@test("Nine stops on a ring")
def _():
    t = "\n".join(f"P{i}-P{(i + 1) % 12} 1" for i in range(12)); s = [f"P{i}" for i in (3, 1, 8, 5, 11, 2, 9, 6, 4)]; assert_equal(follow(t, plan(t, "P0", s), s, "P0"), 12)
`
  }
});
