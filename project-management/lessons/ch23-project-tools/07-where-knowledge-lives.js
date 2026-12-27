window.LESSONS.push({
  id: 'where-knowledge-lives',
  title: 'Where knowledge lives',
  summary: 'Notes, decisions and one trusted place.',
  sections: [
    {
      heading: '"Where was that again?"',
      html: `
<p>The decision's in an e-mail. The drawing's in the chat. The password's with Lee, and Lee's in Portugal. People who work in offices spend a considerable part of their week searching. How much exactly is disputed; that it's annoying isn't.</p>
<p>A project needs <b>one trusted place</b> (<i>single source of truth</i>): a wiki, a folder, a document. The rule isn't "everything has to be in there", but: <b>whatever's in there is true.</b> If the chat says something different, the wiki counts.</p>
`
    },
    {
      heading: 'What belongs in it',
      html: `
<ul><li><b>Start page:</b> What's it about, who's who, important links, the next dates. On one page.</li><li><b>Decisions</b> with reasons (Lesson 21.3).</li><li><b>How-tos</b> for things that happen more than twice.</li><li><b>Minutes:</b> only decisions and actions, no transcripts.</li><li><b>Not in it:</b> passwords (they belong in a password manager), personal details of people, things that belong in the board.</li></ul>
`
    },
    {
      heading: 'How it stays alive',
      html: `
<ol><li><b>Every page has a name on it</b> and a date: "checked on 12 April by Tess".</li><li><b>Delete and archive.</b> An outdated how-to is worse than none.</li><li><b>When somebody asks a question for the second time,</b> the answer goes in there, and you send the link.</li><li><b>Good titles.</b> Not "Meeting 3", but "2027-04-12 Steering: painter yes, terrace in autumn".</li></ol>
`,
      tip: 'Test your place with somebody new: give them only the link to the start page and five questions. Everything they don\'t find in two minutes isn\'t there.'
    }
  ],
  exercises: [
    {
      id: 'where-knowledge-lives-1',
      title: 'The new colleague',
      instructions: `<p>Yuna begins on Monday. How does she find out how everything works?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'She gets access to everything.', why: '1,400 files. Good luck.' },
      { text: 'She\'ll grow into it.', why: 'After three months she\'ll know whom to ask.' },
      { text: 'Lee explains it to her for two days.', why: 'Lovely. And next time again.' },
      { text: 'She gets the start page, Lee for questions, and the task of correcting everything that she didn\'t understand.', why: 'She learns, and the place gets better. Nobody else sees the gaps as clearly as she does this week.' }
    ],
      answer: 3
    },
    {
      id: 'where-knowledge-lives-2',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the wiki', 'On the board', 'Nowhere in there'],
      items: [
      { text: 'Why we took oak', bucket: 'In the wiki', why: '' },
      { text: 'How to reset the tablet', bucket: 'In the wiki', why: '' },
      { text: 'Order new tiles by 14 April', bucket: 'On the board', why: '' },
      { text: 'The message comes twice', bucket: 'On the board', why: '' },
      { text: 'The password for the till', bucket: 'Nowhere in there', why: '' },
      { text: 'Why Noor was ill', bucket: 'Nowhere in there', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "single source of truth" mean?', options: ['Only one person knows everything', 'There\'s one place, and what it says counts', 'Everything\'s in one file', 'The boss is right'], answer: 1, explain: 'If the chat says otherwise, the place wins.' },
    { q: 'Somebody asks the same question for the second time. What do you do?', options: ['Explain it again', 'Point out politely that you\'ve already said it', 'Write the answer in the shared place, and send the link', 'Hold a training session'], answer: 2, explain: 'The third time costs you five seconds.' },
    { q: 'What\'s worse than a missing how-to?', options: ['A long one', 'An outdated one that somebody follows', 'One without pictures', 'One with typing errors'], answer: 1, explain: 'That\'s why there\'s a date and a name on it.' }
  ],
  project:
  {
    id: 'where-knowledge-lives-p',
    title: 'Your start page',
    instructions: `<p>For a project, a club or your household: one page that explains everything important to a new person.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s it about? Two sentences', placeholder: '...', rows: 4 }, { label: '2. Who\'s who, and what do you ask whom?', placeholder: '...', rows: 4 }, { label: '3. The five most important links or places', placeholder: '...', rows: 4 }, { label: '4. The next dates. Who looks after this page?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'There\'s a date and a name on it', 'I had somebody test it with a question'],
    model: `<p><b>House, for whoever's looking after our flat in summer.</b></p>
<p>Two people, one cat (Socks), eleven plants. You're allowed to do anything, except let the cat out.</p>
<p><b>Who:</b> cat trouble: Mrs Dahl, 2nd floor. Water trouble: caretaker, number by the door. Everything else: us.</p>
<p><b>Where:</b> food under the sink; fuse box behind the coats; spare key with Mrs Dahl; network and password on the card in the kitchen; plants: a picture of each, with the days.</p>
<p><b>Dates:</b> rubbish on Tuesdays. We'll be back on 14 August.</p>
<p><b>Tested:</b> Noor didn't find the fuse box. It said "in the hall". Now it says "behind the coats".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
