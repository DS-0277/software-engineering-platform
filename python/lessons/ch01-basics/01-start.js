window.LESSONS.push({
  id: 'start',
  title: 'Getting Started with Python',
  summary: 'What Python is, how it runs your code, and your first lines: print, comments and reading error messages.',
  sections: [
    {
      heading: 'What is Python?',
      html: `
        <p><b>Python</b> is a programming language: a way to write instructions that a computer can follow. It was created by Guido van Rossum and first released in 1991. Today it is one of the most popular languages in the world.</p>
        <p>People love Python because it reads almost like English. It is used for:</p>
        <ul>
          <li><b>Data science and AI</b>: analysing data, training machine-learning models (NumPy, pandas, PyTorch).</li>
          <li><b>Web servers</b>: Instagram, Spotify and Dropbox run big parts of their systems on Python (Django, Flask, FastAPI).</li>
          <li><b>Automation</b>: renaming 1,000 files, filling in spreadsheets, scraping websites.</li>
          <li><b>Science, finance, games, teaching</b>, and much more.</li>
        </ul>
        <p>Everything in this course runs <b>real Python 3.13</b>, right in this page, even without internet.</p>`,
      examples: [
        {
          caption: 'Your first program. Press Run:',
          code: py`print("Hello, World!")`,
          expect: 'Hello, World!'
        }
      ],
      tip: 'Press <b>Ctrl + Enter</b> (Windows) or <b>Cmd + Enter</b> (Mac) inside any code box to run it.'
    },
    {
      heading: 'How Python runs your code',
      html: `
        <p>Python is an <b>interpreted</b> language. You do not have to build ("compile") your program into an app first. The Python <b>interpreter</b> reads your file and runs it:</p>
        <ol>
          <li>It reads your text and checks the grammar (the <b>syntax</b>).</li>
          <li>It translates it into simple instructions called <b>bytecode</b>.</li>
          <li>The Python virtual machine runs that bytecode, <b>one line after another, from top to bottom</b>.</li>
        </ol>
        <p>On a real computer you would save your code in a file such as <code>hello.py</code> and run <code>python hello.py</code> in a terminal. Here, the Run button does that for you.</p>`,
      examples: [
        {
          caption: 'Lines run from top to bottom, in order:',
          code: py`print("First")
print("Second")
print("Third")`,
          expect: 'First\nSecond\nThird'
        }
      ]
    },
    {
      heading: 'print() shows values',
      html: `
        <p><code>print()</code> is a <b>function</b>: a named action. You call it by writing its name, then round brackets with the things to show inside.</p>
        <ul>
          <li>Text must be inside quotes: <code>"like this"</code> or <code>'like this'</code>.</li>
          <li>Numbers do not need quotes, and Python can do maths with them.</li>
          <li>Give <code>print</code> several values separated by commas: it puts a space between them.</li>
          <li><code>sep=</code> changes the separator, and <code>end=</code> changes what is printed at the end (normally a new line).</li>
        </ul>`,
      examples: [
        {
          code: py`print("I am learning Python")
print(7)
print(2 + 3)
print("2 + 3 =", 2 + 3)
print("a", "b", "c", sep="-")
print("no new line here...", end=" ")
print("see?")
print()          # an empty print() prints a blank line
print("done")`
        }
      ],
      tip: 'Text in quotes is printed exactly as written. <code>print("2 + 3")</code> shows <code>2 + 3</code>, but <code>print(2 + 3)</code> shows <code>5</code>.'
    },
    {
      heading: 'Comments',
      html: `
        <p>A <b>comment</b> starts with <code>#</code>. Python ignores everything from the <code>#</code> to the end of the line. Comments are notes for humans: explain <i>why</i> the code does something.</p>
        <p>You can also "turn off" a line by putting <code>#</code> in front of it. This is called <b>commenting out</b>.</p>`,
      examples: [
        {
          code: py`# This program greets the user.
print("Welcome!")   # a comment can also sit at the end of a line
# print("This line is switched off")`
        }
      ]
    },
    {
      heading: 'Indentation matters',
      html: `
        <p>Most languages use curly brackets to group code. Python uses <b>indentation</b>: the spaces at the start of a line. Lines that belong together are indented by the same amount (the standard is <b>4 spaces</b>).</p>
        <p>You will see this properly in the lessons on <code>if</code> and loops. For now, remember: <b>do not put spaces at the start of a line unless Python expects them</b>.</p>`,
      examples: [
        {
          caption: 'This breaks, because the second line is indented for no reason. Run it and read the error:',
          code: py`print("one")
    print("two")`,
          expectError: true
        },
        {
          caption: 'A preview of an indented block (Lesson 1.6 explains if):',
          code: py`if 3 > 2:
    print("Indented lines belong to the if")
    print("So does this one")
print("This line is back outside")`
        }
      ]
    },
    {
      heading: 'Reading error messages',
      html: `
        <p>Errors are normal! Every programmer sees hundreds of them a day. Python tells you <b>what</b> went wrong and <b>on which line</b>. Learn to read the message calmly:</p>
        <ul>
          <li><b>SyntaxError</b>: the code is not valid Python (missing bracket, quote or colon).</li>
          <li><b>NameError</b>: you used a name Python does not know (often a typo).</li>
          <li><b>TypeError</b>: you mixed things that do not go together, like text + number.</li>
        </ul>
        <p>In this course, red error boxes also add a tip on how to fix it.</p>`,
      examples: [
        {
          caption: 'A typo: Python is case sensitive, so Print is not print.',
          code: py`Print("Hello")`,
          expectError: true
        },
        {
          caption: 'A missing closing quote:',
          code: py`print("Hello)`,
          expectError: true
        }
      ]
    },
    {
      heading: 'The Zen of Python',
      html: `
        <p>Python has a short poem of design ideas built in. Run <code>import this</code> to read it. Two famous lines: <i>"Readability counts"</i> and <i>"Simple is better than complex"</i>. Keep them in mind as you learn.</p>`,
      examples: [
        { code: py`import this` }
      ]
    }
  ],
  mistakes: [
    'Writing <code>Print</code> or <code>PRINT</code>. Python is <b>case sensitive</b>: only <code>print</code> works.',
    'Forgetting the quotes around text: <code>print(Hello)</code> looks for a variable called Hello and gives a NameError.',
    'Mixing quote types: <code>print("Hi\')</code>. Start and end text with the same kind of quote.',
    'Adding spaces at the start of a line. In Python, indentation has meaning.'
  ],
  recap: [
    'Python runs your code from top to bottom, one line at a time.',
    '<code>print(a, b)</code> shows values. Use <code>sep=</code> and <code>end=</code> to change the spacing.',
    '<code>#</code> starts a comment that Python ignores.',
    'Indentation (4 spaces) groups lines of code.',
    'Error messages tell you the kind of problem and the line number.'
  ],
  exercises: [
    {
      id: 'start-hello',
      title: 'Hello, Python!',
      instructions: `<p>Print exactly this line:</p><pre>Hello, Python!</pre>`,
      starter: py`# Write your code below
`,
      hint: 'Use print() and put the text inside quotes: print("...")',
      solution: py`print("Hello, Python!")`,
      tests: py`
test('prints "Hello, Python!"', lambda: assert_equal(output(), ["Hello, Python!"]))
`
    },
    {
      id: 'start-three-lines',
      title: 'Three lines',
      instructions: `<p>Print these three lines, in this order:</p><pre>Ready
Set
Go!</pre>`,
      starter: py`print("Ready")
`,
      hint: 'You need three print() calls, one per line.',
      solution: py`print("Ready")
print("Set")
print("Go!")`,
      tests: py`
test('prints 3 lines', lambda: assert_equal(len(output()), 3))
test('the lines are Ready, Set, Go!', lambda: assert_equal(output(), ["Ready", "Set", "Go!"]))
`
    },
    {
      id: 'start-sep',
      title: 'Use sep',
      instructions: `<p>With <b>one</b> <code>print</code> call, print the date parts <code>2026</code>, <code>12</code> and <code>10</code> joined by slashes:</p><pre>2026/12/10</pre><p>Pass the three values separately and use <code>sep=</code>.</p>`,
      starter: py`print(2026, 12, 10)
`,
      hint: 'print(2026, 12, 10, sep="/")',
      solution: py`print(2026, 12, 10, sep="/")`,
      tests: py`
test('prints 2026/12/10', lambda: assert_equal(output(), ["2026/12/10"]))
test('uses sep=', lambda: assert_true("sep" in source, "Use the sep= option of print."))
`
    },
    {
      id: 'start-fix',
      title: 'Fix the bugs',
      instructions: `<p>This code has three mistakes. Fix them so it prints:</p><pre>Python is fun
2 + 2 = 4</pre>`,
      starter: py`Print("Python is fun")
print("2 + 2 =", 2 + 2
    print("done")`,
      hint: 'Look at: the capital P, a missing closing bracket, and an extra line that is indented (delete that last line).',
      solution: py`print("Python is fun")
print("2 + 2 =", 2 + 2)`,
      tests: py`
test('first line', lambda: assert_equal(output()[0], "Python is fun"))
test('second line', lambda: assert_equal(output()[1:], ["2 + 2 = 4"]))
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>print(3 + 4)</code> show?',
      options: ['3 + 4', '7', '"7"', 'An error'],
      answer: 1,
      explain: 'Without quotes, Python works out the sum first, then prints 7.'
    },
    {
      q: 'What does <code>print("3 + 4")</code> show?',
      options: ['3 + 4', '7', '34', 'An error'],
      answer: 0,
      explain: 'Inside quotes it is just text, printed exactly as written.'
    },
    {
      q: 'Which line is a comment?',
      options: ['// note', '/* note */', '# note', '<!-- note -->'],
      answer: 2,
      explain: 'Python comments start with #.'
    },
    {
      q: 'What does <code>print("a", "b", sep="")</code> show?',
      options: ['a b', 'ab', 'a,b', 'a\nb'],
      answer: 1,
      explain: 'sep="" puts nothing between the values.'
    },
    {
      q: 'How does Python know which lines belong together in a block?',
      options: ['Curly brackets { }', 'Semicolons', 'Indentation', 'The word "end"'],
      answer: 2,
      explain: 'Python uses indentation (usually 4 spaces) to group lines.'
    },
    {
      q: 'You wrote <code>Print("hi")</code>. What happens?',
      options: ['It prints hi', 'NameError: name \'Print\' is not defined', 'SyntaxError', 'Nothing'],
      answer: 1,
      explain: 'Python is case sensitive. There is no function called Print, so you get a NameError.'
    }
  ],
  project: {
    id: 'start-card',
    title: 'Project: Your business card',
    instructions: `<p>Print a little business card made of text. It must be <b>exactly 5 lines</b>:</p>
<pre>+------------------+
| Ada Lovelace     |
| Programmer       |
| ada@example.com  |
+------------------+</pre>
      <p>Use your own name, job and email if you like. The rules:</p>
      <ul>
        <li>The first and last lines are the border: they start with <code>+</code>, end with <code>+</code>, and have only <code>-</code> in between.</li>
        <li>The three middle lines start and end with <code>|</code>.</li>
        <li><b>All 5 lines have the same length</b> (pad with spaces).</li>
      </ul>`,
    starter: py`# Print your card here
print("+------------------+")
`,
    hint: 'Count characters carefully. Line 1 is 20 characters long, so every line must be 20 characters. Pad text with spaces before the closing |.',
    solution: py`print("+------------------+")
print("| Ada Lovelace     |")
print("| Programmer       |")
print("| ada@example.com  |")
print("+------------------+")`,
    tests: py`
lines = output()
test('prints 5 lines', lambda: assert_equal(len(lines), 5))
def borders():
    for ln in (lines[0], lines[-1]):
        assert_true(ln.startswith("+") and ln.endswith("+") and set(ln[1:-1]) == {"-"}, "Border lines look like +-----+ (got " + repr(ln) + ")")
test('top and bottom borders', borders)
def middle():
    for ln in lines[1:4]:
        assert_true(ln.startswith("|") and ln.endswith("|"), "Middle lines start and end with | (got " + repr(ln) + ")")
test('middle lines start and end with |', middle)
test('all lines are the same length', lambda: assert_equal(len(set(len(l) for l in lines)), 1, "Some lines are longer than others."))
`,
    stretch: [
      'Add a fourth middle line with your city.',
      'Make a bigger card with a title line in capitals.'
    ]
  }
});
