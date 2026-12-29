/* Python version of lessons/ch04-prompting/05-context-engineering.js: the code, and the words that differ. */
window.PY_LESSON('context-engineering', {
  tasks: {
    'ce-pack': {
      instructions: `<p>Write <code>pack_documents(docs, budget)</code>. <code>docs</code> is a list of <code>{"id": ..., "text": ..., "score": ...}</code>. Choose documents in order of <b>highest score first</b> (ties keep the original order), adding each one only if its tokens fit in what is left of the budget (skip ones that do not fit and keep trying smaller ones). Count tokens with <code>AI.count_tokens(text) + 10</code> (10 for the tags). Return <code>{"ids": ..., "used": ...}</code>: the chosen ids in the order chosen, and the total tokens used.</p>`,
      hint: "Sort by score with sorted (it keeps the order of ties), then a greedy loop that adds what fits.",
      starter: py`
def pack_documents(docs, budget):
    pass
`,
      solution: py`
def pack_documents(docs, budget):
    ids, used = [], 0
    for d in sorted(docs, key=lambda d: d["score"], reverse=True):
        tokens = AI.count_tokens(d["text"]) + 10
        if used + tokens <= budget:
            ids.append(d["id"])
            used += tokens
    return {"ids": ids, "used": used}
`,
      demo: py`
docs = [
    {"id": "RET-01", "text": "Unworn items can be returned within 30 days for a full refund.", "score": 0.92},
    {"id": "RET-02", "text": "Sale items can be exchanged but not refunded. Gift cards cannot be returned. Custom furniture made to order cannot be returned unless it arrives damaged or faulty, in which case contact us within 48 hours with photos.", "score": 0.71},
    {"id": "SHP-01", "text": "Standard delivery takes 3 to 5 working days.", "score": 0.40},
]
print(pack_documents(docs, 60))
`,
      tests: py`
DOCS = [{"id": "RET-01", "text": "Unworn items can be returned within 30 days for a full refund.", "score": 0.92}, {"id": "RET-02", "text": "Sale items can be exchanged but not refunded. Gift cards cannot be returned. Custom furniture made to order cannot be returned unless it arrives damaged or faulty, in which case contact us within 48 hours with photos.", "score": 0.71}, {"id": "SHP-01", "text": "Standard delivery takes 3 to 5 working days.", "score": 0.40}]
T = [AI.count_tokens(d["text"]) + 10 for d in DOCS]
@test("everything fits with a big budget")
def _(): assert_equal(pack_documents(DOCS, 10000), {"ids": ["RET-01", "RET-02", "SHP-01"], "used": sum(T)})
@test("skips a document that does not fit and keeps going")
def _(): assert_equal(pack_documents(DOCS, T[0] + T[2])["ids"], ["RET-01", "SHP-01"])
@test("highest score first")
def _(): assert_equal(pack_documents([DOCS[2], DOCS[0]], 10000)["ids"], ["RET-01", "SHP-01"])
@test("nothing fits")
def _(): assert_equal(pack_documents(DOCS, 5), {"ids": [], "used": 0})
@test("never goes over the budget")
def _():
    for b in [20, 40, 60, 80, 100]: assert_true(pack_documents(DOCS, b)["used"] <= b, f"over budget at {b}")
`
    },
    'ce-project': {
      instructions: `<p>Write <code>assemble(system, examples, facts, docs, history, message, budgets)</code>. Token counts use <code>AI.count_tokens(text)</code>. <code>budgets</code> is <code>{"docs": ..., "history": ...}</code>.</p>
<ol>
  <li><b>Docs</b>: sort by score (highest first), keep adding while the running total of their tokens stays within <code>budgets["docs"]</code> (skip ones that do not fit). Join kept ones as <code>&lt;document id="ID"&gt;TEXT&lt;/document&gt;</code> lines (joined with <code>"\\n"</code>).</li>
  <li><b>History</b>: keep the <b>most recent</b> messages whose total tokens (of <code>content</code>) fit in <code>budgets["history"]</code>; stop at the first older message that does not fit. Keep them in original order.</li>
  <li>Build the system text as: <code>system</code>, then <code>"Examples:\\n" + "\\n".join(examples)</code>, then <code>"Facts: " + "; ".join(facts)</code>, then the documents, joined with <code>"\\n\\n"</code>. Leave out empty parts (no examples, no facts, no docs).</li>
  <li>Return <code>{"system": ..., "messages": [*kept_history, {"role": "user", "content": message}], "report": ...}</code> where <code>report</code> is <code>{"docs": ..., "dropped_docs": ..., "history": ..., "dropped_history": ...}</code>: how many of each were kept and dropped.</li>
</ol>`,
      hint: "Three small steps: pick docs (greedy by score), pick history (walk backwards), then join the parts that are not empty.",
      starter: py`
def assemble(system, examples, facts, docs, history, message, budgets):
    pass
`,
      solution: py`
def assemble(system, examples, facts, docs, history, message, budgets):
    kept_docs, room = [], budgets["docs"]
    for d in sorted(docs, key=lambda d: d["score"], reverse=True):
        tokens = AI.count_tokens(d["text"])
        if tokens <= room:
            kept_docs.append(d)
            room -= tokens

    kept_history, room = [], budgets["history"]
    for m in reversed(history):
        tokens = AI.count_tokens(m["content"])
        if tokens > room:
            break
        kept_history.insert(0, m)
        room -= tokens

    parts = [system]
    if examples:
        parts.append("Examples:\n" + "\n".join(examples))
    if facts:
        parts.append("Facts: " + "; ".join(facts))
    if kept_docs:
        parts.append("\n".join(f'<document id="{d["id"]}">{d["text"]}</document>' for d in kept_docs))

    return {
        "system": "\n\n".join(parts),
        "messages": [*kept_history, {"role": "user", "content": message}],
        "report": {"docs": len(kept_docs), "dropped_docs": len(docs) - len(kept_docs),
                   "history": len(kept_history), "dropped_history": len(history) - len(kept_history)},
    }
`,
      demo: py`
context = assemble(
    system="You are the Oak & Linen assistant.",
    examples=["Q: Delivery time? A: 3 to 5 working days [SHP-01]."],
    facts=["Customer: Ana", "Plan: Plus member"],
    docs=[
        {"id": "RET-01", "text": "Unworn items can be returned within 30 days.", "score": 0.9},
        {"id": "SHP-01", "text": "Standard delivery takes 3 to 5 working days.", "score": 0.3},
    ],
    history=[
        {"role": "user", "content": "Hi, I bought a lamp last week."},
        {"role": "assistant", "content": "Thanks! How can I help with your lamp?"},
    ],
    message="Can I return it?",
    budgets={"docs": 15, "history": 100},
)
if context:
    print(context["system"])
    print(context["report"])
`,
      tests: py`
D1 = {"id": "RET-01", "text": "Unworn items can be returned within 30 days.", "score": 0.9}
D2 = {"id": "SHP-01", "text": "Standard delivery takes 3 to 5 working days.", "score": 0.3}
H = [{"role": "user", "content": "Hi, I bought a lamp last week."}, {"role": "assistant", "content": "Thanks! How can I help with your lamp?"}, {"role": "user", "content": "It flickers."}]
def T(text): return AI.count_tokens(text)
def go(docs_budget, history_budget, **changes):
    return assemble(**{**dict(system="S", examples=["E1"], facts=["F1", "F2"], docs=[D2, D1], history=H, message="Return?"), **changes}, budgets={"docs": docs_budget, "history": history_budget})
@test("builds the system text in order")
def _(): assert_equal(go(1000, 1000)["system"], f'S\n\nExamples:\nE1\n\nFacts: F1; F2\n\n<document id="RET-01">{D1["text"]}</document>\n<document id="SHP-01">{D2["text"]}</document>')
@test("leaves out empty parts")
def _(): assert_equal(go(1000, 1000, examples=[], facts=[], docs=[])["system"], "S")
@test("docs respect their budget")
def _(): r = go(T(D1["text"]), 1000); assert_equal([r["report"]["docs"], r["report"]["dropped_docs"]], [1, 1]); assert_true("RET-01" in r["system"] and "SHP-01" not in r["system"], "keeps the best one")
@test("keeps the most recent history that fits")
def _(): r = go(0, T(H[2]["content"]) + T(H[1]["content"])); assert_equal([m["content"] for m in r["messages"]], [H[1]["content"], H[2]["content"], "Return?"]); assert_equal([r["report"]["history"], r["report"]["dropped_history"]], [2, 1])
@test("the new message is always last")
def _(): assert_equal(go(0, 0)["messages"], [{"role": "user", "content": "Return?"}])
`
    }
  }
});
