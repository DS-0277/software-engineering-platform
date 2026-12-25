window.LESSONS.push({
  id: 'dp-problems',
  title: 'Problem Set: Dynamic Programming',
  summary: 'Six problems from easy to hard. Say the sentence first: "The box holds…"',
  sections: [
    {
      heading: 'Name the state',
      html: `
        <p>Read the problem and write one sentence: <b>"best[…] is the … for …"</b>. If the last choice leads only to smaller boxes of the same kind, you are done with the hard part.</p>`
    }
  ],
  exercises: [
    {
      id: 'dp-problems-1',
      title: '1. The best sum in a row',
      instructions: `<p>Write <code>best_run(a)</code>: the greatest sum of neighbours that stand next to each other, with at least one number. Say the sentence: "<code>best</code> is the greatest sum of a run that <b>ends here</b>."</p>`,
      starter: py`
def best_run(a):
    pass
`,
      hint: 'At each number: go on with the old run, or start a new one here.',
      solution: py`
def best_run(a):
    best = here = a[0]
    for x in a[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best
`,
      tests: py`
test('best_run([-2, 1, -3, 4, -1, 2, 1, -5, 4]) gives 6', lambda: assert_equal(best_run([-2, 1, -3, 4, -1, 2, 1, -5, 4]), 6))
test('best_run([-3, -1, -2]) gives -1', lambda: assert_equal(best_run([-3, -1, -2]), -1))
test('best_run([5]) gives 5', lambda: assert_equal(best_run([5]), 5))
test('best_run([1, 2, 3]) gives 6', lambda: assert_equal(best_run([1, 2, 3]), 6))
`
    },
    {
      id: 'dp-problems-2',
      title: '2. The triangle',
      instructions: `<p>Numbers form a triangle: row <code>i</code> has <code>i + 1</code> numbers. From each number you go down to one of the two below it. Write <code>triangle(rows)</code>: the lowest sum from top to bottom.</p>`,
      starter: py`
def triangle(rows):
    pass

print(triangle([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]))
`,
      hint: 'Start at the bottom. Then every number has two finished answers below it.',
      solution: py`
def triangle(rows):
    best = rows[-1][:]
    for row in reversed(rows[:-1]):
        best = [x + min(best[i], best[i + 1]) for i, x in enumerate(row)]
    return best[0]

print(triangle([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]))
`,
      tests: py`
test('triangle([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]) gives 11', lambda: assert_equal(triangle([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]), 11))
test('triangle([[-10]]) gives -10', lambda: assert_equal(triangle([[-10]]), -10))
test('triangle([[1], [2, 3]]) gives 3', lambda: assert_equal(triangle([[1], [2, 3]]), 3))
test('triangle([[1] * (i + 1) for i in range(300)]) gives 300', lambda: assert_equal(triangle([[1] * (i + 1) for i in range(300)]), 300))
`
    },
    {
      id: 'dp-problems-3',
      title: '3. Travel tickets',
      instructions: `<p>You travel on the given <code>days</code> (sorted, 1 to 365). A ticket for 1 day costs <code>prices[0]</code>, for 7 days <code>prices[1]</code>, for 30 days <code>prices[2]</code>. Write <code>tickets(days, prices)</code>: the lowest total price.</p>`,
      starter: py`
def tickets(days, prices):
    pass

print(tickets([1, 4, 6, 7, 8, 20], [2, 7, 15]))
`,
      hint: 'cost[d] is the lowest price up to day d. If you do not travel on day d, it is cost[d − 1]. Otherwise the last ticket ended on this day: it began 1, 7 or 30 days before.',
      solution: py`
def tickets(days, prices):
    if not days:
        return 0
    travel, cost = set(days), [0]
    for d in range(1, days[-1] + 1):
        if d not in travel:
            cost.append(cost[-1])
        else:
            cost.append(min(cost[max(0, d - n)] + p for n, p in zip((1, 7, 30), prices)))
    return cost[-1]

print(tickets([1, 4, 6, 7, 8, 20], [2, 7, 15]))
`,
      tests: py`
test('tickets([1, 4, 6, 7, 8, 20], [2, 7, 15]) gives 11', lambda: assert_equal(tickets([1, 4, 6, 7, 8, 20], [2, 7, 15]), 11))
test('tickets([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 30, 31], [2, 7, 15]) gives 17', lambda: assert_equal(tickets([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 30, 31], [2, 7, 15]), 17))
test('tickets([], [2, 7, 15]) gives 0', lambda: assert_equal(tickets([], [2, 7, 15]), 0))
test('tickets([5], [9, 7, 15]) gives 7', lambda: assert_equal(tickets([5], [9, 7, 15]), 7))
`
    },
    {
      id: 'dp-problems-4',
      title: '4. Woven together',
      instructions: `<p>Write <code>woven(a, b, c)</code>: can <code>c</code> be made by weaving <code>a</code> and <code>b</code> together, so that the letters of each keep their order?</p>`,
      starter: py`
def woven(a, b, c):
    pass

print(woven("aab", "axy", "aaxaby"))
`,
      hint: 'State: i letters of a and j letters of b are used. Then i + j letters of c are done. The last letter came from a or from b.',
      solution: py`
def woven(a, b, c):
    if len(a) + len(b) != len(c):
        return False
    can = [True] + [False] * len(b)
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            if i or j:
                can[j] = bool(i and can[j] and a[i - 1] == c[i + j - 1] or j and can[j - 1] and b[j - 1] == c[i + j - 1])
    return can[-1]

print(woven("aab", "axy", "aaxaby"))
`,
      tests: py`
test('woven("aab", "axy", "aaxaby") gives True', lambda: assert_equal(woven("aab", "axy", "aaxaby"), True))
test('woven("aab", "axy", "abaaxy") gives False', lambda: assert_equal(woven("aab", "axy", "abaaxy"), False))
test('woven("", "", "") gives True', lambda: assert_equal(woven("", "", ""), True))
test('woven("a", "", "b") gives False', lambda: assert_equal(woven("a", "", "b"), False))
test('woven("a" * 150, "a" * 150, "a" * 299 + "b") gives False', lambda: assert_equal(woven("a" * 150, "a" * 150, "a" * 299 + "b"), False))
`
    },
    {
      id: 'dp-problems-5',
      title: '5. Eggs from the tower',
      instructions: `<p>You have <code>eggs</code> eggs and a tower with <code>floors</code> floors. There is a floor <code>f</code> so that an egg breaks if it falls from above <code>f</code>, and survives from <code>f</code> or below. A broken egg is gone. Write <code>drops(eggs, floors)</code>: how many drops do you need <b>in the worst case</b> to find <code>f</code>? It must be quick for 100 eggs and 10,000 floors.</p>
        <p>Turn the question round: how many floors can you test with <code>d</code> drops and <code>e</code> eggs?</p>`,
      starter: py`
def drops(eggs, floors):
    pass

print(drops(2, 100))
`,
      hint: 'reach[e] = reach[e − 1] + 1 + reach[e]: the floors below if it breaks, this floor, and the floors above if it survives. Count d up until reach[eggs] >= floors. Go through e from right to left.',
      solution: py`
def drops(eggs, floors):
    reach, d = [0] * (eggs + 1), 0
    while reach[eggs] < floors:
        d += 1
        for e in range(eggs, 0, -1):
            reach[e] += reach[e - 1] + 1
    return d

print(drops(2, 100))
`,
      tests: py`
test('drops(2, 100) gives 14', lambda: assert_equal(drops(2, 100), 14))
test('drops(1, 10) gives 10', lambda: assert_equal(drops(1, 10), 10))
test('drops(3, 14) gives 4', lambda: assert_equal(drops(3, 14), 4))
test('drops(100, 10000) gives 14', lambda: assert_equal(drops(100, 10000), 14))
test('drops(2, 0) gives 0', lambda: assert_equal(drops(2, 0), 0))
`
    }
  ],
  quiz: [
    { q: 'Your function has the arguments (i, room). There are 50 parcels and 1000 kilos. How many different questions are there?', options: ['1050', 'About 50,000', '2⁵⁰'], answer: 1, explain: '50 · 1000. That is why it is quick.' },
    { q: '"How many ways are there?" What do you do with the results of the choices?', options: ['Add them', 'Take the biggest', 'Take the smallest'], answer: 0, explain: 'For "best" you take max or min, for "how many" the sum, for "is it possible" an or.' },
    { q: 'The greedy solution fails, and backtracking is too slow. What do you look for?', options: ['A quicker computer', 'Small questions that come again', 'A bigger recursion limit'], answer: 1, explain: 'If they overlap, write the answers down.' }
  ],
  project: {
    id: 'dp-problems-p',
    title: '6. The clever pattern',
    instructions: `<p>Write <code>fits(text, pattern)</code>: does the <b>whole</b> text fit the pattern? <code>?</code> stands for exactly one letter, <code>*</code> for any number of letters, also none. All other letters stand for themselves. It must be quick for the text <code>"a" * 300</code> and the pattern <code>"*a" * 100 + "b"</code>.</p>`,
    starter: py`
def fits(text, pattern):
    pass

print(fits("parcel.txt", "*.txt"))
`,
    hint: 'can[i][j]: the first i letters of the pattern fit the first j letters of the text. For "*": it stands for nothing (can[i − 1][j]) or for one letter more (can[i][j − 1]).',
    solution: py`
def fits(text, pattern):
    can = [True] + [False] * len(text)
    for p in pattern:
        if p == "*":
            for j in range(1, len(can)):
                can[j] = can[j] or can[j - 1]
        else:
            for j in range(len(text), 0, -1):
                can[j] = can[j - 1] and p in ("?", text[j - 1])
            can[0] = False
    return can[-1]

print(fits("parcel.txt", "*.txt"))
`,
    tests: py`
test('fits("parcel.txt", "*.txt") gives True', lambda: assert_equal(fits("parcel.txt", "*.txt"), True))
test('fits("parcel.txt", "*.doc") gives False', lambda: assert_equal(fits("parcel.txt", "*.doc"), False))
test('fits("cat", "c?t") gives True', lambda: assert_equal(fits("cat", "c?t"), True))
test('fits("ct", "c?t") gives False', lambda: assert_equal(fits("ct", "c?t"), False))
test('fits("", "*") gives True', lambda: assert_equal(fits("", "*"), True))
test('fits("", "?") gives False', lambda: assert_equal(fits("", "?"), False))
test('fits("abcde", "a*e") gives True', lambda: assert_equal(fits("abcde", "a*e"), True))
test('fits("a" * 300, "*a" * 100 + "b") gives False', lambda: assert_equal(fits("a" * 300, "*a" * 100 + "b"), False))
`
  }
});
