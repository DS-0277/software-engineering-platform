/* Python version of lessons/ch06-rag/03-retrieval-reranking.js: the code, and the words that differ. */
window.PY_LESSON('retrieval-reranking', {
  examples: [
    py`
question = "Is the sofa frame guaranteed?"
texts = {d["id"]: d["title"] + " " + d["text"] for d in AI.docs}

# 1. Retrieve wide
candidates = AI.vector_search(AI.docs, question, 20)
print("First search:", [f"{c['id']} {c['score']:.2f}" for c in candidates[:6]])

# 2. Rerank: read the question and each passage together
words = AI.terms(question)
reranked = []
for c in candidates:
    in_passage = {p[:5] for p in AI.terms(texts[c["id"]])}
    share = sum(w[:5] in in_passage for w in words) / len(words)
    reranked.append({"id": c["id"], "score": 0.3 * c["score"] + 0.7 * share})
reranked.sort(key=lambda c: c["score"], reverse=True)
print("Reranked:", [f"{c['id']} {c['score']:.2f}" for c in reranked[:6]])

# 3. Keep the best that fit the budget
budget = 200
kept = []
for c in reranked:
    cost = AI.count_tokens(texts[c["id"]])
    if len(kept) < 3 and cost <= budget:
        kept.append(c["id"])
        budget -= cost
print("Into the prompt:", kept, "with", budget, "tokens to spare")
`
  ],
  tasks: {
    'rr-mmr': {
      instructions: `<p>Write <code>mmr(candidates, k, weight=0.7)</code>. Each candidate is <code>{"id": ..., "score": ..., "vector": ...}</code>, where <code>score</code> is its relevance. Pick <code>k</code> ids one at a time. The first pick is the highest score. Each next pick maximises <code>weight × score − (1 − weight) × max cosine(vector, chosen vectors)</code> (papers call the weight <i>lambda</i>, but that is a reserved word in Python). Break ties by the earlier position in <code>candidates</code>. Return the chosen ids in order.</p>`,
      hint: "Keep a list of what is left; each round, compute the MMR value for each and move the best into chosen. max() keeps the first of equal values.",
      starter: py`
def mmr(candidates, k, weight=0.7):
    pass
`,
      solution: py`
def mmr(candidates, k, weight=0.7):
    chosen, left = [], list(candidates)

    def value(c):
        if not chosen:
            return c["score"]
        too_similar = max(AI.cosine(c["vector"], s["vector"]) for s in chosen)
        return weight * c["score"] - (1 - weight) * too_similar

    while left and len(chosen) < k:
        best = max(left, key=value)
        left.remove(best)
        chosen.append(best)
    return [c["id"] for c in chosen]
`,
      demo: py`
c = [
    {"id": "SHP-01a", "score": 0.95, "vector": [1, 0, 0]},
    {"id": "SHP-01b", "score": 0.94, "vector": [0.99, 0.1, 0]},
    {"id": "SHP-04", "score": 0.80, "vector": [0.3, 0.95, 0]},
    {"id": "RET-03", "score": 0.70, "vector": [0.2, 0.2, 0.96]},
]
print(mmr(c, 3), mmr(c, 3, weight=1))
`,
      tests: py`
c = [
    {"id": "SHP-01a", "score": 0.95, "vector": [1, 0, 0]},
    {"id": "SHP-01b", "score": 0.94, "vector": [0.99, 0.1, 0]},
    {"id": "SHP-04", "score": 0.80, "vector": [0.3, 0.95, 0]},
    {"id": "RET-03", "score": 0.70, "vector": [0.2, 0.2, 0.96]},
]
@test("weight 1 is pure relevance")
def _(): assert_equal(mmr(c, 3, 1), ["SHP-01a", "SHP-01b", "SHP-04"])
@test("the near-copy is pushed down")
def _(): assert_equal(mmr(c, 3, 0.7), ["SHP-01a", "SHP-04", "RET-03"])
@test("first pick is the most relevant")
def _(): assert_equal(mmr(c, 1, 0.1), ["SHP-01a"])
@test("k larger than the list")
def _(): assert_equal(len(mmr(c, 10, 0.7)), 4)
@test("ties keep the earlier candidate")
def _(): assert_equal(mmr([{"id": "a", "score": 0.5, "vector": [1, 0]}, {"id": "b", "score": 0.5, "vector": [1, 0]}], 1), ["a"])
`
    },
    'rr-project': {
      instructions: `<p>Write <code>assemble_context(ranked, keep=4, budget=200, max_per_source=2)</code>. <code>ranked</code> is a list of <code>{"id": ..., "source": ..., "text": ...}</code>, already in reranked order. Walk it in order and choose a chunk only if:</p>
        <ul>
          <li>its text (trimmed, lower-cased) is not identical to a chunk already chosen,</li>
          <li>fewer than <code>max_per_source</code> chunks from its <code>source</code> are already chosen,</li>
          <li><code>AI.count_tokens(text)</code> fits in what is left of <code>budget</code> (skip it otherwise and keep going),</li>
          <li>and fewer than <code>keep</code> chunks are chosen.</li>
        </ul>
        <p>Return <code>{"ids": ..., "tokens": ..., "skipped": ...}</code>: chosen ids in order, total tokens used, and a dict mapping each skipped id to its reason: <code>"duplicate"</code>, <code>"source limit"</code>, <code>"budget"</code> or <code>"full"</code> (checked in that order).</p>`,
      hint: "One pass with a set of seen texts, a count per source, and a running token total.",
      starter: py`
def assemble_context(ranked, keep=4, budget=200, max_per_source=2):
    pass
`,
      solution: py`
from collections import Counter

def assemble_context(ranked, keep=4, budget=200, max_per_source=2):
    ids, seen, per_source, skipped = [], set(), Counter(), {}
    tokens = 0
    for c in ranked:
        key = c["text"].strip().lower()
        n = AI.count_tokens(c["text"])
        if key in seen:
            skipped[c["id"]] = "duplicate"
        elif per_source[c["source"]] >= max_per_source:
            skipped[c["id"]] = "source limit"
        elif tokens + n > budget:
            skipped[c["id"]] = "budget"
        elif len(ids) >= keep:
            skipped[c["id"]] = "full"
        else:
            ids.append(c["id"])
            seen.add(key)
            tokens += n
            per_source[c["source"]] += 1
    return {"ids": ids, "tokens": tokens, "skipped": skipped}
`,
      demo: py`
ranked = [
    {"id": "a", "source": "delivery", "text": "Standard delivery takes 3 to 5 working days."},
    {"id": "b", "source": "faq", "text": "Standard delivery takes 3 to 5 working days. "},
    {"id": "c", "source": "delivery", "text": "Large furniture is delivered by a two-person team."},
    {"id": "d", "source": "delivery", "text": "Express delivery costs 12 pounds."},
    {"id": "e", "source": "returns", "text": "Collection is free in Ireland."},
]
print(assemble_context(ranked))
`,
      tests: py`
ranked = [
    {"id": "a", "source": "delivery", "text": "Standard delivery takes 3 to 5 working days."},
    {"id": "b", "source": "faq", "text": "Standard delivery takes 3 to 5 working days. "},
    {"id": "c", "source": "delivery", "text": "Large furniture is delivered by a two-person team."},
    {"id": "d", "source": "delivery", "text": "Express delivery costs 12 pounds."},
    {"id": "e", "source": "returns", "text": "Collection is free in Ireland."},
]
@test("picks in order, skipping duplicates and the source limit")
def _(): assert_equal(assemble_context(ranked)["ids"], ["a", "c", "e"])
@test("reports skip reasons")
def _(): assert_equal(assemble_context(ranked)["skipped"], {"b": "duplicate", "d": "source limit"})
@test("counts tokens")
def _(): assert_equal(assemble_context(ranked)["tokens"], sum(AI.count_tokens(r["text"]) for r in ranked if r["id"] in "ace"))
@test("keep limits the set")
def _(): r = assemble_context(ranked, keep=1); assert_equal(r["ids"], ["a"]); assert_equal(r["skipped"]["c"], "full")
@test("budget skips big chunks but keeps trying")
def _(): r = assemble_context([{"id": "z", "source": "s", "text": "word " * 80}, ranked[4]], budget=20); assert_equal(r["ids"], ["e"]); assert_equal(r["skipped"]["z"], "budget")
`
    }
  }
});
