/* Python version of lessons/ch07-tools/04-side-effects.js: the code, and the words that differ. */
window.PY_LESSON('side-effects', {
  examples: [
    py`
shop = AI.shop()
refund = {"order_id": "OL-1042", "amount": 120, "reason": "damaged"}
with_key = {**refund, "idempotency_key": "conv-881:call_3"}

print(shop.run("issue_refund", with_key)["content"])
# The network timed out and the loop retried with the same key:
print(shop.run("issue_refund", with_key)["content"])
print("refunds actually made:", len(shop.refunds))

# Without a key, the retry pays out twice.
shop.run("issue_refund", refund)
shop.run("issue_refund", refund)
print("refunds now:", len(shop.refunds))
`
  ],
  tasks: {
    'se-idem': {
      instructions: `<p>Write <code>idempotent(run)</code>. It returns a function <code>(name, args, key=None)</code> that:</p>
<ul>
  <li>without a key, just returns <code>run(name, args)</code>;</li>
  <li>with a key seen for the first time, runs, remembers the name, arguments and result, and returns the result;</li>
  <li>with a known key and the same name and arguments, returns the remembered result <b>without running</b>;</li>
  <li>with a known key but a different name or arguments, returns <code>{"content": "Idempotency key reused with different input", "is_error": True}</code> without running.</li>
</ul>
<p>Do not remember results that are errors, so a failed action can be retried with the same key.</p>`,
      hint: "Write an inner function and return it. Keep a dict outside it, from key to (name, args, result).",
      starter: py`
def idempotent(run):
    pass
`,
      solution: py`
def idempotent(run):
    done = {}

    def safe_run(name, args, key=None):
        if key is None:
            return run(name, args)
        if key in done:
            old_name, old_args, result = done[key]
            if (old_name, old_args) != (name, args):
                return {"content": "Idempotency key reused with different input", "is_error": True}
            return result
        result = run(name, args)
        if not result["is_error"]:
            done[key] = (name, args, result)
        return result

    return safe_run
`,
      demo: py`
shop = AI.shop()
safe_run = idempotent(shop.run)
args = {"order_id": "OL-1042", "amount": 50, "reason": "late"}
if safe_run:
    print(safe_run("issue_refund", args, "k1"))
    print(safe_run("issue_refund", args, "k1"))
    print("refunds:", len(shop.refunds))
`,
      tests: py`
ARGS = {"order_id": "OL-1042", "amount": 50, "reason": "late"}
def fresh(): shop = AI.shop(); return shop, idempotent(shop.run)
@test("same key runs once")
def _(): shop, r = fresh(); a = r("issue_refund", ARGS, "k1"); b = r("issue_refund", ARGS, "k1"); assert_equal(a, b); assert_equal(len(shop.refunds), 1)
@test("no key runs every time")
def _(): shop, r = fresh(); r("issue_refund", ARGS); r("issue_refund", ARGS); assert_equal(len(shop.refunds), 2)
@test("different keys are different actions")
def _(): shop, r = fresh(); r("issue_refund", ARGS, "k1"); r("issue_refund", ARGS, "k2"); assert_equal(len(shop.refunds), 2)
@test("reused key with other input is refused")
def _(): shop, r = fresh(); r("issue_refund", ARGS, "k1"); assert_equal(r("issue_refund", {**ARGS, "amount": 70}, "k1"), {"content": "Idempotency key reused with different input", "is_error": True}); assert_equal(len(shop.refunds), 1)
@test("errors are not remembered")
def _():
    n = []
    def run(name, args): n.append(1); return {"content": "timeout", "is_error": True} if len(n) == 1 else {"content": "ok", "is_error": False}
    r = idempotent(run); assert_equal(r("x", {}, "k")["is_error"], True); assert_equal(r("x", {}, "k"), {"content": "ok", "is_error": False}); assert_equal(len(n), 2)
`
    },
    'se-project': {
      instructions: `<p>Write <code>class Gate</code>, created with <code>Gate(run, policy)</code>. <code>policy(name, args)</code> returns <code>"allow"</code>, <code>"approve"</code> or <code>"deny"</code>. It has:</p>
<ul>
  <li><code>call(name, args)</code>:
    <ul>
      <li><code>"allow"</code> → <code>run(name, args)</code>;</li>
      <li><code>"deny"</code> → <code>{"content": "Not allowed: " + name, "is_error": True}</code>;</li>
      <li><code>"approve"</code> → store a pending request with id <code>"A1"</code>, <code>"A2"</code>, … and return <code>{"content": "Waiting for approval (A1)", "is_error": False, "pending": "A1"}</code> without running.</li>
    </ul></li>
  <li><code>pending()</code> → the waiting requests as a list of <code>{"id": ..., "name": ..., "input": ...}</code>.</li>
  <li><code>approve(id)</code> → runs the stored call exactly as stored, removes it, and returns the result. Unknown ids return <code>{"content": "No pending request " + id, "is_error": True}</code>.</li>
  <li><code>reject(id, reason)</code> → removes it and returns <code>{"content": "Rejected by a person: " + reason, "is_error": True}</code>.</li>
  <li><code>log</code> → a list of <code>{"name": ..., "decision": ...}</code>, one per <code>call</code>, plus <code>{"name": ..., "decision": "approved"}</code> or <code>"rejected"</code> when a person decides.</li>
</ul>`,
      hint: "A dict of pending requests keyed by id, and a counter for new ids.",
      starter: py`
class Gate:
    def __init__(self, run, policy):
        self.run = run
        self.policy = policy
        self.log = []

    def call(self, name, args):
        pass

    def pending(self):
        pass

    def approve(self, id):
        pass

    def reject(self, id, reason):
        pass
`,
      solution: py`
class Gate:
    def __init__(self, run, policy):
        self.run = run
        self.policy = policy
        self.log = []
        self.waiting = {}
        self.count = 0

    def call(self, name, args):
        decision = self.policy(name, args)
        self.log.append({"name": name, "decision": decision})
        if decision == "allow":
            return self.run(name, args)
        if decision == "deny":
            return {"content": f"Not allowed: {name}", "is_error": True}
        self.count += 1
        id = f"A{self.count}"
        self.waiting[id] = {"id": id, "name": name, "input": args}
        return {"content": f"Waiting for approval ({id})", "is_error": False, "pending": id}

    def pending(self):
        return list(self.waiting.values())

    def decide(self, id, decision):
        request = self.waiting.pop(id, None)
        if request:
            self.log.append({"name": request["name"], "decision": decision})
        return request

    def approve(self, id):
        request = self.decide(id, "approved")
        if not request:
            return {"content": f"No pending request {id}", "is_error": True}
        return self.run(request["name"], request["input"])

    def reject(self, id, reason):
        request = self.decide(id, "rejected")
        if not request:
            return {"content": f"No pending request {id}", "is_error": True}
        return {"content": f"Rejected by a person: {reason}", "is_error": True}
`,
      demo: py`
def policy(name, args):
    return "approve" if name == "issue_refund" and args["amount"] > 100 else "allow"

shop = AI.shop()
gate = Gate(shop.run, policy)
print(gate.call("issue_refund", {"order_id": "OL-1042", "amount": 420, "reason": "damaged"}))
print(gate.pending())
print(gate.approve("A1"))
`,
      tests: py`
def rules(name, args):
    if name == "delete_account": return "deny"
    return "approve" if name == "issue_refund" and args["amount"] > 100 else "allow"
BIG = {"order_id": "OL-1042", "amount": 420, "reason": "damaged"}
def fresh(): shop = AI.shop(); return shop, Gate(shop.run, rules)
@test("reads run straight away")
def _(): shop, g = fresh(); assert_true("Linen" in g.call("get_order", {"order_id": "OL-1043"})["content"], "no result")
@test("small refund runs, big one waits")
def _():
    shop, g = fresh(); g.call("issue_refund", {"order_id": "OL-1043", "amount": 20, "reason": "late"})
    assert_equal(g.call("issue_refund", BIG), {"content": "Waiting for approval (A1)", "is_error": False, "pending": "A1"})
    assert_equal(len(shop.refunds), 1); assert_equal(g.pending(), [{"id": "A1", "name": "issue_refund", "input": BIG}])
@test("approve runs it exactly once")
def _():
    shop, g = fresh(); g.call("issue_refund", BIG); assert_true("RF-1" in g.approve("A1")["content"], "not refunded")
    assert_equal(g.pending(), []); assert_equal(g.approve("A1"), {"content": "No pending request A1", "is_error": True}); assert_equal(len(shop.refunds), 1)
@test("reject explains and runs nothing")
def _(): shop, g = fresh(); g.call("issue_refund", BIG); assert_equal(g.reject("A1", "item not returned yet"), {"content": "Rejected by a person: item not returned yet", "is_error": True}); assert_equal(shop.refunds, [])
@test("deny never runs")
def _(): ran = []; g = Gate(lambda name, args: ran.append(1), rules); assert_equal(g.call("delete_account", {}), {"content": "Not allowed: delete_account", "is_error": True}); assert_equal(ran, [])
@test("ids count up and the log records everything")
def _():
    shop, g = fresh(); g.call("issue_refund", BIG); assert_equal(g.call("issue_refund", {**BIG, "order_id": "OL-1050"})["pending"], "A2"); g.approve("A2"); g.reject("A1", "no")
    assert_equal([e["decision"] for e in g.log], ["approve", "approve", "approved", "rejected"]); assert_equal(g.log[0], {"name": "issue_refund", "decision": "approve"})
`
    }
  }
});
