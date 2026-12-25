window.LESSONS.push({
  id: 'more-shapes',
  title: 'Intervals, Trees and Sets',
  summary: 'Not every table is a row or a grid. The state can be a piece, a branch, or a set of places.',
  sections: [
    {
      heading: 'What can a state be?',
      html: `
        <p></p>`
    },
    {
      heading: 'A piece from i to j',
      html: `
        <p>You cut a long board at given places. Each cut costs as much as the board is long at that moment. In which order do you cut? Ask for the <b>first cut</b> in the piece from <code>i</code> to <code>j</code>. It leaves two smaller pieces. This is <b>interval DP</b>. The table is filled from short pieces to long pieces.</p>`,
      examples: [
        { code: py`
from functools import cache

def cheapest_cuts(length, cuts):
    places = [0, *sorted(cuts), length]
    @cache
    def cost(i, j):                                  # the piece between places i and j
        if j - i == 1:
            return 0                                 # no cut inside
        return places[j] - places[i] + min(cost(i, k) + cost(k, j) for k in range(i + 1, j))
    return cost(0, len(places) - 1)

print(cheapest_cuts(7, [1, 3, 4, 5]))
` }
      ]
    },
    {
      heading: 'A branch of a tree',
      html: `
        <p>The lamps again. This time they hang in a <b>tree</b>, and a parent and its child must not both be on. For each node, compute <b>two</b> answers from its children: the best with this lamp on, and the best with it off. This is <b>tree DP</b>.</p>`,
      examples: [
        { code: py`
tree = {"A": ["B", "C"], "B": ["D", "E"], "C": ["F"], "D": [], "E": [], "F": []}
light = {"A": 3, "B": 2, "C": 3, "D": 3, "E": 1, "F": 1}

def best(node):
    on, off = light[node], 0
    for child in tree[node]:
        c_on, c_off = best(child)
        on += c_off                       # the child must be off
        off += max(c_on, c_off)           # the child can do what is best
    return on, off

print("A and its branches:", max(best("A")))
` }
      ]
    },
    {
      heading: 'A set of places',
      html: `
        <p>The postman wants to visit every village once and come home, on the shortest way. This is the <b>travelling salesman</b> problem. Trying all orders costs <code>n!</code>. But when you stand in village <code>v</code>, the order of the villages before does not matter. Only <b>which ones</b> you have visited. So the state is (set of visited villages, where I am).</p>
        <p>A set can be written as one number: bit <code>i</code> is 1 if village <code>i</code> was visited. This is <b>bitmask DP</b>. It needs <code>O(2ⁿ · n²)</code> steps: for 15 villages about 7 million instead of more than a trillion.</p>`,
      examples: [
        { code: py`
def shortest_tour(d):                                 # d[i][j]: distance
    n, INF = len(d), float("inf")
    best = [[INF] * n for _ in range(1 << n)]
    best[1][0] = 0                                    # only village 0 visited
    for seen in range(1 << n):
        for here in range(n):
            if best[seen][here] < INF:
                for to in range(n):
                    if not seen >> to & 1:            # not visited yet
                        new = seen | 1 << to
                        best[new][to] = min(best[new][to], best[seen][here] + d[here][to])
    return min(best[-1][v] + d[v][0] for v in range(n))

d = [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]
print(shortest_tour(d))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Intervals <code>O(n³)</code></li><li>Trees <code>O(n)</code></li><li>Sets <code>O(2ⁿ · n²)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>intervals <code>O(n²)</code></li><li>sets <code>O(2ⁿ · n)</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>pieces, hierarchies, "visit all" with up to about 20 places</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>sets with 40 places</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'more-shapes-1',
      title: 'The longest mirror inside',
      instructions: `<p>Write <code>longest_mirror(text)</code>: the length of the longest <b>subsequence</b> (gaps are allowed) that reads the same in both directions. The state is a piece from <code>i</code> to <code>j</code>.</p>`,
      starter: py`
def longest_mirror(text):
    pass

print(longest_mirror("bbbab"))
`,
      hint: 'If the two ends are equal: 2 + the inner piece. Otherwise: the better one of "without the left end" and "without the right end". Fill i from right to left, j from left to right.',
      solution: py`
def longest_mirror(text):
    n = len(text)
    below = [0] * n
    for i in range(n - 1, -1, -1):
        row = [0] * n
        row[i] = 1
        for j in range(i + 1, n):
            row[j] = below[j - 1] + 2 if text[i] == text[j] else max(below[j], row[j - 1])
        below = row
    return below[-1] if n else 0

print(longest_mirror("bbbab"))
`,
      tests: py`
test('longest_mirror("bbbab") gives 4', lambda: assert_equal(longest_mirror("bbbab"), 4))
test('longest_mirror("cbbd") gives 2', lambda: assert_equal(longest_mirror("cbbd"), 2))
test('longest_mirror("") gives 0', lambda: assert_equal(longest_mirror(""), 0))
test('longest_mirror("a") gives 1', lambda: assert_equal(longest_mirror("a"), 1))
test('longest_mirror("character") gives 5', lambda: assert_equal(longest_mirror("character"), 5))
test('longest_mirror("ab" * 200) gives 399', lambda: assert_equal(longest_mirror("ab" * 200), 399))
`
    },
    {
      id: 'more-shapes-2',
      title: 'The longest way in a tree',
      instructions: `<p><code>tree</code> is a dictionary node to children. Write <code>widest(tree, root)</code>: the number of <b>edges</b> on the longest way between any two nodes. It does not have to pass through the root.</p>`,
      starter: py`
def widest(tree, root):
    pass
`,
      hint: 'For each node compute the depth of its deepest branch. The longest way through this node joins its two deepest branches.',
      solution: py`
def widest(tree, root):
    best = 0
    def depth(node):
        nonlocal best
        first = second = 0
        for child in tree[node]:
            d = depth(child) + 1
            if d > first:
                first, second = d, first
            elif d > second:
                second = d
        best = max(best, first + second)
        return first
    depth(root)
    return best
`,
      tests: py`
test('widest({"A": ["B", "C"], "B": ["D", "E"], "C": [], "D": [], "E": []}, "A") gives 3', lambda: assert_equal(widest({"A": ["B", "C"], "B": ["D", "E"], "C": [], "D": [], "E": []}, "A"), 3))
test('widest({"A": []}, "A") gives 0', lambda: assert_equal(widest({"A": []}, "A"), 0))
test('widest({1: [2], 2: [3, 4], 3: [5], 4: [6], 5: [], 6: []}, 1) gives 4', lambda: assert_equal(widest({1: [2], 2: [3, 4], 3: [5], 4: [6], 5: [], 6: []}, 1), 4))
test('widest({1: [2, 3, 4], 2: [], 3: [], 4: []}, 1) gives 2', lambda: assert_equal(widest({1: [2, 3, 4], 2: [], 3: [], 4: []}, 1), 2))
`
    }
  ],
  quiz: [
    { q: 'In interval DP, what do you ask for the piece from i to j?', options: ['Its middle letter', 'Which cut (or choice) comes first or last in it', 'If it is sorted'], answer: 1, explain: 'This choice splits it into smaller pieces.' },
    { q: 'You visited the villages 0, 2 and 3. Which number is this set?', options: ['23', '5', '13'], answer: 2, explain: 'Bits 0, 2 and 3: 1 + 4 + 8.' },
    { q: 'Why is the bitmask DP quicker than trying all orders?', options: ['The order of the visited villages does not matter, only which ones', 'Bits are quicker than lists', 'It skips villages'], answer: 0, explain: 'Many orders fall together into one state.' }
  ],
  project: {
    id: 'more-shapes-p',
    title: 'Who does what?',
    instructions: `<p><code>n</code> workers and <code>n</code> jobs. <code>cost[w][j]</code> is what worker <code>w</code> wants for job <code>j</code>. Each worker does exactly one job. Write <code>assign(cost)</code>: the lowest total cost, for up to 14 workers. Go worker by worker. The state is the <b>set of jobs</b> that are already given away. The number of the worker is then the number of bits in the set!</p>`,
    starter: py`
def assign(cost):
    pass

print(assign([[9, 2, 7], [6, 4, 3], [5, 8, 1]]))
`,
    hint: 'best[set] for all sets. The next worker is set.bit_count(). For each job j that is not in the set: best[set | 1 << j] = min(…, best[set] + cost[worker][j]).',
    solution: py`
def assign(cost):
    n = len(cost)
    best = [float("inf")] * (1 << n)
    best[0] = 0
    for jobs in range(1 << n):
        w = jobs.bit_count()
        for j in range(n):
            if not jobs >> j & 1:
                new = jobs | 1 << j
                best[new] = min(best[new], best[jobs] + cost[w][j])
    return best[-1]

print(assign([[9, 2, 7], [6, 4, 3], [5, 8, 1]]))
`,
    tests: py`
test('assign([[9, 2, 7], [6, 4, 3], [5, 8, 1]]) gives 9', lambda: assert_equal(assign([[9, 2, 7], [6, 4, 3], [5, 8, 1]]), 9))
test('assign([[5]]) gives 5', lambda: assert_equal(assign([[5]]), 5))
test('assign([]) gives 0', lambda: assert_equal(assign([]), 0))
test('assign([[1, 1], [1, 9]]) gives 2', lambda: assert_equal(assign([[1, 1], [1, 9]]), 2))
test('assign([[(i * 7 + j * 5) % 11 + 1 for j in range(12)] for i in range(12)]) gives 12', lambda: assert_equal(assign([[(i * 7 + j * 5) % 11 + 1 for j in range(12)] for i in range(12)]), 12))
`
  }
});
