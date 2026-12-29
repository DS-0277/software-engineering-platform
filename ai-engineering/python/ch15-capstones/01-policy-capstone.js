/* Python version of lessons/ch15-capstones/01-policy-capstone.js: the code, and the words that differ. */
window.PY_LESSON('policy-capstone', {
  text: [
    ["<code>null</code>", "<code>None</code>"]
  ],
  examples: [
    py`
ARTICLES = {doc["id"]: doc for doc in AI.docs}

def answer_policy(question, region):
    hits = [h for h in AI.vector_search(AI.docs, question, 5) if h["score"] >= 0.5]
    docs = [ARTICLES[h["id"]] for h in hits]
    docs = [d for d in docs if d["region"] in ("all", region)]
    if not docs:
        return {"status": "abstained", "answer": "I could not find that in our help centre. I can pass you to a person.", "citations": []}
    first = docs[0]
    return {"status": "answered", "answer": f"{first['text']} [{first['id']}]", "citations": [d["id"] for d in docs[:2]]}

print(answer_policy("How many days do I have to return in Ireland?", "ie"))
print(answer_policy("What are your store opening hours?", "uk"))
`
  ],
  tasks: {
    'pol-answer': {
      instructions: `<p>Write <code>answer_policy(question, region, bar = 0.5)</code>:</p>
          <ol>
            <li>Take <code>AI.vector_search(AI.docs, question, 5)</code> and keep hits with <code>score >= bar</code>.</li>
            <li>Look up each article in <code>AI.docs</code>; keep those whose <code>region</code> is <code>"all"</code> or the given region.</li>
            <li>If none are left, return <code>{"status": "abstained", "citations": []}</code>.</li>
            <li>Otherwise return <code>{"status": "answered", "answer": ..., "citations": ...}</code>, where <code>answer</code> is the first article's text followed by <code>" [ID]"</code>, and <code>citations</code> are the ids of the first two articles.</li>
          </ol>`,
      hint: "Three small steps, one list comprehension each; then check whether anything is left.",
      starter: py`
def answer_policy(question, region, bar=0.5):
    pass
`,
      solution: py`
ARTICLES = {doc["id"]: doc for doc in AI.docs}

def answer_policy(question, region, bar=0.5):
    hits = [h for h in AI.vector_search(AI.docs, question, 5) if h["score"] >= bar]
    docs = [ARTICLES[h["id"]] for h in hits]
    docs = [d for d in docs if d["region"] in ("all", region)]
    if not docs:
        return {"status": "abstained", "citations": []}
    first = docs[0]
    return {
        "status": "answered",
        "answer": f"{first['text']} [{first['id']}]",
        "citations": [d["id"] for d in docs[:2]],
    }
`,
      tests: py`
@test("Irish return window comes first")
def _(): assert_equal(answer_policy("How many days do I have to return in Ireland?", "ie")["citations"][0], "RET-05")
@test("UK customers never see the Irish article")
def _(): assert_true("RET-05" not in answer_policy("How many days do I have to return in Ireland?", "uk")["citations"], "A UK answer cites RET-05.")
@test("answer quotes and cites")
def _(): assert_equal(answer_policy("How do I clean my linen cover?", "uk")["answer"], next(d["text"] for d in AI.docs if d["id"] == "PRD-02") + " [PRD-02]")
@test("out of scope abstains")
def _(): assert_equal(answer_policy("What are your store opening hours?", "uk"), {"status": "abstained", "citations": []})
@test("bar is respected")
def _(): assert_equal(answer_policy("Can I get my money back?", "uk", 0.99)["status"], "abstained")
`
    },
    'pol-project': {
      instructions: `<p>Write <code>run_eval(answer_fn, golden)</code>. Each golden case is <code>{"q": ..., "region": ..., "expected": ...}</code>, where <code>expected</code> is an article id or <code>None</code> (should abstain). <code>answer_fn(q, region)</code> returns <code>{"status": ..., "citations": ...}</code>.</p>
        <p>Return <code>{"hit_rate": ..., "abstain_accuracy": ..., "false_abstentions": ..., "failures": ...}</code>:</p>
        <ul>
          <li><code>hit_rate</code>: among cases with an expected id, the share that were answered and include the expected id in <code>citations</code>, rounded to 2 decimals.</li>
          <li><code>abstain_accuracy</code>: among cases expecting <code>None</code>, the share with <code>status "abstained"</code>, rounded to 2 decimals.</li>
          <li><code>false_abstentions</code>: how many cases with an expected id abstained.</li>
          <li><code>failures</code>: the questions of every failing case, in order.</li>
        </ul>
        <p>If a group is empty, its rate is <code>None</code>.</p>`,
      hint: "Count the two groups separately; a case fails if it is not a hit (answerable) or not an abstention (out of scope).",
      starter: py`
def run_eval(answer_fn, golden):
    pass
`,
      solution: py`
def run_eval(answer_fn, golden):
    hits = answerable = abstain_ok = out_of_scope = false_abstentions = 0
    failures = []
    for case in golden:
        result = answer_fn(case["q"], case["region"])
        abstained = result["status"] == "abstained"
        if case["expected"] is None:
            out_of_scope += 1
            abstain_ok += abstained
            passed = abstained
        else:
            answerable += 1
            false_abstentions += abstained
            passed = not abstained and case["expected"] in result["citations"]
            hits += passed
        if not passed:
            failures.append(case["q"])
    return {
        "hit_rate": round(hits / answerable, 2) if answerable else None,
        "abstain_accuracy": round(abstain_ok / out_of_scope, 2) if out_of_scope else None,
        "false_abstentions": false_abstentions,
        "failures": failures,
    }
`,
      tests: py`
def fake(table): return lambda q, region: table.get(q, {"status": "abstained", "citations": []})
def says(*ids): return {"status": "answered", "citations": list(ids)}
golden = [
    {"q": "clean linen", "region": "uk", "expected": "PRD-02"},
    {"q": "return ireland", "region": "ie", "expected": "RET-05"},
    {"q": "charged twice", "region": "uk", "expected": "PAY-02"},
    {"q": "gift wrap", "region": "uk", "expected": None},
    {"q": "opening hours", "region": "ie", "expected": None},
]
@test("mixed results")
def _(): assert_equal(run_eval(fake({"clean linen": says("PRD-02", "PRD-03"), "return ireland": says("RET-05"), "charged twice": says("PAY-01", "PAY-03"), "opening hours": says("RET-02")}), golden), {"hit_rate": 0.67, "abstain_accuracy": 0.5, "false_abstentions": 0, "failures": ["charged twice", "opening hours"]})
@test("refuses everything")
def _(): assert_equal(run_eval(fake({}), golden), {"hit_rate": 0, "abstain_accuracy": 1, "false_abstentions": 3, "failures": ["clean linen", "return ireland", "charged twice"]})
@test("empty groups are None")
def _(): assert_equal(run_eval(fake({}), [{"q": "x", "region": "uk", "expected": None}]), {"hit_rate": None, "abstain_accuracy": 1, "false_abstentions": 0, "failures": []})
@test("works with the real assistant")
def _():
    def answer(q, region):
        region_of = {d["id"]: d["region"] for d in AI.docs}
        ids = [h["id"] for h in AI.vector_search(AI.docs, q, 5) if h["score"] >= 0.5 and region_of[h["id"]] in ("all", region)]
        return says(*ids[:2]) if ids else {"status": "abstained", "citations": []}
    assert_equal(run_eval(answer, [{"q": "How do I clean my linen cover?", "region": "uk", "expected": "PRD-02"}, {"q": "Do you sell gift wrapping?", "region": "uk", "expected": None}])["failures"], [])
`
    }
  }
});
