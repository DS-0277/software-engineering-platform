/* Python version of lessons/ch03-apis/02-roles-parameters.js: the code, and the words that differ. */
window.PY_LESSON('roles-parameters', {
  examples: [
    py`
# What a provider does with stop sequences, in a few lines:
def apply_stop(text, stops):
    found = [(text.index(s), s) for s in stops if s in text]
    if not found:
        return {"text": text, "stop_reason": "end_turn"}
    cut, _ = min(found)
    return {"text": text[:cut], "stop_reason": "stop_sequence"}

print(apply_stop("<answer>30 days</answer> Hope this helps!", ["</answer>"]))
print(apply_stop("Just an answer.", ["</answer>"]))
`
  ],
  tasks: {
    'rp-alternate': {
      instructions: `<p>Some APIs reject two messages with the same role in a row. Write <code>normalise(messages)</code> that merges consecutive messages with the same role into one, joining their contents with <code>"\\n\\n"</code>. It should also drop messages whose content is empty or only spaces. Return a new list; do not change the input.</p>`,
      hint: "Skip empty ones first; then either add to the last message (same role) or append a new dict.",
      starter: py`
def normalise(messages):
    pass
`,
      solution: py`
def normalise(messages):
    out = []
    for m in messages:
        if not m["content"].strip():
            continue
        if out and out[-1]["role"] == m["role"]:
            out[-1]["content"] += "\n\n" + m["content"]
        else:
            out.append(dict(m))     # a copy, so the input stays as it was
    return out
`,
      demo: py`
print(normalise([
    {"role": "user", "content": "Hi"},
    {"role": "user", "content": "Are you there?"},
    {"role": "assistant", "content": "Yes!"},
    {"role": "user", "content": "   "},
    {"role": "user", "content": "Great."},
]))
`,
      tests: py`
def u(text): return {"role": "user", "content": text}
def a(text): return {"role": "assistant", "content": text}
MSGS = [u("Hi"), u("Are you there?"), a("Yes!"), u("   "), u("Great.")]
@test("merges same-role neighbours")
def _(): assert_equal(normalise(MSGS), [u("Hi\n\nAre you there?"), a("Yes!"), u("Great.")])
@test("does not change the input")
def _(): r = normalise(MSGS); assert_equal(MSGS[0], u("Hi")); assert_equal(len(r), 3)
@test("an empty list stays empty")
def _(): assert_equal(normalise([]), [])
@test("already alternating is unchanged")
def _(): assert_equal(normalise([u("a"), a("b")]), [u("a"), a("b")])
@test("drops empty messages between same roles")
def _(): assert_equal(normalise([u("a"), a(""), u("b")]), [u("a\n\nb")])
`
    },
    'rp-project': {
      instructions: `<p>Teams keep generation settings per task. Write <code>build_request(task, system, messages)</code> using the presets below, and validate the input:</p>
        <ul>
          <li><code>classify</code>: temperature 0, max_tokens 10, stop <code>["\\n"]</code></li>
          <li><code>answer</code>: temperature 0.2, max_tokens 600, stop <code>[]</code></li>
          <li><code>write</code>: temperature 0.9, max_tokens 1200, stop <code>[]</code></li>
        </ul>
        <p>Return <code>{"model": "balanced-m", "system": ..., "messages": ..., "temperature": ..., "max_tokens": ..., "stop": ...}</code>. Raise a <code>ValueError</code> if the task is unknown, if <code>messages</code> is empty, or if the last message is not from the <code>user</code>.</p>`,
      hint: "A dict of presets, three checks that raise, then build the request dict.",
      starter: py`
def build_request(task, system, messages):
    pass
`,
      solution: py`
PRESETS = {
    "classify": {"temperature": 0, "max_tokens": 10, "stop": ["\n"]},
    "answer": {"temperature": 0.2, "max_tokens": 600, "stop": []},
    "write": {"temperature": 0.9, "max_tokens": 1200, "stop": []},
}

def build_request(task, system, messages):
    if task not in PRESETS:
        raise ValueError(f"unknown task: {task}")
    if not messages:
        raise ValueError("messages must not be empty")
    if messages[-1]["role"] != "user":
        raise ValueError("the last message must be from the user")
    return {"model": "balanced-m", "system": system, "messages": messages, **PRESETS[task]}
`,
      demo: py`print(build_request("classify", "Label the email.", [{"role": "user", "content": "Where is my parcel?"}]))`,
      tests: py`
M = [{"role": "user", "content": "Hi"}]
def settings(task): r = build_request(task, "S", M); return [r["temperature"], r["max_tokens"], r["stop"]]
@test("classify preset")
def _(): assert_equal(settings("classify"), [0, 10, ["\n"]])
@test("answer preset")
def _(): assert_equal(settings("answer"), [0.2, 600, []])
@test("write preset and the rest of the request")
def _(): assert_equal(build_request("write", "S", M), {"model": "balanced-m", "system": "S", "messages": M, "temperature": 0.9, "max_tokens": 1200, "stop": []})
@test("unknown task raises")
def _(): assert_raises(ValueError, build_request, "dance", "S", M)
@test("empty messages raise")
def _(): assert_raises(ValueError, build_request, "answer", "S", [])
@test("must end with a user message")
def _(): assert_raises(ValueError, build_request, "answer", "S", [{"role": "user", "content": "a"}, {"role": "assistant", "content": "b"}])
`
    }
  }
});
