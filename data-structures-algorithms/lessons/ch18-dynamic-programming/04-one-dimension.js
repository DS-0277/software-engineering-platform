window.LESSONS.push({
  id: 'one-dimension',
  title: 'One-Dimensional DP',
  summary: 'A row of boxes: stairs, houses, coins. Three famous problems with one pattern.',
  sections: [
    {
      heading: 'Coin change',
      html: `
        <p>In Chapter 16, greedy failed for the coins 4, 3 and 1. Now do it right.</p>
        <ul><li><b>State</b>: the amount <code>a</code>.</li><li><b>Meaning</b>: <code>need[a]</code> is the fewest coins that pay exactly <code>a</code>.</li><li><b>Step</b>: which coin was the <b>last</b> one? For each coin <code>c</code>: <code>need[a − c] + 1</code>. Take the smallest.</li><li><b>Start</b>: <code>need[0] = 0</code>.</li></ul>`,
      examples: [
        { code: py`
def fewest_coins(coins, amount):
    INF = float("inf")
    need = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and need[a - c] + 1 < need[a]:
                need[a] = need[a - c] + 1
    return need[amount] if need[amount] < INF else -1

print(fewest_coins([4, 3, 1], 6), fewest_coins([5, 2], 3), fewest_coins([25, 15, 1], 30))
` }
      ]
    },
    {
      heading: 'How many ways?',
      html: `
        <p>Another question: in <b>how many different ways</b> can you pay an amount? The order does not matter: 2 + 1 is the same as 1 + 2. The trick is the order of the loops: <b>first the coins, then the amounts</b>. So each coin is added once and for all, and no way is counted twice.</p>
        <p><code>count_ways</code> finds three: 1+1+1+1, 1+1+2 and 2+2. <code>count_orders</code> also counts 1+2+1 and 2+1+1, so it finds five.</p>`,
      examples: [
        { code: py`
def count_ways(coins, amount):
    ways = [1] + [0] * amount
    for c in coins:                          # coins outside
        for a in range(c, amount + 1):
            ways[a] += ways[a - c]
    return ways[amount]

def count_orders(coins, amount):
    ways = [1] + [0] * amount
    for a in range(1, amount + 1):           # amounts outside: 1 + 2 and 2 + 1 both count
        ways[a] = sum(ways[a - c] for c in coins if c <= a)
    return ways[amount]

print(count_ways([1, 2], 4), count_orders([1, 2], 4))
` }
      ]
    },
    {
      heading: 'The house robber',
      html: `
        <p>This is the most famous one: a thief must not break into two neighbouring houses. It is exactly our problem with the lamps. When you see "not two neighbours", think of <code>max(off, on)</code>.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Coin change <code>O(amount · coins)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(amount)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>amounts, lengths, positions in a row</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the amount is huge, such as a billion</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'one-dimension-1',
      title: 'Houses in a circle',
      instructions: `<p>Now the lamps from the last lesson stand in a <b>circle</b>: the first and the last are neighbours too. Write <code>brightest_circle(lamps)</code>.</p>`,
      starter: py`
def brightest_circle(lamps):
    pass

print(brightest_circle([2, 3, 2]))
`,
      hint: 'The first and the last cannot both be on. So solve two rows: one without the first lamp, one without the last.',
      solution: py`
def brightest_circle(lamps):
    def row(a):
        before = now = 0
        for x in a:
            before, now = now, max(now, before + x)
        return now
    if len(lamps) == 1:
        return lamps[0]
    return max(row(lamps[1:]), row(lamps[:-1]))

print(brightest_circle([2, 3, 2]))
`,
      tests: py`
test('brightest_circle([2, 3, 2]) gives 3', lambda: assert_equal(brightest_circle([2, 3, 2]), 3))
test('brightest_circle([1, 2, 3, 1]) gives 4', lambda: assert_equal(brightest_circle([1, 2, 3, 1]), 4))
test('brightest_circle([5]) gives 5', lambda: assert_equal(brightest_circle([5]), 5))
test('brightest_circle([]) gives 0', lambda: assert_equal(brightest_circle([]), 0))
test('brightest_circle([4, 1, 1, 9, 1]) gives 13', lambda: assert_equal(brightest_circle([4, 1, 1, 9, 1]), 13))
`
    },
    {
      id: 'one-dimension-2',
      title: 'Perfect squares',
      instructions: `<p>Every number is a sum of square numbers: 12 = 4 + 4 + 4. Write <code>fewest_squares(n)</code>: the fewest squares that add up to <code>n</code>.</p>`,
      starter: py`
def fewest_squares(n):
    pass

print(fewest_squares(12))
`,
      hint: 'It is coin change with the coins 1, 4, 9, 16 and so on.',
      solution: py`
def fewest_squares(n):
    need = [0]
    for a in range(1, n + 1):
        k, best = 1, a
        while k * k <= a:
            best = min(best, need[a - k * k] + 1)
            k += 1
        need.append(best)
    return need[n]

print(fewest_squares(12))
`,
      tests: py`
test('fewest_squares(12) gives 3', lambda: assert_equal(fewest_squares(12), 3))
test('fewest_squares(13) gives 2', lambda: assert_equal(fewest_squares(13), 2))
test('fewest_squares(16) gives 1', lambda: assert_equal(fewest_squares(16), 1))
test('fewest_squares(7) gives 4', lambda: assert_equal(fewest_squares(7), 4))
test('fewest_squares(0) gives 0', lambda: assert_equal(fewest_squares(0), 0))
test('fewest_squares(4000) gives 2', lambda: assert_equal(fewest_squares(4000), 2))
`
    }
  ],
  quiz: [
    { q: 'Coins 5 and 2. What is <code>need[3]</code>?', options: ['It cannot be paid: infinity', '1', '2'], answer: 0, explain: '3 − 2 = 1, and 1 cannot be paid. 5 is too big.' },
    { q: 'In <code>count_ways</code> the coins are in the outer loop. What happens if you swap the loops?', options: ['Nothing', 'It is wrong and crashes', 'It counts 1 + 2 and 2 + 1 as two ways'], answer: 2, explain: 'Sometimes that is exactly what you want, but it is another question.' },
    { q: '"No two neighbours may be chosen." What is the step?', options: ['best[i − 1] + a[i]', 'max(best[i − 1], best[i − 2] + a[i])', 'best[i − 2]'], answer: 1, explain: 'Leave the last one, or take it and skip its neighbour.' }
  ],
  project: {
    id: 'one-dimension-p',
    title: 'Buy low, sell high, then rest',
    instructions: `<p><code>prices[i]</code> is the price on day <code>i</code>. You may buy and sell as often as you like, but hold only one piece at a time. After selling you must <b>rest one day</b> before you buy again. Write <code>trade(prices)</code>: the best profit. Think in states: at the end of each day you <b>hold</b> a piece, you have <b>just sold</b>, or you are <b>free</b>.</p>`,
    starter: py`
def trade(prices):
    pass

print(trade([1, 2, 3, 0, 2]))
`,
    hint: 'For each day: hold = max(hold, free − price). sold = hold (old) + price. free = max(free, sold (old)). All three from the old values.',
    solution: py`
def trade(prices):
    hold, sold, free = float("-inf"), float("-inf"), 0
    for p in prices:
        hold, sold, free = max(hold, free - p), hold + p, max(free, sold)
    return max(sold, free)

print(trade([1, 2, 3, 0, 2]))
`,
    tests: py`
test('trade([1, 2, 3, 0, 2]) gives 3', lambda: assert_equal(trade([1, 2, 3, 0, 2]), 3))
test('trade([1]) gives 0', lambda: assert_equal(trade([1]), 0))
test('trade([]) gives 0', lambda: assert_equal(trade([]), 0))
test('trade([5, 4, 3]) gives 0', lambda: assert_equal(trade([5, 4, 3]), 0))
test('trade([1, 4, 1, 4]) gives 3', lambda: assert_equal(trade([1, 4, 1, 4]), 3))
test('trade([1, 4, 2, 1, 4]) gives 6', lambda: assert_equal(trade([1, 4, 2, 1, 4]), 6))
`
  }
});
