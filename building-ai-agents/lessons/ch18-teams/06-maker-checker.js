window.LESSONS.push({
  id: 'maker-checker',
  title: 'Maker and checker',
  summary: 'A second agent with a different job.',
  sections: [
    {
      heading: 'Fresh eyes',
      html: `
<p>In Lesson 8.5, you saw that a model finds its own mistakes only with difficulty: it reads what it <b>meant</b>. A second agent with an empty desk reads what's <b>there</b>. That's the team that pays off most often, and it's tiny: two.</p>
<p>But a checker is only good if it has a <b>different</b> job:</p>
<ul><li>It sees the task and the result, <b>not</b> the maker's reasons. Otherwise it lets itself be convinced</li><li>It has a <b>list</b> of what's to be checked, not "have a look at it"</li><li>It's supposed to <b>find</b> something, and gives evidence: which sentence, against which rule</li><li>It can check <b>for itself</b>: look in the calendar, do the sum again. Not only read</li><li>It doesn't repair. It sends back</li></ul>
`
    },
    {
      heading: 'And when they go round in circles?',
      html: `
<p>Maker: "Repaired." Checker: "Still something here." Maker: "Repaired." A checker that's told to find something always finds something: the comma, the tone. So:</p>
<ul><li><b>At most two or three rounds</b>, then a person</li><li><b>Only serious things send it back</b>: wrong date, wrong price, broken promise. Matters of taste go into a list</li><li><b>What code can check, code checks.</b> Whether the date exists isn't a question for a second model</li></ul>
`,
      examples: [
        { caption: 'Maker, checker, two rounds at most', code: `import re

PRICES = {"brake service": 49, "full service": 85}

def checker(text):
    """Finds only what counts, and names the place."""
    found = [f'"{w} for \${p}" should be \${PRICES[w]}' for w, p in re.findall(r"(brake service|full service) for \\$(\\d+)", text) if int(p) != PRICES[w]]
    if "sunday" in text.lower():
        found.append('"Sunday": closed')
    return found

drafts = iter(["Come on Sunday! A brake service for $45.", "Come on Friday! A brake service for $45.", "Come on Friday! A brake service for $49."])

def loop(maker, most=3):
    for turn in range(1, most + 1):
        text = maker()
        found = checker(text)
        print(f"round {turn}: {text}  {found or 'passed'}")
        if not found:
            return text
    return "to a person"

print("result:", loop(lambda: next(drafts)))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'maker-checker-1',
      title: 'Rounds with a limit',
      instructions: `<p>Write <code>make_and_check(maker, checker, most=3)</code>. <code>maker(notes)</code> gives back a text; the first time, <code>notes</code> is an empty list, later the serious remarks of the last round. <code>checker(text)</code> gives back a list of pairs <code>(level, remark)</code> with the level <code>"serious"</code> or <code>"taste"</code>. Finished as soon as there are no serious remarks. Give back a dictionary: <code>"text"</code>, <code>"rounds"</code>, <code>"passed"</code>, and <code>"taste"</code> (the remarks of taste from the <b>last</b> round). If the same text comes twice in a row, stop at once: it isn't getting any better.</p>`,
      starter: `def make_and_check(maker, checker, most=3):
    return {"text": maker([]), "rounds": 1, "passed": True, "taste": []}

print(make_and_check(lambda notes: "Friday" if notes else "Sunday", lambda t: [("serious", "closed")] if t == "Sunday" else []))
`,
      hint: 'Remember the last text. The number of rounds counts how often <code>maker</code> was called.',
      solution: `def make_and_check(maker, checker, most=3):
    notes, last = [], None
    for n in range(1, most + 1):
        text = maker(notes)
        remarks = checker(text)
        notes = [r for level, r in remarks if level == "serious"]
        out = {"text": text, "rounds": n, "passed": not notes, "taste": [r for level, r in remarks if level == "taste"]}
        if not notes or text == last:
            return out
        last = text
    return out

print(make_and_check(lambda notes: "Friday" if notes else "Sunday", lambda t: [("serious", "closed")] if t == "Sunday" else []))
`,
      tests: `def run():
    seen = []; r = make_and_check(lambda n: seen.append(n) or ("b" if n else "a"), lambda t: [("serious", "bad"), ("taste", "dull")] if t == "a" else [("taste", "comma")])
    assert_equal(r, {"text": "b", "rounds": 2, "passed": True, "taste": ["comma"]}); assert_equal(seen, [[], ["bad"]])
test("Two rounds, taste doesn't send back", run)
it = lambda: iter("abcdefgh")
def limit():
    i = it(); r = make_and_check(lambda n: next(i), lambda t: [("serious", "x")]); assert_equal((r["text"], r["rounds"], r["passed"]), ("c", 3, False))
test("The limit", limit)
test("Going round in circles", lambda: assert_equal(make_and_check(lambda n: "same", lambda t: [("serious", "x")], 9)["rounds"], 2))
`
    }
  ],
  quiz: [
    { q: 'What shouldn\'t the checker see?', options: ['The maker\'s reasons', 'The task', 'The result'], answer: 0, explain: 'Otherwise it lets itself be convinced instead of checking.' },
    { q: 'The checker is still finding something in round 7. What was missing?', options: ['A stronger maker', 'A limit, and a distinction between serious and taste', 'A second checker who decides in case the first two can\'t agree with each other'], answer: 1, explain: 'Whoever\'s told to find something always does.' },
    { q: 'Which check needs no second model?', options: ['Whether the tone fits', 'Whether an answer can be misunderstood by somebody who\'s in a hurry', 'Whether the price in the text matches the price list'], answer: 2, explain: 'What code can check, code checks.' }
  ],
  project:
  {
    id: 'maker-checker-p',
    title: 'Your checker',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does it check? A list of at most five points', placeholder: '...', rows: 4 }, { label: '2. What does it get to see, what not?', placeholder: '...', rows: 4 }, { label: '3. Which of them can code check?', placeholder: '...', rows: 4 }, { label: '4. What\'s serious, what\'s taste?', placeholder: '...', rows: 4 }, { label: '5. After how many rounds does a person come in?', placeholder: '...', rows: 4 }],
    checklist: ['The checker can look things up for itself'],
    model: `<p><b>1:</b> right paragraph, right date, no name of others, no promise.</p>
<p><b>2:</b> the question, the answer, the rules. Not the search terms of the first one.</p>
<p><b>3:</b> names, and whether the paragraph exists.</p>
<p><b>4:</b> all four are serious. Length is taste.</p>
<p><b>5:</b> after two.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
