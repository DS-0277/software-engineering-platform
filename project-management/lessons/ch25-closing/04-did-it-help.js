window.LESSONS.push({
  id: 'did-it-help',
  title: 'Did it help?',
  summary: 'Measuring benefits after the end.',
  sections: [
    {
      heading: 'Finished isn\'t the same as successful',
      html: `
<p>On time, on budget, everything as agreed: that's a good <b>project</b>. Whether it was a good <b>idea</b> only shows itself months later. Do customers stay longer? Does it earn money? This is called <i>benefits realization</i>, and it's the question that's asked least often, because by then everybody's somewhere else.</p>
<p>So settle it before the end: <b>what's measured, when, by whom, compared with what?</b> The measures have been in the business case and the charter since February.</p>
`
    },
    {
      heading: 'Compared with what?',
      html: `
<p>Sales on Mill Lane went up by 7.6%. Was that the café? Perhaps the summer was good for everybody. That's why you need a <b>comparison</b>:</p>
<ul><li><b>Before:</b> the same months of the year before (not March with July).</li><li><b>Elsewhere:</b> Station Road has no café. If sales fell by 3% there, Mill Lane did 10.6 points better.</li><li><b>What else has changed?</b> New prices, the festival, a building site in front of the door.</li></ul>
<p>You won't get proof. But you'll get an honest estimate. How to do it more exactly is in the <i>Data Analytics</i> and <i>Data Science</i> courses.</p>
`
    },
    {
      heading: 'And then?',
      html: `
<p>A benefit isn't something you only measure. You can <b>do something for it</b>: 48 instead of 60 guests, mostly missing in January. Ida suggests soup and plant evenings. Benefits have an owner (here: Ida), just as risks do.</p>
<p>If it didn't help: say so. The next decision will be better for it. "The third café should be built like this one" is a very expensive sentence if nobody's looked.</p>
`,
      tip: 'Put the date in the calendar now, before the project ends, and invite the person who approved the money. In a year\'s time, nobody would think of it.'
    }
  ],
  exercises: [
    {
      id: 'did-it-help-1',
      title: 'Result or benefit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Result of the project', 'Benefit'],
      items: [
      { text: '30 seats in the garden', bucket: 'Result of the project', why: '' },
      { text: 'The app has a cancel button', bucket: 'Result of the project', why: '' },
      { text: '14 people have been trained', bucket: 'Result of the project', why: '' },
      { text: 'Customers stay 36 instead of 18 minutes', bucket: 'Benefit', why: '' },
      { text: '9 instead of 31 wrong orders per week', bucket: 'Benefit', why: '' },
      { text: 'Ida goes home at six', bucket: 'Benefit', why: '' }
    ]
    },
    {
      id: 'did-it-help-2',
      title: '90% or 82%?',
      instructions: `<p>Customers used to stay 18 minutes, the goal was 40, and now it's 36. Tess writes: "90% of the goal reached." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Goal missed."', why: 'Right, but it says very little.' },
      { text: '"Better not to publish that."', why: 'Why? It\'s good news.' },
      { text: '"That\'s right, 36 divided by 40."', why: 'Then the project had already reached 45% before it started.' },
      { text: '"Of the 22 minutes that we wanted to add, 18 have been added: 82%."', why: 'From the starting value to the goal, not from zero.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'A project was on time and on budget. Was it a success?', options: ['Yes, of course', 'A good project, but whether it helped only shows later, in the benefits', 'No', 'That depends on the team'], answer: 1, explain: 'The café was built so that customers stay longer, not so that there\'s a café.' },
    { q: 'Before: 18, goal: 40, today: 36. How much of the way has been covered?', options: ['90%', '82%', '45%', '100%'], answer: 1, explain: '18 of 22.' },
    { q: 'Why do you look at the shop without a café?', options: ['To annoy its team', 'It shows what would probably have happened without the project', 'Out of curiosity', 'Because of the costs'], answer: 1, explain: 'Otherwise you\'d credit the good summer to the café.' }
  ],
  project:
  {
    id: 'did-it-help-p',
    title: 'Did it help?',
    instructions: `<p>Something that you bought, introduced or changed about a year ago.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did you hope for?', placeholder: '...', rows: 4 }, { label: '2. What was it like before, what\'s it like now?', placeholder: '...', rows: 4 }, { label: '3. What would have happened without it?', placeholder: '...', rows: 4 }, { label: '4. Would you do it again? What would you change?', placeholder: '...', rows: 4 }],
    checklist: ['I have a number or something I can count for "before"', 'I asked myself what else has changed', 'The answer to 4 is honest'],
    model: `<p><b>A dishwasher, $480.</b> Hope: less arguing, and 20 minutes more in the evening.</p>
<p><b>Before:</b> an argument about every third day (Noor kept a list, in fact). <b>Now:</b> once a week, about how to load it.</p>
<p><b>Without it:</b> we've also had a new rota since then. Perhaps a part of it comes from that.</p>
<p><b>Again?</b> Yes. But the one with the cutlery drawer. Evening won: about 12 minutes. Which I spend on looking for the lid that fits.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
