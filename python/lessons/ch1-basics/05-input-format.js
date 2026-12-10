window.LESSONS.push({
  id: 'input-format',
  title: 'Input, Conversion and f-strings',
  summary: 'Ask the user for input, convert text to numbers, and build beautiful output with f-strings and format specs.',
  sections: [
    {
      heading: 'input() asks the user',
      html: `
        <p><code>input(prompt)</code> shows the prompt, waits for the user to type a line and press Enter, and returns what they typed <b>as a string</b>.</p>
        <p>Here in the course, there is no keyboard prompt while code runs. Instead, an <b>Input</b> box appears under any code that calls <code>input()</code>. Type one answer per line, then press Run. Try changing the answers below.</p>`,
      examples: [
        {
          code: py`name = input("What is your name? ")
color = input("Favourite colour? ")
print("Hi", name + "! I like", color, "too.")`,
          inputs: ['Ada', 'purple']
        }
      ]
    },
    {
      heading: 'input() always gives text',
      html: `
        <p>Even if the user types <code>42</code>, <code>input()</code> returns the string <code>"42"</code>. To do maths, <b>convert</b> it:</p>
        <ul>
          <li><code>int("42")</code> gives 42. <code>int("4.5")</code> fails: it must look like a whole number.</li>
          <li><code>float("4.5")</code> gives 4.5.</li>
          <li><code>str(42)</code> gives <code>"42"</code>; <code>bool(x)</code> gives True or False.</li>
        </ul>`,
      examples: [
        {
          caption: 'Without converting, + joins the text:',
          code: py`a = input("First number: ")
b = input("Second number: ")
print(a + b)              # "12" + "30" = "1230"!
print(int(a) + int(b))    # 42`,
          inputs: ['12', '30']
        },
        {
          caption: 'int() cannot read text that is not a whole number. Read the error:',
          code: py`age = int("twenty")`,
          expectError: true
        }
      ],
      tip: 'Convert right away: <code>age = int(input("Age? "))</code>.'
    },
    {
      heading: 'f-strings',
      html: `
        <p>An <b>f-string</b> has an <code>f</code> before the quotes. Inside it, anything in curly brackets <code>{ }</code> is worked out as Python and put into the text. This is the modern, preferred way to build strings.</p>`,
      examples: [
        {
          code: py`name = "Ada"
age = 36
print(f"{name} is {age} years old.")
print(f"Next year {name} will be {age + 1}.")
print(f"{name.upper()} has {len(name)} letters.")
print(f"{{curly brackets}} need doubling")`
        },
        {
          caption: 'The = trick prints the expression too. Great for debugging:',
          code: py`x = 7
y = 3
print(f"{x=}, {y=}, {x * y=}")`
        }
      ]
    },
    {
      heading: 'Format specs: making numbers look right',
      html: `
        <p>After a colon inside the brackets, a <b>format spec</b> controls how the value looks: <code>{value:spec}</code>.</p>
        <table class="tbl">
          <tr><th>Spec</th><th>Meaning</th><th>Example</th><th>Result</th></tr>
          <tr><td><code>.2f</code></td><td>2 decimal places</td><td><code>f"{3.14159:.2f}"</code></td><td>3.14</td></tr>
          <tr><td><code>,</code></td><td>thousands separator</td><td><code>f"{1234567:,}"</code></td><td>1,234,567</td></tr>
          <tr><td><code>.1%</code></td><td>percentage</td><td><code>f"{0.256:.1%}"</code></td><td>25.6%</td></tr>
          <tr><td><code>&gt;8</code></td><td>right-align in 8 characters</td><td><code>f"{'hi':&gt;8}"</code></td><td><code>      hi</code></td></tr>
          <tr><td><code>&lt;8</code>, <code>^8</code></td><td>left / centre align</td><td><code>f"{'hi':^8}"</code></td><td><code>   hi   </code></td></tr>
          <tr><td><code>05d</code></td><td>pad with zeros to 5 digits</td><td><code>f"{42:05d}"</code></td><td>00042</td></tr>
          <tr><td><code>b</code>, <code>x</code></td><td>binary, hexadecimal</td><td><code>f"{255:x}"</code></td><td>ff</td></tr>
        </table>
        <p>Use the format lab below to try specs live.</p>`,
      examples: [
        {
          code: py`price = 1234.5
print(f"Total: \${price:,.2f}")
print(f"Done: {0.875:.0%}")
for item, cost in [("Tea", 3.5), ("Cake", 12), ("Sandwich", 7.25)]:
    print(f"{item:<10}{cost:>8.2f}")`
        }
      ]
    },
    {
      heading: 'Other ways to format',
      html: `
        <p>You will meet two older styles in other people's code. They still work:</p>
        <ul>
          <li><code>"{} is {}".format(name, age)</code>: the <code>format</code> method.</li>
          <li><code>"%s is %d" % (name, age)</code>: the oldest, C-style formatting.</li>
        </ul>`,
      examples: [
        {
          code: py`name, age = "Ada", 36
print("{} is {}".format(name, age))
print("{0} likes {1}; {1} likes {0}".format("Ann", "Bob"))
print("%s is %d years old" % (name, age))`
        }
      ]
    }
  ],
  mistakes: [
    'Doing maths with <code>input()</code> directly. It returns text, so convert with <code>int()</code> or <code>float()</code>.',
    'Forgetting the <code>f</code>: <code>"Hi {name}"</code> prints the curly brackets literally.',
    'Converting text that is not a number: <code>int("3.5")</code> is a ValueError. Use <code>float()</code> for decimals.',
    'Writing <code>f"{price:2f}"</code> when you meant <code>.2f</code> (the dot sets the decimals).'
  ],
  recap: [
    '<code>input()</code> returns a string. Convert with <code>int()</code>, <code>float()</code>.',
    'f-strings: <code>f"Hi {name}"</code> puts values into text.',
    'Format specs after a colon: <code>.2f</code>, <code>,</code>, <code>%</code>, <code>&gt;10</code>, <code>05d</code>.',
    '<code>f"{x=}"</code> is a quick way to debug.'
  ],
  exercises: [
    {
      id: 'fmt-greet',
      title: 'Greeting with an f-string',
      instructions: `<p>Finish <code>greet(name, city)</code>. Use an <b>f-string</b> to return text like <code>"Hello Ada from London!"</code>.</p>`,
      starter: py`def greet(name, city):
    return "Hello " + name`,
      hint: 'return f"Hello {name} from {city}!"',
      solution: py`def greet(name, city):
    return f"Hello {name} from {city}!"`,
      tests: py`
test('greet("Ada", "London")', lambda: assert_equal(greet("Ada", "London"), "Hello Ada from London!"))
test('greet("Lin", "Taipei")', lambda: assert_equal(greet("Lin", "Taipei"), "Hello Lin from Taipei!"))
test('uses an f-string', lambda: assert_true(uses("JoinedStr"), "Build the text with an f-string: f\"...\""))
`
    },
    {
      id: 'fmt-money',
      title: 'Format money',
      instructions: `<p>Finish <code>money(amount)</code>. Return the amount with a dollar sign, thousands commas and exactly 2 decimals. <code>money(1234.5)</code> returns <code>"$1,234.50"</code>.</p>`,
      starter: py`def money(amount):
    return "$" + str(amount)`,
      hint: 'f"\${amount:,.2f}"',
      solution: py`def money(amount):
    return f"\${amount:,.2f}"`,
      tests: py`
test('1234.5', lambda: assert_equal(money(1234.5), "$1,234.50"))
test('3', lambda: assert_equal(money(3), "$3.00"))
test('1000000', lambda: assert_equal(money(1000000), "$1,000,000.00"))
test('0.456', lambda: assert_equal(money(0.456), "$0.46"))
`
    },
    {
      id: 'fmt-add-input',
      title: 'Add two typed numbers',
      instructions: `<p>Read two whole numbers with <code>input()</code>, then print their sum like this (for 12 and 30):</p><pre>12 + 30 = 42</pre>
        <p>Type test numbers in the <b>Input</b> box (one per line) and press Run. The checker types its own numbers.</p>`,
      starter: py`a = input("First: ")
b = input("Second: ")
`,
      inputs: ['12', '30'],
      hint: 'Convert with int(...), then print(f"{a} + {b} = {a + b}")',
      solution: py`a = int(input("First: "))
b = int(input("Second: "))
print(f"{a} + {b} = {a + b}")`,
      tests: py`
test('prints "12 + 30 = 42" for 12 and 30', lambda: assert_equal(output()[-1], "12 + 30 = 42"))
test('converts the text to numbers', lambda: assert_true(calls("int"), "Use int() to convert what input() returns."))
`
    },
    {
      id: 'fmt-table',
      title: 'Line up a row',
      instructions: `<p>Finish <code>row(name, score)</code>. Return the name left-aligned in 10 characters, then the score right-aligned in 5 characters with 1 decimal place. For example <code>row("Bo", 7)</code> returns <code>"Bo          7.0"</code> (15 characters in all).</p>`,
      starter: py`def row(name, score):
    return f"{name} {score}"`,
      hint: 'f"{name:<10}{score:>5.1f}"',
      solution: py`def row(name, score):
    return f"{name:<10}{score:>5.1f}"`,
      tests: py`
test('row("Bo", 7)', lambda: assert_equal(row("Bo", 7), "Bo          7.0"))
test('row("Grace", 88.8)', lambda: assert_equal(row("Grace", 88.8), "Grace      88.8"))
test('15 characters wide', lambda: assert_equal(len(row("X", 1)), 15))
`
    }
  ],
  quiz: [
    { q: 'The user types <code>5</code>. What is <code>type(input())</code>?', options: ['int', 'str', 'float', 'It depends'], answer: 1, explain: 'input() always returns a string.' },
    { q: 'What does <code>f"{2 + 3}"</code> give?', options: ['"2 + 3"', '"5"', '5', '"{2 + 3}"'], answer: 1, explain: 'The expression inside { } is evaluated: the string "5".' },
    { q: 'What does <code>f"{3.14159:.2f}"</code> give?', options: ['3.14', '3.1', '3.14159', '3.15'], answer: 0, explain: '.2f means 2 digits after the decimal point.' },
    { q: 'What is <code>int("7") + 3</code>?', options: ['73', '10', '"10"', 'An error'], answer: 1, explain: 'int("7") is the number 7, plus 3 is 10.' },
    { q: 'What does <code>f"{1500000:,}"</code> give?', options: ['1500000', '1,500,000', '1.500.000', '1.5M'], answer: 1, explain: 'The comma spec adds thousands separators.' },
    { q: 'Which line is a ValueError?', options: ['int("12")', 'float("1.5")', 'int("1.5")', 'str(1.5)'], answer: 2, explain: 'int() only accepts whole numbers written as text.' }
  ],
  project: {
    id: 'fmt-receipt',
    title: 'Project: Tip calculator receipt',
    instructions: `<p>A restaurant wants a receipt printer. Read three lines with <code>input()</code>: the customer's name, the bill (a decimal such as <code>48.50</code>) and the tip percent (a whole number such as <code>20</code>). Then print <b>exactly</b> this layout (for Ada, 48.50 and 20):</p>
<pre>==============================
Receipt for Ada
Bill:                   $48.50
Tip (20%):               $9.70
Total:                  $58.20
==============================</pre>
      <ul>
        <li>The border lines are 30 <code>=</code> signs.</li>
        <li>On the money lines, the label is left-aligned in 20 characters and the money (with <code>$</code>) is right-aligned in 10, so every line is 30 characters.</li>
        <li>Round money to 2 decimals.</li>
      </ul>`,
    starter: py`name = input("Name: ")
bill = input("Bill: ")
tip_percent = input("Tip %: ")

print("=" * 30)
`,
    inputs: ['Ada', '48.50', '20'],
    hint: 'Convert: bill = float(...), tip_percent = int(...). tip = bill * tip_percent / 100. For a line: f"{label:<20}{money:>10}" where money = f"\${amount:.2f}".',
    solution: py`name = input("Name: ")
bill = float(input("Bill: "))
tip_percent = int(input("Tip %: "))
tip = bill * tip_percent / 100
total = bill + tip

def line(label, amount):
    money = f"\${amount:.2f}"
    print(f"{label:<20}{money:>10}")

print("=" * 30)
print(f"Receipt for {name}")
line("Bill:", bill)
line(f"Tip ({tip_percent}%):", tip)
line("Total:", total)
print("=" * 30)`,
    tests: py`
lines = output()[-6:]
test('6 lines (after the input prompts)', lambda: assert_equal(len(lines), 6))
test('border lines', lambda: assert_true(lines[0] == "=" * 30 and lines[5] == "=" * 30, "First and last lines are 30 = signs."))
test('name line', lambda: assert_equal(lines[1], "Receipt for Ada"))
test('bill line', lambda: assert_equal(lines[2], "Bill:                   $48.50"))
test('tip line', lambda: assert_equal(lines[3], "Tip (20%):               $9.70"))
test('total line', lambda: assert_equal(lines[4], "Total:                  $58.20"))
`,
    stretch: ['Ask how many people share the bill and add a "Each:" line.', 'Centre the "Receipt for ..." line in the 30 characters with <code>^30</code>.']
  }
});
