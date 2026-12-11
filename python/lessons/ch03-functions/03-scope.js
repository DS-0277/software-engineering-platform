window.LESSONS.push({
  id: 'scope',
  title: 'Scope and Closures',
  summary: 'Where names live: local and global scope, the LEGB rule, global and nonlocal, and closures that remember values.',
  sections: [
    {
      heading: 'Local and global',
      html: `
        <p>A name's <b>scope</b> is the part of the program where it can be seen.</p>
        <ul>
          <li>Names created at the top level of a file are <b>global</b>: visible everywhere in that file (module).</li>
          <li>Names created inside a function (including its parameters) are <b>local</b>: they exist only while the function runs, and only inside it.</li>
        </ul>
        <p>Each call gets a fresh set of local names, so functions do not trip over each other.</p>`,
      examples: [
        {
          code: py`tax_rate = 0.2          # global

def price_with_tax(price):
    total = price * (1 + tax_rate)   # reads the global
    return total                     # total is local

print(price_with_tax(100))
try:
    print(total)
except NameError as e:
    print("NameError:", e)`
        }
      ]
    },
    {
      heading: 'The LEGB rule',
      html: `
        <p>When Python meets a name, it searches four places, in order, and uses the first match:</p>
        <ol>
          <li><b>L</b>ocal: inside the current function.</li>
          <li><b>E</b>nclosing: inside any function that wraps this one.</li>
          <li><b>G</b>lobal: the top level of the module.</li>
          <li><b>B</b>uilt-in: Python's own names like <code>len</code> and <code>print</code>.</li>
        </ol>
        <p>Step through the search in the widget below.</p>`,
      examples: [
        {
          code: py`x = "global"

def outer():
    x = "enclosing"
    def inner():
        x = "local"
        print("inner sees:", x)
    inner()
    print("outer sees:", x)

outer()
print("module sees:", x)
print(len("abc"))      # 'len' is found in Built-ins`
        },
        {
          caption: 'Shadowing a built-in breaks it (until you delete your version):',
          code: py`list = [1, 2, 3]       # hides the built-in list!
try:
    list("abc")
except TypeError as e:
    print("TypeError:", e)
del list               # remove our name; the built-in is visible again
print(list("abc"))`
        }
      ]
    },
    {
      heading: 'Assigning makes a name local',
      html: `
        <p>Here is the rule that surprises people: if a function <b>assigns</b> to a name anywhere in its body, that name is local for the <b>whole</b> function. Reading it before the assignment then fails with <code>UnboundLocalError</code>.</p>`,
      examples: [
        {
          code: py`count = 0

def increment():
    count = count + 1     # count is local here, but has no value yet
    return count

increment()`,
          expectError: true
        }
      ]
    },
    {
      heading: 'global and nonlocal',
      html: `
        <ul>
          <li><code>global name</code> inside a function says "assignments to this name change the global one".</li>
          <li><code>nonlocal name</code> says "assignments change the name in the enclosing function".</li>
        </ul>
        <p>Use <code>global</code> rarely: functions that change globals are hard to test and reason about. Prefer passing values in and returning results.</p>`,
      examples: [
        {
          code: py`count = 0

def increment():
    global count
    count += 1

increment()
increment()
print(count)

def make_counter():
    n = 0
    def step():
        nonlocal n
        n += 1
        return n
    return step

tick = make_counter()
print(tick(), tick(), tick())`
        }
      ]
    },
    {
      heading: 'Closures',
      html: `
        <p>A function defined inside another function can use the outer function's variables. If the inner function is <b>returned</b>, it keeps those variables alive. That inner function plus its remembered variables is a <b>closure</b>.</p>
        <p>Closures are a light way to make functions with built-in settings, and they power decorators (Lesson 6.2).</p>`,
      examples: [
        {
          code: py`def make_multiplier(factor):
    def multiply(x):
        return x * factor      # 'factor' is remembered
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(10), triple(10))
print(double.__closure__[0].cell_contents)   # the remembered value`
        },
        {
          caption: 'A classic trap: closures remember variables, not values.',
          code: py`funcs = []
for i in range(3):
    funcs.append(lambda: i)
print([f() for f in funcs])     # [2, 2, 2]: all share the same i

funcs = []
for i in range(3):
    funcs.append(lambda i=i: i)  # a default captures the value now
print([f() for f in funcs])`
        }
      ]
    }
  ],
  mistakes: [
    'Expecting a variable created inside a function to exist outside it.',
    'Assigning to a global inside a function without <code>global</code>, causing UnboundLocalError.',
    'Naming your variables <code>list</code>, <code>str</code>, <code>sum</code> or <code>id</code>, which hides the built-ins.',
    'Expecting closures in a loop to each remember a different value of the loop variable.'
  ],
  recap: [
    'Parameters and assigned names inside a function are local.',
    'Name lookup follows LEGB: Local, Enclosing, Global, Built-in.',
    'Assigning anywhere in a function makes the name local for the whole function.',
    '<code>global</code> / <code>nonlocal</code> let you assign to outer names. Use sparingly.',
    'A closure is an inner function that remembers variables from where it was made.'
  ],
  exercises: [
    {
      id: 'scope-fix',
      title: 'Fix the UnboundLocalError',
      instructions: `<p><code>add_points</code> should add to the global <code>score</code> and return the new score. Fix it with the <code>global</code> keyword.</p>`,
      starter: py`score = 0

def add_points(points):
    score = score + points
    return score`,
      hint: 'Put global score as the first line of the function.',
      solution: py`score = 0

def add_points(points):
    global score
    score = score + points
    return score`,
      tests: py`
test('add_points(5) then add_points(3)', lambda: (add_points(5), assert_equal(add_points(3), 8)))
test('the global changed', lambda: assert_equal(add_points.__globals__["score"], 8))
`
    },
    {
      id: 'scope-adder',
      title: 'Make an adder',
      instructions: `<p>Write <code>make_adder(n)</code> that returns a function. The returned function takes <code>x</code> and returns <code>x + n</code>. So <code>add5 = make_adder(5)</code>, then <code>add5(10)</code> is 15.</p>`,
      starter: py`def make_adder(n):
    pass`,
      hint: 'Define def add(x): return x + n inside, then return add (no brackets).',
      solution: py`def make_adder(n):
    def add(x):
        return x + n
    return add`,
      tests: py`
test('make_adder(5)(10)', lambda: assert_equal(make_adder(5)(10), 15))
test('two adders are independent', lambda: assert_equal((make_adder(1)(1), make_adder(100)(1)), (2, 101)))
test('returns a function', lambda: assert_true(callable(make_adder(1)), "make_adder must return a function."))
`
    },
    {
      id: 'scope-counter',
      title: 'Counter with nonlocal',
      instructions: `<p>Write <code>make_counter(start=0, step=1)</code>. It returns a function that, each time it is called, returns the next number: first <code>start + step</code>, then <code>start + 2*step</code>, and so on. Use <code>nonlocal</code>.</p>`,
      starter: py`def make_counter(start=0, step=1):
    pass`,
      hint: 'Keep current = start. Inside next_value(): nonlocal current; current += step; return current.',
      solution: py`def make_counter(start=0, step=1):
    current = start
    def next_value():
        nonlocal current
        current += step
        return current
    return next_value`,
      tests: py`
def t1():
    c = make_counter()
    assert_equal([c(), c(), c()], [1, 2, 3])
test('counts 1, 2, 3', t1)
def t2():
    c = make_counter(10, 5)
    assert_equal([c(), c()], [15, 20])
test('start 10, step 5', t2)
def t3():
    a, b = make_counter(), make_counter()
    a(); a()
    assert_equal(b(), 1)
test('counters are independent', t3)
test('uses nonlocal', lambda: assert_true(uses("Nonlocal"), "Use the nonlocal keyword."))
`
    }
  ],
  quiz: [
    { q: 'What does LEGB stand for?', options: ['Local, External, Global, Base', 'Local, Enclosing, Global, Built-in', 'List, Enum, Generator, Bool', 'Loop, Else, Global, Break'], answer: 1, explain: 'Python searches Local, then Enclosing, then Global, then Built-in.' },
    { q: 'What prints?<pre>x = 1\ndef f():\n    x = 2\nf()\nprint(x)</pre>', options: ['1', '2', 'None', 'An error'], answer: 0, explain: 'The x = 2 inside f is a separate local name; the global x is still 1.' },
    { q: 'Why does this fail?<pre>n = 0\ndef f():\n    n += 1</pre>', options: ['n is not defined anywhere', 'Assigning makes n local, but it has no value yet', '+= is not allowed', 'It does not fail'], answer: 1, explain: 'Any assignment makes n local to f, so n += 1 reads a local with no value: UnboundLocalError.' },
    { q: 'What is a closure?', options: ['A function that closes files', 'An inner function that remembers variables from its enclosing scope', 'A finished loop', 'A private method'], answer: 1, explain: 'The inner function carries the outer variables it uses.' },
    { q: 'Which keyword lets an inner function assign to a variable of its enclosing function?', options: ['global', 'outer', 'nonlocal', 'static'], answer: 2, explain: 'nonlocal targets the nearest enclosing function scope.' }
  ],
  project: {
    id: 'scope-bank',
    title: 'Project: Private bank account (with closures)',
    instructions: `<p>Without classes, build a bank account whose balance cannot be touched from outside. Write <code>make_account(owner, balance=0)</code> that returns a <b>dict of functions</b>:</p>
      <ul>
        <li><code>"deposit"</code>: <code>deposit(amount)</code> adds money and returns the new balance. Amounts of 0 or less raise <code>ValueError("Amount must be positive")</code>.</li>
        <li><code>"withdraw"</code>: <code>withdraw(amount)</code> takes money out and returns the new balance. Not enough money raises <code>ValueError("Insufficient funds")</code>.</li>
        <li><code>"balance"</code>: <code>balance()</code> returns the balance.</li>
        <li><code>"history"</code>: <code>history()</code> returns a <b>copy</b> of the list of transactions as tuples like <code>("deposit", 50)</code>.</li>
      </ul>
      <p>Usage: <code>acc = make_account("Ada", 100)</code>, then <code>acc["deposit"](50)</code>.</p>`,
    starter: py`def make_account(owner, balance=0):
    pass`,
    hint: 'Keep balance and a log list in make_account. Inner functions use nonlocal balance. Return {"deposit": deposit, "withdraw": withdraw, "balance": get_balance, "history": history}.',
    solution: py`def make_account(owner, balance=0):
    log = []

    def deposit(amount):
        nonlocal balance
        if amount <= 0:
            raise ValueError("Amount must be positive")
        balance += amount
        log.append(("deposit", amount))
        return balance

    def withdraw(amount):
        nonlocal balance
        if amount <= 0:
            raise ValueError("Amount must be positive")
        if amount > balance:
            raise ValueError("Insufficient funds")
        balance -= amount
        log.append(("withdraw", amount))
        return balance

    def get_balance():
        return balance

    def history():
        return list(log)

    return {"deposit": deposit, "withdraw": withdraw, "balance": get_balance, "history": history}`,
    tests: py`
acc = make_account("Ada", 100)
test('deposit', lambda: assert_equal(acc["deposit"](50), 150))
test('withdraw', lambda: assert_equal(acc["withdraw"](30), 120))
test('balance', lambda: assert_equal(acc["balance"](), 120))
test('too much', lambda: assert_raises(ValueError, acc["withdraw"], 1000, match="Insufficient funds"))
test('negative deposit', lambda: assert_raises(ValueError, acc["deposit"], -5, match="Amount must be positive"))
test('history', lambda: assert_equal(acc["history"](), [("deposit", 50), ("withdraw", 30)]))
def copy_check():
    h = acc["history"]()
    h.append(("hack", 999))
    assert_equal(len(acc["history"]()), 2, "history() must return a copy.")
test('history is a copy', copy_check)
test('accounts are separate', lambda: assert_equal(make_account("Bo")["balance"](), 0))
`,
    stretch: ['Add <code>"transfer"(other_account, amount)</code>.', 'Keep a daily withdrawal limit inside the closure.']
  }
});
