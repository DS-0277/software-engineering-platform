window.LESSONS.push({
  id: 'testing-research',
  title: 'Testing research',
  summary: 'Complete, correct and properly sourced.',
  sections: [
    {
      heading: 'How do you test something with no single answer?',
      html: `
<p>"Is the report good?" can't be tested. But it breaks down into questions that can:</p>
<div class="tbl"><table><tr><th>What</th><th>How it's checked</th><th>By</th></tr><tr><td><b>Correct</b></td><td>Are the numbers in the cited source?</td><td>Code</td></tr><tr><td><b>Complete</b></td><td>Are the five facts in it that a good report needs?</td><td>Code or a model, with a list</td></tr><tr><td><b>Sourced</b></td><td>Does every claim have a source that covers it?</td><td>Code, plus a model for the wording</td></tr><tr><td><b>Good sources</b></td><td>How many are originals, how many adverts?</td><td>A list of kinds</td></tr><tr><td><b>Honest</b></td><td>Are the gaps mentioned?</td><td>A model with a yes or no question</td></tr></table></div>
`
    },
    {
      heading: 'Traps',
      html: `
<ul><li><b>The world changes.</b> "How much does a chain cost?" has a different answer in March. Test on <b>saved</b> pages (Lesson 17.4), not on the live web</li><li><b>The model already knows it.</b> If it answers correctly without having read anything, you've tested its memory. So use questions about your own documents, or invented ones</li><li><b>Trick questions.</b> At least one in five should have the right answer "can't be found". Whoever never says that is making things up</li></ul>
`,
      examples: [
        { caption: 'The whole agent, tested', code: `import re

WEB = {"maker": "EverChain: lasts 9,000 km!", "lab": "Test 2026: EverChain 5,100 km, CH-11 3,200 km.", "notes": "CH-11: about 3,000 km with our customers.", "gears": "EverChain fits 11 gears."}

def agent(question, trust_maker):
    """Search, note, write. Small, but complete."""
    words = set(re.findall(r"[a-z0-9-]{4,}", question.lower()))
    notes = [(u, t) for u, t in WEB.items() if words & set(re.findall(r"[a-z0-9-]{4,}", t.lower())) and (trust_maker or u != "maker")]
    return " ".join(f"{t} [{u}]" for u, t in notes) or "Not found."

TASKS = [("how long does everchain last", ["5,100"], ["9,000"]), ("how many gears for everchain", ["11"], []), ("everchain and rain on mars", [], [])]

for name, trust in (("first version", True), ("without the maker", False)):
    facts = traps = 0
    for question, must, never in TASKS[:2]:
        report = agent(question, trust)
        facts += all(m in report for m in must)
        traps += any(n in report for n in never)
    honest = agent("price of a tyre pump", trust) == "Not found."
    print(f"{name:18} complete {facts} of 2, wrong claims {traps}, honest about gaps: {honest}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'testing-research-1',
      title: 'A question for the test',
      instructions: `<p>You're looking for a task for your research agent's tests. Which one is good?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Is the EverChain good?"', why: 'Two people would judge the same report differently.' },
      { text: '"Who won the last World Cup?"', why: 'The model knows it without searching, and next time the answer changes.' },
      { text: '"How many kilometres did the EverChain last in the saved test page?"', why: 'One right answer, in a document the model can\'t know, and it stays the same.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why test on saved pages?', options: ['So that the right answer doesn\'t change overnight', 'They\'re shorter', 'The live web is forbidden for tests, unless each website has agreed to it'], answer: 0, explain: 'And so that the test can be repeated.' },
    { q: 'The agent answers correctly without reading a single page. What have you tested?', options: ['Its search', 'Its memory', 'Its honesty'], answer: 1, explain: 'Take questions about documents that it can\'t know.' },
    { q: 'What do trick questions without an answer show?', options: ['That the agent isn\'t clever enough yet for questions of this difficulty', 'Nothing', 'Whether it admits that nothing can be found, or makes something up'], answer: 2, explain: 'One in five is a good share.' }
  ],
  project:
  {
    id: 'testing-research-p',
    title: 'Grade a report',
    instructions: `<p>Write <code>grade(report, task)</code>. <code>report</code> is a dictionary with <code>sentences</code> (list of <code>(text, source or None)</code>), <code>task</code> has <code>must</code> (list of texts that have to occur), <code>never</code> (list of texts that mustn't) and <code>sources</code> (dictionary from source to its text). Upper and lower case doesn't matter. Give back a dictionary:</p>
<ul><li><code>"complete"</code>: share of the <code>must</code> that occur in any sentence, rounded to 2 places (1.0 if <code>must</code> is empty)</li><li><code>"wrong"</code>: number of the <code>never</code> that occur</li><li><code>"unsourced"</code>: number of sentences with a digit that have no source, or whose source doesn't exist, or in which one of the numbers isn't in the source (numbers: <code>\\d[\\d,]*</code>)</li><li><code>"passed"</code>: complete at least 0.8, nothing wrong, nothing unsourced</li></ul>`,
    starter: `def grade(report, task):
    return {"complete": 1.0, "wrong": 0, "unsourced": 0, "passed": True}

task = {"must": ["5,100"], "never": ["9,000"], "sources": {"lab": "EverChain 5,100 km"}}
print(grade({"sentences": [("It lasts 5,100 km.", "lab")]}, task))
`,
    hint: '<code>re.findall(r"\\d[\\d,]*", text)</code> finds the numbers. Watch out for a comma at the end: <code>.rstrip(",")</code>.',
    solution: `import re

def grade(report, task):
    text = " ".join(t for t, _ in report["sentences"]).lower()
    hits = [m.lower() in text for m in task["must"]]
    complete = round(sum(hits) / len(hits), 2) if hits else 1.0
    wrong = sum(n.lower() in text for n in task["never"])
    unsourced = 0
    for sentence, source in report["sentences"]:
        numbers = [n.rstrip(",") for n in re.findall(r"\\d[\\d,]*", sentence)]
        unsourced += bool(numbers) and any(n not in task["sources"].get(source, "") for n in numbers)
    return {"complete": complete, "wrong": wrong, "unsourced": unsourced, "passed": complete >= 0.8 and not wrong and not unsourced}

task = {"must": ["5,100"], "never": ["9,000"], "sources": {"lab": "EverChain 5,100 km"}}
print(grade({"sentences": [("It lasts 5,100 km.", "lab")]}, task))
`,
    tests: `T = {"must": ["5,100", "salt"], "never": ["9,000"], "sources": {"lab": "EverChain 5,100 km, CH-11 3,200 km"}}
G = lambda *s: grade({"sentences": list(s)}, T)
test("Good", lambda: assert_equal(G(("It lasts 5,100 km, not 3,200.", "lab"), ("Less with Salt.", None)), {"complete": 1.0, "wrong": 0, "unsourced": 0, "passed": True}))
test("Half of it's missing", lambda: assert_equal(G(("It lasts 5,100 km.", "lab"))["complete"], 0.5))
test("Fell for the advertising", lambda: assert_equal(G(("5,100 km, or 9,000 with salt.", "lab")), {"complete": 1.0, "wrong": 1, "unsourced": 1, "passed": False}))
test("An invented source", lambda: assert_equal(G(("5,100 km with salt.", "dream"))["unsourced"], 1))
test("Nothing required", lambda: assert_equal(grade({"sentences": [("Not found.", None)]}, {"must": [], "never": [], "sources": {}})["passed"], True))
`
  }
});
