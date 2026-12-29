/* Python version of lessons/ch14-interview/04-mock-interview.js: the code, and the words that differ. */
window.PY_LESSON('mock-interview', {
  tasks: {
    'mock-score': {
      instructions: `<p>Write <code>score_mock(scores, weights)</code>. <code>scores</code> maps rubric areas to a self-score from 1 to 4; <code>weights</code> maps the same areas to weights. Areas in weights but missing from scores count as 1.</p>
          <p>Return <code>{"total": ..., "level": ..., "weakest": ...}</code>: <code>total</code> is the weighted average (rounded to 2 decimals); <code>level</code> is <code>"ready"</code> if total ≥ 3.2 and no area is below 2, <code>"close"</code> if total ≥ 2.5, else <code>"keep practising"</code>; <code>weakest</code> lists the areas with the lowest score, in weights order.</p>`,
      hint: "scores.get(area, 1) gives the default for a missing score.",
      starter: py`
def score_mock(scores, weights):
    pass
`,
      solution: py`
def score_mock(scores, weights):
    marks = {area: scores.get(area, 1) for area in weights}
    total = round(sum(marks[area] * weight for area, weight in weights.items()) / sum(weights.values()), 2)
    lowest = min(marks.values())
    if total >= 3.2 and lowest >= 2:
        level = "ready"
    elif total >= 2.5:
        level = "close"
    else:
        level = "keep practising"
    return {"total": total, "level": level, "weakest": [area for area, mark in marks.items() if mark == lowest]}
`,
      tests: py`
w = {"clarify": 1, "estimate": 1, "design": 3, "evals": 2, "safety": 2, "communication": 1}
def marks(*values): return dict(zip(w, values))
@test("close")
def _(): assert_equal(score_mock(marks(4, 2, 3, 2, 3, 4), w), {"total": 2.9, "level": "close", "weakest": ["estimate", "evals"]})
@test("ready")
def _(): assert_equal(score_mock(marks(4, 3, 4, 3, 3, 4), w)["level"], "ready")
@test("one very weak area blocks ready")
def _(): assert_equal(score_mock(marks(4, 1, 4, 4, 4, 4), w)["level"], "close")
@test("missing counts as 1")
def _(): assert_equal(score_mock({}, {"a": 1, "b": 1}), {"total": 1, "level": "keep practising", "weakest": ["a", "b"]})
`
    },
    'mock-project': {
      instructions: `<p>Write <code>study_plan(scores, weights, hours, min_block=1)</code>. For each area, its <b>need</b> is <code>(4 - score) * weight</code> (missing scores count as 1). Areas with need 0 get no hours.</p>
<ul>
<li>Share <code>hours</code> in proportion to need, in whole blocks of <code>min_block</code> hours: first give each area <code>hours * need / total_need / min_block</code> blocks, rounded down.</li>
<li>Hand out the remaining blocks one at a time to the areas with the largest leftover fraction (the part lost by rounding down), largest first, ties by higher need, then by weights order.</li>
</ul>
<p>Return <code>[{"area": ..., "hours": ...}]</code> for areas with hours &gt; 0, sorted by hours (most first), ties in weights order. If total need is 0, return <code>[]</code>.</p>`,
      hint: "This is the largest-remainder method: floor first, then hand out what is left. sorted keeps equal items in their old order, so ties need no extra work.",
      starter: py`
import math

def study_plan(scores, weights, hours, min_block=1):
    pass
`,
      solution: py`
import math

def study_plan(scores, weights, hours, min_block=1):
    need = {area: (4 - scores.get(area, 1)) * weight for area, weight in weights.items()}
    need = {area: n for area, n in need.items() if n > 0}
    if not need:
        return []

    total = sum(need.values())
    exact = {area: hours * n / total / min_block for area, n in need.items()}
    blocks = {area: math.floor(share) for area, share in exact.items()}
    left = hours // min_block - sum(blocks.values())
    by_leftover = sorted(need, key=lambda a: (exact[a] - blocks[a], need[a]), reverse=True)
    for area in by_leftover[:left]:
        blocks[area] += 1

    plan = [{"area": area, "hours": n * min_block} for area, n in blocks.items() if n]
    return sorted(plan, key=lambda row: -row["hours"])
`,
      tests: py`
w = {"concepts": 1, "design": 3, "debugging": 2, "behavioural": 1}
mine = {"concepts": 3, "design": 2, "debugging": 2, "behavioural": 4}
@test("weighted plan")
def _(): assert_equal(study_plan(mine, w, 10), [{"area": "design", "hours": 5}, {"area": "debugging", "hours": 4}, {"area": "concepts", "hours": 1}])
@test("two-hour blocks")
def _(): assert_equal(study_plan(mine, w, 10, min_block=2), [{"area": "design", "hours": 6}, {"area": "debugging", "hours": 4}])
@test("all strong")
def _(): assert_equal(study_plan({area: 4 for area in w}, w, 10), [])
@test("missing scores count as 1")
def _(): assert_equal(study_plan({}, {"a": 1, "b": 2}, 6), [{"area": "b", "hours": 4}, {"area": "a", "hours": 2}])
`
    }
  }
});
