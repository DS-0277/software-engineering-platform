window.LESSONS.push({
  id: 'late-mistakes',
  title: 'What late mistakes cost',
  summary: 'Why early checks help, and how strong the evidence really is.',
  sections: [
    {
      heading: 'The same mistake, twice',
      html: `
<p>Lena, the plant doctor, says in the first talk: "On Mondays the clinic is closed." Nobody writes it down.</p>
<p><b>Found the next day:</b> Noor reads her notes to Lena. "And Mondays?" One line is added. Two minutes.</p>
<p><b>Found after the launch:</b> Eleven customers have booked for Monday. Hana calls all of them. The calendar, the texts, the reminder and four tests must change, and a new version goes out. Two days, and eleven people who trust you a little less.</p>
`
    },
    {
      heading: 'Why it grows',
      html: `
<p>The mistake itself doesn't grow. What grows is <b>everything that was built on top of it</b>: screens, code, tests, texts, data and promises.</p>
<p>That's why some mistakes hardly get more expensive. A wrong word on a button costs five minutes, today or in a year. Others explode, for example a wrong idea of who the customer is, or data that has been stored in the wrong way for months.</p>
`
    },
    {
      heading: 'How sure are we?',
      html: `
<p>You will often read that a mistake costs "a hundred times more" after the launch. Be careful with this number. It goes back to a few old studies of large projects, and people have copied it from each other for decades. A study of 171 projects, published in 2016, looked for the effect and didn't find that late problems were always harder to solve.</p>
<p>What you can safely say:</p>
<ul><li>Mistakes in <b>requirements and structure</b> usually get more expensive with time.</li><li><b>Small steps</b> and quick releases keep the price low, because little is built on top.</li><li>Nobody can give you one number that is right for every project.</li></ul>
<p>It's worth keeping this habit for the whole course: ask where a number comes from, before you repeat it.</p>
`,
      tip: 'Before you build something large on an assumption, ask: "What is the cheapest way to find out today whether this is true?"'
    }
  ],
  exercises: [
    {
      id: 'late-mistakes-1',
      title: 'Which one first?',
      instructions: `<p>You have one hour before the design is agreed. Which doubt should you check first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Whether customers may book for somebody else\'s plant. Accounts and data depend on it', why: 'Very much is built on top of this answer.' },
      { text: 'Whether the text says "Send" or "Submit"', why: 'Easy to change later.' },
      { text: 'Whether the logo is 40 or 44 pixels high', why: 'Nothing rests on it.' },
      { text: 'Whether the button should be green or teal', why: 'Costs five minutes at any time.' }
    ],
      answer: 0,
      explain: 'Check first what most other things will be built on.'
    },
    {
      id: 'late-mistakes-2',
      title: 'Does it get much more expensive?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Hardly', 'A lot'],
      items: [
      { text: 'A spelling mistake on the start page', bucket: 'Hardly', why: 'Nothing is built on it.' },
      { text: 'A colour that a customer doesn\'t like', bucket: 'Hardly', why: 'One place, if the design is tidy.' },
      { text: 'Prices were stored without the currency, and now a shop abroad joins', bucket: 'A lot', why: 'All old data must be repaired.' },
      { text: 'The app was planned for the web, but the front desk has no internet for hours', bucket: 'A lot', why: 'That touches the structure.' },
      { text: 'Nobody asked who may see the photos', bucket: 'A lot', why: 'Data, screens and the agreement change.' },
      { text: 'The reminder is sent at 8:00 instead of 9:00', bucket: 'Hardly', why: 'One setting.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do late mistakes often cost more?', options: ['Because developers get slower', 'Because more has been built on top of them', 'Because code gets old'], answer: 1, explain: 'Screens, code, tests, data and promises may all have to change.' },
    { q: '"A mistake costs 100 times more after the launch." What do you do with this sentence?', options: ['Repeat it, everybody knows it', 'Laugh, late mistakes cost nothing extra', 'Treat it with care. The direction is often right, but the number is old and doesn\'t fit every project'], answer: 2, explain: 'A study of 171 projects did not find the effect everywhere.' },
    { q: 'Which way of working keeps the price of mistakes low, whichever they are?', options: ['Small steps that are tested and shown early', 'Writing everything down in January', 'Asking for more money'], answer: 0, explain: 'Little is built on top when somebody looks at it every week.' }
  ],
  project:
  {
    id: 'late-mistakes-p',
    title: 'A mistake that you know',
    instructions: `<p>Remember a mistake that was found late: in software, in a kitchen, on a trip.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was the mistake, and when was it made?', placeholder: '...', rows: 4 }, { label: '2. When was it noticed, and what had been built on top of it by then?', placeholder: '...', rows: 4 }, { label: '3. What would a check at the start have looked like, and how long would it have taken?', placeholder: '...', rows: 4 }, { label: '4. Would that check have been worth it for every mistake? Why, or why not?', placeholder: '...', rows: 4 }],
    checklist: ['I separate the mistake from what was built on it', 'My early check is small', 'I don\'t claim that every check pays off'],
    model: `<p><b>The mistake:</b> For my sister's wedding we ordered the tables for the garden. Nobody measured the gate.</p>
<p><b>Noticed:</b> on Saturday morning, with 14 tables on a lorry. By then the seating plan, the lamps and the flowers were made for that size.</p>
<p><b>The check:</b> a tape measure, two minutes, three weeks before.</p>
<p><b>For everything?</b> No. Nobody needs to test the napkins. But whatever everything else stands on is worth two minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
