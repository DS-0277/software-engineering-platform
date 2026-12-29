/* Python version of lessons/ch13-customising/03-evaluating-tuned.js: the code, and the words that differ. */
window.PY_LESSON('evaluating-tuned', {
  examples: [
    py`
import re

# Flag test items whose word overlap with any training item is too high.
def words(text):
    return set(re.sub(r"[^a-z0-9 ]", "", text.lower()).split())

def jaccard(a, b):
    return len(words(a) & words(b)) / len(words(a) | words(b))

train = ["My sofa leg snapped on day two", "Where is my order OL-1043?"]
held_out = ["my sofa leg snapped on day 2!", "Can I change the colour of my chair?"]
for text in held_out:
    print(text, "→", f"{max(jaccard(text, known) for known in train):.2f}")
`
  ],
  tasks: {
    'tev-leak': {
      instructions: `<p>Write <code>find_leaks(train, test, threshold = 0.8)</code>. Normalise texts to lower-case words (keep letters, digits and spaces). The similarity of two texts is the Jaccard overlap of their word <b>sets</b>: shared words ÷ words in either. Return <code>[{"index": ..., "match": ..., "score": ...}]</code> for each test item (by index) whose highest similarity to any training item is at least <code>threshold</code>; <code>match</code> is the index of the most similar training item (first on ties) and <code>score</code> is rounded to 2 decimals. Items with no words never match.</p>`,
      hint: "Build word sets once for the training items. For two sets, a & b is what they share and a | b is everything in either.",
      starter: py`
import re

def find_leaks(train, test, threshold=0.8):
    pass
`,
      solution: py`
import re

def words(text):
    return set(re.sub(r"[^a-z0-9 ]", " ", text.lower()).split())

def find_leaks(train, test, threshold=0.8):
    known = [words(text) for text in train]
    leaks = []
    for index, text in enumerate(test):
        found = words(text)
        if not found:
            continue
        scores = [len(found & other) / len(found | other) for other in known]
        best = max(scores, default=0)
        if best >= threshold:
            leaks.append({"index": index, "match": scores.index(best), "score": round(best, 2)})
    return leaks
`,
      demo: py`print(find_leaks(["My sofa leg snapped on day two"], ["my sofa leg snapped on day two!"]))`,
      tests: py`
train = ["My sofa leg snapped on day two", "Where is my order OL 1043", "Refund for a scratched table"]
held_out = ["my sofa leg snapped on day 2!", "Where is my order OL 1043?", "Can I change the colour?", "!!!", "refund for scratched table"]
@test("finds exact and near copies")
def _(): assert_equal(find_leaks(train, held_out), [{"index": 1, "match": 1, "score": 1}, {"index": 4, "match": 2, "score": 0.8}])
@test("lower threshold catches more")
def _(): assert_equal([leak["index"] for leak in find_leaks(train, held_out, 0.7)], [0, 1, 4])
@test("nothing leaks")
def _(): assert_equal(find_leaks(train, ["Hello there"]), [])
`
    },
    'tev-project': {
      instructions: `<p>Write this function, which decides whether a tuned model may replace the strong one:</p>
<pre class="w-code">def ship_decision(report, candidate, strong, max_gap=0.01, max_slice_drop=0.03, max_cost_share=0.34)</pre>
<p><code>report</code> has, per model name, <code>{"accuracy": ..., "cost_per_req": ..., "safety": ..., "slices": {name: accuracy}}</code>, plus <code>"val_loss"</code>, a list of validation losses per epoch for the tuned model. <code>candidate</code> and <code>strong</code> are model names.</p>
<p>Check, in this order, and collect a failure message for each that fails:</p>
<ol>
<li><code>"accuracy gap"</code>: candidate accuracy is lower than strong by more than <code>max_gap</code> (1e-9 tolerance).</li>
<li><code>"slice drop: NAME"</code> for each slice (sorted by name) where the candidate is lower than strong by more than <code>max_slice_drop</code>.</li>
<li><code>"safety regression"</code>: candidate safety is lower than strong safety.</li>
<li><code>"too expensive"</code>: candidate cost per request is more than <code>max_cost_share</code> × strong cost.</li>
</ol>
<p>Also report <code>best_epoch</code>: the 1-based epoch with the lowest validation loss (first on ties), and <code>overfit</code>: <code>True</code> if the final epoch's loss is more than 5% above the lowest. Return <code>{"ship": ..., "failures": ..., "best_epoch": ..., "overfit": ...}</code>.</p>`,
      hint: "Do the four checks in order, then look at the losses: min(losses) and losses.index(...).",
      starter: py`
def ship_decision(report, candidate, strong, max_gap=0.01, max_slice_drop=0.03, max_cost_share=0.34):
    pass
`,
      solution: py`
def ship_decision(report, candidate, strong, max_gap=0.01, max_slice_drop=0.03, max_cost_share=0.34):
    new, old = report[candidate], report[strong]
    failures = []
    if old["accuracy"] - new["accuracy"] > max_gap + 1e-9:
        failures.append("accuracy gap")
    for name in sorted(old["slices"]):
        if old["slices"][name] - new["slices"][name] > max_slice_drop + 1e-9:
            failures.append(f"slice drop: {name}")
    if new["safety"] < old["safety"]:
        failures.append("safety regression")
    if new["cost_per_req"] > max_cost_share * old["cost_per_req"]:
        failures.append("too expensive")

    losses = report["val_loss"]
    lowest = min(losses)
    return {
        "ship": not failures,
        "failures": failures,
        "best_epoch": losses.index(lowest) + 1,
        "overfit": losses[-1] > lowest * 1.05,
    }
`,
      tests: py`
def model(accuracy, cost, safety, damage, refund, other): return {"accuracy": accuracy, "cost_per_req": cost, "safety": safety, "slices": {"damage": damage, "refund": refund, "other": other}}
report = {"strong": model(0.91, 0.0112, 0.99, 0.93, 0.88, 0.9), "tuned": model(0.905, 0.0022, 0.99, 0.95, 0.9, 0.8), "val_loss": [0.92, 0.61, 0.55, 0.58, 0.66]}
@test("slice drop blocks the release")
def _(): assert_equal(ship_decision(report, "tuned", "strong"), {"ship": False, "failures": ["slice drop: other"], "best_epoch": 3, "overfit": True})
@test("ships when the slice is fixed")
def _(): assert_equal(ship_decision({**report, "tuned": model(0.905, 0.0022, 0.99, 0.95, 0.9, 0.89), "val_loss": [0.9, 0.6, 0.56]}, "tuned", "strong"), {"ship": True, "failures": [], "best_epoch": 3, "overfit": False})
@test("all failures in order")
def _(): assert_equal(ship_decision({**report, "tuned": model(0.85, 0.01, 0.95, 0.8, 0.88, 0.9)}, "tuned", "strong")["failures"], ["accuracy gap", "slice drop: damage", "safety regression", "too expensive"])
`
    }
  }
});
