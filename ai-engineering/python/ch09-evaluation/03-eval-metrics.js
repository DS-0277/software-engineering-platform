/* Python version of lessons/ch09-evaluation/03-eval-metrics.js: the code, and the words that differ. */
window.PY_LESSON('eval-metrics', {
  examples: [
    py`
labels = ["urgent", "normal", "urgent", "normal", "urgent", "normal", "normal", "urgent"]
preds  = ["urgent", "urgent", "normal", "normal", "urgent", "normal", "normal", "urgent"]

pairs = list(zip(preds, labels))
tp = pairs.count(("urgent", "urgent"))
fp = pairs.count(("urgent", "normal"))
fn = pairs.count(("normal", "urgent"))

precision = tp / (tp + fp)
recall = tp / (tp + fn)
f1 = 2 * precision * recall / (precision + recall)
print(f"tp {tp}, fp {fp}, fn {fn}")
print(f"precision {precision}, recall {recall}, F1 {f1}")
`
  ],
  tasks: {
    'mt-prf': {
      instructions: `<p>Write <code>prf(preds, labels, label)</code> for two equal-length lists of labels. Return <code>{"tp": ..., "fp": ..., "fn": ..., "precision": ..., "recall": ..., "f1": ...}</code> for the class <code>label</code>, with the three rates rounded to 3 decimals. When a rate would divide by zero, it is <code>0</code>; F1 is <code>0</code> when precision + recall is 0.</p>`,
      hint: "Count tp, fp and fn in one pass, then guard each division.",
      starter: py`
def prf(preds, labels, label):
    pass
`,
      solution: py`
def prf(preds, labels, label):
    pairs = [(p == label, t == label) for p, t in zip(preds, labels)]
    tp = pairs.count((True, True))
    fp = pairs.count((True, False))
    fn = pairs.count((False, True))
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0
    return {"tp": tp, "fp": fp, "fn": fn, "precision": round(precision, 3), "recall": round(recall, 3), "f1": round(f1, 3)}
`,
      demo: py`print(prf(["a", "a", "b", "b"], ["a", "b", "a", "b"], "a"))`,
      tests: py`
@test("basic")
def _(): assert_equal(prf(["a", "a", "b", "b"], ["a", "b", "a", "b"], "a"), {"tp": 1, "fp": 1, "fn": 1, "precision": 0.5, "recall": 0.5, "f1": 0.5})
@test("uneven")
def _(): assert_equal(prf(["u", "n", "u", "u", "n"], ["u", "u", "u", "n", "n"], "u"), {"tp": 2, "fp": 1, "fn": 1, "precision": 0.667, "recall": 0.667, "f1": 0.667})
@test("never predicted")
def _(): assert_equal(prf(["n", "n"], ["u", "n"], "u"), {"tp": 0, "fp": 0, "fn": 1, "precision": 0, "recall": 0, "f1": 0})
@test("perfect")
def _(): assert_equal(prf(["x", "y"], ["x", "y"], "x")["f1"], 1)
`
    },
    'mt-project': {
      instructions: `<p>Write <code>retrieval_report(runs, k)</code>. Each run is <code>{"query": ..., "results": ..., "relevant": ...}</code>, where <code>results</code> is a ranked list of document ids and <code>relevant</code> a list of relevant ids. For each run use the top <code>k</code> results. Return, averaged over runs and rounded to 3 decimals:</p>
        <ul>
          <li><code>recall</code>: relevant ids found in the top k ÷ number of relevant ids;</li>
          <li><code>precision</code>: relevant ids in the top k ÷ k;</li>
          <li><code>hit_rate</code>: 1 if any relevant id is in the top k, else 0;</li>
          <li><code>mrr</code>: 1 ÷ rank of the first relevant id within the top k (rank starts at 1), or 0 if none.</li>
        </ul>
        <p>Also return <code>misses</code>: the queries whose top k contains no relevant id, in order.</p>`,
      hint: "Slice to k first, then count, find the first hit with next(...), and average at the end.",
      starter: py`
def retrieval_report(runs, k):
    pass
`,
      solution: py`
def retrieval_report(runs, k):
    recall = precision = hits = mrr = 0
    misses = []
    for run in runs:
        ranks = [i for i, id in enumerate(run["results"][:k], start=1) if id in run["relevant"]]
        recall += len(ranks) / len(run["relevant"])
        precision += len(ranks) / k
        if ranks:
            hits += 1
            mrr += 1 / ranks[0]
        else:
            misses.append(run["query"])
    n = len(runs)
    return {"recall": round(recall / n, 3), "precision": round(precision / n, 3),
            "hit_rate": round(hits / n, 3), "mrr": round(mrr / n, 3), "misses": misses}
`,
      demo: py`
print(retrieval_report([
    {"query": "return a mattress", "results": ["RET-03", "RET-02", "DEL-01"], "relevant": ["RET-02"]},
    {"query": "delivery to islands", "results": ["DEL-04", "DEL-01", "RET-01"], "relevant": ["DEL-04", "DEL-02"]},
], k=2))
`,
      tests: py`
RUNS = [
    {"query": "q1", "results": ["a", "b", "c"], "relevant": ["b"]},
    {"query": "q2", "results": ["d", "e", "f"], "relevant": ["d", "x"]},
    {"query": "q3", "results": ["g", "h", "i"], "relevant": ["i"]},
]
@test("k = 2")
def _(): assert_equal(retrieval_report(RUNS, 2), {"recall": 0.5, "precision": 0.333, "hit_rate": 0.667, "mrr": 0.5, "misses": ["q3"]})
@test("k = 3")
def _(): assert_equal(retrieval_report(RUNS, 3), {"recall": 0.833, "precision": 0.333, "hit_rate": 1, "mrr": 0.611, "misses": []})
@test("k = 1")
def _(): assert_equal(retrieval_report(RUNS, 1)["misses"], ["q1", "q3"])
`
    }
  }
});
