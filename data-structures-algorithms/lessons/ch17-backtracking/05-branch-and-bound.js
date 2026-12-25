window.LESSONS.push({
  id: 'branch-and-bound',
  title: 'Branch and Bound, Meet in the Middle',
  summary: 'Two ideas that turn "impossible" into "a few seconds".',
  sections: [
    {
      heading: 'Branch and bound',
      html: `
        <p>You look for the <b>best</b> solution, not only for any. Keep the best one found so far. At every node, ask: how good could this branch become <b>at most</b>? If even that is not better, cut it.</p>
        <p>This upper limit is called the <b>bound</b>. It must be quick to compute, and it must never be too small. Often you get it by making a rule softer.</p>`
    },
    {
      heading: 'Example: packing a van',
      html: `
        <p>The van carries 50 kg. Each parcel has a weight and a value. For the bound, pretend that you may <b>cut</b> a parcel into pieces. Then the greedy way (best value per kilo first) is optimal and quick. The real answer can never be better than this.</p>`,
      examples: [
        { code: py`
def pack(parcels, limit, bounded=True):
    parcels = sorted(parcels, key=lambda p: p[1] / p[0], reverse=True)       # (weight, value)
    best = calls = 0

    def bound(i, room, value):                     # pretend: parcels can be cut
        for w, v in parcels[i:]:
            if w > room:
                return value + v * room / w
            room, value = room - w, value + v
        return value

    def go(i, room, value):
        nonlocal best, calls
        calls += 1
        best = max(best, value)
        if i == len(parcels) or bounded and bound(i, room, value) <= best:
            return
        w, v = parcels[i]
        if w <= room:
            go(i + 1, room - w, value + v)         # with it
        go(i + 1, room, value)                     # without it
    go(0, limit, 0)
    return best, calls

parcels = [(12, 24), (7, 13), (11, 23), (8, 15), (9, 16), (6, 11), (13, 25), (5, 9), (14, 28), (10, 18), (4, 7), (15, 27)]
print("without bound:", pack(parcels, 50, bounded=False))
print("with bound:   ", pack(parcels, 50))
` }
      ]
    },
    {
      heading: 'Meet in the middle',
      html: `
        <p>40 numbers: does a subset have the sum <code>t</code>? There are <code>2⁴⁰</code> subsets, more than a trillion. But split the numbers into two halves of 20. Each half has only about a million subset sums. For each sum <code>x</code> of the left half, look if <code>t − x</code> is among the sums of the right half. A set answers that at once.</p>
        <p>So <code>2ⁿ</code> becomes <code>2 · 2^(n/2)</code>. Two short walks that meet are much shorter than one long walk. The same idea speeds up BFS: start from both ends.</p>`,
      examples: [
        { code: py`
def all_sums(numbers):
    sums = {0}
    for x in numbers:
        sums |= {s + x for s in sums}
    return sums

def has_subset(numbers, target):
    half = len(numbers) // 2
    right = all_sums(numbers[half:])
    return any(target - x in right for x in all_sums(numbers[:half]))

numbers = [3 ** i % 100_003 for i in range(1, 27)]
target = sum(numbers[::3])
print(has_subset(numbers, target), "with 2 * 2^13 sums instead of", 2 ** 26)
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Branch and bound: worst case unchanged</li><li>Meet in the middle <code>O(2^(n/2) · n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>B&B: <code>O(n)</code></li><li>in the middle: <code>O(2^(n/2))</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>"best" problems with a good bound</li><li>n up to about 40</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>n small: just try everything</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'branch-and-bound-1',
      title: 'The bound',
      instructions: `<p>Write <code>upper(parcels, room)</code>: the best value if parcels <code>(weight, value)</code> may be cut. This is the bound from above.</p>`,
      starter: py`
def upper(parcels, room):
    pass
`,
      hint: 'Sort by value per kilo, the biggest first. Take whole parcels while they fit, then a piece of the next one.',
      solution: py`
def upper(parcels, room):
    value = 0
    for w, v in sorted(parcels, key=lambda p: p[1] / p[0], reverse=True):
        if w > room:
            return value + v * room / w
        room, value = room - w, value + v
    return value
`,
      tests: py`
@test("The last one is cut")
def _(): assert_close(upper([(10, 60), (20, 100), (30, 120)], 50), 240)
@test("Everything fits")
def _(): assert_close(upper([(1, 5), (2, 5)], 9), 10)
@test("Not even one fits")
def _(): assert_close(upper([(10, 50)], 4), 20)
@test("Nothing there")
def _(): assert_close(upper([], 4), 0)
`
    },
    {
      id: 'branch-and-bound-2',
      title: 'Meet from both ends',
      instructions: `<p>The graph has no directions. Write <code>steps_between(graph, a, b)</code>: the fewest steps, or <code>-1</code>. Search from <b>both</b> ends: always make the smaller ring one step bigger, until the two rings touch.</p>`,
      starter: py`
def steps_between(graph, a, b):
    pass
`,
      hint: 'Keep two sets of the current rings, and two sets of everything seen. Each round adds 1. If a new node is in the other ring, you are done.',
      solution: py`
def steps_between(graph, a, b):
    if a == b:
        return 0
    ring, other = {a}, {b}
    seen, steps = {a, b}, 0
    while ring and other:
        if len(ring) > len(other):
            ring, other = other, ring
        steps += 1
        nxt = set()
        for node in ring:
            for near in graph[node]:
                if near in other:
                    return steps
                if near not in seen:
                    seen.add(near)
                    nxt.add(near)
        ring = nxt
    return -1
`,
      tests: py`
G = {1: [2, 3], 2: [1, 4], 3: [1, 4], 4: [2, 3, 5], 5: [4], 6: []}
@test("Short ways")
def _(): assert_equal([steps_between(G, 1, 1), steps_between(G, 1, 2), steps_between(G, 1, 4), steps_between(G, 1, 5), steps_between(G, 5, 1)], [0, 1, 2, 3, 3])
@test("No way")
def _(): assert_equal(steps_between(G, 1, 6), -1)
@test("A long chain")
def _(): g = {i: [j for j in (i - 1, i + 1) if 0 <= j < 5000] for i in range(5000)}; assert_equal(steps_between(g, 0, 4999), 4999)
`
    }
  ],
  quiz: [
    { q: 'When may branch and bound cut a branch?', options: ['When its upper limit is not better than the best solution so far', 'When it is long', 'When its value is 0'], answer: 0, explain: 'So nothing better can be lost.' },
    { q: 'The bound is sometimes <b>smaller</b> than the real best value of the branch. What happens?', options: ['It is only slower', 'You may cut the best solution', 'Nothing'], answer: 1, explain: 'The bound must never be too small.' },
    { q: '40 things, all subsets. What does meeting in the middle save?', options: ['Half of the work', 'Nothing', '2⁴⁰ becomes about 2 · 2²⁰'], answer: 2, explain: 'From a trillion to two million.' }
  ],
  project: {
    id: 'branch-and-bound-p',
    title: 'Fair shares',
    instructions: `<p>Two people inherit things with the values <code>values</code>. Write <code>fair_gap(values)</code>: the smallest possible difference between the two shares, when <b>all</b> things are given away. There can be 30 things with very big values, so neither all subsets nor a table is possible. Meet in the middle.</p>`,
    starter: py`
def fair_gap(values):
    pass

print(fair_gap([3, 1, 4, 2, 2]))
`,
    hint: 'One share x has the gap |total − 2x|. Compute the sums of both halves, sort the right ones. For each left sum find with bisect the right sum that brings x nearest to total / 2. Look at the item at the found place and the one before it.',
    solution: py`
from bisect import bisect_left

def fair_gap(values):
    def sums(items):
        out = {0}
        for x in items:
            out |= {s + x for s in out}
        return sorted(out)
    total, half = sum(values), len(values) // 2
    left, right = sums(values[:half]), sums(values[half:])
    best = total
    for x in left:
        i = bisect_left(right, total / 2 - x)
        for j in (i - 1, i):
            if 0 <= j < len(right):
                best = min(best, abs(total - 2 * (x + right[j])))
    return best

print(fair_gap([3, 1, 4, 2, 2]))
`,
    tests: py`
test('fair_gap([3, 1, 4, 2, 2]) gives 0', lambda: assert_equal(fair_gap([3, 1, 4, 2, 2]), 0))
test('fair_gap([10, 1]) gives 9', lambda: assert_equal(fair_gap([10, 1]), 9))
test('fair_gap([]) gives 0', lambda: assert_equal(fair_gap([]), 0))
test('fair_gap([5, 5, 5]) gives 5', lambda: assert_equal(fair_gap([5, 5, 5]), 5))
test('fair_gap([2 ** i for i in range(30)]) gives 1', lambda: assert_equal(fair_gap([2 ** i for i in range(30)]), 1))
test('fair_gap([7 ** 9 + i for i in range(28)]) gives 0', lambda: assert_equal(fair_gap([7 ** 9 + i for i in range(28)]), 0))
`
  }
});
