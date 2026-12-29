/* Python version of lessons/ch04-prompting/02-few-shot.js: the code, and the words that differ. */
window.PY_LESSON('few-shot', {
  tasks: {
    'fs-pick': {
      instructions: `<p>Write <code>pick_examples(library, per_label)</code>. <code>library</code> is a list of <code>{"input": ..., "label": ...}</code>. Return up to <code>per_label</code> examples for each label, keeping the library order within a label, then <b>interleave</b> them round-robin by label so labels alternate: first example of each label (in the order labels first appear), then the second of each, and so on.</p>`,
      hint: "Group by label in a dict (it keeps insertion order), then take index 0 of every group, index 1 of every group…",
      starter: py`
def pick_examples(library, per_label):
    pass
`,
      solution: py`
def pick_examples(library, per_label):
    groups = {}
    for example in library:
        groups.setdefault(example["label"], []).append(example)
    out = []
    for i in range(per_label):
        for group in groups.values():
            if i < len(group):
                out.append(group[i])
    return out
`,
      demo: py`
library = [
    {"input": "Charged twice", "label": "billing"}, {"input": "Card declined", "label": "billing"},
    {"input": "Refund to old card?", "label": "billing"}, {"input": "Parcel late", "label": "delivery"},
    {"input": "Wrong address", "label": "delivery"}, {"input": "Return a lamp", "label": "returns"},
]
print(pick_examples(library, 2))
`,
      tests: py`
LIB = [{"input": "Charged twice", "label": "billing"}, {"input": "Card declined", "label": "billing"}, {"input": "Refund to old card?", "label": "billing"}, {"input": "Parcel late", "label": "delivery"}, {"input": "Wrong address", "label": "delivery"}, {"input": "Return a lamp", "label": "returns"}]
@test("interleaves labels")
def _(): assert_equal([e["label"] for e in pick_examples(LIB, 2)], ["billing", "delivery", "returns", "billing", "delivery"])
@test("keeps library order within a label")
def _(): assert_equal([e["input"] for e in pick_examples(LIB, 2)], ["Charged twice", "Parcel late", "Return a lamp", "Card declined", "Wrong address"])
@test("one per label")
def _(): assert_equal(len(pick_examples(LIB, 1)), 3)
@test("empty library")
def _(): assert_equal(pick_examples([], 3), [])
`
    },
    'fs-project': {
      instructions: `<p>Build dynamic few-shot. Write <code>build_few_shot(library, query, k)</code>:</p>
        <ol>
          <li>Score each library example by <b>word overlap</b> with <code>query</code>: the number of distinct lowercase words (split on anything that is not a letter or digit) that appear in both <code>example["input"]</code> and the query.</li>
          <li>Take the <code>k</code> examples with the highest scores (ties keep library order), skipping examples with a score of 0.</li>
          <li>Return a list of messages: for each chosen example a <code>user</code> message with its input and an <code>assistant</code> message with its label, then a final <code>user</code> message with the query.</li>
        </ol>`,
      hint: "Python's sorted keeps the original order for equal scores. set(re.findall(r\"[a-z0-9]+\", text.lower())) gives the distinct words, and a & b the words two sets share.",
      starter: py`
import re

def build_few_shot(library, query, k):
    pass
`,
      solution: py`
import re

def words(text):
    return set(re.findall(r"[a-z0-9]+", text.lower()))

def build_few_shot(library, query, k):
    scored = [(len(words(ex["input"]) & words(query)), ex) for ex in library]
    best = sorted((s for s in scored if s[0] > 0), key=lambda s: s[0], reverse=True)[:k]
    messages = []
    for _, ex in best:
        messages.append({"role": "user", "content": ex["input"]})
        messages.append({"role": "assistant", "content": ex["label"]})
    messages.append({"role": "user", "content": query})
    return messages
`,
      demo: py`
library = [
    {"input": "My sofa arrived with a torn cushion", "label": "returns"},
    {"input": "You charged my card twice", "label": "billing"},
    {"input": "The parcel is three days late", "label": "delivery"},
    {"input": "The table arrived with a scratched top", "label": "returns"},
]
print(build_few_shot(library, "My chair arrived with a broken leg", 2))
`,
      tests: py`
LIB = [{"input": "My sofa arrived with a torn cushion", "label": "returns"}, {"input": "You charged my card twice", "label": "billing"}, {"input": "The parcel is three days late", "label": "delivery"}, {"input": "The table arrived with a scratched top", "label": "returns"}]
CHAIR = "My chair arrived with a broken leg"
@test("picks the most similar examples")
def _(): assert_equal([m["content"] for m in build_few_shot(LIB, CHAIR, 2)][:4], ["My sofa arrived with a torn cushion", "returns", "The table arrived with a scratched top", "returns"])
@test("ends with the query as a user message")
def _(): assert_equal(build_few_shot(LIB, "Where is my parcel", 1)[-1], {"role": "user", "content": "Where is my parcel"})
@test("alternates user and assistant")
def _(): assert_equal([m["role"] for m in build_few_shot(LIB, CHAIR, 2)], ["user", "assistant", "user", "assistant", "user"])
@test("skips zero-overlap examples")
def _(): assert_equal(build_few_shot(LIB, "hello", 3), [{"role": "user", "content": "hello"}])
@test("counts distinct words, case-insensitive")
def _(): assert_equal(build_few_shot(LIB, "CARD card twice!", 1)[1]["content"], "billing")
`
    }
  }
});
