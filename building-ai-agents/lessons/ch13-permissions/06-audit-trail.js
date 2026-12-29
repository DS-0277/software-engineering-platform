window.LESSONS.push({
  id: 'audit-trail',
  title: 'Who did what',
  summary: 'A trail that explains each action.',
  sections: [
    {
      heading: '"Why did I get this message?"',
      html: `
<p>Three weeks later, Petra asks. Can you answer? For each action that changes something, you need one line with</p>
<ul><li><b>when</b>, and in <b>which run</b></li><li><b>who</b>: Pip, on whose behalf, with which level (alone, or approved by whom)</li><li><b>what</b>: tool, inputs, result</li><li><b>why</b>: the reason the model gave, and which message started it</li><li><b>which version</b> of the rules and the model</li></ul>
<p>That's something different from the record of the run (Chapter 17). The record's for finding mistakes, and is deleted after 90 days. The trail's for <b>answering for it</b>, is short, and is kept longer.</p>
`
    },
    {
      heading: 'Nobody rewrites it',
      html: `
<p>A trail that can be changed afterwards proves nothing. So: only add, never change. And the agent itself has <b>no right</b> to delete there. One simple trick makes tampering visible: each line contains a fingerprint of the line before it.</p>
`,
      examples: [
        { caption: 'A chain of fingerprints', code: `import hashlib, json

TRAIL = []

def note(**what):
    before = TRAIL[-1]["print"] if TRAIL else "start"
    body = json.dumps(what, sort_keys=True)
    TRAIL.append({**what, "print": hashlib.sha256((before + body).encode()).hexdigest()[:12]})

def intact():
    before = "start"
    for n, line in enumerate(TRAIL, 1):
        body = json.dumps({k: v for k, v in line.items() if k != "print"}, sort_keys=True)
        if hashlib.sha256((before + body).encode()).hexdigest()[:12] != line["print"]:
            return f"line {n} has been changed"
        before = line["print"]
    return "intact"

note(run=4471, by="Pip for C-5", did="book_repair", what="B-201, wheel truing", approved="alone")
note(run=4480, by="Pip for Rosa", did="order_part", what="10 x CH-11, $280", approved="Rosa 11:42")
note(run=4481, by="Pip, evening report", did="send_message", what="to Rosa", approved="alone")
print(intact())
TRAIL[1]["what"] = "100 x CH-11, $2800"
print(intact())` }
      ],
      tip: 'Keep as little as necessary in the trail: "message to C-5", not the whole text with the address. It\'s kept for years, and what isn\'t in there can\'t get out.'
    }
  ],
  exercises: [
    {
      id: 'audit-trail-1',
      title: 'Explain it to Petra',
      instructions: `<p>Write <code>explain(trail, customer)</code>. Every line is a dictionary with <code>day</code>, <code>for</code>, <code>did</code>, <code>what</code>, <code>why</code>, <code>approved</code> (<code>"alone"</code> or a name). Give back a list of sentences for all the lines whose <code>for</code> is this customer, in the order of <code>day</code>:</p>
<p><code>"2027-01-04: book_repair (B-201), because you asked for it. Approved by Rosa."</code></p>
<p>So <code>day: did (what), because why.</code> and after that <code> Approved by NAME.</code>, but if it was <code>"alone"</code>: <code> Done by our agent Pip.</code></p>`,
      starter: `def explain(trail, customer):
    return []

T = [{"day": "2027-01-04", "for": "C-5", "did": "book_repair", "what": "B-201", "why": "you asked for it", "approved": "Rosa"}]
print(explain(T, "C-5"))
`,
      hint: 'Filter first, then <code>sorted(..., key=lambda l: l["day"])</code>, then build one f-string for each line.',
      solution: `def explain(trail, customer):
    mine = sorted((l for l in trail if l["for"] == customer), key=lambda l: l["day"])
    who = lambda l: "Done by our agent Pip." if l["approved"] == "alone" else f"Approved by {l['approved']}."
    return [f"{l['day']}: {l['did']} ({l['what']}), because {l['why']}. {who(l)}" for l in mine]

T = [{"day": "2027-01-04", "for": "C-5", "did": "book_repair", "what": "B-201", "why": "you asked for it", "approved": "Rosa"}]
print(explain(T, "C-5"))
`,
      tests: `L = lambda day, who, approved: {"day": day, "for": who, "did": "send_message", "what": "M-1", "why": "the bike is ready", "approved": approved}
test("With a name", lambda: assert_equal(explain([L("2027-01-04", "C-5", "Rosa")], "C-5"), ["2027-01-04: send_message (M-1), because the bike is ready. Approved by Rosa."]))
test("Alone", lambda: assert_true(explain([L("2027-01-04", "C-5", "alone")], "C-5")[0].endswith("Done by our agent Pip."), "say that it was the agent"))
test("In order, and only one's own", lambda: assert_equal([s[:10] for s in explain([L("2027-01-09", "C-5", "alone"), L("2027-01-05", "C-1", "alone"), L("2027-01-04", "C-5", "alone")], "C-5")], ["2027-01-04", "2027-01-09"]))
test("Nothing there", lambda: assert_equal(explain([], "C-5"), []))
`
    }
  ],
  quiz: [
    { q: 'What\'s the trail for?', options: ['For finding slow requests and seeing which tool takes up the most time', 'For being able to explain and answer for an action, even after weeks', 'For training the model'], answer: 1, explain: 'For finding faults, there\'s the detailed record.' },
    { q: 'Who may change it?', options: ['Nobody. It\'s only added to', 'The agent', 'Whoever made a mistake, so that the wrong entry doesn\'t confuse anybody later'], answer: 0, explain: 'A trail you can edit proves nothing.' },
    { q: 'Why does the version of the rules belong in it?', options: ['For decoration', 'Because it\'s long', 'Otherwise nobody knows later under which rules the decision was made'], answer: 2, explain: 'In three weeks, they may have changed five times.' }
  ],
  project:
  {
    id: 'audit-trail-p',
    title: 'Your trail',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which actions leave a line?', placeholder: '...', rows: 4 }, { label: '2. What\'s in it? Write a real one', placeholder: '...', rows: 4 }, { label: '3. What\'s deliberately not in it?', placeholder: '...', rows: 4 }, { label: '4. How long is it kept, and who may read it?', placeholder: '...', rows: 4 }],
    checklist: ['The agent can\'t change it', 'I could explain an action from three weeks ago with it'],
    model: `<p><b>1:</b> every mail that goes out, every wish that's saved.</p>
<p><b>2:</b> "2027-05-04, run 212, Pip for Mina: mail to Karin, request for a garden house, because Mina asked for it, alone, rules version 7."</p>
<p><b>3:</b> the text of the mail, telephone numbers.</p>
<p><b>4:</b> two years, the committee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
