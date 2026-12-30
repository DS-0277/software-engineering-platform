window.LESSONS.push({
  id: 'spending-less',
  title: 'Spending less',
  summary: 'Fresh sessions, smaller models, quieter tools.',
  sections: [
    {
      heading: 'Saving without getting worse',
      html: `
<p>The best thing about it: nearly everything that saves money also makes the results <b>better</b>, because the desk is clearer.</p>
<ol><li><b>Start again after each task.</b> <code>/clear</code>. The most effective of all</li><li><b>Make tools quiet.</b> Test runner in short mode, only failures. A line in AGENTS.md: "<code>npm test -- --reporter=dot</code>"</li><li><b>Name the place in the brief.</b> "In <code>src/orders.js</code>" saves the search through 30 files</li><li><b>The right model.</b> Small tasks for the small one. A small model that needs three attempts isn't cheap (Lesson 5.7)</li><li><b>Take a look at what's always there.</b> Three MCP servers and 400 lines of AGENTS.md get read in every single step</li><li><b>Big searches to a helper</b> if you'll be carrying on afterwards for a long time (Lesson 17.5)</li></ol>
`
    },
    {
      heading: 'Where you shouldn\'t save',
      html: `
<ul><li>On the <b>brief:</b> 200 words cost less than a tenth of a cent</li><li>On <b>checking:</b> a review agent for $0.30 against a Saturday without orders</li><li>On <b>thinking</b> with difficult things: a wrong plan is the most expensive thing there is</li></ul>
<p>And don't forget the largest item: <b>your time.</b> If an hour costs $50, then a session for $4 that saves you 20 minutes is a bargain, and a free one that costs you 20 minutes of repairs is expensive.</p>
`
    }
  ],
  exercises: [
    {
      id: 'spending-less-1',
      title: 'Cheap model or expensive one?',
      instructions: `<p>The same task, with a small and a large model. The small one needs more attempts, and you need more time for repairs. Your hour costs $50.</p>`,
      kind: 'sheet',
      sheet: `| Small model | Large model
Costs per attempt in $ | 0.10 | 0.90
Attempts | 4 | 1
Your minutes per attempt (reading, briefing) | 6 | 8
Repairs by hand, minutes | 10 | 2
Costs of the model | . | .
Your time in minutes | . | .
Total in $ | . | .
!width A 290
!format B8:C8 $0.00`,
      goals: [
      { t: 'The model costs and your time are right', f: function (s, h) { return (h.near(h.v('B6'), 0.4) && h.near(h.v('C6'), 0.9) && h.near(h.v('B7'), 34) && h.near(h.v('C7'), 10)); } },
      { t: 'The total is right', f: function (s, h) { return (h.near(h.v('B8'), 28.73, 0.01) && h.near(h.v('C8'), 9.23, 0.01)); } }
    ],
      done: '$0.40 against $0.90 for the model, but $28.73 against $9.23 altogether. If the small one gets it right the first time, it wins. That\'s why you should measure it.',
      hint: 'Time: attempts times minutes plus repairs. Total: model costs plus time times 50, divided by 60.',
      solution: `B6: =B2*B3
C6: =C2*C3
B7: =B3*B4+B5
C7: =C3*C4+C5
B8: =B6+B7*50/60
C8: =C6+C7*50/60`
    }
  ],
  quiz: [
    { q: 'Which lever nearly always helps?', options: ['A fresh session for each task', 'Shorter briefs', 'Leaving out the tests'], answer: 0, explain: 'And the results get better, too.' },
    { q: 'The small model costs a ninth but needs four attempts. Which is cheaper?', options: ['Always the small one, because four times a ninth is less than one', 'Always the large one', 'You have to include your time. Then it\'s often the large one'], answer: 2, explain: 'Your time is the largest item.' },
    { q: 'Where shouldn\'t you save?', options: ['On loud tool output', 'On the brief and on checking', 'On MCP servers you don\'t use'], answer: 1, explain: 'They cost cents and save hours.' }
  ],
  project:
  {
    id: 'spending-less-p',
    title: 'Your three levers',
    instructions: `<p>Choose three, and measure for a week.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Lever 1, and what you expect', placeholder: '...', rows: 4 }, { label: '2. Lever 2', placeholder: '...', rows: 4 }, { label: '3. Lever 3', placeholder: '...', rows: 4 }, { label: '4. Usage before and after a week', placeholder: '...', rows: 4 }, { label: '5. Did the results change?', placeholder: '...', rows: 4 }],
    checklist: ['One of them is "start again after each task"', 'I haven\'t saved on checking'],
    model: `<p><b>1:</b> /clear after each commit.</p>
<p><b>2:</b> tests only show failures. 38k became 600.</p>
<p><b>3:</b> two MCP servers switched off that I last used in October.</p>
<p><b>Before/after:</b> the limit was used up on Thursday, now it's 60% on Sunday.</p>
<p><b>Results:</b> better, if anything. It rarely forgets the rules now.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
