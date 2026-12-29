window.LESSONS.push({
  id: 'sort-causes',
  title: 'Sorting causes',
  summary: 'Tool, context, rules, model, or an unfair test.',
  sections: [
    {
      heading: 'Five drawers',
      html: `
<p>Every failed run gets a label. Five are enough, and each one has its own remedy:</p>
<div class="tbl"><table><tr><th>Drawer</th><th>How you recognise it</th><th>Remedy</th></tr><tr><td><b>Tool</b></td><td>Wrong or empty data, a message that doesn't help</td><td>Repair the tool, make the message better (Chapter 4)</td></tr><tr><td><b>Context</b></td><td>The needed fact wasn't there, or was buried</td><td>Fetch it, clear up, summarise better (Chapter 7)</td></tr><tr><td><b>Rules</b></td><td>Unclear, contradictory, missing</td><td>One clear sentence, one example (Chapter 6)</td></tr><tr><td><b>Model</b></td><td>Everything was there and clear, and still wrong</td><td>A tool, a check, more thinking time, a bigger model</td></tr><tr><td><b>Test</b></td><td>The answer was right</td><td>Repair the test (Chapter 16)</td></tr></table></div>
<p>Go through them <b>in this order</b>. "It's the model" only comes when the first three have been ruled out. In practice, that drawer is much emptier than people think.</p>
`
    },
    {
      heading: 'Then count',
      html: `
<p>Ten labelled runs are a plan of work:</p>
<p>Six out of ten failures, two causes, ten minutes. None of it needed a new model.</p>
`,
      examples: [
        { caption: 'What\'s worth repairing?', code: `from collections import Counter

labels = ["tool: Sunday", "rules: earliest or part", "rules: earliest or part", "tool: time format", "rules: earliest or part",
          "context: summary", "rules: earliest or part", "model: weekday", "test: digit", "tool: time format"]
minutes = {"tool: Sunday": 15, "rules: earliest or part": 5, "tool: time format": 5, "context: summary": 120, "model: weekday": 40, "test: digit": 5}

count = Counter(labels)
for label, n in count.most_common():
    print(f"{label:25} {'■' * n} {n}")
print()
for label in sorted(count, key=lambda l: -count[l] / minutes[l])[:3]:
    print(f"{label:25} {count[label]} runs for {minutes[label]} minutes of work")` }
      ],
      tip: 'Repair the <b>tests</b> first, even if it\'s only one. As long as they judge wrongly, you can\'t trust any number that comes afterwards.'
    }
  ],
  exercises: [
    {
      id: 'sort-causes-1',
      title: 'Label by order',
      instructions: `<p>Write <code>cause(run)</code>. <code>run</code> is a dictionary with true or false values: <code>answer_right</code>, <code>tool_data_right</code>, <code>fact_in_context</code>, <code>rules_clear</code>. Give back the first drawer that fits, checked in this order: <code>"test"</code> (the answer was right), <code>"tool"</code>, <code>"context"</code>, <code>"rules"</code>, otherwise <code>"model"</code>. And write <code>plan(runs)</code>: a list of pairs <code>(cause, count)</code>, <code>"test"</code> always first if it occurs, then by count downwards, and with equal counts by name.</p>`,
      starter: `def cause(run):
    return "model"

def plan(runs):
    return []

ok = {"answer_right": False, "tool_data_right": True, "fact_in_context": True, "rules_clear": True}
print(plan([ok, {**ok, "rules_clear": False}, {**ok, "answer_right": True}]))
`,
      hint: 'Sort by a tuple: <code>(c != "test", -n, c)</code>.',
      solution: `from collections import Counter

def cause(run):
    if run["answer_right"]:
        return "test"
    for key, name in (("tool_data_right", "tool"), ("fact_in_context", "context"), ("rules_clear", "rules")):
        if not run[key]:
            return name
    return "model"

def plan(runs):
    count = Counter(cause(r) for r in runs)
    return sorted(count.items(), key=lambda x: (x[0] != "test", -x[1], x[0]))

ok = {"answer_right": False, "tool_data_right": True, "fact_in_context": True, "rules_clear": True}
print(plan([ok, {**ok, "rules_clear": False}, {**ok, "answer_right": True}]))
`,
      tests: `K = {"answer_right": False, "tool_data_right": True, "fact_in_context": True, "rules_clear": True}
test("All ruled out: the model", lambda: assert_equal(cause(K), "model"))
test("The tool comes before the rules", lambda: assert_equal(cause({**K, "tool_data_right": False, "rules_clear": False}), "tool"))
test("A right answer: the test", lambda: assert_equal(cause({**K, "answer_right": True, "rules_clear": False}), "test"))
test("The plan", lambda: assert_equal(plan([K, {**K, "rules_clear": False}, {**K, "rules_clear": False}, {**K, "answer_right": True}, {**K, "fact_in_context": False}]), [("test", 1), ("rules", 2), ("context", 1), ("model", 1)]))
`
    }
  ],
  quiz: [
    { q: 'In which order do you look for the cause?', options: ['Model first', 'Tool, context, rules, and only then the model', 'In alphabetical order'], answer: 1, explain: 'And before that: was the answer perhaps right?' },
    { q: 'Every fact was there, the rules were clear, and still wrong. What helps?', options: ['A tool or a check for this step, more thinking time, or a bigger model', 'Writing the rule a second time, in capital letters and with an exclamation mark', 'Fewer tests'], answer: 0, explain: 'That\'s the drawer "model".' },
    { q: 'Why repair unfair tests first?', options: ['They\'re the easiest to repair, and you see a better number on the same day', 'Rosa wants it', 'As long as they judge wrongly, no later number can be trusted'], answer: 2, explain: 'You\'d even repair things that aren\'t broken.' }
  ],
  project:
  {
    id: 'sort-causes-p',
    title: 'Label your ten',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your failures, each with a drawer', placeholder: '...', rows: 4 }, { label: '2. The most frequent cause', placeholder: '...', rows: 4 }, { label: '3. The repair, and how long it takes', placeholder: '...', rows: 4 }, { label: '4. Which one do you leave for now, and why?', placeholder: '...', rows: 4 }],
    checklist: ['For each "model", I\'ve ruled out tool, context and rules'],
    model: `<p><b>1:</b> context (2), rules (1), tool (4), test (1), model (2)</p>
<p><b>2:</b> the tool: <code>search_rules</code> also finds expired versions.</p>
<p><b>3:</b> a filter by date, 20 minutes.</p>
<p><b>4:</b> one "model": it happened once in 200 runs and only costs a question back.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
