/* Python version of lessons/ch08-agents/03-workflow-patterns.js: the code, and the words that differ. */
window.PY_LESSON('workflow-patterns', {
  text: [
    ["None; throw an error", "None; raise an error"]
  ],
  examples: [
    py`
import asyncio
import time

async def call(seconds, value):
    await asyncio.sleep(seconds)
    return value

parts = ["delivery clause", "returns clause", "warranty clause", "liability clause"]

async def main():
    start = time.perf_counter()
    for p in parts:
        await call(0.3, p + " ok")
    print(f"one after another: {time.perf_counter() - start:.1f} s")

    start = time.perf_counter()
    results = await asyncio.gather(*(call(0.3, p + " ok") for p in parts))
    print(f"in parallel: {time.perf_counter() - start:.1f} s", results)

asyncio.run(main())
`
  ],
  tasks: {
    'wp-vote': {
      instructions: `<p>Write <code>async def vote(ask, n=3)</code>. <code>ask(i)</code> is an async function that returns a string answer. Call it for <code>i = 0 … n−1</code> <b>in parallel</b> and return <code>{"answer": ..., "count": ..., "agreement": ...}</code>:</p>
<ul>
  <li><code>answer</code>: the most common answer, compared after trimming and lower-casing. On a tie, the one that appears first in call order wins. Return it in its normalised (trimmed, lower-case) form.</li>
  <li><code>count</code>: how many answers matched it.</li>
  <li><code>agreement</code>: <code>count / n</code>, rounded to 2 decimals.</li>
</ul>`,
      hint: "asyncio.gather keeps call order. Counter(...).most_common(1) gives the winner, and the first seen on a tie.",
      starter: py`
import asyncio
from collections import Counter

async def vote(ask, n=3):
    pass
`,
      solution: py`
import asyncio
from collections import Counter

async def vote(ask, n=3):
    answers = await asyncio.gather(*(ask(i) for i in range(n)))
    counts = Counter(a.strip().lower() for a in answers)
    answer, count = counts.most_common(1)[0]
    return {"answer": answer, "count": count, "agreement": round(count / n, 2)}
`,
      demo: py`
replies = ["Yes", "no ", "yes"]

async def ask(i):
    return replies[i]

print(asyncio.run(vote(ask)))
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
def says(*answers):
    async def ask(i): return answers[i]
    return ask
@atest("majority after normalising")
async def _(): assert_equal(await vote(says("Yes", "no ", " yes")), {"answer": "yes", "count": 2, "agreement": 0.67})
@atest("tie goes to the first seen")
async def _(): assert_equal(await vote(says("b", "a", "a", "b"), 4), {"answer": "b", "count": 2, "agreement": 0.5})
@atest("unanimous")
async def _(): assert_equal(await vote(says(*["OK"] * 5), 5), {"answer": "ok", "count": 5, "agreement": 1})
@atest("calls run in parallel")
async def _():
    g = Gauge()
    async def ask(i): await g.work(0.03); return "x"
    await vote(ask, 4); assert_equal(g.peak, 4)
`
    },
    'wp-project': {
      instructions: `<p>Write <code>refine(generate, evaluate, max_rounds=3)</code>:</p>
<ul>
  <li>Round 1: <code>draft = generate(None)</code>. Later rounds: <code>draft = generate(feedback)</code> with the previous round's feedback.</li>
  <li>Each round: <code>grade = evaluate(draft)</code>, which returns <code>{"pass": ..., "score": ..., "feedback": ...}</code>.</li>
  <li>Stop as soon as a draft passes, or after <code>max_rounds</code> rounds.</li>
  <li>Return <code>{"draft": ..., "passed": ..., "rounds": ..., "scores": ...}</code>: the passing draft, or else the <b>highest-scoring</b> draft (the earliest on a tie); how many rounds ran; and every score in order.</li>
</ul>`,
      hint: "Keep a list of drafts and a list of scores; return early on a pass. scores.index(max(scores)) finds the earliest best one.",
      starter: py`
def refine(generate, evaluate, max_rounds=3):
    pass
`,
      solution: py`
def refine(generate, evaluate, max_rounds=3):
    drafts, scores, feedback = [], [], None
    for round_number in range(1, max_rounds + 1):
        draft = generate(feedback)
        grade = evaluate(draft)
        drafts.append(draft)
        scores.append(grade["score"])
        if grade["pass"]:
            return {"draft": draft, "passed": True, "rounds": round_number, "scores": scores}
        feedback = grade["feedback"]
    best = drafts[scores.index(max(scores))]
    return {"draft": best, "passed": False, "rounds": max_rounds, "scores": scores}
`,
      demo: py`
drafts = iter([
    "Sorry about the table.",
    "Sorry about the table on OL-1042.",
    "Sorry about the table on OL-1042. Next step: we will collect it on Friday.",
])

def rules(draft):
    missing = []
    if "OL-1042" not in draft:
        missing.append("mention the order id")
    if "next step" not in draft.lower():
        missing.append("give a next step")
    return {"pass": not missing, "score": 2 - len(missing), "feedback": "; ".join(missing)}

print(refine(generate=lambda feedback: next(drafts), evaluate=rules))
`,
      tests: py`
class Writer:
    def __init__(self, *drafts): self.drafts, self.seen = drafts, []
    def __call__(self, feedback): self.seen.append(feedback); return self.drafts[min(len(self.seen), len(self.drafts)) - 1]
def by_score(**scores): return lambda d: {"pass": scores[d] >= 10, "score": scores[d], "feedback": "improve " + d}
@test("stops when a draft passes")
def _(): assert_equal(refine(generate=Writer("a", "b", "c"), evaluate=by_score(a=3, b=10, c=1)), {"draft": "b", "passed": True, "rounds": 2, "scores": [3, 10]})
@test("feedback flows into the next draft")
def _(): w = Writer("a", "b", "c"); refine(generate=w, evaluate=by_score(a=1, b=2, c=3)); assert_equal(w.seen, [None, "improve a", "improve b"])
@test("keeps the best draft, not the last")
def _(): assert_equal(refine(generate=Writer("a", "b", "c"), evaluate=by_score(a=4, b=7, c=5)), {"draft": "b", "passed": False, "rounds": 3, "scores": [4, 7, 5]})
@test("tie keeps the earliest")
def _(): assert_equal(refine(generate=Writer("a", "b"), evaluate=by_score(a=5, b=5), max_rounds=2)["draft"], "a")
@test("first draft passing needs one round")
def _(): assert_equal(refine(generate=Writer("ok"), evaluate=by_score(ok=12))["rounds"], 1)
`
    }
  }
});
