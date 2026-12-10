window.LESSONS.push({
  id: 'arguments',
  title: 'Arguments in Depth',
  summary: 'Positional and keyword arguments, defaults, *args and **kwargs, keyword-only and positional-only parameters, and the mutable default trap.',
  sections: [
    {
      heading: 'Positional and keyword arguments',
      html: `
        <p>When you call a function, arguments can be passed two ways:</p>
        <ul>
          <li><b>Positional</b>: matched by order. <code>power(2, 10)</code>.</li>
          <li><b>Keyword</b>: matched by name. <code>power(base=2, exp=10)</code>, in any order.</li>
        </ul>
        <p>You can mix them, but positional ones must come first. Keyword arguments make calls easier to read, especially for True/False flags.</p>`,
      examples: [
        {
          code: py`def power(base, exp):
    return base ** exp

print(power(2, 10))
print(power(exp=10, base=2))
print(power(2, exp=3))
print(sorted([3, 1, 2], reverse=True))   # a keyword argument you know`
        },
        {
          caption: 'A positional argument after a keyword one is a SyntaxError:',
          code: py`def power(base, exp):
    return base ** exp
power(base=2, 10)`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Default values',
      html: `
        <p>Give a parameter a default with <code>=</code>, and callers may leave it out. Parameters with defaults must come after those without.</p>`,
      examples: [
        {
          code: py`def greet(name, greeting="Hello", punct="!"):
    return f"{greeting}, {name}{punct}"

print(greet("Ada"))
print(greet("Ada", "Hi"))
print(greet("Ada", punct="?"))           # skip the middle one by name`
        }
      ]
    },
    {
      heading: 'The mutable default trap',
      html: `
        <p>Default values are created <b>once</b>, when the <code>def</code> line runs, not each time the function is called. So a mutable default like <code>[]</code> or <code>{}</code> is <b>shared between calls</b>. This is one of Python's most famous gotchas.</p>
        <p>The fix: default to <code>None</code> and create a fresh object inside.</p>`,
      examples: [
        {
          caption: 'The bug:',
          code: py`def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("apple"))
print(add_item("pear"))     # the apple is still there!`
        },
        {
          caption: 'The fix:',
          code: py`def add_item(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

print(add_item("apple"))
print(add_item("pear"))`
        }
      ]
    },
    {
      heading: '*args: any number of positional arguments',
      html: `
        <p>A parameter starting with <code>*</code> collects all extra positional arguments into a <b>tuple</b>. The name <code>args</code> is just a convention.</p>
        <p>In a <b>call</b>, <code>*</code> does the opposite: it <b>unpacks</b> a list or tuple into separate arguments.</p>`,
      examples: [
        {
          code: py`def total(*numbers):
    print("got:", numbers)
    return sum(numbers)

print(total(1, 2, 3))
print(total())
values = [4, 5, 6]
print(total(*values))         # unpack the list into 3 arguments
print(*values, sep=" | ")     # print takes *args too`
        }
      ]
    },
    {
      heading: '**kwargs: any number of keyword arguments',
      html: `
        <p><code>**</code> collects extra keyword arguments into a <b>dict</b>. In a call, <code>**d</code> unpacks a dict into keyword arguments.</p>
        <p>The full order of parameters is: normal ones, <code>*args</code>, keyword-only ones, <code>**kwargs</code>.</p>`,
      examples: [
        {
          code: py`def make_tag(name, *children, **attrs):
    attr_text = "".join(f' {k}="{v}"' for k, v in attrs.items())
    return f"<{name}{attr_text}>{''.join(children)}</{name}>"

print(make_tag("p", "Hello ", "world"))
print(make_tag("a", "click", href="/home", id="nav"))
options = {"class": "big", "title": "Hi"}
print(make_tag("div", "x", **options))`
        }
      ]
    },
    {
      heading: 'Keyword-only and positional-only parameters',
      html: `
        <ul>
          <li>Parameters after a bare <code>*</code> are <b>keyword-only</b>: callers must name them. Great for flags: <code>save(data, *, overwrite=False)</code>.</li>
          <li>Parameters before a <code>/</code> are <b>positional-only</b>: callers may not name them. Built-ins like <code>len(obj, /)</code> work this way.</li>
        </ul>`,
      examples: [
        {
          code: py`def connect(host, port=80, *, timeout=5, secure=False):
    return f"{host}:{port} timeout={timeout} secure={secure}"

print(connect("example.com", 443, secure=True))
try:
    connect("example.com", 443, 10, True)
except TypeError as e:
    print("TypeError:", e)

def clamp(value, /, low=0, high=100):
    return max(low, min(high, value))
print(clamp(150), clamp(-5, low=-10))`
        }
      ]
    },
    {
      heading: 'Type hints (a preview)',
      html: `
        <p>You can note the expected types of parameters and the return value. Python does <b>not</b> enforce them, but editors and tools use them to catch mistakes. Lesson 6.5 covers type hints fully.</p>`,
      examples: [
        {
          code: py`def repeat(text: str, times: int = 2) -> str:
    return text * times

print(repeat("ab"))
print(repeat.__annotations__)`
        }
      ]
    }
  ],
  mistakes: [
    'Using a list or dict as a default value. Use <code>None</code> and create it inside.',
    'Putting a positional argument after a keyword argument in a call.',
    'Forgetting that <code>*args</code> is a tuple and <code>**kwargs</code> is a dict.',
    'Passing a list where separate arguments are expected. Unpack it with <code>*</code>.'
  ],
  recap: [
    'Arguments match by position or by name; defaults make parameters optional.',
    'Never use a mutable default; use <code>None</code>.',
    '<code>*args</code> collects extra positional args (tuple), <code>**kwargs</code> extra keyword args (dict).',
    'In a call, <code>*list</code> and <code>**dict</code> unpack.',
    'After <code>*</code>: keyword-only. Before <code>/</code>: positional-only.'
  ],
  exercises: [
    {
      id: 'arg-average',
      title: 'Average of anything',
      instructions: `<p>Write <code>average(*nums)</code> that returns the average of any number of numbers, or <code>0</code> if none are given.</p>`,
      starter: py`def average(nums):
    return sum(nums) / len(nums)`,
      hint: 'Use *nums in the def. if not nums: return 0',
      solution: py`def average(*nums):
    if not nums:
        return 0
    return sum(nums) / len(nums)`,
      tests: py`
test('average(1, 2, 3)', lambda: assert_equal(average(1, 2, 3), 2.0))
test('average(10)', lambda: assert_equal(average(10), 10.0))
test('average()', lambda: assert_equal(average(), 0))
`
    },
    {
      id: 'arg-fix-default',
      title: 'Fix the shared default',
      instructions: `<p>This function remembers items between calls by accident. Fix it so each call without a <code>log</code> argument starts a fresh list, while passing your own list still works.</p>`,
      starter: py`def log_event(event, log=[]):
    log.append(event)
    return log`,
      hint: 'Default log to None. Inside: if log is None: log = []',
      solution: py`def log_event(event, log=None):
    if log is None:
        log = []
    log.append(event)
    return log`,
      tests: py`
def fresh():
    a = log_event("start")
    b = log_event("stop")
    assert_equal(b, ["stop"], "The second call should not see the first call's event.")
test('each call starts fresh', fresh)
def own():
    mine = ["x"]
    log_event("y", mine)
    assert_equal(mine, ["x", "y"])
test('your own list still works', own)
`
    },
    {
      id: 'arg-format-name',
      title: 'Keyword-only options',
      instructions: `<p>Write <code>format_name(first, last, *, upper=False, initial=False)</code>. It returns <code>"First Last"</code>. With <code>initial=True</code> the first name becomes its initial and a dot (<code>"A. Lovelace"</code>). With <code>upper=True</code> the whole result is in capitals. The options must be keyword-only.</p>`,
      starter: py`def format_name(first, last):
    return first + " " + last`,
      hint: 'def format_name(first, last, *, upper=False, initial=False): build name, then if upper: name = name.upper()',
      solution: py`def format_name(first, last, *, upper=False, initial=False):
    if initial:
        first = first[0] + "."
    name = f"{first} {last}"
    if upper:
        name = name.upper()
    return name`,
      tests: py`
test('plain', lambda: assert_equal(format_name("Ada", "Lovelace"), "Ada Lovelace"))
test('initial', lambda: assert_equal(format_name("Ada", "Lovelace", initial=True), "A. Lovelace"))
test('upper + initial', lambda: assert_equal(format_name("Ada", "Lovelace", upper=True, initial=True), "A. LOVELACE"))
test('options are keyword-only', lambda: assert_raises(TypeError, format_name, "Ada", "Lovelace", True))
`
    },
    {
      id: 'arg-kwargs',
      title: 'Build a query string',
      instructions: `<p>Write <code>query(base, **params)</code> that builds a web address: <code>query("/search", q="python", page=2)</code> returns <code>"/search?q=python&amp;page=2"</code>. Keep the order the parameters were given in. With no params, return <code>base</code> unchanged.</p>`,
      starter: py`def query(base, params):
    return base`,
      hint: 'if not params: return base. Otherwise base + "?" + "&".join(f"{k}={v}" for k, v in params.items())',
      solution: py`def query(base, **params):
    if not params:
        return base
    return base + "?" + "&".join(f"{k}={v}" for k, v in params.items())`,
      tests: py`
test('two params', lambda: assert_equal(query("/search", q="python", page=2), "/search?q=python&page=2"))
test('no params', lambda: assert_equal(query("/home"), "/home"))
test('from a dict', lambda: assert_equal(query("/x", **{"a": 1}), "/x?a=1"))
`
    }
  ],
  quiz: [
    { q: 'What is <code>args</code> inside <code>def f(*args)</code> when you call <code>f(1, 2)</code>?', options: ['[1, 2]', '(1, 2)', '{1, 2}', '1'], answer: 1, explain: '*args collects extra positional arguments into a tuple.' },
    { q: 'What is <code>kwargs</code> in <code>def f(**kwargs)</code> after <code>f(a=1)</code>?', options: ["{'a': 1}", "[('a', 1)]", '(a=1)', '1'], answer: 0, explain: '**kwargs collects keyword arguments into a dict.' },
    { q: 'Why is <code>def f(x, items=[])</code> risky?', options: ['Lists are slow', 'The same list is reused by every call', 'It is a SyntaxError', 'items cannot be changed'], answer: 1, explain: 'Defaults are created once, so a mutable default is shared.' },
    { q: 'In <code>def f(a, *, b)</code>, how must <code>b</code> be passed?', options: ['By position', 'By name, like b=2', 'Either way', 'It cannot be passed'], answer: 1, explain: 'Parameters after a bare * are keyword-only.' },
    { q: 'What does <code>print(*[1, 2, 3])</code> show?', options: ['[1, 2, 3]', '1 2 3', '123', '(1, 2, 3)'], answer: 1, explain: '* unpacks the list into three separate arguments.' }
  ],
  project: {
    id: 'arg-pizza',
    title: 'Project: Pizza order builder',
    instructions: `<p>Write <code>order(size, *toppings, crust="classic", extra_cheese=False, **notes)</code> that returns a dict describing a pizza order:</p>
      <pre>{"size": "large", "toppings": ["ham", "olives"], "crust": "thin",
 "extra_cheese": True, "price": 17.0, "notes": {"cut": "squares"}}</pre>
      <ul>
        <li>Base prices: <code>"small"</code> 8, <code>"medium"</code> 10, <code>"large"</code> 12. Any other size: raise <code>ValueError("Unknown size: X")</code>.</li>
        <li>Each topping adds 1.5. Extra cheese adds 2. A <code>"stuffed"</code> crust adds 3.</li>
        <li><code>toppings</code> is a list in the given order, with duplicates removed (keep the first).</li>
        <li><code>crust</code> and <code>extra_cheese</code> must be keyword-only (they come after <code>*toppings</code>, so they are).</li>
      </ul>
      <p>Then write <code>receipt(o)</code> that returns e.g. <code>"large thin pizza with ham, olives + extra cheese: $17.00"</code> (or <code>"... with no toppings ..."</code> if there are none; leave out <code>" + extra cheese"</code> when false).</p>`,
    starter: py`PRICES = {"small": 8, "medium": 10, "large": 12}

def order(size, toppings, crust="classic", extra_cheese=False):
    pass

def receipt(o):
    pass`,
    hint: 'raise ValueError(f"Unknown size: {size}") if size not in PRICES. unique = list(dict.fromkeys(toppings)). price = PRICES[size] + 1.5 * len(unique) + (2 if extra_cheese else 0) + (3 if crust == "stuffed" else 0).',
    solution: py`PRICES = {"small": 8, "medium": 10, "large": 12}

def order(size, *toppings, crust="classic", extra_cheese=False, **notes):
    if size not in PRICES:
        raise ValueError(f"Unknown size: {size}")
    unique = list(dict.fromkeys(toppings))
    price = PRICES[size] + 1.5 * len(unique)
    if extra_cheese:
        price += 2
    if crust == "stuffed":
        price += 3
    return {"size": size, "toppings": unique, "crust": crust,
            "extra_cheese": extra_cheese, "price": price, "notes": notes}

def receipt(o):
    tops = ", ".join(o["toppings"]) if o["toppings"] else "no toppings"
    cheese = " + extra cheese" if o["extra_cheese"] else ""
    return f"{o['size']} {o['crust']} pizza with {tops}{cheese}: \${o['price']:.2f}"`,
    tests: py`
o = order("large", "ham", "olives", "ham", crust="thin", extra_cheese=True, cut="squares")
test('size, toppings, crust', lambda: assert_equal((o["size"], o["toppings"], o["crust"]), ("large", ["ham", "olives"], "thin")))
test('price', lambda: assert_equal(o["price"], 17.0))
test('notes', lambda: assert_equal(o["notes"], {"cut": "squares"}))
test('stuffed crust', lambda: assert_equal(order("small", crust="stuffed")["price"], 11))
test('unknown size', lambda: assert_raises(ValueError, order, "huge", match="Unknown size: huge"))
test('crust is keyword-only', lambda: assert_equal(order("small", "thin")["toppings"], ["thin"]))
test('receipt', lambda: assert_equal(receipt(o), "large thin pizza with ham, olives + extra cheese: $17.00"))
test('receipt (plain)', lambda: assert_equal(receipt(order("medium")), "medium classic pizza with no toppings: $10.00"))
`,
    stretch: ['Add a <code>discount</code> keyword-only parameter (a percent).', 'Let <code>notes</code> appear on the receipt.']
  }
});
