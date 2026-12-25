window.LESSONS.push({
  id: 'p-and-np',
  title: 'P, NP and NP-Complete',
  summary: 'Easy to check, hard to find. The most famous open question in computing.',
  sections: [
    {
      heading: 'Two kinds of work',
      html: `
        <p>Think of a big Sudoku. <b>Finding</b> the solution can take hours. But if someone shows you a filled one, you <b>check</b> it in a minute.</p>
        <ul><li><b>P</b>: problems that a computer can <b>solve</b> in polynomial time: <code>O(n)</code>, <code>O(n²)</code>, even <code>O(n¹⁰)</code>. Sorting, shortest ways, matching.</li><li><b>NP</b>: problems where a given solution can be <b>checked</b> in polynomial time. Sudoku, packing, a tour below 100 km.</li></ul>
        <p>Everything in P is also in NP: what you can solve quickly, you can also check quickly. Is there anything in NP that is <b>not</b> in P? Nearly everybody thinks so. But since 1971 nobody has proved it. For the proof there is a prize of one million dollars.</p>
        <p>Checking is one loop. Finding the best tour is another story: with 25 places there are more than 10²³ orders.</p>`,
      examples: [
        { code: py`
def is_tour(roads, tour, limit):                     # checking is easy: O(n)
    n = len(roads)
    if sorted(tour) != list(range(n)):
        return False                                 # each place exactly once
    length = sum(roads[a][b] for a, b in zip(tour, tour[1:] + tour[:1]))
    return length <= limit

roads = [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]
print(is_tour(roads, [0, 1, 3, 2], 80), is_tour(roads, [0, 1, 2, 3], 80))
` }
      ]
    },
    {
      heading: 'The hardest ones in NP',
      html: `
        <p>Some NP problems are special: if you could solve <b>one</b> of them quickly, you could solve <b>all</b> NP problems quickly. They are called <b>NP-complete</b>. Thousands are known: the tour of the travelling postman, the knapsack, colouring a map with three colours, timetables.</p>
        <p>They hang together through <b>reductions</b>: you translate problem A into problem B. If B had a quick solution, A would have one too. So if A is hard, B is hard as well.</p>`
    },
    {
      heading: 'NP does not mean "not polynomial"',
      html: `
        <p>This is the most frequent mistake. NP stands for <b>n</b>ondeterministic <b>p</b>olynomial. It only says: easy to <b>check</b>. Sorting is in NP too.</p>
        <p><b>NP-hard</b> means: at least as hard as everything in NP. Such a problem need not be in NP itself. "Find the <b>shortest</b> tour" is NP-hard: even when you see a tour, you cannot quickly check that no shorter one exists.</p>
        <p>And there are problems that <b>no</b> program can ever solve, no matter how much time it has. The most famous one is the <b>halting problem</b>: "Will this program ever stop?"</p>`,
      tip: 'Hard means: hard for the <b>worst</b> case, when the input grows. Small inputs, or inputs with a special shape, can be quite easy.'
    }
  ],
  exercises: [
    {
      id: 'p-and-np-1',
      title: 'Check the colours',
      instructions: `<p>Write <code>good_colours(roads, colour)</code>: <code>roads</code> is a list of pairs, <code>colour</code> a dictionary place to colour. Is it a valid colouring with <b>at most 3</b> colours, where no road joins two places with the same colour? A place without a colour is not allowed.</p>`,
      starter: py`
def good_colours(roads, colour):
    pass
`,
      hint: 'Checking is one loop over the roads. colour.get(a) is None if the place is missing.',
      solution: py`
def good_colours(roads, colour):
    return len(set(colour.values())) <= 3 and all(
        colour.get(a) is not None and colour.get(b) is not None and colour[a] != colour[b] for a, b in roads)
`,
      tests: py`
test('good_colours([("A", "B"), ("B", "C")], {"A": 1, "B": 2, "C": 1}) gives True', lambda: assert_equal(good_colours([("A", "B"), ("B", "C")], {"A": 1, "B": 2, "C": 1}), True))
test('good_colours([("A", "B")], {"A": 1, "B": 1}) gives False', lambda: assert_equal(good_colours([("A", "B")], {"A": 1, "B": 1}), False))
test('good_colours([("A", "B")], {"A": 1}) gives False', lambda: assert_equal(good_colours([("A", "B")], {"A": 1}), False))
test('good_colours([("A", "B"), ("C", "D")], {"A": 1, "B": 2, "C": 3, "D": 4}) gives False', lambda: assert_equal(good_colours([("A", "B"), ("C", "D")], {"A": 1, "B": 2, "C": 3, "D": 4}), False))
test('good_colours([], {}) gives True', lambda: assert_equal(good_colours([], {}), True))
`
    },
    {
      id: 'p-and-np-2',
      title: 'A translation',
      instructions: `<p><b>Independent set</b>: choose <code>k</code> places so that no road joins two of them. <b>Vertex cover</b>: choose places so that every road has at least one end in the choice. The two are mirror images: a set is independent exactly when <b>all the others</b> are a cover.</p>
        <p>Somebody gives you <code>smallest_cover(places, roads)</code>, which returns a smallest cover as a set. Write <code>biggest_independent(places, roads)</code> with it. No search of your own!</p>`,
      starter: py`
from itertools import combinations

def smallest_cover(places, roads):
    for k in range(len(places) + 1):
        for some in combinations(places, k):
            if all(a in some or b in some for a, b in roads):
                return set(some)

def biggest_independent(places, roads):
    pass
`,
      hint: 'All places minus the smallest cover.',
      solution: py`
from itertools import combinations

def smallest_cover(places, roads):
    for k in range(len(places) + 1):
        for some in combinations(places, k):
            if all(a in some or b in some for a, b in roads):
                return set(some)

def biggest_independent(places, roads):
    return set(places) - smallest_cover(places, roads)
`,
      tests: py`
test('biggest_independent("ABC", [("A", "B"), ("B", "C")]) gives {"A", "C"}', lambda: assert_equal(biggest_independent("ABC", [("A", "B"), ("B", "C")]), {"A", "C"}))
test('len(biggest_independent("ABCDE", [("A", "B"), ("B", "C"), ("C", "D"), ("D", "E"), ("E", "A")])) gives 2', lambda: assert_equal(len(biggest_independent("ABCDE", [("A", "B"), ("B", "C"), ("C", "D"), ("D", "E"), ("E", "A")])), 2))
test('biggest_independent("AB", []) gives {"A", "B"}', lambda: assert_equal(biggest_independent("AB", []), {"A", "B"}))
test('biggest_independent("", []) gives set()', lambda: assert_equal(biggest_independent("", []), set()))
`
    }
  ],
  quiz: [
    { q: 'What does it mean that a problem is in NP?', options: ['It cannot be solved in polynomial time', 'A given solution can be checked in polynomial time', 'Nobody can solve it'], answer: 1, explain: 'Sorting is in NP too.' },
    { q: 'You find a quick solution for one NP-complete problem. What follows?', options: ['All problems in NP have a quick solution', 'Only this one is easy now', 'Sorting gets quicker'], answer: 0, explain: 'And you win a million dollars.' },
    { q: 'Problem A is known to be hard. You translate A into B. What do you know about B?', options: ['B is easy', 'Nothing', 'B is at least as hard as A'], answer: 2, explain: 'A quick solution for B would also solve A. The direction matters!' }
  ],
  project: {
    id: 'p-and-np-p',
    title: 'From a formula to a check',
    instructions: `<p>A <b>SAT</b> problem asks: can a formula become true? <code>[[1, -2], [2, 3], [-1]]</code> means: (x1 or not x2) and (x2 or x3) and (not x1). It was the first problem that was proved NP-complete.</p>
      <p>Write <code>check(formula, values)</code> with <code>values = {1: True, …}</code>: is every bracket true? And <code>solve(formula)</code>: returns values that make the formula true, or <code>None</code>. Trying everything is fine, for up to 12 variables. All variables of the formula must be in the answer.</p>`,
    starter: py`
def check(formula, values):
    pass

def solve(formula):
    pass

print(solve([[1, -2], [2, 3], [-1]]))
`,
    hint: 'A number n is true if values[abs(n)] == (n > 0). For solve: itertools.product([False, True], repeat=…), or backtracking.',
    solution: py`
from itertools import product

def check(formula, values):
    return all(any(values[abs(n)] == (n > 0) for n in bracket) for bracket in formula)

def solve(formula):
    names = sorted({abs(n) for bracket in formula for n in bracket})
    for choice in product([False, True], repeat=len(names)):
        values = dict(zip(names, choice))
        if check(formula, values):
            return values
    return None

print(solve([[1, -2], [2, 3], [-1]]))
`,
    tests: py`
@test("check")
def _(): assert_equal([check([[1, -2]], {1: False, 2: True}), check([[1, -2]], {1: False, 2: False}), check([], {})], [False, True, True])
@test("A solution is found")
def _():
    for f in ([[1, -2], [2, 3], [-1]], [[1]], [[-1, -2], [1, 2]], [[i, -(i + 1)] for i in range(1, 12)]): v = solve(f); assert_true(v is not None and check(f, v), f"Wrong for {f}: {v}")
@test("No solution")
def _(): assert_equal([solve([[1], [-1]]), solve([[1, 2], [1, -2], [-1, 2], [-1, -2]])], [None, None])
`
  }
});
