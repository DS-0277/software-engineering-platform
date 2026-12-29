/* Python version of lessons/ch13-customising/02-tuning-in-practice.js: the code, and the words that differ. */
window.PY_LESSON('tuning-in-practice', {
  examples: [
    py`
# Trainable LoRA parameters versus full fine-tuning for the attention matrices.
def lora_params(layers, d, rank, matrices=4):
    lora = layers * matrices * rank * (d + d)
    full = layers * matrices * d * d
    return f"{lora:>11,} trained instead of {full:,} ({lora / full:.2%})"

print("rank 8 ", lora_params(layers=32, d=4096, rank=8))
print("rank 64", lora_params(layers=32, d=4096, rank=64))
`
  ],
  tasks: {
    'tune-prep': {
      instructions: `<p>Write <code>prepare(examples, categories, val_share=0.1)</code>. Each example is <code>{"input": ..., "output": ...}</code> where <code>output</code> is a JSON string like <code>'{"category": "damage"}'</code>.</p>
<ol>
<li>Drop examples whose output does not parse as JSON or whose <code>category</code> is not in <code>categories</code> (count them as <code>invalid</code>).</li>
<li>Drop duplicates: the same <code>input</code> after trimming and lower-casing, keeping the first (count them as <code>duplicates</code>).</li>
<li>Find conflicts: inputs that appeared with different categories. Drop <b>every</b> example with such an input, including the first, and count the distinct conflicting inputs as <code>conflicts</code>. (Check conflicts before dropping duplicates.)</li>
<li>Split the rest in order: the last <code>round(n * val_share)</code> go to <code>val</code>, the rest to <code>train</code>.</li>
</ol>
<p>Return <code>{"train": ..., "val": ..., "invalid": ..., "duplicates": ..., "conflicts": ...}</code>, where train and val hold the original examples.</p>`,
      hint: "Validate, then find conflicting keys, then dedupe the rest, then split. Careful: rows[-0:] is the whole list, so split at len(rows) - n_val.",
      starter: py`
import json

def prepare(examples, categories, val_share=0.1):
    pass
`,
      solution: py`
import json
from collections import defaultdict

def category_of(example):
    try:
        return json.loads(example["output"])["category"]
    except (json.JSONDecodeError, KeyError, TypeError):
        return None

def prepare(examples, categories, val_share=0.1):
    valid, seen_as = [], defaultdict(set)       # input -> the categories it appeared with
    for example in examples:
        category = category_of(example)
        if category not in categories:
            continue
        key = example["input"].strip().lower()
        valid.append((key, example))
        seen_as[key].add(category)
    conflicts = {key for key, found in seen_as.items() if len(found) > 1}

    kept, duplicates = {}, 0
    for key, example in valid:
        if key in conflicts:
            continue
        if key in kept:
            duplicates += 1
        else:
            kept[key] = example

    rows = list(kept.values())
    split = len(rows) - round(len(rows) * val_share)
    return {
        "train": rows[:split],
        "val": rows[split:],
        "invalid": len(examples) - len(valid),
        "duplicates": duplicates,
        "conflicts": len(conflicts),
    }
`,
      tests: py`
import json
C = ["damage", "delivery", "refund"]
def ex(text, cat): return {"input": text, "output": "not json" if cat is None else json.dumps({"category": cat})}
data = [ex("Leg snapped", "damage"), ex("Where is my sofa?", "delivery"), ex("leg snapped ", "damage"), ex("Money back please", "refund"), ex("Late and broken", "damage"), ex("late and broken", "delivery"), ex("Bad", None), ex("Hello", "greeting"), ex("Scratched top", "damage"), ex("Arrives when?", "delivery"), ex("Refund my chair", "refund")]
@test("counts")
def _(): r = prepare(data, C, val_share=0.25); assert_equal([r["invalid"], r["duplicates"], r["conflicts"], len(r["train"]), len(r["val"])], [2, 1, 1, 4, 2])
@test("split keeps order")
def _(): assert_equal([e["input"] for e in prepare(data, C, val_share=0.25)["val"]], ["Arrives when?", "Refund my chair"])
@test("no validation set")
def _(): r = prepare([ex("a", "refund")], C); assert_equal([len(r["train"]), r["val"]], [1, []])
`
    },
    'tune-project': {
      instructions: `<p>Write <code>build_distill_set(items, validate, min_conf=0.8, per_category_cap=None)</code>. Each item is <code>{"input": ..., "teacher": {"output": ..., "conf": ...}, "label": ...}</code>, where <code>label</code> is missing when there is no human label. <code>validate(output)</code> returns the parsed category, or <code>None</code> if the output is invalid.</p>
<ul>
<li>Reject with reason <code>"invalid"</code> if validate returns <code>None</code>; else <code>"disagrees"</code> if there is a label and it differs from the category; else <code>"low confidence"</code> if there is no label and <code>conf</code> &lt; <code>min_conf</code>. Labelled items that agree are kept whatever their confidence.</li>
<li>Keep at most <code>per_category_cap</code> items per category, in input order (<code>None</code> means no cap); extra ones get reason <code>"over cap"</code>.</li>
</ul>
<p>Return <code>{"kept": ..., "rejected": ..., "by_category": ...}</code>: <code>kept</code> is <code>[{"input": ..., "output": ...}]</code>, <code>rejected</code> counts reasons (only reasons that occurred), and <code>by_category</code> counts kept items per category.</p>`,
      hint: "Apply the checks in order; the cap check comes last. A Counter counts both the reasons and the categories.",
      starter: py`
from collections import Counter

def build_distill_set(items, validate, min_conf=0.8, per_category_cap=None):
    pass
`,
      solution: py`
from collections import Counter

def build_distill_set(items, validate, min_conf=0.8, per_category_cap=None):
    kept, rejected, by_category = [], Counter(), Counter()
    for item in items:
        output, conf = item["teacher"]["output"], item["teacher"]["conf"]
        category, label = validate(output), item.get("label")
        if category is None:
            rejected["invalid"] += 1
        elif label is not None and label != category:
            rejected["disagrees"] += 1
        elif label is None and conf < min_conf:
            rejected["low confidence"] += 1
        elif per_category_cap is not None and by_category[category] >= per_category_cap:
            rejected["over cap"] += 1
        else:
            by_category[category] += 1
            kept.append({"input": item["input"], "output": output})
    return {"kept": kept, "rejected": dict(rejected), "by_category": dict(by_category)}
`,
      tests: py`
import json
def validate(output):
    try: category = json.loads(output)["category"]
    except json.JSONDecodeError: return None
    return category if category in ("damage", "delivery", "refund") else None
def t(cat, conf): return {"output": json.dumps({"category": cat}) if cat else "{oops", "conf": conf}
items = [
    {"input": "a", "teacher": t("damage", 0.95)},
    {"input": "b", "teacher": t("delivery", 0.6)},
    {"input": "c", "teacher": t("refund", 0.5), "label": "refund"},
    {"input": "d", "teacher": t("damage", 0.9), "label": "delivery"},
    {"input": "e", "teacher": t(None, 0.99)},
    {"input": "f", "teacher": t("damage", 0.85)},
    {"input": "g", "teacher": t("damage", 0.99)},
]
@test("filters and caps")
def _():
    r = build_distill_set(items, validate, per_category_cap=2)
    assert_equal(r["kept"], [{"input": "a", "output": '{"category": "damage"}'}, {"input": "c", "output": '{"category": "refund"}'}, {"input": "f", "output": '{"category": "damage"}'}])
    assert_equal(r["rejected"], {"low confidence": 1, "disagrees": 1, "invalid": 1, "over cap": 1})
    assert_equal(r["by_category"], {"damage": 2, "refund": 1})
@test("no cap")
def _(): assert_equal(build_distill_set(items, validate)["by_category"], {"damage": 3, "refund": 1})
@test("lower threshold keeps more")
def _(): assert_equal(len(build_distill_set(items, validate, min_conf=0.5)["kept"]), 5)
`
    }
  }
});
