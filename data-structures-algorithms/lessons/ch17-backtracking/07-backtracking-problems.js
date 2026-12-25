window.LESSONS.push({
  id: 'backtracking-problems',
  title: 'Problem Set: Backtracking',
  summary: 'Six problems from easy to hard. What is one choice, and when can you stop early?',
  sections: [
    {
      heading: 'Before you write',
      html: `
        <ul><li>What is <b>one choice</b>, and which choices are there at each step?</li><li>When is a solution <b>finished</b>?</li><li>What must be <b>taken back</b>?</li><li>Which branches can never work? Cut them.</li></ul>`
    }
  ],
  exercises: [
    {
      id: 'backtracking-problems-1',
      title: '1. Upper and lower case',
      instructions: `<p>Write <code>all_cases(text)</code>: all texts that you get if each <b>letter</b> may be upper or lower case. Digits stay. Return a sorted list.</p>`,
      starter: py`
def all_cases(text):
    pass

print(all_cases("a1b"))
`,
      hint: 'For each letter there are two choices, for a digit only one.',
      solution: py`
def all_cases(text):
    out = [""]
    for c in text:
        out = [t + x for t in out for x in sorted({c.lower(), c.upper()})]
    return sorted(out)

print(all_cases("a1b"))
`,
      tests: py`
test('all_cases("a1b") gives ["A1B", "A1b", "a1B", "a1b"]', lambda: assert_equal(all_cases("a1b"), ["A1B", "A1b", "a1B", "a1b"]))
test('all_cases("12") gives ["12"]', lambda: assert_equal(all_cases("12"), ["12"]))
test('all_cases("") gives [""]', lambda: assert_equal(all_cases(""), [""]))
test('len(all_cases("abcdefgh")) gives 256', lambda: assert_equal(len(all_cases("abcdefgh")), 256))
`
    },
    {
      id: 'backtracking-problems-2',
      title: '2. Cut into mirror words',
      instructions: `<p>Write <code>mirror_cuts(text)</code>: all ways to cut the text so that every piece reads the same in both directions. Return a sorted list of lists.</p>`,
      starter: py`
def mirror_cuts(text):
    pass

print(mirror_cuts("aab"))
`,
      hint: 'One choice is where the next piece ends. Go on only if the piece is a mirror word.',
      solution: py`
def mirror_cuts(text):
    out, pieces = [], []
    def go(i):
        if i == len(text):
            out.append(pieces[:])
            return
        for j in range(i + 1, len(text) + 1):
            piece = text[i:j]
            if piece == piece[::-1]:
                pieces.append(piece)
                go(j)
                pieces.pop()
    go(0)
    return sorted(out)

print(mirror_cuts("aab"))
`,
      tests: py`
test('mirror_cuts("aab") gives [["a", "a", "b"], ["aa", "b"]]', lambda: assert_equal(mirror_cuts("aab"), [["a", "a", "b"], ["aa", "b"]]))
test('mirror_cuts("a") gives [["a"]]', lambda: assert_equal(mirror_cuts("a"), [["a"]]))
test('mirror_cuts("") gives [[]]', lambda: assert_equal(mirror_cuts(""), [[]]))
test('mirror_cuts("aba") gives [["a", "b", "a"], ["aba"]]', lambda: assert_equal(mirror_cuts("aba"), [["a", "b", "a"], ["aba"]]))
test('len(mirror_cuts("a" * 12)) gives 2048', lambda: assert_equal(len(mirror_cuts("a" * 12)), 2048))
`
    },
    {
      id: 'backtracking-problems-3',
      title: '3. Plus and minus',
      instructions: `<p>Put <code>+</code> or <code>−</code> in front of every number. Write <code>signs(numbers, target)</code>: in how many ways do you get the target? There can be 25 numbers, so remember results that you know already: <code>(position, sum)</code>.</p>`,
      starter: py`
def signs(numbers, target):
    pass

print(signs([1, 1, 1, 1, 1], 3))
`,
      hint: 'Go through the numbers and keep a dictionary sum -> number of ways. Each number moves every sum up and down.',
      solution: py`
def signs(numbers, target):
    ways = {0: 1}
    for x in numbers:
        new = {}
        for s, n in ways.items():
            for t in (s + x, s - x):
                new[t] = new.get(t, 0) + n
        ways = new
    return ways.get(target, 0)

print(signs([1, 1, 1, 1, 1], 3))
`,
      tests: py`
test('signs([1, 1, 1, 1, 1], 3) gives 5', lambda: assert_equal(signs([1, 1, 1, 1, 1], 3), 5))
test('signs([1], 1) gives 1', lambda: assert_equal(signs([1], 1), 1))
test('signs([1], 2) gives 0', lambda: assert_equal(signs([1], 2), 0))
test('signs([0, 1], 1) gives 2', lambda: assert_equal(signs([0, 1], 1), 2))
test('signs([1] * 25, 1) gives 5200300', lambda: assert_equal(signs([1] * 25, 1), 5200300))
`
    },
    {
      id: 'backtracking-problems-4',
      title: '4. Colour the map',
      instructions: `<p>Write <code>colour_map(near, k)</code>: <code>near</code> is a dictionary country to neighbours. Can you colour it with <code>k</code> colours so that neighbours differ? Return a dictionary country to number (0 to k − 1), or <code>None</code>.</p>`,
      starter: py`
def colour_map(near, k):
    pass
`,
      hint: 'Go country by country, those with the most neighbours first. The first one may only get colour 0: other colours would just be new names.',
      solution: py`
def colour_map(near, k):
    order, colour = sorted(near, key=lambda c: -len(near[c])), {}
    def go(i, used):
        if i == len(order):
            return True
        c = order[i]
        taken = {colour[n] for n in near[c] if n in colour}
        for x in range(min(k, used + 1)):
            if x not in taken:
                colour[c] = x
                if go(i + 1, max(used, x + 1)):
                    return True
                del colour[c]
        return False
    return dict(colour) if go(0, 0) else None
`,
      tests: py`
def ok(near, k):
    c = colour_map(near, k)
    return c is not None and set(c) == set(near) and all(0 <= c[a] < k and all(c[a] != c[b] for b in near[a]) for a in near)
T = {"A": "BC", "B": "AC", "C": "AB"}
W = {0: [1, 2, 3, 4, 5], 1: [0, 2, 5], 2: [0, 1, 3], 3: [0, 2, 4], 4: [0, 3, 5], 5: [0, 4, 1]}
@test("A triangle needs three")
def _(): assert_equal([colour_map(T, 2), ok(T, 3)], [None, True])
@test("A wheel with five spokes needs four")
def _(): assert_equal([colour_map(W, 3), ok(W, 4)], [None, True])
@test("One country, no neighbours")
def _(): assert_equal([ok({"X": ""}, 1), colour_map({}, 1)], [True, {}])
`
    },
    {
      id: 'backtracking-problems-5',
      title: '5. Who takes the last coin?',
      instructions: `<p>Coins with different values lie in a row. Two players take turns and take <b>one coin from either end</b>. Write <code>first_wins(coins)</code>: does the first player get <b>at least as much</b> as the second one if both play perfectly? The row can have 60 coins.</p>`,
      starter: py`
def first_wins(coins):
    pass
`,
      hint: 'Let lead(i, j) be how much more the player who moves now gets from coins i to j: max(coins[i] − lead(i + 1, j), coins[j] − lead(i, j − 1)). Remember the results.',
      solution: py`
from functools import cache

def first_wins(coins):
    @cache
    def lead(i, j):
        if i > j:
            return 0
        return max(coins[i] - lead(i + 1, j), coins[j] - lead(i, j - 1))
    return lead(0, len(coins) - 1) >= 0
`,
      tests: py`
test('first_wins([1, 5, 2]) gives False', lambda: assert_equal(first_wins([1, 5, 2]), False))
test('first_wins([1, 5, 233, 7]) gives True', lambda: assert_equal(first_wins([1, 5, 233, 7]), True))
test('first_wins([]) gives True', lambda: assert_equal(first_wins([]), True))
test('first_wins([4]) gives True', lambda: assert_equal(first_wins([4]), True))
test('first_wins([i * 37 % 101 for i in range(60)]) gives True', lambda: assert_equal(first_wins([i * 37 % 101 for i in range(60)]), True))
`
    }
  ],
  quiz: [
    { q: '"In how many orders can 7 people stand in a row?" What is the shape?', options: ['Subsets: 2⁷', 'Permutations: 7!', 'Combinations'], answer: 1, explain: '5040 orders.' },
    { q: '"Choose any toppings for a pizza from a list of 12." What is the shape?', options: ['Subsets: 2¹² = 4096', 'Permutations: 12!', '12 choices'], answer: 0, explain: 'Every topping can be on it or not.' },
    { q: 'Your backtracking is right but too slow. What do you try first?', options: ['A faster computer', 'Fewer comments', 'Cut branches earlier, or remember results that come again'], answer: 2, explain: 'The second idea leads to the next chapter: dynamic programming.' }
  ],
  project: {
    id: 'backtracking-problems-p',
    title: '6. The knight\'s tour',
    instructions: `<p>A knight stands on a board with <code>n</code> rows and <code>n</code> columns at <code>(0, 0)</code>. It should visit <b>every field exactly once</b>. Write <code>tour(n)</code>: the list of all fields <code>(row, column)</code> in order, or <code>None</code> if it is impossible. For <code>n = 8</code> simple backtracking takes practically for ever. Use Warnsdorff's rule from 1823: always go to the field from which there are the <b>fewest</b> ways on. And keep backtracking in case it still fails.</p>`,
    starter: py`
def tour(n):
    pass
`,
    hint: 'Sort the possible next fields by the number of their own free next fields. Then try them in this order: choose, go on, take back.',
    solution: py`
def tour(n):
    JUMPS = ((1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2))
    way, used = [(0, 0)], {(0, 0)}
    def free(r, c):
        return [(r + y, c + x) for y, x in JUMPS if 0 <= r + y < n and 0 <= c + x < n and (r + y, c + x) not in used]
    def go():
        if len(way) == n * n:
            return True
        for p in sorted(free(*way[-1]), key=lambda p: len(free(*p))):
            way.append(p)
            used.add(p)
            if go():
                return True
            way.pop()
            used.remove(p)
        return False
    return way if go() else None
`,
    tests: py`
def good(t, n): return len(t) == n * n == len(set(t)) and tuple(t[0]) == (0, 0) and all(0 <= r < n and 0 <= c < n for r, c in t) and all({abs(a - c), abs(b - d)} == {1, 2} for (a, b), (c, d) in zip(t, t[1:]))
@test("One field")
def _(): assert_equal(tour(1), [(0, 0)])
@test("Too small")
def _(): assert_equal([tour(2), tour(3), tour(4)], [None, None, None])
@test("5 x 5")
def _(): t = tour(5); assert_true(t and good(t, 5), "This is no tour.")
@test("8 x 8")
def _(): t = tour(8); assert_true(t and good(t, 8), "This is no tour.")
`
  }
});
