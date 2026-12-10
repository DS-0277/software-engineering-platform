window.LESSONS.push({
  id: 'dataclasses',
  title: 'Dataclasses and Named Tuples',
  summary: 'Write data-holding classes in a few lines with @dataclass: automatic __init__, __repr__ and __eq__, defaults, default_factory, frozen and ordered dataclasses, __post_init__, asdict, and NamedTuple.',
  sections: [
    {
      heading: 'Less boilerplate',
      html: `
        <p>Many classes mostly hold data. Writing <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> by hand for each one is repetitive. The <code>@dataclass</code> decorator writes them for you from a list of <b>typed fields</b>.</p>`,
      examples: [
        {
          caption: 'The same class, by hand and as a dataclass.',
          code: py`from dataclasses import dataclass

class PointByHand:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __repr__(self):
        return f"PointByHand(x={self.x}, y={self.y})"
    def __eq__(self, other):
        return (self.x, self.y) == (other.x, other.y)

@dataclass
class Point:
    x: float
    y: float

    def distance(self):            # normal methods still work
        return (self.x ** 2 + self.y ** 2) ** 0.5

p = Point(3, 4)
print(p, p.distance())
print(p == Point(3, 4), PointByHand(1, 2))`
        }
      ],
      tip: 'The type hints (<code>x: float</code>) tell the dataclass which fields exist. Python does not check them at run time; Lesson 6.5 shows tools that do.'
    },
    {
      heading: 'Defaults and default_factory',
      html: `
        <p>Fields can have default values; fields with defaults must come after those without. For mutable defaults such as lists, use <code>field(default_factory=list)</code> so every object gets its <b>own</b> new list (dataclasses even refuse <code>tags: list = []</code> to save you from the shared-list trap).</p>`,
      examples: [
        {
          code: py`from dataclasses import dataclass, field

@dataclass
class Task:
    title: str
    priority: int = 3
    done: bool = False
    tags: list[str] = field(default_factory=list)

a = Task("write report")
b = Task("fix bug", priority=1, tags=["urgent"])
a.tags.append("work")
print(a)
print(b)
print(Task("x").tags)     # a fresh list, not shared with a`
        }
      ]
    },
    {
      heading: 'Frozen and ordered',
      html: `
        <ul>
          <li><code>@dataclass(frozen=True)</code> makes objects <b>immutable</b>: assigning to a field raises an error. Frozen dataclasses are also <b>hashable</b>, so they can be dict keys and set members.</li>
          <li><code>@dataclass(order=True)</code> adds <code>&lt;</code>, <code>&lt;=</code> and friends, comparing fields in order, like tuples.</li>
        </ul>`,
      examples: [
        {
          code: py`from dataclasses import dataclass, FrozenInstanceError, replace

@dataclass(frozen=True, order=True)
class Card:
    rank: int
    suit: str

hand = [Card(12, "♥"), Card(3, "♠"), Card(12, "♠")]
print(sorted(hand))
print(max(hand), len({Card(3, "♠"), Card(3, "♠")}))

c = hand[0]
try:
    c.rank = 1
except FrozenInstanceError as e:
    print("FrozenInstanceError:", e)
print(replace(c, suit="♦"))     # a changed copy instead`
        }
      ]
    },
    {
      heading: '__post_init__ and asdict',
      html: `
        <p><code>__post_init__</code> runs right after the generated <code>__init__</code>: use it to validate fields or work out extra ones. <code>field(init=False)</code> marks a field that is not an <code>__init__</code> argument. <code>asdict()</code> turns a dataclass (even nested ones) into a dict, ready for JSON.</p>`,
      examples: [
        {
          code: py`from dataclasses import dataclass, field, asdict
import json

@dataclass
class LineItem:
    name: str
    price: float
    qty: int = 1
    total: float = field(init=False)

    def __post_init__(self):
        if self.qty < 1:
            raise ValueError("qty must be at least 1")
        self.total = round(self.price * self.qty, 2)

@dataclass
class Order:
    customer: str
    items: list[LineItem] = field(default_factory=list)

o = Order("Ada", [LineItem("pen", 1.2, 3), LineItem("pad", 4.5)])
print(o.items[0])
print(json.dumps(asdict(o)))
try:
    LineItem("x", 1, 0)
except ValueError as e:
    print("Rejected:", e)`
        }
      ]
    },
    {
      heading: 'NamedTuple',
      html: `
        <p><code>typing.NamedTuple</code> creates a <b>tuple</b> whose items also have names. It is immutable, lightweight, unpacks like any tuple, and is perfect for small records returned from functions. Use a dataclass when you need to change fields or add much behaviour.</p>`,
      examples: [
        {
          code: py`from typing import NamedTuple

class Stats(NamedTuple):
    low: float
    high: float
    mean: float

def summarise(nums):
    return Stats(min(nums), max(nums), sum(nums) / len(nums))

s = summarise([4, 8, 15, 16, 23, 42])
print(s)
print(s.high, s[0])
low, high, mean = s           # unpacks like a tuple
print(f"{low}..{high}, mean {mean:.1f}")
print(s._replace(mean=0), s._asdict())`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting the type annotation: <code>x = 0</code> in a dataclass body is a class attribute, not a field.',
    'Using a mutable default (<code>tags: list = []</code>) instead of <code>field(default_factory=list)</code>.',
    'Putting fields with defaults before fields without defaults.',
    'Expecting dataclasses to check types at run time. They do not.',
    'Trying to change a frozen dataclass or a NamedTuple; use <code>replace()</code> / <code>_replace()</code> for a modified copy.'
  ],
  recap: [
    '<code>@dataclass</code> generates <code>__init__</code>, <code>__repr__</code> and <code>__eq__</code> from typed fields.',
    'Defaults go last; mutable defaults need <code>field(default_factory=...)</code>.',
    '<code>frozen=True</code>: immutable and hashable. <code>order=True</code>: comparisons.',
    '<code>__post_init__</code> validates or computes; <code>asdict()</code> converts to dicts.',
    '<code>NamedTuple</code>: a light, immutable record that is also a tuple.'
  ],
  exercises: [
    {
      id: 'dc-book',
      title: 'Your first dataclass',
      instructions: `<p>Turn <code>Book</code> into a dataclass with fields <code>title: str</code>, <code>author: str</code>, <code>pages: int</code> and <code>read: bool = False</code>. Keep the <code>is_long()</code> method (more than 400 pages).</p>`,
      starter: py`class Book:
    def is_long(self):
        return self.pages > 400

print(Book("Dune", "Herbert", 412))`,
      hint: 'from dataclasses import dataclass, put @dataclass above the class, and list the fields with type hints.',
      solution: py`from dataclasses import dataclass

@dataclass
class Book:
    title: str
    author: str
    pages: int
    read: bool = False

    def is_long(self):
        return self.pages > 400

print(Book("Dune", "Herbert", 412))`,
      tests: py`
test('repr', lambda: assert_equal(output(), ["Book(title='Dune', author='Herbert', pages=412, read=False)"]))
test('equality', lambda: assert_true(Book("A", "B", 1) == Book("A", "B", 1)))
test('is_long', lambda: assert_true(Book("A", "B", 401).is_long() and not Book("A", "B", 400).is_long()))
test('read default', lambda: assert_equal(Book("A", "B", 1, True).read, True))
`
    },
    {
      id: 'dc-factory',
      title: 'Team roster',
      instructions: `<p>Write a dataclass <code>Team</code> with <code>name: str</code> and <code>members: list[str]</code> defaulting to a <b>new empty list</b> for each team. Add a method <code>add(person)</code> that appends only if the person is not already a member.</p>`,
      starter: py`from dataclasses import dataclass, field

@dataclass
class Team:
    name: str`,
      hint: 'members: list[str] = field(default_factory=list)',
      solution: py`from dataclasses import dataclass, field

@dataclass
class Team:
    name: str
    members: list[str] = field(default_factory=list)

    def add(self, person):
        if person not in self.members:
            self.members.append(person)`,
      tests: py`
def roster():
    a, b = Team("red"), Team("blue")
    a.add("Ann"); a.add("Ann"); a.add("Bo")
    assert_equal(a.members, ["Ann", "Bo"])
    assert_equal(b.members, [], "Each team needs its own list.")
test('separate lists, no duplicates', roster)
test('repr', lambda: assert_equal(repr(Team("x", ["y"])), "Team(name='x', members=['y'])"))
`
    },
    {
      id: 'dc-frozen',
      title: 'Frozen coordinates',
      instructions: `<p>Write a frozen, ordered dataclass <code>Coord(row: int, col: int)</code> with a method <code>neighbors()</code> returning the 4 neighbouring coords (up, down, left, right) as a <b>set</b>. Because it is frozen, coords can go into sets.</p>`,
      starter: py`from dataclasses import dataclass

class Coord:
    pass`,
      hint: '@dataclass(frozen=True, order=True). neighbors: {Coord(self.row - 1, self.col), Coord(self.row + 1, self.col), ...}',
      solution: py`from dataclasses import dataclass

@dataclass(frozen=True, order=True)
class Coord:
    row: int
    col: int

    def neighbors(self):
        r, c = self.row, self.col
        return {Coord(r - 1, c), Coord(r + 1, c), Coord(r, c - 1), Coord(r, c + 1)}`,
      tests: py`
test('neighbors', lambda: assert_equal(Coord(2, 2).neighbors(), {Coord(1, 2), Coord(3, 2), Coord(2, 1), Coord(2, 3)}))
test('frozen', lambda: assert_raises(Exception, setattr, Coord(0, 0), "row", 5))
test('ordered', lambda: assert_equal(sorted([Coord(1, 5), Coord(0, 9), Coord(1, 2)]), [Coord(0, 9), Coord(1, 2), Coord(1, 5)]))
`
    },
    {
      id: 'dc-post',
      title: 'Validate in __post_init__',
      instructions: `<p>Write a dataclass <code>Email</code> with one field <code>address: str</code> and a field <code>domain: str</code> that is <b>not</b> an <code>__init__</code> argument. In <code>__post_init__</code>, lower-case the address, raise <code>ValueError</code> if it does not contain exactly one <code>"@"</code>, and set <code>domain</code> to the part after it.</p>`,
      starter: py`from dataclasses import dataclass, field

@dataclass
class Email:
    address: str`,
      hint: 'domain: str = field(init=False). In __post_init__: self.address = self.address.lower(); if self.address.count("@") != 1: raise ValueError(...)',
      solution: py`from dataclasses import dataclass, field

@dataclass
class Email:
    address: str
    domain: str = field(init=False)

    def __post_init__(self):
        self.address = self.address.lower()
        if self.address.count("@") != 1:
            raise ValueError("invalid email")
        self.domain = self.address.split("@")[1]`,
      tests: py`
test('domain', lambda: assert_equal(Email("Ada@Example.COM").domain, "example.com"))
test('lower case', lambda: assert_equal(Email("Ada@Example.COM").address, "ada@example.com"))
test('invalid', lambda: (assert_raises(ValueError, Email, "nope"), assert_raises(ValueError, Email, "a@b@c")))
`
    }
  ],
  quiz: [
    { q: 'What does <code>@dataclass</code> generate for you?', options: ['Only __init__', '__init__, __repr__ and __eq__', 'A database table', 'Getters and setters'], answer: 1, explain: 'Plus ordering and hashing when you ask for them.' },
    { q: 'How do you give a dataclass field an empty-list default?', options: ['items: list = []', 'items: list = field(default_factory=list)', 'items = list', 'items: list = None'], answer: 1, explain: 'default_factory builds a new list for every object.' },
    { q: 'What does <code>frozen=True</code> do?', options: ['Makes it faster', 'Prevents changing fields, and makes it hashable', 'Saves it to disk', 'Sorts the fields'], answer: 1, explain: 'Assigning to a field raises FrozenInstanceError.' },
    { q: 'When does <code>__post_init__</code> run?', options: ['Before __init__', 'Right after the generated __init__', 'When printing', 'Never automatically'], answer: 1, explain: 'It is the place to validate and compute extra fields.' },
    { q: 'A NamedTuple is...', options: ['mutable', 'a tuple whose items also have names', 'a dict', 'a dataclass'], answer: 1, explain: 'It is immutable and unpacks like any tuple.' },
    { q: 'In a dataclass body, <code>count = 0</code> (no type hint) is...', options: ['a field', 'a class attribute, not a field', 'an error', 'a property'], answer: 1, explain: 'Only annotated names become fields.' }
  ],
  project: {
    id: 'dc-inventory',
    title: 'Project: Inventory with dataclasses',
    instructions: `<p>Model a small shop inventory.</p>
      <ul>
        <li>A frozen dataclass <code>Item(sku: str, name: str, price: float)</code>.</li>
        <li>A dataclass <code>Stock</code> with <code>items: dict[str, Item]</code> and <code>counts: dict[str, int]</code>, both defaulting to new empty dicts.</li>
        <li><code>Stock.add(item, qty)</code>: registers the item (by sku) and increases its count.</li>
        <li><code>Stock.sell(sku, qty)</code>: lowers the count, raising <code>KeyError</code> for an unknown sku and <code>ValueError</code> if not enough is in stock. Returns the price for that sale, rounded to 2 places.</li>
        <li><code>Stock.value()</code>: the total value of everything in stock, rounded to 2 places.</li>
        <li><code>Stock.low(threshold)</code>: a list of item <b>names</b> with count below the threshold, sorted.</li>
        <li><code>Stock.to_json()</code>: a JSON string <code>{"items": [...], "counts": {...}}</code> where items is a list of dicts from <code>asdict</code>, sorted by sku.</li>
      </ul>`,
    starter: py`from dataclasses import dataclass, field, asdict
import json

@dataclass(frozen=True)
class Item:
    pass

@dataclass
class Stock:
    pass`,
    hint: 'items: dict[str, Item] = field(default_factory=dict). In to_json: [asdict(self.items[s]) for s in sorted(self.items)].',
    solution: py`from dataclasses import dataclass, field, asdict
import json

@dataclass(frozen=True)
class Item:
    sku: str
    name: str
    price: float

@dataclass
class Stock:
    items: dict[str, Item] = field(default_factory=dict)
    counts: dict[str, int] = field(default_factory=dict)

    def add(self, item, qty):
        self.items[item.sku] = item
        self.counts[item.sku] = self.counts.get(item.sku, 0) + qty

    def sell(self, sku, qty):
        if sku not in self.items:
            raise KeyError(sku)
        if self.counts[sku] < qty:
            raise ValueError("not enough stock")
        self.counts[sku] -= qty
        return round(self.items[sku].price * qty, 2)

    def value(self):
        return round(sum(self.items[s].price * n for s, n in self.counts.items()), 2)

    def low(self, threshold):
        return sorted(self.items[s].name for s, n in self.counts.items() if n < threshold)

    def to_json(self):
        return json.dumps({"items": [asdict(self.items[s]) for s in sorted(self.items)], "counts": self.counts})`,
    tests: py`
def build():
    s = Stock()
    s.add(Item("B2", "Mug", 6.5), 4)
    s.add(Item("A1", "Pen", 1.2), 10)
    s.add(Item("A1", "Pen", 1.2), 5)
    return s
test('value', lambda: assert_equal(build().value(), 44.0))
def selling():
    s = build()
    assert_equal(s.sell("B2", 3), 19.5)
    assert_equal(s.low(2), ["Mug"])
    assert_raises(ValueError, s.sell, "B2", 5)
    assert_raises(KeyError, s.sell, "ZZ", 1)
test('sell and low', selling)
test('json', lambda: assert_equal(json.loads(build().to_json()), {"items": [{"sku": "A1", "name": "Pen", "price": 1.2}, {"sku": "B2", "name": "Mug", "price": 6.5}], "counts": {"B2": 4, "A1": 15}}))
test('separate stocks', lambda: assert_equal(Stock().counts, {}))
test('Item frozen', lambda: assert_raises(Exception, setattr, Item("a", "b", 1), "price", 2))
`,
    stretch: ['Add a <code>restock_report()</code> listing what to reorder.', 'Load a Stock back from its JSON with a <code>from_json</code> class method.']
  }
});
