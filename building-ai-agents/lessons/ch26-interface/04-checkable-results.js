window.LESSONS.push({
  id: 'checkable-results',
  title: 'Results people can check',
  summary: 'Changes, sources and open points first.',
  sections: [
    {
      heading: '"I\'ve done everything!"',
      html: `
<p>That's how many agents finish. And then? Rosa has to believe it or look through everything. Both are bad.</p>
<p>A good result answers in this order:</p>
<ol><li><b>What's different now?</b> What was booked, sent, changed. With links</li><li><b>What's open, or uncertain?</b> "I couldn't reach Velo Direct"</li><li><b>How do I know?</b> The source for each statement, one click away</li><li><b>What can you undo?</b> The button next to it</li></ol>
`
    },
    {
      heading: 'Changes as a difference',
      html: `
<p>If the agent has changed something, show <b>before and after side by side</b>, not the new state alone. In a text of three pages with one changed price, nobody finds the price. That goes for texts, tables, calendars, settings.</p>
<p>53 instead of 35: in a list of 40 prices, that slips through. In this view, it's the first thing you see.</p>
`,
      examples: [
        { caption: 'What has changed?', code: `def difference(before, after):
    lines = []
    for key in list(before) + [k for k in after if k not in before]:
        if key not in after:
            lines.append(f"- {key}: {before[key]}")
        elif key not in before:
            lines.append(f"+ {key}: {after[key]}")
        elif before[key] != after[key]:
            lines.append(f"~ {key}: {before[key]}  now  {after[key]}")
    same = sum(1 for k in before if after.get(k) == before[k])
    return lines + [f"  ({same} unchanged)"]

before = {"puncture": 15, "chain change": 20, "brake service": 35, "wheel truing": 30, "test ride": 0}
after = {"puncture": 15, "chain change": 20, "brake service": 53, "wheel truing": 30, "e-bike check": 45}
print("\\n".join(difference(before, after)))` }
      ],
      tip: 'Write the open points <b>before</b> the successes. Otherwise they\'re at the bottom, and people stop reading at "Done!".'
    }
  ],
  exercises: [
    {
      id: 'checkable-results-1',
      title: 'The final report',
      instructions: `<p>Write <code>report(changes, open_points, statements)</code>. <code>changes</code>: a list of <code>{"text", "undo"}</code> (<code>undo</code> is <code>True</code> or <code>False</code>), <code>open_points</code>: list of texts, <code>statements</code>: list of <code>{"text", "source"}</code> (<code>source</code> may be <code>None</code>). Give back a list of lines:</p>
<ul><li>first <code>"Open: ..."</code> for each open point; statements without a source belong here as well: <code>"Not proven: ..."</code>, after the open points</li><li>then <code>"Changed: ..."</code> for each change, with <code>" (can't be undone)"</code> if <code>undo</code> is <code>False</code>. If there are no changes: <code>"Nothing was changed."</code></li><li>then the proven statements: <code>"text [source]"</code></li></ul>`,
      starter: `def report(changes, open_points, statements):
    return ["Everything's done!"]

print("\\n".join(report([{"text": "Friday 10:00 booked for Noor", "undo": True}], ["Velo Direct didn't answer"], [{"text": "6 brake pads in stock", "source": "stock list"}])))
`,
      hint: 'Four small lists that you put together with <code>+</code>.',
      solution: `def report(changes, open_points, statements):
    lines = [f"Open: {p}" for p in open_points]
    lines += [f"Not proven: {s['text']}" for s in statements if not s["source"]]
    lines += [f"Changed: {c['text']}{'' if c['undo'] else ' (can' + chr(39) + 't be undone)'}" for c in changes] or ["Nothing was changed."]
    return lines + [f"{s['text']} [{s['source']}]" for s in statements if s["source"]]

print("\\n".join(report([{"text": "Friday 10:00 booked for Noor", "undo": True}], ["Velo Direct didn't answer"], [{"text": "6 brake pads in stock", "source": "stock list"}])))
`,
      tests: `test("The order", lambda: assert_equal(report([{"text": "a", "undo": True}, {"text": "b", "undo": False}], ["o"], [{"text": "p", "source": "S"}, {"text": "q", "source": None}]), ["Open: o", "Not proven: q", "Changed: a", "Changed: b (can't be undone)", "p [S]"]))
test("Nothing changed is news too", lambda: assert_equal(report([], [], []), ["Nothing was changed."]))
`
    }
  ],
  quiz: [
    { q: 'What comes first in a final report?', options: ['Thanks', 'Everything that went well, so that the reader begins with a good feeling', 'What\'s open or uncertain, and what\'s been changed'], answer: 2, explain: 'People stop reading early.' },
    { q: 'One of 40 prices was changed wrongly. Which display reveals it?', options: ['The complete new list, sorted by name, with all of its 40 prices', 'Only the differences, before and after', 'A sentence: "Prices updated"'], answer: 1, explain: 'Then the 53 is the only line.' },
    { q: 'A statement has no source. What do you do with it?', options: ['Mark it as not proven, near the top', 'Leave it among the others, because the rest of the page is right after all', 'Invent one'], answer: 0, explain: 'Otherwise it borrows trust from the others.' }
  ],
  project:
  {
    id: 'checkable-results-p',
    title: 'Your agent\'s last page',
    instructions: `<p>Write the final report for a real case.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Open or uncertain', placeholder: '...', rows: 4 }, { label: '2. Changed, with what can be undone', placeholder: '...', rows: 4 }, { label: '3. Statements with sources', placeholder: '...', rows: 4 }, { label: '4. How long does it take to check?', placeholder: '...', rows: 4 }],
    checklist: ['The most important thing is in the first two lines'],
    model: `<p><b>1:</b> plot 17: photo too dark, no reading.</p>
<p><b>2:</b> 58 readings entered (all can be undone).</p>
<p><b>3:</b> highest use: plot 41, 3,200 litres [photo of 2 January].</p>
<p><b>4:</b> 30 seconds.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
