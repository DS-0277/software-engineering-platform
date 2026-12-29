/* Python version of lessons/ch09-evaluation/04-llm-judge.js: the code, and the words that differ. */
window.PY_LESSON('llm-judge', {
  examples: [
    py`
# A judge prompt for one criterion, returned as structured output.
rubric = {
    "criterion": "grounded",
    "pass": "Every factual claim in the answer is supported by the passages.",
    "fail": "Any claim is missing from, or contradicts, the passages.",
}

def judge_prompt(question, passages, answer):
    numbered = "\n".join(f"[{i}] {p}" for i, p in enumerate(passages, start=1))
    return "\n\n".join([
        f"You are grading a support answer for one criterion: {rubric['criterion']}.",
        f"PASS if: {rubric['pass']}",
        f"FAIL if: {rubric['fail']}",
        f"Question: {question}",
        f"Passages:\n{numbered}",
        f"Answer: {answer}",
        'Reply as JSON: {"reasoning": "...", "verdict": "pass" | "fail"}. Write the reasoning first.',
    ])

print(judge_prompt(
    "Can I return a mattress?",
    ["Mattresses can be returned within 100 nights if the cover is intact."],
    "Yes, within 100 nights, as long as the cover is intact.",
))
`
  ],
  tasks: {
    'jg-kappa-code': {
      instructions: `<p>Write <code>kappa(a, b)</code> for two equal-length lists of <code>"pass"</code>/<code>"fail"</code> labels.</p>
          <ul>
            <li>observed = share of positions where they agree;</li>
            <li>chance = p_a × p_b + (1 − p_a) × (1 − p_b), where p_a and p_b are each list's share of <code>"pass"</code>;</li>
            <li>kappa = (observed − chance) ÷ (1 − chance), rounded to 3 decimals. If chance is 1, return 1.</li>
          </ul>
          <p>Return <code>{"observed": ..., "chance": ..., "kappa": ...}</code>, all rounded to 3 decimals.</p>`,
      hint: "Compute the three shares first.",
      starter: py`
def kappa(a, b):
    pass
`,
      solution: py`
def kappa(a, b):
    n = len(a)
    observed = sum(x == y for x, y in zip(a, b)) / n
    p_a = a.count("pass") / n
    p_b = b.count("pass") / n
    chance = p_a * p_b + (1 - p_a) * (1 - p_b)
    k = 1 if chance == 1 else (observed - chance) / (1 - chance)
    return {"observed": round(observed, 3), "chance": round(chance, 3), "kappa": round(k, 3)}
`,
      demo: py`print(kappa(["pass", "pass", "fail", "fail"], ["pass", "fail", "fail", "fail"]))`,
      tests: py`
@test("example")
def _(): assert_equal(kappa(["pass", "pass", "fail", "fail"], ["pass", "fail", "fail", "fail"]), {"observed": 0.75, "chance": 0.5, "kappa": 0.5})
@test("high agreement by luck gives low kappa")
def _(): assert_equal(kappa(["pass"] * 9 + ["fail"], ["fail"] + ["pass"] * 9), {"observed": 0.8, "chance": 0.82, "kappa": -0.111})
@test("perfect")
def _(): assert_equal(kappa(["pass", "fail"], ["pass", "fail"])["kappa"], 1)
@test("all the same")
def _(): assert_equal(kappa(["pass", "pass"], ["pass", "pass"])["kappa"], 1)
`
    },
    'jg-project': {
      instructions: `<p>Write <code>pairwise(cases, out_a, out_b, judge)</code>. For each case, <code>out_a(c)</code> and <code>out_b(c)</code> give the two outputs. <code>judge(question, first, second)</code> returns <code>"first"</code>, <code>"second"</code> or <code>"tie"</code>.</p>
        <ul>
          <li>Ask the judge twice: once with A first, once with B first.</li>
          <li>A <b>wins</b> only if it is preferred in both orders; likewise B. Anything else is a <b>tie</b>.</li>
          <li>Count <code>inconsistent</code>: cases where the two orders named different outputs as better (one says A, the other B).</li>
        </ul>
        <p>Return <code>{"a_wins": ..., "b_wins": ..., "ties": ..., "inconsistent": ..., "b_win_rate": ...}</code>, with <code>b_win_rate</code> = b_wins ÷ cases, rounded to 3 decimals. Pass <code>c["input"]</code> as the question.</p>`,
      hint: "Translate each verdict into \"A\", \"B\" or \"tie\" before comparing the two orders.",
      starter: py`
def pairwise(cases, out_a, out_b, judge):
    pass
`,
      solution: py`
def pairwise(cases, out_a, out_b, judge):
    a_wins = b_wins = ties = inconsistent = 0
    for c in cases:
        a, b = out_a(c), out_b(c)
        picks = {
            {"first": "A", "second": "B", "tie": "tie"}[judge(c["input"], a, b)],
            {"first": "B", "second": "A", "tie": "tie"}[judge(c["input"], b, a)],
        }
        if picks == {"A"}:
            a_wins += 1
        elif picks == {"B"}:
            b_wins += 1
        else:
            ties += 1
            inconsistent += picks == {"A", "B"}
    return {"a_wins": a_wins, "b_wins": b_wins, "ties": ties, "inconsistent": inconsistent, "b_win_rate": round(b_wins / len(cases), 3)}
`,
      demo: py`
def first_biased(question, first, second):
    return "first"

print(pairwise([{"input": "q"}], lambda c: "short", lambda c: "longer answer", first_biased))
`,
      tests: py`
CASES = [{"input": 1}, {"input": 2}, {"input": 3}]
def result(a, b, t, i, r): return {"a_wins": a, "b_wins": b, "ties": t, "inconsistent": i, "b_win_rate": r}
@test("a judge that always picks first gives only ties")
def _(): assert_equal(pairwise(CASES, lambda c: "a", lambda c: "b", lambda q, x, y: "first"), result(0, 0, 3, 3, 0))
@test("a fair judge preferring longer answers")
def _():
    def longer(q, x, y): return "first" if len(x) > len(y) else "second" if len(y) > len(x) else "tie"
    assert_equal(pairwise(CASES, lambda c: "x" * c["input"], lambda c: "yy", longer), result(1, 1, 1, 0, 0.333))
@test("judge sees both orders")
def _(): seen = []; pairwise([{"input": "q"}], lambda c: "A", lambda c: "B", lambda q, x, y: seen.append(x + y) or "tie"); assert_equal(seen, ["AB", "BA"])
@test("tie in one order is a tie, not inconsistent")
def _(): said = iter(["second", "tie"]); assert_equal(pairwise([{"input": "q"}], lambda c: "A", lambda c: "B", lambda q, x, y: next(said)), result(0, 0, 1, 0, 0))
`
    }
  }
});
