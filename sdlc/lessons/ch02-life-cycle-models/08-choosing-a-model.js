window.LESSONS.push({
  id: 'choosing-a-model',
  title: 'Choosing and mixing models',
  summary: 'Risk, rules, change and team size.',
  sections: [
    {
      heading: 'Four questions',
      html: `
<p>There is no best model. There's one that fits. Ask:</p>
<ol><li><b>How sure are we about what's needed?</b> Unsure: short rounds. Sure: longer steps are fine.</li><li><b>What does a change cost afterwards?</b> A web page: almost nothing. A chip: a fortune.</li><li><b>Who has to be convinced?</b> An authority wants proof on paper. A user wants to try it.</li><li><b>How large is the team, and where does it sit?</b> Four people at one table need less than sixty in three countries.</li></ol>
`
    },
    {
      heading: 'Mixing is normal',
      html: `
<p>Hardly anybody uses a model in its pure form. A maker of brewing machines plans the machine in steps with approvals and its app in two-week rounds. A bank delivers continuously, but every change of the interest calculation gets a second signature.</p>
<p>What doesn't work is a mix <b>without thinking</b>: the paperwork of the waterfall and the pressure of the short rounds. Then you have the disadvantages of both. People call it "water-Scrum-fall", and it's not a compliment.</p>
`
    },
    {
      heading: 'Plant Clinic decides',
      html: `
<p>Noor writes it down in five lines:</p>
<ul><li><b>We don't know</b> whether photos help. So: short rounds, the greatest risk first.</li><li><b>Budget and date are fixed.</b> So the scope moves, and Rosa knows it.</li><li><b>Web and server</b> are released small and often. <b>The phone app</b> every two weeks. <b>The front desk program</b> once a month.</li><li><b>Payments</b> get a second pair of eyes and more tests.</li><li>We look every six weeks at whether this still fits.</li></ul>
`,
      tip: 'Don\'t ask "Which model do we use?" Ask "What do we do differently because of our greatest risk?"'
    }
  ],
  exercises: [
    {
      id: 'choosing-a-model-1',
      title: 'The good mix',
      instructions: `<p>Which mix makes sense?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Everybody in the company must use the same model, because it\'s tidier', why: 'The tax module and the start page have different risks.' },
      { text: 'Short rounds, and testing in the last month', why: 'Then nothing is ever ready in between.' },
      { text: 'All requirements signed in January, and then "agile" rounds in which nothing may change', why: 'Rounds without learning are only small deadlines.' },
      { text: 'The bank releases its web page every day, but changes to the interest calculation need a second check and a record', why: 'The care is where the risk is.' }
    ],
      answer: 3,
      explain: 'Be careful where a mistake hurts, and quick where it doesn\'t.'
    },
    {
      id: 'choosing-a-model-2',
      title: 'The same products, another client',
      instructions: `<p>A company builds the control of a <b>train door</b>. The authority wants to see for every requirement how it was tested. The rules are known and hardly change. The date is fixed by the train.</p>`,
      kind: 'stack',
      from: 'model', can: ['weight', 'pick'], weights: { early: 3, change: 3, proof: 3, plan: 3, light: 3 }, why: 'Why this one? What would you still borrow from the agile teams?',
      goals: [
      { t: 'Proof on paper gets the highest weight', f: function (s, h) { return (['early','change','plan','light'].every(c => h.weight(c) < h.weight('proof'))); } },
      { t: 'The V-model is in front', f: function (s, h) { return (h.top === 'v'); } },
      { t: 'You\'ve picked it, with a reason', f: function (s, h) { return (h.pick === 'v' && h.why >= 8); } }
    ],
      hint: 'Proof up to 5, early and change down. Being light doesn\'t help a train door.',
      solution: `weight proof 5
weight plan 3
weight early 1
weight change 1
weight light 0
pick v
why Every requirement needs its test and a record. From agile teams I would borrow tests that run by themselves.`
    }
  ],
  quiz: [
    { q: 'Which question matters most when you choose a way of working?', options: ['What do the large companies do?', 'How sure are we about what\'s needed, and what does a change cost?', 'Which one has the nicest name?'], answer: 1, explain: 'Uncertainty wants short rounds. Expensive changes want more care before.' },
    { q: 'What is "water-Scrum-fall"?', options: ['A new model from 2025', 'A thoughtless mix: the paperwork of one and the pressure of the other', 'The best of both worlds'], answer: 1, explain: 'Mixing is fine, with a reason for every part.' },
    { q: 'May one company use several models at the same time?', options: ['Yes, each part should fit its own risk', 'No, that confuses people', 'Only with permission of the client'], answer: 0, explain: 'A brewing machine and its app don\'t need the same rhythm.' }
  ],
  project:
  {
    id: 'choosing-a-model-p',
    title: 'Your way of working',
    instructions: `<p>Choose a project of your own, or Plant Clinic. Write your way of working on half a page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How sure are we about what\'s needed?', placeholder: '...', rows: 4 }, { label: '2. How long is one round, and why?', placeholder: '...', rows: 4 }, { label: '3. Where are we especially careful, and what do we do there?', placeholder: '...', rows: 4 }, { label: '4. What do we leave out on purpose?', placeholder: '...', rows: 4 }, { label: '5. When do we check whether it still fits?', placeholder: '...', rows: 4 }],
    checklist: ['The greatest risk decides the shape', 'I left something out and said so', 'Somebody new would understand it'],
    model: `<p><b>How sure?</b> Bookings: quite sure. Photos: not at all.</p>
<p><b>Rounds:</b> two weeks. That's as long as we can afford to be wrong.</p>
<p><b>Careful:</b> with payments and photos. Two people read every change, and there's a test for every rule.</p>
<p><b>Left out:</b> no written specification for screens that will change next week. The drawing is enough.</p>
<p><b>Check:</b> at the end of March, with Rosa, one hour.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
