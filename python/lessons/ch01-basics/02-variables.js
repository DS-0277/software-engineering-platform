window.LESSONS.push({
  id: 'variables',
  title: 'Variables and Data Types',
  summary: 'Give values a name, learn the basic types (int, float, str, bool, None) and how Python names really work.',
  sections: [
    {
      heading: 'A variable is a name for a value',
      html: `
        <p>A <b>variable</b> lets you save a value and use it later by name. You create one with <code>=</code>, the <b>assignment</b> operator:</p>
        <pre>name = value</pre>
        <p>Read <code>=</code> as "now refers to", not "equals". <code>score = 10</code> means "the name <i>score</i> now refers to the value 10".</p>
        <p>There is no special keyword (no <code>let</code> or <code>var</code>). The first assignment creates the variable.</p>`,
      examples: [
        {
          code: py`city = "Paris"
population = 2_100_000      # underscores make big numbers readable
print(city)
print(city, "has", population, "people")`
        }
      ]
    },
    {
      heading: 'Changing a variable',
      html: `
        <p>Assign again and the name moves to the new value. You can even use the old value on the right-hand side: Python works out the right side <b>first</b>, then moves the name.</p>
        <p>Shortcuts: <code>x += 1</code> means <code>x = x + 1</code>. There are also <code>-=</code>, <code>*=</code>, <code>/=</code> and friends. (Python has no <code>x++</code>.)</p>`,
      examples: [
        {
          code: py`score = 10
print(score)
score = score + 5
print(score)
score += 1
print(score)
score *= 2
print(score)`,
          expect: '10\n15\n16\n32'
        },
        {
          caption: 'Several names at once, and the famous one-line swap:',
          code: py`a, b = 1, 2
print(a, b)
a, b = b, a      # swap!
print(a, b)
x = y = 0        # both names refer to 0
print(x, y)`
        }
      ]
    },
    {
      heading: 'Names are tags, not boxes',
      html: `
        <p>In many languages a variable is a box that holds a value. In Python a variable is more like a <b>name tag</b> tied to an <b>object</b> that lives in the computer's memory.</p>
        <ul>
          <li><code>a = [1, 2]</code> creates a list object and ties the tag <code>a</code> to it.</li>
          <li><code>b = a</code> does <b>not</b> copy anything. It ties a second tag to the <b>same</b> object.</li>
          <li><code>id(x)</code> shows an object's identity number, and <code>a is b</code> asks "same object?".</li>
        </ul>
        <p>This matters a lot once you change objects (Chapter 2), so step through the picture below.</p>`,
      examples: [
        {
          code: py`a = [1, 2]
b = a            # b is a second name for the SAME list
b.append(3)
print(a)         # a sees the change too!
print(a is b)`
        }
      ]
    },
    {
      heading: 'The basic data types',
      html: `
        <p>Every value has a <b>type</b>. <code>type(x)</code> tells you which. The basic ones:</p>
        <table class="tbl">
          <tr><th>Type</th><th>What</th><th>Examples</th></tr>
          <tr><td><code>int</code></td><td>whole numbers (any size!)</td><td><code>42</code>, <code>-7</code>, <code>10**100</code></td></tr>
          <tr><td><code>float</code></td><td>numbers with a decimal point</td><td><code>3.14</code>, <code>-0.5</code>, <code>2e3</code></td></tr>
          <tr><td><code>str</code></td><td>text (a "string" of characters)</td><td><code>"hi"</code>, <code>'42'</code></td></tr>
          <tr><td><code>bool</code></td><td>yes / no</td><td><code>True</code>, <code>False</code></td></tr>
          <tr><td><code>NoneType</code></td><td>"no value here"</td><td><code>None</code></td></tr>
        </table>
        <p>Python is <b>dynamically typed</b>: a name can refer to a value of any type, and can switch later. The <i>value</i> has a type, not the name.</p>`,
      examples: [
        {
          code: py`print(type(42))
print(type(3.14))
print(type("hello"))
print(type(True))
print(type(None))

x = 5
print(type(x))
x = "five"        # the same name, now a str
print(type(x))`
        }
      ],
      tip: '<code>True</code>, <code>False</code> and <code>None</code> start with a capital letter. <code>true</code> is a NameError.'
    },
    {
      heading: 'Naming rules and style',
      html: `
        <p><b>Rules</b> (break them and you get a SyntaxError):</p>
        <ul>
          <li>Letters, digits and underscores only. No spaces or dashes.</li>
          <li>Cannot start with a digit: <code>2nd</code> is not allowed, <code>second</code> is.</li>
          <li>Cannot be a <b>keyword</b> such as <code>if</code>, <code>for</code>, <code>class</code>, <code>def</code>.</li>
          <li>Case sensitive: <code>age</code>, <code>Age</code> and <code>AGE</code> are three different names.</li>
        </ul>
        <p><b>Style</b> (PEP 8, Python's official style guide):</p>
        <ul>
          <li>Use <code>snake_case</code> for variables and functions: <code>user_name</code>, <code>total_price</code>.</li>
          <li>Use <code>UPPER_CASE</code> for constants you never mean to change: <code>MAX_SPEED = 120</code>.</li>
          <li>Pick names that say what the value means: <code>price</code> beats <code>p</code>.</li>
        </ul>`,
      examples: [
        {
          caption: 'A name cannot start with a digit:',
          code: py`2nd_place = "Bob"`,
          expectError: true
        },
        {
          code: py`MAX_PLAYERS = 4          # a constant (by convention)
first_name = "Grace"
last_name = "Hopper"
print(first_name, last_name, "- max players:", MAX_PLAYERS)`
        }
      ]
    },
    {
      heading: 'None: the value for "nothing yet"',
      html: `
        <p><code>None</code> means "no value". You will use it for things that are not known yet, or results that do not exist. Check for it with <code>is None</code>.</p>`,
      examples: [
        {
          code: py`winner = None          # not decided yet
print(winner)
print(winner is None)
winner = "Ada"
print(winner is None)`
        }
      ]
    }
  ],
  mistakes: [
    'Using a variable before creating it: <code>print(total)</code> then <code>total = 5</code> gives a NameError. Assign first.',
    'Writing <code>5 = x</code>. The name goes on the <b>left</b>, the value on the right.',
    'Spaces or dashes in names: <code>user-name</code> means "user minus name". Use <code>user_name</code>.',
    'Thinking <code>b = a</code> copies a list. It only adds a second name for the same object.'
  ],
  recap: [
    '<code>name = value</code> ties a name to a value. Assign again to move the name.',
    '<code>x += 1</code> is short for <code>x = x + 1</code>. Swap with <code>a, b = b, a</code>.',
    'Basic types: <code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>, and <code>None</code>. Check with <code>type()</code>.',
    'Names are tags on objects: two names can share one object.',
    'Use snake_case names that explain the value.'
  ],
  exercises: [
    {
      id: 'var-make',
      title: 'Make some variables',
      instructions: `<p>Create three variables:</p>
        <ul><li><code>name</code> referring to the text <code>"Ada"</code></li><li><code>age</code> referring to the number <code>36</code></li><li><code>is_programmer</code> referring to <code>True</code></li></ul>`,
      starter: py`# create name, age and is_programmer
`,
      hint: 'Three lines like: name = "Ada"',
      solution: py`name = "Ada"
age = 36
is_programmer = True`,
      tests: py`
test('name is "Ada"', lambda: assert_equal(name, "Ada"))
test('age is 36 (a number, not text)', lambda: assert_equal(age, 36))
test('is_programmer is True', lambda: assert_equal(is_programmer, True))
`
    },
    {
      id: 'var-update',
      title: 'Update the score',
      instructions: `<p><code>score</code> starts at 0. Below the comment, use <code>+=</code> and <code>*=</code> to: add 10, add 5 more, then double it. At the end <code>score</code> should be 30.</p>`,
      starter: py`score = 0
# change score below (do not just write score = 30!)
`,
      hint: 'score += 10, then score += 5, then score *= 2',
      solution: py`score = 0
score += 10
score += 5
score *= 2`,
      tests: py`
test('score ends at 30', lambda: assert_equal(score, 30))
test('uses += and *=', lambda: assert_true("+=" in source and "*=" in source, "Use += and *=."))
`
    },
    {
      id: 'var-swap',
      title: 'Swap two values',
      instructions: `<p>Swap the values of <code>left</code> and <code>right</code> in <b>one line</b>, without typing the numbers again.</p>`,
      starter: py`left = 3
right = 8
# swap them here

print(left, right)   # should print 8 3`,
      hint: 'left, right = right, left',
      solution: py`left = 3
right = 8
left, right = right, left

print(left, right)   # should print 8 3`,
      tests: py`
test('left is 8', lambda: assert_equal(left, 8))
test('right is 3', lambda: assert_equal(right, 3))
test('prints 8 3', lambda: assert_equal(output(), ["8 3"]))
`
    },
    {
      id: 'var-types',
      title: 'Name the types',
      instructions: `<p>Set each variable to the <b>name of the type</b> of the value in the comment, as text. For example, for <code>42</code> you would write <code>"int"</code>.</p>`,
      starter: py`a = ""   # 3.5
b = ""   # "3.5"
c = ""   # False
d = ""   # None
e = ""   # -12`,
      hint: 'Quotes make text (str). Numbers with a dot are float. False is bool. None has type NoneType.',
      solution: py`a = "float"   # 3.5
b = "str"     # "3.5"
c = "bool"    # False
d = "NoneType"   # None
e = "int"     # -12`,
      tests: py`
test('3.5', lambda: assert_equal(a, type(3.5).__name__))
test('"3.5"', lambda: assert_equal(b, type("3.5").__name__))
test('False', lambda: assert_equal(c, type(False).__name__))
test('None', lambda: assert_equal(d, type(None).__name__))
test('-12', lambda: assert_equal(e, type(-12).__name__))
`
    }
  ],
  quiz: [
    {
      q: 'After <code>x = 5</code> then <code>x = x + 2</code>, what is <code>x</code>?',
      options: ['5', '7', '52', 'An error'],
      answer: 1,
      explain: 'The right side is worked out first (5 + 2 = 7), then x refers to 7.'
    },
    {
      q: 'Which is a valid variable name?',
      options: ['2fast', 'my-name', 'user_name', 'class'],
      answer: 2,
      explain: 'Names cannot start with a digit, contain dashes, or be keywords like class.'
    },
    {
      q: 'What is <code>type("12")</code>?',
      options: ["&lt;class 'int'&gt;", "&lt;class 'str'&gt;", "&lt;class 'float'&gt;", "&lt;class 'number'&gt;"],
      answer: 1,
      explain: 'Quotes make it text: a str.'
    },
    {
      q: 'After <code>a = [1]</code>, <code>b = a</code>, <code>b.append(2)</code>, what is <code>a</code>?',
      options: ['[1]', '[1, 2]', '[2]', 'An error'],
      answer: 1,
      explain: 'a and b are two names for the same list, so the change shows through both.'
    },
    {
      q: 'Which value means "nothing" in Python?',
      options: ['null', 'undefined', 'None', 'nil'],
      answer: 2,
      explain: 'Python uses None (with a capital N).'
    },
    {
      q: 'What does <code>a, b = b, a</code> do?',
      options: ['Nothing', 'Swaps the values of a and b', 'Makes both equal to a', 'An error'],
      answer: 1,
      explain: 'The right side makes a pair (b, a) first, then unpacks it into a and b.'
    }
  ],
  project: {
    id: 'var-profile',
    title: 'Project: Player profile',
    instructions: `<p>A game stores a player's profile in variables. Write the code that:</p>
      <ol>
        <li>Creates <code>player = "Nova"</code>, <code>level = 1</code>, <code>health = 100.0</code> and <code>has_shield = False</code>.</li>
        <li>The player wins a fight: add <b>2</b> to <code>level</code>, lose <b>12.5</b> <code>health</code>, and gets a shield (<code>has_shield</code> becomes <code>True</code>). Use <code>+=</code> and <code>-=</code>.</li>
        <li>Creates <code>summary</code>: the text <code>"Nova L3"</code>, built from <code>player</code> and <code>level</code> (use <code>str(level)</code> to turn the number into text, and <code>+</code> to join).</li>
        <li>Prints the four values on one line: <code>Nova 3 87.5 True</code></li>
      </ol>`,
    starter: py`player = "Nova"
`,
    hint: 'summary = player + " L" + str(level). Then print(player, level, health, has_shield).',
    solution: py`player = "Nova"
level = 1
health = 100.0
has_shield = False

level += 2
health -= 12.5
has_shield = True

summary = player + " L" + str(level)
print(player, level, health, has_shield)`,
    tests: py`
test('level is 3', lambda: assert_equal(level, 3))
test('health is 87.5', lambda: assert_equal(health, 87.5))
test('has_shield is True', lambda: assert_equal(has_shield, True))
test('summary is "Nova L3"', lambda: assert_equal(summary, "Nova L3"))
test('summary is built from the variables', lambda: assert_true("str(level)" in source.replace(" ", ""), "Build summary with str(level)."))
test('prints Nova 3 87.5 True', lambda: assert_equal(output(), ["Nova 3 87.5 True"]))
`,
    stretch: [
      'Add a <code>gold</code> variable and a second fight that costs 30 gold.',
      'Print <code>type()</code> of each variable to check your types.'
    ]
  }
});
