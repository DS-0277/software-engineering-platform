/* Python version of lessons/ch03-apis/06-adapters-routing.js: the code, and the words that differ. */
window.PY_LESSON('adapters-routing', {
  text: [
    ["<code>complete({ system, messages, maxTokens })</code>", "<code>complete({\"system\": ..., \"messages\": ..., \"max_tokens\": ...})</code>"],
    ["<code>maxOutputTokens</code>", "<code>max_output_tokens</code>"],
    ["<code>{ text, stopReason: 'end' | 'max_tokens' | 'stop_sequence', usage: { input, output } }</code>", "<code>{\"text\": ..., \"stop_reason\": \"end\" | \"max_tokens\" | \"stop_sequence\", \"usage\": {\"input\": ..., \"output\": ...}}</code>"]
  ],
  tasks: {
    'ar-adapter': {
      instructions: `<p>Your app uses requests like <code>{"system": ..., "messages": ..., "max_tokens": ...}</code> and wants replies like <code>{"text": ..., "stop_reason": ..., "usage": {"input": ..., "output": ...}}</code> with <code>stop_reason</code> one of <code>"end"</code>, <code>"max_tokens"</code>.</p>
          <p>Write two adapters:</p>
          <ul>
            <li><code>to_blocks_api(req)</code> → <code>{"system": ..., "messages": ..., "max_tokens": ...}</code>, and <code>from_blocks_api(res)</code> where <code>res</code> looks like <code>{"content": [{"type": "text", "text": ...}], "stop_reason": "end_turn" | "max_tokens", "usage": {"input_tokens": ..., "output_tokens": ...}}</code>. Join all text blocks.</li>
            <li><code>to_choices_api(req)</code> → <code>{"messages": [{"role": "system", "content": system}, *messages], "max_tokens": ...}</code>, and <code>from_choices_api(res)</code> where <code>res</code> looks like <code>{"choices": [{"message": {"content": ...}, "finish_reason": "stop" | "length"}], "usage": {"prompt_tokens": ..., "completion_tokens": ...}}</code>.</li>
          </ul>`,
      hint: "Each function returns a small dict with the fields renamed.",
      starter: py`
def to_blocks_api(req):
    pass

def from_blocks_api(res):
    pass

def to_choices_api(req):
    pass

def from_choices_api(res):
    pass
`,
      solution: py`
def to_blocks_api(req):
    return {"system": req["system"], "messages": req["messages"], "max_tokens": req["max_tokens"]}

def from_blocks_api(res):
    return {
        "text": "".join(b["text"] for b in res["content"] if b["type"] == "text"),
        "stop_reason": "max_tokens" if res["stop_reason"] == "max_tokens" else "end",
        "usage": {"input": res["usage"]["input_tokens"], "output": res["usage"]["output_tokens"]},
    }

def to_choices_api(req):
    return {"messages": [{"role": "system", "content": req["system"]}, *req["messages"]], "max_tokens": req["max_tokens"]}

def from_choices_api(res):
    choice = res["choices"][0]
    return {
        "text": choice["message"]["content"],
        "stop_reason": "max_tokens" if choice["finish_reason"] == "length" else "end",
        "usage": {"input": res["usage"]["prompt_tokens"], "output": res["usage"]["completion_tokens"]},
    }
`,
      demo: py`
req = {"system": "Be brief.", "messages": [{"role": "user", "content": "Hi"}], "max_tokens": 100}
print(to_blocks_api(req))
print(to_choices_api(req))
print(from_choices_api({"choices": [{"message": {"content": "Hello!"}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 9, "completion_tokens": 2}}))
`,
      tests: py`
REQ = {"system": "Be brief.", "messages": [{"role": "user", "content": "Hi"}], "max_tokens": 100}
@test("blocks request")
def _(): assert_equal(to_blocks_api(REQ), {"system": "Be brief.", "messages": REQ["messages"], "max_tokens": 100})
@test("choices request puts the system prompt first")
def _(): assert_equal(to_choices_api(REQ), {"messages": [{"role": "system", "content": "Be brief."}, {"role": "user", "content": "Hi"}], "max_tokens": 100})
@test("choices request does not change the input")
def _(): r = to_choices_api(REQ); assert_equal([len(REQ["messages"]), len(r["messages"])], [1, 2])
@test("blocks response joins text blocks")
def _(): assert_equal(from_blocks_api({"content": [{"type": "text", "text": "Hel"}, {"type": "thinking", "thinking": "…"}, {"type": "text", "text": "lo"}], "stop_reason": "end_turn", "usage": {"input_tokens": 5, "output_tokens": 2}}), {"text": "Hello", "stop_reason": "end", "usage": {"input": 5, "output": 2}})
@test("blocks max_tokens")
def _(): assert_equal(from_blocks_api({"content": [{"type": "text", "text": "x"}], "stop_reason": "max_tokens", "usage": {"input_tokens": 1, "output_tokens": 1}})["stop_reason"], "max_tokens")
@test("choices response")
def _(): assert_equal(from_choices_api({"choices": [{"message": {"content": "Hi!"}, "finish_reason": "length"}], "usage": {"prompt_tokens": 9, "completion_tokens": 2}}), {"text": "Hi!", "stop_reason": "max_tokens", "usage": {"input": 9, "output": 2}})
`
    },
    'ar-project': {
      instructions: `<p>Build a small router on top of the toy kit. Write <code>class Router</code>, created with <code>Router(config)</code>, where <code>config</code> maps features to model lists, for example <code>{"classify": ["fast-s"], "chat": ["balanced-m", "fast-s"], "report": ["frontier-xl", "balanced-m"]}</code>. It keeps a list <code>self.log</code>.</p>
<p><code>complete(feature, request, chat=None, long_context=None)</code>:</p>
<ol>
  <li>Raises <code>ValueError("unknown feature")</code> if the feature is not in config.</li>
  <li>Builds the model list. If <code>long_context</code> is a number, drop models whose <code>AI.model(id)["context"]</code> is smaller than it.</li>
  <li>Tries the models in order with <code>chat</code> (or <code>AI.chat</code> when it is <code>None</code>), called as <code>chat(**request, model=id)</code>. On a retryable <code>AI.APIError</code>, go on to the next model; any other error is raised.</li>
  <li>On success, appends <code>{"feature": ..., "model": ..., "cost": ...}</code> to <code>self.log</code> (cost from <code>AI.cost(model, reply["usage"])</code>) and returns <code>{"text": reply["text"], "model": ...}</code>.</li>
  <li>If no model is left, raises <code>RuntimeError("no model available")</code>.</li>
</ol>`,
      hint: "Filter the list, loop with try/except, and remember to append to the log before returning.",
      starter: py`
class Router:
    def __init__(self, config):
        self.config = config
        self.log = []

    def complete(self, feature, request, chat=None, long_context=None):
        pass
`,
      solution: py`
class Router:
    def __init__(self, config):
        self.config = config
        self.log = []

    def complete(self, feature, request, chat=None, long_context=None):
        if feature not in self.config:
            raise ValueError("unknown feature")
        models = self.config[feature]
        if long_context is not None:
            models = [m for m in models if AI.model(m)["context"] >= long_context]
        chat = chat or AI.chat
        for model in models:
            try:
                reply = chat(**request, model=model)
            except AI.APIError as err:
                if not err.retryable:
                    raise
                continue
            self.log.append({"feature": feature, "model": model, "cost": AI.cost(model, reply["usage"])})
            return {"text": reply["text"], "model": model}
        raise RuntimeError("no model available")
`,
      demo: py`
router = Router({"classify": ["fast-s"], "chat": ["balanced-m", "fast-s"], "report": ["frontier-xl", "balanced-m"]})
request = {"messages": [{"role": "user", "content": "Hello"}]}
print(router.complete("chat", request))
print(router.complete("chat", request, chat=AI.flaky(["529"])))
print(router.complete("report", request, long_context=500_000))
print(router.log)
`,
      tests: py`
CFG = {"classify": ["fast-s"], "chat": ["balanced-m", "fast-s"], "report": ["frontier-xl", "balanced-m"]}
REQ = {"messages": [{"role": "user", "content": "Hello"}]}
@test("uses the first model for the feature")
def _(): assert_equal(Router(CFG).complete("chat", REQ)["model"], "balanced-m")
@test("passes the model in the request")
def _():
    seen = {}
    def chat(**q): seen.update(q); return AI.chat(**q)
    Router(CFG).complete("classify", REQ, chat=chat); assert_equal(seen["model"], "fast-s")
@test("falls back on a retryable error")
def _(): assert_equal(Router(CFG).complete("chat", REQ, chat=AI.flaky(["529"]))["model"], "fast-s")
@test("a bad request is raised, not retried")
def _(): assert_raises(AI.APIError, Router(CFG).complete, "chat", REQ, chat=AI.flaky(["400"]))
@test("long_context filters small windows")
def _(): r = Router(CFG); assert_equal(r.complete("report", REQ, long_context=500000)["model"], "frontier-xl"); assert_raises(RuntimeError, r.complete, "chat", REQ, long_context=500000, match="no model available")
@test("unknown feature raises")
def _(): assert_raises(ValueError, Router(CFG).complete, "poem", REQ, match="unknown feature")
@test("logs feature, model and cost")
def _(): r = Router(CFG); r.complete("chat", REQ); assert_equal([r.log[0]["feature"], r.log[0]["model"]], ["chat", "balanced-m"]); assert_true(r.log[0]["cost"] > 0, "cost recorded")
`
    }
  }
});
