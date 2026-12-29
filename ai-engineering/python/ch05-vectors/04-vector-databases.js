/* Python version of lessons/ch05-vectors/04-vector-databases.js: the code, and the words that differ. */
window.PY_LESSON('vector-databases', {
  text: [
    ["contentHash", "content_hash"],
    ["embeddingModel", "embedding_model"],
    ["or a simple array", "or a simple list"],
    ["throws", "raises an error"]
  ],
  tasks: {
    'vd-filter': {
      instructions: `<p>Write <code>matches(doc, filter)</code> and <code>filtered_search(docs, query, filter, k)</code>.</p>
          <ul>
            <li>A <code>filter</code> is a dict of field → condition. A condition is either a single value (the field must equal it) or a list (the field must equal one of them). An empty filter matches everything.</li>
            <li><code>filtered_search</code> keeps only matching docs <b>first</b>, then ranks them by cosine between <code>AI.embed_text(query)</code> and <code>AI.embed_text(title + " " + text)</code>, and returns the top <code>k</code> ids, highest first, ties by id.</li>
          </ul>`,
      hint: "isinstance(want, list) tells the two kinds of condition apart; all(...) checks that every one holds.",
      starter: py`
def matches(doc, filter):
    pass

def filtered_search(docs, query, filter, k):
    pass
`,
      solution: py`
def matches(doc, filter):
    return all(doc.get(field) in want if isinstance(want, list) else doc.get(field) == want
               for field, want in filter.items())

def filtered_search(docs, query, filter, k):
    q = AI.embed_text(query)
    scored = [(-AI.cosine(q, AI.embed_text(d["title"] + " " + d["text"])), d["id"]) for d in docs if matches(d, filter)]
    return [doc_id for score, doc_id in sorted(scored)[:k]]
`,
      demo: py`print(filtered_search(AI.docs, "how long do I have to send it back", {"category": "returns", "region": ["ie", "all"]}, 3))`,
      tests: py`
DOC = {"id": "X", "category": "returns", "region": "ie"}
@test("equal value")
def _(): assert_equal(matches(DOC, {"category": "returns"}), True); assert_equal(matches(DOC, {"category": "delivery"}), False)
@test("one of several values")
def _(): assert_equal(matches(DOC, {"region": ["ie", "all"]}), True); assert_equal(matches(DOC, {"region": ["uk", "all"]}), False)
@test("every condition must hold")
def _(): assert_equal(matches(DOC, {"category": "returns", "region": "uk"}), False)
@test("empty filter matches")
def _(): assert_equal(matches(DOC, {}), True)
@test("only matching docs come back")
def _(): assert_equal(sorted(filtered_search(AI.docs, "refund", {"category": "payment"}, 5)), ["PAY-01", "PAY-02", "PAY-03"])
@test("UK customers never see the Ireland policy")
def _(): assert_true("RET-05" not in filtered_search(AI.docs, "how many days to return", {"category": "returns", "region": ["uk", "all"]}, 5), "leaked RET-05")
@test("returns k when enough match")
def _(): assert_equal(len(filtered_search(AI.docs, "refund", {"region": "all"}, 4)), 4)
`
    },
    'vd-project': {
      instructions: `<p>Write <code>class VectorStore</code> with these methods:</p>
<ul>
  <li><code>upsert(doc)</code>: <code>doc</code> is a dict with <code>"id"</code>, <code>"tenant"</code>, <code>"text"</code> and any other metadata. Store it with <code>"vector": AI.embed_text(doc["text"])</code> added, replacing any record with the same id. Raise a <code>ValueError</code> if <code>tenant</code> is missing.</li>
  <li><code>remove(id)</code>: delete it; return <code>True</code> if it existed, else <code>False</code>.</li>
  <li><code>search(query, tenant, k=3, filter=None)</code>: raise a <code>ValueError</code> if <code>tenant</code> is empty. Only consider records of that tenant that also match <code>filter</code> (exact values or lists, as in the exercise). Rank by cosine to <code>AI.embed_text(query)</code> and return the top <code>k</code> as <code>{"id": ..., "score": ...}</code> (score rounded to 3 decimals, ties by id).</li>
  <li><code>len(store)</code>: the number of records (write <code>__len__</code>).</li>
</ul>`,
      hint: "Keep a dict of records by id. Filter by tenant and metadata before scoring.",
      starter: py`
class VectorStore:
    def upsert(self, doc):
        pass

    def remove(self, id):
        pass

    def search(self, query, tenant, k=3, filter=None):
        pass

    def __len__(self):
        return 0
`,
      solution: py`
def matches(doc, filter):
    return all(doc.get(field) in want if isinstance(want, list) else doc.get(field) == want
               for field, want in filter.items())

class VectorStore:
    def __init__(self):
        self.records = {}

    def upsert(self, doc):
        if not doc.get("tenant"):
            raise ValueError("tenant is required")
        self.records[doc["id"]] = {**doc, "vector": AI.embed_text(doc["text"])}

    def remove(self, id):
        return self.records.pop(id, None) is not None

    def search(self, query, tenant, k=3, filter=None):
        if not tenant:
            raise ValueError("tenant is required")
        q = AI.embed_text(query)
        scored = [{"id": r["id"], "score": round(AI.cosine(q, r["vector"]), 3)}
                  for r in self.records.values() if r["tenant"] == tenant and matches(r, filter or {})]
        return sorted(scored, key=lambda r: (-r["score"], r["id"]))[:k]

    def __len__(self):
        return len(self.records)
`,
      demo: py`
store = VectorStore()
store.upsert({"id": "a1", "tenant": "acme", "text": "Refunds take 5 days", "category": "returns"})
store.upsert({"id": "b1", "tenant": "bolt", "text": "Refunds take 10 days", "category": "returns"})
print(store.search("how long for my refund", tenant="acme"))
`,
      tests: py`
def fill():
    s = VectorStore()
    for d in AI.docs: s.upsert({**d, "tenant": "oak"})
    s.upsert({"id": "X-1", "tenant": "other", "text": "Secret: refunds for VIPs take 1 day", "category": "returns"})
    return s
@test("stores and counts")
def _(): assert_equal(len(fill()), 21)
@test("tenant is required to write")
def _(): assert_raises(ValueError, VectorStore().upsert, {"id": "x", "text": "hi"})
@test("tenant is required to search")
def _(): assert_raises(ValueError, fill().search, "refund", tenant=None)
@test("never returns another tenant's records")
def _(): ids = [r["id"] for r in fill().search("refund VIP secret", tenant="oak", k=21)]; assert_equal(len(ids), 20); assert_true("X-1" not in ids, "leaked")
@test("filters by metadata")
def _(): r = fill().search("refund", tenant="oak", k=10, filter={"category": "delivery"}); assert_true(r and all(x["id"].startswith("SHP") for x in r), "wrong category")
@test("upsert replaces by id")
def _(): s = fill(); s.upsert({"id": "ACC-01", "tenant": "oak", "text": "Passwords are reset by phoning us", "category": "moved"}); assert_equal(len(s), 21); assert_equal([r["id"] for r in s.search("password", tenant="oak", k=5, filter={"category": "moved"})], ["ACC-01"])
@test("remove")
def _(): s = fill(); assert_equal(s.remove("ACC-01"), True); assert_equal(s.remove("ACC-01"), False); assert_equal(len(s), 20)
`
    }
  }
});
