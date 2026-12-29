window.LESSONS.push({
  id: 'choosing',
  title: 'Choosing, and changing later',
  summary: 'Needs, lock-in and a small trial.',
  sections: [
    {
      heading: 'Not "which is the best?"',
      html: `
<p>There's no best one. There's one that fits: your language, your team, your cloud, your task. Three steps are enough:</p>
<ol><li><b>Knock-out questions.</b> Language? Models of several providers? May data leave the house? Usually three are left over</li><li><b>Weigh.</b> What's really important to you? And what isn't?</li><li><b>Try out.</b> The same small task in two of them, one day each, <b>with your test tasks</b>. That says more than any comparison table, this one included</li></ol>
`
    },
    {
      heading: 'What to look at in the trial',
      html: `
<ul><li><b>Could you see exactly what was sent to the model?</b></li><li><b>How long did it take until the first error was found?</b> Not until the first success!</li><li><b>What does approval look like, and going on after a restart?</b></li><li><b>How many lines are about your workshop, how many about the framework?</b></li><li><b>What are the last ten entries in the list of changes?</b> Repairs, or everything new again?</li></ul>
`
    },
    {
      heading: 'So that changing stays possible',
      html: `
<p>You'll change. In two years at the latest. If you keep <b>four things outside</b>, it takes days instead of months:</p>
<ul><li><b>Tools as plain functions</b>, without a single import of the framework</li><li><b>Rules as text files</b></li><li><b>Test tasks with graders</b> that only look at the result (Chapter 16)</li><li><b>One thin file</b> that translates between your program and the framework (Lesson 25.6)</li></ul>
<p>17 or 18 out of 20: that's <b>not</b> a difference (Lesson 16.5). Usually, the same model does about equally well in all the good frameworks. So decide by what differs: days, lines, sight.</p>
`,
      examples: [
        { caption: 'A small trial, counted', code: `from spoke import bars

trials = {"framework A": {"passed": 17, "tasks": 20, "days": 1.0, "lines_theirs": 140, "lines_ours": 90},
          "framework B": {"passed": 18, "tasks": 20, "days": 2.5, "lines_theirs": 310, "lines_ours": 90},
          "own loop": {"passed": 17, "tasks": 20, "days": 1.5, "lines_theirs": 0, "lines_ours": 210}}
bars({n: t["passed"] / t["tasks"] for n, t in trials.items()}, "Test tasks passed (invented example)")
for n, t in trials.items():
    print(f"{n:12} {t['days']} days, {t['lines_theirs']:3} lines that would have to go when changing")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'choosing-1',
      title: 'Weigh, with knock-out questions',
      instructions: `<p>Write <code>choose(options, must, weights)</code>. <code>options</code> goes from name to a dictionary of properties. <code>must</code> is a dictionary from property to the required value: if the option's property is a list, the value must be in it, otherwise it must be equal (a missing property: knocked out). <code>weights</code> goes from property to weight; the points are the sum of weight times mark (missing: 0). Give back a list of <code>(name, points)</code> of those left over, most points first, with equal points by name.</p>`,
      starter: `def choose(options, must, weights):
    return []

O = {"LangGraph": {"language": ["Python", "TypeScript"], "waiting": 5, "simple": 2}, "AI SDK": {"language": ["TypeScript"], "waiting": 2, "simple": 4}}
print(choose(O, {"language": "Python"}, {"waiting": 3, "simple": 1}))
`,
      hint: '<code>sorted(..., key=lambda x: (-x[1], x[0]))</code> sorts downwards by points and upwards by name.',
      solution: `def choose(options, must, weights):
    def fits(o):
        return all(k in o and (v in o[k] if isinstance(o[k], list) else o[k] == v) for k, v in must.items())
    points = [(n, sum(w * o.get(k, 0) for k, w in weights.items())) for n, o in options.items() if fits(o)]
    return sorted(points, key=lambda x: (-x[1], x[0]))

O = {"LangGraph": {"language": ["Python", "TypeScript"], "waiting": 5, "simple": 2}, "AI SDK": {"language": ["TypeScript"], "waiting": 2, "simple": 4}}
print(choose(O, {"language": "Python"}, {"waiting": 3, "simple": 1}))
`,
      tests: `O2 = {"b": {"lang": ["py", "ts"], "x": 5, "y": 1, "free": True}, "a": {"lang": ["py"], "x": 1, "y": 5, "free": True}, "c": {"lang": ["ts"], "x": 9, "y": 9}}
test("Knock-out first", lambda: assert_equal([n for n, _ in choose(O2, {"lang": "py"}, {"x": 1})], ["b", "a"]))
test("Other weights, another winner", lambda: assert_equal(choose(O2, {"lang": "py"}, {"x": 1, "y": 3}), [("a", 16), ("b", 8)]))
test("Equal points: by name", lambda: assert_equal(choose(O2, {"free": True}, {"x": 1, "y": 1}), [("a", 6), ("b", 6)]))
test("Nobody left", lambda: assert_equal(choose(O2, {"lang": "java"}, {"x": 1}), []))
`
    }
  ],
  quiz: [
    { q: 'What says more than any comparison table?', options: ['A small trial with your own test tasks', 'The number of stars on GitHub, because thousands of people can\'t be wrong', 'The name of the company'], answer: 0, explain: 'One day each, the same task.' },
    { q: 'A passes 17, B 18 out of 20. What do you decide by?', options: ['B, because it\'s better: one task more is one task more, whichever way you look at it', 'By other things: this difference is chance', 'Neither, both are bad'], answer: 1, explain: 'Days, lines and sight differ more.' },
    { q: 'What do you keep outside the framework, so that you can change?', options: ['Only the logo', 'Everything that\'s difficult, because frameworks can only do the simple things', 'Tools as plain functions, rules as text, test tasks, one thin layer'], answer: 2, explain: 'Then a change takes days, not months.' }
  ],
  project:
  {
    id: 'choosing-p',
    title: 'Your choice, with reasons',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your knock-out questions', placeholder: '...', rows: 4 }, { label: '2. Your two most important weights', placeholder: '...', rows: 4 }, { label: '3. The trial: which task, which tests, how long?', placeholder: '...', rows: 4 }, { label: '4. The decision in one sentence, and what would change your mind', placeholder: '...', rows: 4 }],
    checklist: ['A colleague could follow it'],
    model: `<p><b>1:</b> Python; Karin has to be able to read it; no data to third parties.</p>
<p><b>2:</b> simple, and going on after days.</p>
<p><b>3:</b> the enquiry about a free plot with ten test tasks, one day each.</p>
<p><b>4:</b> "Our own loop for now. If we need a third long run, LangGraph."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
