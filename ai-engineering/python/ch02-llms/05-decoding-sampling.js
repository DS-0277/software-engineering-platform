/* Python version of lessons/ch02-llms/05-decoding-sampling.js: the code, and the words that differ. */
window.PY_LESSON('decoding-sampling', {
  examples: [
    py`
# the model's scores (logits) for the next token after "The weather today is"
TOKENS = [" sunny", " cloudy", " warm", " rainy", " perfect", " purple"]
LOGITS = [3.2, 2.6, 2.4, 1.9, 1.2, -1.5]

for t in [0.2, 0.7, 1, 1.5]:
    probs = AI.softmax(LOGITS, t)
    print(f"T={t}", ", ".join(f"{token.strip()} {p:.0%}" for token, p in zip(TOKENS, probs)))
`
  ],
  tasks: {
    'ds-topp': {
      instructions: `<p>Write <code>top_p(probs, p)</code>. <code>probs</code> is a list of probabilities that add up to 1. Keep the smallest set of the most likely tokens whose probabilities add up to <b>at least</b> <code>p</code>, set every other probability to 0, and renormalise so the kept ones add up to 1 again. Return a new list in the <b>original order</b>.</p>`,
      hint: "Sort the indexes by probability, add until you reach p, then divide the kept ones by their total.",
      starter: py`
def top_p(probs, p):
    pass
`,
      solution: py`
def top_p(probs, p):
    order = sorted(range(len(probs)), key=lambda i: probs[i], reverse=True)
    keep, total = set(), 0
    for i in order:
        keep.add(i)
        total += probs[i]
        if total >= p - 1e-12:      # a tiny margin, because 0.1 + 0.2 is not exactly 0.3
            break
    return [x / total if i in keep else 0 for i, x in enumerate(probs)]
`,
      demo: py`print(top_p([0.5, 0.3, 0.15, 0.05], 0.8))   # about [0.625, 0.375, 0, 0]`,
      tests: py`
def near(got, expected):
    assert_equal(len(got), len(expected))
    for x, y in zip(got, expected): assert_close(x, y, 1e-9, f"got {got}.")
@test("keeps the top two")
def _(): near(top_p([0.5, 0.3, 0.15, 0.05], 0.8), [0.625, 0.375, 0, 0])
@test("keeps original order")
def _(): near(top_p([0.1, 0.6, 0.3], 0.85), [0, 2 / 3, 1 / 3])
@test("a confident model keeps one token")
def _(): near(top_p([0.95, 0.03, 0.02], 0.9), [1, 0, 0])
@test("p = 1 keeps everything")
def _(): near(top_p([0.25, 0.25, 0.5], 1), [0.25, 0.25, 0.5])
`
    },
    'ds-project': {
      instructions: `<p>Write <code>sample(logits, rng, temperature=1, top_k=None, top_p=None)</code> that picks the index of the next token. <code>rng</code> is a function returning a random number from 0 to 1 (use <code>AI.rng(seed)</code> to make one).</p>
        <ol>
          <li>If <code>temperature</code> is 0, return the index of the largest logit.</li>
          <li>Otherwise probabilities = <code>AI.softmax(logits, temperature)</code>.</li>
          <li>Keep only the <code>top_k</code> most likely tokens (if <code>top_k</code> is set), then apply top-p to what remains (if <code>top_p</code> is set): keep the smallest group of the most likely remaining tokens reaching at least <code>top_p</code> of the remaining total.</li>
          <li>Renormalise, draw <code>r = rng()</code>, and walk through the kept tokens <b>in index order</b>, adding probabilities until the running total exceeds <code>r</code>; return that index.</li>
        </ol>`,
      hint: "Work with a list of indexes sorted by probability. Filter it with top-k, then top-p, then sample by walking the kept indexes in their original order.",
      starter: py`
# the model's scores (logits) for the next token after "The weather today is"
TOKENS = [" sunny", " cloudy", " warm", " rainy", " perfect", " purple"]
LOGITS = [3.2, 2.6, 2.4, 1.9, 1.2, -1.5]

def sample(logits, rng, temperature=1, top_k=None, top_p=None):
    pass
`,
      solution: py`
# the model's scores (logits) for the next token after "The weather today is"
TOKENS = [" sunny", " cloudy", " warm", " rainy", " perfect", " purple"]
LOGITS = [3.2, 2.6, 2.4, 1.9, 1.2, -1.5]

def sample(logits, rng, temperature=1, top_k=None, top_p=None):
    if temperature == 0:
        return logits.index(max(logits))
    probs = AI.softmax(logits, temperature)
    order = sorted(range(len(probs)), key=lambda i: probs[i], reverse=True)
    if top_k:
        order = order[:top_k]
    if top_p:
        total = sum(probs[i] for i in order)
        kept, run = [], 0
        for i in order:
            kept.append(i)
            run += probs[i]
            if run >= top_p * total - 1e-12:
                break
        order = kept
    total = sum(probs[i] for i in order)
    r, run = rng(), 0
    for i in sorted(order):
        run += probs[i] / total
        if run > r:
            return i
    return max(order)
`,
      demo: py`
rng = AI.rng(42)
print([sample(LOGITS, rng, temperature=0.8, top_k=4, top_p=0.9) for _ in range(5)])
print("greedy:", sample(LOGITS, rng, temperature=0))
`,
      tests: py`
def fixed(x): return lambda: x
@test("temperature 0 is greedy")
def _(): assert_equal(sample(LOGITS, fixed(0.99), temperature=0), 0)
@test("a low random number picks the first kept token")
def _(): assert_equal(sample(LOGITS, fixed(0), temperature=1), 0)
@test("a high random number picks the last kept token")
def _(): assert_equal(sample(LOGITS, fixed(0.999), temperature=1, top_k=3), 2)
@test('top-k removes "purple"')
def _(): rng = AI.rng(7); got = {sample(LOGITS, rng, temperature=2, top_k=5) for _ in range(200)}; assert_true(got == {0, 1, 2, 3, 4}, f"sampled {got}")
@test("top-p 0.01 keeps only the best")
def _(): assert_equal(sample(LOGITS, fixed(0.9), temperature=1, top_p=0.01), 0)
@test("samples follow the probabilities")
def _():
    rng, n = AI.rng(3), [0] * 6
    for _ in range(2000): n[sample(LOGITS, rng, temperature=1)] += 1
    assert_true(n[0] > n[1] > n[3] > n[5], f"counts {n}")
`
    }
  }
});
