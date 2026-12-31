window.LESSONS.push({
  id: 'old-young',
  title: 'Old and young',
  summary: 'Experience, eyesight, hands, protection.',
  sections: [
    {
      heading: 'Henrik and Jan',
      html: `
<p>Henrik is 74, Jan is 9. Both stand in front of the same machine. Henrik knows exactly what a ticket is, but not what the three lines at the top mean. Jan presses everything that's colourful in two seconds, and reads nothing at all.</p>
`
    },
    {
      heading: 'What changes with age',
      html: `
<p><b>Not intelligence.</b> What changes, slowly and at different speeds:</p>
<ul><li><b>Eyes:</b> from about 45 on, reading close up gets difficult. Later, contrast fades and glare disturbs.</li><li><b>Hands:</b> slower, shakier, dry skin that a touch screen doesn't always feel.</li><li><b>Ears:</b> high notes disappear first, so do soft beeps.</li><li><b>Memory:</b> new things need more repetition. Things practised for decades stay.</li><li><b>Experience grows:</b> with people, with money, with tricksters. Older people check more carefully. That's an advantage, and it needs time.</li></ul>
<p>And today's 70-year-olds have been working with computers for thirty years. "Old people can't use technology" is as wrong as "young people can do everything". What's true: young people are <b>less afraid of breaking something</b>.</p>
`
    },
    {
      heading: 'Design for children',
      html: `
<ul><li><b>Under 6:</b> can't read. Pictures, sound, large targets, one tap, no swiping with two fingers.</li><li><b>6 to 9:</b> read slowly, take everything literally. Short sentences. They want to be treated as "not a baby any more".</li><li><b>10 to 13:</b> want what 15-year-olds want.</li><li><b>Always:</b> immediate feedback, room to try things out, and no punishment for mistakes.</li></ul>
`
    },
    {
      heading: 'Children need protection',
      html: `
<p>Here, design isn't a question of taste but of the law and of decency:</p>
<ul><li><b>Data:</b> in the US, COPPA protects children under 13. In the EU, the age for one's own consent is between 13 and 16, depending on the country. In Britain, there's a design code of its own for services children are likely to use.</li><li><b>No buying by accident.</b> An adult has to confirm.</li><li><b>No advertising disguised as a game,</b> no pressure ("Your little boat's crying!").</li><li><b>The safest setting is the default setting.</b> Location off, strangers can't write.</li><li><b>Tell them</b> what happens with the data, in words that a 9-year-old understands.</li></ul>
<p>(Checked in December 2026. These rules are being tightened in many countries right now. For a real product, ask a lawyer.)</p>
`,
      tip: 'Test with children in pairs. Alone, they\'re silent and want to please you. In pairs, they explain to each other out loud what they\'re doing.'
    }
  ],
  exercises: [
    {
      id: 'old-young-1',
      title: 'Whom does it help most?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Both', 'Older people', 'Children'],
      items: [
      { text: 'Large buttons with space between them', bucket: 'Both', why: 'Stiff and small hands.' },
      { text: 'No time limit for paying', bucket: 'Older people', why: 'Checking carefully takes time.' },
      { text: 'A sound and a wiggle at every tap', bucket: 'Children', why: 'Immediate feedback. (Can be switched off.)' },
      { text: 'Short sentences without technical terms', bucket: 'Both', why: 'For everybody.' },
      { text: 'Text that can be enlarged, with strong contrast', bucket: 'Older people', why: 'From 45 on, it affects nearly everyone.' },
      { text: '"Please fetch an adult" before paying', bucket: 'Children', why: 'Protection.' }
    ]
    },
    {
      id: 'old-young-2',
      title: '"A version for seniors"',
      instructions: `<p>Priya suggests a button "Senior mode" with large letters. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Let\'s make the normal version good enough that nobody needs a mode, and let it follow the size in the phone\'s settings."', why: 'No label, and it helps many more.' },
      { text: '"Older people buy at the window anyway."', why: 'That\'s what somebody would say who made it too difficult for them.' },
      { text: '"Good idea, with a picture of a walking stick."', why: 'Nobody presses that who\'s proud.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What usually grows with age?', options: ['Experience, and with it the wish to check things carefully', 'Speed of the fingers', 'The ability to see small, pale letters if there\'s enough light from behind'], answer: 0, explain: 'That needs time, not a mode of its own.' },
    { q: 'What\'s the right default setting for location in an app for children?', options: ['On, because it\'s practical for the parents', 'Ask every time the app is opened, in case somebody has changed their mind since the last time', 'Off'], answer: 2, explain: 'The safest setting is the default.' },
    { q: 'Why do you test with children in pairs?', options: ['It\'s cheaper', 'They talk to each other, and you hear what they think', 'One of them always wins'], answer: 1, explain: 'Alone, they fall silent or want to please.' }
  ],
  project:
  {
    id: 'old-young-p',
    title: 'Two people, one page',
    instructions: `<p>Look at a page of your project with the eyes of a 9-year-old and of a 75-year-old.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does the child tap first? What does it understand wrongly?', placeholder: '...', rows: 4 }, { label: 'Where does the 75-year-old get stuck, and why?', placeholder: '...', rows: 4 }, { label: 'Which change helps both?', placeholder: '...', rows: 4 }, { label: 'What has to be protected for children: data, money, contact?', placeholder: '...', rows: 4 }, { label: 'How would you test it with both?', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t written anything like "Older people can\'t do that"'],
    model: `<p><b>Page "Tonight".</b></p>
<p><b>Child:</b> taps on the picture of the bin, because it looks like a game. Takes "Swap" for bins being exchanged.</p>
<p><b>75:</b> "Done" is in the upper corner, and grey. Not seen.</p>
<p><b>Both:</b> one large button "The bin is out".</p>
<p><b>Protection:</b> children's names aren't visible to other houses.</p>
<p><b>Test:</b> Mrs Petrov and grandson, together at the kitchen table.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
