window.LESSONS.push({
  id: 'hard-deadlines',
  title: 'Hard deadlines',
  summary: 'Planning backwards from a day that won\'t move, and what to do when it doesn\'t fit.',
  sections: [
    {
      heading: 'The festival doesn\'t wait',
      html: `
<p>Some dates are wishes. Others are walls: the festival, the start of school, the day a law comes into force. With such dates you <b>plan backwards</b>. You don't ask "When will we be ready?" but "By when does each thing have to be finished at the latest?"</p>
<p>15 May festival. 14 May opening. 7 May safety check, because a second try has to be possible. 5 May kitchen complete. 6 weeks before that, at the latest, the oven is ordered: 24 March. Today is the 22nd. <b>Now you know what you do today.</b></p>
<p>The latest dates of the backward pass (LF) are exactly that. You've already learned it.</p>
`
    },
    {
      heading: 'When it doesn\'t fit',
      html: `
<p>Sometimes you plan backwards and find out: we should have begun three weeks ago. That is a gift, because you know it today. You have exactly these ways out:</p>
<ol><li><b>Less scope</b> on the day. The rest follows.</li><li><b>Buy days</b> (crashing).</li><li><b>Overlap</b> and take risks on purpose.</li><li><b>A fallback</b> for the case that it goes wrong: cold menu, a rented van.</li><li><b>Move the date,</b> if it is a wish after all. Ask!</li></ol>
<p>What isn't on the list: "We'll all make an effort." That isn't a plan. It's a prayer.</p>
`,
      tip: 'Put the last check as early as you can, not as late as is allowed. A check without time for a second try is a lottery ticket.'
    }
  ],
  exercises: [
    {
      id: 'hard-deadlines-1',
      title: 'Backwards',
      instructions: `<p>The menus have to be on the tables on 14 May. Put the steps in the order in which they <b>happen</b>.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Decide which dishes there will be', 'Taste and set the prices', 'Write the text', 'Somebody else reads it for mistakes', 'Print', 'Put them on the tables']
    },
    {
      id: 'hard-deadlines-2',
      title: 'The latest start',
      instructions: `<p>The brochure must be ready on <b>Friday, 7 May</b>. Print and delivery take their time. The plan starts on 12 April. Find the <b>last possible start of A</b>: move the start of A ("not before") as late as it can go.</p>`,
      kind: 'plan',
      plan: `start 2027-04-12
deadline 2027-05-07
A | Write the texts | 4
B | Photos | 3
C | Design | 4 | A, B
D | Rosa's approval | 2 | C
E | Print and deliver | 6 | D`,
      can: ['min'], show: ['gantt'],
      goals: [
      { t: 'A starts as late as possible, and the deadline still holds', f: function (s, h) { return (h.t('A').start === '2027-04-16' && s.R.spare === 0); } }
    ],
      ask: [
      { q: 'Would you really start on that day?', options: [['No. It\'s the wall, not the plan. I\'d start a few days before and keep the rest as a reserve', 'The latest start tells you when it burns. Not when it\'s sensible.'], ['No, starting later is possible too', 'Try it: then the deadline is missed.'], ['Yes, why earlier?', 'One sick day, and the brochure is too late.']], answer: 0 }
    ],
      hint: '16 working days are needed: 4 + 4 + 2 + 6. Count back from the evening of 7 May.',
      solution: `start A 2027-04-16`
    }
  ],
  quiz: [
    { q: 'How do you plan with a fixed end date?', options: ['From the front, and then hope', 'Backwards: by when does each thing have to be finished at the latest?', 'Without dates', 'With a shorter duration for each task'], answer: 1, explain: 'That\'s how you find out what is due <i>today</i>.' },
    { q: 'Nine days are missing. Which way out usually brings the most?', options: ['Everybody works on Saturdays', 'A new plan with smaller numbers', 'Less scope on the fixed day, the rest follows later', 'Not telling anybody'], answer: 2, explain: 'What isn\'t built on that day takes no time.' },
    { q: 'Why do you put the safety check a week before the opening and not on the day before?', options: ['Because the inspector wants it', 'So that there is time for a second try', 'Because it\'s cheaper', 'So that it\'s over with'], answer: 1, explain: 'A check that must not fail isn\'t a check.' }
  ],
  project:
  {
    id: 'hard-deadlines-p',
    title: 'A wall in your life',
    instructions: `<p>Choose a real, fixed date: an exam, a trip, a birthday, a tax deadline.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The date, and what has to be ready on that day at least', placeholder: '...', rows: 4 }, { label: '2. Backwards: by when does each thing have to be finished at the latest?', placeholder: '...', rows: 4 }, { label: '3. What do you have to do this week?', placeholder: '...', rows: 4 }, { label: '4. Your fallback if the most important thing goes wrong', placeholder: '...', rows: 4 }],
    checklist: ['The date is really fixed', 'There is time for a second try', 'The scope for the day itself is as small as possible', 'The fallback is prepared, not only thought of'],
    model: `<p><b>Date:</b> 3 August, flight to my brother's wedding. At least: passport, ticket, suit, present.</p>
<p><b>Backwards:</b> 1 August packed. 28 July suit collected. 14 July suit to the tailor (needs two weeks, and a second fitting). 1 July bought. Passport: valid until September! In that country it must be valid for six months more. Renewal takes six weeks, so apply <b>by 10 June</b>. Today is 2 June.</p>
<p><b>This week:</b> passport photos and an appointment at the office. I would have noticed that in July.</p>
<p><b>Fallback:</b> The express passport costs $95 more and takes three days. I've checked where it's possible.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
