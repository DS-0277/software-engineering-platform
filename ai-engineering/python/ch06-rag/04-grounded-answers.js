/* Python version of lessons/ch06-rag/04-grounded-answers.js: the code, and the words that differ. */
window.PY_LESSON('grounded-answers', {
  examples: [
    py`
import re

drafts = [
    "You can return unused items within 30 days [RET-01].",
    "You can return unused items within 60 days [RET-01].",
    "You can return items even after using them [RET-01].",
]
sources = {d["id"]: d["text"] for d in AI.docs}

for draft in drafts:
    doc_id = re.search(r"\[([A-Z]+-\d+)\]", draft)[1]
    claim = re.sub(r"\[.*?\]", "", draft)
    in_source = re.findall(r"\d+", sources[doc_id])
    wrong = [n for n in re.findall(r"\d+", claim) if n not in in_source]
    if wrong:
        print("STOP  ", draft, f"({', '.join(wrong)} is not in {doc_id})")
    else:
        print("passes", draft)
print("Source:", sources["RET-01"])
`
  ],
  tasks: {
    'ga-check': {
      instructions: `<p>Write <code>check_citations(answer, source_ids)</code>. Split the answer into sentences (split after <code>.</code>, <code>!</code> or <code>?</code> followed by whitespace; trim; ignore empty ones). Find citations written like <code>[RET-01]</code> (capital letters, a dash, digits). Return:</p>
          <ul>
            <li><code>cited</code>: every distinct cited id, in order of first appearance,</li>
            <li><code>unknown</code>: cited ids not in <code>source_ids</code>,</li>
            <li><code>uncited</code>: sentences that contain no citation,</li>
            <li><code>ok</code>: <code>True</code> only if at least one id is cited, none are unknown and no sentence is uncited.</li>
          </ul>`,
      hint: "re.split(r\"(?<=[.!?])\\s+\", answer) keeps the punctuation; re.findall finds every id.",
      starter: py`
import re

def check_citations(answer, source_ids):
    pass
`,
      solution: py`
import re

def check_citations(answer, source_ids):
    cited, uncited = [], []
    for sentence in re.split(r"(?<=[.!?])\s+", answer):
        sentence = sentence.strip()
        if not sentence:
            continue
        ids = re.findall(r"\[([A-Z]+-\d+)\]", sentence)
        if not ids:
            uncited.append(sentence)
        cited += [i for i in dict.fromkeys(ids) if i not in cited]
    unknown = [i for i in cited if i not in source_ids]
    return {"cited": cited, "unknown": unknown, "uncited": uncited, "ok": bool(cited) and not unknown and not uncited}
`,
      demo: py`print(check_citations("You have 30 days [RET-01]. Return shipping is free. Refunds take 5 days [RET-09].", ["RET-01", "RET-04"]))`,
      tests: py`
@test("finds all three problems")
def _(): assert_equal(check_citations("You have 30 days [RET-01]. Return shipping is free. Refunds take 5 days [RET-09].", ["RET-01", "RET-04"]), {"cited": ["RET-01", "RET-09"], "unknown": ["RET-09"], "uncited": ["Return shipping is free."], "ok": False})
@test("a clean answer is ok")
def _(): assert_equal(check_citations("You have 30 days [RET-01]. Refunds take 5 working days [RET-04].", ["RET-01", "RET-04"])["ok"], True)
@test("distinct ids in order")
def _(): assert_equal(check_citations("A [B-2][A-1]. C [A-1]!", ["A-1", "B-2"])["cited"], ["B-2", "A-1"])
@test("no citations at all is not ok")
def _(): assert_equal(check_citations("I think so.", ["A-1"]), {"cited": [], "unknown": [], "uncited": ["I think so."], "ok": False})
@test("question marks end sentences")
def _(): assert_equal(check_citations("Is it free? Yes [S-1].", ["S-1"])["uncited"], ["Is it free?"])
`
    },
    'ga-project': {
      instructions: `<p>Write <code>grounded_answer(question, chat=AI.chat)</code>:</p>
        <ol>
          <li>Retrieve with <code>AI.vector_search(AI.docs, question, 3)</code>, keeping score ≥ 0.5. If none, return <code>{"status": "not-found", "text": "I could not find that.", "citations": []}</code>.</li>
          <li>Call <code>chat</code> with a system prompt holding the passages as <code>[id] text</code> lines and the question as the user message.</li>
          <li>If the reply contains <code>could not find</code> (any case), return status <code>"not-found"</code> with the reply text and no citations.</li>
          <li>Otherwise collect the cited ids. If there are none, or any is not among the retrieved ids, return status <code>"unverified"</code>. Else return <code>"answered"</code>.</li>
        </ol>
        <p>Always return <code>{"status": ..., "text": ..., "citations": ...}</code>, where <code>citations</code> is a list of <code>{"id": ..., "title": ...}</code> for the cited ids that were retrieved, in order.</p>`,
      hint: "Retrieve, call, check the decline phrase, then compare cited ids with retrieved ids.",
      starter: py`
import re

def grounded_answer(question, chat=AI.chat):
    pass
`,
      solution: py`
import re

def grounded_answer(question, chat=AI.chat):
    hits = [h for h in AI.vector_search(AI.docs, question, 3) if h["score"] >= 0.5]
    if not hits:
        return {"status": "not-found", "text": "I could not find that.", "citations": []}
    by_id = {d["id"]: d for d in AI.docs}
    docs = {h["id"]: by_id[h["id"]] for h in hits}
    system = ("Answer only from the documents and cite ids. If they do not answer it, say you could not find it.\n"
              + "\n".join(f"[{d['id']}] {d['text']}" for d in docs.values()))
    text = chat(system=system, messages=[{"role": "user", "content": question}])["text"]
    if "could not find" in text.lower():
        return {"status": "not-found", "text": text, "citations": []}
    ids = list(dict.fromkeys(re.findall(r"\[([A-Z]+-\d+)\]", text)))
    citations = [{"id": i, "title": docs[i]["title"]} for i in ids if i in docs]
    status = "answered" if ids and len(citations) == len(ids) else "unverified"
    return {"status": status, "text": text, "citations": citations}
`,
      demo: py`
print(grounded_answer("Can I return a mattress?"))
print(grounded_answer("Can I return a mattress?", chat=lambda **request: {"text": "Yes, anytime [RET-99]."}))
`,
      tests: py`
def says(text): return lambda **request: {"text": text}
@test("a checked answer with titles")
def _(): r = grounded_answer("Can I return a mattress?"); assert_equal(r["status"], "answered"); assert_equal(r["citations"], [{"id": "RET-02", "title": "Items that cannot be returned"}])
@test("a made-up citation is unverified")
def _(): r = grounded_answer("Can I return a mattress?", says("Yes, anytime [RET-99].")); assert_equal(r["status"], "unverified"); assert_equal(r["citations"], [])
@test("no citation is unverified")
def _(): assert_equal(grounded_answer("Can I return a mattress?", says("Probably yes."))["status"], "unverified")
@test("the model declining is not-found")
def _(): assert_equal(grounded_answer("Do you sell garden furniture?")["status"], "not-found")
@test("nothing retrieved is not-found without a call")
def _():
    called = []
    r = grounded_answer("Who won the football?", lambda **request: called.append(1) or {"text": ""})
    assert_equal(r["status"], "not-found"); assert_equal(called, [])
@test("one bad citation among good ones is unverified")
def _(): r = grounded_answer("Can I return a mattress?", says("No [RET-02]. Unless faulty [XYZ-1].")); assert_equal(r["status"], "unverified"); assert_equal([c["id"] for c in r["citations"]], ["RET-02"])
`
    }
  }
});
