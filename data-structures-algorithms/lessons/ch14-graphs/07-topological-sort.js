window.LESSONS.push({
  id: 'topological-sort',
  title: 'Topological Sort',
  summary: 'Socks before shoes. Put tasks in an order so that each one comes after everything it needs.',
  sections: [
    {
      heading: 'What must come first?',
      html: `
        <p>In the parcel hall: pack before you seal. Seal before you put on the label. Weigh before you put on the label too. These are arrows between tasks. An order that respects <b>all arrows</b> is a <b>topological order</b>. Often there are several.</p>
        <p>If the arrows form a cycle, there is no such order at all.</p>`
    },
    {
      heading: 'Kahn\'s way',
      html: `
        <ol><li>Count for each task how many arrows come <b>in</b>: how many things it still waits for.</li><li>All tasks with 0 are ready. Put them into a queue.</li><li>Take one, do it, and take 1 away from each task that waited for it. If one falls to 0, it is ready too.</li><li>If the queue is empty and tasks are left, they stand in a cycle.</li></ol>`,
      examples: [
        { code: py`
from collections import deque

def task_order(tasks, before):              # before: pairs (first, later)
    waits = {t: 0 for t in tasks}
    after = {t: [] for t in tasks}
    for first, later in before:
        after[first].append(later)
        waits[later] += 1
    ready = deque(t for t in tasks if waits[t] == 0)
    order = []
    while ready:
        task = ready.popleft()
        order.append(task)
        for later in after[task]:
            waits[later] -= 1
            if waits[later] == 0:
                ready.append(later)
    return order if len(order) == len(tasks) else None     # None: a cycle

tasks = ["label", "seal", "pack", "weigh", "send"]
before = [("pack", "seal"), ("seal", "label"), ("weigh", "label"), ("pack", "weigh"), ("label", "send")]
print(task_order(tasks, before))
print(task_order(["hen", "egg"], [("hen", "egg"), ("egg", "hen")]))
`, js: `
function taskOrder(tasks, before) {
  const waits = new Map(tasks.map((t) => [t, 0]));
  const after = new Map(tasks.map((t) => [t, []]));
  for (const [first, later] of before) {
    after.get(first).push(later);
    waits.set(later, waits.get(later) + 1);
  }
  const order = tasks.filter((t) => waits.get(t) === 0);
  for (let i = 0; i < order.length; i++) {       // the list is also the queue
    for (const later of after.get(order[i])) {
      waits.set(later, waits.get(later) - 1);
      if (waits.get(later) === 0) order.push(later);
    }
  }
  return order.length === tasks.length ? order : null;
}

const tasks = ["label", "seal", "pack", "weigh", "send"];
const before = [["pack", "seal"], ["seal", "label"], ["weigh", "label"], ["pack", "weigh"], ["label", "send"]];
console.log(taskOrder(tasks, before).join(" "));
console.log(taskOrder(["hen", "egg"], [["hen", "egg"], ["egg", "hen"]]));
` }
      ]
    },
    {
      heading: 'Where it is used',
      html: `
        <p>Building programs, installing packages, the formulas in a spreadsheet, courses at a university. Python has it built in: <code>graphlib.TopologicalSorter</code>. You build a whole build system in the capstones.</p>`
    },
    {
      heading: 'The other way: DFS',
      html: `
        <p>Search deep, and note a task when it is <b>finished</b>, after everything that comes later. Turn the list round at the end. That is a topological order too.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Order all tasks <code>O(V + E)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(V + E)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>tasks that wait for others</li><li>computing along the arrows</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the arrows may have cycles that are allowed</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'topological-sort-1',
      title: 'Is this order good?',
      instructions: `<p>Write <code>is_order(order, before)</code>: does the list respect all pairs <code>(first, later)</code>? Each name in the pairs is in the list.</p>`,
      starter: py`
def is_order(order, before):
    pass
`,
      hint: 'Make a dictionary task -> position. Then compare the positions of each pair.',
      solution: py`
def is_order(order, before):
    place = {t: i for i, t in enumerate(order)}
    return all(place[a] < place[b] for a, b in before)
`,
      tests: py`
test('is_order(["a", "b", "c"], [("a", "c"), ("b", "c")]) gives True', lambda: assert_equal(is_order(["a", "b", "c"], [("a", "c"), ("b", "c")]), True))
test('is_order(["a", "c", "b"], [("a", "c"), ("b", "c")]) gives False', lambda: assert_equal(is_order(["a", "c", "b"], [("a", "c"), ("b", "c")]), False))
test('is_order([], []) gives True', lambda: assert_equal(is_order([], []), True))
`
    },
    {
      id: 'topological-sort-2',
      title: 'How many rounds?',
      instructions: `<p>All tasks that are ready can be done <b>at the same time</b>, and each takes one hour. Write <code>hours(tasks, before)</code>: how many hours until all are done? <code>-1</code> if there is a cycle.</p>`,
      starter: py`
def hours(tasks, before):
    pass
`,
      hint: 'Take the whole queue in each round, not one by one. Count the rounds.',
      solution: py`
def hours(tasks, before):
    waits, after = {t: 0 for t in tasks}, {t: [] for t in tasks}
    for a, b in before:
        after[a].append(b)
        waits[b] += 1
    ready, done, rounds = [t for t in tasks if waits[t] == 0], 0, 0
    while ready:
        rounds += 1
        done += len(ready)
        nxt = []
        for t in ready:
            for later in after[t]:
                waits[later] -= 1
                if waits[later] == 0:
                    nxt.append(later)
        ready = nxt
    return rounds if done == len(tasks) else -1
`,
      tests: py`
test('hours(["a", "b", "c"], [("a", "c"), ("b", "c")]) gives 2', lambda: assert_equal(hours(["a", "b", "c"], [("a", "c"), ("b", "c")]), 2))
test('hours(["a", "b", "c"], []) gives 1', lambda: assert_equal(hours(["a", "b", "c"], []), 1))
test('hours(["a", "b"], [("a", "b"), ("b", "a")]) gives -1', lambda: assert_equal(hours(["a", "b"], [("a", "b"), ("b", "a")]), -1))
test('hours([], []) gives 0', lambda: assert_equal(hours([], []), 0))
test('hours([1, 2, 3, 4], [(1, 2), (2, 3), (3, 4), (1, 4)]) gives 4', lambda: assert_equal(hours([1, 2, 3, 4], [(1, 2), (2, 3), (3, 4), (1, 4)]), 4))
`
    }
  ],
  quiz: [
    { q: 'When is there no topological order?', options: ['When there are several starts', 'When the arrows form a cycle', 'When a task has no arrows'], answer: 1, explain: 'Then each of them waits for another one.' },
    { q: 'Which tasks can start at once?', options: ['Those with no arrows going out', 'Those with no arrows coming in', 'Those with the most arrows'], answer: 1, explain: 'They wait for nothing.' },
    { q: 'How many topological orders can a graph have?', options: ['Always one', 'Exactly two', 'One, many or none'], answer: 2, explain: 'Tasks that do not depend on each other can change places.' }
  ],
  project: {
    id: 'topological-sort-p',
    title: 'The language of the ants',
    instructions: `<p>The ants have their own order of the letters. You find a dictionary: a list of words, sorted in <b>their</b> order. Write <code>letter_order(words)</code>: all letters that appear, in an order that fits, as one text. If several fit, any is right. If it is impossible, return <code>""</code>.</p>
      <p>Compare neighbouring words. The first different letter gives one arrow. Careful: if a word is followed by its own beginning (<code>"abc"</code>, then <code>"ab"</code>), the list is impossible.</p>`,
    starter: py`
def letter_order(words):
    pass

print(letter_order(["wrt", "wrf", "er", "ett", "rftt"]))
`,
    hint: 'Collect all letters. For each pair of neighbours find the first difference, and add an arrow only once (use sets). Then sort with Kahn\'s way.',
    solution: py`
def letter_order(words):
    after = {c: set() for w in words for c in w}
    waits = {c: 0 for c in after}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                if y not in after[x]:
                    after[x].add(y)
                    waits[y] += 1
                break
        else:
            if len(a) > len(b):
                return ""
    order = [c for c in waits if waits[c] == 0]
    for c in order:
        for later in after[c]:
            waits[later] -= 1
            if waits[later] == 0:
                order.append(later)
    return "".join(order) if len(order) == len(after) else ""

print(letter_order(["wrt", "wrf", "er", "ett", "rftt"]))
`,
    tests: py`
def fits(order, words): return sorted(order) == sorted(set("".join(words))) and words == sorted(words, key=lambda w: [order.index(c) for c in w])
@test("Only one order is right")
def _(): assert_equal(letter_order(["wrt", "wrf", "er", "ett", "rftt"]), "wertf")
@test("Several are right")
def _(): W = ["ba", "bc", "ac", "cab"]; o = letter_order(W); assert_true(fits(o, W), f"{o!r} does not fit.")
@test("Impossible")
def _(): assert_equal([letter_order(["z", "x", "z"]), letter_order(["abc", "ab"])], ["", ""])
@test("One word")
def _(): assert_equal(sorted(letter_order(["cab"])), ["a", "b", "c"])
`
  }
});
