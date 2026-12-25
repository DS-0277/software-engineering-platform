window.LESSONS.push({
  id: 'bounds',
  title: 'Worst, Average and Amortized',
  summary: 'One algorithm can have several costs. Learn which one people mean, and what Theta and Omega are.',
  sections: [
    {
      heading: 'Three ways to ask',
      html: `
        <ul><li><b>Worst case</b>: the most work any input of this size can cause. This is a promise.</li><li><b>Average case</b>: the usual work over all inputs. Hash tables are <code>O(1)</code> on average, and <code>O(n)</code> in the worst case.</li><li><b>Amortized</b>: the average over a long <b>row of operations</b> on the same structure. Most are cheap, a few are expensive, and together they are cheap.</li></ul>`
    },
    {
      heading: 'Amortized, with money',
      html: `
        <p>You pay 1 euro for each bus ride, and every tenth ride you also pay 10 euros for a new card. The most expensive ride costs 11 euros. But ten rides together cost 20, so each costs 2 <b>amortized</b>.</p>
        <p><code>list.append</code> in Python works like this. Usually it writes into free space. Sometimes the list is full, and everything moves to a bigger place. You build this yourself in the next chapter.</p>`,
      examples: [
        { code: py`
import sys

items, last, moves = [], 0, 0
for i in range(200):
    items.append(i)
    size = sys.getsizeof(items)
    if size != last:
        moves += 1
        last = size
print("200 appends, but only", moves, "times the list needed a new place")
` }
      ]
    },
    {
      heading: 'O, Omega and Theta',
      html: `
        <ul><li><code>O</code> is an <b>upper</b> bound: "at most like this".</li><li><code>Ω</code> (Omega) is a <b>lower</b> bound: "at least like this".</li><li><code>Θ</code> (Theta) is both: "exactly like this".</li></ul>
        <p>Finding the biggest number is <code>Θ(n)</code>: you must look at every item, and once is enough. In daily talk people say <code>O</code> when they mean <code>Θ</code>. That is fine, as long as you give the <b>tightest</b> one. Saying that a search is <code>O(n³)</code> is true and useless.</p>`,
      tip: 'In an interview, say both numbers when they differ: "average <code>O(1)</code>, worst case <code>O(n)</code>".'
    }
  ],
  exercises: [
    {
      id: 'bounds-1',
      title: 'The price of a ride',
      instructions: `<p>Write <code>amortized(costs)</code>: the average cost of one operation in a row of operations, rounded to 2 places.</p>`,
      starter: py`
def amortized(costs):
    pass

print(amortized([1] * 9 + [11]))
`,
      hint: 'Add up all costs and divide by how many there are. Then round(..., 2).',
      solution: py`
def amortized(costs):
    return round(sum(costs) / len(costs), 2)

print(amortized([1] * 9 + [11]))
`,
      tests: py`
test('amortized([1] * 9 + [11]) gives 2.0', lambda: assert_equal(amortized([1] * 9 + [11]), 2.0))
test('amortized([4]) gives 4.0', lambda: assert_equal(amortized([4]), 4.0))
test('amortized([1, 1, 2]) gives 1.33', lambda: assert_equal(amortized([1, 1, 2]), 1.33))
`
    },
    {
      id: 'bounds-2',
      title: 'Doubling costs',
      instructions: `<p>A list starts with room for 1 item. When it is full, it moves all its items to a place twice as big. Writing one item costs 1, and moving one item costs 1. Write <code>append_costs(n)</code>: the list of costs of the first <code>n</code> appends.</p>`,
      starter: py`
def append_costs(n):
    pass

print(append_costs(9))
`,
      hint: 'Keep size and room. If size == room, the cost is size (for moving) plus 1, and room doubles. Otherwise the cost is 1.',
      solution: py`
def append_costs(n):
    size, room, costs = 0, 1, []
    for _ in range(n):
        cost = 1
        if size == room:
            cost += size
            room *= 2
        size += 1
        costs.append(cost)
    return costs

print(append_costs(9))
`,
      tests: py`
test('append_costs(9) gives [1, 2, 3, 1, 5, 1, 1, 1, 9]', lambda: assert_equal(append_costs(9), [1, 2, 3, 1, 5, 1, 1, 1, 9]))
test('append_costs(1) gives [1]', lambda: assert_equal(append_costs(1), [1]))
test('append_costs(0) gives []', lambda: assert_equal(append_costs(0), []))
test('sum(append_costs(1000)) < 3 * 1000 gives True', lambda: assert_equal(sum(append_costs(1000)) < 3 * 1000, True))
`
    }
  ],
  quiz: [
    { q: 'What does "amortized O(1)" promise?', options: ['Every single operation is quick', 'A long row of operations costs a constant amount each, on average', 'The average over random inputs is quick'], answer: 1, explain: 'One of them may still be slow. The slow ones are so rare that the total stays small.' },
    { q: 'Which statement about finding the biggest of n numbers is the most useful?', options: ['It is <code>O(n²)</code>', 'It is <code>Ω(1)</code>', 'It is <code>Θ(n)</code>'], answer: 2, explain: 'The other two are true but say very little. Theta gives the exact growth.' },
    { q: 'A hash table lookup is <code>O(1)</code> on average. When would you say <code>O(n)</code>?', options: ['When you talk about the worst case', 'When the table is small', 'Never'], answer: 0, explain: 'If all keys land in the same place, the table is as slow as a list.' }
  ],
  project: {
    id: 'bounds-p',
    title: 'Three numbers for one search',
    instructions: `<p>Write <code>search_cases(n)</code>. For a search from the front in a list of <code>n</code> different items, return <code>(best, worst, average)</code>: the number of comparisons when the item is first, when it is missing, and the average over all <code>n</code> positions where it could be. Use exact arithmetic: the average of 1, 2, …, n.</p>`,
    starter: py`
def search_cases(n):
    pass

print(search_cases(10))
`,
    hint: 'The sum of 1 to n is n * (n + 1) / 2. Divide by n and you get (n + 1) / 2.',
    solution: py`
def search_cases(n):
    return 1, n, (n + 1) / 2

print(search_cases(10))
`,
    tests: py`
test('search_cases(10) gives (1, 10, 5.5)', lambda: assert_equal(search_cases(10), (1, 10, 5.5)))
test('search_cases(1) gives (1, 1, 1.0)', lambda: assert_equal(search_cases(1), (1, 1, 1.0)))
test('search_cases(999) gives (1, 999, 500.0)', lambda: assert_equal(search_cases(999), (1, 999, 500.0)))
`
  }
});
