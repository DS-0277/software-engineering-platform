window.LESSONS.push({
  id: 'abc-protocols',
  title: 'Interfaces: ABCs, Protocols and Enums',
  summary: 'Duck typing, abstract base classes that force subclasses to implement methods, structural Protocols, and Enums for fixed sets of named values.',
  sections: [
    {
      heading: 'Duck typing',
      html: `
        <p>"If it walks like a duck and quacks like a duck, it is a duck." Python usually does not care what <b>class</b> an object is, only whether it has the methods you call. Any object with a <code>read()</code> method can be used where a file is expected; anything with <code>__len__</code> works with <code>len()</code>.</p>`,
      examples: [
        {
          code: py`class Duck:
    def speak(self): return "Quack"

class Robot:
    def speak(self): return "Beep"

class Rock:
    pass

for thing in [Duck(), Robot(), Rock()]:
    try:
        print(thing.speak())
    except AttributeError:
        print(type(thing).__name__, "cannot speak")`
        }
      ]
    },
    {
      heading: 'Abstract base classes',
      html: `
        <p>Sometimes you want to <b>guarantee</b> that every subclass implements certain methods. An <b>abstract base class</b> (ABC) does that: inherit from <code>abc.ABC</code> and mark required methods with <code>@abstractmethod</code>. You cannot create an object of a class that still has abstract methods; Python tells you exactly what is missing.</p>`,
      examples: [
        {
          code: py`from abc import ABC, abstractmethod

class PaymentMethod(ABC):
    @abstractmethod
    def pay(self, amount):
        """Charge the amount; return a receipt string."""

    def pay_all(self, amounts):           # concrete method using the abstract one
        return [self.pay(a) for a in amounts]

class Card(PaymentMethod):
    def __init__(self, last4):
        self.last4 = last4
    def pay(self, amount):
        return f"charged {amount} to card ending {self.last4}"

class Voucher(PaymentMethod):
    pass                                  # forgot pay()!

print(Card("4242").pay_all([5, 12]))
for cls in (PaymentMethod, Voucher):
    try:
        cls()
    except TypeError as e:
        print("TypeError:", e)`
        }
      ]
    },
    {
      heading: 'Protocols: structural typing',
      html: `
        <p>An ABC requires classes to <b>inherit</b> from it. A <code>typing.Protocol</code> describes the methods an object must have <b>without</b> any inheritance: a formal version of duck typing. Type checkers (like mypy) use it to catch mistakes before your code runs, and with <code>@runtime_checkable</code> you can use it with <code>isinstance</code>.</p>`,
      examples: [
        {
          code: py`from typing import Protocol, runtime_checkable

@runtime_checkable
class Drawable(Protocol):
    def draw(self) -> str: ...

class Circle:                         # does NOT inherit from Drawable
    def draw(self) -> str:
        return "○"

class Square:
    def draw(self) -> str:
        return "□"

class Text:
    def render(self) -> str:
        return "abc"

def draw_all(shapes: list[Drawable]) -> str:
    return " ".join(s.draw() for s in shapes)

print(draw_all([Circle(), Square(), Circle()]))
print(isinstance(Circle(), Drawable), isinstance(Text(), Drawable))`
        }
      ],
      tip: 'Rule of thumb: use an <b>ABC</b> when you own the class family and want shared code plus enforcement; use a <b>Protocol</b> when you just need "anything that has these methods", including classes you do not control.'
    },
    {
      heading: 'Enums: a fixed set of names',
      html: `
        <p>When a value can only be one of a few options (traffic light colours, order status, directions), an <code>Enum</code> is safer than loose strings: typos become errors, and editors can autocomplete. Each member has a <code>.name</code> and a <code>.value</code>.</p>`,
      examples: [
        {
          code: py`from enum import Enum, auto

class Status(Enum):
    PENDING = "pending"
    SHIPPED = "shipped"
    DELIVERED = "delivered"

class Direction(Enum):
    NORTH = auto()
    EAST = auto()
    SOUTH = auto()
    WEST = auto()

    def turn_right(self):
        members = list(Direction)
        return members[(members.index(self) + 1) % len(members)]

s = Status.SHIPPED
print(s, s.name, s.value)
print(Status("delivered"), s is Status.SHIPPED)
print([d.name for d in Direction])
print(Direction.WEST.turn_right())
try:
    Status("lost")
except ValueError as e:
    print("ValueError:", e)`
        }
      ]
    },
    {
      heading: 'Matching on objects',
      html: `
        <p>The <code>match</code> statement (Python 3.10+) can look inside objects and enums. A <b>class pattern</b> like <code>Point(x=0, y=y)</code> checks the type and pulls out attributes in one go. It pairs nicely with dataclasses and enums.</p>`,
      examples: [
        {
          code: py`from dataclasses import dataclass
from enum import Enum

class Shape(Enum):
    CIRCLE = 1
    SQUARE = 2

@dataclass
class Point:
    x: float
    y: float

def where(p):
    match p:
        case Point(x=0, y=0):
            return "origin"
        case Point(x=0, y=y):
            return f"on the y axis at {y}"
        case Point(x=x, y=0):
            return f"on the x axis at {x}"
        case Point():
            return "somewhere else"
        case Shape.CIRCLE:
            return "a circle!"
        case _:
            return "not a point"

for v in [Point(0, 0), Point(0, 5), Point(3, 0), Point(1, 1), Shape.CIRCLE, 42]:
    print(v, "->", where(v))`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting to inherit from <code>ABC</code>: <code>@abstractmethod</code> then has no effect.',
    'Checking types with <code>isinstance</code> everywhere instead of trusting duck typing.',
    'Expecting a Protocol to force anything at run time; it is mainly for type checkers.',
    'Comparing enums with strings: <code>Status.SHIPPED == "shipped"</code> is False. Compare members, or use <code>.value</code>.',
    'Using bare strings for fixed options, so a typo like <code>"shiped"</code> slips through silently.'
  ],
  recap: [
    'Duck typing: what matters is the methods an object has, not its class.',
    '<code>ABC</code> + <code>@abstractmethod</code>: subclasses must implement those methods.',
    '<code>Protocol</code>: structural typing, no inheritance needed.',
    '<code>Enum</code>: a closed set of named values with <code>.name</code> and <code>.value</code>.',
    '<code>match</code> with class patterns unpacks objects by type and attribute.'
  ],
  exercises: [
    {
      id: 'abc-storage',
      title: 'An abstract storage',
      instructions: `<p>Make <code>Storage</code> an abstract base class with abstract methods <code>save(key, value)</code> and <code>load(key)</code>. Then write <code>MemoryStorage</code>, which keeps data in a dict and returns <code>None</code> for missing keys.</p>`,
      starter: py`from abc import ABC, abstractmethod

class Storage:
    def save(self, key, value):
        pass
    def load(self, key):
        pass

class MemoryStorage(Storage):
    pass`,
      hint: 'class Storage(ABC): and put @abstractmethod above both methods. MemoryStorage needs __init__ with self.data = {}.',
      solution: py`from abc import ABC, abstractmethod

class Storage(ABC):
    @abstractmethod
    def save(self, key, value):
        ...
    @abstractmethod
    def load(self, key):
        ...

class MemoryStorage(Storage):
    def __init__(self):
        self.data = {}
    def save(self, key, value):
        self.data[key] = value
    def load(self, key):
        return self.data.get(key)`,
      tests: py`
test('Storage is abstract', lambda: assert_raises(TypeError, Storage))
def mem():
    m = MemoryStorage()
    m.save("a", 1)
    assert_equal(m.load("a"), 1)
    assert_equal(m.load("b"), None)
test('MemoryStorage works', mem)
class Half(Storage):
    def save(self, k, v): pass
test('missing load is an error', lambda: assert_raises(TypeError, Half))
`
    },
    {
      id: 'abc-protocol',
      title: 'Anything with an area',
      instructions: `<p>Define a runtime-checkable <code>Protocol</code> called <code>HasArea</code> with a method <code>area(self) -> float</code>. Then write <code>total_area(things)</code> that adds up the areas of the items that match the protocol and <b>skips</b> the rest (use <code>isinstance</code> with the protocol).</p>`,
      starter: py`from typing import Protocol, runtime_checkable

class Square:
    def __init__(self, s): self.s = s
    def area(self): return self.s * self.s

class Label:
    def __init__(self, text): self.text = text

def total_area(things):
    pass`,
      hint: '@runtime_checkable above class HasArea(Protocol): with def area(self) -> float: ...',
      solution: py`from typing import Protocol, runtime_checkable

@runtime_checkable
class HasArea(Protocol):
    def area(self) -> float: ...

class Square:
    def __init__(self, s): self.s = s
    def area(self): return self.s * self.s

class Label:
    def __init__(self, text): self.text = text

def total_area(things):
    return sum(t.area() for t in things if isinstance(t, HasArea))`,
      tests: py`
test('protocol match', lambda: assert_true(isinstance(Square(1), HasArea) and not isinstance(Label("x"), HasArea)))
test('total', lambda: assert_equal(total_area([Square(2), Label("hi"), Square(3)]), 13))
test('no inheritance needed', lambda: assert_equal(Square.__bases__, (object,)))
`
    },
    {
      id: 'abc-enum',
      title: 'Traffic light enum',
      instructions: `<p>Write an <code>Enum</code> <code>Light</code> with members <code>RED</code>, <code>GREEN</code> and <code>YELLOW</code> whose values are their durations in seconds: 30, 25 and 5. Add a method <code>next()</code>: RED goes to GREEN, GREEN to YELLOW, YELLOW to RED. Then write <code>cycle_time()</code> returning the total of all durations.</p>`,
      starter: py`from enum import Enum

class Light:
    pass

def cycle_time():
    pass`,
      hint: 'Members are listed in order, so list(Light) is [RED, GREEN, YELLOW]. Use the index + 1, wrapping with %.',
      solution: py`from enum import Enum

class Light(Enum):
    RED = 30
    GREEN = 25
    YELLOW = 5

    def next(self):
        order = list(Light)
        return order[(order.index(self) + 1) % len(order)]

def cycle_time():
    return sum(light.value for light in Light)`,
      tests: py`
test('values', lambda: assert_equal([l.value for l in Light], [30, 25, 5]))
test('next', lambda: (assert_equal(Light.RED.next(), Light.GREEN), assert_equal(Light.YELLOW.next(), Light.RED)))
test('cycle', lambda: assert_equal(cycle_time(), 60))
test('is an Enum', lambda: assert_true(issubclass(Light, Enum)))
`
    },
    {
      id: 'abc-match',
      title: 'Match on shapes',
      instructions: `<p>Using <code>match</code> with class patterns, write <code>area(shape)</code> for the dataclasses below: a <code>Circle</code> (π r², use <code>math.pi</code>), a <code>Rect</code> (w × h), and a <code>Rect</code> with equal sides should still work. Round to 2 places. Anything else raises <code>TypeError</code>.</p>`,
      starter: py`import math
from dataclasses import dataclass

@dataclass
class Circle:
    r: float

@dataclass
class Rect:
    w: float
    h: float

def area(shape):
    pass`,
      hint: 'match shape: case Circle(r=r): ... case Rect(w=w, h=h): ... case _: raise TypeError(...)',
      solution: py`import math
from dataclasses import dataclass

@dataclass
class Circle:
    r: float

@dataclass
class Rect:
    w: float
    h: float

def area(shape):
    match shape:
        case Circle(r=r):
            return round(math.pi * r * r, 2)
        case Rect(w=w, h=h):
            return round(w * h, 2)
        case _:
            raise TypeError(f"unknown shape: {shape!r}")`,
      tests: py`
test('circle', lambda: assert_equal(area(Circle(1)), 3.14))
test('rect', lambda: assert_equal(area(Rect(2, 3.5)), 7.0))
test('other', lambda: assert_raises(TypeError, area, "square"))
test('uses match', lambda: assert_true(uses("Match"), "Use a match statement."))
`
    }
  ],
  quiz: [
    { q: 'What is duck typing?', options: ['Checking an object\'s class carefully', 'Using any object that has the needed methods', 'A kind of enum', 'Typing with type hints'], answer: 1, explain: 'Behaviour matters, not the class name.' },
    { q: 'What happens when you create an object of an ABC with unimplemented abstract methods?', options: ['It works', 'TypeError', 'The methods return None', 'SyntaxError'], answer: 1, explain: 'Python refuses and lists the missing methods.' },
    { q: 'How does a class satisfy a Protocol?', options: ['It must inherit from it', 'It just needs the right methods', 'It must be registered', 'It must be a dataclass'], answer: 1, explain: 'Protocols are structural: matching methods are enough.' },
    { q: 'Given <code>class Color(Enum): RED = 1</code>, what is <code>Color.RED.name</code>?', options: ['1', '"RED"', 'Color', '"red"'], answer: 1, explain: '.name is the member name; .value is 1.' },
    { q: 'Is <code>Status.SHIPPED == "shipped"</code> True (value "shipped")?', options: ['Yes', 'No', 'Only in Python 3.12', 'It raises'], answer: 1, explain: 'A plain Enum member is not equal to its value. Compare .value or members.' },
    { q: 'In <code>match p:</code>, what does <code>case Point(x=0, y=y):</code> do?', options: ['Creates a Point', 'Checks p is a Point with x == 0, and binds y', 'Sets p.x to 0', 'Always matches'], answer: 1, explain: 'Class patterns check the type and match or capture attributes.' }
  ],
  project: {
    id: 'abc-plugins',
    title: 'Project: Notification plugins',
    instructions: `<p>Build a plugin-style notification system.</p>
      <ul>
        <li>An <code>Enum</code> <code>Priority</code> with <code>LOW = 1</code>, <code>NORMAL = 2</code>, <code>URGENT = 3</code>.</li>
        <li>An ABC <code>Notifier</code> with an abstract method <code>send(message) -> str</code> and an attribute-like <code>min_priority</code> (set in <code>__init__</code>, default <code>Priority.LOW</code>). Add a concrete method <code>notify(message, priority)</code> that returns <code>send(message)</code> if <code>priority.value &gt;= min_priority.value</code>, otherwise <code>None</code>.</li>
        <li>Two notifiers: <code>EmailNotifier(address)</code> sends <code>"email to ADDRESS: MESSAGE"</code>; <code>SmsNotifier(number)</code> sends <code>"sms to NUMBER: MESSAGE"</code> cut to the first 20 characters of the message, and only handles <code>URGENT</code> by default.</li>
        <li><code>broadcast(notifiers, message, priority)</code> returns the list of results that were not <code>None</code>.</li>
      </ul>`,
    starter: py`from abc import ABC, abstractmethod
from enum import Enum

class Priority(Enum):
    pass

class Notifier(ABC):
    pass

class EmailNotifier(Notifier):
    pass

class SmsNotifier(Notifier):
    pass

def broadcast(notifiers, message, priority):
    pass`,
    hint: 'SmsNotifier.__init__(self, number, min_priority=Priority.URGENT): super().__init__(min_priority).',
    solution: py`from abc import ABC, abstractmethod
from enum import Enum

class Priority(Enum):
    LOW = 1
    NORMAL = 2
    URGENT = 3

class Notifier(ABC):
    def __init__(self, min_priority=Priority.LOW):
        self.min_priority = min_priority

    @abstractmethod
    def send(self, message):
        ...

    def notify(self, message, priority):
        if priority.value >= self.min_priority.value:
            return self.send(message)
        return None

class EmailNotifier(Notifier):
    def __init__(self, address, min_priority=Priority.LOW):
        super().__init__(min_priority)
        self.address = address

    def send(self, message):
        return f"email to {self.address}: {message}"

class SmsNotifier(Notifier):
    def __init__(self, number, min_priority=Priority.URGENT):
        super().__init__(min_priority)
        self.number = number

    def send(self, message):
        return f"sms to {self.number}: {message[:20]}"

def broadcast(notifiers, message, priority):
    results = (n.notify(message, priority) for n in notifiers)
    return [r for r in results if r is not None]`,
    tests: py`
ns = [EmailNotifier("ops@example.com"), SmsNotifier("555-0100")]
test('normal goes to email only', lambda: assert_equal(broadcast(ns, "Disk at 80%", Priority.NORMAL), ["email to ops@example.com: Disk at 80%"]))
test('urgent goes to both', lambda: assert_equal(broadcast(ns, "Server is down, please check now", Priority.URGENT), ["email to ops@example.com: Server is down, please check now", "sms to 555-0100: Server is down, plea"]))
test('email with a higher minimum', lambda: assert_equal(EmailNotifier("a@b.c", Priority.URGENT).notify("x", Priority.LOW), None))
test('Notifier is abstract', lambda: assert_raises(TypeError, Notifier))
test('priorities', lambda: assert_equal([p.value for p in Priority], [1, 2, 3]))
`,
    stretch: ['Add a <code>SlackNotifier</code> without touching the other classes.', 'Keep a log of every sent message in a class attribute.']
  }
});
