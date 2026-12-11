window.LESSONS.push({
  id: 'match',
  title: 'match Statements',
  summary: 'Structural pattern matching: compare a value against shapes like literals, sequences, dictionaries and classes, capture the parts you need, and add guards.',
  sections: [
    {
      heading: 'More than a switch',
      html: `
        <p>Python 3.10 added the <code>match</code> statement. At first it looks like a "switch" from other languages: compare a value against several cases and run the first one that fits.</p>
        <p>But <code>match</code> compares <b>shapes</b>, not just values. A case can say "a list of two items", "a dict with a <code>type</code> key", or "a <code>Point</code> whose x is 0", and pull the pieces out into variables at the same time. That is why it is called <b>structural pattern matching</b>.</p>`,
      examples: [
        {
          code: py`def http_status(code):
    match code:
        case 200:
            return "OK"
        case 404:
            return "Not Found"
        case 500 | 502 | 503:          # | means "or"
            return "Server error"
        case _:                        # _ matches anything: the default
            return "Unknown"

for c in [200, 404, 502, 418]:
    print(c, http_status(c))`
        }
      ]
    },
    {
      heading: 'Capturing values',
      html: `
        <p>A bare name in a pattern does not compare: it <b>captures</b>. <code>case x:</code> matches anything and stores it in <code>x</code>. Inside bigger patterns this is how you pull values out.</p>
        <p>Sequence patterns look like list or tuple displays. <code>[x, y]</code> matches any sequence of exactly two items; <code>[first, *rest]</code> matches one or more items.</p>`,
      examples: [
        {
          caption: 'A tiny command interpreter.',
          code: py`def run(command):
    match command.split():
        case ["quit"]:
            return "Bye!"
        case ["go", direction]:
            return f"You walk {direction}."
        case ["take", *items] if items:
            return "You take " + " and ".join(items) + "."
        case ["take"]:
            return "Take what?"
        case _:
            return f"I don't understand {command!r}."

for c in ["go north", "take lamp key", "take", "quit", "dance wildly"]:
    print(run(c))`
        }
      ],
      tip: 'Patterns that are a plain name always match. To compare with a constant stored in a variable, use a dotted name like <code>Color.RED</code>, or a guard: <code>case x if x == limit</code>.'
    },
    {
      heading: 'Dicts and classes',
      html: `
        <p>A <b>mapping pattern</b> like <code>{"type": "circle", "r": r}</code> matches any dict that has those keys (extra keys are fine) and captures the values.</p>
        <p>A <b>class pattern</b> like <code>Point(x=0, y=y)</code> matches instances of <code>Point</code> whose <code>x</code> is 0, and captures <code>y</code>. Dataclasses also support positional patterns: <code>Point(0, y)</code>.</p>`,
      examples: [
        {
          code: py`import math

def area(shape):
    match shape:
        case {"type": "circle", "r": r}:
            return round(math.pi * r * r, 2)
        case {"type": "rect", "w": w, "h": h}:
            return w * h
        case {"type": t}:
            raise ValueError(f"unknown shape {t}")

print(area({"type": "circle", "r": 1}))
print(area({"type": "rect", "w": 3, "h": 4, "color": "red"}))`
        },
        {
          code: py`from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

def where(p):
    match p:
        case Point(0, 0):
            return "origin"
        case Point(0, y):
            return f"on the y axis at {y}"
        case Point(x, 0):
            return f"on the x axis at {x}"
        case Point(x, y) if x == y:
            return "on the diagonal"
        case Point():
            return "somewhere else"

for p in [Point(0, 0), Point(0, 5), Point(3, 0), Point(2, 2), Point(1, 7)]:
    print(p, "->", where(p))`
        }
      ]
    },
    {
      heading: 'Guards and order',
      html: `
        <p>A <b>guard</b> is an <code>if</code> after the pattern: <code>case [x, y] if x &gt; y:</code>. The case only matches when the pattern fits <b>and</b> the guard is true.</p>
        <p>Cases are tried <b>from top to bottom</b> and only the first match runs. Put specific cases first and general ones (like <code>case _:</code>) last. If nothing matches and there is no <code>_</code> case, nothing happens: no error.</p>`
    }
  ],
  mistakes: [
    'Writing <code>case limit:</code> to compare with a variable. A bare name captures anything; use a guard or a dotted constant.',
    'Putting <code>case _:</code> first, so no later case can ever run.',
    'Expecting <code>[x, y]</code> to match strings. Sequence patterns do not match <code>str</code>, <code>bytes</code> or dicts.',
    'Forgetting that mapping patterns allow extra keys.'
  ],
  recap: [
    '<code>match value:</code> then <code>case pattern:</code> blocks; the first matching case runs.',
    'Literals compare, bare names capture, <code>_</code> matches anything, <code>|</code> means or.',
    'Sequence, mapping and class patterns match shapes and capture parts.',
    'Guards (<code>if</code> after the pattern) add extra conditions.'
  ],
  exercises: [
    {
      id: 'match-calc',
      title: 'A token calculator',
      instructions: `<p>Finish <code>calc(tokens)</code>. <code>tokens</code> is a list like <code>[3, "+", 4]</code>. Support <code>"+"</code>, <code>"-"</code>, <code>"*"</code> and <code>"/"</code>. Return <code>"error"</code> for division by zero and for any other shape. Use <code>match</code>.</p>`,
      starter: py`def calc(tokens):
    return "error"`,
      hint: 'case [a, "+", b]: return a + b ... case [a, "/", b] if b != 0: return a / b ... case _: return "error"',
      solution: py`def calc(tokens):
    match tokens:
        case [a, "+", b]:
            return a + b
        case [a, "-", b]:
            return a - b
        case [a, "*", b]:
            return a * b
        case [a, "/", b] if b != 0:
            return a / b
        case _:
            return "error"`,
      tests: py`
test('add', lambda: assert_equal(calc([3, "+", 4]), 7))
test('subtract and multiply', lambda: assert_equal([calc([10, "-", 4]), calc([6, "*", 7])], [6, 42]))
test('divide', lambda: assert_equal(calc([9, "/", 2]), 4.5))
test('divide by zero', lambda: assert_equal(calc([1, "/", 0]), "error"))
test('bad shapes', lambda: assert_equal([calc([1, "+"]), calc([1, "%", 2]), calc([])], ["error", "error", "error"]))
test('uses match', lambda: assert_true(uses("Match"), "Use a match statement."))
`
    },
    {
      id: 'match-events',
      title: 'Describe an event',
      instructions: `<p>Events arrive as dicts. Finish <code>describe(event)</code>:</p>
        <ul>
          <li><code>{"type": "click", "x": x, "y": y}</code> → <code>"click at (x, y)"</code></li>
          <li><code>{"type": "key", "key": k}</code> → <code>"pressed k"</code>, but if <code>k</code> is <code>"Escape"</code> → <code>"cancel"</code></li>
          <li><code>{"type": "scroll", "dy": dy}</code> → <code>"scroll up"</code> if dy &lt; 0, else <code>"scroll down"</code></li>
          <li>anything else → <code>"ignored"</code></li>
        </ul>`,
      starter: py`def describe(event):
    return "ignored"`,
      hint: 'Put case {"type": "key", "key": "Escape"} before the general key case. Use a guard for scroll: case {"type": "scroll", "dy": dy} if dy < 0.',
      solution: py`def describe(event):
    match event:
        case {"type": "click", "x": x, "y": y}:
            return f"click at ({x}, {y})"
        case {"type": "key", "key": "Escape"}:
            return "cancel"
        case {"type": "key", "key": k}:
            return f"pressed {k}"
        case {"type": "scroll", "dy": dy} if dy < 0:
            return "scroll up"
        case {"type": "scroll"}:
            return "scroll down"
        case _:
            return "ignored"`,
      tests: py`
test('click', lambda: assert_equal(describe({"type": "click", "x": 3, "y": 9, "button": 1}), "click at (3, 9)"))
test('keys', lambda: assert_equal([describe({"type": "key", "key": "a"}), describe({"type": "key", "key": "Escape"})], ["pressed a", "cancel"]))
test('scroll', lambda: assert_equal([describe({"type": "scroll", "dy": -2}), describe({"type": "scroll", "dy": 5})], ["scroll up", "scroll down"]))
test('ignored', lambda: assert_equal([describe({"type": "resize"}), describe("click"), describe({})], ["ignored"] * 3))
`
    }
  ],
  quiz: [
    { q: 'What does <code>case _:</code> match?', options: ['Only None', 'Anything', 'Only an underscore string', 'Nothing'], answer: 1, explain: '_ is the wildcard; it never binds a name.' },
    { q: 'What does <code>case [first, *rest]:</code> match?', options: ['Exactly two items', 'One or more items', 'Any string', 'Only empty lists'], answer: 1, explain: 'first takes one item; *rest takes the remaining zero or more.' },
    { q: 'Does <code>{"type": "rect"}</code> as a pattern match <code>{"type": "rect", "w": 2}</code>?', options: ['Yes, extra keys are allowed', 'No, keys must match exactly', 'Only if w is captured', 'It is a syntax error'], answer: 0, explain: 'Mapping patterns check only the keys they list.' },
    { q: 'If no case matches and there is no <code>case _</code>...', options: ['A MatchError is raised', 'Nothing happens', 'The first case runs', 'Python crashes'], answer: 1, explain: 'match simply does nothing.' },
    { q: 'What is <code>if x > 0</code> after a pattern called?', options: ['A filter', 'A guard', 'A clause', 'A capture'], answer: 1, explain: 'A guard adds a condition to the pattern.' }
  ],
  project: {
    id: 'match-project',
    title: 'Project: A shape-aware JSON router',
    instructions: `<p>A web server receives requests as tuples <code>(method, path_parts, body)</code>. Write <code>route(request, db)</code> using <code>match</code>. <code>db</code> is a dict from id (int) to user dict.</p>
      <ul>
        <li><code>("GET", ["users"], None)</code> → list of all users, sorted by id.</li>
        <li><code>("GET", ["users", id_text], None)</code> where <code>id_text</code> is digits → that user, or <code>{"error": "not found"}</code>.</li>
        <li><code>("POST", ["users"], {"name": name})</code> where <code>name</code> is a non-empty string → add a user with the next id (max id + 1, or 1) and return it: <code>{"id": n, "name": name}</code>.</li>
        <li><code>("DELETE", ["users", id_text], None)</code> → remove it and return <code>{"deleted": id}</code>, or the not-found error.</li>
        <li>Anything else → <code>{"error": "bad request"}</code>.</li>
      </ul>`,
    starter: py`def route(request, db):
    return {"error": "bad request"}


db = {1: {"id": 1, "name": "Ada"}}
print(route(("GET", ["users"], None), db))`,
    hint: 'case ("GET", ["users", id_text], None) if id_text.isdigit(): ... Use a guard isinstance(name, str) and name for the POST case.',
    solution: py`def route(request, db):
    match request:
        case ("GET", ["users"], None):
            return [db[k] for k in sorted(db)]
        case ("GET", ["users", id_text], None) if id_text.isdigit():
            return db.get(int(id_text), {"error": "not found"})
        case ("POST", ["users"], {"name": name}) if isinstance(name, str) and name:
            new_id = max(db, default=0) + 1
            db[new_id] = {"id": new_id, "name": name}
            return db[new_id]
        case ("DELETE", ["users", id_text], None) if id_text.isdigit():
            uid = int(id_text)
            if uid not in db:
                return {"error": "not found"}
            del db[uid]
            return {"deleted": uid}
        case _:
            return {"error": "bad request"}


db = {1: {"id": 1, "name": "Ada"}}
print(route(("GET", ["users"], None), db))`,
    tests: py`
def fresh():
    return {1: {"id": 1, "name": "Ada"}, 3: {"id": 3, "name": "Linus"}}
test('list users', lambda: assert_equal(route(("GET", ["users"], None), fresh()), [{"id": 1, "name": "Ada"}, {"id": 3, "name": "Linus"}]))
test('get one', lambda: assert_equal(route(("GET", ["users", "3"], None), fresh()), {"id": 3, "name": "Linus"}))
test('not found', lambda: assert_equal(route(("GET", ["users", "9"], None), fresh()), {"error": "not found"}))
def post():
    d = fresh()
    r = route(("POST", ["users"], {"name": "Grace"}), d)
    assert_equal(r, {"id": 4, "name": "Grace"})
    assert_equal(d[4]["name"], "Grace")
test('create', post)
test('create on empty db', lambda: assert_equal(route(("POST", ["users"], {"name": "Al"}), {}), {"id": 1, "name": "Al"}))
def delete():
    d = fresh()
    assert_equal(route(("DELETE", ["users", "1"], None), d), {"deleted": 1})
    assert_equal(sorted(d), [3])
    assert_equal(route(("DELETE", ["users", "1"], None), d), {"error": "not found"})
test('delete', delete)
test('bad requests', lambda: assert_equal([route(("GET", ["users", "abc"], None), fresh()), route(("POST", ["users"], {"name": ""}), fresh()), route(("PATCH", ["users"], None), fresh()), route("nonsense", fresh())], [{"error": "bad request"}] * 4))
test('uses match', lambda: assert_true(uses("Match"), "Use a match statement."))
`
  }
});
