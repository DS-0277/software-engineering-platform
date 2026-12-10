window.LESSONS.push({
  id: 'classes',
  title: 'Classes and Objects',
  summary: 'Bundle data and behaviour together: define a class, create objects, write __init__ and methods, understand self, and tell instance attributes from class attributes.',
  sections: [
    {
      heading: 'Why classes?',
      html: `
        <p>So far, data (dicts, lists) and the functions that work on it have lived apart. A <b>class</b> bundles them: it is a <b>blueprint</b> that describes what data each thing has (its <b>attributes</b>) and what it can do (its <b>methods</b>). Each thing made from the blueprint is an <b>object</b>, also called an <b>instance</b>.</p>
        <p>You have used objects all along: <code>"hi".upper()</code> calls the <code>upper</code> method of a <code>str</code> object, and <code>[3, 1].sort()</code> a method of a <code>list</code> object.</p>`,
      examples: [
        {
          code: py`print(type("hi"), type([1, 2]), type(3.5))
words = "a b c".split()        # split is a method of the str object
print(words, isinstance(words, list))`
        }
      ]
    },
    {
      heading: 'Defining a class',
      html: `
        <p>Use the <code>class</code> keyword (class names use <code>CapitalWords</code>). The special method <code>__init__</code> runs automatically when you create an object; it sets up the object's starting attributes.</p>
        <p>Every method's first parameter is <code>self</code>: the object the method is working on. <code>self.name = name</code> stores a value <b>on that object</b>.</p>`,
      examples: [
        {
          code: py`class Dog:
    def __init__(self, name, age):
        self.name = name      # attribute on this particular dog
        self.age = age

    def bark(self):
        return f"{self.name} says woof!"

    def birthday(self):
        self.age += 1

rex = Dog("Rex", 3)            # calls __init__(rex, "Rex", 3)
fido = Dog("Fido", 7)

print(rex.bark())
rex.birthday()
print(rex.name, rex.age, "|", fido.name, fido.age)`
        }
      ],
      tip: '<code>rex.bark()</code> is just a short way of writing <code>Dog.bark(rex)</code>. That is where <code>self</code> comes from: Python passes the object in for you.'
    },
    {
      heading: 'Objects keep their own state',
      html: `
        <p>Each object has its own attributes. Changing one object never changes another, unless they share a mutable value. Methods can read and change <code>self</code>'s attributes, so the object remembers things between calls.</p>`,
      examples: [
        {
          code: py`class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self, step=1):
        self.value += step
        return self.value

    def reset(self):
        self.value = 0

clicks = Counter()
laps = Counter(10)
clicks.increment(); clicks.increment(); clicks.increment(5)
laps.increment()
print(clicks.value, laps.value)
clicks.reset()
print(clicks.value, laps.value)
print(vars(laps))       # an object's attributes live in a dict`
        }
      ]
    },
    {
      heading: 'Class attributes',
      html: `
        <p>A variable written directly inside the class body (not on <code>self</code>) is a <b>class attribute</b>, shared by every instance. Use it for constants and for data about the class as a whole, like a counter of how many objects were made.</p>
        <p>When Python looks up <code>obj.x</code>, it checks the object first, then its class.</p>`,
      examples: [
        {
          code: py`class Player:
    max_health = 100      # shared by all players
    count = 0

    def __init__(self, name):
        self.name = name
        self.health = Player.max_health
        Player.count += 1

a = Player("Ana")
b = Player("Ben")
print(Player.count, a.max_health, b.max_health)

b.max_health = 150         # creates an attribute on b only!
print(a.max_health, b.max_health, Player.max_health)`
        },
        {
          caption: 'The classic trap: a mutable class attribute is shared by everyone.',
          code: py`class Bag:
    items = []                 # ONE list for all bags
    def add(self, x):
        self.items.append(x)

class GoodBag:
    def __init__(self):
        self.items = []        # a new list per bag
    def add(self, x):
        self.items.append(x)

b1, b2 = Bag(), Bag()
b1.add("apple")
print("Bag:", b2.items)
g1, g2 = GoodBag(), GoodBag()
g1.add("apple")
print("GoodBag:", g2.items)`
        }
      ]
    },
    {
      heading: 'Printing objects: __repr__ and __str__',
      html: `
        <p>Printing a plain object shows something like <code>&lt;__main__.Dog object at 0x...&gt;</code>. Define <code>__repr__</code> to return a developer-friendly description (ideally code that would recreate the object), and optionally <code>__str__</code> for a friendly display. <code>print()</code> and f-strings use <code>__str__</code> if it exists, otherwise <code>__repr__</code>.</p>`,
      examples: [
        {
          code: py`class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __str__(self):
        return f"({self.x}, {self.y})"

    def distance_to(self, other):
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5

p, q = Point(0, 0), Point(3, 4)
print(p, q)                 # __str__
print([p, q])               # lists show their items with __repr__
print(repr(q), p.distance_to(q))`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting <code>self</code> as the first parameter of a method: <code>TypeError: takes 0 positional arguments but 1 was given</code>.',
    'Writing <code>name = name</code> in <code>__init__</code> instead of <code>self.name = name</code>.',
    'Putting a list or dict as a class attribute when each object needs its own.',
    'Calling <code>Dog.bark()</code> without an object.',
    'Spelling it <code>__int__</code> or <code>_init_</code> instead of <code>__init__</code> (two underscores each side).'
  ],
  recap: [
    'A class is a blueprint; objects (instances) are made by calling it: <code>Dog("Rex", 3)</code>.',
    '<code>__init__</code> sets up each new object; <code>self</code> is the object itself.',
    'Instance attributes (<code>self.x</code>) belong to one object; class attributes are shared.',
    'Methods are functions inside the class that act on <code>self</code>.',
    '<code>__repr__</code> and <code>__str__</code> control how objects print.'
  ],
  exercises: [
    {
      id: 'cls-rect',
      title: 'A Rectangle class',
      instructions: `<p>Write a class <code>Rectangle</code> created as <code>Rectangle(width, height)</code>, with methods <code>area()</code>, <code>perimeter()</code> and <code>is_square()</code>.</p>`,
      starter: py`class Rectangle:
    pass

r = Rectangle(3, 4)
print(r.area(), r.perimeter(), r.is_square())`,
      hint: 'def __init__(self, width, height): self.width = width ... then def area(self): return self.width * self.height',
      solution: py`class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

    def is_square(self):
        return self.width == self.height

r = Rectangle(3, 4)
print(r.area(), r.perimeter(), r.is_square())`,
      tests: py`
test('area', lambda: assert_equal(Rectangle(3, 4).area(), 12))
test('perimeter', lambda: assert_equal(Rectangle(3, 4).perimeter(), 14))
test('not square', lambda: assert_equal(Rectangle(3, 4).is_square(), False))
test('square', lambda: assert_equal(Rectangle(5, 5).is_square(), True))
test('attributes', lambda: (assert_equal(Rectangle(2, 9).width, 2), assert_equal(Rectangle(2, 9).height, 9)))
`
    },
    {
      id: 'cls-account',
      title: 'Bank account',
      instructions: `<p>Write <code>BankAccount(owner, balance=0)</code> with:</p>
        <ul><li><code>deposit(amount)</code>: adds the amount; raises <code>ValueError</code> if it is not positive.</li>
        <li><code>withdraw(amount)</code>: subtracts it; raises <code>ValueError</code> if there is not enough money.</li>
        <li>an attribute <code>history</code>: a list of every successful change, like <code>["+50", "-20"]</code>.</li></ul>`,
      starter: py`class BankAccount:
    pass`,
      hint: 'In __init__ set self.history = [] (a new list per account). In deposit: self.balance += amount; self.history.append(f"+{amount}")',
      solution: py`class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount
        self.history.append(f"+{amount}")

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount
        self.history.append(f"-{amount}")`,
      tests: py`
def flow():
    a = BankAccount("Ada", 10)
    a.deposit(50); a.withdraw(20)
    assert_equal(a.balance, 40)
    assert_equal(a.history, ["+50", "-20"])
test('deposit and withdraw', flow)
test('bad deposit', lambda: assert_raises(ValueError, BankAccount("x").deposit, 0))
test('overdraw', lambda: assert_raises(ValueError, BankAccount("x", 5).withdraw, 6))
def separate():
    a, b = BankAccount("a"), BankAccount("b")
    a.deposit(1)
    assert_equal(b.history, [], "Each account needs its own history list.")
test('separate histories', separate)
`
    },
    {
      id: 'cls-repr',
      title: 'A printable Book',
      instructions: `<p>Write a <code>Book(title, author, pages)</code> class with a <code>__repr__</code> that returns exactly <code>Book('Dune', 'Herbert', 412)</code> and a <code>__str__</code> that returns <code>Dune by Herbert (412 pages)</code>.</p>`,
      starter: py`class Book:
    def __init__(self, title, author, pages):
        self.title = title
        self.author = author
        self.pages = pages

b = Book("Dune", "Herbert", 412)
print(b)
print([b])`,
      hint: 'In __repr__, use !r to get quotes: f"Book({self.title!r}, {self.author!r}, {self.pages})"',
      solution: py`class Book:
    def __init__(self, title, author, pages):
        self.title = title
        self.author = author
        self.pages = pages

    def __repr__(self):
        return f"Book({self.title!r}, {self.author!r}, {self.pages})"

    def __str__(self):
        return f"{self.title} by {self.author} ({self.pages} pages)"

b = Book("Dune", "Herbert", 412)
print(b)
print([b])`,
      tests: py`
test('repr', lambda: assert_equal(repr(Book("Dune", "Herbert", 412)), "Book('Dune', 'Herbert', 412)"))
test('str', lambda: assert_equal(str(Book("Dune", "Herbert", 412)), "Dune by Herbert (412 pages)"))
test('printed', lambda: assert_equal(output(), ["Dune by Herbert (412 pages)", "[Book('Dune', 'Herbert', 412)]"]))
`
    },
    {
      id: 'cls-counter',
      title: 'Count the instances',
      instructions: `<p>Give the class <code>Ticket</code> a <b>class attribute</b> <code>issued</code> that counts how many tickets have been created, and give each ticket a <code>number</code> attribute: the first ticket is 1, the second 2, and so on.</p>`,
      starter: py`class Ticket:
    def __init__(self, event):
        self.event = event

t1 = Ticket("concert")
t2 = Ticket("match")
print(t1.number, t2.number, Ticket.issued)`,
      hint: 'issued = 0 in the class body. In __init__: Ticket.issued += 1; self.number = Ticket.issued',
      solution: py`class Ticket:
    issued = 0

    def __init__(self, event):
        self.event = event
        Ticket.issued += 1
        self.number = Ticket.issued

t1 = Ticket("concert")
t2 = Ticket("match")
print(t1.number, t2.number, Ticket.issued)`,
      tests: py`
test('printed 1 2 2', lambda: assert_equal(output(), ["1 2 2"]))
def more():
    start = Ticket.issued
    t = Ticket("play")
    assert_equal(t.number, start + 1)
    assert_equal(Ticket.issued, start + 1)
test('keeps counting', more)
test('number is per ticket', lambda: assert_true("number" in vars(Ticket("x")), "Store number on self."))
`
    }
  ],
  quiz: [
    { q: 'What is <code>self</code>?', options: ['A keyword for the class', 'The object the method was called on', 'A global variable', 'The parent class'], answer: 1, explain: 'obj.method() passes obj in as self.' },
    { q: 'When does <code>__init__</code> run?', options: ['When the class is defined', 'When you create an object', 'When the program ends', 'When you print the object'], answer: 1, explain: 'Calling the class, like Dog("Rex", 3), runs __init__ on the new object.' },
    { q: 'What does this print?<pre>class A:\n    n = 0\na, b = A(), A()\na.n = 5\nprint(b.n)</pre>', options: ['5', '0', 'Error', 'None'], answer: 1, explain: 'a.n = 5 creates an attribute on a only; b still sees the class attribute 0.' },
    { q: 'Why is <code>items = []</code> in the class body a trap?', options: ['It is a syntax error', 'Every instance shares the same list', 'Lists cannot be attributes', 'It is slower'], answer: 1, explain: 'Create mutable attributes in __init__ so each object gets its own.' },
    { q: 'Which method does <code>print(obj)</code> prefer?', options: ['__repr__', '__str__', '__print__', '__init__'], answer: 1, explain: 'print uses __str__ if defined, otherwise __repr__.' },
    { q: '<code>rex.bark()</code> is the same as...', options: ['bark(rex)', 'Dog.bark(rex)', 'rex.Dog.bark()', 'Dog(rex).bark'], answer: 1, explain: 'The method is looked up on the class and the object is passed as self.' }
  ],
  project: {
    id: 'cls-shop',
    title: 'Project: Shopping cart',
    instructions: `<p>Build two classes.</p>
      <ul>
        <li><code>Product(name, price)</code> with a <code>__repr__</code> returning <code>Product('Pen', 1.5)</code>.</li>
        <li><code>Cart()</code> holding quantities per product, with:
          <ul>
            <li><code>add(product, qty=1)</code>: adds to the quantity (raise <code>ValueError</code> if qty &lt; 1);</li>
            <li><code>remove(product, qty=1)</code>: lowers the quantity, deleting the product at 0 or below; raise <code>KeyError</code> if it is not in the cart;</li>
            <li><code>total()</code>: the price of everything, rounded to 2 places;</li>
            <li><code>count()</code>: the number of items (sum of quantities);</li>
            <li><code>receipt()</code>: a list of lines like <code>"2 x Pen = 3.00"</code> in the order products were first added, then <code>"TOTAL 5.50"</code>.</li>
          </ul></li>
      </ul>`,
    starter: py`class Product:
    pass

class Cart:
    pass`,
    hint: 'Store self.items = {} mapping product -> qty. Objects can be dict keys (they compare by identity unless you say otherwise). Dicts keep insertion order.',
    solution: py`class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def __repr__(self):
        return f"Product({self.name!r}, {self.price})"

class Cart:
    def __init__(self):
        self.items = {}

    def add(self, product, qty=1):
        if qty < 1:
            raise ValueError("qty must be at least 1")
        self.items[product] = self.items.get(product, 0) + qty

    def remove(self, product, qty=1):
        if product not in self.items:
            raise KeyError(product.name)
        self.items[product] -= qty
        if self.items[product] <= 0:
            del self.items[product]

    def total(self):
        return round(sum(p.price * q for p, q in self.items.items()), 2)

    def count(self):
        return sum(self.items.values())

    def receipt(self):
        lines = [f"{q} x {p.name} = {p.price * q:.2f}" for p, q in self.items.items()]
        lines.append(f"TOTAL {self.total():.2f}")
        return lines`,
    tests: py`
pen, book = Product("Pen", 1.5), Product("Book", 2.5)
test('repr', lambda: assert_equal(repr(pen), "Product('Pen', 1.5)"))
def shop():
    c = Cart()
    c.add(pen, 2); c.add(book); c.add(pen)
    assert_equal(c.count(), 4)
    assert_equal(c.total(), 7.0)
    c.remove(pen, 2)
    assert_equal(c.receipt(), ["1 x Pen = 1.50", "1 x Book = 2.50", "TOTAL 4.00"])
    c.remove(book)
    assert_equal(c.count(), 1)
test('add, remove, receipt', shop)
test('bad qty', lambda: assert_raises(ValueError, Cart().add, pen, 0))
test('remove missing', lambda: assert_raises(KeyError, Cart().remove, pen))
def separate():
    a, b = Cart(), Cart()
    a.add(pen)
    assert_equal(b.count(), 0, "Each cart needs its own items.")
test('carts are separate', separate)
`,
    stretch: ['Add discount codes that take a percentage off.', 'Add <code>__len__</code> so <code>len(cart)</code> works (next lessons!).']
  }
});
