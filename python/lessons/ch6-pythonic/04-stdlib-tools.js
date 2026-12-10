window.LESSONS.push({
  id: 'stdlib-tools',
  title: 'Power Tools: collections, itertools, functools',
  summary: 'The standard library\'s best helpers: Counter, defaultdict, deque, itertools for combining and grouping, and functools.partial, reduce and singledispatch.',
  sections: [
    {
      heading: 'collections: better containers',
      html: `
        <table class="tbl">
          <tr><th>Tool</th><th>What it is</th></tr>
          <tr><td><code>Counter</code></td><td>a dict that counts things; <code>most_common(n)</code>, adding and subtracting counts</td></tr>
          <tr><td><code>defaultdict(factory)</code></td><td>a dict that creates a default value for missing keys</td></tr>
          <tr><td><code>deque</code></td><td>a double-ended queue: fast adds and removes at <b>both</b> ends; <code>maxlen</code> keeps only the latest items</td></tr>
          <tr><td><code>ChainMap</code></td><td>looks keys up in several dicts in order (settings layers)</td></tr>
        </table>`,
      examples: [
        {
          code: py`from collections import Counter, defaultdict, deque, ChainMap

votes = Counter(["tea", "coffee", "tea", "juice", "tea", "coffee"])
print(votes.most_common(2), votes["water"])
votes.update(["juice", "juice"])
print(votes + Counter(coffee=5))

by_letter = defaultdict(list)
for word in ["apple", "avocado", "banana", "blueberry", "cherry"]:
    by_letter[word[0]].append(word)        # no "if key not in" needed
print(dict(by_letter))

recent = deque(maxlen=3)
for page in ["home", "shop", "cart", "checkout", "thanks"]:
    recent.append(page)
print(recent)
recent.appendleft("start"); print(recent.pop(), recent)

defaults = {"theme": "light", "font": 12}
user = {"font": 16}
settings = ChainMap(user, defaults)
print(settings["theme"], settings["font"])`
        }
      ],
      tip: 'Use <code>deque</code> instead of a list whenever you remove from the front: <code>list.pop(0)</code> has to shift every other item, <code>deque.popleft()</code> does not.'
    },
    {
      heading: 'itertools: combining iterables',
      html: `
        <ul>
          <li><code>chain(a, b, ...)</code>: one iterable after another.</li>
          <li><code>product(a, b)</code>: every pairing (like nested loops).</li>
          <li><code>permutations(items, r)</code> and <code>combinations(items, r)</code>: arrangements where order matters, or does not.</li>
          <li><code>accumulate(nums)</code>: running totals (or any running operation).</li>
          <li><code>pairwise(items)</code>: each item with the next one.</li>
          <li><code>batched(items, n)</code> (Python 3.12+): groups of n.</li>
        </ul>`,
      examples: [
        {
          code: py`from itertools import chain, product, permutations, combinations, accumulate, pairwise, batched

print(list(chain([1, 2], "ab", (3,))))
print(list(product("AB", [1, 2])))
print(["".join(p) for p in permutations("abc", 2)])
print(list(combinations(["Ann", "Bo", "Cy"], 2)))
print(list(accumulate([5, 3, -2, 10])))
print(list(accumulate([3, 1, 4, 1, 5], max)))      # running maximum
temps = [12, 15, 11, 18]
print([b - a for a, b in pairwise(temps)])
print(list(batched(range(7), 3)))`
        }
      ]
    },
    {
      heading: 'groupby',
      html: `
        <p><code>itertools.groupby(items, key)</code> groups <b>neighbouring</b> items with the same key. It only groups items that are next to each other, so usually <b>sort by the same key first</b>.</p>`,
      examples: [
        {
          code: py`from itertools import groupby

sales = [("north", 120), ("south", 80), ("north", 60), ("east", 40), ("south", 20)]
sales.sort(key=lambda s: s[0])
for region, rows in groupby(sales, key=lambda s: s[0]):
    rows = list(rows)
    print(region, len(rows), "sales, total", sum(amount for _, amount in rows))

# run-length encoding: neighbours only, which is exactly what we want here
text = "aaabccdddd"
print([(ch, len(list(g))) for ch, g in groupby(text)])`
        }
      ]
    },
    {
      heading: 'functools and operator',
      html: `
        <ul>
          <li><code>partial(func, *args, **kwargs)</code>: a new function with some arguments already filled in.</li>
          <li><code>reduce(func, items, start)</code>: combine items pairwise into one value.</li>
          <li><code>cache</code> / <code>lru_cache</code>: memoization (Chapter 3).</li>
          <li><code>singledispatch</code>: one function name, different code depending on the <b>type</b> of the first argument.</li>
          <li><code>operator.itemgetter</code>, <code>attrgetter</code>, <code>add</code>, <code>mul</code>: ready-made small functions for keys and reductions.</li>
        </ul>`,
      examples: [
        {
          code: py`from functools import partial, reduce, singledispatch
from operator import itemgetter, mul

def power(base, exp):
    return base ** exp
square = partial(power, exp=2)
cube = partial(power, exp=3)
print(square(7), cube(2))

print(reduce(mul, [1, 2, 3, 4, 5], 1))              # 5!
print(reduce(lambda acc, w: acc + len(w), ["hi", "there"], 0))

people = [("Ann", 31), ("Bo", 25), ("Cy", 31)]
print(sorted(people, key=itemgetter(1, 0)))

@singledispatch
def describe(x):
    return f"something: {x!r}"

@describe.register
def _(x: int):
    return f"an int, doubled is {x * 2}"

@describe.register
def _(x: list):
    return f"a list of {len(x)} items"

print(describe(21), "|", describe([1, 2]), "|", describe(2.5))`
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>groupby</code> on unsorted data and getting the same group several times.',
    'Using <code>list.pop(0)</code> in a loop instead of <code>deque.popleft()</code>.',
    'Forgetting that <code>defaultdict</code> creates a key just by reading it.',
    'Writing nested loops for every pairing when <code>product</code> or <code>combinations</code> says it clearly.',
    'Using <code>reduce</code> where <code>sum</code>, <code>max</code> or <code>"".join</code> is clearer.'
  ],
  recap: [
    '<code>Counter</code> counts; <code>defaultdict</code> fills missing keys; <code>deque</code> is fast at both ends.',
    '<code>chain</code>, <code>product</code>, <code>permutations</code>, <code>combinations</code>, <code>accumulate</code>, <code>pairwise</code>, <code>batched</code>.',
    '<code>groupby</code> groups neighbours: sort first.',
    '<code>partial</code> pre-fills arguments; <code>reduce</code> folds; <code>singledispatch</code> switches on type.',
    '<code>operator.itemgetter</code> makes neat sort keys.'
  ],
  exercises: [
    {
      id: 'tools-anagram',
      title: 'Group anagrams',
      instructions: `<p>Write <code>anagrams(words)</code> that groups words that are anagrams of each other (same letters, any order). Return a list of the groups that have <b>2 or more</b> words, each group in the original order. Use a <code>defaultdict(list)</code> keyed by the sorted letters.</p>`,
      starter: py`from collections import defaultdict

def anagrams(words):
    pass

print(anagrams(["listen", "google", "silent", "enlist", "cat", "act", "dog"]))`,
      hint: 'key = "".join(sorted(word)); groups[key].append(word). Then [g for g in groups.values() if len(g) > 1].',
      solution: py`from collections import defaultdict

def anagrams(words):
    groups = defaultdict(list)
    for word in words:
        groups["".join(sorted(word))].append(word)
    return [g for g in groups.values() if len(g) > 1]

print(anagrams(["listen", "google", "silent", "enlist", "cat", "act", "dog"]))`,
      tests: py`
test('groups', lambda: assert_equal(anagrams(["listen", "google", "silent", "enlist", "cat", "act", "dog"]), [["listen", "silent", "enlist"], ["cat", "act"]]))
test('none', lambda: assert_equal(anagrams(["a", "b"]), []))
test('uses defaultdict', lambda: assert_true(calls("defaultdict")))
`
    },
    {
      id: 'tools-deque',
      title: 'Moving average',
      instructions: `<p>Write a generator <code>moving_average(values, window)</code> that yields the average of the last <code>window</code> values (rounded to 2 places) once at least <code>window</code> values have been seen. Use a <code>deque(maxlen=window)</code>.</p>`,
      starter: py`from collections import deque

def moving_average(values, window):
    pass

print(list(moving_average([10, 20, 30, 40, 50], 3)))`,
      hint: 'recent = deque(maxlen=window); for v in values: recent.append(v); if len(recent) == window: yield round(sum(recent) / window, 2)',
      solution: py`from collections import deque

def moving_average(values, window):
    recent = deque(maxlen=window)
    for v in values:
        recent.append(v)
        if len(recent) == window:
            yield round(sum(recent) / window, 2)

print(list(moving_average([10, 20, 30, 40, 50], 3)))`,
      tests: py`
test('window 3', lambda: assert_equal(list(moving_average([10, 20, 30, 40, 50], 3)), [20.0, 30.0, 40.0]))
test('window 2', lambda: assert_equal(list(moving_average([1, 2, 4], 2)), [1.5, 3.0]))
test('too short', lambda: assert_equal(list(moving_average([1], 2)), []))
test('uses deque', lambda: assert_true(calls("deque")))
`
    },
    {
      id: 'tools-combos',
      title: 'Team pairings',
      instructions: `<p>Write <code>fixtures(teams)</code> that returns every match where each pair of teams plays once, as strings <code>"A vs B"</code>, using <code>itertools.combinations</code>. Then write <code>outfits(tops, bottoms)</code> returning every <code>"top + bottom"</code> using <code>itertools.product</code>.</p>`,
      starter: py`from itertools import combinations, product

def fixtures(teams):
    pass

def outfits(tops, bottoms):
    pass

print(fixtures(["Reds", "Blues", "Greens"]))`,
      hint: '[f"{a} vs {b}" for a, b in combinations(teams, 2)]',
      solution: py`from itertools import combinations, product

def fixtures(teams):
    return [f"{a} vs {b}" for a, b in combinations(teams, 2)]

def outfits(tops, bottoms):
    return [f"{t} + {b}" for t, b in product(tops, bottoms)]

print(fixtures(["Reds", "Blues", "Greens"]))`,
      tests: py`
test('fixtures', lambda: assert_equal(fixtures(["Reds", "Blues", "Greens"]), ["Reds vs Blues", "Reds vs Greens", "Blues vs Greens"]))
test('4 teams play 6 matches', lambda: assert_equal(len(fixtures("ABCD")), 6))
test('outfits', lambda: assert_equal(outfits(["tee", "shirt"], ["jeans", "shorts"]), ["tee + jeans", "tee + shorts", "shirt + jeans", "shirt + shorts"]))
`
    },
    {
      id: 'tools-groupby',
      title: 'Monthly totals',
      instructions: `<p>Each expense is <code>("2026-03-14", 12.5)</code>. Write <code>monthly(expenses)</code> returning a dict of <code>"YYYY-MM"</code> to the total for that month, rounded to 2 places. Use <code>sorted</code> + <code>itertools.groupby</code>.</p>`,
      starter: py`from itertools import groupby

def monthly(expenses):
    pass

print(monthly([("2026-03-14", 12.5), ("2026-04-01", 3), ("2026-03-02", 7.25)]))`,
      hint: 'month = lambda e: e[0][:7]. for m, rows in groupby(sorted(expenses, key=month), key=month): result[m] = round(sum(a for _, a in rows), 2)',
      solution: py`from itertools import groupby

def monthly(expenses):
    month = lambda e: e[0][:7]
    result = {}
    for m, rows in groupby(sorted(expenses, key=month), key=month):
        result[m] = round(sum(amount for _, amount in rows), 2)
    return result

print(monthly([("2026-03-14", 12.5), ("2026-04-01", 3), ("2026-03-02", 7.25)]))`,
      tests: py`
test('totals', lambda: assert_equal(monthly([("2026-03-14", 12.5), ("2026-04-01", 3), ("2026-03-02", 7.25)]), {"2026-03": 19.75, "2026-04": 3}))
test('empty', lambda: assert_equal(monthly([]), {}))
test('uses groupby', lambda: assert_true(calls("groupby")))
`
    }
  ],
  quiz: [
    { q: 'What does <code>Counter("hello").most_common(1)</code> give?', options: ["[('h', 1)]", "[('l', 2)]", "{'l': 2}", "'l'"], answer: 1, explain: 'A list of (item, count) pairs, most common first.' },
    { q: 'What is special about <code>defaultdict(list)</code>?', options: ['Keys are sorted', 'Missing keys start as an empty list', 'Values must be lists', 'It is read-only'], answer: 1, explain: 'So d[k].append(x) works without checking.' },
    { q: 'Why is <code>deque.popleft()</code> better than <code>list.pop(0)</code>?', options: ['It returns more', 'It is fast; list.pop(0) shifts every item', 'It sorts', 'No difference'], answer: 1, explain: 'deque is built for both ends.' },
    { q: 'How many items does <code>combinations("ABCD", 2)</code> give?', options: ['4', '6', '12', '16'], answer: 1, explain: 'Order does not matter: AB AC AD BC BD CD.' },
    { q: 'Why sort before <code>groupby</code>?', options: ['It is faster', 'groupby only groups neighbouring items', 'groupby needs numbers', 'It is not needed'], answer: 1, explain: 'Unsorted data gives the same key in several groups.' },
    { q: 'What does <code>partial(pow, 2)</code> create?', options: ['2 ** 2', 'A function where the first argument is 2: f(x) = 2 ** x', 'An error', 'A list'], answer: 1, explain: 'partial pre-fills arguments from the left (or by keyword).' }
  ],
  project: {
    id: 'tools-shop',
    title: 'Project: Shop analytics',
    instructions: `<p>Orders are tuples <code>(order_id, customer, product, qty, price)</code>. Write:</p>
      <ul>
        <li><code>best_sellers(orders, n)</code>: the <code>n</code> products with the highest total quantity, as <code>(product, qty)</code> (a <code>Counter</code>).</li>
        <li><code>by_customer(orders)</code>: a dict of customer to the sorted list of distinct products they bought (a <code>defaultdict(set)</code>).</li>
        <li><code>bought_together(orders)</code>: a <code>Counter</code> of product pairs (alphabetical tuples) that appear in the <b>same order_id</b>, using <code>groupby</code> on the sorted orders and <code>combinations</code> on each order's distinct products.</li>
        <li><code>revenue_running(orders)</code>: the running total of <code>qty * price</code> in the given order, rounded to 2 places at each step (<code>accumulate</code>).</li>
      </ul>`,
    starter: py`from collections import Counter, defaultdict
from itertools import groupby, combinations, accumulate

orders = [
    (1, "ann", "pen", 2, 1.5),
    (1, "ann", "ink", 1, 4.0),
    (2, "bo", "pen", 5, 1.5),
    (3, "ann", "pad", 1, 3.0),
    (3, "ann", "pen", 1, 1.5),
    (3, "ann", "ink", 2, 4.0),
    (4, "cy", "pad", 3, 3.0),
]

def best_sellers(orders, n):
    pass

def by_customer(orders):
    pass

def bought_together(orders):
    pass

def revenue_running(orders):
    pass`,
    hint: 'bought_together: for _, rows in groupby(sorted(orders), key=lambda o: o[0]): products = sorted({r[2] for r in rows}); pairs.update(combinations(products, 2))',
    solution: py`from collections import Counter, defaultdict
from itertools import groupby, combinations, accumulate

orders = [
    (1, "ann", "pen", 2, 1.5),
    (1, "ann", "ink", 1, 4.0),
    (2, "bo", "pen", 5, 1.5),
    (3, "ann", "pad", 1, 3.0),
    (3, "ann", "pen", 1, 1.5),
    (3, "ann", "ink", 2, 4.0),
    (4, "cy", "pad", 3, 3.0),
]

def best_sellers(orders, n):
    counts = Counter()
    for _, _, product, qty, _ in orders:
        counts[product] += qty
    return counts.most_common(n)

def by_customer(orders):
    bought = defaultdict(set)
    for _, customer, product, _, _ in orders:
        bought[customer].add(product)
    return {c: sorted(p) for c, p in bought.items()}

def bought_together(orders):
    pairs = Counter()
    for _, rows in groupby(sorted(orders), key=lambda o: o[0]):
        products = sorted({r[2] for r in rows})
        pairs.update(combinations(products, 2))
    return pairs

def revenue_running(orders):
    return [round(x, 2) for x in accumulate(qty * price for _, _, _, qty, price in orders)]`,
    tests: py`
test('best sellers', lambda: assert_equal(best_sellers(orders, 2), [("pen", 8), ("pad", 4)]))
test('by customer', lambda: assert_equal(by_customer(orders), {"ann": ["ink", "pad", "pen"], "bo": ["pen"], "cy": ["pad"]}))
test('bought together', lambda: assert_equal(dict(bought_together(orders)), {("ink", "pen"): 2, ("ink", "pad"): 1, ("pad", "pen"): 1}))
test('running revenue', lambda: assert_equal(revenue_running(orders), [3.0, 7.0, 14.5, 17.5, 19.0, 27.0, 36.0]))
`,
    stretch: ['Recommend products: for a product, list what is most often bought with it.', 'Use <code>singledispatch</code> to format reports as text or dicts.']
  }
});
