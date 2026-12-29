window.LESSONS.push({
  id: 'helpful-errors',
  title: 'Errors that help',
  summary: 'Messages that lead to a better next step.',
  sections: [
    {
      heading: 'Whom are you writing for?',
      html: `
<p><code>Error 422: validation failed</code> is written for somebody who can open the code. The model can't. It has only this one line, and it has to decide what to do next with it.</p>
<p>A good error says three things:</p>
<ol><li><b>What</b> was wrong: <code>day must look like 2027-01-08</code></li><li><b>What came in</b>: <code>not "Friday"</code></li><li><b>What to do now</b>: <code>Today is 2027-01-04</code>, or the list of what's allowed</li></ol>
<p>Same model, same rules, same code. Only the sentences are better. (The practice model is a script, but the pattern is well known from real ones.)</p>
`,
      examples: [
        { caption: 'The difference, measured', code: `from spoke import Shop, Model, Agent, ToolError, table

class BadShop(Shop):
    """The same workshop, but with errors for programmers."""
    def run(self, name, input=None):
        try:
            return super().run(name, input)
        except ToolError:
            raise ToolError("Error 422: validation failed")

rows = []
for label, kind in (("Error 422", BadShop), ("Errors that help", Shop)):
    done = steps = 0
    for seed in range(60):
        shop = kind()
        run = Agent(Model(seed=seed), "You are Pip.", shop, limit=8).run("Can I come tomorrow for a puncture? I am Petra Novak.")   # nobody told it the date
        done += any(e["tool"] == "book_repair" for e in shop.log)
        steps += run.steps
    rows.append([label, f"{done} of 60", round(steps / 60, 1)])
table(["Error text", "Booked", "Steps"], rows)` }
      ]
    },
    {
      heading: 'Not everything belongs in an error',
      html: `
<p>An error text goes to the model, and from there perhaps to the customer. So don't put in: the text of the database query, paths on the server, names of other customers, keys. Write the details into <i>your</i> record, and give the model a short sentence with a number: <code>The calendar is down (ref 8841). Tell the customer that you will get back to them.</code></p>
`
    }
  ],
  exercises: [
    {
      id: 'helpful-errors-1',
      title: 'What does the model do with it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['It helps', 'It leaves the model alone', 'It gives away too much'],
      items: [
      { text: '"No part called \'chian\'. Known parts: chain, brake pads, inner tube"', bucket: 'It helps', why: 'It sees the typing mistake at once' },
      { text: '"Invalid request"', bucket: 'It leaves the model alone', why: 'Which one? Why? It\'ll guess' },
      { text: '"2027-01-10 is a Sunday. Open Monday to Saturday"', bucket: 'It helps', why: 'It can suggest Saturday right away' },
      { text: '"SELECT * FROM customers WHERE phone=\'555-0104\' failed at 10.0.3.7"', bucket: 'It gives away too much', why: 'Query, address in the network, and a phone number' },
      { text: 'null', bucket: 'It leaves the model alone', why: 'Is that "nothing found" or "broken"? Those are two very different answers' },
      { text: '"Token sk-81f... has expired"', bucket: 'It gives away too much', why: 'Now the key is in the record, and maybe in the answer' }
    ]
    },
    {
      id: 'helpful-errors-2',
      title: 'Turn an error into a next step',
      instructions: `<p>Write <code>explain(error, today)</code>. It gets one of these texts from an old program and gives back a sentence for the model. It has to contain the bold part:</p>
<ul><li><code>"E_DATE_PAST:2026-12-30"</code>: <b>2026-12-30</b>, <b>today</b> and the date in <code>today</code></li><li><code>"E_NOT_FOUND:customer"</code>: the word <b>customer</b> and <b>phone</b> (ask for the phone number)</li><li><code>"E_CLOSED"</code>: <b>Monday to Saturday</b></li><li>anything else: a sentence with <b>ask a person</b>, and <i>without</i> the original text</li></ul>`,
      starter: `def explain(error, today):
    return error

for e in ("E_DATE_PAST:2026-12-30", "E_NOT_FOUND:customer", "E_CLOSED", "SQLSTATE 08006 at 10.0.3.7"):
    print(explain(e, "2027-01-04"))
`,
      hint: '<code>code, _, value = error.partition(":")</code> splits it into two parts.',
      solution: `def explain(error, today):
    code, _, value = error.partition(":")
    if code == "E_DATE_PAST":
        return f"{value} is in the past, today is {today}. Choose a later date."
    if code == "E_NOT_FOUND":
        return f"No {value} found. Ask for the phone number and search with it."
    if code == "E_CLOSED":
        return "Closed on that day. Open Monday to Saturday, choose one of these days."
    return "This does not work right now. Do not try again, ask a person."

for e in ("E_DATE_PAST:2026-12-30", "E_NOT_FOUND:customer", "E_CLOSED", "SQLSTATE 08006 at 10.0.3.7"):
    print(explain(e, "2027-01-04"))
`,
      tests: `has = lambda t, *w: assert_true(all(x.lower() in t.lower() for x in w), "missing something in: " + t)
test("The past", lambda: has(explain("E_DATE_PAST:2026-12-30", "2027-01-04"), "2026-12-30", "today", "2027-01-04"))
test("Not found", lambda: has(explain("E_NOT_FOUND:customer", "x"), "customer", "phone"))
test("Closed", lambda: has(explain("E_CLOSED", "x"), "Monday to Saturday"))
def secret():
    t = explain("SQLSTATE 08006 at 10.0.3.7", "x"); has(t, "ask a person"); assert_true("10.0.3.7" not in t and "SQL" not in t, "that is no business of the model")
test("Unknown errors give nothing away", secret)
`
    }
  ],
  quiz: [
    { q: 'What makes an error good for a model?', options: ['A number that you can look up in the documentation, for example "Error 4711"', 'A short one', 'What was wrong, what came in, and what to do now'], answer: 2, explain: 'It has only this line for deciding the next step.' },
    { q: '<code>null</code> comes back from a search. What\'s the problem?', options: ['The model can\'t tell "nothing found" from "broken"', 'null takes up too much space', 'Nothing'], answer: 0, explain: '"No customer called Zoe" and "the list isn\'t available" lead to different answers.' },
    { q: 'Where do the technical details of an error belong?', options: ['In the reply to the model, complete with the line number, so that it can repair the code', 'In your own record, with a number that both can name', 'Nowhere'], answer: 1, explain: 'Texts for the model can end up with the customer.' }
  ],
  project:
  {
    id: 'helpful-errors-p',
    title: 'Three errors, rewritten',
    instructions: `<p>Collect three error messages: from your own code, or from programs that annoy you.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The original', placeholder: '...', rows: 4 }, { label: '2. The same for an agent: what, what came in, what now', placeholder: '...', rows: 4 }, { label: '3. And two more', placeholder: '...', rows: 4 }, { label: '4. What did you leave out on purpose?', placeholder: '...', rows: 4 }],
    checklist: ['After reading, it\'s clear what to do next', 'There\'s nothing in there that a customer mustn\'t see'],
    model: `<p><b>1:</b> "Error: ENOENT".</p>
<p><b>2:</b> "There is no file rules-2026.md. There are: rules-2025.md, rules-2027.md."</p>
<p><b>3:</b> "Forbidden": "You may read the plot list, but not change it. Ask the committee." And "Too many requests": "Wait one minute, then try once more."</p>
<p><b>4:</b> the folder on the server.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
