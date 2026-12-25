window.LESSONS.push({
  id: 'good-enough',
  title: 'Good Enough Answers',
  summary: 'The perfect tour takes for ever. A very good one takes a second.',
  sections: [
    {
      heading: 'Four ways to live with hard problems',
      html: `
        <ol><li><b>Approximation</b>: a quick method with a <b>promise</b>: "never more than twice as long as the best".</li><li><b>Local search</b>: begin with any answer. Make small changes, as long as they help.</li><li><b>Simulated annealing</b>: like local search, but sometimes take a step that makes it worse, to get out of a dead end.</li><li><b>Random restarts</b>: do it many times from different starts and keep the best.</li></ol>`
    },
    {
      heading: 'A first tour',
      html: `
        <p>The simplest rule: always go to the <b>nearest</b> place that is left. It is quick, but the last steps are often long. On average it is about 25 percent longer than the best tour.</p>
        <p><b>2-opt</b> takes two roads out, and joins the parts the other way round. Wherever two roads cross, this makes the tour shorter. So at the end nothing crosses any more.</p>`,
      examples: [
        { code: py`
import math

def length(tour):
    return sum(math.dist(a, b) for a, b in zip(tour, tour[1:] + tour[:1]))

def nearest(places):
    tour, left = [places[0]], set(places[1:])
    while left:
        tour.append(min(left, key=lambda p: math.dist(tour[-1], p)))
        left.remove(tour[-1])
    return tour

def untangle(tour):                                    # "2-opt"
    better = True
    while better:
        better = False
        for i in range(1, len(tour) - 1):
            for j in range(i + 1, len(tour)):
                new = tour[:i] + tour[i:j + 1][::-1] + tour[j + 1:]    # turn one part round
                if length(new) < length(tour) - 1e-9:
                    tour, better = new, True
    return tour

places = [(0, 0), (6, 1), (1, 5), (5, 5), (3, 2), (6, 4), (0, 3), (3, 6), (2, 1), (4, 0)]
first = nearest(places)
print(round(length(first), 1), "->", round(length(untangle(first)), 1))
` }
      ]
    },
    {
      heading: 'Stuck on a small hill',
      html: `
        <p>Local search stops when no <b>small</b> change helps. That can be a small hill, although a high mountain stands beside it. It is a <b>local optimum</b>.</p>
        <p><b>Simulated annealing</b> comes from metal: hot metal is cooled slowly, and so the atoms find a good order. At the beginning the program is "hot" and often accepts steps that are worse. Then it cools down and accepts them more and more rarely.</p>`,
      examples: [
        { code: py`
import math, random

def anneal(start, change, cost, hot=10.0, steps=4000, dice=random):
    here = best = start
    for k in range(steps):
        heat = hot * (1 - k / steps) + 1e-9
        new = change(here, dice)
        worse = cost(new) - cost(here)
        if worse <= 0 or dice.random() < math.exp(-worse / heat):
            here = new                                  # better, or lucky
            if cost(here) < cost(best):
                best = here
    return best

hills = lambda x: (x - 70) ** 2 / 100 + 12 * math.cos(x)      # many small valleys, a deep one near 66
step = lambda x, dice: x + dice.choice([-1, 1])
print("only downhill:", anneal(0, step, hills, hot=0.0, dice=random.Random(1)))
print("with heat:    ", anneal(0, step, hills, hot=30.0, dice=random.Random(1)))
` }
      ]
    },
    {
      heading: 'A promise you can prove',
      html: `
        <p><b>Vertex cover</b>: watch every street of the town with as few guards as possible, who stand at the corners. The exact answer is hard. This simple rule never needs more than <b>twice</b> as many: take any street without a guard, and put guards at <b>both</b> ends.</p>
        <p>Why? For each street that you take, the best answer needs at least one of the two. And your streets never share a corner.</p>`,
      tip: 'Always compare with a <b>bound</b>. If you know that no tour can be shorter than 90 km, then a tour of 95 km is great, and you can stop.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Nearest place <code>O(n²)</code></li><li>one round of 2-opt <code>O(n²) or more</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>big hard problems where good is enough</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the exact answer is a must, or the input is small</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'good-enough-1',
      title: 'Guards at the corners',
      instructions: `<p>Write <code>guards(streets)</code>: the simple rule from above. Go through the streets in the given order. If neither end has a guard yet, put guards at both ends. Return the set of corners.</p>`,
      starter: py`
def guards(streets):
    pass
`,
      hint: 'One loop, one set.',
      solution: py`
def guards(streets):
    chosen = set()
    for a, b in streets:
        if a not in chosen and b not in chosen:
            chosen |= {a, b}
    return chosen
`,
      tests: py`
test('guards([("A", "B"), ("B", "C"), ("C", "D")]) gives {"A", "B", "C", "D"}', lambda: assert_equal(guards([("A", "B"), ("B", "C"), ("C", "D")]), {"A", "B", "C", "D"}))
test('guards([("B", "C"), ("A", "B"), ("C", "D")]) gives {"B", "C"}', lambda: assert_equal(guards([("B", "C"), ("A", "B"), ("C", "D")]), {"B", "C"}))
test('guards([]) gives set()', lambda: assert_equal(guards([]), set()))
test('guards([("M", x) for x in "ABCDEF"]) gives {"M", "A"}', lambda: assert_equal(guards([("M", x) for x in "ABCDEF"]), {"M", "A"}))
`
    },
    {
      id: 'good-enough-2',
      title: 'Pack the boxes',
      instructions: `<p>Boxes hold <code>room</code> kilos. Write <code>pack(weights, room)</code>: "<b>first fit, big ones first</b>": sort from heavy to light, and put each thing into the first box where it fits. If none fits, open a new one. Return the list of boxes, each a list of weights in the order in which they were put in. This rule never needs more than about 22 percent extra boxes (plus one).</p>`,
      starter: py`
def pack(weights, room):
    pass

print(pack([4, 8, 1, 4, 2, 1], 10))
`,
      hint: 'Two loops: for each weight, look for a box with sum(box) + w <= room. for … else fits well.',
      solution: py`
def pack(weights, room):
    boxes = []
    for w in sorted(weights, reverse=True):
        for box in boxes:
            if sum(box) + w <= room:
                box.append(w)
                break
        else:
            boxes.append([w])
    return boxes

print(pack([4, 8, 1, 4, 2, 1], 10))
`,
      tests: py`
test('pack([4, 8, 1, 4, 2, 1], 10) gives [[8, 2], [4, 4, 1, 1]]', lambda: assert_equal(pack([4, 8, 1, 4, 2, 1], 10), [[8, 2], [4, 4, 1, 1]]))
test('pack([], 5) gives []', lambda: assert_equal(pack([], 5), []))
test('pack([5, 5, 5], 5) gives [[5], [5], [5]]', lambda: assert_equal(pack([5, 5, 5], 5), [[5], [5], [5]]))
test('pack([6, 5, 4, 3, 2], 10) gives [[6, 4], [5, 3, 2]]', lambda: assert_equal(pack([6, 5, 4, 3, 2], 10), [[6, 4], [5, 3, 2]]))
`
    }
  ],
  quiz: [
    { q: 'What is a local optimum?', options: ['The best answer of all', 'An answer that no small change can improve', 'An answer near your town'], answer: 1, explain: 'There may be a much better one far away.' },
    { q: 'Why does simulated annealing sometimes accept a worse step?', options: ['To leave a small valley and find a deeper one', 'By mistake', 'To save time'], answer: 0, explain: 'Later, when it is "cold", it does so more and more rarely.' },
    { q: 'What does "a 2-approximation" promise?', options: ['It is twice as quick', 'It is right in half of the cases', 'The answer is never more than twice as bad as the best one'], answer: 2, explain: 'That holds for every input.' }
  ],
  project: {
    id: 'good-enough-p',
    title: 'A better tour',
    instructions: `<p>Write <code>good_tour(places)</code>: <code>places</code> is a list of different points <code>(x, y)</code>. Return a tour (every place once, starting with the first one of the list) that is good and without crossings: begin with the nearest place, then use 2-opt until nothing helps. The tests have up to 60 places, so do not compute the whole length for every try. When you turn the part <code>i … j</code> round, only <b>two</b> roads change.</p>`,
    starter: py`
import math

def good_tour(places):
    pass
`,
    hint: 'Roads before: (t[i−1], t[i]) and (t[j], t[j+1]). Roads after: (t[i−1], t[j]) and (t[i], t[j+1]). If the new sum is smaller (by more than 1e−9), then t[i:j+1] = reversed(t[i:j+1]). Behind the last place comes the first one.',
    solution: py`
import math

def good_tour(places):
    if not places:
        return []
    t, left = [places[0]], set(places[1:])
    while left:
        t.append(min(left, key=lambda p: math.dist(t[-1], p)))
        left.remove(t[-1])
    n, better = len(t), True
    while better:
        better = False
        for i in range(1, n - 1):
            for j in range(i + 1, n):
                a, b, c, d = t[i - 1], t[i], t[j], t[(j + 1) % n]
                if math.dist(a, c) + math.dist(b, d) < math.dist(a, b) + math.dist(c, d) - 1e-9:
                    t[i:j + 1] = t[i:j + 1][::-1]
                    better = True
    return t
`,
    tests: py`
import math, random
from itertools import permutations
def ln(t): return sum(math.dist(a, b) for a, b in zip(t, t[1:] + t[:1]))
@test("A square")
def _(): t = good_tour([(0, 0), (1, 1), (0, 1), (1, 0)]); assert_equal(t[0], (0, 0)); assert_close(ln(t), 4)
@test("Every place exactly once")
def _(): p = [(i * 7 % 20, i * 3 % 20) for i in range(20)]; assert_equal(sorted(good_tour(p)), sorted(p)); assert_equal([good_tour([]), good_tour([(3, 3)])], [[], [(3, 3)]])
@test("Close to the best tour for 7 places")
def _():
    r = random.Random(4)
    for _ in range(5):
        p = [(r.randrange(100), r.randrange(100)) for _ in range(7)]; best = min(ln([p[0], *q]) for q in permutations(p[1:])); assert_true(ln(good_tour(p)) <= best * 1.15, "The tour is too long.")
@test("Points on a circle")
def _():
    n = 60; p = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]; q = p[:]; random.Random(2).shuffle(q); assert_true(ln(good_tour(q)) < ln(p) * 1.06, "There should be no crossing left.")
`
  }
});
