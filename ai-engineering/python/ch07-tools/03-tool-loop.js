/* Python version of lessons/ch07-tools/03-tool-loop.js: the code, and the words that differ. */
window.PY_LESSON('tool-loop', {
  text: [
    ["stopReason", "stop_reason"],
    ["<code>stopReason: 'end'</code>", "<code>stop_reason: \"end\"</code>"],
    ["<code>toolChoice: 'none'</code>", "<code>tool_choice: \"none\"</code>"],
    ["toolChoice", "tool_choice"],
    ["<code>Promise.all</code>", "<code>asyncio.gather</code>"],
    ["Promise.all", "asyncio.gather"]
  ],
  examples: [
    py`
def run_loop(question, shop, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for step in range(1, max_steps + 1):
        reply = AI.chat(tools=shop.tools, messages=messages)
        if reply["stop_reason"] != "tool_use":
            return {"text": reply["text"], "steps": step}
        messages.append({"role": "assistant", "content": reply["text"], "tool_calls": reply["tool_calls"]})
        for call in reply["tool_calls"]:
            out = shop.run(call["name"], call["input"])
            print("  step", step, call["name"], call["input"], "✗ " + out["content"] if out["is_error"] else "✓")
            messages.append({"role": "tool", "tool_call_id": call["id"], **out})
    return {"text": "Stopped: too many steps.", "steps": max_steps}

print(run_loop("My email is ana@example.com. Where is my latest order?", AI.shop()))
print(run_loop("Where is order 1043?", AI.shop()))
`,
    py`
import asyncio
import time

async def with_timeout(work, seconds, name):
    try:
        return await asyncio.wait_for(work, timeout=seconds)
    except TimeoutError:
        return {"content": f"{name} did not answer within {seconds} s", "is_error": True}

async def slow(seconds, value):
    await asyncio.sleep(seconds)
    return {"content": value, "is_error": False}

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(
        with_timeout(slow(0.2, "orders ok"), 1, "get_order"),
        with_timeout(slow(0.3, "stock ok"), 1, "get_stock"),
        with_timeout(slow(5, "never"), 1, "get_weather"),
    )
    for result in results:
        print(result)
    print(f"took {time.perf_counter() - start:.1f} s (not 5.5)")

asyncio.run(main())
`
  ],
  tasks: {
    'tl-loop': {
      instructions: `<p>Write <code>run_tool_loop(chat, tools, run, question, max_steps=5)</code>:</p>
<ul>
  <li><code>chat(tools=..., messages=...)</code> is a model function like <code>AI.chat</code>; <code>run(name, args)</code> returns <code>{"content": ..., "is_error": ...}</code>.</li>
  <li>Call <code>chat</code>. If the reply's <code>stop_reason</code> is not <code>"tool_use"</code>, return <code>{"text": ..., "steps": ..., "calls": ..., "stopped": "end"}</code>, where <code>steps</code> counts model calls so far and <code>calls</code> lists every tool name that ran, in order.</li>
  <li>Otherwise append the assistant message and one tool result per call, and go round again.</li>
  <li>After <code>max_steps</code> model calls that all asked for tools, return <code>{"text": "", "steps": max_steps, "calls": ..., "stopped": "max-steps"}</code>.</li>
</ul>`,
      hint: "A for loop over steps; return as soon as the stop reason is not \"tool_use\".",
      starter: py`
def run_tool_loop(chat, tools, run, question, max_steps=5):
    pass
`,
      solution: py`
def run_tool_loop(chat, tools, run, question, max_steps=5):
    messages = [{"role": "user", "content": question}]
    calls = []
    for step in range(1, max_steps + 1):
        reply = chat(tools=tools, messages=messages)
        if reply["stop_reason"] != "tool_use":
            return {"text": reply["text"], "steps": step, "calls": calls, "stopped": "end"}
        messages.append({"role": "assistant", "content": reply["text"], "tool_calls": reply["tool_calls"]})
        for call in reply["tool_calls"]:
            out = run(call["name"], call["input"])
            calls.append(call["name"])
            messages.append({"role": "tool", "tool_call_id": call["id"], **out})
    return {"text": "", "steps": max_steps, "calls": calls, "stopped": "max-steps"}
`,
      demo: py`
shop = AI.shop()
print(run_tool_loop(AI.chat, shop.tools, shop.run, "My email is ana@example.com. Where is my latest order?"))
`,
      tests: py`
def go(question): shop = AI.shop(); return run_tool_loop(chat=AI.chat, tools=shop.tools, run=shop.run, question=question)
@test("two chained tools")
def _(): r = go("My email is ana@example.com. Where is my latest order?"); assert_equal(r["calls"], ["find_customer", "get_order"]); assert_equal(r["steps"], 3); assert_equal(r["stopped"], "end"); assert_true("OL-1043" in r["text"], r["text"])
@test("recovers from a bad argument")
def _(): r = go("Where is order 1043?"); assert_equal(r["calls"], ["get_order", "get_order"]); assert_true("on its way" in r["text"], r["text"])
@test("no tools needed")
def _(): r = go("Where is my order?"); assert_equal(r["calls"], []); assert_equal(r["steps"], 1)
@test("stops at the step limit")
def _():
    stuck = AI.scripted([{"tool_calls": [{"name": "get_order", "input": {"order_id": "OL-1043"}}]}]); shop = AI.shop()
    assert_equal(run_tool_loop(chat=stuck, tools=shop.tools, run=shop.run, question="q", max_steps=3), {"text": "", "steps": 3, "calls": ["get_order"] * 3, "stopped": "max-steps"})
    assert_equal(stuck.calls, 3)
`
    },
    'tl-project': {
      instructions: `<p>Write <code>async def robust_loop(chat, tools, run, question, max_steps=6, timeout=1)</code>. Here <code>chat</code> is a normal function like <code>AI.chat</code>, but <code>run(name, args)</code> is an <b>async</b> function that you <code>await</code>, and it may raise an error. Return <code>{"text": ..., "stopped": ..., "trace": ...}</code>:</p>
<ol>
  <li><b>Timeouts</b>: give every call <code>timeout</code> seconds. If it does not finish in time, its result is <code>{"content": f"{name} timed out", "is_error": True}</code>. If it raises an error, the result is <code>{"content": f"Tool failed: {error}", "is_error": True}</code>.</li>
  <li><b>Parallel</b>: run all calls of one reply together and append results in call order.</li>
  <li><b>Repetition</b>: if a reply asks for a call whose name and input already ran earlier in this loop, stop with <code>stopped</code> set to <code>"repeat"</code> before running anything in that reply.</li>
  <li><b>Step limit</b>: after <code>max_steps</code> model calls that asked for tools, stop with <code>"max-steps"</code>.</li>
  <li>When stopped by repeat or max-steps, make one final call with <code>tool_choice="none"</code> and use its text. On a normal end, <code>stopped</code> is <code>"end"</code>.</li>
  <li><code>trace</code> lists one entry per tool call that ran: <code>{"name": ..., "is_error": ...}</code>, in order.</li>
</ol>`,
      hint: "Write a run_one(call) helper with asyncio.wait_for and try/except (catch TimeoutError before Exception), run the helpers with asyncio.gather, and keep a list of the (name, input) pairs you have seen.",
      starter: py`
import asyncio

async def robust_loop(chat, tools, run, question, max_steps=6, timeout=1):
    pass
`,
      solution: py`
import asyncio

async def robust_loop(chat, tools, run, question, max_steps=6, timeout=1):
    messages = [{"role": "user", "content": question}]
    trace, seen = [], []

    async def run_one(call):
        try:
            return await asyncio.wait_for(run(call["name"], call["input"]), timeout)
        except TimeoutError:
            return {"content": f"{call['name']} timed out", "is_error": True}
        except Exception as error:
            return {"content": f"Tool failed: {error}", "is_error": True}

    def finish(stopped):
        last = chat(tools=tools, messages=messages, tool_choice="none")
        return {"text": last["text"], "stopped": stopped, "trace": trace}

    for _ in range(max_steps):
        reply = chat(tools=tools, messages=messages)
        calls = reply["tool_calls"]
        if reply["stop_reason"] != "tool_use":
            return {"text": reply["text"], "stopped": "end", "trace": trace}
        if any((c["name"], c["input"]) in seen for c in calls):
            return finish("repeat")
        seen += [(c["name"], c["input"]) for c in calls]
        messages.append({"role": "assistant", "content": reply["text"], "tool_calls": calls})
        results = await asyncio.gather(*(run_one(c) for c in calls))
        for call, result in zip(calls, results):
            trace.append({"name": call["name"], "is_error": result["is_error"]})
            messages.append({"role": "tool", "tool_call_id": call["id"], **result})
    return finish("max-steps")
`,
      demo: py`
shop = AI.shop()

async def run(name, args):
    return shop.run(name, args)

print(asyncio.run(robust_loop(AI.chat, shop.tools, run, "Where are orders OL-1043 and OL-1050?")))
`,
      tests: py`
import asyncio
def atest(name): return lambda check: test(name)(lambda: asyncio.run(check()))
def shop_run():
    shop = AI.shop()
    async def run(name, args): return shop.run(name, args)
    return shop, run
ORDER = {"name": "get_order", "input": {"order_id": "OL-1043"}}
@atest("a normal chained answer")
async def _():
    shop, run = shop_run()
    r = await robust_loop(chat=AI.chat, tools=shop.tools, run=run, question="My email is ana@example.com. Where is my latest order?")
    assert_equal(r["stopped"], "end"); assert_equal(r["trace"], [{"name": "find_customer", "is_error": False}, {"name": "get_order", "is_error": False}])
@atest("a slow tool times out and the loop carries on")
async def _():
    chat = AI.scripted([{"tool_calls": [{"name": "slow", "input": {}}, {"name": "fast", "input": {}}]}, {"text": "done"}])
    async def run(name, args):
        if name == "slow": await asyncio.sleep(3)
        return {"content": "ok", "is_error": False}
    assert_equal(await robust_loop(chat=chat, tools=[], run=run, question="q", timeout=0.1), {"text": "done", "stopped": "end", "trace": [{"name": "slow", "is_error": True}, {"name": "fast", "is_error": False}]})
@atest("a failing tool becomes an error result")
async def _():
    seen = []
    def chat(**req):
        seen[:] = req["messages"]
        if len(seen) > 1: return {"text": "sorry", "tool_calls": [], "stop_reason": "end"}
        return {"text": "", "stop_reason": "tool_use", "tool_calls": [{"id": "c1", "name": "boom", "input": {}}]}
    async def run(name, args): raise RuntimeError("db down")
    r = await robust_loop(chat=chat, tools=[], run=run, question="q")
    assert_equal(r["trace"], [{"name": "boom", "is_error": True}])
    assert_equal(seen[2], {"role": "tool", "tool_call_id": "c1", "content": "Tool failed: db down", "is_error": True})
@atest("repeated identical call stops the loop")
async def _():
    chat = AI.scripted([{"tool_calls": [ORDER]}, {"tool_calls": [ORDER]}, {"text": "summary"}]); shop, run = shop_run()
    assert_equal(await robust_loop(chat=chat, tools=shop.tools, run=run, question="q"), {"text": "summary", "stopped": "repeat", "trace": [{"name": "get_order", "is_error": False}]})
    assert_equal(len(shop.calls), 1)
@atest("step limit, then a final summary call with tool_choice none")
async def _():
    choices = []
    def chat(**req):
        choices.append(req.get("tool_choice"))
        if choices[-1] == "none": return {"text": "partial", "tool_calls": [], "stop_reason": "end"}
        return {"text": "", "stop_reason": "tool_use", "tool_calls": [{"id": f"c{len(choices)}", "name": "get_order", "input": {"order_id": f"OL-10{40 + len(choices)}"}}]}
    shop, run = shop_run(); r = await robust_loop(chat=chat, tools=shop.tools, run=run, question="q", max_steps=3)
    assert_equal(r["stopped"], "max-steps"); assert_equal(r["text"], "partial"); assert_equal(len(r["trace"]), 3); assert_equal(choices[-1], "none")
@atest("parallel calls keep call order")
async def _():
    chat = AI.scripted([{"tool_calls": [{"name": "a", "input": {}}, {"name": "b", "input": {}}]}, {"text": "ok"}]); live = {"now": 0, "peak": 0}
    async def run(name, args):
        live["now"] += 1; live["peak"] = max(live["peak"], live["now"])
        await asyncio.sleep(0.06 if name == "a" else 0.01); live["now"] -= 1
        return {"content": name, "is_error": name == "b"}
    assert_equal((await robust_loop(chat=chat, tools=[], run=run, question="q"))["trace"], [{"name": "a", "is_error": False}, {"name": "b", "is_error": True}])
    assert_equal(live["peak"], 2)
`
    }
  }
});
