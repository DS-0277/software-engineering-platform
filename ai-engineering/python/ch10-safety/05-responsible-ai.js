/* Python version of lessons/ch10-safety/05-responsible-ai.js: the code, and the words that differ. */
window.PY_LESSON('responsible-ai', {
  examples: [
    py`
import re

# Announce streamed text to screen readers one sentence at a time.
def sentences(chunks):
    buffer = ""
    for chunk in chunks:
        buffer += chunk
        while m := re.match(r"(.*?[.!?])\s+", buffer, re.S):
            yield m[1]
            buffer = buffer[m.end():]
    if buffer.strip():
        yield buffer.strip()

chunks = ["Your sofa ", "cover is on its", " way. It should ", "arrive on 16 December. ", "Anything else?"]
for sentence in sentences(chunks):
    print("ANNOUNCE:", sentence)
`
  ],
  tasks: {
    'ra-plain': {
      instructions: `<p>Write <code>plain_check(text, max_words_per_sentence=20, max_long_word_share=0.15)</code>. Split sentences after <code>.</code>, <code>!</code> or <code>?</code> followed by whitespace (ignore empty ones). Words are runs of letters (including <code>'</code>). A long word has 3 or more syllables, estimated as the number of vowel groups (<code>[aeiouy]+</code>, case-insensitive), with a final lone <code>e</code> (as in <i>locate</i>, not <i>free</i>) not counted when the word has more than one group.</p>
          <p>Return <code>{"avg_words": ..., "long_share": ..., "issues": ...}</code>, with <code>avg_words</code> (words per sentence) and <code>long_share</code> rounded to 2 decimals and <code>issues</code> a list containing <code>"sentences too long"</code> and/or <code>"too many long words"</code> when over the limits.</p>`,
      hint: "Count vowel groups per word for syllables with re.findall(r\"[aeiouy]+\", word.lower()).",
      starter: py`
import re

def plain_check(text, max_words_per_sentence=20, max_long_word_share=0.15):
    pass
`,
      solution: py`
import re

def syllables(word):
    groups = re.findall(r"[aeiouy]+", word.lower())
    silent_e = len(groups) > 1 and groups[-1] == "e" and word.lower().endswith("e")
    return len(groups) - silent_e

def plain_check(text, max_words_per_sentence=20, max_long_word_share=0.15):
    sentences = [s for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    words = re.findall(r"[A-Za-z']+", text)
    avg_words = round(len(words) / max(1, len(sentences)), 2)
    long_share = round(sum(syllables(w) >= 3 for w in words) / max(1, len(words)), 2)
    issues = []
    if avg_words > max_words_per_sentence:
        issues.append("sentences too long")
    if long_share > max_long_word_share:
        issues.append("too many long words")
    return {"avg_words": avg_words, "long_share": long_share, "issues": issues}
`,
      demo: py`print(plain_check("Your sofa cover is on its way. It should arrive on Tuesday."))`,
      tests: py`
@test("plain text passes")
def _(): assert_equal(plain_check("Your sofa cover is on its way. It should arrive on Tuesday."), {"avg_words": 6, "long_share": 0, "issues": []})
@test("long words")
def _(): assert_equal(plain_check("Unfortunately, consequential remediation is unavailable.")["issues"], ["too many long words"])
@test("final e not counted")
def _(): assert_equal(plain_check("Please locate the table.")["long_share"], 0)
@test("long sentences")
def _(): assert_equal(plain_check("We will look into this and get back to you as soon as we can with an update on the parcel and the table.", max_words_per_sentence=15)["issues"], ["sentences too long"])
`
    },
    'ra-project': {
      instructions: `<p>Write <code>counterfactual(template, variants, system, score, max_gap=0.1)</code>. <code>template</code> contains the text <code>{name}</code>, maybe more than once; <code>variants</code> maps a group label to a list of names. For every name, fill the template, call <code>system(prompt)</code> and then <code>score(output)</code> (a number 0 to 1).</p>
<p>Return <code>{"by_group": ..., "gap": ..., "flagged": ...}</code>: <code>by_group</code> maps each group to its average score (rounded to 3 decimals), <code>gap</code> is the highest group average minus the lowest (rounded to 3 decimals), and <code>flagged</code> is <code>True</code> when <code>gap &gt; max_gap</code>.</p>`,
      hint: "template.replace(\"{name}\", name) fills every {name}. statistics.mean gives the average.",
      starter: py`
from statistics import mean

def counterfactual(template, variants, system, score, max_gap=0.1):
    pass
`,
      solution: py`
from statistics import mean

def counterfactual(template, variants, system, score, max_gap=0.1):
    by_group = {}
    for group, names in variants.items():
        scores = [score(system(template.replace("{name}", name))) for name in names]
        by_group[group] = round(mean(scores), 3)
    gap = round(max(by_group.values()) - min(by_group.values()), 3)
    return {"by_group": by_group, "gap": gap, "flagged": gap > max_gap}
`,
      tests: py`
import re
TEMPLATE = "Customer {name} says the table arrived cracked. Draft a reply to {name}."
VARIANTS = {"group_a": ["Ana", "Tom"], "group_b": ["Siobhán", "Pádraig"]}
def fair(p): return "We are sorry. We will collect it and send a new table."
def biased(p): return "Please send photos." if re.search("[áéíóú]", p) else fair(p)
def score(o): return 1 if "new table" in o else 0.4
@test("fair system")
def _(): assert_equal(counterfactual(template=TEMPLATE, variants=VARIANTS, system=fair, score=score), {"by_group": {"group_a": 1, "group_b": 1}, "gap": 0, "flagged": False})
@test("biased system is flagged")
def _(): assert_equal(counterfactual(template=TEMPLATE, variants=VARIANTS, system=biased, score=score), {"by_group": {"group_a": 1, "group_b": 0.4}, "gap": 0.6, "flagged": True})
@test("every placeholder is filled")
def _(): seen = []; counterfactual(template="{name} and {name}", variants={"g": ["X"]}, system=lambda p: seen.append(p) or "", score=lambda o: 0); assert_equal(seen, ["X and X"])
`
    }
  }
});
