/* Python version of lessons/ch02-llms/02-embeddings.js: the code, and the words that differ. */
window.PY_LESSON('embeddings', {
  examples: [
    py`
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0

for w in ["kitten", "dog", "pizza", "truck", "laptop"]:
    print(f"cat vs {w:<7} {cosine(AI.vec('cat'), AI.vec(w)):.3f}")
`,
    py`
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0

king, man, woman = AI.vec("king"), AI.vec("man"), AI.vec("woman")
target = [k - m + w for k, m, w in zip(king, man, woman)]

others = [w for w in AI.words if w not in ("king", "man", "woman")]
ranked = sorted(others, key=lambda w: cosine(target, AI.vec(w)), reverse=True)
print("king - man + woman ≈", [(w, round(cosine(target, AI.vec(w)), 3)) for w in ranked[:3]])
`
  ],
  tasks: {
    'emb-nearest': {
      instructions: `<p>Write <code>cosine(a, b)</code> and <code>nearest(word, k)</code>. <code>nearest</code> uses the toy kit (<code>AI.words</code> lists every word, <code>AI.vec(w)</code> gives its vector) and returns the <code>k</code> most similar <b>other</b> words, most similar first, as a list of words.</p>`,
      hint: "sorted(...) with key=lambda w: cosine(v, AI.vec(w)) and reverse=True ranks the other words; then take the first k.",
      starter: py`
def cosine(a, b):
    pass

def nearest(word, k):
    pass
`,
      solution: py`
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0

def nearest(word, k):
    v = AI.vec(word)
    others = [w for w in AI.words if w != word]
    return sorted(others, key=lambda w: cosine(v, AI.vec(w)), reverse=True)[:k]
`,
      demo: py`
print(nearest("pizza", 3))
print(nearest("laptop", 2))
`,
      tests: py`
@test("identical vectors")
def _(): assert_close(cosine([1, 2, 3], [1, 2, 3]), 1, 1e-9)
@test("right angles")
def _(): assert_equal(cosine([1, 0], [0, 1]), 0)
@test("opposite")
def _(): assert_close(cosine([1, 1], [-2, -2]), -1, 1e-9)
@test("length does not matter")
def _(): assert_close(cosine([1, 2], [10, 20]), 1, 1e-9)
@test("pizza is near food")
def _(): n = nearest("pizza", 3); assert_equal(len(n), 3); assert_true(set(n) <= {"pasta", "food", "bread", "eat", "banana", "apple"}, f"got {n}")
@test("never returns the word itself")
def _(): assert_true("cat" not in nearest("cat", 5), "cat is not its own neighbour")
@test("cat's nearest is kitten")
def _(): assert_equal(nearest("cat", 1), ["kitten"])
`
    },
    'emb-project': {
      instructions: `<p>Build a tiny semantic search engine with the toy kit's <code>AI.embed(text)</code> (it returns a normalised 3-number vector). <code>cosine</code> and <code>ARTICLES</code> are given. Write:</p>
        <ul>
          <li><code>build_index(articles)</code>: returns a list of <code>{"id": ..., "vector": ...}</code>, embedding each article's <code>title + " " + text</code>.</li>
          <li><code>search(index, query, k, min_score)</code>: embeds the query and returns up to <code>k</code> ids with cosine similarity at least <code>min_score</code>, best first.</li>
        </ul>`,
      hint: "Embed once when building the index; at search time embed only the query.",
      starter: py`
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0

ARTICLES = [
    {"id": "refunds", "title": "Refunds", "text": "Get your money back to your card after a return."},
    {"id": "delivery", "title": "Delivery times", "text": "When will my order arrive? Delivery and travel by truck."},
    {"id": "pets", "title": "Pet supplies", "text": "Food and toys for your cat or dog."},
    {"id": "devices", "title": "Devices", "text": "Help with your laptop, phone and software."},
]

def build_index(articles):
    pass

def search(index, query, k, min_score):
    pass
`,
      solution: py`
import math

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    size = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / size if size else 0

ARTICLES = [
    {"id": "refunds", "title": "Refunds", "text": "Get your money back to your card after a return."},
    {"id": "delivery", "title": "Delivery times", "text": "When will my order arrive? Delivery and travel by truck."},
    {"id": "pets", "title": "Pet supplies", "text": "Food and toys for your cat or dog."},
    {"id": "devices", "title": "Devices", "text": "Help with your laptop, phone and software."},
]

def build_index(articles):
    return [{"id": a["id"], "vector": AI.embed(a["title"] + " " + a["text"])} for a in articles]

def search(index, query, k, min_score):
    q = AI.embed(query)
    scored = [(cosine(q, d["vector"]), d["id"]) for d in index]
    good = sorted((s for s in scored if s[0] >= min_score), key=lambda s: s[0], reverse=True)
    return [doc_id for score, doc_id in good[:k]]
`,
      demo: py`
index = build_index(ARTICLES)
print(search(index, "my kitten needs food", 2, 0.8))
print(search(index, "refund to my card", 1, 0.8))
`,
      tests: py`
index = build_index(ARTICLES)
@test("the index has one vector per article")
def _(): assert_equal(len(index), 4); assert_equal(index[0]["id"], "refunds"); assert_equal(len(index[0]["vector"]), 3)
@test("a kitten question finds pet supplies first")
def _(): assert_equal(search(index, "my kitten is hungry", 1, 0), ["pets"])
@test("a refund question finds refunds")
def _(): assert_equal(search(index, "refund to my card", 1, 0.5), ["refunds"])
@test("a phone question finds devices")
def _(): assert_equal(search(index, "my phone is broken", 1, 0.5), ["devices"])
@test("min_score filters weak matches")
def _(): assert_true(len(search(index, "my kitten is hungry", 4, 0.95)) < 4, "weak matches should be left out")
@test("k limits the results")
def _(): assert_equal(len(search(index, "food", 2, -1)), 2)
`
    }
  }
});
