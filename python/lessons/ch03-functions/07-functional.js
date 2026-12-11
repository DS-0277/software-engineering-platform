window.LESSONS.push({
  id: 'functional',
  title: 'Functional Python',
  summary: 'Write code as small pure functions that transform data: avoid hidden side effects, prefer immutable data, choose between map/filter and comprehensions, and build pipelines.',
  sections: [
    {
      heading: 'Pure functions',
      html: `
        <p>A <b>pure function</b> has two properties:</p>
        <ol>
          <li>Its result depends <b>only on its arguments</b> (not on globals, the clock, files or user input).</li>
          <li>It has <b>no side effects</b>: it does not change its arguments, globals, files or the screen.</li>
        </ol>
        <p>Pure functions are easy to test (call, compare), easy to cache, safe to run in parallel, and easy to reason about. Real programs need side effects (saving, printing), so the functional style is to keep a <b>pure core</b> and push side effects to the edges.</p>`,
      examples: [
        {
          code: py`# Impure: changes its argument and reads a global
TAX = 0.2
def add_tax_impure(prices):
    for i in range(len(prices)):
        prices[i] = prices[i] * (1 + TAX)
    return prices

# Pure: same input, same output, nothing changed
def add_tax(prices, rate):
    return [p * (1 + rate) for p in prices]

original = [10, 20]
print(add_tax(original, 0.2), original)
print(add_tax_impure(original), original)   # original was changed!`
        }
      ]
    },
    {
      heading: 'Immutable data',
      html: `
        <p>Data that cannot change cannot be changed by surprise. Prefer <b>tuples</b> over lists for fixed records, <b>frozenset</b> over set, and frozen dataclasses for objects. To "change" immutable data you build a <b>new</b> version, leaving the old one intact (handy for undo and history).</p>`,
      examples: [
        {
          code: py`from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Account:
    owner: str
    balance: int

a1 = Account("Ada", 100)
a2 = replace(a1, balance=a1.balance + 50)    # a new object
print(a1, a2)

try:
    a1.balance = 0
except Exception as e:
    print(type(e).__name__, e)

point = (3, 4)
moved = (point[0] + 1, point[1])
print(point, moved)`
        }
      ]
    },
    {
      heading: 'map, filter or a comprehension?',
      html: `
        <p><code>map(f, xs)</code> and <code>filter(pred, xs)</code> are the classic functional tools. In Python, comprehensions usually read better, especially with a lambda. A good rule:</p>
        <ul>
          <li>If you already have a named function: <code>map(str.upper, words)</code> is clean.</li>
          <li>If you would need a lambda: write a comprehension.</li>
        </ul>
        <p>Both <code>map</code> and <code>filter</code> are <b>lazy</b>, like generator expressions: they compute items only when asked.</p>`,
      examples: [
        {
          code: py`words = ["apple", "Kiwi", "fig", "banana"]

print(list(map(str.upper, words)))
print([w.upper() for w in words])

print(list(filter(lambda w: len(w) > 3, words)))
print([w for w in words if len(w) > 3])           # clearer

lengths = map(len, words)        # nothing computed yet
print(lengths)
print(sum(lengths))`
        }
      ]
    },
    {
      heading: 'Building pipelines',
      html: `
        <p>Small pure functions snap together into <b>pipelines</b>: the output of one is the input of the next. A tiny <code>compose</code> or <code>pipe</code> helper makes the flow read top to bottom, and each step can be tested on its own.</p>`,
      examples: [
        {
          code: py`from functools import reduce

def pipe(*steps):
    return lambda data: reduce(lambda acc, step: step(acc), steps, data)

def strip_all(lines):  return [l.strip() for l in lines]
def drop_blank(lines): return [l for l in lines if l]
def drop_comments(lines): return [l for l in lines if not l.startswith("#")]
def parse(lines):      return dict(l.split("=", 1) for l in lines)

load_config = pipe(strip_all, drop_blank, drop_comments, parse)

text = """
# settings
host = localhost
port=8080

debug=true
"""
print(load_config(text.splitlines()))`
        }
      ],
      tip: 'Generators make pipelines lazy and memory-friendly: each step yields items one at a time, so even a huge file flows through with constant memory.'
    }
  ],
  mistakes: [
    'Changing an argument inside a function the caller did not expect to change.',
    'Hiding inputs in globals, so the same call gives different answers.',
    'Writing <code>map(lambda x: ..., xs)</code> where a comprehension reads better.',
    'Iterating a <code>map</code> or <code>filter</code> object twice: the second time it is empty.'
  ],
  recap: [
    'Pure functions: output depends only on input, no side effects.',
    'Prefer immutable data; build new versions instead of mutating.',
    'Use map/filter with named functions, comprehensions with expressions.',
    'Compose small steps into pipelines; keep side effects at the edges.'
  ],
  exercises: [
    {
      id: 'fn-pure',
      title: 'Make it pure',
      instructions: `<p><code>apply_discount</code> changes the cart it is given. Rewrite it so it returns a <b>new</b> list of new dicts, leaving the input untouched. Each item's price is reduced by <code>percent</code> and rounded to 2 decimals.</p>`,
      starter: py`def apply_discount(cart, percent):
    for item in cart:
        item["price"] = round(item["price"] * (1 - percent / 100), 2)
    return cart`,
      hint: 'return [{**item, "price": round(item["price"] * (1 - percent / 100), 2)} for item in cart]',
      solution: py`def apply_discount(cart, percent):
    return [{**item, "price": round(item["price"] * (1 - percent / 100), 2)} for item in cart]`,
      tests: py`
cart = [{"name": "pen", "price": 2.5}, {"name": "book", "price": 12}]
result = apply_discount(cart, 10)
test('new prices', lambda: assert_equal(result, [{"name": "pen", "price": 2.25}, {"name": "book", "price": 10.8}]))
test('original untouched', lambda: assert_equal(cart, [{"name": "pen", "price": 2.5}, {"name": "book", "price": 12}]))
test('new dicts', lambda: assert_true(result[0] is not cart[0], "Build new dicts instead of changing the old ones."))
`
    },
    {
      id: 'fn-compose',
      title: 'compose',
      instructions: `<p>Write <code>compose(*fns)</code> that returns a function applying the functions <b>right to left</b>, like maths: <code>compose(f, g)(x) == f(g(x))</code>. With no functions, it returns its input unchanged.</p>`,
      starter: py`def compose(*fns):
    pass`,
      hint: 'def run(x): for f in reversed(fns): x = f(x); return x. Then return run.',
      solution: py`def compose(*fns):
    def run(x):
        for f in reversed(fns):
            x = f(x)
        return x
    return run`,
      tests: py`
inc = lambda x: x + 1
dbl = lambda x: x * 2
test('right to left', lambda: assert_equal(compose(inc, dbl)(5), 11))
test('other order', lambda: assert_equal(compose(dbl, inc)(5), 12))
test('three', lambda: assert_equal(compose(str, inc, dbl)(4), "9"))
test('identity', lambda: assert_equal(compose()("same"), "same"))
`
    }
  ],
  quiz: [
    { q: 'Which function is pure?', options: ['def f(x): print(x)', 'def f(x): return x * 2', 'def f(x): x.append(1)', 'def f(): return time.time()'], answer: 1, explain: 'Only it depends solely on its argument and changes nothing.' },
    { q: 'Why are pure functions easy to test?', options: ['They are short', 'Call with inputs, compare the output; no setup or cleanup', 'They never fail', 'They run faster'], answer: 1, explain: 'No hidden state to arrange or inspect.' },
    { q: 'What happens if you loop over the same <code>map</code> object twice?', options: ['Same items twice', 'The second loop gets nothing', 'An error', 'Items are reversed'], answer: 1, explain: 'map objects are iterators: they are used up after one pass.' },
    { q: 'How do you "change" a frozen dataclass?', options: ['You cannot use it', 'dataclasses.replace() makes a new object with changes', 'Delete the attribute', 'Use setattr'], answer: 1, explain: 'The original stays the same.' }
  ],
  project: {
    id: 'fn-project',
    title: 'Project: A pure shopping-cart reducer',
    instructions: `<p>Model a cart as immutable data and every change as an <b>action</b>. Write a pure <code>reducer(state, action)</code> that returns a new state and never changes the old one. The state is a dict <code>{"items": tuple of (name, qty) tuples, "coupon": str or None}</code>.</p>
      <ul>
        <li><code>("add", name, qty)</code>: add qty to that item (append a new item at the end if missing).</li>
        <li><code>("remove", name)</code>: remove the item.</li>
        <li><code>("set_qty", name, qty)</code>: set the quantity; qty 0 removes it.</li>
        <li><code>("coupon", code)</code>: set the coupon.</li>
        <li>Any other action: return the same state object.</li>
      </ul>
      <p>Also write <code>replay(actions, start)</code> that applies all actions and returns the <b>list of every state</b> including the start (a history, for undo).</p>`,
    starter: py`EMPTY = {"items": (), "coupon": None}

def reducer(state, action):
    return state

def replay(actions, start=EMPTY):
    return [start]`,
    hint: 'match action: case ("add", name, qty): ... Build items as a new tuple with a generator: tuple((n, q + qty) if n == name else (n, q) for n, q in items). Return {**state, "items": new_items}.',
    solution: py`EMPTY = {"items": (), "coupon": None}

def reducer(state, action):
    items = state["items"]
    names = [n for n, _ in items]
    match action:
        case ("add", name, qty):
            if name in names:
                new = tuple((n, q + qty) if n == name else (n, q) for n, q in items)
            else:
                new = items + ((name, qty),)
            return {**state, "items": new}
        case ("remove", name):
            return {**state, "items": tuple((n, q) for n, q in items if n != name)}
        case ("set_qty", name, 0):
            return reducer(state, ("remove", name))
        case ("set_qty", name, qty):
            return {**state, "items": tuple((n, qty if n == name else q) for n, q in items)}
        case ("coupon", code):
            return {**state, "coupon": code}
        case _:
            return state

def replay(actions, start=EMPTY):
    history = [start]
    for a in actions:
        history.append(reducer(history[-1], a))
    return history`,
    tests: py`
s1 = reducer(EMPTY, ("add", "pen", 2))
test('add new', lambda: assert_equal(s1, {"items": (("pen", 2),), "coupon": None}))
test('add more', lambda: assert_equal(reducer(s1, ("add", "pen", 3))["items"], (("pen", 5),)))
test('old state unchanged', lambda: assert_equal(EMPTY, {"items": (), "coupon": None}))
s2 = reducer(reducer(s1, ("add", "ink", 1)), ("add", "pad", 4))
test('order kept', lambda: assert_equal(s2["items"], (("pen", 2), ("ink", 1), ("pad", 4))))
test('remove', lambda: assert_equal(reducer(s2, ("remove", "ink"))["items"], (("pen", 2), ("pad", 4))))
test('set qty', lambda: assert_equal(reducer(s2, ("set_qty", "pad", 1))["items"], (("pen", 2), ("ink", 1), ("pad", 1))))
test('set qty 0 removes', lambda: assert_equal(reducer(s2, ("set_qty", "pen", 0))["items"], (("ink", 1), ("pad", 4))))
test('coupon', lambda: assert_equal(reducer(s1, ("coupon", "SAVE10"))["coupon"], "SAVE10"))
test('unknown action', lambda: assert_true(reducer(s1, ("dance",)) is s1, "Return the same state for unknown actions."))
h = replay([("add", "a", 1), ("add", "b", 2), ("remove", "a")])
test('history', lambda: assert_equal([s["items"] for s in h], [(), (("a", 1),), (("a", 1), ("b", 2)), (("b", 2),)]))
`
  }
});
