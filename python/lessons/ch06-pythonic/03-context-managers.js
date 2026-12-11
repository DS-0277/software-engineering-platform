window.LESSONS.push({
  id: 'context-managers',
  title: 'Context Managers',
  summary: 'The with statement beyond files: what __enter__ and __exit__ do, writing context managers as classes and with @contextmanager, handling errors inside them, and contextlib helpers.',
  sections: [
    {
      heading: 'Set up, then always clean up',
      html: `
        <p>Many tasks come in pairs: open and close a file, lock and unlock, start and stop a timer, change a setting and put it back. The clean-up must happen <b>even if an error occurs</b> in between. A <b>context manager</b> packages that pair, and the <code>with</code> statement uses it:</p>
        <pre>with manager as value:
    ...  # your code</pre>
        <ol>
          <li>Python calls <code>manager.__enter__()</code>; its return value is bound to <code>value</code>.</li>
          <li>Your block runs.</li>
          <li>Python calls <code>manager.__exit__(...)</code>, <b>whatever happened</b>: normal end, <code>return</code>, <code>break</code>, or an exception.</li>
        </ol>`,
      examples: [
        {
          code: py`with open("notes.txt", "w") as f:
    f.write("hi")
print("closed?", f.closed)

try:
    with open("notes.txt") as f:
        print(f.read())
        raise ValueError("boom")
except ValueError:
    print("error happened, but closed?", f.closed)`
        }
      ]
    },
    {
      heading: 'Writing one as a class',
      html: `
        <p>Any class with <code>__enter__</code> and <code>__exit__</code> is a context manager. <code>__exit__</code> receives three arguments describing an exception (all <code>None</code> if there was none). Returning <code>True</code> from <code>__exit__</code> <b>swallows</b> the exception; returning <code>None</code>/<code>False</code> lets it continue.</p>`,
      examples: [
        {
          code: py`class Indent:
    level = 0

    def __enter__(self):
        Indent.level += 1
        return self

    def __exit__(self, exc_type, exc, tb):
        Indent.level -= 1
        return False                # do not hide errors

    @staticmethod
    def say(text):
        print("    " * Indent.level + text)

Indent.say("top")
with Indent():
    Indent.say("one level in")
    with Indent():
        Indent.say("two levels in")
    Indent.say("back to one")
Indent.say("top again")`
        },
        {
          caption: 'A manager that records errors and swallows only the ones it expects.',
          code: py`class Suppress:
    def __init__(self, *types):
        self.types = types
        self.caught = None

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        if exc_type is not None and issubclass(exc_type, self.types):
            self.caught = exc
            return True             # swallow it
        return False

with Suppress(KeyError) as s:
    {}["missing"]
    print("never printed")
print("carried on; caught:", repr(s.caught))`
        }
      ]
    },
    {
      heading: 'The easy way: @contextmanager',
      html: `
        <p><code>contextlib.contextmanager</code> turns a <b>generator</b> into a context manager. Everything before <code>yield</code> is the set-up; the yielded value is what <code>as</code> receives; everything after is the clean-up. Put the <code>yield</code> inside <code>try</code>/<code>finally</code> so clean-up runs even after an error.</p>`,
      examples: [
        {
          code: py`from contextlib import contextmanager
import time

@contextmanager
def timed(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.1f}s")

with timed("download"):
    time.sleep(2.5)          # simulated clock in this course

settings = {"debug": False}

@contextmanager
def temporarily(d, **changes):
    old = {k: d[k] for k in changes}
    d.update(changes)
    try:
        yield d
    finally:
        d.update(old)        # always restore

with temporarily(settings, debug=True) as s:
    print("inside:", s)
print("after:", settings)`
        }
      ]
    },
    {
      heading: 'Handy tools in contextlib',
      html: `
        <ul>
          <li><code>suppress(*exceptions)</code>: ignore specific errors in a block.</li>
          <li><code>redirect_stdout(file)</code>: capture what <code>print</code> writes.</li>
          <li><code>ExitStack</code>: manage a <b>variable number</b> of context managers, such as a list of files.</li>
          <li>Several managers in one <code>with</code>: <code>with open(a) as f, open(b) as g:</code></li>
        </ul>`,
      examples: [
        {
          code: py`from contextlib import suppress, redirect_stdout, ExitStack
import io, os

with suppress(FileNotFoundError):
    os.remove("does-not-exist.txt")
print("no crash")

buffer = io.StringIO()
with redirect_stdout(buffer):
    print("this goes into the buffer")
print("captured:", repr(buffer.getvalue()))

names = ["a.txt", "b.txt", "c.txt"]
with ExitStack() as stack:
    files = [stack.enter_context(open(n, "w")) for n in names]
    for i, f in enumerate(files):
        f.write(f"file {i}")
with open("c.txt") as f:
    print(all(g.closed for g in files), f.read())`
        }
      ]
    }
  ],
  mistakes: [
    'Doing clean-up after <code>yield</code> without <code>try</code>/<code>finally</code>, so it is skipped when the block raises.',
    'Returning <code>True</code> from <code>__exit__</code> by accident and hiding every error.',
    'Forgetting that <code>__enter__</code>\'s return value (not the manager itself) is what <code>as</code> gets.',
    'Yielding more than once in a <code>@contextmanager</code> generator.',
    'Opening resources without <code>with</code> and forgetting to close them.'
  ],
  recap: [
    '<code>with</code> calls <code>__enter__</code> before and <code>__exit__</code> after, always.',
    '<code>__exit__(exc_type, exc, tb)</code> sees any error; return True to swallow it.',
    '<code>@contextmanager</code>: set-up, <code>yield</code>, clean-up in <code>finally</code>.',
    'contextlib: <code>suppress</code>, <code>redirect_stdout</code>, <code>ExitStack</code>.',
    'Use context managers for anything that must be undone: files, locks, settings, timers.'
  ],
  exercises: [
    {
      id: 'cm-class',
      title: 'A tag writer',
      instructions: `<p>Write a class-based context manager <code>Tag(name, out)</code> that appends <code>"&lt;name&gt;"</code> to the list <code>out</code> when entering and <code>"&lt;/name&gt;"</code> when leaving. Nest them to build HTML.</p>`,
      starter: py`class Tag:
    def __init__(self, name, out):
        self.name = name
        self.out = out

out = []
with Tag("ul", out):
    with Tag("li", out):
        out.append("one")
print("".join(out))`,
      hint: 'def __enter__(self): self.out.append(f"<{self.name}>"); return self. def __exit__(self, *exc): self.out.append(f"</{self.name}>")',
      solution: py`class Tag:
    def __init__(self, name, out):
        self.name = name
        self.out = out

    def __enter__(self):
        self.out.append(f"<{self.name}>")
        return self

    def __exit__(self, exc_type, exc, tb):
        self.out.append(f"</{self.name}>")
        return False

out = []
with Tag("ul", out):
    with Tag("li", out):
        out.append("one")
print("".join(out))`,
      tests: py`
test('nested html', lambda: assert_equal(output(), ["<ul><li>one</li></ul>"]))
def on_error():
    o = []
    try:
        with Tag("p", o):
            raise ValueError
    except ValueError:
        pass
    assert_equal(o, ["<p>", "</p>"])
test('closes even on error, and does not swallow it', on_error)
`
    },
    {
      id: 'cm-generator',
      title: 'Change directory, then come back',
      instructions: `<p>Using <code>@contextmanager</code>, write <code>inside(folder)</code> that creates the folder if needed, changes into it with <code>os.chdir</code>, yields, and <b>always</b> changes back to the previous directory, even after an error.</p>`,
      starter: py`import os
from contextlib import contextmanager

def inside(folder):
    pass`,
      hint: 'old = os.getcwd(); os.makedirs(folder, exist_ok=True); os.chdir(folder); try: yield finally: os.chdir(old)',
      solution: py`import os
from contextlib import contextmanager

@contextmanager
def inside(folder):
    old = os.getcwd()
    os.makedirs(folder, exist_ok=True)
    os.chdir(folder)
    try:
        yield
    finally:
        os.chdir(old)`,
      tests: py`
def works():
    start = os.getcwd()
    with inside("build"):
        with open("out.txt", "w") as f:
            f.write("x")
        assert_true(os.getcwd().endswith("build"))
    assert_equal(os.getcwd(), start)
    assert_true(os.path.exists("build/out.txt"))
test('goes in and comes back', works)
def error():
    start = os.getcwd()
    try:
        with inside("tmp2"):
            raise RuntimeError
    except RuntimeError:
        pass
    assert_equal(os.getcwd(), start, "Use try/finally around yield.")
test('comes back after an error', error)
`
    },
    {
      id: 'cm-suppress',
      title: 'Count the problems',
      instructions: `<p>Write a class <code>ErrorCounter</code> used as <code>with counter:</code> many times. Each time a <code>ValueError</code> happens inside the block, it is swallowed and <code>counter.count</code> goes up by 1. Other exceptions must <b>not</b> be swallowed.</p>`,
      starter: py`class ErrorCounter:
    def __init__(self):
        self.count = 0

counter = ErrorCounter()
for text in ["1", "x", "2", "y"]:
    with counter:
        print(int(text))
print("bad values:", counter.count)`,
      hint: 'In __exit__: if exc_type is not None and issubclass(exc_type, ValueError): self.count += 1; return True',
      solution: py`class ErrorCounter:
    def __init__(self):
        self.count = 0

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        if exc_type is not None and issubclass(exc_type, ValueError):
            self.count += 1
            return True
        return False

counter = ErrorCounter()
for text in ["1", "x", "2", "y"]:
    with counter:
        print(int(text))
print("bad values:", counter.count)`,
      tests: py`
test('output', lambda: assert_equal(output(), ["1", "2", "bad values: 2"]))
def other():
    c = ErrorCounter()
    def run():
        with c:
            raise KeyError("k")
    assert_raises(KeyError, run)
    assert_equal(c.count, 0)
test('other errors pass through', other)
`
    },
    {
      id: 'cm-capture',
      title: 'Capture printed output',
      instructions: `<p>Write <code>printed(func, *args)</code> that calls <code>func(*args)</code> and returns everything it printed as a <b>list of lines</b>, using <code>contextlib.redirect_stdout</code> and <code>io.StringIO</code>.</p>`,
      starter: py`import io
from contextlib import redirect_stdout

def printed(func, *args):
    pass

def show(n):
    for i in range(n):
        print("line", i)

print(printed(show, 3))`,
      hint: 'buf = io.StringIO(); with redirect_stdout(buf): func(*args); return buf.getvalue().splitlines()',
      solution: py`import io
from contextlib import redirect_stdout

def printed(func, *args):
    buf = io.StringIO()
    with redirect_stdout(buf):
        func(*args)
    return buf.getvalue().splitlines()

def show(n):
    for i in range(n):
        print("line", i)

print(printed(show, 3))`,
      tests: py`
test('lines', lambda: assert_equal(printed(show, 3), ["line 0", "line 1", "line 2"]))
test('nothing printed', lambda: assert_equal(printed(lambda: None), []))
test('uses redirect_stdout', lambda: assert_true(calls("redirect_stdout")))
`
    }
  ],
  quiz: [
    { q: 'When does <code>__exit__</code> run?', options: ['Only if no error', 'Only on error', 'Always when the with block ends', 'Never automatically'], answer: 2, explain: 'That guarantee is the whole point of context managers.' },
    { q: 'In <code>with m as x:</code>, what is <code>x</code>?', options: ['m itself always', 'What m.__enter__() returned', 'What __exit__ returned', 'None'], answer: 1, explain: 'Often __enter__ returns self, but not always (open returns the file).' },
    { q: 'What does returning <code>True</code> from <code>__exit__</code> do?', options: ['Re-raises the error', 'Swallows the exception', 'Closes the file', 'Nothing'], answer: 1, explain: 'Only do this for errors you mean to ignore.' },
    { q: 'In a <code>@contextmanager</code> generator, where does clean-up code go?', options: ['Before yield', 'After yield, in a finally block', 'In __init__', 'Anywhere'], answer: 1, explain: 'finally makes it run even if the block raises.' },
    { q: 'Which tool ignores a <code>FileNotFoundError</code> in a block?', options: ['contextlib.suppress', 'contextlib.ignore', 'try without except', 'with open'], answer: 0, explain: 'with suppress(FileNotFoundError): ...' },
    { q: 'What is <code>ExitStack</code> for?', options: ['Undo history', 'Managing a variable number of context managers', 'Exiting the program', 'Stack traces'], answer: 1, explain: 'enter_context() each one; all are closed at the end.' }
  ],
  project: {
    id: 'cm-transaction',
    title: 'Project: Transactions with rollback',
    instructions: `<p>Make changes to a dict "database" safe: either <b>all</b> changes in a block happen, or (if anything raises) <b>none</b> do.</p>
      <ul>
        <li>Class <code>Transaction(db)</code>: <code>__enter__</code> saves a deep copy of <code>db</code> (use <code>copy.deepcopy</code>) and returns <code>db</code>. <code>__exit__</code>, on error, restores the dict's contents <b>in place</b> (<code>db.clear()</code> then <code>db.update(saved)</code>) and appends <code>"rolled back: ErrorType"</code> to a list attribute <code>log</code>; on success appends <code>"committed"</code>. Never swallow errors.</li>
        <li><code>transfer(db, a, b, amount)</code>: inside a <code>Transaction</code>, subtracts from <code>db[a]</code>, adds to <code>db[b]</code>, and raises <code>ValueError("insufficient funds")</code> if <code>db[a]</code> went negative. Unknown accounts raise <code>KeyError</code> naturally.</li>
        <li>A <code>@contextmanager</code> <code>savepoint(db)</code> that does the same rollback but <b>swallows</b> <code>ValueError</code> and yields nothing.</li>
      </ul>`,
    starter: py`import copy
from contextlib import contextmanager

class Transaction:
    log = []

def transfer(db, a, b, amount):
    pass

def savepoint(db):
    pass`,
    hint: 'Note: the subtraction happens before the check, so a failed transfer has already changed db; the rollback undoes it. In savepoint: saved = deepcopy; try: yield except ValueError: restore.',
    solution: py`import copy
from contextlib import contextmanager

class Transaction:
    log = []

    def __init__(self, db):
        self.db = db

    def __enter__(self):
        self.saved = copy.deepcopy(self.db)
        return self.db

    def __exit__(self, exc_type, exc, tb):
        if exc_type is None:
            Transaction.log.append("committed")
        else:
            self.db.clear()
            self.db.update(self.saved)
            Transaction.log.append(f"rolled back: {exc_type.__name__}")
        return False

def transfer(db, a, b, amount):
    with Transaction(db):
        db[a] -= amount
        db[b] += amount
        if db[a] < 0:
            raise ValueError("insufficient funds")

@contextmanager
def savepoint(db):
    saved = copy.deepcopy(db)
    try:
        yield
    except ValueError:
        db.clear()
        db.update(saved)`,
    tests: py`
def ok():
    db = {"ann": 100, "bo": 20}
    transfer(db, "ann", "bo", 30)
    assert_equal(db, {"ann": 70, "bo": 50})
    assert_equal(Transaction.log[-1], "committed")
test('successful transfer', ok)
def fail():
    db = {"ann": 10, "bo": 20}
    assert_raises(ValueError, transfer, db, "ann", "bo", 50)
    assert_equal(db, {"ann": 10, "bo": 20})
    assert_equal(Transaction.log[-1], "rolled back: ValueError")
test('rollback on insufficient funds', fail)
def unknown():
    db = {"ann": 10}
    assert_raises(KeyError, transfer, db, "ann", "zed", 5)
    assert_equal(db, {"ann": 10})
test('rollback on unknown account', unknown)
def sp():
    db = {"x": [1, 2]}
    with savepoint(db):
        db["x"].append(3)
        db["y"] = 1
        raise ValueError
    assert_equal(db, {"x": [1, 2]})
    with savepoint(db):
        db["z"] = 9
    assert_equal(db["z"], 9)
test('savepoint', sp)
`,
    stretch: ['Support nested transactions.', 'Write the transaction log to a file with a timestamp.']
  }
});
