/* Python version of lessons/ch10-safety/04-hallucinations.js: the code, and the words that differ. */
window.PY_LESSON('hallucinations', {
  examples: [
    py`
import re

# Flag numbers in an answer that appear in none of the sources.
def numbers(text):
    return [n.replace(",", "") for n in re.findall(r"\d+(?:[.,]\d+)?", text)]

def unsupported_numbers(answer, sources):
    known = {n for source in sources for n in numbers(source)}
    return [n for n in numbers(answer) if n not in known]

sources = ["Mattresses can be returned within 100 nights. Collection costs 25 euro."]
print(unsupported_numbers("You have 100 nights to return it, and collection is free within 30 days.", sources))
`
  ],
  tasks: {
    'hl-cites': {
      instructions: `<p>An answer cites sources as <code>[1]</code>, <code>[2]</code>… Write <code>check_citations(answer, source_count)</code>. Split the answer into sentences (split after <code>.</code>, <code>!</code> or <code>?</code> followed by a space; trim each). Return:</p>
          <ul>
            <li><code>invalid</code>: cited numbers outside 1…<code>source_count</code>, unique, in order of first appearance;</li>
            <li><code>uncited</code>: the sentences that contain a digit but no citation (specific claims need a source);</li>
            <li><code>ok</code>: true if both lists are empty.</li>
          </ul>`,
      hint: "Find citations with re.findall(r\"\\[(\\d+)\\]\", sentence). A sentence without citations that still matches \\d is uncited.",
      starter: py`
import re

def check_citations(answer, source_count):
    pass
`,
      solution: py`
import re

def check_citations(answer, source_count):
    invalid, uncited = [], []
    for sentence in re.split(r"(?<=[.!?])\s+", answer.strip()):
        cites = [int(n) for n in re.findall(r"\[(\d+)\]", sentence)]
        for c in cites:
            if not 1 <= c <= source_count and c not in invalid:
                invalid.append(c)
        if not cites and re.search(r"\d", sentence):
            uncited.append(sentence)
    return {"invalid": invalid, "uncited": uncited, "ok": not invalid and not uncited}
`,
      demo: py`print(check_citations("Returns take 100 nights [1]. Collection costs 25 euro. See also [5].", 2))`,
      tests: py`
@test("example")
def _(): assert_equal(check_citations("Returns take 100 nights [1]. Collection costs 25 euro. See also [5].", 2), {"invalid": [5], "uncited": ["Collection costs 25 euro."], "ok": False})
@test("all good")
def _(): assert_equal(check_citations("It ships in 3 days [2]. Thanks!", 2)["ok"], True)
@test("zero is invalid, duplicates once")
def _(): assert_equal(check_citations("A [0]. B [0] [3].", 2)["invalid"], [0, 3])
@test("sentences without numbers need no citation")
def _(): assert_equal(check_citations("We are sorry. Please wait?", 1)["uncited"], [])
`
    },
    'hl-project': {
      instructions: `<p>Write <code>async def consistent_answer(ask, n=5, min_agreement=0.6)</code>. <code>ask(i)</code> is an async function that returns a string answer, or the string <code>"NOT_IN_SOURCES"</code>.</p>
<ul>
  <li>Call <code>ask(i)</code> for i = 0…n−1 in parallel.</li>
  <li>Group answers that are equal after trimming and lower-casing. The top group is the largest (ties: the group seen first).</li>
  <li><code>agreement</code> = top group size ÷ n, rounded to 2 decimals.</li>
  <li>If the top group is <code>"not_in_sources"</code>, return <code>{"status": "abstain", "answer": None, "agreement": ...}</code>.</li>
  <li>If <code>agreement &lt; min_agreement</code>, return <code>{"status": "unsure", "answer": None, "agreement": ...}</code>.</li>
  <li>Otherwise return <code>{"status": "answered", "answer": ..., "agreement": ...}</code>, where <code>answer</code> is the <b>original</b> text of the first answer in the top group.</li>
</ul>`,
      hint: "Clean every answer into a second list and count that with Counter; most_common keeps first-seen order on ties. The index of the winner in the cleaned list gives the original text.",
      starter: py`
import asyncio
from collections import Counter

async def consistent_answer(ask, n=5, min_agreement=0.6):
    pass
`,
      solution: py`
import asyncio
from collections import Counter

async def consistent_answer(ask, n=5, min_agreement=0.6):
    answers = await asyncio.gather(*(ask(i) for i in range(n)))
    cleaned = [a.strip().lower() for a in answers]
    top, count = Counter(cleaned).most_common(1)[0]
    agreement = round(count / n, 2)
    if top == "not_in_sources":
        return {"status": "abstain", "answer": None, "agreement": agreement}
    if agreement < min_agreement:
        return {"status": "unsure", "answer": None, "agreement": agreement}
    return {"status": "answered", "answer": answers[cleaned.index(top)], "agreement": agreement}
`,
      demo: py`
replies = ["100 nights", "100 Nights ", "30 days", "100 nights", "NOT_IN_SOURCES"]

async def ask(i):
    return replies[i]

print(asyncio.run(consistent_answer(ask)))
`,
      tests: py`
import asyncio
def atest(name): return lambda check: test(name)(lambda: asyncio.run(check()))
def says(*answers):
    async def ask(i): return answers[i]
    return ask
@atest("answered")
async def _(): assert_equal(await consistent_answer(says("100 nights", "100 Nights ", "30 days", "100 nights", "NOT_IN_SOURCES")), {"status": "answered", "answer": "100 nights", "agreement": 0.6})
@atest("unsure")
async def _(): assert_equal(await consistent_answer(says("a", "b", "a", "c", "d")), {"status": "unsure", "answer": None, "agreement": 0.4})
@atest("abstain wins")
async def _(): assert_equal(await consistent_answer(says("NOT_IN_SOURCES", "x", "not_in_sources", "y", "NOT_IN_SOURCES")), {"status": "abstain", "answer": None, "agreement": 0.6})
@atest("tie goes to the first group")
async def _(): assert_equal(await consistent_answer(says("b", "a", "a", "b"), n=4, min_agreement=0.5), {"status": "answered", "answer": "b", "agreement": 0.5})
@atest("runs in parallel")
async def _():
    live = [0, 0]
    async def ask(i): live[0] += 1; live[1] = max(live); await asyncio.sleep(0.02); live[0] -= 1; return "x"
    await consistent_answer(ask, n=3); assert_equal(live[1], 3)
`
    }
  }
});
