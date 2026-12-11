window.LESSONS.push({
  id: 'itertools',
  title: 'itertools in Depth',
  summary: 'The lazy building blocks for loops: chain, islice, batched, pairwise, accumulate, groupby, zip_longest, and the combinatoric tools product, permutations and combinations.',
  sections: [
    {
      heading: 'Lego bricks for loops',
      html: `
        <p><code>itertools</code> is a set of small, fast, <b>lazy</b> tools that each do one thing to an iterable. They snap together to replace nested loops and fiddly index arithmetic. Everything returns an iterator, so nothing is computed until you loop or call <code>list()</code>, and huge or infinite inputs are fine.</p>
        <table class="tbl">
          <tr><th>Group</th><th>Tools</th></tr>
          <tr><td>Joining and slicing</td><td><code>chain</code>, <code>islice</code>, <code>batched</code>, <code>pairwise</code>, <code>zip_longest</code></td></tr>
          <tr><td>Running totals and filters</td><td><code>accumulate</code>, <code>takewhile</code>, <code>dropwhile</code>, <code>compress</code></td></tr>
          <tr><td>Grouping</td><td><code>groupby</code></td></tr>
          <tr><td>Infinite</td><td><code>count</code>, <code>cycle</code>, <code>repeat</code></td></tr>
          <tr><td>Combinatorics</td><td><code>product</code>, <code>permutations</code>, <code>combinations</code></td></tr>
        </table>`
    },
    {
      heading: 'Joining and slicing',
      html: `
        <ul>
          <li><code>chain(a, b, c)</code> loops over several iterables as if they were one. <code>chain.from_iterable(list_of_lists)</code> flattens one level.</li>
          <li><code>islice(it, start, stop, step)</code> slices any iterator, even an infinite one.</li>
          <li><code>batched(it, n)</code> (Python 3.12+) cuts into tuples of <code>n</code>.</li>
          <li><code>pairwise(it)</code> gives overlapping pairs: (a, b), (b, c), ...</li>
          <li><code>zip_longest</code> is <code>zip</code> that pads the shorter input instead of stopping.</li>
        </ul>`,
      examples: [
        {
          code: py`from itertools import chain, islice, batched, pairwise, zip_longest, count

print(list(chain("ab", [1, 2], (True,))))
print(list(chain.from_iterable([[1, 2], [3], [4, 5]])))
print(list(islice(count(100, 5), 3, 6)))        # items 3..5 of an infinite counter
print(list(batched(range(7), 3)))
temps = [12, 15, 14, 18]
print([b - a for a, b in pairwise(temps)])       # day-to-day changes
print(list(zip_longest("abc", [1], fillvalue="-")))`
        }
      ]
    },
    {
      heading: 'accumulate, takewhile and dropwhile',
      html: `
        <p><code>accumulate(xs)</code> yields running totals; give it any two-argument function for running maxima, products and so on. <code>takewhile(pred, xs)</code> yields items until the predicate first fails; <code>dropwhile</code> skips items until then and yields the rest.</p>`,
      examples: [
        {
          code: py`from itertools import accumulate, takewhile, dropwhile
import operator

sales = [5, 3, 8, 2, 7]
print(list(accumulate(sales)))                     # running total
print(list(accumulate(sales, max)))                # best so far
print(list(accumulate([1, 2, 3, 4], operator.mul)))

log = ["# header", "# more", "data 1", "# note", "data 2"]
print(list(takewhile(lambda l: l.startswith("#"), log)))
print(list(dropwhile(lambda l: l.startswith("#"), log)))`
        }
      ]
    },
    {
      heading: 'groupby: runs of equal keys',
      html: `
        <p><code>groupby(xs, key)</code> groups <b>consecutive</b> items with the same key. It does not look ahead, so to group across the whole input you must <b>sort by the same key first</b>. That is the number one groupby surprise. Each group is itself an iterator; turn it into a list before moving on.</p>`,
      examples: [
        {
          code: py`from itertools import groupby

word = "aaabccdddd"
print([(ch, len(list(g))) for ch, g in groupby(word)])     # run-length encoding

animals = ["cat", "cow", "dog", "cobra", "duck"]
print([(k, list(g)) for k, g in groupby(animals, key=lambda a: a[0])])           # c, d, c, d!
print([(k, list(g)) for k, g in groupby(sorted(animals), key=lambda a: a[0])])   # sorted first`
        }
      ]
    },
    {
      heading: 'Combinatorics',
      html: `
        <ul>
          <li><code>product(a, b)</code>: every pairing, like nested for loops. <code>product("01", repeat=3)</code> gives all 3-bit strings.</li>
          <li><code>permutations(xs, r)</code>: every ordering of <code>r</code> items (order matters).</li>
          <li><code>combinations(xs, r)</code>: every choice of <code>r</code> items (order does not matter).</li>
        </ul>
        <p>The counts grow very fast: 10 items have 3,628,800 permutations. Keep them lazy and stop early when you can.</p>`,
      examples: [
        {
          code: py`from itertools import product, permutations, combinations
import math

print(["".join(p) for p in product("01", repeat=3)])
sizes, colors = ["S", "M"], ["red", "blue"]
print(list(product(sizes, colors)))
print(["".join(p) for p in permutations("abc")])
print(list(combinations([1, 2, 3, 4], 2)))
print(math.perm(10), math.comb(10, 3))`
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>groupby</code> on unsorted data and getting several groups for the same key.',
    'Reading a groupby group after moving to the next one: it is already used up.',
    'Calling <code>list()</code> on an infinite iterator like <code>count()</code>.',
    'Generating all permutations of a big list instead of a smarter algorithm.'
  ],
  recap: [
    'itertools tools are lazy iterators that combine like Lego.',
    '<code>chain</code>, <code>islice</code>, <code>batched</code>, <code>pairwise</code>, <code>zip_longest</code> reshape streams.',
    '<code>accumulate</code> for running results; <code>takewhile</code>/<code>dropwhile</code> cut streams.',
    '<code>groupby</code> needs sorted input.',
    '<code>product</code>, <code>permutations</code>, <code>combinations</code> explore choices.'
  ],
  exercises: [
    {
      id: 'it-rle',
      title: 'Run-length encoding',
      instructions: `<p>Write <code>encode(text)</code> that turns <code>"aaabccdddd"</code> into <code>"a3b1c2d4"</code>, and <code>decode(code)</code> that turns it back (counts can have several digits, like <code>"x12"</code>). Use <code>groupby</code> for encode.</p>`,
      starter: py`from itertools import groupby
import re

def encode(text):
    return ""

def decode(code):
    return ""`,
      hint: 'encode: "".join(f"{ch}{len(list(g))}" for ch, g in groupby(text)). decode: "".join(ch * int(n) for ch, n in re.findall(r"(\\D)(\\d+)", code))',
      solution: py`from itertools import groupby
import re

def encode(text):
    return "".join(f"{ch}{len(list(g))}" for ch, g in groupby(text))

def decode(code):
    return "".join(ch * int(n) for ch, n in re.findall(r"(\D)(\d+)", code))`,
      tests: py`
test('encode', lambda: assert_equal(encode("aaabccdddd"), "a3b1c2d4"))
test('long runs', lambda: assert_equal(encode("x" * 12 + "y"), "x12y1"))
test('decode', lambda: assert_equal(decode("a3b1c2d4"), "aaabccdddd"))
test('round trip', lambda: assert_equal(decode(encode("hello   world!!")), "hello   world!!"))
test('empty', lambda: assert_equal((encode(""), decode("")), ("", "")))
`
    },
    {
      id: 'it-teams',
      title: 'Fair teams',
      instructions: `<p>Players have skill scores. Write <code>best_split(skills)</code> for an even number of players: split them into two equal-sized teams so the difference in total skill is as small as possible. Return that smallest difference. Use <code>combinations</code>.</p>`,
      starter: py`from itertools import combinations

def best_split(skills):
    return 0`,
      hint: 'total = sum(skills); for team in combinations(skills, len(skills) // 2): diff = abs(total - 2 * sum(team)); keep the min.',
      solution: py`from itertools import combinations

def best_split(skills):
    total = sum(skills)
    return min(abs(total - 2 * sum(team)) for team in combinations(skills, len(skills) // 2))`,
      tests: py`
test('four', lambda: assert_equal(best_split([1, 2, 3, 4]), 0))
test('six', lambda: assert_equal(best_split([10, 3, 7, 1, 8, 2]), 1))
test('two', lambda: assert_equal(best_split([5, 9]), 4))
`
    }
  ],
  quiz: [
    { q: 'What is <code>list(groupby("aabaa"))</code> grouped into (by keys)?', options: ['a, b', 'a, b, a', 'a, a, b, a, a', 'b, a'], answer: 1, explain: 'groupby only groups consecutive equal items.' },
    { q: 'What does <code>list(accumulate([3, 1, 4]))</code> give?', options: ['[3, 1, 4]', '[3, 4, 8]', '[8]', '[4, 1, 3]'], answer: 1, explain: 'Running totals.' },
    { q: 'How many items does <code>combinations("abcd", 2)</code> yield?', options: ['4', '6', '12', '16'], answer: 1, explain: '4 choose 2 = 6; order does not matter.' },
    { q: 'Which tool is like nested for loops over two lists?', options: ['chain', 'product', 'zip', 'pairwise'], answer: 1, explain: 'product gives every pairing.' },
    { q: 'What does <code>list(pairwise([1, 2, 3]))</code> give?', options: ['[(1, 2), (3,)]', '[(1, 2), (2, 3)]', '[(1, 3)]', '[1, 2, 3]'], answer: 1, explain: 'Overlapping pairs.' }
  ],
  project: {
    id: 'it-project',
    title: 'Project: Sales report with itertools',
    instructions: `<p>Sales arrive as <code>(date, region, amount)</code> tuples, already sorted by date (dates are "YYYY-MM-DD" strings). Write <code>report(sales)</code> returning a dict:</p>
      <ul>
        <li><code>"by_region"</code>: list of <code>(region, total)</code> sorted by region (use <code>groupby</code> after sorting).</li>
        <li><code>"running"</code>: running total of all amounts in date order (<code>accumulate</code>).</li>
        <li><code>"biggest_jump"</code>: the largest increase between two consecutive daily totals, or 0 if there is no increase (group by date, then <code>pairwise</code>).</li>
        <li><code>"weeks"</code>: the amounts in date order cut into chunks of 7 and summed (<code>batched</code>).</li>
      </ul>`,
    starter: py`from itertools import groupby, accumulate, pairwise, batched

def report(sales):
    return {}`,
    hint: 'by_region: groupby(sorted(sales, key=region), key=region). Daily totals: [sum(a for _, _, a in g) for _, g in groupby(sales, key=lambda s: s[0])].',
    solution: py`from itertools import groupby, accumulate, pairwise, batched

def report(sales):
    region = lambda s: s[1]
    by_region = [(r, sum(s[2] for s in g)) for r, g in groupby(sorted(sales, key=region), key=region)]
    amounts = [s[2] for s in sales]
    daily = [sum(s[2] for s in g) for _, g in groupby(sales, key=lambda s: s[0])]
    jumps = [b - a for a, b in pairwise(daily)]
    return {
        "by_region": by_region,
        "running": list(accumulate(amounts)),
        "biggest_jump": max([j for j in jumps if j > 0], default=0),
        "weeks": [sum(chunk) for chunk in batched(amounts, 7)],
    }`,
    tests: py`
SALES = [("2025-01-01", "north", 10), ("2025-01-01", "south", 5), ("2025-01-02", "north", 3),
         ("2025-01-03", "east", 20), ("2025-01-03", "south", 4), ("2025-01-04", "north", 1),
         ("2025-01-05", "east", 2), ("2025-01-05", "north", 6), ("2025-01-06", "south", 9)]
r = report(SALES)
test('by region', lambda: assert_equal(r["by_region"], [("east", 22), ("north", 20), ("south", 18)]))
test('running', lambda: assert_equal(r["running"], [10, 15, 18, 38, 42, 43, 45, 51, 60]))
test('biggest jump', lambda: assert_equal(r["biggest_jump"], 21))
test('weeks of 7', lambda: assert_equal(r["weeks"], [45, 15]))
test('no increase', lambda: assert_equal(report([("d1", "x", 5), ("d2", "x", 3)])["biggest_jump"], 0))
`
  }
});
