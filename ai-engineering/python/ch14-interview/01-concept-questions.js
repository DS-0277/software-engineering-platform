/* Python version of lessons/ch14-interview/01-concept-questions.js: the code, and the words that differ. */
window.PY_LESSON('concept-questions', {
  tasks: {
    'ivq-leitner': {
      instructions: `<p>Write <code>review(cards, results, boxes=5, every=(1, 2, 4, 8, 16))</code>. Each card is <code>{"id": ..., "box": ..., "last": ...}</code> (box 1 to <code>boxes</code>, <code>last</code> is the day it was last reviewed). <code>results</code> is <code>{"day": ..., "answers": {id: True or False}}</code> for the cards reviewed today.</p>
<ul>
<li>A card answered <code>True</code> moves up one box (at most <code>boxes</code>); <code>False</code> goes back to box 1. Both set <code>last</code> to the day.</li>
<li>Cards not answered keep their box and <code>last</code>.</li>
</ul>
<p>Return <code>{"cards": ..., "due": ...}</code>: the updated cards (new dicts, same order), and the ids of cards due <b>tomorrow</b> (day + 1), meaning <code>last + every[box - 1] &lt;= day + 1</code>, in card order.</p>`,
      hint: "{**card, \"last\": day} makes a changed copy of a card. Then filter by the next review day.",
      starter: py`
def review(cards, results, boxes=5, every=(1, 2, 4, 8, 16)):
    pass
`,
      solution: py`
def review(cards, results, boxes=5, every=(1, 2, 4, 8, 16)):
    day, answers = results["day"], results["answers"]
    out = []
    for card in cards:
        if card["id"] in answers:
            box = min(boxes, card["box"] + 1) if answers[card["id"]] else 1
            out.append({**card, "box": box, "last": day})
        else:
            out.append({**card})
    due = [c["id"] for c in out if c["last"] + every[c["box"] - 1] <= day + 1]
    return {"cards": out, "due": due}
`,
      tests: py`
def go():
    cards = [{"id": "rag", "box": 1, "last": 9}, {"id": "hnsw", "box": 2, "last": 9}, {"id": "lora", "box": 5, "last": 2}, {"id": "mcp", "box": 3, "last": 8}]
    return cards, review(cards, {"day": 10, "answers": {"rag": True, "hnsw": False, "lora": True}})
@test("boxes move")
def _(): assert_equal([c["box"] for c in go()[1]["cards"]], [2, 1, 5, 3])
@test("last updated only when answered")
def _(): assert_equal([c["last"] for c in go()[1]["cards"]], [10, 10, 10, 8])
@test("due tomorrow")
def _(): assert_equal(go()[1]["due"], ["hnsw"])
@test("input not changed")
def _(): cards, r = go(); assert_equal([cards[0]["box"], r["cards"][0]["box"]], [1, 2])
`
    },
    'ivq-project': {
      instructions: `<p>Write <code>grade_answer(answer, rubric)</code> to self-check practice answers. <code>rubric</code> is a list of <code>{"part": ..., "any": [phrases], "weight": ...}</code>, where a part is covered if the answer contains <b>any</b> of its phrases (case-insensitive, as whole words or phrases: the phrase must not be part of a longer word).</p>
        <p>Also apply penalties: if the answer has more than 180 words, add the note <code>"too long"</code>; if it contains any of the words <code>basically</code>, <code>obviously</code> or <code>magic</code>, add <code>"vague words"</code>. Each note subtracts 0.1 from the score.</p>
        <p>Return <code>{"score": ..., "covered": ..., "missing": ..., "notes": ...}</code>: <code>score</code> is the sum of covered weights ÷ total weight, minus penalties, not below 0, rounded to 2 decimals; <code>covered</code> and <code>missing</code> list parts in rubric order.</p>`,
      hint: "Turn everything except letters, digits and hyphens into spaces, and pad the text with a space on both sides. Then whole-word matching is a simple in.",
      starter: py`
import re

def grade_answer(answer, rubric):
    pass
`,
      solution: py`
import re

def grade_answer(answer, rubric):
    words = re.sub(r"[^a-z0-9\s-]", " ", answer.lower()).split()
    text = f" {' '.join(words)} "

    def has(phrase):
        return f" {phrase.lower()} " in text

    covered, missing, got = [], [], 0
    for row in rubric:
        if any(has(phrase) for phrase in row["any"]):
            covered.append(row["part"])
            got += row["weight"]
        else:
            missing.append(row["part"])

    notes = []
    if len(answer.split()) > 180:
        notes.append("too long")
    if any(has(word) for word in ("basically", "obviously", "magic")):
        notes.append("vague words")

    total = sum(row["weight"] for row in rubric)
    score = max(0, round(got / total - 0.1 * len(notes), 2))
    return {"score": score, "covered": covered, "missing": missing, "notes": notes}
`,
      tests: py`
rubric = [
    {"part": "definition", "any": ["cross-encoder", "scores each pair"], "weight": 1},
    {"part": "trade-off", "any": ["slower", "latency", "too slow"], "weight": 1},
    {"part": "pipeline", "any": ["candidates", "top 50", "rerank"], "weight": 1},
    {"part": "measurement", "any": ["golden set", "eval", "measure"], "weight": 2},
]
PARTS = ["definition", "trade-off", "pipeline", "measurement"]
@test("strong answer")
def _(): assert_equal(grade_answer("A reranker is a cross-encoder. It is slower, so we take 50 candidates and measure on a golden set.", rubric), {"score": 1, "covered": PARTS, "missing": [], "notes": []})
@test("weak answer with vague words")
def _(): assert_equal(grade_answer("It basically makes results better, like magic.", rubric), {"score": 0, "covered": [], "missing": PARTS, "notes": ["vague words"]})
@test("whole words only")
def _(): assert_equal(grade_answer("We evaluate latency.", rubric)["covered"], ["trade-off"])
@test("partial")
def _(): assert_equal(grade_answer("Rerank the candidates; evals tell you if it helped. Obviously.", rubric)["score"], 0.1)
`
    }
  }
});
