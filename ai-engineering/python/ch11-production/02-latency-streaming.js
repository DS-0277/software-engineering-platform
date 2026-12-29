/* Python version of lessons/ch11-production/02-latency-streaming.js: the code, and the words that differ. */
window.PY_LESSON('latency-streaming', {
  examples: [
    py`
import math
from statistics import mean

def percentile(values, p):
    return sorted(values)[max(0, math.ceil(p / 100 * len(values)) - 1)]

ms = [820, 900, 950, 1010, 1100, 1150, 1200, 1300, 1400, 1500, 1600, 1700, 1900, 2100, 2400, 2600, 3100, 4200, 7800, 9600]
print("average", round(mean(ms)), "p50", percentile(ms, 50), "p95", percentile(ms, 95), "p99", percentile(ms, 99))
`
  ],
  tasks: {
    'lat-pct': {
      instructions: `<p>Write <code>latency_report(samples)</code>. Each sample is <code>{"ttft": ..., "total": ...}</code> in ms. Return <code>{"count": ..., "ttft": {"p50": ..., "p95": ...}, "total": {"p50": ..., "p95": ...}, "slowest": ...}</code> using the nearest-rank percentile (sort ascending, take the value at position <code>ceil(p/100 × n)</code>, counting from 1). <code>slowest</code> is the index in the original list of the sample with the largest <code>total</code> (the first if tied). For an empty list return <code>None</code>.</p>`,
      hint: "sorted() returns a new list, so the input keeps its order.",
      starter: py`
import math

def latency_report(samples):
    pass
`,
      solution: py`
import math

def percentile(values, p):
    return sorted(values)[max(0, math.ceil(p / 100 * len(values)) - 1)]

def latency_report(samples):
    if not samples:
        return None
    ttft = [s["ttft"] for s in samples]
    total = [s["total"] for s in samples]
    return {
        "count": len(samples),
        "ttft": {"p50": percentile(ttft, 50), "p95": percentile(ttft, 95)},
        "total": {"p50": percentile(total, 50), "p95": percentile(total, 95)},
        "slowest": total.index(max(total)),
    }
`,
      demo: py`print(latency_report([{"ttft": 400, "total": 2000}, {"ttft": 900, "total": 6000}, {"ttft": 500, "total": 2500}]))`,
      tests: py`
@test("three samples")
def _(): assert_equal(latency_report([{"ttft": 400, "total": 2000}, {"ttft": 900, "total": 6000}, {"ttft": 500, "total": 2500}]), {"count": 3, "ttft": {"p50": 500, "p95": 900}, "total": {"p50": 2500, "p95": 6000}, "slowest": 1})
@test("twenty samples")
def _(): assert_equal(latency_report([{"ttft": i * 10, "total": i * 100} for i in range(1, 21)])["total"], {"p50": 1000, "p95": 1900})
@test("empty")
def _(): assert_equal(latency_report([]), None); assert_equal(latency_report([{"ttft": 1, "total": 2}])["count"], 1)
@test("does not reorder input")
def _(): s = [{"ttft": 3, "total": 3}, {"ttft": 1, "total": 1}]; assert_equal(latency_report(s)["slowest"], 0); assert_equal(s[0]["total"], 3)
`
    },
    'lat-project': {
      instructions: `<p>A <b>hedged request</b> fights the slow tail: if the first attempt has not answered within <code>hedge_after</code> seconds, start a second attempt and use whichever finishes first.</p>
<p>Write <code>async def hedged(send, hedge_after, max_attempts=2)</code>. <code>send(attempt)</code> (attempt = 0, 1, …) is an async function.</p>
<ul>
  <li>Start attempt 0. Whenever <code>hedge_after</code> seconds pass without a result, or an attempt fails, start another, up to <code>max_attempts</code>.</li>
  <li>Return <code>{"result": ..., "attempt": ..., "started": ...}</code> from the first attempt that <b>succeeds</b>, where <code>started</code> is how many attempts were started. Cancel the others.</li>
  <li>An attempt that raises an error is ignored, unless all <code>max_attempts</code> have been started and all have failed: then raise the error of the last attempt.</li>
</ul>`,
      hint: "asyncio.create_task starts an attempt. asyncio.wait(tasks, timeout=..., return_when=asyncio.FIRST_COMPLETED) waits for the first one or the timeout, and task.exception() tells you if it failed.",
      starter: py`
import asyncio

async def hedged(send, hedge_after, max_attempts=2):
    pass
`,
      solution: py`
import asyncio

async def hedged(send, hedge_after, max_attempts=2):
    tasks = []
    while True:
        if len(tasks) < max_attempts:
            tasks.append(asyncio.create_task(send(len(tasks))))
        running = [t for t in tasks if not t.done()]
        if not running:
            raise tasks[-1].exception()
        timeout = hedge_after if len(tasks) < max_attempts else None
        await asyncio.wait(running, timeout=timeout, return_when=asyncio.FIRST_COMPLETED)
        for attempt, task in enumerate(tasks):
            if task.done() and not task.exception():
                for other in tasks:
                    other.cancel()
                return {"result": task.result(), "attempt": attempt, "started": len(tasks)}
`,
      tests: py`
import asyncio
def atest(name): return lambda check: test(name)(lambda: asyncio.run(check()))
async def after(seconds, value, fail=False):
    await asyncio.sleep(seconds)
    if fail: raise RuntimeError(value)
    return value
@atest("fast first attempt, no hedge")
async def _(): assert_equal(await hedged(lambda a: after(0.01, f"r{a}"), hedge_after=0.05), {"result": "r0", "attempt": 0, "started": 1})
@atest("slow first attempt is hedged")
async def _(): assert_equal(await hedged(lambda a: after(0.02, "fast") if a else after(0.3, "slow"), hedge_after=0.04), {"result": "fast", "attempt": 1, "started": 2})
@atest("a failure does not end it")
async def _(): assert_equal((await hedged(lambda a: after(0.01, "ok") if a else after(0.005, "boom", True), hedge_after=0.1))["result"], "ok")
@test("all fail raises an error")
def _(): assert_raises(RuntimeError, lambda: asyncio.run(hedged(lambda a: after(0.005, "down", True), hedge_after=0.01, max_attempts=2)), match="down")
@atest("max attempts respected")
async def _(): n = []; await hedged(lambda a: n.append(a) or after(0.12, "x"), hedge_after=0.02, max_attempts=3); assert_equal(n, [0, 1, 2])
`
    }
  }
});
