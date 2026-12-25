window.LESSONS.push({
  id: 'recognising-patterns',
  title: 'Recognising the Pattern',
  summary: 'Seventeen patterns solve most interview problems. The text gives you the hints.',
  sections: [
    {
      heading: 'Read for signals',
      html: `
        <p>Interview problems look new, but most are old friends in new clothes. Certain words point to a pattern:</p>
        <ul><li>"sorted" → binary search or two pointers</li><li>"longest / shortest part in a row" → sliding window</li><li>"top k", "k closest" → heap</li><li>"all combinations", "all ways" (list them) → backtracking</li><li>"in how many ways", "lowest cost" → dynamic programming</li><li>"fewest steps" → breadth-first search</li><li>"needs before", "prerequisites" → topological sort</li></ul>`
    },
    {
      heading: 'The seventeen',
      html: `
        <ol><li><b>Two pointers</b>: sorted data, pairs, from both ends</li><li><b>Sliding window</b>: a stretch of neighbours with a condition</li><li><b>Prefix sums</b>: many questions about sums of parts</li><li><b>Hash map or set</b>: "seen before?", counting, partners</li><li><b>Fast and slow pointer</b>: circles, the middle of a list</li><li><b>Stack</b>: brackets, undo, nested things</li><li><b>Monotonic stack or deque</b>: next bigger one, biggest in a window</li><li><b>Binary search</b>, also on the answer: "the smallest x that is enough"</li><li><b>Intervals</b>: sort by start, then join or count</li><li><b>Heap, top k</b>: always the smallest or biggest</li><li><b>Trie</b>: beginnings of words</li><li><b>DFS</b>: islands, trees, whole branches</li><li><b>BFS</b>: fewest steps, level by level</li><li><b>Topological sort and union-find</b>: order of tasks, groups that grow together</li><li><b>Greedy</b>: sort, then never look back</li><li><b>Backtracking</b>: list or search all choices</li><li><b>Dynamic programming</b>: count or optimise over overlapping choices</li></ol>`
    },
    {
      heading: 'The limits tell you, too',
      html: `
        <p>Look at the size of <code>n</code> before you think about code. About 10⁸ simple steps fit into a second in a quick language, and about 10⁷ in Python.</p>
        <ul><li><code>n ≤ 12</code>: all orders, <code>O(n!)</code></li><li><code>n ≤ 20</code>: all subsets, <code>O(2ⁿ)</code></li><li><code>n ≤ 500</code>: three loops, <code>O(n³)</code></li><li><code>n ≤ 5000</code>: two loops, <code>O(n²)</code></li><li><code>n ≤ 10⁶</code>: sorting or one loop, <code>O(n log n)</code> or <code>O(n)</code></li><li><code>n ≤ 10¹⁸</code>: halving or a formula, <code>O(log n)</code></li></ul>`,
      tip: 'If you see no pattern: solve a tiny example <b>by hand</b> and watch yourself. What did you remember? What did you look at twice?'
    }
  ],
  exercises: [
    {
      id: 'recognising-patterns-1',
      title: 'The best pattern for each',
      instructions: `<p>Write <code>pattern(n, kind)</code>: a little advisor. <code>kind</code> is <code>"list all"</code>, <code>"best value"</code>, <code>"yes or no"</code>. Return: <code>"backtracking"</code> for <code>"list all"</code>; for the other two <code>"subsets"</code> if <code>n &lt;= 20</code>, <code>"dynamic programming"</code> if <code>n &lt;= 5000</code>, <code>"greedy or sorting"</code> if <code>n &lt;= 1_000_000</code>, else <code>"formula or halving"</code>.</p>`,
      starter: py`
def pattern(n, kind):
    pass
`,
      hint: 'A few ifs from small to big.',
      solution: py`
def pattern(n, kind):
    if kind == "list all":
        return "backtracking"
    for limit, name in ((20, "subsets"), (5000, "dynamic programming"), (1_000_000, "greedy or sorting")):
        if n <= limit:
            return name
    return "formula or halving"
`,
      tests: py`
test('pattern(10, "list all") gives "backtracking"', lambda: assert_equal(pattern(10, "list all"), "backtracking"))
test('pattern(20, "best value") gives "subsets"', lambda: assert_equal(pattern(20, "best value"), "subsets"))
test('pattern(21, "yes or no") gives "dynamic programming"', lambda: assert_equal(pattern(21, "yes or no"), "dynamic programming"))
test('pattern(10 ** 6, "best value") gives "greedy or sorting"', lambda: assert_equal(pattern(10 ** 6, "best value"), "greedy or sorting"))
test('pattern(10 ** 15, "yes or no") gives "formula or halving"', lambda: assert_equal(pattern(10 ** 15, "yes or no"), "formula or halving"))
`
    },
    {
      id: 'recognising-patterns-2',
      title: 'One text, two patterns',
      instructions: `<p>"Find the length of the longest stretch with a sum of <b>at most</b> <code>limit</code>. All numbers are positive." Write <code>longest_stretch(a, limit)</code> in <code>O(n)</code>. Which words gave the pattern away?</p>`,
      starter: py`
def longest_stretch(a, limit):
    pass
`,
      hint: '"Stretch" and "at most": a sliding window. Because all numbers are positive, the sum shrinks when you move the left end.',
      solution: py`
def longest_stretch(a, limit):
    left = total = best = 0
    for right, x in enumerate(a):
        total += x
        while total > limit:
            total -= a[left]
            left += 1
        best = max(best, right - left + 1)
    return best
`,
      tests: py`
test('longest_stretch([3, 1, 2, 1, 5], 4) gives 3', lambda: assert_equal(longest_stretch([3, 1, 2, 1, 5], 4), 3))
test('longest_stretch([5, 6], 4) gives 0', lambda: assert_equal(longest_stretch([5, 6], 4), 0))
test('longest_stretch([], 4) gives 0', lambda: assert_equal(longest_stretch([], 4), 0))
test('longest_stretch([1] * 100000, 500) gives 500', lambda: assert_equal(longest_stretch([1] * 100000, 500), 500))
`
    }
  ],
  quiz: [
    { q: '"Return the 10 most frequent words." Which pattern?', options: ['Backtracking', 'Count with a dictionary, then a heap', 'Binary search'], answer: 1, explain: '"10 most" means top k.' },
    { q: 'n can be 100,000. Which running time is surely too slow?', options: ['O(n log n)', 'O(n)', 'O(n²)'], answer: 2, explain: '10¹⁰ steps.' },
    { q: '"List <b>all</b> ways to split the word." Which pattern?', options: ['Backtracking', 'Dynamic programming', 'Greedy'], answer: 0, explain: 'If all must be shown, there is no way around walking through them. For "how many ways" it would be dynamic programming.' }
  ],
  project: {
    id: 'recognising-patterns-p',
    title: 'Two in one',
    instructions: `<p>A courier company gives you <code>orders</code>: a list of <code>(name, needs)</code>. An order can be done only after all orders in <code>needs</code>. Among the orders that are possible <b>now</b>, always do the one with the name that comes first in the alphabet. Write <code>schedule(orders)</code>: the list of names, or <code>None</code> if it is impossible. Up to 5000 orders. Two patterns work together here. Which ones?</p>`,
    starter: py`
import heapq

def schedule(orders):
    pass

print(schedule([("pack", ["buy"]), ("buy", []), ("clean", []), ("send", ["pack"])]))
`,
    hint: 'Topological sort by counting the open needs, but with a heap instead of a queue. A need that is not an order at all makes it impossible.',
    solution: py`
import heapq

def schedule(orders):
    open_needs = {name: len(set(needs)) for name, needs in orders}
    then = {name: [] for name in open_needs}
    for name, needs in orders:
        for need in set(needs):
            if need not in then:
                return None
            then[need].append(name)
    ready = [name for name, n in open_needs.items() if n == 0]
    heapq.heapify(ready)
    done = []
    while ready:
        name = heapq.heappop(ready)
        done.append(name)
        for other in then[name]:
            open_needs[other] -= 1
            if open_needs[other] == 0:
                heapq.heappush(ready, other)
    return done if len(done) == len(open_needs) else None

print(schedule([("pack", ["buy"]), ("buy", []), ("clean", []), ("send", ["pack"])]))
`,
    tests: py`
test('schedule([("pack", ["buy"]), ("buy", []), ("clean", []), ("send", ["pack"])]) gives ["buy", "clean", "pack"...', lambda: assert_equal(schedule([("pack", ["buy"]), ("buy", []), ("clean", []), ("send", ["pack"])]), ["buy", "clean", "pack", "send"]))
test('schedule([("a", ["b"]), ("b", ["a"])]) gives None', lambda: assert_equal(schedule([("a", ["b"]), ("b", ["a"])]), None))
test('schedule([("a", ["x"])]) gives None', lambda: assert_equal(schedule([("a", ["x"])]), None))
test('schedule([]) gives []', lambda: assert_equal(schedule([]), []))
test('schedule([("b", []), ("a", ["b", "b"]), ("c", [])]) gives ["b", "a", "c"]', lambda: assert_equal(schedule([("b", []), ("a", ["b", "b"]), ("c", [])]), ["b", "a", "c"]))
test('len(schedule([(f"{i:05}", [f"{i - 1:05}"] if i else []) for i in range(5000)])) gives 5000', lambda: assert_equal(len(schedule([(f"{i:05}", [f"{i - 1:05}"] if i else []) for i in range(5000)])), 5000))
`
  }
});
