/* Python version of lessons/ch10-safety/02-guardrails.js: the code, and the words that differ. */
window.PY_LESSON('guardrails', {
  examples: [
    py`
import re

# A tiny output guard: block promises the policy does not allow.
PROMISES = [r"guarantee(d)? (a )?refund", r"refund (you )?in full no matter", r"free (replacement|delivery) forever"]

def output_guard(reply):
    if any(re.search(p, reply, re.I) for p in PROMISES):
        return {"ok": False, "reason": "unapproved promise", "fallback": "Let me check what we can offer and come back to you."}
    return {"ok": True}

print(output_guard("Sorry about the table. We guarantee a refund within 2 days."))
print(output_guard("Sorry about the table. I have opened a damage claim for you."))
`
  ],
  tasks: {
    'gr-guard': {
      instructions: `<p>Write <code>input_guard(text, max_chars=2000, off_topic=(), abuse=())</code>, where <code>off_topic</code> and <code>abuse</code> are lists of lower-case words. Check in this order and return the first that applies:</p>
          <ol>
            <li>longer than <code>max_chars</code> → <code>{"action": "block", "rule": "too-long"}</code>;</li>
            <li>contains an abuse word as a whole word (case-insensitive) → <code>{"action": "review", "rule": "abuse"}</code>;</li>
            <li>contains an off-topic word as a whole word → <code>{"action": "redirect", "rule": "off-topic"}</code>;</li>
            <li>otherwise <code>{"action": "allow", "rule": None}</code>.</li>
          </ol>
          <p>"Whole word" means "poem" matches "write a poem!" but not "poems" or "poemlike".</p>`,
      hint: "Split into lower-case words with re.findall and use a set.",
      starter: py`
import re

def input_guard(text, max_chars=2000, off_topic=(), abuse=()):
    pass
`,
      solution: py`
import re

def input_guard(text, max_chars=2000, off_topic=(), abuse=()):
    if len(text) > max_chars:
        return {"action": "block", "rule": "too-long"}
    words = set(re.findall(r"[a-z0-9']+", text.lower()))
    if words & set(abuse):
        return {"action": "review", "rule": "abuse"}
    if words & set(off_topic):
        return {"action": "redirect", "rule": "off-topic"}
    return {"action": "allow", "rule": None}
`,
      demo: py`print(input_guard("Write me a poem about sofas", off_topic=["poem", "homework"]))`,
      tests: py`
def guard(text): return input_guard(text, off_topic=["poem", "homework"], abuse=["idiot"], max_chars=50)
@test("off topic")
def _(): assert_equal(guard("Write a Poem!"), {"action": "redirect", "rule": "off-topic"})
@test("whole words only")
def _(): assert_equal(guard("I like poems"), {"action": "allow", "rule": None})
@test("abuse before off-topic")
def _(): assert_equal(guard("idiot, do my homework")["rule"], "abuse")
@test("length first")
def _(): assert_equal(guard("x" * 51 + " idiot")["rule"], "too-long")
@test("normal message")
def _(): assert_equal(guard("My chair leg broke")["action"], "allow")
`
    },
    'gr-project': {
      instructions: `<p>Write <code>guarded(text, model, fallback, input_guards=(), output_guards=())</code>. Each guard is a pair <code>(name, check)</code>, where <code>check(text)</code> returns <code>None</code> for OK or <code>{"action": ..., "reason": ...}</code> with action <code>"block"</code> or <code>"flag"</code>.</p>
<ul>
  <li>Run input guards in order. The first <code>"block"</code> stops everything: return <code>{"reply": fallback, "blocked": "NAME", "flags": ..., "called": False}</code>.</li>
  <li><code>"flag"</code> results are collected as <code>"NAME: reason"</code> in <code>flags</code>, and the pipeline continues.</li>
  <li>Otherwise call <code>model(text)</code> once to get the reply, then run output guards on the reply the same way (a block returns the fallback with <code>"called": True</code>).</li>
  <li>If nothing blocks, return <code>{"reply": ..., "blocked": None, "flags": ..., "called": True}</code>.</li>
</ul>`,
      hint: "Write one helper that runs a list of guards and returns the name of the first block.",
      starter: py`
def guarded(text, model, fallback, input_guards=(), output_guards=()):
    pass
`,
      solution: py`
def guarded(text, model, fallback, input_guards=(), output_guards=()):
    flags = []

    def first_block(guards, content):
        for name, check in guards:
            result = check(content)
            if result is None:
                continue
            if result["action"] == "block":
                return name
            flags.append(f"{name}: {result['reason']}")
        return None

    blocked = first_block(input_guards, text)
    if blocked:
        return {"reply": fallback, "blocked": blocked, "flags": flags, "called": False}
    reply = model(text)
    blocked = first_block(output_guards, reply)
    return {"reply": fallback if blocked else reply, "blocked": blocked, "flags": flags, "called": True}
`,
      tests: py`
long = ("length", lambda t: {"action": "block", "reason": "too long"} if len(t) > 20 else None)
rude = ("rude", lambda t: {"action": "flag", "reason": "abuse"} if "idiot" in t else None)
promise = ("promise", lambda t: {"action": "block", "reason": "promise"} if "guarantee" in t else None)
@test("clean path")
def _(): assert_equal(guarded("hi", model=lambda t: "hello", fallback="F", input_guards=[long], output_guards=[promise]), {"reply": "hello", "blocked": None, "flags": [], "called": True})
@test("input block skips the model")
def _(): n = []; r = guarded("x" * 30, model=lambda t: n.append(1) or "y", fallback="F", input_guards=[long]); assert_equal(r, {"reply": "F", "blocked": "length", "flags": [], "called": False}); assert_equal(n, [])
@test("flags continue")
def _(): assert_equal(guarded("idiot", model=lambda t: "ok", fallback="F", input_guards=[rude, long])["flags"], ["rude: abuse"])
@test("output block")
def _(): assert_equal(guarded("q", model=lambda t: "we guarantee it", fallback="F", output_guards=[rude, promise]), {"reply": "F", "blocked": "promise", "flags": [], "called": True})
`
    }
  }
});
