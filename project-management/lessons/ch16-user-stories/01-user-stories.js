window.LESSONS.push({
  id: 'user-stories',
  title: 'User stories',
  summary: 'Who, what, why, and the conversation behind them.',
  sections: [
    {
      heading: 'A promise to talk',
      html: `
<p>A <b>user story</b> is a wish from the point of view of the person who has it. The common form:</p>
<p>> As a <b>[who]</b>, I want <b>[what]</b>, so that <b>[why]</b>. > As a customer with little time, I want to see before I leave whether the plant is there, so that I don't drive for nothing.</p>
<p>Ron Jeffries described it in three words: <b>Card, Conversation, Confirmation</b>. The card is only a reminder. What matters is the conversation about it, and that at the end you've agreed on how you'll recognise that it's right.</p>
<p>A story isn't a small requirements document. Whoever writes everything on the card and throws it over the fence has kept the form and lost the point.</p>
`
    },
    {
      heading: 'The "so that" is the most important part',
      html: `
<p>Without a why, the team can only do what's written there. With a why, it can find something better.</p>
<p>> "As Ida, I want a print button." Fine: a button. > "... so that Omar has the list in the greenhouse, where there's no network." Aha! Maybe he needs the list on his phone, without network. Or a printer. Or simply a notepad.</p>
<p>Good stories are often checked with <b>INVEST</b> (Bill Wake): <b>I</b>ndependent, <b>N</b>egotiable, <b>V</b>aluable, <b>E</b>stimable, <b>S</b>mall, <b>T</b>estable.</p>
`
    },
    {
      heading: 'Not everything has to be a story',
      html: `
<p>"As a database, I want an index" helps nobody. Technical work, bugs and questions may simply be called what they are: a <b>task</b> ("Renew the certificate by 30 April"), a <b>bug</b> ("Photo is upside down on the old tablet"), a <b>spike</b> ("Find out in one day whether the till can send orders").</p>
<p>An <b>epic</b> is a large story that has to be split before anyone can build it (Lesson 16.3).</p>
`,
      tip: 'Who\'s "the user"? Nobody is called that. Write "Ida on a Saturday at eleven" or "a customer at the bus stop". You\'ll have better ideas straight away.'
    }
  ],
  exercises: [
    {
      id: 'user-stories-1',
      title: 'Why?',
      instructions: `<p>Omar: "I want to be able to export the stock list to a spreadsheet." What do you ask first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"By when?"', why: 'Important, but later.' },
      { text: '"How many points is that?"', why: 'That\'s something to ask when you know what it is.' },
      { text: '"Which columns?"', why: 'You\'re already building.' },
      { text: '"What will you do with it then?"', why: '"Send it to the grower every Friday, because she wants to know what I need." So perhaps he needs an order that sends itself.' }
    ],
      answer: 3
    },
    {
      id: 'user-stories-2',
      title: 'What is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Story', 'Bug', 'Spike'],
      items: [
      { text: 'As a customer, I want a message when my order is ready, so that I don\'t come too early', bucket: 'Story', why: '' },
      { text: 'As Ida, I want to see only my shop\'s orders, so that I find them faster', bucket: 'Story', why: '' },
      { text: 'The price shows two currencies', bucket: 'Bug', why: '' },
      { text: 'The list is empty after the 31st', bucket: 'Bug', why: '' },
      { text: 'Find out in a day whether the till can take orders from us', bucket: 'Spike', why: '' },
      { text: 'Try out two providers for messages', bucket: 'Spike', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the most important part of a user story?', options: ['The form "As a ..."', 'The number on the card', 'The conversation it starts, with a clear "why"', 'The length'], answer: 2, explain: 'Card, Conversation, Confirmation.' },
    { q: '"As a system, I want a faster database." What\'s wrong?', options: ['It\'s too short', 'Nobody has a benefit from it. Either say who gets something faster, or call it a task', 'The word "system" is spelled wrong', 'Nothing'], answer: 1, explain: 'Not everything has to be squeezed into the form.' },
    { q: 'What does the N in INVEST stand for?', options: ['New', 'Necessary', 'Negotiable', 'Numbered'], answer: 2, explain: 'The way there stays open for discussion.' }
  ],
  project:
  {
    id: 'user-stories-p',
    title: 'Three stories from your life',
    instructions: `<p>Write three user stories for something you want to improve.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. As ..., I want ..., so that ...', placeholder: '...', rows: 4 }, { label: '2. The second', placeholder: '...', rows: 4 }, { label: '3. The third', placeholder: '...', rows: 4 }, { label: '4. Take the "so that" of one and find a completely different solution for it', placeholder: '...', rows: 4 }],
    checklist: ['The person is real and has a situation', 'The "so that" isn\'t a repetition of the "I want"', 'I\'ve found a second way'],
    model: `<p>"As a father on a Monday at 7:10, I want to know what's in the sports bag, so that I don't have to turn around at the tram stop."</p>
<p>"As the person who cooks, I want to see on Sunday who's here for dinner, so that I don't cook for six when three come."</p>
<p>"As a grandmother, I want to hear my grandchild's voice, so that I know how they are."</p>
<p><b>Another way for the first one:</b> Not a list, but a second sports kit that stays at school.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
