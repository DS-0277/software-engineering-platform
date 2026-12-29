window.LESSONS.push({
  id: 'team-bill',
  title: 'The bill for a team',
  summary: 'Tokens, time and care.',
  sections: [
    {
      heading: 'What does a team cost?',
      html: `
<p>More than you'd think. Anthropic reported in 2025 on its own research system: single agents used about 4 times as many tokens as a chat, and the team about <b>15 times</b> as many. In return, it was a good 90% better than a single agent in an internal test with broad research questions. (Checked in December 2026.)</p>
<p>Where do the tokens go?</p>
<ul><li>Each helper needs its brief and its tool descriptions</li><li>Several read <b>the same thing</b></li><li>The lead reads all the reports</li><li>Repeats when something's missing</li></ul>
<p>For small tasks, the team is far more expensive. For large ones, it can even be <b>cheaper</b>, because a single agent drags its overfull desk along with every step (Lesson 7.1). Caching shifts this limit towards the single agent.</p>
`,
      examples: [
        { caption: 'The sum', code: `def one_agent(pieces, read):
    """Everything on one desk: every step sends the whole desk again."""
    return sum(read * (i + 1) for i in range(pieces))

def team(pieces, read, brief=3, report=1):
    """Every helper has only its piece. The lead has the reports."""
    return pieces * (brief + 2 * read + report) + brief + 2 * pieces * report

print(f"{'pieces':>6} {'one, thousand tokens':>22} {'team':>6}")
for pieces in (1, 2, 4, 8, 16):
    print(f"{pieces:6} {one_agent(pieces, 8):22} {team(pieces, 8):6}")` }
      ]
    },
    {
      heading: 'The invisible bill',
      html: `
<ul><li><b>Somebody has to look after it.</b> Five sets of rules, five collections of tests, five records per task</li><li><b>Finding faults</b> takes longer, because the cause is often in between</li><li><b>A new model</b> has to be tested in five places</li></ul>
<p>That's why the order is: first one good agent. Then a checker. Only then helpers, if you've <b>measured</b> that it helps.</p>
`
    }
  ],
  exercises: [
    {
      id: 'team-bill-1',
      title: 'Is it worth it?',
      instructions: `<p>Write <code>worth(one, team, value_per_point, runs)</code>. <code>one</code> and <code>team</code> are dictionaries with <code>rate</code> (0 to 1) and <code>cost</code> (dollars per run). <code>value_per_point</code> says how many dollars one percentage point more success <b>per run</b> is worth. Give back a dictionary: <code>"gain"</code>: what the better rate is worth over all the runs; <code>"extra"</code>: the extra costs over all the runs; <code>"worth"</code>: <code>True</code> if the gain is greater. Round money to 2 places.</p>`,
      starter: `def worth(one, team, value_per_point, runs):
    return {"gain": 0, "extra": 0, "worth": True}

print(worth({"rate": 0.80, "cost": 0.05}, {"rate": 0.90, "cost": 0.60}, 0.02, 100))
`,
      hint: 'Percentage points: <code>(team["rate"] - one["rate"]) * 100</code>.',
      solution: `def worth(one, team, value_per_point, runs):
    gain = round((team["rate"] - one["rate"]) * 100 * value_per_point * runs, 2)
    extra = round((team["cost"] - one["cost"]) * runs, 2)
    return {"gain": gain, "extra": extra, "worth": gain > extra}

print(worth({"rate": 0.80, "cost": 0.05}, {"rate": 0.90, "cost": 0.60}, 0.02, 100))
`,
      tests: `test("Ten points aren't enough here", lambda: assert_equal(worth({"rate": 0.8, "cost": 0.05}, {"rate": 0.9, "cost": 0.6}, 0.02, 100), {"gain": 20.0, "extra": 55.0, "worth": False}))
test("If a success is worth a lot", lambda: assert_equal(worth({"rate": 0.8, "cost": 0.05}, {"rate": 0.9, "cost": 0.6}, 0.5, 10)["worth"], True))
test("Worse and dearer", lambda: assert_equal(worth({"rate": 0.9, "cost": 0.1}, {"rate": 0.8, "cost": 0.6}, 1, 1), {"gain": -10.0, "extra": 0.5, "worth": False}))
`
    }
  ],
  quiz: [
    { q: 'How many tokens did a team need in Anthropic\'s report, compared with a chat?', options: ['Half', 'About 15 times as many', 'Exactly the same number, because the work was only shared out differently'], answer: 1, explain: 'A single agent: about 4 times.' },
    { q: 'When can a team even be cheaper than one agent?', options: ['When there\'s a lot to read and one agent would drag it all along with every step', 'Always', 'When everybody in it uses a smaller model than the single agent would use'], answer: 0, explain: 'Every step sends the whole desk again.' },
    { q: 'In which order do you build?', options: ['First the whole team, then leave out whatever turns out not to be needed', 'First five agents, then the lead', 'First one good agent, then a checker, then helpers if it\'s measured to help'], answer: 2, explain: 'Every additional agent has to earn its place.' }
  ],
  project:
  {
    id: 'team-bill-p',
    title: 'Your bill',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A task for which you\'d consider a team', placeholder: '...', rows: 4 }, { label: '2. What does one agent cost, how good is it? (measured or estimated, say which)', placeholder: '...', rows: 4 }, { label: '3. What would the team cost?', placeholder: '...', rows: 4 }, { label: '4. How much better would it have to be to be worth it?', placeholder: '...', rows: 4 }, { label: '5. Who looks after it?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve also counted my own time'],
    model: `<p><b>1:</b> once a year: compare offers for the new fence.</p>
<p><b>2:</b> estimated: 40 cents, and it forgets one in five suppliers.</p>
<p><b>3:</b> about $3.</p>
<p><b>4:</b> a forgotten supplier can cost $200. So it pays off, once a year.</p>
<p><b>5:</b> nobody needs to, it's a single run.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
