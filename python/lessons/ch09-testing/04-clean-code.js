window.LESSONS.push({
  id: 'clean-code',
  title: 'Clean, Readable Python',
  summary: 'Write code other people (and future you) can read and change: PEP 8 and naming, small functions, guard clauses, no magic values, docstrings, type hints checked by mypy, linters and formatters, and refactoring safely with tests.',
  sections: [
    {
      heading: 'Code is read far more than it is written',
      html: `
        <p>Every line you write will be read many times: in reviews, while fixing bugs, while adding features. Clean code is not about being clever; it is about the reader understanding it <b>quickly and correctly</b>. Python even has a style guide, <b>PEP 8</b>, so all Python code looks familiar:</p>
        <table class="tbl">
          <tr><th>Thing</th><th>Style</th><th>Example</th></tr>
          <tr><td>Variables, functions, modules</td><td>snake_case</td><td><code>total_price</code>, <code>load_users()</code></td></tr>
          <tr><td>Classes</td><td>CapWords</td><td><code>ShoppingCart</code></td></tr>
          <tr><td>Constants</td><td>UPPER_CASE</td><td><code>MAX_RETRIES = 3</code></td></tr>
          <tr><td>"Private" (internal) names</td><td>leading underscore</td><td><code>_cache</code></td></tr>
          <tr><td>Indentation</td><td>4 spaces</td><td></td></tr>
        </table>
        <p>And <code>import this</code> prints the Zen of Python, the ideas behind the language.</p>`,
      examples: [
        {
          code: py`import this`
        }
      ]
    },
    {
      heading: 'Names that explain themselves',
      html: `
        <p>A good name removes the need for a comment. Name things after what they <b>mean</b>, not their type: <code>overdue_books</code> beats <code>list2</code>. Functions do things, so start with a verb (<code>send_invoice</code>); booleans read as yes/no questions (<code>is_active</code>, <code>has_discount</code>). Short names are fine for tiny scopes (<code>i</code> in a short loop, <code>x</code> in a lambda).</p>`,
      examples: [
        {
          code: py`# Before: what is going on?
def f(l, n):
    r = []
    for x in l:
        if x[2] > n:
            r.append(x[0])
    return r

# After: the same logic, but it reads like a sentence
def names_older_than(people, min_age):
    return [name for name, email, age in people if age > min_age]

people = [("Ada", "ada@x.com", 36), ("Bo", "bo@x.com", 17)]
print(f(people, 18), names_older_than(people, 18))`
        }
      ]
    },
    {
      heading: 'Small functions and guard clauses',
      html: `
        <p>A function should do <b>one thing</b>, at one level of detail. If you need "and" to describe it, or it scrolls off the screen, split it.</p>
        <p>Deep nesting hides the main path. <b>Guard clauses</b> handle the special cases first and return early, so the normal case runs down the left edge with no indentation.</p>`,
      examples: [
        {
          code: py`# Before: the arrow shape
def shipping_cost(order):
    if order is not None:
        if order["items"]:
            if order["country"] == "UK":
                if order["total"] >= 50:
                    return 0
                else:
                    return 4.99
            else:
                return 14.99
        else:
            raise ValueError("empty order")
    else:
        raise ValueError("no order")

# After: guard clauses, then the main rule
FREE_SHIPPING_FROM = 50
UK_RATE, INTERNATIONAL_RATE = 4.99, 14.99

def shipping_cost_clean(order):
    if order is None:
        raise ValueError("no order")
    if not order["items"]:
        raise ValueError("empty order")
    if order["country"] != "UK":
        return INTERNATIONAL_RATE
    return 0 if order["total"] >= FREE_SHIPPING_FROM else UK_RATE

o = {"items": ["mug"], "country": "UK", "total": 60}
print(shipping_cost(o), shipping_cost_clean(o))`
        }
      ],
      tip: 'Magic numbers like 50 and 14.99 deserve a named constant: the name says what the number means, and you change it in one place.'
    },
    {
      heading: 'Docstrings and comments',
      html: `
        <p>A <b>docstring</b> (the string right after <code>def</code> or <code>class</code>) says <b>what</b> a function does, what it takes and returns, and what it raises. <code>help()</code> and editors show it. <b>Comments</b> are for <b>why</b>: a surprising decision, a workaround, a link to a bug. A comment that repeats the code (<code># add 1 to i</code>) is noise, and an out-of-date comment is worse than none.</p>`,
      examples: [
        {
          code: py`def split_bill(total, people, tip_percent=10):
    """Split a restaurant bill evenly.

    Args:
        total: the bill before tip, in pounds.
        people: how many people pay; must be at least 1.
        tip_percent: tip added on top of the total.

    Returns:
        The amount each person pays, rounded up to the next penny
        so the restaurant is never short.

    Raises:
        ValueError: if people is less than 1.
    """
    if people < 1:
        raise ValueError("people must be at least 1")
    each = total * (1 + tip_percent / 100) / people
    # Round up, not to nearest: three people paying 33.33 would leave 1p unpaid.
    return -(-round(each * 100, 6) // 1) / 100

print(split_bill(100, 3, tip_percent=0))
help(split_bill)`
        }
      ]
    },
    {
      heading: 'Type hints, checkers, linters and formatters',
      html: `
        <p>Python does not check type hints when it runs, but tools do, before you run anything:</p>
        <ul>
          <li><b>mypy</b> (or pyright) reads your hints and reports mistakes such as passing a <code>str</code> where an <code>int</code> is expected, or forgetting that a value can be <code>None</code>.</li>
          <li><b>Ruff</b> (or flake8, pylint) is a <b>linter</b>: it flags unused imports, undefined names, shadowed built-ins and risky patterns.</li>
          <li><b>Black</b> or <code>ruff format</code> is a <b>formatter</b>: it rewrites your layout to one consistent style, so nobody argues about spaces in review.</li>
        </ul>
        <p>Teams run all three automatically in their editor and on every pull request. Here is the kind of bug mypy catches:</p>`,
      examples: [
        {
          code: py`def find_user(users: dict[str, int], name: str) -> int | None:
    return users.get(name)

def greeting(users: dict[str, int], name: str) -> str:
    age = find_user(users, name)
    return f"{name} is {age + 1} next year"      # mypy: age might be None!

print(greeting({"ada": 36}, "ada"))
print(greeting({"ada": 36}, "bo"))`,
          expectError: true
        },
        {
          caption: 'What mypy says about the code above, before it ever runs (run "mypy app.py" on your computer).',
          noRun: true,
          code: py`app.py:6: error: Unsupported operand types for + ("None" and "int")  [operator]
app.py:6: note: Left operand is of type "int | None"
Found 1 error in 1 file (checked 1 source file)`
        }
      ]
    },
    {
      heading: 'Refactoring safely',
      html: `
        <p><b>Refactoring</b> means changing the structure of code without changing what it does. The safe way is in small steps, with tests run after each one:</p>
        <ol>
          <li>Make sure tests cover the behaviour (write them first if they do not).</li>
          <li>Make one small change: rename, extract a function, replace a magic number, add a guard clause.</li>
          <li>Run the tests. Green? Commit and repeat. Red? Undo the last small step.</li>
        </ol>
        <p>Step through a real refactor in the widget below.</p>`
    }
  ],
  mistakes: [
    'Names like <code>data</code>, <code>tmp</code>, <code>l</code> or <code>thing2</code> that say nothing about the meaning.',
    'Huge functions that validate, calculate, format and save all at once.',
    'Deep nesting instead of guard clauses.',
    'Comments that repeat the code, or that are no longer true.',
    'Refactoring and adding features in the same step, without tests.'
  ],
  recap: [
    'Follow PEP 8: snake_case, CapWords classes, UPPER_CASE constants.',
    'Name things by meaning; verbs for functions, questions for booleans.',
    'Small functions; guard clauses; named constants instead of magic numbers.',
    'Docstrings for what, comments for why.',
    'mypy for types, Ruff for lint, Black/ruff format for layout; refactor in tested small steps.'
  ],
  exercises: [
    {
      id: 'cc-refactor',
      title: 'Refactor the grade report',
      instructions: `<p>The starter works but is hard to read. Refactor it without changing its behaviour: rename <code>f</code> to <code>grade_report</code> with a parameter called <code>scores</code>, pull the letter logic into its own function <code>letter_for(score)</code> using guard-clause style (no <code>elif</code> chains nested inside <code>else</code>), and replace the magic cutoffs with a constant <code>CUTOFFS</code>. Keep the output exactly the same: a list of strings like <code>"Ada: 93 (A)"</code>, best score first, names A-Z for ties. Scores outside 0-100 raise <code>ValueError</code>.</p>`,
      starter: py`def f(d):
    out = []
    for k in sorted(d, key=lambda k: (-d[k], k)):
        v = d[k]
        if v < 0 or v > 100:
            raise ValueError("bad score")
        else:
            if v >= 90:
                g = "A"
            else:
                if v >= 80:
                    g = "B"
                else:
                    if v >= 70:
                        g = "C"
                    else:
                        g = "F"
        out.append(k + ": " + str(v) + " (" + g + ")")
    return out`,
      hint: 'CUTOFFS = [(90, "A"), (80, "B"), (70, "C")]. letter_for: check the range first (raise), then loop over CUTOFFS and return the first letter whose cutoff the score reaches, then return "F".',
      solution: py`CUTOFFS = [(90, "A"), (80, "B"), (70, "C")]

def letter_for(score):
    if not 0 <= score <= 100:
        raise ValueError("bad score")
    for cutoff, letter in CUTOFFS:
        if score >= cutoff:
            return letter
    return "F"

def grade_report(scores):
    ranked = sorted(scores, key=lambda name: (-scores[name], name))
    return [f"{name}: {scores[name]} ({letter_for(scores[name])})" for name in ranked]`,
      tests: py`
S = {"Bo": 85, "Ada": 93, "Cy": 70, "Di": 69, "Al": 85}
test('same output', lambda: assert_equal(grade_report(S), ["Ada: 93 (A)", "Al: 85 (B)", "Bo: 85 (B)", "Cy: 70 (C)", "Di: 69 (F)"]))
test('letters', lambda: assert_equal([letter_for(s) for s in [100, 90, 89, 80, 79, 70, 69, 0]], list("AABBCCFF")))
test('range', lambda: assert_raises(ValueError, lambda: letter_for(101)))
test('report checks range', lambda: assert_raises(ValueError, lambda: grade_report({"x": -1})))
test('a CUTOFFS constant', lambda: assert_true("CUTOFFS" in globals(), "Add a CUTOFFS constant."))
test('old name gone', lambda: assert_true("def f(" not in source, "Rename f to grade_report."))
`
    },
    {
      id: 'cc-lint',
      title: 'A tiny linter',
      instructions: `<p>Write <code>lint(code)</code> that checks Python source text with the <code>ast</code> module and returns a sorted list of <code>(line, message)</code> tuples for three PEP 8 naming rules:</p>
        <ul>
          <li>A function name that is not snake_case (only lower-case letters, digits and underscores): <code>"function name 'X' should be snake_case"</code>.</li>
          <li>A class name that does not start with an upper-case letter or contains an underscore: <code>"class name 'X' should be CapWords"</code>.</li>
          <li>A parameter called <code>l</code>, <code>O</code> or <code>I</code> (they look like 1 and 0): <code>"ambiguous name 'X'"</code>.</li>
        </ul>`,
      starter: py`import ast, re

def lint(code):
    return []`,
      hint: 'for node in ast.walk(ast.parse(code)): isinstance(node, ast.FunctionDef) -> check node.name with re.fullmatch(r"[a-z_][a-z0-9_]*", ...) and node.args.args (each has .arg); ast.ClassDef -> node.name. node.lineno is the line.',
      solution: py`import ast, re

def lint(code):
    problems = []
    for node in ast.walk(ast.parse(code)):
        if isinstance(node, ast.FunctionDef):
            if not re.fullmatch(r"[a-z_][a-z0-9_]*", node.name):
                problems.append((node.lineno, f"function name '{node.name}' should be snake_case"))
            for a in node.args.args:
                if a.arg in ("l", "O", "I"):
                    problems.append((node.lineno, f"ambiguous name '{a.arg}'"))
        elif isinstance(node, ast.ClassDef):
            if not node.name[:1].isupper() or "_" in node.name:
                problems.append((node.lineno, f"class name '{node.name}' should be CapWords"))
    return sorted(problems)`,
      tests: py`
CODE = '''class shopping_cart:
    def addItem(self, l):
        pass

class Order:
    def total(self):
        return 0

def Process_All(O, items):
    pass

def fine_name(x):
    pass
'''
test('finds all', lambda: assert_equal(lint(CODE), [
    (1, "class name 'shopping_cart' should be CapWords"),
    (2, "ambiguous name 'l'"),
    (2, "function name 'addItem' should be snake_case"),
    (9, "ambiguous name 'O'"),
    (9, "function name 'Process_All' should be snake_case"),
]))
test('clean code', lambda: assert_equal(lint("def ok(a, b):\n    return a\n\nclass Good:\n    pass\n"), []))
test('uses ast', lambda: assert_true(calls("parse"), "Parse the code with ast.parse."))
`
    }
  ],
  quiz: [
    { q: 'Which name follows PEP 8 for a class?', options: ['shopping_cart', 'ShoppingCart', 'SHOPPING_CART', 'shoppingCart'], answer: 1, explain: 'Classes use CapWords.' },
    { q: 'What is a guard clause?', options: ['A try/except block', 'An early return or raise for a special case at the top of a function', 'A comment', 'A type hint'], answer: 1, explain: 'It keeps the main path unindented.' },
    { q: 'What should a comment usually explain?', options: ['What each line does', 'Why the code does something surprising', 'The variable types', 'Nothing, ever'], answer: 1, explain: 'Good code shows what; comments explain why.' },
    { q: 'Which tool finds type errors before the code runs?', options: ['Black', 'mypy', 'pip', 'doctest'], answer: 1, explain: 'mypy reads type hints. Black only formats.' },
    { q: 'What is refactoring?', options: ['Adding new features', 'Changing code structure without changing its behaviour', 'Deleting tests', 'Rewriting in another language'], answer: 1, explain: 'And it is safest in small steps with tests.' }
  ],
  project: {
    id: 'cc-project',
    title: 'Project: Clean up the invoice script',
    instructions: `<p>The starter is a working but messy function. Rewrite it cleanly with the same behaviour, split into these functions (the tests call each one):</p>
      <ul>
        <li><code>parse_line(line)</code>: <code>"widget, 3, 4.50"</code> becomes <code>("widget", 3, 4.5)</code>; spaces trimmed; raises <code>ValueError</code> if there are not exactly 3 parts, qty is not a positive whole number, or price is negative.</li>
        <li><code>subtotal(items)</code>: the sum of qty × price.</li>
        <li><code>discount_for(amount)</code>: 10% of the amount from <code>BULK_DISCOUNT_FROM = 100</code> upwards, otherwise 0.</li>
        <li><code>make_invoice(text)</code>: same result as the old <code>inv(text)</code>: a dict with <code>items</code>, <code>subtotal</code>, <code>discount</code>, <code>tax</code> (20% of subtotal minus discount, constant <code>TAX_RATE = 0.2</code>) and <code>total</code>, all money rounded to 2 decimals. Blank lines are skipped.</li>
      </ul>
      <p>Add type hints and a docstring to <code>make_invoice</code>. Keep <code>inv</code> working too, by making it call <code>make_invoice</code>.</p>`,
    starter: py`def inv(t):
    its = []
    for l in t.split("\n"):
        if l.strip() == "":
            continue
        p = l.split(",")
        if len(p) != 3:
            raise ValueError("bad line")
        n = p[0].strip()
        q = int(p[1])
        if q <= 0:
            raise ValueError("bad qty")
        pr = float(p[2])
        if pr < 0:
            raise ValueError("bad price")
        its.append((n, q, pr))
    s = 0
    for i in its:
        s = s + i[1] * i[2]
    d = 0
    if s >= 100:
        d = s * 0.1
    x = (s - d) * 0.2
    return {"items": its, "subtotal": round(s, 2), "discount": round(d, 2), "tax": round(x, 2), "total": round(s - d + x, 2)}`,
    hint: 'Build make_invoice from the three helpers: items = [parse_line(l) for l in text.splitlines() if l.strip()]. Then inv = lambda t: make_invoice(t), or def inv(text): return make_invoice(text).',
    solution: py`BULK_DISCOUNT_FROM = 100
BULK_DISCOUNT_RATE = 0.1
TAX_RATE = 0.2

Item = tuple[str, int, float]

def parse_line(line: str) -> Item:
    parts = [p.strip() for p in line.split(",")]
    if len(parts) != 3:
        raise ValueError(f"expected name, qty, price: {line!r}")
    name, qty_text, price_text = parts
    qty = int(qty_text)
    if qty <= 0:
        raise ValueError(f"quantity must be positive: {line!r}")
    price = float(price_text)
    if price < 0:
        raise ValueError(f"price cannot be negative: {line!r}")
    return name, qty, price

def subtotal(items: list[Item]) -> float:
    return sum(qty * price for _, qty, price in items)

def discount_for(amount: float) -> float:
    return amount * BULK_DISCOUNT_RATE if amount >= BULK_DISCOUNT_FROM else 0

def make_invoice(text: str) -> dict:
    """Build an invoice from lines of "name, qty, price".

    Blank lines are skipped. Raises ValueError for a malformed line.
    Returns items, subtotal, discount, tax and total (money rounded to 2 decimals).
    """
    items = [parse_line(line) for line in text.splitlines() if line.strip()]
    sub = subtotal(items)
    discount = discount_for(sub)
    tax = (sub - discount) * TAX_RATE
    return {
        "items": items,
        "subtotal": round(sub, 2),
        "discount": round(discount, 2),
        "tax": round(tax, 2),
        "total": round(sub - discount + tax, 2),
    }

def inv(text):
    return make_invoice(text)`,
    tests: py`
import ast
TEXT = "widget, 3, 4.50\n\n gadget ,10,  9.99 \nbolt,100,0.05\n"
test('parse_line', lambda: assert_equal(parse_line(" widget , 3, 4.50 "), ("widget", 3, 4.5)))
test('bad lines', lambda: [assert_raises(ValueError, lambda l=l: parse_line(l)) for l in ["a, 1", "a, 0, 1", "a, 2, -1", "a, x, 1"]])
test('subtotal', lambda: assert_close(subtotal([("a", 2, 1.5), ("b", 1, 7)]), 10.0))
test('discount', lambda: assert_equal((discount_for(99.99), discount_for(100), discount_for(250)), (0, 10.0, 25.0)))
test('invoice', lambda: assert_equal(make_invoice(TEXT), {"items": [("widget", 3, 4.5), ("gadget", 10, 9.99), ("bolt", 100, 0.05)],
    "subtotal": 118.4, "discount": 11.84, "tax": 21.31, "total": 127.87}))
test('inv still works', lambda: assert_equal(inv(TEXT), make_invoice(TEXT)))
test('constants', lambda: assert_true(TAX_RATE == 0.2 and BULK_DISCOUNT_FROM == 100, "Add TAX_RATE and BULK_DISCOUNT_FROM."))
def documented():
    fn = [n for n in ast.walk(ast.parse(source)) if isinstance(n, ast.FunctionDef) and n.name == "make_invoice"][0]
    assert_true(ast.get_docstring(fn), "Give make_invoice a docstring.")
    assert_true(fn.returns is not None and all(a.annotation is not None for a in fn.args.args), "Add type hints to make_invoice.")
test('docstring and hints', documented)
`
  }
});
