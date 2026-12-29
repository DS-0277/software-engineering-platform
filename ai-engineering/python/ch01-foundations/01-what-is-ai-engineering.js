/* Python version of lessons/ch01-foundations/01-what-is-ai-engineering.js: the code, and the words that differ. */
window.PY_LESSON('what-is-ai-engineering', {
  examples: [
    py`
# AI is the course's toy model kit. AI.chat works like a (tiny) real chat API.
question = {"role": "user", "content": "Can I return my jacket?"}

# 1. No documents: the model guesses, and sounds sure of itself
guess = AI.chat(messages=[question])
print("Without documents:", guess["text"])

# 2. With the real policy in the prompt, it answers from it and cites it
grounded = AI.chat(
    system="[RET-01] Unworn items can be returned within 30 days of delivery with proof of purchase.",
    messages=[{"role": "user", "content": "Can I return an unworn jacket after 20 days of delivery?"}],
)
print("With the policy:  ", grounded["text"])
print("Tokens used:", grounded["usage"])
`
  ],
  tasks: {
    'wa-validate': {
      instructions: `<p>A model was asked to answer and cite one of the supplied documents with an id in square brackets, like <code>[RET-01]</code>. Write <code>check_citation(answer, allowed_ids)</code> that returns:</p>
          <ul>
            <li><code>"ok"</code> if the answer contains exactly one citation and it is in <code>allowed_ids</code>,</li>
            <li><code>"missing"</code> if there is no citation,</li>
            <li><code>"unknown"</code> if any cited id is not in <code>allowed_ids</code> (a made-up source),</li>
            <li><code>"too many"</code> if it cites more than one (allowed) id.</li>
          </ul>
          <p>A citation looks like <code>[</code> + capital letters + <code>-</code> + digits + <code>]</code>.</p>`,
      hint: "re.findall(r\"\\[([A-Z]+-\\d+)\\]\", answer) returns every cited id, or an empty list if there is none.",
      starter: py`
import re

def check_citation(answer, allowed_ids):
    # find every [ABC-12] style citation, then decide
    pass
`,
      solution: py`
import re

def check_citation(answer, allowed_ids):
    ids = re.findall(r"\[([A-Z]+-\d+)\]", answer)
    if not ids:
        return "missing"
    if any(i not in allowed_ids for i in ids):
        return "unknown"
    if len(ids) > 1:
        return "too many"
    return "ok"
`,
      demo: py`
print(check_citation("Yes, within 30 days. [RET-01]", ["RET-01", "SHP-02"]))  # ok
print(check_citation("Yes, within 60 days.", ["RET-01"]))                     # missing
print(check_citation("Yes. [RET-09]", ["RET-01"]))                            # unknown
`,
      tests: py`
@test("a valid citation")
def _(): assert_equal(check_citation("Yes. [RET-01]", ["RET-01"]), "ok")
@test("no citation")
def _(): assert_equal(check_citation("Yes, within 60 days.", ["RET-01"]), "missing")
@test("a made-up source")
def _(): assert_equal(check_citation("Yes. [RET-09]", ["RET-01"]), "unknown")
@test("two citations")
def _(): assert_equal(check_citation("[RET-01] and [SHP-02]", ["RET-01", "SHP-02"]), "too many")
@test("unknown wins over too many")
def _(): assert_equal(check_citation("[RET-01] [XYZ-1]", ["RET-01"]), "unknown")
@test("works on a real toy model answer")
def _():
    r = AI.chat(system="[RET-01] Unworn items can be returned within 30 days of delivery.", messages=[{"role": "user", "content": "Can unworn items be returned after delivery?"}])
    assert_equal(check_citation(r["text"], ["RET-01"]), "ok")
`
    }
  }
});
