window.LESSONS.push({
  id: 'attributes',
  title: 'Attributes Under the Hood',
  summary: 'Where attributes really live: instance and class dictionaries, the lookup order through the MRO, shadowing, the shared mutable class attribute trap, getattr/setattr, and __slots__.',
  sections: [
    {
      heading: 'Two places to keep an attribute',
      html: `
        <p>An attribute can live on the <b>instance</b> or on the <b>class</b>:</p>
        <ul>
          <li><code>self.name = ...</code> inside a method stores it in that one object's own dictionary, <code>obj.__dict__</code>.</li>
          <li>A name assigned in the class body (<code>species = "dog"</code>) is stored once in the class's dictionary, <code>Dog.__dict__</code>, and <b>shared</b> by every instance. Methods live there too.</li>
        </ul>`,
      examples: [
        {
          code: py`class Dog:
    species = "Canis familiaris"     # class attribute: shared
    def __init__(self, name):
        self.name = name             # instance attribute: per object

    def speak(self):
        return f"{self.name} says woof"

a, b = Dog("Rex"), Dog("Fido")
print(a.__dict__, b.__dict__)
print("species" in Dog.__dict__, "speak" in Dog.__dict__)
print(a.species, b.species)
Dog.species = "wolf?"                # change it once, everyone sees it
print(a.species, b.species)`
        }
      ]
    },
    {
      heading: 'The lookup order',
      html: `
        <p>When you read <code>obj.attr</code>, Python searches in order and stops at the first hit:</p>
        <ol>
          <li>the instance's own <code>__dict__</code>,</li>
          <li>the class's <code>__dict__</code>,</li>
          <li>each parent class, in <b>MRO</b> order (<code>Class.__mro__</code>), ending at <code>object</code>,</li>
          <li>if still not found: <code>__getattr__</code> if the class defines it, otherwise <code>AttributeError</code>.</li>
        </ol>
        <p>(Data descriptors such as properties are the one exception that jumps the queue. The metaprogramming lesson shows how.)</p>`,
      examples: [
        {
          code: py`class Animal:
    legs = 4
    sound = "..."
    def describe(self):
        return f"{self.name}: {self.legs} legs, says {self.sound}"

class Bird(Animal):
    legs = 2
    sound = "tweet"

class Penguin(Bird):
    sound = "honk"

p = Penguin()
p.name = "Pingu"
print([c.__name__ for c in Penguin.__mro__])
print(p.describe())      # name: instance, legs: Bird, sound: Penguin, describe: Animal`
        }
      ]
    },
    {
      heading: 'Shadowing and the shared-list trap',
      html: `
        <p><b>Assigning</b> <code>obj.attr = value</code> always writes to the instance's own dictionary. If the class had an attribute with that name, the instance's copy now <b>shadows</b> it for that object only.</p>
        <p>But <b>mutating</b> a class attribute (like <code>self.tricks.append(...)</code>) does not assign: it finds the shared list on the class and changes it for everyone. Mutable defaults belong in <code>__init__</code>.</p>`,
      examples: [
        {
          code: py`class Counter:
    count = 0
c1, c2 = Counter(), Counter()
c1.count += 1            # reads class 0, writes instance 1
print(c1.count, c2.count, Counter.count, c1.__dict__)

class BadDog:
    tricks = []          # ONE list shared by all dogs
    def learn(self, t):
        self.tricks.append(t)

class GoodDog:
    def __init__(self):
        self.tricks = []  # a new list per dog
    def learn(self, t):
        self.tricks.append(t)

x, y = BadDog(), BadDog()
x.learn("sit")
print("bad:", y.tricks)
x, y = GoodDog(), GoodDog()
x.learn("sit")
print("good:", y.tricks)`
        }
      ]
    },
    {
      heading: 'getattr, setattr, hasattr',
      html: `
        <p>When the attribute name is in a <b>variable</b>, use the built-in functions: <code>getattr(obj, name, default)</code>, <code>setattr(obj, name, value)</code>, <code>hasattr(obj, name)</code>, <code>delattr(obj, name)</code>. They follow exactly the same lookup rules. This is how you load settings into an object, or call a method chosen by a command name.</p>`,
      examples: [
        {
          code: py`class Robot:
    def forward(self, n): return f"forward {n}"
    def turn(self, n):    return f"turn {n} degrees"

r = Robot()
for line in ["forward 3", "turn 90", "jump 2"]:
    cmd, arg = line.split()
    action = getattr(r, cmd, None)
    print(action(int(arg)) if action else f"unknown command {cmd!r}")

class Config: pass
cfg = Config()
for key, value in {"debug": True, "port": 8080}.items():
    setattr(cfg, key, value)
print(cfg.port, hasattr(cfg, "debug"), vars(cfg))`
        }
      ]
    },
    {
      heading: '__slots__: no per-instance dict',
      html: `
        <p>Each instance's <code>__dict__</code> costs memory. If a class will have millions of small instances, <code>__slots__ = ("x", "y")</code> replaces the dict with fixed slots: less memory, slightly faster access, and typos like <code>p.z = 1</code> raise an error. The price: you cannot add other attributes.</p>`,
      examples: [
        {
          code: py`import sys

class P:
    def __init__(self, x, y): self.x, self.y = x, y

class S:
    __slots__ = ("x", "y")
    def __init__(self, x, y): self.x, self.y = x, y

p, s = P(1, 2), S(1, 2)
print(hasattr(p, "__dict__"), hasattr(s, "__dict__"))
print("dict size:", sys.getsizeof(p.__dict__), "bytes per P instance, on top of the object")
try:
    s.z = 3
except AttributeError as e:
    print("AttributeError:", e)`
        }
      ]
    }
  ],
  mistakes: [
    'Putting a list or dict in the class body and expecting each instance to get its own.',
    'Thinking <code>obj.count += 1</code> changes the class attribute. It creates an instance attribute.',
    'Using <code>eval</code> or long if-chains to pick an attribute by name. Use <code>getattr</code>.',
    'Adding <code>__slots__</code> everywhere. Use it only when you have very many instances.'
  ],
  recap: [
    'Instance attributes live in <code>obj.__dict__</code>; class attributes and methods in <code>Class.__dict__</code>.',
    'Lookup: instance, class, parents in MRO order, then <code>__getattr__</code> or AttributeError.',
    'Assignment writes to the instance (shadowing); mutation changes the shared object.',
    '<code>getattr/setattr/hasattr</code> work with names in variables; <code>__slots__</code> saves memory.'
  ],
  exercises: [
    {
      id: 'attr-fix',
      title: 'Fix the shared list',
      instructions: `<p>Every <code>Playlist</code> ends up with the same songs. Fix the class so each playlist has its own list, and add a class attribute <code>created</code> that counts how many playlists were made (increment it on the <b>class</b>).</p>`,
      starter: py`class Playlist:
    songs = []

    def __init__(self, name):
        self.name = name

    def add(self, song):
        self.songs.append(song)`,
      hint: 'Move songs = [] into __init__ as self.songs = []. Add created = 0 in the class body and Playlist.created += 1 in __init__.',
      solution: py`class Playlist:
    created = 0

    def __init__(self, name):
        self.name = name
        self.songs = []
        Playlist.created += 1

    def add(self, song):
        self.songs.append(song)`,
      tests: py`
start = Playlist.created if hasattr(Playlist, "created") else 0
a, b = Playlist("gym"), Playlist("chill")
a.add("Eye of the Tiger")
test('own lists', lambda: assert_equal((a.songs, b.songs), (["Eye of the Tiger"], [])))
test('counts on the class', lambda: assert_equal(Playlist.created - start, 2))
test('not an instance attribute', lambda: assert_true("created" not in a.__dict__, "Increment Playlist.created, not self.created."))
`
    },
    {
      id: 'attr-where',
      title: 'Where does it come from?',
      instructions: `<p>Write <code>where(obj, name)</code> that returns where attribute <code>name</code> would be found: <code>"instance"</code> if it is in <code>obj.__dict__</code>, otherwise the <b>name of the first class</b> in <code>type(obj).__mro__</code> whose <code>__dict__</code> has it, otherwise <code>None</code>.</p>`,
      starter: py`def where(obj, name):
    return None`,
      hint: 'if name in getattr(obj, "__dict__", {}): return "instance". Then for cls in type(obj).__mro__: if name in cls.__dict__: return cls.__name__',
      solution: py`def where(obj, name):
    if name in getattr(obj, "__dict__", {}):
        return "instance"
    for cls in type(obj).__mro__:
        if name in cls.__dict__:
            return cls.__name__
    return None`,
      tests: py`
class A:
    x = 1
    def hello(self): pass
class B(A):
    y = 2
b = B()
b.z = 3
test('instance', lambda: assert_equal(where(b, "z"), "instance"))
test('own class', lambda: assert_equal(where(b, "y"), "B"))
test('parent', lambda: assert_equal([where(b, "x"), where(b, "hello")], ["A", "A"]))
test('object', lambda: assert_equal(where(b, "__repr__"), "object"))
test('missing', lambda: assert_equal(where(b, "nope"), None))
b2 = B()
b2.x = 99
test('shadowed', lambda: assert_equal(where(b2, "x"), "instance"))
`
    }
  ],
  quiz: [
    { q: 'Where is a method defined with <code>def</code> in a class body stored?', options: ['In each instance\'s __dict__', 'In the class\'s __dict__', 'In a global dict', 'Nowhere'], answer: 1, explain: 'Methods are class attributes, shared by all instances.' },
    { q: 'After <code>c1.count += 1</code> where <code>count = 0</code> is a class attribute, what is <code>Counter.count</code>?', options: ['1', '0', 'An error', 'None'], answer: 1, explain: 'The += wrote a new instance attribute on c1.' },
    { q: 'What decides the search order through parent classes?', options: ['Alphabetical order', 'The MRO (Class.__mro__)', 'The order objects were created', 'Random'], answer: 1, explain: 'Method Resolution Order.' },
    { q: 'What does <code>getattr(obj, "size", 0)</code> do if there is no size?', options: ['Raises AttributeError', 'Returns 0', 'Creates size = 0', 'Returns None'], answer: 1, explain: 'The third argument is a default.' },
    { q: 'What happens after <code>__slots__ = ("x",)</code> when you set <code>obj.y = 1</code>?', options: ['It works', 'AttributeError', 'y is stored on the class', 'A warning'], answer: 1, explain: 'There is no __dict__ to hold y.' }
  ],
  project: {
    id: 'attr-project',
    title: 'Project: A settings object with defaults',
    instructions: `<p>Write <code>class Settings</code>:</p>
      <ul>
        <li>Class attributes hold the defaults: <code>theme = "light"</code>, <code>font_size = 14</code>, <code>autosave = True</code>.</li>
        <li><code>Settings(**overrides)</code> stores each override as an instance attribute with <code>setattr</code>. An unknown name (not a default) raises <code>AttributeError</code> mentioning the name.</li>
        <li><code>changed()</code> returns a dict of only the overridden values (the instance's own attributes).</li>
        <li><code>reset(name)</code> removes an override so the default shows again (no error if it was not overridden).</li>
        <li><code>as_dict()</code> returns every setting, defaults included, with overrides applied, sorted by name.</li>
      </ul>`,
    starter: py`class Settings:
    theme = "light"
    font_size = 14
    autosave = True`,
    hint: 'Keep the default names in a tuple: DEFAULTS = ("autosave", "font_size", "theme"). changed() is dict(self.__dict__). reset uses self.__dict__.pop(name, None). as_dict: {n: getattr(self, n) for n in sorted(...)}.',
    solution: py`class Settings:
    theme = "light"
    font_size = 14
    autosave = True
    NAMES = ("autosave", "font_size", "theme")

    def __init__(self, **overrides):
        for name, value in overrides.items():
            if name not in self.NAMES:
                raise AttributeError(f"unknown setting: {name}")
            setattr(self, name, value)

    def changed(self):
        return dict(self.__dict__)

    def reset(self, name):
        self.__dict__.pop(name, None)

    def as_dict(self):
        return {n: getattr(self, n) for n in sorted(self.NAMES)}`,
    tests: py`
s = Settings(theme="dark")
test('override and default', lambda: assert_equal((s.theme, s.font_size), ("dark", 14)))
test('changed', lambda: assert_equal(s.changed(), {"theme": "dark"}))
test('as_dict', lambda: assert_equal(s.as_dict(), {"autosave": True, "font_size": 14, "theme": "dark"}))
def reset():
    t = Settings(font_size=20)
    t.reset("font_size")
    t.reset("theme")
    assert_equal((t.font_size, t.changed()), (14, {}))
test('reset', reset)
test('unknown', lambda: assert_raises(AttributeError, lambda: Settings(colour="red"), match="colour"))
test('defaults untouched', lambda: assert_equal(Settings().theme, "light"))
`
  }
});
