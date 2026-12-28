window.LESSONS.push({
  id: 'checking-and-agreeing',
  title: 'Checking and agreeing',
  summary: 'Reviews, conflicts, and sign-off.',
  sections: [
    {
      heading: 'Reading isn\'t checking',
      html: `
<p>You send 30 pages by email: "Please check by Friday." On Friday three people write "Looks good". They haven't read it. They were polite.</p>
<p>What works:</p>
<ul><li><b>Small portions:</b> three pages a week, not thirty in May.</li><li><b>Different eyes:</b> Paul reads for the daily work, Elif for testing, Jonas for whether it can be built, Rosa for the money.</li><li><b>Let them act it out:</b> "It's Monday, 9:05. A customer calls. Paul, what do you do now?" You'll find more in ten minutes than in ten pages.</li><li><b>Ask for faults:</b> "Find three things that are wrong" gets better answers than "Is it all right?"</li></ul>
`
    },
    {
      heading: 'When two want different things',
      html: `
<p>Rosa wants 20 visits a day. Lena says 14 is the limit. Both are right about something. Do this:</p>
<ol><li><b>Say the conflict aloud</b>, without blame: "We have two answers here."</li><li><b>Ask both for the reason.</b> Rosa: "People wait too long for a time." Lena: "After 14, I make mistakes."</li><li><b>Look for a third way.</b> Could photos replace some of the visits?</li><li><b>If none is found: one person decides</b>, and it's written down who and why.</li></ol>
<p>Never decide it quietly in the requirement or in the code. Then the conflict comes back in the finished product.</p>
`
    },
    {
      heading: 'Signing off',
      html: `
<p>"Signed off" means: we've agreed that this is the basis, and from here on changes go through a known way. It doesn't mean that nothing changes any more.</p>
<p>Write down <b>version, date, names, open points</b>. An open point with a name and a date isn't shameful. A hidden one is.</p>
`,
      tip: 'Read the most important requirement aloud to the person who asked for it. Then be silent. "Well, not quite ..." is worth gold.'
    }
  ],
  exercises: [
    {
      id: 'checking-and-agreeing-1',
      title: 'Three times "looks good"',
      instructions: `<p>You've sent the requirements for the payment to five people. Three answers: "Looks good", after four minutes. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write again, with a red exclamation mark', why: 'Then you\'ll get five "looks good".' },
      { text: 'Half an hour together: "A customer pays, and the screen goes black. What happens now, step by step?"', why: 'Now people have to think with the document.' },
      { text: 'Have it signed.', why: 'A signature under something unread is worth little.' },
      { text: 'Done. Everybody has agreed.', why: 'In four minutes, for eleven pages?' }
    ],
      answer: 1,
      explain: 'Whoever has to act with a document reads it.'
    },
    {
      id: 'checking-and-agreeing-2',
      title: 'Who finds this best?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Paul', 'Elif', 'Jonas', 'Rosa'],
      items: [
      { text: '"On Saturdays I never have both hands free"', bucket: 'Paul', why: 'The daily work.' },
      { text: '"What happens exactly at midnight?"', bucket: 'Elif', why: 'Borders and odd cases.' },
      { text: '"The printer can\'t do that"', bucket: 'Jonas', why: 'What can be built.' },
      { text: '"This would need one more person"', bucket: 'Rosa', why: 'Money and people.' },
      { text: '"Requirements 12 and 31 contradict each other"', bucket: 'Elif', why: 'Testers put sentences side by side.' },
      { text: '"Nobody says \'appointment entity\' here"', bucket: 'Paul', why: 'The words of the people.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why does "Please check these 30 pages by Friday" rarely work?', options: ['Friday is a bad day', 'Too much, too vague, and nobody has a question of their own', 'People can\'t read'], answer: 1, explain: 'Small portions, and a clear question for each person.' },
    { q: 'Two people want opposite things. What must you never do?', options: ['Decide it quietly in the text or in the code', 'Ask for the reasons', 'Let one person decide openly'], answer: 0, explain: 'It would come back in the finished product.' },
    { q: 'What does "signed off" mean?', options: ['From now on nothing may change', 'The project is finished', 'This is the agreed basis, and changes go through a known way'], answer: 2, explain: 'Open points may stand in it, with a name and a date.' }
  ],
  project:
  {
    id: 'checking-and-agreeing-p',
    title: 'A review that finds something',
    instructions: `<p>Plan a review for a text of yours or for the requirements of Plant Clinic.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which part, at most three pages?', placeholder: '...', rows: 4 }, { label: '2. Who reads it, and with which question each?', placeholder: '...', rows: 4 }, { label: '3. One situation that you act out together', placeholder: '...', rows: 4 }, { label: '4. Which conflict do you expect, and what is the reason on both sides?', placeholder: '...', rows: 4 }, { label: '5. What stands under it at the end?', placeholder: '...', rows: 4 }],
    checklist: ['Everybody has a question of their own', 'The scene isn\'t a sunny one', 'Open points have a name and a date'],
    model: `<p><b>Part:</b> cancelling and moving, two pages.</p>
<p><b>Paul:</b> "Could you work with this on a Saturday?" <b>Elif:</b> "Where's a border missing?" <b>Rosa:</b> "What does it cost when people cancel late?"</p>
<p><b>Scene:</b> Lena is ill. 14 people are booked, it's 7:30.</p>
<p><b>Conflict:</b> Rosa wants everybody to get a call. Paul can't make 14 calls before 9.</p>
<p><b>Under it:</b> version 3, 26 January 2027, four names. Open: text of the message when we cancel. Hana, until 2 February.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
