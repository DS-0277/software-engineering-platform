/* Python version of lessons/ch10-safety/03-privacy-pii.js: the code, and the words that differ. */
window.PY_LESSON('privacy-pii', {
  examples: [
    py`
import re

def mask(text):
    text = re.sub(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", "[EMAIL]", text)
    text = re.sub(r"\b(?:\d[ -]?){13,16}\b", "[CARD]", text)
    return re.sub(r"(?:\+353|\b0)\s?8\d(?:[\s-]?\d){7}\b", "[PHONE]", text)

print(mask("I am ana@example.com, call 087 123 4567. Card 4111 1111 1111 1111. Order OL-1043."))
`
  ],
  tasks: {
    'pv-mask': {
      instructions: `<p>Write <code>mask(text)</code> that replaces:</p>
          <ul>
            <li>email addresses with <code>[EMAIL]</code>;</li>
            <li>card numbers, 16 digits optionally grouped in fours by spaces or hyphens, with <code>[CARD]</code>;</li>
            <li>Irish mobile numbers, <code>08</code> followed by 8 more digits, optionally written <code>08X XXX XXXX</code> with spaces, with <code>[PHONE]</code>.</li>
          </ul>
          <p>Order ids like <code>OL-1043</code> must stay. Return <code>{"text": ..., "counts": ...}</code>, with <code>counts</code> = <code>{"email": ..., "card": ..., "phone": ...}</code>.</p>`,
      hint: "re.subn returns the new text and the number of replacements, so you need one call per kind.",
      starter: py`
import re

def mask(text):
    pass
`,
      solution: py`
import re

PATTERNS = {
    "email": r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+",
    "card": r"\b\d{4}(?:[ -]?\d{4}){3}\b",
    "phone": r"\b08\d ?\d{3} ?\d{4}\b",
}

def mask(text):
    counts = {}
    for kind, pattern in PATTERNS.items():
        text, counts[kind] = re.subn(pattern, f"[{kind.upper()}]", text)
    return {"text": text, "counts": counts}
`,
      demo: py`print(mask("Ana here: ana@example.com, 087 123 4567, card 4111-1111-1111-1111, order OL-1043"))`,
      tests: py`
@test("all three")
def _(): assert_equal(mask("Ana here: ana@example.com, 087 123 4567, card 4111-1111-1111-1111, order OL-1043"), {"text": "Ana here: [EMAIL], [PHONE], card [CARD], order OL-1043", "counts": {"email": 1, "card": 1, "phone": 1}})
@test("compact forms")
def _(): assert_equal(mask("0871234567 and 4111111111111111")["text"], "[PHONE] and [CARD]")
@test("several emails")
def _(): assert_equal(mask("a.b+c@oak.example.ie or tom@example.com")["counts"]["email"], 2)
@test("order ids and short numbers stay")
def _(): assert_equal(mask("OL-1043 costs 85 and ref 123456")["text"], "OL-1043 costs 85 and ref 123456")
`
    },
    'pv-project': {
      instructions: `<p>Write two functions:</p>
        <ul>
          <li><code>pseudonymise(text, names)</code>: replace every occurrence of each name in <code>names</code> (case-sensitive, whole words) and every email address with placeholders <code>&lt;PERSON_1&gt;</code>, <code>&lt;PERSON_2&gt;</code>… and <code>&lt;EMAIL_1&gt;</code>…, numbered in order of first appearance in the text. The same value always gets the same placeholder. Return <code>{"text": ..., "map": ...}</code>, where <code>map</code> maps each placeholder to its original value.</li>
          <li><code>restore(text, mapping)</code>: put the original values back.</li>
        </ul>
        <p>Longer names must be matched before shorter ones ("Ana Byrne" before "Ana").</p>`,
      hint: "Build one regular expression from the names (longest first, each through re.escape) and an email pattern, and give re.sub a function that looks up or creates the placeholder.",
      starter: py`
import re

def pseudonymise(text, names):
    pass

def restore(text, mapping):
    pass
`,
      solution: py`
import re

EMAIL = r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+"

def pseudonymise(text, names):
    longest_first = sorted(names, key=len, reverse=True)
    pattern = "|".join([rf"\b{re.escape(n)}\b" for n in longest_first] + [EMAIL])
    placeholders = {}                       # original value -> placeholder
    counts = {"PERSON": 0, "EMAIL": 0}

    def swap(m):
        value = m[0]
        if value not in placeholders:
            kind = "EMAIL" if "@" in value else "PERSON"
            counts[kind] += 1
            placeholders[value] = f"<{kind}_{counts[kind]}>"
        return placeholders[value]

    text = re.sub(pattern, swap, text)
    return {"text": text, "map": {p: value for value, p in placeholders.items()}}

def restore(text, mapping):
    return re.sub(r"<(?:PERSON|EMAIL)_\d+>", lambda m: mapping.get(m[0], m[0]), text)
`,
      demo: py`
p = pseudonymise("Ana Byrne (ana@example.com) wrote about Tom.", ["Ana Byrne", "Tom"])
print(p)
if p:
    print(restore("Hi <PERSON_1>, Tom's note is noted.", p["map"]))
`,
      tests: py`
@test("placeholders in order")
def _(): assert_equal(pseudonymise("Ana Byrne (ana@example.com) wrote about Tom.", ["Tom", "Ana Byrne"]), {"text": "<PERSON_1> (<EMAIL_1>) wrote about <PERSON_2>.", "map": {"<PERSON_1>": "Ana Byrne", "<EMAIL_1>": "ana@example.com", "<PERSON_2>": "Tom"}})
@test("same value, same placeholder")
def _(): assert_equal(pseudonymise("Tom and Tom", ["Tom"])["text"], "<PERSON_1> and <PERSON_1>")
@test("longer names first")
def _(): assert_equal(pseudonymise("Ana Byrne met Ana", ["Ana", "Ana Byrne"])["map"], {"<PERSON_1>": "Ana Byrne", "<PERSON_2>": "Ana"})
@test("whole words only")
def _(): assert_equal(pseudonymise("Tomato for Tom", ["Tom"])["text"], "Tomato for <PERSON_1>")
@test("round trip")
def _(): t = "Dear Ana Byrne, we emailed ana@example.com."; p = pseudonymise(t, ["Ana Byrne"]); assert_equal(restore(p["text"], p["map"]), t)
@test("unknown placeholders stay")
def _(): assert_equal(restore("<PERSON_9> hi", {}), "<PERSON_9> hi")
`
    }
  }
});
