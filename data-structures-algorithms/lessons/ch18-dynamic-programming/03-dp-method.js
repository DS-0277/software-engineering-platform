window.LESSONS.push({
  id: 'dp-method',
  title: 'A Method for Any Problem',
  summary: 'Five questions. When you can answer them, the program writes itself.',
  sections: [
    {
      heading: 'The five questions',
      html: `
        <ol><li><b>State</b>: what do I need to know to describe a small question? "The first <code>i</code> coins", "position <code>i</code> with <code>k</code> kilos left".</li><li><b>Meaning</b>: what exactly does the number in the box say? Write it as a full sentence.</li><li><b>Step</b>: what was the <b>last choice</b>, and which smaller boxes does it lead to?</li><li><b>Start</b>: which boxes are known without any work?</li><li><b>Answer and order</b>: which box is the answer, and in which order do I fill the table?</li></ol>`
    },
    {
      heading: 'An example',
      html: `
        <p>Lamps stand in a row along a street. Each one has a brightness. You may switch on as many as you like, but <b>never two neighbours</b>. What is the greatest total brightness?</p>
        <ol><li><b>State</b>: the first <code>i</code> lamps.</li><li><b>Meaning</b>: <code>best[i]</code> is the greatest brightness that I can get from the first <code>i</code> lamps.</li><li><b>Step</b>: is the last lamp on? If it is off: <code>best[i − 1]</code>. If it is on, the one before must be off: <code>best[i − 2] + lamp</code>. Take the bigger one.</li><li><b>Start</b>: <code>best[0] = 0</code>, <code>best[1] = lamp 0</code>.</li><li><b>Answer</b>: <code>best[n]</code>, from left to right.</li></ol>`,
      examples: [
        { code: py`
def brightest(lamps):
    best = [0] * (len(lamps) + 1)
    for i, lamp in enumerate(lamps, start=1):
        off = best[i - 1]
        on = lamp + (best[i - 2] if i >= 2 else 0)
        best[i] = max(off, on)
    return best

lamps = [2, 7, 9, 3, 1]
print(brightest(lamps))
` }
      ]
    },
    {
      heading: 'Which choice was it?',
      html: `
        <p>Often you want not only the number, but also <b>the choices</b>. Go back through the table from the end, and ask at each box: where did this number come from?</p>`,
      examples: [
        { code: py`
def which_lamps(lamps):
    best = [0]
    for i, lamp in enumerate(lamps):
        best.append(max(best[-1], lamp + (best[-2] if i else 0)))
    on, i = [], len(lamps)
    while i > 0:
        if best[i] == best[i - 1]:
            i -= 1                          # this lamp is off
        else:
            on.append(i - 1)                # it is on, so skip its neighbour
            i -= 2
    return on[::-1]

print(which_lamps([2, 7, 9, 3, 1]))
` }
      ],
      tip: 'The most frequent mistake is a meaning that is not clear. "best[i] is something with i" is not enough. If you cannot say the sentence, do not write code yet.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>Boxes × work per box</p></div><div style="--cc:#5c3559"><b>Memory</b><p>often you can keep only the last row</p></div><div style="--cc:#48691f"><b>Use it when</b><p>counting, best value, "is it possible?" with overlapping parts</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need all solutions listed: that is backtracking</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'dp-method-1',
      title: 'Paint the fence',
      instructions: `<p>Each of <code>n</code> posts gets one of <code>k</code> colours. At most <b>two</b> neighbours in a row may have the same colour. Write <code>paint(n, k)</code>: in how many ways?</p>`,
      starter: py`
def paint(n, k):
    pass

print(paint(3, 2))
`,
      hint: 'State: the first i posts, and are the last two the same? same = different of the step before. different = (same + different) · (k − 1).',
      solution: py`
def paint(n, k):
    if n == 0:
        return 0
    same, different = 0, k
    for _ in range(n - 1):
        same, different = different, (same + different) * (k - 1)
    return same + different

print(paint(3, 2))
`,
      tests: py`
test('paint(3, 2) gives 6', lambda: assert_equal(paint(3, 2), 6))
test('paint(1, 5) gives 5', lambda: assert_equal(paint(1, 5), 5))
test('paint(2, 3) gives 9', lambda: assert_equal(paint(2, 3), 9))
test('paint(3, 1) gives 0', lambda: assert_equal(paint(3, 1), 0))
test('paint(7, 2) gives 42', lambda: assert_equal(paint(7, 2), 42))
`
    },
    {
      id: 'dp-method-2',
      title: 'Three things a day',
      instructions: `<p><code>days[i]</code> is a triple: how many points you get on day <code>i</code> for swimming, reading or cooking. You may not do the same thing on two days in a row. Write <code>best_holiday(days)</code>: the most points.</p>`,
      starter: py`
def best_holiday(days):
    pass
`,
      hint: 'State: day i and what you did on it. For each thing: its points plus the best of the two other things on the day before.',
      solution: py`
def best_holiday(days):
    best = (0, 0, 0)
    for s, r, c in days:
        a, b, d = best
        best = (s + max(b, d), r + max(a, d), c + max(a, b))
    return max(best)
`,
      tests: py`
test('best_holiday([(10, 40, 70), (20, 50, 80), (30, 60, 90)]) gives 210', lambda: assert_equal(best_holiday([(10, 40, 70), (20, 50, 80), (30, 60, 90)]), 210))
test('best_holiday([(1, 2, 3)]) gives 3', lambda: assert_equal(best_holiday([(1, 2, 3)]), 3))
test('best_holiday([]) gives 0', lambda: assert_equal(best_holiday([]), 0))
test('best_holiday([(6, 7, 8), (8, 8, 3), (2, 5, 2), (7, 8, 6)]) gives 28', lambda: assert_equal(best_holiday([(6, 7, 8), (8, 8, 3), (2, 5, 2), (7, 8, 6)]), 28))
`
    }
  ],
  quiz: [
    { q: 'What is the state?', options: ['The result', 'What you need to know to describe one small question', 'The number of loops'], answer: 1, explain: 'It becomes the index of the table, or the arguments of the function.' },
    { q: 'How do you find the step from smaller boxes?', options: ['Ask: what was the last choice?', 'Try all formulas', 'Look at the biggest number'], answer: 0, explain: 'Each possible last choice leads to one smaller question.' },
    { q: 'How do you find <b>which</b> things were chosen, not only the best value?', options: ['Run the program twice', 'It is impossible', 'Go back through the table and see where each number came from'], answer: 2, explain: 'That costs only one more walk.' }
  ],
  project: {
    id: 'dp-method-p',
    title: 'The best holidays',
    instructions: `<p>You have job offers <code>(start, end, pay)</code> with days as whole numbers. Two jobs may not overlap. A job may start on the day when another one ends. Write <code>best_jobs(jobs)</code>: a pair <code>(pay, chosen)</code>, where <code>chosen</code> is the list of jobs in order of time. In the tests the best choice is always the only one. There can be 5000 jobs, so use binary search for "the last job that ends before this one starts".</p>`,
    starter: py`
from bisect import bisect_right

def best_jobs(jobs):
    pass

print(best_jobs([(1, 3, 50), (2, 4, 10), (3, 5, 40), (3, 6, 70)]))
`,
    hint: 'Sort by the end. best[i] is the most for the first i jobs. The last job: leave it (best[i − 1]) or take it (pay + best[j], where j is the number of jobs with an end <= its start). Then go back through the table.',
    solution: py`
from bisect import bisect_right

def best_jobs(jobs):
    jobs = sorted(jobs, key=lambda j: j[1])
    ends, best, fits = [j[1] for j in jobs], [0], []
    for i, (start, _, pay) in enumerate(jobs):
        j = bisect_right(ends, start, 0, i)
        fits.append(j)
        best.append(max(best[i], pay + best[j]))
    chosen, i = [], len(jobs)
    while i:
        if best[i] == best[i - 1]:
            i -= 1
        else:
            chosen.append(jobs[i - 1])
            i = fits[i - 1]
    return best[-1], chosen[::-1]

print(best_jobs([(1, 3, 50), (2, 4, 10), (3, 5, 40), (3, 6, 70)]))
`,
    tests: py`
test('best_jobs([(1, 3, 50), (2, 4, 10), (3, 5, 40), (3, 6, 70)]) gives (120, [(1, 3, 50), (3, 6, 70)])', lambda: assert_equal(best_jobs([(1, 3, 50), (2, 4, 10), (3, 5, 40), (3, 6, 70)]), (120, [(1, 3, 50), (3, 6, 70)])))
test('best_jobs([(1, 9, 30), (1, 2, 5), (3, 4, 6)]) gives (30, [(1, 9, 30)])', lambda: assert_equal(best_jobs([(1, 9, 30), (1, 2, 5), (3, 4, 6)]), (30, [(1, 9, 30)])))
test('best_jobs([]) gives (0, [])', lambda: assert_equal(best_jobs([]), (0, [])))
test('best_jobs([(4, 6, 1), (1, 3, 1), (3, 4, 1)]) gives (3, [(1, 3, 1), (3, 4, 1), (4, 6, 1)])', lambda: assert_equal(best_jobs([(4, 6, 1), (1, 3, 1), (3, 4, 1)]), (3, [(1, 3, 1), (3, 4, 1), (4, 6, 1)])))
test('best_jobs([(i, i + 10, 1 + i % 7) for i in range(5000)])[0] gives 2621', lambda: assert_equal(best_jobs([(i, i + 10, 1 + i % 7) for i in range(5000)])[0], 2621))
`
  }
});
