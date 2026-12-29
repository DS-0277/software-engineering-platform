window.LESSONS.push({
  id: 'worth-it',
  title: 'Is it worth it?',
  summary: 'Value, full cost and what people now do instead.',
  sections: [
    {
      heading: 'The last question, and really the first',
      html: `
<p>You've built it, tested it, let it out. Is it any <b>use</b>? In the survey by McKinsey from summer 2026 (Lesson 1.5), 37% of companies saw any effect of AI on their profit, hardly more than the year before. The others have invested as well.</p>
<p>There are often two reasons:</p>
<ul><li><b>Only the saving is counted</b>, not the costs: looking after it, checking, repairing, rules, Rosa's questions</li><li><b>Saved minutes evaporate.</b> 40 people save six minutes a day each. Nobody notices, because nobody does anything else with them</li></ul>
`
    },
    {
      heading: 'Working it out honestly',
      html: `
<p><b>Value</b> = jobs × minutes really saved × what somebody does with those minutes</p>
<p><b>Costs</b> = building + tokens + running it + <b>looking after it</b> (reading runs, new tests, new models) + checking + mistakes</p>
<p>Looking after it is what people forget: reckon with a few hours a month, for as long as it runs. An agent that nobody looks after gets worse, even if nobody changes anything, because the world around it changes.</p>
`
    },
    {
      heading: 'What isn\'t in the money',
      html: `
<ul><li><b>Answers at night.</b> In our workshop, 30% of the customers write after 18:00. Before, they went elsewhere</li><li><b>Rosa's evenings.</b> No longer typing invoices on Sunday. How much is that worth?</li><li><b>And on the other side</b>: a customer who can't get through to a person</li></ul>
<p>The payment company Klarna is a well-known example: in 2024 it announced that its AI assistant was doing the work of 700 service people. In 2025, it began hiring people for customer service again, and its head said that quality had suffered. The assistant stayed. <b>People for what's difficult, the agent for what's frequent</b>: that's what many arrive at.</p>
`,
      examples: [
        { caption: 'Three candidates, one calculation', code: `CANDIDATES = {"answers about opening hours": (300, 1, 0.98, 5, 1), "invoices": (90, 6, 0.93, 25, 3), "advice before buying": (40, 15, 0.60, 60, 8)}
#                              jobs a month, minutes, share it finishes, hours to build, hours a month to look after it
WAGE = 30
for name, (jobs, minutes, good, build, care) in CANDIDATES.items():
    saved = jobs * good * minutes / 60 * WAGE
    monthly = saved - care * WAGE
    months = build * WAGE / monthly if monthly > 0 else None
    print(f"{name:28} saves \${saved:4.0f} a month, looking after it \${care * WAGE:3}   {'pays off after ' + str(round(months, 1)) + ' months' if months else 'never pays off'}")` }
      ],
      tip: '<b>Switching off is also a result.</b> If an agent isn\'t worth it after three months: thank everybody, keep the tests, write down what you\'ve learned. The next idea will be better.'
    }
  ],
  exercises: [
    {
      id: 'worth-it-1',
      title: 'Does it pay off?',
      instructions: `<p>Write <code>payback(value_per_month, cost_per_month, build, growth=0, months=36)</code>. Each month brings <code>value_per_month - cost_per_month</code>. The value grows by <code>growth</code> (0.05 = 5%) each month, starting from the second one. Give back the number of the first month at the end of which the sum of all months has covered <code>build</code>, or <code>None</code> if that doesn't happen within <code>months</code> months. If <code>build</code> is 0 or less: 0.</p>`,
      starter: `def payback(value_per_month, cost_per_month, build, growth=0, months=36):
    return build / (value_per_month - cost_per_month)

print(payback(300, 100, 900))
`,
      hint: 'A loop over the months that adds up and multiplies the value by <code>1 + growth</code> afterwards.',
      solution: `def payback(value_per_month, cost_per_month, build, growth=0, months=36):
    if build <= 0:
        return 0
    total, value = 0, value_per_month
    for month in range(1, months + 1):
        total += value - cost_per_month
        if total >= build:
            return month
        value *= 1 + growth
    return None

print(payback(300, 100, 900))
`,
      tests: `test("In the fifth month", lambda: assert_equal(payback(300, 100, 900), 5))
test("Exactly", lambda: assert_equal(payback(300, 100, 800), 4))
test("Never", lambda: assert_equal([payback(100, 100, 1), payback(50, 100, 500)], [None, None]))
test("With growth", lambda: assert_equal(payback(100, 100, 50, 0.1), 4))
test("Built for nothing", lambda: assert_equal(payback(1, 5, 0), 0))
`
    }
  ],
  quiz: [
    { q: 'Which cost is forgotten most often?', options: ['The tokens', 'Looking after it, every month, as long as it runs', 'The computer'], answer: 1, explain: 'Reading runs, new tests, new models.' },
    { q: 'Everybody saves six minutes a day. Why doesn\'t the company notice?', options: ['The minutes evaporate if nobody does anything else with them', 'Six minutes is too much to notice in a day and too little to notice in a month', 'Because of the tax'], answer: 0, explain: 'Decide beforehand what the time is for.' },
    { q: 'After three months, the agent isn\'t worth it. What then?', options: ['Carry on, because it was expensive to build and will surely pay off some day', 'Hide it', 'Switch it off, keep the tests, write down what you\'ve learned'], answer: 2, explain: 'What\'s been spent is no reason to go on spending.' }
  ],
  project:
  {
    id: 'worth-it-p',
    title: 'Your honest calculation',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Jobs a month, minutes each, and how many it really finishes', placeholder: '...', rows: 4 }, { label: '2. Building, running, looking after it', placeholder: '...', rows: 4 }, { label: '3. What does somebody do with the time saved?', placeholder: '...', rows: 4 }, { label: '4. What\'s better or worse and isn\'t in the money?', placeholder: '...', rows: 4 }, { label: '5. When would you switch it off?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve also counted the hours I spend looking after it'],
    model: `<p><b>1:</b> 60 photos, 3 minutes, 93%: 2.8 hours a month.</p>
<p><b>2:</b> 20 hours to build, 1 hour a month, 40 cents of tokens.</p>
<p><b>3:</b> Karin finally has time for the waiting list.</p>
<p><b>4:</b> better: nobody stands in the shed with a slip of paper. Worse: Karin no longer sees everybody once a month.</p>
<p><b>5:</b> if more than a quarter of the photos end up with Karin for three months.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
