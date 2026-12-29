/* Python version of lessons/ch06-rag/01-rag-pipeline.js: the code, and the words that differ. */
window.PY_LESSON('rag-pipeline', {
  examples: [
    py`
import re

docs_by_id = {d["id"]: d for d in AI.docs}

def ask(question):
    hits = [h for h in AI.vector_search(AI.docs, question, 3) if h["score"] >= 0.5]
    if not hits:
        return {"answer": "I could not find that.", "sources": []}
    docs = [docs_by_id[h["id"]] for h in hits]
    system = ("Answer only from the documents and cite the id. If they do not contain the answer, say so.\n"
              "<documents>\n" + "\n".join(f"[{d['id']}] {d['text']}" for d in docs) + "\n</documents>")
    reply = AI.chat(system=system, messages=[{"role": "user", "content": question}])
    sources = re.findall(r"\[([A-Z]+-\d+)\]", reply["text"])
    return {"answer": reply["text"], "sources": sources, "retrieved": [d["id"] for d in docs]}

for q in ["Can I return a mattress?", "How do I wash a linen cover?", "Do you sell garden furniture?", "Who won the football?"]:
    print(q, "→", ask(q))
`
  ],
  tasks: {
    'rg-prompt': {
      instructions: `<p>Write <code>build_rag_prompt(question, passages, max_passages=4)</code>. <code>passages</code> is a list of <code>{"id": ..., "text": ...}</code>, best first. Return <code>{"system": ..., "messages": ...}</code>:</p>
          <ul>
            <li><code>system</code> is the rules line <code>"Answer only from the documents. Cite ids like [RET-01]. If the answer is not there, say "I could not find that"."</code>, then a newline, then <code>&lt;documents&gt;</code>, then one line per passage as <code>[id] text</code> (at most <code>max_passages</code>, in order), then <code>&lt;/documents&gt;</code>, all joined by newlines.</li>
            <li><code>messages</code> is one user message with the question, trimmed.</li>
            <li>Raise a <code>ValueError</code> if the question is empty after trimming.</li>
          </ul>`,
      hint: "Build a list of lines and join it with \"\\n\".join(lines).",
      starter: py`
def build_rag_prompt(question, passages, max_passages=4):
    pass
`,
      solution: py`
def build_rag_prompt(question, passages, max_passages=4):
    q = (question or "").strip()
    if not q:
        raise ValueError("empty question")
    rules = 'Answer only from the documents. Cite ids like [RET-01]. If the answer is not there, say "I could not find that".'
    lines = [f"[{p['id']}] {p['text']}" for p in passages[:max_passages]]
    return {
        "system": "\n".join([rules, "<documents>", *lines, "</documents>"]),
        "messages": [{"role": "user", "content": q}],
    }
`,
      demo: py`
hits = AI.vector_search(AI.docs, "Can I return a mattress?", 3)
docs = [next(d for d in AI.docs if d["id"] == h["id"]) for h in hits]
req = build_rag_prompt("  Can I return a mattress? ", docs)
if req:
    print(req["system"])
    print(AI.chat(**req)["text"])
`,
      tests: py`
P = [{"id": "A-1", "text": "Alpha."}, {"id": "B-2", "text": "Beta."}, {"id": "C-3", "text": "Gamma."}]
@test("system layout")
def _(): assert_equal(build_rag_prompt("q", P[:2])["system"], 'Answer only from the documents. Cite ids like [RET-01]. If the answer is not there, say "I could not find that".\n<documents>\n[A-1] Alpha.\n[B-2] Beta.\n</documents>')
@test("one trimmed user message")
def _(): assert_equal(build_rag_prompt("  hi there ", P)["messages"], [{"role": "user", "content": "hi there"}])
@test("limits passages")
def _(): assert_true("C-3" not in build_rag_prompt("q", P, 2)["system"], "too many passages")
@test("empty question raises")
def _(): assert_raises(ValueError, build_rag_prompt, "   ", P)
@test("the toy model answers with a citation")
def _():
    found = [next(d for d in AI.docs if d["id"] == h["id"]) for h in AI.vector_search(AI.docs, "Can I return a mattress?", 3)]
    text = AI.chat(**build_rag_prompt("Can I return a mattress?", found))["text"]
    assert_true("[RET-02]" in text, text)
`
    },
    'rg-project': {
      instructions: `<p>Write <code>answer(question)</code> over <code>AI.docs</code>:</p>
        <ol>
          <li>Retrieve with <code>AI.vector_search(AI.docs, question, 3)</code> and keep hits with score ≥ 0.5.</li>
          <li>If none are left, return <code>{"status": "no-match", "text": "I could not find that.", "sources": []}</code> without calling the model.</li>
          <li>Otherwise call <code>AI.chat</code> with a system prompt containing the passages as <code>[id] text</code> lines, and the question as the user message.</li>
          <li>Read the cited ids from the reply (<code>[ABC-01]</code> patterns). Return <code>{"status": ..., "text": ..., "sources": ...}</code> where <code>sources</code> is the cited ids and <code>status</code> is <code>"answered"</code> if at least one id was cited, otherwise <code>"not-found"</code>.</li>
        </ol>`,
      hint: "Filter hits, return early if the list is empty, then build the prompt and read the ids with re.findall.",
      starter: py`
import re

def answer(question):
    pass
`,
      solution: py`
import re

def answer(question):
    hits = [h for h in AI.vector_search(AI.docs, question, 3) if h["score"] >= 0.5]
    if not hits:
        return {"status": "no-match", "text": "I could not find that.", "sources": []}
    text_of = {d["id"]: d["text"] for d in AI.docs}
    lines = [f"[{h['id']}] {text_of[h['id']]}" for h in hits]
    system = ("Answer only from the documents and cite the id. If the answer is not there, say so.\n"
              "<documents>\n" + "\n".join(lines) + "\n</documents>")
    reply = AI.chat(system=system, messages=[{"role": "user", "content": question}])
    sources = re.findall(r"\[([A-Z]+-\d+)\]", reply["text"])
    return {"status": "answered" if sources else "not-found", "text": reply["text"], "sources": sources}
`,
      demo: py`
print(answer("Can I return a mattress?"))
print(answer("Who won the football?"))
`,
      tests: py`
@test("answers with a source")
def _(): r = answer("Can I return a mattress?"); assert_equal(r["status"], "answered"); assert_equal(r["sources"], ["RET-02"])
@test("another grounded answer")
def _(): assert_equal(answer("How do I wash a linen cover?")["sources"], ["PRD-02"])
@test("no-match without calling the model")
def _():
    real, called = AI.chat, []
    def spy(*a, **k):
        called.append(1)
        return real(*a, **k)
    AI.chat = spy
    try: r = answer("Who won the football?")
    finally: AI.chat = real
    assert_equal(r, {"status": "no-match", "text": "I could not find that.", "sources": []}); assert_equal(len(called), 0)
@test("retrieved but not answerable is not-found")
def _(): r = answer("Do you sell garden furniture?"); assert_equal(r["status"], "not-found"); assert_equal(r["sources"], [])
`
    }
  }
});
