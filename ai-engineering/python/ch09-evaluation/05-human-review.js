/* Python version of lessons/ch09-evaluation/05-human-review.js: the code, and the words that differ. */
window.PY_LESSON('human-review', {
  examples: [
    py`
results = [{"lang": "en", "before": i < 810, "after": i < 837} for i in range(900)]
results += [{"lang": "ga", "before": i < 80, "after": i < 60} for i in range(100)]

def rate(rows, key):
    return f"{sum(r[key] for r in rows) / len(rows):.1%}"

print("overall", rate(results, "before"), "→", rate(results, "after"))
for lang in ["en", "ga"]:
    rows = [r for r in results if r["lang"] == lang]
    print(lang, rate(rows, "before"), "→", rate(rows, "after"), f"({len(rows)} cases)")
`
  ],
  tasks: {
    'hr-slices': {
      instructions: `<p>Write <code>by_slice(results, key)</code>. Each result is a dict with <code>"pass"</code> (<code>True</code> or <code>False</code>) and other fields. Group by <code>result[key]</code> (a missing value counts as <code>"unknown"</code>) and return a list of <code>{"slice": ..., "n": ..., "passed": ..., "rate": ...}</code> sorted by <code>rate</code> ascending (ties by slice name, alphabetically), with <code>rate</code> as a percentage rounded to 1 decimal.</p>`,
      hint: "result.get(key, \"unknown\") handles missing values. Group in a dict from slice name to its results, then compute rates and sort.",
      starter: py`
def by_slice(results, key):
    pass
`,
      solution: py`
from collections import defaultdict

def by_slice(results, key):
    groups = defaultdict(list)
    for r in results:
        groups[str(r.get(key, "unknown"))].append(r["pass"])
    rows = [{"slice": name, "n": len(marks), "passed": sum(marks), "rate": round(100 * sum(marks) / len(marks), 1)}
            for name, marks in groups.items()]
    return sorted(rows, key=lambda row: (row["rate"], row["slice"]))
`,
      demo: py`print(by_slice([{"lang": "en", "pass": True}, {"lang": "ga", "pass": False}, {"lang": "en", "pass": False}], "lang"))`,
      tests: py`
RES = [{"lang": "en", "pass": True}, {"lang": "ga", "pass": False}, {"lang": "en", "pass": False}, {"lang": "fr", "pass": True}, {"pass": True}, {"lang": "en", "pass": True}]
@test("groups and sorts")
def _(): assert_equal(by_slice(RES, "lang"), [{"slice": "ga", "n": 1, "passed": 0, "rate": 0}, {"slice": "en", "n": 3, "passed": 2, "rate": 66.7}, {"slice": "fr", "n": 1, "passed": 1, "rate": 100}, {"slice": "unknown", "n": 1, "passed": 1, "rate": 100}])
@test("other keys")
def _(): assert_equal([str(s["slice"]) for s in by_slice([{"tier": 1, "pass": True}, {"tier": 2, "pass": True}], "tier")], ["1", "2"])
@test("empty")
def _(): assert_equal(by_slice([], "x"), [])
`
    },
    'hr-project': {
      instructions: `<p>Write <code>slice_regressions(before, after, key, max_drop=3, min_cases=20)</code>. Both runs are lists of results with an <code>id</code>, <code>"pass"</code> (<code>True</code> or <code>False</code>) and slice fields; match cases by <code>id</code> and take the slice value from <code>before</code>. For each slice compute the pass rate (percent) before and after over the matched cases, and return:</p>
        <ul>
          <li><code>overall</code>: <code>{"before": ..., "after": ...}</code> rates, rounded to 1 decimal;</li>
          <li><code>regressions</code>: slices whose rate dropped by more than <code>max_drop</code> points, each <code>{"slice": ..., "n": ..., "before": ..., "after": ..., "drop": ...}</code> (all rates and drop rounded to 1 decimal), sorted by drop, largest first;</li>
          <li><code>too_small</code>: names of slices with fewer than <code>min_cases</code> matched cases, alphabetically. These are left out of <code>regressions</code>, because their rates are too noisy to judge.</li>
        </ul>`,
      hint: "Join by id first, then group by slice and compare the two rates.",
      starter: py`
def slice_regressions(before, after, key, max_drop=3, min_cases=20):
    pass
`,
      solution: py`
from collections import defaultdict

def percent(marks):
    return 100 * sum(marks) / len(marks)

def slice_regressions(before, after, key, max_drop=3, min_cases=20):
    now = {r["id"]: r["pass"] for r in after}
    groups = defaultdict(list)
    for r in before:
        if r["id"] in now:
            groups[r[key]].append((r["pass"], now[r["id"]]))

    regressions, too_small = [], []
    for name, pairs in groups.items():
        if len(pairs) < min_cases:
            too_small.append(name)
            continue
        old, new = (percent(marks) for marks in zip(*pairs))
        if old - new > max_drop:
            regressions.append({"slice": name, "n": len(pairs), "before": round(old, 1), "after": round(new, 1), "drop": round(old - new, 1)})
    regressions.sort(key=lambda r: r["drop"], reverse=True)

    old, new = (percent(marks) for marks in zip(*sum(groups.values(), [])))
    return {"overall": {"before": round(old, 1), "after": round(new, 1)}, "regressions": regressions, "too_small": sorted(too_small)}
`,
      tests: py`
def make(lang, n, good_before, good_after, start): return [(start + i, lang, i < good_before, i < good_after) for i in range(n)]
ROWS = make("en", 900, 810, 837, 0) + make("ga", 100, 80, 60, 1000) + make("fr", 40, 36, 34, 2000) + make("de", 10, 9, 2, 3000)
BEFORE = [{"id": i, "lang": lang, "pass": b} for i, lang, b, a in ROWS]
AFTER = [{"id": i, "pass": a} for i, lang, b, a in reversed(ROWS)]
@test("overall rates")
def _(): assert_equal(slice_regressions(BEFORE, AFTER, "lang")["overall"], {"before": 89, "after": 88.9})
@test("finds the hidden drops")
def _(): assert_equal(slice_regressions(BEFORE, AFTER, "lang")["regressions"], [{"slice": "ga", "n": 100, "before": 80, "after": 60, "drop": 20}, {"slice": "fr", "n": 40, "before": 90, "after": 85, "drop": 5}])
@test("max_drop option")
def _(): assert_equal([r["slice"] for r in slice_regressions(BEFORE, AFTER, "lang", max_drop=10)["regressions"]], ["ga"])
@test("small slices are reported, not judged")
def _(): assert_equal(slice_regressions(BEFORE, AFTER, "lang")["too_small"], ["de"])
`
    }
  }
});
