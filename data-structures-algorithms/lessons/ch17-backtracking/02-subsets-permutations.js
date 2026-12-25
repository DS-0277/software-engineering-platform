window.LESSONS.push({
  id: 'subsets-permutations',
  title: 'Subsets, Combinations, Permutations',
  summary: 'Which things do I take, and in which order? Three small programs that you will need again and again.',
  sections: [
    {
      heading: 'Three questions',
      html: `
        <p>You have the letters A, B and C.</p>
        <ul><li><b>Subsets</b>: which ones do I take? Every one can be in or out. That gives 2 · 2 · 2 = <b>8</b>.</li><li><b>Combinations</b>: which <b>2</b> do I take? The order does not matter. AB, AC, BC: <b>3</b>.</li><li><b>Permutations</b>: in which <b>order</b> do I put all of them? 3 · 2 · 1 = <b>6</b>.</li></ul>`,
      examples: [
        { code: py`
def subsets(items):
    out, chosen = [], []
    def go(i):
        if i == len(items):
            out.append(chosen[:])              # a COPY of the list
            return
        chosen.append(items[i])                # with item i
        go(i + 1)
        chosen.pop()                           # without item i
        go(i + 1)
    go(0)
    return out

def combinations(items, k):
    out, chosen = [], []
    def go(start):
        if len(chosen) == k:
            out.append(chosen[:])
            return
        for i in range(start, len(items)):     # only later ones: so no double
            chosen.append(items[i])
            go(i + 1)
            chosen.pop()
    go(0)
    return out

def permutations(items):
    out, chosen = [], []
    def go():
        if len(chosen) == len(items):
            out.append(chosen[:])
            return
        for x in items:                        # any that is still free
            if x not in chosen:
                chosen.append(x)
                go()
                chosen.pop()
    go()
    return out

print(["".join(s) for s in subsets("ABC")])
print(["".join(c) for c in combinations("ABC", 2)])
print(["".join(p) for p in permutations("ABC")])
` }
      ],
      tip: '<code>out.append(chosen)</code> without the copy is the classic mistake. Then <code>out</code> holds the same list many times, and at the end it is empty.'
    },
    {
      heading: 'Equal items',
      html: `
        <p>With the letters A, A, B you do not want <code>AB</code> twice. Sort first, so that equal items stand together. Then, on the same level of the tree, use only the <b>first</b> of the equal ones: <code>if i &gt; start and items[i] == items[i - 1]: continue</code>.</p>`
    },
    {
      heading: 'Ready-made',
      html: `
        <p>In Python, <code>itertools</code> has <code>combinations</code>, <code>permutations</code> and <code>product</code>. Use them when you need everything. Write your own when you want to stop early.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Subsets <code>O(2ⁿ · n)</code></li><li>Permutations <code>O(n! · n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n) for the choice</p></div><div style="--cc:#48691f"><b>Use it when</b><p>n up to about 20 for subsets, 9 or 10 for permutations</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>n is bigger: look for pruning or dynamic programming</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'subsets-permutations-1',
      title: 'No double subsets',
      instructions: `<p>Write <code>unique_subsets(items)</code>: all different subsets of a list with possibly equal numbers. Each subset is sorted, and the list of subsets is sorted.</p>`,
      starter: py`
def unique_subsets(items):
    pass

print(unique_subsets([1, 2, 2]))
`,
      hint: 'Sort. In each call, store a copy. In the loop from start, skip an item that equals the one before it on this level.',
      solution: py`
def unique_subsets(items):
    items, out, chosen = sorted(items), [], []
    def go(start):
        out.append(chosen[:])
        for i in range(start, len(items)):
            if i > start and items[i] == items[i - 1]:
                continue
            chosen.append(items[i])
            go(i + 1)
            chosen.pop()
    go(0)
    return sorted(out)

print(unique_subsets([1, 2, 2]))
`,
      tests: py`
test('unique_subsets([1, 2, 2]) gives [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]', lambda: assert_equal(unique_subsets([1, 2, 2]), [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]))
test('unique_subsets([]) gives [[]]', lambda: assert_equal(unique_subsets([]), [[]]))
test('unique_subsets([3, 1]) gives [[], [1], [1, 3], [3]]', lambda: assert_equal(unique_subsets([3, 1]), [[], [1], [1, 3], [3]]))
test('len(unique_subsets([5] * 18)) gives 19', lambda: assert_equal(len(unique_subsets([5] * 18)), 19))
`
    },
    {
      id: 'subsets-permutations-2',
      title: 'The next order',
      instructions: `<p>All orders of the digits, sorted like in a dictionary: 123, 132, 213, 231, 312, 321. Write <code>next_order(a)</code>: changes the list to the <b>next</b> one, and after the last one to the first one. Without building all of them.</p>`,
      starter: py`
def next_order(a):
    pass
`,
      hint: 'From the right, find the first i with a[i] < a[i + 1]. Swap a[i] with the last item that is bigger than it. Then turn everything behind i round.',
      solution: py`
def next_order(a):
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i >= 0:
        j = len(a) - 1
        while a[j] <= a[i]:
            j -= 1
        a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])
`,
      tests: py`
def go(a): next_order(a); return a
@test("The next one")
def _(): assert_equal([go([1, 2, 3]), go([1, 3, 2]), go([2, 3, 1])], [[1, 3, 2], [2, 1, 3], [3, 1, 2]])
@test("After the last one")
def _(): assert_equal([go([3, 2, 1]), go([1]), go([])], [[1, 2, 3], [1], []])
@test("Equal items")
def _(): assert_equal([go([1, 1, 5]), go([1, 5, 1])], [[1, 5, 1], [5, 1, 1]])
@test("All orders of five")
def _():
    from itertools import permutations
    a, seen = [1, 2, 3, 4, 5], []
    for _ in range(120): seen.append(tuple(a)); next_order(a)
    assert_equal(seen, list(permutations(range(1, 6))))
`
    }
  ],
  quiz: [
    { q: 'How many subsets do 10 things have?', options: ['100', '1024', '3,628,800'], answer: 1, explain: '2 to the power of 10. The last number is 10!, the number of orders.' },
    { q: 'Why does <code>go(i + 1)</code> in combinations not begin at 0 again?', options: ['Otherwise AB and BA would both appear', 'It would be an endless loop', 'To save memory'], answer: 0, explain: 'Taking only later items gives each group exactly once.' },
    { q: '<code>out</code> contains eight empty lists. What went wrong?', options: ['The base case is missing', 'The items were not sorted', 'The list was stored without making a copy'], answer: 2, explain: 'All eight entries are the same list, and in the end everything was taken back.' }
  ],
  project: {
    id: 'subsets-permutations-p',
    title: 'Teams of the day',
    instructions: `<p>From <code>people</code> you want to build all ways to split them into <b>two equal teams</b>. The teams have no names, so AB against CD is the same as CD against AB. Write <code>matches(people)</code>: a sorted list of pairs <code>(team, team)</code>, each team as a sorted tuple, and the team with the first person (in sorted order) first. The number of people is even.</p>`,
    starter: py`
def matches(people):
    pass

print(matches(["Dan", "Ann", "Cleo", "Ben"]))
`,
    hint: 'Fix the first person in team 1. Then choose the other members of team 1 from the rest. That avoids every double.',
    solution: py`
def matches(people):
    people = sorted(people)
    if not people:
        return []
    first, rest, half = people[0], people[1:], len(people) // 2 - 1
    out, chosen = [], []
    def go(start):
        if len(chosen) == half:
            team = (first, *chosen)
            out.append((team, tuple(p for p in people if p not in team)))
            return
        for i in range(start, len(rest)):
            chosen.append(rest[i])
            go(i + 1)
            chosen.pop()
    go(0)
    return sorted(out)

print(matches(["Dan", "Ann", "Cleo", "Ben"]))
`,
    tests: py`
test('matches(["Dan", "Ann", "Cleo", "Ben"]) gives [(("Ann", "Ben"), ("Cleo", "Dan")), (("Ann", "Cleo"), ("Ben", ...', lambda: assert_equal(matches(["Dan", "Ann", "Cleo", "Ben"]), [(("Ann", "Ben"), ("Cleo", "Dan")), (("Ann", "Cleo"), ("Ben", "Dan")), (("Ann", "Dan"), ("Ben", "Cleo"))]))
test('matches(["b", "a"]) gives [(("a",), ("b",))]', lambda: assert_equal(matches(["b", "a"]), [(("a",), ("b",))]))
test('matches([]) gives []', lambda: assert_equal(matches([]), []))
test('len(matches([f"p{i:02}" for i in range(10)])) gives 126', lambda: assert_equal(len(matches([f"p{i:02}" for i in range(10)])), 126))
`
  }
});
