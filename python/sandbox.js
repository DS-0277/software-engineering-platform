/*
 * sandbox.js: the Python side of the Python course's runner.
 *
 * window.PY_SANDBOX is Python source. It is run once inside Pyodide (real
 * CPython compiled to WebAssembly) and defines _sandbox_run(...). The browser
 * (python/pyrunner.js) and the Node checks (tests/verify-python.js) both use it,
 * so a lesson behaves exactly the same in both places.
 *
 * What the learner's code gets:
 *   - print() and input() (input reads the lines typed in the Input box)
 *   - time.sleep() that returns at once but moves a "virtual clock" forward
 *   - asyncio.run() on a virtual clock: asyncio.sleep(2) is instant, but the
 *     ORDER of events is exactly like real Python
 *   - a fresh folder for every run, so open() can read and write files
 *
 * Helpers for lesson checks (the `tests` of an exercise, written in Python):
 *   test(name, fn) or @test(name)     assert_equal(actual, expected)
 *   assert_close(a, b)  assert_true(x, msg)  assert_raises(Error, fn, *args, match=...)
 *   output()            lines your code printed (before the checks ran)
 *   captured(fn, *args) lines printed while calling fn(*args)
 *   uses('For', 'ListComp', ...)  True when the code contains that syntax
 *   calls('sorted')     True when the code calls a function with that name
 *   source              the learner's code as a string
 */
(window.PY_SANDBOX = String.raw`
import sys, io, os, ast, json, time, shutil, builtins, traceback, asyncio, importlib, warnings
import asyncio.events as _aev

# ---------------------------------------------------------------- virtual clock
_V = [0.0]
_rt, _rm, _rp = time.time, time.monotonic, time.perf_counter
def _sleep(seconds):
    if seconds < 0:
        raise ValueError("sleep length must be non-negative")
    _V[0] += seconds
time.sleep = _sleep
time.time = lambda: _rt() + _V[0]
time.monotonic = lambda: _rm() + _V[0]
time.perf_counter = lambda: _rp() + _V[0]

class _VirtualLoop(asyncio.BaseEventLoop):
    """An event loop whose clock jumps straight to the next timer."""
    def __init__(self):
        super().__init__()
        self._vt = 0.0
        self._selector = self
    def time(self):
        return self._vt
    def select(self, timeout):
        if timeout is None:
            raise RuntimeError("Your program is waiting for something that never happens "
                               "(an await that never finishes). Is a task or future never completed?")
        if timeout > 0:
            self._vt += timeout
            _V[0] += timeout
        return []
    def _process_events(self, events):
        pass
    def _write_to_self(self):
        pass

class _Policy(_aev.BaseDefaultEventLoopPolicy):
    _loop_factory = _VirtualLoop
asyncio.set_event_loop_policy(_Policy())

def _asyncio_run(main, *, debug=None, loop_factory=None):
    """asyncio.run() on the virtual clock (Pyodide's own version needs a browser feature)."""
    if not asyncio.iscoroutine(main):
        raise ValueError("a coroutine was expected, got %r" % (main,))
    loop = _VirtualLoop()
    outer = _aev._get_running_loop()
    _aev._set_running_loop(None)
    asyncio.set_event_loop(loop)
    try:
        return loop.run_until_complete(main)
    finally:
        try:
            pending = [t for t in asyncio.all_tasks(loop) if not t.done()]
            for t in pending:
                t.cancel()
            if pending:
                loop.run_until_complete(asyncio.gather(*pending, return_exceptions=True))
            loop.run_until_complete(loop.shutdown_asyncgens())
        finally:
            asyncio.set_event_loop(None)
            loop.close()
            _aev._set_running_loop(outer)
asyncio.run = _asyncio_run

# ---------------------------------------------------------------- output
MAX_LINES = 1000
_lines = []
_partial = {"log": "", "error": "", "warn": ""}

def _emit(kind, text):
    buf = _partial[kind] + text
    parts = buf.split("\n")
    _partial[kind] = parts.pop()
    for p in parts:
        _add(kind, p)

def _add(kind, text):
    if len(_lines) == MAX_LINES:
        _lines.append({"type": "warn", "text": "(too many lines, the rest are hidden)"})
    if len(_lines) >= MAX_LINES:
        return
    if len(text) > 5000:
        text = text[:5000] + " ..."
    _lines.append({"type": kind, "text": text})

def _flush():
    for k in ("log", "error", "warn"):
        if _partial[k]:
            _add(k, _partial[k])
            _partial[k] = ""

class _Stream(io.TextIOBase):
    def __init__(self, kind):
        self.kind = kind
    def writable(self):
        return True
    def write(self, s):
        s = str(s)
        _emit(self.kind, s)
        return len(s)
    def flush(self):
        pass

def _showwarning(message, category, filename, lineno, file=None, line=None):
    where = "Line %d: " % lineno if filename == "<your code>" else ""
    _flush()
    _add("warn", where + category.__name__ + ": " + str(message))
warnings.showwarning = _showwarning

_inputs = []
class _NoInput(Exception):
    pass

def _input(prompt=""):
    sys.stdout.write(str(prompt))
    if not _inputs:
        _flush()
        raise _NoInput("input() asked for a value, but there is no typed input left. "
                       "Type your answers in the Input box under the editor, one per line.")
    value = _inputs.pop(0)
    sys.stdout.write(value + "\n")
    return value

# ---------------------------------------------------------------- friendly errors
TIPS = [
    ("NameError", "is not defined", "Check the spelling (capital letters matter), and make sure the name is created before this line."),
    ("UnboundLocalError", "", "You assign to this name inside the function, so Python treats it as a new local name. Use a different name, or the global / nonlocal keyword."),
    ("TypeError", "can only concatenate str", "You cannot join text and a number with +. Convert the number with str(), or use an f-string."),
    ("TypeError", "unsupported operand type", "These two types cannot be combined with this operator. Convert one of them first (int(), float(), str())."),
    ("TypeError", "positional argument", "The function was called with the wrong number of arguments. Compare the call with the def line."),
    ("TypeError", "'NoneType' object", "Something is None where a real value was expected. Did a function forget to return?"),
    ("TypeError", "not subscriptable", "You used [ ] on a value that is not a list, string, tuple or dict."),
    ("TypeError", "not callable", "You put ( ) after something that is not a function. Did you reuse a function's name for a variable?"),
    ("TypeError", "not iterable", "A for loop (and list(), sum(), ...) needs something to loop over, such as a list, string or range."),
    ("TypeError", "unhashable", "Lists, dicts and sets cannot be dict keys or set items. Use a tuple instead."),
    ("ValueError", "invalid literal for int()", "int() only understands whole numbers written as text, like '42'."),
    ("ValueError", "could not convert string to float", "float() only understands numbers written as text, like '3.5'."),
    ("ValueError", "too many values to unpack", "There are more values than names on the left of the =."),
    ("ValueError", "not enough values to unpack", "There are fewer values than names on the left of the =."),
    ("IndexError", "out of range", "Positions start at 0, so the last item is at len(...) - 1."),
    ("KeyError", "", "The dictionary has no such key. Check the spelling, or use .get(key) for a safe lookup."),
    ("AttributeError", "", "This value has no attribute or method with that name. Check the spelling and the value's type."),
    ("ZeroDivisionError", "", "You divided by zero. Check the value before dividing."),
    ("RecursionError", "", "A function kept calling itself forever. Is the base case missing or never reached?"),
    ("ModuleNotFoundError", "", "That module is not available here. This course runs offline with the Python standard library only."),
    ("IndentationError", "", "Python uses indentation to group code. Line the block up with 4 spaces, and put an indented block after every line that ends with a colon."),
    ("TabError", "", "Mix of tabs and spaces. Use spaces only (the Tab key in this editor inserts spaces)."),
    ("SyntaxError", "", "Look for a missing colon after if/for/def/while, a missing bracket or quote, or a typo."),
]

def _tip(name, msg):
    for n, part, tip in TIPS:
        if n == name and part in msg:
            return tip
    return ""

def _user_line(exc):
    line = None
    for fr in traceback.extract_tb(exc.__traceback__):
        if fr.filename == "<your code>":
            line = fr.lineno
    return line

def _friendly(exc):
    name = type(exc).__name__
    if isinstance(exc, (_NoInput, _TooLong)):
        return str(exc)
    if isinstance(exc, SyntaxError):
        msg = exc.msg or "invalid syntax"
        where = "Line %d: " % exc.lineno if exc.lineno and exc.filename == "<your code>" else ""
        text = where + name + ": " + msg
    else:
        msg = str(exc)
        line = _user_line(exc)
        where = "Line %d: " % line if line else ""
        text = where + name + (": " + msg if msg else "")
    tip = _tip(name, msg)
    return text + ("\n" + tip if tip else "")

# ---------------------------------------------------------------- check helpers
class _CheckFailed(Exception):
    pass

def _short(v):
    r = repr(v)
    return r if len(r) <= 300 else r[:300] + "..."

def _same(a, b):
    try:
        if isinstance(a, bool) or isinstance(b, bool):
            return type(a) is type(b) and a == b
        num = (int, float)
        if isinstance(a, num) and isinstance(b, num):
            return a == b or (isinstance(b, float) and abs(a - b) <= 1e-9 * max(1.0, abs(b)))
        return (isinstance(a, type(b)) or isinstance(b, type(a))) and bool(a == b)
    except Exception:
        return False

def _make_helpers(code, queue, mark):
    def test(name, fn=None):
        if fn is None:
            def deco(f):
                queue.append((name, f))
                return f
            return deco
        queue.append((name, fn))
    def assert_equal(actual, expected, msg=None):
        if not _same(actual, expected):
            text = "Expected %s but got %s." % (_short(expected), _short(actual))
            if actual is None and expected is not None:
                text += " (Did you forget to return a value?)"
            elif type(actual) != type(expected) and actual == expected:
                text += " (Same value, but a %s instead of a %s.)" % (type(actual).__name__, type(expected).__name__)
            raise _CheckFailed((msg + " " if msg else "") + text)
    def assert_close(actual, expected, tol=1e-6, msg=None):
        try:
            ok = abs(actual - expected) <= tol
        except Exception:
            ok = False
        if not ok:
            raise _CheckFailed((msg + " " if msg else "") + "Expected about %s but got %s." % (_short(expected), _short(actual)))
    def assert_true(cond, msg=None):
        if not cond:
            raise _CheckFailed(msg or "This check did not pass.")
    def assert_raises(exc_type, fn, *args, match=None, **kwargs):
        try:
            fn(*args, **kwargs)
        except exc_type as e:
            if match is not None and match not in str(e):
                raise _CheckFailed("Expected the error message to mention %r but it was %r." % (match, str(e)))
            return e
        except _CheckFailed:
            raise
        except Exception as e:
            raise _CheckFailed("Expected %s but got %s: %s" % (exc_type.__name__, type(e).__name__, e))
        raise _CheckFailed("Expected %s to be raised, but nothing was raised." % exc_type.__name__)
    def output():
        return [l["text"] for l in _lines[:mark[0]] if l["type"] == "log"]
    def captured(fn, *args, **kwargs):
        _flush()
        start = len(_lines)
        fn(*args, **kwargs)
        _flush()
        got = [l["text"] for l in _lines[start:] if l["type"] == "log"]
        del _lines[start:]
        return got
    try:
        tree = ast.parse(code)
        nodes = [type(n).__name__ for n in ast.walk(tree)]
        called = set()
        for n in ast.walk(tree):
            if isinstance(n, ast.Call):
                f = n.func
                if isinstance(f, ast.Name):
                    called.add(f.id)
                elif isinstance(f, ast.Attribute):
                    called.add(f.attr)
    except SyntaxError:
        nodes, called = [], set()
    def uses(*kinds):
        return all(k in nodes for k in kinds)
    def calls(*names):
        return all(n in called for n in names)
    return dict(test=test, assert_equal=assert_equal, assert_close=assert_close, assert_true=assert_true,
                assert_raises=assert_raises, output=output, captured=captured, uses=uses, calls=calls, source=code)

# ---------------------------------------------------------------- the runner
WORK = "/home/pyodide/work"
_base_modules = set(sys.modules)
_base_path = list(sys.path)

def _reset(inputs, files):
    del _lines[:]
    _partial["log"] = _partial["error"] = _partial["warn"] = ""
    del _inputs[:]
    _inputs.extend(str(x) for x in inputs)
    for name in list(sys.modules):
        if name not in _base_modules:
            mod = sys.modules.get(name)
            f = getattr(mod, "__file__", None) or ""
            if f.startswith(WORK) or f.startswith("<"):
                del sys.modules[name]
    os.chdir("/")
    shutil.rmtree(WORK, ignore_errors=True)
    os.makedirs(WORK)
    for name, text in files.items():
        p = os.path.join(WORK, name)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as fh:
            fh.write(text)
    os.chdir(WORK)
    sys.path[:] = [WORK] + _base_path
    importlib.invalidate_caches()
    sys.setrecursionlimit(1000)
    _V[0] = 0.0
    asyncio.set_event_loop_policy(_Policy())
    warnings.resetwarnings()
    warnings.simplefilter("default")
    warnings.showwarning = _showwarning

# A time limit for places that cannot stop a worker (the Node checks).
# The browser does not use this: it stops the whole worker instead.
_LIMIT = [0]
class _TooLong(BaseException):
    pass
def _sandbox_set_limit(seconds):
    _LIMIT[0] = seconds
def _tracer(start):
    def local(frame, event, arg):
        if _rm() - start > _LIMIT[0]:
            raise _TooLong("Your code ran for more than %d seconds, so it was stopped. Do you have a loop that never ends?" % _LIMIT[0])
        return local
    def glob(frame, event, arg):
        if frame.f_code.co_filename in ("<your code>", "<checks>"):
            return local
        return None
    return glob

def _sandbox_run(code, tests="", inputs_json="[]", files_json="{}"):
    _reset(json.loads(inputs_json), json.loads(files_json))
    if _LIMIT[0]:
        sys.settrace(_tracer(_rm()))
    real = (sys.stdout, sys.stderr, builtins.input)
    sys.stdout, sys.stderr, builtins.input = _Stream("log"), _Stream("error"), _input
    error = None
    results = []
    ran_tests = False
    mark = [None]
    try:
        try:
            compiled = compile(code, "<your code>", "exec")
        except (SyntaxError, ValueError) as e:
            return json.dumps({"logs": [], "results": [], "error": _friendly(e), "ranTests": False})
        ns = {"__name__": "__main__", "__builtins__": builtins}
        try:
            exec(compiled, ns)
        except SystemExit:
            pass
        except BaseException as e:
            error = _friendly(e)
        _flush()
        mark[0] = len(_lines)
        if tests and error is None:
            ran_tests = True
            queue = []
            tns = dict(ns)
            tns.update(_make_helpers(code, queue, mark))
            try:
                exec(compile(tests, "<checks>", "exec"), tns)
            except BaseException as e:
                error = "Something went wrong while checking your code: " + _friendly(e)
            for name, fn in queue:
                try:
                    fn()
                    results.append({"name": name, "pass": True})
                except _CheckFailed as e:
                    results.append({"name": name, "pass": False, "message": str(e)})
                except AssertionError as e:
                    results.append({"name": name, "pass": False, "message": str(e) or "This check did not pass."})
                except BaseException as e:
                    results.append({"name": name, "pass": False, "message": _friendly(e)})
        _flush()
    finally:
        sys.stdout, sys.stderr, builtins.input = real
        sys.settrace(None)
    shown = _lines if mark[0] is None else _lines[:mark[0]]
    return json.dumps({"logs": shown, "results": results, "error": error, "ranTests": ran_tests})
`);
