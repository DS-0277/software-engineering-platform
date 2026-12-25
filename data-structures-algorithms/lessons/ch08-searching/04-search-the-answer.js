window.LESSONS.push({
  id: 'search-the-answer',
  title: 'Searching for the Answer',
  summary: 'There is no list at all. You search among all possible answers.',
  sections: [
    {
      heading: 'The right-sized van',
      html: `
        <p>Eight parcels must leave in the given order, in at most 3 trips. How small can the van be? You could think hard. Or you <b>guess a size and check it</b>. A size of 20 fails. A size of 40 works. If 40 works, then 41 works too. So the answers are no, no, no, yes, yes, yes. That is a border, and you know how to find it.</p>`,
      examples: [
        { code: py`
def trips(parcels, size):                 # the check: simple and greedy
    count, free = 1, size
    for p in parcels:
        if p > free:
            count, free = count + 1, size
        free -= p
    return count

def smallest_van(parcels, max_trips):
    lo, hi = max(parcels), sum(parcels)   # surely needed, surely enough
    while lo < hi:
        mid = (lo + hi) // 2
        if trips(parcels, mid) <= max_trips:
            hi = mid
        else:
            lo = mid + 1
    return lo

print(smallest_van([7, 2, 5, 10, 8, 3, 6, 4], 3))
` }
      ]
    },
    {
      heading: 'The recipe',
      html: `
        <ol><li>The question is "smallest … that works" or "biggest … that works".</li><li>If <code>x</code> works, everything on one side of <code>x</code> works too.</li><li>Checking one <code>x</code> is easy.</li><li>Search the border between a value that is surely too small and one that is surely enough.</li></ol>
        <p>The cost is <code>log(range) × one check</code>. A range of a billion takes only 30 checks.</p>`
    },
    {
      heading: 'Decimal answers',
      html: `
        <p>For real numbers there is no "+ 1". Just halve the range a fixed number of times:</p>`,
      examples: [
        { code: py`
def square_root(x):
    lo, hi = 0.0, max(1.0, x)
    for _ in range(60):
        mid = (lo + hi) / 2
        if mid * mid < x:
            lo = mid
        else:
            hi = mid
    return hi

print(round(square_root(2), 10))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(check × log(range))</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>"smallest that still works", "biggest possible minimum"</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>working and failing sizes are mixed</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'search-the-answer-1',
      title: 'Whole square root',
      instructions: `<p>Write <code>root(n)</code>: the biggest whole number whose square is at most <code>n</code>. Only whole numbers, no <code>sqrt</code>, no <code>** 0.5</code>.</p>`,
      starter: py`
def root(n):
    pass

print(root(27))
`,
      hint: 'Find the first x with x * x > n, then go one back. Start with hi = n + 1.',
      solution: py`
def root(n):
    lo, hi = 0, n + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid * mid > n:
            hi = mid
        else:
            lo = mid + 1
    return lo - 1

print(root(27))
`,
      tests: py`
test('root(0) gives 0', lambda: assert_equal(root(0), 0))
test('root(1) gives 1', lambda: assert_equal(root(1), 1))
test('root(27) gives 5', lambda: assert_equal(root(27), 5))
test('root(36) gives 6', lambda: assert_equal(root(36), 6))
test('root(10 ** 40) gives 10 ** 20', lambda: assert_equal(root(10 ** 40), 10 ** 20))
`
    },
    {
      id: 'search-the-answer-2',
      title: 'Slow enough',
      instructions: `<p>Ann sorts <code>piles</code> of letters. She works at a speed of <code>k</code> letters per hour, on one pile at a time. If she finishes a pile early, she rests until the hour is over. Write <code>slowest_speed(piles, hours)</code>: the smallest <code>k</code> so that all is done in time. (<code>hours &gt;= len(piles)</code>)</p>`,
      starter: py`
def slowest_speed(piles, hours):
    pass

print(slowest_speed([3, 6, 7, 11], 8))
`,
      hint: 'A pile p takes -(-p // k) hours, which rounds up. The answer lies between 1 and max(piles).',
      solution: py`
def slowest_speed(piles, hours):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if sum(-(-p // mid) for p in piles) <= hours:
            hi = mid
        else:
            lo = mid + 1
    return lo

print(slowest_speed([3, 6, 7, 11], 8))
`,
      tests: py`
test('slowest_speed([3, 6, 7, 11], 8) gives 4', lambda: assert_equal(slowest_speed([3, 6, 7, 11], 8), 4))
test('slowest_speed([30, 11, 23, 4, 20], 5) gives 30', lambda: assert_equal(slowest_speed([30, 11, 23, 4, 20], 5), 30))
test('slowest_speed([1], 10) gives 1', lambda: assert_equal(slowest_speed([1], 10), 1))
test('slowest_speed([10 ** 9], 2) gives 500000000', lambda: assert_equal(slowest_speed([10 ** 9], 2), 500000000))
`
    }
  ],
  quiz: [
    { q: 'What makes "search for the answer" possible?', options: ['If one size works, all bigger ones work too', 'The parcels are sorted', 'There are few parcels'], answer: 0, explain: 'Then there is exactly one border.' },
    { q: 'The answer lies between 1 and a billion. About how many checks?', options: ['A billion', '1000', '30'], answer: 2, explain: 'log₂ of a billion is about 30.' },
    { q: 'Why is <code>lo = max(parcels)</code> a good start for the van?', options: ['It is the answer', 'A smaller van could never carry the biggest parcel', 'It makes the loop shorter by one'], answer: 1, explain: 'It is a size that is surely needed.' }
  ],
  project: {
    id: 'search-the-answer-p',
    title: 'Benches in the park',
    instructions: `<p>Free places in the park have the positions <code>places</code> (whole numbers, unsorted). <code>k</code> people want to sit down as far from each other as possible. Write <code>best_gap(places, k)</code>: the biggest possible value for the <b>smallest</b> distance between two of them. (<code>2 &lt;= k &lt;= len(places)</code>)</p>`,
    starter: py`
def best_gap(places, k):
    pass

print(best_gap([1, 2, 8, 4, 9], 3))
`,
    hint: 'Check for a gap g: sort the places, sit down at the first one, then always at the next place that is at least g further. Do k people fit? Search the biggest g that works: find the first g that fails and go one back.',
    solution: py`
def best_gap(places, k):
    places = sorted(places)

    def fits(g):
        seated, last = 1, places[0]
        for p in places:
            if p - last >= g:
                seated, last = seated + 1, p
        return seated >= k

    lo, hi = 1, places[-1] - places[0] + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if fits(mid):
            lo = mid + 1
        else:
            hi = mid
    return lo - 1

print(best_gap([1, 2, 8, 4, 9], 3))
`,
    tests: py`
test('best_gap([1, 2, 8, 4, 9], 3) gives 3', lambda: assert_equal(best_gap([1, 2, 8, 4, 9], 3), 3))
test('best_gap([0, 100], 2) gives 100', lambda: assert_equal(best_gap([0, 100], 2), 100))
test('best_gap([1, 2, 3, 4], 4) gives 1', lambda: assert_equal(best_gap([1, 2, 3, 4], 4), 1))
test('best_gap([5, 1, 10 ** 9], 2) gives 10 ** 9 - 1', lambda: assert_equal(best_gap([5, 1, 10 ** 9], 2), 10 ** 9 - 1))
test('best_gap([3, 3, 3], 2) gives 0', lambda: assert_equal(best_gap([3, 3, 3], 2), 0))
`
  }
});
