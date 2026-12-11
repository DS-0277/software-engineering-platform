window.LESSONS.push({
  id: 'collections',
  title: 'The collections Module',
  summary: 'Specialised containers from the standard library: Counter for counting, defaultdict for grouping, deque for fast queues, namedtuple for light records, and ChainMap for layered settings.',
  sections: [
    {
      heading: 'Why another module of containers?',
      html: `
        <p>Lists, dicts, sets and tuples can do almost anything, but some jobs come up so often that Python ships ready-made tools for them in <code>collections</code>. Using them makes code shorter, faster and clearer about its intent:</p>
        <table class="tbl">
          <tr><th>Job</th><th>Tool</th></tr>
          <tr><td>Count how often things appear</td><td><code>Counter</code></td></tr>
          <tr><td>Group items into lists by a key</td><td><code>defaultdict(list)</code></td></tr>
          <tr><td>Add and remove at both ends quickly</td><td><code>deque</code></td></tr>
          <tr><td>A small read-only record with named fields</td><td><code>namedtuple</code></td></tr>
          <tr><td>Look a key up in several dicts in order</td><td><code>ChainMap</code></td></tr>
        </table>`
    },
    {
      heading: 'Counter',
      html: `
        <p>A <code>Counter</code> is a dict that maps each item to how many times it was seen. Missing items count as 0 (no KeyError). <code>most_common(n)</code> gives the top <code>n</code>. Counters can even be added and subtracted.</p>`,
      examples: [
        {
          code: py`from collections import Counter

words = "the cat and the hat and the bat".split()
counts = Counter(words)
print(counts)
print(counts["the"], counts["dog"])        # missing -> 0
print(counts.most_common(2))

letters = Counter("mississippi")
print(letters.most_common(3))

stock = Counter(apples=5, pears=2)
sold = Counter(apples=3, pears=2)
print(stock - sold)                          # zero and negative counts are dropped
print(stock + Counter(kiwis=4))`
        }
      ]
    },
    {
      heading: 'defaultdict',
      html: `
        <p>A <code>defaultdict</code> calls a factory to create a value the first time a missing key is used. <code>defaultdict(list)</code> starts each key with <code>[]</code>, <code>defaultdict(int)</code> with <code>0</code>, <code>defaultdict(set)</code> with an empty set. Grouping becomes a one-liner inside the loop.</p>`,
      examples: [
        {
          code: py`from collections import defaultdict

people = [("Ada", "London"), ("Linus", "Helsinki"), ("Grace", "New York"), ("Alan", "London")]

by_city = defaultdict(list)
for name, city in people:
    by_city[city].append(name)          # no "if city not in ..." needed
print(dict(by_city))

graph = defaultdict(set)
for a, b in [("A", "B"), ("A", "C"), ("B", "C")]:
    graph[a].add(b)
    graph[b].add(a)
print({k: sorted(v) for k, v in graph.items()})`
        }
      ],
      tip: 'Just reading a missing key also creates it: <code>by_city["Paris"]</code> adds an empty list. Use <code>"Paris" in by_city</code> to check without creating.'
    },
    {
      heading: 'deque: a double-ended queue',
      html: `
        <p>Removing from the front of a list with <code>pop(0)</code> is slow, because every other item shifts left: O(n). A <code>deque</code> ("deck") adds and removes at <b>both ends in O(1)</b>. Use it for queues, breadth-first search and "the last N items".</p>
        <p>With <code>maxlen</code>, a deque keeps only the newest items: adding to a full deque drops one from the other end. <code>rotate(n)</code> spins the items around.</p>`,
      examples: [
        {
          code: py`from collections import deque

q = deque(["a", "b"])
q.append("c")          # right end
q.appendleft("z")      # left end
print(q)
print(q.popleft(), q.pop(), q)

recent = deque(maxlen=3)
for page in ["home", "about", "shop", "cart", "pay"]:
    recent.append(page)
print("last 3 pages:", list(recent))

d = deque([1, 2, 3, 4, 5])
d.rotate(2)
print(d)`
        }
      ]
    },
    {
      heading: 'namedtuple and ChainMap',
      html: `
        <p>A <code>namedtuple</code> is a tuple whose positions also have names: <code>p.x</code> instead of <code>p[0]</code>. It is immutable, light and prints nicely. (For records you will change, a dataclass from Chapter 5 is the modern choice.)</p>
        <p>A <code>ChainMap</code> looks a key up in several dicts, in order, without copying them. It is perfect for layered settings: command line, then user settings, then defaults.</p>`,
      examples: [
        {
          code: py`from collections import namedtuple, ChainMap

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p, p.x, p[1])
x, y = p                      # still unpacks like a tuple
print(p._replace(x=10), p._asdict())

defaults = {"theme": "light", "font": 14, "lang": "en"}
user = {"theme": "dark"}
cli = {"font": 18}
settings = ChainMap(cli, user, defaults)
print(settings["theme"], settings["font"], settings["lang"])`
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>list.pop(0)</code> as a queue on big lists. Use <code>deque.popleft()</code>.',
    'Reading a defaultdict key "just to check" and accidentally creating it.',
    'Expecting <code>Counter</code> subtraction to keep negative counts. Use <code>c.subtract(other)</code> for that.',
    'Trying to change a namedtuple field. It is immutable; use <code>_replace</code>.'
  ],
  recap: [
    '<code>Counter</code>: counting, <code>most_common</code>, arithmetic.',
    '<code>defaultdict(factory)</code>: automatic starting values for grouping.',
    '<code>deque</code>: O(1) at both ends, <code>maxlen</code> for "last N".',
    '<code>namedtuple</code>: tuples with field names; <code>ChainMap</code>: layered lookups.'
  ],
  exercises: [
    {
      id: 'coll-top-words',
      title: 'Top words',
      instructions: `<p>Finish <code>top_words(text, n)</code>: return the <code>n</code> most common words as a list of <code>(word, count)</code> tuples. Words are compared in lower case, and punctuation <code>.,!?</code> is removed. Use <code>Counter</code>.</p>`,
      starter: py`from collections import Counter

def top_words(text, n):
    return []`,
      hint: 'for ch in ".,!?": text = text.replace(ch, ""). Then Counter(text.lower().split()).most_common(n).',
      solution: py`from collections import Counter

def top_words(text, n):
    for ch in ".,!?":
        text = text.replace(ch, "")
    return Counter(text.lower().split()).most_common(n)`,
      tests: py`
test('simple', lambda: assert_equal(top_words("a b a c a b", 2), [("a", 3), ("b", 2)]))
test('case and punctuation', lambda: assert_equal(top_words("The cat! The hat. the END?", 1), [("the", 3)]))
test('uses Counter', lambda: assert_true(calls("Counter"), "Use collections.Counter."))
`
    },
    {
      id: 'coll-group',
      title: 'Group by first letter',
      instructions: `<p>Finish <code>by_letter(words)</code>: return a normal <code>dict</code> mapping each first letter (lower case) to the list of words starting with it, in their original order. Use <code>defaultdict</code>.</p>`,
      starter: py`from collections import defaultdict

def by_letter(words):
    return {}`,
      hint: 'groups = defaultdict(list); for w in words: groups[w[0].lower()].append(w); return dict(groups)',
      solution: py`from collections import defaultdict

def by_letter(words):
    groups = defaultdict(list)
    for w in words:
        groups[w[0].lower()].append(w)
    return dict(groups)`,
      tests: py`
test('groups', lambda: assert_equal(by_letter(["apple", "Banana", "avocado", "blueberry", "cherry"]), {"a": ["apple", "avocado"], "b": ["Banana", "blueberry"], "c": ["cherry"]}))
test('empty', lambda: assert_equal(by_letter([]), {}))
test('returns a plain dict', lambda: assert_equal(type(by_letter(["x"])), dict))
`
    },
    {
      id: 'coll-moving-average',
      title: 'Moving average with deque',
      instructions: `<p>Finish <code>moving_average(values, window)</code>: return a list with the average of the last <code>window</code> values at each position (fewer at the start). <code>moving_average([2, 4, 6, 8], 2)</code> → <code>[2.0, 3.0, 5.0, 7.0]</code>. Use a <code>deque</code> with <code>maxlen</code>.</p>`,
      starter: py`from collections import deque

def moving_average(values, window):
    return []`,
      hint: 'recent = deque(maxlen=window); for v in values: recent.append(v); result.append(sum(recent) / len(recent))',
      solution: py`from collections import deque

def moving_average(values, window):
    recent = deque(maxlen=window)
    result = []
    for v in values:
        recent.append(v)
        result.append(sum(recent) / len(recent))
    return result`,
      tests: py`
test('window 2', lambda: assert_equal(moving_average([2, 4, 6, 8], 2), [2.0, 3.0, 5.0, 7.0]))
test('window 3', lambda: assert_equal(moving_average([3, 3, 9, 0], 3), [3.0, 3.0, 5.0, 4.0]))
test('uses deque', lambda: assert_true(calls("deque"), "Use a deque with maxlen."))
`
    }
  ],
  quiz: [
    { q: 'What does <code>Counter("banana")["z"]</code> return?', options: ['KeyError', '0', 'None', '""'], answer: 1, explain: 'Missing items count as zero.' },
    { q: 'Why is <code>deque.popleft()</code> better than <code>list.pop(0)</code>?', options: ['It returns a copy', 'It is O(1); list.pop(0) shifts every item', 'It is sorted', 'It never raises'], answer: 1, explain: 'Lists are arrays; removing from the front moves everything.' },
    { q: 'What does <code>deque(maxlen=3)</code> do when a 4th item is appended?', options: ['Raises an error', 'Drops the oldest item from the other end', 'Grows to 4', 'Ignores the new item'], answer: 1, explain: 'A bounded deque keeps the newest maxlen items.' },
    { q: 'Which is right for "group orders by customer"?', options: ['Counter', 'defaultdict(list)', 'namedtuple', 'deque'], answer: 1, explain: 'Each key starts as an empty list you append to.' },
    { q: 'In <code>ChainMap(cli, user, defaults)</code>, which dict wins when all have the key?', options: ['defaults', 'user', 'cli, the first one', 'The longest one'], answer: 2, explain: 'Lookups search the maps in order.' }
  ],
  project: {
    id: 'coll-project',
    title: 'Project: Server log analyser',
    instructions: `<p>Each log line looks like <code>"12:00:03 GET /shop 200"</code> (time, method, path, status). Write <code>analyse(lines)</code> returning a dict:</p>
      <ul>
        <li><code>"top_paths"</code>: the 2 most requested paths, as <code>(path, count)</code> tuples (Counter).</li>
        <li><code>"by_status"</code>: a plain dict from status (int) to a list of paths, in order (defaultdict).</li>
        <li><code>"last_errors"</code>: a list of the paths of the last 3 requests with status &gt;= 400, oldest first (deque with maxlen).</li>
        <li><code>"first"</code>: the first request as a namedtuple <code>Request(time, method, path, status)</code> with <code>status</code> as an int, or <code>None</code> if there are no lines.</li>
      </ul>
      <p>Skip blank lines.</p>`,
    starter: py`from collections import Counter, defaultdict, deque, namedtuple

Request = namedtuple("Request", ["time", "method", "path", "status"])

def analyse(lines):
    return {}`,
    hint: 'Parse each non-blank line with split() into Request(t, m, p, int(s)). Feed the path to a Counter, append to by_status[status], and append to an errors deque when status >= 400.',
    solution: py`from collections import Counter, defaultdict, deque, namedtuple

Request = namedtuple("Request", ["time", "method", "path", "status"])

def analyse(lines):
    requests = []
    for line in lines:
        if not line.strip():
            continue
        t, m, p, s = line.split()
        requests.append(Request(t, m, p, int(s)))
    paths = Counter(r.path for r in requests)
    by_status = defaultdict(list)
    errors = deque(maxlen=3)
    for r in requests:
        by_status[r.status].append(r.path)
        if r.status >= 400:
            errors.append(r.path)
    return {
        "top_paths": paths.most_common(2),
        "by_status": dict(by_status),
        "last_errors": list(errors),
        "first": requests[0] if requests else None,
    }`,
    tests: py`
LOG = [
    "12:00:01 GET / 200", "12:00:02 GET /shop 200", "", "12:00:03 GET /missing 404",
    "12:00:04 POST /pay 500", "12:00:05 GET /shop 200", "12:00:06 GET /old 404", "12:00:07 GET /x 403", "12:00:08 GET /shop 200",
]
r = analyse(LOG)
test('top paths', lambda: assert_equal(r["top_paths"], [("/shop", 3), ("/", 1)]))
test('by status', lambda: assert_equal(r["by_status"], {200: ["/", "/shop", "/shop", "/shop"], 404: ["/missing", "/old"], 500: ["/pay"], 403: ["/x"]}))
test('last 3 errors', lambda: assert_equal(r["last_errors"], ["/pay", "/old", "/x"]))
test('first request', lambda: assert_equal(r["first"], Request("12:00:01", "GET", "/", 200)))
test('first is a namedtuple', lambda: assert_equal(r["first"].status, 200))
test('empty log', lambda: assert_equal(analyse([]), {"top_paths": [], "by_status": {}, "last_errors": [], "first": None}))
`
  }
});
