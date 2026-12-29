/* Python version of lessons/ch13-customising/01-prompt-rag-or-tune.js: the code, and the words that differ. */
window.PY_LESSON('prompt-rag-or-tune', {
  examples: [
    py`
# Monthly cost: a big model with a long few-shot prompt vs a small tuned model.
def monthly(requests, in_tok, out_tok, in_price, out_price, fixed=0):
    return round(requests * (in_tok * in_price + out_tok * out_price) / 1_000_000 + fixed)

# Prices are in £ per million tokens; fixed is hosting and upkeep.
big = {"in_tok": 3000, "out_tok": 150, "in_price": 3, "out_price": 15}
tuned = {"in_tok": 400, "out_tok": 150, "in_price": 0.6, "out_price": 2.4, "fixed": 900}

for n in (50_000, 200_000, 1_000_000):
    print(f"{n:>9,} requests: £{monthly(n, **big):,} vs £{monthly(n, **tuned):,}")
`
  ],
  tasks: {
    'cus-advise': {
      instructions: `<p>Write <code>advise(failures, volume, examples)</code>. Each failure has a <code>cause</code>: <code>"knowledge"</code>, <code>"instruction"</code>, <code>"format"</code>, <code>"judgement"</code> or <code>"cost"</code>. Return a list of recommendations, in this fixed order, including each one whose condition holds:</p>
          <ol>
            <li><code>"add retrieval"</code> if knowledge failures are at least 20% of all failures;</li>
            <li><code>"improve the prompt"</code> if instruction failures are at least 20%;</li>
            <li><code>"consider fine-tuning"</code> if format plus judgement failures are at least 30% and <code>examples</code> ≥ 200;</li>
            <li><code>"collect examples first"</code> if format plus judgement are at least 30% and <code>examples</code> &lt; 200;</li>
            <li><code>"consider distillation"</code> if any cost failures exist and <code>volume</code> ≥ 100000.</li>
          </ol>
          <p>If nothing applies, return <code>["keep prompting and measuring"]</code>. With no failures, return <code>["nothing to fix"]</code>.</p>`,
      hint: "A share helper that takes several causes keeps this short.",
      starter: py`
def advise(failures, volume, examples):
    pass
`,
      solution: py`
def advise(failures, volume, examples):
    if not failures:
        return ["nothing to fix"]

    def share(*causes):
        return sum(f["cause"] in causes for f in failures) / len(failures)

    out = []
    if share("knowledge") >= 0.2:
        out.append("add retrieval")
    if share("instruction") >= 0.2:
        out.append("improve the prompt")
    if share("format", "judgement") >= 0.3:
        out.append("consider fine-tuning" if examples >= 200 else "collect examples first")
    if share("cost") > 0 and volume >= 100_000:
        out.append("consider distillation")
    return out or ["keep prompting and measuring"]
`,
      demo: py`print(advise([{"cause": "knowledge"}, {"cause": "format"}], volume=5000, examples=50))`,
      tests: py`
def f(causes): return [{"cause": c} for c in causes.split(",")]
@test("knowledge and format")
def _(): assert_equal(advise(f("knowledge,format"), volume=5000, examples=50), ["add retrieval", "collect examples first"])
@test("tuning with enough examples")
def _(): assert_equal(advise(f("judgement,judgement,format,instruction,knowledge,knowledge,cost"), volume=500000, examples=800), ["add retrieval", "consider fine-tuning", "consider distillation"])
@test("low volume, no distillation")
def _(): assert_equal(advise(f("cost,instruction"), volume=2000, examples=0), ["improve the prompt"])
@test("nothing applies")
def _(): assert_equal(advise(f("cost"), volume=10, examples=0), ["keep prompting and measuring"])
@test("no failures")
def _(): assert_equal(advise([], volume=1, examples=1), ["nothing to fix"])
`
    },
    'cus-project': {
      instructions: `<p>Write <code>compare_options(volume, options)</code>. Each option is <code>{"name": ..., "in_tok": ..., "out_tok": ..., "in_price": ..., "out_price": ..., "accuracy": ...}</code>, and may also have <code>"monthly_fixed"</code> and <code>"setup"</code>, which count as 0 when missing (prices in £ per million tokens; <code>setup</code> is a one-off cost spread over 12 months).</p>
        <ul>
          <li>Monthly cost = volume × (in_tok × in_price + out_tok × out_price) ÷ 1,000,000 + monthly_fixed + setup ÷ 12, rounded to whole pounds.</li>
          <li>Find the highest accuracy among all options. An option is <b>eligible</b> if its accuracy is within 0.01 of that best (difference ≤ 0.01 + 1e-9).</li>
          <li>Return <code>{"rows": ..., "pick": ...}</code>: <code>rows</code> is <code>[{"name": ..., "monthly": ..., "eligible": ...}]</code> in input order; <code>pick</code> is the name of the cheapest eligible option (first one on ties).</li>
        </ul>`,
      hint: "Compute the best accuracy first, then each row, then the cheapest eligible one. min(rows, key=...) returns the first row on ties.",
      starter: py`
def compare_options(volume, options):
    pass
`,
      solution: py`
def monthly_cost(volume, option):
    tokens = option["in_tok"] * option["in_price"] + option["out_tok"] * option["out_price"]
    fixed = option.get("monthly_fixed", 0) + option.get("setup", 0) / 12
    return round(volume * tokens / 1_000_000 + fixed)

def compare_options(volume, options):
    best = max(option["accuracy"] for option in options)
    rows = [{
        "name": option["name"],
        "monthly": monthly_cost(volume, option),
        "eligible": best - option["accuracy"] <= 0.01 + 1e-9,
    } for option in options]
    pick = min((row for row in rows if row["eligible"]), key=lambda row: row["monthly"])
    return {"rows": rows, "pick": pick["name"]}
`,
      tests: py`
opts = [
    {"name": "big + few-shot", "in_tok": 3000, "out_tok": 150, "in_price": 3, "out_price": 15, "accuracy": 0.91},
    {"name": "big + RAG", "in_tok": 1800, "out_tok": 150, "in_price": 3, "out_price": 15, "accuracy": 0.9},
    {"name": "tuned small", "in_tok": 400, "out_tok": 150, "in_price": 0.6, "out_price": 2.4, "monthly_fixed": 900, "setup": 6000, "accuracy": 0.905},
    {"name": "small + prompt", "in_tok": 3000, "out_tok": 150, "in_price": 0.25, "out_price": 1.25, "accuracy": 0.82},
]
@test("high volume picks the tuned model")
def _():
    assert_equal(compare_options(1000000, opts), {"rows": [
        {"name": "big + few-shot", "monthly": 11250, "eligible": True},
        {"name": "big + RAG", "monthly": 7650, "eligible": True},
        {"name": "tuned small", "monthly": 2000, "eligible": True},
        {"name": "small + prompt", "monthly": 938, "eligible": False}], "pick": "tuned small"})
@test("low volume picks RAG")
def _(): assert_equal(compare_options(50000, opts)["pick"], "big + RAG")
@test("cheap but inaccurate never wins")
def _(): assert_equal(compare_options(10000000, opts)["rows"][3]["eligible"], False)
`
    }
  }
});
