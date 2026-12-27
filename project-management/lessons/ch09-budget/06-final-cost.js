window.LESSONS.push({
  id: 'final-cost',
  title: 'Forecasting the final cost',
  summary: 'Updating the figure, and talking about it when it\'s too much.',
  sections: [
    {
      heading: '"How much will it cost in the end?"',
      html: `
<p>This question comes every month, and the answer is never simply the budget. It is:</p>
<p><b>what has been spent + what has been promised + what the rest will still cost = forecast at the end</b></p>
<p>The middle part is forgotten most often. The windows are ordered but not paid. The account is still full, but the money is gone. These are <b>commitments</b>.</p>
`
    },
    {
      heading: 'Estimate the rest anew',
      html: `
<p>The easy way: "We've used $46,000 of $81,000, so $35,000 are left." This is subtraction and not a forecast. What's left in the purse doesn't know what the work costs.</p>
<p>Better: take every open package and ask the people: <b>"What do you still need from today on?"</b> Not "Are you within the plan?" The answer to that is always yes.</p>
`
    },
    {
      heading: 'Saying that it\'ll cost more',
      html: `
<p>When the forecast lies above the budget, four sentences are needed:</p>
<ol><li><b>How much, and since when do you know?</b> "It looks like $4,000 more. I've known since yesterday."</li><li><b>Why?</b> One sentence, without anybody to blame.</li><li><b>What can we do?</b> Two or three options, each with a price.</li><li><b>What do you recommend, and by when do we need a decision?</b></li></ol>
<p>The earlier you come, the more options you have. In February you can still choose another kind of timber. In April it's on the roof.</p>
`,
      tip: 'Show Rosa the forecast as a line: last month 81,300, this month 83,300. The direction says more than the number.'
    }
  ],
  exercises: [
    {
      id: 'final-cost-1',
      title: 'Bad news about money',
      instructions: `<p>Put the parts of the message in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['"The café will cost about $4,000 more than planned."', '"The reason is the ground: we had to dig deeper on the north side."', '"We can take it from the reserve, leave out the terrace, or move the toilet."', '"I recommend the reserve. After that, $1,900 are left in it."', '"Please decide by Friday, then the digger doesn\'t have to come twice."']
    },
    {
      id: 'final-cost-2',
      title: 'What\'s left?',
      instructions: `<p>Budget for "Water and electricity": $10,200. Paid: $4,000. Ordered but not yet paid: $3,000. Lee says that he needs $5,000 more from today on, apart from the order. What's the forecast?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '$10,200, as planned.', why: 'Then you haven\'t listened to Lee.' },
      { text: '$9,000: 4,000 + 5,000.', why: 'The order is missing. It will certainly be paid.' },
      { text: '$12,000: 4,000 + 3,000 + 5,000. That\'s $1,800 over the plan.', why: 'Paid + promised + open.' },
      { text: '$3,200, that\'s what is left.', why: 'That\'s what\'s left in the purse. It isn\'t a forecast.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How do you forecast the final cost?', options: ['Budget minus what has been spent', 'Paid + promised + a new estimate of what is still open', 'Budget plus 10%', 'What was spent last month times the months'], answer: 1, explain: 'What\'s left in the purse doesn\'t know what the work costs.' },
    { q: 'What are commitments?', options: ['Promises to the team', 'Money that\'s not yet paid but already firmly ordered', 'Reserves', 'Penalties'], answer: 1, explain: 'They\'re missing from the account statement, but not from the forecast.' },
    { q: 'When do you say that it\'ll cost more?', options: ['As soon as the money is gone', 'At the end, with an explanation', 'As soon as the forecast shows it, with options', 'Only when somebody asks'], answer: 2, explain: 'Early means: there\'s still something to choose from.' }
  ],
  project:
  {
    id: 'final-cost-p',
    title: 'A forecast for today',
    instructions: `<p>Take something that's running and costs money.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Paid so far', placeholder: '...', rows: 4 }, { label: '2. Promised, but not yet paid', placeholder: '...', rows: 4 }, { label: '3. What will the rest cost from today on? Estimated anew', placeholder: '...', rows: 4 }, { label: '4. Forecast against plan. If it\'s more: your four sentences', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t forget the commitments', 'I estimated the rest and didn\'t subtract it', 'The message contains options with a price'],
    model: `<p><b>Holiday in a camper van.</b> Plan $2,400.</p>
<p><b>Paid:</b> hire 980, ferry 310 = 1,290. <b>Promised:</b> campsites booked 240, the second half of the insurance 60 = 300. <b>Rest, estimated anew:</b> petrol 380 (longer route!), food 420, trips 180 = 980. <b>Forecast: $2,570.</b> 170 too much.</p>
<p><b>Message to Sam:</b> "We'll be $170 over, because the route is longer now. We can leave out the island (saves 200), cook more often (saves 100), or simply take it. I'm for the island, because I'd have been seasick anyway. Tell me by Sunday, then we can still cancel the ferry."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
