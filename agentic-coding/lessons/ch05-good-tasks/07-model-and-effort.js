window.LESSONS.push({
  id: 'model-and-effort',
  title: 'Model and effort',
  summary: 'Matching the model to the task.',
  sections: [
    {
      heading: 'Not always the biggest one',
      html: `
<p>Every provider has several models: a large one that thinks longer, and small ones that are quick and cheap. On top of that, many tools let you choose how much <b>effort</b> the model puts into thinking. It's tempting to set everything to maximum. But then you wait three minutes for a renamed variable.</p>
<div class="tbl"><table><tr><th>Task</th><th>Model</th><th>Effort</th></tr><tr><td>Renaming, formatting, small texts</td><td>small</td><td>low</td></tr><tr><td>A normal feature with a good brief</td><td>medium</td><td>medium</td></tr><tr><td>A nasty bug, a plan, a security review</td><td>large</td><td>high</td></tr><tr><td>Searching through many files</td><td>small, as a helper</td><td>low</td></tr></table></div>
`
    },
    {
      heading: 'Two rules of thumb',
      html: `
<ul><li><b>Think expensively, build cheaply.</b> Have a large model make the plan. A smaller one can carry out a good plan</li><li><b>When it goes wrong twice, look at the brief first.</b> Only then take the bigger model. A larger model guesses better, but it's still guessing</li></ul>
<p>Prices (API, December 2026, per million tokens in and out): Haiku 5.5 $0.10 and $0.50, Sonnet 5.6 $2 and $10, Opus 5.6 $4 and $20. That's a factor of 40 between the smallest and the largest. With a subscription, you don't pay by the token, but your allowance is used up faster.</p>
`,
      tip: 'Look the numbers up again before you decide anything with them. They\'ll have changed by the time you read this.'
    }
  ],
  exercises: [
    {
      id: 'model-and-effort-1',
      title: 'Which model for what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Small model', 'Large model', 'Medium model'],
      items: [
      { text: 'Sort 40 image files by their names', bucket: 'Small model', why: 'No thinking needed' },
      { text: 'Orders get lost now and then, but only on Saturdays', bucket: 'Large model', why: 'Rare, tangled, expensive when it goes wrong' },
      { text: 'A page for a new stall, like the existing ones', bucket: 'Medium model', why: 'Clear, with an example' },
      { text: 'Check the sign-in for holes', bucket: 'Large model', why: 'Whatever is missed here costs more than the tokens' },
      { text: 'Look for every place where "closing" appears', bucket: 'Small model', why: 'Searching, not thinking' },
      { text: 'Carry out a plan that a large model has made', bucket: 'Medium model', why: 'The thinking has been done' }
    ]
    },
    {
      id: 'model-and-effort-2',
      title: 'What a week costs',
      instructions: `<p>Work out what the same week costs if you always take the large model, and if you mix. Tokens are in millions, and the amounts are invented. Prices per million, in and out: small $0.10 and $0.50, medium $2 and $10, large $4 and $20.</p>`,
      kind: 'sheet',
      sheet: `Work | Tokens in | Tokens out | Model in the mix | Only large | Mix
Searching and renaming | 2 | 2 | small | . | .
Pages like the old ones | 5 | 2 | medium | . | .
The Saturday bug | 4 | 1 | large | . | .
Together | . | . | . | . | .
!format E2:F5 $0.00
!width A 200
!width D 130`,
      goals: [
      { t: 'Costs with only the large model are right in E2 to E4', f: function (s, h) { return (h.near(h.v('E2'), 48) && h.near(h.v('E3'), 60) && h.near(h.v('E4'), 36)); } },
      { t: 'Costs of the mix are right in F2 to F4', f: function (s, h) { return (h.near(h.v('F2'), 1.2) && h.near(h.v('F3'), 30) && h.near(h.v('F4'), 36)); } },
      { t: 'The sums are in E5 and F5', f: function (s, h) { return (h.near(h.v('E5'), 144) && h.near(h.v('F5'), 67.2)); } }
    ],
      hint: 'E2 is <code>=B2*4+C2*20</code>. For the mix, take the prices of the model in column D: small 0.10 and 0.50, medium 2 and 10, large 4 and 20.',
      solution: `E2: =B2*4+C2*20
E3: =B3*4+C3*20
E4: =B4*4+C4*20
F2: =B2*0.1+C2*0.5
F3: =B3*2+C3*10
F4: =B4*4+C4*20
E5: =SUM(E2:E4)
F5: =SUM(F2:F4)`
    }
  ],
  quiz: [
    { q: 'What does "think expensively, build cheaply" mean?', options: ['Always take the cheapest model, but give it a long time to think about the plan', 'A large model makes the plan, a smaller one carries it out', 'Thinking costs nothing'], answer: 1, explain: 'A good plan makes the building easy.' },
    { q: 'It has gone wrong twice. What do you check first?', options: ['The brief', 'The internet connection', 'Whether there\'s a newer model'], answer: 0, explain: 'A larger model only guesses better.' },
    { q: 'Where is a small model the better choice?', options: ['For the security review', 'For a bug that shows up only on Saturdays', 'For searching and renaming in many files'], answer: 2, explain: 'Fast, cheap and without risk.' }
  ],
  project:
  {
    id: 'model-and-effort-p',
    title: 'Your own table of models',
    instructions: `<p>Write down which model and which effort you'll use for what.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The three kinds of tasks that I have most often', placeholder: '...', rows: 4 }, { label: '2. Model and effort for each of them', placeholder: '...', rows: 4 }, { label: '3. How do I switch in my tool?', placeholder: '...', rows: 4 }, { label: '4. When do I go up a step, and what do I check first?', placeholder: '...', rows: 4 }, { label: '5. Where did I look up today\'s prices?', placeholder: '...', rows: 4 }],
    checklist: ['Not everything is set to maximum', 'Before going up, the brief gets checked'],
    model: `<p><b>Tasks:</b> new pages like the old ones, small faults, texts.</p>
<p><b>Models:</b> medium, medium, small.</p>
<p><b>Switch:</b> /model, and the choice for effort is in the same menu.</p>
<p><b>A step up:</b> after two failed attempts, but first I read my brief aloud.</p>
<p><b>Prices:</b> on the provider's page, 29 December.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
