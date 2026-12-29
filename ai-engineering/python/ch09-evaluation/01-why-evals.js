/* Python version of lessons/ch09-evaluation/01-why-evals.js: the code, and the words that differ. */
window.PY_LESSON('why-evals', {
  examples: [
    py`
import re

# A tiny eval: cases, a system under test, a scorer and a report.
cases = [
    {"input": "My table arrived with a cracked leg", "expected": "damaged"},
    {"input": "Where is my parcel? It is a week late", "expected": "delivery"},
    {"input": "I want my money back for the lamp", "expected": "refund"},
    {"input": "The sofa cover is the wrong colour", "expected": "wrong_item"},
]

def classify(text):
    if re.search("crack|broken|damage", text, re.I):
        return "damaged"
    if re.search("late|parcel|where", text, re.I):
        return "delivery"
    if re.search("money back|refund", text, re.I):
        return "refund"
    return "other"

results = [{**c, "output": classify(c["input"])} for c in cases]
failed = [r for r in results if r["output"] != r["expected"]]
print(len(cases) - len(failed), "of", len(cases), "passed")
for r in failed:
    print("FAIL", repr(r["input"]), "got", r["output"], "want", r["expected"])
`
  ],
  tasks: {
    'ev-run': {
      instructions: `<p>Write <code>run_eval(cases, system, scorers)</code>.</p>
<ul>
  <li><code>cases</code> is a list of <code>{"id": ..., "input": ..., "expected": ...}</code>.</li>
  <li><code>system(text)</code> gets the case's input and returns the output.</li>
  <li><code>scorers</code> is a dict from a name to a function <code>scorer(output, case)</code> that returns <code>True</code> or <code>False</code>.</li>
</ul>
<p>A case <b>passes</b> only if every scorer returns <code>True</code>. Return <code>{"total": ..., "passed": ..., "rate": ..., "failures": ...}</code>, where <code>rate</code> is <code>passed / total</code> rounded to 3 decimals and <code>failures</code> lists <code>{"id": ..., "output": ..., "failed": ...}</code> in case order, <code>failed</code> being the names of the scorers that returned <code>False</code>. If <code>system</code> raises an error, the case fails with <code>"output": None</code> and <code>"failed": ["error"]</code>.</p>`,
      hint: "Build the list of scorer names whose function returns False with a list comprehension over scorers.items().",
      starter: py`
def run_eval(cases, system, scorers):
    pass
`,
      solution: py`
def run_eval(cases, system, scorers):
    failures = []
    for case in cases:
        try:
            output = system(case["input"])
        except Exception:
            failures.append({"id": case["id"], "output": None, "failed": ["error"]})
            continue
        failed = [name for name, scorer in scorers.items() if not scorer(output, case)]
        if failed:
            failures.append({"id": case["id"], "output": output, "failed": failed})
    passed = len(cases) - len(failures)
    return {"total": len(cases), "passed": passed, "rate": round(passed / len(cases), 3), "failures": failures}
`,
      demo: py`
cases = [{"id": 1, "input": "cracked leg", "expected": "damaged"}, {"id": 2, "input": "parcel late", "expected": "delivery"}]

def system(text):
    return "damaged" if "crack" in text else "other"

print(run_eval(cases, system, {"exact": lambda output, case: output == case["expected"]}))
`,
      tests: py`
CASES = [{"id": "a", "input": "cracked leg", "expected": "damaged"}, {"id": "b", "input": "parcel late", "expected": "delivery"}, {"id": "c", "input": "money back", "expected": "refund"}]
def bot(t): return "damaged" if "crack" in t else "refund" if "money" in t else "other"
def exact(o, c): return o == c["expected"]
@test("counts and rate")
def _(): r = run_eval(CASES, bot, {"exact": exact}); assert_equal([r["total"], r["passed"], r["rate"]], [3, 2, 0.667])
@test("lists failing scorers")
def _(): assert_equal(run_eval(CASES, bot, {"exact": exact, "short": lambda o, c: len(o) < 7})["failures"], [{"id": "a", "output": "damaged", "failed": ["short"]}, {"id": "b", "output": "other", "failed": ["exact"]}])
@test("a scorer can use the whole case")
def _(): assert_equal(run_eval(CASES, bot, {"known": lambda o, c: c["id"] != "c"})["failures"], [{"id": "c", "output": "refund", "failed": ["known"]}])
@test("a system that raises fails that case only")
def _():
    def flaky(t):
        if "late" in t: raise RuntimeError("timeout")
        return bot(t)
    r = run_eval(CASES, flaky, {"exact": exact}); assert_equal(r["failures"], [{"id": "b", "output": None, "failed": ["error"]}]); assert_equal(r["passed"], 2)
`
    },
    'ev-project': {
      instructions: `<p>Write <code>compare_runs(before, after)</code>. Each run is a list of <code>{"id": ..., "pass": ...}</code> (the same ids, maybe in a different order). Return:</p>
        <ul>
          <li><code>fixed</code>: ids that failed before and pass after;</li>
          <li><code>broken</code>: ids that passed before and fail after;</li>
          <li><code>before</code> and <code>after</code>: pass rates as percentages rounded to 1 decimal;</li>
          <li><code>verdict</code>: <code>"better"</code> if something was fixed and nothing broke, <code>"worse"</code> if something broke and nothing was fixed, <code>"mixed"</code> if both, <code>"same"</code> if neither.</li>
        </ul>
        <p>List ids in the order they appear in <code>before</code>. Ids present in only one run are ignored.</p>`,
      hint: "Put the after run in a dict by id, then walk the before run.",
      starter: py`
def compare_runs(before, after):
    pass
`,
      solution: py`
def compare_runs(before, after):
    now = {r["id"]: r["pass"] for r in after}
    both = [(r["id"], r["pass"], now[r["id"]]) for r in before if r["id"] in now]
    fixed = [id for id, old, new in both if new and not old]
    broken = [id for id, old, new in both if old and not new]
    if fixed and broken:
        verdict = "mixed"
    elif fixed:
        verdict = "better"
    elif broken:
        verdict = "worse"
    else:
        verdict = "same"
    return {
        "fixed": fixed,
        "broken": broken,
        "before": round(100 * sum(old for _, old, _ in both) / len(both), 1),
        "after": round(100 * sum(new for _, _, new in both) / len(both), 1),
        "verdict": verdict,
    }
`,
      demo: py`
print(compare_runs(
    [{"id": "a", "pass": True}, {"id": "b", "pass": False}, {"id": "c", "pass": True}],
    [{"id": "c", "pass": False}, {"id": "a", "pass": True}, {"id": "b", "pass": True}],
))
`,
      tests: py`
def P(marks): return [{"id": f"k{i}", "pass": ch == "1"} for i, ch in enumerate(marks)]
@test("mixed change")
def _(): assert_equal(compare_runs(P("1101"), P("0111")), {"fixed": ["k2"], "broken": ["k0"], "before": 75, "after": 75, "verdict": "mixed"})
@test("better")
def _(): assert_equal(compare_runs(P("100"), P("110"))["verdict"], "better")
@test("worse with rates")
def _(): r = compare_runs(P("111"), P("101")); assert_equal([r["verdict"], r["before"], r["after"]], ["worse", 100, 66.7])
@test("same")
def _(): assert_equal(compare_runs(P("10"), P("10"))["verdict"], "same")
@test("order of after does not matter")
def _(): assert_equal(compare_runs(P("01"), P("01")[::-1]), {"fixed": [], "broken": [], "before": 50, "after": 50, "verdict": "same"})
@test("ignores ids in one run only")
def _(): assert_equal(compare_runs([{"id": "x", "pass": False}, {"id": "y", "pass": True}], [{"id": "x", "pass": True}, {"id": "z", "pass": False}]), {"fixed": ["x"], "broken": [], "before": 0, "after": 100, "verdict": "better"})
`
    }
  }
});
