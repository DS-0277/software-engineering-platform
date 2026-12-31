window.LESSONS.push({
  id: 'listen-weekly',
  title: 'Listening every week',
  summary: 'Support, reviews and regular interviews.',
  sections: [
    {
      heading: 'The drawer',
      html: `
<p>For six years, Bea has been writing down what people ask at the window. Exercise books full. They're in the drawer. Nobody ever asked about them. When Mai reads them, the research for half a year is lying there.</p>
<p><b>Most companies already know what's wrong. It's just in the wrong drawer.</b></p>
`
    },
    {
      heading: 'Four sources that already exist',
      html: `
<div class="tbl"><table><tr><th>Source</th><th>Good at</th><th>Careful</th></tr><tr><td><b>Support, telephone, window</b></td><td>what goes wrong today</td><td>only those who call</td></tr><tr><td><b>Reviews</b></td><td>anger and praise in people's own words</td><td>the extremes</td></tr><tr><td><b>Search words on the page</b></td><td>what people look for and don't find</td><td>without a reason</td></tr><tr><td><b>Staff</b></td><td>patterns over years</td><td>sometimes "People are just like that"</td></tr></table></div>
`
    },
    {
      heading: 'Interviews by habit',
      html: `
<p>Not once a year for six weeks, but <b>every week, a little</b>. Teresa Torres calls it <i>continuous discovery</i>: at least one talk per week, by the people who build the product. So that it happens, it has to come by itself:</p>
<ul><li>A line in the app: "Do you have 15 minutes for us? You'll get a free trip."</li><li>A calendar in which people enter themselves.</li><li>Thursday, 10 o'clock, always.</li><li>One question on the current topic, one open one: "Tell me about your last trip."</li></ul>
`
    },
    {
      heading: 'From voice to decision',
      html: `
<ol><li><b>Collect in one place,</b> with the date, source and exact words.</li><li><b>Sort by problem</b> every week, 30 minutes, several people.</li><li><b>Count, and weigh:</b> how often, how bad, for whom?</li><li><b>Understand the problem behind the wish.</b> "I want a dark app" can mean: "It dazzles me at 5 in the morning."</li><li><b>Answer.</b> "You wrote to us in March. It's done." Two short sentences like that make friends for life.</li></ol>
`,
      tip: 'The loudest aren\'t the most numerous, and the most numerous aren\'t always the most important. Look for the quiet ones: who has stopped writing?'
    }
  ],
  exercises: [
    {
      id: 'listen-weekly-1',
      title: 'A furious passenger demands a function in capital letters',
      instructions: `<p>It's the third mail this week. All from the same person.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Build it at once so that there\'s peace', why: 'Then whoever shouts loudest decides.' },
      { text: 'Call them and ask what happened. Then look at who else has this', why: 'The problem behind the wish.' },
      { text: 'Delete the mails', why: 'There\'s a story in them.' }
    ],
      answer: 1
    },
    {
      id: 'listen-weekly-2',
      title: 'Wish or problem?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wish', 'Problem'],
      items: [
      { text: '"Build in a chat!"', bucket: 'Wish', why: 'A solution somebody\'s thought up.' },
      { text: '"I\'m standing at the pier and nobody tells me anything"', bucket: 'Problem', why: 'What happened.' },
      { text: '"The button should be red"', bucket: 'Wish', why: 'A solution.' },
      { text: '"I pressed on the wrong one three times"', bucket: 'Problem', why: 'What happened.' },
      { text: '"You need a voice assistant"', bucket: 'Wish', why: 'A solution.' },
      { text: '"I can\'t read it without my glasses"', bucket: 'Problem', why: 'What happened.' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you sort feedback by?', options: ['By where it came from: telephone, email, review', 'By the problem behind it', 'By the date, so that the oldest messages are always answered before the newer ones'], answer: 1, explain: 'Three channels, one problem.' },
    { q: 'How often do you talk to users in "continuous discovery"?', options: ['A little every week', 'Once, before the launch', 'As soon as the numbers have become so bad that there\'s no longer any other way out'], answer: 0, explain: 'A fixed day, so that it happens.' },
    { q: '"Please build in a dark mode." What do you do?', options: ['Build it, since it was requested in writing', 'Refuse, since one single person can\'t decide about it for all of the other passengers', 'Ask when and where it dazzles'], answer: 2, explain: 'The problem behind the wish.' }
  ],
  project:
  {
    id: 'listen-weekly-p',
    title: 'Your listening plan',
    instructions: `<p>Plan how your project stays in touch.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Where do people already say something today?', placeholder: '...', rows: 4 }, { label: 'Where is it collected, who sorts it, when?', placeholder: '...', rows: 4 }, { label: 'How do you get one talk a week?', placeholder: '...', rows: 4 }, { label: 'A wish from it, and the problem behind it', placeholder: '...', rows: 4 }, { label: 'How do you tell people what became of it?', placeholder: '...', rows: 4 }],
    checklist: ['It takes at most one hour per week'],
    model: `<p><b>Already there:</b> the house chat, the stairs, notes on the bins.</p>
<p><b>Collected:</b> one list, Jo, Sunday evening, 10 minutes.</p>
<p><b>Talk:</b> the washing-up, each time with somebody else.</p>
<p><b>Wish:</b> "Everybody should get points." <b>Behind it:</b> "Nobody sees that I do it most often."</p>
<p><b>Telling them:</b> "Since Sunday, it says who took it out. That was your idea, Alex."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
