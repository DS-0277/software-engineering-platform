window.LESSONS.push({
  id: 'properties',
  title: 'Properties, Class and Static Methods',
  summary: 'Protect an object\'s data: the underscore convention, @property getters and setters, computed attributes, @classmethod alternative constructors and @staticmethod helpers.',
  sections: [
    {
      heading: 'Public, "private" and the underscore',
      html: `
        <p>Python has no truly private attributes. Instead it uses <b>naming conventions</b>:</p>
        <ul>
          <li><code>name</code>: public, use it freely.</li>
          <li><code>_name</code>: "internal, please don't touch from outside". Nothing stops you, but it is a clear signal.</li>
          <li><code>__name</code> (two underscores, no trailing ones): Python <b>renames</b> it to <code>_ClassName__name</code> ("name mangling") so subclasses do not clash with it by accident.</li>
        </ul>`,
      examples: [
        {
          code: py`class Safe:
    def __init__(self):
        self.label = "home safe"
        self._code = "1234"        # internal by convention
        self.__secret = "gold"     # name-mangled

s = Safe()
print(s.label, s._code)
try:
    print(s.__secret)
except AttributeError as e:
    print("AttributeError:", e)
print(s._Safe__secret)              # still reachable, just renamed
print([k for k in vars(s)])`
        }
      ]
    },
    {
      heading: '@property: attributes with rules',
      html: `
        <p>Sometimes setting an attribute should be <b>checked</b> (a temperature below absolute zero, a negative price). Java-style <code>get_x()</code>/<code>set_x()</code> methods work, but Python has a nicer tool: <code>@property</code>. It lets code keep writing <code>obj.x</code> and <code>obj.x = 5</code>, while your methods run behind the scenes.</p>
        <p>The value itself is stored in an internal attribute such as <code>self._celsius</code>.</p>`,
      examples: [
        {
          code: py`class Thermometer:
    def __init__(self, celsius):
        self.celsius = celsius            # goes through the setter below!

    @property
    def celsius(self):                    # the getter
        return self._celsius

    @celsius.setter
    def celsius(self, value):             # the setter
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = value

t = Thermometer(20)
t.celsius = 25                            # looks like a plain attribute
print(t.celsius)
try:
    t.celsius = -300
except ValueError as e:
    print("Rejected:", e)
try:
    Thermometer(-500)
except ValueError as e:
    print("Rejected in __init__ too:", e)`
        }
      ],
      tip: 'Start with plain attributes. Because <code>obj.x</code> looks the same either way, you can turn an attribute into a property later without changing any code that uses it.'
    },
    {
      heading: 'Computed and read-only properties',
      html: `
        <p>A property with only a getter is <b>read-only</b>, and is perfect for values <b>computed</b> from other attributes. They are always up to date, because they are worked out each time you ask.</p>`,
      examples: [
        {
          code: py`class Rectangle:
    def __init__(self, width, height):
        self.width, self.height = width, height

    @property
    def area(self):
        return self.width * self.height

    @property
    def fahrenheit_note(self):
        return "no setter, so this is read-only"

r = Rectangle(3, 4)
print(r.area)            # no brackets: it reads like an attribute
r.width = 10
print(r.area)            # always up to date
try:
    r.area = 99
except AttributeError as e:
    print("AttributeError:", e)`
        }
      ]
    },
    {
      heading: '@classmethod: alternative constructors',
      html: `
        <p>A <b>class method</b> receives the <b>class</b> (called <code>cls</code>) instead of an instance. Its main use is <b>alternative constructors</b>: other ways to create an object, such as from a string or a dict. Calling <code>cls(...)</code> (not the class name) means subclasses get objects of their own type.</p>`,
      examples: [
        {
          code: py`from datetime import date

class Person:
    def __init__(self, name, birth_year):
        self.name = name
        self.birth_year = birth_year

    @classmethod
    def from_string(cls, text):           # "Ada,1815"
        name, year = text.split(",")
        return cls(name, int(year))

    @classmethod
    def from_age(cls, name, age, today=date(2026, 12, 10)):
        return cls(name, today.year - age)

    def __repr__(self):
        return f"{type(self).__name__}({self.name!r}, {self.birth_year})"

class Student(Person):
    pass

print(Person.from_string("Ada,1815"))
print(Person.from_age("Linus", 30))
print(Student.from_string("Grace,1906"))   # cls is Student here`
        }
      ]
    },
    {
      heading: '@staticmethod: helpers that belong to the class',
      html: `
        <p>A <b>static method</b> receives neither <code>self</code> nor <code>cls</code>. It is a plain function that lives inside the class because it belongs with it logically, such as a validation helper.</p>
        <table class="tbl">
          <tr><th>Kind</th><th>First parameter</th><th>Use for</th></tr>
          <tr><td>method</td><td><code>self</code> (the object)</td><td>most things</td></tr>
          <tr><td><code>@classmethod</code></td><td><code>cls</code> (the class)</td><td>alternative constructors, class-wide data</td></tr>
          <tr><td><code>@staticmethod</code></td><td>none</td><td>related helpers</td></tr>
        </table>`,
      examples: [
        {
          code: py`class Password:
    MIN_LENGTH = 8

    def __init__(self, text):
        if not Password.is_strong(text):
            raise ValueError("weak password")
        self._text = text

    @staticmethod
    def is_strong(text):
        return (len(text) >= Password.MIN_LENGTH
                and any(c.isdigit() for c in text)
                and any(c.isupper() for c in text))

print(Password.is_strong("hello"), Password.is_strong("Hello2026!"))
p = Password("Hello2026!")
print("created", type(p).__name__)`
        }
      ]
    }
  ],
  mistakes: [
    'Naming the internal attribute the same as the property (<code>self.celsius = value</code> inside the setter calls the setter again, forever). Store it as <code>self._celsius</code>.',
    'Adding brackets to a property: <code>r.area()</code> fails because <code>r.area</code> is already the number.',
    'Writing getters and setters for everything "just in case". Use plain attributes until you need a rule.',
    'Using the class name instead of <code>cls</code> in a class method, which breaks subclasses.',
    'Thinking <code>_name</code> or <code>__name</code> makes data secure. They are conventions, not locks.'
  ],
  recap: [
    '<code>_x</code> means internal; <code>__x</code> is name-mangled to avoid clashes.',
    '<code>@property</code> + <code>@x.setter</code>: attribute syntax with validation.',
    'Getter-only properties are read-only and great for computed values.',
    '<code>@classmethod</code> gets <code>cls</code>: alternative constructors like <code>from_string</code>.',
    '<code>@staticmethod</code> gets nothing extra: a helper that belongs with the class.'
  ],
  exercises: [
    {
      id: 'prop-price',
      title: 'Validated price',
      instructions: `<p>Give <code>Product</code> a <code>price</code> property. Setting it to a negative number (including in <code>__init__</code>) raises <code>ValueError</code>. Store the value in <code>self._price</code>.</p>`,
      starter: py`class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price`,
      hint: '@property def price(self): return self._price. @price.setter def price(self, value): check, then self._price = value',
      solution: py`class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("price cannot be negative")
        self._price = value`,
      tests: py`
def ok():
    p = Product("pen", 2)
    p.price = 3.5
    assert_equal(p.price, 3.5)
    assert_equal(p._price, 3.5)
test('set and get', ok)
test('negative in __init__', lambda: assert_raises(ValueError, Product, "x", -1))
def neg():
    p = Product("pen", 2)
    assert_raises(ValueError, setattr, p, "price", -5)
test('negative later', neg)
test('is a property', lambda: assert_true(isinstance(vars(Product).get("price"), property), "Use @property."))
`
    },
    {
      id: 'prop-computed',
      title: 'Computed properties',
      instructions: `<p>Add two read-only properties to <code>Circle</code>: <code>diameter</code> and <code>area</code> (use <code>math.pi</code>, round to 2 places). Also add a <code>diameter</code> <b>setter</b> that changes the radius.</p>`,
      starter: py`import math

class Circle:
    def __init__(self, radius):
        self.radius = radius`,
      hint: '@property def diameter(self): return self.radius * 2; @diameter.setter def diameter(self, d): self.radius = d / 2',
      solution: py`import math

class Circle:
    def __init__(self, radius):
        self.radius = radius

    @property
    def diameter(self):
        return self.radius * 2

    @diameter.setter
    def diameter(self, d):
        self.radius = d / 2

    @property
    def area(self):
        return round(math.pi * self.radius ** 2, 2)`,
      tests: py`
def check():
    c = Circle(2)
    assert_equal(c.diameter, 4); assert_equal(c.area, 12.57)
    c.diameter = 10
    assert_equal(c.radius, 5.0); assert_equal(c.area, 78.54)
test('diameter and area', check)
test('area is read-only', lambda: assert_raises(AttributeError, setattr, Circle(1), "area", 5))
`
    },
    {
      id: 'prop-classmethod',
      title: 'Alternative constructors',
      instructions: `<p>Add two class methods to <code>Color(r, g, b)</code>: <code>from_hex("#ff8800")</code> and <code>gray(level)</code> (all three channels equal). Use <code>cls</code> so subclasses work. Hint: <code>int("ff", 16)</code> is 255.</p>`,
      starter: py`class Color:
    def __init__(self, r, g, b):
        self.r, self.g, self.b = r, g, b
    def __repr__(self):
        return f"{type(self).__name__}({self.r}, {self.g}, {self.b})"

print(Color.from_hex("#ff8800"))`,
      hint: 'text = hex_text.lstrip("#"); return cls(int(text[0:2], 16), int(text[2:4], 16), int(text[4:6], 16))',
      solution: py`class Color:
    def __init__(self, r, g, b):
        self.r, self.g, self.b = r, g, b
    def __repr__(self):
        return f"{type(self).__name__}({self.r}, {self.g}, {self.b})"

    @classmethod
    def from_hex(cls, text):
        text = text.lstrip("#")
        return cls(int(text[0:2], 16), int(text[2:4], 16), int(text[4:6], 16))

    @classmethod
    def gray(cls, level):
        return cls(level, level, level)

print(Color.from_hex("#ff8800"))`,
      tests: py`
test('from_hex', lambda: assert_equal(repr(Color.from_hex("#ff8800")), "Color(255, 136, 0)"))
test('gray', lambda: assert_equal(repr(Color.gray(128)), "Color(128, 128, 128)"))
class Paint(Color): pass
test('subclass gets its own type', lambda: assert_equal(type(Paint.from_hex("#000000")).__name__, "Paint"))
`
    },
    {
      id: 'prop-static',
      title: 'A static validator',
      instructions: `<p>Add a <code>@staticmethod</code> <code>is_valid(code)</code> to <code>Isbn</code> that checks a 10-digit ISBN: the digits multiplied by 10, 9, 8 ... 1 and added up must be divisible by 11. Then make <code>__init__</code> raise <code>ValueError</code> for invalid codes. Ignore dashes.</p>`,
      starter: py`class Isbn:
    def __init__(self, code):
        self.code = code`,
      hint: 'digits = code.replace("-", ""); check len == 10 and isdigit; sum(int(d) * w for d, w in zip(digits, range(10, 0, -1))) % 11 == 0',
      solution: py`class Isbn:
    def __init__(self, code):
        if not Isbn.is_valid(code):
            raise ValueError("invalid ISBN")
        self.code = code

    @staticmethod
    def is_valid(code):
        digits = code.replace("-", "")
        if len(digits) != 10 or not digits.isdigit():
            return False
        return sum(int(d) * w for d, w in zip(digits, range(10, 0, -1))) % 11 == 0`,
      tests: py`
test('valid', lambda: assert_true(Isbn.is_valid("0-306-40615-2")))
test('invalid', lambda: assert_true(not Isbn.is_valid("0-306-40615-3")))
test('wrong length', lambda: assert_true(not Isbn.is_valid("12345")))
test('constructor checks', lambda: assert_raises(ValueError, Isbn, "1111111112"))
test('is static', lambda: assert_true(isinstance(vars(Isbn)["is_valid"], staticmethod), "Use @staticmethod."))
`
    }
  ],
  quiz: [
    { q: 'What does a leading underscore like <code>_balance</code> mean?', options: ['It is truly private', 'Internal by convention; please do not use it from outside', 'It is a constant', 'It is a class attribute'], answer: 1, explain: 'It is a signal to other programmers, not enforced by Python.' },
    { q: 'How do you read a property called <code>area</code>?', options: ['obj.area()', 'obj.area', 'obj.get_area()', 'area(obj)'], answer: 1, explain: 'Properties are read like attributes, without brackets.' },
    { q: 'A property with no setter is...', options: ['an error', 'read-only', 'private', 'static'], answer: 1, explain: 'Assigning to it raises AttributeError.' },
    { q: 'What does a <code>@classmethod</code> receive first?', options: ['self', 'cls, the class', 'nothing', 'the module'], answer: 1, explain: 'That makes it ideal for alternative constructors.' },
    { q: 'Inside a setter for <code>celsius</code>, why store into <code>self._celsius</code>?', options: ['Style only', 'Writing self.celsius would call the setter again, forever', 'Underscores are faster', 'It is required by @property'], answer: 1, explain: 'The property owns the public name, so the data needs another name.' },
    { q: 'What does <code>__secret</code> inside class <code>Safe</code> become?', options: ['Deleted', '_Safe__secret', 'secret', 'Safe.secret'], answer: 1, explain: 'Name mangling prefixes the class name.' }
  ],
  project: {
    id: 'prop-temp',
    title: 'Project: Temperature with units',
    instructions: `<p>Build a <code>Temperature</code> class that stores <b>one</b> value internally (in kelvin, <code>self._kelvin</code>) and exposes three properties, all readable <b>and</b> settable:</p>
      <ul>
        <li><code>kelvin</code> (raise <code>ValueError</code> if below 0),</li>
        <li><code>celsius</code> = kelvin &minus; 273.15,</li>
        <li><code>fahrenheit</code> = celsius &times; 9/5 + 32.</li>
      </ul>
      <p>Add class methods <code>from_celsius(c)</code> and <code>from_fahrenheit(f)</code>, a static method <code>parse(text)</code> that accepts strings like <code>"21.5C"</code>, <code>"70F"</code> or <code>"300K"</code> and returns a Temperature, and a <code>__repr__</code> like <code>Temperature(21.50°C)</code>. Round getters to 2 places.</p>`,
    starter: py`class Temperature:
    def __init__(self, kelvin):
        self.kelvin = kelvin`,
    hint: 'Every setter converts to kelvin and assigns self.kelvin = ..., so the kelvin setter does all the checking. parse: unit = text[-1].upper(); value = float(text[:-1]).',
    solution: py`class Temperature:
    def __init__(self, kelvin):
        self.kelvin = kelvin

    @property
    def kelvin(self):
        return round(self._kelvin, 2)

    @kelvin.setter
    def kelvin(self, value):
        if value < 0:
            raise ValueError("below absolute zero")
        self._kelvin = value

    @property
    def celsius(self):
        return round(self._kelvin - 273.15, 2)

    @celsius.setter
    def celsius(self, value):
        self.kelvin = value + 273.15

    @property
    def fahrenheit(self):
        return round((self._kelvin - 273.15) * 9 / 5 + 32, 2)

    @fahrenheit.setter
    def fahrenheit(self, value):
        self.celsius = (value - 32) * 5 / 9

    @classmethod
    def from_celsius(cls, c):
        t = cls(0)
        t.celsius = c
        return t

    @classmethod
    def from_fahrenheit(cls, f):
        t = cls(0)
        t.fahrenheit = f
        return t

    @staticmethod
    def parse(text):
        unit, value = text[-1].upper(), float(text[:-1])
        if unit == "C":
            return Temperature.from_celsius(value)
        if unit == "F":
            return Temperature.from_fahrenheit(value)
        if unit == "K":
            return Temperature(value)
        raise ValueError(f"unknown unit: {unit}")

    def __repr__(self):
        return f"Temperature({self.celsius:.2f}°C)"`,
    tests: py`
test('celsius from kelvin', lambda: assert_equal(Temperature(300).celsius, 26.85))
test('from_celsius', lambda: assert_equal(Temperature.from_celsius(100).fahrenheit, 212.0))
test('from_fahrenheit', lambda: assert_equal(Temperature.from_fahrenheit(32).kelvin, 273.15))
def setters():
    t = Temperature(0)
    t.celsius = 20
    assert_equal(t.fahrenheit, 68.0)
    t.fahrenheit = 212
    assert_equal(t.celsius, 100.0)
test('setters', setters)
test('below zero', lambda: assert_raises(ValueError, Temperature.from_celsius, -300))
test('parse', lambda: (assert_equal(Temperature.parse("21.5C").celsius, 21.5), assert_equal(Temperature.parse("300K").kelvin, 300), assert_equal(Temperature.parse("70f").celsius, 21.11)))
test('repr', lambda: assert_equal(repr(Temperature.parse("21.5C")), "Temperature(21.50°C)"))
test('one stored value', lambda: assert_equal(sorted(vars(Temperature(5))), ["_kelvin"]))
`,
    stretch: ['Make temperatures comparable with <code>&lt;</code> and <code>==</code>.', 'Add <code>__add__</code> for adding a number of degrees.']
  }
});
