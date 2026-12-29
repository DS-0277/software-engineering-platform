/* Python version of lessons/ch12-multimodal/04-multimodal-evals.js: the code, and the words that differ. */
window.PY_LESSON('multimodal-evals', {
  examples: [
    py`
import re

# Word error rate with edit distance over words.
def wer(reference, heard):
    def words(text): return re.sub(r"[^a-z0-9 ]", "", text.lower()).split()
    ref, hyp = words(reference), words(heard)
    row = list(range(len(hyp) + 1))          # cost of turning "nothing" into each prefix
    for i, r in enumerate(ref, start=1):
        previous, row = row, [i]
        for j, h in enumerate(hyp, start=1):
            row.append(min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (r != h)))
    return round(row[-1] / len(ref), 3)

print(wer("my order number is OL 1043", "my order number is oh well 1043"))
print(wer("cancel the oak table", "cancel the old table"))
`
  ],
  tasks: {
    'mme-fields': {
      instructions: `<p>Write <code>score_fields(cases, fields)</code>. Each case is <code>{"gold": ..., "pred": ...}</code>, dicts of field values. Compare values after normalising: trim, lower case, collapse spaces; values that look like money or numbers (digits with optional commas, a currency sign and decimals) are compared as numbers with 2 decimals.</p>
<p>For each field in <code>fields</code> return <code>{"accuracy": ..., "missing": ..., "extra": ...}</code>: accuracy is correct ÷ cases where gold has the field (rounded to 2 decimals, or <code>None</code> if none); <code>missing</code> counts cases where gold has it but pred does not; <code>extra</code> counts cases where pred has it but gold does not. A field is "present" if its key is there and its value is not <code>None</code> or <code>""</code>.</p>`,
      hint: "Loop fields outside, cases inside; count the three outcomes.",
      starter: py`
import re

def score_fields(cases, fields):
    pass
`,
      solution: py`
import re

def norm(value):
    text = str(value).strip()
    if re.fullmatch(r"[£$€]?\s*[0-9][0-9,]*(\.[0-9]+)?", text):
        return f"{float(re.sub(r'[^0-9.]', '', text)):.2f}"
    return " ".join(text.lower().split())

def score_fields(cases, fields):
    out = {}
    for field in fields:
        total = correct = missing = extra = 0
        for case in cases:
            gold, pred = case["gold"].get(field), case["pred"].get(field)
            has_gold, has_pred = gold not in (None, ""), pred not in (None, "")
            total += has_gold
            missing += has_gold and not has_pred
            extra += has_pred and not has_gold
            correct += has_gold and has_pred and norm(gold) == norm(pred)
        out[field] = {
            "accuracy": round(correct / total, 2) if total else None,
            "missing": missing,
            "extra": extra,
        }
    return out
`,
      demo: py`print(score_fields([{"gold": {"total": "£1,240.00"}, "pred": {"total": "1240"}}], ["total"]))`,
      tests: py`
cases = [
    {"gold": {"supplier": "Oak Living Ltd", "total": "£1,240.00", "po": "PO-77"}, "pred": {"supplier": "oak  living ltd", "total": "1240", "po": "PO-77"}},
    {"gold": {"supplier": "Pine & Co", "total": "£99.50"}, "pred": {"supplier": "Pine and Co", "total": "99.5", "po": "PO-12"}},
    {"gold": {"supplier": "Birch Ltd", "total": "£10.00", "po": "PO-3"}, "pred": {"supplier": "Birch Ltd", "total": ""}},
]
@test("per field scores")
def _():
    assert_equal(score_fields(cases, ["supplier", "total", "po"]), {
        "supplier": {"accuracy": 0.67, "missing": 0, "extra": 0},
        "total": {"accuracy": 0.67, "missing": 1, "extra": 0},
        "po": {"accuracy": 0.5, "missing": 1, "extra": 1}})
@test("field never in gold")
def _(): assert_equal(score_fields(cases, ["vat"]), {"vat": {"accuracy": None, "missing": 0, "extra": 0}})
`
    },
    'mme-project': {
      instructions: `<p>Write <code>slice_gate(baseline, candidate, max_drop=0.03, min_items=20, slice_keys=())</code>. <code>baseline</code> and <code>candidate</code> are lists of results <code>{"id": ..., "ok": ..., "meta": ...}</code> for the same golden items (<code>ok</code> is <code>True</code> or <code>False</code>, <code>meta</code> holds conditions like <code>{"light": "dim", "accent": "scottish"}</code>).</p>
<ul>
<li>Compute accuracy (share of ok) overall and for each value of each key in <code>slice_keys</code> (slices named <code>key=value</code>, sorted by name), for both runs. Round accuracies to 3 decimals.</li>
<li>Slices with fewer than <code>min_items</code> items are reported with <code>"status": "too small"</code> and do not block.</li>
<li>Otherwise a slice (and the overall) <b>fails</b> if candidate accuracy is lower than baseline by more than <code>max_drop</code> (compare the rounded values, with a 1e-9 tolerance); else it passes.</li>
</ul>
<p>Return <code>{"pass": ..., "overall": {"base": ..., "cand": ..., "status": ...}, "slices": [{"name": ..., "n": ..., "base": ..., "cand": ..., "status": ...}]}</code>, where <code>status</code> is <code>"pass"</code>, <code>"fail"</code> or <code>"too small"</code>, and <code>pass</code> is <code>False</code> if the overall or any slice failed.</p>`,
      hint: "Write an accuracy helper, then apply it to the whole run and to each slice. pass is a Python keyword, so it only works as a string key: {\"pass\": ...}.",
      starter: py`
def slice_gate(baseline, candidate, max_drop=0.03, min_items=20, slice_keys=()):
    pass
`,
      solution: py`
def accuracy(rows):
    return round(sum(r["ok"] for r in rows) / len(rows), 3) if rows else 0

def slice_gate(baseline, candidate, max_drop=0.03, min_items=20, slice_keys=()):
    def compare(base_rows, cand_rows):
        base, cand = accuracy(base_rows), accuracy(cand_rows)
        status = "fail" if base - cand > max_drop + 1e-9 else "pass"
        return {"base": base, "cand": cand, "status": status}

    overall = compare(baseline, candidate)
    pairs = {(key, r["meta"][key]) for key in slice_keys for r in baseline if key in r["meta"]}
    slices = []
    for key, value in sorted(pairs, key=lambda pair: f"{pair[0]}={pair[1]}"):
        base_rows = [r for r in baseline if r["meta"].get(key) == value]
        cand_rows = [r for r in candidate if r["meta"].get(key) == value]
        row = {"name": f"{key}={value}", "n": len(base_rows), **compare(base_rows, cand_rows)}
        if len(base_rows) < min_items:
            row["status"] = "too small"
        slices.append(row)

    passed = all(part["status"] != "fail" for part in [overall, *slices])
    return {"pass": passed, "overall": overall, "slices": slices}
`,
      tests: py`
def make(n, light, ok, start): return [{"id": start + i, "ok": i < ok, "meta": {"light": light}} for i in range(n)]
base = make(60, "good", 54, 0) + make(30, "dim", 24, 100) + make(10, "night", 5, 200)
cand = make(60, "good", 57, 0) + make(30, "dim", 21, 100) + make(10, "night", 2, 200)
@test("average hides a slice drop")
def _():
    assert_equal(slice_gate(base, cand, slice_keys=["light"]), {
        "pass": False,
        "overall": {"base": 0.83, "cand": 0.8, "status": "pass"},
        "slices": [
            {"name": "light=dim", "n": 30, "base": 0.8, "cand": 0.7, "status": "fail"},
            {"name": "light=good", "n": 60, "base": 0.9, "cand": 0.95, "status": "pass"},
            {"name": "light=night", "n": 10, "base": 0.5, "cand": 0.2, "status": "too small"}]})
@test("passes without slices")
def _(): assert_equal(slice_gate(base, cand)["pass"], True)
@test("overall drop fails")
def _(): assert_equal(slice_gate(base, [{**r, "ok": r["ok"] and r["id"] % 5 != 0} for r in base])["overall"]["status"], "fail")
`
    }
  }
});
