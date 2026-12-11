window.LESSONS.push({
  id: 'modules',
  title: 'Modules and Packages',
  summary: 'Split code across files, the different ways to import, what if __name__ == "__main__" is for, packages, the standard library, and installing third-party packages with pip.',
  sections: [
    {
      heading: 'A module is a .py file',
      html: `
        <p>Any <code>.py</code> file is a <b>module</b>. <code>import name</code> runs that file once and gives you its functions, classes and variables as <code>name.something</code>. Splitting a program into modules keeps each file focused and lets you reuse code.</p>
        <p>In this example a file <code>geometry.py</code> already exists next to your code.</p>`,
      examples: [
        {
          code: py`import geometry

print(geometry.PI)
print(geometry.circle_area(2))
print(geometry.__name__)`,
          files: { 'geometry.py': 'PI = 3.14159\n\ndef circle_area(r):\n    return PI * r * r\n\ndef square_area(side):\n    return side * side\n' }
        }
      ]
    },
    {
      heading: 'Ways to import',
      html: `
        <table class="tbl">
          <tr><th>Form</th><th>You write</th></tr>
          <tr><td><code>import math</code></td><td><code>math.sqrt(2)</code>: clear where it came from</td></tr>
          <tr><td><code>from math import sqrt, pi</code></td><td><code>sqrt(2)</code>: shorter</td></tr>
          <tr><td><code>import numpy as np</code></td><td><code>np.array(...)</code>: a short alias</td></tr>
          <tr><td><code>from math import *</code></td><td>everything, but avoid: you can't tell where names come from</td></tr>
        </table>
        <p>A module runs only on the <b>first</b> import; later imports reuse the same module object, saved in <code>sys.modules</code>.</p>`,
      examples: [
        {
          code: py`import math
from statistics import mean, median
import datetime as dt
from collections import Counter as C

print(math.sqrt(16), math.floor(2.7))
print(mean([3, 5, 10]), median([3, 5, 10]))
print(dt.date(2026, 1, 1).strftime("%A"))
print(C("banana").most_common(1))`
        },
        {
          caption: 'Module code runs only once, however many times you import it.',
          code: py`import greet
import greet
from greet import hello
print(hello("Ada"))`,
          files: { 'greet.py': 'print("(greet.py is running)")\n\ndef hello(name):\n    return f"Hello, {name}!"\n' }
        }
      ]
    },
    {
      heading: 'if __name__ == "__main__"',
      html: `
        <p>Every module has a <code>__name__</code>. When you <b>run</b> a file directly, its <code>__name__</code> is <code>"__main__"</code>. When it is <b>imported</b>, <code>__name__</code> is the module's name.</p>
        <p>So code under <code>if __name__ == "__main__":</code> runs when the file is the program, but not when another file imports it. Use it for demos, tests or a command-line entry point.</p>`,
      examples: [
        {
          code: py`import temps

print(temps.c_to_f(100))
print("my __name__ is", __name__)`,
          files: { 'temps.py': 'def c_to_f(c):\n    return c * 9 / 5 + 32\n\nif __name__ == "__main__":\n    # only when run directly, not on import\n    print("Demo:", c_to_f(37))\n' }
        }
      ],
      tip: 'A common layout: define functions at the top, then put the code that "does things" in a <code>main()</code> function, and finish with <code>if __name__ == "__main__": main()</code>.'
    },
    {
      heading: 'Packages',
      html: `
        <p>A <b>package</b> is a folder of modules, usually with an <code>__init__.py</code> file (which runs when the package is imported). Import its modules with dots.</p>
        <pre>shop/
    __init__.py
    prices.py
    tax.py</pre>
        <p>Inside a package, modules can import each other with <b>relative imports</b>: <code>from .prices import total</code>.</p>`,
      examples: [
        {
          code: py`from shop.prices import total
from shop import tax
import shop

basket = [4.0, 6.5]
print(total(basket))
print(tax.with_vat(total(basket)))
print(shop.VERSION)`,
          files: {
            'shop/__init__.py': 'VERSION = "1.0"\n',
            'shop/prices.py': 'def total(items):\n    return sum(items)\n',
            'shop/tax.py': 'from .prices import total\n\nRATE = 0.2\n\ndef with_vat(amount):\n    return round(amount * (1 + RATE), 2)\n'
          }
        }
      ]
    },
    {
      heading: 'The standard library',
      html: `
        <p>Python comes "batteries included": hundreds of modules ship with it. A few you will use constantly:</p>
        <table class="tbl">
          <tr><th>Module</th><th>For</th></tr>
          <tr><td><code>math</code>, <code>statistics</code>, <code>random</code></td><td>numbers, averages, randomness</td></tr>
          <tr><td><code>datetime</code></td><td>dates and times</td></tr>
          <tr><td><code>collections</code>, <code>itertools</code>, <code>functools</code></td><td>extra containers and tools (Chapter 6)</td></tr>
          <tr><td><code>pathlib</code>, <code>os</code>, <code>shutil</code></td><td>files and folders</td></tr>
          <tr><td><code>json</code>, <code>csv</code>, <code>re</code></td><td>data formats and text patterns</td></tr>
          <tr><td><code>sys</code></td><td>the interpreter: version, path, argv</td></tr>
        </table>
        <p>Use <code>dir(module)</code> to list what is inside, and <code>help(name)</code> to read its documentation.</p>`,
      examples: [
        {
          code: py`import random, sys
from datetime import date, timedelta

random.seed(1)                       # same "random" numbers every run
print(random.randint(1, 6), random.choice(["red", "green", "blue"]))
deck = list(range(1, 11)); random.shuffle(deck); print(deck)

today = date(2026, 12, 10)
print(today + timedelta(days=30), (date(2027, 1, 1) - today).days, "days to new year")

print(sys.version.split()[0])
print([name for name in dir(random) if not name.startswith("_")][:8])`
        }
      ]
    },
    {
      heading: 'Third-party packages and pip',
      html: `
        <p>Beyond the standard library, over half a million packages live on <b>PyPI</b> (the Python Package Index): <code>requests</code> for the web, <code>pandas</code> for data, <code>flask</code> and <code>django</code> for web apps, <code>pytest</code> for testing.</p>
        <p>On your own computer you install them with <b>pip</b>, inside a <b>virtual environment</b> so each project has its own set of packages:</p>
        <pre>python -m venv .venv            # create the environment once
source .venv/bin/activate       # macOS / Linux  (Windows: .venv\\Scripts\\activate)
python -m pip install requests  # install into it
python -m pip freeze > requirements.txt   # record what you use</pre>
        <p>This course runs Python in your browser, so pip is not available here; everything in these lessons uses the standard library.</p>`,
      examples: [
        {
          caption: 'This is how a script that uses requests would look on your computer.',
          noRun: true,
          code: py`import requests

r = requests.get("https://api.github.com/repos/python/cpython")
data = r.json()
print(data["stargazers_count"], "stars")`
        }
      ]
    }
  ],
  mistakes: [
    'Naming your own file after a module you need (e.g. <code>random.py</code>), so <code>import random</code> imports your file instead.',
    'Using <code>from module import *</code> and losing track of where names come from.',
    'Putting demo code at the top level of a module, so it runs on every import. Guard it with <code>if __name__ == "__main__":</code>.',
    'Installing packages globally instead of in a virtual environment.',
    'Expecting a module to re-run on a second import.'
  ],
  recap: [
    'A module is a .py file; a package is a folder of modules with <code>__init__.py</code>.',
    '<code>import m</code>, <code>from m import x</code>, <code>import m as alias</code>.',
    'Modules run once on first import and are cached in <code>sys.modules</code>.',
    '<code>__name__ == "__main__"</code> only when the file is run directly.',
    'Lean on the standard library first; install others with pip in a venv.'
  ],
  exercises: [
    {
      id: 'mod-use',
      title: 'Use a module',
      instructions: `<p>A module <code>textkit.py</code> is ready. It has <code>shout(text)</code> and <code>count_vowels(text)</code>. Import it and write <code>describe(text)</code> that returns <code>"SHOUTED! (N vowels)"</code> using both functions, e.g. <code>describe("hello")</code> gives <code>"HELLO! (2 vowels)"</code>.</p>`,
      files: { 'textkit.py': 'def shout(text):\n    return text.upper() + "!"\n\ndef count_vowels(text):\n    return sum(1 for ch in text.lower() if ch in "aeiou")\n' },
      starter: py`# import textkit here

def describe(text):
    pass

print(describe("hello"))`,
      hint: 'import textkit, then return f"{textkit.shout(text)} ({textkit.count_vowels(text)} vowels)"',
      solution: py`import textkit

def describe(text):
    return f"{textkit.shout(text)} ({textkit.count_vowels(text)} vowels)"

print(describe("hello"))`,
      tests: py`
test('hello', lambda: assert_equal(describe("hello"), "HELLO! (2 vowels)"))
test('Python', lambda: assert_equal(describe("Python"), "PYTHON! (1 vowels)"))
test('uses textkit', lambda: assert_true(calls("shout") or "textkit" in source, "Import and use textkit."))
`
    },
    {
      id: 'mod-write',
      title: 'Write a module',
      instructions: `<p>Write a module by creating a file! Write the text of a module into <code>mathx.py</code> (use <code>open(..., "w")</code>) that defines <code>double(n)</code> and <code>CONSTANT = 42</code>. Then <code>import mathx</code> and print <code>mathx.double(mathx.CONSTANT)</code>.</p>`,
      starter: py`code = '''
def double(n):
    return n * 2
'''

# write code to mathx.py, then import it`,
      hint: 'Add CONSTANT = 42 to the code text, write it with open("mathx.py", "w"), then import mathx after the with block.',
      solution: py`code = '''
CONSTANT = 42

def double(n):
    return n * 2
'''

with open("mathx.py", "w", encoding="utf-8") as f:
    f.write(code)

import mathx
print(mathx.double(mathx.CONSTANT))`,
      tests: py`
test('prints 84', lambda: assert_equal(output(), ["84"]))
test('mathx module works', lambda: (assert_equal(mathx.double(5), 10), assert_equal(mathx.CONSTANT, 42)))
`
    },
    {
      id: 'mod-main',
      title: 'The main guard',
      instructions: `<p>The module <code>units.py</code> prints a demo line every time it is imported, which is annoying. Fix it: change the text in <code>fixed</code> (the new contents of units.py) so the demo only runs when the file is run directly. The code then writes the file and imports it; the import must print nothing.</p>`,
      starter: py`fixed = '''
def km_to_miles(km):
    return round(km * 0.621371, 2)

print("demo:", km_to_miles(10))
'''

with open("units.py", "w", encoding="utf-8") as f:
    f.write(fixed)

import units
print(units.km_to_miles(5))`,
      hint: 'Indent the print under if __name__ == "__main__":',
      solution: py`fixed = '''
def km_to_miles(km):
    return round(km * 0.621371, 2)

if __name__ == "__main__":
    print("demo:", km_to_miles(10))
'''

with open("units.py", "w", encoding="utf-8") as f:
    f.write(fixed)

import units
print(units.km_to_miles(5))`,
      tests: py`
test('import prints nothing', lambda: assert_equal(output(), ["3.11"]))
test('guard present', lambda: assert_true('__name__ == "__main__"' in fixed or "__name__ == '__main__'" in fixed, "Add the main guard."))
`
    },
    {
      id: 'mod-stdlib',
      title: 'Standard library dates',
      instructions: `<p>Using <code>datetime</code>, write <code>days_until(today, month, day)</code>: how many days from the date <code>today</code> until the next <code>month</code>/<code>day</code> (0 if it is today). If this year's date has passed, use next year's.</p>`,
      starter: py`from datetime import date

def days_until(today, month, day):
    pass

print(days_until(date(2026, 12, 10), 12, 25))`,
      hint: 'target = date(today.year, month, day); if target < today: target = date(today.year + 1, month, day). return (target - today).days',
      solution: py`from datetime import date

def days_until(today, month, day):
    target = date(today.year, month, day)
    if target < today:
        target = date(today.year + 1, month, day)
    return (target - today).days

print(days_until(date(2026, 12, 10), 12, 25))`,
      tests: py`
test('Christmas', lambda: assert_equal(days_until(date(2026, 12, 10), 12, 25), 15))
test('next year', lambda: assert_equal(days_until(date(2026, 12, 10), 1, 1), 22))
test('today', lambda: assert_equal(days_until(date(2026, 3, 5), 3, 5), 0))
test('leap year', lambda: assert_equal(days_until(date(2028, 2, 1), 3, 1), 29))
`
    }
  ],
  quiz: [
    { q: 'What is a module?', options: ['A folder', 'Any .py file', 'A function', 'A class'], answer: 1, explain: 'Any Python file can be imported as a module.' },
    { q: 'What is <code>__name__</code> inside a file you run directly?', options: ['The file name', '"__main__"', '"main"', 'None'], answer: 1, explain: 'It is "__main__" for the program being run, and the module name when imported.' },
    { q: 'You import the same module three times. How often does its code run?', options: ['Three times', 'Once', 'Never', 'Twice'], answer: 1, explain: 'Modules are cached in sys.modules after the first import.' },
    { q: 'What marks a folder as a regular package?', options: ['setup.py', '__init__.py', 'main.py', 'package.json'], answer: 1, explain: '__init__.py runs when the package is imported.' },
    { q: 'You named your file <code>random.py</code>. What happens to <code>import random</code> in it?', options: ['Works normally', 'It imports your own file, not the standard one', 'SyntaxError', 'Python renames it'], answer: 1, explain: 'Your folder is searched first, so your file shadows the standard module.' },
    { q: 'Why use a virtual environment?', options: ['It makes Python faster', 'Each project gets its own installed packages', 'It is required by pip', 'It hides your code'], answer: 1, explain: 'It keeps package versions for different projects apart.' }
  ],
  project: {
    id: 'mod-package',
    title: 'Project: Build a small package',
    instructions: `<p>Create a package called <code>bank</code> by <b>writing its files</b> from your code, then use it.</p>
      <ul>
        <li><code>bank/__init__.py</code> sets <code>NAME = "PyBank"</code>.</li>
        <li><code>bank/interest.py</code> defines <code>compound(principal, rate, years)</code> returning <code>principal * (1 + rate) ** years</code> rounded to 2 places.</li>
        <li><code>bank/report.py</code> uses a <b>relative import</b> (<code>from .interest import compound</code>) and defines <code>summary(principal, rate, years)</code> returning <code>"1000 at 5% for 3 years -> 1157.63"</code> (rate shown as a whole percent).</li>
      </ul>
      <p>Write a helper <code>write(path, text)</code> that creates folders as needed (<code>Path(path).parent.mkdir(parents=True, exist_ok=True)</code>). After writing the files, <code>import bank</code> and <code>from bank.report import summary</code>.</p>`,
    starter: py`from pathlib import Path

def write(path, text):
    pass

# write the three files, then import and use them
`,
    hint: 'Write each file as a triple-quoted string. For the rate: f"{rate * 100:g}%" turns 0.05 into "5%".',
    solution: py`from pathlib import Path

def write(path, text):
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")

write("bank/__init__.py", 'NAME = "PyBank"\n')
write("bank/interest.py", '''
def compound(principal, rate, years):
    return round(principal * (1 + rate) ** years, 2)
''')
write("bank/report.py", '''
from .interest import compound

def summary(principal, rate, years):
    return f"{principal} at {rate * 100:g}% for {years} years -> {compound(principal, rate, years)}"
''')

import bank
from bank.report import summary
print(bank.NAME)
print(summary(1000, 0.05, 3))`,
    tests: py`
import importlib
test('package name', lambda: assert_equal(importlib.import_module("bank").NAME, "PyBank"))
test('compound', lambda: assert_equal(importlib.import_module("bank.interest").compound(1000, 0.05, 3), 1157.63))
test('summary', lambda: assert_equal(importlib.import_module("bank.report").summary(1000, 0.05, 3), "1000 at 5% for 3 years -> 1157.63"))
test('relative import', lambda: assert_true("from .interest import" in __import__("pathlib").Path("bank/report.py").read_text(), "report.py should use: from .interest import compound"))
`,
    stretch: ['Add <code>bank/loans.py</code> with a monthly payment formula.', 'Give the package a <code>__all__</code> list and test <code>from bank import *</code>.']
  }
});
