/* Python version of lessons/ch07-tools/01-tool-calling.js: the code, and the words that differ. */
window.PY_LESSON('tool-calling', {
  text: [
    ["<code>stopReason: 'tool_use'</code>", "<code>stop_reason: \"tool_use\"</code>"],
    ["<code>stopReason: 'end'</code>", "<code>stop_reason: \"end\"</code>"],
    ["inputSchema", "input_schema"],
    ["toolCalls", "tool_calls"],
    ["stopReason", "stop_reason"],
    ["{\n  name: 'get_order',\n  description: 'Get one order by its order id (like OL-1042): item, total, status and delivery date.',\n  inputSchema: {\n    type: 'object',\n    properties: {\n      order_id: { type: 'string', pattern: '^OL-\\\\d{4}$', description: 'Order id, like OL-1042' }\n    },\n    required: ['order_id'],\n    additionalProperties: false\n  }\n}", "{\n  \"name\": \"get_order\",\n  \"description\": \"Get one order by its order id (like OL-1042): item, total, status and delivery date.\",\n  \"input_schema\": {\n    \"type\": \"object\",\n    \"properties\": {\n      \"order_id\": {\"type\": \"string\", \"pattern\": r\"^OL-\\d{4}$\", \"description\": \"Order id, like OL-1042\"}\n    },\n    \"required\": [\"order_id\"],\n    \"additionalProperties\": False\n  }\n}"],
    ["Read the messages array as it grows", "Read the messages list as it grows"]
  ],
  examples: [
    py`
shop = AI.shop()
for t in shop.tools:
    print(t["name"], "→", t["description"])

# Running a tool yourself: the shop validates the input first.
print(shop.run("get_order", {"order_id": "OL-1043"}))
print(shop.run("get_order", {"order_id": "1043"}))
`,
    py`
shop = AI.shop()
messages = [{"role": "user", "content": "Where is order OL-1043?"}]

first = AI.chat(tools=shop.tools, messages=messages)
print(first["stop_reason"], first["tool_calls"])

# The model asked; our code runs the tool.
messages.append({"role": "assistant", "content": first["text"], "tool_calls": first["tool_calls"]})
for call in first["tool_calls"]:
    out = shop.run(call["name"], call["input"])
    messages.append({"role": "tool", "tool_call_id": call["id"], **out})

second = AI.chat(tools=shop.tools, messages=messages)
print(second["stop_reason"], "→", second["text"])
print("tokens in on the 2nd call:", second["usage"]["input"])
`,
    py`
shop = AI.shop()

def ask(**options):
    question = {"role": "user", "content": "Where are orders OL-1043 and OL-1050?"}
    return AI.chat(tools=shop.tools, messages=[question], **options)

print("one at a time:", ask()["tool_calls"])
print("parallel:", ask(parallel_tools=True)["tool_calls"])
print("forced:", ask(tool_choice={"name": "search_help"})["tool_calls"])
print("none:", ask(tool_choice="none")["stop_reason"])
`
  ],
  tasks: {
    'tcall-results': {
      instructions: `<p>Write <code>tool_messages(reply, run)</code>. <code>reply</code> is a model reply; <code>run(name, args)</code> runs a tool and returns <code>{"content": ..., "is_error": ...}</code>. Return the messages to append to the conversation:</p>
<ul>
  <li>If the reply has no tool calls, return <code>[]</code>.</li>
  <li>Otherwise return the assistant message <code>{"role": "assistant", "content": reply["text"], "tool_calls": reply["tool_calls"]}</code> first, then one <code>{"role": "tool", "tool_call_id": ..., "content": ..., "is_error": ...}</code> per call, in the same order as the calls.</li>
  <li>If <code>run</code> raises an error, still add a result for that call: content <code>f"Tool failed: {error}"</code> and <code>is_error</code> set to <code>True</code>. Every call must get a result.</li>
</ul>`,
      hint: "Start the list with the assistant message, then loop over the calls with try/except around run.",
      starter: py`
def tool_messages(reply, run):
    pass
`,
      solution: py`
def tool_messages(reply, run):
    calls = reply.get("tool_calls")
    if not calls:
        return []
    out = [{"role": "assistant", "content": reply["text"], "tool_calls": calls}]
    for call in calls:
        try:
            result = run(call["name"], call["input"])
        except Exception as error:
            result = {"content": f"Tool failed: {error}", "is_error": True}
        out.append({"role": "tool", "tool_call_id": call["id"], "content": result["content"], "is_error": result["is_error"]})
    return out
`,
      demo: py`
shop = AI.shop()
reply = AI.chat(tools=shop.tools, messages=[{"role": "user", "content": "Where is order OL-1043?"}])
print(tool_messages(reply, shop.run))
`,
      tests: py`
import json
REPLY = {"text": "", "stop_reason": "tool_use", "tool_calls": [{"id": "a", "name": "x", "input": {"n": 1}}, {"id": "b", "name": "y", "input": {}}]}
def run(name, args): return {"content": name + json.dumps(args), "is_error": name == "y"}
@test("no calls gives an empty list")
def _(): assert_equal(tool_messages({"text": "hi", "tool_calls": []}, run), [])
@test("missing tool_calls gives an empty list")
def _(): assert_equal(tool_messages({"text": "hi"}, run), [])
@test("assistant message first")
def _(): assert_equal(tool_messages(REPLY, run)[0], {"role": "assistant", "content": "", "tool_calls": REPLY["tool_calls"]})
@test("one result per call, in order")
def _(): assert_equal(tool_messages(REPLY, run)[1:], [{"role": "tool", "tool_call_id": "a", "content": 'x{"n": 1}', "is_error": False}, {"role": "tool", "tool_call_id": "b", "content": "y{}", "is_error": True}])
@test("a failing tool still gets a result")
def _():
    def broken(name, args):
        if name == "x": raise RuntimeError("boom")
        return {"content": "ok", "is_error": False}
    assert_equal(tool_messages(REPLY, broken)[1], {"role": "tool", "tool_call_id": "a", "content": "Tool failed: boom", "is_error": True})
@test("works with the shop and the toy model")
def _():
    shop = AI.shop()
    messages = [{"role": "user", "content": "Where is order OL-1043?"}]
    messages += tool_messages(AI.chat(tools=shop.tools, messages=messages), shop.run)
    text = AI.chat(tools=shop.tools, messages=messages)["text"]
    assert_true("on its way" in text, text)
`
    },
    'tcall-project': {
      instructions: `<p>Write <code>ask_once(question, shop)</code> that runs at most <b>one</b> round of tools:</p>
        <ol>
          <li>Call <code>AI.chat(tools=shop.tools, messages=...)</code> with the question as the only user message.</li>
          <li>If the reply is not <code>tool_use</code>, return <code>{"text": reply["text"], "calls": []}</code>.</li>
          <li>Otherwise run every call with <code>shop.run</code>, append the assistant message and the tool results, and call the model again with <code>tool_choice="none"</code> so it must answer.</li>
          <li>Return <code>{"text": ..., "calls": ...}</code> where <code>calls</code> is the list of tool names that ran, in order.</li>
        </ol>`,
      hint: "Two AI.chat calls at most. The second passes tool_choice=\"none\".",
      starter: py`
def ask_once(question, shop):
    pass
`,
      solution: py`
def ask_once(question, shop):
    messages = [{"role": "user", "content": question}]
    first = AI.chat(tools=shop.tools, messages=messages)
    if first["stop_reason"] != "tool_use":
        return {"text": first["text"], "calls": []}
    messages.append({"role": "assistant", "content": first["text"], "tool_calls": first["tool_calls"]})
    for call in first["tool_calls"]:
        out = shop.run(call["name"], call["input"])
        messages.append({"role": "tool", "tool_call_id": call["id"], **out})
    final = AI.chat(tools=shop.tools, messages=messages, tool_choice="none")
    return {"text": final["text"], "calls": [c["name"] for c in first["tool_calls"]]}
`,
      demo: py`
print(ask_once("Where is order OL-1043?", AI.shop()))
print(ask_once("Can I return a mattress?", AI.shop()))
`,
      tests: py`
@test("order status")
def _(): r = ask_once("Where is order OL-1043?", AI.shop()); assert_equal(r["calls"], ["get_order"]); assert_true("2026-12-16" in r["text"], r["text"])
@test("a policy question uses search")
def _(): r = ask_once("Can I return a mattress?", AI.shop()); assert_equal(r["calls"], ["search_help"]); assert_true("[RET-02]" in r["text"], r["text"])
@test("only one round, even when more could follow")
def _(): shop = AI.shop(); r = ask_once("My email is ana@example.com. Where is my latest order?", shop); assert_equal(r["calls"], ["find_customer"]); assert_equal(len(shop.calls), 1)
@test("asks back when information is missing")
def _(): r = ask_once("Where is my order?", AI.shop()); assert_equal(r["calls"], []); assert_true("email" in r["text"], r["text"])
@test("a tool error is reported, not raised")
def _(): r = ask_once("Where is order OL-9999?", AI.shop()); assert_true("No order OL-9999" in r["text"], r["text"])
`
    }
  }
});
