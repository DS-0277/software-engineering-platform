/* Python version of lessons/ch08-agents/04-agent-memory.js: the code, and the words that differ. */
window.PY_LESSON('agent-memory', {
  tasks: {
    'mem-trim': {
      instructions: `<p>Write <code>trim_results(messages, keep=2)</code>. Return a <b>new</b> list where every <code>tool</code> message except the last <code>keep</code> has its content replaced by <code>"[cleared]"</code>. All other messages stay as they are, and the input must not be changed.</p>`,
      hint: "Collect the indexes of tool messages, then clear all but the last keep.",
      starter: py`
def trim_results(messages, keep=2):
    pass
`,
      solution: py`
def trim_results(messages, keep=2):
    tool_indexes = [i for i, m in enumerate(messages) if m["role"] == "tool"]
    clear = set(tool_indexes[:max(0, len(tool_indexes) - keep)])
    return [{**m, "content": "[cleared]"} if i in clear else m for i, m in enumerate(messages)]
`,
      demo: py`
messages = [
    {"role": "user", "content": "goal"},
    {"role": "tool", "tool_call_id": "a", "content": "long result A"},
    {"role": "tool", "tool_call_id": "b", "content": "long result B"},
    {"role": "tool", "tool_call_id": "c", "content": "long result C"},
]
print(trim_results(messages))
`,
      tests: py`
def M(): return [{"role": "user", "content": "goal"}, {"role": "tool", "tool_call_id": "a", "content": "A"}, {"role": "assistant", "content": "x"}, {"role": "tool", "tool_call_id": "b", "content": "B"}, {"role": "tool", "tool_call_id": "c", "content": "C"}]
def texts(messages): return [m["content"] for m in messages]
@test("clears all but the last two")
def _(): assert_equal(texts(trim_results(M())), ["goal", "[cleared]", "x", "B", "C"])
@test("keep = 1")
def _(): assert_equal(texts(trim_results(M(), 1)), ["goal", "[cleared]", "x", "[cleared]", "C"])
@test("keeps ids")
def _(): assert_equal(trim_results(M(), 0)[1], {"role": "tool", "tool_call_id": "a", "content": "[cleared]"})
@test("does not change the input")
def _(): m = M(); trim_results(m, 0); assert_equal(m[1]["content"], "A")
@test("fewer results than keep")
def _(): assert_equal(texts(trim_results(M(), 5)), ["goal", "A", "x", "B", "C"])
`
    },
    'mem-project': {
      instructions: `<p>Write <code>run_resumable(store, task_id, steps)</code>. <code>steps</code> is a list of functions that take the state (a dict) and return the new state. <code>store</code> has <code>load(id)</code> (returns the saved dict or <code>None</code>) and <code>save(id, data)</code>.</p>
<ul>
  <li>Load the checkpoint for <code>task_id</code>; if none, start from <code>{"next": 0, "state": {}}</code>.</li>
  <li>Run steps from <code>next</code> onward. After each step succeeds, save <code>{"next": i + 1, "state": ...}</code>.</li>
  <li>If a step returns <code>{"wait": reason}</code>, save the checkpoint with <code>next</code> still pointing at that step, the state as it was, and <code>"waiting": reason</code>. Return <code>{"status": "waiting", "reason": ...}</code>. That step will run again on resume.</li>
  <li>If a step raises an error, do not catch it (the checkpoint before it is already saved).</li>
  <li>When all steps are done, return <code>{"status": "done", "state": ...}</code>.</li>
</ul>`,
      hint: "Start the loop at saved[\"next\"] with range(saved[\"next\"], len(steps)), and save after each step.",
      starter: py`
def run_resumable(store, task_id, steps):
    pass
`,
      solution: py`
def run_resumable(store, task_id, steps):
    saved = store.load(task_id) or {"next": 0, "state": {}}
    state = saved["state"]
    for i in range(saved["next"], len(steps)):
        out = steps[i](state)
        if "wait" in out:
            store.save(task_id, {"next": i, "state": state, "waiting": out["wait"]})
            return {"status": "waiting", "reason": out["wait"]}
        state = out
        store.save(task_id, {"next": i + 1, "state": state})
    return {"status": "done", "state": state}
`,
      demo: py`
import copy

class Store:
    def __init__(self):
        self.data = {}
    def load(self, id):
        return copy.deepcopy(self.data.get(id))
    def save(self, id, data):
        self.data[id] = copy.deepcopy(data)

store = Store()
steps = [lambda s: {**s, "order": "OL-1042"}, lambda s: {**s, "refunded": 420}]
print(run_resumable(store, "t1", steps), store.data)
`,
      tests: py`
import copy
class Db:
    def __init__(self): self.data = {}
    def load(self, id): return copy.deepcopy(self.data.get(id))
    def save(self, id, data): self.data[id] = copy.deepcopy(data)
@test("runs all steps and checkpoints")
def _(): db = Db(); assert_equal(run_resumable(store=db, task_id="t", steps=[lambda s: {**s, "a": 1}, lambda s: {**s, "b": 2}]), {"status": "done", "state": {"a": 1, "b": 2}}); assert_equal(db.data["t"], {"next": 2, "state": {"a": 1, "b": 2}})
@test("resumes after a crash without repeating done steps")
def _():
    db, ran, fail = Db(), [], [True]
    def one(s): ran.append(0); return {**s, "a": 1}
    def two(s):
        ran.append(1)
        if fail: raise RuntimeError("crash")
        return {**s, "b": 2}
    assert_raises(RuntimeError, run_resumable, store=db, task_id="t", steps=[one, two])
    fail.clear(); r = run_resumable(store=db, task_id="t", steps=[one, two]); assert_equal(ran, [0, 1, 1]); assert_equal(r["state"], {"a": 1, "b": 2})
@test("waits and resumes at the same step")
def _():
    db, approved = Db(), []
    steps = [lambda s: {**s, "a": 1}, lambda s: {**s, "paid": True} if approved else {"wait": "approval"}, lambda s: {**s, "told": True}]
    assert_equal(run_resumable(store=db, task_id="t", steps=steps), {"status": "waiting", "reason": "approval"}); assert_equal(db.data["t"], {"next": 1, "state": {"a": 1}, "waiting": "approval"})
    approved.append(1); assert_equal(run_resumable(store=db, task_id="t", steps=steps), {"status": "done", "state": {"a": 1, "paid": True, "told": True}})
@test("separate tasks do not mix")
def _(): db = Db(); run_resumable(store=db, task_id="x", steps=[lambda s: {"v": "x"}]); assert_equal(run_resumable(store=db, task_id="y", steps=[lambda s: {**s, "w": 1}])["state"], {"w": 1})
`
    }
  }
});
