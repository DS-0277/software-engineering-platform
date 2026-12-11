window.LESSONS.push({
  id: 'higher-order',
  title: 'Lambdas and Higher-Order Functions',
  summary: 'Functions that take or return functions: lambda, map, filter, sorted with key, functools.reduce and partial, and function pipelines.',
  sections: [
    {
      heading: 'Passing functions around',
      html: `
        <p>A <b>higher-order function</b> takes a function as an argument, or returns one. You have met some already: <code>sorted(items, key=len)</code> takes the function <code>len</code>, and <code>make_multiplier</code> returned a function.</p>
        <p>Passing behaviour as an argument lets one general function do many jobs.</p>`,
      examples: [
        {
          code: py`def apply_twice(f, x):
    return f(f(x))

def add3(n):
    return n + 3

print(apply_twice(add3, 10))
print(apply_twice(str.upper, "hi"))
print(apply_twice(lambda s: s + "!", "wow"))`
        }
      ]
    },
    {
      heading: 'lambda: tiny unnamed functions',
      html: `
        <p><code>lambda params: expression</code> makes a small function in one line. It can only contain <b>one expression</b> (no statements, no assignments), and the expression's value is returned automatically.</p>
        <p>Use lambdas for short throw-away functions, mostly as <code>key=</code> arguments. If you would give it a name, use <code>def</code> instead.</p>`,
      examples: [
        {
          code: py`square = lambda x: x * x            # works, but def is clearer
print(square(7))

points = [(3, 1), (1, 5), (2, 2)]
print(sorted(points, key=lambda p: p[1]))          # by y
print(max(points, key=lambda p: p[0] + p[1]))      # biggest x + y

people = [{"name": "Ann", "age": 31}, {"name": "Bo", "age": 25}]
print(sorted(people, key=lambda p: p["age"]))`
        }
      ]
    },
    {
      heading: 'map and filter',
      html: `
        <ul>
          <li><code>map(f, items)</code> applies <code>f</code> to every item.</li>
          <li><code>filter(f, items)</code> keeps the items where <code>f(item)</code> is truthy.</li>
        </ul>
        <p>Both return lazy iterators, so wrap them in <code>list()</code> to see the values. In modern Python, comprehensions are often clearer; use whichever reads better.</p>`,
      examples: [
        {
          code: py`nums = [1, 2, 3, 4, 5, 6]
print(list(map(lambda n: n * 10, nums)))
print(list(filter(lambda n: n % 2 == 0, nums)))
print(list(map(str.strip, ["  a ", "b  "])))
print(list(map(int, "4 8 15".split())))       # convert text to numbers
print(list(map(pow, [2, 3], [5, 2])))          # map over two lists
# the same with comprehensions:
print([n * 10 for n in nums], [n for n in nums if n % 2 == 0])`
        }
      ]
    },
    {
      heading: 'reduce: fold a list into one value',
      html: `
        <p><code>functools.reduce(f, items, start)</code> combines items two at a time: <code>f(f(f(start, a), b), c)</code>. Built-ins like <code>sum</code>, <code>max</code>, <code>any</code> are special reduces; use <code>reduce</code> when none fits.</p>`,
      examples: [
        {
          code: py`from functools import reduce

nums = [3, 5, 2, 8]
print(reduce(lambda acc, n: acc + n, nums, 0))     # like sum
print(reduce(lambda acc, n: acc * n, nums, 1))     # product
print(reduce(lambda acc, w: acc + w[0], ["hello", "old", "pal"], ""))`
        }
      ]
    },
    {
      heading: 'Functions that build functions',
      html: `
        <p><code>functools.partial(f, ...)</code> "pre-fills" some arguments and gives you a new function. Function <b>composition</b> chains functions so the output of one feeds the next.</p>`,
      examples: [
        {
          code: py`from functools import partial

def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
cube = partial(power, exp=3)
print(square(9), cube(2))

def compose(*funcs):
    def run(x):
        for f in funcs:
            x = f(x)
        return x
    return run

clean = compose(str.strip, str.lower, lambda s: s.replace(" ", "-"))
print(clean("  Hello Python World "))`
        }
      ]
    },
    {
      heading: 'Callbacks and dispatch tables',
      html: `
        <p>Because functions are values, you can store them in a dict and choose one by name. This "dispatch table" often replaces a long if/elif chain.</p>`,
      examples: [
        {
          code: py`import operator

ops = {
    "+": operator.add,
    "-": operator.sub,
    "*": operator.mul,
    "/": operator.truediv,
}

def calculate(a, op, b):
    return ops[op](a, b)

print(calculate(6, "*", 7))
print(calculate(10, "/", 4))`
        }
      ]
    }
  ],
  mistakes: [
    'Writing statements in a lambda: <code>lambda x: return x</code> is a SyntaxError. The expression is returned automatically.',
    'Forgetting <code>list()</code> around <code>map</code> or <code>filter</code> and printing a map object.',
    'Calling the function when passing it: <code>sorted(xs, key=len())</code>. Pass <code>len</code>.',
    'Writing a long, clever lambda. Use <code>def</code> with a good name.'
  ],
  recap: [
    'Higher-order functions take or return functions.',
    '<code>lambda args: expr</code> makes a small unnamed function.',
    '<code>map</code> transforms, <code>filter</code> selects, <code>reduce</code> folds.',
    '<code>partial</code> pre-fills arguments; composition chains functions.',
    'A dict of functions can replace a long if/elif.'
  ],
  exercises: [
    {
      id: 'ho-apply',
      title: 'Apply to each',
      instructions: `<p>Write <code>apply_all(f, items)</code> that returns a new list with <code>f</code> applied to each item. Do not use <code>map</code>: write the loop or a comprehension yourself.</p>`,
      starter: py`def apply_all(f, items):
    return items`,
      hint: 'return [f(x) for x in items]',
      solution: py`def apply_all(f, items):
    return [f(x) for x in items]`,
      tests: py`
test('square', lambda: assert_equal(apply_all(lambda x: x * x, [1, 2, 3]), [1, 4, 9]))
test('str.upper', lambda: assert_equal(apply_all(str.upper, ["a", "b"]), ["A", "B"]))
test('no map()', lambda: assert_true(not calls("map"), "Do not use map() here."))
`
    },
    {
      id: 'ho-sort',
      title: 'Sort products',
      instructions: `<p><code>products</code> is a list of dicts with <code>"name"</code> and <code>"price"</code>. Write <code>cheapest_first(products)</code> (sorted by price, low to high) and <code>names_by_length(products)</code> (a list of names, longest first). Use <code>sorted</code> with a <code>key=</code> lambda.</p>`,
      starter: py`def cheapest_first(products):
    return products

def names_by_length(products):
    return []`,
      hint: 'sorted(products, key=lambda p: p["price"]); sorted((p["name"] for p in products), key=len, reverse=True)',
      solution: py`def cheapest_first(products):
    return sorted(products, key=lambda p: p["price"])

def names_by_length(products):
    return sorted((p["name"] for p in products), key=len, reverse=True)`,
      tests: py`
items = [{"name": "pen", "price": 2}, {"name": "notebook", "price": 5}, {"name": "bag", "price": 30}, {"name": "ink", "price": 1}]
test('cheapest_first', lambda: assert_equal([p["name"] for p in cheapest_first(items)], ["ink", "pen", "notebook", "bag"]))
test('names_by_length', lambda: assert_equal(names_by_length(items), ["notebook", "pen", "bag", "ink"]))
`
    },
    {
      id: 'ho-compose',
      title: 'Pipeline',
      instructions: `<p>Write <code>pipeline(*funcs)</code> that returns a single function which runs <code>funcs</code> left to right. <code>pipeline(f, g)(x)</code> is <code>g(f(x))</code>. With no functions, it returns <code>x</code> unchanged.</p>`,
      starter: py`def pipeline(*funcs):
    pass`,
      hint: 'def run(x): for f in funcs: x = f(x); return x. Then return run.',
      solution: py`def pipeline(*funcs):
    def run(x):
        for f in funcs:
            x = f(x)
        return x
    return run`,
      tests: py`
test('two steps', lambda: assert_equal(pipeline(lambda x: x + 1, lambda x: x * 10)(4), 50))
test('strings', lambda: assert_equal(pipeline(str.strip, str.title)("  ada lovelace "), "Ada Lovelace"))
test('no steps', lambda: assert_equal(pipeline()(7), 7))
`
    },
    {
      id: 'ho-reduce',
      title: 'Reduce it',
      instructions: `<p>Use <code>functools.reduce</code> to write <code>longest(words)</code>, which returns the longest word (the first one if tied). Assume the list is not empty.</p>`,
      starter: py`from functools import reduce

def longest(words):
    return words[0]`,
      hint: 'reduce(lambda best, w: w if len(w) > len(best) else best, words)',
      solution: py`from functools import reduce

def longest(words):
    return reduce(lambda best, w: w if len(w) > len(best) else best, words)`,
      tests: py`
test('basic', lambda: assert_equal(longest(["a", "abc", "ab"]), "abc"))
test('tie keeps the first', lambda: assert_equal(longest(["xy", "ab", "c"]), "xy"))
test('uses reduce', lambda: assert_true(calls("reduce"), "Use functools.reduce."))
`
    }
  ],
  quiz: [
    { q: 'What does <code>(lambda x, y: x * y)(3, 4)</code> give?', options: ['7', '12', '34', 'An error'], answer: 1, explain: 'The lambda multiplies its two arguments.' },
    { q: 'What is <code>list(filter(lambda w: len(w) > 2, ["a", "abc", "ab", "abcd"]))</code>?', options: ["['abc', 'abcd']", "['a', 'ab']", '[False, True, False, True]', '2'], answer: 0, explain: 'filter keeps items for which the function is truthy.' },
    { q: 'What does <code>map</code> return in Python 3?', options: ['A list', 'A tuple', 'A lazy iterator', 'None'], answer: 2, explain: 'map is lazy; wrap it in list() to get all values at once.' },
    { q: 'Which of these is NOT allowed inside a lambda?', options: ['A conditional expression', 'A function call', 'An assignment statement like x = 1', 'Arithmetic'], answer: 2, explain: 'A lambda holds one expression; statements are not allowed.' },
    { q: 'What does <code>partial(pow, 2)(5)</code> give?', options: ['25', '32', '10', '7'], answer: 1, explain: 'partial pre-fills the first argument: pow(2, 5) = 32.' }
  ],
  project: {
    id: 'ho-data',
    title: 'Project: Mini data query engine',
    instructions: `<p>Build a tiny query engine for a list of records (dicts). Write:</p>
      <ul>
        <li><code>where(field, op, value)</code>: returns a <b>function</b> <code>record -&gt; bool</code>. <code>op</code> is one of <code>"=="</code>, <code>"!="</code>, <code>"&lt;"</code>, <code>"&gt;"</code>, <code>"&lt;="</code>, <code>"&gt;="</code>. Use a dict of functions from the <code>operator</code> module (<code>operator.eq</code>, <code>operator.lt</code>, ...).</li>
        <li><code>query(records, *conditions, sort_by=None, desc=False, fields=None)</code>: keep the records that pass <b>all</b> conditions, sort them by <code>sort_by</code> if given, and if <code>fields</code> is given, keep only those keys in each record.</li>
      </ul>
      <p>Example: <code>query(people, where("age", "&gt;", 20), sort_by="name", fields=["name"])</code>.</p>`,
    starter: py`import operator

def where(field, op, value):
    pass

def query(records, *conditions, sort_by=None, desc=False, fields=None):
    pass`,
    hint: 'OPS = {"==": operator.eq, "<": operator.lt, ...}. where returns lambda r: OPS[op](r[field], value). query: rows = [r for r in records if all(c(r) for c in conditions)].',
    solution: py`import operator

OPS = {"==": operator.eq, "!=": operator.ne, "<": operator.lt,
       ">": operator.gt, "<=": operator.le, ">=": operator.ge}

def where(field, op, value):
    compare = OPS[op]
    return lambda record: compare(record[field], value)

def query(records, *conditions, sort_by=None, desc=False, fields=None):
    rows = [r for r in records if all(c(r) for c in conditions)]
    if sort_by is not None:
        rows = sorted(rows, key=lambda r: r[sort_by], reverse=desc)
    if fields is not None:
        rows = [{f: r[f] for f in fields} for r in rows]
    return rows`,
    tests: py`
people = [
    {"name": "Cy", "age": 35, "city": "Oslo"},
    {"name": "Ann", "age": 19, "city": "Rome"},
    {"name": "Bo", "age": 42, "city": "Oslo"},
    {"name": "Di", "age": 28, "city": "Rome"},
]
test('where returns a function', lambda: assert_true(callable(where("age", ">", 1)), "where() must return a function."))
test('where works', lambda: assert_equal(where("city", "==", "Oslo")(people[0]), True))
test('one condition', lambda: assert_equal([p["name"] for p in query(people, where("age", ">", 30))], ["Cy", "Bo"]))
test('two conditions + sort', lambda: assert_equal([p["name"] for p in query(people, where("age", ">=", 20), where("city", "==", "Rome"), sort_by="name")], ["Di"]))
test('sort desc + fields', lambda: assert_equal(query(people, sort_by="age", desc=True, fields=["name", "age"])[:2], [{"name": "Bo", "age": 42}, {"name": "Cy", "age": 35}]))
test('no conditions keeps everything', lambda: assert_equal(len(query(people)), 4))
`,
    stretch: ['Add an <code>"in"</code> operator: <code>where("city", "in", ["Oslo", "Rome"])</code>.', 'Add <code>limit=</code>.']
  }
});
