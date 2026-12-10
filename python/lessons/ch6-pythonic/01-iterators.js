window.LESSONS.push({
  id: 'iterators',
  title: 'Iterators and Generators',
  summary: 'How for loops really work: iterables and iterators, iter() and next(), writing generators with yield, lazy pipelines, generator expressions, yield from, and infinite sequences.',
  sections: [
    {
      heading: 'What a for loop really does',
      html: `
        <p>An <b>iterable</b> is anything you can loop over: lists, strings, dicts, files, ranges. An <b>iterator</b> is the object that hands out the items <b>one at a time</b> and remembers where it is.</p>
        <ul>
          <li><code>iter(iterable)</code> gets an iterator.</li>
          <li><code>next(iterator)</code> gets the next item, and raises <code>StopIteration</code> when there are none left.</li>
        </ul>
        <p>A <code>for</code> loop is just <code>iter()</code> once, then <code>next()</code> again and again until <code>StopIteration</code>.</p>`,
      examples: [
        {
          code: py`colors = ["red", "green", "blue"]
it = iter(colors)
print(next(it))
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("StopIteration: no more items")

# what "for c in colors: print(c)" does behind the scenes:
it = iter(colors)
while True:
    try:
        c = next(it)
    except StopIteration:
        break
    print("loop got", c)`
        }
      ],
      tip: 'An iterator can be used up only once. A list can be looped over many times because each <code>for</code> asks it for a <b>fresh</b> iterator.'
    },
    {
      heading: 'Generators: functions that yield',
      html: `
        <p>Writing an iterator class by hand (with <code>__iter__</code> and <code>__next__</code>) is possible but long. A <b>generator function</b> is the easy way: any function that contains <code>yield</code>. Calling it does not run the body; it returns a generator. Each <code>next()</code> runs the body until the next <code>yield</code>, hands out that value, and <b>pauses</b> right there, keeping all its local variables.</p>`,
      examples: [
        {
          code: py`def countdown(n):
    print("  (starting)")
    while n > 0:
        yield n
        print(f"  (resumed after yielding {n})")
        n -= 1
    print("  (finished)")

gen = countdown(3)
print(gen)                 # nothing has run yet
print(next(gen))
print(next(gen))
print(list(gen))           # runs the rest`
        }
      ]
    },
    {
      heading: 'Lazy is efficient',
      html: `
        <p>A generator produces values <b>only when asked</b>. It never builds the whole sequence in memory, so it can handle huge or even endless data. You can chain generators into a <b>pipeline</b>: each stage pulls one item at a time from the stage before.</p>
        <p>A <b>generator expression</b> is a comprehension in round brackets: <code>(x * x for x in nums)</code>. Use it instead of a list comprehension when you only need to loop over the results once.</p>`,
      examples: [
        {
          code: py`import sys

squares_list = [n * n for n in range(1_000_000)]
squares_gen = (n * n for n in range(1_000_000))
print(sys.getsizeof(squares_list), "bytes for the list")
print(sys.getsizeof(squares_gen), "bytes for the generator")
print(sum(squares_gen))         # sum pulls the values one by one`
        },
        {
          caption: 'A pipeline over "log lines": nothing runs until the final loop asks.',
          code: py`log = ["INFO start", "ERROR disk", "INFO ok", "ERROR net", "WARN slow", "ERROR disk"]

def read(lines):
    for line in lines:
        print("  read:", line)
        yield line

def only_errors(lines):
    for line in lines:
        if line.startswith("ERROR"):
            yield line.split()[1]

errors = only_errors(read(log))
print("pipeline built, nothing read yet")
print("first error:", next(errors))
print("the rest:", list(errors))`
        }
      ]
    },
    {
      heading: 'Infinite sequences and itertools',
      html: `
        <p>A generator can run forever with <code>while True</code>, because the caller decides how many items to take. The <code>itertools</code> module has ready-made tools: <code>count</code>, <code>cycle</code>, <code>islice</code> (take a slice of any iterator), <code>takewhile</code>, <code>chain</code> and more (Lesson 6.4 covers more).</p>`,
      examples: [
        {
          code: py`from itertools import count, cycle, islice, takewhile

def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

print(list(islice(fibonacci(), 12)))
print(list(takewhile(lambda f: f < 100, fibonacci())))
print(list(islice(count(10, 5), 4)))
turns = cycle(["Ann", "Bo", "Cy"])
print([next(turns) for _ in range(7)])`
        }
      ]
    },
    {
      heading: 'yield from and iterator classes',
      html: `
        <p><code>yield from other</code> yields every item of another iterable, handy for recursive generators. And to make your <b>own class</b> iterable, the simplest way is to write <code>__iter__</code> as a generator.</p>`,
      examples: [
        {
          code: py`def flatten(nested):
    for item in nested:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item

print(list(flatten([1, [2, [3, 4]], [[5]], 6])))

class Playlist:
    def __init__(self, *songs):
        self.songs = list(songs)

    def __iter__(self):              # a generator method: the easy way
        for i, song in enumerate(self.songs, 1):
            yield f"{i}. {song}"

for line in Playlist("Intro", "Solo", "Outro"):
    print(line)`
        }
      ]
    }
  ],
  mistakes: [
    'Looping over the same generator twice: the second loop gets nothing, because it is used up.',
    'Expecting a generator function to run when called. It only runs when you ask for items.',
    'Using <code>return value</code> to send results from a generator. Use <code>yield</code>.',
    'Calling <code>len()</code> on a generator: it does not know its length.',
    'Building a huge list with <code>[...]</code> when a generator <code>(...)</code> would do.'
  ],
  recap: [
    '<code>iter()</code> gives an iterator; <code>next()</code> gives items until <code>StopIteration</code>.',
    'A function with <code>yield</code> is a generator: it pauses and resumes.',
    'Generators are lazy: they save memory and can be infinite.',
    'Generator expressions: <code>(f(x) for x in data)</code>.',
    '<code>yield from</code> delegates; <code>itertools</code> has count, cycle, islice, takewhile, chain.'
  ],
  exercises: [
    {
      id: 'gen-evens',
      title: 'Your first generator',
      instructions: `<p>Write a generator <code>evens(limit)</code> that yields the even numbers from 0 up to and including <code>limit</code>. Use <code>yield</code>, not a list.</p>`,
      starter: py`def evens(limit):
    pass

print(list(evens(10)))`,
      hint: 'for n in range(0, limit + 1, 2): yield n',
      solution: py`def evens(limit):
    for n in range(0, limit + 1, 2):
        yield n

print(list(evens(10)))`,
      tests: py`
test('0..10', lambda: assert_equal(list(evens(10)), [0, 2, 4, 6, 8, 10]))
test('odd limit', lambda: assert_equal(list(evens(5)), [0, 2, 4]))
test('is a generator', lambda: assert_true(uses("Yield"), "Use yield."))
import types
test('returns a generator', lambda: assert_true(isinstance(evens(4), types.GeneratorType)))
`
    },
    {
      id: 'gen-chunks',
      title: 'Chunks',
      instructions: `<p>Write a generator <code>chunks(items, size)</code> that yields lists of <code>size</code> items at a time; the last chunk may be shorter.</p>`,
      starter: py`def chunks(items, size):
    pass

print(list(chunks([1, 2, 3, 4, 5, 6, 7], 3)))`,
      hint: 'for i in range(0, len(items), size): yield items[i:i + size]',
      solution: py`def chunks(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]

print(list(chunks([1, 2, 3, 4, 5, 6, 7], 3)))`,
      tests: py`
test('by 3', lambda: assert_equal(list(chunks([1, 2, 3, 4, 5, 6, 7], 3)), [[1, 2, 3], [4, 5, 6], [7]]))
test('by 2', lambda: assert_equal(list(chunks("abcd", 2)), ["ab", "cd"]))
test('empty', lambda: assert_equal(list(chunks([], 4)), []))
test('uses yield', lambda: assert_true(uses("Yield")))
`
    },
    {
      id: 'gen-infinite',
      title: 'Endless IDs',
      instructions: `<p>Write an infinite generator <code>ids(prefix)</code> that yields <code>"prefix-001"</code>, <code>"prefix-002"</code> and so on forever (3 digits, padded with zeros). Then use <code>islice</code> to make <code>first_ids(prefix, n)</code> return a list of the first <code>n</code>.</p>`,
      starter: py`from itertools import islice

def ids(prefix):
    pass

def first_ids(prefix, n):
    pass

print(first_ids("ORD", 3))`,
      hint: 'n = 1; while True: yield f"{prefix}-{n:03}"; n += 1. Then list(islice(ids(prefix), n)).',
      solution: py`from itertools import islice

def ids(prefix):
    n = 1
    while True:
        yield f"{prefix}-{n:03}"
        n += 1

def first_ids(prefix, n):
    return list(islice(ids(prefix), n))

print(first_ids("ORD", 3))`,
      tests: py`
test('first 3', lambda: assert_equal(first_ids("ORD", 3), ["ORD-001", "ORD-002", "ORD-003"]))
def far():
    g = ids("X")
    for _ in range(99): next(g)
    assert_equal(next(g), "X-100")
test('keeps going', far)
test('uses islice', lambda: assert_true(calls("islice"), "Use itertools.islice."))
`
    },
    {
      id: 'gen-pipeline',
      title: 'A lazy pipeline',
      instructions: `<p>Build three small generators and chain them: <code>numbers(text)</code> yields each comma-separated piece converted to an <code>int</code>, skipping pieces that are not whole numbers; <code>positives(nums)</code> yields only numbers above 0; <code>running_total(nums)</code> yields the running sum. <code>pipeline(text)</code> returns the list from all three chained.</p>`,
      starter: py`def numbers(text):
    pass

def positives(nums):
    pass

def running_total(nums):
    pass

def pipeline(text):
    return list(running_total(positives(numbers(text))))

print(pipeline("4, x, -2, 10, 3.5, 6"))`,
      hint: 'numbers: for piece in text.split(","): try: yield int(piece) except ValueError: pass. running_total keeps a total variable.',
      solution: py`def numbers(text):
    for piece in text.split(","):
        try:
            yield int(piece)
        except ValueError:
            pass

def positives(nums):
    for n in nums:
        if n > 0:
            yield n

def running_total(nums):
    total = 0
    for n in nums:
        total += n
        yield total

def pipeline(text):
    return list(running_total(positives(numbers(text))))

print(pipeline("4, x, -2, 10, 3.5, 6"))`,
      tests: py`
test('pipeline', lambda: assert_equal(pipeline("4, x, -2, 10, 3.5, 6"), [4, 14, 20]))
test('numbers', lambda: assert_equal(list(numbers("1,a,2")), [1, 2]))
test('all generators', lambda: assert_true(source.count("yield") >= 3, "Each stage should yield."))
`
    }
  ],
  quiz: [
    { q: 'What does <code>next()</code> raise when an iterator is empty?', options: ['IndexError', 'StopIteration', 'None', 'ValueError'], answer: 1, explain: 'for loops catch StopIteration to know when to stop.' },
    { q: 'What happens when you call a generator function?', options: ['Its body runs to the end', 'It returns a generator; the body runs only when items are requested', 'It returns a list', 'SyntaxError'], answer: 1, explain: 'Generators are lazy.' },
    { q: 'What does this print?<pre>g = (x * 2 for x in [1, 2])\nprint(list(g), list(g))</pre>', options: ['[2, 4] [2, 4]', '[2, 4] []', '[] []', 'Error'], answer: 1, explain: 'A generator is used up after one pass.' },
    { q: 'Why use a generator for a huge file?', options: ['It is shorter', 'It keeps only one item in memory at a time', 'It sorts the file', 'It is required'], answer: 1, explain: 'Lazy evaluation keeps memory use tiny.' },
    { q: 'What does <code>yield from it</code> do?', options: ['Returns it', 'Yields every item of it', 'Stops the generator', 'Imports it'], answer: 1, explain: 'It delegates to another iterable.' },
    { q: 'How do you take the first 5 items of an infinite generator?', options: ['gen[:5]', 'list(gen)[:5]', 'itertools.islice(gen, 5)', 'gen.take(5)'], answer: 2, explain: 'Slicing does not work on generators and list() would never finish.' }
  ],
  project: {
    id: 'gen-logs',
    title: 'Project: Streaming log analyser',
    instructions: `<p>A web server log is too big to load at once, so process it as a stream. Each line looks like <code>2026-05-01T10:00:02 GET /home 200 0.120</code> (time, method, path, status, seconds). A sample is in <code>access.log</code>.</p>
      <ul>
        <li><code>read_lines(path)</code>: a generator yielding stripped, non-blank lines from the file.</li>
        <li><code>parse(lines)</code>: a generator yielding dicts <code>{"time", "method", "path", "status" (int), "secs" (float)}</code>, skipping lines that do not have exactly 5 parts.</li>
        <li><code>errors(records)</code>: a generator yielding only records with status 500 or more.</li>
        <li><code>slowest(records, n)</code>: a list of the <code>n</code> slowest <code>(path, secs)</code>, slowest first (use <code>heapq.nlargest</code>).</li>
        <li><code>report(path)</code>: a dict <code>{"requests": N, "errors": E, "by_status": {...}}</code>, where by_status counts records per status. Do it in <b>one pass</b> over the generator.</li>
      </ul>`,
    files: { 'access.log': '2026-05-01T10:00:01 GET /home 200 0.120\n2026-05-01T10:00:02 GET /api/items 200 0.450\n\n2026-05-01T10:00:03 POST /api/items 201 0.300\ngarbage line\n2026-05-01T10:00:04 GET /api/items 500 2.100\n2026-05-01T10:00:05 GET /about 404 0.050\n2026-05-01T10:00:06 GET /api/report 503 3.700\n2026-05-01T10:00:07 GET /home 200 0.090\n' },
    starter: py`import heapq

def read_lines(path):
    pass

def parse(lines):
    pass

def errors(records):
    pass

def slowest(records, n):
    pass

def report(path):
    pass

print(report("access.log"))`,
    hint: 'heapq.nlargest(n, records, key=lambda r: r["secs"]) then build the (path, secs) tuples. In report, loop once and update three counters.',
    solution: py`import heapq

def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                yield line

def parse(lines):
    for line in lines:
        parts = line.split()
        if len(parts) != 5:
            continue
        time, method, path, status, secs = parts
        yield {"time": time, "method": method, "path": path, "status": int(status), "secs": float(secs)}

def errors(records):
    for r in records:
        if r["status"] >= 500:
            yield r

def slowest(records, n):
    return [(r["path"], r["secs"]) for r in heapq.nlargest(n, records, key=lambda r: r["secs"])]

def report(path):
    total = errs = 0
    by_status = {}
    for r in parse(read_lines(path)):
        total += 1
        if r["status"] >= 500:
            errs += 1
        by_status[r["status"]] = by_status.get(r["status"], 0) + 1
    return {"requests": total, "errors": errs, "by_status": by_status}

print(report("access.log"))`,
    tests: py`
import types
test('read_lines is a generator', lambda: assert_true(isinstance(read_lines("access.log"), types.GeneratorType)))
test('8 lines read', lambda: assert_equal(len(list(read_lines("access.log"))), 8))
test('parse skips garbage', lambda: assert_equal(len(list(parse(read_lines("access.log")))), 7))
test('first record', lambda: assert_equal(next(parse(read_lines("access.log"))), {"time": "2026-05-01T10:00:01", "method": "GET", "path": "/home", "status": 200, "secs": 0.12}))
test('errors', lambda: assert_equal([r["path"] for r in errors(parse(read_lines("access.log")))], ["/api/items", "/api/report"]))
test('slowest', lambda: assert_equal(slowest(parse(read_lines("access.log")), 2), [("/api/report", 3.7), ("/api/items", 2.1)]))
test('report', lambda: assert_equal(report("access.log"), {"requests": 7, "errors": 2, "by_status": {200: 3, 201: 1, 500: 1, 404: 1, 503: 1}}))
`,
    stretch: ['Add average response time per path.', 'Yield records only within a time window using string comparison of the ISO times.']
  }
});
