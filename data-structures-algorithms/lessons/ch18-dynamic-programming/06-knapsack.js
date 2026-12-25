window.LESSONS.push({
  id: 'knapsack',
  title: 'The Knapsack',
  summary: 'The van can carry only so much. Which parcels bring the most money?',
  sections: [
    {
      heading: 'Whole parcels only',
      html: `
        <p>The van carries 5 kg. Each parcel has a weight and a value, and you can take each one <b>once</b>. Greedy fails, as you saw in Chapter 16. Trying all subsets takes <code>2ⁿ</code> steps.</p>
        <ul><li><b>State</b>: the first <code>i</code> parcels and <code>k</code> kilos of room.</li><li><b>Meaning</b>: <code>best[i][k]</code> is the greatest value of the first <code>i</code> parcels with at most <code>k</code> kilos.</li><li><b>Step</b>: leave the last parcel: <code>best[i − 1][k]</code>. Or take it: <code>value + best[i − 1][k − weight]</code>.</li><li><b>Start</b>: without parcels everything is 0.</li></ul>`,
      examples: [
        { code: py`
def pack(parcels, limit):                            # parcels: (weight, value)
    best = [0] * (limit + 1)
    for weight, value in parcels:
        for k in range(limit, weight - 1, -1):       # from right to left!
            best[k] = max(best[k], value + best[k - weight])
        print(best)
    return best[limit]

print("best value:", pack([(1, 6), (2, 10), (3, 12)], 5))
` }
      ]
    },
    {
      heading: 'Why from right to left?',
      html: `
        <p>There is only one row, and it is overwritten. <code>best[k − weight]</code> must still be the number <b>without</b> this parcel. From right to left it is still old. From left to right it would already contain this parcel, and you would take it twice.</p>
        <p>If you <b>may</b> take each thing as often as you like, go from left to right on purpose. That is the coin problem from Lesson 4.</p>`
    },
    {
      heading: 'Is it really quick?',
      html: `
        <p>The time is <code>O(n · limit)</code>. That looks good. But the limit is a <b>number</b>, not a count of things. With 60 kg measured in grams, the table has 60,000 columns. And with a limit of a trillion it is hopeless. This is called pseudo-polynomial. In general, the knapsack is one of the really hard problems (Chapter 21).</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(n · limit)</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(limit)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>whole weights and a limit that is not too big</li><li>"can I reach this sum?"</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>parts may be cut: greedy is enough</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'knapsack-1',
      title: 'Can you reach the sum?',
      instructions: `<p>Write <code>can_reach(numbers, target)</code>: is there a choice of the numbers (each at most once) with exactly this sum? The numbers are above 0.</p>`,
      starter: py`
def can_reach(numbers, target):
    pass
`,
      hint: 'A row of True and False. can[k] = can[k] or can[k − x], from right to left. A set of all possible sums is fine too.',
      solution: py`
def can_reach(numbers, target):
    can = [True] + [False] * target
    for x in numbers:
        for k in range(target, x - 1, -1):
            can[k] = can[k] or can[k - x]
    return can[target]
`,
      tests: py`
test('can_reach([3, 34, 4, 12, 5, 2], 9) gives True', lambda: assert_equal(can_reach([3, 34, 4, 12, 5, 2], 9), True))
test('can_reach([3, 34, 4, 12, 5, 2], 30) gives False', lambda: assert_equal(can_reach([3, 34, 4, 12, 5, 2], 30), False))
test('can_reach([], 0) gives True', lambda: assert_equal(can_reach([], 0), True))
test('can_reach([5], 10) gives False', lambda: assert_equal(can_reach([5], 10), False))
test('can_reach(list(range(1, 101)), 5049) gives True', lambda: assert_equal(can_reach(list(range(1, 101)), 5049), True))
`
    },
    {
      id: 'knapsack-2',
      title: 'Equal shares',
      instructions: `<p>Write <code>equal_shares(values)</code>: can you split the things into two groups with the same total value?</p>`,
      starter: py`
def equal_shares(values):
    pass
`,
      hint: 'If the total is odd, it is impossible. Otherwise: can you reach half of it?',
      solution: py`
def equal_shares(values):
    half, odd = divmod(sum(values), 2)
    sums = {0}
    for v in values:
        sums |= {s + v for s in sums if s + v <= half}
    return not odd and half in sums
`,
      tests: py`
test('equal_shares([1, 5, 11, 5]) gives True', lambda: assert_equal(equal_shares([1, 5, 11, 5]), True))
test('equal_shares([1, 2, 3, 5]) gives False', lambda: assert_equal(equal_shares([1, 2, 3, 5]), False))
test('equal_shares([2, 2]) gives True', lambda: assert_equal(equal_shares([2, 2]), True))
test('equal_shares([]) gives True', lambda: assert_equal(equal_shares([]), True))
test('equal_shares([100] * 99 + [50, 50]) gives True', lambda: assert_equal(equal_shares([100] * 99 + [50, 50]), True))
`
    }
  ],
  quiz: [
    { q: 'Each parcel can be taken <b>once</b>, and you use one row. In which direction do you fill it?', options: ['From left to right', 'From right to left', 'It does not matter'], answer: 1, explain: 'So the numbers that you read do not contain this parcel yet.' },
    { q: 'What do you do when things may be taken as often as you like?', options: ['Go from left to right', 'Add each thing 100 times', 'Sort first'], answer: 0, explain: 'Then <code>best[k − weight]</code> may already contain the same thing.' },
    { q: 'When is the table a bad idea?', options: ['When there are 100 parcels', 'When the limit is a huge number', 'When the values are big'], answer: 1, explain: 'It has one box for each kilo.' }
  ],
  project: {
    id: 'knapsack-p',
    title: 'Pack and tell',
    instructions: `<p>Write <code>pack_list(parcels, limit)</code>: <code>parcels</code> is a list of <code>(name, weight, value)</code>. Return <code>(value, names)</code>: the best value and the names in the order of the list. In the tests the best choice is the only one. Keep the whole table, and walk back through it to find the names.</p>`,
    starter: py`
def pack_list(parcels, limit):
    pass

print(pack_list([("map", 1, 6), ("lamp", 2, 10), ("radio", 3, 12)], 5))
`,
    hint: 'best[i][k] for the first i parcels. From the last row and k = limit go up: if best[i][k] differs from best[i − 1][k], parcel i − 1 was taken, so k −= weight.',
    solution: py`
def pack_list(parcels, limit):
    best = [[0] * (limit + 1)]
    for _, weight, value in parcels:
        old = best[-1]
        best.append([max(old[k], value + old[k - weight]) if k >= weight else old[k] for k in range(limit + 1)])
    names, k = [], limit
    for i in range(len(parcels), 0, -1):
        if best[i][k] != best[i - 1][k]:
            names.append(parcels[i - 1][0])
            k -= parcels[i - 1][1]
    return best[-1][limit], names[::-1]

print(pack_list([("map", 1, 6), ("lamp", 2, 10), ("radio", 3, 12)], 5))
`,
    tests: py`
test('pack_list([("map", 1, 6), ("lamp", 2, 10), ("radio", 3, 12)], 5) gives (22, ["lamp", "radio"])', lambda: assert_equal(pack_list([("map", 1, 6), ("lamp", 2, 10), ("radio", 3, 12)], 5), (22, ["lamp", "radio"])))
test('pack_list([("stone", 9, 99)], 5) gives (0, [])', lambda: assert_equal(pack_list([("stone", 9, 99)], 5), (0, [])))
test('pack_list([], 5) gives (0, [])', lambda: assert_equal(pack_list([], 5), (0, [])))
test('pack_list([("a", 5, 10), ("b", 3, 7), ("c", 2, 6)], 5) gives (13, ["b", "c"])', lambda: assert_equal(pack_list([("a", 5, 10), ("b", 3, 7), ("c", 2, 6)], 5), (13, ["b", "c"])))
test('pack_list([(str(i), i, i * i) for i in range(1, 60)], 100)[1] gives ["41", "59"]', lambda: assert_equal(pack_list([(str(i), i, i * i) for i in range(1, 60)], 100)[1], ["41", "59"]))
`
  }
});
