window.LESSONS.push({
  id: 'sequences',
  title: 'Working with Sequences',
  summary: 'The tools pros use every day: enumerate, zip, sorted with key, any/all, min/max with key, slicing tricks, and choosing the right collection.',
  sections: [
    {
      heading: 'One toolbox for every sequence',
      html: `
        <p>Strings, lists, tuples and ranges are all <b>sequences</b>: ordered, indexable, sliceable. Most built-in functions work on <b>any iterable</b> (anything you can loop over, including sets and dicts). Learn these once and use them everywhere:</p>
        <p><code>len</code>, <code>in</code>, <code>min</code>, <code>max</code>, <code>sum</code>, <code>sorted</code>, <code>reversed</code>, <code>enumerate</code>, <code>zip</code>, <code>any</code>, <code>all</code>, <code>list()</code>, <code>tuple()</code>, <code>set()</code>.</p>`,
      examples: [
        {
          code: py`for seq in ["abc", [3, 1, 2], (9, 8), range(4), {5, 6}]:
    print(type(seq).__name__, len(seq), sorted(seq), max(seq))`
        }
      ]
    },
    {
      heading: 'enumerate and zip',
      html: `
        <ul>
          <li><code>enumerate(items, start=0)</code> pairs each item with a counter.</li>
          <li><code>zip(a, b, ...)</code> pairs items by position and stops at the shortest. Pass <code>strict=True</code> to get an error if the lengths differ.</li>
          <li><code>dict(zip(keys, values))</code> builds a dict from two lists.</li>
          <li><code>zip(*pairs)</code> "unzips" a list of pairs.</li>
        </ul>`,
      examples: [
        {
          code: py`names = ["Ann", "Bo", "Cy"]
scores = [88, 72, 95]
for rank, (name, score) in enumerate(zip(names, scores), start=1):
    print(rank, name, score)
lookup = dict(zip(names, scores))
print(lookup)
pairs = [("a", 1), ("b", 2), ("c", 3)]
letters, numbers = zip(*pairs)
print(letters, numbers)
print(list(zip([1, 2, 3], "ab")))    # stops at the shortest`
        }
      ]
    },
    {
      heading: 'Sorting with key',
      html: `
        <p>The <code>key=</code> argument is a function that turns each item into the value to sort by. Python's sort is <b>stable</b>: items with equal keys keep their original order, so you can sort in stages.</p>
        <p><code>min</code> and <code>max</code> accept <code>key=</code> too.</p>`,
      examples: [
        {
          code: py`people = [("Ann", 31), ("Bo", 25), ("Cy", 31), ("Di", 19)]
print(sorted(people, key=lambda p: p[1]))               # by age
print(sorted(people, key=lambda p: (-p[1], p[0])))      # oldest first, then name
print(max(people, key=lambda p: p[1]))                  # first oldest
words = ["banana", "Kiwi", "apple", "fig"]
print(sorted(words, key=str.lower))
print(sorted(words, key=len, reverse=True))`
        }
      ],
      tip: '<code>lambda p: p[1]</code> is a tiny unnamed function that takes <code>p</code> and returns <code>p[1]</code>. Lesson 3.4 covers lambdas.'
    },
    {
      heading: 'any and all',
      html: `
        <p><code>any(iterable)</code> is True if <b>at least one</b> item is truthy; <code>all(iterable)</code> is True if <b>every</b> item is. With a generator expression they read like English, and they stop as soon as they know the answer.</p>`,
      examples: [
        {
          code: py`password = "Secret123"
checks = [
    len(password) >= 8,
    any(c.isdigit() for c in password),
    any(c.isupper() for c in password),
]
print(checks, all(checks))
print(all([]), any([]))      # all() of nothing is True!`
        }
      ]
    },
    {
      heading: 'Slicing tricks',
      html: `
        <p>Slices work on every sequence and give a <b>new</b> object. On lists, assigning to a slice replaces that part, and <code>del</code> on a slice removes it.</p>`,
      examples: [
        {
          code: py`nums = list(range(10))
print(nums[::3])        # every third
print(nums[-3:])        # last three
print(nums[::-1])       # reversed copy
evens = nums[::2]
nums[1:4] = ["a", "b"]  # replace a slice
print(nums)
del nums[::2]           # delete every other item
print(nums)
window = [nums[i:i + 2] for i in range(0, len(nums), 2)]   # chunks of 2
print(window)`
        }
      ]
    },
    {
      heading: 'Choosing the right collection',
      html: `
        <table class="tbl">
          <tr><th></th><th>list</th><th>tuple</th><th>dict</th><th>set</th></tr>
          <tr><td>Syntax</td><td><code>[1, 2]</code></td><td><code>(1, 2)</code></td><td><code>{"a": 1}</code></td><td><code>{1, 2}</code></td></tr>
          <tr><td>Ordered</td><td>yes</td><td>yes</td><td>yes (insertion)</td><td>no</td></tr>
          <tr><td>Changeable</td><td>yes</td><td>no</td><td>yes</td><td>yes</td></tr>
          <tr><td>Duplicates</td><td>yes</td><td>yes</td><td>keys no</td><td>no</td></tr>
          <tr><td>Find an item</td><td>slow (scan)</td><td>slow (scan)</td><td>fast by key</td><td>fast</td></tr>
          <tr><td>Use for</td><td>a sequence of similar things</td><td>a fixed record</td><td>look-ups by name</td><td>uniqueness, membership</td></tr>
        </table>`,
      examples: [
        {
          code: py`# convert freely between them
letters = list("banana")
print(letters)
print(tuple(letters))
print(set(letters))
print(dict.fromkeys(letters, 0))
print(list(dict.fromkeys(letters)))   # de-duplicate, KEEPING order`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting that <code>zip</code> silently stops at the shortest input. Use <code>strict=True</code> when lengths must match.',
    'Calling <code>sorted(items, key=len())</code>. Pass the function itself: <code>key=len</code>.',
    'Using a list when you need fast "is it in here?" checks. Use a set or dict.'
  ],
  recap: [
    'Built-ins like <code>len</code>, <code>sorted</code>, <code>min</code>, <code>max</code>, <code>sum</code> work on any iterable.',
    '<code>enumerate</code> adds counters; <code>zip</code> pairs sequences; <code>zip(*pairs)</code> unzips.',
    '<code>key=</code> controls sorting, <code>min</code> and <code>max</code>; sorting is stable.',
    '<code>any</code> / <code>all</code> test many conditions at once.',
    'Pick list, tuple, dict or set by what you need to do with the data.'
  ],
  exercises: [
    {
      id: 'seq-pair-up',
      title: 'Pair them up',
      instructions: `<p>Finish <code>scoreboard(names, scores)</code>. Return a list of strings like <code>"1. Cy (95)"</code>, sorted by score from highest to lowest, numbered from 1. Use <code>zip</code> and <code>enumerate</code>.</p>`,
      starter: py`def scoreboard(names, scores):
    return []`,
      hint: 'ranked = sorted(zip(names, scores), key=lambda p: p[1], reverse=True). Then [f"{i}. {n} ({s})" for i, (n, s) in enumerate(ranked, start=1)]',
      solution: py`def scoreboard(names, scores):
    ranked = sorted(zip(names, scores), key=lambda p: p[1], reverse=True)
    return [f"{i}. {n} ({s})" for i, (n, s) in enumerate(ranked, start=1)]`,
      tests: py`
test('basic', lambda: assert_equal(scoreboard(["Ann", "Bo", "Cy"], [88, 72, 95]), ["1. Cy (95)", "2. Ann (88)", "3. Bo (72)"]))
test('empty', lambda: assert_equal(scoreboard([], []), []))
`
    },
    {
      id: 'seq-valid',
      title: 'Validate a password',
      instructions: `<p>Finish <code>strong(pw)</code>: True only if the password has at least 8 characters, at least one digit, at least one uppercase letter, at least one lowercase letter, and <b>no spaces</b>. Use <code>any</code> and <code>all</code>.</p>`,
      starter: py`def strong(pw):
    return len(pw) >= 8`,
      hint: 'return len(pw) >= 8 and any(c.isdigit() for c in pw) and any(c.isupper() for c in pw) and any(c.islower() for c in pw) and not any(c.isspace() for c in pw)',
      solution: py`def strong(pw):
    return all([
        len(pw) >= 8,
        any(c.isdigit() for c in pw),
        any(c.isupper() for c in pw),
        any(c.islower() for c in pw),
        not any(c.isspace() for c in pw),
    ])`,
      tests: py`
test('Secret123', lambda: assert_equal(strong("Secret123"), True))
test('too short', lambda: assert_equal(strong("Ab1"), False))
test('no digit', lambda: assert_equal(strong("SecretWord"), False))
test('no capital', lambda: assert_equal(strong("secret123"), False))
test('has a space', lambda: assert_equal(strong("Secret 123"), False))
`
    },
    {
      id: 'seq-sort-multi',
      title: 'Sort by two things',
      instructions: `<p>Finish <code>order(products)</code>. Each product is a tuple <code>(name, category, price)</code>. Return them sorted by <b>category A to Z</b>, and inside each category by <b>price, highest first</b>.</p>`,
      starter: py`def order(products):
    return products`,
      hint: 'sorted(products, key=lambda p: (p[1], -p[2]))',
      solution: py`def order(products):
    return sorted(products, key=lambda p: (p[1], -p[2]))`,
      tests: py`
items = [("pen", "office", 2), ("tv", "tech", 300), ("desk", "office", 120), ("phone", "tech", 500)]
test('sorted', lambda: assert_equal(order(items), [("desk", "office", 120), ("pen", "office", 2), ("phone", "tech", 500), ("tv", "tech", 300)]))
`
    },
    {
      id: 'seq-chunks',
      title: 'Chunks',
      instructions: `<p>Finish <code>chunks(items, size)</code>: split a list into consecutive pieces of <code>size</code> items (the last may be shorter). <code>chunks([1, 2, 3, 4, 5], 2)</code> is <code>[[1, 2], [3, 4], [5]]</code>.</p>`,
      starter: py`def chunks(items, size):
    return [items]`,
      hint: '[items[i:i + size] for i in range(0, len(items), size)]',
      solution: py`def chunks(items, size):
    return [items[i:i + size] for i in range(0, len(items), size)]`,
      tests: py`
test('size 2', lambda: assert_equal(chunks([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]))
test('size 3', lambda: assert_equal(chunks(list("abcdef"), 3), [["a", "b", "c"], ["d", "e", "f"]]))
test('empty', lambda: assert_equal(chunks([], 4), []))
`
    }
  ],
  quiz: [
    { q: 'What is <code>list(zip("ab", [1, 2, 3]))</code>?', options: ["[('a', 1), ('b', 2)]", "[('a', 1), ('b', 2), (None, 3)]", 'An error', "[('a', 'b'), (1, 2)]"], answer: 0, explain: 'zip stops at the shortest input.' },
    { q: 'What is <code>all([])</code>?', options: ['True', 'False', 'None', 'An error'], answer: 0, explain: 'There is no item that is false, so all() of an empty iterable is True.' },
    { q: 'What does <code>sorted(["bb", "a", "ccc"], key=len)</code> give?', options: ["['a', 'bb', 'ccc']", "['ccc', 'bb', 'a']", "['a', 'ccc', 'bb']", 'An error'], answer: 0, explain: 'It sorts by the length of each word.' },
    { q: 'Which collection is best for "have I seen this name before?" checks?', options: ['list', 'tuple', 'set', 'str'], answer: 2, explain: 'Sets give fast membership tests and ignore duplicates.' },
    { q: 'What is <code>list(enumerate("ab", start=1))</code>?', options: ["[(0, 'a'), (1, 'b')]", "[(1, 'a'), (2, 'b')]", "['a', 'b']", '[1, 2]'], answer: 1, explain: 'start=1 starts the counter at 1.' }
  ],
  project: {
    id: 'seq-leaderboard',
    title: 'Project: Game leaderboard',
    instructions: `<p>A game logs its results as a list of <b>rounds</b>. Each round is a list of <code>(player, points)</code> tuples, for example <code>[[("Ann", 10), ("Bo", 7)], [("Ann", 2), ("Bo", 8)]]</code>. Write:</p>
      <ul>
        <li><code>totals(rounds)</code>: a dict of each player's total points.</li>
        <li><code>leaderboard(rounds, top=3)</code>: a list of <code>(rank, player, total)</code> for the best <code>top</code> players, highest total first; ties broken by name A to Z.</li>
        <li><code>streak(rounds, player)</code>: the longest run of <b>consecutive</b> rounds that the player won. A player wins a round when their points are the highest in that round.</li>
      </ul>`,
    starter: py`def totals(rounds):
    pass

def leaderboard(rounds, top=3):
    pass

def streak(rounds, player):
    pass`,
    hint: 'totals: loop over every round, then every (p, pts) in the round. leaderboard: sort totals.items() with key=lambda kv: (-kv[1], kv[0]) and enumerate. streak: for each round, winner = max(round, key=lambda t: t[1])[0]; count up while the winner is player, reset to 0 otherwise, and remember the best.',
    solution: py`def totals(rounds):
    result = {}
    for rnd in rounds:
        for player, pts in rnd:
            result[player] = result.get(player, 0) + pts
    return result

def leaderboard(rounds, top=3):
    ranked = sorted(totals(rounds).items(), key=lambda kv: (-kv[1], kv[0]))
    return [(i, p, t) for i, (p, t) in enumerate(ranked[:top], start=1)]

def streak(rounds, player):
    best = run = 0
    for rnd in rounds:
        winner = max(rnd, key=lambda t: t[1])[0]
        run = run + 1 if winner == player else 0
        best = max(best, run)
    return best`,
    tests: py`
games = [
    [("Ann", 10), ("Bo", 7), ("Cy", 3)],
    [("Ann", 12), ("Bo", 9), ("Cy", 1)],
    [("Ann", 2), ("Bo", 8), ("Cy", 5)],
    [("Ann", 9), ("Bo", 4), ("Cy", 6)],
    [("Ann", 3), ("Bo", 4), ("Cy", 15)],
]
test('totals', lambda: assert_equal(totals(games), {"Ann": 36, "Bo": 32, "Cy": 30}))
test('leaderboard', lambda: assert_equal(leaderboard(games), [(1, "Ann", 36), (2, "Bo", 32), (3, "Cy", 30)]))
test('leaderboard top 1', lambda: assert_equal(leaderboard(games, top=1), [(1, "Ann", 36)]))
test('ties by name', lambda: assert_equal(leaderboard([[("Zed", 5), ("Amy", 5)]]), [(1, "Amy", 5), (2, "Zed", 5)]))
test('streak Ann', lambda: assert_equal(streak(games, "Ann"), 2))
test('streak Cy', lambda: assert_equal(streak(games, "Cy"), 1))
test('streak nobody', lambda: assert_equal(streak(games, "Zoe"), 0))
`,
    stretch: ['Print the leaderboard as an aligned table with f-strings.', 'Award a bonus of 5 points for each win.']
  }
});
