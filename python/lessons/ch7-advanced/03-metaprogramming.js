window.LESSONS.push({
  id: 'metaprogramming',
  title: 'Metaprogramming',
  summary: 'Code that works with code: introspection with getattr and inspect, dynamic attributes with __getattr__, descriptors (how properties work), __init_subclass__ for plugin registries, creating classes with type(), and a glimpse of metaclasses.',
  sections: [
    {
      heading: 'Introspection: looking at objects',
      html: `
        <p>Python objects can describe themselves at run time. This is how debuggers, test runners, serializers and frameworks work.</p>
        <ul>
          <li><code>type(x)</code>, <code>isinstance</code>, <code>dir(x)</code>, <code>vars(x)</code></li>
          <li><code>getattr(obj, "name", default)</code>, <code>setattr</code>, <code>hasattr</code>, <code>delattr</code>: attributes by <b>name as a string</b></li>
          <li>The <code>inspect</code> module: signatures, source, members</li>
        </ul>`,
      examples: [
        {
          code: py`import inspect

class Robot:
    """A friendly robot."""
    def __init__(self, name):
        self.name = name
    def walk(self, steps: int = 1) -> str:
        return f"{self.name} walks {steps}"
    def talk(self):
        return "beep"

r = Robot("R2")
print(vars(r))
print([m for m in dir(r) if not m.startswith("_")])

for command in ["walk", "talk", "fly"]:
    method = getattr(r, command, None)
    print(command, "->", method() if method else "unknown command")

setattr(r, "battery", 80)
print(r.battery, hasattr(r, "battery"))
print(inspect.signature(Robot.walk), Robot.__doc__)`
        }
      ]
    },
    {
      heading: 'Dynamic attributes: __getattr__',
      html: `
        <p><code>__getattr__(self, name)</code> is called only when normal lookup <b>fails</b>. It lets an object invent attributes on demand: proxies, config objects with dot access, or wrappers that forward calls. (<code>__setattr__</code> intercepts <b>every</b> assignment; use it with care.)</p>`,
      examples: [
        {
          code: py`class Config:
    def __init__(self, data):
        self._data = data

    def __getattr__(self, name):
        try:
            value = self._data[name]
        except KeyError:
            raise AttributeError(f"no setting {name!r}") from None
        return Config(value) if isinstance(value, dict) else value

cfg = Config({"db": {"host": "localhost", "port": 5432}, "debug": True})
print(cfg.debug, cfg.db.host, cfg.db.port)
try:
    cfg.db.password
except AttributeError as e:
    print("AttributeError:", e)

class Logged:
    """Wraps any object and logs each method call."""
    def __init__(self, target):
        self._target = target
    def __getattr__(self, name):
        attr = getattr(self._target, name)
        if callable(attr):
            def wrapper(*args):
                print(f"  -> {name}{args}")
                return attr(*args)
            return wrapper
        return attr

items = Logged([3, 1, 2])
items.append(0)
items.sort()
print(items._target)`
        }
      ]
    },
    {
      heading: 'Descriptors: how properties work',
      html: `
        <p>A <b>descriptor</b> is an object, stored as a <b>class</b> attribute, that controls access to an attribute through <code>__get__</code>, <code>__set__</code> and <code>__set_name__</code>. <code>@property</code>, methods, <code>classmethod</code> and <code>staticmethod</code> are all built on descriptors. Write your own to reuse validation across many fields and classes.</p>`,
      examples: [
        {
          code: py`class Positive:
    def __set_name__(self, owner, name):
        self.name = "_" + name             # where the value is stored

    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return getattr(obj, self.name)

    def __set__(self, obj, value):
        if not isinstance(value, (int, float)) or value <= 0:
            raise ValueError(f"{self.name[1:]} must be a positive number, got {value!r}")
        setattr(obj, self.name, value)

class Box:
    width = Positive()                     # reused for three fields
    height = Positive()
    depth = Positive()

    def __init__(self, w, h, d):
        self.width, self.height, self.depth = w, h, d

    def volume(self):
        return self.width * self.height * self.depth

b = Box(2, 3, 4)
print(b.volume(), vars(b))
for bad in [(0, 1, 1), (1, "tall", 1)]:
    try:
        Box(*bad)
    except ValueError as e:
        print("ValueError:", e)`
        }
      ]
    },
    {
      heading: '__init_subclass__: react to new classes',
      html: `
        <p>A base class can define <code>__init_subclass__</code>, which runs every time a <b>subclass is created</b>. It is the simplest way to build plugin registries, check that subclasses follow rules, or set up class-level data, without metaclasses.</p>`,
      examples: [
        {
          code: py`class Command:
    registry = {}

    def __init_subclass__(cls, name=None, **kwargs):
        super().__init_subclass__(**kwargs)
        key = name or cls.__name__.lower()
        Command.registry[key] = cls

    def run(self, *args):
        raise NotImplementedError

class Hello(Command):
    def run(self, who="world"):
        return f"hello, {who}"

class Add(Command, name="sum"):
    def run(self, *nums):
        return sum(int(n) for n in nums)

def execute(line):
    word, *args = line.split()
    cls = Command.registry.get(word)
    return cls().run(*args) if cls else f"unknown command: {word}"

print(sorted(Command.registry))
for line in ["hello", "hello Ada", "sum 1 2 3", "fly"]:
    print(f"{line!r:12} -> {execute(line)}")`
        }
      ]
    },
    {
      heading: 'Classes are objects too: type() and metaclasses',
      html: `
        <p>A class is itself an object, and its type is <code>type</code>. You can even create a class by calling <code>type(name, bases, namespace)</code>. A <b>metaclass</b> is "the class of a class": it customises how classes are built. They are powerful but rarely needed; decorators and <code>__init_subclass__</code> cover most cases. As Tim Peters put it: if you wonder whether you need metaclasses, you don't.</p>`,
      examples: [
        {
          code: py`class Dog:
    pass

print(type(Dog), type(type), isinstance(Dog, type))

def bark(self):
    return f"{self.name}: woof"

Cat = type("Cat", (), {"sound": "meow", "speak": lambda self: self.sound})
Puppy = type("Puppy", (Dog,), {"__init__": lambda self, n: setattr(self, "name", n), "bark": bark})
print(Cat().speak(), Puppy("Rex").bark(), Puppy.__mro__[1].__name__)

class UpperAttrs(type):
    """A metaclass that upper-cases every plain attribute name."""
    def __new__(mcls, name, bases, ns):
        new_ns = {k if k.startswith("__") else k.upper(): v for k, v in ns.items()}
        return super().__new__(mcls, name, bases, new_ns)

class Settings(metaclass=UpperAttrs):
    debug = True
    level = 3

print(Settings.DEBUG, Settings.LEVEL, hasattr(Settings, "debug"))`
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>__getattribute__</code> or <code>__setattr__</code> when <code>__getattr__</code> or a property would do; they run on every access and recurse easily.',
    'Forgetting to raise <code>AttributeError</code> in <code>__getattr__</code> for unknown names, which breaks <code>hasattr</code> and <code>getattr(..., default)</code>.',
    'Storing a descriptor\'s value on the descriptor itself, so all instances share one value.',
    'Reaching for metaclasses when a class decorator or <code>__init_subclass__</code> is simpler.',
    'Overusing magic: clever metaprogramming is hard to read and debug.'
  ],
  recap: [
    '<code>getattr/setattr/hasattr</code> work with attribute names as strings; <code>inspect</code> reads signatures.',
    '<code>__getattr__</code> runs only for missing attributes; raise AttributeError for unknown ones.',
    'Descriptors (<code>__get__</code>, <code>__set__</code>, <code>__set_name__</code>) power properties and reusable fields.',
    '<code>__init_subclass__</code> runs for each new subclass: registries and rules.',
    'Classes are instances of <code>type</code>; metaclasses customise class creation, but are rarely needed.'
  ],
  exercises: [
    {
      id: 'meta-dispatch',
      title: 'Dispatch by name',
      instructions: `<p>Write <code>Calculator.do(command, a, b)</code> that calls the method named <code>op_COMMAND</code> (for example <code>"add"</code> calls <code>op_add</code>) using <code>getattr</code>, and raises <code>ValueError("unknown command: X")</code> if there is none. Also write <code>commands()</code> returning the sorted list of available command names.</p>`,
      starter: py`class Calculator:
    def op_add(self, a, b): return a + b
    def op_sub(self, a, b): return a - b
    def op_mul(self, a, b): return a * b

    def do(self, command, a, b):
        pass

    def commands(self):
        pass`,
      hint: 'method = getattr(self, "op_" + command, None). commands: [name[3:] for name in dir(self) if name.startswith("op_")]',
      solution: py`class Calculator:
    def op_add(self, a, b): return a + b
    def op_sub(self, a, b): return a - b
    def op_mul(self, a, b): return a * b

    def do(self, command, a, b):
        method = getattr(self, "op_" + command, None)
        if method is None:
            raise ValueError(f"unknown command: {command}")
        return method(a, b)

    def commands(self):
        return sorted(name[3:] for name in dir(self) if name.startswith("op_"))`,
      tests: py`
c = Calculator()
test('add', lambda: assert_equal(c.do("add", 2, 3), 5))
test('mul', lambda: assert_equal(c.do("mul", 4, 3), 12))
test('unknown', lambda: assert_raises(ValueError, c.do, "pow", 1, 2, match="unknown command: pow"))
test('commands', lambda: assert_equal(c.commands(), ["add", "mul", "sub"]))
class Sci(Calculator):
    def op_pow(self, a, b): return a ** b
test('subclass adds commands automatically', lambda: (assert_equal(Sci().commands(), ["add", "mul", "pow", "sub"]), assert_equal(Sci().do("pow", 2, 5), 32)))
`
    },
    {
      id: 'meta-getattr',
      title: 'Default attributes',
      instructions: `<p>Write a class <code>Defaults(defaults_dict)</code> where reading any attribute that was not set normally returns the value from the dict, and if the dict does not have it either, raises <code>AttributeError</code>. Normal attributes set later take priority.</p>`,
      starter: py`class Defaults:
    def __init__(self, defaults):
        self._defaults = defaults`,
      hint: 'def __getattr__(self, name): if name in self._defaults: return self._defaults[name]; raise AttributeError(name)',
      solution: py`class Defaults:
    def __init__(self, defaults):
        self._defaults = defaults

    def __getattr__(self, name):
        if name in self._defaults:
            return self._defaults[name]
        raise AttributeError(name)`,
      tests: py`
def check():
    d = Defaults({"color": "blue", "size": 3})
    assert_equal(d.color, "blue")
    d.color = "red"
    assert_equal(d.color, "red")
    assert_equal(d.size, 3)
    assert_equal(hasattr(d, "weight"), False)
    assert_equal(getattr(d, "weight", "none"), "none")
test('defaults and overrides', check)
test('raises AttributeError', lambda: assert_raises(AttributeError, lambda: Defaults({}).x))
`
    },
    {
      id: 'meta-descriptor',
      title: 'A length-limited field',
      instructions: `<p>Write a descriptor <code>MaxLen(n)</code> that only accepts strings of at most <code>n</code> characters (raise <code>ValueError</code> otherwise). Store values on the instance, under <code>"_" + name</code>, using <code>__set_name__</code>. It is used by <code>Tweet</code> below.</p>`,
      starter: py`class MaxLen:
    def __init__(self, n):
        self.n = n

class Tweet:
    author = MaxLen(15)
    text = MaxLen(280)
    def __init__(self, author, text):
        self.author = author
        self.text = text`,
      hint: '__set_name__(self, owner, name): self.attr = "_" + name. __get__ returns getattr(obj, self.attr). __set__ checks isinstance(value, str) and len(value) <= self.n.',
      solution: py`class MaxLen:
    def __init__(self, n):
        self.n = n

    def __set_name__(self, owner, name):
        self.attr = "_" + name

    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return getattr(obj, self.attr)

    def __set__(self, obj, value):
        if not isinstance(value, str) or len(value) > self.n:
            raise ValueError(f"{self.attr[1:]} must be a string of at most {self.n} characters")
        setattr(obj, self.attr, value)

class Tweet:
    author = MaxLen(15)
    text = MaxLen(280)
    def __init__(self, author, text):
        self.author = author
        self.text = text`,
      tests: py`
test('valid', lambda: assert_equal(Tweet("ada", "hello").text, "hello"))
test('too long author', lambda: assert_raises(ValueError, Tweet, "a" * 16, "hi"))
test('too long text', lambda: assert_raises(ValueError, Tweet, "ada", "x" * 281))
test('not a string', lambda: assert_raises(ValueError, Tweet, "ada", 5))
def separate():
    a, b = Tweet("a", "one"), Tweet("b", "two")
    assert_equal((a.text, b.text), ("one", "two"), "Store values on the instance, not on the descriptor.")
    assert_equal(vars(a), {"_author": "a", "_text": "one"})
test('per-instance storage', separate)
`
    },
    {
      id: 'meta-registry',
      title: 'Auto-registering shapes',
      instructions: `<p>Using <code>__init_subclass__</code>, make every subclass of <code>Shape</code> register itself in <code>Shape.kinds</code> under its lower-case class name. Subclasses <b>must</b> define <code>sides</code> as a class attribute; if they do not, raise <code>TypeError</code> when the subclass is created. Then write <code>make(kind)</code> returning a new instance of the registered class.</p>`,
      starter: py`class Shape:
    kinds = {}

def make(kind):
    pass`,
      hint: 'def __init_subclass__(cls, **kw): super().__init_subclass__(**kw); if "sides" not in vars(cls): raise TypeError(...); Shape.kinds[cls.__name__.lower()] = cls',
      solution: py`class Shape:
    kinds = {}

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        if "sides" not in vars(cls):
            raise TypeError(f"{cls.__name__} must define sides")
        Shape.kinds[cls.__name__.lower()] = cls

def make(kind):
    return Shape.kinds[kind]()`,
      tests: py`
class Triangle(Shape):
    sides = 3
class Square(Shape):
    sides = 4
test('registered', lambda: assert_true({"triangle", "square"} <= set(Shape.kinds)))
test('make', lambda: (assert_true(isinstance(make("square"), Square)), assert_equal(make("triangle").sides, 3)))
def missing():
    class Blob(Shape):
        pass
test('sides required', lambda: assert_raises(TypeError, missing))
`
    }
  ],
  quiz: [
    { q: 'What does <code>getattr(obj, "size", 0)</code> do?', options: ['Sets size to 0', 'Reads obj.size, or 0 if it does not exist', 'Deletes size', 'Raises if size exists'], answer: 1, explain: 'Attribute access by name, with a default.' },
    { q: 'When is <code>__getattr__</code> called?', options: ['On every attribute access', 'Only when normal lookup fails', 'When setting attributes', 'At class creation'], answer: 1, explain: '__getattribute__ is the one that runs every time.' },
    { q: 'Which is built on descriptors?', options: ['@property', 'lists', 'f-strings', 'import'], answer: 0, explain: 'property, methods, classmethod and staticmethod all use the descriptor protocol.' },
    { q: 'When does <code>__init_subclass__</code> run?', options: ['When an instance is created', 'When a subclass is defined', 'When the module is imported', 'Never'], answer: 1, explain: 'Great for registries and checks.' },
    { q: 'What is <code>type(int)</code>?', options: ['int', 'type', 'object', 'class'], answer: 1, explain: 'Classes are instances of type (their metaclass).' },
    { q: 'What does <code>type("A", (), {"x": 1})</code> create?', options: ['An instance', 'A new class named A with attribute x', 'A dict', 'An error'], answer: 1, explain: 'type(name, bases, namespace) builds a class dynamically.' }
  ],
  project: {
    id: 'meta-orm',
    title: 'Project: A mini ORM model',
    instructions: `<p>Frameworks like Django describe database tables with classes. Build a tiny version.</p>
      <ul>
        <li>Descriptor class <code>Field(kind, required=True, default=None)</code>: on set, <code>None</code> is allowed only if not required; otherwise the value must be an instance of <code>kind</code> or raise <code>TypeError("NAME must be KIND")</code> (e.g. <code>"age must be int"</code>). On get, returns the stored value (or the default if never set). Use <code>__set_name__</code>.</li>
        <li>Base class <code>Model</code>: <code>__init_subclass__</code> collects the class's fields (in definition order) into <code>cls._fields</code>, a list of names, and registers the class in <code>Model.tables</code> under its lower-case name.</li>
        <li><code>Model.__init__(**kwargs)</code> sets each field from kwargs or its default; unknown keyword arguments raise <code>TypeError("unknown field: X")</code>.</li>
        <li><code>to_dict()</code> returns the field values in order; <code>__repr__</code> returns e.g. <code>User(name='Ada', age=36)</code>.</li>
        <li>Class method <code>create_table_sql()</code> returns <code>"CREATE TABLE user (name TEXT NOT NULL, age INTEGER)"</code>, mapping str to TEXT, int to INTEGER, float to REAL, and adding NOT NULL for required fields.</li>
      </ul>`,
    starter: py`class Field:
    def __init__(self, kind, required=True, default=None):
        self.kind = kind
        self.required = required
        self.default = default

class Model:
    tables = {}

class User(Model):
    name = Field(str)
    age = Field(int, required=False)`,
    hint: 'In __init_subclass__: cls._fields = [k for k, v in vars(cls).items() if isinstance(v, Field)]. Each Field remembers its name in __set_name__.',
    solution: py`class Field:
    def __init__(self, kind, required=True, default=None):
        self.kind = kind
        self.required = required
        self.default = default

    def __set_name__(self, owner, name):
        self.name = name
        self.attr = "_" + name

    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return getattr(obj, self.attr, self.default)

    def __set__(self, obj, value):
        if value is None and not self.required:
            pass
        elif not isinstance(value, self.kind):
            raise TypeError(f"{self.name} must be {self.kind.__name__}")
        setattr(obj, self.attr, value)

SQL_TYPES = {str: "TEXT", int: "INTEGER", float: "REAL"}

class Model:
    tables = {}

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        cls._fields = [k for k, v in vars(cls).items() if isinstance(v, Field)]
        Model.tables[cls.__name__.lower()] = cls

    def __init__(self, **kwargs):
        for key in kwargs:
            if key not in self._fields:
                raise TypeError(f"unknown field: {key}")
        for name in self._fields:
            setattr(self, name, kwargs.get(name, vars(type(self))[name].default))

    def to_dict(self):
        return {name: getattr(self, name) for name in self._fields}

    def __repr__(self):
        inner = ", ".join(f"{k}={v!r}" for k, v in self.to_dict().items())
        return f"{type(self).__name__}({inner})"

    @classmethod
    def create_table_sql(cls):
        cols = []
        for name in cls._fields:
            f = vars(cls)[name]
            cols.append(f"{name} {SQL_TYPES[f.kind]}" + (" NOT NULL" if f.required else ""))
        return f"CREATE TABLE {cls.__name__.lower()} ({', '.join(cols)})"

class User(Model):
    name = Field(str)
    age = Field(int, required=False)`,
    tests: py`
test('repr', lambda: assert_equal(repr(User(name="Ada", age=36)), "User(name='Ada', age=36)"))
test('optional default', lambda: assert_equal(User(name="Bo").to_dict(), {"name": "Bo", "age": None}))
test('type check', lambda: assert_raises(TypeError, User, name="Ada", age="old", match="age must be int"))
test('required', lambda: assert_raises(TypeError, User, age=3, match="name must be str"))
test('unknown field', lambda: assert_raises(TypeError, User, name="A", email="x", match="unknown field: email"))
test('sql', lambda: assert_equal(User.create_table_sql(), "CREATE TABLE user (name TEXT NOT NULL, age INTEGER)"))
class Product(Model):
    title = Field(str)
    price = Field(float, default=0.0)
    stock = Field(int, required=False, default=0)
test('another model', lambda: (assert_equal(Product._fields, ["title", "price", "stock"]), assert_equal(Product(title="Pen").to_dict(), {"title": "Pen", "price": 0.0, "stock": 0})))
test('registry', lambda: assert_true(Model.tables["product"] is Product and Model.tables["user"] is User))
test('sql 2', lambda: assert_equal(Product.create_table_sql(), "CREATE TABLE product (title TEXT NOT NULL, price REAL NOT NULL, stock INTEGER)"))
`,
    stretch: ['Add <code>save()</code> that builds an INSERT statement with placeholders.', 'Add a <code>choices=</code> option to Field.']
  }
});
