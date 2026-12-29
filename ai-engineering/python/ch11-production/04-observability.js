/* Python version of lessons/ch11-production/04-observability.js: the code, and the words that differ. */
window.PY_LESSON('observability', {
  examples: [
    py`
# Alert when a metric jumps compared with the same hour last week.
def jump(now, baseline, ratio=2, min_count=20):
    if now >= min_count and now >= baseline * ratio:
        return f"ALERT: {now} vs usual {baseline}"
    return None

print(jump(240, 2), "(promise guard trips)")
print(jump(31, 25), "(thumbs down)")
print(jump(8, 1), "(too few to judge)")
`
  ],
  tasks: {
    'obs-tree': {
      instructions: `<p>A trace is a flat list of spans. Each span is a dict with <code>"id"</code>, <code>"parent"</code>, <code>"name"</code> and <code>"ms"</code>, and sometimes <code>"tokens_in"</code>, <code>"tokens_out"</code> and <code>"cost"</code> (0 when missing). The root has <code>"parent": None</code>. Write <code>summarise(spans)</code> returning a dict with:</p>
<ul>
  <li><code>total</code>: the root's <code>ms</code>;</li>
  <li><code>slowest</code>: the name of the slowest span that has <b>no children</b> (a leaf), so that parent spans do not hide the real culprit;</li>
  <li><code>tokens</code>: <code>{"in": ..., "out": ...}</code> summed over all spans;</li>
  <li><code>cost</code>: summed over all spans, rounded to 4 decimals;</li>
  <li><code>depth</code>: the number of levels (a root alone is 1).</li>
</ul>`,
      hint: "Collect the set of parent ids first; a leaf's id is not in it. A small recursive function gives the depth of a span: 1 for the root, otherwise 1 + the depth of its parent.",
      starter: py`
def summarise(spans):
    pass
`,
      solution: py`
def summarise(spans):
    by_id = {s["id"]: s for s in spans}
    parents = {s["parent"] for s in spans}
    root = next(s for s in spans if s["parent"] is None)
    leaves = [s for s in spans if s["id"] not in parents]

    def depth(span):
        return 1 if span["parent"] is None else 1 + depth(by_id[span["parent"]])

    def total(key):
        return sum(s.get(key, 0) for s in spans)

    return {
        "total": root["ms"],
        "slowest": max(leaves, key=lambda s: s["ms"])["name"],
        "tokens": {"in": total("tokens_in"), "out": total("tokens_out")},
        "cost": round(total("cost"), 4),
        "depth": max(depth(s) for s in spans),
    }
`,
      demo: py`
print(summarise([
    {"id": 1, "parent": None, "name": "request", "ms": 900},
    {"id": 2, "parent": 1, "name": "llm", "ms": 800, "tokens_in": 100, "tokens_out": 20, "cost": 0.001},
]))
`,
      tests: py`
SPANS = [
    {"id": 1, "parent": None, "name": "request", "ms": 4100},
    {"id": 2, "parent": 1, "name": "retrieval", "ms": 310},
    {"id": 3, "parent": 2, "name": "embed", "ms": 40, "tokens_in": 8, "cost": 0.00001},
    {"id": 4, "parent": 2, "name": "search", "ms": 210},
    {"id": 5, "parent": 1, "name": "llm 1", "ms": 1900, "tokens_in": 3210, "tokens_out": 48, "cost": 0.0104},
    {"id": 6, "parent": 1, "name": "get_order", "ms": 180},
    {"id": 7, "parent": 1, "name": "llm 2", "ms": 1600, "tokens_in": 3402, "tokens_out": 96, "cost": 0.0117},
]
def span(id, parent, name, ms): return {"id": id, "parent": parent, "name": name, "ms": ms}
@test("summary")
def _(): assert_equal(summarise(SPANS), {"total": 4100, "slowest": "llm 1", "tokens": {"in": 6620, "out": 144}, "cost": 0.0221, "depth": 3})
@test("parents do not count as slowest")
def _(): assert_equal(summarise([span("a", None, "root", 50), span("b", "a", "wrap", 45), span("c", "b", "inner", 44)])["slowest"], "inner")
@test("root alone")
def _(): assert_equal(summarise([span(1, None, "r", 5)]), {"total": 5, "slowest": "r", "tokens": {"in": 0, "out": 0}, "cost": 0, "depth": 1})
`
    },
    'obs-project': {
      instructions: `<p>Write <code>class Tracer</code>, created with <code>Tracer(now=time.perf_counter)</code>, that is used with <code>with</code>:</p>
<pre class="w-code">tracer = Tracer()
with tracer.span("request"):
    with tracer.span("llm", model="small") as attrs:
        attrs["tokens"] = 40</pre>
<ul>
  <li><code>span(name, **attrs)</code> is a context manager. It gives you the span's <code>attrs</code> dict, so the code inside can add to it.</li>
  <li>Spans opened inside another span get its id as their <code>parent</code>; top-level spans have <code>None</code>. Ids are 1, 2, 3… in start order.</li>
  <li>Each finished span is recorded as <code>{"id": ..., "parent": ..., "name": ..., "ms": ..., "attrs": ..., "error": ...}</code>, where <code>ms</code> is the time it took in whole milliseconds (<code>now()</code> is in seconds) and <code>error</code> is the error message or <code>None</code>. An error inside the span is recorded and then raised again.</li>
  <li><code>spans()</code> returns the recorded spans sorted by id.</li>
</ul>
<p>Keep the current span in a <code>contextvars.ContextVar</code> rather than a normal attribute. Every asyncio task gets its own copy of it, so parallel async spans still find the right parent.</p>`,
      hint: "Use @contextmanager from contextlib: set the ContextVar, yield attrs inside try, note the error in except, and reset the ContextVar and record the span in finally.",
      starter: py`
import time
from contextlib import contextmanager
from contextvars import ContextVar

class Tracer:
    def __init__(self, now=time.perf_counter):
        self.now = now
        self.current = ContextVar("current_span", default=None)

    @contextmanager
    def span(self, name, **attrs):
        yield attrs

    def spans(self):
        return []
`,
      solution: py`
import time
from contextlib import contextmanager
from contextvars import ContextVar

class Tracer:
    def __init__(self, now=time.perf_counter):
        self.now = now
        self.current = ContextVar("current_span", default=None)
        self.done = []
        self.count = 0

    @contextmanager
    def span(self, name, **attrs):
        self.count += 1
        record = {"id": self.count, "parent": self.current.get(), "name": name, "ms": 0, "attrs": attrs, "error": None}
        start = self.now()
        token = self.current.set(record["id"])
        try:
            yield attrs
        except Exception as error:
            record["error"] = str(error)
            raise
        finally:
            self.current.reset(token)
            record["ms"] = round((self.now() - start) * 1000)
            self.done.append(record)

    def spans(self):
        return sorted(self.done, key=lambda s: s["id"])
`,
      tests: py`
import asyncio
class Clock:
    t = 0
    def __call__(self): return self.t
@test("nested spans")
def _():
    clock = Clock(); tr = Tracer(now=clock)
    with tr.span("request"):
        clock.t += 0.001
        with tr.span("llm", model="small") as attrs: attrs["tokens"] = 40; clock.t += 0.005
        clock.t += 0.002
    assert_equal(tr.spans(), [{"id": 1, "parent": None, "name": "request", "ms": 8, "attrs": {}, "error": None}, {"id": 2, "parent": 1, "name": "llm", "ms": 5, "attrs": {"model": "small", "tokens": 40}, "error": None}])
@test("parallel async children keep the right parent")
def _():
    tr = Tracer()
    async def a():
        with tr.span("a"): await asyncio.sleep(0.02)
    async def b():
        with tr.span("b"):
            await asyncio.sleep(0.01)
            with tr.span("b1"): pass
    async def main():
        with tr.span("root"): await asyncio.gather(a(), b())
    asyncio.run(main())
    assert_equal([(s["name"], s["parent"]) for s in tr.spans()], [("root", None), ("a", 1), ("b", 1), ("b1", 3)])
@test("errors are recorded and raised again")
def _():
    tr = Tracer()
    def fail():
        with tr.span("tool"): raise RuntimeError("timeout")
    assert_raises(RuntimeError, fail); assert_equal(tr.spans()[0]["error"], "timeout")
    with tr.span("next"): pass
    assert_equal(tr.spans()[1]["parent"], None)
`
    }
  }
});
