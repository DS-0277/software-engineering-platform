window.LESSONS.push({
  id: 'test-design',
  title: 'Designing Good Tests',
  summary: 'What to test and how: arrange-act-assert, the edge-case checklist, table-driven tests with subTest and parametrize, fixtures and temporary folders, checking output and errors, and property-based tests that try hundreds of random inputs.',
  sections: [
    {
      heading: 'Arrange, act, assert',
      html: `
        <p>A good test reads like a tiny story in three parts:</p>
        <ol>
          <li><b>Arrange</b>: build the inputs and objects.</li>
          <li><b>Act</b>: call the one thing being tested.</li>
          <li><b>Assert</b>: check the result (and nothing unrelated).</li>
        </ol>
        <p>One behaviour per test, and a name that says what should happen: <code>test_withdraw_more_than_balance_raises</code> tells you exactly what broke when it fails. Good tests are also <b>fast</b>, <b>independent</b> (any order, any subset) and <b>repeatable</b> (no real clock, network or randomness).</p>
        <p>Most tests should be small, fast <b>unit tests</b>; fewer check how parts work together; only a handful drive the whole program. The pyramid below shows why.</p>`,
      examples: [
        {
          code: py`import unittest, sys

class Cart:
    def __init__(self):
        self.items = {}
    def add(self, name, price, qty=1):
        if qty < 1:
            raise ValueError("qty must be at least 1")
        old_qty = self.items.get(name, (price, 0))[1]
        self.items[name] = (price, old_qty + qty)
    def total(self):
        return round(sum(p * q for p, q in self.items.values()), 2)

class TestCart(unittest.TestCase):
    def test_adding_the_same_item_twice_adds_quantities(self):
        cart = Cart()                       # arrange
        cart.add("tea", 3.5)
        cart.add("tea", 3.5, qty=2)         # act
        self.assertEqual(cart.items["tea"], (3.5, 3))   # assert

    def test_empty_cart_total_is_zero(self):
        self.assertEqual(Cart().total(), 0)

    def test_zero_quantity_is_rejected(self):
        with self.assertRaises(ValueError):
            Cart().add("tea", 3.5, qty=0)

unittest.main(argv=["x"], exit=False, testRunner=unittest.TextTestRunner(stream=sys.stdout, verbosity=2))`
        }
      ]
    },
    {
      heading: 'The edge-case checklist',
      html: `
        <p>Bugs live at the edges. For any input, ask about:</p>
        <table class="tbl">
          <tr><th>Kind of input</th><th>Try</th></tr>
          <tr><td>Collections</td><td>empty, one item, two items, many, duplicates, already sorted, reversed</td></tr>
          <tr><td>Numbers</td><td>0, 1, -1, the boundary values (exactly 18, 17 and 19 for "18 or over"), very large, floats like 0.1 + 0.2</td></tr>
          <tr><td>Text</td><td>empty string, spaces only, upper and lower case, accents and emoji, very long</td></tr>
          <tr><td>Optional things</td><td><code>None</code>, missing keys, missing files</td></tr>
          <tr><td>Errors</td><td>invalid input raises the <b>right</b> exception with a helpful message</td></tr>
        </table>`
    },
    {
      heading: 'Table-driven tests',
      html: `
        <p>When many inputs test the same rule, write them as a <b>table</b> and loop. In <code>unittest</code>, wrap each row in <code>self.subTest(...)</code> so one failing row does not hide the others and the report names the row. In pytest the same idea is <code>@pytest.mark.parametrize</code>.</p>`,
      examples: [
        {
          code: py`import unittest, sys

def shipping(weight_kg, express=False):
    if weight_kg <= 0:
        raise ValueError("weight must be positive")
    cost = 4.0 if weight_kg <= 1 else 4.0 + 1.5 * (weight_kg - 1)
    return round(cost * (2 if express else 1), 2)

class TestShipping(unittest.TestCase):
    CASES = [
        # weight, express, expected
        (0.5, False, 4.0),
        (1,   False, 4.0),       # boundary
        (1.5, False, 4.75),
        (3,   False, 7.0),
        (1,   True,  8.0),
        (3,   True,  15.0),
    ]
    def test_table(self):
        for weight, express, expected in self.CASES:
            with self.subTest(weight=weight, express=express):
                self.assertEqual(shipping(weight, express), expected)

    def test_bad_weights(self):
        for w in [0, -1]:
            with self.subTest(w=w), self.assertRaises(ValueError):
                shipping(w)

unittest.main(argv=["x"], exit=False, testRunner=unittest.TextTestRunner(stream=sys.stdout, verbosity=2))`
        }
      ]
    },
    {
      heading: 'Fixtures: fresh state for every test',
      html: `
        <p>A <b>fixture</b> is the setup a test needs: an object, some data, a temporary folder. <code>setUp</code> runs before each test and <code>tearDown</code> after it; <code>addCleanup</code> registers undo steps that run even if the test fails. <code>tempfile.TemporaryDirectory</code> gives each test a private folder, so tests never touch real files or each other. (In pytest, fixtures are functions you ask for by name, and <code>tmp_path</code> is the built-in temporary folder.)</p>`,
      examples: [
        {
          code: py`import unittest, sys, tempfile, os, json

def save_settings(folder, settings):
    with open(os.path.join(folder, "settings.json"), "w", encoding="utf-8") as f:
        json.dump(settings, f)

def load_settings(folder):
    path = os.path.join(folder, "settings.json")
    if not os.path.exists(path):
        return {"theme": "light"}
    with open(path, encoding="utf-8") as f:
        return json.load(f)

class TestSettings(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)          # deleted after each test, pass or fail
        self.folder = tmp.name

    def test_defaults_when_missing(self):
        self.assertEqual(load_settings(self.folder), {"theme": "light"})

    def test_round_trip(self):
        save_settings(self.folder, {"theme": "dark", "size": 14})
        self.assertEqual(load_settings(self.folder)["size"], 14)

unittest.main(argv=["x"], exit=False, testRunner=unittest.TextTestRunner(stream=sys.stdout, verbosity=2))`
        }
      ]
    },
    {
      heading: 'Testing printed output and logs',
      html: `
        <p>To test what a function prints, capture it with <code>contextlib.redirect_stdout</code> into an <code>io.StringIO</code>. To test logging, <code>self.assertLogs(logger, level)</code> collects the messages. Better still, design functions to <b>return</b> text and print it in one place: then you need no capturing at all.</p>`,
      examples: [
        {
          code: py`import io, logging, unittest, sys
from contextlib import redirect_stdout

def greet(names):
    for n in names:
        print(f"Hello, {n}!")
    logging.getLogger("app").warning("greeted %d people", len(names))

class TestGreet(unittest.TestCase):
    def test_output(self):
        buf = io.StringIO()
        with redirect_stdout(buf), self.assertLogs("app", "WARNING") as logs:
            greet(["Ada", "Bo"])
        self.assertEqual(buf.getvalue(), "Hello, Ada!\nHello, Bo!\n")
        self.assertIn("greeted 2 people", logs.output[0])

unittest.main(argv=["x"], exit=False, testRunner=unittest.TextTestRunner(stream=sys.stdout, verbosity=2))`
        }
      ]
    },
    {
      heading: 'Property-based tests',
      html: `
        <p>Example tests check the cases you thought of. <b>Property-based tests</b> check a rule that must hold for <b>every</b> input, on hundreds of random ones. Good properties: a round trip gets back the start (<code>decode(encode(x)) == x</code>), a sort's output is ordered and has the same items, adding to a total never makes it smaller. Seed the random generator so a failure can be reproduced, and print the failing input. (The Hypothesis library does this and also shrinks a failing input to the smallest one.)</p>`,
      examples: [
        {
          code: py`import random
from collections import Counter

def my_sort(xs):                  # a hand-written insertion sort with a sneaky bug
    out = []
    for x in xs:
        i = 0
        while i < len(out) and out[i] < x:
            i += 1
        if x not in out:          # bug: drops duplicates
            out.insert(i, x)
    return out

rng = random.Random(1)
for trial in range(500):
    xs = [rng.randint(-5, 5) for _ in range(rng.randint(0, 8))]
    result = my_sort(xs)
    ordered = all(a <= b for a, b in zip(result, result[1:]))
    same_items = Counter(result) == Counter(xs)
    if not (ordered and same_items):
        print(f"trial {trial}: my_sort({xs}) = {result}")
        break
else:
    print("all 500 random inputs passed")`
        }
      ]
    }
  ],
  mistakes: [
    'Testing several behaviours in one test, so a failure does not say what broke.',
    'Tests that share state and pass or fail depending on the order they run in.',
    'Writing to real files or folders instead of a temporary directory.',
    'Only checking the examples from the spec, never the edges (empty, boundary, invalid).',
    'Random tests without a seed: a failure you cannot reproduce is almost useless.'
  ],
  recap: [
    'Arrange, act, assert; one behaviour per test; a descriptive name.',
    'Walk the edge-case checklist: empty, one, boundary, invalid, unusual text.',
    'Table-driven tests with <code>subTest</code> (or pytest <code>parametrize</code>).',
    'Fixtures (<code>setUp</code>, <code>addCleanup</code>, temp folders) give every test fresh state.',
    'Property tests check rules on many seeded random inputs.'
  ],
  exercises: [
    {
      id: 'td-find-bugs',
      title: 'Write the tests that find the bug',
      instructions: `<p><code>is_valid_password(pw)</code> should return <code>True</code> only when the password is at least 8 characters long, has at least one digit, at least one upper-case letter, and no spaces. Two of the given implementations are buggy. Fill in <code>CASES</code>, a list of <code>(password, expected)</code> pairs, so that the correct version passes all of them and <b>both</b> buggy versions fail at least one. Use at least 6 cases.</p>`,
      starter: py`def correct(pw):
    return len(pw) >= 8 and any(c.isdigit() for c in pw) and any(c.isupper() for c in pw) and " " not in pw

def buggy_a(pw):
    return len(pw) > 8 and any(c.isdigit() for c in pw) and any(c.isupper() for c in pw) and " " not in pw

def buggy_b(pw):
    return len(pw) >= 8 and any(c.isdigit() for c in pw) and any(c.isupper() for c in pw)

CASES = [
    ("Secret123", True),
]`,
      hint: 'buggy_a gets the boundary wrong: try a password of exactly 8 characters. buggy_b forgets something: try a valid password with a space in it.',
      solution: py`def correct(pw):
    return len(pw) >= 8 and any(c.isdigit() for c in pw) and any(c.isupper() for c in pw) and " " not in pw

def buggy_a(pw):
    return len(pw) > 8 and any(c.isdigit() for c in pw) and any(c.isupper() for c in pw) and " " not in pw

def buggy_b(pw):
    return len(pw) >= 8 and any(c.isdigit() for c in pw) and any(c.isupper() for c in pw)

CASES = [
    ("Secret123", True),
    ("Secret12", True),        # exactly 8: catches buggy_a
    ("Secre12", False),        # 7: too short
    ("secret123", False),      # no upper case
    ("SecretABC", False),      # no digit
    ("Secret 123", False),     # space: catches buggy_b
    ("", False),
]`,
      tests: py`
def passes(fn):
    return all(fn(pw) == expected for pw, expected in CASES)
test('enough cases', lambda: assert_true(len(CASES) >= 6, "Write at least 6 cases."))
test('correct version passes', lambda: assert_true(passes(correct), "Some expected values are wrong: the correct version fails them."))
test('catches buggy_a', lambda: assert_true(not passes(buggy_a), "No case catches buggy_a yet. Think about the boundary."))
test('catches buggy_b', lambda: assert_true(not passes(buggy_b), "No case catches buggy_b yet. What does it forget to check?"))
`
    },
    {
      id: 'td-property',
      title: 'A property test for a codec',
      instructions: `<p><code>encode</code> turns text into run-length pairs and <code>decode</code> turns them back. Write <code>check_round_trip(encode, decode, trials, seed)</code> that tries <code>trials</code> random strings (made with <code>random.Random(seed)</code>, lengths 0 to 12, letters from <code>"aab "</code>) and returns <code>None</code> if <code>decode(encode(s)) == s</code> for all of them, or the <b>first</b> failing string otherwise.</p>`,
      starter: py`import random

def encode(s):
    out = []
    for ch in s:
        if out and out[-1][0] == ch:
            out[-1][1] += 1
        else:
            out.append([ch, 1])
    return out

def decode(pairs):
    return "".join(ch * n for ch, n in pairs)

def check_round_trip(encode, decode, trials, seed):
    return None`,
      hint: 'rng = random.Random(seed); for _ in range(trials): s = "".join(rng.choice("aab ") for _ in range(rng.randint(0, 12))); if decode(encode(s)) != s: return s.',
      solution: py`import random

def encode(s):
    out = []
    for ch in s:
        if out and out[-1][0] == ch:
            out[-1][1] += 1
        else:
            out.append([ch, 1])
    return out

def decode(pairs):
    return "".join(ch * n for ch, n in pairs)

def check_round_trip(encode, decode, trials, seed):
    rng = random.Random(seed)
    for _ in range(trials):
        s = "".join(rng.choice("aab ") for _ in range(rng.randint(0, 12)))
        if decode(encode(s)) != s:
            return s
    return None`,
      tests: py`
test('the good codec passes', lambda: assert_equal(check_round_trip(encode, decode, 300, 1), None))
bad_decode = lambda pairs: "".join(ch * n for ch, n in pairs).strip()
def finds_bug():
    s = check_round_trip(encode, bad_decode, 300, 1)
    assert_true(s is not None and s != s.strip(), "Should return a string with spaces at an end.")
test('finds a broken decoder', finds_bug)
drop_one = lambda pairs: "".join(ch * min(n, 1) for ch, n in pairs)
test('finds another', lambda: assert_true(check_round_trip(encode, drop_one, 300, 2) is not None))
test('repeatable', lambda: assert_equal(check_round_trip(encode, bad_decode, 300, 5), check_round_trip(encode, bad_decode, 300, 5)))
`
    }
  ],
  quiz: [
    { q: 'What are the three parts of a well-shaped test?', options: ['Setup, run, print', 'Arrange, act, assert', 'Input, loop, output', 'Given, when, ignore'], answer: 1, explain: 'Build inputs, call the thing, check the result.' },
    { q: 'For "free shipping on orders of 50 or more", which values matter most?', options: ['10 and 100', '49.99, 50 and 50.01', '0 only', 'Any random value'], answer: 1, explain: 'Test both sides of the boundary and the boundary itself.' },
    { q: 'Why use <code>self.subTest</code> in a loop of cases?', options: ['It runs faster', 'Each failing row is reported separately and the loop continues', 'It skips the slow cases', 'It is required by unittest'], answer: 1, explain: 'Without it, the first failure stops the whole test.' },
    { q: 'Where should a test write files?', options: ['In your home folder', 'Next to the code', 'In a temporary directory cleaned up afterwards', 'Anywhere'], answer: 2, explain: 'Tests must not leave junk or depend on real files.' },
    { q: 'Which is a good property for a sort function?', options: ['It returns a list', 'The output is ordered and has the same items as the input', 'It takes less than a second', 'It prints nothing'], answer: 1, explain: 'Both parts are needed: dropping items can still give an ordered list.' }
  ],
  project: {
    id: 'td-project',
    title: 'Project: A test suite for a discount engine',
    instructions: `<p>The function <code>price(items, code=None)</code> is given (do not change it). Write <code>class TestPrice(unittest.TestCase)</code> with tests for its rules:</p>
      <ul>
        <li>The total is the sum of <code>price × qty</code>, rounded to 2 decimals.</li>
        <li>Code <code>"SAVE10"</code>: 10% off. Code <code>"BIG20"</code>: 20% off, but only if the total before discount is <b>100 or more</b>. Codes are case-insensitive.</li>
        <li>An unknown code raises <code>ValueError</code>. A quantity below 1 raises <code>ValueError</code>.</li>
      </ul>
      <p>Your suite needs at least 6 test methods, must use <code>subTest</code> at least once, and must pass against the real function. The checker also runs your tests against 4 broken versions; your suite must <b>fail</b> on every one of them.</p>`,
    starter: py`import unittest

def price(items, code=None):
    total = 0
    for unit, qty in items:
        if qty < 1:
            raise ValueError("qty must be at least 1")
        total += unit * qty
    if code is not None:
        code = code.upper()
        if code == "SAVE10":
            total *= 0.9
        elif code == "BIG20":
            if total >= 100:
                total *= 0.8
        else:
            raise ValueError(f"unknown code {code}")
    return round(total, 2)

class TestPrice(unittest.TestCase):
    def test_plain_total(self):
        self.assertEqual(price([(2.5, 2), (1, 3)]), 8.0)`,
    hint: 'Cover: plain sum, SAVE10, BIG20 at exactly 100 and at 99.99, lower-case codes, unknown code, qty 0. Each broken version gets one of these wrong.',
    solution: py`import unittest

def price(items, code=None):
    total = 0
    for unit, qty in items:
        if qty < 1:
            raise ValueError("qty must be at least 1")
        total += unit * qty
    if code is not None:
        code = code.upper()
        if code == "SAVE10":
            total *= 0.9
        elif code == "BIG20":
            if total >= 100:
                total *= 0.8
        else:
            raise ValueError(f"unknown code {code}")
    return round(total, 2)

class TestPrice(unittest.TestCase):
    def test_plain_total(self):
        self.assertEqual(price([(2.5, 2), (1, 3)]), 8.0)

    def test_empty(self):
        self.assertEqual(price([]), 0)

    def test_save10(self):
        self.assertEqual(price([(50, 1)], "SAVE10"), 45.0)

    def test_big20_boundaries(self):
        for items, expected in [([(100, 1)], 80.0), ([(99.99, 1)], 99.99), ([(60, 2)], 96.0)]:
            with self.subTest(items=items):
                self.assertEqual(price(items, "BIG20"), expected)

    def test_codes_ignore_case(self):
        self.assertEqual(price([(50, 1)], "save10"), 45.0)

    def test_unknown_code(self):
        with self.assertRaises(ValueError):
            price([(10, 1)], "FREE")

    def test_bad_quantity(self):
        with self.assertRaises(ValueError):
            price([(10, 0)])`,
    tests: py`
import sys, io
G = TestPrice.test_plain_total.__globals__
def run_suite(fn):
    G["price"] = fn
    try:
        suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestPrice)
        result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
        return result.wasSuccessful(), result.testsRun
    finally:
        G["price"] = REAL
REAL = G["price"]
def make(variant):
    def broken(items, code=None):
        total = 0
        for unit, qty in items:
            if qty < 1 and variant != "qty":
                raise ValueError("qty")
            total += unit * qty
        if code is not None:
            c = code if variant == "case" else code.upper()
            if c == "SAVE10":
                total *= 0.9
            elif c == "BIG20":
                if (total > 100 if variant == "boundary" else total >= 100):
                    total *= 0.8
            elif variant != "unknown":
                raise ValueError("unknown")
        return round(total, 2)
    return broken
test('passes on the real function', lambda: assert_true(run_suite(REAL)[0], "Your tests fail on the correct price function."))
test('at least 6 tests', lambda: assert_true(run_suite(REAL)[1] >= 6, "Write at least 6 test methods."))
test('uses subTest', lambda: assert_true("subTest" in source, "Use self.subTest at least once."))
for v in ["qty", "case", "boundary", "unknown"]:
    test('catches the ' + v + ' bug', (lambda v: lambda: assert_true(not run_suite(make(v))[0], "Your suite passes on a broken version (" + v + ")."))(v))
`
  }
});
