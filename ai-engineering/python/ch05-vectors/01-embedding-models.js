/* Python version of lessons/ch05-vectors/01-embedding-models.js: the code, and the words that differ. */
window.PY_LESSON('embedding-models', {
  text: [
    ["<code>AI.embedText(text)</code>", "<code>AI.embed_text(text)</code>"]
  ],
  examples: [
    py`
a = AI.embed_text("I want my money back")
b = AI.embed_text("How do I get a refund?")
c = AI.embed_text("When will my parcel arrive?")
print(AI.dims)
print([round(x, 2) for x in a])
print(f"money back vs refund : {AI.cosine(a, b):.3f}")
print(f"money back vs parcel : {AI.cosine(a, c):.3f}")
`
  ],
  tasks: {
    'em-truncate': {
      instructions: `<p>Write two helpers:</p>
          <ul>
            <li><code>truncate(vec, dims)</code> keeps the first <code>dims</code> numbers of a vector and scales the result back to length 1 (divide each number by the new length). Round each number to 4 decimals. If the kept part is all zeros, return it unchanged. Raise a <code>ValueError</code> if <code>dims</code> is larger than the vector.</li>
            <li><code>bytes_for(count, dims, kind)</code> returns storage in bytes, where <code>kind</code> is <code>"float32"</code> (4 bytes a number), <code>"float16"</code> (2), <code>"int8"</code> (1) or <code>"binary"</code> (1 bit a number, so <code>dims / 8</code> bytes, rounded up per vector).</li>
          </ul>`,
      hint: "Length is the square root of the sum of squares. Binary is math.ceil(dims / 8) bytes per vector.",
      starter: py`
import math

def truncate(vec, dims):
    pass

def bytes_for(count, dims, kind):
    pass
`,
      solution: py`
import math

def truncate(vec, dims):
    if dims > len(vec):
        raise ValueError(f"only {len(vec)} dimensions")
    part = vec[:dims]
    size = math.sqrt(sum(x * x for x in part))
    return [round(x / size, 4) for x in part] if size else part

def bytes_for(count, dims, kind):
    per_vector = {"float32": dims * 4, "float16": dims * 2, "int8": dims, "binary": math.ceil(dims / 8)}
    return count * per_vector[kind]
`,
      demo: py`
v = AI.embed_text("my sofa arrived broken")
print(len(v), truncate(v, 8))
print(bytes_for(1_000_000, 1024, "float32"), bytes_for(1_000_000, 1024, "binary"))
`,
      tests: py`
@test("keeps the first dims numbers, normalised")
def _(): assert_equal(truncate([3, 4, 12], 2), [0.6, 0.8])
@test("result has length 1")
def _(): assert_close(math.sqrt(sum(x * x for x in truncate(AI.embed_text("refund for a broken sofa"), 8))), 1, 0.001)
@test("all zeros stay zeros")
def _(): assert_equal(truncate([0, 0, 5], 2), [0, 0])
@test("too many dims raises")
def _(): assert_raises(ValueError, truncate, [1, 2], 3)
@test("float32 is 4 bytes a number")
def _(): assert_equal(bytes_for(1000, 768, "float32"), 3072000)
@test("float16 and int8")
def _(): assert_equal(bytes_for(10, 100, "float16"), 2000); assert_equal(bytes_for(10, 100, "int8"), 1000)
@test("binary rounds up per vector")
def _(): assert_equal(bytes_for(10, 100, "binary"), 130)
`
    },
    'em-project': {
      instructions: `<p>Embedding the same text twice wastes money. Write <code>class CachedEmbedder</code>, created with <code>CachedEmbedder(model, embed_fn)</code>, where <code>embed_fn(text)</code> is the function that really computes a vector. It has:</p>
<ul>
  <li><code>embed(text)</code>: returns <code>{"model": ..., "vector": ...}</code>. Texts are the same if they match after trimming spaces and lower-casing. Only call the real <code>embed_fn</code> for text not yet seen <b>for the current model</b>.</li>
  <li><code>stats()</code>: returns <code>{"calls": ..., "hits": ...}</code>: how many times the real function ran, and how many answers came from the cache.</li>
  <li><code>switch_model(model, embed_fn)</code>: changes the model and its function. Vectors from the old model must never be returned for the new one.</li>
</ul>`,
      hint: "Use the model name plus the cleaned text as the cache key: a tuple works well as a dict key.",
      starter: py`
class CachedEmbedder:
    def __init__(self, model, embed_fn):
        self.model = model
        self.embed_fn = embed_fn

    def embed(self, text):
        pass

    def stats(self):
        pass

    def switch_model(self, model, embed_fn):
        pass
`,
      solution: py`
class CachedEmbedder:
    def __init__(self, model, embed_fn):
        self.model = model
        self.embed_fn = embed_fn
        self.cache = {}
        self.calls = self.hits = 0

    def embed(self, text):
        key = (self.model, text.strip().lower())
        if key in self.cache:
            self.hits += 1
        else:
            self.calls += 1
            self.cache[key] = self.embed_fn(text)
        return {"model": self.model, "vector": self.cache[key]}

    def stats(self):
        return {"calls": self.calls, "hits": self.hits}

    def switch_model(self, model, embed_fn):
        self.model = model
        self.embed_fn = embed_fn
`,
      demo: py`
embedder = CachedEmbedder("toy-v1", AI.embed_text)
embedder.embed("Where is my parcel?")
embedder.embed("  where is my PARCEL? ")
print(embedder.stats())
`,
      tests: py`
@test("returns the model and vector")
def _(): assert_equal(CachedEmbedder("toy-v1", AI.embed_text).embed("refund please"), {"model": "toy-v1", "vector": AI.embed_text("refund please")})
@test("the same text is embedded once")
def _():
    n = []; e = CachedEmbedder("m", lambda t: n.append(t) or [1, 0])
    for t in ["Hello", " hello ", "HELLO"]: e.embed(t)
    assert_equal(len(n), 1); assert_equal(e.stats(), {"calls": 1, "hits": 2})
@test("different texts are both embedded")
def _(): e = CachedEmbedder("m", lambda t: [1]); e.embed("a"); e.embed("b"); assert_equal(e.stats(), {"calls": 2, "hits": 0})
@test("switching models never reuses old vectors")
def _():
    e = CachedEmbedder("v1", lambda t: [1, 0]); e.embed("sofa"); e.switch_model("v2", lambda t: [0, 1])
    assert_equal(e.embed("sofa"), {"model": "v2", "vector": [0, 1]}); assert_equal(e.stats()["calls"], 2)
`
    }
  }
});
