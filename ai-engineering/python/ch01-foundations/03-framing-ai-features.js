/* Python version of lessons/ch01-foundations/03-framing-ai-features.js: the code, and the words that differ. */
window.PY_LESSON('framing-ai-features', {
  examples: [
    py`
# what the model returned for four emails: a team and how sure it was (0 to 1)
results = [
    {"email": "Charged twice for my order",   "team": "Billing",   "confidence": 0.96},
    {"email": "Parcel stuck in customs",      "team": "Shipping",  "confidence": 0.88},
    {"email": "App crashes and I was charged", "team": "Technical", "confidence": 0.51},
    {"email": "Hello??",                      "team": "Other",     "confidence": 0.40},
]

THRESHOLD = 0.8   # below this, a person decides

for r in results:
    route = r["team"] if r["confidence"] >= THRESHOLD else "General queue (human)"
    print(f"{r['email']:<32} → {route}")
`
  ],
  tasks: {
    'fr-route': {
      instructions: `<p>Write <code>route(results, threshold)</code>. Each result is <code>{"id": ..., "team": ..., "confidence": ...}</code>. Return a dict with two lists of ids:</p>
          <ul>
            <li><code>auto</code>: results with confidence <b>at or above</b> the threshold, whose team is not <code>"Other"</code>,</li>
            <li><code>human</code>: everything else, in the original order.</li>
          </ul>`,
      hint: "One loop, two lists. \"At or above\" means >=.",
      starter: py`
def route(results, threshold):
    # return {"auto": [...ids], "human": [...ids]}
    pass
`,
      solution: py`
def route(results, threshold):
    auto, human = [], []
    for r in results:
        if r["confidence"] >= threshold and r["team"] != "Other":
            auto.append(r["id"])
        else:
            human.append(r["id"])
    return {"auto": auto, "human": human}
`,
      demo: py`
print(route([
    {"id": 1, "team": "Billing", "confidence": 0.95},
    {"id": 2, "team": "Shipping", "confidence": 0.6},
    {"id": 3, "team": "Other", "confidence": 0.99},
], 0.8))
`,
      tests: py`
R = [{"id": 1, "team": "Billing", "confidence": 0.95}, {"id": 2, "team": "Shipping", "confidence": 0.6}, {"id": 3, "team": "Other", "confidence": 0.99}, {"id": 4, "team": "Technical", "confidence": 0.8}]
@test("splits by threshold")
def _(): assert_equal(route(R, 0.8), {"auto": [1, 4], "human": [2, 3]})
@test("Other always goes to a human")
def _(): assert_true(3 in route(R, 0)["human"], "Other should go to a human")
@test("a stricter threshold sends more to humans")
def _(): assert_equal(route(R, 0.9), {"auto": [1], "human": [2, 3, 4]})
@test("empty input")
def _(): assert_equal(route([], 0.5), {"auto": [], "human": []})
`
    }
  }
});
