window.LESSONS.push({
  id: 'inheritance',
  title: 'Inheritance and Composition',
  summary: 'Build new classes from existing ones: subclasses, overriding methods, super(), isinstance, polymorphism, multiple inheritance and the MRO, and when composition is the better choice.',
  sections: [
    {
      heading: 'Subclasses',
      html: `
        <p>A <b>subclass</b> inherits all the attributes and methods of its <b>parent</b> (base) class, and can add more or change some. Write the parent in brackets: <code>class Cat(Animal):</code>. Use inheritance for an "<b>is a</b>" relationship: a cat <i>is an</i> animal.</p>`,
      examples: [
        {
          code: py`class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

    def intro(self):
        return f"I am {self.name} and I say {self.speak()}"

class Cat(Animal):
    def speak(self):                 # override the parent's version
        return "meow"

class Dog(Animal):
    def speak(self):
        return "woof"

    def fetch(self):                 # something only dogs do
        return f"{self.name} fetches the ball"

for pet in [Cat("Tom"), Dog("Rex"), Animal("Blob")]:
    print(pet.intro())
print(Dog("Rex").fetch())`
        }
      ],
      tip: 'Notice <code>intro()</code> is written once in <code>Animal</code>, but calls whichever <code>speak()</code> belongs to the actual object. That is <b>polymorphism</b>: the same call, different behaviour.'
    },
    {
      heading: 'super(): extend, do not repeat',
      html: `
        <p>When a subclass needs extra setup, write its own <code>__init__</code> and call <code>super().__init__(...)</code> to let the parent do its part first. The same works for any method: <code>super().method()</code> runs the parent's version, and you add to it.</p>`,
      examples: [
        {
          code: py`class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def describe(self):
        return f"{self.name} earns {self.salary}"

class Manager(Employee):
    def __init__(self, name, salary, team):
        super().__init__(name, salary)     # parent sets name and salary
        self.team = team

    def describe(self):
        return super().describe() + f" and manages {len(self.team)} people"

m = Manager("Grace", 9000, ["Al", "Bo", "Cy"])
print(m.describe())
print(m.name, m.team)`
        }
      ]
    },
    {
      heading: 'isinstance and issubclass',
      html: `
        <p><code>isinstance(obj, Class)</code> is true if the object is that class <b>or any subclass</b> of it. Every class ultimately inherits from <code>object</code>.</p>`,
      examples: [
        {
          code: py`class Shape: pass
class Circle(Shape): pass
class Square(Shape): pass

c = Circle()
print(isinstance(c, Circle), isinstance(c, Shape), isinstance(c, Square))
print(issubclass(Square, Shape), issubclass(Shape, object))
print(type(c) == Shape, type(c).__name__)
print(Circle.__mro__)`
        }
      ]
    },
    {
      heading: 'Multiple inheritance and the MRO',
      html: `
        <p>A class can have several parents. To find a method, Python searches a fixed order called the <b>Method Resolution Order</b> (MRO): the class itself, then its parents from left to right, each class only once, and <code>object</code> last. <code>super()</code> follows the MRO too, which lets cooperating classes all run.</p>
        <p>Small "<b>mixin</b>" classes that add one ability are the most common use.</p>`,
      examples: [
        {
          code: py`import json

class JsonMixin:
    def to_json(self):
        return json.dumps(vars(self))

class CompareMixin:
    def __eq__(self, other):
        return type(self) is type(other) and vars(self) == vars(other)

class User(JsonMixin, CompareMixin):
    def __init__(self, name, email):
        self.name, self.email = name, email

u = User("ada", "ada@example.com")
print(u.to_json())
print(u == User("ada", "ada@example.com"))
print([cls.__name__ for cls in User.__mro__])`
        }
      ]
    },
    {
      heading: 'Composition: "has a"',
      html: `
        <p>Inheritance is not the only way to reuse code. <b>Composition</b> means an object <b>holds</b> other objects and uses them: a car <i>has an</i> engine; it is not a kind of engine. Composition is often more flexible, because parts can be swapped. A good rule: <b>prefer composition</b> unless there is a clear "is a" relationship.</p>`,
      examples: [
        {
          code: py`class Engine:
    def __init__(self, hp):
        self.hp = hp
    def start(self):
        return f"{self.hp}hp engine roars"

class ElectricMotor:
    def start(self):
        return "motor hums silently"

class Car:
    def __init__(self, model, engine):
        self.model = model
        self.engine = engine          # a Car HAS an engine

    def drive(self):
        return f"{self.model}: {self.engine.start()}"

print(Car("Roadster", Engine(300)).drive())
print(Car("Volt", ElectricMotor()).drive())   # swap the part, same Car class`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting <code>super().__init__(...)</code> in a subclass, so the parent\'s attributes are never set.',
    'Using inheritance for "has a" relationships (a Car is not an Engine).',
    'Deep inheritance chains that are hard to follow; keep hierarchies shallow.',
    'Checking <code>type(x) == Parent</code>, which is false for subclasses; use <code>isinstance</code>.',
    'Overriding a method with a different set of parameters, so code that works with the parent breaks.'
  ],
  recap: [
    '<code>class Child(Parent):</code> inherits everything; override what differs.',
    '<code>super().method()</code> calls the parent version so you can extend it.',
    'Polymorphism: the same method call does the right thing for each class.',
    '<code>isinstance</code> respects inheritance; the MRO decides the search order.',
    'Prefer composition ("has a") unless it really is an "is a" relationship.'
  ],
  exercises: [
    {
      id: 'inh-shapes',
      title: 'Shapes',
      instructions: `<p>A base class <code>Shape</code> is given. Write <code>Circle(radius)</code> and <code>Square(side)</code> as subclasses that override <code>area()</code>. Use <code>math.pi</code>. <code>describe()</code> should then work for both without changes.</p>`,
      starter: py`import math

class Shape:
    name = "shape"
    def area(self):
        raise NotImplementedError
    def describe(self):
        return f"{self.name} with area {self.area():.2f}"

# write Circle and Square here`,
      hint: 'class Circle(Shape): name = "circle"; def __init__(self, radius): self.radius = radius; def area(self): return math.pi * self.radius ** 2',
      solution: py`import math

class Shape:
    name = "shape"
    def area(self):
        raise NotImplementedError
    def describe(self):
        return f"{self.name} with area {self.area():.2f}"

class Circle(Shape):
    name = "circle"
    def __init__(self, radius):
        self.radius = radius
    def area(self):
        return math.pi * self.radius ** 2

class Square(Shape):
    name = "square"
    def __init__(self, side):
        self.side = side
    def area(self):
        return self.side ** 2`,
      tests: py`
test('circle', lambda: assert_equal(Circle(1).describe(), "circle with area 3.14"))
test('square', lambda: assert_equal(Square(3).describe(), "square with area 9.00"))
test('subclasses', lambda: assert_true(issubclass(Circle, Shape) and issubclass(Square, Shape), "Inherit from Shape."))
test('describe not copied', lambda: assert_true("describe" not in vars(Circle) and "describe" not in vars(Square), "Inherit describe() instead of copying it."))
`
    },
    {
      id: 'inh-super',
      title: 'Use super()',
      instructions: `<p>Write <code>SavingsAccount(owner, balance, rate)</code>, a subclass of <code>Account</code>. Its <code>__init__</code> must call <code>super().__init__</code>. Add <code>add_interest()</code> that increases the balance by <code>rate</code> (e.g. 0.02 = 2%), rounded to 2 places. Override <code>__str__</code> to add <code>" at 2.0%"</code> to the parent's text, using <code>super().__str__()</code>.</p>`,
      starter: py`class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance
    def __str__(self):
        return f"{self.owner}: {self.balance}"

class SavingsAccount(Account):
    pass

s = SavingsAccount("Ada", 1000, 0.02)
s.add_interest()
print(s)`,
      hint: 'super().__init__(owner, balance); self.rate = rate. For str: super().__str__() + f" at {self.rate * 100}%"',
      solution: py`class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance
    def __str__(self):
        return f"{self.owner}: {self.balance}"

class SavingsAccount(Account):
    def __init__(self, owner, balance, rate):
        super().__init__(owner, balance)
        self.rate = rate

    def add_interest(self):
        self.balance = round(self.balance * (1 + self.rate), 2)

    def __str__(self):
        return super().__str__() + f" at {self.rate * 100}%"

s = SavingsAccount("Ada", 1000, 0.02)
s.add_interest()
print(s)`,
      tests: py`
test('printed', lambda: assert_equal(output(), ["Ada: 1020.0 at 2.0%"]))
test('is an Account', lambda: assert_true(isinstance(SavingsAccount("x", 1, 0.1), Account)))
test('uses super()', lambda: assert_true(source.count("super()") >= 2, "Call super() in __init__ and __str__."))
`
    },
    {
      id: 'inh-poly',
      title: 'Polymorphic payroll',
      instructions: `<p>Write two subclasses of <code>Worker</code>: <code>Salaried(name, yearly)</code> whose <code>monthly_pay()</code> is yearly / 12, and <code>Hourly(name, rate, hours)</code> whose pay is rate &times; hours, with hours over 160 paid at 1.5 &times; rate. Then write <code>payroll(workers)</code> returning a dict of name to monthly pay rounded to 2 places. <code>payroll</code> must not check types: just call <code>monthly_pay()</code>.</p>`,
      starter: py`class Worker:
    def __init__(self, name):
        self.name = name
    def monthly_pay(self):
        raise NotImplementedError

def payroll(workers):
    pass`,
      hint: 'Hourly: normal = min(hours, 160); extra = max(hours - 160, 0); return rate * normal + rate * 1.5 * extra',
      solution: py`class Worker:
    def __init__(self, name):
        self.name = name
    def monthly_pay(self):
        raise NotImplementedError

class Salaried(Worker):
    def __init__(self, name, yearly):
        super().__init__(name)
        self.yearly = yearly
    def monthly_pay(self):
        return self.yearly / 12

class Hourly(Worker):
    def __init__(self, name, rate, hours):
        super().__init__(name)
        self.rate, self.hours = rate, hours
    def monthly_pay(self):
        normal = min(self.hours, 160)
        extra = max(self.hours - 160, 0)
        return self.rate * normal + self.rate * 1.5 * extra

def payroll(workers):
    return {w.name: round(w.monthly_pay(), 2) for w in workers}`,
      tests: py`
test('payroll', lambda: assert_equal(payroll([Salaried("Ann", 60000), Hourly("Bo", 20, 100), Hourly("Cy", 20, 170)]), {"Ann": 5000.0, "Bo": 2000, "Cy": 3500.0}))
test('no type checks', lambda: assert_true(not calls("isinstance") and "type(" not in source, "Let each class decide its own pay."))
test('subclasses of Worker', lambda: assert_true(issubclass(Salaried, Worker) and issubclass(Hourly, Worker)))
`
    },
    {
      id: 'inh-compose',
      title: 'Compose a playlist',
      instructions: `<p>Use <b>composition</b>: a <code>Playlist(name)</code> <i>has</i> a list of <code>Song</code> objects (not a subclass of list). Add <code>add(song)</code>, <code>duration()</code> (total seconds) and <code>longest()</code> (the Song with most seconds, or <code>None</code> if empty).</p>`,
      starter: py`class Song:
    def __init__(self, title, seconds):
        self.title = title
        self.seconds = seconds

class Playlist:
    pass`,
      hint: 'self.songs = [] in __init__. longest: max(self.songs, key=lambda s: s.seconds, default=None)',
      solution: py`class Song:
    def __init__(self, title, seconds):
        self.title = title
        self.seconds = seconds

class Playlist:
    def __init__(self, name):
        self.name = name
        self.songs = []

    def add(self, song):
        self.songs.append(song)

    def duration(self):
        return sum(s.seconds for s in self.songs)

    def longest(self):
        return max(self.songs, key=lambda s: s.seconds, default=None)`,
      tests: py`
def pl():
    p = Playlist("road trip")
    p.add(Song("A", 200)); p.add(Song("B", 340)); p.add(Song("C", 95))
    assert_equal(p.duration(), 635)
    assert_equal(p.longest().title, "B")
test('duration and longest', pl)
test('empty', lambda: assert_equal(Playlist("x").longest(), None))
test('composition, not inheritance', lambda: assert_true(Playlist.__bases__ == (object,), "Playlist should hold a list, not inherit from one."))
`
    }
  ],
  quiz: [
    { q: 'Which relationship fits inheritance?', options: ['A car has an engine', 'A square is a shape', 'A library has books', 'A team has players'], answer: 1, explain: 'Inheritance models "is a"; the others are composition.' },
    { q: 'What does <code>super().__init__(name)</code> do?', options: ['Creates a new parent object', 'Runs the parent class\'s __init__ on this object', 'Deletes the parent', 'Copies the parent class'], answer: 1, explain: 'It lets the parent set up its part of the same object.' },
    { q: '<code>class B(A)</code>, <code>b = B()</code>. Which is True?', options: ['type(b) == A', 'isinstance(b, A)', 'issubclass(A, B)', 'isinstance(A, b)'], answer: 1, explain: 'isinstance respects inheritance; type() is exact.' },
    { q: 'What is polymorphism?', options: ['A class with many parents', 'The same method call behaving differently for different classes', 'Changing an object\'s type', 'Copying methods'], answer: 1, explain: 'pet.speak() does the right thing for cats and dogs.' },
    { q: 'What is the MRO?', options: ['A memory limit', 'The order Python searches classes for a method', 'A module', 'A type of loop'], answer: 1, explain: 'Method Resolution Order: class, parents left to right, object last.' },
    { q: 'You forget to call <code>super().__init__()</code> in a subclass. What usually happens?', options: ['Nothing', 'The parent\'s attributes are missing, causing AttributeError later', 'SyntaxError', 'Python calls it anyway'], answer: 1, explain: 'Defining __init__ replaces the parent\'s; call it explicitly.' }
  ],
  project: {
    id: 'inh-zoo',
    title: 'Project: Game characters',
    instructions: `<p>Build a tiny battle system.</p>
      <ul>
        <li><code>Character(name, hp, power)</code> with <code>is_alive()</code>, <code>take_damage(n)</code> (hp never goes below 0) and <code>attack(other)</code> which deals <code>self.power</code> damage and returns <code>"A hits B for N"</code>.</li>
        <li><code>Warrior</code>: has an <code>armor</code> value (third extra argument, after power) that reduces damage taken by that amount (never below 0). Override <code>take_damage</code> using <code>super()</code>.</li>
        <li><code>Mage</code>: has <code>mana</code> (starts at 30). <code>attack</code> uses a fireball for double power and costs 10 mana while mana lasts, returning <code>"A casts fireball at B for N"</code>; otherwise falls back to the normal attack via <code>super()</code>.</li>
        <li><code>battle(a, b)</code>: they take turns, <code>a</code> first, until one dies. Return the list of attack messages followed by <code>"X wins"</code>.</li>
      </ul>`,
    starter: py`class Character:
    pass

class Warrior(Character):
    pass

class Mage(Character):
    pass

def battle(a, b):
    pass`,
    hint: 'battle: attacker, defender = a, b; loop while both alive: log.append(attacker.attack(defender)); swap. The attack message uses the damage dealt by power, before armor.',
    solution: py`class Character:
    def __init__(self, name, hp, power):
        self.name, self.hp, self.power = name, hp, power

    def is_alive(self):
        return self.hp > 0

    def take_damage(self, n):
        self.hp = max(self.hp - n, 0)

    def attack(self, other):
        other.take_damage(self.power)
        return f"{self.name} hits {other.name} for {self.power}"

class Warrior(Character):
    def __init__(self, name, hp, power, armor):
        super().__init__(name, hp, power)
        self.armor = armor

    def take_damage(self, n):
        super().take_damage(max(n - self.armor, 0))

class Mage(Character):
    def __init__(self, name, hp, power):
        super().__init__(name, hp, power)
        self.mana = 30

    def attack(self, other):
        if self.mana >= 10:
            self.mana -= 10
            other.take_damage(self.power * 2)
            return f"{self.name} casts fireball at {other.name} for {self.power * 2}"
        return super().attack(other)

def battle(a, b):
    log = []
    attacker, defender = a, b
    while a.is_alive() and b.is_alive():
        log.append(attacker.attack(defender))
        attacker, defender = defender, attacker
    winner = a if a.is_alive() else b
    log.append(f"{winner.name} wins")
    return log`,
    tests: py`
def basics():
    c = Character("C", 10, 3)
    c.take_damage(15)
    assert_equal(c.hp, 0); assert_equal(c.is_alive(), False)
test('hp never negative', basics)
def armor():
    w = Warrior("W", 20, 4, 3)
    w.take_damage(5); assert_equal(w.hp, 18)
    w.take_damage(2); assert_equal(w.hp, 18)
test('warrior armor', armor)
def mage():
    m, t = Mage("M", 10, 5), Character("T", 100, 1)
    msgs = [m.attack(t) for _ in range(4)]
    assert_equal(msgs[0], "M casts fireball at T for 10")
    assert_equal(msgs[3], "M hits T for 5")
    assert_equal(t.hp, 65)
test('mage mana', mage)
test('battle', lambda: assert_equal(battle(Warrior("Ana", 20, 6, 2), Mage("Zed", 15, 4)), ["Ana hits Zed for 6", "Zed casts fireball at Ana for 8", "Ana hits Zed for 6", "Zed casts fireball at Ana for 8", "Ana hits Zed for 6", "Ana wins"]))
test('subclasses', lambda: assert_true(issubclass(Warrior, Character) and issubclass(Mage, Character)))
`,
    stretch: ['Add a <code>Healer</code> that restores hp to an ally.', 'Add random critical hits with <code>random.random()</code> (seed it for tests).']
  }
});
