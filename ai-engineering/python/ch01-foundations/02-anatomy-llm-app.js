/* Python version of lessons/ch01-foundations/02-anatomy-llm-app.js: the code, and the words that differ. */
window.PY_LESSON('anatomy-llm-app', {
  examples: [
    py`
import re

DOCS = [
    {"id": "RET-01", "text": "Unworn items can be returned within 30 days of delivery with proof of purchase."},
    {"id": "RET-02", "text": "Sale items can be exchanged but not refunded."},
    {"id": "SHP-01", "text": "Standard delivery takes 3 to 5 working days."},
]

# 2. context assembly: keep documents that share words with the question
def retrieve(question):
    words = [w for w in re.findall(r"[a-z]+", question.lower()) if len(w) > 3]
    return [d for d in DOCS if sum(w in d["text"].lower() for w in words) >= 2]

def answer(question):
    if len(question) > 500:                                                       # 1. intake
        return {"text": "Please keep questions under 500 characters.", "stage": "intake"}
    found = retrieve(question)                                                    # 2. context
    system = "\n".join(f"[{d['id']}] {d['text']}" for d in found)
    reply = AI.chat(system=system, messages=[{"role": "user", "content": question}])   # 3. model call
    cited = re.search(r"\[([A-Z]+-\d+)\]", reply["text"])                         # 4. output check
    if not cited or cited.group(1) not in [d["id"] for d in found]:               # 5. fall back
        return {"text": "I could not verify that. A colleague will reply by email.", "stage": "fallback"}
    print("log:", {"docs": [d["id"] for d in found], "tokens": reply["usage"]})   # 6. log
    return {"text": reply["text"], "stage": "answered"}

print(answer("Can I return unworn shoes within 30 days of delivery?"))
print(answer("Do you sell gift cards?"))
`
  ],
  tasks: {
    'an-context': {
      instructions: `<p>Write <code>build_system(docs, max_docs)</code> for the context assembly stage. It receives retrieved documents (each <code>{"id": ..., "text": ..., "score": ...}</code>), and returns one string:</p>
          <ul>
            <li>keep only the <code>max_docs</code> documents with the <b>highest</b> score,</li>
            <li>in order from highest to lowest score,</li>
            <li>each on its own line as <code>[ID] text</code>,</li>
            <li>lines joined with <code>"\\n"</code>. If there are no documents, return <code>""</code>.</li>
          </ul>`,
      hint: "sorted(docs, key=..., reverse=True) returns a new list, so the list you were given stays as it was. Then slice it and join the lines.",
      starter: py`
def build_system(docs, max_docs):
    # sort, keep the best max_docs, format each as [ID] text
    pass
`,
      solution: py`
def build_system(docs, max_docs):
    best = sorted(docs, key=lambda d: d["score"], reverse=True)[:max_docs]
    return "\n".join(f"[{d['id']}] {d['text']}" for d in best)
`,
      demo: py`
print(build_system([
    {"id": "SHP-01", "text": "Delivery takes 3 to 5 days.", "score": 0.2},
    {"id": "RET-01", "text": "Returns within 30 days.", "score": 0.9},
    {"id": "RET-02", "text": "Sale items cannot be refunded.", "score": 0.6},
], 2))
`,
      tests: py`
D = [{"id": "A-1", "text": "a", "score": 0.2}, {"id": "B-1", "text": "b", "score": 0.9}, {"id": "C-1", "text": "c", "score": 0.6}]
@test("best two, best first")
def _(): assert_equal(build_system(D, 2), "[B-1] b\n[C-1] c")
@test("all of them")
def _(): assert_equal(build_system(D, 5), "[B-1] b\n[C-1] c\n[A-1] a")
@test("no documents")
def _(): assert_equal(build_system([], 3), "")
@test("does not change the input list")
def _(): build_system(D, 1); assert_equal([d["id"] for d in D], ["A-1", "B-1", "C-1"])
@test("the toy model can answer from it")
def _():
    system = build_system([{"id": "RET-01", "text": "Unworn items can be returned within 30 days of delivery.", "score": 1}], 1)
    r = AI.chat(system=system, messages=[{"role": "user", "content": "Can unworn items be returned after delivery?"}])
    assert_true("[RET-01]" in r["text"], "the model should cite RET-01")
`
    },
    'an-project': {
      instructions: `<p>Build <code>help_desk(question)</code>, a complete small pipeline over <code>DOCS</code> (already defined). It must return a dict <code>{"status": ..., "text": ...}</code>:</p>
        <ol>
          <li><b>Intake:</b> an empty question (after trimming) returns <code>{"status": "rejected", "text": "Please ask a question."}</code>.</li>
          <li><b>Context:</b> pick the documents that share at least two words of 4+ letters with the question (case does not matter), and send them to <code>AI.chat</code> as <code>[ID] text</code> lines in <code>system</code>.</li>
          <li><b>Output check:</b> the reply must cite exactly one id that was in the documents you sent.</li>
          <li>If the check passes: <code>{"status": "answered", "text": reply["text"]}</code>. Otherwise: <code>{"status": "fallback", "text": "I could not verify that. A colleague will reply by email."}</code>.</li>
        </ol>`,
      hint: "Build it in small functions: one to find relevant documents, one to check the citation. \"   \".strip() is an empty string.",
      starter: py`
import re

DOCS = [
    {"id": "RET-01", "text": "Unworn items can be returned within 30 days of delivery with proof of purchase."},
    {"id": "RET-02", "text": "Sale items can be exchanged but not refunded."},
    {"id": "SHP-01", "text": "Standard delivery takes 3 to 5 working days."},
]

def help_desk(question):
    # 1. intake  2. context  3. model call  4. output check  5. respond or fall back
    pass
`,
      solution: py`
import re

DOCS = [
    {"id": "RET-01", "text": "Unworn items can be returned within 30 days of delivery with proof of purchase."},
    {"id": "RET-02", "text": "Sale items can be exchanged but not refunded."},
    {"id": "SHP-01", "text": "Standard delivery takes 3 to 5 working days."},
]

def relevant(question):
    words = [w for w in re.findall(r"[a-z]+", question.lower()) if len(w) >= 4]
    return [d for d in DOCS if sum(w in d["text"].lower() for w in words) >= 2]

def help_desk(question):
    if not question.strip():
        return {"status": "rejected", "text": "Please ask a question."}
    found = relevant(question)
    system = "\n".join(f"[{d['id']}] {d['text']}" for d in found)
    reply = AI.chat(system=system, messages=[{"role": "user", "content": question}])
    cited = re.findall(r"\[([A-Z]+-\d+)\]", reply["text"])
    if len(cited) == 1 and cited[0] in [d["id"] for d in found]:
        return {"status": "answered", "text": reply["text"]}
    return {"status": "fallback", "text": "I could not verify that. A colleague will reply by email."}
`,
      demo: py`
print(help_desk("Can I return unworn shoes within 30 days of delivery?"))
print(help_desk("   "))
print(help_desk("Do you sell gift cards?"))
`,
      tests: py`
@test("answers from the returns policy")
def _(): r = help_desk("Can I return unworn shoes within 30 days of delivery?"); assert_equal(r["status"], "answered"); assert_true("[RET-01]" in r["text"], "should cite RET-01")
@test("rejects an empty question")
def _(): assert_equal(help_desk("   "), {"status": "rejected", "text": "Please ask a question."})
@test("falls back when nothing relevant is found")
def _(): assert_equal(help_desk("Do you sell gift cards?")["status"], "fallback")
@test("never shows an unchecked guess")
def _(): assert_equal(help_desk("Can I return my jacket?")["status"], "fallback")
@test("answers about delivery")
def _(): r = help_desk("How many working days does standard delivery take?"); assert_equal(r["status"], "answered"); assert_true("[SHP-01]" in r["text"], "should cite SHP-01")
`
    }
  }
});
