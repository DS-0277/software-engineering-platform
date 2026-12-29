/* Python version of lessons/ch11-production/03-cost-optimisation.js: the code, and the words that differ. */
window.PY_LESSON('cost-optimisation', {
  examples: [
    py`
# A cascade pays off only if few requests escalate.
def cascade_cost(small, large, escalate_rate):
    return small + escalate_rate * large

price = {"small": 0.0004, "large": 0.006}
for rate in [0.1, 0.3, 0.6, 0.95]:
    cost = cascade_cost(**price, escalate_rate=rate)
    verdict = "cheaper" if cost < price["large"] else "dearer"
    print(f"escalate {rate:.0%} £{cost:.5f} {verdict} than always large")
`
  ],
  tasks: {
    'cst-break': {
      instructions: `<p>Write <code>breakdown(calls, prices, by)</code>. Each call is <code>{"feature": ..., "tenant": ..., "model": ..., "in_tok": ..., "out_tok": ...}</code>; <code>prices[model]</code> is <code>{"in": ..., "out": ...}</code> in pounds per million tokens. Group by the field named in <code>by</code> and return a list of <code>{"key": ..., "cost": ..., "calls": ..., "share": ...}</code>, sorted by cost descending (ties by key ascending). <code>cost</code> is rounded to 4 decimals and <code>share</code> (of the total cost) to 3 decimals.</p>`,
      hint: "Price per million tokens: divide by 1,000,000.",
      starter: py`
def breakdown(calls, prices, by):
    pass
`,
      solution: py`
from collections import defaultdict

def breakdown(calls, prices, by):
    groups = defaultdict(list)
    for c in calls:
        price = prices[c["model"]]
        groups[c[by]].append((c["in_tok"] * price["in"] + c["out_tok"] * price["out"]) / 1_000_000)
    total = sum(sum(costs) for costs in groups.values())
    rows = [{"key": key, "cost": round(sum(costs), 4), "calls": len(costs), "share": round(sum(costs) / total, 3)}
            for key, costs in groups.items()]
    return sorted(rows, key=lambda r: (-r["cost"], r["key"]))
`,
      demo: py`
prices = {"large": {"in": 3, "out": 15}, "small": {"in": 0.25, "out": 1.25}}
print(breakdown([
    {"feature": "chat", "tenant": "a", "model": "large", "in_tok": 1000, "out_tok": 200},
    {"feature": "tags", "tenant": "a", "model": "small", "in_tok": 500, "out_tok": 20},
], prices, "feature"))
`,
      tests: py`
PRICES = {"large": {"in": 3, "out": 15}, "small": {"in": 0.25, "out": 1.25}}
CALLS = [
    {"feature": "chat", "tenant": "a", "model": "large", "in_tok": 100000, "out_tok": 20000},
    {"feature": "chat", "tenant": "b", "model": "large", "in_tok": 100000, "out_tok": 20000},
    {"feature": "tags", "tenant": "a", "model": "small", "in_tok": 400000, "out_tok": 0},
    {"feature": "summary", "tenant": "b", "model": "small", "in_tok": 400000, "out_tok": 0},
]
@test("by feature")
def _(): assert_equal(breakdown(CALLS, PRICES, "feature"), [{"key": "chat", "cost": 1.2, "calls": 2, "share": 0.857}, {"key": "summary", "cost": 0.1, "calls": 1, "share": 0.071}, {"key": "tags", "cost": 0.1, "calls": 1, "share": 0.071}])
@test("by tenant")
def _(): assert_equal([(g["key"], g["cost"]) for g in breakdown(CALLS, PRICES, "tenant")], [("a", 0.7), ("b", 0.7)])
@test("empty")
def _(): assert_equal(breakdown([], PRICES, "feature"), [])
`
    },
    'cst-project': {
      instructions: `<p>Write <code>class Budget</code>, created with <code>Budget(daily_limit, warn_at=0.8, today=date.today)</code>. It has three methods:</p>
<ul>
  <li><code>plan(estimate)</code> decides how to serve a request expected to cost <code>estimate</code> pounds: <code>"normal"</code> if spent + estimate ≤ warn_at × limit; <code>"economy"</code> (use the smaller model) if it stays within the limit; otherwise <code>"refuse"</code>.</li>
  <li><code>record(cost)</code> adds actual spend for today.</li>
  <li><code>status()</code> returns <code>{"day": ..., "spent": ..., "remaining": ...}</code>, with the money rounded to 4 decimals (remaining never below 0).</li>
</ul>
<p>When <code>today()</code> returns a new day, spending resets to 0.</p>`,
      hint: "Write a small method that checks the day, and call it at the start of every other method.",
      starter: py`
from datetime import date

class Budget:
    def __init__(self, daily_limit, warn_at=0.8, today=date.today):
        self.limit = daily_limit
        self.warn_at = warn_at
        self.today = today

    def plan(self, estimate):
        pass

    def record(self, cost):
        pass

    def status(self):
        pass
`,
      solution: py`
from datetime import date

class Budget:
    def __init__(self, daily_limit, warn_at=0.8, today=date.today):
        self.limit = daily_limit
        self.warn_at = warn_at
        self.today = today
        self.day = today()
        self.spent = 0

    def check_day(self):
        if self.today() != self.day:
            self.day = self.today()
            self.spent = 0

    def plan(self, estimate):
        self.check_day()
        after = self.spent + estimate
        if after <= self.warn_at * self.limit:
            return "normal"
        if after <= self.limit:
            return "economy"
        return "refuse"

    def record(self, cost):
        self.check_day()
        self.spent += cost

    def status(self):
        self.check_day()
        remaining = max(0, self.limit - self.spent)
        return {"day": self.day, "spent": round(self.spent, 4), "remaining": round(remaining, 4)}
`,
      tests: py`
from datetime import date
MONDAY, TUESDAY = date(2026, 12, 14), date(2026, 12, 15)
def fresh(spent=0):
    day = [MONDAY]; b = Budget(daily_limit=10, today=lambda: day[0])
    if spent: b.record(spent)
    return b, day
@test("normal while under 80%")
def _(): assert_equal(fresh()[0].plan(5), "normal")
@test("economy near the limit")
def _(): assert_equal(fresh(7.5)[0].plan(1), "economy")
@test("refuse over the limit")
def _(): assert_equal(fresh(7.5)[0].plan(3), "refuse")
@test("exactly at 80% is normal")
def _(): assert_equal(fresh(7)[0].plan(1), "normal")
@test("status")
def _(): assert_equal(fresh(7.5)[0].status(), {"day": MONDAY, "spent": 7.5, "remaining": 2.5})
@test("new day resets")
def _(): b, day = fresh(7.5); day[0] = TUESDAY; assert_equal(b.plan(5), "normal"); assert_equal(b.status(), {"day": TUESDAY, "spent": 0, "remaining": 10})
@test("remaining never negative")
def _(): assert_equal(fresh(12)[0].status()["remaining"], 0)
`
    }
  }
});
