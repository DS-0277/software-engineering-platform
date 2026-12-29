/* Python version of lessons/ch02-llms/03-attention.js: the code, and the words that differ. */
window.PY_LESSON('attention', {
  examples: [
    py`
import math

def softmax(xs):
    top = max(xs)
    ex = [math.exp(x - top) for x in xs]    # subtract the max so big numbers do not overflow
    total = sum(ex)
    return [x / total for x in ex]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

words  = ["the", "trophy", "was", "big"]
keys   = [[0.1, 0.0], [0.9, 0.8], [0.0, 0.2], [0.6, 0.9]]
values = [[0, 0], [1, 0], [0, 0], [0, 1]]
query  = [1.0, 1.0]                         # the query of the word "it"

scores  = [dot(query, k) / math.sqrt(len(query)) for k in keys]
weights = softmax(scores)
output  = [sum(w * v[d] for w, v in zip(weights, values)) for d in range(2)]

for word, weight in zip(words, weights):
    print(f"{word:<7} weight {weight:.2f}")
print("output vector:", [round(x, 2) for x in output])
`
  ],
  tasks: {
    'att-calc': {
      instructions: `<p><code>softmax</code> and <code>dot</code> are given. Write <code>attend(query, keys, values, position)</code> for the token at index <code>position</code>:</p>
          <ul>
            <li>score = <code>dot(query, key) / math.sqrt(len(query))</code> for each key at index <b>≤ position</b> (causal mask: later keys are ignored),</li>
            <li>weights = softmax of those scores,</li>
            <li>return <code>{"weights": ..., "output": ...}</code> where <code>output</code> is the weighted sum of the matching values. <code>weights</code> only has entries for positions 0 to <code>position</code>.</li>
          </ul>`,
      hint: "Slice keys to position + 1 first. The output has as many numbers as each value vector.",
      starter: py`
import math

def softmax(xs):
    top = max(xs)
    ex = [math.exp(x - top) for x in xs]    # subtract the max so big numbers do not overflow
    total = sum(ex)
    return [x / total for x in ex]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def attend(query, keys, values, position):
    pass
`,
      solution: py`
import math

def softmax(xs):
    top = max(xs)
    ex = [math.exp(x - top) for x in xs]    # subtract the max so big numbers do not overflow
    total = sum(ex)
    return [x / total for x in ex]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def attend(query, keys, values, position):
    seen = keys[:position + 1]
    weights = softmax([dot(query, k) / math.sqrt(len(query)) for k in seen])
    size = len(values[0])
    output = [sum(w * v[d] for w, v in zip(weights, values)) for d in range(size)]
    return {"weights": weights, "output": output}
`,
      demo: py`
keys = [[1, 0], [0, 1], [1, 1]]
values = [[10, 0], [0, 10], [5, 5]]
print(attend([2, 0], keys, values, 1))
`,
      tests: py`
K, V = [[1, 0], [0, 1], [1, 1]], [[10, 0], [0, 10], [5, 5]]
@test("the first token only sees itself")
def _(): r = attend([1, 1], K, V, 0); assert_equal(r["weights"], [1.0]); assert_equal(r["output"], [10, 0])
@test("weights add up to 1")
def _(): assert_close(sum(attend([2, 0], K, V, 2)["weights"]), 1)
@test("later tokens are masked")
def _(): assert_equal(len(attend([0, 5], K, V, 1)["weights"]), 2)
@test("equal scores give equal weights")
def _():
    r = attend([0, 0], K, V, 2)
    for w in r["weights"]: assert_close(w, 1 / 3)
    for x in r["output"]: assert_close(x, 5)
@test("a strong match dominates")
def _(): assert_true(attend([10, 0], K, V, 1)["weights"][0] > 0.99, "key 0 should win")
`
    },
    'att-project': {
      instructions: `<p>Compute causal self-attention for a whole (tiny) sequence. Each token has a vector <code>x</code>; queries, keys and values are made by multiplying with matrices <code>Wq</code>, <code>Wk</code>, <code>Wv</code> (given, with <code>mat_vec(W, x)</code>). Write <code>self_attention(xs)</code> that returns a list with one output vector per token, where token <i>i</i> attends to tokens 0 to <i>i</i> with scaled dot-product scores and softmax.</p>`,
      hint: "Make Q, K and V for every token first. Then, for token i, score only K[:i + 1].",
      starter: py`
import math

def softmax(xs):
    top = max(xs)
    ex = [math.exp(x - top) for x in xs]    # subtract the max so big numbers do not overflow
    total = sum(ex)
    return [x / total for x in ex]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

# a 2 × 2 matrix times a 2-number vector
def mat_vec(W, x):
    return [dot(row, x) for row in W]

Wq = [[1, 0], [0, 1]]
Wk = [[1, 0], [0, 1]]
Wv = [[2, 0], [0, 2]]

def self_attention(xs):
    pass
`,
      solution: py`
import math

def softmax(xs):
    top = max(xs)
    ex = [math.exp(x - top) for x in xs]    # subtract the max so big numbers do not overflow
    total = sum(ex)
    return [x / total for x in ex]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

# a 2 × 2 matrix times a 2-number vector
def mat_vec(W, x):
    return [dot(row, x) for row in W]

Wq = [[1, 0], [0, 1]]
Wk = [[1, 0], [0, 1]]
Wv = [[2, 0], [0, 2]]

def self_attention(xs):
    Q = [mat_vec(Wq, x) for x in xs]
    K = [mat_vec(Wk, x) for x in xs]
    V = [mat_vec(Wv, x) for x in xs]
    out = []
    for i, q in enumerate(Q):
        weights = softmax([dot(q, k) / math.sqrt(len(q)) for k in K[:i + 1]])
        out.append([sum(w * v[d] for w, v in zip(weights, V)) for d in range(len(V[0]))])
    return out
`,
      demo: py`print(self_attention([[1, 0], [0, 1], [1, 1]]))`,
      tests: py`
from math import exp, sqrt
out = self_attention([[1, 0], [0, 1], [1, 1]]) or []
def near(a, b):
    for x, y in zip(a, b): assert_close(x, y)
@test("one output per token")
def _(): assert_equal(len(out), 3)
@test("the first token copies its own value")
def _(): near(out[0], [2, 0])
@test("the second token leans towards itself")
def _(): b = exp(1 / sqrt(2)); near(out[1], [2 / (1 + b), 2 * b / (1 + b)])
@test("the third token sees all three")
def _(): s, t = exp(1 / sqrt(2)), exp(2 / sqrt(2)); z = 2 * s + t; near(out[2], [(2 * s + 2 * t) / z] * 2)
@test("outputs do not change when a later token is added")
def _(): near(self_attention([[1, 0], [0, 1]])[1], out[1])
`
    }
  }
});
