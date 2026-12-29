/* Python version of lessons/ch03-apis/03-streaming.js: the code, and the words that differ. */
window.PY_LESSON('streaming', {
  text: [
    ["for await (const ev of AI.stream(req))", "for event in AI.stream(**request)"],
    ["With an async iterator, <code>break</code> out of the loop;", "In Python, <code>break</code> out of the loop and close the stream (the SDKs do it for you in a <code>with</code> block);"]
  ],
  examples: [
    py`
import time

request = {
    "model": "balanced-m",
    "system": "[RET-01] Unworn shoes can be returned within 30 days.",
    "messages": [{"role": "user", "content": "Can I return unworn shoes?"}],
}
start = time.perf_counter()
text = ""
for event in AI.stream(**request):
    ms = round((time.perf_counter() - start) * 1000)
    if event["type"] == "start":
        print("first event after", ms, "ms")
    elif event["type"] == "delta":
        text += event["text"]
    elif event["type"] == "stop":
        print("done after", ms, "ms, stop:", event["stop_reason"], "output tokens:", event["usage"]["output"])
print(text)
`
  ],
  tasks: {
    'st-collect': {
      instructions: `<p>Write <code>collect(events)</code> that reads stream events from an iterator (such as <code>AI.stream(...)</code>) and returns <code>{"text": ..., "stop_reason": ..., "usage": ..., "complete": ...}</code>. <code>text</code> joins every <code>delta</code>; <code>stop_reason</code> and <code>usage</code> come from the <code>stop</code> event; <code>complete</code> is <code>True</code> only if a <code>stop</code> event arrived. If no stop event arrives, <code>stop_reason</code> and <code>usage</code> are <code>None</code>.</p>`,
      hint: "A for loop over the events, with four variables you fill in as events arrive.",
      starter: py`
def collect(events):
    pass
`,
      solution: py`
def collect(events):
    text, stop_reason, usage, complete = "", None, None, False
    for event in events:
        if event["type"] == "delta":
            text += event["text"]
        elif event["type"] == "stop":
            stop_reason, usage, complete = event["stop_reason"], event["usage"], True
    return {"text": text, "stop_reason": stop_reason, "usage": usage, "complete": complete}
`,
      demo: py`
print(collect(AI.stream(
    system="[SHP-01] Standard delivery takes 3 to 5 working days.",
    messages=[{"role": "user", "content": "How many days does standard delivery take?"}],
)))
`,
      tests: py`
@test("joins the deltas")
def _(): assert_equal(collect(iter([{"type": "start"}, {"type": "delta", "text": "Hel"}, {"type": "delta", "text": "lo"}, {"type": "stop", "stop_reason": "end", "usage": {"input": 3, "output": 2}}]))["text"], "Hello")
@test("takes stop reason and usage from the stop event")
def _(): r = collect(iter([{"type": "delta", "text": "x"}, {"type": "stop", "stop_reason": "max_tokens", "usage": {"input": 1, "output": 1}}])); assert_equal([r["stop_reason"], r["usage"], r["complete"]], ["max_tokens", {"input": 1, "output": 1}, True])
@test("no stop event means incomplete")
def _(): assert_equal(collect(iter([{"type": "start"}, {"type": "delta", "text": "half an ans"}])), {"text": "half an ans", "stop_reason": None, "usage": None, "complete": False})
@test("works with the toy model stream")
def _():
    req = {"system": "[SHP-01] Standard delivery takes 3 to 5 working days.", "messages": [{"role": "user", "content": "How many days does standard delivery take?"}]}
    r = collect(AI.stream(**req)); assert_equal(r["text"], AI.chat(**req)["text"]); assert_true(r["complete"], "complete")
`
    },
    'st-project': {
      instructions: `<p>Write <code>render(events, max_chars=None)</code> that plays a stream like a chat UI would:</p>
        <ol>
          <li>Measure <code>ttft</code>: milliseconds from the start of <code>render</code> until the first <code>delta</code> (use <code>time.perf_counter()</code>, which counts in seconds; the sandbox clock is virtual but behaves like real time).</li>
          <li>Append deltas to <code>text</code>. If <code>max_chars</code> is set and <code>len(text)</code> reaches it, the user "clicked stop": cut <code>text</code> to exactly <code>max_chars</code> characters, <code>break</code> out of the loop and set <code>status: "cancelled"</code>.</li>
          <li>If a <code>stop</code> event arrives, <code>status: "done"</code>. If the stream ends without one (and was not cancelled), <code>status: "interrupted"</code>.</li>
          <li>Return <code>{"text": ..., "status": ..., "ttft": ..., "total": ...}</code> where <code>total</code> is the milliseconds until <code>render</code> finished.</li>
        </ol>`,
      hint: "Record time.perf_counter() at the start; set ttft on the first delta only; break after cutting the text.",
      starter: py`
import time

def render(events, max_chars=None):
    pass
`,
      solution: py`
import time

def render(events, max_chars=None):
    start = time.perf_counter()
    def ms():
        return (time.perf_counter() - start) * 1000
    text, ttft, status = "", None, "interrupted"
    for event in events:
        if event["type"] == "delta":
            if ttft is None:
                ttft = ms()
            text += event["text"]
            if max_chars is not None and len(text) >= max_chars:
                text, status = text[:max_chars], "cancelled"
                break
        elif event["type"] == "stop":
            status = "done"
    return {"text": text, "status": status, "ttft": ttft, "total": ms()}
`,
      demo: py`
request = {
    "model": "fast-s",
    "system": "[RET-01] Unworn shoes can be returned within 30 days for a full refund.",
    "messages": [{"role": "user", "content": "Can I return unworn shoes for a refund?"}],
}
print(render(AI.stream(**request)))
print(render(AI.stream(**request), max_chars=12))
`,
      tests: py`
REQ = {"model": "fast-s", "system": "[RET-01] Unworn shoes can be returned within 30 days for a full refund.", "messages": [{"role": "user", "content": "Can I return unworn shoes for a refund?"}]}
@test("plays a full stream")
def _(): r = render(AI.stream(**REQ)); assert_equal(r["status"], "done"); assert_equal(r["text"], AI.chat(**REQ)["text"])
@test("measures time to first token")
def _(): r = render(AI.stream(**REQ)); assert_true(249 <= r["ttft"] < 450, f"fast-s first token is ~250 ms, got {r['ttft']}"); assert_true(r["total"] > r["ttft"], "total after ttft")
@test("stops at max_chars")
def _(): r = render(AI.stream(**REQ), max_chars=12); assert_equal([len(r["text"]), r["status"]], [12, "cancelled"])
@test("missing stop event means interrupted")
def _(): assert_equal(render(iter([{"type": "start"}, {"type": "delta", "text": "Half"}]))["status"], "interrupted")
@test("ttft is None when no text arrives")
def _(): assert_equal(render(iter([{"type": "start"}]))["ttft"], None)
`
    }
  }
});
