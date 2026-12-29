/* Python version of lessons/ch05-vectors/02-similarity-measures.js: the code, and the words that differ. */
window.PY_LESSON('similarity-measures', {
  text: [
    ["results = docs\n  .map(d =&gt; ({ id: d.id, score: cosine(query, d.vector) }))\n  .sort((a, b) =&gt; b.score - a.score)\n  .slice(0, k)", "results = [{\"id\": d[\"id\"], \"score\": cosine(query, d[\"vector\"])} for d in docs]\nresults.sort(key=lambda r: r[\"score\"], reverse=True)\nresults = results[:k]"]
  ],
  examples: [
    py`
import math

q = AI.embed_text("my sofa arrived broken")
for doc_id in ["WAR-02", "WAR-01", "SHP-01"]:
    d = next(d for d in AI.docs if d["id"] == doc_id)
    v = AI.embed_text(d["title"] + " " + d["text"])
    print(f"{doc_id}  dot {AI.dot(q, v):.3f}  cosine {AI.cosine(q, v):.3f}  distance {math.dist(q, v):.3f}")
`
  ],
  tasks: {
    'sm-topk': {
      instructions: `<p>Write <code>top_k(items, query_vector, k)</code>. <code>items</code> is a list of <code>{"id": ..., "vector": ...}</code>. Return the best <code>k</code> as <code>{"id": ..., "score": ...}</code>, where score is the cosine similarity rounded to 3 decimals, highest first, and ties broken by id (alphabetical).</p>
          <p>Then write <code>recall_at_k(results, golden, k)</code>: <code>results</code> maps each question to its ranked list of ids, <code>golden</code> maps each question to its right id. Return the share of questions (0 to 1) whose right id is in the first <code>k</code>.</p>`,
      hint: "Sort with key=lambda r: (-r[\"score\"], r[\"id\"]): the minus puts the highest score first, and the id breaks ties.",
      starter: py`
def top_k(items, query_vector, k):
    pass

def recall_at_k(results, golden, k):
    pass
`,
      solution: py`
def top_k(items, query_vector, k):
    scored = [{"id": it["id"], "score": round(AI.cosine(query_vector, it["vector"]), 3)} for it in items]
    return sorted(scored, key=lambda r: (-r["score"], r["id"]))[:k]

def recall_at_k(results, golden, k):
    if not golden:
        return 0
    found = sum(right in results.get(q, [])[:k] for q, right in golden.items())
    return found / len(golden)
`,
      demo: py`
items = [{"id": d["id"], "vector": AI.embed_text(d["title"] + " " + d["text"])} for d in AI.docs]
print(top_k(items, AI.embed_text("how do I clean my oak table"), 3))
`,
      tests: py`
ITEMS = [{"id": d["id"], "vector": AI.embed_text(d["title"] + " " + d["text"])} for d in AI.docs]
@test("finds the oak care article first")
def _(): assert_equal(top_k(ITEMS, AI.embed_text("how do I clean my oak table"), 3)[0]["id"], "PRD-03")
@test("returns k results with rounded scores")
def _(): r = top_k(ITEMS, AI.embed_text("refund"), 4); assert_equal(len(r), 4); assert_true(all(round(x["score"], 3) == x["score"] for x in r), "round to 3 decimals")
@test("highest first")
def _(): s = [x["score"] for x in top_k(ITEMS, AI.embed_text("parcel tracking"), 5)]; assert_equal(s, sorted(s, reverse=True)); assert_equal(len(s), 5)
@test("ties broken by id")
def _(): assert_equal([x["id"] for x in top_k([{"id": "b", "vector": [1, 0]}, {"id": "a", "vector": [2, 0]}, {"id": "c", "vector": [0, 1]}], [1, 0], 2)], ["a", "b"])
@test("recall@k")
def _(): assert_equal(recall_at_k({"q1": ["A", "B"], "q2": ["C", "D"], "q3": ["E", "F"], "q4": ["G"]}, {"q1": "A", "q2": "D", "q3": "X", "q4": "G"}, 2), 0.75)
@test("recall@1 is stricter")
def _(): assert_equal(recall_at_k({"q1": ["A", "B"], "q2": ["C", "D"]}, {"q1": "A", "q2": "D"}, 1), 0.5)
`
    },
    'sm-project': {
      instructions: `<p>Write <code>semantic_search(docs, query, k=3, min_score=0.5)</code> over documents shaped like <code>AI.docs</code>. Embed each document as <code>AI.embed_text(title + " " + text)</code> and the query with <code>AI.embed_text(query)</code>. Score with cosine (rounded to 3 decimals), sort highest first (ties by id), keep the top <code>k</code>, then drop any below <code>min_score</code>.</p>
        <p>Return <code>{"results": [{"id": ..., "title": ..., "score": ...}], "status": ...}</code>, where <code>status</code> is <code>"ok"</code> when at least one result is left, or <code>"no-match"</code> when none are.</p>`,
      hint: "Build the scored list, sort it, slice it, then keep the ones at or above min_score.",
      starter: py`
def semantic_search(docs, query, k=3, min_score=0.5):
    pass
`,
      solution: py`
def semantic_search(docs, query, k=3, min_score=0.5):
    q = AI.embed_text(query)
    scored = [{"id": d["id"], "title": d["title"], "score": round(AI.cosine(q, AI.embed_text(d["title"] + " " + d["text"])), 3)} for d in docs]
    best = sorted(scored, key=lambda r: (-r["score"], r["id"]))[:k]
    results = [r for r in best if r["score"] >= min_score]
    return {"results": results, "status": "ok" if results else "no-match"}
`,
      demo: py`
print(semantic_search(AI.docs, "I forgot my password"))
print(semantic_search(AI.docs, "what is the capital of France"))
`,
      tests: py`
@test("finds the password article")
def _(): r = semantic_search(AI.docs, "I forgot my password"); assert_equal(r["status"], "ok"); assert_equal(r["results"][0]["id"], "ACC-01"); assert_equal(r["results"][0]["title"], "Resetting your password")
@test("paraphrase without shared words still matches")
def _(): ids = [r["id"] for r in semantic_search(AI.docs, "I want my money back", k=3)["results"]]; assert_true({"RET-04", "RET-01"} & set(ids), f"got {ids}")
@test("an unrelated question is no-match")
def _(): assert_equal(semantic_search(AI.docs, "what is the capital of France"), {"results": [], "status": "no-match"})
@test("respects k")
def _(): assert_equal(len(semantic_search(AI.docs, "refund", k=2, min_score=0)["results"]), 2)
@test("drops results under min_score")
def _(): r = semantic_search(AI.docs, "clean a stain on the table", k=5, min_score=0.9)["results"]; assert_true(all(x["score"] >= 0.9 for x in r), "below floor"); assert_true(1 <= len(r) < 5, "expected some cut")
`
    }
  }
});
