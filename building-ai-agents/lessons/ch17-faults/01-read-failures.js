window.LESSONS.push({
  id: 'read-failures',
  title: 'Read the failures',
  summary: 'What numbers don\'t show.',
  sections: [
    {
      heading: '71%, and now?',
      html: `
<p>The number says <b>that</b> something's wrong. It doesn't say <b>what</b>. The most useful hour in building agents is an unspectacular one: open the failed runs and read them, from the first line to the last.</p>
<p>Many skip that. They see 71%, have an idea ("a better model!"), and try it out. Sometimes it helps. But mostly you'd have seen the real cause within ten minutes, and it wouldn't have been the model.</p>
`
    },
    {
      heading: 'How to read',
      html: `
<ol><li><b>Take ten failed runs</b>, not one. One is a story, ten show a pattern</li><li><b>Look for the first wrong step.</b> Everything after it is a consequence</li><li><b>Ask: what did the model know at this moment?</b> Not what you know. Read only what was in its context up to this line. Often you'd have done the same</li><li><b>Write down one sentence.</b> "Tool offers times on a Sunday"</li><li><b>Also read three that passed.</b> Some pass by luck</li></ol>
<p>Three in four faults are in one kind of task. Begin there. And the failed questions all needed ten steps: that's the limit, so probably a loop.</p>
`,
      examples: [
        { caption: 'Which ten should I read?', code: `runs = [("booking", True, 4)] * 60 + [("booking", False, 5)] * 4 + [("chain", True, 6)] * 9 + [("chain", False, 5)] * 17 + [("question", True, 2)] * 95 + [("question", False, 10)] * 5

groups = {}
for task, passed, steps in runs:
    g = groups.setdefault(task, {"n": 0, "failed": 0, "steps": []})
    g["n"] += 1
    if not passed:
        g["failed"] += 1
        g["steps"].append(steps)

for task, g in sorted(groups.items(), key=lambda x: -x[1]["failed"]):
    print(f"{task:9} {g['failed']:3} of {g['n']:3} failed ({g['failed'] / g['n']:.0%}), steps on average {sum(g['steps']) / len(g['steps']):.0f}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'read-failures-1',
      title: 'The first wrong step',
      instructions: `<p>In a run, every step has a <code>kind</code> and possibly some data. Write <code>first_wrong(steps, checks)</code>. <code>checks</code> is a list of pairs <code>(name, test)</code>. <code>test(step, before)</code> gives back <code>True</code> if something's wrong with this step; <code>before</code> is the list of the steps before it. Give back <code>(index, name)</code> of the earliest wrong step, and with several checks for the same step the first in the list. <code>None</code> if nothing's wrong.</p>`,
      starter: `def first_wrong(steps, checks):
    return None

steps = [{"kind": "call", "name": "free_slots"}, {"kind": "result", "text": "error"}, {"kind": "say", "text": "Done!"}]
print(first_wrong(steps, [("error", lambda s, before: s.get("text") == "error")]))
`,
      hint: 'Outside the steps, inside the checks. Not the other way round.',
      solution: `def first_wrong(steps, checks):
    for i, step in enumerate(steps):
        for name, test in checks:
            if test(step, steps[:i]):
                return (i, name)
    return None

steps = [{"kind": "call", "name": "free_slots"}, {"kind": "result", "text": "error"}, {"kind": "say", "text": "Done!"}]
print(first_wrong(steps, [("error", lambda s, before: s.get("text") == "error")]))
`,
      tests: `S = [{"kind": "call", "name": "a"}, {"kind": "result", "text": "error"}, {"kind": "call", "name": "a"}, {"kind": "say", "text": "Done!"}]
twice = ("called twice", lambda s, b: s["kind"] == "call" and s in b)
error = ("error", lambda s, b: s.get("text") == "error")
test("The earliest one counts, not the first check", lambda: assert_equal(first_wrong(S, [twice, error]), (1, "error")))
test("Looks back", lambda: assert_equal(first_wrong(S, [twice]), (2, "called twice")))
test("Same step: first check", lambda: assert_equal(first_wrong(S, [("x", lambda s, b: True), error]), (0, "x")))
test("Nothing wrong", lambda: assert_equal(first_wrong(S, []), None))
`
    }
  ],
  quiz: [
    { q: 'The success rate falls to 71%. What do you do first?', options: ['Get a bigger model', 'Read ten failed runs', 'Rewrite all the rules'], answer: 1, explain: 'Otherwise you\'re treating something you haven\'t seen.' },
    { q: 'Which step in a run do you look for?', options: ['The first wrong one', 'The last one', 'The longest one, because that\'s where the model had the most trouble'], answer: 0, explain: 'What follows is usually only a consequence.' },
    { q: '"How could it be so stupid?" What helps against that?', options: ['Another model', 'Writing the rule that it broke in capital letters at the top of the instructions', 'Reading only what was in its context up to that line'], answer: 2, explain: 'Often the information was missing or contradictory.' }
  ],
  project:
  {
    id: 'read-failures-p',
    title: 'Read ten',
    instructions: `<p>Take ten runs of any assistant that didn't go well (also your own chats).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The three first wrong steps you found, one sentence each', placeholder: '...', rows: 4 }, { label: '2. What did the model know at that moment?', placeholder: '...', rows: 4 }, { label: '3. Do several have the same cause?', placeholder: '...', rows: 4 }],
    checklist: ['I looked for the first wrong step, not the most annoying one'],
    model: `<p><b>1:</b> it took "the shed rule" for the one of 2024; it answered before it had looked; it mixed up plot 6 and plot 9.</p>
<p><b>2:</b> in the first case, both versions were in the context, without a date.</p>
<p><b>3:</b> yes: twice, the date was missing.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
