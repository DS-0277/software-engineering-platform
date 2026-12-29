/* Python version of lessons/ch01-foundations/05-quality-latency-cost.js: the code, and the words that differ. */
window.PY_LESSON('quality-latency-cost', {
  examples: [
    py`
# time = time to first token + output tokens ÷ speed
def latency_ms(model, output_tokens):
    return model["ttft_ms"] + output_tokens / model["speed"] * 1000

# cost = tokens × price per million
def cost_usd(model, input_tokens, output_tokens):
    return (input_tokens * model["in_price"] + output_tokens * model["out_price"]) / 1e6

m = AI.model("balanced-m")
print("one answer of 300 tokens:", round(latency_ms(m, 300)), "ms")
print("one answer of 30 tokens: ", round(latency_ms(m, 30)), "ms")

# a chat turn: 3,000 input tokens (instructions + documents + history), 300 output
per_turn = cost_usd(m, 3000, 300)
print(f"per turn: \${per_turn:.4f}")
print(f"per month (50,000 users × 20 turns): \${per_turn * 50000 * 20:,.0f}")
`
  ],
  tasks: {
    'qlc-calc': {
      instructions: `<p>Write two functions using a model from <code>AI.models</code> (fields <code>ttft_ms</code>, <code>speed</code> in output tokens per second, <code>in_price</code> and <code>out_price</code> in dollars per million tokens):</p>
          <ul>
            <li><code>latency_ms(model, output_tokens)</code>: time to first token plus writing time, in milliseconds.</li>
            <li><code>cost_usd(model, input_tokens, output_tokens)</code>: the cost of one call in dollars.</li>
          </ul>`,
      hint: "Speed is per second, latency is in milliseconds: multiply by 1000. Prices are per million tokens: divide by 1e6.",
      starter: py`
def latency_ms(model, output_tokens):
    pass

def cost_usd(model, input_tokens, output_tokens):
    pass
`,
      solution: py`
# time = time to first token + output tokens ÷ speed
def latency_ms(model, output_tokens):
    return model["ttft_ms"] + output_tokens / model["speed"] * 1000

# cost = tokens × price per million
def cost_usd(model, input_tokens, output_tokens):
    return (input_tokens * model["in_price"] + output_tokens * model["out_price"]) / 1e6
`,
      demo: py`
m = AI.model("fast-s")
print(latency_ms(m, 220), "ms")
print("$", cost_usd(m, 2000, 220))
`,
      tests: py`
@test("fast-s writes 220 tokens in 1.25 s")
def _(): assert_close(latency_ms(AI.model("fast-s"), 220), 1250)
@test("frontier-xl, 600 tokens")
def _(): assert_close(latency_ms(AI.model("frontier-xl"), 600), 10900)
@test("zero output is just the first token")
def _(): assert_close(latency_ms(AI.model("open-8b"), 0), 150)
@test("cost of fast-s")
def _(): assert_close(cost_usd(AI.model("fast-s"), 2000, 220), 0.000432, 1e-9)
@test("cost of frontier-xl")
def _(): assert_close(cost_usd(AI.model("frontier-xl"), 1000000, 100000), 7.5)
`
    },
    'qlc-project': {
      instructions: `<p>A support assistant handles two kinds of requests. Write <code>plan_request(kind, input_tokens)</code> that returns <code>{"model": ..., "max_output": ..., "latency_ms": ..., "cost_usd": ...}</code>:</p>
        <ul>
          <li><code>"faq"</code> requests: answers up to <b>150</b> tokens; must finish within <b>1,500 ms</b>.</li>
          <li><code>"complex"</code> requests: answers up to <b>500</b> tokens; need a model with quality <b>at least 85</b>; must finish within <b>10,000 ms</b>.</li>
          <li>Choose, from <code>AI.models</code>, the <b>cheapest</b> model that meets the request's limits (use the full <code>max_output</code> for latency and cost). FAQ requests have no quality minimum, but never use a model with quality below 70.</li>
          <li>If no model qualifies, return <code>None</code>.</li>
        </ul>
        <p><code>latency_ms</code> and <code>cost_usd</code> are already written for you.</p>`,
      hint: "Keep the limits in a dict keyed by kind. Compute a plan for every qualifying model, drop the slow ones, keep the cheapest.",
      starter: py`
# time = time to first token + output tokens ÷ speed
def latency_ms(model, output_tokens):
    return model["ttft_ms"] + output_tokens / model["speed"] * 1000

# cost = tokens × price per million
def cost_usd(model, input_tokens, output_tokens):
    return (input_tokens * model["in_price"] + output_tokens * model["out_price"]) / 1e6

def plan_request(kind, input_tokens):
    # 1. limits for this kind  2. filter models  3. cheapest wins
    pass
`,
      solution: py`
# time = time to first token + output tokens ÷ speed
def latency_ms(model, output_tokens):
    return model["ttft_ms"] + output_tokens / model["speed"] * 1000

# cost = tokens × price per million
def cost_usd(model, input_tokens, output_tokens):
    return (input_tokens * model["in_price"] + output_tokens * model["out_price"]) / 1e6

LIMITS = {
    "faq": {"max_output": 150, "max_ms": 1500, "min_quality": 70},
    "complex": {"max_output": 500, "max_ms": 10000, "min_quality": 85},
}

def plan_request(kind, input_tokens):
    limits = LIMITS.get(kind)
    if limits is None:
        return None
    out = limits["max_output"]
    plans = [{"model": m["id"], "max_output": out, "latency_ms": latency_ms(m, out), "cost_usd": cost_usd(m, input_tokens, out)}
             for m in AI.models if m["quality"] >= limits["min_quality"]]
    fast = [p for p in plans if p["latency_ms"] <= limits["max_ms"]]
    return min(fast, key=lambda p: p["cost_usd"], default=None)
`,
      demo: py`
print(plan_request("faq", 1200))
print(plan_request("complex", 4000))
`,
      tests: py`
@test("FAQ goes to the small model")
def _(): p = plan_request("faq", 1200); assert_equal(p["model"], "fast-s"); assert_equal(p["max_output"], 150)
@test("complex needs quality 85+ and fits in 10 s")
def _(): assert_equal(plan_request("complex", 4000)["model"], "balanced-m")
@test("latency is included")
def _(): assert_equal(round(plan_request("faq", 1200)["latency_ms"]), 932)
@test("cost is included")
def _(): assert_close(plan_request("complex", 4000)["cost_usd"], 0.0065, 1e-9)
@test("open-8b is never used for FAQ (quality below 70)")
def _(): assert_true(plan_request("faq", 100)["model"] != "open-8b", "quality floor ignored")
@test("unknown kind")
def _(): assert_equal(plan_request("poem", 100), None)
`
    }
  }
});
