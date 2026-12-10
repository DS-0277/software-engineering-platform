window.LESSONS.push({
  id: 'decorators',
  title: 'Decorators',
  summary: 'Wrap functions with extra behaviour: how the @ syntax works, writing decorators with *args/**kwargs, functools.wraps, decorators with arguments, stacking, class decorators and real-world uses.',
  sections: [
    {
      heading: 'Functions wrapping functions',
      html: `
        <p>A <b>decorator</b> is a function that takes a function and returns a <b>new</b> function, usually one that adds something before or after calling the original. It builds on two ideas from Chapter 3: functions are values, and closures remember variables.</p>
        <p><code>@decorator</code> above a <code>def</code> is just a short way to write <code>func = decorator(func)</code>.</p>`,
      examples: [
        {
          code: py`def announce(func):
    def wrapper():
        print(f">> calling {func.__name__}")
        result = func()
        print(f"<< {func.__name__} finished")
        return result
    return wrapper

def greet():
    print("Hello!")
    return 42

greet = announce(greet)        # decorating by hand
print(greet())

@announce                      # exactly the same, with @
def wave():
    print("*waves*")

wave()`
        }
      ]
    },
    {
      heading: 'Any arguments, and functools.wraps',
      html: `
        <p>To decorate functions that take arguments, give the wrapper <code>*args, **kwargs</code> and pass them on. Always add <code>@functools.wraps(func)</code> to the wrapper: it copies the original's name and docstring, so debugging and <code>help()</code> still show the right thing.</p>`,
      examples: [
        {
          code: py`import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        shown = [repr(a) for a in args] + [f"{k}={v!r}" for k, v in kwargs.items()]
        result = func(*args, **kwargs)
        print(f"{func.__name__}({', '.join(shown)}) -> {result!r}")
        return result
    return wrapper

@log_calls
def add(a, b):
    """Add two numbers."""
    return a + b

@log_calls
def greet(name, punctuation="!"):
    return f"Hi {name}{punctuation}"

add(2, 3)
greet("Ada", punctuation="?")
print(add.__name__, "|", add.__doc__)`
        }
      ]
    },
    {
      heading: 'Useful decorators',
      html: `
        <p>Decorators shine for behaviour you want on <b>many</b> functions without repeating it: timing, logging, caching, retrying, checking permissions or input.</p>`,
      examples: [
        {
          caption: 'Timing and retrying. time.sleep here uses this course\'s simulated clock, so it finishes instantly.',
          code: py`import functools, time, random

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.perf_counter() - start:.2f}s")
        return result
    return wrapper

@timer
def slow_report():
    time.sleep(1.5)
    return "report ready"

print(slow_report())

random.seed(7)
def retry(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        for attempt in range(1, 4):
            try:
                return func(*args, **kwargs)
            except ConnectionError as e:
                print(f"  attempt {attempt} failed: {e}")
        raise ConnectionError("gave up after 3 attempts")
    return wrapper

@retry
def flaky_download():
    if random.random() < 0.6:
        raise ConnectionError("timeout")
    return "data!"

print(flaky_download())`
        }
      ]
    },
    {
      heading: 'Decorators with arguments',
      html: `
        <p>To write <code>@retry(times=5)</code>, add one more layer: a function that takes the settings and <b>returns a decorator</b>. Three levels: settings, then the function, then the call.</p>`,
      examples: [
        {
          code: py`import functools

def repeat(times):                    # 1. takes the settings
    def decorator(func):              # 2. takes the function
        @functools.wraps(func)
        def wrapper(*args, **kwargs): # 3. takes the call's arguments
            return [func(*args, **kwargs) for _ in range(times)]
        return wrapper
    return decorator

@repeat(3)
def roll():
    return "🎲"

print(roll())

def require_role(role):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(user, *args, **kwargs):
            if role not in user.get("roles", []):
                raise PermissionError(f"{user['name']} needs role {role!r}")
            return func(user, *args, **kwargs)
        return wrapper
    return decorator

@require_role("admin")
def delete_everything(user):
    return f"{user['name']} deleted everything"

print(delete_everything({"name": "Ada", "roles": ["admin"]}))
try:
    delete_everything({"name": "Bob", "roles": []})
except PermissionError as e:
    print("PermissionError:", e)`
        }
      ]
    },
    {
      heading: 'Stacking, and decorators you already know',
      html: `
        <p>Several decorators can be stacked. They apply from the <b>bottom up</b> (the one nearest the <code>def</code> wraps first), and run from the top down when called.</p>
        <p>You have already used built-in decorators: <code>@property</code>, <code>@classmethod</code>, <code>@staticmethod</code>, <code>@dataclass</code>, <code>@functools.cache</code>. A decorator can even be applied to a class, as <code>@dataclass</code> is, or be used to <b>register</b> functions, as web frameworks like Flask do with <code>@app.route("/")</code>.</p>`,
      examples: [
        {
          code: py`def bold(f):
    return lambda: "<b>" + f() + "</b>"

def italic(f):
    return lambda: "<i>" + f() + "</i>"

@bold
@italic                 # applied first
def hello():
    return "hello"

print(hello())

# A registry, the way web frameworks map URLs to functions
routes = {}
def route(path):
    def register(func):
        routes[path] = func
        return func       # return it unchanged
    return register

@route("/")
def home():
    return "Welcome!"

@route("/about")
def about():
    return "About us"

for path in ["/", "/about"]:
    print(path, "->", routes[path]())`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting to <code>return wrapper</code> from the decorator, so the function becomes None.',
    'Forgetting to <code>return</code> the original function\'s result inside the wrapper.',
    'Leaving out <code>*args, **kwargs</code>, so the decorated function rejects its arguments.',
    'Skipping <code>@functools.wraps</code>, so every decorated function is called "wrapper".',
    'Writing <code>@repeat</code> instead of <code>@repeat(3)</code> for a decorator that takes arguments.'
  ],
  recap: [
    '<code>@deco</code> means <code>func = deco(func)</code>.',
    'A decorator returns a wrapper that calls the original with <code>*args, **kwargs</code>.',
    'Use <code>@functools.wraps(func)</code> on every wrapper.',
    'Decorators with settings need three levels of functions.',
    'Stacked decorators apply bottom-up; registries return the function unchanged.'
  ],
  exercises: [
    {
      id: 'dec-shout',
      title: 'A simple decorator',
      instructions: `<p>Write a decorator <code>shout</code> that makes a function's (string) result upper case and adds <code>"!"</code>. It must work for functions with any arguments and keep the original name with <code>functools.wraps</code>.</p>`,
      starter: py`import functools

def shout(func):
    pass

@shout
def greet(name, greeting="hello"):
    return f"{greeting} {name}"

print(greet("ada"))`,
      hint: '@functools.wraps(func) def wrapper(*args, **kwargs): return func(*args, **kwargs).upper() + "!"; return wrapper',
      solution: py`import functools

def shout(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper() + "!"
    return wrapper

@shout
def greet(name, greeting="hello"):
    return f"{greeting} {name}"

print(greet("ada"))`,
      tests: py`
test('positional', lambda: assert_equal(greet("ada"), "HELLO ADA!"))
test('keyword', lambda: assert_equal(greet("bo", greeting="hey"), "HEY BO!"))
test('keeps name', lambda: assert_equal(greet.__name__, "greet"))
`
    },
    {
      id: 'dec-count',
      title: 'Count the calls',
      instructions: `<p>Write a decorator <code>counted</code> that counts how many times the function is called, storing the number in an attribute <code>calls</code> on the wrapper (start at 0).</p>`,
      starter: py`import functools

def counted(func):
    pass

@counted
def ping():
    return "pong"

ping(); ping(); ping()
print(ping.calls)`,
      hint: 'Inside wrapper: wrapper.calls += 1. After defining wrapper: wrapper.calls = 0.',
      solution: py`import functools

def counted(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper

@counted
def ping():
    return "pong"

ping(); ping(); ping()
print(ping.calls)`,
      tests: py`
test('printed 3', lambda: assert_equal(output(), ["3"]))
@counted
def double(x): return x * 2
def fresh():
    assert_equal(double.calls, 0)
    assert_equal(double(4), 8)
    assert_equal(double.calls, 1)
test('separate counter per function', fresh)
`
    },
    {
      id: 'dec-validate',
      title: 'Validate arguments',
      instructions: `<p>Write a decorator that takes an argument, <code>at_least(minimum)</code>. The decorated function raises <code>ValueError</code> if <b>any</b> positional argument of the decorated function is a number smaller than <code>minimum</code>.</p>`,
      starter: py`import functools

def at_least(minimum):
    pass

@at_least(0)
def area(w, h):
    return w * h

print(area(3, 4))`,
      hint: 'Three levels: def at_least(minimum): def decorator(func): @functools.wraps(func) def wrapper(*args, **kwargs): ... return decorator',
      solution: py`import functools

def at_least(minimum):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for a in args:
                if isinstance(a, (int, float)) and a < minimum:
                    raise ValueError(f"{a} is below {minimum}")
            return func(*args, **kwargs)
        return wrapper
    return decorator

@at_least(0)
def area(w, h):
    return w * h

print(area(3, 4))`,
      tests: py`
test('ok', lambda: assert_equal(area(3, 4), 12))
test('negative', lambda: assert_raises(ValueError, area, -1, 4))
@at_least(18)
def enter(age): return "welcome"
test('other minimum', lambda: (assert_equal(enter(30), "welcome"), assert_raises(ValueError, enter, 12)))
test('keeps name', lambda: assert_equal(area.__name__, "area"))
`
    },
    {
      id: 'dec-cache',
      title: 'Build your own cache',
      instructions: `<p>Write a decorator <code>memo</code> that remembers results in a dict keyed by the positional arguments, like <code>functools.cache</code>, without using functools.cache. Then <code>@memo</code> on the slow recursive <code>fib</code> should make <code>fib(80)</code> instant.</p>`,
      starter: py`import functools

def memo(func):
    pass

@memo
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(30))`,
      hint: 'cache = {} inside memo. In wrapper(*args): if args not in cache: cache[args] = func(*args). return cache[args].',
      solution: py`import functools

def memo(func):
    cache = {}
    @functools.wraps(func)
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]
    return wrapper

@memo
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(30))`,
      tests: py`
test('fib(30)', lambda: assert_equal(fib(30), 832040))
def fast():
    assert_true("cache" in source and "functools.cache" not in source and "lru_cache" not in source, "Write the cache yourself with a dict.")
    assert_equal(fib(80), 23416728348467685)
test('fib(80) is fast', fast)
`
    }
  ],
  quiz: [
    { q: 'What is <code>@deco</code> above <code>def f</code> short for?', options: ['f = deco', 'f = deco(f)', 'deco = f(deco)', 'f(deco)'], answer: 1, explain: 'The decorator receives f and its return value replaces f.' },
    { q: 'Why does the wrapper use <code>*args, **kwargs</code>?', options: ['Speed', 'So it accepts and passes on any arguments', 'It is required syntax', 'To make it a generator'], answer: 1, explain: 'One wrapper then works for functions of any signature.' },
    { q: 'What does <code>functools.wraps</code> fix?', options: ['Errors', 'The wrapper takes on the original name and docstring', 'Speed', 'Recursion'], answer: 1, explain: 'Without it every decorated function is named "wrapper".' },
    { q: 'How many nested functions does <code>@retry(times=3)</code> usually need?', options: ['1', '2', '3', '4'], answer: 2, explain: 'Settings -> decorator(func) -> wrapper(*args).' },
    { q: 'With <code>@a</code> then <code>@b</code> above a def, which wraps the function first?', options: ['a', 'b', 'both at once', 'neither'], answer: 1, explain: 'The decorator closest to def applies first: f = a(b(f)).' },
    { q: 'Which of these is a decorator?', options: ['@property', 'lambda', 'yield', 'with'], answer: 0, explain: 'property, classmethod, staticmethod, dataclass, cache: all decorators.' }
  ],
  project: {
    id: 'dec-toolkit',
    title: 'Project: A decorator toolkit',
    instructions: `<p>Write three reusable decorators and use them together.</p>
      <ul>
        <li><code>audit(log)</code>: appends <code>"name(args) -> result"</code> to the list <code>log</code> after each successful call (args shown with <code>repr</code>, joined by <code>", "</code>, positional only), or <code>"name(args) !! ErrorType"</code> when the call raises, then re-raises.</li>
        <li><code>retry(times, on=Exception)</code>: tries the call up to <code>times</code> times when it raises <code>on</code>; re-raises the last error if all fail.</li>
        <li><code>rate_limit(max_calls)</code>: after <code>max_calls</code> calls, raises <code>RuntimeError("rate limit")</code> instead of calling.</li>
      </ul>
      <p>All must use <code>functools.wraps</code>.</p>`,
    starter: py`import functools

def audit(log):
    pass

def retry(times, on=Exception):
    pass

def rate_limit(max_calls):
    pass`,
    hint: 'audit: try: result = func(*args) except Exception as e: log.append(...); raise. retry: for attempt in range(times): try: return func(...) except on as e: last = e; then raise last.',
    solution: py`import functools

def audit(log):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args):
            shown = f"{func.__name__}({', '.join(repr(a) for a in args)})"
            try:
                result = func(*args)
            except Exception as e:
                log.append(f"{shown} !! {type(e).__name__}")
                raise
            log.append(f"{shown} -> {result!r}")
            return result
        return wrapper
    return decorator

def retry(times, on=Exception):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            last = None
            for _ in range(times):
                try:
                    return func(*args, **kwargs)
                except on as e:
                    last = e
            raise last
        return wrapper
    return decorator

def rate_limit(max_calls):
    def decorator(func):
        calls = 0
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            nonlocal calls
            if calls >= max_calls:
                raise RuntimeError("rate limit")
            calls += 1
            return func(*args, **kwargs)
        return wrapper
    return decorator`,
    tests: py`
log = []
@audit(log)
def div(a, b): return a / b
def auditing():
    div(6, 3)
    try:
        div(1, 0)
    except ZeroDivisionError:
        pass
    assert_equal(log, ["div(6, 3) -> 2.0", "div(1, 0) !! ZeroDivisionError"])
test('audit', auditing)
attempts = []
@retry(3, on=ValueError)
def shaky():
    attempts.append(1)
    if len(attempts) < 3:
        raise ValueError("not yet")
    return "ok"
test('retry succeeds on 3rd', lambda: (assert_equal(shaky(), "ok"), assert_equal(len(attempts), 3)))
@retry(2, on=ValueError)
def broken(): raise ValueError("never")
test('retry gives up', lambda: assert_raises(ValueError, broken, match="never"))
@retry(5, on=ValueError)
def other(): raise KeyError("x")
test('other errors pass straight through', lambda: assert_raises(KeyError, other))
@rate_limit(2)
def api(): return "data"
test('rate limit', lambda: (assert_equal(api(), "data"), assert_equal(api(), "data"), assert_raises(RuntimeError, api, match="rate limit")))
test('wraps', lambda: assert_equal((div.__name__, shaky.__name__, api.__name__), ("div", "shaky", "api")))
`,
    stretch: ['Add <code>timeout</code>-style behaviour using the course\'s simulated clock.', 'Write <code>@validate_types</code> using <code>inspect.signature</code> and type hints.']
  }
});
