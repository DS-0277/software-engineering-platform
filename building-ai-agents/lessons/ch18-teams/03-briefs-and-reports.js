window.LESSONS.push({
  id: 'briefs-and-reports',
  title: 'Briefs and reports',
  summary: 'What a helper must know and send back.',
  sections: [
    {
      heading: 'The helper doesn\'t know anything',
      html: `
<p>The most frequent mistake with teams isn't in the code but in one sentence: "Find out about suppliers." The lead knows what this is about: the spring rush, chains, Rosa's budget, that Velo Direct once delivered late. The helper knows <b>none</b> of it. It starts with an empty desk and guesses.</p>
<p>It's like a note to a temp on their first day. What needs to be in it?</p>
`
    },
    {
      heading: 'The report on the way back',
      html: `
<p>A good report is short, always has the same shape, and says <b>how sure</b> it is:</p>
<ul><li>The result in fixed fields, so that code can check them</li><li>The source for each fact</li><li>What it <b>didn't</b> find or couldn't check</li><li>Large things (tables, texts) as a file, and only the path in the report. Whoever retells a table loses rows</li></ul>
<p>If something's missing, the lead asks <b>once</b>: "price must be a number, source is missing". Only then does it give up on this helper.</p>
`,
      examples: [
        { caption: 'Check the report before you believe it', code: `SHAPE = {"supplier": str, "price": (int, float), "delivery": str, "minimum": int, "source": str}

def check_report(report):
    problems = [f"{k} is missing" for k in SHAPE if report.get(k) in (None, "")]
    problems += [f"{k} has the wrong kind: {report[k]!r}" for k, kind in SHAPE.items() if report.get(k) not in (None, "") and not isinstance(report[k], kind)]
    if isinstance(report.get("price"), (int, float)) and not 5 <= report["price"] <= 100:
        problems.append(f"price {report['price']} can't be right for a chain")
    return problems

for report in ({"supplier": "Velo Direct", "price": 26, "delivery": "2027-02-01", "minimum": 50, "source": "price list, page 3"},
               {"supplier": "Northwheel", "price": "about 28", "delivery": "soon", "minimum": 1, "source": ""},
               {"supplier": "New Wheels", "price": 2.4, "delivery": "2027-02-10", "minimum": 10, "source": "website"}):
    print(report["supplier"], "|", check_report(report) or "fine")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'briefs-and-reports-1',
      title: 'A brief that\'s complete',
      instructions: `<p>Write <code>brief(goal, why, fields, forbidden, limit)</code>. Give back a text with exactly these lines, in this order: <code>Goal: ...</code>, <code>Why: ...</code>, <code>Send back: field1, field2, ...</code>, <code>Do not: a; b</code> (this line only if <code>forbidden</code> isn't empty), <code>If something can't be found, write "not found". Do not guess.</code>, <code>Stop after N tool calls.</code> If <code>goal</code> has fewer than 5 words or <code>fields</code> is empty, raise a <code>ValueError</code>.</p>`,
      starter: `def brief(goal, why, fields, forbidden, limit):
    return goal

print(brief("Find the price of 40 chains at Velo Direct", "spring rush", ["price", "source"], ["order anything"], 10))
`,
      hint: 'Collect the lines in a list and join them with <code>"\\n"</code>.',
      solution: `def brief(goal, why, fields, forbidden, limit):
    if len(goal.split()) < 5 or not fields:
        raise ValueError("A goal in a full sentence and at least one field, please.")
    lines = [f"Goal: {goal}", f"Why: {why}", "Send back: " + ", ".join(fields)]
    if forbidden:
        lines.append("Do not: " + "; ".join(forbidden))
    return "\\n".join(lines + ['If something can\\'t be found, write "not found". Do not guess.', f"Stop after {limit} tool calls."])

print(brief("Find the price of 40 chains at Velo Direct", "spring rush", ["price", "source"], ["order anything"], 10))
`,
      tests: `B = lambda **k: brief(**{"goal": "Find the price of forty chains", "why": "spring", "fields": ["price", "source"], "forbidden": ["order", "phone"], "limit": 8, **k}).split("\\n")
test("All the lines", lambda: assert_equal(B(), ["Goal: Find the price of forty chains", "Why: spring", "Send back: price, source", "Do not: order; phone", 'If something can\\'t be found, write "not found". Do not guess.', "Stop after 8 tool calls."]))
test("Nothing forbidden", lambda: assert_equal(len(B(forbidden=[])), 5))
test("Too short a goal", lambda: assert_raises(ValueError, lambda: B(goal="Look at suppliers")))
test("No fields", lambda: assert_raises(ValueError, lambda: B(fields=[])))
`
    }
  ],
  quiz: [
    { q: 'What does a helper know at the beginning?', options: ['Everything the lead knows', 'Only what\'s in its brief', 'What the last helper found out'], answer: 1, explain: 'An empty desk. So write it all down.' },
    { q: 'Why does the brief say what the others are doing?', options: ['So that two of them don\'t do the same thing', 'Out of politeness', 'For the bill'], answer: 0, explain: 'Double work is the second most frequent waste.' },
    { q: 'A helper has made a table with 200 rows. What does it send back?', options: ['All of the rows in the text, so that the lead doesn\'t have to open a file', '"It\'s fine"', 'The path to the file, and the three most important points'], answer: 2, explain: 'Whoever retells a table loses rows.' }
  ],
  project:
  {
    id: 'briefs-and-reports-p',
    title: 'A brief of your own',
    instructions: `<p>Write a real brief for a helper (or for a person who's new).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Goal, and what it\'s for', placeholder: '...', rows: 4 }, { label: '2. What the others are doing', placeholder: '...', rows: 4 }, { label: '3. What comes back, as fields', placeholder: '...', rows: 4 }, { label: '4. What it must not do, and when it stops', placeholder: '...', rows: 4 }],
    checklist: ['I gave it to somebody who knew nothing, and they had no question'],
    model: `<p><b>1:</b> Find out whether plot 9 gets enough sun for tomatoes. For Omar, who wants to decide by Sunday.</p>
<p><b>2:</b> Mina is asking about the soil.</p>
<p><b>3:</b> hours of sun in July, source, how sure.</p>
<p><b>4:</b> contact nobody. Stop after 15 minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
