window.LESSONS.push({
  id: 'dunder',
  title: 'Special (Dunder) Methods',
  summary: 'Make your own classes feel built in: operators like + and ==, comparisons and sorting, len(), indexing, in, iteration, truthiness, hashing and calling objects like functions.',
  sections: [
    {
      heading: 'Python calls them for you',
      html: `
        <p>Methods with double underscores on both sides ("<b>dunder</b>" methods) are hooks that Python calls behind the scenes. You have met <code>__init__</code>, <code>__repr__</code> and <code>__str__</code>. There are many more:</p>
        <table class="tbl">
          <tr><th>You write</th><th>Python calls</th></tr>
          <tr><td><code>a + b</code>, <code>a - b</code>, <code>a * b</code></td><td><code>a.__add__(b)</code>, <code>__sub__</code>, <code>__mul__</code></td></tr>
          <tr><td><code>a == b</code>, <code>a &lt; b</code></td><td><code>__eq__</code>, <code>__lt__</code></td></tr>
          <tr><td><code>len(x)</code></td><td><code>x.__len__()</code></td></tr>
          <tr><td><code>x[i]</code>, <code>x[i] = v</code></td><td><code>__getitem__</code>, <code>__setitem__</code></td></tr>
          <tr><td><code>v in x</code></td><td><code>__contains__</code></td></tr>
          <tr><td><code>for v in x</code></td><td><code>__iter__</code></td></tr>
          <tr><td><code>bool(x)</code>, <code>if x:</code></td><td><code>__bool__</code> (or <code>__len__</code>)</td></tr>
          <tr><td><code>x(...)</code></td><td><code>__call__</code></td></tr>
        </table>`,
      examples: [
        {
          code: py`print((3).__add__(4))          # what 3 + 4 really does
print("abc".__len__(), [1, 2, 3].__getitem__(1))
print("b".__lt__("a"))`
        }
      ]
    },
    {
      heading: 'Arithmetic operators',
      html: `
        <p>Define <code>__add__</code>, <code>__mul__</code> and friends to give operators a meaning for your objects. Return a <b>new</b> object rather than changing <code>self</code>. If you cannot handle the other value, return <code>NotImplemented</code> so Python can try the other side or raise a clear <code>TypeError</code>.</p>
        <p><code>__rmul__</code> handles the reversed case, like <code>3 * v</code> where the number comes first.</p>`,
      examples: [
        {
          code: py`class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __mul__(self, k):
        return Vector(self.x * k, self.y * k)

    __rmul__ = __mul__              # so 3 * v works too

    def __abs__(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5

v = Vector(3, 4)
w = Vector(1, -1)
print(v + w, v * 2, 3 * w, abs(v))
try:
    v + 5
except TypeError as e:
    print("TypeError:", e)`
        }
      ]
    },
    {
      heading: 'Equality, ordering and hashing',
      html: `
        <p>By default <code>==</code> compares <b>identity</b> (are they the very same object?). Define <code>__eq__</code> to compare by value. Define <code>__lt__</code> to let <code>sorted()</code>, <code>min()</code> and <code>max()</code> order your objects; <code>functools.total_ordering</code> fills in <code>&lt;=</code>, <code>&gt;</code> and <code>&gt;=</code> from <code>__eq__</code> and <code>__lt__</code>.</p>
        <p>If you define <code>__eq__</code>, Python makes the object <b>unhashable</b> (it can't be a dict key or set member) unless you also define <code>__hash__</code>, which must agree with <code>__eq__</code>. Only do that for objects that do not change.</p>`,
      examples: [
        {
          code: py`from functools import total_ordering

@total_ordering
class Version:
    def __init__(self, text):
        self.parts = tuple(int(p) for p in text.split("."))

    def __repr__(self):
        return "v" + ".".join(map(str, self.parts))

    def __eq__(self, other):
        return self.parts == other.parts

    def __lt__(self, other):
        return self.parts < other.parts     # tuples compare item by item

    def __hash__(self):
        return hash(self.parts)

vs = [Version("1.10.0"), Version("1.2.5"), Version("1.2.10")]
print(sorted(vs))
print(max(vs), Version("2.0") >= Version("1.9"))
print(Version("1.2") == Version("1.2"), len({Version("1.2"), Version("1.2")}))`
        }
      ]
    },
    {
      heading: 'Containers: len, [], in and for',
      html: `
        <p>Give a class <code>__len__</code> and <code>__getitem__</code> and it starts to behave like a sequence: <code>len()</code>, indexing, slicing (if you pass slices on), and even <code>for</code> loops and <code>in</code> work. For full control over looping, define <code>__iter__</code> (Chapter 6 covers iterators in depth).</p>`,
      examples: [
        {
          code: py`class Deck:
    ranks = "A23456789TJQK"

    def __init__(self):
        self.cards = [r + s for s in "♠♥" for r in self.ranks]

    def __len__(self):
        return len(self.cards)

    def __getitem__(self, i):
        return self.cards[i]          # works for ints AND slices

    def __contains__(self, card):
        return card in self.cards

    def __bool__(self):
        return len(self.cards) > 0

d = Deck()
print(len(d), d[0], d[-1], d[:5])
print("Q♥" in d, "Q♦" in d)
print([c for c in d if c.startswith("K")])   # iteration via __getitem__
d.cards.clear()
print("empty deck is", bool(d))`
        }
      ]
    },
    {
      heading: 'Callable objects',
      html: `
        <p><code>__call__</code> lets you call an object like a function. It is handy when a "function" needs to remember settings or state.</p>`,
      examples: [
        {
          code: py`class Multiplier:
    def __init__(self, factor):
        self.factor = factor
        self.calls = 0

    def __call__(self, x):
        self.calls += 1
        return x * self.factor

triple = Multiplier(3)
print(triple(5), triple(10))
print(list(map(triple, [1, 2, 3])))
print("called", triple.calls, "times", callable(triple))`
        }
      ]
    }
  ],
  mistakes: [
    'Changing <code>self</code> inside <code>__add__</code> instead of returning a new object.',
    'Raising <code>TypeError</code> yourself instead of returning <code>NotImplemented</code>.',
    'Defining <code>__eq__</code> and then being surprised the object can\'t go in a set (add <code>__hash__</code>, for objects that never change).',
    'Making <code>__hash__</code> depend on values that can change, which breaks dicts and sets.',
    'Calling dunder methods directly (<code>x.__len__()</code>) instead of <code>len(x)</code>.'
  ],
  recap: [
    'Dunder methods hook your class into Python syntax and built-ins.',
    '<code>__add__</code>, <code>__mul__</code>, <code>__rmul__</code>: operators; return <code>NotImplemented</code> for unknown types.',
    '<code>__eq__</code>, <code>__lt__</code> + <code>@total_ordering</code>: comparisons and sorting.',
    '<code>__hash__</code> must agree with <code>__eq__</code>.',
    '<code>__len__</code>, <code>__getitem__</code>, <code>__contains__</code>, <code>__iter__</code>, <code>__bool__</code>, <code>__call__</code>.'
  ],
  exercises: [
    {
      id: 'dun-money',
      title: 'Money that adds up',
      instructions: `<p>Write <code>Money(amount, currency)</code> with:</p>
        <ul><li><code>__repr__</code> returning e.g. <code>Money(5.5, 'EUR')</code>;</li>
        <li><code>__add__</code>: adding two Money values of the <b>same</b> currency returns a new Money; different currencies raise <code>ValueError</code>; anything else returns <code>NotImplemented</code>;</li>
        <li><code>__eq__</code>: equal if amount and currency are both equal.</li></ul>`,
      starter: py`class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency`,
      hint: 'In __add__: if not isinstance(other, Money): return NotImplemented. Then check currencies.',
      solution: py`class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency

    def __repr__(self):
        return f"Money({self.amount}, {self.currency!r})"

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        if other.currency != self.currency:
            raise ValueError("currency mismatch")
        return Money(self.amount + other.amount, self.currency)

    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return (self.amount, self.currency) == (other.amount, other.currency)`,
      tests: py`
test('add', lambda: assert_equal(Money(2, "EUR") + Money(3.5, "EUR"), Money(5.5, "EUR")))
test('repr', lambda: assert_equal(repr(Money(5.5, "EUR")), "Money(5.5, 'EUR')"))
test('mismatch', lambda: assert_raises(ValueError, lambda: Money(1, "EUR") + Money(1, "USD")))
test('number gives TypeError', lambda: assert_raises(TypeError, lambda: Money(1, "EUR") + 5))
test('not equal', lambda: assert_true(Money(1, "EUR") != Money(1, "USD")))
def new_obj():
    a = Money(1, "EUR"); b = a + Money(2, "EUR")
    assert_equal(a.amount, 1, "Return a new Money; do not change self.")
test('returns a new object', new_obj)
`
    },
    {
      id: 'dun-sort',
      title: 'Sortable students',
      instructions: `<p>Make <code>Student</code> objects sortable by <b>grade, highest first</b>, and then by name A to Z for equal grades, by defining <code>__lt__</code> (and <code>__eq__</code>). Then <code>sorted(students)</code> should just work.</p>`,
      starter: py`class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade
    def __repr__(self):
        return self.name

people = [Student("Cy", 80), Student("Al", 92), Student("Bo", 80)]
print(sorted(people))`,
      hint: 'Compare tuples: (-self.grade, self.name) < (-other.grade, other.name)',
      solution: py`class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade
    def __repr__(self):
        return self.name
    def _key(self):
        return (-self.grade, self.name)
    def __lt__(self, other):
        return self._key() < other._key()
    def __eq__(self, other):
        return self._key() == other._key()

people = [Student("Cy", 80), Student("Al", 92), Student("Bo", 80)]
print(sorted(people))`,
      tests: py`
test('order', lambda: assert_equal([s.name for s in sorted([Student("Cy", 80), Student("Al", 92), Student("Bo", 80), Student("Di", 95)])], ["Di", "Al", "Bo", "Cy"]))
test('min is the best', lambda: assert_equal(min([Student("A", 50), Student("B", 99)]).name, "B"))
test('no key=', lambda: assert_true("key=" not in source, "Make the objects comparable instead of passing key=."))
`
    },
    {
      id: 'dun-container',
      title: 'A word bag',
      instructions: `<p>Write <code>WordBag(text)</code> that stores the words of the text (lower case, split on spaces). Support:</p>
        <ul><li><code>len(bag)</code>: number of words,</li><li><code>"word" in bag</code> (ignoring case),</li><li><code>bag["word"]</code>: how many times it appears (0 if never),</li><li><code>bool(bag)</code>: False when empty.</li></ul>`,
      starter: py`class WordBag:
    def __init__(self, text):
        self.words = text.lower().split()`,
      hint: '__contains__(self, w): return w.lower() in self.words. __getitem__(self, w): return self.words.count(w.lower())',
      solution: py`class WordBag:
    def __init__(self, text):
        self.words = text.lower().split()

    def __len__(self):
        return len(self.words)

    def __contains__(self, word):
        return word.lower() in self.words

    def __getitem__(self, word):
        return self.words.count(word.lower())

    def __bool__(self):
        return bool(self.words)`,
      tests: py`
bag = WordBag("The cat and the hat")
test('len', lambda: assert_equal(len(bag), 5))
test('in', lambda: assert_true("CAT" in bag and "dog" not in bag))
test('count', lambda: (assert_equal(bag["the"], 2), assert_equal(bag["zebra"], 0)))
test('truthiness', lambda: assert_true(bool(bag) and not WordBag("   ")))
`
    },
    {
      id: 'dun-call',
      title: 'A rate limiter',
      instructions: `<p>Write a callable class <code>Limiter(func, max_calls)</code>. Calling the limiter calls <code>func</code> with the same arguments and returns its result, but after <code>max_calls</code> successful calls it raises <code>RuntimeError("limit reached")</code> instead.</p>`,
      starter: py`class Limiter:
    def __init__(self, func, max_calls):
        self.func = func
        self.max_calls = max_calls`,
      hint: 'def __call__(self, *args, **kwargs): check a counter, increase it, return self.func(*args, **kwargs)',
      solution: py`class Limiter:
    def __init__(self, func, max_calls):
        self.func = func
        self.max_calls = max_calls
        self.used = 0

    def __call__(self, *args, **kwargs):
        if self.used >= self.max_calls:
            raise RuntimeError("limit reached")
        self.used += 1
        return self.func(*args, **kwargs)`,
      tests: py`
def limited():
    add = Limiter(lambda a, b=0: a + b, 2)
    assert_equal(add(1, 2), 3)
    assert_equal(add(5, b=5), 10)
    assert_raises(RuntimeError, add, 1, 1, match="limit reached")
test('two calls then stop', limited)
test('callable', lambda: assert_true(callable(Limiter(print, 1))))
`
    }
  ],
  quiz: [
    { q: 'Which method does <code>a + b</code> call?', options: ['a.add(b)', 'a.__add__(b)', 'b.__plus__(a)', 'add(a, b)'], answer: 1, explain: 'Operators map to dunder methods on the left operand first.' },
    { q: 'What should <code>__add__</code> return for a type it cannot handle?', options: ['None', 'False', 'NotImplemented', 'raise ValueError'], answer: 2, explain: 'NotImplemented lets Python try other.__radd__ and otherwise raise TypeError.' },
    { q: 'Without <code>__eq__</code>, <code>Point(1, 2) == Point(1, 2)</code> is...', options: ['True', 'False', 'an error', 'None'], answer: 1, explain: 'The default compares identity: two different objects are not equal.' },
    { q: 'What does <code>@total_ordering</code> need from you?', options: ['Nothing', '__eq__ and one of __lt__/__le__/__gt__/__ge__', 'All six methods', '__hash__'], answer: 1, explain: 'It fills in the rest of the comparisons.' },
    { q: 'Which makes <code>len(obj)</code> work?', options: ['__size__', '__len__', '__count__', '__length__'], answer: 1, explain: 'len() calls __len__.' },
    { q: 'You defined <code>__eq__</code> only. Can the objects go in a set?', options: ['Yes', 'No: they become unhashable', 'Only if they are equal', 'Only lists can'], answer: 1, explain: 'Defining __eq__ sets __hash__ to None unless you define it too.' },
    { q: 'What lets you call an object like <code>obj(5)</code>?', options: ['__init__', '__call__', '__func__', '__run__'], answer: 1, explain: '__call__ runs when the object is called.' }
  ],
  project: {
    id: 'dun-matrix',
    title: 'Project: A Matrix class',
    instructions: `<p>Write <code>Matrix(rows)</code>, where <code>rows</code> is a list of equal-length lists of numbers. Support:</p>
      <ul>
        <li><code>repr</code>: <code>Matrix([[1, 2], [3, 4]])</code>; <code>m.shape</code> attribute: <code>(rows, cols)</code>;</li>
        <li><code>m[r, c]</code> to read one number (<code>__getitem__</code> receives the tuple <code>(r, c)</code>);</li>
        <li><code>==</code> comparing contents;</li>
        <li><code>+</code> element by element (raise <code>ValueError</code> if shapes differ);</li>
        <li><code>*</code> with a number (scale; also <code>number * m</code>) or with another Matrix (matrix multiplication; raise <code>ValueError</code> if the shapes don't fit);</li>
        <li><code>transpose()</code> returning a new Matrix.</li>
      </ul>
      <p>For the product, each result cell (i, j) is row i of the left matrix "dotted" with column j of the right one: multiply the pairs and add them up.</p>`,
    starter: py`class Matrix:
    def __init__(self, rows):
        self.rows = [list(r) for r in rows]`,
    hint: 'Product cell (i, j) = sum(self.rows[i][k] * other.rows[k][j] for k in range(cols of self)). Transpose: [list(col) for col in zip(*self.rows)].',
    solution: py`class Matrix:
    def __init__(self, rows):
        self.rows = [list(r) for r in rows]
        self.shape = (len(self.rows), len(self.rows[0]) if self.rows else 0)

    def __repr__(self):
        return f"Matrix({self.rows})"

    def __getitem__(self, pos):
        r, c = pos
        return self.rows[r][c]

    def __eq__(self, other):
        return isinstance(other, Matrix) and self.rows == other.rows

    def __add__(self, other):
        if not isinstance(other, Matrix):
            return NotImplemented
        if self.shape != other.shape:
            raise ValueError("shapes differ")
        return Matrix([[a + b for a, b in zip(r1, r2)] for r1, r2 in zip(self.rows, other.rows)])

    def __mul__(self, other):
        if isinstance(other, (int, float)):
            return Matrix([[x * other for x in r] for r in self.rows])
        if isinstance(other, Matrix):
            n, m = self.shape
            m2, p = other.shape
            if m != m2:
                raise ValueError("shapes do not fit")
            return Matrix([[sum(self.rows[i][k] * other.rows[k][j] for k in range(m)) for j in range(p)] for i in range(n)])
        return NotImplemented

    def __rmul__(self, other):
        if isinstance(other, (int, float)):
            return self * other
        return NotImplemented

    def transpose(self):
        return Matrix([list(col) for col in zip(*self.rows)])`,
    tests: py`
A = Matrix([[1, 2], [3, 4]])
B = Matrix([[5, 6], [7, 8]])
test('repr and shape', lambda: (assert_equal(repr(A), "Matrix([[1, 2], [3, 4]])"), assert_equal(Matrix([[1, 2, 3]]).shape, (1, 3))))
test('indexing', lambda: assert_equal(A[1, 0], 3))
test('add', lambda: assert_equal(A + B, Matrix([[6, 8], [10, 12]])))
test('scale both ways', lambda: (assert_equal(A * 2, Matrix([[2, 4], [6, 8]])), assert_equal(3 * A, Matrix([[3, 6], [9, 12]]))))
test('matrix product', lambda: assert_equal(A * B, Matrix([[19, 22], [43, 50]])))
test('non-square product', lambda: assert_equal(Matrix([[1, 2, 3]]) * Matrix([[1], [2], [3]]), Matrix([[14]])))
test('bad shapes', lambda: (assert_raises(ValueError, lambda: A + Matrix([[1, 2]])), assert_raises(ValueError, lambda: Matrix([[1, 2, 3]]) * A)))
test('transpose', lambda: assert_equal(Matrix([[1, 2, 3], [4, 5, 6]]).transpose(), Matrix([[1, 4], [2, 5], [3, 6]])))
`,
    stretch: ['Add <code>__matmul__</code> so <code>A @ B</code> works like NumPy.', 'Add an <code>identity(n)</code> class method (next lesson!).']
  }
});
