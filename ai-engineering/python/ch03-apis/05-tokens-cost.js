/* Python version of lessons/ch03-apis/05-tokens-cost.js: the code, and the words that differ. */
window.PY_LESSON('tokens-cost', {
  text: [
    ["<code>AI.cost(modelId, usage)</code>", "<code>AI.cost(model_id, usage)</code>"]
  ],
  examples: [
    py`
for model_id in ["frontier-xl", "balanced-m", "fast-s"]:
    usage = {"input": 3000, "output": 400}
    print(f"{model_id:<12} \${AI.cost(model_id, usage):.5f} per call")
`
  ],
  tasks: {
    'tc-estimate': {
      instructions: `<p>Write <code>monthly_cost(model_id, requests, input_tokens, output_tokens)</code> that returns the monthly cost in dollars, rounded to 2 decimals, using the prices in <code>AI.model(model_id)</code> (<code>in_price</code> and <code>out_price</code> per million tokens). Raise a <code>ValueError</code> for an unknown model.</p>
          <p>Then write <code>cheapest_passing(models, min_quality, workload)</code> that returns the id of the cheapest model in <code>models</code> (a list of ids; <code>workload</code> is a dict with the three workload numbers) whose <code>quality</code> is at least <code>min_quality</code>, or <code>None</code> if none qualify.</p>`,
      hint: "Requests × tokens × price ÷ 1e6, for input and output; then round(x, 2). A workload dict is passed on with monthly_cost(model_id, **workload).",
      starter: py`
def monthly_cost(model_id, requests, input_tokens, output_tokens):
    pass

def cheapest_passing(models, min_quality, workload):
    pass
`,
      solution: py`
def monthly_cost(model_id, requests, input_tokens, output_tokens):
    m = AI.model(model_id)
    if m is None:
        raise ValueError(f"unknown model: {model_id}")
    return round(requests * (input_tokens * m["in_price"] + output_tokens * m["out_price"]) / 1e6, 2)

def cheapest_passing(models, min_quality, workload):
    good = [i for i in models if AI.model(i) and AI.model(i)["quality"] >= min_quality]
    return min(good, key=lambda i: monthly_cost(i, **workload), default=None)
`,
      demo: py`
load = {"requests": 200_000, "input_tokens": 1500, "output_tokens": 300}
for m in AI.models:
    print(m["id"], monthly_cost(m["id"], **load))
print(cheapest_passing([m["id"] for m in AI.models], 80, load))
`,
      tests: py`
LOAD = {"requests": 200000, "input_tokens": 1500, "output_tokens": 300}
IDS = [m["id"] for m in AI.models]
@test("balanced-m costs $600")
def _(): assert_equal(monthly_cost("balanced-m", **LOAD), 600)
@test("frontier-xl costs $3,000")
def _(): assert_equal(monthly_cost("frontier-xl", **LOAD), 3000)
@test("rounds to cents")
def _(): assert_equal(monthly_cost("open-8b", requests=1000, input_tokens=1000, output_tokens=100), 0.06)
@test("unknown model raises")
def _(): assert_raises(ValueError, monthly_cost, "nope", **LOAD)
@test("cheapest with quality 80+ is open-70b")
def _(): assert_equal(cheapest_passing(IDS, 80, LOAD), "open-70b")
@test("cheapest with quality 90+ is frontier-xl")
def _(): assert_equal(cheapest_passing(IDS, 90, LOAD), "frontier-xl")
@test("None when nothing qualifies")
def _(): assert_equal(cheapest_passing(IDS, 99, LOAD), None)
`
    },
    'tc-project': {
      instructions: `<p>Write <code>class Budget</code>, created with <code>Budget(daily_limit_usd, per_user_tokens)</code>, with two methods:</p>
        <ul>
          <li><code>check(user_id, model_id, estimated_tokens)</code> returns <code>{"ok": True}</code>, or <code>{"ok": False, "reason": ...}</code> with reason <code>"user limit"</code> if the user's tokens today plus <code>estimated_tokens</code> would exceed <code>per_user_tokens</code>, or <code>"daily budget"</code> if total spend today has already reached <code>daily_limit_usd</code>. Check the daily budget first.</li>
          <li><code>record(user_id, model_id, usage)</code> adds the call: the user's tokens grow by <code>usage["input"] + usage["output"]</code>, and spend grows by <code>AI.cost(model_id, usage)</code>. It returns the total spend so far.</li>
        </ul>`,
      hint: "Keep a dict of tokens per user and one running spend number on self.",
      starter: py`
class Budget:
    def __init__(self, daily_limit_usd, per_user_tokens):
        pass

    def check(self, user_id, model_id, estimated_tokens):
        pass

    def record(self, user_id, model_id, usage):
        pass
`,
      solution: py`
class Budget:
    def __init__(self, daily_limit_usd, per_user_tokens):
        self.daily_limit_usd = daily_limit_usd
        self.per_user_tokens = per_user_tokens
        self.used = {}      # tokens today, per user
        self.spend = 0

    def check(self, user_id, model_id, estimated_tokens):
        if self.spend >= self.daily_limit_usd:
            return {"ok": False, "reason": "daily budget"}
        if self.used.get(user_id, 0) + estimated_tokens > self.per_user_tokens:
            return {"ok": False, "reason": "user limit"}
        return {"ok": True}

    def record(self, user_id, model_id, usage):
        self.used[user_id] = self.used.get(user_id, 0) + usage["input"] + usage["output"]
        self.spend += AI.cost(model_id, usage)
        return self.spend
`,
      demo: py`
budget = Budget(daily_limit_usd=0.01, per_user_tokens=5000)
print(budget.check("ana", "balanced-m", 3000))
print(budget.record("ana", "balanced-m", {"input": 2500, "output": 500}))
print(budget.check("ana", "balanced-m", 3000))
`,
      tests: py`
@test("allows a first call")
def _(): assert_equal(Budget(1, 5000).check("a", "balanced-m", 3000), {"ok": True})
@test("records spend with AI.cost")
def _(): assert_close(Budget(1, 5000).record("a", "balanced-m", {"input": 2500, "output": 500}), 0.005, 1e-9)
@test("blocks a user over their token limit")
def _(): b = Budget(1, 5000); b.record("a", "balanced-m", {"input": 2500, "output": 500}); assert_equal(b.check("a", "balanced-m", 3000), {"ok": False, "reason": "user limit"})
@test("other users are not affected")
def _(): b = Budget(1, 5000); b.record("a", "balanced-m", {"input": 2500, "output": 500}); assert_equal(b.check("b", "balanced-m", 3000), {"ok": True})
@test("blocks everyone once the daily budget is spent")
def _(): b = Budget(0.01, 10 ** 9); b.record("a", "frontier-xl", {"input": 1000, "output": 400}); assert_equal(b.check("z", "fast-s", 10), {"ok": False, "reason": "daily budget"})
@test("the daily budget is checked first")
def _(): b = Budget(0.001, 100); b.record("a", "balanced-m", {"input": 1000, "output": 100}); assert_equal(b.check("a", "balanced-m", 1000)["reason"], "daily budget")
`
    }
  }
});
