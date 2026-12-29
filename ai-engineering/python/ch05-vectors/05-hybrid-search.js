/* Python version of lessons/ch05-vectors/05-hybrid-search.js: the code, and the words that differ. */
window.PY_LESSON('hybrid-search', {
  examples: [
    py`
for q in ["I want my money back", "VAT invoice", "express delivery cost"]:
    print(q)
    print("  keyword:", [(r["id"], r["score"]) for r in AI.bm25(AI.docs, q)[:3]] or "(nothing)")
    print("  vector :", [(r["id"], r["score"]) for r in AI.vector_search(AI.docs, q, 3)])
`
  ],
  tasks: {
    'hs-fuse': {
      instructions: `<p>Write <code>rrf(lists, k=60)</code>. <code>lists</code> is a list of ranked id lists (best first). Return <code>[{"id": ..., "score": ...}]</code> for every id that appears in any list, where score is the sum of <code>1 / (k + rank)</code> over the lists it appears in (rank starts at 1), rounded to 5 decimals. Sort highest first; ties by id.</p>`,
      hint: "enumerate(list, start=1) gives the rank. Build a dict of id → total, then sort.",
      starter: py`
def rrf(lists, k=60):
    pass
`,
      solution: py`
from collections import defaultdict

def rrf(lists, k=60):
    total = defaultdict(float)
    for ranked in lists:
        for rank, doc_id in enumerate(ranked, start=1):
            total[doc_id] += 1 / (k + rank)
    scored = [{"id": doc_id, "score": round(score, 5)} for doc_id, score in total.items()]
    return sorted(scored, key=lambda r: (-r["score"], r["id"]))
`,
      demo: py`
q = "can I get a refund on express delivery"
keyword = [r["id"] for r in AI.bm25(AI.docs, q)]
vector = [r["id"] for r in AI.vector_search(AI.docs, q, 10)]
print(rrf([keyword, vector]))
`,
      tests: py`
@test("one list keeps its order")
def _(): assert_equal(rrf([["a", "b"]]), [{"id": "a", "score": 0.01639}, {"id": "b", "score": 0.01613}])
@test("found by both beats found by one")
def _(): assert_equal(rrf([["a", "b", "c"], ["c", "d"]])[0]["id"], "c")
@test("sums both ranks")
def _(): assert_equal({r["id"]: r["score"] for r in rrf([["x", "y"], ["z", "y"]])}["y"], 0.03226)
@test("custom k")
def _(): assert_equal(rrf([["a"]], k=0)[0]["score"], 1)
@test("ties broken by id")
def _(): assert_equal([r["id"] for r in rrf([["b"], ["a"]])], ["a", "b"])
@test("includes every id")
def _(): assert_equal(len(rrf([["a", "b"], ["c"]])), 3)
`
    },
    'hs-project': {
      instructions: `<p>Write <code>hybrid_search(docs, query, k=3, candidates=10, rerank=None)</code>:</p>
        <ol>
          <li>Get up to <code>candidates</code> ids from <code>AI.bm25(docs, query)</code> and <code>candidates</code> ids from <code>AI.vector_search(docs, query, candidates)</code>.</li>
          <li>Fuse them with reciprocal rank fusion (k = 60), ties by id.</li>
          <li>If a <code>rerank(query, doc)</code> function is given, score the fused pool with it (pass the whole doc) and sort by that score, highest first, ties keeping the fused order.</li>
          <li>Return the top <code>k</code> as a list of ids.</li>
        </ol>`,
      hint: "Two lists of ids, an RRF total per id, sort; then optionally rerank the pool.",
      starter: py`
def hybrid_search(docs, query, k=3, candidates=10, rerank=None):
    pass
`,
      solution: py`
from collections import defaultdict

def hybrid_search(docs, query, k=3, candidates=10, rerank=None):
    lists = [AI.bm25(docs, query)[:candidates], AI.vector_search(docs, query, candidates)]
    total = defaultdict(float)
    for ranked in lists:
        for rank, hit in enumerate(ranked, start=1):
            total[hit["id"]] += 1 / (60 + rank)
    pool = sorted(total, key=lambda doc_id: (-total[doc_id], doc_id))
    if rerank:
        by_id = {d["id"]: d for d in docs}
        pool = sorted(pool, key=lambda doc_id: rerank(query, by_id[doc_id]), reverse=True)   # ties keep the fused order
    return pool[:k]
`,
      demo: py`
print(hybrid_search(AI.docs, "VAT invoice for my order"))
print(hybrid_search(AI.docs, "I want my money back"))
`,
      tests: py`
@test("an exact term comes first")
def _(): assert_equal(hybrid_search(AI.docs, "VAT invoice for my order")[0], "PAY-03")
@test("a paraphrase still finds refunds")
def _(): assert_true({"RET-04", "RET-01"} & set(hybrid_search(AI.docs, "I want my money back")), "missed refunds")
@test("returns k ids")
def _(): assert_equal(len(hybrid_search(AI.docs, "sofa", k=5)), 5)
@test("the reranker decides the order")
def _(): assert_equal(hybrid_search(AI.docs, "refund", k=2, rerank=lambda q, d: 10 if d["id"] == "PAY-02" else 0)[0], "PAY-02")
@test("the reranker receives whole documents")
def _(): seen = []; hybrid_search(AI.docs, "refund", rerank=lambda q, d: seen.append(d) or 0); assert_true(seen and seen[0]["title"] and seen[0]["text"], "expected a whole doc")
@test("candidates limits the pool")
def _(): seen = []; hybrid_search(AI.docs, "refund delivery sofa", candidates=2, rerank=lambda q, d: seen.append(d) or 0); assert_true(1 <= len(seen) <= 4, f"scored {len(seen)}")
`
    }
  }
});
