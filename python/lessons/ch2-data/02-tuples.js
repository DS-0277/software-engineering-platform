window.LESSONS.push({
  id: 'tuples',
  title: 'Tuples and Unpacking',
  summary: 'Fixed groups of values: tuples, packing and unpacking, star-unpacking, named tuples, and when to choose a tuple over a list.',
  sections: [
    {
      heading: 'A tuple is a fixed group',
      html: `
        <p>A <b>tuple</b> is like a list that cannot be changed (it is <b>immutable</b>). Write it with round brackets, or just commas: <code>point = (3, 4)</code> or <code>point = 3, 4</code>.</p>
        <p>Use a tuple for a small group of values that belong together and should not change: a coordinate <code>(x, y)</code>, an RGB colour <code>(255, 128, 0)</code>, a date <code>(2026, 12, 10)</code>.</p>`,
      examples: [
        {
          code: py`point = (3, 4)
print(point[0], point[1])
print(len(point))
rgb = 255, 128, 0          # brackets are optional
print(rgb, type(rgb))
single = (5,)               # a one-item tuple needs a comma!
not_tuple = (5)             # this is just the number 5
print(type(single), type(not_tuple))
empty = ()
print(len(empty))`
        },
        {
          caption: 'Tuples cannot be changed:',
          code: py`point = (3, 4)
point[0] = 10`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Unpacking',
      html: `
        <p><b>Unpacking</b> pulls the values of a tuple (or any sequence) out into separate names in one line. The number of names must match the number of values.</p>
        <p>This is what really happens in <code>a, b = b, a</code>: the right side builds a tuple, then it is unpacked.</p>`,
      examples: [
        {
          code: py`point = (3, 4)
x, y = point
print(x, y)

name, age, city = ["Ada", 36, "London"]   # works with lists too
print(f"{name} ({age}) lives in {city}")

for x, y in [(0, 0), (1, 2), (3, 5)]:     # unpacking in a loop
    print(f"x={x}, y={y}")`
        },
        {
          caption: 'Mismatched counts are a ValueError:',
          code: py`a, b = (1, 2, 3)`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Star unpacking',
      html: `
        <p>Put <code>*</code> before one name to collect "all the rest" as a list. Use <code>_</code> as a name for values you do not care about.</p>`,
      examples: [
        {
          code: py`first, *rest = [1, 2, 3, 4, 5]
print(first, rest)
*start, last = [1, 2, 3, 4, 5]
print(start, last)
head, *middle, tail = "python"
print(head, middle, tail)
name, _, _, country = ("Ada", 36, "dev", "UK")
print(name, country)`
        }
      ]
    },
    {
      heading: 'Returning several values',
      html: `
        <p>A function that "returns several values" really returns <b>one tuple</b>. The caller usually unpacks it right away.</p>`,
      examples: [
        {
          code: py`def min_max(nums):
    return min(nums), max(nums)      # a tuple

result = min_max([4, 9, 1])
print(result)
low, high = min_max([4, 9, 1])
print(low, high)`
        }
      ]
    },
    {
      heading: 'Tuple methods and operations',
      html: `
        <p>Tuples only have two methods, <code>count()</code> and <code>index()</code>, because they cannot change. Everything that reads works: indexing, slicing, <code>in</code>, <code>len</code>, <code>+</code>, <code>*</code>, looping and comparing.</p>
        <p>Tuples compare item by item, which makes them great sort keys: <code>(2, "b") &lt; (2, "c")</code>.</p>`,
      examples: [
        {
          code: py`t = (1, 2, 2, 3)
print(t.count(2), t.index(3))
print(t[1:3], 2 in t)
print(t + (4, 5), (0,) * 3)
print((1, 2, 3) < (1, 2, 4))
people = [("Bo", 30), ("Al", 25), ("Cy", 30)]
print(sorted(people))                 # by name first
print(sorted(people, key=lambda p: (p[1], p[0])))   # by age, then name`
        }
      ]
    },
    {
      heading: 'Why have tuples at all?',
      html: `
        <ul>
          <li><b>Safety</b>: data that must not change cannot be changed by accident.</li>
          <li><b>Hashable</b>: tuples (of immutable things) can be dictionary keys and set items; lists cannot. <code>{(0, 0): "origin"}</code> works.</li>
          <li><b>Meaning</b>: a list says "many similar things"; a tuple says "one record made of parts".</li>
          <li>They are slightly smaller and faster.</li>
        </ul>`,
      examples: [
        {
          code: py`board = {(0, 0): "X", (1, 1): "O"}     # tuple keys
print(board[(1, 1)])
try:
    bad = {[0, 0]: "X"}
except TypeError as e:
    print("TypeError:", e)`
        }
      ]
    },
    {
      heading: 'Named tuples',
      html: `
        <p><code>collections.namedtuple</code> gives tuple fields names, so <code>p.x</code> reads better than <code>p[0]</code>. It is still a tuple: immutable and unpackable. (Lesson 5.5 shows <b>dataclasses</b>, the modern big brother.)</p>`,
      examples: [
        {
          code: py`from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p)
print(p.x, p.y, p[0])
x, y = p
print((x ** 2 + y ** 2) ** 0.5)
moved = p._replace(x=10)       # a NEW tuple
print(moved, p)`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting the comma in a one-item tuple: <code>(5)</code> is just 5, <code>(5,)</code> is a tuple.',
    'Trying to change a tuple. Build a new one instead.',
    'Unpacking the wrong number of values. Use <code>*rest</code> to soak up extras.'
  ],
  recap: [
    'Tuples are ordered and immutable: <code>(a, b)</code> or <code>a, b</code>.',
    'Unpack with <code>x, y = point</code>; collect extras with <code>*rest</code>.',
    'Functions return several values as one tuple.',
    'Tuples can be dict keys and set items; lists cannot.',
    '<code>namedtuple</code> gives fields names.'
  ],
  exercises: [
    {
      id: 'tup-distance',
      title: 'Distance between points',
      instructions: `<p>Finish <code>distance(p, q)</code>. Each point is a tuple <code>(x, y)</code>. Unpack them, then return the straight-line distance rounded to 2 decimals: &radic;((x2-x1)&sup2; + (y2-y1)&sup2;).</p>`,
      starter: py`def distance(p, q):
    return 0`,
      hint: 'x1, y1 = p and x2, y2 = q. Then round(((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5, 2)',
      solution: py`def distance(p, q):
    x1, y1 = p
    x2, y2 = q
    return round(((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5, 2)`,
      tests: py`
test('(0,0) to (3,4)', lambda: assert_equal(distance((0, 0), (3, 4)), 5.0))
test('(1,1) to (2,2)', lambda: assert_equal(distance((1, 1), (2, 2)), 1.41))
`
    },
    {
      id: 'tup-minmax',
      title: 'Return two values',
      instructions: `<p>Finish <code>bounds(words)</code>. Return a tuple <code>(shortest, longest)</code> with the shortest and longest word. If several words tie, use the first one.</p>`,
      starter: py`def bounds(words):
    return None`,
      hint: 'min(words, key=len) and max(words, key=len) both keep the first of any tie.',
      solution: py`def bounds(words):
    return min(words, key=len), max(words, key=len)`,
      tests: py`
test('basic', lambda: assert_equal(bounds(["kiwi", "fig", "banana"]), ("fig", "banana")))
test('ties keep the first', lambda: assert_equal(bounds(["ab", "cd", "efg", "hij"]), ("ab", "efg")))
test('returns a tuple', lambda: assert_true(isinstance(bounds(["a"]), tuple), "Return a tuple, like: return a, b"))
`
    },
    {
      id: 'tup-star',
      title: 'Split the head and tail',
      instructions: `<p>Finish <code>parse(line)</code>. The line is words separated by spaces. The first word is a command and the rest are its arguments. Return <code>(command, args)</code> where <code>args</code> is a list. Use star unpacking. <code>parse("move north 3")</code> returns <code>("move", ["north", "3"])</code>.</p>`,
      starter: py`def parse(line):
    return line, []`,
      hint: 'command, *args = line.split()',
      solution: py`def parse(line):
    command, *args = line.split()
    return command, args`,
      tests: py`
test('move north 3', lambda: assert_equal(parse("move north 3"), ("move", ["north", "3"])))
test('look', lambda: assert_equal(parse("look"), ("look", [])))
test('uses star unpacking', lambda: assert_true(uses("Starred"), "Use command, *args = ..."))
`
    }
  ],
  quiz: [
    { q: 'Which line makes a tuple with one item?', options: ['(5)', '(5,)', '[5]', 'tuple(5)'], answer: 1, explain: 'The comma makes the tuple. (5) is just the number 5.' },
    { q: 'What is <code>b</code> after <code>a, *b = (1, 2, 3)</code>?', options: ['2', '(2, 3)', '[2, 3]', '3'], answer: 2, explain: 'The starred name always collects a list.' },
    { q: 'What happens with <code>t = (1, 2); t[0] = 5</code>?', options: ['t becomes (5, 2)', 'TypeError', 'Nothing', 'A new tuple'], answer: 1, explain: 'Tuples are immutable, so assigning to an item is a TypeError.' },
    { q: 'Which can be a dictionary key?', options: ['[1, 2]', '(1, 2)', '{1, 2}', '{1: 2}'], answer: 1, explain: 'Keys must be hashable. A tuple of immutable values is; lists, sets and dicts are not.' },
    { q: 'What does <code>return a, b</code> return?', options: ['Two separate values', 'A list', 'A tuple', 'Only a'], answer: 2, explain: 'The comma builds one tuple, (a, b).' }
  ],
  project: {
    id: 'tup-gps',
    title: 'Project: GPS trip log',
    instructions: `<p>A runner's watch records points as tuples <code>(minute, x, y)</code>, in kilometres. Write:</p>
      <ul>
        <li><code>total_distance(points)</code>: the sum of the straight-line distances between each point and the next, rounded to 2 decimals. Use <code>zip(points, points[1:])</code> to walk through neighbouring pairs, and unpack them.</li>
        <li><code>fastest_leg(points)</code>: return a tuple <code>(start_minute, end_minute, speed)</code> for the leg with the highest speed in km per minute, speed rounded to 3 decimals.</li>
        <li><code>summary(points)</code>: return <code>"5.0 km in 30 min"</code> style text, using the total distance (1 decimal) and the time from the first to the last point.</li>
      </ul>`,
    starter: py`import math

def total_distance(points):
    pass

def fastest_leg(points):
    pass

def summary(points):
    pass`,
    hint: 'for (t1, x1, y1), (t2, x2, y2) in zip(points, points[1:]): ... math.hypot(x2 - x1, y2 - y1). Keep the best leg in a variable while looping.',
    solution: py`import math

def total_distance(points):
    total = 0
    for (t1, x1, y1), (t2, x2, y2) in zip(points, points[1:]):
        total += math.hypot(x2 - x1, y2 - y1)
    return round(total, 2)

def fastest_leg(points):
    best = None
    for (t1, x1, y1), (t2, x2, y2) in zip(points, points[1:]):
        speed = math.hypot(x2 - x1, y2 - y1) / (t2 - t1)
        if best is None or speed > best[2]:
            best = (t1, t2, speed)
    return best[0], best[1], round(best[2], 3)

def summary(points):
    km = total_distance(points)
    minutes = points[-1][0] - points[0][0]
    return f"{km:.1f} km in {minutes} min"`,
    tests: py`
trip = [(0, 0, 0), (10, 3, 4), (15, 3, 6), (30, 0, 2)]
test('total distance', lambda: assert_equal(total_distance(trip), 12.0))
test('fastest leg', lambda: assert_equal(fastest_leg(trip), (0, 10, 0.5)))
test('summary', lambda: assert_equal(summary(trip), "12.0 km in 30 min"))
test('two points', lambda: assert_equal(total_distance([(0, 0, 0), (1, 0, 1)]), 1.0))
`,
    stretch: ['Return the leg list as named tuples <code>Leg(start, end, km)</code>.', 'Find the longest pause (a leg with distance 0).']
  }
});
