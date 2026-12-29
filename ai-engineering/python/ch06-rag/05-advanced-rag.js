/* Python version of lessons/ch06-rag/05-advanced-rag.js: the code, and the words that differ. */
window.PY_LESSON('advanced-rag', {
  text: [
    ["<code>{ region: ['ie', 'all'], updated ≥ 2026-01-01 }</code>", "<code>{\"region\": [\"ie\", \"all\"], updated ≥ 2026-01-01}</code>"]
  ],
  examples: [
    py`
titles = {d["id"]: d["title"] for d in AI.docs}
needed = ["WAR-01", "WAR-02"]
question = "My sofa arrived with a torn cover 3 weeks ago. Can I still get it fixed for free?"

single = [h["id"] for h in AI.vector_search(AI.docs, question, 2)]
print("One search:", [f"{i} {titles[i]}" for i in single])
print("   needed and found:", [i for i in needed if i in single])

parts = ["What if something arrives damaged or broken?", "How long is the guarantee on fabric faults?"]
found = set()
for part in parts:
    hits = [h["id"] for h in AI.vector_search(AI.docs, part, 2)]
    print(part, [f"{i} {titles[i]}" for i in hits])
    found.update(hits)
print("   needed and found:", [i for i in needed if i in found])
`
  ],
  tasks: {
    'xr-condense': {
      instructions: `<p>Write a simple rule-based <code>condense_query(history, message)</code>. <code>history</code> is a list of <code>{"role": ..., "content": ...}</code>. Let <code>last</code> be the most recent <b>user</b> message in history (trimmed), or <code>None</code>.</p>
          <ul>
            <li>If <code>message</code> matches <i>"what about X"</i> or <i>"how about X"</i> (any case, optional leading "and ", optional trailing "?"), and <code>last</code> exists, return <code>last</code> without its final <code>?</code>, then a space, then <code>X</code>, then <code>?</code>.</li>
            <li>Else if <code>message</code> contains the whole word <i>it</i>, <i>that</i>, <i>this</i> or <i>they</i>, and <code>last</code> exists, return <code>message + " (context: " + last + ")"</code>.</li>
            <li>Otherwise return <code>message</code> trimmed.</li>
          </ul>`,
      hint: "One regular expression for \"what/how about\", one with \\b for the pronouns.",
      starter: py`
import re

def condense_query(history, message):
    pass
`,
      solution: py`
import re

def condense_query(history, message):
    users = [m["content"].strip() for m in history if m["role"] == "user"]
    last = users[-1] if users else None
    msg = message.strip()
    about = re.match(r"(?:and\s+)?(?:what|how)\s+about\s+(.+?)\??$", msg, re.I)
    if about and last:
        return f"{last.removesuffix('?')} {about[1]}?"
    if last and re.search(r"\b(it|that|this|they)\b", msg, re.I):
        return f"{msg} (context: {last})"
    return msg
`,
      demo: py`
h = [
    {"role": "user", "content": "How long do I have to return a chair?"},
    {"role": "assistant", "content": "30 days [RET-01]."},
]
print(condense_query(h, "What about in Ireland?"))
`,
      tests: py`
h = [
    {"role": "user", "content": "How long do I have to return a chair?"},
    {"role": "assistant", "content": "30 days [RET-01]."},
]
@test("what about")
def _(): assert_equal(condense_query(h, "What about in Ireland?"), "How long do I have to return a chair in Ireland?")
@test("and how about, no question mark")
def _(): assert_equal(condense_query(h, "and how about a mattress"), "How long do I have to return a chair a mattress?")
@test("pronoun adds context")
def _(): assert_equal(condense_query(h, "Can I do it by post?"), "Can I do it by post? (context: How long do I have to return a chair?)")
@test("a standalone question is unchanged")
def _(): assert_equal(condense_query(h, "  How much is express delivery? "), "How much is express delivery?")
@test("no history")
def _(): assert_equal(condense_query([], "What about Ireland?"), "What about Ireland?")
@test("whole words only")
def _(): assert_equal(condense_query(h, "Is there a thistle pattern?"), "Is there a thistle pattern?")
@test("the rewrite retrieves only returns articles")
def _(): assert_true(all(r["id"].startswith("RET") for r in AI.vector_search(AI.docs, condense_query(h, "What about in Ireland?"), 4)), "off-topic results")
`
    },
    'xr-project': {
      instructions: `<p>Write <code>self_query(question)</code> returning <code>{"text": ..., "filter": ...}</code>:</p>
        <ul>
          <li><code>text</code> is the question, trimmed.</li>
          <li><code>filter["region"]</code> is <code>["ie", "all"]</code> if the question mentions <i>Ireland</i> or <i>Irish</i>, <code>["uk", "all"]</code> for <i>UK</i>, <i>Britain</i>, <i>England</i>, <i>Scotland</i> or <i>Wales</i> (whole words, any case). Leave it out otherwise.</li>
          <li><code>filter["category"]</code> is <code>"returns"</code> if it contains <i>return</i>, <i>refund</i> or <i>send back</i>; else <code>"delivery"</code> for <i>deliver</i>, <i>parcel</i>, <i>courier</i> or <i>shipping</i>; else <code>"payment"</code> for <i>pay</i>, <i>charged</i>, <i>invoice</i> or <i>VAT</i>. Leave it out if none match (these are word starts, so <i>returned</i> and <i>delivery</i> count).</li>
        </ul>
        <p>Then write <code>search_with_self_query(docs, question, k=3)</code>: keep docs matching every filter field (a list means one of, a string means equal), rank by <code>AI.vector_search</code> over those docs, and return the top <code>k</code> ids.</p>`,
      hint: "Use \\b word boundaries; build the filter dict only with the fields you found.",
      starter: py`
import re

def self_query(question):
    pass

def search_with_self_query(docs, question, k=3):
    pass
`,
      solution: py`
import re

def self_query(question):
    q = question.strip()
    has = lambda pattern: re.search(pattern, q, re.I)
    filter = {}
    if has(r"\b(ireland|irish)\b"):
        filter["region"] = ["ie", "all"]
    elif has(r"\b(uk|britain|england|scotland|wales)\b"):
        filter["region"] = ["uk", "all"]
    if has(r"\b(return|refund)|\bsend back\b"):
        filter["category"] = "returns"
    elif has(r"\b(deliver|parcel|courier|shipping)"):
        filter["category"] = "delivery"
    elif has(r"\b(pay|charged|invoice|vat)"):
        filter["category"] = "payment"
    return {"text": q, "filter": filter}

def search_with_self_query(docs, question, k=3):
    query = self_query(question)

    def ok(d):
        return all(d[f] in want if isinstance(want, list) else d[f] == want for f, want in query["filter"].items())

    return [r["id"] for r in AI.vector_search([d for d in docs if ok(d)], query["text"], k)]
`,
      demo: py`
print(self_query("How long do Irish customers have to send back a chair?"))
print(search_with_self_query(AI.docs, "How long do Irish customers have to send back a chair?"))
`,
      tests: py`
@test("region and category")
def _(): assert_equal(self_query("  How long do Irish customers have to send back a chair? "), {"text": "How long do Irish customers have to send back a chair?", "filter": {"region": ["ie", "all"], "category": "returns"}})
@test("UK delivery")
def _(): assert_equal(self_query("Express delivery in the UK?")["filter"], {"region": ["uk", "all"], "category": "delivery"})
@test("payment")
def _(): assert_equal(self_query("Where is my VAT invoice?")["filter"], {"category": "payment"})
@test("nothing to extract")
def _(): assert_equal(self_query("How do I reset my password?")["filter"], {})
@test("word starts count")
def _(): assert_equal(self_query("It was returned last week")["filter"]["category"], "returns")
@test("whole-word regions")
def _(): assert_true("region" not in self_query("A ukulele delivery")["filter"], "ukulele is not the UK")
@test("Ireland policy comes first")
def _(): assert_equal(search_with_self_query(AI.docs, "How long do Irish customers have to send back a chair?")[0], "RET-05")
@test("UK customers never get the Ireland policy")
def _(): assert_true("RET-05" not in search_with_self_query(AI.docs, "How many days do I have to return an item in England?", 5), "leaked RET-05")
`
    }
  }
});
