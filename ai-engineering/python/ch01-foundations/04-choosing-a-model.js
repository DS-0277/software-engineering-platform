/* Python version of lessons/ch01-foundations/04-choosing-a-model.js: the code, and the words that differ. */
window.PY_LESSON('choosing-a-model', {
  examples: [
    py`
# requirements for a support-email router
needs = {"min_quality": 70, "max_ttft_ms": 600, "min_context": 32000}

# per request: about 800 input tokens and 20 output tokens
def cost(m):
    return (800 * m["in_price"] + 20 * m["out_price"]) / 1e6

ok = [m for m in AI.models
      if m["quality"] >= needs["min_quality"] and m["ttft_ms"] <= needs["max_ttft_ms"] and m["context"] >= needs["min_context"]]
ok.sort(key=cost)

for m in ok:
    print(f"{m['id']:<12} quality {m['quality']}  \${cost(m):.6f} per email")
print("Pick:", ok[0]["id"])
`
  ],
  tasks: {
    'cm-pick': {
      instructions: `<p>Write <code>pick_model(models, needs, tokens)</code>:</p>
          <ul>
            <li><code>needs</code> is <code>{"min_quality": ..., "max_ttft_ms": ..., "vision": ...}</code>; when <code>vision</code> is <code>True</code> the model must have <code>"vision": True</code>.</li>
            <li><code>tokens</code> is <code>{"input": ..., "output": ...}</code> for one request.</li>
            <li>Return the <code>id</code> of the qualifying model with the lowest cost per request (prices are per million tokens), or <code>None</code> if none qualifies.</li>
          </ul>
          <p>Test it on the toy catalogue <code>AI.models</code>.</p>`,
      hint: "Filter with a list comprehension, then min(..., key=cost) finds the cheapest. Remember to divide by 1,000,000.",
      starter: py`
def pick_model(models, needs, tokens):
    # filter by the needs, then find the cheapest per request
    pass
`,
      solution: py`
def pick_model(models, needs, tokens):
    def cost(m):
        return (tokens["input"] * m["in_price"] + tokens["output"] * m["out_price"]) / 1e6
    ok = [m for m in models
          if m["quality"] >= needs["min_quality"] and m["ttft_ms"] <= needs["max_ttft_ms"] and (m["vision"] or not needs["vision"])]
    return min(ok, key=cost)["id"] if ok else None
`,
      demo: py`
print(pick_model(AI.models, {"min_quality": 70, "max_ttft_ms": 600, "vision": False}, {"input": 800, "output": 20}))
print(pick_model(AI.models, {"min_quality": 90, "max_ttft_ms": 2000, "vision": True}, {"input": 2000, "output": 500}))
`,
      tests: py`
def pick(quality, ttft, vision, i, o): return pick_model(AI.models, {"min_quality": quality, "max_ttft_ms": ttft, "vision": vision}, {"input": i, "output": o})
@test("a cheap router")
def _(): assert_equal(pick(70, 600, False, 800, 20), "fast-s")
@test("needs the frontier model")
def _(): assert_equal(pick(90, 2000, True, 2000, 500), "frontier-xl")
@test("vision rules out the open models")
def _(): assert_equal(pick(60, 2000, True, 100, 100), "fast-s")
@test("nothing qualifies")
def _(): assert_equal(pick(99, 100, False, 1, 1), None)
@test("quality 80 without vision")
def _(): assert_equal(pick(80, 2000, False, 1000, 1000), "open-70b")
`
    }
  }
});
