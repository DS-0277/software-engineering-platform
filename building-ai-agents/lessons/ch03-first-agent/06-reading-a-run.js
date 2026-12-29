window.LESSONS.push({
  id: 'reading-a-run',
  title: 'Reading a run',
  summary: 'Finding the step that went wrong.',
  sections: [
    {
      heading: 'The answer is wrong. Where did it begin?',
      html: `
<p>Lin was given an appointment for Friday, and the chain wasn't there. The last sentence of the run is wrong, but the mistake happened earlier. Whoever repairs only the last sentence will see the mistake again next week.</p>
<p>Read a run from the top down, and ask at every step:</p>
<ol><li>What did it <b>know</b> at this moment?</li><li>Was this step <b>sensible</b>, with what it knew?</li><li>Did the result say <b>what we think</b> it said?</li></ol>
<p>The first step where you say "no" is the one to repair.</p>
`
    },
    {
      heading: 'Four places for a repair',
      html: `
<p>Most mistakes belong to one of these, and each has its own repair:</p>
<div class="tbl"><table><tr><th>Cause</th><th>Repair</th></tr><tr><td>A <b>fact</b> is missing</td><td>Put it into the rules or into a result</td></tr><tr><td>A <b>rule</b> is missing</td><td>Write it down, or better: let code enforce it</td></tr><tr><td>The <b>tool</b> is poor</td><td>Better description, better result, better error</td></tr><tr><td>The <b>model</b> was careless</td><td>More effort, a bigger one, or a check</td></tr></table></div>
<p>People reach for the last line first. In practice, it's rarely the right one.</p>
`
    }
  ],
  exercises: [
    {
      id: 'reading-a-run-1',
      title: 'Print a run so that you can read it',
      instructions: `<p>Write <code>outline(messages)</code>. It gives back a list of short lines, one per message or call:</p>
<ul><li>user: <code>"user: &lt;text&gt;"</code></li><li>a call: <code>"call: &lt;name&gt;"</code>, one line for each call</li><li>a tool result: <code>"ok"</code>, or <code>"error: &lt;text&gt;"</code> if the message has <code>"error": True</code></li><li>an assistant message without calls: <code>"answer: &lt;text&gt;"</code></li></ul>
<p>Cut every text after 40 characters.</p>`,
      starter: `from spoke import Shop, Model, Agent

def outline(messages):
    return []

run = Agent(Model(seed=3), "You are Pip.", Shop()).run("Can I come tomorrow for a puncture? I am Petra Novak.")
print("\\n".join(outline(run.messages)))
`,
      hint: 'A loop with <code>if m["role"] == ...</code>. Calls are dictionaries in <code>m.get("calls", [])</code>, with a <code>"name"</code>.',
      solution: `from spoke import Shop, Model, Agent

def outline(messages):
    lines = []
    for m in messages:
        if m["role"] == "user":
            lines.append("user: " + m["content"][:40])
        elif m["role"] == "tool":
            lines.append("error: " + m["content"][:40] if m.get("error") else "ok")
        elif m.get("calls"):
            lines += ["call: " + c["name"] for c in m["calls"]]
        else:
            lines.append("answer: " + m["content"][:40])
    return lines

run = Agent(Model(seed=3), "You are Pip.", Shop()).run("Can I come tomorrow for a puncture? I am Petra Novak.")
print("\\n".join(outline(run.messages)))
`,
      tests: `M = [{"role": "user", "content": "x" * 60}, {"role": "assistant", "content": "", "calls": [{"id": "1", "name": "a", "input": {}}, {"id": "2", "name": "b", "input": {}}]}, {"role": "tool", "id": "1", "content": "{}"}, {"role": "tool", "id": "2", "content": "no such day", "error": True}, {"role": "assistant", "content": "Done."}]
test("One line for everything", lambda: assert_equal(outline(M)[1:], ["call: a", "call: b", "ok", "error: no such day", "answer: Done."]))
test("Long texts are cut", lambda: assert_equal(outline(M)[0], "user: " + "x" * 40))
test("An empty run is an empty list", lambda: assert_equal(outline([]), []))
`
    }
  ],
  quiz: [
    { q: 'Where do you begin when an answer is wrong?', options: ['At the last sentence', 'At the top, and stop at the first step that wasn\'t sensible', 'At the model'], answer: 1, explain: 'Everything after it follows from it.' },
    { q: 'Pip took a wrong date, but nobody had told it today\'s date. What\'s the cause?', options: ['A missing fact', 'A careless model', 'A poor tool'], answer: 0, explain: 'With what it knew, it could only guess.' },
    { q: 'Which repair do people reach for too soon?', options: ['A better error text', 'A missing fact', 'A bigger model'], answer: 2, explain: 'It costs more every day and often only hides the cause.' }
  ],
  project:
  {
    id: 'reading-a-run-p',
    title: 'Reading for ten minutes',
    instructions: `<p>Take the <b>Bench</b> in the menu of this course and run five questions of your own. Or take a conversation with an assistant that you use anyway.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The oddest run: what was asked, what came out?', placeholder: '...', rows: 4 }, { label: '2. The first step where you\'d say "no"', placeholder: '...', rows: 4 }, { label: '3. Fact, rule, tool or model?', placeholder: '...', rows: 4 }, { label: '4. What would you change? Only one thing', placeholder: '...', rows: 4 }],
    checklist: ['I read from the top down', 'My change concerns the first wrong step, not the last sentence'],
    model: `<p><b>1:</b> I asked for "the cheapest repair". It gave me the price of a full service.</p>
<p><b>2:</b> the call <code>price_of("full service")</code>. I hadn't said what kind of repair.</p>
<p><b>3:</b> tool: <code>price_of</code> can only do one kind at a time, there's no list.</p>
<p><b>4:</b> without an input, <code>price_of</code> gives back all the prices.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
