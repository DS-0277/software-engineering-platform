window.LESSONS.push({
  id: 'ordering-backlog',
  title: 'Putting it in order',
  summary: 'Value, cost of delay and WSJF.',
  sections: [
    {
      heading: 'One order, not five times "high"',
      html: `
<p>If everything has priority A, nothing has. A backlog has <b>an order</b>: one item is first, one second. It answers "What next?" without any discussion.</p>
<p>What goes into the decision?</p>
<ul><li><b>Value:</b> Who gets something out of it, and how much?</li><li><b>Time:</b> What does it cost to wait? Christmas roses in January are worth nothing.</li><li><b>Risk and learning:</b> What do we have to find out before we build the rest on it?</li><li><b>Dependencies:</b> What doesn't work without it?</li><li><b>Effort:</b> Of two equally valuable things, the smaller one first.</li></ul>
`
    },
    {
      heading: 'Cost of delay',
      html: `
<p><b>Cost of delay</b> is the question: <i>what does it cost us if this comes a week later?</i> That's more honest than "How valuable is it?", because lots of things are valuable but could just as well come in autumn.</p>
<p>> Cancelling orders: Omar packs 5 plants for nothing every week, about $60. <b>$60 a week.</b> > Order list for the festival: worth $900, but only if it's finished by 15 May. After that: 0.</p>
<p>If you divide this by the duration, you get what's known as <b>WSJF</b> (<i>weighted shortest job first</i>):</p>
<p>> WSJF = cost of delay per week ÷ duration in weeks</p>
<p>The highest comes first. Many teams estimate both with small numbers (1, 2, 3, 5, 8) instead of dollars. It's then a way of comparing, not a calculation of profit.</p>
`
    },
    {
      heading: 'Simpler methods',
      html: `
<p><b>MoSCoW</b> (Lesson 5.4) sorts roughly: must, should, could, won't this time. <b>Value against effort</b> is a cross with four fields for a wall. And sometimes this is enough: <i>"If only one more thing got finished, which one?"</i> Remove it, and ask again.</p>
<p>No formula relieves you of the decision. It only makes visible what you're arguing about.</p>
`,
      tip: 'When two people quarrel over the order, let them estimate the cost of delay separately and in secret. The quarrel is usually about one number and not about the order.'
    }
  ],
  exercises: [
    {
      id: 'ordering-backlog-1',
      title: 'The loudest',
      instructions: `<p>Omar's care tips are in tenth place. He's called three times this week. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask him for the cost of delay: "What happens each week without them?" If it\'s a lot, they move up. If not, show him what\'s in front of them.', why: 'The same question for everybody. That\'s fair, and maybe he\'s right.' },
      { text: 'Ignore him.', why: 'Maybe there really is something behind it.' },
      { text: 'Put it to a vote.', why: 'The order isn\'t a popularity contest.' },
      { text: 'Move them up so that there\'s peace.', why: 'Then you\'ll soon have a queue of people calling.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does "cost of delay" ask?', options: ['How much the development costs', 'What it costs if something comes later', 'What a mistake costs', 'How much overtime costs'], answer: 1, explain: 'It brings time into the value.' },
    { q: 'A: cost of delay 80 per week, 4 weeks. B: 50 per week, 1 week. What does WSJF put first?', options: ['A, because 80 is more than 50', 'B, because 50 ÷ 1 is more than 80 ÷ 4', 'Both at the same time', 'Depends on the points'], answer: 1, explain: '50 against 20.' },
    { q: 'Why isn\'t "high, medium, low" enough for a backlog?', options: ['Three levels are too many', 'Sooner or later almost everything is "high", and "What next?" isn\'t answered', 'It\'s forbidden in Scrum', 'Colours are missing'], answer: 1, explain: 'An order forces a decision.' }
  ],
  project:
  {
    id: 'ordering-backlog-p',
    title: 'Put your list in order',
    instructions: `<p>Take your to-do list (6 to 10 items).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For each: what does it cost if it comes a week later? (0, 1, 3, 8)', placeholder: '...', rows: 4 }, { label: '2. For each: how long does it take? (1, 2, 5)', placeholder: '...', rows: 4 }, { label: '3. The order after dividing', placeholder: '...', rows: 4 }, { label: '4. Where do you disagree with the calculation? Why?', placeholder: '...', rows: 4 }],
    checklist: ['Two items never have the same place', 'At least one item with 0 has gone to the bottom or been deleted', 'I may override the formula, but I say why'],
    model: `<p><b>Tax documents</b> 8 / 5 = 1.6. <b>Call the dentist</b> 3 / 1 = 3. <b>Shelf</b> 0 / 5 = 0. <b>Present for Noor (Saturday!)</b> 8 / 1 = 8. <b>Sort photos</b> 0 / 5 = 0. <b>Winter tyres</b> 3 / 2 = 1.5.</p>
<p><b>Order:</b> present, dentist, tax, tyres. Shelf and photos: deleted. I've been carrying them along since March.</p>
<p><b>Disagree:</b> I'm doing the tyres before the tax, because there's snow on Thursday. So my number was wrong. It's an 8.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
