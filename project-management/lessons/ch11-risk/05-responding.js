window.LESSONS.push({
  id: 'responding',
  title: 'Responding',
  summary: 'Avoid, reduce, share or accept, and a plan B.',
  sections: [
    {
      heading: 'Four answers',
      html: `
<p>There are exactly four answers to a threat:</p>
<div class="tbl"><table><tr><th>Answer</th><th>Means</th><th>Example "timber comes late"</th></tr><tr><td><b>Avoid</b></td><td>Change the plan so that it can't happen</td><td>Build in brick, or start in May</td></tr><tr><td><b>Reduce</b></td><td>Make it less likely or less bad</td><td>Order in January, second sawmill, tarpaulin</td></tr><tr><td><b>Share</b> (transfer)</td><td>Somebody else carries the cost</td><td>A fixed date with a penalty in the contract, insurance</td></tr><tr><td><b>Accept</b></td><td>Live with it, on purpose</td><td>Put $1,400 into the reserve</td></tr></table></div>
<p>"Accept" isn't "ignore". You know about it, you have money or time for it, and you've decided that anything else would be dearer.</p>
<p>And "share" shares only the <b>cost</b>. If the kitchen comes late, the builder pays a penalty. The festival still takes place without you.</p>
`
    },
    {
      heading: 'Plan B and the trigger',
      html: `
<p>For the large ones you need a <b>plan B</b> (fallback), and it's only of use if it's <b>ready</b>: "rental oven, reserved until 1 May, $200". A plan B that you begin to think of when it's burning is called panic.</p>
<p>And you need a <b>trigger</b>: a sign that you can see, with a date. "If the oven maker hasn't sent the delivery note by 9 April, we rent." Without a trigger, everybody hopes for another day, and then another.</p>
`,
      tip: 'Every measure is a task. It belongs in the plan, with a name and a date. A measure that stands only in the risk register doesn\'t happen.'
    }
  ],
  exercises: [
    {
      id: 'responding-1',
      title: 'Which answer is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Avoid', 'Reduce', 'Share', 'Accept'],
      items: [
      { text: 'We leave out the glass roof', bucket: 'Avoid', why: '' },
      { text: 'We don\'t open in winter', bucket: 'Avoid', why: '' },
      { text: 'A second person learns how the till works', bucket: 'Reduce', why: '' },
      { text: 'We test the kitchen a week earlier', bucket: 'Reduce', why: '' },
      { text: 'Fire insurance', bucket: 'Share', why: '' },
      { text: 'A fixed price with the carpenter', bucket: 'Share', why: '' },
      { text: 'The lamps might be out of stock, then we take others', bucket: 'Accept', why: '' }
    ]
    },
    {
      id: 'responding-2',
      title: 'What remains',
      instructions: `<p>You've ordered the timber early. Is the risk gone now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes. Cross it out.', why: 'It can still burn, be stolen or be the wrong length.' },
      { text: 'No, it\'s smaller. What remains is called residual risk. And there\'s a new one: timber that is stored can get wet.', why: 'Every measure leaves something over and often brings something new (secondary risk).' },
      { text: 'No, so the measure was useless.', why: '30% have become 3%.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which answer is "fire insurance"?', options: ['Avoid', 'Reduce', 'Share (transfer)', 'Accept'], answer: 2, explain: 'The fire doesn\'t get less likely. But somebody else pays.' },
    { q: 'What\'s a trigger?', options: ['The person responsible for the risk', 'A visible sign with a date at which plan B begins', 'The most serious risk', 'The start of the project'], answer: 1, explain: 'Without it, people hope for one more day.' },
    { q: 'When is accepting a risk right?', options: ['Never', 'When you don\'t want to think about it', 'When every measure would be dearer than the risk, and you can live with the case', 'When it is red'], answer: 2, explain: 'On purpose, and with a reserve.' }
  ],
  project:
  {
    id: 'responding-p',
    title: 'Answers for your top three',
    instructions: `<p>Take the three largest risks from the last lesson.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For each: which of the four answers, and what exactly?', placeholder: '...', rows: 4 }, { label: '2. What does the measure cost, compared with the expected value of the risk?', placeholder: '...', rows: 4 }, { label: '3. For the largest: a plan B with its trigger (sign and date)', placeholder: '...', rows: 4 }, { label: '4. Which risk do you accept on purpose?', placeholder: '...', rows: 4 }],
    checklist: ['The measure is cheaper than the risk, or the case would be a catastrophe', 'Each measure has a name and a date', 'The trigger can be seen by somebody else too', 'At least one risk is simply accepted'],
    model: `<p><b>Rain:</b> reduce. Tent from the sports club, $60, my cousin asks by 1 July. Expected value: 30% × "terrible", so yes.</p>
<p><b>Photographer:</b> reduce. Confirmation in writing by Friday. Costs nothing.</p>
<p><b>Plan B:</b> Aunt Marta has a good camera and knows about it. <b>Trigger:</b> if the photographer hasn't answered the reminder by 25 July, 18:00, Marta takes over.</p>
<p><b>Electricity:</b> reduce. The band plays with two amplifiers instead of four.</p>
<p><b>Accepted:</b> my long speech.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
