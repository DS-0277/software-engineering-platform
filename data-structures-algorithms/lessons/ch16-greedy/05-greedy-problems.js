window.LESSONS.push({
  id: 'greedy-problems',
  title: 'Problem Set: Greedy',
  summary: 'Six problems from easy to hard. In each one there is a tempting rule that is wrong.',
  sections: [
    {
      heading: 'Before you trust your rule',
      html: `
        <ol><li>Write the rule in one sentence.</li><li>Attack it: very big, very small, equal values, empty.</li><li>Look for a reason: swap, stay ahead, or a limit.</li></ol>`
    }
  ],
  exercises: [
    {
      id: 'greedy-problems-1',
      title: '1. Buy and sell',
      instructions: `<p><code>prices[i]</code> is the price of a parcel stamp on day <code>i</code>. You may buy and sell as often as you like, but you hold at most one stamp. Write <code>best_profit(prices)</code>.</p>`,
      starter: py`
def best_profit(prices):
    pass
`,
      hint: 'Every rise from one day to the next can be yours. Add them all.',
      solution: py`
def best_profit(prices):
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))
`,
      tests: py`
test('best_profit([7, 1, 5, 3, 6, 4]) gives 7', lambda: assert_equal(best_profit([7, 1, 5, 3, 6, 4]), 7))
test('best_profit([1, 2, 3, 4, 5]) gives 4', lambda: assert_equal(best_profit([1, 2, 3, 4, 5]), 4))
test('best_profit([5, 4, 3]) gives 0', lambda: assert_equal(best_profit([5, 4, 3]), 0))
test('best_profit([]) gives 0', lambda: assert_equal(best_profit([]), 0))
`
    },
    {
      id: 'greedy-problems-2',
      title: '2. Boats for two',
      instructions: `<p>Each boat carries at most two people and at most <code>limit</code> kilos. Nobody is heavier than the limit. Write <code>boats(weights, limit)</code>: the fewest boats.</p>`,
      starter: py`
def boats(weights, limit):
    pass
`,
      hint: 'Sort. The heaviest person must go anyway. Take the lightest one along if it fits.',
      solution: py`
def boats(weights, limit):
    w, count = sorted(weights), 0
    i, j = 0, len(w) - 1
    while i <= j:
        if w[i] + w[j] <= limit:
            i += 1
        j -= 1
        count += 1
    return count
`,
      tests: py`
test('boats([3, 2, 2, 1], 3) gives 3', lambda: assert_equal(boats([3, 2, 2, 1], 3), 3))
test('boats([3, 5, 3, 4], 5) gives 4', lambda: assert_equal(boats([3, 5, 3, 4], 5), 4))
test('boats([1, 2], 3) gives 1', lambda: assert_equal(boats([1, 2], 3), 1))
test('boats([], 3) gives 0', lambda: assert_equal(boats([], 3), 0))
`
    },
    {
      id: 'greedy-problems-3',
      title: '3. Jump to the end',
      instructions: `<p>You stand at place 0. <code>jumps[i]</code> is how far you can jump from place <code>i</code> at most. Write <code>fewest_jumps(jumps)</code>: the fewest jumps to the last place, or <code>-1</code>.</p>`,
      starter: py`
def fewest_jumps(jumps):
    pass
`,
      hint: 'Think in rings, as in BFS. With the current number of jumps you can stand anywhere up to <code>edge</code>. From there, note the farthest place that you can reach. When you pass the edge, you need one jump more.',
      solution: py`
def fewest_jumps(jumps):
    count = edge = far = 0
    for i in range(len(jumps) - 1):
        far = max(far, i + jumps[i])
        if i == edge:
            if far == i:
                return -1
            count, edge = count + 1, far
            if edge >= len(jumps) - 1:
                break
    return count
`,
      tests: py`
test('fewest_jumps([2, 3, 1, 1, 4]) gives 2', lambda: assert_equal(fewest_jumps([2, 3, 1, 1, 4]), 2))
test('fewest_jumps([3, 2, 1, 0, 4]) gives -1', lambda: assert_equal(fewest_jumps([3, 2, 1, 0, 4]), -1))
test('fewest_jumps([0]) gives 0', lambda: assert_equal(fewest_jumps([0]), 0))
test('fewest_jumps([1, 1, 1]) gives 2', lambda: assert_equal(fewest_jumps([1, 1, 1]), 2))
test('fewest_jumps([5, 1, 1, 1, 1]) gives 1', lambda: assert_equal(fewest_jumps([5, 1, 1, 1, 1]), 1))
`
    },
    {
      id: 'greedy-problems-4',
      title: '4. Cut into groups',
      instructions: `<p>Cut a text into as many pieces as possible, so that each letter appears in <b>only one</b> piece. Write <code>pieces(text)</code>: the lengths of the pieces.</p>`,
      starter: py`
def pieces(text):
    pass
`,
      hint: 'Note the last place of each letter. A piece must reach at least to the last place of every letter in it.',
      solution: py`
def pieces(text):
    last = {c: i for i, c in enumerate(text)}
    out, start, end = [], 0, 0
    for i, c in enumerate(text):
        end = max(end, last[c])
        if i == end:
            out.append(end - start + 1)
            start = i + 1
    return out
`,
      tests: py`
test('pieces("ababcbacadefegdehijhklij") gives [9, 7, 8]', lambda: assert_equal(pieces("ababcbacadefegdehijhklij"), [9, 7, 8]))
test('pieces("abc") gives [1, 1, 1]', lambda: assert_equal(pieces("abc"), [1, 1, 1]))
test('pieces("abca") gives [4]', lambda: assert_equal(pieces("abca"), [4]))
test('pieces("") gives []', lambda: assert_equal(pieces(""), []))
`
    },
    {
      id: 'greedy-problems-5',
      title: '5. Sweets',
      instructions: `<p>Children stand in a row, each with a number of points. Every child gets at least one sweet, and a child with more points than a neighbour gets <b>more sweets</b> than this neighbour. Write <code>sweets(points)</code>: the fewest sweets.</p>`,
      starter: py`
def sweets(points):
    pass
`,
      hint: 'Go from left to right and keep the rule for the left neighbour. Then from right to left for the right neighbour, and take the bigger number.',
      solution: py`
def sweets(points):
    give = [1] * len(points)
    for i in range(1, len(points)):
        if points[i] > points[i - 1]:
            give[i] = give[i - 1] + 1
    for i in range(len(points) - 2, -1, -1):
        if points[i] > points[i + 1]:
            give[i] = max(give[i], give[i + 1] + 1)
    return sum(give)
`,
      tests: py`
test('sweets([1, 0, 2]) gives 5', lambda: assert_equal(sweets([1, 0, 2]), 5))
test('sweets([1, 2, 2]) gives 4', lambda: assert_equal(sweets([1, 2, 2]), 4))
test('sweets([5, 4, 3, 2, 1]) gives 15', lambda: assert_equal(sweets([5, 4, 3, 2, 1]), 15))
test('sweets([]) gives 0', lambda: assert_equal(sweets([]), 0))
test('sweets([1, 3, 2, 2, 1]) gives 7', lambda: assert_equal(sweets([1, 3, 2, 2, 1]), 7))
`
    }
  ],
  quiz: [
    { q: 'Your greedy rule fails for one input out of a million. What do you do?', options: ['Use it, that is rare enough', 'It is wrong. Find another rule, or another method', 'Test two million inputs'], answer: 1, explain: 'Somebody will have exactly this input.' },
    { q: 'A greedy algorithm often begins with', options: ['sorting', 'recursion', 'a matrix'], answer: 0, explain: 'Then "the best one now" is simply the next one.' },
    { q: 'Which rule is right for "the most meetings in one hall"?', options: ['The shortest first', 'The one with the fewest overlaps first', 'The one that ends first'], answer: 2, explain: 'For the other two rules there are counterexamples, though the second one is hard to find.' }
  ],
  project: {
    id: 'greedy-problems-p',
    title: '6. The task machine',
    instructions: `<p>A machine does one task per minute. Tasks are letters, and between two tasks with the <b>same</b> letter there must be at least <code>pause</code> other minutes (another task or a rest). Write <code>minutes_needed(tasks, pause)</code>: the fewest minutes for all tasks, in any order.</p>
      <p>Think about the most frequent letter. It builds a frame with gaps, and the others fill the gaps.</p>`,
    starter: py`
def minutes_needed(tasks, pause):
    pass

print(minutes_needed("AAABBB", 2))
`,
    hint: 'Let m be the biggest count, and k the number of letters with this count. The frame needs (m − 1) · (pause + 1) + k minutes. It can never be less than len(tasks).',
    solution: py`
from collections import Counter

def minutes_needed(tasks, pause):
    if not tasks:
        return 0
    counts = Counter(tasks).values()
    m = max(counts)
    k = sum(c == m for c in counts)
    return max(len(tasks), (m - 1) * (pause + 1) + k)

print(minutes_needed("AAABBB", 2))
`,
    tests: py`
test('minutes_needed("AAABBB", 2) gives 8', lambda: assert_equal(minutes_needed("AAABBB", 2), 8))
test('minutes_needed("AAABBB", 0) gives 6', lambda: assert_equal(minutes_needed("AAABBB", 0), 6))
test('minutes_needed("AAAAAABCDEFG", 2) gives 16', lambda: assert_equal(minutes_needed("AAAAAABCDEFG", 2), 16))
test('minutes_needed("ABCDEF", 5) gives 6', lambda: assert_equal(minutes_needed("ABCDEF", 5), 6))
test('minutes_needed("", 3) gives 0', lambda: assert_equal(minutes_needed("", 3), 0))
test('minutes_needed("AABBCCDD", 2) gives 8', lambda: assert_equal(minutes_needed("AABBCCDD", 2), 8))
`
  }
});
