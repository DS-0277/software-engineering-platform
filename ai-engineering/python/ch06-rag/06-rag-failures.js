/* Python version of lessons/ch06-rag/06-rag-failures.js: the code, and the words that differ. */
window.PY_LESSON('rag-failures', {
  examples: [
    py`
keep = 2
texts = {d["id"]: d["text"] for d in AI.docs}

def diagnose(question, expected):
    candidates = [h["id"] for h in AI.vector_search(AI.docs, question, 8)]
    in_prompt = candidates[:keep]
    system = "\n".join(f"[{i}] {texts[i]}" for i in in_prompt)
    reply = AI.chat(system=system, messages=[{"role": "user", "content": question}])
    if expected not in texts:
        verdict = "CONTENT: no such article"
    elif expected not in candidates:
        verdict = "RETRIEVAL: not among the candidates"
    elif expected not in in_prompt:
        verdict = f"RANKING: found in place {candidates.index(expected) + 1}, but cut"
    elif f"[{expected}]" not in reply["text"]:
        verdict = "GENERATION: in the prompt, not used"
    else:
        verdict = "fine"
    print(f"{question}\n   wanted {expected}, prompt had {in_prompt}\n   {verdict}")

diagnose("How do I wash a linen cover?", "PRD-02")
diagnose("I was charged twice", "PAY-02")
diagnose("Is gift wrapping available?", "GFT-01")
`
  ],
  tasks: {
    'rf-metrics': {
      instructions: `<p>Write <code>score_retrieval(cases, k)</code>. Each case is <code>{"expected": ..., "retrieved": ...}</code>: the right id (or <code>None</code> for an unanswerable question) and the ranked ids returned. Ignore cases with <code>expected</code> set to <code>None</code>. Return <code>{"recall": ..., "mrr": ..., "n": ...}</code>:</p>
          <ul>
            <li><code>recall</code>: share of cases whose expected id is in the first <code>k</code> retrieved,</li>
            <li><code>mrr</code>: average of <code>1 / rank</code> of the expected id within the first <code>k</code> (0 if absent),</li>
            <li><code>n</code>: the number of answerable cases.</li>
          </ul>
          <p>Round <code>recall</code> and <code>mrr</code> to 3 decimals. With no answerable cases, return zeros.</p>`,
      hint: "The index of the expected id within the first k, plus one, is the rank. Check with \"in\" first, because .index() raises an error when the id is absent.",
      starter: py`
def score_retrieval(cases, k):
    pass
`,
      solution: py`
def score_retrieval(cases, k):
    answerable = [c for c in cases if c["expected"] is not None]
    n = len(answerable)
    if not n:
        return {"recall": 0, "mrr": 0, "n": 0}
    ranks = []
    for c in answerable:
        top = c["retrieved"][:k]
        if c["expected"] in top:
            ranks.append(top.index(c["expected"]) + 1)
    return {"recall": round(len(ranks) / n, 3), "mrr": round(sum(1 / r for r in ranks) / n, 3), "n": n}
`,
      demo: py`
golden = [
    ("Can I return a mattress?", "RET-02"),
    ("How do I wash a linen cover?", "PRD-02"),
    ("I was charged twice", "PAY-02"),
    ("Who won the football?", None),
]
cases = [{"expected": right, "retrieved": [r["id"] for r in AI.vector_search(AI.docs, q, 5)]} for q, right in golden]
print(score_retrieval(cases, 3))
`,
      tests: py`
cases = [
    {"expected": "A", "retrieved": ["A", "B", "C"]},
    {"expected": "B", "retrieved": ["A", "B", "C"]},
    {"expected": "C", "retrieved": ["X", "Y", "Z", "C"]},
    {"expected": None, "retrieved": ["A"]},
]
@test("recall@3")
def _(): assert_equal(score_retrieval(cases, 3)["recall"], 0.667)
@test("mrr@3")
def _(): assert_equal(score_retrieval(cases, 3)["mrr"], 0.5)
@test("unanswerable cases are ignored")
def _(): assert_equal(score_retrieval(cases, 3)["n"], 3)
@test("larger k finds more")
def _(): assert_equal(score_retrieval(cases, 4), {"recall": 1, "mrr": 0.583, "n": 3})
@test("no answerable cases")
def _(): assert_equal(score_retrieval([{"expected": None, "retrieved": []}], 5), {"recall": 0, "mrr": 0, "n": 0})
`
    },
    'rf-project': {
      instructions: `<p>Write <code>diagnose(trace)</code> for a trace shaped like:</p>
<pre class="w-code">{"expected": "RET-05",               # the passage that answers it
 "corpus": ["RET-01", "RET-05", ...],  # ids in the index
 "candidates": ["RET-01", ...],        # retrieved, before selection
 "context": ["RET-01", ...],           # ids that reached the prompt
 "cited": ["RET-01"]}                  # ids the answer cited</pre>
<p>Return the <b>first</b> failing stage, checking in this order:</p>
<ol>
  <li><code>"content"</code>: expected is not in the corpus,</li>
  <li><code>"retrieval"</code>: not in the candidates,</li>
  <li><code>"ranking"</code>: not in the context,</li>
  <li><code>"citation"</code>: any cited id is not in the context,</li>
  <li><code>"generation"</code>: expected is not cited,</li>
  <li>otherwise <code>"ok"</code>.</li>
</ol>
<p>Then write <code>summarise(traces)</code> returning a dict that counts each result, e.g. <code>{"ok": 3, "retrieval": 2}</code>, with keys only for results that occurred.</p>`,
      hint: "A chain of if statements in stage order. collections.Counter can do the counting; turn it into a plain dict with dict(...).",
      starter: py`
def diagnose(trace):
    pass

def summarise(traces):
    pass
`,
      solution: py`
from collections import Counter

def diagnose(trace):
    expected, context, cited = trace["expected"], trace["context"], trace["cited"]
    if expected not in trace["corpus"]:
        return "content"
    if expected not in trace["candidates"]:
        return "retrieval"
    if expected not in context:
        return "ranking"
    if any(i not in context for i in cited):
        return "citation"
    if expected not in cited:
        return "generation"
    return "ok"

def summarise(traces):
    return dict(Counter(diagnose(t) for t in traces))
`,
      demo: py`print(diagnose({"expected": "RET-05", "corpus": ["RET-01", "RET-05"], "candidates": ["RET-01", "RET-05"], "context": ["RET-01"], "cited": ["RET-01"]}))`,
      tests: py`
base = {"expected": "B", "corpus": ["A", "B", "C"], "candidates": ["A", "B"], "context": ["A", "B"], "cited": ["B"]}
@test("ok")
def _(): assert_equal(diagnose(base), "ok")
@test("content")
def _(): assert_equal(diagnose({**base, "corpus": ["A", "C"]}), "content")
@test("retrieval")
def _(): assert_equal(diagnose({**base, "candidates": ["A", "C"]}), "retrieval")
@test("ranking")
def _(): assert_equal(diagnose({**base, "context": ["A"], "cited": ["A"]}), "ranking")
@test("citation beats generation")
def _(): assert_equal(diagnose({**base, "cited": ["Z"]}), "citation")
@test("generation")
def _(): assert_equal(diagnose({**base, "cited": ["A"]}), "generation")
@test("summarise counts")
def _(): assert_equal(summarise([base, base, {**base, "candidates": []}, {**base, "cited": []}]), {"ok": 2, "retrieval": 1, "generation": 1})
`
    }
  }
});
