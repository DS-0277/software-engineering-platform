window.LESSONS.push({
  id: 'spotting-hard',
  title: 'Spotting a Hard Problem',
  summary: 'One small word can turn an easy problem into a hard one.',
  sections: [
    {
      heading: 'Twins that look alike',
      html: `
        <p>Hard problems do not wear a sign. Often an easy one looks almost the same:</p>
        <ul><li><b>Shortest</b> way between two places: easy (BFS, Dijkstra). <b>Longest</b> way without repeating a place: hard.</li><li>Use every <b>road</b> exactly once (Euler): easy. Visit every <b>place</b> exactly once (Hamilton): hard.</li><li>Colour with <b>2</b> colours: easy. With <b>3</b> colours: hard.</li><li>Fill a bag when you may <b>cut</b> things: easy. <b>Whole</b> things only: hard.</li><li>Pair up workers and jobs: easy (matching). Make <b>groups of three</b>: hard.</li></ul>`
    },
    {
      heading: 'Signs of a hard problem',
      html: `
        <ol><li>You must choose a <b>subset</b> or an <b>order</b>, and all choices depend on each other.</li><li>Every greedy rule has a counterexample.</li><li>There are too many states for dynamic programming. "Which ones were used?" needs a set.</li><li>It sounds like a known one: packing, timetables, tours, colours, "the fewest that cover everything".</li></ol>
        <p>For "every place exactly once" no such simple count is known. You need backtracking or a table over sets.</p>`,
      examples: [
        { code: py`
def euler_possible(roads):                         # every road exactly once: count the roads at each place
    count = {}
    for a, b in roads:
        count[a] = count.get(a, 0) + 1
        count[b] = count.get(b, 0) + 1
    odd = sum(n % 2 for n in count.values())
    return odd in (0, 2)                           # (the map must also hang together)

house = [("A", "B"), ("B", "C"), ("C", "D"), ("D", "A"), ("A", "C"), ("B", "D"), ("C", "E"), ("D", "E")]
print("Draw the house without lifting the pen:", euler_possible(house))
` }
      ]
    },
    {
      heading: 'And then?',
      html: `
        <p>A hard problem is no reason to give up. Look at the <b>limits</b>:</p>
        <ul><li><code>n</code> up to about 12: try all orders. Up to 20 or 25: all subsets, or DP over sets.</li><li>Is a number small, such as the weight limit? DP over this number (knapsack).</li><li>Is the input special? On a <b>tree</b> many hard problems become easy.</li><li>Otherwise: a <b>good</b> answer instead of the best one. That is the next lesson. Or a ready-made solver, for example OR-Tools.</li></ul>`,
      tip: 'In an interview it is a good sign to say: "This looks like bin packing, which is NP-hard. How big can n be, and is a good answer enough?"'
    }
  ],
  exercises: [
    {
      id: 'spotting-hard-1',
      title: 'Draw it in one go',
      instructions: `<p>A map can be drawn without lifting the pen and without drawing a line twice, if it hangs together (all places with roads) and 0 or 2 places have an odd number of roads. Write <code>one_line(roads)</code>. No roads at all: <code>True</code>.</p>`,
      starter: py`
def one_line(roads):
    pass
`,
      hint: 'Count the roads at each place, then search from any place and see if all places were reached.',
      solution: py`
def one_line(roads):
    near = {}
    for a, b in roads:
        near.setdefault(a, []).append(b)
        near.setdefault(b, []).append(a)
    if not near:
        return True
    start = next(iter(near))
    seen, stack = {start}, [start]
    while stack:
        for p in near[stack.pop()]:
            if p not in seen:
                seen.add(p)
                stack.append(p)
    return len(seen) == len(near) and sum(len(r) % 2 for r in near.values()) in (0, 2)
`,
      tests: py`
test('one_line([("A", "B"), ("B", "C"), ("C", "D"), ("D", "A"), ("A", "C"), ("B", "D"), ("C", "E"), ("D", "E")]) ...', lambda: assert_equal(one_line([("A", "B"), ("B", "C"), ("C", "D"), ("D", "A"), ("A", "C"), ("B", "D"), ("C", "E"), ("D", "E")]), True))
test('one_line([("A", "B"), ("A", "C"), ("A", "D")]) gives False', lambda: assert_equal(one_line([("A", "B"), ("A", "C"), ("A", "D")]), False))
test('one_line([("A", "B"), ("C", "D")]) gives False', lambda: assert_equal(one_line([("A", "B"), ("C", "D")]), False))
test('one_line([]) gives True', lambda: assert_equal(one_line([]), True))
test('one_line([(1, 2), (2, 3), (3, 1)]) gives True', lambda: assert_equal(one_line([(1, 2), (2, 3), (3, 1)]), True))
`
    },
    {
      id: 'spotting-hard-2',
      title: 'Every place once',
      instructions: `<p>Write <code>round_trip(places, roads)</code>: is there a way that visits <b>every place</b> exactly once and ends where it began? At least 3 places, at most 11. This is the hard twin, so backtracking is fine.</p>`,
      starter: py`
def round_trip(places, roads):
    pass
`,
      hint: 'Begin at any place. Walk to a neighbour that was not used. When all are used, there must be a road back to the start.',
      solution: py`
def round_trip(places, roads):
    near = {p: set() for p in places}
    for a, b in roads:
        near[a].add(b)
        near[b].add(a)
    start = places[0]
    def walk(here, used):
        if len(used) == len(places):
            return start in near[here]
        return any(walk(p, used | {p}) for p in near[here] if p not in used)
    return walk(start, {start})
`,
      tests: py`
test('round_trip("ABCD", [("A", "B"), ("B", "C"), ("C", "D"), ("D", "A")]) gives True', lambda: assert_equal(round_trip("ABCD", [("A", "B"), ("B", "C"), ("C", "D"), ("D", "A")]), True))
test('round_trip("ABCD", [("A", "B"), ("B", "C"), ("C", "D")]) gives False', lambda: assert_equal(round_trip("ABCD", [("A", "B"), ("B", "C"), ("C", "D")]), False))
test('round_trip("ABCDE", [("A", "B"), ("B", "C"), ("C", "A"), ("C", "D"), ("D", "E"), ("E", "C")]) gives False', lambda: assert_equal(round_trip("ABCDE", [("A", "B"), ("B", "C"), ("C", "A"), ("C", "D"), ("D", "E"), ("E", "C")]), False))
test('round_trip(list(range(11)), [(i, (i * 2 + 1) % 11) for i in range(11)] + [(i, (i + 1) % 11) for i in range(...', lambda: assert_equal(round_trip(list(range(11)), [(i, (i * 2 + 1) % 11) for i in range(11)] + [(i, (i + 1) % 11) for i in range(11)]), True))
`
    }
  ],
  quiz: [
    { q: 'Which one is <b>easy</b>?', options: ['The longest way without repeating a place', 'A walk that uses each road exactly once', 'A walk that visits each place exactly once'], answer: 1, explain: 'Counting the roads at each place is enough.' },
    { q: 'A problem is NP-hard, but n is at most 15. What do you do?', options: ['Solve it exactly, with subsets or DP over sets', 'Tell the customer that it is impossible', 'Use a random answer'], answer: 0, explain: '2¹⁵ is only 32,768.' },
    { q: 'Two colours are easy, three are hard. How do you solve it for two?', options: ['With dynamic programming', 'With trying everything', 'With BFS: neighbours always get the other colour'], answer: 2, explain: 'There is never a real choice. With three colours there is.' }
  ],
  project: {
    id: 'spotting-hard-p',
    title: 'Fair teams',
    instructions: `<p><code>n</code> people with a strength each (n is even, at most 20) are split into two teams of the <b>same size</b>. Write <code>fair_teams(strengths)</code>: the smallest possible difference between the two sums. The problem is NP-hard, but look at the limit. Fix person 0 in team one and go through the choices for the rest of this team: at most 92,378.</p>`,
    starter: py`
from itertools import combinations

def fair_teams(strengths):
    pass

print(fair_teams([1, 2, 3, 4]))
`,
    hint: 'total = sum(strengths). For each choice of n/2 − 1 others: one = strengths[0] + their sum. The difference is abs(total − 2 · one).',
    solution: py`
from itertools import combinations

def fair_teams(strengths):
    if not strengths:
        return 0
    first, *rest = strengths
    total = sum(strengths)
    return min(abs(total - 2 * (first + sum(team))) for team in combinations(rest, len(strengths) // 2 - 1))

print(fair_teams([1, 2, 3, 4]))
`,
    tests: py`
test('fair_teams([1, 2, 3, 4]) gives 0', lambda: assert_equal(fair_teams([1, 2, 3, 4]), 0))
test('fair_teams([1, 1, 1, 9]) gives 8', lambda: assert_equal(fair_teams([1, 1, 1, 9]), 8))
test('fair_teams([]) gives 0', lambda: assert_equal(fair_teams([]), 0))
test('fair_teams([5, 8]) gives 3', lambda: assert_equal(fair_teams([5, 8]), 3))
test('fair_teams([i * i for i in range(1, 21)]) gives 0', lambda: assert_equal(fair_teams([i * i for i in range(1, 21)]), 0))
`
  }
});
