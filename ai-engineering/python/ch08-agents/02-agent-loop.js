/* Python version of lessons/ch08-agents/02-agent-loop.js: the code, and the words that differ. */
window.PY_LESSON('agent-loop', {
  text: [
    ["<code>finish({ answer, status })</code>", "<code>finish({\"answer\": ..., \"status\": ...})</code>"]
  ],
  examples: [
    py`
import json

# A scripted model lets us test the loop exactly: two lookups, then finish.
model = AI.scripted([
    {"tool_calls": [{"name": "find_customer", "input": {"email": "ana@example.com"}}]},
    {"tool_calls": [{"name": "get_order", "input": {"order_id": "OL-1043"}}]},
    {"tool_calls": [{"name": "finish", "input": {"answer": "OL-1043 arrives on 16 December."}}]},
])
shop = AI.shop()
messages = [{"role": "user", "content": "Goal: tell Ana (ana@example.com) when her latest order arrives."}]

for step in range(1, 7):
    reply = model(messages=messages)
    finish = next((c for c in reply["tool_calls"] if c["name"] == "finish"), None)
    if finish:
        print("done in", step, "steps:", finish["input"]["answer"])
        break
    messages.append({"role": "assistant", "content": reply["text"], "tool_calls": reply["tool_calls"]})
    for c in reply["tool_calls"]:
        out = shop.run(c["name"], c["input"])
        print("step", step, c["name"], "→", json.loads(out["content"])["summary"])
        messages.append({"role": "tool", "tool_call_id": c["id"], **out})
`
  ],
  tasks: {
    'al-agent': {
      instructions: `<p>Write <code>run_agent(chat, tools, run, goal, max_steps=8)</code>. Start the conversation with <code>{"role": "user", "content": goal}</code> and call <code>chat(tools=..., messages=...)</code> in a loop:</p>
          <ul>
            <li>If the reply contains a call named <code>finish</code>, stop at once and return <code>{"status": "done", "answer": call["input"]["answer"], "steps": ...}</code>. Do not run any other calls from that reply.</li>
            <li>If the reply has no tool calls, return <code>{"status": "done", "answer": reply["text"], "steps": ...}</code>.</li>
            <li>Otherwise run each call with <code>run(name, args)</code>, append the assistant message and the results, and continue.</li>
            <li>After <code>max_steps</code> model calls without finishing, return <code>{"status": "max-steps", "answer": None, "steps": max_steps}</code>.</li>
          </ul>
          <p><code>steps</code> is the number of model calls made.</p>`,
      hint: "Look for finish before running anything in the reply.",
      starter: py`
def run_agent(chat, tools, run, goal, max_steps=8):
    pass
`,
      solution: py`
def run_agent(chat, tools, run, goal, max_steps=8):
    messages = [{"role": "user", "content": goal}]
    for steps in range(1, max_steps + 1):
        reply = chat(tools=tools, messages=messages)
        calls = reply["tool_calls"]
        for call in calls:
            if call["name"] == "finish":
                return {"status": "done", "answer": call["input"]["answer"], "steps": steps}
        if not calls:
            return {"status": "done", "answer": reply["text"], "steps": steps}
        messages.append({"role": "assistant", "content": reply["text"], "tool_calls": calls})
        for call in calls:
            out = run(call["name"], call["input"])
            messages.append({"role": "tool", "tool_call_id": call["id"], **out})
    return {"status": "max-steps", "answer": None, "steps": max_steps}
`,
      demo: py`
shop = AI.shop()
model = AI.scripted([
    {"tool_calls": [{"name": "get_order", "input": {"order_id": "OL-1043"}}]},
    {"tool_calls": [{"name": "finish", "input": {"answer": "Arrives 16 December."}}]},
])
print(run_agent(model, shop.tools, shop.run, "When does OL-1043 arrive?"))
`,
      tests: py`
ORDER = {"name": "get_order", "input": {"order_id": "OL-1043"}}
def finish(answer): return {"name": "finish", "input": {"answer": answer}}
def go(chat, goal="g", **k): shop = AI.shop(); return shop, run_agent(chat=chat, tools=shop.tools, run=shop.run, goal=goal, **k)
@test("finishes with the finish tool")
def _(): shop, r = go(AI.scripted([{"tool_calls": [ORDER]}, {"tool_calls": [finish("Arrives 16 December.")]}])); assert_equal(r, {"status": "done", "answer": "Arrives 16 December.", "steps": 2}); assert_equal(len(shop.calls), 1)
@test("finish wins over other calls in the same reply")
def _(): shop, r = go(AI.scripted([{"tool_calls": [{"name": "issue_refund", "input": {"order_id": "OL-1043", "amount": 10, "reason": "late"}}, finish("ok")]}])); assert_equal(r["steps"], 1); assert_equal(shop.refunds, [])
@test("plain text also ends the run")
def _(): shop, r = go(AI.chat, "Where is order OL-1043?"); assert_equal(r, {"status": "done", "answer": "Order OL-1043 (Linen sofa cover, 85) is on its way, expected 2026-12-16.", "steps": 2})
@test("runs out of steps")
def _(): m = AI.scripted([{"tool_calls": [{"name": "search_help", "input": {"query": "returns"}}]}]); shop, r = go(m, max_steps=3); assert_equal(r, {"status": "max-steps", "answer": None, "steps": 3}); assert_equal(m.calls, 3)
`
    },
    'al-project': {
      instructions: `<p>Write <code>run_budgeted(chat, tools, run, goal, max_steps=8, max_tokens=math.inf, on_step=None)</code>. It works like <code>run_agent</code> above (finish tool, plain text, max steps), and also:</p>
        <ul>
          <li>keeps <code>tokens</code>, the running total of <code>usage["input"] + usage["output"]</code> over all model calls;</li>
          <li>before each model call, if <code>tokens &gt;= max_tokens</code>, stops with <code>status: "budget"</code> and <code>answer: None</code>;</li>
          <li>after each step that ran tools, calls <code>on_step(step=..., tokens=..., calls=...)</code> if given, where <code>calls</code> is the list of tool names in that step;</li>
          <li>returns <code>{"status": ..., "answer": ..., "steps": ..., "tokens": ...}</code>, with <code>steps</code> = model calls made.</li>
        </ul>`,
      hint: "Check the budget at the top of the loop, add usage after each call.",
      starter: py`
import math

def run_budgeted(chat, tools, run, goal, max_steps=8, max_tokens=math.inf, on_step=None):
    pass
`,
      solution: py`
import math

def run_budgeted(chat, tools, run, goal, max_steps=8, max_tokens=math.inf, on_step=None):
    messages = [{"role": "user", "content": goal}]
    tokens = steps = 0

    def result(status, answer=None):
        return {"status": status, "answer": answer, "steps": steps, "tokens": tokens}

    while steps < max_steps:
        if tokens >= max_tokens:
            return result("budget")
        reply = chat(tools=tools, messages=messages)
        steps += 1
        tokens += reply["usage"]["input"] + reply["usage"]["output"]
        calls = reply["tool_calls"]
        for call in calls:
            if call["name"] == "finish":
                return result("done", call["input"]["answer"])
        if not calls:
            return result("done", reply["text"])
        messages.append({"role": "assistant", "content": reply["text"], "tool_calls": calls})
        for call in calls:
            out = run(call["name"], call["input"])
            messages.append({"role": "tool", "tool_call_id": call["id"], **out})
        if on_step:
            on_step(step=steps, tokens=tokens, calls=[c["name"] for c in calls])
    return result("max-steps")
`,
      demo: py`
def show(step, tokens, calls):
    print(f"step {step}: {calls}, {tokens} tokens so far")

shop = AI.shop()
print(run_budgeted(AI.chat, shop.tools, shop.run, "My email is ana@example.com. Where is my latest order?", on_step=show))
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
def go(chat, goal="g", **k): shop = AI.shop(); return run_budgeted(chat=chat, tools=shop.tools, run=shop.run, goal=goal, **k)
USAGE = {"input": 1000, "output": 100}
@test("stops on the token budget before calling again")
def _(): assert_equal(go(Fixed(LOOP, USAGE), max_tokens=3000), {"status": "budget", "answer": None, "steps": 3, "tokens": 3300})
@test("step limit still applies")
def _(): assert_equal(go(Fixed(LOOP, USAGE), max_steps=2), {"status": "max-steps", "answer": None, "steps": 2, "tokens": 2200})
@test("finish tool and token count")
def _(): assert_equal(go(Fixed([{"tool_calls": [ORDER]}, {"tool_calls": [finish("soon")]}], USAGE)), {"status": "done", "answer": "soon", "steps": 2, "tokens": 2200})
@test("on_step reports each tool step")
def _():
    seen = []; go(Fixed([{"tool_calls": [ORDER, {"name": "search_help", "input": {"query": "late"}}]}, {"text": "done"}], USAGE), on_step=lambda **s: seen.append(s))
    assert_equal(seen, [{"step": 1, "tokens": 1100, "calls": ["get_order", "search_help"]}])
@test("works with the toy model")
def _(): r = go(AI.chat, "My email is ana@example.com. Where is my latest order?"); assert_equal(r["status"], "done"); assert_equal(r["steps"], 3); assert_true(r["tokens"] > 0, "no tokens counted")
`
    }
  }
});
