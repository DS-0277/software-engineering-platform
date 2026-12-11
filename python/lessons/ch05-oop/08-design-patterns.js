window.LESSONS.push({
  id: 'design-patterns',
  title: 'Design Patterns in Python',
  summary: 'Classic solutions to recurring design problems, the Pythonic way: Strategy, Observer, Factory, Singleton (and why a module usually replaces it), and Command with undo.',
  sections: [
    {
      heading: 'What a pattern is',
      html: `
        <p>A <b>design pattern</b> is a named, proven shape for solving a common design problem. Knowing the names lets you talk about designs quickly ("use a Strategy here"), and spot the shape in other people's code.</p>
        <p>Many patterns were written for languages like Java, where everything must be a class. Python has first-class functions, modules and duck typing, so several patterns become <b>much smaller</b>: often a function or a dict instead of a class hierarchy.</p>`
    },
    {
      heading: 'Strategy: swap the algorithm',
      html: `
        <p>When code needs one of several interchangeable behaviours (pricing rules, sort orders, payment methods), pass the behaviour in instead of writing an <code>if</code> chain. In Python a strategy is usually just a <b>function</b>.</p>`,
      examples: [
        {
          code: py`def regular(total):   return total
def member(total):    return total * 0.9
def black_friday(total): return total * 0.5 if total > 100 else total * 0.8

def checkout(items, pricing=regular):
    return round(pricing(sum(items)), 2)

cart = [40, 35, 50]
for strategy in (regular, member, black_friday):
    print(f"{strategy.__name__:13} {checkout(cart, strategy)}")`
        }
      ]
    },
    {
      heading: 'Observer: tell everyone who cares',
      html: `
        <p>An object (the <b>subject</b>) keeps a list of callbacks and calls them when something happens. The subject does not need to know who is listening. GUIs, event systems and spreadsheets work this way.</p>`,
      examples: [
        {
          code: py`class Stock:
    def __init__(self, symbol, price):
        self.symbol, self._price = symbol, price
        self._observers = []

    def subscribe(self, fn):
        self._observers.append(fn)
        return lambda: self._observers.remove(fn)     # call to unsubscribe

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, new):
        old, self._price = self._price, new
        for fn in list(self._observers):
            fn(self.symbol, old, new)

acme = Stock("ACME", 100)
acme.subscribe(lambda s, o, n: print(f"[log] {s}: {o} -> {n}"))
stop = acme.subscribe(lambda s, o, n: n < o * 0.9 and print(f"[alert] {s} dropped more than 10%!"))
acme.price = 95
acme.price = 80
stop()
acme.price = 50`
        }
      ]
    },
    {
      heading: 'Factory: create by name',
      html: `
        <p>A <b>factory</b> decides which class to create, so the calling code does not need to know. In Python, a <b>dict from names to classes</b> (classes are callables) is often all you need. A <code>@classmethod</code> like <code>from_dict</code> is another kind of factory.</p>`,
      examples: [
        {
          code: py`class Circle:
    def __init__(self, r): self.r = r
    def area(self): return round(3.14159 * self.r ** 2, 2)

class Square:
    def __init__(self, side): self.side = side
    def area(self): return self.side ** 2

SHAPES = {"circle": Circle, "square": Square}

def make_shape(spec):
    kind = spec.pop("kind")
    try:
        cls = SHAPES[kind]
    except KeyError:
        raise ValueError(f"unknown shape {kind!r}") from None
    return cls(**spec)

for spec in [{"kind": "circle", "r": 2}, {"kind": "square", "side": 3}]:
    s = make_shape(dict(spec))
    print(type(s).__name__, s.area())`
        }
      ]
    },
    {
      heading: 'Singleton, and why a module is enough',
      html: `
        <p>A <b>Singleton</b> guarantees exactly one instance of a class, for things like configuration or a connection pool. In Python, a <b>module</b> is already a singleton: it is imported once and every <code>import</code> gets the same object. So put shared state in a module (or create one instance at module level) rather than fighting the class system.</p>
        <p>If you really need the class form, override <code>__new__</code>. But remember that singletons are global state in disguise: they make testing harder.</p>`,
      examples: [
        {
          code: py`class AppConfig:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.values = {}
        return cls._instance

a = AppConfig()
b = AppConfig()
a.values["debug"] = True
print(a is b, b.values)

# The Pythonic version: one instance, created once, in a module
#   config.py:   settings = {"debug": False}
#   elsewhere:   from config import settings`
        }
      ]
    },
    {
      heading: 'Command: actions as objects, with undo',
      html: `
        <p>A <b>Command</b> wraps an action in an object with <code>do()</code> and <code>undo()</code>. Keep executed commands on a stack and undo becomes "pop and undo". Text editors, drawing apps and games all use it.</p>`,
      examples: [
        {
          code: py`class Insert:
    def __init__(self, doc, text): self.doc, self.text = doc, text
    def do(self):   self.doc.append(self.text)
    def undo(self): self.doc.pop()

class Editor:
    def __init__(self): self.doc, self.history = [], []
    def run(self, cmd):
        cmd.do()
        self.history.append(cmd)
    def undo(self):
        if self.history:
            self.history.pop().undo()

ed = Editor()
for word in ["Hello", "brave", "new", "world"]:
    ed.run(Insert(ed.doc, word))
print(" ".join(ed.doc))
ed.undo(); ed.undo()
print(" ".join(ed.doc))`
        }
      ]
    }
  ],
  mistakes: [
    'Building a class hierarchy for a Strategy when a function would do.',
    'Forgetting to let observers unsubscribe, so they leak or fire forever.',
    'Using a Singleton as a hidden global that tests cannot replace.',
    'Applying patterns everywhere. Use one when the problem actually appears.'
  ],
  recap: [
    'Strategy: pass the behaviour in; in Python, usually a function.',
    'Observer: a subject calls its subscribers when something changes.',
    'Factory: create the right class from a name; a dict of classes is enough.',
    'Singleton: a module already is one.',
    'Command: actions with do and undo, kept on a history stack.'
  ],
  exercises: [
    {
      id: 'dp-strategy',
      title: 'Shipping strategies',
      instructions: `<p>Write three strategy functions, each taking a weight in kg and returning a cost: <code>standard</code> (5 + 1 per kg), <code>express</code> (double standard), <code>free_over_10</code> (0 if weight &gt; 10, else standard). Then <code>cheapest(weight, strategies)</code> returns the <b>name</b> of the cheapest strategy (first one on ties).</p>`,
      starter: py`def standard(kg):
    pass

def express(kg):
    pass

def free_over_10(kg):
    pass

def cheapest(weight, strategies):
    pass`,
      hint: 'min(strategies, key=lambda s: s(weight)).__name__',
      solution: py`def standard(kg):
    return 5 + kg

def express(kg):
    return 2 * standard(kg)

def free_over_10(kg):
    return 0 if kg > 10 else standard(kg)

def cheapest(weight, strategies):
    return min(strategies, key=lambda s: s(weight)).__name__`,
      tests: py`
test('costs', lambda: assert_equal([standard(3), express(3), free_over_10(3), free_over_10(12)], [8, 16, 8, 0]))
test('cheapest light', lambda: assert_equal(cheapest(3, [express, standard, free_over_10]), "standard"))
test('cheapest heavy', lambda: assert_equal(cheapest(12, [standard, express, free_over_10]), "free_over_10"))
`
    },
    {
      id: 'dp-observer',
      title: 'An event emitter',
      instructions: `<p>Write <code>class Emitter</code> with <code>on(event, fn)</code> (subscribe; returns a function that unsubscribes), and <code>emit(event, *args)</code> that calls every subscriber of that event in order and returns how many were called.</p>`,
      starter: py`class Emitter:
    pass`,
      hint: 'self.handlers = {} in __init__; on: self.handlers.setdefault(event, []).append(fn); return lambda: self.handlers[event].remove(fn). emit: loop over a copy of the list.',
      solution: py`class Emitter:
    def __init__(self):
        self.handlers = {}

    def on(self, event, fn):
        self.handlers.setdefault(event, []).append(fn)
        return lambda: self.handlers[event].remove(fn)

    def emit(self, event, *args):
        fns = list(self.handlers.get(event, []))
        for fn in fns:
            fn(*args)
        return len(fns)`,
      tests: py`
def basic():
    e, got = Emitter(), []
    e.on("save", lambda name: got.append("A " + name))
    off = e.on("save", lambda name: got.append("B " + name))
    assert_equal(e.emit("save", "x.txt"), 2)
    off()
    assert_equal(e.emit("save", "y.txt"), 1)
    assert_equal(e.emit("quit"), 0)
    assert_equal(got, ["A x.txt", "B x.txt", "A y.txt"])
test('subscribe, emit, unsubscribe', basic)
`
    }
  ],
  quiz: [
    { q: 'In Python, what is the simplest form of a Strategy?', options: ['An abstract class', 'A function passed as an argument', 'A metaclass', 'A global variable'], answer: 1, explain: 'Functions are first-class objects.' },
    { q: 'Which pattern fits "notify all open windows when the theme changes"?', options: ['Factory', 'Observer', 'Singleton', 'Command'], answer: 1, explain: 'The subject notifies its subscribers.' },
    { q: 'Why is a module "already a singleton"?', options: ['Modules cannot be imported', 'Python imports a module once and every import gets the same object', 'Modules have __new__', 'It is not'], answer: 1, explain: 'Imported modules are cached in sys.modules.' },
    { q: 'What makes undo easy with the Command pattern?', options: ['A stack of executed commands, each with undo()', 'Deleting the file', 'A Singleton', 'Recursion'], answer: 0, explain: 'Pop the last command and undo it.' }
  ],
  project: {
    id: 'dp-project',
    title: 'Project: A drawing app with undo and redo',
    instructions: `<p>Build a tiny drawing model:</p>
      <ul>
        <li><code>make_shape(kind, **props)</code> is a <b>factory</b> returning a dict <code>{"kind": kind, **props}</code> for kinds <code>"circle"</code>, <code>"rect"</code> and <code>"line"</code>; any other kind raises <code>ValueError</code>.</li>
        <li><code>class Canvas</code> has a list <code>shapes</code>, <code>subscribe(fn)</code> (an <b>observer</b>: <code>fn(event, shape)</code> is called with <code>"added"</code> or <code>"removed"</code>), and <code>run(cmd)</code>, <code>undo()</code>, <code>redo()</code>.</li>
        <li>Commands: <code>AddShape(shape)</code> and <code>RemoveShape(index)</code>, each with <code>do(canvas)</code> and <code>undo(canvas)</code>. <code>RemoveShape.undo</code> puts the shape back at the same index.</li>
        <li>Running a new command clears the redo stack. <code>undo</code>/<code>redo</code> do nothing when there is nothing to undo/redo.</li>
        <li>Canvas methods <code>_add(shape, index=None)</code> and <code>_remove(index)</code> change <code>shapes</code> and notify observers; commands use them.</li>
      </ul>`,
    starter: py`def make_shape(kind, **props):
    pass

class Canvas:
    pass

class AddShape:
    pass

class RemoveShape:
    pass`,
    hint: 'AddShape.do: canvas._add(self.shape); undo: canvas._remove(len(canvas.shapes) - 1). RemoveShape.do saves self.shape = canvas.shapes[self.index] then canvas._remove(self.index); undo: canvas._add(self.shape, self.index).',
    solution: py`def make_shape(kind, **props):
    if kind not in ("circle", "rect", "line"):
        raise ValueError(f"unknown shape {kind!r}")
    return {"kind": kind, **props}

class Canvas:
    def __init__(self):
        self.shapes = []
        self._observers = []
        self._done, self._undone = [], []

    def subscribe(self, fn):
        self._observers.append(fn)

    def _notify(self, event, shape):
        for fn in self._observers:
            fn(event, shape)

    def _add(self, shape, index=None):
        if index is None:
            self.shapes.append(shape)
        else:
            self.shapes.insert(index, shape)
        self._notify("added", shape)

    def _remove(self, index):
        shape = self.shapes.pop(index)
        self._notify("removed", shape)
        return shape

    def run(self, cmd):
        cmd.do(self)
        self._done.append(cmd)
        self._undone.clear()

    def undo(self):
        if self._done:
            cmd = self._done.pop()
            cmd.undo(self)
            self._undone.append(cmd)

    def redo(self):
        if self._undone:
            cmd = self._undone.pop()
            cmd.do(self)
            self._done.append(cmd)

class AddShape:
    def __init__(self, shape):
        self.shape = shape
    def do(self, canvas):
        canvas._add(self.shape)
    def undo(self, canvas):
        canvas._remove(len(canvas.shapes) - 1)

class RemoveShape:
    def __init__(self, index):
        self.index = index
        self.shape = None
    def do(self, canvas):
        self.shape = canvas._remove(self.index)
    def undo(self, canvas):
        canvas._add(self.shape, self.index)`,
    tests: py`
test('factory', lambda: assert_equal(make_shape("circle", r=3), {"kind": "circle", "r": 3}))
test('factory rejects', lambda: assert_raises(ValueError, make_shape, "star"))
def scenario():
    c, events = Canvas(), []
    c.subscribe(lambda e, s: events.append((e, s["kind"])))
    c.run(AddShape(make_shape("circle", r=1)))
    c.run(AddShape(make_shape("rect", w=2, h=3)))
    c.run(AddShape(make_shape("line", length=5)))
    c.run(RemoveShape(0))
    assert_equal([s["kind"] for s in c.shapes], ["rect", "line"])
    c.undo()
    assert_equal([s["kind"] for s in c.shapes], ["circle", "rect", "line"])
    c.undo(); c.undo()
    assert_equal([s["kind"] for s in c.shapes], ["circle"])
    c.redo()
    assert_equal([s["kind"] for s in c.shapes], ["circle", "rect"])
    c.run(AddShape(make_shape("circle", r=9)))
    c.redo()                                  # redo stack was cleared
    assert_equal([s["kind"] for s in c.shapes], ["circle", "rect", "circle"])
    assert_equal(events[:5], [("added", "circle"), ("added", "rect"), ("added", "line"), ("removed", "circle"), ("added", "circle")])
test('undo, redo and observers', scenario)
def empty():
    c = Canvas()
    c.undo(); c.redo()
    assert_equal(c.shapes, [])
test('nothing to undo', empty)
`
  }
});
