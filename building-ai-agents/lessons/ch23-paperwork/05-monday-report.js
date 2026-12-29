window.LESSONS.push({
  id: 'monday-report',
  title: 'The Monday report',
  summary: 'A regular job that says only what matters.',
  sections: [
    {
      heading: 'The report that nobody reads',
      html: `
<p>Every Monday at seven, Rosa gets a report: 14 tables, 3 pages. For the first two weeks, it's read. After that, it's a mail that's deleted. In week 9, there's a line on page 3: "Brake pads: 0". Nobody sees it.</p>
<p>A good regular report answers only three questions:</p>
<ol><li><b>What's different from what's expected?</b></li><li><b>What does Rosa have to do?</b></li><li><b>Is everything else all right?</b> One sentence</li></ol>
`
    },
    {
      heading: 'How it\'s made',
      html: `
<ul><li><b>Code works out the numbers.</b> Always the same queries, checked once</li><li><b>Code decides what's unusual</b>: compared with the last eight weeks, not according to the model's feelings</li><li><b>The model writes</b> the three sentences, from these facts only</li><li><b>Code checks</b> that every number in the text occurs in the facts (Lesson 20.4)</li><li><b>If nothing's unusual</b>: one line. Not a made-up piece of news</li></ul>
<p>Seven no-shows instead of two: that belongs at the top. The 29 repairs don't belong in it at all. The takings are lower, probably <b>because of</b> the no-shows, but the agent should write that as a guess, not as a fact.</p>
`,
      examples: [
        { caption: 'What\'s unusual?', code: `from statistics import mean, stdev

WEEKS = {"repairs": [31, 28, 33, 30, 29, 32, 31, 30], "no-shows": [2, 1, 2, 3, 2, 1, 2, 2], "takings": [1310, 1250, 1390, 1300, 1270, 1340, 1320, 1290]}
NOW = {"repairs": 29, "no-shows": 7, "takings": 1180}

facts = []
for name, past in WEEKS.items():
    usual, spread = mean(past), stdev(past)
    if abs(NOW[name] - usual) > 2 * spread:
        facts.append(f"{name}: {NOW[name]} (usually about {usual:.0f})")
print("unusual:", facts)
print("normal:", [n for n in NOW if not any(f.startswith(n) for f in facts)])` }
      ]
    },
    {
      heading: 'And if it doesn\'t come?',
      html: `
<p>A regular job that fails quietly is worse than none: Rosa thinks everything's all right. So the report also comes when there's nothing to say ("All as usual"), and somebody is woken if it's missing (Lesson 11.5).</p>
`
    }
  ],
  exercises: [
    {
      id: 'monday-report-1',
      title: 'Only what matters',
      instructions: `<p>Write <code>monday(now, past, todo)</code>. <code>now</code> goes from name to this week's value, <code>past</code> from name to a list of the previous weeks, <code>todo</code> is a list of texts. Unusual is a value that's <b>more than</b> twice as large as the average of <code>past</code> or less than half as large (if <code>past</code> is empty or missing, it's never unusual). Give back a list of lines:</p>
<ul><li>for each unusual one, sorted by name: <code>"no-shows: 7, usually 2"</code> (average rounded to a whole number)</li><li>for each entry in <code>todo</code>: <code>"To do: ..."</code></li><li>at the end <code>"Everything else as usual."</code>, or <code>"All as usual."</code> if there's nothing else in the report</li></ul>`,
      starter: `def monday(now, past, todo):
    return [f"{k}: {v}" for k, v in now.items()]

print(monday({"no-shows": 7, "repairs": 29}, {"no-shows": [2, 1, 3], "repairs": [30, 31]}, ["Order brake pads"]))
`,
      hint: '<code>average = sum(p) / len(p)</code>, and only if <code>p</code> isn\'t empty.',
      solution: `def monday(now, past, todo):
    lines = []
    for name in sorted(now):
        weeks = past.get(name)
        if not weeks:
            continue
        average = sum(weeks) / len(weeks)
        if now[name] > 2 * average or now[name] < average / 2:
            lines.append(f"{name}: {now[name]}, usually {round(average)}")
    lines += [f"To do: {t}" for t in todo]
    return lines + ["Everything else as usual." if lines else "All as usual."]

print(monday({"no-shows": 7, "repairs": 29}, {"no-shows": [2, 1, 3], "repairs": [30, 31]}, ["Order brake pads"]))
`,
      tests: `P = {"no-shows": [2, 1, 3], "repairs": [30, 31, 29]}
test("One unusual thing", lambda: assert_equal(monday({"repairs": 29, "no-shows": 7}, P, []), ["no-shows: 7, usually 2", "Everything else as usual."]))
test("Nothing at all", lambda: assert_equal(monday({"repairs": 29, "no-shows": 2}, P, []), ["All as usual."]))
test("Also far too few", lambda: assert_equal(monday({"repairs": 14}, P, ["Ring Idris"]), ["repairs: 14, usually 30", "To do: Ring Idris", "Everything else as usual."]))
test("Something new has no past", lambda: assert_equal(monday({"e-bikes": 4, "no-shows": 4}, P, []), ["All as usual."]))
`
    }
  ],
  quiz: [
    { q: 'What belongs at the top of a regular report?', options: ['All of the tables with every single number, so that nobody has to ask', 'What\'s different from expected, and what has to be done', 'A greeting'], answer: 1, explain: 'Everything else in one sentence.' },
    { q: 'Who decides whether a number is unusual?', options: ['Code, by comparing with the last weeks', 'The model, by feeling', 'Chance'], answer: 0, explain: 'Then it\'s the same every week.' },
    { q: 'There\'s nothing to report. What does the agent do?', options: ['Send nothing', 'Find something interesting', 'Send "All as usual"'], answer: 2, explain: 'If nothing comes at all, nobody knows whether it\'s still running.' }
  ],
  project:
  {
    id: 'monday-report-p',
    title: 'Your Monday report',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who\'s it for, and what do they decide with it?', placeholder: '...', rows: 4 }, { label: '2. The three questions it answers', placeholder: '...', rows: 4 }, { label: '3. When\'s something unusual?', placeholder: '...', rows: 4 }, { label: '4. The report for a week without news', placeholder: '...', rows: 4 }],
    checklist: ['It can be read in 20 seconds'],
    model: `<p><b>1:</b> Karin, who decides what needs doing on Saturday.</p>
<p><b>2:</b> what's broken, who hasn't answered, what's the weather like.</p>
<p><b>3:</b> water use twice as high as in the week before.</p>
<p><b>4:</b> "All as usual. 14 degrees and dry on Saturday."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
