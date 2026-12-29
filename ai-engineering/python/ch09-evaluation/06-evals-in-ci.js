/* Python version of lessons/ch09-evaluation/06-evals-in-ci.js: the code, and the words that differ. */
window.PY_LESSON('evals-in-ci', {
  text: [
    ["maxDrop", "max_drop"]
  ],
  examples: [
    py`
import random

# How noisy is our eval? Run the same system several times.
rng = random.Random(7)
case_quality = [rng.uniform(0.75, 1) for _ in range(100)]   # each case passes with this chance

def run_once():
    return sum(rng.random() < p for p in case_quality)

scores = [run_once() for _ in range(5)]
print("five runs of an unchanged system:", scores)
print("spread:", max(scores) - min(scores), "points. Set the allowed drop above this.")
`
  ],
  tasks: {
    'evci-gate': {
      instructions: `<p>Write <code>gate(current, baseline, rules)</code>. <code>current</code> and <code>baseline</code> map metric names to numbers (percentages). <code>rules</code> maps metric names to <code>{"min": ..., "max_drop": ...}</code> (either may be missing). For each rule, in the order of <code>rules</code>:</p>
          <ul>
            <li>if the metric is missing from <code>current</code>, add <code>"NAME missing"</code>;</li>
            <li>if <code>min</code> is set and the value is below it, add <code>"NAME V below min M"</code>;</li>
            <li>if <code>max_drop</code> is set, the baseline has the metric, and baseline − value is greater than <code>max_drop</code>, add <code>"NAME dropped D (max M)"</code> with D rounded to 1 decimal.</li>
          </ul>
          <p>Return <code>{"pass": ..., "reasons": ...}</code>, where <code>pass</code> is <code>True</code> when there are no reasons.</p>`,
      hint: "Check missing first and skip the rest for that metric.",
      starter: py`
def gate(current, baseline, rules):
    pass
`,
      solution: py`
def gate(current, baseline, rules):
    reasons = []
    for name, rule in rules.items():
        if name not in current:
            reasons.append(f"{name} missing")
            continue
        value = current[name]
        if "min" in rule and value < rule["min"]:
            reasons.append(f"{name} {value} below min {rule['min']}")
        if "max_drop" in rule and name in baseline:
            drop = baseline[name] - value
            if drop > rule["max_drop"]:
                reasons.append(f"{name} dropped {round(drop, 1)} (max {rule['max_drop']})")
    return {"pass": not reasons, "reasons": reasons}
`,
      demo: py`
print(gate(
    current={"grounded": 91.2, "format": 100},
    baseline={"grounded": 94, "format": 100},
    rules={"grounded": {"max_drop": 2}, "format": {"min": 100}},
))
`,
      tests: py`
@test("a drop fails")
def _(): assert_equal(gate({"grounded": 91.2, "format": 100}, {"grounded": 94, "format": 100}, {"grounded": {"max_drop": 2}, "format": {"min": 100}}), {"pass": False, "reasons": ["grounded dropped 2.8 (max 2)"]})
@test("below min")
def _(): assert_equal(gate({"format": 98}, {}, {"format": {"min": 100}})["reasons"], ["format 98 below min 100"])
@test("both rules on one metric")
def _(): assert_equal(gate({"acc": 80}, {"acc": 90}, {"acc": {"min": 85, "max_drop": 3}})["reasons"], ["acc 80 below min 85", "acc dropped 10 (max 3)"])
@test("missing metric")
def _(): assert_equal(gate({}, {}, {"recall": {"min": 90}})["reasons"], ["recall missing"])
@test("no baseline means no drop check")
def _(): assert_equal(gate({"acc": 50}, {}, {"acc": {"max_drop": 1}}), {"pass": True, "reasons": []})
@test("small drop passes")
def _(): assert_equal(gate({"acc": 89}, {"acc": 90}, {"acc": {"max_drop": 2}})["pass"], True)
`
    },
    'evci-project': {
      instructions: `<p>Write <code>ci_check(cases, system, score, baseline, repeats=3, max_drop=2, must_pass=())</code>.</p>
<ul>
  <li>Run every case <code>repeats</code> times: <code>output = system(case["input"], r)</code> (r = 0, 1, …), <code>ok = score(output, case)</code>.</li>
  <li>A case <b>passes</b> if it passed in more than half of its repeats. It is <b>flaky</b> if it passed in some but not all.</li>
  <li><code>rate</code>: percentage of cases passing, rounded to 1 decimal.</li>
  <li>The check fails if <code>baseline - rate &gt; max_drop</code> (reason <code>f"rate {rate} below baseline {baseline}"</code>) or any id in <code>must_pass</code> did not pass (reason <code>"must-pass failed: ID"</code>, one per id, in <code>must_pass</code> order).</li>
</ul>
<p>Return <code>{"pass": ..., "rate": ..., "flaky": ..., "reasons": ...}</code>, with <code>flaky</code> the ids of flaky cases in case order.</p>`,
      hint: "Count wins per case; majority means wins × 2 > repeats.",
      starter: py`
def ci_check(cases, system, score, baseline, repeats=3, max_drop=2, must_pass=()):
    pass
`,
      solution: py`
def ci_check(cases, system, score, baseline, repeats=3, max_drop=2, must_pass=()):
    passed, flaky = set(), []
    for case in cases:
        wins = sum(bool(score(system(case["input"], r), case)) for r in range(repeats))
        if wins * 2 > repeats:
            passed.add(case["id"])
        if 0 < wins < repeats:
            flaky.append(case["id"])
    rate = round(100 * len(passed) / len(cases), 1)
    reasons = []
    if baseline - rate > max_drop:
        reasons.append(f"rate {rate} below baseline {baseline}")
    reasons += [f"must-pass failed: {id}" for id in must_pass if id not in passed]
    return {"pass": not reasons, "rate": rate, "flaky": flaky, "reasons": reasons}
`,
      tests: py`
CASES = [{"id": x, "input": x, "want": x.upper()} for x in "abcd"]
def exact(output, case): return output == case["want"]
def steady(x, r): return "x" if x == "d" else x.upper()
def wobbly(x, r): return "x" if x == "d" or (x == "b" and r == 1) or (x == "c" and r > 0) else x.upper()
@test("steady system")
def _(): assert_equal(ci_check(cases=CASES, system=steady, score=exact, baseline=75), {"pass": True, "rate": 75, "flaky": [], "reasons": []})
@test("majority vote and flaky cases")
def _(): assert_equal(ci_check(cases=CASES, system=wobbly, score=exact, baseline=75), {"pass": False, "rate": 50, "flaky": ["b", "c"], "reasons": ["rate 50.0 below baseline 75"]})
@test("must-pass ids")
def _(): assert_equal(ci_check(cases=CASES, system=steady, score=exact, baseline=70, must_pass=["a", "d"])["reasons"], ["must-pass failed: d"])
@test("repeats are passed to the system")
def _(): seen = []; ci_check(cases=CASES[:1], system=lambda x, r: seen.append(r) or "A", score=exact, baseline=0, repeats=5); assert_equal(seen, [0, 1, 2, 3, 4])
@test("within the margin passes")
def _(): assert_equal(ci_check(cases=CASES, system=steady, score=exact, baseline=76.5)["pass"], True)
`
    }
  }
});
