window.LESSONS.push({
  id: 'sorting-heapq',
  title: 'Sorting, heapq and bisect',
  summary: "Python's own tools for ordered data: sort and sorted with key functions, stable multi-key sorts, heapq for priority queues and top-k, and bisect for sorted lists.",
  sections: [
    {
      heading: 'sort and sorted',
      html: `
        <p>Python has two ways to sort. <code>xs.sort()</code> sorts a list <b>in place</b> and returns <code>None</code>. <code>sorted(anything)</code> takes any iterable and returns a <b>new</b> list. Both take the same two options:</p>
        <ul>
          <li><code>key=</code>: a function that turns each item into the value to compare. It is called once per item, so it is cheap.</li>
          <li><code>reverse=True</code>: biggest first.</li>
        </ul>
        <p>Python can only compare like with like: sorting <code>[3, "a"]</code> raises <code>TypeError</code>. Strings sort by character code, so <code>"Z" &lt; "a"</code>; use <code>key=str.lower</code> (or <code>str.casefold</code>) for a human order.</p>`,
      examples: [
        {
          code: py`words = ["banana", "Apple", "cherry", "date"]
print(sorted(words))                      # capitals first
print(sorted(words, key=str.lower))       # human order
print(sorted(words, key=len, reverse=True))

nums = [5, 2, 9]
result = nums.sort()
print(result, nums)                       # sort() returns None!

print(sorted({"b": 2, "a": 1}))           # any iterable: a dict gives its keys
print(sorted("python"))`
        },
        {
          code: py`print(sorted([3, "a"]))`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Sorting by several keys',
      html: `
        <p>Return a <b>tuple</b> from the key function to sort by several things: tuples compare item by item. To flip one numeric part, negate it. <code>operator.itemgetter</code> and <code>attrgetter</code> are fast, readable key functions.</p>
        <p>Python's sort (<b>Timsort</b>) is <b>stable</b>: items that compare equal keep their original order. That gives a second way to sort by several keys, including ones you cannot negate, like strings in reverse: sort by the least important key first, then by the most important.</p>`,
      examples: [
        {
          code: py`from operator import itemgetter

people = [("Ada", 36, "UK"), ("Linus", 21, "FI"), ("Grace", 36, "US"), ("Alan", 41, "UK")]

print(sorted(people, key=itemgetter(2, 0)))           # by country, then name
print(sorted(people, key=lambda p: (-p[1], p[0])))    # oldest first, then name

# Stability: country A-Z, and within a country, name Z-A
step1 = sorted(people, key=itemgetter(0), reverse=True)   # least important first
step2 = sorted(step1, key=itemgetter(2))                  # then most important
print([(p[2], p[0]) for p in step2])`
        },
        {
          code: py`from functools import cmp_to_key

# Old-style compare functions (return negative, 0 or positive) still work:
def by_length_then_alpha(a, b):
    return (len(a) - len(b)) or (a > b) - (a < b)

print(sorted(["pear", "fig", "apple", "kiwi"], key=cmp_to_key(by_length_then_alpha)))`
        }
      ],
      tip: 'Timsort looks for runs that are already in order, so sorting nearly sorted data is very fast. It is written in C: always prefer it to a sort you write yourself.'
    },
    {
      heading: 'heapq: a priority queue on a plain list',
      html: `
        <p>Sometimes you do not need everything sorted, only the <b>smallest item, again and again</b>: the next task to run, the next event in time. The <code>heapq</code> module keeps a normal list in <b>heap order</b>: <code>heap[0]</code> is always the smallest, and pushing or popping is cheap however big the list gets.</p>
        <ul>
          <li><code>heappush(h, x)</code> and <code>heappop(h)</code> add an item and remove the smallest.</li>
          <li><code>heapify(xs)</code> rearranges an existing list into heap order, in place.</li>
          <li><code>heapreplace(h, x)</code> pops the smallest and pushes <code>x</code> in one go.</li>
        </ul>
        <p>The rest of the list is <b>not</b> sorted. It is a tree stored row by row: the children of index <code>i</code> sit at <code>2*i + 1</code> and <code>2*i + 2</code>, and each parent is smaller than or equal to its children. Try it below.</p>`,
      examples: [
        {
          code: py`import heapq

h = []
for x in [5, 3, 8, 1, 9, 2]:
    heapq.heappush(h, x)
print(h, "smallest:", h[0])         # not sorted, but h[0] is the minimum

print([heapq.heappop(h) for _ in range(len(h))])   # pops come out in order

data = [7, 2, 9, 4]
heapq.heapify(data)
print(data)`
        }
      ]
    },
    {
      heading: 'Priorities, ties and max-heaps',
      html: `
        <p>To queue things by priority, push <b>tuples</b>: <code>(priority, item)</code>. Two gotchas:</p>
        <ul>
          <li>On a tie, Python compares the next element, the item itself. Two dicts cannot be compared, so it crashes. Put a counter from <code>itertools.count()</code> in the middle: ties are broken by insertion order and the items are never compared.</li>
          <li><code>heapq</code> only does <b>min</b>-heaps. For the largest first, push the negated priority.</li>
        </ul>`,
      examples: [
        {
          code: py`import heapq, itertools

queue, order = [], itertools.count()
for prio, task in [(2, {"name": "write report"}), (1, {"name": "fix bug"}),
                   (2, {"name": "reply to email"}), (1, {"name": "call back"})]:
    heapq.heappush(queue, (prio, next(order), task))

while queue:
    prio, _, task = heapq.heappop(queue)
    print(prio, task["name"])

# Max-heap: negate on the way in and on the way out
scores = []
for s in [72, 95, 88]:
    heapq.heappush(scores, -s)
print("highest:", -scores[0])`
        }
      ]
    },
    {
      heading: 'Top-k and merging sorted streams',
      html: `
        <p><code>heapq.nlargest(k, xs, key=...)</code> and <code>nsmallest</code> pick the top <code>k</code> items without sorting everything: much less work than <code>sorted(xs)[:k]</code> when <code>xs</code> is huge and <code>k</code> is small. <code>heapq.merge(*sorted_iterables)</code> lazily merges inputs that are each already sorted, such as log files.</p>`,
      examples: [
        {
          code: py`import heapq

players = [{"name": "Ana", "pts": 72}, {"name": "Bo", "pts": 95},
           {"name": "Cy", "pts": 88}, {"name": "Di", "pts": 61}]
print([p["name"] for p in heapq.nlargest(2, players, key=lambda p: p["pts"])])
print(heapq.nsmallest(3, [9, 1, 8, 2, 7, 3]))

morning = [("08:00", "boot"), ("09:30", "login")]
evening = [("08:15", "backup"), ("18:00", "logout")]
for time, event in heapq.merge(morning, evening):
    print(time, event)`
        }
      ]
    },
    {
      heading: 'bisect: working with a sorted list',
      html: `
        <p>If a list is <b>already sorted</b>, <code>bisect</code> finds where a value belongs by halving the range each step, so even a million items take only about 20 steps.</p>
        <ul>
          <li><code>bisect_left(xs, x)</code>: the first position where <code>x</code> could go (before any equal items).</li>
          <li><code>bisect_right(xs, x)</code> (or <code>bisect</code>): the position after any equal items.</li>
          <li><code>insort(xs, x)</code>: insert <code>x</code> at its sorted position.</li>
          <li>Since Python 3.10 they all take <code>key=</code> too.</li>
        </ul>
        <p>Watch <code>bisect_left</code> search below. Then see the classic trick: turning a score into a grade with a list of cutoffs.</p>`,
      examples: [
        {
          code: py`from bisect import bisect_left, bisect_right, insort

xs = [10, 20, 20, 20, 30, 40]
print(bisect_left(xs, 20), bisect_right(xs, 20))    # the 20s fill positions 1 to 3
print(bisect_right(xs, 20) - bisect_left(xs, 20), "copies of 20")

def contains(xs, x):
    i = bisect_left(xs, x)
    return i < len(xs) and xs[i] == x
print(contains(xs, 30), contains(xs, 25))

def grade(score, cutoffs=(60, 70, 80, 90), letters="FDCBA"):
    return letters[bisect_right(cutoffs, score)]
print([grade(s) for s in [55, 60, 75, 89, 90, 100]])

insort(xs, 25)
print(xs)`
        }
      ]
    }
  ],
  mistakes: [
    'Writing <code>xs = xs.sort()</code>: <code>sort()</code> returns <code>None</code>, so the list is lost.',
    'Expecting a heap list to be fully sorted. Only <code>heap[0]</code> is guaranteed to be the smallest.',
    'Pushing <code>(priority, item)</code> where items cannot be compared, then crashing on a tie. Add a counter.',
    'Using <code>bisect</code> on a list that is not sorted: the answer is meaningless, and no error tells you.',
    'Sorting strings with capitals and expecting dictionary order. Use <code>key=str.lower</code>.'
  ],
  recap: [
    '<code>list.sort()</code> sorts in place and returns None; <code>sorted()</code> returns a new list from any iterable.',
    'Key functions (tuples, negation, <code>itemgetter</code>) control the order; the sort is stable.',
    '<code>heapq</code>: <code>heap[0]</code> is the smallest; push and pop stay cheap. Use (priority, counter, item).',
    '<code>nlargest</code>, <code>nsmallest</code> and <code>merge</code> avoid sorting everything.',
    '<code>bisect</code> finds positions in a sorted list; <code>insort</code> keeps it sorted.'
  ],
  exercises: [
    {
      id: 'sh-rank',
      title: 'Rank the results',
      instructions: `<p>Race results are dicts like <code>{"name": "Ana", "club": "North", "time": 312}</code>. Write <code>ranking(results)</code> that returns the names in this order: fastest time first; on equal times, by club A to Z; then by name A to Z, ignoring upper and lower case. Use one <code>sorted</code> call with a tuple key.</p>`,
      starter: py`def ranking(results):
    return []`,
      hint: 'sorted(results, key=lambda r: (r["time"], r["club"], r["name"].lower())), then take the names.',
      solution: py`def ranking(results):
    ordered = sorted(results, key=lambda r: (r["time"], r["club"], r["name"].lower()))
    return [r["name"] for r in ordered]`,
      tests: py`
R = [{"name": "ana", "club": "North", "time": 312}, {"name": "Bo", "club": "East", "time": 298},
     {"name": "Cy", "club": "North", "time": 312}, {"name": "Di", "club": "East", "time": 312},
     {"name": "Al", "club": "North", "time": 312}]
test('order', lambda: assert_equal(ranking(R), ["Bo", "Di", "Al", "ana", "Cy"]))
test('empty', lambda: assert_equal(ranking([]), []))
test('one sorted call', lambda: assert_true(calls("sorted") and source.count("sorted(") == 1, "Use a single sorted() with a tuple key."))
`
    },
    {
      id: 'sh-kth',
      title: 'The k-th largest',
      instructions: `<p>Write <code>kth_largest(xs, k)</code> with <code>heapq</code>, without sorting the whole list: keep a heap of the <code>k</code> largest items seen so far. Its smallest item is the answer. <code>kth_largest([3, 2, 1, 5, 6, 4], 2)</code> is 5.</p>`,
      starter: py`import heapq

def kth_largest(xs, k):
    return sorted(xs)[-k]`,
      hint: 'heap = xs[:k]; heapq.heapify(heap); for x in xs[k:]: if x > heap[0]: heapq.heapreplace(heap, x). Return heap[0].',
      solution: py`import heapq

def kth_largest(xs, k):
    heap = xs[:k]
    heapq.heapify(heap)
    for x in xs[k:]:
        if x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]`,
      tests: py`
test('example', lambda: assert_equal(kth_largest([3, 2, 1, 5, 6, 4], 2), 5))
test('duplicates', lambda: assert_equal(kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4), 4))
test('k = 1', lambda: assert_equal(kth_largest([7, 1, 9], 1), 9))
test('no sorting', lambda: assert_true(not calls("sorted") and not calls("sort") and not calls("nlargest"), "Keep a heap of k items instead."))
`
    },
    {
      id: 'sh-bands',
      title: 'Price bands with bisect',
      instructions: `<p>A shop puts each price into a band. Write <code>band(price)</code> with <code>bisect</code>: under 10 is <code>"budget"</code>, 10 up to (not including) 50 is <code>"standard"</code>, 50 up to 200 is <code>"premium"</code>, and 200 or more is <code>"luxury"</code>. Then write <code>count_between(sorted_prices, lo, hi)</code>: how many prices <code>p</code> have <code>lo &lt;= p &lt;= hi</code>, using two bisect calls and no loop.</p>`,
      starter: py`from bisect import bisect_left, bisect_right

def band(price):
    return ""

def count_between(sorted_prices, lo, hi):
    return 0`,
      hint: 'CUTOFFS = [10, 50, 200]; NAMES = ["budget", "standard", "premium", "luxury"]; return NAMES[bisect_right(CUTOFFS, price)]. count: bisect_right(xs, hi) - bisect_left(xs, lo).',
      solution: py`from bisect import bisect_left, bisect_right

CUTOFFS = [10, 50, 200]
NAMES = ["budget", "standard", "premium", "luxury"]

def band(price):
    return NAMES[bisect_right(CUTOFFS, price)]

def count_between(sorted_prices, lo, hi):
    return bisect_right(sorted_prices, hi) - bisect_left(sorted_prices, lo)`,
      tests: py`
test('bands', lambda: assert_equal([band(p) for p in [0, 9.99, 10, 49, 50, 199.5, 200, 5000]],
    ["budget", "budget", "standard", "standard", "premium", "premium", "luxury", "luxury"]))
P = [3, 10, 10, 25, 50, 50, 50, 120, 300]
test('count, ends included', lambda: assert_equal(count_between(P, 10, 50), 6))
test('count, none', lambda: assert_equal(count_between(P, 51, 119), 0))
test('count, everything', lambda: assert_equal(count_between(P, 0, 1000), 9))
test('no loops', lambda: assert_true(not uses("For") and not uses("While") and not uses("ListComp") and not uses("GeneratorExp"), "Let bisect do the searching."))
`
    }
  ],
  quiz: [
    { q: 'What does <code>xs.sort()</code> return?', options: ['The sorted list', 'A new sorted copy', 'None', 'True'], answer: 2, explain: 'It sorts in place and returns None, a reminder that the list itself changed.' },
    { q: 'What does stable sorting mean?', options: ['It never crashes', 'Equal items keep their original order', 'It is always O(n)', 'It sorts in place'], answer: 1, explain: 'That is what lets you sort by several keys in passes.' },
    { q: 'After several <code>heappush</code> calls, what do you know about the list?', options: ['It is sorted', 'heap[0] is the smallest item', 'heap[-1] is the largest item', 'Nothing'], answer: 1, explain: 'Only the root is guaranteed; the rest is in heap order, not sorted order.' },
    { q: 'Why push <code>(priority, count, item)</code> instead of <code>(priority, item)</code>?', options: ['It is faster', 'So ties never compare the items (and keep insertion order)', 'heapq needs three values', 'To make a max-heap'], answer: 1, explain: 'The counter is unique, so comparison stops before reaching the item.' },
    { q: 'With <code>xs = [1, 3, 3, 5]</code>, what is <code>bisect_left(xs, 3)</code>?', options: ['0', '1', '2', '3'], answer: 1, explain: 'The first position where 3 could go, before the existing 3s.' }
  ],
  project: {
    id: 'sh-project',
    title: 'Project: A leaderboard',
    instructions: `<p>Write <code>class Leaderboard</code> for a game:</p>
      <ul>
        <li><code>submit(name, score)</code>: record a score. Only a player's <b>best</b> score counts; a lower one is ignored.</li>
        <li><code>top(k)</code>: the best <code>k</code> as <code>(name, score)</code> tuples, highest score first, ties by name A to Z. Use <code>heapq.nsmallest</code> or <code>nlargest</code> with a key, not a full sort.</li>
        <li><code>rank(name)</code>: the player's position, 1 for the best, where players with a higher score are ahead (equal scores share a rank). <code>KeyError</code> for an unknown player.</li>
        <li><code>between(lo, hi)</code>: how many players have a best score from <code>lo</code> to <code>hi</code>, inclusive.</li>
      </ul>
      <p>Keep a sorted list of all best scores and use <code>bisect</code> (and <code>insort</code>) for <code>rank</code> and <code>between</code>, so they never loop over every player.</p>`,
    starter: py`import heapq
from bisect import bisect_left, bisect_right, insort

class Leaderboard:
    pass`,
    hint: 'Keep self.best = {} and self.scores = [] (sorted). When a player improves, remove the old score: del self.scores[bisect_left(self.scores, old)], then insort the new one. rank = number of scores greater than mine + 1 = len(scores) - bisect_right(scores, mine) + 1.',
    solution: py`import heapq
from bisect import bisect_left, bisect_right, insort

class Leaderboard:
    def __init__(self):
        self.best = {}
        self.scores = []

    def submit(self, name, score):
        old = self.best.get(name)
        if old is not None:
            if score <= old:
                return
            del self.scores[bisect_left(self.scores, old)]
        self.best[name] = score
        insort(self.scores, score)

    def top(self, k):
        return heapq.nsmallest(k, self.best.items(), key=lambda item: (-item[1], item[0]))

    def rank(self, name):
        mine = self.best[name]
        return len(self.scores) - bisect_right(self.scores, mine) + 1

    def between(self, lo, hi):
        return bisect_right(self.scores, hi) - bisect_left(self.scores, lo)`,
    tests: py`
def board():
    b = Leaderboard()
    for name, s in [("ana", 50), ("bo", 80), ("cy", 80), ("di", 30), ("ana", 40), ("di", 90), ("eve", 65)]:
        b.submit(name, s)
    return b
test('best score only', lambda: assert_equal(board().best, {"ana": 50, "bo": 80, "cy": 80, "di": 90, "eve": 65}))
test('top 3, ties by name', lambda: assert_equal(board().top(3), [("di", 90), ("bo", 80), ("cy", 80)]))
test('top more than players', lambda: assert_equal(len(board().top(10)), 5))
test('ranks', lambda: assert_equal([board().rank(n) for n in ["di", "bo", "cy", "eve", "ana"]], [1, 2, 2, 4, 5]))
test('unknown player', lambda: assert_raises(KeyError, lambda: board().rank("zed")))
test('between', lambda: assert_equal((board().between(60, 85), board().between(0, 100), board().between(91, 99)), (3, 5, 0)))
test('scores list stays sorted', lambda: assert_equal(board().scores, [50, 65, 80, 80, 90]))
test('no full sort', lambda: assert_true(not calls("sorted") and not calls("sort"), "Use heapq for top and bisect for the rest."))
`
  }
});
