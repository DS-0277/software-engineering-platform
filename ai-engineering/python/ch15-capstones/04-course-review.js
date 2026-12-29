/* Python version of lessons/ch15-capstones/04-course-review.js: the code, and the words that differ. */
window.PY_LESSON('course-review', {
  tasks: {
    'rev-plan': {
      instructions: `<p>Write <code>revision_plan(scores, lessons_by_area)</code>. <code>scores</code> maps an area to a self-rating from 1 to 4. <code>lessons_by_area</code> maps each area to lesson ids, and its key order is the course order.</p>
          <p>Return the areas rated below 3 as <code>[{"area": ..., "score": ..., "lessons": ...}]</code>, weakest first; ties keep course order. An area with no score counts as 1.</p>`,
      hint: "Build the rows in course order, then sort by score. sorted keeps ties in their old order.",
      starter: py`
def revision_plan(scores, lessons_by_area):
    pass
`,
      solution: py`
def revision_plan(scores, lessons_by_area):
    rows = [
        {"area": area, "score": scores.get(area, 1), "lessons": lessons}
        for area, lessons in lessons_by_area.items()
    ]
    weak = [row for row in rows if row["score"] < 3]
    return sorted(weak, key=lambda row: row["score"])
`,
      tests: py`
course = {"APIs": ["streaming", "errors-retries"], "RAG": ["grounded-answers", "rag-failures"], "Agents": ["bounding-agents"], "Evaluation": ["golden-datasets", "evals-in-ci"]}
@test("weakest first")
def _(): assert_equal(revision_plan({"APIs": 2, "RAG": 1, "Agents": 4, "Evaluation": 2}, course), [{"area": "RAG", "score": 1, "lessons": ["grounded-answers", "rag-failures"]}, {"area": "APIs", "score": 2, "lessons": ["streaming", "errors-retries"]}, {"area": "Evaluation", "score": 2, "lessons": ["golden-datasets", "evals-in-ci"]}])
@test("missing counts as 1")
def _(): assert_equal(revision_plan({"APIs": 3, "RAG": 3, "Evaluation": 4}, course), [{"area": "Agents", "score": 1, "lessons": ["bounding-agents"]}])
@test("all strong")
def _(): assert_equal(revision_plan({"APIs": 3, "RAG": 4, "Agents": 3, "Evaluation": 3}, course), [])
`
    },
    'rev-project': {
      instructions: `<p>Write <code>portfolio_check(project)</code>. <code>project</code> is a dict in which any key may be missing. Check these in order and list the label of each one that fails:</p>
<ol>
<li><code>"README"</code>: <code>project["readme"]</code> is a string of at least 200 characters.</li>
<li><code>"evaluation"</code>: <code>project["eval"]</code> is a dict with <code>cases</code> of at least 20 and a <code>pass_rate</code> between 0 and 1.</li>
<li><code>"failures listed"</code>: if <code>pass_rate</code> is below 1, <code>project["eval"]["failures"]</code> is a list that is not empty. (Skip this check when the evaluation itself fails.)</li>
<li><code>"cost estimate"</code>: <code>project["cost_per_month"]</code> is a number above 0.</li>
<li><code>"safety notes"</code>: <code>project["safety_notes"]</code> is a list that is not empty.</li>
<li><code>"demo"</code>: <code>project["demo_url"]</code> starts with <code>https://</code>.</li>
</ol>
<p>Return <code>{"ready": ..., "missing": ...}</code>, where <code>ready</code> is <code>True</code> when nothing is missing.</p>`,
      hint: "project.get(\"readme\", \"\") is safe when the key is missing. Then one if per rule, appending the label when the rule fails.",
      starter: py`
def portfolio_check(project):
    pass
`,
      solution: py`
def portfolio_check(project):
    missing = []
    if len(project.get("readme", "")) < 200:
        missing.append("README")

    evaluation = project.get("eval", {})
    pass_rate = evaluation.get("pass_rate", -1)
    if evaluation.get("cases", 0) < 20 or not 0 <= pass_rate <= 1:
        missing.append("evaluation")
    elif pass_rate < 1 and not evaluation.get("failures"):
        missing.append("failures listed")

    if project.get("cost_per_month", 0) <= 0:
        missing.append("cost estimate")
    if not project.get("safety_notes"):
        missing.append("safety notes")
    if not project.get("demo_url", "").startswith("https://"):
        missing.append("demo")
    return {"ready": not missing, "missing": missing}
`,
      tests: py`
good = {"readme": "x" * 240, "eval": {"cases": 40, "pass_rate": 0.92, "failures": ["charged twice", "gift wrap"]}, "cost_per_month": 58.5, "safety_notes": ["No refunds above £50 without approval"], "demo_url": "https://example.com/demo"}
@test("ready")
def _(): assert_equal(portfolio_check(good), {"ready": True, "missing": []})
@test("hidden failures")
def _(): assert_equal(portfolio_check({**good, "eval": {"cases": 40, "pass_rate": 0.92}}), {"ready": False, "missing": ["failures listed"]})
@test("perfect score needs no failures")
def _(): assert_equal(portfolio_check({**good, "eval": {"cases": 25, "pass_rate": 1}})["ready"], True)
@test("small eval")
def _(): assert_equal(portfolio_check({**good, "eval": {"cases": 8, "pass_rate": 0.9}})["missing"], ["evaluation"])
@test("empty project")
def _(): assert_equal(portfolio_check({}), {"ready": False, "missing": ["README", "evaluation", "cost estimate", "safety notes", "demo"]})
@test("http demo")
def _(): assert_equal(portfolio_check({**good, "demo_url": "http://example.com"})["missing"], ["demo"])
`
    }
  }
});
