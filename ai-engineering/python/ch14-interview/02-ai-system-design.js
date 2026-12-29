/* Python version of lessons/ch14-interview/02-ai-system-design.js: the code, and the words that differ. */
window.PY_LESSON('ai-system-design', {
  text: [
    ["<code>getOrder</code>", "<code>get_order</code>"],
    ["<code>changeDelivery</code>", "<code>change_delivery</code>"],
    ["<code>startReturn</code>", "<code>start_return</code>"],
    ["getOrder", "get_order"],
    ["getOrder(id)", "get_order(id)"]
  ],
  examples: [
    py`
def estimate(per_day, in_tok, out_tok, in_price, out_price, peak=5):
    in_m, out_m = per_day * in_tok / 1e6, per_day * out_tok / 1e6       # million tokens a day
    daily = in_m * in_price + out_m * out_price
    print(f"input  {in_m:,.0f} M tokens a day, output {out_m:,.0f} M")
    print(f"cost   £{daily:,.0f} a day, £{daily * 30:,.0f} a month")
    print(f"peak   {per_day / 86_400 * peak:.1f} calls a second")

estimate(per_day=100_000, in_tok=2500, out_tok=200, in_price=3, out_price=15)
`
  ],
  tasks: {
    'sdq-est': {
      instructions: `<p>Write this function:</p>
<pre class="w-code">def estimate_design(users_per_day, conv_per_user, turns, in_tok, out_tok, in_price, out_price,
                    cached_share=0, cache_discount=0.9, peak_factor=5)</pre>
<ul>
<li>Calls per day = users_per_day × conv_per_user × turns.</li>
<li>Input cost: a <code>cached_share</code> of input tokens costs <code>(1 - cache_discount)</code> of the normal price; the rest is full price.</li>
<li>Return <code>{"calls_per_day": ..., "peak_per_sec": ..., "daily_cost": ..., "monthly_cost": ...}</code>: peak_per_sec = calls_per_day ÷ 86,400 × peak_factor rounded to 1 decimal; daily_cost rounded to 2 decimals; monthly_cost = daily × 30 rounded to whole pounds. Prices are per million tokens.</li>
</ul>`,
      hint: "Split input cost into cached and uncached parts.",
      starter: py`
def estimate_design(users_per_day, conv_per_user, turns, in_tok, out_tok, in_price, out_price,
                    cached_share=0, cache_discount=0.9, peak_factor=5):
    pass
`,
      solution: py`
def estimate_design(users_per_day, conv_per_user, turns, in_tok, out_tok, in_price, out_price,
                    cached_share=0, cache_discount=0.9, peak_factor=5):
    calls = users_per_day * conv_per_user * turns
    in_m, out_m = calls * in_tok / 1e6, calls * out_tok / 1e6
    price_share = (1 - cached_share) + cached_share * (1 - cache_discount)
    daily = in_m * in_price * price_share + out_m * out_price
    return {
        "calls_per_day": calls,
        "peak_per_sec": round(calls / 86_400 * peak_factor, 1),
        "daily_cost": round(daily, 2),
        "monthly_cost": round(daily * 30),
    }
`,
      tests: py`
base = {"users_per_day": 20000, "conv_per_user": 1, "turns": 5, "in_tok": 2500, "out_tok": 200, "in_price": 3, "out_price": 15}
@test("support bot")
def _(): assert_equal(estimate_design(**base), {"calls_per_day": 100000, "peak_per_sec": 5.8, "daily_cost": 1050, "monthly_cost": 31500})
@test("with prompt caching")
def _(): assert_equal(estimate_design(**base, cached_share=0.6)["daily_cost"], 645)
@test("peak factor")
def _(): assert_equal(estimate_design(**base, peak_factor=10)["peak_per_sec"], 11.6)
`
    },
    'sdq-project': {
      instructions: `<p>Write <code>review_design(req, design)</code>. <code>req</code> is a <b>set</b> of facts about the problem, taken from <code>"needs_facts"</code>, <code>"takes_actions"</code>, <code>"money_actions"</code>, <code>"personal_data"</code> and <code>"high_volume"</code>. <code>design</code> is a list of strings naming the components the design includes.</p>
<p>Return a list of missing items, in this order, each only if its condition holds and the component is absent:</p>
<ol>
<li><code>"retrieval"</code> if needs_facts;</li>
<li><code>"citations"</code> if needs_facts;</li>
<li><code>"tools"</code> if takes_actions;</li>
<li><code>"approval"</code> if money_actions;</li>
<li><code>"pii-redaction"</code> if personal_data;</li>
<li><code>"cache"</code> and then <code>"routing"</code> if high_volume;</li>
<li><code>"evals"</code>, <code>"guardrails"</code>, <code>"tracing"</code> and <code>"handoff"</code> always.</li>
</ol>
<p>Component names match case-insensitively.</p>`,
      hint: "Build the needed list in order, then filter out what the design has.",
      starter: py`
def review_design(req, design):
    pass
`,
      solution: py`
NEEDS = {
    "needs_facts": ["retrieval", "citations"],
    "takes_actions": ["tools"],
    "money_actions": ["approval"],
    "personal_data": ["pii-redaction"],
    "high_volume": ["cache", "routing"],
}
ALWAYS = ["evals", "guardrails", "tracing", "handoff"]

def review_design(req, design):
    needed = [item for fact, items in NEEDS.items() if fact in req for item in items] + ALWAYS
    have = {component.lower() for component in design}
    return [item for item in needed if item not in have]
`,
      tests: py`
req = {"needs_facts", "takes_actions", "money_actions", "personal_data"}
@test("typical first draft")
def _(): assert_equal(review_design(req, ["Retrieval", "tools", "Evals"]), ["citations", "approval", "pii-redaction", "guardrails", "tracing", "handoff"])
@test("complete design")
def _(): assert_equal(review_design(req, ["retrieval", "citations", "tools", "approval", "pii-redaction", "evals", "guardrails", "tracing", "handoff"]), [])
@test("high volume, no facts")
def _(): assert_equal(review_design({"high_volume"}, ["evals", "guardrails", "tracing", "handoff", "cache"]), ["routing"])
`
    }
  }
});
