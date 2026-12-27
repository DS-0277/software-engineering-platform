window.LESSONS.push({
  id: 'communication-plan',
  title: 'A communication plan',
  summary: 'Who needs what, when and how, so that nobody is forgotten and nobody drowns.',
  sections: [
    {
      heading: 'Not more, but the right things',
      html: `
<p>"We have to communicate more" is what people say after every project that went wrong. And then everybody gets more mails, and nobody reads them.</p>
<p>A <b>communication plan</b> turns it around. It starts with the reader, not with you: What does this person have to <b>know</b>, what do they have to <b>decide</b>, and what would they rather hear from you than from others?</p>
<div class="tbl"><table><tr><th>Who</th><th>Needs</th><th>How often</th><th>How</th><th>From whom</th></tr><tr><td>Rosa</td><td>Where are we, what must I decide?</td><td>Fridays</td><td>10 minutes, one page</td><td>You</td></tr><tr><td>Tom's team</td><td>What comes tomorrow, what has changed?</td><td>Daily, 7:00</td><td>At the board on the site</td><td>Tom</td></tr><tr><td>Shop team</td><td>What do I say to customers?</td><td>Every two weeks</td><td>Ida tells them in the morning round</td><td>Ida</td></tr><tr><td>Mr Berg</td><td>When will it be loud?</td><td>2 days before</td><td>Ring the bell</td><td>You</td></tr></table></div>
`
    },
    {
      heading: 'Choose the right way',
      html: `
<ul><li><b>Difficult or emotional?</b> Talk, best in the same room.</li><li><b>A decision?</b> Talk, then write it down.</li><li><b>Pure information?</b> Write, so that people can read it when they have time.</li><li><b>Something that will be needed again?</b> Put it in the one place where everybody looks, not in a mail.</li></ul>
<p>Mails with twelve people in copy aren't information. They are insurance for the sender.</p>
`,
      tip: 'Once a month, ask three people: "Which of my messages could you do without?" Then stop sending them.'
    }
  ],
  exercises: [
    {
      id: 'communication-plan-1',
      title: 'Too many mails',
      instructions: `<p>Tom says: "I get 30 mails a day about the café. I don't read any of them any more." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask Tom to work more carefully.', why: 'Tom builds a house. Reading is your problem.' },
      { text: 'Send a summary of the 30 mails.', why: 'That makes 31.' },
      { text: 'Write "IMPORTANT" in the subject line.', why: 'In two weeks, all 30 are important.' },
      { text: 'Find out which ones Tom really needs. Everything for the site goes on the board at 7:00, and only changes that concern Tom go to Tom directly.', why: 'Fewer messages, and those that come count.' }
    ],
      answer: 3
    },
    {
      id: 'communication-plan-2',
      title: 'Which way?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Talk to them', 'Write it down', 'In the one place where everybody looks'],
      items: [
      { text: 'Telling Milo that the music evening is cancelled', bucket: 'Talk to them', why: '' },
      { text: 'Two colleagues misunderstand each other\'s mails', bucket: 'Talk to them', why: '' },
      { text: 'What was decided on Thursday, and by whom', bucket: 'Write it down', why: '' },
      { text: 'The dates of the next three weeks', bucket: 'Write it down', why: '' },
      { text: 'The current version of the floor plan', bucket: 'In the one place where everybody looks', why: '' },
      { text: 'The phone numbers of all suppliers', bucket: 'In the one place where everybody looks', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a good communication plan start with?', options: ['With the tools you have', 'With what each person needs to know or decide', 'With a mailing list', 'With the template of the company'], answer: 1, explain: 'Then comes how often, how, and from whom.' },
    { q: 'Something is delicate and could be misunderstood. Which way is best?', options: ['A mail with a friendly smile at the end', 'The project board', 'A conversation, best face to face, and afterwards a short note', 'A message to the whole team'], answer: 2, explain: 'Tone gets lost in writing.' },
    { q: 'Where does the current floor plan belong?', options: ['In a mail to everybody', 'In one known place where there is only the latest version', 'On your laptop', 'In the minutes of the last meeting'], answer: 1, explain: 'Otherwise somebody builds from version 3.' }
  ],
  project:
  {
    id: 'communication-plan-p',
    title: 'A plan for the app test',
    instructions: `<p>Write the plan for the ten weeks of the app test: Rosa, the shop team, Omar, the customers, and one more person of your choice.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For each person: what do they need to know or decide?', placeholder: '...', rows: 4 }, { label: '2. How often, and in which way?', placeholder: '...', rows: 4 }, { label: '3. Who says it?', placeholder: '...', rows: 4 }, { label: '4. Which message do you leave out on purpose?', placeholder: '...', rows: 4 }],
    checklist: ['It starts with the reader, not with me', 'Difficult things are said, not written', 'It takes me less than two hours a week', 'Nobody hears something important from the wrong person'],
    model: `<p><b>Rosa:</b> the number of orders, and one question if there is one. Fridays, five minutes, from me.</p>
<p><b>Shop team:</b> what changes on Saturday. Friday morning round, from Ida.</p>
<p><b>Omar:</b> which of the 20 plants are running out. Every morning, automatically from the app.</p>
<p><b>Customers:</b> how it works, in three pictures. A sign at the till, and the people at the till.</p>
<p><b>Station Road:</b> that it is only a test, and that they may come and watch. Once, a call from me.</p>
<p><b>Left out:</b> a weekly mail to everybody. Nobody has missed it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
