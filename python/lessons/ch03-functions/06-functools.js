window.LESSONS.push({
  id: 'functools',
  title: 'functools in Depth',
  summary: 'The standard toolbox for working with functions: partial, cache and lru_cache, wraps, singledispatch, total_ordering and cmp_to_key.',
  sections: [
    {
      heading: 'Functions that work on functions',
      html: `
        <p>The <code>functools</code> module holds tools that take functions and return new, improved functions. You met <code>reduce</code> in the higher-order functions lesson. This lesson covers the rest of the everyday kit:</p>
        <table class="tbl">
          <tr><th>Tool</th><th>What it gives you</th></tr>
          <tr><td><code>partial</code></td><td>A new function with some arguments already filled in.</td></tr>
          <tr><td><code>cache</code>, <code>lru_cache</code></td><td>Memoization in one line.</td></tr>
          <tr><td><code>wraps</code></td><td>Decorators that keep the original function's name and docstring.</td></tr>
          <tr><td><code>singledispatch</code></td><td>One function name, different code per argument type.</td></tr>
          <tr><td><code>total_ordering</code>, <code>cmp_to_key</code></td><td>Painless comparisons and custom sorting.</td></tr>
        </table>`
    },
    {
      heading: 'partial: pre-filled arguments',
      html: `
        <p><code>partial(func, *args, **kwargs)</code> returns a new callable that remembers those arguments. It is a cleaner alternative to writing a small lambda, and it keeps a useful repr.</p>`,
      examples: [
        {
          code: py`from functools import partial

def power(base, exponent):
    return base ** exponent

square = partial(power, exponent=2)
cube = partial(power, exponent=3)
print(square(7), cube(2))

to_int_from_binary = partial(int, base=2)
print(to_int_from_binary("1011"))

print_err = partial(print, "ERROR:", sep=" ")
print_err("disk full")
print(square)`
        }
      ]
    },
    {
      heading: 'cache and lru_cache',
      html: `
        <p><code>@cache</code> remembers every result by its arguments, so repeated calls are instant. <code>@lru_cache(maxsize=n)</code> remembers only the <code>n</code> most recently used results, so memory stays bounded. Both need hashable arguments (no lists or dicts).</p>
        <p><code>cache_info()</code> shows hits and misses: a great way to see the cache working.</p>`,
      examples: [
        {
          code: py`from functools import cache, lru_cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))
print(fib.cache_info())

@lru_cache(maxsize=2)
def slow_square(n):
    print("  computing", n)
    return n * n

for n in [3, 4, 3, 5, 3]:
    print(n, "->", slow_square(n))
print(slow_square.cache_info())`
        }
      ],
      tip: 'Only cache pure functions: same input, same output, no side effects. Caching a function that reads the clock or a file freezes the first answer.'
    },
    {
      heading: 'wraps: well-behaved decorators',
      html: `
        <p>A decorator replaces a function with a wrapper. Without help, the wrapper's name is <code>wrapper</code> and the docstring is lost, which confuses <code>help()</code>, logs and test reports. <code>@wraps(func)</code> copies the name, docstring and more onto the wrapper.</p>`,
      examples: [
        {
          code: py`from functools import wraps

def logged(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        print(f"{func.__name__}{args} -> {result}")
        return result
    return wrapper

@logged
def add(a, b):
    """Add two numbers."""
    return a + b

add(2, 3)
print(add.__name__, "|", add.__doc__)
print(add.__wrapped__(10, 20))     # the original, undecorated`
        }
      ]
    },
    {
      heading: 'singledispatch: one name, many types',
      html: `
        <p><code>@singledispatch</code> turns a function into a <b>generic function</b>: you register a separate implementation for each type of the first argument. It replaces long <code>if isinstance(...)</code> chains and lets other code add types later.</p>`,
      examples: [
        {
          code: py`from functools import singledispatch

@singledispatch
def describe(value):
    return f"something: {value!r}"

@describe.register
def _(value: int):
    return f"the integer {value}"

@describe.register
def _(value: list):
    return f"a list of {len(value)}: " + ", ".join(describe(v) for v in value)

@describe.register(str)
def _(value):
    return f"the text '{value}'"

print(describe(42))
print(describe("hi"))
print(describe([1, "a", 2.5]))`
        }
      ]
    },
    {
      heading: 'total_ordering and cmp_to_key',
      html: `
        <p>To make objects sortable you need <code>&lt;</code>, and for full comparisons <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code> too. <code>@total_ordering</code> fills those in from <code>__eq__</code> and one of them.</p>
        <p>Sometimes a sort rule is easiest to write as "compare a and b": return negative, zero or positive. <code>cmp_to_key</code> turns that into a key function for <code>sorted</code>.</p>`,
      examples: [
        {
          code: py`from functools import total_ordering, cmp_to_key

@total_ordering
class Version:
    def __init__(self, text):
        self.parts = tuple(int(p) for p in text.split("."))
    def __eq__(self, other):
        return self.parts == other.parts
    def __lt__(self, other):
        return self.parts < other.parts
    def __repr__(self):
        return ".".join(map(str, self.parts))

vs = [Version("1.10.0"), Version("1.2.3"), Version("1.2.10")]
print(sorted(vs), Version("2.0") >= Version("1.9"))

def biggest_number_order(a, b):     # "9" before "34" because "934" > "349"
    return -1 if a + b > b + a else 1

nums = ["3", "30", "34", "5", "9"]
print("".join(sorted(nums, key=cmp_to_key(biggest_number_order))))`
        }
      ]
    }
  ],
  mistakes: [
    'Caching a function whose answer depends on time, files or global state.',
    'Passing lists or dicts to a cached function: they are not hashable, so it raises TypeError.',
    'Writing a decorator without <code>@wraps</code>, so every decorated function is called "wrapper".',
    'Using <code>@cache</code> on a method of an object that lives forever: the cache keeps every self alive.'
  ],
  recap: [
    '<code>partial</code> pre-fills arguments.',
    '<code>@cache</code> and <code>@lru_cache(maxsize)</code> memoize pure functions.',
    '<code>@wraps(func)</code> keeps decorated functions recognisable.',
    '<code>@singledispatch</code> picks code by the type of the first argument.',
    '<code>@total_ordering</code> and <code>cmp_to_key</code> make sorting easy.'
  ],
  exercises: [
    {
      id: 'ft-partial',
      title: 'Price formatters',
      instructions: `<p><code>fmt(amount, symbol, decimals)</code> is given. Use <code>partial</code> to make <code>euros</code> (symbol <code>"€"</code>, 2 decimals) and <code>yen</code> (symbol <code>"¥"</code>, 0 decimals).</p>`,
      starter: py`from functools import partial

def fmt(amount, symbol, decimals):
    return f"{symbol}{amount:,.{decimals}f}"

euros = None
yen = None`,
      hint: 'euros = partial(fmt, symbol="€", decimals=2)',
      solution: py`from functools import partial

def fmt(amount, symbol, decimals):
    return f"{symbol}{amount:,.{decimals}f}"

euros = partial(fmt, symbol="€", decimals=2)
yen = partial(fmt, symbol="¥", decimals=0)`,
      tests: py`
test('euros', lambda: assert_equal(euros(1234.5), "€1,234.50"))
test('yen', lambda: assert_equal(yen(98000), "¥98,000"))
test('uses partial', lambda: assert_true(calls("partial"), "Use functools.partial."))
`
    },
    {
      id: 'ft-paths',
      title: 'Count grid paths fast',
      instructions: `<p><code>paths(r, c)</code> counts the ways to walk from the top-left to cell (r, c) of a grid, moving only right or down. The recursive version is correct but far too slow for <code>paths(16, 16)</code>. Make it fast by adding one line.</p>`,
      starter: py`from functools import cache

def paths(r, c):
    if r == 0 or c == 0:
        return 1
    return paths(r - 1, c) + paths(r, c - 1)`,
      hint: 'Put @cache on the line above def.',
      solution: py`from functools import cache

@cache
def paths(r, c):
    if r == 0 or c == 0:
        return 1
    return paths(r - 1, c) + paths(r, c - 1)`,
      tests: py`
test('small', lambda: assert_equal(paths(2, 2), 6))
test('big and fast', lambda: assert_equal(paths(16, 16), 601080390))
test('it is cached', lambda: assert_true(hasattr(paths, "cache_info"), "Decorate paths with @cache."))
`
    },
    {
      id: 'ft-dispatch',
      title: 'Total size of anything',
      instructions: `<p>Use <code>@singledispatch</code> to write <code>size(x)</code>: a <code>str</code> counts its length, an <code>int</code> or <code>float</code> counts 1, a <code>list</code> or <code>tuple</code> is the sum of the sizes of its items, a <code>dict</code> is the sum of the sizes of its values, and anything else counts 0.</p>`,
      starter: py`from functools import singledispatch

def size(x):
    return 0`,
      hint: '@singledispatch on the base (return 0), then @size.register for str, int, float, list, tuple and dict. A register can stack: @size.register(list) and @size.register(tuple) on the same function.',
      solution: py`from functools import singledispatch

@singledispatch
def size(x):
    return 0

@size.register
def _(x: str):
    return len(x)

@size.register(int)
@size.register(float)
def _(x):
    return 1

@size.register(list)
@size.register(tuple)
def _(x):
    return sum(size(v) for v in x)

@size.register
def _(x: dict):
    return sum(size(v) for v in x.values())`,
      tests: py`
test('basics', lambda: assert_equal([size("abc"), size(7), size(2.5), size(None)], [3, 1, 1, 0]))
test('nested', lambda: assert_equal(size(["ab", 1, ("c", [2, 3]), {"k": "xyz"}]), 2 + 1 + 1 + 2 + 3))
test('uses singledispatch', lambda: assert_true(hasattr(size, "register"), "Decorate size with @singledispatch."))
`
    }
  ],
  quiz: [
    { q: 'What does <code>partial(int, base=16)("ff")</code> return?', options: ['"ff"', '255', '16', 'An error'], answer: 1, explain: 'It calls int("ff", base=16).' },
    { q: 'Why does <code>@lru_cache</code> raise TypeError for <code>f([1, 2])</code>?', options: ['Lists are too big', 'Cache keys must be hashable, and lists are not', 'lru_cache only takes ints', 'It does not'], answer: 1, explain: 'Use a tuple instead.' },
    { q: 'What does <code>@wraps(func)</code> do?', options: ['Makes the function faster', 'Copies name, docstring and more onto the wrapper', 'Catches exceptions', 'Caches results'], answer: 1, explain: 'It keeps the decorated function recognisable.' },
    { q: '<code>@singledispatch</code> chooses an implementation by...', options: ['The number of arguments', 'The type of the first argument', 'The return type', 'Random'], answer: 1, explain: 'Single dispatch: one argument decides.' },
    { q: 'With <code>@total_ordering</code>, which methods must you write?', options: ['All six', '__eq__ and one of __lt__, __le__, __gt__, __ge__', 'Only __hash__', 'None'], answer: 1, explain: 'The decorator derives the rest.' }
  ],
  project: {
    id: 'ft-project',
    title: 'Project: A memoize decorator with stats',
    instructions: `<p>Build your own <code>memoize</code> decorator (without using <code>functools.cache</code> or <code>lru_cache</code>):</p>
      <ul>
        <li>It caches results by the positional arguments (a tuple key).</li>
        <li>The decorated function gets a <code>stats()</code> method returning <code>{"hits": h, "misses": m, "size": n}</code>.</li>
        <li>And a <code>clear()</code> method that empties the cache and resets the stats.</li>
        <li>It keeps the original <code>__name__</code> and <code>__doc__</code> (use <code>wraps</code>).</li>
        <li>An optional <code>maxsize</code>: <code>@memoize(maxsize=2)</code> evicts the least recently used entry when full. <code>@memoize</code> without parentheses means unlimited.</li>
      </ul>`,
    starter: py`from functools import wraps

def memoize(func=None, *, maxsize=None):
    pass`,
    hint: 'If func is None, return a decorator that calls memoize(f, maxsize=maxsize). Use a dict: on a hit, pop and re-insert the key to mark it as recently used; on a miss with a full cache, delete next(iter(cache)).',
    solution: py`from functools import wraps

def memoize(func=None, *, maxsize=None):
    if func is None:
        return lambda f: memoize(f, maxsize=maxsize)
    cache = {}
    stats = {"hits": 0, "misses": 0}

    @wraps(func)
    def wrapper(*args):
        if args in cache:
            stats["hits"] += 1
            value = cache.pop(args)
            cache[args] = value          # most recently used goes last
            return value
        stats["misses"] += 1
        value = func(*args)
        if maxsize is not None and len(cache) >= maxsize:
            del cache[next(iter(cache))]
        cache[args] = value
        return value

    wrapper.stats = lambda: {"hits": stats["hits"], "misses": stats["misses"], "size": len(cache)}
    def clear():
        cache.clear()
        stats["hits"] = stats["misses"] = 0
    wrapper.clear = clear
    return wrapper`,
    tests: py`
@memoize
def fib(n):
    """Fibonacci."""
    return n if n < 2 else fib(n - 1) + fib(n - 2)
test('correct and fast', lambda: assert_equal(fib(90), 2880067194370816120))
test('keeps name and doc', lambda: assert_equal((fib.__name__, fib.__doc__), ("fib", "Fibonacci.")))
def counting():
    calls = []
    @memoize
    def sq(n):
        calls.append(n)
        return n * n
    [sq(2), sq(3), sq(2), sq(2)]
    assert_equal(calls, [2, 3])
    assert_equal(sq.stats(), {"hits": 2, "misses": 2, "size": 2})
    sq.clear()
    assert_equal(sq.stats(), {"hits": 0, "misses": 0, "size": 0})
test('stats and clear', counting)
def lru():
    calls = []
    @memoize(maxsize=2)
    def sq(n):
        calls.append(n)
        return n * n
    for n in [1, 2, 1, 3, 2, 1]:
        sq(n)
    assert_equal(calls, [1, 2, 3, 2, 1])
    assert_equal(sq.stats()["size"], 2)
test('maxsize evicts least recently used', lru)
test('no functools cache', lambda: assert_true("lru_cache" not in source and "@cache" not in source, "Build it yourself."))
`
  }
});
