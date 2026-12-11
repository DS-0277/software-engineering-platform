window.LESSONS.push({
  id: 'dicts',
  title: 'Dictionaries',
  summary: 'Look things up by key: create dicts, read safely with get, update, loop over items, nest them, and see how hashing makes them fast.',
  sections: [
    {
      heading: 'Keys and values',
      html: `
        <p>A <b>dictionary</b> (<code>dict</code>) stores <b>key: value</b> pairs in curly brackets. You look a value up by its key, like a word in a real dictionary, instead of by position.</p>
        <p>Keys are usually strings or numbers, and must be unique and <b>hashable</b> (immutable). Values can be anything. Dicts remember the order you added keys in.</p>`,
      examples: [
        {
          code: py`person = {"name": "Ada", "age": 36, "langs": ["Python", "C"]}
print(person["name"])
print(person["langs"][0])
print(len(person))
print("age" in person, "email" in person)   # 'in' checks KEYS
print(person)`
        },
        {
          caption: 'A missing key is a KeyError:',
          code: py`person = {"name": "Ada"}
print(person["email"])`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Reading safely with get',
      html: `
        <p><code>d.get(key)</code> returns <code>None</code> instead of crashing when the key is missing, and <code>d.get(key, default)</code> returns your default. <code>setdefault(key, value)</code> reads a key, and adds it first if it is missing.</p>`,
      examples: [
        {
          code: py`stock = {"apple": 5, "pear": 0}
print(stock.get("apple"))
print(stock.get("kiwi"))
print(stock.get("kiwi", 0))
stock.setdefault("kiwi", 10)
print(stock)`
        }
      ]
    },
    {
      heading: 'Adding, changing and removing',
      html: `
        <ul>
          <li><code>d[key] = value</code> adds a new pair, or replaces the value if the key exists.</li>
          <li><code>d.update(other)</code> copies in all pairs from another dict. <code>d | other</code> makes a merged new dict.</li>
          <li><code>d.pop(key)</code> removes and returns a value; <code>del d[key]</code> just removes it.</li>
          <li><code>d.popitem()</code> removes the last pair added; <code>d.clear()</code> empties it.</li>
        </ul>`,
      examples: [
        {
          code: py`user = {"name": "Lin"}
user["age"] = 29          # add
user["age"] = 30          # change
user.update({"city": "Taipei", "age": 31})
print(user)
removed = user.pop("city")
print(removed, user)
del user["age"]
print(user)
print({"a": 1} | {"b": 2, "a": 9})   # merge: the right side wins`
        }
      ]
    },
    {
      heading: 'Looping over a dict',
      html: `
        <p>Three views let you loop: <code>d.keys()</code>, <code>d.values()</code>, and <code>d.items()</code> (key, value pairs). Looping over the dict itself gives the keys.</p>`,
      examples: [
        {
          code: py`prices = {"tea": 3.5, "cake": 4.0, "soup": 6.25}
for item in prices:
    print(item)
print(list(prices.values()))
for item, price in prices.items():
    print(f"{item:<6} \${price:.2f}")
print("total:", sum(prices.values()))
cheapest = min(prices, key=prices.get)
print("cheapest:", cheapest)`
        }
      ]
    },
    {
      heading: 'Counting and grouping',
      html: `
        <p>Two patterns you will use forever:</p>
        <ul>
          <li><b>Counting</b>: <code>counts[x] = counts.get(x, 0) + 1</code>.</li>
          <li><b>Grouping</b>: <code>groups.setdefault(key, []).append(item)</code>.</li>
        </ul>
        <p>(Lesson 6.4 shows <code>Counter</code> and <code>defaultdict</code>, which make these even shorter.)</p>`,
      examples: [
        {
          code: py`text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)

groups = {}
for word in ["apple", "avocado", "banana", "blueberry", "cherry"]:
    groups.setdefault(word[0], []).append(word)
print(groups)`
        }
      ]
    },
    {
      heading: 'Nested data',
      html: `
        <p>Real data (from files or web APIs) is often dicts inside lists inside dicts. Read it one step at a time, from the outside in.</p>`,
      examples: [
        {
          code: py`school = {
    "name": "Hill High",
    "classes": [
        {"title": "Math", "students": ["Ann", "Bo"]},
        {"title": "Art", "students": ["Cy"]},
    ],
}
print(school["classes"][0]["title"])
print(school["classes"][0]["students"][1])
for c in school["classes"]:
    print(c["title"], "has", len(c["students"]), "students")`
        }
      ]
    },
    {
      heading: 'How dicts are so fast',
      html: `
        <p>Finding a value in a list means checking items one by one. A dict instead runs the key through a <b>hash function</b>, which turns it into a number. That number says which "bucket" the value lives in, so Python jumps straight there. Lookups take about the same time whether the dict has 10 keys or 10 million.</p>
        <p>That is why keys must be hashable (immutable): if a key could change, its hash would change and Python would look in the wrong bucket. Try the hash lab below.</p>`,
      examples: [
        {
          code: py`print(hash("apple") == hash("apple"))
print(hash(42), hash((1, 2)) == hash((1, 2)))
try:
    hash([1, 2])
except TypeError as e:
    print("TypeError:", e)`
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>d[key]</code> for a key that may be missing. Use <code>d.get(key, default)</code> or check <code>key in d</code> first.',
    'Expecting <code>in</code> to search values. <code>"Ada" in person</code> checks the keys.',
    'Using a list as a key. Use a tuple.',
    'Changing a dict\'s size while looping over it. Loop over <code>list(d)</code> instead.'
  ],
  recap: [
    '<code>{"key": value}</code>; read with <code>d[key]</code> or <code>d.get(key, default)</code>.',
    '<code>d[key] = v</code> adds or changes; <code>pop</code> and <code>del</code> remove; <code>update</code> or <code>|</code> merge.',
    'Loop with <code>.keys()</code>, <code>.values()</code>, <code>.items()</code>.',
    'Count with <code>get(x, 0) + 1</code>; group with <code>setdefault(k, []).append(x)</code>.',
    'Hashing makes lookups fast; keys must be immutable.'
  ],
  exercises: [
    {
      id: 'dict-count',
      title: 'Count the letters',
      instructions: `<p>Finish <code>letter_counts(text)</code>. Return a dict that maps each letter to how many times it appears. Ignore case and skip anything that is not a letter (use <code>ch.isalpha()</code>). <code>letter_counts("Aab!")</code> returns <code>{"a": 2, "b": 1}</code>.</p>`,
      starter: py`def letter_counts(text):
    counts = {}
    return counts`,
      hint: 'for ch in text.lower(): if ch.isalpha(): counts[ch] = counts.get(ch, 0) + 1',
      solution: py`def letter_counts(text):
    counts = {}
    for ch in text.lower():
        if ch.isalpha():
            counts[ch] = counts.get(ch, 0) + 1
    return counts`,
      tests: py`
test('Aab!', lambda: assert_equal(letter_counts("Aab!"), {"a": 2, "b": 1}))
test('hello', lambda: assert_equal(letter_counts("hello"), {"h": 1, "e": 1, "l": 2, "o": 1}))
test('empty', lambda: assert_equal(letter_counts("123"), {}))
`
    },
    {
      id: 'dict-invert',
      title: 'Swap keys and values',
      instructions: `<p>Finish <code>invert(d)</code>. Return a new dict where the values become keys and the keys become values. <code>invert({"a": 1, "b": 2})</code> returns <code>{1: "a", 2: "b"}</code>.</p>`,
      starter: py`def invert(d):
    return d`,
      hint: 'result = {} ; for k, v in d.items(): result[v] = k',
      solution: py`def invert(d):
    result = {}
    for k, v in d.items():
        result[v] = k
    return result`,
      tests: py`
test('invert', lambda: assert_equal(invert({"a": 1, "b": 2}), {1: "a", 2: "b"}))
test('empty', lambda: assert_equal(invert({}), {}))
`
    },
    {
      id: 'dict-group',
      title: 'Group by length',
      instructions: `<p>Finish <code>by_length(words)</code>. Return a dict mapping each word length to the list of words of that length, in their original order. <code>by_length(["hi", "yo", "cat"])</code> returns <code>{2: ["hi", "yo"], 3: ["cat"]}</code>.</p>`,
      starter: py`def by_length(words):
    groups = {}
    return groups`,
      hint: 'groups.setdefault(len(w), []).append(w)',
      solution: py`def by_length(words):
    groups = {}
    for w in words:
        groups.setdefault(len(w), []).append(w)
    return groups`,
      tests: py`
test('basic', lambda: assert_equal(by_length(["hi", "yo", "cat"]), {2: ["hi", "yo"], 3: ["cat"]}))
test('empty', lambda: assert_equal(by_length([]), {}))
`
    },
    {
      id: 'dict-nested',
      title: 'Read nested data',
      instructions: `<p><code>orders</code> is a list of dicts like <code>{"customer": "Ann", "items": [{"name": "pen", "price": 2.5, "qty": 4}]}</code>. Finish <code>spent(orders)</code>: return a dict mapping each customer to the total they spent (price &times; qty over all their items and orders).</p>`,
      starter: py`def spent(orders):
    totals = {}
    return totals`,
      hint: 'Two loops: for order in orders: for item in order["items"]: totals[name] = totals.get(name, 0) + item["price"] * item["qty"]',
      solution: py`def spent(orders):
    totals = {}
    for order in orders:
        name = order["customer"]
        for item in order["items"]:
            totals[name] = totals.get(name, 0) + item["price"] * item["qty"]
    return totals`,
      tests: py`
orders = [
    {"customer": "Ann", "items": [{"name": "pen", "price": 2.5, "qty": 4}, {"name": "pad", "price": 3.0, "qty": 1}]},
    {"customer": "Bo", "items": [{"name": "ink", "price": 7.0, "qty": 2}]},
    {"customer": "Ann", "items": [{"name": "bag", "price": 20.0, "qty": 1}]},
]
test('totals', lambda: assert_equal(spent(orders), {"Ann": 33.0, "Bo": 14.0}))
test('no orders', lambda: assert_equal(spent([]), {}))
`
    }
  ],
  quiz: [
    { q: 'With <code>d = {"a": 1}</code>, what is <code>d.get("b", 0)</code>?', options: ['None', '0', 'KeyError', '"b"'], answer: 1, explain: 'get returns the default when the key is missing.' },
    { q: 'What does <code>"Ada" in {"name": "Ada"}</code> give?', options: ['True', 'False', 'KeyError', '"name"'], answer: 1, explain: 'in checks keys, and "Ada" is a value, not a key.' },
    { q: 'What does <code>{"a": 1, "a": 2}</code> become?', options: ['{"a": 1}', '{"a": 2}', '{"a": [1, 2]}', 'An error'], answer: 1, explain: 'Keys are unique; the later value replaces the earlier one.' },
    { q: 'Which loop gives keys and values together?', options: ['for k in d', 'for k, v in d', 'for k, v in d.items()', 'for v in d.values()'], answer: 2, explain: 'items() gives (key, value) pairs that you unpack.' },
    { q: 'Why can a list not be a dict key?', options: ['Lists are too slow', 'Lists are mutable, so not hashable', 'Lists have no length', 'It can'], answer: 1, explain: 'A key\'s hash must never change, so keys must be immutable.' },
    { q: 'What is <code>{"x": 1} | {"x": 5, "y": 2}</code>?', options: ["{'x': 1, 'y': 2}", "{'x': 5, 'y': 2}", "{'x': 6, 'y': 2}", 'An error'], answer: 1, explain: 'When merging with |, the right-hand values win.' }
  ],
  project: {
    id: 'dict-gradebook',
    title: 'Project: Gradebook',
    instructions: `<p>A teacher stores grades as a dict mapping each student to a list of scores: <code>{"Ann": [90, 85], "Bo": [70]}</code>. Write:</p>
      <ul>
        <li><code>add_score(book, student, score)</code>: add the score, creating the student if new (changes <code>book</code>).</li>
        <li><code>averages(book)</code>: a new dict of each student's average, rounded to 1 decimal. Students with no scores get <code>0.0</code>.</li>
        <li><code>top_student(book)</code>: the name with the highest average (first one if tied), or <code>None</code> for an empty book.</li>
        <li><code>report(book)</code>: return lines like <code>"Ann: 87.5 (2 scores)"</code> (but <code>"(1 score)"</code> for exactly one), one per student, <b>sorted by name</b>, joined with <code>"\\n"</code>.</li>
      </ul>`,
    starter: py`def add_score(book, student, score):
    pass

def averages(book):
    pass

def top_student(book):
    pass

def report(book):
    pass`,
    hint: 'add_score: book.setdefault(student, []).append(score). top_student: avgs = averages(book); return max(avgs, key=avgs.get) if avgs else None.',
    solution: py`def add_score(book, student, score):
    book.setdefault(student, []).append(score)

def averages(book):
    result = {}
    for name, scores in book.items():
        result[name] = round(sum(scores) / len(scores), 1) if scores else 0.0
    return result

def top_student(book):
    avgs = averages(book)
    if not avgs:
        return None
    return max(avgs, key=avgs.get)

def report(book):
    avgs = averages(book)
    lines = []
    for name in sorted(book):
        n = len(book[name])
        lines.append(f"{name}: {avgs[name]} ({n} score{'s' if n != 1 else ''})")
    return "\n".join(lines)`,
    tests: py`
def t_add():
    b = {}
    add_score(b, "Ann", 90)
    add_score(b, "Ann", 85)
    add_score(b, "Bo", 70)
    assert_equal(b, {"Ann": [90, 85], "Bo": [70]})
test('add_score', t_add)
test('averages', lambda: assert_equal(averages({"Ann": [90, 85], "Bo": [70], "Cy": []}), {"Ann": 87.5, "Bo": 70.0, "Cy": 0.0}))
test('top_student', lambda: assert_equal(top_student({"Ann": [90, 85], "Bo": [99]}), "Bo"))
test('top_student (empty)', lambda: assert_equal(top_student({}), None))
test('report', lambda: assert_equal(report({"Bo": [70], "Ann": [90, 85]}), "Ann: 87.5 (2 scores)\nBo: 70.0 (1 score)"))
`,
    stretch: ['Add letter grades using your <code>grade()</code> function from Lesson 1.6.', 'Remove a student\'s lowest score before averaging.']
  }
});
