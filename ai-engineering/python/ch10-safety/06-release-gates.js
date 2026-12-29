/* Python version of lessons/ch10-safety/06-release-gates.js: the code, and the words that differ. */
window.PY_LESSON('release-gates', {
  examples: [
    py`
# Prepare containment before you need it: flags checked on every request.
flags = {"assistant_enabled": True, "refund_tool_enabled": True, "prompt_version": "v12", "model_version": "pinned-2026-10"}

def handle(request):
    if not flags["assistant_enabled"]:
        return "Connecting you with our team…"
    tools = ["get_order"]
    if flags["refund_tool_enabled"]:
        tools.append("issue_refund")
    return f"assistant {flags['prompt_version']} with tools: {', '.join(tools)}"

print(handle("Where is my order?"))
flags["refund_tool_enabled"] = False     # incident: refunds look wrong
print(handle("Where is my order?"))
flags["assistant_enabled"] = False       # worse: turn the assistant off
print(handle("Where is my order?"))
`
  ],
  tasks: {
    'rel-sev': {
      instructions: `<p>Write <code>severity(incident)</code> for a dict with <code>"data_exposed"</code> (<code>True</code> or <code>False</code>), <code>"money_lost"</code> (pounds), <code>"harmful_content"</code> (<code>True</code> or <code>False</code>), <code>"users_affected"</code> (number) and <code>"public"</code> (<code>True</code> or <code>False</code>). Return the first that applies:</p>
<ol>
  <li><code>"SEV1"</code>: personal data exposed, or more than £10,000 lost, or harmful content seen by more than 100 users;</li>
  <li><code>"SEV2"</code>: any harmful content, or any money lost, or the incident is public;</li>
  <li><code>"SEV3"</code>: more than 50 users affected;</li>
  <li><code>"SEV4"</code>: otherwise.</li>
</ol>
<p>Missing fields count as <code>False</code> or 0.</p>`,
      hint: "Read each field with .get and a default, then check the rules in order.",
      starter: py`
def severity(incident):
    pass
`,
      solution: py`
def severity(incident):
    money = incident.get("money_lost", 0)
    users = incident.get("users_affected", 0)
    harmful = incident.get("harmful_content", False)
    if incident.get("data_exposed") or money > 10_000 or (harmful and users > 100):
        return "SEV1"
    if harmful or money > 0 or incident.get("public"):
        return "SEV2"
    if users > 50:
        return "SEV3"
    return "SEV4"
`,
      demo: py`print(severity({"data_exposed": True, "users_affected": 1}))`,
      tests: py`
@test("one exposure is SEV1")
def _(): assert_equal(severity({"data_exposed": True, "users_affected": 1}), "SEV1")
@test("money")
def _(): assert_equal([severity({"money_lost": 20000}), severity({"money_lost": 50})], ["SEV1", "SEV2"])
@test("harmful content scale")
def _(): assert_equal([severity({"harmful_content": True, "users_affected": 500}), severity({"harmful_content": True, "users_affected": 3})], ["SEV1", "SEV2"])
@test("public")
def _(): assert_equal(severity({"public": True}), "SEV2")
@test("many users, no harm")
def _(): assert_equal(severity({"users_affected": 300}), "SEV3")
@test("minor")
def _(): assert_equal(severity({}), "SEV4")
`
    },
    'rel-project': {
      instructions: `<p>Write <code>release_ready(checks, required, now, current)</code>. Each check is <code>{"name": ..., "passed": ..., "owner": ..., "signed_at": ..., "covers": ...}</code>: <code>signed_at</code> is a <code>datetime</code>, and <code>covers</code> is a dict of versions it was signed against, e.g. <code>{"model": "m-1", "prompt": "v12"}</code>. <code>current</code> holds the versions now in the release. A check is <b>valid</b> when:</p>
<ul>
  <li>it passed and has an owner;</li>
  <li>it was signed within the last 30 days of <code>now</code>;</li>
  <li>every version in its <code>covers</code> equals the same key in <code>current</code>.</li>
</ul>
<p>Return <code>{"ready": ..., "problems": ...}</code>. For each name in <code>required</code>, in order, add at most one problem, the first that applies: <code>"NAME: missing"</code>, <code>"NAME: failed"</code>, <code>"NAME: no owner"</code>, <code>"NAME: expired"</code>, <code>"NAME: stale KEY"</code> (the first key in <code>covers</code> that differs). <code>ready</code> is <code>True</code> when there are no problems.</p>`,
      hint: "Subtracting two datetimes gives a timedelta: compare it with timedelta(days=30). A helper that returns the first problem of one check, or None, keeps the loop short.",
      starter: py`
from datetime import datetime, timedelta

def release_ready(checks, required, now, current):
    pass
`,
      solution: py`
from datetime import datetime, timedelta

def first_problem(check, now, current):
    if check is None:
        return "missing"
    if not check["passed"]:
        return "failed"
    if not check["owner"]:
        return "no owner"
    if now - check["signed_at"] > timedelta(days=30):
        return "expired"
    for key, version in check["covers"].items():
        if current.get(key) != version:
            return f"stale {key}"
    return None

def release_ready(checks, required, now, current):
    by_name = {c["name"]: c for c in checks}
    problems = []
    for name in required:
        problem = first_problem(by_name.get(name), now, current)
        if problem:
            problems.append(f"{name}: {problem}")
    return {"ready": not problems, "problems": problems}
`,
      tests: py`
from datetime import datetime, timedelta
NOW = datetime(2026, 12, 14, 9, 0)
CURRENT = {"model": "m-2", "prompt": "v13"}
def signed(name, passed, owner, days, **covers): return {"name": name, "passed": passed, "owner": owner, "signed_at": NOW - timedelta(days=days), "covers": covers}
CHECKS = [signed("evals", True, "Ana", 2, model="m-2", prompt="v12"), signed("privacy", True, "Tom", 40), signed("safety", False, "Sam", 0), signed("killswitch", True, "", 0), signed("docs", True, "Lee", 1, model="m-2")]
@test("lists problems in order")
def _(): assert_equal(release_ready(CHECKS, required=["evals", "privacy", "safety", "killswitch", "docs", "fallback"], now=NOW, current=CURRENT), {"ready": False, "problems": ["evals: stale prompt", "privacy: expired", "safety: failed", "killswitch: no owner", "fallback: missing"]})
@test("ready")
def _(): assert_equal(release_ready(CHECKS, required=["docs"], now=NOW, current=CURRENT), {"ready": True, "problems": []})
@test("exactly 30 days is still valid")
def _(): assert_equal(release_ready([signed("x", True, "a", 30)], required=["x"], now=NOW, current=CURRENT)["ready"], True)
`
    }
  }
});
