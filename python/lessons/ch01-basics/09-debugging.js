window.LESSONS.push({
  id: 'debugging',
  title: 'Debugging & Tracebacks',
  summary: 'Read a traceback from the bottom up, recognise the common error types, and find bugs with print, assert and a systematic method.',
  sections: [
    {
      heading: 'Bugs are normal',
      html: `
        <p>Every programmer writes bugs every day. What separates beginners from experienced developers is not fewer bugs, but a <b>method</b> for finding them quickly:</p>
        <ol>
          <li><b>Read the error message.</b> Really read it. It usually says what and where.</li>
          <li><b>Reproduce</b> the bug with the smallest input you can.</li>
          <li><b>Form a guess</b> ("I think <code>total</code> is a string here"), then <b>check it</b> with a print or an assert.</li>
          <li><b>Fix one thing</b> at a time and run again.</li>
        </ol>`
    },
    {
      heading: 'Reading a traceback',
      html: `
        <p>When an exception is not handled, Python prints a <b>traceback</b>: the chain of function calls that led to the error. Read it <b>from the bottom up</b>:</p>
        <ul>
          <li>The <b>last line</b> is the error type and message: <code>ZeroDivisionError: division by zero</code>.</li>
          <li>Just above it is the line where it happened.</li>
          <li>Further up are the callers: who called that function, and who called them.</li>
        </ul>
        <p>Run this example and read the traceback it prints.</p>`,
      examples: [
        {
          expectError: true,
          code: py`def average(numbers):
    return sum(numbers) / len(numbers)

def report(scores):
    return f"Average: {average(scores):.1f}"

print(report([80, 90]))
print(report([]))          # the bug: an empty list`
        }
      ],
      tip: 'The bottom frame is where Python noticed the problem, not always where the mistake is. Here the real mistake is calling report with an empty list.'
    },
    {
      heading: 'The usual suspects',
      html: `
        <table class="tbl">
          <tr><th>Error</th><th>Usually means</th></tr>
          <tr><td><code>NameError</code></td><td>A typo in a name, or using a variable before it is assigned.</td></tr>
          <tr><td><code>TypeError</code></td><td>Mixing types (<code>"3" + 4</code>), or calling a function with the wrong number of arguments.</td></tr>
          <tr><td><code>ValueError</code></td><td>Right type, wrong value: <code>int("abc")</code>.</td></tr>
          <tr><td><code>IndexError</code></td><td>A list position that does not exist (often off by one).</td></tr>
          <tr><td><code>KeyError</code></td><td>A missing dict key. Use <code>.get()</code> or check with <code>in</code>.</td></tr>
          <tr><td><code>AttributeError</code></td><td>The object does not have that method, very often because it is <code>None</code>.</td></tr>
          <tr><td><code>IndentationError</code> / <code>SyntaxError</code></td><td>The code is not valid Python; nothing runs at all.</td></tr>
        </table>`,
      examples: [
        {
          caption: 'A classic: a function that forgot to return, so the caller gets None.',
          expectError: true,
          code: py`def clean(name):
    name.strip().title()        # forgot return!

user = clean("  ada lovelace ")
print(user.upper())`
        }
      ]
    },
    {
      heading: 'print debugging and assert',
      html: `
        <p>The quickest tool is a well-placed <code>print</code>. Print the <b>value and its type</b> with <code>repr</code>, so you can see hidden spaces or strings that look like numbers. The <code>=</code> in an f-string prints the expression and its value: <code>f"{total=}"</code>.</p>
        <p><code>assert condition, "message"</code> stops the program right away if something you believe is true is not. Asserts turn silent wrong answers into loud errors near the cause.</p>
        <p>In a real editor, <code>breakpoint()</code> pauses the program and opens the debugger (pdb), where you can inspect variables and step line by line. VS Code and PyCharm give you the same thing with a click in the margin.</p>`,
      examples: [
        {
          code: py`prices = ["4.50", "3", " 2.25"]
total = 0
for p in prices:
    print(f"{p=}  {type(p).__name__}")
    total += float(p)
print(f"{total=}")`
        },
        {
          expectError: true,
          code: py`def apply_discount(price, percent):
    assert 0 <= percent <= 100, f"percent must be 0-100, got {percent}"
    return price * (1 - percent / 100)

print(apply_discount(80, 25))
print(apply_discount(80, 250))`
        }
      ]
    },
    {
      heading: 'Rubber ducks and bisecting',
      html: `
        <p>Two more techniques that work surprisingly well:</p>
        <ul>
          <li><b>Rubber duck debugging:</b> explain your code, line by line, out loud (to a colleague or a rubber duck). You will often hear yourself say the wrong assumption.</li>
          <li><b>Bisecting:</b> if a long function gives a wrong answer, print the value halfway through. Correct there? The bug is in the second half. Wrong? The first half. Repeat. Each step halves the search.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Reading only the top of a traceback. The useful part is at the bottom.',
    'Changing many things at once, so you cannot tell which change fixed (or broke) it.',
    'Printing a value without repr, so "5" and 5 look the same.',
    'Using assert to check user input. Asserts can be switched off with python -O; raise ValueError instead.'
  ],
  recap: [
    'Read tracebacks bottom up: error type and message, then the line, then the callers.',
    'Know the common errors: NameError, TypeError, ValueError, IndexError, KeyError, AttributeError.',
    'print with <code>f"{x=}"</code> and repr; assert your assumptions.',
    'Reproduce small, guess, check, fix one thing at a time.'
  ],
  exercises: [
    {
      id: 'debug-average',
      title: 'Fix the average',
      instructions: `<p>This function should return the average of the numbers in a list of strings, skipping blank strings, and return <code>0</code> for an empty list. It has three bugs. Run it, read the errors, and fix them.</p>`,
      starter: py`def average(values):
    total = 0
    count = 0
    for v in values:
        if v.strip() == "":
            continue
        total += v
        count += 1
    return total / count`,
      hint: 'Convert with float(v). Return 0 when count is 0. The blank check is fine.',
      solution: py`def average(values):
    total = 0
    count = 0
    for v in values:
        if v.strip() == "":
            continue
        total += float(v)
        count += 1
    if count == 0:
        return 0
    return total / count`,
      tests: py`
test('numbers as text', lambda: assert_equal(average(["2", "4", "9"]), 5.0))
test('skips blanks', lambda: assert_equal(average(["10", " ", "", "20"]), 15.0))
test('empty list', lambda: assert_equal(average([]), 0))
test('only blanks', lambda: assert_equal(average(["", "  "]), 0))
`
    },
    {
      id: 'debug-error-name',
      title: 'Which error?',
      instructions: `<p>Finish <code>error_name(fn)</code>: call <code>fn()</code> and return the <b>name</b> of the exception it raises (like <code>"KeyError"</code>), or <code>"no error"</code> if it runs fine. Then you can test your own predictions about the usual suspects.</p>`,
      starter: py`def error_name(fn):
    fn()
    return "no error"


print(error_name(lambda: int("abc")))`,
      hint: 'try: fn() except Exception as e: return type(e).__name__',
      solution: py`def error_name(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return "no error"


print(error_name(lambda: int("abc")))`,
      tests: py`
test('ValueError', lambda: assert_equal(error_name(lambda: int("abc")), "ValueError"))
test('KeyError', lambda: assert_equal(error_name(lambda: {}["x"]), "KeyError"))
test('IndexError', lambda: assert_equal(error_name(lambda: [1, 2][2]), "IndexError"))
test('TypeError', lambda: assert_equal(error_name(lambda: "3" + 4), "TypeError"))
test('AttributeError', lambda: assert_equal(error_name(lambda: None.upper()), "AttributeError"))
test('ZeroDivisionError', lambda: assert_equal(error_name(lambda: 1 / 0), "ZeroDivisionError"))
test('no error', lambda: assert_equal(error_name(lambda: 1 + 1), "no error"))
`
    }
  ],
  quiz: [
    { q: 'Where do you start reading a Python traceback?', options: ['The first line', 'The last line', 'The middle', 'It does not matter'], answer: 1, explain: 'The last line names the error; the lines above show how you got there.' },
    { q: '<code>int("12a")</code> raises...', options: ['TypeError', 'ValueError', 'NameError', 'SyntaxError'], answer: 1, explain: 'The type (str) is acceptable; the value is not a number.' },
    { q: "<code>'NoneType' object has no attribute 'upper'</code> usually means...", options: ['upper is misspelled', 'A function returned None, probably a missing return', 'Strings have no upper method', 'Out of memory'], answer: 1, explain: 'The variable holds None instead of the string you expected.' },
    { q: 'What does <code>print(f"{total=}")</code> print when total is 7?', options: ['7', 'total=7', '{total=}', 'total'], answer: 1, explain: 'The = specifier prints the expression and its value.' },
    { q: 'Why not use assert to validate user input?', options: ['It is slow', 'Asserts can be turned off with python -O', 'It only works on numbers', 'It prints nothing'], answer: 1, explain: 'Use real exceptions for input checks; asserts are for your own assumptions.' }
  ],
  project: {
    id: 'debug-project',
    title: 'Project: A traceback summariser',
    instructions: `<p>Write <code>summarise(tb)</code>. <code>tb</code> is the text of a Python traceback. Return a dict:</p>
      <ul>
        <li><code>"error"</code>: the exception type from the last line (<code>"ZeroDivisionError"</code>),</li>
        <li><code>"message"</code>: the text after <code>": "</code> on the last line (or <code>""</code> if there is none),</li>
        <li><code>"calls"</code>: the list of function names from the <code>File "...", line N, in NAME</code> lines, in order (outermost first),</li>
        <li><code>"line"</code>: the line number (int) of the <b>last</b> such frame.</li>
      </ul>
      <p>Lines may have extra indentation. Ignore lines that are not frames or the final error.</p>`,
    starter: py`def summarise(tb):
    return {}


TB = """Traceback (most recent call last):
  File "main.py", line 7, in <module>
    print(report([]))
  File "main.py", line 5, in report
    return f"Average: {average(scores):.1f}"
  File "main.py", line 2, in average
    return sum(numbers) / len(numbers)
ZeroDivisionError: division by zero"""
print(summarise(TB))`,
    hint: 'Split into lines and strip each. Frames start with "File " and contain ", line " and ", in ". The error line is the last non-empty line; use partition(": ").',
    solution: py`def summarise(tb):
    lines = [l.strip() for l in tb.strip().splitlines() if l.strip()]
    calls, last_line = [], None
    for l in lines:
        if l.startswith("File ") and ", line " in l and ", in " in l:
            after = l.split(", line ", 1)[1]
            num, name = after.split(", in ", 1)
            calls.append(name)
            last_line = int(num)
    error, _, message = lines[-1].partition(": ")
    return {"error": error, "message": message, "calls": calls, "line": last_line}


TB = """Traceback (most recent call last):
  File "main.py", line 7, in <module>
    print(report([]))
  File "main.py", line 5, in report
    return f"Average: {average(scores):.1f}"
  File "main.py", line 2, in average
    return sum(numbers) / len(numbers)
ZeroDivisionError: division by zero"""
print(summarise(TB))`,
    tests: py`
r = summarise(TB)
test('error type', lambda: assert_equal(r["error"], "ZeroDivisionError"))
test('message', lambda: assert_equal(r["message"], "division by zero"))
test('calls in order', lambda: assert_equal(r["calls"], ["<module>", "report", "average"]))
test('last line number', lambda: assert_equal(r["line"], 2))
tb2 = """Traceback (most recent call last):
      File "app.py", line 40, in main
        load()
      File "app.py", line 12, in load
        data["users"]
    KeyError: 'users'
"""
test('another traceback', lambda: assert_equal(summarise(tb2), {"error": "KeyError", "message": "'users'", "calls": ["main", "load"], "line": 12}))
test('no message', lambda: assert_equal(summarise('Traceback (most recent call last):\n  File "x.py", line 1, in <module>\n    raise StopIteration\nStopIteration')["message"], ""))
`
  }
});
