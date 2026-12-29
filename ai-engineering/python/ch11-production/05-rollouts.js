/* Python version of lessons/ch11-production/05-rollouts.js: the code, and the words that differ. */
window.PY_LESSON('rollouts', {
  examples: [
    py`
# Stable assignment: the same user always gets the same version.
def bucket(user):
    h = 2166136261
    for ch in user:
        h = ((h ^ ord(ch)) * 16777619) % 2 ** 32
    return h % 100

def assign(user, canary_percent):
    return "v13 (canary)" if bucket(user) < canary_percent else "v12"

for user in ["ana", "tom", "siobhan", "lee", "pat"]:
    print(user, bucket(user), assign(user, 25))
`
  ],
  tasks: {
    'roll-assign': {
      instructions: `<p>Write <code>assign(user_id, rollout)</code>, where <code>rollout</code> is <code>{"salt": ..., "stages": [{"version": ..., "percent": ...}]}</code> and percents add up to 100. Hash the text <code>salt + ":" + user_id</code> with FNV-1a: start with <code>h = 2166136261</code>, and for each character do <code>h = ((h ^ ord(ch)) * 16777619) % 2 ** 32</code>. Then <code>h % 100</code> gives a bucket 0–99. Walk the stages in order, giving each its percent of buckets; return the version for the user's bucket.</p>
<p>Because the salt is part of the hash, a new experiment reshuffles users, while the same experiment always puts a user in the same group. Do not use Python's own <code>hash()</code>: for strings it changes every time the program starts.</p>`,
      hint: "Bucket first, then add up percents until you pass it.",
      starter: py`
def assign(user_id, rollout):
    pass
`,
      solution: py`
def bucket(text):
    h = 2166136261
    for ch in text:
        h = ((h ^ ord(ch)) * 16777619) % 2 ** 32
    return h % 100

def assign(user_id, rollout):
    b = bucket(f"{rollout['salt']}:{user_id}")
    edge = 0
    for stage in rollout["stages"]:
        edge += stage["percent"]
        if b < edge:
            return stage["version"]
`,
      demo: py`print(assign("ana", {"salt": "exp1", "stages": [{"version": "v13", "percent": 10}, {"version": "v12", "percent": 90}]}))`,
      tests: py`
USERS = [f"user{i}" for i in range(2000)]
def plan(p, salt="exp1"): return {"salt": salt, "stages": [{"version": "v13", "percent": p}, {"version": "v12", "percent": 100 - p}]}
def group(r, users=USERS): return [assign(u, r) for u in users]
@test("stable")
def _(): assert_equal(group(plan(10), USERS[:50]), group(plan(10), USERS[:50])); assert_equal(set(group(plan(50))), {"v12", "v13"})
@test("about 10% in canary")
def _(): n = group(plan(10)).count("v13"); assert_true(140 < n < 260, f"got {n}")
@test("0% and 100%")
def _(): assert_equal([assign("ana", plan(0)), assign("ana", plan(100))], ["v12", "v13"])
@test("widening keeps canary users in")
def _(): pairs = list(zip(group(plan(10)), group(plan(25)))); assert_true(all(b == "v13" for a, b in pairs if a == "v13") and ("v13", "v13") in pairs, "a canary user left")
@test("known buckets")
def _(): assert_equal(group(plan(50, "a"), ["x", "ana", "tom", "lee"]), ["v13" if b < 50 else "v12" for b in KNOWN])
def _fnv(text):
    h = 2166136261
    for ch in text: h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h % 100
KNOWN = [_fnv("a:" + u) for u in ["x", "ana", "tom", "lee"]]
`
    },
    'roll-project': {
      instructions: `<p>Write <code>judge_canary(control, canary, rules, min_samples=200)</code>. <code>control</code> and <code>canary</code> are <code>{"n": ..., "metrics": {name: value}}</code>. Each rule is <code>{"metric": ..., "max_ratio": ...}</code> (higher is worse) or <code>{"metric": ..., "min_ratio": ...}</code> (lower is worse), comparing canary ÷ control.</p>
        <p>Return <code>{"decision": ..., "reasons": ...}</code>:</p>
        <ul>
          <li>if either side has fewer than <code>min_samples</code>: <code>"wait"</code>, reasons <code>["not enough data"]</code>;</li>
          <li>for each rule in order, a breach adds a reason <code>"METRIC RATIO× (limit LIMIT×)"</code>, ratio to 2 decimals (e.g. <code>"guard_trips 3.00× (limit 2×)"</code>). If control is 0, the ratio is 1 when the canary is also 0, otherwise <code>math.inf</code> (shown as <code>"inf"</code>);</li>
          <li>any breach → <code>"rollback"</code>; otherwise <code>"promote"</code> with empty reasons.</li>
        </ul>`,
      hint: "Compute the ratio carefully when control is zero. f\"{math.inf:.2f}\" is \"inf\", so one format works for both.",
      starter: py`
import math

def judge_canary(control, canary, rules, min_samples=200):
    pass
`,
      solution: py`
import math

def judge_canary(control, canary, rules, min_samples=200):
    if min(control["n"], canary["n"]) < min_samples:
        return {"decision": "wait", "reasons": ["not enough data"]}
    reasons = []
    for rule in rules:
        name = rule["metric"]
        old, new = control["metrics"][name], canary["metrics"][name]
        if old:
            ratio = new / old
        else:
            ratio = math.inf if new else 1
        too_high = "max_ratio" in rule and ratio > rule["max_ratio"]
        too_low = "min_ratio" in rule and ratio < rule["min_ratio"]
        if too_high or too_low:
            limit = rule["max_ratio"] if too_high else rule["min_ratio"]
            reasons.append(f"{name} {ratio:.2f}× (limit {limit}×)")
    return {"decision": "rollback" if reasons else "promote", "reasons": reasons}
`,
      tests: py`
RULES = [{"metric": "p95_ms", "max_ratio": 1.5}, {"metric": "guard_trips", "max_ratio": 2}, {"metric": "resolved", "min_ratio": 0.95}]
CONTROL = {"n": 5000, "metrics": {"p95_ms": 4000, "guard_trips": 0.01, "resolved": 0.7}}
@test("healthy canary")
def _(): assert_equal(judge_canary(CONTROL, {"n": 400, "metrics": {"p95_ms": 4200, "guard_trips": 0.012, "resolved": 0.71}}, RULES), {"decision": "promote", "reasons": []})
@test("bad canary")
def _(): assert_equal(judge_canary(CONTROL, {"n": 400, "metrics": {"p95_ms": 4100, "guard_trips": 0.03, "resolved": 0.6}}, RULES), {"decision": "rollback", "reasons": ["guard_trips 3.00× (limit 2×)", "resolved 0.86× (limit 0.95×)"]})
@test("wait for data")
def _(): assert_equal(judge_canary(CONTROL, {"n": 50, "metrics": {}}, RULES), {"decision": "wait", "reasons": ["not enough data"]})
@test("zero control")
def _(): assert_equal(judge_canary({"n": 300, "metrics": {"errors": 0}}, {"n": 300, "metrics": {"errors": 0.01}}, [{"metric": "errors", "max_ratio": 2}])["reasons"], ["errors inf× (limit 2×)"])
`
    }
  }
});
