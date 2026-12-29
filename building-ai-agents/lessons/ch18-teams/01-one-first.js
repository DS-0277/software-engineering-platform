window.LESSONS.push({
  id: 'one-first',
  title: 'One agent first',
  summary: 'When a team helps, and when it makes things worse.',
  sections: [
    {
      heading: 'Ten agents sound better than one',
      html: `
<p>A "team" made of a researcher, a planner, a writer, a critic and a boss: it looks great on a slide. In daily work, such a team is often slower, dearer and <b>worse</b> than a single good agent. The reason is simple: every handover is a place where something gets lost. And each agent only sees a part.</p>
<p>In December 2025, researchers from Google and MIT really measured it: 180 combinations of models, team shapes and tasks. (Checked in December 2026.)</p>
`
    },
    {
      heading: 'What you can take from it',
      html: `
<ul><li><b>Work that falls apart into independent pieces</b> gets better with a team and a lead: up to 81% in their finance task, where several sources are read at the same time</li><li><b>Work where each step depends on the one before</b> gets worse, whatever the team: by 39% to 70% in their planning task</li><li><b>Mistakes grow.</b> In a team without a lead, they were 17 times as frequent as with one agent. With a lead who checks, still 4 times</li><li><b>Many tools</b> make teamwork dearer still, because every agent has to know them</li></ul>
<p>The study worked with fixed budgets and the models of its time. Don't learn the numbers by heart, learn the question: <b>can the work be divided?</b></p>
`
    },
    {
      heading: 'Four good reasons for a second agent',
      html: `
<ol><li><b>Room.</b> Reading 40 pages fills the context. A helper reads them and sends back five lines</li><li><b>Time.</b> Four things that have nothing to do with each other run side by side</li><li><b>Rights.</b> The one who reads strange mails mustn't be the one who orders (Lesson 15.3)</li><li><b>Fresh eyes.</b> The one who checks mustn't be the one who made it</li></ol>
<p>"It's clearer that way" isn't a reason. For that, there are functions.</p>
`,
      examples: [
        { caption: 'A chain gets weaker with every link', code: `from spoke import bars

keeps = 0.95                                    # how much of the important things survives a handover
one = 0.90                                      # how good one agent is at the job
bars({f"{n} agents in a row": one * keeps ** (n - 1) for n in (1, 2, 4, 8)}, "the same work, passed on")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'one-first-1',
      title: 'Team or not?',
      instructions: `<p>Write <code>team_or_one(task)</code>. <code>task</code> is a dictionary with <code>parts</code> (number of pieces), <code>depends</code> (does one piece need the result of another? true or false), <code>tokens</code> (how much has to be read in all), <code>room</code> (how much fits into a context), <code>needs_check</code> (does a second pair of eyes have to look at it?). Give back</p>
<ul><li><code>"one with a checker"</code> if <code>needs_check</code>, and the work fits into the room or its pieces depend on each other</li><li><code>"lead and helpers"</code> if there are at least 3 pieces that don't depend on each other <b>and</b> the reading doesn't fit into the room</li><li>otherwise <code>"one"</code></li></ul>
<p>Check in this order.</p>`,
      starter: `def team_or_one(task):
    return "lead and helpers"

print(team_or_one({"parts": 5, "depends": True, "tokens": 300, "room": 200, "needs_check": False}))
`,
      hint: '<code>fits = task["tokens"] &lt;= task["room"]</code>',
      solution: `def team_or_one(task):
    fits = task["tokens"] <= task["room"]
    if task["needs_check"] and (fits or task["depends"]):
        return "one with a checker"
    if task["parts"] >= 3 and not task["depends"] and not fits:
        return "lead and helpers"
    return "one"

print(team_or_one({"parts": 5, "depends": True, "tokens": 300, "room": 200, "needs_check": False}))
`,
      tests: `T = lambda **k: {"parts": 5, "depends": False, "tokens": 300, "room": 200, "needs_check": False, **k}
test("Independent and too much to read", lambda: assert_equal(team_or_one(T()), "lead and helpers"))
test("Steps that depend on each other", lambda: assert_equal(team_or_one(T(depends=True)), "one"))
test("It fits anyway", lambda: assert_equal(team_or_one(T(tokens=50)), "one"))
test("Second pair of eyes", lambda: assert_equal((team_or_one(T(tokens=50, needs_check=True)), team_or_one(T(depends=True, needs_check=True))), ("one with a checker", "one with a checker")))
test("Two pieces aren't a team", lambda: assert_equal(team_or_one(T(parts=2)), "one"))
`
    }
  ],
  quiz: [
    { q: 'Which work gets better with a team?', options: ['Several independent pieces that can run at the same time', 'Steps that build on each other, because then everybody can concentrate on one', 'Every kind'], answer: 0, explain: 'Can the work be divided? That\'s the question.' },
    { q: 'What happens to mistakes in a team without a lead?', options: ['They cancel each other out', 'They\'re passed on and grow', 'Nothing'], answer: 1, explain: '17 times as many in the study, with a lead still 4 times.' },
    { q: 'Which reason for a second agent is a good one?', options: ['It looks more professional', 'Then there are more names', 'The one who reads strange mails shouldn\'t be allowed to order'], answer: 2, explain: 'Separate rights, more room, more time, or fresh eyes.' }
  ],
  project:
  {
    id: 'one-first-p',
    title: 'Does your agent need a team?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which pieces does its biggest task have? Which depend on each other?', placeholder: '...', rows: 4 }, { label: '2. Which of the four reasons applies?', placeholder: '...', rows: 4 }, { label: '3. What would you lose at each handover?', placeholder: '...', rows: 4 }, { label: '4. Your decision for now', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t chosen a team because it looks better'],
    model: `<p><b>1:</b> read 40 replies to the survey, count the wishes, write a summary. The summary needs the count.</p>
<p><b>2:</b> room, at most. But 40 replies are 12,000 tokens, they fit.</p>
<p><b>3:</b> the tone of the replies.</p>
<p><b>4:</b> one agent. Karin checks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
