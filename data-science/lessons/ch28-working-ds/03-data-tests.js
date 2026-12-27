window.LESSONS.push({
  id: 'data-tests',
  title: 'Tests for data code',
  summary: 'Small tests that catch wrong numbers.',
  sections: [
    {
      heading: 'Wrong numbers make no noise',
      html: `
<p>A web page with a mistake crashes. An analysis with a mistake gives a number, and it looks as serious as a right one. So you need two kinds of checks:</p>
<ul><li><b>Tests for the code:</b> small invented tables for which you know the result by heart.</li><li><b>Checks on the data:</b> does today's file look as expected? (Lesson 7.1)</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>In a project, the tests are in files named <code>tests/test_*.py</code>, and <code>pytest</code> finds and runs them all with one command. (pytest isn't available in this page, so we call them ourselves.)</p>
`,
      examples: [
        { caption: 'A test is a function with an assert', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
def revenue(lines):
    ok = lines[lines["returned"] == 0]
    return (ok["quantity"] * ok["unit_price"]).sum()

def test_revenue():
    small = pd.DataFrame({"quantity": [2, 1, 5], "unit_price": [3.0, 10.0, 1.0], "returned": [0, 0, 1]})
    assert revenue(small) == 16.0
def test_revenue_empty():
    assert revenue(pd.DataFrame({"quantity": [], "unit_price": [], "returned": []})) == 0
for t in [test_revenue, test_revenue_empty]:
    t(); print("ok", t.__name__)`, out: [{"k":"text","v":"ok test_revenue\nok test_revenue_empty\n"}] }
      ]
    },
    {
      heading: 'What is worth testing?',
      html: `
<ol><li><b>Edges:</b> empty table, one row, all values missing, same value everywhere.</li><li><b>Duplicates and gaps:</b> does a join multiply rows? What happens to <code>NaN</code> in the key?</li><li><b>Known results:</b> 3 rows by hand.</li><li><b>Properties:</b> shares add up to 1. The order of the rows doesn't matter. Doubling the price doubles the revenue.</li><li><b>Every mistake that has happened once.</b> First the test that shows it, then the repair.</li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Properties instead of examples', kind: 'cell', lang: 'python', code: `def shares(x):
    return x / x.sum()
rng = np.random.default_rng(283)
for _ in range(200):
    x = pd.Series(rng.exponential(10, rng.integers(1, 30)))
    s = shares(x)
    assert np.isclose(s.sum(), 1) and (s >= 0).all()
    assert np.allclose(shares(x * 7), s)                       # the unit doesn't matter
    assert np.allclose(shares(x[::-1])[x.index], s)            # nor does the order
print("200 random tables, all fine")`, out: [{"k":"text","v":"200 random tables, all fine\n"}] }
      ]
    },
    {
      heading: 'Comparing decimal numbers',
      html: `
<p><code>0.1 + 0.2 == 0.3</code> is <code>False</code>. So use <code>np.isclose</code> or <code>pytest.approx</code>, and for whole tables <code>pd.testing.assert_frame_equal</code>.</p>
`
    },
    {
      heading: 'Tests for models',
      html: `
<ul><li>The model beats the baseline on a small fixed table.</li><li>The same person with a different name gets the same forecast.</li><li>A better value (more sun up to the limit) doesn't lead to a worse forecast, if this is what you expect.</li><li>Saved, loaded, forecast: the same numbers.</li></ul>
`,
      tip: 'Break your code on purpose: change a <code>&gt;</code> to <code>&gt;=</code>. If no test turns red, a test is missing.'
    }
  ],
  exercises: [
    {
      id: 'data-tests-1',
      title: 'Break it on purpose',
      instructions: `<p><code>keep</code> contains five versions of the function <code>late_share(d)</code>: "share of the parcels that took more than 24 hours, ignoring gaps". Only <b>one</b> is correct: <code>keep["a"]</code> to <code>keep["e"]</code>. Write tests that catch the four broken ones.</p>
<ol><li><code>test_simple(f)</code>: a small table with hours 10, 30, 50, 20: result 0.5.</li><li><code>test_gap(f)</code>: a table with a gap (<code>NaN</code>): gaps don't count, neither above nor below the line.</li><li><code>test_edge(f)</code>: exactly 24 hours isn't late.</li><li><code>test_empty(f)</code>: an empty table gives <code>NaN</code> (<code>np.isnan</code>), not an error and not 0.</li><li><code>test_index(f)</code>: must also work when the index doesn't begin at 0, and must <b>not change</b> the table <code>d</code>.</li><li><code>passed</code>: a dictionary: name of the version to the number of tests passed (0 to 5). <code>right</code>: the name of the correct version.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
def _a(d): return float((d["hours"] > 24).mean()) if len(d) else _n.nan
def _b(d):
    h = d["hours"].dropna(); return float((h >= 24).mean()) if len(h) else _n.nan
def _c(d):
    h = d["hours"].dropna(); return float((h > 24).sum() / max(1, len(h)))
def _d(d):
    h = d["hours"].dropna(); return float((h > 24).mean()) if len(h) else _n.nan
def _e(d):
    d.dropna(subset=["hours"], inplace=True); return float((d["hours"] > 24).mean()) if len(d) else _n.nan
keep = {"a": _a, "b": _b, "c": _c, "d": _d, "e": _e}`,
      cells: [`import numpy as np, pandas as pd
def table(*hours, start=0):
    return pd.DataFrame({"hours": np.array(hours, dtype=float)}, index=range(start, start + len(hours)))
keep["a"](table(10, 30, 50, 20))`, ``],
      goals: [
      { t: 'Five tests', py: `fs_ = [test_simple, test_gap, test_edge, test_empty, test_index]
for f_ in fs_: f_(keep["d"])
assert True` },
      { t: 'The gap and the edge', py: `def bad_(t, f):
    try: t(f)
    except Exception: return True
    return False
assert bad_(test_gap, keep["a"]) and bad_(test_edge, keep["b"]), "Version a counts gaps below the line, version b uses &gt;="` },
      { t: 'Empty, and untouched', py: `def bad_(t, f):
    try: t(f)
    except Exception: return True
    return False
assert bad_(test_empty, keep["c"]) and bad_(test_index, keep["e"]), "Compare the table before and after, with a gap in it"` },
      { t: 'The result', py: `assert right == "d" and passed["d"] == 5 and all(passed[k] < 5 for k in "abce"), "Run each test in <code>try ... except</code>"` }
    ],
      hint: '<code>before = d.copy(); f(d); pd.testing.assert_frame_equal(d, before)</code>',
      solution: `# %%
import numpy as np, pandas as pd
def table(*hours, start=0):
    return pd.DataFrame({"hours": np.array(hours, dtype=float)}, index=range(start, start + len(hours)))
# %%
def test_simple(f):
    assert np.isclose(f(table(10, 30, 50, 20)), 0.5)
def test_gap(f):
    assert np.isclose(f(table(30, np.nan, 10, np.nan)), 0.5)
def test_edge(f):
    assert np.isclose(f(table(24, 25)), 0.5)
def test_empty(f):
    assert np.isnan(f(table()))
def test_index(f):
    d = table(30, np.nan, 10, start=7)
    before = d.copy()
    f(d)
    pd.testing.assert_frame_equal(d, before)

tests = [test_simple, test_gap, test_edge, test_empty, test_index]
def ok(t, f):
    try:
        t(f)
        return True
    except Exception:
        return False

passed = {k: sum(ok(t, f) for t in tests) for k, f in keep.items()}
right = max(passed, key=passed.get)
passed, right`
    },
    {
      id: 'data-tests-2',
      title: 'All tests are green',
      instructions: `<p>200 tests, all green. May you trust the report?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'More than without, but the data of today and the question itself still need a look', why: 'Yes. Tests check the code, not the sense.' },
      { text: 'No, tests are useless', why: 'They catch most careless mistakes.' },
      { text: 'Yes, that is what tests are for', why: 'They only check what somebody thought of.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why are mistakes in data code so dangerous?', options: ['They make the program slow', 'They usually cause no error, only a wrong number', 'They delete the data', 'They are hard to write'], answer: 1, explain: 'Nobody sees them unless somebody checks.' },
    { q: 'You find a bug. What do you do first?', options: ['Repair it quickly', 'Write a test that shows it, then repair it', 'Write an apology', 'Start again'], answer: 1, explain: 'Then it can\'t come back unnoticed.' },
    { q: 'What is a good property test for shares?', options: ['They are 0.25 each', 'They add up to 1, whatever numbers go in', 'They are sorted', 'They are rounded'], answer: 1, explain: 'Holds for each input, so you can test with random tables.' }
  ],
  project:
  {
    id: 'data-tests-p',
    title: 'A guard at the entrance',
    instructions: `<p>Every morning, a new file with deliveries arrives. Write a guard that checks it before anything is calculated. <code>days</code> is a dictionary with five files (DataFrames): <code>mon</code> to <code>fri</code>. Only one of them is fine.</p>
<ol><li><code>check(d)</code>: returns a list of texts, empty if all is well. Check:</li></ol>
<p>   - all columns there: <code>delivery</code>, <code>date</code>, <code>km</code>, <code>hours</code>    - <code>delivery</code> without duplicates    - <code>km</code> and <code>hours</code>: at most 2% gaps each    - <code>hours</code> between 0 and 200, <code>km</code> between 0 and 100 (gaps don't count)    - all rows have the same <code>date</code>    - between 40 and 400 rows    If columns are missing, only report this.</p>
<ol><li><code>report</code>: a dictionary: day to list. <code>good</code>: the days without findings.</li><li><code>summary</code>: a DataFrame: <code>day</code>, <code>findings</code> (number), <code>first</code> (the first text, or "").</li><li><code>run_day(d)</code>: raises a <code>ValueError</code> with all texts, joined with "; ", if there are findings, otherwise returns the median of <code>hours</code>.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
def _mk(seed, n, day):
    r = _n.random.default_rng(seed); k = r.uniform(1, 40, n); return _p.DataFrame({"delivery": _n.arange(n) + seed * 1000, "date": day, "km": k.round(1), "hours": (5 + .05 * k + r.exponential(4, n)).round(1)})
_m, _t, _w, _h, _f = _mk(1, 150, "2026-06-22"), _mk(2, 160, "2026-06-23"), _mk(3, 140, "2026-06-24"), _mk(4, 155, "2026-06-25"), _mk(5, 148, "2026-06-26")
_m.loc[10:19, "hours"] = _n.nan; _t = _p.concat([_t, _t.iloc[:6]], ignore_index=True); _w.loc[3, "hours"] = 700.0; _w.loc[5, "km"] = -4.0; _f = _f.rename(columns={"km": "miles"})
days = {"mon": _m, "tue": _t, "wed": _w, "thu": _h, "fri": _f}`,
    cells: [`import numpy as np, pandas as pd
days["thu"].head(3)`, ``],
    goals: [
    { t: 'The guard', py: `assert check(days["thu"]) == [] and all(len(check(days[k])) >= 1 for k in ["mon", "tue", "wed", "fri"]), "Four of the five files have something"` },
    { t: 'Finds each kind', py: `t_ = days["thu"]; assert len(check(days["wed"])) == 2 and len(check(days["fri"])) == 1 and len(check(t_.head(5))) >= 1 and len(check(t_.assign(date=["a"] + ["b"] * (len(t_) - 1)))) >= 1, "Also check the number of rows and the date"` },
    { t: 'An overview', py: `assert list(good) == ["thu"] and set(report) == set(days) and len(summary) == 5 and summary.set_index("day").loc["thu", "findings"] == 0, "<code>pd.DataFrame([...])</code> from <code>report</code>"` },
    { t: 'Stop instead of wrong numbers', py: `try: run_day(days["tue"]); e_ = None
except ValueError as x_: e_ = str(x_)
assert e_ and near(run_day(days["thu"]), days["thu"].hours.median()), "<code>raise ValueError(\\"; \\".join(problems))</code>"` }
  ],
    hint: '<code>d["hours"].dropna().between(0, 200).all()</code>',
    solution: `# %%
import numpy as np, pandas as pd
days["thu"].head(3)
# %%
LIMITS = {"hours": (0, 200), "km": (0, 100)}
def check(d):
    missing = {"delivery", "date", "km", "hours"} - set(d.columns)
    if missing:
        return [f"missing columns: {', '.join(sorted(missing))}"]
    out = []
    if (n := d["delivery"].duplicated().sum()):
        out.append(f"{n} deliveries are in the file twice")
    for c, (low, high) in LIMITS.items():
        if (g := d[c].isna().mean()) > 0.02:
            out.append(f"{c}: {g:.0%} missing")
        bad = ~d[c].dropna().between(low, high)
        if bad.any():
            out.append(f"{c}: {bad.sum()} values outside {low} to {high}")
    if d["date"].nunique() != 1:
        out.append("more than one date")
    if not 40 <= len(d) <= 400:
        out.append(f"{len(d)} rows")
    return out

report = {k: check(d) for k, d in days.items()}
good = [k for k, v in report.items() if not v]
summary = pd.DataFrame([{"day": k, "findings": len(v), "first": v[0] if v else ""} for k, v in report.items()])
def run_day(d):
    problems = check(d)
    if problems:
        raise ValueError("; ".join(problems))
    return d["hours"].median()

summary`
  }
});
