/* Python version of lessons/ch04-prompting/04-reasoning-models.js: the code, and the words that differ. */
window.PY_LESSON('reasoning-models', {
  tasks: {
    'rm-vote': {
      instructions: `<p>Write <code>vote(ask, n)</code> that calls <code>ask()</code> <code>n</code> times (it returns a string answer), normalises each answer with <code>.strip().lower()</code>, and returns <code>{"answer": ..., "votes": ..., "agreement": ...}</code>: the most common normalised answer (ties go to the one that reached the top count first), how many votes it got, and <code>votes / n</code>.</p>`,
      hint: "Count in a dict (or a Counter), and update the leader only when a count becomes strictly larger.",
      starter: py`
def vote(ask, n):
    pass
`,
      solution: py`
from collections import Counter

def vote(ask, n):
    counts, best = Counter(), None
    for _ in range(n):
        answer = ask().strip().lower()
        counts[answer] += 1
        if best is None or counts[answer] > counts[best]:
            best = answer
    return {"answer": best, "votes": counts[best], "agreement": counts[best] / n}
`,
      demo: py`
answers = iter(["42", " 42 ", "41", "42", "40"])
print(vote(lambda: next(answers), 5))
`,
      tests: py`
def seq(*answers): left = iter(answers); return lambda: next(left)
@test("takes the majority")
def _(): assert_equal(vote(seq("42", " 42 ", "41", "42", "40"), 5), {"answer": "42", "votes": 3, "agreement": 0.6})
@test("normalises case and spaces")
def _(): assert_equal(vote(seq("Paris", "paris ", "Lyon"), 3)["answer"], "paris")
@test("ties go to the first to reach the top")
def _(): assert_equal(vote(seq("a", "b", "b", "a"), 4)["answer"], "b")
@test("calls ask n times")
def _(): calls = []; vote(lambda: calls.append(1) or "x", 7); assert_equal(len(calls), 7)
`
    },
    'rm-project': {
      instructions: `<p>Build a router that turns thinking on only when it is likely to help. Write <code>plan_request(task)</code> where <code>task</code> is <code>{"text": ..., "kind": ..., "value_usd": ...}</code>:</p>
        <ul>
          <li><code>kind</code> is one of <code>"classify"</code>, <code>"extract"</code>, <code>"rewrite"</code>, <code>"analyse"</code>, <code>"code"</code>, <code>"plan"</code>.</li>
          <li>Thinking is <b>off</b> for classify, extract and rewrite.</li>
          <li>For analyse, code and plan: <code>"high"</code> effort if <code>value_usd >= 50</code>, otherwise <code>"low"</code>.</li>
          <li>Also turn thinking on at <code>"low"</code> for any kind if the text contains 3 or more of these words (case-insensitive, whole words): <code>if</code>, <code>unless</code>, <code>then</code>, <code>except</code>, <code>calculate</code>, <code>compare</code>, <code>why</code>. Never lower an effort already set.</li>
        </ul>
        <p>Return <code>{"model": ..., "effort": ...}</code>: model <code>"fast-s"</code> with effort <code>"off"</code>, or <code>"balanced-m"</code> with <code>"low"</code> or <code>"high"</code>. Raise a <code>ValueError</code> for an unknown kind.</p>`,
      hint: "Decide the effort from the kind first, then count cue words and only raise \"off\" to \"low\".",
      starter: py`
import re

def plan_request(task):
    pass
`,
      solution: py`
import re

THINK_KINDS = {"analyse", "code", "plan"}
FAST_KINDS = {"classify", "extract", "rewrite"}
CUE_WORDS = {"if", "unless", "then", "except", "calculate", "compare", "why"}

def plan_request(task):
    kind = task["kind"]
    if kind not in THINK_KINDS | FAST_KINDS:
        raise ValueError(f"unknown kind: {kind}")
    effort = "off"
    if kind in THINK_KINDS:
        effort = "high" if task["value_usd"] >= 50 else "low"
    cues = sum(w in CUE_WORDS for w in re.findall(r"[a-z]+", task["text"].lower()))
    if cues >= 3 and effort == "off":
        effort = "low"
    return {"model": "fast-s" if effort == "off" else "balanced-m", "effort": effort}
`,
      demo: py`
print(plan_request({"text": "Is this about billing?", "kind": "classify", "value_usd": 0.01}))
print(plan_request({"text": "Review this contract clause", "kind": "analyse", "value_usd": 200}))
print(plan_request({"text": "Calculate the refund if the item was opened, unless it was faulty, then compare with policy", "kind": "extract", "value_usd": 1}))
`,
      tests: py`
def plan(text, kind, value): return plan_request({"text": text, "kind": kind, "value_usd": value})
@test("classification is fast")
def _(): assert_equal(plan("Is this about billing?", "classify", 0.01), {"model": "fast-s", "effort": "off"})
@test("valuable analysis thinks hard")
def _(): assert_equal(plan("Review this clause", "analyse", 200), {"model": "balanced-m", "effort": "high"})
@test("cheap code thinks a little")
def _(): assert_equal(plan("Fix the bug", "code", 5), {"model": "balanced-m", "effort": "low"})
@test("reasoning cue words turn thinking on")
def _(): assert_equal(plan("Calculate the refund if opened, unless faulty", "extract", 1), {"model": "balanced-m", "effort": "low"})
@test("cue words do not lower high effort")
def _(): assert_equal(plan("Why, if, then?", "plan", 100)["effort"], "high")
@test("whole words only")
def _(): assert_equal(plan("Gifted thence whys", "rewrite", 1)["effort"], "off")
@test("unknown kind raises")
def _(): assert_raises(ValueError, plan, "x", "poem", 1)
`
    }
  }
});
