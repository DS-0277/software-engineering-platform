window.LESSONS.push({
  id: 'pruning',
  title: 'Pruning',
  summary: 'Cut off a branch as soon as you know that it cannot bear fruit.',
  sections: [
    {
      heading: 'Stop early',
      html: `
        <p>Which numbers from <code>[8, 5, 4, 3]</code> add up to 7? The simple way tries all 16 subsets. But once you took 8, you are above 7 already. Whatever you add later, it stays too much. So cut off the whole branch. This is called <b>pruning</b>.</p>
        <p>(All numbers here are above 0. With negative numbers, a sum that is too big could become smaller again, and this cut would be wrong.)</p>`,
      examples: [
        { code: py`
def target_sums(numbers, target, prune=True):
    numbers = sorted(numbers)
    out, chosen, calls = [], [], 0
    def go(start, rest):
        nonlocal calls
        calls += 1
        if rest == 0:
            out.append(chosen[:])
        for i in range(start, len(numbers)):
            if prune and numbers[i] > rest:
                break                               # sorted: all later ones are too big too
            chosen.append(numbers[i])
            go(i + 1, rest - numbers[i])
            chosen.pop()
    go(0, target)
    return out, calls

numbers = [3, 4, 5, 7, 8, 9, 11, 12, 15, 16, 18, 20]
print(target_sums(numbers, 20, prune=False)[1], "calls without cutting")
answer, calls = target_sums(numbers, 20)
print(calls, "calls with cutting:", answer)
` }
      ]
    },
    {
      heading: 'Good scissors',
      html: `
        <ol><li><b>Too much already</b>: the limit is passed.</li><li><b>Too little left</b>: even everything that remains is not enough.</li><li><b>The same as before</b>: an equal item on the same level gives the same results.</li><li><b>Order</b>: try the choice with the <b>fewest possibilities</b> first. Then mistakes show up early, near the root, and big branches fall.</li></ol>
        <p>Pruning does not change the answer. It only leaves out branches in which there surely is no solution.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>Worst case still exponential, in practice often thousands of times less</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(depth)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>sums, puzzles, plans with rules</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>your test for cutting is slower than the branch itself</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'pruning-1',
      title: 'Use them again',
      instructions: `<p>Now each number may be used <b>as often as you like</b>. Write <code>sums_again(numbers, target)</code>: all ways, each sorted, as a sorted list. The numbers are different and above 0.</p>`,
      starter: py`
def sums_again(numbers, target):
    pass

print(sums_again([2, 3, 6, 7], 7))
`,
      hint: 'The same program, but call go(i, …) instead of go(i + 1, …).',
      solution: py`
def sums_again(numbers, target):
    numbers, out, chosen = sorted(numbers), [], []
    def go(start, rest):
        if rest == 0:
            out.append(chosen[:])
            return
        for i in range(start, len(numbers)):
            if numbers[i] > rest:
                break
            chosen.append(numbers[i])
            go(i, rest - numbers[i])
            chosen.pop()
    go(0, target)
    return sorted(out)

print(sums_again([2, 3, 6, 7], 7))
`,
      tests: py`
test('sums_again([2, 3, 6, 7], 7) gives [[2, 2, 3], [7]]', lambda: assert_equal(sums_again([2, 3, 6, 7], 7), [[2, 2, 3], [7]]))
test('sums_again([2], 1) gives []', lambda: assert_equal(sums_again([2], 1), []))
test('sums_again([2, 3, 5], 8) gives [[2, 2, 2, 2], [2, 3, 3], [3, 5]]', lambda: assert_equal(sums_again([2, 3, 5], 8), [[2, 2, 2, 2], [2, 3, 3], [3, 5]]))
test('sums_again([1], 3) gives [[1, 1, 1]]', lambda: assert_equal(sums_again([1], 3), [[1, 1, 1]]))
`
    },
    {
      id: 'pruning-2',
      title: 'Lost dots',
      instructions: `<p>A computer address has four numbers from 0 to 255 with dots between them. The dots got lost. Write <code>addresses(digits)</code>: all possible addresses, sorted as texts. A number has no 0 in front, except the 0 itself.</p>`,
      starter: py`
def addresses(digits):
    pass

print(addresses("25525511135"))
`,
      hint: 'Take 1, 2 or 3 digits for the next part. Cut if it begins with 0 and is longer than 1, if it is above 255, or if too many or too few digits remain.',
      solution: py`
def addresses(digits):
    out = []
    def go(i, parts):
        left, need = len(digits) - i, 4 - len(parts)
        if left < need or left > 3 * need:
            return
        if need == 0:
            out.append(".".join(parts))
            return
        for n in (1, 2, 3):
            part = digits[i:i + n]
            if len(part) == n and int(part) <= 255 and (n == 1 or part[0] != "0"):
                go(i + n, parts + [part])
    go(0, [])
    return sorted(out)

print(addresses("25525511135"))
`,
      tests: py`
test('addresses("25525511135") gives ["255.255.11.135", "255.255.111.35"]', lambda: assert_equal(addresses("25525511135"), ["255.255.11.135", "255.255.111.35"]))
test('addresses("0000") gives ["0.0.0.0"]', lambda: assert_equal(addresses("0000"), ["0.0.0.0"]))
test('addresses("101023") gives ["1.0.10.23", "1.0.102.3", "10.1.0.23", "10.10.2.3", "101.0.2.3"]', lambda: assert_equal(addresses("101023"), ["1.0.10.23", "1.0.102.3", "10.1.0.23", "10.10.2.3", "101.0.2.3"]))
test('addresses("1" * 30) gives []', lambda: assert_equal(addresses("1" * 30), []))
test('addresses("1") gives []', lambda: assert_equal(addresses("1"), []))
`
    }
  ],
  quiz: [
    { q: 'What does pruning change?', options: ['The answer', 'Only the work', 'The order of the input'], answer: 1, explain: 'It cuts branches that surely hold no solution.' },
    { q: 'Why are the numbers sorted first?', options: ['When one is too big, all later ones are too big too', 'Backtracking works only with sorted data', 'To avoid recursion'], answer: 0, explain: 'So <code>break</code> cuts all of them at once, not only one.' },
    { q: 'You fill a time table. Which lesson do you place first?', options: ['The one with the most free slots', 'Any', 'The one with the fewest possible slots'], answer: 2, explain: 'If it cannot be placed, you notice it at once.' }
  ],
  project: {
    id: 'pruning-p',
    title: 'Four equal sides',
    instructions: `<p>Can you lay <b>all</b> sticks into a square, without breaking one? Write <code>makes_square(sticks)</code>. The test has a hard case with 15 sticks. You need good scissors:</p>
      <ul><li>the sum must be divisible by 4, and no stick may be longer than a side</li><li>lay the <b>longest</b> sticks first</li><li>if a stick does not fit into an empty side, it is useless to try the other empty sides</li></ul>`,
    starter: py`
def makes_square(sticks):
    pass

print(makes_square([1, 1, 2, 2, 2]))
`,
    hint: 'Keep four lengths. For each stick try each side: skip a side with the same length as one that was already tried.',
    solution: py`
def makes_square(sticks):
    side, rest = divmod(sum(sticks), 4)
    sticks = sorted(sticks, reverse=True)
    if rest or len(sticks) < 4 or sticks[0] > side:
        return False
    sides = [0] * 4
    def lay(i):
        if i == len(sticks):
            return True
        tried = set()
        for s in range(4):
            if sides[s] in tried or sides[s] + sticks[i] > side:
                continue
            tried.add(sides[s])
            sides[s] += sticks[i]
            if lay(i + 1):
                return True
            sides[s] -= sticks[i]
        return False
    return lay(0)

print(makes_square([1, 1, 2, 2, 2]))
`,
    tests: py`
test('makes_square([1, 1, 2, 2, 2]) gives True', lambda: assert_equal(makes_square([1, 1, 2, 2, 2]), True))
test('makes_square([3, 3, 3, 3, 4]) gives False', lambda: assert_equal(makes_square([3, 3, 3, 3, 4]), False))
test('makes_square([5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3]) gives True', lambda: assert_equal(makes_square([5, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3]), True))
test('makes_square([]) gives False', lambda: assert_equal(makes_square([]), False))
test('makes_square([2, 2, 2, 2, 2, 6]) gives False', lambda: assert_equal(makes_square([2, 2, 2, 2, 2, 6]), False))
test('makes_square([13, 11, 1, 8, 6, 7, 8, 8, 6, 7, 8, 9, 8, 7, 9]) gives True', lambda: assert_equal(makes_square([13, 11, 1, 8, 6, 7, 8, 8, 6, 7, 8, 9, 8, 7, 9]), True))
`
  }
});
