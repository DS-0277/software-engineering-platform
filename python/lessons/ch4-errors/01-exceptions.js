window.LESSONS.push({
  id: 'exceptions',
  title: 'Exceptions',
  summary: 'Read a traceback, catch errors with try/except/else/finally, raise your own, define custom exception classes, and choose between asking permission and asking forgiveness.',
  sections: [
    {
      heading: 'What an exception is',
      html: `
        <p>When Python hits something it cannot do, such as dividing by zero or turning <code>"abc"</code> into a number, it <b>raises an exception</b>. If nothing catches it, the program stops and prints a <b>traceback</b>: the chain of calls that led to the error, with the most recent call <b>last</b>.</p>
        <p>Read a traceback from the <b>bottom up</b>: the last line names the exception type and message, and the lines above say where it happened.</p>
        <table class="tbl">
          <tr><th>Exception</th><th>Typical cause</th></tr>
          <tr><td><code>ValueError</code></td><td>right type, wrong value: <code>int("abc")</code></td></tr>
          <tr><td><code>TypeError</code></td><td>wrong type: <code>"5" + 5</code></td></tr>
          <tr><td><code>KeyError</code></td><td>missing dict key</td></tr>
          <tr><td><code>IndexError</code></td><td>list index out of range</td></tr>
          <tr><td><code>ZeroDivisionError</code></td><td>dividing by zero</td></tr>
          <tr><td><code>FileNotFoundError</code></td><td>opening a file that is not there</td></tr>
          <tr><td><code>AttributeError</code></td><td><code>None.upper()</code>, a typo in a method name</td></tr>
        </table>`,
      examples: [
        {
          caption: 'Uncaught: the program stops here.',
          code: py`def average(nums):
    return sum(nums) / len(nums)

print("before")
print(average([]))
print("never printed")`,
          expectError: true
        }
      ]
    },
    {
      heading: 'try and except',
      html: `
        <p>Put risky code in a <code>try</code> block. If an exception is raised, Python jumps to the first matching <code>except</code> block, then carries on after it. Name the exception you expect, and use <code>as e</code> to get the exception object.</p>`,
      examples: [
        {
          code: py`for text in ["42", "3.5", "abc", "7"]:
    try:
        n = int(text)
        print(text, "->", n * 2)
    except ValueError as e:
        print(text, "-> not a whole number:", e)

print("the loop kept going")`
        },
        {
          caption: 'Several except blocks, or one block for several types.',
          code: py`def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return float("inf")
    except (TypeError, ValueError) as e:
        print("bad input:", type(e).__name__)
        return None

print(safe_divide(10, 4))
print(safe_divide(1, 0))
print(safe_divide("10", 2))`
        }
      ],
      tip: 'Never write a bare <code>except:</code> or <code>except Exception:</code> just to make errors disappear. It hides real bugs, typos included. Catch the specific exceptions you know how to handle.'
    },
    {
      heading: 'else and finally',
      html: `
        <ul>
          <li><code>else</code> runs only if the <code>try</code> block raised <b>nothing</b>. Put the "it worked" code there, so the <code>try</code> block stays small.</li>
          <li><code>finally</code> runs <b>always</b>: after success, after a caught error, even after an uncaught error or a <code>return</code>. Use it for clean-up.</li>
        </ul>`,
      examples: [
        {
          code: py`def parse_age(text):
    try:
        age = int(text)
    except ValueError:
        print(f"  {text!r}: not a number")
    else:
        print(f"  {text!r}: age is {age}")
    finally:
        print("  (finished checking)")

parse_age("31")
parse_age("thirty")`
        }
      ]
    },
    {
      heading: 'Raising exceptions',
      html: `
        <p>Use <code>raise</code> when your function is given something it cannot work with. Raising early, with a clear message, is far better than returning a strange value that breaks something later.</p>
        <p>Inside an <code>except</code> block, a plain <code>raise</code> re-raises the same exception after you have logged it. <code>raise NewError(...) from e</code> wraps it, keeping the original as the cause.</p>`,
      examples: [
        {
          code: py`def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")
    if amount > balance:
        raise ValueError(f"cannot withdraw {amount}, balance is {balance}")
    return balance - amount

print(withdraw(100, 30))
try:
    withdraw(100, 500)
except ValueError as e:
    print("Refused:", e)`
        },
        {
          caption: 'Wrapping a low-level error in a clearer one.',
          code: py`settings = {"port": "eighty"}

def get_port(cfg):
    try:
        return int(cfg["port"])
    except (KeyError, ValueError) as e:
        raise RuntimeError("config has no valid port") from e

try:
    get_port(settings)
except RuntimeError as e:
    print(e)
    print("caused by:", repr(e.__cause__))`
        }
      ]
    },
    {
      heading: 'Custom exceptions',
      html: `
        <p>Make your own exception type by writing a class that inherits from <code>Exception</code> (Chapter 5 explains classes in full; here one line is enough). Custom types let callers catch <b>your</b> errors precisely, and a shared base class lets them catch all of them at once.</p>
        <p>Exceptions form a family tree: <code>except LookupError</code> catches both <code>KeyError</code> and <code>IndexError</code>, because both inherit from it.</p>`,
      examples: [
        {
          code: py`class ShopError(Exception):
    """Base class for every error in our shop."""

class OutOfStock(ShopError):
    pass

class UnknownItem(ShopError):
    pass

stock = {"apple": 3}

def buy(item, qty):
    if item not in stock:
        raise UnknownItem(item)
    if stock[item] < qty:
        raise OutOfStock(f"only {stock[item]} {item} left")
    stock[item] -= qty

for order in [("apple", 2), ("apple", 5), ("kiwi", 1)]:
    try:
        buy(*order)
        print("bought", order)
    except OutOfStock as e:
        print("Sorry:", e)
    except ShopError as e:
        print("Problem:", type(e).__name__, e)

print(issubclass(KeyError, LookupError), issubclass(OutOfStock, Exception))`
        }
      ]
    },
    {
      heading: 'EAFP versus LBYL',
      html: `
        <p>Two styles for code that might fail:</p>
        <ul>
          <li><b>LBYL</b>, "look before you leap": check first (<code>if key in d:</code>).</li>
          <li><b>EAFP</b>, "easier to ask forgiveness than permission": just try it, and handle the exception.</li>
        </ul>
        <p>Python code often prefers EAFP, especially when the check would repeat the work, or when something could change between the check and the use (a file being deleted, for example). Use LBYL when failure is common and the check is cheap.</p>`,
      examples: [
        {
          code: py`prices = {"tea": 2.5, "cake": 3.0}

# LBYL
item = "coffee"
if item in prices:
    print(prices[item])
else:
    print(item, "not on the menu")

# EAFP
try:
    print(prices[item])
except KeyError:
    print(item, "not on the menu")

# Often the neatest of all: a method that handles the missing case
print(prices.get(item, "not on the menu"))`
        }
      ]
    }
  ],
  mistakes: [
    'Catching everything with a bare <code>except:</code>, which hides real bugs.',
    'Putting too much code inside <code>try</code>, so you catch errors you did not expect from lines you did not mean to protect.',
    'Returning a "magic" value like -1 or None on failure instead of raising a clear exception.',
    'Reading a traceback from the top: the real error is on the last line.',
    'Inheriting custom exceptions from <code>BaseException</code> instead of <code>Exception</code>.'
  ],
  recap: [
    'Uncaught exceptions stop the program with a traceback; read it bottom-up.',
    '<code>try</code> / <code>except Type as e</code> handles specific errors.',
    '<code>else</code> runs on success; <code>finally</code> always runs.',
    '<code>raise ValueError("message")</code> rejects bad input early; <code>raise ... from e</code> chains errors.',
    'Custom exceptions: <code>class MyError(Exception): pass</code>, grouped under a shared base class.'
  ],
  exercises: [
    {
      id: 'exc-to-int',
      title: 'Safe conversion',
      instructions: `<p>Write <code>to_int(text, default=0)</code> that returns <code>int(text)</code>, or <code>default</code> if the text is not a whole number. Use <code>try</code>/<code>except ValueError</code>.</p>`,
      starter: py`def to_int(text, default=0):
    return int(text)`,
      hint: 'Wrap return int(text) in try:, then except ValueError: return default.',
      solution: py`def to_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default`,
      tests: py`
test('"42"', lambda: assert_equal(to_int("42"), 42))
test('"abc"', lambda: assert_equal(to_int("abc"), 0))
test('default', lambda: assert_equal(to_int("4.5", -1), -1))
test('uses try', lambda: assert_true(uses("Try"), "Use try/except."))
test('catches only ValueError', lambda: assert_true("except ValueError" in source, "Catch ValueError specifically, not everything."))
`
    },
    {
      id: 'exc-raise',
      title: 'Validate a percentage',
      instructions: `<p>Write <code>percent(part, whole)</code> that returns <code>part / whole * 100</code>, rounded to 1 decimal place. It must <b>raise</b>:</p>
        <ul><li><code>ValueError</code> if <code>whole</code> is 0 or less,</li><li><code>ValueError</code> if <code>part</code> is negative or bigger than <code>whole</code>.</li></ul>`,
      starter: py`def percent(part, whole):
    return round(part / whole * 100, 1)`,
      hint: 'if whole <= 0: raise ValueError("whole must be positive"). Then the same idea for part.',
      solution: py`def percent(part, whole):
    if whole <= 0:
        raise ValueError("whole must be positive")
    if part < 0 or part > whole:
        raise ValueError("part must be between 0 and whole")
    return round(part / whole * 100, 1)`,
      tests: py`
test('3 of 8', lambda: assert_equal(percent(3, 8), 37.5))
test('whole is 0', lambda: assert_raises(ValueError, percent, 1, 0))
test('negative part', lambda: assert_raises(ValueError, percent, -1, 10))
test('part too big', lambda: assert_raises(ValueError, percent, 11, 10))
test('0 of 5', lambda: assert_equal(percent(0, 5), 0.0))
`
    },
    {
      id: 'exc-finally',
      title: 'Always log',
      instructions: `<p>Write <code>run(task)</code>, where <code>task</code> is a function with no arguments. It should:</p>
        <ul><li>call <code>task()</code> and return <code>"ok: "</code> + its result as text;</li>
        <li>if it raises any <code>Exception</code>, return <code>"failed: "</code> + the exception's class name (e.g. <code>"failed: ZeroDivisionError"</code>);</li>
        <li>in every case, append the task's <code>__name__</code> to the global list <code>log</code>, using <code>finally</code>.</li></ul>`,
      starter: py`log = []

def run(task):
    pass`,
      hint: 'try: return "ok: " + str(task()) / except Exception as e: return "failed: " + type(e).__name__ / finally: log.append(task.__name__)',
      solution: py`log = []

def run(task):
    try:
        return "ok: " + str(task())
    except Exception as e:
        return "failed: " + type(e).__name__
    finally:
        log.append(task.__name__)`,
      tests: py`
def good(): return 42
def bad(): return 1 / 0
def worse(): return [][3]
test('success', lambda: assert_equal(run(good), "ok: 42"))
test('ZeroDivisionError', lambda: assert_equal(run(bad), "failed: ZeroDivisionError"))
test('IndexError', lambda: assert_equal(run(worse), "failed: IndexError"))
test('log via finally', lambda: (assert_equal(run.__globals__["log"][-3:], ["good", "bad", "worse"]), assert_true(uses("Try") and "finally" in source, "Use finally to log.")))
`
    },
    {
      id: 'exc-custom',
      title: 'A custom exception',
      instructions: `<p>Create a custom exception <code>InsufficientFunds</code> (inheriting from <code>Exception</code>). Then write <code>pay(balance, amount)</code> that returns the new balance, or raises <code>InsufficientFunds</code> with the message <code>"need X more"</code> (X = how much is missing) when the amount is too large.</p>`,
      starter: py`# define InsufficientFunds here

def pay(balance, amount):
    return balance - amount`,
      hint: 'class InsufficientFunds(Exception): pass. Then: if amount > balance: raise InsufficientFunds(f"need {amount - balance} more")',
      solution: py`class InsufficientFunds(Exception):
    pass

def pay(balance, amount):
    if amount > balance:
        raise InsufficientFunds(f"need {amount - balance} more")
    return balance - amount`,
      tests: py`
test('is an Exception', lambda: assert_true(issubclass(InsufficientFunds, Exception)))
test('pays', lambda: assert_equal(pay(50, 20), 30))
test('raises with message', lambda: assert_raises(InsufficientFunds, pay, 50, 80, match="need 30 more"))
test('exact amount is fine', lambda: assert_equal(pay(10, 10), 0))
`
    }
  ],
  quiz: [
    { q: 'Where is the most useful line of a traceback?', options: ['The first line', 'The last line', 'The middle', 'It is always blank'], answer: 1, explain: 'The last line names the exception type and message.' },
    { q: 'When does an <code>else</code> block after <code>try</code> run?', options: ['Always', 'Only if an exception was raised', 'Only if no exception was raised', 'Never'], answer: 2, explain: '<code>else</code> is the "it worked" branch.' },
    { q: 'When does <code>finally</code> run?', options: ['Only on success', 'Only on error', 'Always', 'Only if there is no except'], answer: 2, explain: 'It runs on the way out in every case, even after a return.' },
    { q: 'What does this print?<pre>try:\n    print(int("x"))\nexcept ValueError:\n    print("A")\nexcept Exception:\n    print("B")</pre>', options: ['A', 'B', 'A then B', 'Nothing, it crashes'], answer: 0, explain: 'The first matching except wins, and only one runs.' },
    { q: 'Why avoid a bare <code>except:</code>?', options: ['It is slower', 'It is a syntax error', 'It hides bugs you did not expect, even typos', 'It only catches KeyError'], answer: 2, explain: 'It swallows every error, so real mistakes go unnoticed.' },
    { q: 'How do you define a custom exception?', options: ['<code>def MyError(): raise</code>', '<code>class MyError(Exception): pass</code>', '<code>MyError = Error()</code>', '<code>exception MyError</code>'], answer: 1, explain: 'A class that inherits from Exception (or one of its subclasses).' },
    { q: '<code>except LookupError</code> also catches...', options: ['ValueError', 'KeyError and IndexError', 'Every exception', 'Only LookupError itself'], answer: 1, explain: 'KeyError and IndexError both inherit from LookupError.' }
  ],
  project: {
    id: 'exc-calculator',
    title: 'Project: A calculator that never crashes',
    instructions: `<p>Write <code>calculate(line)</code> for lines like <code>"12 * 4"</code>: a number, a space, one of <code>+ - * /</code>, a space, a number. Numbers may be decimals. Return the result as a float. On bad input, <b>raise</b> a custom <code>CalcError</code> (inherit from <code>Exception</code>) with one of these exact messages:</p>
      <ul>
        <li><code>"expected: number op number"</code> if the line does not split into exactly 3 parts,</li>
        <li><code>"not a number: X"</code> if a number part cannot be converted (X is that part),</li>
        <li><code>"unknown operator: X"</code>,</li>
        <li><code>"division by zero"</code> (catch <code>ZeroDivisionError</code> and raise <code>CalcError ... from e</code>).</li>
      </ul>
      <p>Then write <code>run_all(lines)</code> that returns a list of strings: <code>"12 * 4 = 48.0"</code> for good lines and <code>"12 / 0 -> error: division by zero"</code> for bad ones.</p>`,
    starter: py`class CalcError(Exception):
    pass

def calculate(line):
    pass

def run_all(lines):
    pass`,
    hint: 'parts = line.split(). Convert each number in its own try/except ValueError. Use a dict of operators to lambdas, or if/elif.',
    solution: py`class CalcError(Exception):
    pass

def to_number(text):
    try:
        return float(text)
    except ValueError:
        raise CalcError(f"not a number: {text}") from None

def calculate(line):
    parts = line.split()
    if len(parts) != 3:
        raise CalcError("expected: number op number")
    a, op, b = parts
    a, b = to_number(a), to_number(b)
    ops = {"+": lambda: a + b, "-": lambda: a - b, "*": lambda: a * b, "/": lambda: a / b}
    if op not in ops:
        raise CalcError(f"unknown operator: {op}")
    try:
        return ops[op]()
    except ZeroDivisionError as e:
        raise CalcError("division by zero") from e

def run_all(lines):
    results = []
    for line in lines:
        try:
            results.append(f"{line} = {calculate(line)}")
        except CalcError as e:
            results.append(f"{line} -> error: {e}")
    return results`,
    tests: py`
test('multiply', lambda: assert_equal(calculate("12 * 4"), 48.0))
test('decimals', lambda: assert_close(calculate("2.5 + 0.25"), 2.75))
test('three parts', lambda: assert_raises(CalcError, calculate, "1 +", match="expected: number op number"))
test('not a number', lambda: assert_raises(CalcError, calculate, "1 + x", match="not a number: x"))
test('unknown operator', lambda: assert_raises(CalcError, calculate, "2 ^ 3", match="unknown operator: ^"))
test('division by zero', lambda: assert_raises(CalcError, calculate, "5 / 0", match="division by zero"))
test('CalcError is an Exception', lambda: assert_true(issubclass(CalcError, Exception)))
test('run_all', lambda: assert_equal(run_all(["12 * 4", "12 / 0", "hi"]), ["12 * 4 = 48.0", "12 / 0 -> error: division by zero", "hi -> error: expected: number op number"]))
`,
    stretch: ['Support <code>**</code> and <code>%</code>.', 'Read lines with <code>input()</code> in a loop until the user types <code>quit</code>.']
  }
});
