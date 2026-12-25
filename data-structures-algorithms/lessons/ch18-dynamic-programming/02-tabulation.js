window.LESSONS.push({
  id: 'tabulation',
  title: 'Building a Table',
  summary: 'Start with the smallest answers and fill a table. No recursion, no surprise.',
  sections: [
    {
      heading: 'From the bottom up',
      html: `
        <p>With notes you start at the <b>big</b> question and ask downwards. This is called <b>top-down</b>. You can also turn it round: begin with the smallest questions and fill a table, step by step. This is called <b>bottom-up</b>, or tabulation.</p>`,
      examples: [
        { code: py`
def ways(n):
    table = [1, 1] + [0] * (n - 1)
    for i in range(2, n + 1):
        table[i] = table[i - 1] + table[i - 2]
    return table[n]

def ways_small(n):                      # only the last two are ever needed
    before, now = 1, 1
    for _ in range(n - 1):
        before, now = now, before + now
    return now

print(ways(10), ways_small(10))
print(len(str(ways_small(5000))), "digits for 5000 steps")
` }
      ]
    },
    {
      heading: 'Which one is better?',
      html: `
        <ul><li><b>Notes</b> (top-down) are easy to write: the formula is the program. They work out only what is needed.</li><li><b>A table</b> (bottom-up) has no recursion limit, is usually quicker, and often you see that you need only the last row or the last two numbers. Then the memory shrinks too.</li></ul>
        <p>The answer is the same. Write the notes first, if the order of the table is not clear to you.</p>`
    },
    {
      heading: 'The order matters',
      html: `
        <p>When you fill a box, all boxes that it needs must be ready. For the stairs: from small to big. For other problems it can be from right to left, or from short pieces to long pieces. The arrows from box to box must have a topological order (Chapter 14).</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>As many boxes as different questions</p></div><div style="--cc:#5c3559"><b>Memory</b><p>the table, often only the last row</p></div><div style="--cc:#48691f"><b>Use it when</b><p>deep recursion, or saving memory</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>only a few of the boxes are needed: notes are better</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'tabulation-1',
      title: 'Expensive stairs',
      instructions: `<p>Step <code>i</code> costs <code>cost[i]</code>. You start at step 0 or step 1 and go up 1 or 2 steps each time. Write <code>cheapest_climb(cost)</code>: the lowest total to get <b>past</b> the last step.</p>`,
      starter: py`
def cheapest_climb(cost):
    pass

print(cheapest_climb([10, 15, 20]))
`,
      hint: 'Let a and b be the costs to stand on the last two places. The next one: min(a + cost[i − 2], b + cost[i − 1]).',
      solution: py`
def cheapest_climb(cost):
    a = b = 0
    for i in range(2, len(cost) + 1):
        a, b = b, min(a + cost[i - 2], b + cost[i - 1])
    return b

print(cheapest_climb([10, 15, 20]))
`,
      tests: py`
test('cheapest_climb([10, 15, 20]) gives 15', lambda: assert_equal(cheapest_climb([10, 15, 20]), 15))
test('cheapest_climb([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]) gives 6', lambda: assert_equal(cheapest_climb([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]), 6))
test('cheapest_climb([5, 3]) gives 3', lambda: assert_equal(cheapest_climb([5, 3]), 3))
test('cheapest_climb([1] * 10001) gives 5000', lambda: assert_equal(cheapest_climb([1] * 10001), 5000))
`
    },
    {
      id: 'tabulation-2',
      title: 'Turn notes into a table',
      instructions: `<p>This function works, but not for big numbers. Write <code>tiles(n)</code> with the same answers, without recursion. The answers get huge, so return them <b>modulo</b> 1,000,000,007.</p>`,
      starter: py`
def slow(n):                                # ways to lay a floor of 2 x n
    if n <= 2:
        return n
    return slow(n - 1) + 2 * slow(n - 2)

def tiles(n):
    pass
`,
      hint: 'Two variables are enough. Take the remainder in every step, so that the numbers stay small.',
      solution: py`
def tiles(n):
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(n - 2):
        a, b = b, (b + 2 * a) % 1_000_000_007
    return b
`,
      tests: py`
test('tiles(1) gives 1', lambda: assert_equal(tiles(1), 1))
test('tiles(2) gives 2', lambda: assert_equal(tiles(2), 2))
test('tiles(5) gives 16', lambda: assert_equal(tiles(5), 16))
test('tiles(10) gives 512', lambda: assert_equal(tiles(10), 512))
test('tiles(100000) gives 303861760', lambda: assert_equal(tiles(100000), 303861760))
`
    }
  ],
  quiz: [
    { q: 'What does "bottom-up" mean?', options: ['The smallest questions are answered first', 'The table is printed from below', 'Recursion from the end'], answer: 0, explain: 'When you reach the big question, everything it needs is ready.' },
    { q: 'When are notes better than a table?', options: ['When memory is short', 'When only a few of all possible questions are really asked', 'When n is a million'], answer: 1, explain: 'The table fills every box, needed or not.' },
    { q: 'You need only the last two boxes. What can you save?', options: ['Time: it becomes O(1)', 'Memory: from O(n) to O(1)', 'Nothing'], answer: 1, explain: 'Each step is still done, but the old boxes are not kept.' }
  ],
  project: {
    id: 'tabulation-p',
    title: 'Letters from numbers',
    instructions: `<p>A = 1, B = 2, … Z = 26. The text <code>"226"</code> can mean <code>BZ</code> (2, 26), <code>VF</code> (22, 6) or <code>BBF</code> (2, 2, 6). Write <code>readings(digits)</code>: in how many ways can it be read? A 0 cannot stand alone, and no number starts with 0. The text can have 5000 digits.</p>`,
    starter: py`
def readings(digits):
    pass

print(readings("226"))
`,
    hint: 'Let ways[i] be the number for the first i digits, ways[0] = 1. If digit i − 1 is not "0", add ways[i − 1]. If the last two digits are between 10 and 26, add ways[i − 2].',
    solution: py`
def readings(digits):
    before, now = 0, 1
    for i, d in enumerate(digits):
        new = now if d != "0" else 0
        if i and "10" <= digits[i - 1:i + 1] <= "26":
            new += before
        before, now = now, new
    return now if digits else 0

print(readings("226"))
`,
    tests: py`
test('readings("226") gives 3', lambda: assert_equal(readings("226"), 3))
test('readings("12") gives 2', lambda: assert_equal(readings("12"), 2))
test('readings("06") gives 0', lambda: assert_equal(readings("06"), 0))
test('readings("10") gives 1', lambda: assert_equal(readings("10"), 1))
test('readings("100") gives 0', lambda: assert_equal(readings("100"), 0))
test('readings("1111") gives 5', lambda: assert_equal(readings("1111"), 5))
test('readings("") gives 0', lambda: assert_equal(readings(""), 0))
test('readings("30") gives 0', lambda: assert_equal(readings("30"), 0))
test('readings("9" * 5000) gives 1', lambda: assert_equal(readings("9" * 5000), 1))
`
  }
});
