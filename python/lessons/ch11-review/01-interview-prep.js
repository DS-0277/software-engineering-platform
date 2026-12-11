window.LESSONS.push({
  id: 'py-interview',
  title: 'Python Interview Prep',
  summary: 'The Python questions interviewers love: predicting output (mutable defaults, late-binding closures, is vs ==, aliasing, generators), explaining how Python works (the GIL, copies, decorators, the data model), and writing Python tools yourself.',
  sections: [
    {
      heading: 'What Python interviews test',
      html: `
        <p>Python interviews usually mix three kinds of question, all covered in this course:</p>
        <ol>
          <li><b>"What does this print?"</b>: short snippets that test how Python really behaves: default arguments, closures, identity, copying, generators.</li>
          <li><b>"Explain..."</b>: the GIL, list vs tuple vs set, shallow vs deep copy, how a decorator works, what <code>__eq__</code> and <code>__hash__</code> have to do with dicts.</li>
          <li><b>"Write it yourself"</b>: a decorator, a context manager, a generator, a small version of a standard-library tool.</li>
        </ol>
        <p>Answer by naming the rule behind the behaviour, then checking an edge case. Practise with the widget below.</p>`
    },
    {
      heading: 'The classic gotchas',
      html: `
        <table class="tbl">
          <tr><th>Gotcha</th><th>The rule</th></tr>
          <tr><td>Mutable default argument</td><td>Defaults are evaluated <b>once</b>, when <code>def</code> runs. A list default is shared by every call. Use <code>None</code> and create the list inside.</td></tr>
          <tr><td>Late-binding closures</td><td>A closure looks up a variable when it is <b>called</b>, not when it is created. Lambdas made in a loop all see the last value. Bind it with a default: <code>lambda i=i: i</code>.</td></tr>
          <tr><td><code>is</code> vs <code>==</code></td><td><code>==</code> compares values; <code>is</code> compares identity. Use <code>is</code> only for <code>None</code>, <code>True</code>, <code>False</code> and sentinels. Small-int caching makes <code>is</code> look like it works, until it does not.</td></tr>
          <tr><td><code>[[0] * 3] * 3</code></td><td>Multiplying a list copies <b>references</b>: three rows that are the same list. Use a comprehension.</td></tr>
          <tr><td>Generators run once</td><td>A generator is used up after one pass; the second loop sees nothing.</td></tr>
          <tr><td>Changing a list while looping over it</td><td>Removing items shifts the rest and skips some. Loop over a copy or build a new list.</td></tr>
        </table>`,
      examples: [
        {
          code: py`def add_item(item, basket=[]):
    basket.append(item)
    return basket
print(add_item("apple"), add_item("pear"))          # the same list both times!

funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])                           # all see the last i
funcs = [lambda i=i: i for i in range(3)]
print([f() for f in funcs])

grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)

squares = (n * n for n in range(4))
print(sum(squares), sum(squares))

nums = [1, 2, 2, 3, 2]
for n in nums:
    if n == 2:
        nums.remove(n)
print(nums)`
        }
      ]
    },
    {
      heading: 'Explain it: the questions behind the code',
      html: `
        <ul>
          <li><b>The GIL</b>: in CPython only one thread runs Python bytecode at a time, so threads help with waiting (I/O) but not with CPU-heavy work. Use processes (or C extensions) for CPU work, and <code>asyncio</code> for lots of waiting. Python 3.13 added an experimental free-threaded build without the GIL.</li>
          <li><b>List vs tuple vs set vs dict</b>: list is ordered and mutable; tuple is fixed and hashable (if its items are); set has unique items and fast <code>in</code>; dict maps hashable keys to values with fast lookup and keeps insertion order.</li>
          <li><b>Shallow vs deep copy</b>: <code>copy.copy</code> and <code>list(x)</code> copy the outer container only; nested objects are shared. <code>copy.deepcopy</code> copies all the way down.</li>
          <li><b>Hashing</b>: dict keys and set items need <code>__hash__</code> and <code>__eq__</code> that agree: equal objects must have equal hashes. That is why lists cannot be keys and why a dataclass with <code>eq=True</code> is unhashable unless <code>frozen=True</code>.</li>
          <li><b>Decorators</b>: <code>@d</code> above <code>def f</code> means <code>f = d(f)</code>. Use <code>functools.wraps</code> to keep the name and docstring.</li>
        </ul>`,
      examples: [
        {
          code: py`import copy
from dataclasses import dataclass

a = [[1, 2], [3]]
shallow, deep = copy.copy(a), copy.deepcopy(a)
a[0].append(99)
print(shallow, deep)

@dataclass
class Point:
    x: int
    y: int

@dataclass(frozen=True)
class FrozenPoint:
    x: int
    y: int

try:
    {Point(1, 2): "a"}
except TypeError as e:
    print("TypeError:", e)
print({FrozenPoint(1, 2): "a"}[FrozenPoint(1, 2)])

x, y = 1000, int("1000")
print(x == y, x is y)          # equal values, different objects`
        }
      ]
    },
    {
      heading: 'Write it yourself: decorators and context managers',
      html: `
        <p>Two favourites. A <b>decorator with arguments</b> is three nested functions: the outer one takes the arguments, the middle one takes the function, the inner one replaces it. A <b>context manager</b> can be a class with <code>__enter__</code> and <code>__exit__</code>, or a generator decorated with <code>@contextmanager</code>: code before <code>yield</code> is the setup, code after it (in a <code>finally</code>) the cleanup.</p>`,
      examples: [
        {
          code: py`import functools, time
from contextlib import contextmanager

def retry(times):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError:
                    print(f"  attempt {attempt} failed")
            raise ConnectionError(f"{fn.__name__} failed {times} times")
        return wrapper
    return decorator

calls = iter([True, True, False])
@retry(times=3)
def fetch():
    """Fetch something flaky."""
    if next(calls):
        raise ConnectionError()
    return "data"
print(fetch(), fetch.__name__, fetch.__doc__)

@contextmanager
def timer(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start < 1}")

with timer("fast block"):
    sum(range(1000))`
        }
      ]
    },
    {
      heading: 'Write it yourself: generators',
      html: `
        <p>"Write <code>flatten</code>", "write your own <code>zip</code>", "read a huge file in chunks": generator questions test whether you can produce values lazily. <code>yield from</code> hands over to another iterable (including a recursive call).</p>`,
      examples: [
        {
          code: py`def flatten(items):
    for x in items:
        if isinstance(x, (list, tuple)):
            yield from flatten(x)
        else:
            yield x

def my_zip(*iterables):
    its = [iter(i) for i in iterables]
    while True:
        row = []
        for it in its:
            try:
                row.append(next(it))
            except StopIteration:      # the shortest input ran out
                return
        yield tuple(row)

print(list(flatten([1, [2, [3, (4, 5)]], 6])))
print(list(my_zip("abc", [1, 2, 3, 4])))`
        }
      ]
    }
  ],
  mistakes: [
    'Using a mutable default argument such as <code>[]</code> or <code>{}</code>.',
    'Creating lambdas in a loop and expecting each to remember its own value.',
    'Comparing values with <code>is</code> (it only works by luck for small numbers and short strings).',
    'Saying "threads make Python faster" without mentioning the GIL and CPU vs I/O work.',
    'Writing a decorator without <code>functools.wraps</code>, so the function loses its name and docstring.'
  ],
  recap: [
    'Defaults are evaluated once; closures bind late; <code>is</code> is identity.',
    'List multiplication and shallow copies share inner objects.',
    'The GIL: threads for waiting, processes for CPU work.',
    'Hashable keys need matching <code>__eq__</code> and <code>__hash__</code>.',
    'Decorators are <code>f = d(f)</code>; context managers are setup/yield/cleanup; generators yield lazily.'
  ],
  exercises: [
    {
      id: 'pi-fix',
      title: 'Fix the three gotchas',
      instructions: `<p>Each function has one classic Python bug. Fix them without changing what they are meant to do:</p>
        <ul>
          <li><code>log_event(event, log=[])</code> should return a <b>new</b> list each call unless a list is passed in.</li>
          <li><code>make_multipliers()</code> should return functions where <code>fs[i](x)</code> is <code>i * x</code>.</li>
          <li><code>remove_negatives(nums)</code> should return a list without negative numbers and must not change the list passed in.</li>
        </ul>`,
      starter: py`def log_event(event, log=[]):
    log.append(event)
    return log

def make_multipliers():
    return [lambda x: i * x for i in range(4)]

def remove_negatives(nums):
    for n in nums:
        if n < 0:
            nums.remove(n)
    return nums`,
      hint: 'log=None, then "if log is None: log = []". lambda x, i=i: i * x. return [n for n in nums if n >= 0].',
      solution: py`def log_event(event, log=None):
    if log is None:
        log = []
    log.append(event)
    return log

def make_multipliers():
    return [lambda x, i=i: i * x for i in range(4)]

def remove_negatives(nums):
    return [n for n in nums if n >= 0]`,
      tests: py`
test('fresh list each call', lambda: assert_equal((log_event("a"), log_event("b")), (["a"], ["b"])))
def passed_in():
    mine = ["x"]
    log_event("y", mine)
    assert_equal(mine, ["x", "y"])
test('uses a list you pass', passed_in)
test('multipliers', lambda: assert_equal([f(10) for f in make_multipliers()], [0, 10, 20, 30]))
test('negatives in a row', lambda: assert_equal(remove_negatives([1, -2, -3, 4, -5]), [1, 4]))
def unchanged():
    data = [3, -1, 2]
    remove_negatives(data)
    assert_equal(data, [3, -1, 2])
test('input not changed', unchanged)
`
    },
    {
      id: 'pi-cache',
      title: 'A cache decorator with a size limit',
      instructions: `<p>Write a decorator factory <code>cache(maxsize)</code> without using <code>functools.lru_cache</code> or <code>functools.cache</code>. It remembers results by positional arguments; when more than <code>maxsize</code> results are stored it forgets the <b>least recently used</b> one. The wrapped function keeps its name (use <code>functools.wraps</code>) and gets a <code>cache_info()</code> method returning <code>(hits, misses, size)</code>.</p>`,
      starter: py`import functools
from collections import OrderedDict

def cache(maxsize):
    pass`,
      hint: 'Inside the decorator: store = OrderedDict(). In the wrapper: if args in store: store.move_to_end(args); hits += 1. Otherwise compute, store, and if len(store) > maxsize: store.popitem(last=False). Use nonlocal for the counters.',
      solution: py`import functools
from collections import OrderedDict

def cache(maxsize):
    def decorator(fn):
        store = OrderedDict()
        hits = misses = 0

        @functools.wraps(fn)
        def wrapper(*args):
            nonlocal hits, misses
            if args in store:
                hits += 1
                store.move_to_end(args)
                return store[args]
            misses += 1
            result = fn(*args)
            store[args] = result
            if len(store) > maxsize:
                store.popitem(last=False)
            return result

        wrapper.cache_info = lambda: (hits, misses, len(store))
        return wrapper
    return decorator`,
      tests: py`
def lru():
    calls = []
    @cache(maxsize=2)
    def square(n):
        """Square a number."""
        calls.append(n)
        return n * n
    assert_equal([square(n) for n in [2, 3, 2, 4, 3, 2]], [4, 9, 4, 16, 9, 4])
    assert_equal(calls, [2, 3, 4, 3, 2])
    assert_equal(square.cache_info(), (1, 5, 2))
    assert_equal((square.__name__, square.__doc__), ("square", "Square a number."))
test('least recently used is forgotten', lru)
def fib_fast():
    @cache(maxsize=100)
    def fib(n):
        return n if n < 2 else fib(n - 1) + fib(n - 2)
    assert_equal(fib(80), 23416728348467685)
test('makes recursion fast', fib_fast)
test('no functools cache', lambda: assert_true("lru_cache" not in source and "functools.cache" not in source, "Build it yourself."))
`
    }
  ],
  quiz: [
    { q: 'Why is <code>def f(x, items=[])</code> a bug?', options: ['Lists are not allowed as defaults', 'The default list is created once and shared by all calls', 'It is slow', 'items cannot be changed'], answer: 1, explain: 'Defaults are evaluated when def runs.' },
    { q: 'What does <code>[f() for f in [lambda: i for i in range(3)]]</code> give?', options: ['[0, 1, 2]', '[2, 2, 2]', '[3, 3, 3]', 'An error'], answer: 1, explain: 'Each lambda looks up i when called, after the loop ended at 2.' },
    { q: 'Which threads speed up a CPU-heavy pure-Python loop in standard CPython?', options: ['More threads', 'None: the GIL lets one thread run Python bytecode at a time', 'Daemon threads', 'asyncio tasks'], answer: 1, explain: 'Use multiprocessing (or C extensions) for CPU-bound work.' },
    { q: 'Why can a list not be a dict key?', options: ['Lists are too big', 'Lists are mutable, so they are unhashable', 'Keys must be strings', 'It can, with quotes'], answer: 1, explain: 'A key\'s hash must never change.' },
    { q: 'What does <code>@functools.wraps(fn)</code> do in a decorator?', options: ['Makes it faster', 'Copies the name, docstring and other metadata of fn onto the wrapper', 'Caches results', 'Catches errors'], answer: 1, explain: 'Without it, the decorated function would be called "wrapper".' }
  ],
  project: {
    id: 'pi-project',
    title: 'Project: Your own itertools',
    instructions: `<p>A classic "write it yourself" round. Write these as <b>generators</b>, without importing <code>itertools</code>:</p>
      <ul>
        <li><code>chunked(iterable, n)</code>: lists of <code>n</code> items, the last one shorter if needed. <code>ValueError</code> if <code>n &lt; 1</code> (raised when called, not on the first <code>next</code>).</li>
        <li><code>pairwise(iterable)</code>: overlapping pairs <code>(a, b), (b, c)...</code></li>
        <li><code>group_runs(iterable, key=None)</code>: like <code>itertools.groupby</code> but yielding <code>(key, list_of_items)</code> for each run of equal keys.</li>
        <li><code>interleave(*iterables)</code>: one item from each in turn, skipping the ones that run out: <code>interleave("abc", [1, 2])</code> gives <code>a 1 b 2 c</code>.</li>
      </ul>
      <p>All of them must work on infinite iterators (the tests feed them <code>count()</code>-like generators and only take the first few items).</p>`,
    starter: py`def chunked(iterable, n):
    pass

def pairwise(iterable):
    pass

def group_runs(iterable, key=None):
    pass

def interleave(*iterables):
    pass`,
    hint: 'chunked: validate in the outer function, then return an inner generator. pairwise: it = iter(x); prev = next(it, sentinel) ... group_runs: keep current key and a list; yield when the key changes and once at the end. interleave: a list of iterators; loop, removing the ones that raise StopIteration.',
    solution: py`def chunked(iterable, n):
    if n < 1:
        raise ValueError("n must be at least 1")
    def gen():
        chunk = []
        for x in iterable:
            chunk.append(x)
            if len(chunk) == n:
                yield chunk
                chunk = []
        if chunk:
            yield chunk
    return gen()

def pairwise(iterable):
    it = iter(iterable)
    missing = object()
    prev = next(it, missing)
    if prev is missing:
        return
    for x in it:
        yield prev, x
        prev = x

def group_runs(iterable, key=None):
    key = key or (lambda x: x)
    missing = object()
    current, run = missing, []
    for x in iterable:
        k = key(x)
        if run and k != current:
            yield current, run
            run = []
        current = k
        run.append(x)
    if run:
        yield current, run

def interleave(*iterables):
    its = [iter(i) for i in iterables]
    while its:
        alive = []
        for it in its:
            try:
                yield next(it)
            except StopIteration:
                continue
            alive.append(it)
        its = alive`,
    tests: py`
import inspect
def naturals():
    n = 0
    while True:
        yield n
        n += 1
def take(n, it):
    out = []
    for x in it:
        if len(out) == n:
            break
        out.append(x)
    return out
test('chunked', lambda: assert_equal(list(chunked(range(7), 3)), [[0, 1, 2], [3, 4, 5], [6]]))
test('chunked infinite', lambda: assert_equal(take(2, chunked(naturals(), 2)), [[0, 1], [2, 3]]))
test('chunked checks n at once', lambda: assert_raises(ValueError, lambda: chunked([1], 0)))
test('pairwise', lambda: assert_equal((list(pairwise("abcd")), list(pairwise("a")), list(pairwise(""))), ([("a", "b"), ("b", "c"), ("c", "d")], [], [])))
test('pairwise infinite', lambda: assert_equal(take(2, pairwise(naturals())), [(0, 1), (1, 2)]))
test('group_runs', lambda: assert_equal(list(group_runs("aabccc")), [("a", ["a", "a"]), ("b", ["b"]), ("c", ["c", "c", "c"])]))
test('group_runs key', lambda: assert_equal(list(group_runs([1, 3, 2, 4, 5], key=lambda n: n % 2)), [(1, [1, 3]), (0, [2, 4]), (1, [5])]))
test('group_runs falsy keys', lambda: assert_equal(list(group_runs([0, 0, None, None])), [(0, [0, 0]), (None, [None, None])]))
test('interleave', lambda: assert_equal(list(interleave("abc", [1, 2], [])), ["a", 1, "b", 2, "c"]))
test('interleave infinite', lambda: assert_equal(take(5, interleave(naturals(), "xy")), [0, "x", 1, "y", 2]))
test('no itertools', lambda: assert_true("itertools" not in source, "Write them without itertools."))
test('generators', lambda: assert_true(all(inspect.isgeneratorfunction(f) for f in [pairwise, group_runs, interleave]), "Use yield."))
`
  }
});
