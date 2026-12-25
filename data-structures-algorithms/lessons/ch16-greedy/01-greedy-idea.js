window.LESSONS.push({
  id: 'greedy-idea',
  title: 'Taking the Best Step Now',
  summary: 'No plan, no way back: always take what looks best at this moment.',
  sections: [
    {
      heading: 'A simple idea',
      html: `
        <p>You must pay 68 cents with as few coins as possible. You take the biggest coin that fits, 50. Then 10, 5, 2 and 1. That is a <b>greedy</b> algorithm: it takes the best step <b>now</b> and never changes its mind.</p>
        <p>Greedy algorithms are short and quick. Kruskal, Prim and Dijkstra are greedy too. There is only one problem: it does not always work.</p>
        <p>For the euro coins it is always right. But look at the coins 4, 3 and 1. For 6, greedy takes 4 + 1 + 1. Two coins would be enough: 3 + 3. For such coins you need dynamic programming (Chapter 18).</p>`,
      examples: [
        { code: py`
def pay(amount, coins):
    used = []
    for coin in sorted(coins, reverse=True):
        while amount >= coin:
            amount -= coin
            used.append(coin)
    return used if amount == 0 else None

print(pay(68, [50, 20, 10, 5, 2, 1]))
print(pay(6, [4, 3, 1]))
` }
      ]
    },
    {
      heading: 'When does it work?',
      html: `
        <p>Two things must be true:</p>
        <ol><li><b>The greedy choice is safe.</b> There is always a best solution that contains the first greedy step.</li><li><b>What is left is the same problem, only smaller.</b></li></ol>
        <p>A single <b>counterexample</b> is enough to show that it does not work. To show that it does work, you need a reason that holds for every input. The next lesson shows how to find one.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Often <code>O(n log n), because you sort first</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1) extra</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the best step now is provably safe</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you found one counterexample: think of dynamic programming</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'greedy-idea-1',
      title: 'Cookies for children',
      instructions: `<p>Each child wants a cookie of at least its size <code>wants[i]</code>. Each child gets at most one of the <code>cookies</code>. Write <code>happy(wants, cookies)</code>: how many children can be happy at most?</p>`,
      starter: py`
def happy(wants, cookies):
    pass
`,
      hint: 'Sort both. Give the smallest cookie that is big enough to the child who wants the least.',
      solution: py`
def happy(wants, cookies):
    wants, count = sorted(wants), 0
    for c in sorted(cookies):
        if count < len(wants) and c >= wants[count]:
            count += 1
    return count
`,
      tests: py`
test('happy([1, 2, 3], [1, 1]) gives 1', lambda: assert_equal(happy([1, 2, 3], [1, 1]), 1))
test('happy([1, 2], [1, 2, 3]) gives 2', lambda: assert_equal(happy([1, 2], [1, 2, 3]), 2))
test('happy([5], [4]) gives 0', lambda: assert_equal(happy([5], [4]), 0))
test('happy([], [1]) gives 0', lambda: assert_equal(happy([], [1]), 0))
test('happy([2, 3, 4], [3, 3, 3]) gives 2', lambda: assert_equal(happy([2, 3, 4], [3, 3, 3]), 2))
`
    },
    {
      id: 'greedy-idea-2',
      title: 'Find the trap',
      instructions: `<p>Write <code>trap(coins, limit)</code>: the smallest amount from 1 to <code>limit</code> for which greedy is <b>not</b> the best, or <code>None</code>. The coin 1 is always there. The function <code>best(amount, coins)</code> below gives the real best number of coins.</p>`,
      starter: py`
def best(amount, coins):
    need = [0]
    for a in range(1, amount + 1):
        need.append(1 + min(need[a - c] for c in coins if c <= a))
    return need[amount]

def trap(coins, limit):
    pass

print(trap([4, 3, 1], 100))
`,
      hint: 'Write a small function that counts the greedy coins: for each coin from big to small, count += amount // coin; amount %= coin.',
      solution: py`
def best(amount, coins):
    need = [0]
    for a in range(1, amount + 1):
        need.append(1 + min(need[a - c] for c in coins if c <= a))
    return need[amount]

def trap(coins, limit):
    def greedy(amount):
        count = 0
        for c in sorted(coins, reverse=True):
            count += amount // c
            amount %= c
        return count
    for amount in range(1, limit + 1):
        if greedy(amount) > best(amount, coins):
            return amount
    return None

print(trap([4, 3, 1], 100))
`,
      tests: py`
test('trap([4, 3, 1], 100) gives 6', lambda: assert_equal(trap([4, 3, 1], 100), 6))
test('trap([1, 5, 10, 25], 100) gives None', lambda: assert_equal(trap([1, 5, 10, 25], 100), None))
test('trap([1, 15, 25], 100) gives 30', lambda: assert_equal(trap([1, 15, 25], 100), 30))
test('trap([1], 20) gives None', lambda: assert_equal(trap([1], 20), None))
`
    }
  ],
  quiz: [
    { q: 'What is typical for a greedy algorithm?', options: ['It tries all possibilities', 'It never takes a step back', 'It needs a table'], answer: 1, explain: 'That makes it quick, and sometimes wrong.' },
    { q: 'How do you show that a greedy idea is <b>wrong</b>?', options: ['With one counterexample', 'With 100 examples that work', 'By measuring the time'], answer: 0, explain: 'One single input with a better answer is enough.' },
    { q: 'Coins 5, 4, 1. Greedy pays 8 with', options: ['4 + 4', '5 + 1 + 1 + 1', 'It cannot pay 8'], answer: 1, explain: 'Four coins instead of two.' }
  ],
  project: {
    id: 'greedy-idea-p',
    title: 'The petrol stations',
    instructions: `<p>There are <code>n</code> stations in a circle. At station <code>i</code> you get <code>gas[i]</code> litres, and the way to the next one needs <code>cost[i]</code>. You start with an empty tank. Write <code>start_station(gas, cost)</code>: the station from which you can drive once around, or <code>-1</code>. There is at most one in the tests. Do it in <b>one</b> pass.</p>
      <p>The greedy thought: if you start at <code>a</code> and run dry before <code>b</code>, then no station between <code>a</code> and <code>b</code> can be the start either. So try <code>b</code> next.</p>`,
    starter: py`
def start_station(gas, cost):
    pass

print(start_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]))
`,
    hint: 'If the sum of gas is less than the sum of cost, it is impossible. Otherwise: add gas − cost. When the tank falls below 0, the next station is the new start, and the tank is 0.',
    solution: py`
def start_station(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    start = tank = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start, tank = i + 1, 0
    return start

print(start_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]))
`,
    tests: py`
test('start_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]) gives 3', lambda: assert_equal(start_station([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]), 3))
test('start_station([2, 3, 4], [3, 4, 3]) gives -1', lambda: assert_equal(start_station([2, 3, 4], [3, 4, 3]), -1))
test('start_station([5], [4]) gives 0', lambda: assert_equal(start_station([5], [4]), 0))
test('start_station([0, 0, 9], [1, 1, 1]) gives 2', lambda: assert_equal(start_station([0, 0, 9], [1, 1, 1]), 2))
test('start_station([0] * 99999 + [200000], [1] * 100000) gives 99999', lambda: assert_equal(start_station([0] * 99999 + [200000], [1] * 100000), 99999))
`
  }
});
