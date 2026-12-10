window.LESSONS.push({
  id: 'sets',
  title: 'Sets',
  summary: 'Collections of unique items: remove duplicates, test membership instantly, and combine groups with union, intersection and difference.',
  sections: [
    {
      heading: 'A set holds unique items',
      html: `
        <p>A <b>set</b> is an unordered collection with <b>no duplicates</b>. Write it with curly brackets: <code>{1, 2, 3}</code>. (An empty set is <code>set()</code>, because <code>{}</code> is an empty dict.)</p>
        <p>Sets are perfect for two jobs: removing duplicates, and asking "is this in the group?" very fast (sets use hashing, just like dict keys).</p>`,
      examples: [
        {
          code: py`colors = {"red", "green", "red", "blue", "green"}
print(colors)                 # duplicates are gone (order may vary)
print(len(colors))
print("red" in colors)
nums = [3, 1, 3, 2, 1, 3]
print(set(nums))              # remove duplicates from a list
print(sorted(set(nums)))      # ...and sort them
empty = set()
print(type(empty), type({}))`
        }
      ],
      tip: 'Sets have no order and no indexes: <code>colors[0]</code> is a TypeError. Use <code>sorted(s)</code> when you need an order.'
    },
    {
      heading: 'Adding and removing',
      html: `
        <ul>
          <li><code>add(x)</code> adds one item (nothing happens if it is already there).</li>
          <li><code>update(items)</code> adds many.</li>
          <li><code>remove(x)</code> removes x, and raises KeyError if it is missing; <code>discard(x)</code> does not complain.</li>
          <li><code>pop()</code> removes an arbitrary item.</li>
        </ul>`,
      examples: [
        {
          code: py`seen = {"a"}
seen.add("b")
seen.add("a")          # already there: no change
seen.update(["c", "d"])
seen.discard("zzz")    # no error
seen.remove("d")
print(sorted(seen))`
        }
      ]
    },
    {
      heading: 'Set operations',
      html: `
        <p>Sets support the operations from maths (try them in the Venn diagram lab below):</p>
        <table class="tbl">
          <tr><th>Operator</th><th>Method</th><th>Gives</th></tr>
          <tr><td><code>a | b</code></td><td><code>a.union(b)</code></td><td>everything in either</td></tr>
          <tr><td><code>a &amp; b</code></td><td><code>a.intersection(b)</code></td><td>only what is in both</td></tr>
          <tr><td><code>a - b</code></td><td><code>a.difference(b)</code></td><td>in a but not in b</td></tr>
          <tr><td><code>a ^ b</code></td><td><code>a.symmetric_difference(b)</code></td><td>in exactly one of them</td></tr>
          <tr><td><code>a &lt;= b</code></td><td><code>a.issubset(b)</code></td><td>is every item of a also in b?</td></tr>
        </table>`,
      examples: [
        {
          code: py`python = {"Ann", "Bo", "Cy", "Di"}
java = {"Cy", "Di", "Ed"}
print("either:", sorted(python | java))
print("both:", sorted(python & java))
print("only Python:", sorted(python - java))
print("exactly one:", sorted(python ^ java))
print({"Cy"} <= java, python.isdisjoint({"Zed"}))`
        }
      ]
    },
    {
      heading: 'Why sets are fast',
      html: `
        <p>Checking <code>x in some_list</code> looks at every item until it finds a match: with a million items, that can be a million checks. <code>x in some_set</code> hashes x and jumps straight to the answer. When you test membership many times, convert to a set first.</p>`,
      examples: [
        {
          code: py`import time
big_list = list(range(200_000))
big_set = set(big_list)

start = time.perf_counter()
for _ in range(200):
    199_999 in big_list
mid = time.perf_counter()
for _ in range(200):
    199_999 in big_set
end = time.perf_counter()
print(f"list: {(mid - start) * 1000:.1f} ms")
print(f"set:  {(end - mid) * 1000:.3f} ms")`
        }
      ]
    },
    {
      heading: 'frozenset',
      html: `
        <p>Sets are mutable, so a set cannot go inside another set or be a dict key. <code>frozenset</code> is the immutable version that can.</p>`,
      examples: [
        {
          code: py`pairs = {frozenset({"Ann", "Bo"}), frozenset({"Bo", "Ann"})}
print(len(pairs))      # the same pair, so only 1`
        }
      ]
    }
  ],
  mistakes: [
    'Writing <code>{}</code> for an empty set. That is a dict. Use <code>set()</code>.',
    'Expecting a set to keep order or support indexing.',
    'Putting lists in a set: <code>{[1, 2]}</code> is a TypeError. Use tuples.',
    'Using <code>remove</code> on something that may not be there. Use <code>discard</code>.'
  ],
  recap: [
    'Sets hold unique, hashable items, with no order: <code>{1, 2}</code>, <code>set()</code>.',
    '<code>set(items)</code> removes duplicates.',
    '<code>|</code> union, <code>&amp;</code> intersection, <code>-</code> difference, <code>^</code> symmetric difference.',
    'Membership tests on sets are very fast.'
  ],
  exercises: [
    {
      id: 'set-unique-count',
      title: 'How many different?',
      instructions: `<p>Finish <code>distinct_words(text)</code>. Return how many <b>different</b> words the text has, ignoring case. <code>distinct_words("The cat the CAT a")</code> is 3.</p>`,
      starter: py`def distinct_words(text):
    return 0`,
      hint: 'len(set(text.lower().split()))',
      solution: py`def distinct_words(text):
    return len(set(text.lower().split()))`,
      tests: py`
test('The cat the CAT a', lambda: assert_equal(distinct_words("The cat the CAT a"), 3))
test('empty', lambda: assert_equal(distinct_words(""), 0))
`
    },
    {
      id: 'set-common',
      title: 'Common friends',
      instructions: `<p>Finish <code>common(a, b)</code>. <code>a</code> and <code>b</code> are lists of friends' names. Return a <b>sorted list</b> of the names that appear in both.</p>`,
      starter: py`def common(a, b):
    return []`,
      hint: 'sorted(set(a) & set(b))',
      solution: py`def common(a, b):
    return sorted(set(a) & set(b))`,
      tests: py`
test('basic', lambda: assert_equal(common(["Ann", "Bo", "Cy"], ["Cy", "Ann", "Di"]), ["Ann", "Cy"]))
test('none in common', lambda: assert_equal(common(["A"], ["B"]), []))
`
    },
    {
      id: 'set-pangram',
      title: 'Pangram',
      instructions: `<p>A <b>pangram</b> uses every letter of the alphabet at least once, like "The quick brown fox jumps over the lazy dog". Finish <code>is_pangram(text)</code>. (<code>import string</code> gives you <code>string.ascii_lowercase</code>, all 26 letters.)</p>`,
      starter: py`import string

def is_pangram(text):
    return False`,
      hint: 'return set(string.ascii_lowercase) <= set(text.lower())',
      solution: py`import string

def is_pangram(text):
    return set(string.ascii_lowercase) <= set(text.lower())`,
      tests: py`
test('the quick brown fox', lambda: assert_equal(is_pangram("The quick brown fox jumps over the lazy dog"), True))
test('not a pangram', lambda: assert_equal(is_pangram("Hello world"), False))
`
    }
  ],
  quiz: [
    { q: 'What is <code>len({1, 1, 2, 2, 3})</code>?', options: ['5', '3', '2', 'An error'], answer: 1, explain: 'Duplicates vanish, leaving {1, 2, 3}.' },
    { q: 'What does <code>{}</code> create?', options: ['An empty set', 'An empty dict', 'An empty list', 'None'], answer: 1, explain: '{} is an empty dict. Use set() for an empty set.' },
    { q: 'What is <code>{1, 2, 3} &amp; {2, 3, 4}</code>?', options: ['{1, 2, 3, 4}', '{2, 3}', '{1, 4}', '{1}'], answer: 1, explain: '& is intersection: items in both.' },
    { q: 'What is <code>{1, 2, 3} - {2, 3, 4}</code>?', options: ['{1}', '{4}', '{1, 4}', '{2, 3}'], answer: 0, explain: 'Difference: in the first set but not the second.' },
    { q: 'Why is <code>x in big_set</code> faster than <code>x in big_list</code>?', options: ['Sets are sorted', 'Sets use hashing to jump to the answer', 'Sets are smaller', 'It is not faster'], answer: 1, explain: 'A set hashes x to find where it would be, instead of checking every item.' }
  ],
  project: {
    id: 'set-tags',
    title: 'Project: Tag recommender',
    instructions: `<p>A blog has articles, each with a set of tags: <code>{"intro": {"python", "beginner"}, ...}</code>. Write:</p>
      <ul>
        <li><code>all_tags(articles)</code>: a sorted list of every tag used.</li>
        <li><code>similarity(a, b)</code>: the <b>Jaccard similarity</b> of two tag sets: the size of the intersection divided by the size of the union, rounded to 2 decimals (0.0 if both are empty).</li>
        <li><code>recommend(articles, name)</code>: the name of the <b>other</b> article most similar to <code>name</code> (if tied, the one that comes first alphabetically). Return <code>None</code> if there are no other articles.</li>
      </ul>`,
    starter: py`def all_tags(articles):
    pass

def similarity(a, b):
    pass

def recommend(articles, name):
    pass`,
    hint: 'all_tags: start with an empty set and update it with each tag set. recommend: loop over sorted(articles), skip name, keep the best score (only replace on a strictly higher score).',
    solution: py`def all_tags(articles):
    tags = set()
    for t in articles.values():
        tags |= t
    return sorted(tags)

def similarity(a, b):
    union = a | b
    if not union:
        return 0.0
    return round(len(a & b) / len(union), 2)

def recommend(articles, name):
    best, best_score = None, -1
    for other in sorted(articles):
        if other == name:
            continue
        score = similarity(articles[name], articles[other])
        if score > best_score:
            best, best_score = other, score
    return best`,
    tests: py`
arts = {
    "intro": {"python", "beginner"},
    "loops": {"python", "beginner", "loops"},
    "async": {"python", "advanced", "asyncio"},
    "cooking": {"food"},
}
test('all_tags', lambda: assert_equal(all_tags(arts), ["advanced", "asyncio", "beginner", "food", "loops", "python"]))
test('similarity', lambda: assert_equal(similarity({"a", "b"}, {"b", "c"}), 0.33))
test('similarity of empty sets', lambda: assert_equal(similarity(set(), set()), 0.0))
test('recommend for intro', lambda: assert_equal(recommend(arts, "intro"), "loops"))
test('recommend for cooking (all 0, first alphabetically)', lambda: assert_equal(recommend(arts, "cooking"), "async"))
test('only one article', lambda: assert_equal(recommend({"x": {"a"}}, "x"), None))
`,
    stretch: ['Return the top 3 recommendations instead of one.', 'Find the tag that appears in the most articles.']
  }
});
