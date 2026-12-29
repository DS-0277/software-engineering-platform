/* Python version of lessons/ch14-interview/03-debugging-scenarios.js: the code, and the words that differ. */
window.PY_LESSON('debugging-scenarios', {
  text: [
    ["getOrder", "get_order"]
  ],
  examples: [
    py`
# Compare a good and a bad trace stage by stage to find where they diverge.
good = {"retrieval": ["delivery-2026-12"], "prompt": "v14", "model": "m-2026-10", "output": "valid"}
bad  = {"retrieval": ["delivery-2026-06"], "prompt": "v14", "model": "m-2026-10", "output": "valid"}

stage = next(s for s in good if good[s] != bad[s])
print("First difference at:", stage, "→", bad[stage])
`
  ],
  tasks: {
    'dbg-diverge': {
      instructions: `<p>Write <code>first_divergence(good_traces, bad_traces, stages)</code>. Each trace is a dict with a value per stage. For each stage in order, compare the values seen in good traces with the values seen in bad traces. The first stage where <b>no</b> bad value appears among the good values is the suspect.</p>
<p>Return <code>{"stage": ..., "bad_values": ...}</code> where <code>bad_values</code> are the distinct bad values at that stage (in first-seen order), or <code>None</code> if every stage overlaps.</p>`,
      hint: "Values can be dicts, which cannot go into a set. Lists work: x in values compares by value.",
      starter: py`
def first_divergence(good_traces, bad_traces, stages):
    pass
`,
      solution: py`
def distinct(traces, stage):
    values = []
    for trace in traces:
        if trace[stage] not in values:
            values.append(trace[stage])
    return values

def first_divergence(good_traces, bad_traces, stages):
    for stage in stages:
        good_values, bad_values = distinct(good_traces, stage), distinct(bad_traces, stage)
        if not any(value in good_values for value in bad_values):
            return {"stage": stage, "bad_values": bad_values}
    return None
`,
      tests: py`
stages = ["prompt", "retrieval", "model", "parser"]
def trace(prompt, retrieval, model, parser): return dict(prompt=prompt, retrieval=retrieval, model=model, parser=parser)
good = [trace("v14", "idx-12-01", "m10", "ok"), trace("v14", "idx-12-01", "m10", "ok")]
bad = [trace("v14", "idx-06-01", "m10", "ok"), trace("v14", "idx-06-01", "m10", "ok")]
@test("stale index found")
def _(): assert_equal(first_divergence(good, bad, stages), {"stage": "retrieval", "bad_values": ["idx-06-01"]})
@test("model change")
def _(): assert_equal(first_divergence(good, [trace("v14", "idx-12-01", "m11", "error")], stages), {"stage": "model", "bad_values": ["m11"]})
@test("dicts compared by value")
def _(): assert_equal(first_divergence([{"cfg": {"t": 0.2}}], [{"cfg": {"t": 0.9}}, {"cfg": {"t": 0.9}}], ["cfg"]), {"stage": "cfg", "bad_values": [{"t": 0.9}]})
@test("no divergence")
def _(): assert_equal(first_divergence(good, good, stages), None); assert_equal(first_divergence(good, bad, stages)["stage"], "retrieval")
`
    },
    'dbg-project': {
      instructions: `<p>Write <code>triage(before, after, changes)</code>. <code>before</code> and <code>after</code> are metric snapshots <code>{"parse_error_rate": ..., "p95_ms": ..., "cost_per_req": ..., "cache_hit_rate": ..., "stale_answer_rate": ..., "tool_calls_per_turn": ...}</code>. <code>changes</code> lists recent events like <code>{"type": "prompt", "at": 2}</code>, sorted by time; the type is <code>"prompt"</code>, <code>"model"</code>, <code>"index"</code>, <code>"deploy"</code> or <code>"provider"</code>.</p>
<p>Find symptoms, in this order: <code>"parse errors"</code> if parse_error_rate at least doubled and is above 0.01; <code>"latency"</code> if p95 rose by more than 30%; <code>"cost"</code> if cost per request rose by more than 30%; <code>"cache"</code> if cache hit rate fell by more than 0.1 (absolute); <code>"stale answers"</code> if stale_answer_rate rose by more than 0.02 (absolute); <code>"tool loops"</code> if tool calls per turn rose by more than 50%.</p>
<p>For each symptom, the suspects are change types that commonly cause it: parse errors → model, prompt; latency → provider, deploy, prompt; cost → prompt, deploy; cache → prompt, deploy; stale answers → index; tool loops → deploy, model, prompt. Return <code>[{"symptom": ..., "suspect": ...}]</code>, where suspect is the type of the <b>most recent</b> change whose type is in that list, or <code>"unknown"</code>.</p>`,
      hint: "A helper that finds the most recent change of the listed types keeps each rule to one line.",
      starter: py`
def triage(before, after, changes):
    pass
`,
      solution: py`
SUSPECTS = {
    "parse errors": ["model", "prompt"],
    "latency": ["provider", "deploy", "prompt"],
    "cost": ["prompt", "deploy"],
    "cache": ["prompt", "deploy"],
    "stale answers": ["index"],
    "tool loops": ["deploy", "model", "prompt"],
}

def triage(before, after, changes):
    def grew(metric, factor):
        return after[metric] > before[metric] * factor

    present = {
        "parse errors": after["parse_error_rate"] >= 2 * before["parse_error_rate"] and after["parse_error_rate"] > 0.01,
        "latency": grew("p95_ms", 1.3),
        "cost": grew("cost_per_req", 1.3),
        "cache": before["cache_hit_rate"] - after["cache_hit_rate"] > 0.1 + 1e-9,
        "stale answers": after["stale_answer_rate"] - before["stale_answer_rate"] > 0.02 + 1e-9,
        "tool loops": grew("tool_calls_per_turn", 1.5),
    }

    def suspect(symptom):
        recent_first = [change["type"] for change in reversed(changes)]
        return next((kind for kind in recent_first if kind in SUSPECTS[symptom]), "unknown")

    return [{"symptom": name, "suspect": suspect(name)} for name, found in present.items() if found]
`,
      tests: py`
before = {"parse_error_rate": 0.004, "p95_ms": 2100, "cost_per_req": 0.011, "cache_hit_rate": 0.42, "stale_answer_rate": 0.01, "tool_calls_per_turn": 1.2}
def changed(*types): return [{"type": kind, "at": at} for at, kind in enumerate(types, start=1)]
@test("prompt change broke caching")
def _(): assert_equal(triage(before, {**before, "cost_per_req": 0.019, "cache_hit_rate": 0.05, "p95_ms": 2900}, changed("index", "prompt")), [{"symptom": "latency", "suspect": "prompt"}, {"symptom": "cost", "suspect": "prompt"}, {"symptom": "cache", "suspect": "prompt"}])
@test("stale index")
def _(): assert_equal(triage(before, {**before, "stale_answer_rate": 0.09}, changed("deploy")), [{"symptom": "stale answers", "suspect": "unknown"}])
@test("model upgrade")
def _(): assert_equal(triage(before, {**before, "parse_error_rate": 0.03, "tool_calls_per_turn": 2.5}, changed("model", "provider")), [{"symptom": "parse errors", "suspect": "model"}, {"symptom": "tool loops", "suspect": "model"}])
@test("all quiet")
def _(): assert_equal(triage(before, before, []), [])
`
    }
  }
});
