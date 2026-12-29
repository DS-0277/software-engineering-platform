window.LESSONS.push({
  id: 'the-evidence',
  title: 'What the evidence says',
  summary: 'Where agents help, where they fail, and why demos mislead.',
  sections: [
    {
      heading: 'Three honest numbers',
      html: `
<p><b>One.</b> In 2026, McKinsey asked 1,719 people in 97 countries. About two in ten organisations are using agents on a larger scale in at least one area. Among large companies it's 40%, among smaller ones 22%, the same as the year before. And only 37% see any effect of AI on their profit at all.</p>
<p><b>Two.</b> The Remote Labor Index takes real jobs that people did for money: a 3D model, a data analysis, a small game. In October 2025, the best agent did 2.5% of them as well as the paid professional. In July 2026, it was 15.8%. That's six times as many in nine months, and it still means that five out of six failed.</p>
<p><b>Three.</b> In a well-known test with pretend shop customers (tau-bench, 2024), the best agent of the time solved about 61% of the tasks. Asked to solve the same task <b>eight times in a row</b>, it managed fewer than 25%.</p>
`
    },
    {
      heading: 'Why a demo misleads',
      html: `
<p>A demo is <b>one</b> run, with a question that was chosen, by the person who built it. Daily use is a thousand runs with questions nobody expected.</p>
<p>And steps multiply. If each step succeeds 95 times out of 100, a job with ten steps succeeds only about 60 times out of 100. So most of this course is about three things: <b>fewer steps</b>, <b>steps that are checked</b>, and <b>a way back</b> when one goes wrong.</p>
`,
      examples: [
        { caption: 'Ten steps at 95%', code: `one_step = 0.95
for steps in (1, 3, 5, 10, 20):
    print(f"{steps:2} steps: {one_step ** steps:.0%} of the jobs succeed")` }
      ]
    },
    {
      heading: 'What the good ones do',
      html: `
<p>The agents that hold up in daily use are rarely the most free ones. They have a narrow job, a check for every result, few and clear tools, and a person for the odd cases. That's less exciting than the demo, and it's what people pay for.</p>
`,
      tip: 'These numbers are from December 2026 and will be old soon. The way to read them won\'t be: how many tries, whose tasks, who judged, and who wrote the report?'
    }
  ],
  exercises: [
    {
      id: 'the-evidence-1',
      title: 'How sure does a step have to be?',
      instructions: `<p>Write <code>needed(job, steps)</code>. It says how often a single step has to succeed so that the whole job succeeds with the share <code>job</code>. Example: for 90% of the jobs with 10 steps, each step needs about 98.95%.</p>`,
      starter: `def needed(job, steps):
    return job

print(f"{needed(0.9, 10):.2%}")
`,
      hint: 'If <code>p ** steps</code> is the whole job, then <code>p</code> is the job to the power of <code>1 / steps</code>.',
      solution: `def needed(job, steps):
    return job ** (1 / steps)

print(f"{needed(0.9, 10):.2%}")
`,
      tests: `test("One step: the same number", lambda: assert_close(needed(0.9, 1), 0.9))
test("Ten steps for 90%", lambda: assert_close(round(needed(0.9, 10), 4), 0.9895))
test("Twenty steps for 80%", lambda: assert_close(round(needed(0.8, 20), 4), 0.9889))
`
    }
  ],
  quiz: [
    { q: 'Each step succeeds 95% of the time. About how often does a job with ten steps succeed?', options: ['95%', '60%', '9.5%'], answer: 1, explain: '0.95 multiplied by itself ten times is about 0.6.' },
    { q: 'An agent solves a task once. What do you know?', options: ['It can solve it every time, because a model doesn\'t forget what it has once managed', 'It\'s good enough for customers', 'It can solve it, but not how reliably'], answer: 2, explain: 'In the well-known shop test, fewer than 25% of tasks went well eight times in a row.' },
    { q: 'What do agents that hold up in daily use usually have?', options: ['The largest number of tools', 'A narrow job, checks, and a person for the odd cases', 'Complete freedom'], answer: 1, explain: 'Less freedom, more checks.' }
  ],
  project:
  {
    id: 'the-evidence-p',
    title: 'Read one claim critically',
    instructions: `<p>Find a headline or an advert that promises something about agents, and take it apart.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The claim, word for word', placeholder: '...', rows: 4 }, { label: '2. Who measured it, and what do they sell?', placeholder: '...', rows: 4 }, { label: '3. How many tasks, whose tasks, and how many tries for each?', placeholder: '...', rows: 4 }, { label: '4. Compared with what?', placeholder: '...', rows: 4 }, { label: '5. What would you have to see to believe it for your own work?', placeholder: '...', rows: 4 }],
    checklist: ['I wrote down what isn\'t said', 'I named a small test that I could do myself'],
    model: `<p><b>1:</b> "Solves 80% of all customer requests by itself."</p>
<p><b>2:</b> the maker, on its own page.</p>
<p><b>3:</b> isn't said. Neither is what "solved" means: perhaps only that the customer stopped writing.</p>
<p><b>4:</b> isn't said either. Our FAQ page also solves many requests.</p>
<p><b>5:</b> fifty of our own requests from last month, each tried three times, and two of us decide what counts as solved.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
