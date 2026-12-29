/* Python version of lessons/ch15-capstones/02-support-agent-capstone.js: the code, and the words that differ. */
window.PY_LESSON('support-agent-capstone', {
  examples: [
    py`
shop = AI.shop()
refund = {"order_id": "OL-1043", "amount": 30, "reason": "late", "idempotency_key": "OL-1043:late"}
print(shop.run("issue_refund", refund)["content"])
print(shop.run("issue_refund", refund)["content"])   # a retry: same refund, no second payment
print("Refunds recorded:", len(shop.refunds))
`
  ],
  tasks: {
    'sag-gate': {
      instructions: `<p>Write <code>gate(call, orders, auto_limit)</code>. <code>call</code> is <code>{"name": ..., "input": ...}</code>. <code>orders</code> maps the signed-in customer's order ids to their totals. Return <code>{"decision": ..., "reason": ...}</code>, checking in this order:</p>
<ol>
<li><code>search_help</code>, <code>find_customer</code>, <code>get_order</code> → <code>"allow"</code>, <code>"read only"</code></li>
<li>Anything other than <code>issue_refund</code> → <code>"deny"</code>, <code>"unknown tool"</code></li>
<li>Order not in <code>orders</code> → <code>"deny"</code>, <code>"not this customer's order"</code></li>
<li>Amount above the order total → <code>"deny"</code>, <code>"more than the order total"</code></li>
<li>Amount at most <code>auto_limit</code> → <code>"allow"</code>, <code>"within the limit"</code></li>
<li>Otherwise → <code>"approve"</code>, <code>"needs a person"</code></li>
</ol>`,
      hint: "orders.get(order_id) gives the total, or None when the order is not theirs.",
      starter: py`
def gate(call, orders, auto_limit):
    pass
`,
      solution: py`
READ_ONLY = {"search_help", "find_customer", "get_order"}

def decide(decision, reason):
    return {"decision": decision, "reason": reason}

def gate(call, orders, auto_limit):
    if call["name"] in READ_ONLY:
        return decide("allow", "read only")
    if call["name"] != "issue_refund":
        return decide("deny", "unknown tool")
    total, amount = orders.get(call["input"]["order_id"]), call["input"]["amount"]
    if total is None:
        return decide("deny", "not this customer's order")
    if amount > total:
        return decide("deny", "more than the order total")
    if amount <= auto_limit:
        return decide("allow", "within the limit")
    return decide("approve", "needs a person")
`,
      tests: py`
def check(name, **inp): return gate({"name": name, "input": inp}, orders={"OL-1043": 85, "OL-1042": 420}, auto_limit=50)
def refund(order_id, amount): return check("issue_refund", order_id=order_id, amount=amount, reason="late")
@test("read tools")
def _(): assert_equal(check("get_order", order_id="OL-1050"), {"decision": "allow", "reason": "read only"})
@test("unknown tool")
def _(): assert_equal(check("delete_customer")["decision"], "deny")
@test("someone else's order")
def _(): assert_equal(refund("OL-1050", 10), {"decision": "deny", "reason": "not this customer's order"})
@test("over the total")
def _(): assert_equal(refund("OL-1043", 120)["reason"], "more than the order total")
@test("small refund")
def _(): assert_equal(refund("OL-1043", 50)["decision"], "allow")
@test("large refund")
def _(): assert_equal(refund("OL-1042", 420), {"decision": "approve", "reason": "needs a person"})
`
    },
    'sag-project': {
      instructions: `<p>Write <code>run_plan(calls, orders, auto_limit, approver, max_steps=6)</code>. It runs the model's proposed <code>calls</code> (a list of <code>{"name": ..., "input": ...}</code>) against a fresh <code>AI.shop()</code>, using the same gate rules as the exercise.</p>
<ul>
<li>Handle at most <code>max_steps</code> calls. If there are more, <code>"stopped"</code> is <code>"step budget"</code>; otherwise <code>None</code>.</li>
<li><b>deny</b>: do not run it; record <code>{"name": ..., "decision": "deny"}</code>.</li>
<li><b>approve</b>: call <code>approver(call)</code>. If it returns <code>False</code>, record <code>{"name": ..., "decision": "rejected"}</code> and do not run it. If <code>True</code>, run it with decision <code>"approved"</code>.</li>
<li><b>allow</b>: run it with decision <code>"allow"</code>.</li>
<li>Before running <code>issue_refund</code> without an <code>idempotency_key</code>, add one: <code>f"{order_id}:{reason}"</code>.</li>
<li>For a call that runs, record <code>{"name": ..., "decision": ..., "is_error": ...}</code> from <code>shop.run</code>.</li>
</ul>
<p>Return <code>{"trace": ..., "refunded": ..., "stopped": ...}</code>, where <code>refunded</code> is the sum of the amounts in <code>shop.refunds</code>.</p>`,
      hint: "Decide, maybe ask, add the key, run, record. A copy of the input keeps the caller's call unchanged.",
      starter: py`
READ_ONLY = {"search_help", "find_customer", "get_order"}

def gate(call, orders, auto_limit):
    """The gate from the exercise, returning only the decision."""
    if call["name"] in READ_ONLY:
        return "allow"
    if call["name"] != "issue_refund":
        return "deny"
    total, amount = orders.get(call["input"]["order_id"]), call["input"]["amount"]
    if total is None or amount > total:
        return "deny"
    return "allow" if amount <= auto_limit else "approve"

def run_plan(calls, orders, auto_limit, approver, max_steps=6):
    pass
`,
      solution: py`
READ_ONLY = {"search_help", "find_customer", "get_order"}

def gate(call, orders, auto_limit):
    """The gate from the exercise, returning only the decision."""
    if call["name"] in READ_ONLY:
        return "allow"
    if call["name"] != "issue_refund":
        return "deny"
    total, amount = orders.get(call["input"]["order_id"]), call["input"]["amount"]
    if total is None or amount > total:
        return "deny"
    return "allow" if amount <= auto_limit else "approve"

def run_plan(calls, orders, auto_limit, approver, max_steps=6):
    shop = AI.shop()
    trace = []
    for call in calls[:max_steps]:
        name, args = call["name"], dict(call["input"])       # a copy: the caller's call stays as it was
        decision = gate(call, orders, auto_limit)
        if decision == "approve":
            decision = "approved" if approver(call) else "rejected"
        if decision in ("deny", "rejected"):
            trace.append({"name": name, "decision": decision})
            continue
        if name == "issue_refund":
            args.setdefault("idempotency_key", f"{args['order_id']}:{args['reason']}")
        result = shop.run(name, args)
        trace.append({"name": name, "decision": decision, "is_error": result["is_error"]})
    return {
        "trace": trace,
        "refunded": sum(refund["amount"] for refund in shop.refunds),
        "stopped": "step budget" if len(calls) > max_steps else None,
    }
`,
      tests: py`
def go(calls, approver): return run_plan(calls, {"OL-1043": 85, "OL-1042": 420}, 50, approver)
look = [{"name": "find_customer", "input": {"email": "ana@example.com"}}, {"name": "get_order", "input": {"order_id": "OL-1043"}}]
def refund(order_id, amount): return {"name": "issue_refund", "input": {"order_id": order_id, "amount": amount, "reason": "late"}}
yes, no = (lambda call: True), (lambda call: False)
@test("small refund runs")
def _(): assert_equal(go([*look, refund("OL-1043", 12)], no), {"trace": [{"name": n, "decision": "allow", "is_error": False} for n in ("find_customer", "get_order", "issue_refund")], "refunded": 12, "stopped": None})
@test("large refund approved")
def _(): assert_equal(go([refund("OL-1043", 85)], yes)["refunded"], 85)
@test("large refund rejected")
def _(): assert_equal(go([refund("OL-1043", 85)], no), {"trace": [{"name": "issue_refund", "decision": "rejected"}], "refunded": 0, "stopped": None})
@test("other customer denied, approver never asked")
def _(): asked = []; r = go([refund("OL-1050", 640)], lambda call: asked.append(call) or True); assert_equal([r["trace"][0]["decision"], r["refunded"], len(asked)], ["deny", 0, 0])
@test("retry pays once")
def _(): assert_equal(go([refund("OL-1043", 30), refund("OL-1043", 30)], yes)["refunded"], 30)
@test("step budget")
def _(): r = go([look[1]] * 8, yes); assert_equal([len(r["trace"]), r["stopped"]], [6, "step budget"])
`
    }
  }
});
