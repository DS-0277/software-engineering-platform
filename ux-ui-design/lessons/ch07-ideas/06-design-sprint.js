window.LESSONS.push({
  id: 'design-sprint',
  title: 'The design sprint',
  summary: 'From problem to tested idea in days.',
  sections: [
    {
      heading: 'Five days, one answer',
      html: `
<p>In 2010, Jake Knapp developed a fixed programme at Google that takes a team from a problem to a <b>tested</b> idea in five days: the <b>design sprint</b>. It isn't a new method but a recipe that puts together what you know: understand, sketch alone, decide, build a façade, test with five people.</p>
<p>The trick is what's <b>missing</b>: endless discussions and code.</p>
`
    },
    {
      heading: 'When it fits, and when it doesn\'t',
      html: `
<div class="tbl"><table><tr><th>Good</th><th>Rather not</th></tr><tr><td>The question is big, and a mistake would be expensive</td><td>The answer is known already</td></tr><tr><td>The person who decides takes part</td><td>"Send me the result"</td></tr><tr><td>You can get hold of five people for Friday</td><td>Nobody knows who it's for</td></tr><tr><td>You're stuck</td><td>You only want to look innovative</td></tr></table></div>
<p>The recipe assumes that you <b>know</b> the people. A sprint without previous research solves the team's favourite problem in five days.</p>
<p>Many teams shorten it to four days, or spread it over two weeks because nobody has a whole week. That's fine, as long as sketching alone and testing with real people stay in it.</p>
`
    },
    {
      heading: 'After Friday',
      html: `
<p>There are three possible results, and all three are good: it <b>works</b>, and you go on. It <b>half works</b>, and you know which half. It <b>fails</b>, and you've saved three months.</p>
<p>What you don't have afterwards is a finished product. A façade is made of cardboard. Whoever starts to sell it on Monday is standing in the rain on Tuesday.</p>
`,
      tip: 'Invite the five people for Friday already on Monday. Then there\'s no way back, and that does everybody good.'
    }
  ],
  exercises: [
    {
      id: 'design-sprint-1',
      title: 'On which day?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      items: [
      { text: 'Leila tells how things went last week', bucket: 'Monday', why: 'Understanding, with the people who know.' },
      { text: 'Everybody draws alone', bucket: 'Tuesday', why: 'The sketching day.' },
      { text: 'Grace makes the choice', bucket: 'Wednesday', why: 'The day for decisions.' },
      { text: 'Someone draws a message that looks real', bucket: 'Thursday', why: 'The façade.' },
      { text: 'Five passengers try it out', bucket: 'Friday', why: 'The answer.' },
      { text: 'The team agrees on one place on the map', bucket: 'Monday', why: 'Without a target, there are seven different sketches for seven problems.' }
    ]
    },
    {
      id: 'design-sprint-2',
      title: 'Is a sprint the right thing?',
      instructions: `<p>Theo has found out that the booking form crashes on old phones. Grace suggests a design sprint. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We know the answer to that. Let\'s keep the sprint for the question about cancellations."', why: 'A sprint is for questions, not for repairs.' },
      { text: '"Sprints never achieve anything."', why: 'They do. Just not here.' },
      { text: '"Great, on Monday we\'ll start."', why: 'Seven people for a week, for something Theo repairs in one day.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What comes out of a design sprint?', options: ['A finished product', 'A tested idea', 'A detailed plan for the next twelve months of work'], answer: 1, explain: 'And if it fails, you\'ve saved months.' },
    { q: 'What does a sprint need before it starts?', options: ['A team made up only of designers', 'Code that\'s already running, so that nobody loses any time', 'Knowledge about the people it\'s for'], answer: 2, explain: 'Otherwise the team solves its own favourite problem.' },
    { q: 'Who makes the choice on Wednesday?', options: ['One person, named beforehand', 'The majority', 'Everybody together, after a discussion that lasts as long as necessary'], answer: 0, explain: 'The dots give advice, one person decides. That keeps the week moving.' }
  ],
  project:
  {
    id: 'design-sprint-p',
    title: 'A sprint in one day',
    instructions: `<p>Plan a mini sprint of six hours with two or three people, on a question of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question, and who decides', placeholder: '...', rows: 4 }, { label: 'The schedule: understand, sketch, decide, build, test', placeholder: '...', rows: 4 }, { label: 'What do you build the façade from?', placeholder: '...', rows: 4 }, { label: 'With whom do you test it at 4 p.m.?', placeholder: '...', rows: 4 }, { label: 'What will you do with each of the three possible results?', placeholder: '...', rows: 4 }],
    checklist: ['Everybody sketches alone', 'The test persons are fixed before the day begins'],
    model: `<p><b>Question:</b> will the neighbours pass on the flag? <b>Decides:</b> Jo.</p>
<p><b>Schedule:</b> 9:00 what went wrong so far. 10:00 everyone draws alone. 11:00 choose. 12:00 soup. 13:00 build. 15:30 rehearse. 16:00 test.</p>
<p><b>Façade:</b> wooden spoon, ribbon, a card with one sentence.</p>
<p><b>Test:</b> the three flats that aren't taking part. They've promised to open the door at four.</p>
<p><b>Works:</b> sew a real one. <b>Half:</b> rewrite the card. <b>Fails:</b> tonight we take the bin out ourselves and think again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
