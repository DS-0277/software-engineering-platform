window.LESSONS.push({
  id: 'testing',
  title: 'Testing Your Code',
  summary: 'Prove your code works and keeps working: assert, unittest test cases, setUp, testing exceptions, doctest, pytest style, test-driven development, and replacing slow parts with mocks.',
  sections: [
    {
      heading: 'Why automated tests?',
      html: `
        <p>Every exercise in this course is checked by <b>automated tests</b>: small pieces of code that call yours and compare the result with what is expected. Professional code works the same way. Tests:</p>
        <ul>
          <li>catch bugs the moment you introduce them,</li>
          <li>let you change and improve code without fear ("refactoring"),</li>
          <li>document how the code is supposed to behave.</li>
        </ul>
        <p>The simplest test is an <code>assert</code> statement: it does nothing if the condition is true and raises <code>AssertionError</code> if it is false.</p>`,
      examples: [
        {
          code: py`def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)

assert is_leap(2024)
assert not is_leap(2023)
assert not is_leap(1900), "1900 is divisible by 100 but not 400"
assert is_leap(2000)
print("all checks passed")

assert is_leap(2100), "this one is wrong on purpose"`,
          expectError: true
        }
      ],
      tip: 'Do not use <code>assert</code> to validate user input in real programs: Python can be run with assertions switched off (<code>python -O</code>). Use it in tests and for "this can never happen" checks.'
    },
    {
      heading: 'unittest',
      html: `
        <p>The standard library's <code>unittest</code> organises tests into classes that inherit from <code>unittest.TestCase</code>. Each method whose name starts with <code>test_</code> is one test. Use the assert methods (<code>assertEqual</code>, <code>assertTrue</code>, <code>assertIn</code>, <code>assertAlmostEqual</code>, <code>assertRaises</code> ...): they give much clearer failure messages than a bare assert.</p>
        <p>On your computer you run tests with <code>python -m unittest</code>. Here we run them with a small helper.</p>`,
      examples: [
        {
          code: py`import unittest, sys

def slugify(title):
    return "-".join(title.lower().split())

class TestSlugify(unittest.TestCase):
    def test_simple(self):
        self.assertEqual(slugify("Hello World"), "hello-world")

    def test_extra_spaces(self):
        self.assertEqual(slugify("  Many   spaces "), "many-spaces")

    def test_punctuation(self):
        self.assertEqual(slugify("Hi, there!"), "hi-there")   # this one fails

def run(case):
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(case)
    return unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)

result = run(TestSlugify)
print("passed:", result.wasSuccessful())`
        }
      ]
    },
    {
      heading: 'setUp, exceptions and subTest',
      html: `
        <ul>
          <li><code>setUp()</code> runs before <b>each</b> test, giving every test a fresh starting point (<code>tearDown()</code> runs after).</li>
          <li><code>with self.assertRaises(ErrorType):</code> checks that code raises.</li>
          <li><code>with self.subTest(x=...):</code> runs many similar checks and reports each failure separately.</li>
        </ul>`,
      examples: [
        {
          code: py`import unittest, sys

class Stack:
    def __init__(self): self.items = []
    def push(self, x): self.items.append(x)
    def pop(self):
        if not self.items:
            raise IndexError("pop from empty stack")
        return self.items.pop()

class TestStack(unittest.TestCase):
    def setUp(self):
        self.s = Stack()             # a fresh stack for every test

    def test_push_pop(self):
        self.s.push(1); self.s.push(2)
        self.assertEqual(self.s.pop(), 2)

    def test_empty_pop_raises(self):
        with self.assertRaises(IndexError):
            self.s.pop()

    def test_many(self):
        for n in [0, 5, -3, "x"]:
            with self.subTest(n=n):
                self.s.push(n)
                self.assertEqual(self.s.pop(), n)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestStack)
unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)`
        }
      ]
    },
    {
      heading: 'doctest and pytest',
      html: `
        <p><b>doctest</b> runs examples written in docstrings, so your documentation can never go stale.</p>
        <p><b>pytest</b> is the most popular third-party test tool (<code>pip install pytest</code>). Tests are plain functions using plain <code>assert</code>; pytest finds files named <code>test_*.py</code>, runs every <code>test_*</code> function, and shows detailed failure reports. Fixtures and <code>@pytest.mark.parametrize</code> remove repetition.</p>`,
      examples: [
        {
          code: py`import doctest

def average(nums):
    """Return the mean of a list of numbers.

    >>> average([2, 4, 6])
    4.0
    >>> average([5])
    5.0
    >>> average([])
    Traceback (most recent call last):
    ...
    ValueError: average of empty list
    """
    if not nums:
        raise ValueError("average of empty list")
    return sum(nums) / len(nums)

print(doctest.testmod(verbose=False))`
        },
        {
          caption: 'What a pytest file looks like (run with "pytest" on your computer).',
          noRun: true,
          code: py`# test_prices.py
import pytest
from prices import apply_discount

def test_ten_percent():
    assert apply_discount(100, 10) == 90

@pytest.mark.parametrize("price, pct, expected", [
    (50, 0, 50),
    (80, 25, 60),
    (19.99, 100, 0),
])
def test_many(price, pct, expected):
    assert apply_discount(price, pct) == pytest.approx(expected)

def test_negative_rejected():
    with pytest.raises(ValueError):
        apply_discount(10, -5)`
        }
      ]
    },
    {
      heading: 'Mocks: test without the slow parts',
      html: `
        <p>Code that sends emails, calls web APIs or reads the clock is hard to test. <code>unittest.mock</code> lets you swap such parts for <b>fakes</b> that record how they were called and return whatever you choose. <code>patch</code> replaces something temporarily.</p>`,
      examples: [
        {
          code: py`from unittest.mock import Mock, patch
import random

def notify_overdue(books, send):
    late = [b for b in books if b["days"] > 14]
    for b in late:
        send(b["borrower"], f"'{b['title']}' is {b['days'] - 14} days overdue")
    return len(late)

fake_send = Mock()
count = notify_overdue([
    {"title": "Dune", "borrower": "ada@x.com", "days": 20},
    {"title": "Emma", "borrower": "bo@x.com", "days": 3},
], fake_send)
print(count, fake_send.call_count)
print(fake_send.call_args)
fake_send.assert_called_once_with("ada@x.com", "'Dune' is 6 days overdue")

def roll_dice():
    return random.randint(1, 6) + random.randint(1, 6)

with patch("random.randint", return_value=6):
    print("double six:", roll_dice())`
        }
      ],
      tip: '<b>Test-driven development</b> (TDD): write a failing test first, write just enough code to pass it, then tidy up. Repeat. It keeps code simple and every feature tested. The exercises in this course are TDD in miniature!'
    }
  ],
  mistakes: [
    'Only testing the "happy path". Test empty inputs, edge values and error cases too.',
    'Tests that depend on each other or on the order they run in; use <code>setUp</code> for a fresh state.',
    'Forgetting the <code>test_</code> prefix, so the test silently never runs.',
    'Comparing floats with <code>==</code>; use <code>assertAlmostEqual</code> or <code>pytest.approx</code>.',
    'Calling real external services (email, payments) from tests instead of mocking them.'
  ],
  recap: [
    '<code>assert condition, "message"</code> for quick checks.',
    '<code>unittest.TestCase</code>: <code>test_*</code> methods, <code>assertEqual</code>, <code>assertRaises</code>, <code>setUp</code>, <code>subTest</code>.',
    '<code>doctest</code> runs examples in docstrings.',
    'pytest: plain functions, plain asserts, parametrize and fixtures.',
    '<code>unittest.mock</code>: <code>Mock</code> and <code>patch</code> replace slow or risky parts.'
  ],
  exercises: [
    {
      id: 'test-asserts',
      title: 'Write the asserts',
      instructions: `<p>The function <code>clamp(x, low, high)</code> is correct. Below it, write <b>at least 4</b> <code>assert</code> statements that test it: a value inside the range, one below, one above, and one exactly on a boundary. Then print <code>"clamp ok"</code>.</p>`,
      starter: py`def clamp(x, low, high):
    return max(low, min(x, high))

# write your asserts here
`,
      hint: 'assert clamp(5, 0, 10) == 5, and so on.',
      solution: py`def clamp(x, low, high):
    return max(low, min(x, high))

assert clamp(5, 0, 10) == 5
assert clamp(-3, 0, 10) == 0
assert clamp(42, 0, 10) == 10
assert clamp(10, 0, 10) == 10
print("clamp ok")`,
      tests: py`
test('at least 4 asserts', lambda: assert_true(source.count("assert ") >= 4, "Write at least 4 assert statements."))
test('prints clamp ok', lambda: assert_equal(output(), ["clamp ok"]))
`
    },
    {
      id: 'test-unittest',
      title: 'A TestCase',
      instructions: `<p>Write a <code>unittest.TestCase</code> called <code>TestWordCount</code> for the given <code>word_count</code> function, with <b>three</b> test methods: a normal sentence, an empty string (0), and extra spaces. Then run it with the given lines. All tests should pass.</p>`,
      starter: py`import unittest, sys

def word_count(text):
    return len(text.split())

# write TestWordCount here

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestWordCount)
result = unittest.TextTestRunner(stream=sys.stdout).run(suite)`,
      hint: 'class TestWordCount(unittest.TestCase): def test_sentence(self): self.assertEqual(word_count("a b c"), 3) ...',
      solution: py`import unittest, sys

def word_count(text):
    return len(text.split())

class TestWordCount(unittest.TestCase):
    def test_sentence(self):
        self.assertEqual(word_count("the quick brown fox"), 4)

    def test_empty(self):
        self.assertEqual(word_count(""), 0)

    def test_extra_spaces(self):
        self.assertEqual(word_count("  hello   world  "), 2)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestWordCount)
result = unittest.TextTestRunner(stream=sys.stdout).run(suite)`,
      tests: py`
test('three tests ran', lambda: assert_equal(result.testsRun, 3))
test('all passed', lambda: assert_true(result.wasSuccessful()))
test('is a TestCase', lambda: assert_true(issubclass(TestWordCount, unittest.TestCase)))
`
    },
    {
      id: 'test-find-bug',
      title: 'Let the tests find the bug',
      instructions: `<p>The tests for <code>median</code> are already written and one of them fails. Run the code, read the failure, and <b>fix the function</b> (not the tests) so every test passes.</p>`,
      starter: py`import unittest, sys

def median(nums):
    nums = sorted(nums)
    mid = len(nums) // 2
    return nums[mid]

class TestMedian(unittest.TestCase):
    def test_odd(self):
        self.assertEqual(median([3, 1, 2]), 2)
    def test_even(self):
        self.assertEqual(median([4, 1, 3, 2]), 2.5)
    def test_one(self):
        self.assertEqual(median([7]), 7)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestMedian)
result = unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)`,
      hint: 'For an even count, average the two middle values: (nums[mid - 1] + nums[mid]) / 2.',
      solution: py`import unittest, sys

def median(nums):
    nums = sorted(nums)
    mid = len(nums) // 2
    if len(nums) % 2 == 0:
        return (nums[mid - 1] + nums[mid]) / 2
    return nums[mid]

class TestMedian(unittest.TestCase):
    def test_odd(self):
        self.assertEqual(median([3, 1, 2]), 2)
    def test_even(self):
        self.assertEqual(median([4, 1, 3, 2]), 2.5)
    def test_one(self):
        self.assertEqual(median([7]), 7)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestMedian)
result = unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)`,
      tests: py`
test('all unit tests pass', lambda: assert_true(result.wasSuccessful() and result.testsRun == 3, "Fix median so all 3 tests pass."))
test('median even', lambda: assert_equal(median([10, 20]), 15))
`
    },
    {
      id: 'test-mock',
      title: 'Mock the weather',
      instructions: `<p><code>advice(get_temp)</code> calls <code>get_temp()</code> (in real life, a slow weather API) and returns <code>"coat"</code> below 10, <code>"jumper"</code> below 20, otherwise <code>"t-shirt"</code>. Write it, then write <code>check_advice()</code> that uses <code>unittest.mock.Mock(return_value=...)</code> to test all three answers, and returns <code>True</code> when they are right.</p>`,
      starter: py`from unittest.mock import Mock

def advice(get_temp):
    pass

def check_advice():
    pass

print(check_advice())`,
      hint: 'assert advice(Mock(return_value=5)) == "coat", and so on, then return True.',
      solution: py`from unittest.mock import Mock

def advice(get_temp):
    t = get_temp()
    if t < 10:
        return "coat"
    if t < 20:
        return "jumper"
    return "t-shirt"

def check_advice():
    assert advice(Mock(return_value=5)) == "coat"
    assert advice(Mock(return_value=15)) == "jumper"
    assert advice(Mock(return_value=25)) == "t-shirt"
    fake = Mock(return_value=10)
    advice(fake)
    fake.assert_called_once()
    return True

print(check_advice())`,
      tests: py`
test('advice', lambda: (assert_equal(advice(lambda: -2), "coat"), assert_equal(advice(lambda: 19.5), "jumper"), assert_equal(advice(lambda: 20), "t-shirt")))
test('check_advice', lambda: assert_equal(check_advice(), True))
test('uses Mock', lambda: assert_true(calls("Mock"), "Use Mock(return_value=...)."))
`
    }
  ],
  quiz: [
    { q: 'What does <code>assert x &gt; 0</code> do when x is -1?', options: ['Nothing', 'Raises AssertionError', 'Returns False', 'Prints a warning'], answer: 1, explain: 'A failing assert raises AssertionError.' },
    { q: 'Which methods does unittest run as tests?', options: ['All methods', 'Methods whose names start with test', 'Only setUp', 'Methods with @test'], answer: 1, explain: 'test_ prefix, inside a TestCase subclass.' },
    { q: 'When does <code>setUp</code> run?', options: ['Once for the whole class', 'Before each test method', 'After all tests', 'Never'], answer: 1, explain: 'Each test gets a fresh start.' },
    { q: 'How do you check that code raises ValueError in unittest?', options: ['self.assertEqual(ValueError)', 'with self.assertRaises(ValueError):', 'try/except only', 'self.raises()'], answer: 1, explain: 'assertRaises as a context manager.' },
    { q: 'What is a mock?', options: ['A failing test', 'A fake object that stands in for a real dependency', 'A test runner', 'A type hint'], answer: 1, explain: 'Mocks record calls and return chosen values.' },
    { q: 'In TDD, what do you write first?', options: ['The code', 'A failing test', 'The documentation', 'The mocks'], answer: 1, explain: 'Red, green, refactor.' }
  ],
  project: {
    id: 'test-bank',
    title: 'Project: Test a shopping basket',
    instructions: `<p>This time you write the <b>code and the tests</b>.</p>
      <ol>
        <li>Write <code>Basket</code> with <code>add(name, price, qty=1)</code> (raise <code>ValueError</code> if price &lt; 0 or qty &lt; 1), <code>total()</code>, and <code>apply_code(code)</code> where <code>"SAVE10"</code> takes 10% off the total and <code>"FREESHIP"</code> removes a shipping fee of 4.99 that applies to totals under 50. Unknown codes raise <code>KeyError</code>. Totals are rounded to 2 places, and shipping is added inside <code>total()</code>.</li>
        <li>Write a <code>unittest.TestCase</code> called <code>TestBasket</code> with <b>at least 6</b> tests, including at least one <code>assertRaises</code> and a <code>setUp</code>.</li>
        <li>Run it with the lines in the starter: every test must pass.</li>
      </ol>
      <p>Rules for <code>total()</code>: items sum, then the SAVE10 discount if applied, then shipping (4.99) if that amount is under 50 and FREESHIP was not applied.</p>`,
    starter: py`import unittest, sys

class Basket:
    pass

class TestBasket(unittest.TestCase):
    pass

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestBasket)
result = unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)`,
    hint: 'Keep self.items = [] and self.codes = set(). total: subtotal = sum(p * q); if "SAVE10" in codes: subtotal *= 0.9; if subtotal < 50 and "FREESHIP" not in codes: subtotal += 4.99.',
    solution: py`import unittest, sys

class Basket:
    SHIPPING = 4.99
    CODES = {"SAVE10", "FREESHIP"}

    def __init__(self):
        self.items = []
        self.codes = set()

    def add(self, name, price, qty=1):
        if price < 0 or qty < 1:
            raise ValueError("bad price or quantity")
        self.items.append((name, price, qty))

    def apply_code(self, code):
        if code not in self.CODES:
            raise KeyError(code)
        self.codes.add(code)

    def total(self):
        subtotal = sum(p * q for _, p, q in self.items)
        if "SAVE10" in self.codes:
            subtotal *= 0.9
        if subtotal < 50 and "FREESHIP" not in self.codes:
            subtotal += self.SHIPPING
        return round(subtotal, 2)

class TestBasket(unittest.TestCase):
    def setUp(self):
        self.b = Basket()

    def test_empty_basket_pays_shipping(self):
        self.assertEqual(self.b.total(), 4.99)

    def test_small_order(self):
        self.b.add("pen", 2.5, 4)
        self.assertEqual(self.b.total(), 14.99)

    def test_big_order_free_shipping(self):
        self.b.add("chair", 60)
        self.assertEqual(self.b.total(), 60)

    def test_save10(self):
        self.b.add("desk", 100)
        self.b.apply_code("SAVE10")
        self.assertEqual(self.b.total(), 90)

    def test_freeship(self):
        self.b.add("mug", 8)
        self.b.apply_code("FREESHIP")
        self.assertEqual(self.b.total(), 8)

    def test_bad_input(self):
        with self.assertRaises(ValueError):
            self.b.add("x", -1)
        with self.assertRaises(ValueError):
            self.b.add("x", 1, 0)

    def test_unknown_code(self):
        with self.assertRaises(KeyError):
            self.b.apply_code("FREEMONEY")

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestBasket)
result = unittest.TextTestRunner(stream=sys.stdout, verbosity=2).run(suite)`,
    tests: py`
test('your tests: at least 6, all passing', lambda: assert_true(result.testsRun >= 6 and result.wasSuccessful(), "Write 6+ tests and make them all pass."))
test('your tests use setUp and assertRaises', lambda: assert_true("def setUp" in source and "assertRaises" in source))
def b(*items, codes=()):
    x = Basket()
    for it in items: x.add(*it)
    for c in codes: x.apply_code(c)
    return x.total()
test('shipping', lambda: assert_equal(b(("a", 10)), 14.99))
test('no shipping at 50', lambda: assert_equal(b(("a", 25, 2)), 50))
test('SAVE10 drops below 50, shipping applies', lambda: assert_equal(b(("a", 50), codes=["SAVE10"]), 49.99))
test('both codes', lambda: assert_equal(b(("a", 50), codes=["SAVE10", "FREESHIP"]), 45))
test('errors', lambda: (assert_raises(ValueError, Basket().add, "x", -2), assert_raises(KeyError, Basket().apply_code, "NOPE")))
`,
    stretch: ['Add a <code>remove(name)</code> method, test first!', 'Rewrite the tests with <code>subTest</code> for a table of cases.']
  }
});
