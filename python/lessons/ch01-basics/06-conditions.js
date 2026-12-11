window.LESSONS.push({
  id: 'conditions',
  title: 'Conditions and Decisions',
  summary: 'Compare values, combine conditions with and/or/not, and choose what runs with if, elif, else and match.',
  sections: [
    {
      heading: 'Comparing values',
      html: `
        <p>A <b>comparison</b> gives a <code>bool</code>: <code>True</code> or <code>False</code>.</p>
        <table class="tbl">
          <tr><th>Operator</th><th>Meaning</th></tr>
          <tr><td><code>==</code></td><td>equal to (two = signs! one = is assignment)</td></tr>
          <tr><td><code>!=</code></td><td>not equal to</td></tr>
          <tr><td><code>&lt;</code> <code>&gt;</code> <code>&lt;=</code> <code>&gt;=</code></td><td>less / greater (or equal)</td></tr>
          <tr><td><code>in</code>, <code>not in</code></td><td>is it inside? (text, lists...)</td></tr>
          <tr><td><code>is</code>, <code>is not</code></td><td>the very same object? (use for <code>None</code>)</td></tr>
        </table>
        <p>Python lets you <b>chain</b> comparisons like in maths: <code>0 &lt;= x &lt; 10</code>.</p>`,
      examples: [
        {
          code: py`age = 17
print(age >= 18)
print(age == 17, age != 17)
print(0 <= age < 100)          # chained comparison
print("a" in "cat")
print(3 == 3.0)                # int and float can be equal
print("3" == 3)                # text is never equal to a number`
        }
      ]
    },
    {
      heading: 'if, elif and else',
      html: `
        <p>An <code>if</code> statement runs a block only when its condition is true. The line ends with a <b>colon</b>, and the block underneath is <b>indented</b> 4 spaces.</p>
        <ul>
          <li><code>elif</code> ("else if") checks another condition, only if the ones above were false.</li>
          <li><code>else</code> runs when nothing above matched.</li>
          <li>Python checks from top to bottom and runs <b>only the first</b> matching block.</li>
        </ul>`,
      examples: [
        {
          code: py`temp = 23

if temp > 30:
    print("Hot! Drink water.")
elif temp > 20:
    print("Lovely weather.")
elif temp > 10:
    print("Bring a jacket.")
else:
    print("Cold! Wear a coat.")

print("This line always runs.")`
        }
      ],
      tip: 'Order matters. Put the most specific test first: if you checked <code>temp &gt; 10</code> before <code>temp &gt; 30</code>, a hot day would print "Bring a jacket."'
    },
    {
      heading: 'and, or, not',
      html: `
        <ul>
          <li><code>a and b</code> is true only if <b>both</b> are true.</li>
          <li><code>a or b</code> is true if <b>at least one</b> is true.</li>
          <li><code>not a</code> flips True and False.</li>
        </ul>
        <p>Python stops early (<b>short-circuits</b>): in <code>a and b</code>, if <code>a</code> is false, <code>b</code> is never even looked at. That makes <code>x != 0 and 10 / x &gt; 2</code> safe.</p>`,
      examples: [
        {
          code: py`age = 25
has_ticket = True

if age >= 18 and has_ticket:
    print("Welcome to the concert")

day = "Sat"
if day == "Sat" or day == "Sun":
    print("Weekend!")
if day in ("Sat", "Sun"):       # a neater way
    print("Still the weekend!")

raining = False
if not raining:
    print("No umbrella needed")

x = 0
print(x != 0 and 10 / x > 2)    # safe: stops before dividing by zero`
        }
      ]
    },
    {
      heading: 'Truthy and falsy values',
      html: `
        <p>Any value can be used as a condition. These count as <b>false</b> ("falsy"): <code>False</code>, <code>None</code>, <code>0</code>, <code>0.0</code>, empty text <code>""</code>, and empty collections like <code>[]</code>, <code>{}</code>, <code>()</code>, <code>set()</code>. <b>Everything else</b> is true ("truthy").</p>
        <p>This gives short, readable checks: <code>if name:</code> means "if name is not empty".</p>`,
      examples: [
        {
          code: py`name = ""
if name:
    print("Hello", name)
else:
    print("You did not type a name")

items = [3, 1]
if items:
    print("The list has", len(items), "items")

print(bool(0), bool(42), bool(""), bool("0"), bool([]), bool(None))`
        }
      ]
    },
    {
      heading: 'One-line if (conditional expression)',
      html: `
        <p>When you just need to pick between two values, use a <b>conditional expression</b>:</p>
        <pre>value_if_true if condition else value_if_false</pre>`,
      examples: [
        {
          code: py`age = 20
status = "adult" if age >= 18 else "minor"
print(status)

n = 7
print(f"{n} is {'even' if n % 2 == 0 else 'odd'}")`
        }
      ]
    },
    {
      heading: 'match: choosing between many cases',
      html: `
        <p>Python 3.10 added <code>match</code>, which compares a value against several <b>patterns</b>. <code>case _:</code> is the catch-all (like <code>else</code>). Use <code>|</code> for "or". It can also pull values out of lists and tuples, which you will see in Chapter 2.</p>`,
      examples: [
        {
          code: py`command = "go north"

match command.split():
    case ["quit"]:
        print("Bye!")
    case ["go", direction]:
        print("You walk", direction)
    case ["look"] | ["l"]:
        print("You look around")
    case _:
        print("I do not understand")`
        },
        {
          code: py`status = 404
match status:
    case 200:
        print("OK")
    case 404:
        print("Not found")
    case 500 | 502 | 503:
        print("Server problem")
    case _:
        print("Something else")`
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>=</code> instead of <code>==</code> in a condition: <code>if x = 5:</code> is a SyntaxError.',
    'Forgetting the colon at the end of <code>if</code>, <code>elif</code> or <code>else</code>.',
    'Writing <code>if day == "Sat" or "Sun":</code>. That is always true, because <code>"Sun"</code> on its own is truthy. Write <code>day == "Sat" or day == "Sun"</code>, or <code>day in ("Sat", "Sun")</code>.',
    'Checking <code>x == None</code>. Use <code>x is None</code>.'
  ],
  recap: [
    'Comparisons (<code>== != &lt; &gt; &lt;= &gt;= in is</code>) give True or False.',
    '<code>if</code> / <code>elif</code> / <code>else</code> with a colon and an indented block; only the first match runs.',
    '<code>and</code>, <code>or</code>, <code>not</code> combine conditions, and short-circuit.',
    'Falsy: <code>False, None, 0, "", [], {}, ()</code>. Everything else is truthy.',
    '<code>a if cond else b</code> picks a value; <code>match</code> handles many cases.'
  ],
  exercises: [
    {
      id: 'cond-sign',
      title: 'Positive, negative or zero',
      instructions: `<p>Finish <code>sign(n)</code>. Return <code>"positive"</code>, <code>"negative"</code> or <code>"zero"</code>.</p>`,
      starter: py`def sign(n):
    return "zero"`,
      hint: 'if n > 0: return "positive"  elif n < 0: return "negative"  else: return "zero"',
      solution: py`def sign(n):
    if n > 0:
        return "positive"
    elif n < 0:
        return "negative"
    else:
        return "zero"`,
      tests: py`
test('sign(5)', lambda: assert_equal(sign(5), "positive"))
test('sign(-2)', lambda: assert_equal(sign(-2), "negative"))
test('sign(0)', lambda: assert_equal(sign(0), "zero"))
`
    },
    {
      id: 'cond-grade',
      title: 'Letter grade',
      instructions: `<p>Finish <code>grade(score)</code>: 90 or more is <code>"A"</code>, 80-89 <code>"B"</code>, 70-79 <code>"C"</code>, 60-69 <code>"D"</code>, below 60 <code>"F"</code>.</p>`,
      starter: py`def grade(score):
    return "F"`,
      hint: 'Check from the top: if score >= 90 ... elif score >= 80 ... and so on.',
      solution: py`def grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    return "F"`,
      tests: py`
for s, g in [(95, "A"), (90, "A"), (89, "B"), (75, "C"), (60, "D"), (59, "F"), (0, "F")]:
    test(f"grade({s}) is {g}", (lambda s=s, g=g: assert_equal(grade(s), g)))
`
    },
    {
      id: 'cond-leap',
      title: 'Leap year',
      instructions: `<p>A year is a leap year if it divides by 4, <b>except</b> years that divide by 100, <b>unless</b> they also divide by 400. So 2024 and 2000 are leap years, but 1900 is not. Finish <code>is_leap(year)</code> using <code>and</code> / <code>or</code>.</p>`,
      starter: py`def is_leap(year):
    return year % 4 == 0`,
      hint: 'return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)',
      solution: py`def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`,
      tests: py`
test('2024 is a leap year', lambda: assert_equal(is_leap(2024), True))
test('2023 is not', lambda: assert_equal(is_leap(2023), False))
test('1900 is not', lambda: assert_equal(is_leap(1900), False))
test('2000 is', lambda: assert_equal(is_leap(2000), True))
`
    },
    {
      id: 'cond-ticket',
      title: 'Ticket price',
      instructions: `<p>Finish <code>ticket(age, student)</code>. Children under 5 go free (0). Under 18 or 65 and over pay 8. Students (when <code>student</code> is <code>True</code>) of any other age pay 10. Everyone else pays 15.</p>`,
      starter: py`def ticket(age, student):
    return 15`,
      hint: 'Check in order: age < 5, then age < 18 or age >= 65, then student, else 15.',
      solution: py`def ticket(age, student):
    if age < 5:
        return 0
    if age < 18 or age >= 65:
        return 8
    if student:
        return 10
    return 15`,
      tests: py`
test('age 3', lambda: assert_equal(ticket(3, False), 0))
test('age 12', lambda: assert_equal(ticket(12, True), 8))
test('age 70', lambda: assert_equal(ticket(70, False), 8))
test('age 20 student', lambda: assert_equal(ticket(20, True), 10))
test('age 40', lambda: assert_equal(ticket(40, False), 15))
`
    }
  ],
  quiz: [
    { q: 'What does <code>5 == 5.0</code> give?', options: ['True', 'False', 'An error', 'None'], answer: 0, explain: 'An int and a float with the same value are equal.' },
    { q: 'Which value is truthy?', options: ['0', '""', '"0"', '[]'], answer: 2, explain: '"0" is a non-empty string, so it is truthy.' },
    { q: 'With <code>x = 15</code>, what prints?<pre>if x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")</pre>', options: ['A', 'B', 'A and B', 'C'], answer: 0, explain: 'Only the first matching block runs.' },
    { q: 'What is <code>True and not False</code>?', options: ['True', 'False', 'None', 'An error'], answer: 0, explain: 'not False is True, and True and True is True.' },
    { q: 'What does <code>"big" if 3 > 5 else "small"</code> give?', options: ['"big"', '"small"', 'True', 'An error'], answer: 1, explain: '3 > 5 is False, so the else value is used.' },
    { q: 'Why is <code>if day == "Sat" or "Sun":</code> a bug?', options: ['or cannot join strings', 'It is always True because "Sun" is truthy', 'It is a SyntaxError', 'It is fine'], answer: 1, explain: 'It means (day == "Sat") or ("Sun"), and "Sun" alone is truthy.' }
  ],
  project: {
    id: 'cond-bmi',
    title: 'Project: Health check',
    instructions: `<p>Write <code>bmi_report(weight_kg, height_m)</code>. It works out the Body Mass Index, BMI = weight / height&sup2;, rounded to 1 decimal place, and returns text like:</p>
      <pre>BMI 22.9: healthy</pre>
      <p>The categories: below 18.5 is <code>underweight</code>, below 25 is <code>healthy</code>, below 30 is <code>overweight</code>, 30 or more is <code>obese</code>. Use the <b>rounded</b> BMI to choose.</p>
      <p>Bad input: if the weight or height is zero or negative, return <code>"Invalid input"</code> instead.</p>`,
    starter: py`def bmi_report(weight_kg, height_m):
    pass`,
    hint: 'Check for bad input first. bmi = round(weight_kg / height_m ** 2, 1). Then an if/elif chain picks the label. Return f"BMI {bmi}: {label}".',
    solution: py`def bmi_report(weight_kg, height_m):
    if weight_kg <= 0 or height_m <= 0:
        return "Invalid input"
    bmi = round(weight_kg / height_m ** 2, 1)
    if bmi < 18.5:
        label = "underweight"
    elif bmi < 25:
        label = "healthy"
    elif bmi < 30:
        label = "overweight"
    else:
        label = "obese"
    return f"BMI {bmi}: {label}"`,
    tests: py`
test('70 kg, 1.75 m', lambda: assert_equal(bmi_report(70, 1.75), "BMI 22.9: healthy"))
test('50 kg, 1.80 m', lambda: assert_equal(bmi_report(50, 1.80), "BMI 15.4: underweight"))
test('85 kg, 1.75 m', lambda: assert_equal(bmi_report(85, 1.75), "BMI 27.8: overweight"))
test('100 kg, 1.70 m', lambda: assert_equal(bmi_report(100, 1.70), "BMI 34.6: obese"))
test('edge: BMI exactly 25.0 is overweight', lambda: assert_equal(bmi_report(25, 1), "BMI 25.0: overweight"))
test('bad input', lambda: assert_equal(bmi_report(0, 1.7), "Invalid input"))
test('bad height', lambda: assert_equal(bmi_report(70, -1), "Invalid input"))
`,
    stretch: ['Use <code>match</code> with guards (<code>case b if b &lt; 18.5:</code>) instead of if/elif.', 'Add advice text for each category.']
  }
});
