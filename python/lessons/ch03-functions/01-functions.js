window.LESSONS.push({
  id: 'functions',
  title: 'Defining Functions',
  summary: 'Package code into reusable functions: def, parameters, return values, None, docstrings and good function design.',
  sections: [
    {
      heading: 'What is a function?',
      html: `
        <p>A <b>function</b> is a named, reusable block of code. You have used many already: <code>print</code>, <code>len</code>, <code>sorted</code>. Now you will write your own.</p>
        <p>Think of a function as a <b>machine</b>: inputs go in (the <b>arguments</b>), it does its work, and an output comes back (the <b>return value</b>).</p>
        <p>Functions help you:</p>
        <ul>
          <li><b>Avoid repeating yourself</b> (the "DRY" rule: Don't Repeat Yourself).</li>
          <li><b>Name an idea</b>: <code>is_valid_email(x)</code> explains itself.</li>
          <li><b>Test pieces</b> of a program on their own.</li>
        </ul>`,
      examples: [
        {
          code: py`def greet(name):
    return f"Hello, {name}!"

print(greet("Ada"))
print(greet("Grace"))
message = greet("Linus")
print(message.upper())`
        }
      ]
    },
    {
      heading: 'def, parameters and return',
      html: `
        <p>The parts of a function definition:</p>
        <pre>def name(parameter1, parameter2):
    """What the function does."""   # docstring (optional, recommended)
    ...body...
    return result</pre>
        <ul>
          <li><code>def</code> starts the definition; the body is indented.</li>
          <li><b>Parameters</b> are the names in the brackets. When you call the function, the <b>arguments</b> you pass are bound to them.</li>
          <li><code>return</code> sends a value back <b>and ends the function immediately</b>.</li>
          <li>Defining a function does not run it. It runs each time you <b>call</b> it with <code>()</code>.</li>
        </ul>`,
      examples: [
        {
          code: py`def area(width, height):
    """Return the area of a rectangle."""
    return width * height

print(area(3, 4))
print(area(10, 2.5))
total = area(2, 2) + area(1, 5)
print(total)`
        },
        {
          caption: 'return stops the function at once. Useful for early exits:',
          code: py`def describe(n):
    if n < 0:
        return "negative"
    if n == 0:
        return "zero"
    return "positive"     # only reached if n > 0

for n in (-3, 0, 8):
    print(n, describe(n))`
        }
      ]
    },
    {
      heading: 'print versus return',
      html: `
        <p>This trips up every beginner. <code>print</code> <b>shows</b> a value on the screen, for a human. <code>return</code> <b>hands the value back</b> to the code that called the function, so it can be stored and used.</p>
        <p>A function with no <code>return</code> (or a bare <code>return</code>) returns <code>None</code>.</p>`,
      examples: [
        {
          code: py`def add_print(a, b):
    print(a + b)

def add_return(a, b):
    return a + b

x = add_print(2, 3)     # shows 5, but gives back None
y = add_return(2, 3)    # shows nothing, gives back 5
print("x is", x)
print("y is", y)
print(add_return(add_return(1, 2), 10))   # return values can be reused`
        }
      ]
    },
    {
      heading: 'Docstrings and help',
      html: `
        <p>A string on the first line of a function is its <b>docstring</b>. Tools and <code>help()</code> show it. Describe what the function does, its parameters, and what it returns.</p>`,
      examples: [
        {
          code: py`def bmi(weight, height):
    """Return the body mass index.

    weight: kilograms
    height: metres
    """
    return weight / height ** 2

print(bmi.__doc__)
print(round(bmi(70, 1.75), 1))`
        }
      ]
    },
    {
      heading: 'Functions are values',
      html: `
        <p>In Python, a function is an object like any other. Its name is just a variable that refers to it. You can store functions in variables and lists, and pass them to other functions (Lesson 3.4 builds on this). Note the difference: <code>greet</code> is the function; <code>greet()</code> <b>calls</b> it.</p>`,
      examples: [
        {
          code: py`def shout(text):
    return text.upper() + "!"

say = shout             # no brackets: the function itself
print(say("hi"))
print(shout)            # <function shout at 0x...>
tools = [str.upper, str.lower, shout]
for tool in tools:
    print(tool("Python"))`
        }
      ]
    },
    {
      heading: 'Designing good functions',
      html: `
        <ul>
          <li><b>One job</b> per function. If you need "and" to describe it, consider splitting it.</li>
          <li><b>Verb names</b> for actions (<code>send_email</code>), questions for True/False (<code>is_empty</code>, <code>has_access</code>).</li>
          <li><b>Return, do not print</b>, unless printing is the job. Returned values are easier to test and reuse.</li>
          <li><b>Use parameters</b> instead of reaching for outside variables.</li>
          <li>Keep functions short: if it scrolls off the screen, split it.</li>
        </ul>`,
      examples: [
        {
          code: py`def parse_price(text):
    """'$1,234.50' -> 1234.5"""
    return float(text.replace("$", "").replace(",", ""))

def add_tax(amount, rate=0.08):
    return round(amount * (1 + rate), 2)

def format_money(amount):
    return f"\${amount:,.2f}"

# small functions snap together like building blocks
print(format_money(add_tax(parse_price("$1,234.50"))))`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting <code>return</code>, so the function gives back <code>None</code>.',
    'Printing inside a function when the caller needs the value. Return it instead.',
    'Writing <code>result = my_function</code> (no brackets) when you meant to call it.',
    'Putting code after <code>return</code> and expecting it to run. It never will.',
    'Calling a function before the <code>def</code> line has run.'
  ],
  recap: [
    '<code>def name(params):</code> defines; <code>name(args)</code> calls.',
    '<code>return</code> sends a value back and ends the function; no return means <code>None</code>.',
    'print shows; return gives back. Prefer return.',
    'Docstrings document a function; <code>help(f)</code> shows them.',
    'Functions are values: store them and pass them around.'
  ],
  exercises: [
    {
      id: 'fn-max3',
      title: 'Largest of three',
      instructions: `<p>Write <code>largest(a, b, c)</code> that returns the largest of three numbers <b>without</b> using the built-in <code>max</code>.</p>`,
      starter: py`def largest(a, b, c):
    pass`,
      hint: 'Start with best = a. If b > best: best = b. Same for c. Return best.',
      solution: py`def largest(a, b, c):
    best = a
    if b > best:
        best = b
    if c > best:
        best = c
    return best`,
      tests: py`
test('largest(1, 2, 3)', lambda: assert_equal(largest(1, 2, 3), 3))
test('largest(9, 2, 3)', lambda: assert_equal(largest(9, 2, 3), 9))
test('largest(-1, -5, -2)', lambda: assert_equal(largest(-1, -5, -2), -1))
test('does not use max()', lambda: assert_true(not calls("max"), "Solve it without max()."))
`
    },
    {
      id: 'fn-return-not-print',
      title: 'Return, do not print',
      instructions: `<p>This function prints the result instead of returning it, so <code>double(4) + 1</code> crashes. Fix it so it <b>returns</b> the value and prints nothing.</p>`,
      starter: py`def double(n):
    print(n * 2)`,
      hint: 'Replace print(...) with return ...',
      solution: py`def double(n):
    return n * 2`,
      tests: py`
test('double(4) is 8', lambda: assert_equal(double(4), 8))
test('double(4) + 1 is 9', lambda: assert_equal(double(4) + 1, 9))
test('prints nothing', lambda: assert_equal(captured(double, 4), []))
`
    },
    {
      id: 'fn-vowel',
      title: 'Helper functions',
      instructions: `<p>Write two functions:</p><ul><li><code>is_vowel(ch)</code>: True if <code>ch</code> is a vowel (a, e, i, o, u, upper or lower case).</li><li><code>strip_vowels(text)</code>: return the text with all vowels removed. It must <b>use</b> <code>is_vowel</code>.</li></ul>`,
      starter: py`def is_vowel(ch):
    pass

def strip_vowels(text):
    pass`,
      hint: 'is_vowel: return ch.lower() in "aeiou". strip_vowels: "".join(ch for ch in text if not is_vowel(ch))',
      solution: py`def is_vowel(ch):
    return ch.lower() in "aeiou"

def strip_vowels(text):
    return "".join(ch for ch in text if not is_vowel(ch))`,
      tests: py`
test('is_vowel("E")', lambda: assert_equal(is_vowel("E"), True))
test('is_vowel("x")', lambda: assert_equal(is_vowel("x"), False))
test('strip_vowels', lambda: assert_equal(strip_vowels("Hello World"), "Hll Wrld"))
test('strip_vowels uses is_vowel', lambda: assert_true(source.count("is_vowel(") >= 2, "Call is_vowel inside strip_vowels."))
`
    },
    {
      id: 'fn-early-return',
      title: 'Early return',
      instructions: `<p>Write <code>first_negative(nums)</code>: return the first negative number in the list, or <code>None</code> if there is none. Return as soon as you find it.</p>`,
      starter: py`def first_negative(nums):
    pass`,
      hint: 'for n in nums: if n < 0: return n. After the loop: return None.',
      solution: py`def first_negative(nums):
    for n in nums:
        if n < 0:
            return n
    return None`,
      tests: py`
test('[3, -1, -5]', lambda: assert_equal(first_negative([3, -1, -5]), -1))
test('no negatives', lambda: assert_equal(first_negative([1, 2]), None))
test('empty', lambda: assert_equal(first_negative([]), None))
`
    }
  ],
  quiz: [
    { q: 'What does a function return if it has no <code>return</code> statement?', options: ['0', '""', 'None', 'An error'], answer: 2, explain: 'Every function returns something; without return it is None.' },
    { q: 'What prints?<pre>def f():\n    return 1\n    print("hi")\nprint(f())</pre>', options: ['hi then 1', '1', 'hi', 'Nothing'], answer: 1, explain: 'return ends the function, so print("hi") never runs.' },
    { q: 'In <code>def area(w, h):</code>, what are <code>w</code> and <code>h</code>?', options: ['Arguments', 'Parameters', 'Return values', 'Keywords'], answer: 1, explain: 'Names in the definition are parameters; the values you pass when calling are arguments.' },
    { q: 'What is the difference between <code>f</code> and <code>f()</code>?', options: ['None', 'f is the function; f() calls it', 'f() is the function; f calls it', 'f is a string'], answer: 1, explain: 'Without brackets you refer to the function object itself.' },
    { q: 'Why prefer <code>return</code> over <code>print</code> in most functions?', options: ['It is faster', 'The caller can use and test the value', 'print is deprecated', 'return prints too'], answer: 1, explain: 'A returned value can be stored, combined and checked; printed text is just shown.' }
  ],
  project: {
    id: 'fn-converter',
    title: 'Project: Unit converter toolkit',
    instructions: `<p>Build a small toolkit of single-purpose functions, then combine them.</p>
      <ul>
        <li><code>km_to_miles(km)</code> (1 km = 0.621371 miles) and <code>miles_to_km(miles)</code>.</li>
        <li><code>c_to_f(c)</code> and <code>f_to_c(f)</code> (F = C &times; 9/5 + 32).</li>
        <li><code>convert(value, unit)</code>: <code>unit</code> is one of <code>"km"</code>, <code>"mi"</code>, <code>"C"</code>, <code>"F"</code>. Convert to the other unit of the pair and return text like <code>"10 km = 6.21 mi"</code> (the result rounded to 2 decimals; show the input value as given). For an unknown unit return <code>"Unknown unit: X"</code>.</li>
      </ul>
      <p><code>convert</code> must <b>call</b> your four helper functions rather than repeating the formulas.</p>`,
    starter: py`def km_to_miles(km):
    pass

def miles_to_km(miles):
    pass

def c_to_f(c):
    pass

def f_to_c(f):
    pass

def convert(value, unit):
    pass`,
    hint: 'convert: if unit == "km": return f"{value} km = {round(km_to_miles(value), 2)} mi", and so on with elif.',
    solution: py`def km_to_miles(km):
    return km * 0.621371

def miles_to_km(miles):
    return miles / 0.621371

def c_to_f(c):
    return c * 9 / 5 + 32

def f_to_c(f):
    return (f - 32) * 5 / 9

def convert(value, unit):
    if unit == "km":
        return f"{value} km = {round(km_to_miles(value), 2)} mi"
    if unit == "mi":
        return f"{value} mi = {round(miles_to_km(value), 2)} km"
    if unit == "C":
        return f"{value} C = {round(c_to_f(value), 2)} F"
    if unit == "F":
        return f"{value} F = {round(f_to_c(value), 2)} C"
    return f"Unknown unit: {unit}"`,
    tests: py`
test('km_to_miles(10)', lambda: assert_close(km_to_miles(10), 6.21371))
test('miles_to_km(1)', lambda: assert_close(miles_to_km(1), 1.609344, tol=1e-4))
test('c_to_f(100)', lambda: assert_equal(c_to_f(100), 212.0))
test('f_to_c(32)', lambda: assert_equal(f_to_c(32), 0.0))
test('convert km', lambda: assert_equal(convert(10, "km"), "10 km = 6.21 mi"))
test('convert mi', lambda: assert_equal(convert(26.2, "mi"), "26.2 mi = 42.16 km"))
test('convert C', lambda: assert_equal(convert(37, "C"), "37 C = 98.6 F"))
test('convert F', lambda: assert_equal(convert(212, "F"), "212 F = 100.0 C"))
test('unknown unit', lambda: assert_equal(convert(1, "kg"), "Unknown unit: kg"))
test('convert uses the helpers', lambda: assert_true(source.count("km_to_miles(") >= 2 and source.count("f_to_c(") >= 2, "Call your helper functions inside convert."))
`,
    stretch: ['Add kilograms and pounds.', 'Use a dict that maps each unit to (function, other unit) instead of if/elif.']
  }
});
