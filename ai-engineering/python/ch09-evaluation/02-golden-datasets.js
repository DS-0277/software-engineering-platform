/* Python version of lessons/ch09-evaluation/02-golden-datasets.js: the code, and the words that differ. */
window.PY_LESSON('golden-datasets', {
  tasks: {
    'gd-dedupe': {
      instructions: `<p>Write <code>dedupe(cases)</code>. Two cases are duplicates when their <code>input</code> texts are equal after lower-casing, removing every character that is not a letter, digit or space, and collapsing runs of spaces into one (trim the ends too). Keep the <b>first</b> of each group. Return <code>{"kept": ..., "removed": ...}</code>, where <code>kept</code> is the list of kept cases in order and <code>removed</code> lists <code>(removed_id, kept_id)</code> tuples in order.</p>`,
      hint: "Normalise each input into a key with re.sub, and remember the first id per key in a dict.",
      starter: py`
import re

def dedupe(cases):
    pass
`,
      solution: py`
import re

def dedupe(cases):
    first, kept, removed = {}, [], []
    for case in cases:
        text = re.sub(r"[^a-z0-9 ]", "", case["input"].lower())
        key = " ".join(text.split())
        if key in first:
            removed.append((case["id"], first[key]))
        else:
            first[key] = case["id"]
            kept.append(case)
    return {"kept": kept, "removed": removed}
`,
      demo: py`
print(dedupe([
    {"id": 1, "input": "Where is my order?"},
    {"id": 2, "input": "where is my  order"},
    {"id": 3, "input": "Cracked table leg"},
]))
`,
      tests: py`
CASES = [{"id": 1, "input": "Where is my order?"}, {"id": 2, "input": "where is my  order"}, {"id": 3, "input": "Cracked table leg"}, {"id": 4, "input": "  WHERE is my order!! "}, {"id": 5, "input": "Cracked table legs"}]
@test("keeps the first of each group")
def _(): assert_equal([c["id"] for c in dedupe(CASES)["kept"]], [1, 3, 5])
@test("reports removed pairs")
def _(): assert_equal([tuple(p) for p in dedupe(CASES)["removed"]], [(2, 1), (4, 1)])
@test("digits matter")
def _(): assert_equal(dedupe([{"id": "a", "input": "OL-1042 late"}, {"id": "b", "input": "OL-1043 late"}])["removed"], [])
@test("empty list")
def _(): assert_equal(dedupe([]), {"kept": [], "removed": []})
`
    },
    'gd-project': {
      instructions: `<p>Write <code>coverage(cases, slices, min_per_slice=20)</code>. Each case has a <code>tags</code> list (for example <code>["refund", "irish"]</code>). <code>slices</code> is the list of tags you care about. Return:</p>
        <ul>
          <li><code>counts</code>: a dict mapping each slice to how many cases carry that tag (0 if none);</li>
          <li><code>short</code>: slices with fewer than <code>min_per_slice</code> cases, sorted by count ascending (ties keep the order in <code>slices</code>);</li>
          <li><code>untagged</code>: ids of cases that carry none of the slices;</li>
          <li><code>ok</code>: <code>True</code> when <code>short</code> and <code>untagged</code> are both empty.</li>
        </ul>`,
      hint: "Start every slice at 0; a case with no matching tag is untagged.",
      starter: py`
def coverage(cases, slices, min_per_slice=20):
    pass
`,
      solution: py`
def coverage(cases, slices, min_per_slice=20):
    counts = {s: 0 for s in slices}
    untagged = []
    for case in cases:
        hits = [t for t in case["tags"] if t in counts]
        for tag in hits:
            counts[tag] += 1
        if not hits:
            untagged.append(case["id"])
    short = sorted((s for s in slices if counts[s] < min_per_slice), key=counts.get)
    return {"counts": counts, "short": short, "untagged": untagged, "ok": not short and not untagged}
`,
      demo: py`
cases = [{"id": 1, "tags": ["refund"]}, {"id": 2, "tags": ["delivery", "irish"]}, {"id": 3, "tags": ["spam"]}]
print(coverage(cases, slices=["refund", "delivery", "irish"], min_per_slice=1))
`,
      tests: py`
CASES = [{"id": 1, "tags": ["refund"]}, {"id": 2, "tags": ["delivery", "irish"]}, {"id": 3, "tags": ["spam"]}, {"id": 4, "tags": ["refund"]}, {"id": 5, "tags": []}]
FOUR = ["refund", "delivery", "irish", "damaged"]
@test("counts")
def _(): assert_equal(coverage(CASES, slices=FOUR)["counts"], {"refund": 2, "delivery": 1, "irish": 1, "damaged": 0})
@test("short slices sorted, ties in order")
def _(): assert_equal(coverage(CASES, slices=FOUR, min_per_slice=2)["short"], ["damaged", "delivery", "irish"])
@test("untagged")
def _(): assert_equal(coverage(CASES, slices=["refund", "delivery"])["untagged"], [3, 5])
@test("ok when covered")
def _(): assert_equal(coverage([{"id": 1, "tags": ["a"]}, {"id": 2, "tags": ["b"]}], slices=["a", "b"], min_per_slice=1)["ok"], True)
@test("not ok when short")
def _(): assert_equal(coverage(CASES, slices=["refund"])["ok"], False)
`
    }
  }
});
