/* Python version of lessons/ch12-multimodal/02-documents-ocr.js: the code, and the words that differ. */
window.PY_LESSON('documents-ocr', {
  examples: [
    py`
import re

# Normalise money so "£1,240.00" and "1240" compare equal.
def money(text):
    digits = re.sub(r"[^0-9.]", "", text)
    return f"{float(digits):.2f}" if digits else None

words = [
    {"text": "Total", "box": [400, 700, 450, 715]},
    {"text": "£1,240.00", "box": [470, 700, 540, 715]},
]
value = "1240"
hit = next((w for w in words if money(w["text"]) == money(value)), None)
print(f"found at {hit['box']}" if hit else "NO EVIDENCE")
`
  ],
  tasks: {
    'dox-ground': {
      instructions: `<p>Write <code>ground(value, words)</code>. <code>words</code> are OCR words <code>{"text": ..., "page": ..., "box": [x0, y0, x1, y1]}</code> in reading order. The value may span several words ("Oak Living Ltd"). Compare case-insensitively, ignoring punctuation except digits, letters and spaces (so "Ltd." matches "Ltd").</p>
          <p>Find the first run of consecutive words on the same page whose texts, joined by spaces and normalised, equal the normalised value. Return <code>{"page": ..., "box": ...}</code> where <code>box</code> is the union of their boxes (min x0, min y0, max x1, max y1), or <code>None</code> if not found.</p>`,
      hint: "Grow a run from each starting word and compare the normalised join.",
      starter: py`
import re

def ground(value, words):
    pass
`,
      solution: py`
import re

def norm(text):
    text = re.sub(r"[^a-z0-9 ]", "", text.lower())
    return " ".join(text.split())

def ground(value, words):
    target = norm(value)
    if not target:
        return None
    for i, first in enumerate(words):
        run, joined = [], ""
        for word in words[i:]:
            if word["page"] != first["page"] or len(joined) > len(target):
                break
            run.append(word)
            joined = norm(joined + " " + word["text"])
            if joined == target:
                x0s, y0s, x1s, y1s = zip(*(w["box"] for w in run))
                return {"page": first["page"], "box": [min(x0s), min(y0s), max(x1s), max(y1s)]}
    return None
`,
      demo: py`
print(ground("Oak Living Ltd", [
    {"text": "Oak", "page": 1, "box": [10, 10, 40, 20]},
    {"text": "Living", "page": 1, "box": [45, 10, 90, 20]},
    {"text": "Ltd.", "page": 1, "box": [95, 10, 120, 20]},
]))
`,
      tests: py`
page = [
    {"text": "Invoice", "page": 1, "box": [10, 5, 60, 15]},
    {"text": "Oak", "page": 1, "box": [10, 20, 40, 30]}, {"text": "Living", "page": 1, "box": [45, 21, 90, 31]}, {"text": "Ltd.", "page": 1, "box": [95, 20, 120, 30]},
    {"text": "Total", "page": 2, "box": [400, 700, 450, 715]}, {"text": "1,240.00", "page": 2, "box": [470, 700, 540, 716]},
]
@test("multi-word value")
def _(): assert_equal(ground("Oak Living Ltd", page), {"page": 1, "box": [10, 20, 120, 31]})
@test("case and punctuation")
def _(): assert_equal(ground("INVOICE", page), {"page": 1, "box": [10, 5, 60, 15]})
@test("numbers with punctuation")
def _(): assert_equal(ground("124000", page), {"page": 2, "box": [470, 700, 540, 716]})
@test("not on the page")
def _(): assert_equal(ground("Pine Furniture", page), None); assert_equal(ground("Oak", page)["page"], 1)
@test("does not cross pages")
def _(): assert_equal(ground("Ltd Total", page), None); assert_equal(ground("Living Ltd", page)["box"], [45, 20, 120, 31])
`
    },
    'dox-project': {
      instructions: `<p>Write <code>decide_invoice(fields, words, min_conf=0.85)</code>. <code>fields</code> is <code>{"supplier": ..., "date": ..., "subtotal": ..., "vat": ..., "total": ...}</code> as strings from a model; <code>words</code> are OCR words <code>{"text": ..., "page": ..., "box": ..., "conf": ...}</code>.</p>
        <ol>
          <li>For each field in that order, find it on the page: a run of consecutive words on one page whose normalised join (lower case; keep only letters, digits and spaces; collapse spaces) equals the normalised value. Money fields (subtotal, vat, total) are compared as numbers with 2 decimals instead, against single words.</li>
          <li>A field with no match gets issue <code>"FIELD: no evidence"</code>. A matched field whose lowest word <code>conf</code> is below <code>min_conf</code> gets <code>"FIELD: low confidence"</code>.</li>
          <li>If subtotal + vat differs from total by more than 0.01: issue <code>"totals do not add up"</code>.</li>
          <li><code>date</code> must be <code>YYYY-MM-DD</code> (a real calendar date) or issue <code>"date: bad format"</code> (after the evidence check).</li>
        </ol>
        <p>Return <code>{"decision": "accept" | "review", "issues": ..., "evidence": ...}</code>, where <code>evidence</code> maps each found field to <code>{"page": ..., "box": ...}</code> (box = union of the words).</p>`,
      hint: "Reuse the grounding search from the exercise, with a money comparison for the amounts. date.fromisoformat raises ValueError for a date that does not exist.",
      starter: py`
import re
from datetime import date

def decide_invoice(fields, words, min_conf=0.85):
    pass
`,
      solution: py`
import re
from datetime import date

MONEY = ("subtotal", "vat", "total")

def norm(text):
    return " ".join(re.sub(r"[^a-z0-9 ]", "", text.lower()).split())

def money(text):
    digits = re.sub(r"[^0-9.]", "", text)
    try:
        return round(float(digits), 2)
    except ValueError:
        return None

def find(key, value, words):
    """The run of words that shows the value, or None."""
    if key in MONEY:
        amount = money(value)
        return next(([w] for w in words if amount is not None and money(w["text"]) == amount), None)
    target = norm(value)
    for i, first in enumerate(words):
        run = []
        for word in words[i:]:
            if word["page"] != first["page"]:
                break
            run.append(word)
            joined = norm(" ".join(w["text"] for w in run))
            if joined == target:
                return run
            if len(joined) > len(target):
                break
    return None

def is_date(text):
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
        return False
    try:
        date.fromisoformat(text)
        return True
    except ValueError:
        return False

def decide_invoice(fields, words, min_conf=0.85):
    issues, evidence = [], {}
    for key in ("supplier", "date", *MONEY):
        run = find(key, fields[key], words)
        if run is None:
            issues.append(f"{key}: no evidence")
            continue
        x0s, y0s, x1s, y1s = zip(*(w["box"] for w in run))
        evidence[key] = {"page": run[0]["page"], "box": [min(x0s), min(y0s), max(x1s), max(y1s)]}
        if min(w["conf"] for w in run) < min_conf:
            issues.append(f"{key}: low confidence")

    subtotal, vat, total = (money(fields[key]) for key in MONEY)
    if None in (subtotal, vat, total) or abs(subtotal + vat - total) > 0.01 + 1e-9:
        issues.append("totals do not add up")
    if not is_date(fields["date"]):
        issues.append("date: bad format")
    return {"decision": "review" if issues else "accept", "issues": issues, "evidence": evidence}
`,
      tests: py`
def word(text, box, conf): return {"text": text, "page": 1, "box": box, "conf": conf}
page = [
    word("Oak", [10, 20, 40, 30], 0.99), word("Living", [45, 20, 90, 30], 0.98), word("Ltd", [95, 20, 120, 30], 0.97),
    word("2026-12-09", [400, 20, 480, 30], 0.95),
    word("£1,033.33", [470, 660, 540, 672], 0.93),
    word("£206.67", [470, 680, 540, 692], 0.7),
    word("£1,240.00", [470, 700, 540, 712], 0.96),
]
good = {"supplier": "Oak Living Ltd", "date": "2026-12-09", "subtotal": "1033.33", "vat": "206.67", "total": "1240.00"}
@test("low confidence goes to review")
def _():
    assert_equal(decide_invoice(good, page), {"decision": "review", "issues": ["vat: low confidence"], "evidence": {
        "supplier": {"page": 1, "box": [10, 20, 120, 30]}, "date": {"page": 1, "box": [400, 20, 480, 30]},
        "subtotal": {"page": 1, "box": [470, 660, 540, 672]}, "vat": {"page": 1, "box": [470, 680, 540, 692]},
        "total": {"page": 1, "box": [470, 700, 540, 712]}}})
@test("accept when all good")
def _(): assert_equal(decide_invoice(good, page, min_conf=0.6)["decision"], "accept")
@test("hallucinated total")
def _(): assert_equal(decide_invoice({**good, "total": "1250.00"}, page, min_conf=0.6)["issues"], ["total: no evidence", "totals do not add up"])
@test("bad date")
def _(): assert_equal(decide_invoice({**good, "date": "2026-02-30"}, page, min_conf=0.6)["issues"], ["date: no evidence", "date: bad format"])
`
    }
  }
});
