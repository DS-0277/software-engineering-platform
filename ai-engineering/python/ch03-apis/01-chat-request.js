/* Python version of lessons/ch03-apis/01-chat-request.js: the code, and the words that differ. */
window.PY_LESSON('chat-request', {
  text: [
    ["<code>{ text, stopReason, usage: { input, output } }</code>", "<code>{\"text\": ..., \"stop_reason\": ..., \"usage\": {\"input\": ..., \"output\": ...}}</code>"]
  ],
  examples: [
    py`
reply = AI.chat(
    model="balanced-m",
    max_tokens=500,
    system="Answer only from the documents. [RET-01] Unworn shoes can be returned within 30 days.",
    messages=[{"role": "user", "content": "Can I return unworn shoes?"}],
)
print(reply["text"])
print("stopped because:", reply["stop_reason"])
print("tokens in/out:", reply["usage"]["input"], reply["usage"]["output"])
`
  ],
  tasks: {
    'cr-turn': {
      instructions: `<p>Write <code>next_request(history, user_text)</code>. <code>history</code> is a list of messages so far. Return a <b>new</b> request: a dict <code>{"model": "balanced-m", "max_tokens": 300, "system": SYSTEM, "messages": ...}</code> where <code>messages</code> is the history plus the new user message at the end. Do not change the <code>history</code> list you were given.</p>
          <p>Then write <code>after_reply(history, user_text, reply)</code> that returns the new history: the old messages, the user message, and an <code>assistant</code> message with <code>reply["text"]</code>.</p>`,
      hint: "Build a new list from the old one: [*history, new_message]. A request in a dict is sent with AI.chat(**request).",
      starter: py`
SYSTEM = "You are a helpful shop assistant."

def next_request(history, user_text):
    pass

def after_reply(history, user_text, reply):
    pass
`,
      solution: py`
SYSTEM = "You are a helpful shop assistant."

def next_request(history, user_text):
    return {
        "model": "balanced-m",
        "max_tokens": 300,
        "system": SYSTEM,
        "messages": [*history, {"role": "user", "content": user_text}],
    }

def after_reply(history, user_text, reply):
    return [*history, {"role": "user", "content": user_text}, {"role": "assistant", "content": reply["text"]}]
`,
      demo: py`
request = next_request([], "Hello!")
if request:
    reply = AI.chat(**request)      # ** turns the dict into keyword arguments
    print(after_reply([], "Hello!", reply))
`,
      tests: py`
H0 = [{"role": "user", "content": "Hi"}, {"role": "assistant", "content": "Hello!"}]
@test("the request has the model, limit and system prompt")
def _(): r = next_request([], "x"); assert_equal([r["model"], r["max_tokens"], r["system"]], ["balanced-m", 300, SYSTEM])
@test("the new message goes last")
def _(): assert_equal(next_request(H0, "Boots?")["messages"], [*H0, {"role": "user", "content": "Boots?"}])
@test("the history list is not changed")
def _(): r = next_request(H0, "Boots?"); assert_equal(len(H0), 2); assert_equal(len(r["messages"]), 3)
@test("after_reply adds the user and assistant turns")
def _(): assert_equal(after_reply(H0, "Boots?", {"text": "Yes."})[2:], [{"role": "user", "content": "Boots?"}, {"role": "assistant", "content": "Yes."}])
@test("after_reply does not change the old history")
def _(): new = after_reply(H0, "a", {"text": "b"}); assert_equal([len(H0), len(new)], [2, 4])
@test("it works with the real toy model")
def _(): r = AI.chat(**next_request([], "Hello")); assert_equal(len(after_reply([], "Hello", r)), 2)
`
    },
    'cr-project': {
      instructions: `<p>Build the one class the rest of your app will use to call the model. Write <code>class Client</code>, created with a chat function (like <code>AI.chat</code>): <code>Client(AI.chat)</code>. It has:</p>
<ol>
  <li><code>ask(system, messages, max_tokens=400)</code>, which calls <code>chat(model="balanced-m", system=..., messages=..., max_tokens=...)</code> and returns the reply text.</li>
  <li>If the reply's <code>stop_reason</code> is <code>"max_tokens"</code>, return the text followed by <code>" […]"</code> so a cut-off answer is visible.</li>
  <li>Every call adds an entry to <code>self.log</code> (a list): <code>{"input": ..., "output": ..., "stop_reason": ...}</code> taken from the reply.</li>
</ol>`,
      hint: "Keep the chat function and an empty log list on self in __init__, and append to the log inside ask.",
      starter: py`
class Client:
    def __init__(self, chat):
        self.log = []

    def ask(self, system, messages, max_tokens=400):
        pass
`,
      solution: py`
class Client:
    def __init__(self, chat):
        self.chat = chat
        self.log = []

    def ask(self, system, messages, max_tokens=400):
        reply = self.chat(model="balanced-m", system=system, messages=messages, max_tokens=max_tokens)
        self.log.append({"input": reply["usage"]["input"], "output": reply["usage"]["output"], "stop_reason": reply["stop_reason"]})
        return reply["text"] + " […]" if reply["stop_reason"] == "max_tokens" else reply["text"]
`,
      demo: py`
client = Client(AI.chat)
print(client.ask("Be brief.", [{"role": "user", "content": "Hello"}]))
print(client.ask("Be brief.", [{"role": "user", "content": "Hello"}], max_tokens=3))
print(client.log)
`,
      tests: py`
MSGS = [{"role": "user", "content": "Hello"}]
def spy(seen):
    def chat(**request): seen.update(request); return {"text": "ok", "stop_reason": "end", "usage": {"input": 1, "output": 1}}
    return chat
@test("returns the reply text")
def _(): assert_equal(Client(AI.chat).ask("x", MSGS), AI.chat(messages=MSGS)["text"])
@test("passes the request through")
def _(): seen = {}; Client(spy(seen)).ask("S", MSGS, 99); assert_equal(seen, {"model": "balanced-m", "system": "S", "messages": MSGS, "max_tokens": 99})
@test("default max_tokens is 400")
def _(): seen = {}; Client(spy(seen)).ask("S", MSGS); assert_equal(seen["max_tokens"], 400)
@test("marks cut-off answers")
def _(): t = Client(AI.chat).ask("x", MSGS, 3); assert_true(t.endswith(" […]"), f"got {t}")
@test("logs every call")
def _():
    c = Client(AI.chat); c.ask("x", MSGS); c.ask("x", MSGS, 3)
    assert_equal(len(c.log), 2); assert_equal(c.log[1]["stop_reason"], "max_tokens"); assert_true(c.log[0]["input"] > 0, "input tokens logged")
`
    }
  }
});
