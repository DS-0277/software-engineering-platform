window.LESSONS.push({
  id: 'memory',
  title: 'Names, Objects and Memory',
  summary: 'How Python really stores data: names are labels on objects, is versus ==, mutable versus immutable, shallow and deep copies, how arguments are passed, reference counting, garbage collection, and __slots__.',
  sections: [
    {
      heading: 'Names are labels, not boxes',
      html: `
        <p>In Python a variable is a <b>name</b> that <b>refers to</b> an object. <code>b = a</code> does not copy anything: it sticks a second label on the <b>same</b> object. <code>id(x)</code> gives an object's identity, and <code>a is b</code> asks "are these the very same object?", while <code>a == b</code> asks "do they have equal values?"</p>`,
      examples: [
        {
          code: py`a = [1, 2, 3]
b = a              # same object, two names
c = [1, 2, 3]      # a different object with equal value

print(a == b, a is b)
print(a == c, a is c)
b.append(4)
print("a is now", a)          # changed through b!
print(id(a) == id(b), id(a) == id(c))`
        }
      ],
      tip: 'Use <code>is</code> only to compare with singletons like <code>None</code>: <code>if x is None:</code>. For values, always use <code>==</code>.'
    },
    {
      heading: 'Mutable and immutable',
      html: `
        <p><b>Immutable</b> objects (int, float, str, tuple, frozenset, bool, None) can never change. "Changing" one really makes a <b>new object</b> and moves the name to it. <b>Mutable</b> objects (list, dict, set, most class instances) change in place, so every name pointing at them sees the change.</p>`,
      examples: [
        {
          code: py`s = "hi"
t = s
s += "!"               # makes a NEW string; t still points at the old one
print(s, t, s is t)

nums = [1, 2]
alias = nums
nums += [3]            # lists change in place
print(nums, alias, nums is alias)

point = (1, [10, 20])  # a tuple holding a list
point[1].append(30)    # the tuple can't change, but the list inside can
print(point)`
        }
      ]
    },
    {
      heading: 'Copying: shallow and deep',
      html: `
        <ul>
          <li>A <b>shallow copy</b> (<code>list(x)</code>, <code>x.copy()</code>, <code>x[:]</code>, <code>copy.copy(x)</code>) makes a new outer container, but the items inside are <b>shared</b>.</li>
          <li>A <b>deep copy</b> (<code>copy.deepcopy(x)</code>) copies everything, all the way down.</li>
        </ul>`,
      examples: [
        {
          code: py`import copy

grid = [[0, 0], [0, 0]]
shallow = grid.copy()
deep = copy.deepcopy(grid)

grid[0][0] = 99
print("original:", grid)
print("shallow: ", shallow)      # inner lists are shared!
print("deep:    ", deep)

# the famous trap: * repeats the SAME inner list
board = [[0] * 3] * 3
board[0][0] = 1
print(board)
board = [[0] * 3 for _ in range(3)]
board[0][0] = 1
print(board)`
        }
      ]
    },
    {
      heading: 'How arguments are passed',
      html: `
        <p>Python passes arguments by <b>object reference</b> (sometimes called "call by sharing"): the parameter becomes a new name for the caller's object. So a function <b>can change</b> a mutable argument in place, but <b>re-binding</b> the parameter to something new never affects the caller.</p>
        <p>The same idea explains the mutable default argument trap from Chapter 3: the default list is created <b>once</b> and shared by every call.</p>`,
      examples: [
        {
          code: py`def add_item(items, x):
    items.append(x)        # changes the caller's list

def replace(items):
    items = ["new"]        # re-binds the local name only

shopping = ["milk"]
add_item(shopping, "eggs")
replace(shopping)
print(shopping)

def bad(x, seen=[]):
    seen.append(x)
    return seen
print(bad(1), bad(2))      # same list both times!

def good(x, seen=None):
    if seen is None:
        seen = []
    seen.append(x)
    return seen
print(good(1), good(2))`
        }
      ]
    },
    {
      heading: 'Reference counting and garbage collection',
      html: `
        <p>CPython keeps a <b>reference count</b> on every object: how many names, containers and so on point at it. When the count drops to zero, the memory is freed <b>immediately</b>. Objects that refer to each other in a <b>cycle</b> never reach zero, so a separate <b>cycle-detecting garbage collector</b> (<code>gc</code>) finds and frees them from time to time.</p>
        <p>A <code>weakref</code> points at an object <b>without</b> keeping it alive, useful for caches.</p>`,
      examples: [
        {
          code: py`import sys, gc, weakref

data = [1, 2, 3]
print(sys.getrefcount(data))       # includes a temporary reference for the call
other = data
print(sys.getrefcount(data))

class Node:
    def __init__(self, name):
        self.name = name
        self.partner = None
    def __del__(self):
        print(f"  freeing {self.name}")

print("simple object:")
n = Node("solo")
del n                              # count hits 0: freed at once

print("a cycle:")
a, b = Node("a"), Node("b")
a.partner, b.partner = b, a
del a, b                           # still pointing at each other...
print("  collected", gc.collect(), "objects")

class Thing: pass
t = Thing()
w = weakref.ref(t)
print(w() is t)
del t
print(w())                         # None: the weak ref did not keep it alive`
        }
      ]
    },
    {
      heading: 'Saving memory with __slots__',
      html: `
        <p>Normally every instance stores its attributes in its own dict (<code>__dict__</code>), which is flexible but uses memory. Declaring <code>__slots__</code> tells Python the fixed list of attributes, so it can store them compactly. You lose the ability to add new attributes, which can also catch typos. Worth it when you create millions of small objects.</p>`,
      examples: [
        {
          code: py`import sys

class Plain:
    def __init__(self, x, y):
        self.x, self.y = x, y

class Slotted:
    __slots__ = ("x", "y")
    def __init__(self, x, y):
        self.x, self.y = x, y

p, s = Plain(1, 2), Slotted(1, 2)
print(sys.getsizeof(p) + sys.getsizeof(p.__dict__), "bytes (object + its dict)")
print(sys.getsizeof(s), "bytes with slots")
try:
    s.z = 3
except AttributeError as e:
    print("AttributeError:", e)`
        }
      ]
    }
  ],
  mistakes: [
    'Thinking <code>b = a</code> copies a list. It only adds a second name.',
    'Using <code>is</code> to compare numbers or strings; small ones may happen to be the same object, which makes bugs appear randomly. Use <code>==</code>.',
    'Making a 2D list with <code>[[0] * n] * m</code>: every row is the same list.',
    'Using a shallow copy for nested data and then changing an inner item.',
    'Mutable default arguments like <code>def f(x=[])</code>.'
  ],
  recap: [
    'Names refer to objects; assignment never copies.',
    '<code>==</code> compares values; <code>is</code> compares identity (use it for None).',
    'Immutable objects are replaced; mutable objects change in place.',
    'Shallow copies share inner objects; <code>copy.deepcopy</code> does not.',
    'CPython frees objects when their reference count hits zero; <code>gc</code> handles cycles.'
  ],
  exercises: [
    {
      id: 'mem-grid',
      title: 'Fix the grid',
      instructions: `<p><code>make_grid(rows, cols)</code> should return a grid of zeros where changing one cell changes <b>only</b> that cell. The starter version has the shared-row bug. Fix it.</p>`,
      starter: py`def make_grid(rows, cols):
    return [[0] * cols] * rows

g = make_grid(2, 3)
g[0][0] = 5
print(g)`,
      hint: 'Build a new row for every row: [[0] * cols for _ in range(rows)]',
      solution: py`def make_grid(rows, cols):
    return [[0] * cols for _ in range(rows)]

g = make_grid(2, 3)
g[0][0] = 5
print(g)`,
      tests: py`
def independent():
    g = make_grid(3, 2)
    g[1][1] = 7
    assert_equal(g, [[0, 0], [0, 7], [0, 0]])
test('rows are independent', independent)
test('shape', lambda: assert_equal(make_grid(2, 4), [[0, 0, 0, 0], [0, 0, 0, 0]]))
test('different row objects', lambda: assert_true(make_grid(2, 2)[0] is not make_grid(2, 2)[1]))
`
    },
    {
      id: 'mem-pure',
      title: 'Don\'t change the caller\'s data',
      instructions: `<p><code>with_bonus(staff, amount)</code> should return a <b>new</b> list of dicts where every salary is increased, <b>without changing</b> the original list or its dicts.</p>`,
      starter: py`def with_bonus(staff, amount):
    for person in staff:
        person["salary"] += amount
    return staff`,
      hint: 'Build new dicts: [{**p, "salary": p["salary"] + amount} for p in staff]',
      solution: py`def with_bonus(staff, amount):
    return [{**p, "salary": p["salary"] + amount} for p in staff]`,
      tests: py`
def check():
    team = [{"name": "Ann", "salary": 100}, {"name": "Bo", "salary": 80}]
    new = with_bonus(team, 10)
    assert_equal(new, [{"name": "Ann", "salary": 110}, {"name": "Bo", "salary": 90}])
    assert_equal(team, [{"name": "Ann", "salary": 100}, {"name": "Bo", "salary": 80}], "The original must not change.")
    assert_true(new is not team and new[0] is not team[0], "Return new dicts.")
test('new data, original untouched', check)
`
    },
    {
      id: 'mem-deep',
      title: 'Shallow or deep?',
      instructions: `<p>Write <code>snapshot(state)</code> that returns a copy of a nested game state (dicts and lists inside dicts) that will not change when the original is changed later in any way.</p>`,
      starter: py`def snapshot(state):
    return state.copy()`,
      hint: 'import copy and use copy.deepcopy(state).',
      solution: py`import copy

def snapshot(state):
    return copy.deepcopy(state)`,
      tests: py`
def check():
    state = {"player": {"hp": 10, "items": ["sword"]}, "level": 1}
    snap = snapshot(state)
    state["player"]["hp"] = 3
    state["player"]["items"].append("shield")
    state["level"] = 2
    assert_equal(snap, {"player": {"hp": 10, "items": ["sword"]}, "level": 1})
test('snapshot is independent', check)
`
    },
    {
      id: 'mem-identity',
      title: 'is versus ==',
      instructions: `<p>Write <code>compare(a, b)</code> returning one of three strings: <code>"same object"</code> if they are the very same object, <code>"equal"</code> if they are different objects with equal values, otherwise <code>"different"</code>.</p>`,
      starter: py`def compare(a, b):
    pass`,
      hint: 'Check a is b first, then a == b.',
      solution: py`def compare(a, b):
    if a is b:
        return "same object"
    if a == b:
        return "equal"
    return "different"`,
      tests: py`
x = [1, 2]
test('same', lambda: assert_equal(compare(x, x), "same object"))
test('equal', lambda: assert_equal(compare(x, [1, 2]), "equal"))
test('different', lambda: assert_equal(compare(x, [2, 1]), "different"))
test('None', lambda: assert_equal(compare(None, None), "same object"))
`
    }
  ],
  quiz: [
    { q: 'After <code>a = [1]; b = a; b.append(2)</code>, what is <code>a</code>?', options: ['[1]', '[1, 2]', '[2]', 'Error'], answer: 1, explain: 'a and b name the same list.' },
    { q: 'What does <code>a is b</code> check?', options: ['Equal values', 'Same object', 'Same type', 'Both truthy'], answer: 1, explain: 'is compares identity; == compares values.' },
    { q: 'Which is immutable?', options: ['list', 'dict', 'tuple', 'set'], answer: 2, explain: 'tuples, strings, numbers and frozensets cannot change.' },
    { q: 'A shallow copy of a list of lists...', options: ['copies everything', 'shares the inner lists', 'is the same object', 'raises an error'], answer: 1, explain: 'Use copy.deepcopy for nested data.' },
    { q: 'When does CPython free an object without cycles?', options: ['At program exit', 'When its reference count reaches zero', 'Every second', 'Never'], answer: 1, explain: 'Reference counting frees it immediately; gc handles cycles.' },
    { q: 'What does <code>__slots__</code> do?', options: ['Makes objects faster to print', 'Fixes the attribute names, saving memory', 'Makes the class abstract', 'Adds a dict'], answer: 1, explain: 'No per-instance __dict__, and no new attributes.' }
  ],
  project: {
    id: 'mem-undo',
    title: 'Project: Undo and redo',
    instructions: `<p>Build an editor state with undo and redo, which only works if you copy correctly.</p>
      <p><code>Editor()</code> holds <code>self.doc</code>, a dict <code>{"title": "", "lines": []}</code>. Methods:</p>
      <ul>
        <li><code>set_title(t)</code>, <code>add_line(text)</code>, <code>edit_line(i, text)</code>: each saves a <b>snapshot</b> of the current doc on an undo stack <b>before</b> changing it, and clears the redo stack.</li>
        <li><code>undo()</code>: restores the last snapshot (saving the current doc for redo); returns False if there is nothing to undo, else True.</li>
        <li><code>redo()</code>: the reverse; returns False if there is nothing to redo.</li>
        <li><code>history_size()</code>: <code>(len(undo stack), len(redo stack))</code>.</li>
      </ul>
      <p>Snapshots must not change when the doc changes later (the lines list is nested!).</p>`,
    starter: py`import copy

class Editor:
    def __init__(self):
        self.doc = {"title": "", "lines": []}`,
    hint: 'def _save(self): self.undo_stack.append(copy.deepcopy(self.doc)); self.redo_stack.clear(). In undo: self.redo_stack.append(copy.deepcopy(self.doc)); self.doc = self.undo_stack.pop().',
    solution: py`import copy

class Editor:
    def __init__(self):
        self.doc = {"title": "", "lines": []}
        self.undo_stack = []
        self.redo_stack = []

    def _save(self):
        self.undo_stack.append(copy.deepcopy(self.doc))
        self.redo_stack.clear()

    def set_title(self, t):
        self._save()
        self.doc["title"] = t

    def add_line(self, text):
        self._save()
        self.doc["lines"].append(text)

    def edit_line(self, i, text):
        self._save()
        self.doc["lines"][i] = text

    def undo(self):
        if not self.undo_stack:
            return False
        self.redo_stack.append(copy.deepcopy(self.doc))
        self.doc = self.undo_stack.pop()
        return True

    def redo(self):
        if not self.redo_stack:
            return False
        self.undo_stack.append(copy.deepcopy(self.doc))
        self.doc = self.redo_stack.pop()
        return True

    def history_size(self):
        return (len(self.undo_stack), len(self.redo_stack))`,
    tests: py`
def flow():
    e = Editor()
    e.set_title("Notes")
    e.add_line("one")
    e.add_line("two")
    e.edit_line(0, "ONE")
    assert_equal(e.doc, {"title": "Notes", "lines": ["ONE", "two"]})
    assert_true(e.undo()); assert_equal(e.doc["lines"], ["one", "two"])
    assert_true(e.undo()); assert_equal(e.doc["lines"], ["one"])
    assert_true(e.redo()); assert_equal(e.doc["lines"], ["one", "two"])
    assert_equal(e.history_size(), (3, 1))
    e.add_line("three")
    assert_equal(e.history_size(), (4, 0))
    for _ in range(4): e.undo()
    assert_equal(e.doc, {"title": "", "lines": []})
    assert_equal(e.undo(), False)
test('undo and redo', flow)
test('nothing to redo', lambda: assert_equal(Editor().redo(), False))
`,
    stretch: ['Limit the undo history to the last 50 steps with a deque.', 'Store only the changes (diffs) instead of full snapshots.']
  }
});
