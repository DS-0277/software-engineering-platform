/* Python version of lessons/ch08-agents/05-multi-agent.js: the code, and the words that differ. */
window.PY_LESSON('multi-agent', {
  text: [
    ["<code>transfer_to_billing({ reason, summary })</code>", "<code>transfer_to_billing({\"reason\": ..., \"summary\": ...})</code>"]
  ],
  tasks: {
    'ma-brief': {
      instructions: `<p>Write <code>make_briefs(goal, parts, max_steps=10, format="a short table")</code>. Return one brief string per part, exactly in this form (one line each, joined with <code>\\n</code>):</p>
          <pre>Goal: &lt;goal&gt;
Your part: &lt;part&gt;
Not your part: &lt;the other parts, joined with "; "&gt;
Return: &lt;format&gt;
Budget: at most &lt;max_steps&gt; steps</pre>
          <p>If there is only one part, the third line is <code>Not your part: nothing else</code>. Raise a <code>ValueError</code> if <code>parts</code> is empty.</p>`,
      hint: "For each part, filter out its own index to list the others.",
      starter: py`
def make_briefs(goal, parts, max_steps=10, format="a short table"):
    pass
`,
      solution: py`
def make_briefs(goal, parts, max_steps=10, format="a short table"):
    if not parts:
        raise ValueError("no parts")
    briefs = []
    for i, part in enumerate(parts):
        others = parts[:i] + parts[i + 1:]
        briefs.append("\n".join([
            f"Goal: {goal}",
            f"Your part: {part}",
            f"Not your part: {'; '.join(others) or 'nothing else'}",
            f"Return: {format}",
            f"Budget: at most {max_steps} steps",
        ]))
    return briefs
`,
      demo: py`
briefs = make_briefs("Compare couriers for Ireland", ["Courier A prices", "Courier B prices"])
if briefs:
    print(briefs[0])
`,
      tests: py`
@test("first brief")
def _(): assert_equal(make_briefs("G", ["A", "B", "C"])[0], "Goal: G\nYour part: A\nNot your part: B; C\nReturn: a short table\nBudget: at most 10 steps")
@test("middle brief excludes itself")
def _(): assert_true("Not your part: A; C" in make_briefs("G", ["A", "B", "C"])[1], "expected the other two parts")
@test("options")
def _(): assert_true(make_briefs("G", ["A"], max_steps=4, format="JSON")[0].endswith("Return: JSON\nBudget: at most 4 steps"), "options not used")
@test("single part")
def _(): assert_true("Not your part: nothing else" in make_briefs("G", ["A"])[0], "expected 'nothing else'")
@test("no parts raises")
def _(): assert_raises(ValueError, make_briefs, "G", [])
`
    },
    'ma-project': {
      instructions: `<p>Write <code>async def run_lead(plan, worker, combine, max_workers=4, concurrency=2)</code>. <code>worker</code> is an async function; <code>plan</code> and <code>combine</code> are normal ones.</p>
<ul>
  <li><code>plan()</code> returns a list of part names. If there are more than <code>max_workers</code>, keep only the first <code>max_workers</code> and record the rest in <code>dropped</code>.</li>
  <li>Run <code>worker(part)</code> for each kept part, with at most <code>concurrency</code> running at once. Each returns a summary string.</li>
  <li>If a worker raises an error, its part goes in <code>failed</code>; the others continue.</li>
  <li><code>answer = combine(results)</code>, where <code>results</code> is the list of <code>{"part": ..., "summary": ...}</code> for successful parts, in part order.</li>
  <li>Return <code>{"answer": ..., "dropped": ..., "failed": ...}</code>.</li>
</ul>`,
      hint: "An asyncio.Semaphore(concurrency) limits how many run at once: wrap the await in \"async with\". Then asyncio.gather over all kept parts keeps the order.",
      starter: py`
import asyncio

async def run_lead(plan, worker, combine, max_workers=4, concurrency=2):
    pass
`,
      solution: py`
import asyncio

async def run_lead(plan, worker, combine, max_workers=4, concurrency=2):
    parts = plan()
    kept, dropped = parts[:max_workers], parts[max_workers:]
    slots = asyncio.Semaphore(concurrency)
    failed = []

    async def run_one(part):
        async with slots:
            try:
                return {"part": part, "summary": await worker(part)}
            except Exception:
                failed.append(part)

    results = await asyncio.gather(*(run_one(p) for p in kept))
    answer = combine([r for r in results if r])
    return {"answer": answer, "dropped": dropped, "failed": failed}
`,
      demo: py`
async def worker(part):
    return f"{part}: £4.20 per parcel"

print(asyncio.run(run_lead(
    plan=lambda: ["Courier A", "Courier B", "Courier C"],
    worker=worker,
    combine=lambda results: " | ".join(r["summary"] for r in results),
)))
`,
      tests: py`
import asyncio
def atest(name): return lambda check: test(name)(lambda: asyncio.run(check()))
class Gauge:
    """Counts how many workers are running at the same time."""
    now = peak = 0
    async def work(self, seconds):
        self.now += 1; self.peak = max(self.peak, self.now)
        await asyncio.sleep(seconds); self.now -= 1
def join(results): return ",".join(f"{r['part']}={r['summary']}" for r in results)
@atest("runs workers and combines in order")
async def _():
    async def worker(p): await asyncio.sleep(0.03 if p == "a" else 0.005); return p.upper()
    assert_equal(await run_lead(plan=lambda: ["a", "b", "c"], worker=worker, combine=join), {"answer": "a=A,b=B,c=C", "dropped": [], "failed": []})
@atest("caps the number of workers")
async def _():
    ran = []
    async def worker(p): ran.append(p); return p
    r = await run_lead(plan=lambda: list("abcde"), worker=worker, combine=join, max_workers=3); assert_equal(r["dropped"], ["d", "e"]); assert_equal(len(ran), 3)
@atest("respects concurrency")
async def _():
    g = Gauge()
    async def worker(p): await g.work(0.02); return p
    await run_lead(plan=lambda: list("abcd"), worker=worker, combine=join, concurrency=2); assert_equal(g.peak, 2)
@atest("a failing worker does not stop the others")
async def _():
    async def worker(p):
        if p == "b": raise RuntimeError("x")
        return p
    assert_equal(await run_lead(plan=lambda: ["a", "b", "c"], worker=worker, combine=join), {"answer": "a=a,c=c", "dropped": [], "failed": ["b"]})
`
    }
  }
});
