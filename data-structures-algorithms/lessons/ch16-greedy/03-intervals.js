window.LESSONS.push({
  id: 'intervals',
  title: 'Intervals',
  summary: 'Meetings in one hall: which ones do you accept, and how many halls do you need?',
  sections: [
    {
      heading: 'The most meetings in one hall',
      html: `
        <p>The meeting hall has many requests, each with a start and an end. Two meetings must not overlap. You want <b>as many meetings as possible</b>. Which one do you take first?</p>
        <ul><li>The one that <b>starts</b> first? Perhaps it lasts all day.</li><li>The <b>shortest</b>? Perhaps it stands in the way of two others.</li><li>The one that <b>ends first</b>? Yes! It leaves the most time for the rest.</li></ul>
        <p>Exchange argument: take any best plan, and swap its first meeting for the one that ends first. It ends no later, so everything else still fits.</p>`,
      examples: [
        { code: py`
def most_meetings(requests):
    chosen, free_from = [], 0
    for start, end in sorted(requests, key=lambda r: r[1]):      # by END
        if start >= free_from:
            chosen.append((start, end))
            free_from = end
    return chosen

requests = [(8, 11), (9, 10), (10, 12), (11, 14), (12, 13), (13, 15)]
print(most_meetings(requests))
` }
      ]
    },
    {
      heading: 'Merge and count',
      html: `
        <p>Two other questions about intervals need a different order.</p>
        <p><b>Merge</b> everything that overlaps: sort by the <b>start</b>. If the next one begins before the last one ends, make the last one longer.</p>
        <p><b>How many halls</b> are needed at the same time? Turn each meeting into two events: +1 at the start, −1 at the end. Sort the events and keep a running sum. The highest sum is the answer. This is a small <b>sweep line</b> (more in Chapter 20).</p>
        <p>In the sorted events, −1 comes before +1 at the same time. So a meeting that ends at 10 leaves the hall free for one that starts at 10.</p>`,
      examples: [
        { code: py`
def merge(intervals):
    out = []
    for start, end in sorted(intervals):                          # by START
        if out and start <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], end))
        else:
            out.append((start, end))
    return out

def halls(meetings):
    events = sorted([(s, 1) for s, e in meetings] + [(e, -1) for s, e in meetings])
    now = most = 0
    for _, change in events:
        now += change
        most = max(most, now)
    return most

print(merge([(1, 3), (8, 10), (2, 6), (9, 12)]))
print(halls([(8, 11), (9, 10), (10, 12), (11, 14), (12, 13), (13, 15)]))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>All of them <code>O(n log n) for sorting</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>calendars, bookings, time tables</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the meetings have different values: then you need dynamic programming</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'intervals-1',
      title: 'Put it in',
      instructions: `<p><code>intervals</code> is sorted and nothing overlaps. Write <code>insert(intervals, new)</code>: put the new interval in and merge if needed. <code>O(n)</code>, without sorting again. Intervals that touch are merged too.</p>`,
      starter: py`
def insert(intervals, new):
    pass
`,
      hint: 'Three parts: all that end before the new one starts, then all that touch it (they make it bigger), then the rest.',
      solution: py`
def insert(intervals, new):
    start, end = new
    before = [i for i in intervals if i[1] < start]
    after = [i for i in intervals if i[0] > end]
    middle = intervals[len(before):len(intervals) - len(after)]
    if middle:
        start, end = min(start, middle[0][0]), max(end, middle[-1][1])
    return before + [(start, end)] + after
`,
      tests: py`
test('insert([(1, 3), (6, 9)], (2, 5)) gives [(1, 5), (6, 9)]', lambda: assert_equal(insert([(1, 3), (6, 9)], (2, 5)), [(1, 5), (6, 9)]))
test('insert([(1, 2), (3, 5), (6, 7), (8, 10), (12, 16)], (4, 8)) gives [(1, 2), (3, 10), (12, 16)]', lambda: assert_equal(insert([(1, 2), (3, 5), (6, 7), (8, 10), (12, 16)], (4, 8)), [(1, 2), (3, 10), (12, 16)]))
test('insert([], (5, 7)) gives [(5, 7)]', lambda: assert_equal(insert([], (5, 7)), [(5, 7)]))
test('insert([(1, 5)], (6, 8)) gives [(1, 5), (6, 8)]', lambda: assert_equal(insert([(1, 5)], (6, 8)), [(1, 5), (6, 8)]))
test('insert([(1, 5)], (0, 0)) gives [(0, 0), (1, 5)]', lambda: assert_equal(insert([(1, 5)], (0, 0)), [(0, 0), (1, 5)]))
`
    },
    {
      id: 'intervals-2',
      title: 'One arrow, many balloons',
      instructions: `<p>Balloons hang on a wall. Each one covers the places from <code>a</code> to <code>b</code> (both included). An arrow at place <code>x</code> bursts all balloons with <code>a &lt;= x &lt;= b</code>. Write <code>arrows(balloons)</code>: the fewest arrows to burst them all.</p>`,
      starter: py`
def arrows(balloons):
    pass
`,
      hint: 'Sort by the end. Shoot at the end of the first balloon. Skip all that are hit, and shoot again.',
      solution: py`
def arrows(balloons):
    count, last = 0, float("-inf")
    for a, b in sorted(balloons, key=lambda x: x[1]):
        if a > last:
            count, last = count + 1, b
    return count
`,
      tests: py`
test('arrows([(10, 16), (2, 8), (1, 6), (7, 12)]) gives 2', lambda: assert_equal(arrows([(10, 16), (2, 8), (1, 6), (7, 12)]), 2))
test('arrows([(1, 2), (3, 4), (5, 6)]) gives 3', lambda: assert_equal(arrows([(1, 2), (3, 4), (5, 6)]), 3))
test('arrows([(1, 2), (2, 3)]) gives 1', lambda: assert_equal(arrows([(1, 2), (2, 3)]), 1))
test('arrows([]) gives 0', lambda: assert_equal(arrows([]), 0))
`
    }
  ],
  quiz: [
    { q: 'As many meetings as possible in one hall. Sort by', options: ['the start', 'the length', 'the end'], answer: 2, explain: 'The one that ends first leaves the most room.' },
    { q: 'You want to merge overlapping intervals. Sort by', options: ['the start', 'the end', 'it does not matter'], answer: 0, explain: 'Then everything that can touch the last one comes directly after it.' },
    { q: 'Meetings 9-10, 9-11, 10-12. How many halls?', options: ['1', '2', '3'], answer: 1, explain: 'At 10 the first one ends, so its hall is free for the third.' }
  ],
  project: {
    id: 'intervals-p',
    title: 'Shared free time',
    instructions: `<p>Every person has a sorted list of busy times <code>(start, end)</code>. Write <code>free_together(calendars, day, minutes)</code>: all gaps inside <code>day = (from, to)</code> in which <b>everybody</b> is free for at least <code>minutes</code>. Return a sorted list of <code>(start, end)</code>.</p>`,
    starter: py`
def free_together(calendars, day, minutes):
    pass

print(free_together([[(9, 10), (12, 13)], [(9, 11), (15, 17)]], (8, 18), 1))
`,
    hint: 'Put all busy times together and sort them. Keep "busy until". If the next one starts later than that, there is a gap.',
    solution: py`
def free_together(calendars, day, minutes):
    out, until = [], day[0]
    for start, end in sorted(b for c in calendars for b in c) + [(day[1], day[1])]:
        start = min(start, day[1])
        if start - until >= minutes and start > until:
            out.append((until, start))
        until = max(until, end)
    return out

print(free_together([[(9, 10), (12, 13)], [(9, 11), (15, 17)]], (8, 18), 1))
`,
    tests: py`
test('free_together([[(9, 10), (12, 13)], [(9, 11), (15, 17)]], (8, 18), 1) gives [(8, 9), (11, 12), (13, 15), (1...', lambda: assert_equal(free_together([[(9, 10), (12, 13)], [(9, 11), (15, 17)]], (8, 18), 1), [(8, 9), (11, 12), (13, 15), (17, 18)]))
test('free_together([[(9, 10), (12, 13)], [(9, 11), (15, 17)]], (8, 18), 2) gives [(13, 15)]', lambda: assert_equal(free_together([[(9, 10), (12, 13)], [(9, 11), (15, 17)]], (8, 18), 2), [(13, 15)]))
test('free_together([[], []], (8, 18), 3) gives [(8, 18)]', lambda: assert_equal(free_together([[], []], (8, 18), 3), [(8, 18)]))
test('free_together([[(7, 9)], [(17, 20)]], (8, 18), 1) gives [(9, 17)]', lambda: assert_equal(free_together([[(7, 9)], [(17, 20)]], (8, 18), 1), [(9, 17)]))
test('free_together([[(8, 18)]], (8, 18), 1) gives []', lambda: assert_equal(free_together([[(8, 18)]], (8, 18), 1), []))
`
  }
});
