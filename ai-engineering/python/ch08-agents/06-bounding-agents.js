/* Python version of lessons/ch08-agents/06-bounding-agents.js: the code, and the words that differ. */
window.PY_LESSON('bounding-agents', {
  tasks: {
    'bd-guard': {
      instructions: `<p>Write <code>class Guard</code>, created with <code>Guard(max_repeats=3, max_errors_in_a_row=2)</code>. It has one method, <code>check(call, result)</code>, called after every tool call, where <code>call</code> is <code>{"name": ..., "input": ...}</code> and <code>result</code> has an <code>"is_error"</code> value. <code>check</code> returns <code>None</code> when all is well, or a reason string:</p>
<ul>
  <li><code>"repeat: NAME"</code> when the same name with the same input has now been seen <code>max_repeats</code> times in total in this run;</li>
  <li><code>"errors: N in a row"</code> when the last <code>max_errors_in_a_row</code> results were all errors, with N = that number.</li>
</ul>
<p>Check repeats first. A successful result resets the error streak.</p>`,
      hint: "Keep a list of the calls seen (a dict can't be a dict key, but list.count compares dicts fine), and a number for the error streak.",
      starter: py`
class Guard:
    def __init__(self, max_repeats=3, max_errors_in_a_row=2):
        self.max_repeats = max_repeats
        self.max_errors_in_a_row = max_errors_in_a_row

    def check(self, call, result):
        pass
`,
      solution: py`
class Guard:
    def __init__(self, max_repeats=3, max_errors_in_a_row=2):
        self.max_repeats = max_repeats
        self.max_errors_in_a_row = max_errors_in_a_row
        self.seen = []
        self.streak = 0

    def check(self, call, result):
        key = (call["name"], call["input"])
        self.seen.append(key)
        self.streak = self.streak + 1 if result["is_error"] else 0
        if self.seen.count(key) >= self.max_repeats:
            return f"repeat: {call['name']}"
        if self.streak >= self.max_errors_in_a_row:
            return f"errors: {self.streak} in a row"
        return None
`,
      demo: py`
guard = Guard()
call = {"name": "search_help", "input": {"query": "returns"}}
for _ in range(3):
    print(guard.check(call, {"is_error": False}))
`,
      tests: py`
OK, BAD = {"is_error": False}, {"is_error": True}
def c(name, value=1): return {"name": name, "input": {"x": value}}
@test("third identical call trips")
def _(): g = Guard(); assert_equal([g.check(c("a"), OK) for _ in range(3)], [None, None, "repeat: a"])
@test("different inputs are different calls")
def _(): g = Guard(); assert_equal([g.check(c("a", n), OK) for n in range(3)], [None] * 3); assert_equal([g.check(c("a", 0), OK), g.check(c("a", 0), OK)], [None, "repeat: a"])
@test("errors in a row")
def _(): g = Guard(); assert_equal([g.check(c("a"), BAD), g.check(c("b"), BAD)], [None, "errors: 2 in a row"])
@test("a success resets the streak")
def _(): g = Guard(max_errors_in_a_row=2); g.check(c("a"), BAD); g.check(c("b"), OK); assert_equal(g.check(c("c"), BAD), None); assert_equal(g.check(c("d"), BAD), "errors: 2 in a row")
@test("options")
def _(): g = Guard(max_repeats=2); g.check(c("z"), OK); assert_equal(g.check(c("z"), OK), "repeat: z")
@test("repeat is reported before errors")
def _(): g = Guard(max_repeats=2); g.check(c("q"), BAD); assert_equal(g.check(c("q"), BAD), "repeat: q")
`
    },
    'bd-project': {
      instructions: `<p>Write <code>bounded_run(chat, tools, run, goal, max_steps=10, max_tokens=math.inf, allow=None, killed=lambda: False)</code>. It runs the agent loop (finish tool or plain text ends it, as in Lesson 8.2) with these bounds, checked in this order <b>before every model call</b>:</p>
<ol>
  <li><code>killed()</code> returns <code>True</code> → stop with <code>"killed"</code>;</li>
  <li>model calls made ≥ <code>max_steps</code> → <code>"max-steps"</code>;</li>
  <li>total tokens (<code>usage["input"] + usage["output"]</code>) ≥ <code>max_tokens</code> → <code>"budget"</code>.</li>
</ol>
<p>For each tool call: if <code>allow</code> is given and the name is not in it, do not run it; send back <code>{"content": "Not allowed: NAME", "is_error": True}</code> and add the name to <code>denied</code>. Otherwise run it.</p>
<p>Return <code>{"status": ..., "answer": ..., "steps": ..., "tokens": ..., "denied": ...}</code> (<code>answer</code> is <code>None</code> unless done).</p>`,
      hint: "Write a small end(status) helper and check the three bounds at the top of a while True loop.",
      starter: py`
import math

def bounded_run(chat, tools, run, goal, max_steps=10, max_tokens=math.inf, allow=None, killed=lambda: False):
    pass
`,
      solution: py`
import math

def bounded_run(chat, tools, run, goal, max_steps=10, max_tokens=math.inf, allow=None, killed=lambda: False):
    messages = [{"role": "user", "content": goal}]
    steps, tokens, denied = 0, 0, []

    def end(status, answer=None):
        return {"status": status, "answer": answer, "steps": steps, "tokens": tokens, "denied": denied}

    while True:
        if killed():
            return end("killed")
        if steps >= max_steps:
            return end("max-steps")
        if tokens >= max_tokens:
            return end("budget")
        reply = chat(tools=tools, messages=messages)
        steps += 1
        tokens += reply["usage"]["input"] + reply["usage"]["output"]
        calls = reply["tool_calls"]
        for call in calls:
            if call["name"] == "finish":
                return end("done", call["input"]["answer"])
        if not calls:
            return end("done", reply["text"])
        messages.append({"role": "assistant", "content": reply["text"], "tool_calls": calls})
        for call in calls:
            name = call["name"]
            if allow is not None and name not in allow:
                out = {"content": f"Not allowed: {name}", "is_error": True}
                denied.append(name)
            else:
                out = run(name, call["input"])
            messages.append({"role": "tool", "tool_call_id": call["id"], **out})
`,
      demo: py`
shop = AI.shop()
print(bounded_run(AI.chat, shop.tools, shop.run, "Where is order OL-1043?", allow=["get_order", "search_help"]))
`,
      tests: py`
class Fixed:
    """A pretend model that follows a plan and always reports the same usage."""
    def __init__(self, plan, usage): self.plan, self.usage, self.n = plan, usage, 0
    def __call__(self, **req):
        step = self.plan[min(self.n, len(self.plan) - 1)]; self.n += 1
        calls = [{"id": f"c{self.n}{k}", **c} for k, c in enumerate(step.get("tool_calls", []))]
        return {"text": step.get("text", ""), "tool_calls": calls, "stop_reason": "tool_use" if calls else "end", "usage": self.usage}
LOOP = [{"tool_calls": [{"name": "search_help", "input": {"query": "x"}}]}]
ORDER = {"name": "get_order", "input": {"order_id": "OL-1043"}}
def finish(answer): return {"name": "finish", "input": {"answer": answer}}
USAGE = {"input": 900, "output": 100}
def go(chat, goal="g", **k): shop = AI.shop(); return shop, bounded_run(chat=chat, tools=shop.tools, run=shop.run, goal=goal, **k)
@test("denies tools outside the allow-list")
def _():
    refund = {"name": "issue_refund", "input": {"order_id": "OL-1043", "amount": 85, "reason": "late"}}
    shop, r = go(Fixed([{"tool_calls": [refund]}, {"text": "I cannot refund that."}], USAGE), allow=["get_order"])
    assert_equal(r, {"status": "done", "answer": "I cannot refund that.", "steps": 2, "tokens": 2000, "denied": ["issue_refund"]}); assert_equal(shop.refunds, [])
@test("step limit")
def _(): assert_equal(go(Fixed(LOOP, USAGE), max_steps=3)[1]["status"], "max-steps")
@test("token budget")
def _(): r = go(Fixed(LOOP, USAGE), max_tokens=2500)[1]; assert_equal([r["status"], r["steps"], r["tokens"]], ["budget", 3, 3000])
@test("kill switch is checked first")
def _(): asked = []; r = go(Fixed(LOOP, USAGE), killed=lambda: asked.append(1) or len(asked) > 2, max_steps=2)[1]; assert_equal([r["status"], r["steps"]], ["killed", 2])
@test("finish tool")
def _(): assert_equal(go(Fixed([{"tool_calls": [finish("ok")]}], USAGE))[1]["answer"], "ok")
@test("works with the toy model")
def _(): r = go(AI.chat, "Where is order OL-1043?", allow=["get_order"])[1]; assert_equal([r["status"], r["steps"], r["denied"]], ["done", 2, []])
`
    }
  }
});
