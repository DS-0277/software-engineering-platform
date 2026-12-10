window.LESSONS.push({
  id: 'typing',
  title: 'Type Hints',
  summary: 'Annotate your code with types: basic hints, collections, Optional and unions, Callable, TypedDict, generics with TypeVar and the new [T] syntax, and how type checkers use them.',
  sections: [
    {
      heading: 'Why add types?',
      html: `
        <p>Python is <b>dynamically typed</b>: a variable can hold anything, and Python only finds a type mistake when that line runs. <b>Type hints</b> let you write down what types you expect. Python itself <b>ignores</b> them at run time, but they help in three big ways:</p>
        <ul>
          <li>Editors autocomplete and warn as you type.</li>
          <li>Type checkers like <b>mypy</b> or <b>pyright</b> find bugs <b>before</b> you run the code.</li>
          <li>They document the code: <code>def send(to: str, retries: int = 3) -&gt; bool</code> explains itself.</li>
        </ul>`,
      examples: [
        {
          code: py`def area(width: float, height: float) -> float:
    return width * height

name: str = "Ada"
count: int = 0

print(area(3, 4))
print(area.__annotations__)
print(area("ab", 3))     # runs anyway! hints are not enforced at run time`
        }
      ],
      tip: 'A type checker would flag <code>area("ab", 3)</code> immediately. On your own computer: <code>pip install mypy</code>, then <code>mypy your_file.py</code>.'
    },
    {
      heading: 'Collections, Optional and unions',
      html: `
        <table class="tbl">
          <tr><th>Hint</th><th>Means</th></tr>
          <tr><td><code>list[int]</code></td><td>a list of ints</td></tr>
          <tr><td><code>dict[str, float]</code></td><td>str keys, float values</td></tr>
          <tr><td><code>tuple[int, str]</code> / <code>tuple[int, ...]</code></td><td>exactly (int, str) / any number of ints</td></tr>
          <tr><td><code>set[str]</code></td><td>a set of strings</td></tr>
          <tr><td><code>int | str</code></td><td>either an int or a str (a <b>union</b>)</td></tr>
          <tr><td><code>str | None</code></td><td>a str, or None (also written <code>Optional[str]</code>)</td></tr>
          <tr><td><code>Any</code></td><td>anything; switches checking off</td></tr>
        </table>`,
      examples: [
        {
          code: py`def average(scores: list[float]) -> float | None:
    if not scores:
        return None
    return sum(scores) / len(scores)

def find_user(users: dict[int, str], user_id: int) -> str | None:
    return users.get(user_id)

def parse_point(text: str) -> tuple[int, int]:
    x, y = text.split(",")
    return int(x), int(y)

print(average([90, 85.5]), average([]))
print(find_user({1: "ada"}, 2))
print(parse_point("3,4"))`
        }
      ]
    },
    {
      heading: 'Callable, TypedDict and Literal',
      html: `
        <ul>
          <li><code>Callable[[int, int], int]</code>: a function taking two ints and returning an int (from <code>collections.abc</code>).</li>
          <li><code>TypedDict</code>: a dict with known keys and value types, perfect for JSON-like data.</li>
          <li><code>Literal["r", "w"]</code>: only these exact values are allowed.</li>
          <li><code>type Alias = ...</code> (Python 3.12+): give a long type a short name.</li>
        </ul>`,
      examples: [
        {
          code: py`from collections.abc import Callable
from typing import TypedDict, Literal

def apply_twice(f: Callable[[int], int], x: int) -> int:
    return f(f(x))

class Movie(TypedDict):
    title: str
    year: int
    rating: float

def describe(m: Movie) -> str:
    return f"{m['title']} ({m['year']}): {m['rating']}/10"

Mode = Literal["fast", "careful"]
type Matrix = list[list[float]]

def solve(grid: Matrix, mode: Mode = "careful") -> str:
    return f"solving {len(grid)}x{len(grid[0])} grid, {mode} mode"

print(apply_twice(lambda n: n * 3, 2))
print(describe({"title": "Arrival", "year": 2016, "rating": 7.9}))
print(solve([[1.0, 2.0], [3.0, 4.0]]))`
        }
      ]
    },
    {
      heading: 'Generics: TypeVar and [T]',
      html: `
        <p>Some functions work with <b>any</b> type but keep it consistent: <code>first(items)</code> returns whatever type the list holds. A <b>type variable</b> expresses that. Since Python 3.12 you can write it right in the definition: <code>def first[T](items: list[T]) -&gt; T</code>. Classes can be generic too.</p>`,
      examples: [
        {
          code: py`def first[T](items: list[T]) -> T:
    return items[0]

def pair_up[K, V](keys: list[K], values: list[V]) -> dict[K, V]:
    return dict(zip(keys, values))

class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

    def __len__(self) -> int:
        return len(self._items)

print(first(["a", "b"]), first([10, 20]))
print(pair_up(["x", "y"], [1.5, 2.5]))
s: Stack[int] = Stack()
s.push(1); s.push(2)
print(s.pop(), len(s))`
        }
      ]
    },
    {
      heading: 'Checking types at run time',
      html: `
        <p>Hints are not checked when the code runs. When you <b>do</b> need run-time checks (for example on data from users or APIs), check explicitly with <code>isinstance</code>, or use a validation library such as <b>pydantic</b> on your own computer. You can also read hints at run time with <code>typing.get_type_hints</code> and build your own simple checker, which is a good exercise in how it all fits together.</p>`,
      examples: [
        {
          code: py`from typing import get_type_hints
import functools

def checked(func):
    hints = get_type_hints(func)
    @functools.wraps(func)
    def wrapper(*args):
        for (name, expected), value in zip(hints.items(), args):
            if name != "return" and not isinstance(value, expected):
                raise TypeError(f"{name} should be {expected.__name__}, got {type(value).__name__}")
        return func(*args)
    return wrapper

@checked
def repeat(text: str, times: int) -> str:
    return text * times

print(repeat("ab", 3))
try:
    repeat("ab", "3")
except TypeError as e:
    print("TypeError:", e)`
        }
      ]
    }
  ],
  mistakes: [
    'Believing type hints are enforced when the program runs. They are not.',
    'Writing <code>list</code> when you mean <code>list[str]</code>, which tells the checker much less.',
    'Forgetting <code>| None</code> when a function can return None, so callers do not check for it.',
    'Overusing <code>Any</code>, which turns checking off.',
    'Writing old-style <code>List[int]</code> from <code>typing</code>; since Python 3.9 just use <code>list[int]</code>.'
  ],
  recap: [
    'Hints: <code>x: int</code>, <code>def f(a: str) -&gt; bool</code>. Ignored at run time, used by tools.',
    'Collections: <code>list[int]</code>, <code>dict[str, float]</code>, <code>tuple[int, str]</code>.',
    'Unions and optional: <code>int | str</code>, <code>str | None</code>.',
    '<code>Callable</code>, <code>TypedDict</code>, <code>Literal</code>, <code>type Alias = ...</code>.',
    'Generics: <code>def first[T](items: list[T]) -&gt; T</code>, <code>class Stack[T]</code>.'
  ],
  exercises: [
    {
      id: 'type-annotate',
      title: 'Annotate a function',
      instructions: `<p>Add type hints to <code>word_lengths</code>: it takes a list of strings and returns a dict of string to int. Do not change what it does.</p>`,
      starter: py`def word_lengths(words):
    return {w: len(w) for w in words}`,
      hint: 'def word_lengths(words: list[str]) -> dict[str, int]:',
      solution: py`def word_lengths(words: list[str]) -> dict[str, int]:
    return {w: len(w) for w in words}`,
      tests: py`
test('still works', lambda: assert_equal(word_lengths(["hi", "abc"]), {"hi": 2, "abc": 3}))
test('parameter hint', lambda: assert_equal(word_lengths.__annotations__.get("words"), list[str]))
test('return hint', lambda: assert_equal(word_lengths.__annotations__.get("return"), dict[str, int]))
`
    },
    {
      id: 'type-optional',
      title: 'Optional results',
      instructions: `<p>Write <code>find_price(menu: dict[str, float], item: str) -&gt; float | None</code> that returns the price or <code>None</code>, and <code>total(menu, items: list[str]) -&gt; float</code> that adds up the prices, treating unknown items as 0. Include the hints shown.</p>`,
      starter: py`def find_price(menu, item):
    pass

def total(menu, items):
    pass`,
      hint: 'In total: price = find_price(menu, item); if price is not None: add it.',
      solution: py`def find_price(menu: dict[str, float], item: str) -> float | None:
    return menu.get(item)

def total(menu: dict[str, float], items: list[str]) -> float:
    result = 0.0
    for item in items:
        price = find_price(menu, item)
        if price is not None:
            result += price
    return result`,
      tests: py`
menu = {"tea": 2.5, "cake": 3.0}
test('found', lambda: assert_equal(find_price(menu, "tea"), 2.5))
test('missing', lambda: assert_equal(find_price(menu, "pie"), None))
test('total', lambda: assert_equal(total(menu, ["tea", "pie", "cake", "tea"]), 8.0))
test('return hint', lambda: assert_equal(find_price.__annotations__.get("return"), float | None))
`
    },
    {
      id: 'type-typeddict',
      title: 'A TypedDict',
      instructions: `<p>Define a <code>TypedDict</code> called <code>Product</code> with <code>name: str</code>, <code>price: float</code> and <code>tags: list[str]</code>. Then write <code>cheapest(products: list[Product]) -&gt; str</code> returning the name of the cheapest product.</p>`,
      starter: py`from typing import TypedDict

def cheapest(products):
    pass`,
      hint: 'class Product(TypedDict): name: str ... ; return min(products, key=lambda p: p["price"])["name"]',
      solution: py`from typing import TypedDict

class Product(TypedDict):
    name: str
    price: float
    tags: list[str]

def cheapest(products: list[Product]) -> str:
    return min(products, key=lambda p: p["price"])["name"]`,
      tests: py`
test('cheapest', lambda: assert_equal(cheapest([{"name": "a", "price": 3.0, "tags": []}, {"name": "b", "price": 1.0, "tags": ["sale"]}]), "b"))
test('Product keys', lambda: assert_equal(Product.__annotations__, {"name": str, "price": float, "tags": list[str]}))
`
    },
    {
      id: 'type-generic',
      title: 'A generic function',
      instructions: `<p>Write a generic function <code>last_or[T](items: list[T], default: T) -&gt; T</code> that returns the last item, or <code>default</code> if the list is empty. Use the Python 3.12 <code>[T]</code> syntax.</p>`,
      starter: py`def last_or(items, default):
    pass`,
      hint: 'def last_or[T](items: list[T], default: T) -> T: return items[-1] if items else default',
      solution: py`def last_or[T](items: list[T], default: T) -> T:
    return items[-1] if items else default`,
      tests: py`
test('last', lambda: assert_equal(last_or([1, 2, 3], 0), 3))
test('default', lambda: assert_equal(last_or([], "none"), "none"))
test('is generic', lambda: assert_true(len(getattr(last_or, "__type_params__", ())) == 1, "Use def last_or[T](...)."))
`
    }
  ],
  quiz: [
    { q: 'What happens when you call <code>def f(x: int)</code> with a string?', options: ['TypeError', 'It runs; hints are not enforced at run time', 'SyntaxError', 'The string is converted'], answer: 1, explain: 'Type checkers catch it, Python itself does not.' },
    { q: 'How do you hint "a str or None"?', options: ['str?', 'str | None', 'str or None', 'Maybe[str]'], answer: 1, explain: 'Optional[str] means the same thing.' },
    { q: 'What does <code>dict[str, list[int]]</code> describe?', options: ['A list of dicts', 'str keys with lists of ints as values', 'int keys', 'A string'], answer: 1, explain: 'Key type first, then value type.' },
    { q: 'What tool checks type hints before running?', options: ['pip', 'mypy', 'venv', 'pytest'], answer: 1, explain: 'mypy and pyright are popular type checkers.' },
    { q: 'What does <code>def first[T](items: list[T]) -&gt; T</code> promise?', options: ['It returns an int', 'It returns the same type the list holds', 'It returns a list', 'Nothing'], answer: 1, explain: 'T links the input and output types.' },
    { q: 'What is <code>TypedDict</code> for?', options: ['Faster dicts', 'Describing dicts with known keys and value types', 'Sorting dicts', 'Freezing dicts'], answer: 1, explain: 'Great for JSON-shaped data.' }
  ],
  project: {
    id: 'type-validator',
    title: 'Project: A tiny data validator',
    instructions: `<p>Build a validator that checks dicts (such as parsed JSON) against a dataclass's type hints, like a mini pydantic.</p>
      <p>Write <code>validate(cls, data)</code> that returns an instance of the dataclass <code>cls</code> built from <code>data</code>, or raises <code>ValueError</code> listing <b>all</b> problems, joined with <code>"; "</code>:</p>
      <ul>
        <li><code>"missing: NAME"</code> for each field without a value (fields with defaults may be left out),</li>
        <li><code>"NAME: expected TYPE, got TYPE"</code> for simple types (<code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>); an <code>int</code> is accepted for a <code>float</code> field, but a <code>bool</code> is never accepted for an <code>int</code> field,</li>
        <li>for <code>list[X]</code> fields: <code>"NAME: expected list"</code> if it is not a list, or <code>"NAME[i]: expected X, got TYPE"</code> for a bad item.</li>
        <li><code>"unknown: NAME"</code> for keys that are not fields.</li>
      </ul>
      <p>Use <code>dataclasses.fields(cls)</code>, <code>typing.get_type_hints(cls)</code>, <code>typing.get_origin</code> and <code>typing.get_args</code>. Check fields in their declared order, then unknown keys in the data's order.</p>`,
    starter: py`from dataclasses import dataclass, fields, MISSING
from typing import get_type_hints, get_origin, get_args

@dataclass
class User:
    name: str
    age: int
    score: float = 0.0
    tags: list[str] | None = None

def validate(cls, data):
    pass`,
    hint: 'Write a helper ok(value, t): if t is float: isinstance(value, (int, float)) and not bool; if t is int: isinstance(value, int) and not isinstance(value, bool). For tags the hint is list[str] | None: get_args gives (list[str], NoneType); handle None first, then the list part.',
    solution: py`from dataclasses import dataclass, fields, MISSING
from typing import get_type_hints, get_origin, get_args
import types

@dataclass
class User:
    name: str
    age: int
    score: float = 0.0
    tags: list[str] | None = None

def _ok(value, t):
    if t is float:
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if t is int:
        return isinstance(value, int) and not isinstance(value, bool)
    return isinstance(value, t)

def _check(name, value, t, problems):
    if get_origin(t) in (types.UnionType,):
        options = get_args(t)
        if value is None and type(None) in options:
            return
        t = next(o for o in options if o is not type(None))
    if get_origin(t) is list:
        (item_t,) = get_args(t)
        if not isinstance(value, list):
            problems.append(f"{name}: expected list")
            return
        for i, item in enumerate(value):
            if not _ok(item, item_t):
                problems.append(f"{name}[{i}]: expected {item_t.__name__}, got {type(item).__name__}")
        return
    if not _ok(value, t):
        problems.append(f"{name}: expected {t.__name__}, got {type(value).__name__}")

def validate(cls, data):
    hints = get_type_hints(cls)
    problems = []
    names = []
    for f in fields(cls):
        names.append(f.name)
        if f.name not in data:
            if f.default is MISSING and f.default_factory is MISSING:
                problems.append(f"missing: {f.name}")
            continue
        _check(f.name, data[f.name], hints[f.name], problems)
    for key in data:
        if key not in names:
            problems.append(f"unknown: {key}")
    if problems:
        raise ValueError("; ".join(problems))
    return cls(**data)`,
    tests: py`
test('valid', lambda: assert_equal(validate(User, {"name": "Ada", "age": 36, "score": 9}), User("Ada", 36, 9)))
test('tags ok', lambda: assert_equal(validate(User, {"name": "A", "age": 1, "tags": ["x"]}).tags, ["x"]))
test('missing', lambda: assert_raises(ValueError, validate, User, {"name": "A"}, match="missing: age"))
test('bool is not int', lambda: assert_raises(ValueError, validate, User, {"name": "A", "age": True}, match="age: expected int, got bool"))
def many():
    try:
        validate(User, {"age": "3", "tags": ["a", 2], "extra": 1})
    except ValueError as e:
        assert_equal(str(e), "missing: name; age: expected int, got str; tags[1]: expected str, got int; unknown: extra")
    else:
        assert_true(False, "should raise")
test('all problems listed', many)
test('not a list', lambda: assert_raises(ValueError, validate, User, {"name": "A", "age": 1, "tags": "x"}, match="tags: expected list"))
`,
    stretch: ['Support nested dataclasses as field types.', 'Turn it into a decorator <code>@validated</code> that adds a <code>from_dict</code> class method.']
  }
});
