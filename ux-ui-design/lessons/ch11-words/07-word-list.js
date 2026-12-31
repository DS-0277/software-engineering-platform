window.LESSONS.push({
  id: 'word-list',
  title: 'A word list',
  summary: 'One name for each thing.',
  sections: [
    {
      heading: 'Five names for one ticket',
      html: `
<p>The website says "ticket". The app says "booking". The machine prints "voucher". The email talks about your "reservation". The crew asks for the "boarding pass".</p>
<p>Sophea calls: "I have a reservation, but the crew wants a ticket. Do I have to buy one as well?"</p>
<p>For the team, it's all the same. For a person, <b>another word means another thing</b>.</p>
`
    },
    {
      heading: 'The word list',
      html: `
<p>A <b>word list</b> (also called a glossary or terminology) has one line per thing:</p>
<div class="tbl"><table><tr><th>We say</th><th>We don't say</th><th>What it is</th></tr><tr><td><b>ticket</b></td><td>booking, voucher, reservation, boarding pass</td><td>What you show the crew</td></tr><tr><td><b>ten-trip card</b></td><td>LanternPlus, multi-pass</td><td>10 trips to Alder for $84</td></tr><tr><td><b>sailing</b></td><td>departure, connection, service</td><td>One ferry at one time</td></tr><tr><td><b>pier</b></td><td>berth, quay, jetty</td><td>Where you board</td></tr><tr><td><b>cancelled</b></td><td>not operating, suspended</td><td>It isn't sailing</td></tr></table></div>
<p>Choose the words that people use themselves (card sorting, calls, search). Then keep to them: on screens, in emails, on signs, in the code if possible, and <b>in Bea's mouth</b>.</p>
`
    },
    {
      heading: 'At school, it was the other way round',
      html: `
<p>At school, you learned not to repeat words. In an interface, the opposite holds: <b>the same thing always gets the same word.</b> Boring? Yes. Reliable? That too.</p>
<p>The same goes for verbs: "delete" or "remove"? Choose. And for how you write: "log in", "10:15" or "10.15 am", "email" or "e-mail". Bigger rules like these belong in a <b>style guide</b>. Many companies publish theirs, and you can learn from them.</p>
`,
      tip: 'Print out the list and hang it beside Bea\'s window. If Bea laughs at a word, it\'s the wrong one.'
    }
  ],
  exercises: [
    {
      id: 'word-list-1',
      title: 'Tidy up the words',
      instructions: `<p>Count how often each word appears, and decide. In column E, write <code>keep</code> for exactly one word per thing, and <code>replace</code> for the others.</p>`,
      kind: 'sheet',
      sheet: `# Words
Thing | Word | On screens | On the phone, said by passengers | Decision
ticket | ticket | 14 | 208 |
ticket | booking | 22 | 9 |
ticket | voucher | 6 | 0 |
ferry at a time | sailing | 11 | 47 |
ferry at a time | connection | 19 | 2 |
where you board | pier | 8 | 96 |
where you board | berth | 12 | 1 |`,
      goals: [
      { t: 'Exactly one word per thing is kept', f: function (s, h) { return ([[2, 3, 4], [5, 6], [7, 8]].every(function (g) { return g.filter(function (r) { return /keep/i.test(h.v('E' + r)); }).length === 1; })); } },
      { t: 'It\'s the word that the passengers use', f: function (s, h) { return (['E2', 'E5', 'E7'].every(function (c) { return /keep/i.test(h.v(c)); })); } },
      { t: 'All the others are to be replaced', f: function (s, h) { return (['E3', 'E4', 'E6', 'E8'].every(function (c) { return /replace/i.test(h.v(c)); })); } }
    ],
      hint: 'Which column should decide: what\'s on the screens, or what people say?',
      solution: `E2: keep
E3: replace
E4: replace
E5: keep
E6: replace
E7: keep
E8: replace`
    },
    {
      id: 'word-list-2',
      title: 'Theo\'s code says "reservation"',
      instructions: `<p>In the database, it's called <code>reservation</code>. Should the screen say so too?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It doesn\'t matter', why: 'Sophea nearly paid twice.' },
      { text: 'Yes, so that it matches', why: 'Passengers never see the database.' },
      { text: 'No, the screen says "ticket", and the word list notes what it\'s called in the code', why: 'So that Theo and you mean the same thing.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why should the same thing always have the same word?', options: ['Because it\'s shorter', 'Because another word suggests another thing', 'Because search engines rank pages with many different words lower'], answer: 1, explain: 'Sophea was looking for a second ticket.' },
    { q: 'Which word do you choose?', options: ['The one people use themselves', 'The one in the database', 'The one that appears most often on the screens at the moment'], answer: 0, explain: 'Counted in calls, searches and card sorting.' },
    { q: 'Who has to keep to the word list?', options: ['Only the designers', 'Everybody who writes texts for the website or for the app', 'Everybody who speaks to passengers, on signs and at the window too'], answer: 2, explain: 'Otherwise the confusion begins at the pier.' }
  ],
  project:
  {
    id: 'word-list-p',
    title: 'A word list with ten lines',
    instructions: `<p>Take an app, a club or your household, and find things with several names.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Where did you look?', placeholder: '...', rows: 4 }, { label: 'Five things, each with all their names', placeholder: '...', rows: 4 }, { label: 'Which word do you choose, and why?', placeholder: '...', rows: 4 }, { label: 'Two verbs that get mixed up', placeholder: '...', rows: 4 }, { label: 'Who has to know the list?', placeholder: '...', rows: 4 }],
    checklist: ['For each thing, I chose exactly one word', 'I asked somebody which word they\'d use'],
    model: `<p><b>Our sports club.</b> Hall, gym, "the old school". Coach, trainer, instructor. Fee, contribution, dues. Course, group, class. Board, committee.</p>
<p><b>Chosen:</b> hall, coach, fee, course, board. I asked three parents.</p>
<p><b>Verbs:</b> "sign up" and "register". From now on, "sign up".</p>
<p><b>Has to know it:</b> those who write the newsletter, the website, and the sign at the entrance.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
