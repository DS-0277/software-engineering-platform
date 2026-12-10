window.LESSONS.push({
  id: 'numbers',
  title: 'Numbers and Math',
  summary: 'Arithmetic, the three kinds of division, powers, order of operations, the math module and float surprises.',
  sections: [
    {
      heading: 'Arithmetic operators',
      html: `
        <table class="tbl">
          <tr><th>Operator</th><th>Meaning</th><th>Example</th><th>Result</th></tr>
          <tr><td><code>+</code></td><td>add</td><td><code>7 + 2</code></td><td>9</td></tr>
          <tr><td><code>-</code></td><td>subtract</td><td><code>7 - 2</code></td><td>5</td></tr>
          <tr><td><code>*</code></td><td>multiply</td><td><code>7 * 2</code></td><td>14</td></tr>
          <tr><td><code>/</code></td><td>divide (always a float)</td><td><code>7 / 2</code></td><td>3.5</td></tr>
          <tr><td><code>//</code></td><td>floor division (round down)</td><td><code>7 // 2</code></td><td>3</td></tr>
          <tr><td><code>%</code></td><td>remainder ("modulo")</td><td><code>7 % 2</code></td><td>1</td></tr>
          <tr><td><code>**</code></td><td>power</td><td><code>7 ** 2</code></td><td>49</td></tr>
        </table>`,
      examples: [
        {
          code: py`print(7 + 2, 7 - 2, 7 * 2)
print(7 / 2)      # 3.5
print(8 / 2)      # 4.0  <- / always gives a float
print(7 // 2)     # 3
print(7 % 2)      # 1
print(2 ** 10)    # 1024`
        }
      ]
    },
    {
      heading: 'Floor division and remainder',
      html: `
        <p><code>//</code> and <code>%</code> are a pair. Think of sharing sweets: <code>17 // 5</code> is how many each of 5 children get (3), and <code>17 % 5</code> is how many are left over (2). <code>divmod(17, 5)</code> gives both at once.</p>
        <p><code>%</code> is surprisingly useful:</p>
        <ul>
          <li><code>n % 2 == 0</code> tells you if <code>n</code> is even.</li>
          <li><code>n % 10</code> is the last digit of <code>n</code>.</li>
          <li>Wrap-around: hour <code>(22 + 5) % 24</code> is 3 o'clock.</li>
        </ul>`,
      examples: [
        {
          code: py`print(17 // 5, 17 % 5)
print(divmod(17, 5))

total_seconds = 3725
minutes, seconds = divmod(total_seconds, 60)
hours, minutes = divmod(minutes, 60)
print(hours, "h", minutes, "min", seconds, "s")

print(10 % 2 == 0)     # even?
print(1234 % 10)       # last digit
print((22 + 5) % 24)   # clock arithmetic`
        }
      ]
    },
    {
      heading: 'Order of operations',
      html: `
        <p>Python follows the maths rules you know: <b>brackets</b> first, then <code>**</code>, then <code>* / // %</code>, then <code>+ -</code>. Operators of the same level go left to right (except <code>**</code>, which goes right to left).</p>
        <p>When in doubt, add brackets. They make code easier to read too.</p>`,
      examples: [
        {
          code: py`print(2 + 3 * 4)       # 14, not 20
print((2 + 3) * 4)     # 20
print(-3 ** 2)         # -9: ** happens before the minus sign
print((-3) ** 2)       # 9
print(2 ** 3 ** 2)     # 512 = 2 ** 9 (right to left)`
        }
      ]
    },
    {
      heading: 'int and float',
      html: `
        <p><code>int</code> values are whole numbers and can be <b>as big as you like</b>: Python never overflows. <code>float</code> values have a decimal point and about 15-16 digits of precision.</p>
        <p>Mixing them gives a float. Convert with <code>int()</code> (cuts off the decimals, toward zero) and <code>float()</code>. Use <code>round(x, n)</code> to round to <code>n</code> decimal places.</p>`,
      examples: [
        {
          code: py`print(2 ** 100)          # huge, and exact
print(3 + 1.0)           # 4.0  (int + float -> float)
print(int(7.9))          # 7    (cuts the decimals off)
print(int(-7.9))         # -7
print(float(3))          # 3.0
print(round(3.14159, 2)) # 3.14
print(abs(-12))          # 12
print(1e6, 2.5e-3)       # scientific notation`
        }
      ],
      tip: '<code>round()</code> uses "banker\'s rounding" for exact halves: <code>round(2.5)</code> is 2 and <code>round(3.5)</code> is 4. It rounds halves to the nearest even number.'
    },
    {
      heading: 'The 0.1 + 0.2 surprise',
      html: `
        <p>Computers store floats in binary (base 2). Just like 1/3 cannot be written exactly in decimal (0.3333...), 0.1 cannot be written exactly in binary. So tiny errors creep in.</p>
        <ul>
          <li>Never compare floats with <code>==</code>. Use <code>math.isclose(a, b)</code> instead.</li>
          <li>For money, count in whole cents (ints), or use the <code>decimal</code> module.</li>
        </ul>`,
      examples: [
        {
          code: py`import math
from decimal import Decimal

print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))
print(Decimal("0.1") + Decimal("0.2"))   # exact decimal maths`
        }
      ]
    },
    {
      heading: 'The math module',
      html: `
        <p>Python comes with a big <b>standard library</b>. <code>import math</code> gives you square roots, pi, rounding helpers, trigonometry and more. Lesson 4.3 explains <code>import</code> properly.</p>`,
      examples: [
        {
          code: py`import math

print(math.pi)
print(math.sqrt(81))
print(math.floor(3.7), math.ceil(3.2))   # round down / up
print(math.hypot(3, 4))                  # length of the long side: 5.0
print(math.factorial(5))                 # 5*4*3*2*1
print(math.gcd(12, 18))                  # greatest common divisor`
        },
        {
          caption: 'Built-in helpers that need no import:',
          code: py`print(max(3, 9, 4), min(3, 9, 4))
print(sum([1, 2, 3, 4]))
print(pow(2, 8), pow(2, 8, 10))   # 2**8 and (2**8) % 10`
        }
      ]
    }
  ],
  mistakes: [
    'Expecting <code>/</code> to give a whole number. <code>8 / 2</code> is <code>4.0</code>. Use <code>//</code> for whole-number division.',
    'Writing <code>^</code> for power. In Python <code>^</code> means something else (XOR). Use <code>**</code>.',
    'Comparing floats with <code>==</code>. Use <code>math.isclose()</code>.',
    'Forgetting <code>import math</code> before <code>math.sqrt()</code>.'
  ],
  recap: [
    '<code>/</code> always gives a float. <code>//</code> rounds down. <code>%</code> is the remainder. <code>**</code> is power.',
    'Brackets, then <code>**</code>, then <code>* / // %</code>, then <code>+ -</code>.',
    'ints are exact and unlimited. floats can have tiny rounding errors.',
    '<code>import math</code> for sqrt, pi, floor, ceil and more.'
  ],
  exercises: [
    {
      id: 'num-area',
      title: 'Area of a circle',
      instructions: `<p>Finish <code>circle_area(r)</code> so it <b>returns</b> the area of a circle with radius <code>r</code>, rounded to 2 decimal places. The formula is &pi; &times; r&sup2;.</p>
        <p class="note">A <b>function</b> is a reusable recipe; <code>return</code> hands back its answer. Lesson 3.1 teaches functions properly. For now, write your formula after <code>return</code>.</p>`,
      starter: py`import math

def circle_area(r):
    return 0`,
      hint: 'return round(math.pi * r ** 2, 2)',
      solution: py`import math

def circle_area(r):
    return round(math.pi * r ** 2, 2)`,
      tests: py`
test('circle_area(1) is 3.14', lambda: assert_equal(circle_area(1), 3.14))
test('circle_area(2) is 12.57', lambda: assert_equal(circle_area(2), 12.57))
test('circle_area(10) is 314.16', lambda: assert_equal(circle_area(10), 314.16))
`
    },
    {
      id: 'num-split',
      title: 'Split the bill',
      instructions: `<p>Some friends share sweets. Finish <code>share(sweets, friends)</code> so it returns two numbers: how many sweets <b>each</b> friend gets, and how many are <b>left over</b>.</p>
        <p>For example <code>share(17, 5)</code> returns <code>(3, 2)</code>.</p>`,
      starter: py`def share(sweets, friends):
    each = 0
    left = 0
    return each, left`,
      hint: 'each = sweets // friends and left = sweets % friends (or use divmod).',
      solution: py`def share(sweets, friends):
    each = sweets // friends
    left = sweets % friends
    return each, left`,
      tests: py`
test('share(17, 5)', lambda: assert_equal(share(17, 5), (3, 2)))
test('share(20, 4)', lambda: assert_equal(share(20, 4), (5, 0)))
test('share(3, 7)', lambda: assert_equal(share(3, 7), (0, 3)))
`
    },
    {
      id: 'num-digits',
      title: 'Last digit and even check',
      instructions: `<p>Finish the two functions:</p>
        <ul><li><code>last_digit(n)</code> returns the last digit of a positive whole number.</li>
        <li><code>is_even(n)</code> returns <code>True</code> if <code>n</code> is even, otherwise <code>False</code>.</li></ul>`,
      starter: py`def last_digit(n):
    return n

def is_even(n):
    return False`,
      hint: 'n % 10 gives the last digit. n % 2 == 0 is True for even numbers.',
      solution: py`def last_digit(n):
    return n % 10

def is_even(n):
    return n % 2 == 0`,
      tests: py`
test('last_digit(1234) is 4', lambda: assert_equal(last_digit(1234), 4))
test('last_digit(7) is 7', lambda: assert_equal(last_digit(7), 7))
test('is_even(10)', lambda: assert_equal(is_even(10), True))
test('is_even(7)', lambda: assert_equal(is_even(7), False))
test('is_even(0)', lambda: assert_equal(is_even(0), True))
`
    },
    {
      id: 'num-temp',
      title: 'Temperature converter',
      instructions: `<p>Finish <code>to_fahrenheit(c)</code>. The formula is <code>F = C &times; 9 / 5 + 32</code>. Return the result as a float.</p>`,
      starter: py`def to_fahrenheit(c):
    return c`,
      hint: 'return c * 9 / 5 + 32',
      solution: py`def to_fahrenheit(c):
    return c * 9 / 5 + 32`,
      tests: py`
test('0 C is 32 F', lambda: assert_equal(to_fahrenheit(0), 32.0))
test('100 C is 212 F', lambda: assert_equal(to_fahrenheit(100), 212.0))
test('-40 C is -40 F', lambda: assert_equal(to_fahrenheit(-40), -40.0))
test('37 C is 98.6 F', lambda: assert_close(to_fahrenheit(37), 98.6))
`
    }
  ],
  quiz: [
    { q: 'What is <code>10 / 4</code>?', options: ['2', '2.5', '2.0', '3'], answer: 1, explain: '/ is true division and always gives a float: 2.5.' },
    { q: 'What is <code>10 // 4</code>?', options: ['2', '2.5', '3', '2.0'], answer: 0, explain: '// is floor division: 10 / 4 = 2.5, rounded down to 2.' },
    { q: 'What is <code>10 % 4</code>?', options: ['2', '2.5', '0', '4'], answer: 0, explain: '4 goes into 10 twice (8), leaving 2.' },
    { q: 'What is <code>2 + 3 * 2 ** 2</code>?', options: ['100', '14', '20', '36'], answer: 1, explain: '** first (4), then * (12), then + (14).' },
    { q: 'Which is the best way to check that two floats are equal?', options: ['a == b', 'a is b', 'math.isclose(a, b)', 'round(a) == round(b)'], answer: 2, explain: 'Floats carry tiny errors, so compare them with math.isclose.' },
    { q: 'What is <code>int(-3.9)</code>?', options: ['-4', '-3', '3', '-3.9'], answer: 1, explain: 'int() cuts off the decimal part, moving toward zero.' }
  ],
  project: {
    id: 'num-shop',
    title: 'Project: Checkout calculator',
    instructions: `<p>Build a small checkout for a shop. Prices are in <b>cents</b> (whole numbers), so there are no float surprises.</p>
      <ol>
        <li><code>subtotal(price, qty)</code> returns price &times; qty.</li>
        <li><code>with_tax(cents, rate)</code> adds tax: <code>rate</code> is a percent such as 8. Round to the nearest whole cent with <code>round()</code> and return an int.</li>
        <li><code>coins(cents)</code> returns how to pay with the fewest coins as 4 numbers: (dollars, quarters, dimes, pennies), where a dollar is 100, a quarter 25, a dime 10 and a penny 1. Example: <code>coins(287)</code> is <code>(2, 3, 1, 2)</code>.</li>
        <li><code>fmt(cents)</code> returns text like <code>"$12.05"</code>: dollars, a dot, and always two digits of cents.</li>
      </ol>`,
    starter: py`def subtotal(price, qty):
    pass

def with_tax(cents, rate):
    pass

def coins(cents):
    pass

def fmt(cents):
    pass`,
    hint: 'coins: use divmod step by step (dollars, rest = divmod(cents, 100) ...). fmt: str(cents // 100) + "." + str(cents % 100).zfill(2)  (zfill pads with zeros).',
    solution: py`def subtotal(price, qty):
    return price * qty

def with_tax(cents, rate):
    return round(cents + cents * rate / 100)

def coins(cents):
    dollars, rest = divmod(cents, 100)
    quarters, rest = divmod(rest, 25)
    dimes, pennies = divmod(rest, 10)
    return dollars, quarters, dimes, pennies

def fmt(cents):
    return "$" + str(cents // 100) + "." + str(cents % 100).zfill(2)`,
    tests: py`
test('subtotal(250, 3) is 750', lambda: assert_equal(subtotal(250, 3), 750))
test('with_tax(1000, 8) is 1080', lambda: assert_equal(with_tax(1000, 8), 1080))
test('with_tax(999, 7) is 1069', lambda: assert_equal(with_tax(999, 7), 1069))
test('with_tax returns an int', lambda: assert_true(type(with_tax(999, 7)) is int, "Use round() so the result is a whole number (int)."))
test('coins(287)', lambda: assert_equal(coins(287), (2, 3, 1, 2)))
test('coins(99)', lambda: assert_equal(coins(99), (0, 3, 2, 4)))
test('fmt(1205) is "$12.05"', lambda: assert_equal(fmt(1205), "$12.05"))
test('fmt(7) is "$0.07"', lambda: assert_equal(fmt(7), "$0.07"))
`,
    stretch: ['Add nickels (5 cents) to <code>coins</code>.', 'Make <code>fmt</code> add a comma for thousands: <code>"$1,234.50"</code>. (Hint: look up <code>f"{n:,}"</code> in the next lessons.)']
  }
});
