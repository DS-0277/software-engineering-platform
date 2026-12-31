window.LESSONS.push({
  id: 'feelings-trust',
  title: 'Feelings and trust',
  summary: 'First impressions, stress and waiting.',
  sections: [
    {
      heading: 'Feelings work along',
      html: `
<p>Design isn't only for heads. A person in a hurry overlooks more. A person who's afraid of losing money hesitates. And a screen that looked careless in the first second has to work twice as hard afterwards.</p>
<p>First impressions are really that fast. In studies, people judged after a twentieth of a second whether they liked a page, and a longer look hardly changed it. That's not a judgement on content. But it colours everything that follows: people forgive a page they like more small faults. It's called the <b>aesthetic-usability effect</b>.</p>
<p>So beauty isn't a luxury. And it's not a cover either, since it only helps while the faults are small.</p>
`
    },
    {
      heading: 'The same wait, two feelings',
      html: `
<p>The payment takes 12 seconds. Technically, there's nothing you can do about it. But you can design how it feels.</p>
`
    },
    {
      heading: 'Three limits for waiting',
      html: `
<p>Rough values that have held for decades:</p>
<ul><li><b>0.1 seconds:</b> feels immediate. A button has to react within this time, even if the result comes later.</li><li><b>1 second:</b> the thought isn't interrupted. No message needed.</li><li><b>10 seconds:</b> the attention wanders off. By then, show how far it is, and let people do something else.</li></ul>
`
    },
    {
      heading: 'Trust is made of small things',
      html: `
<p>Before people pay, they ask silently: is this real? What will it cost in the end? What if something goes wrong? Answer <b>before</b> they ask:</p>
<ul><li>the whole price at the beginning, not on the last page,</li><li>what happens after the tap: "You'll get the ticket at once, by e-mail too",</li><li>how to get out: "Free change until 10 minutes before departure",</li><li>a person: "Bea and colleagues, 7:00 to 18:00, 555 0142",</li><li>no typing errors, no broken pictures.</li></ul>
<p>Trust is slow to win and quick to lose. One hidden fee is enough.</p>
`
    },
    {
      heading: 'Design for the worst day',
      html: `
<p>Nobody opens the page "My ferry is cancelled" in a good mood. For such moments:</p>
<ul><li>the most important thing first, in short sentences,</li><li>no jokes, no exclamation marks,</li><li>a clear next step,</li><li>and don't blame anybody.</li></ul>
`,
      tip: 'Read your text aloud in the voice of a stressed parent with a crying child. What sounds silly then has to go.'
    }
  ],
  exercises: [
    {
      id: 'feelings-trust-1',
      title: 'Which limit was broken?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['0.1 seconds', '10 seconds', 'Trust'],
      items: [
      { text: 'After the tap on "Buy", nothing moves, so Marek taps again', bucket: '0.1 seconds', why: 'The button has to react at once.' },
      { text: 'Loading the map takes 25 seconds with a spinning wheel', bucket: '10 seconds', why: 'Say how far it is, or offer something else.' },
      { text: 'On the last page, $2.50 "service fee" appear', bucket: 'Trust', why: 'The price at the beginning wasn\'t true.' },
      { text: '"Payment sucessful" with a missing letter', bucket: 'Trust', why: 'If they can\'t spell it, can they handle money?' },
      { text: 'A switch turns only when the server has answered', bucket: '0.1 seconds', why: 'Show the new state at once and correct it if necessary.' }
    ]
    },
    {
      id: 'feelings-trust-2',
      title: 'The cancellation page',
      instructions: `<p>Which first sentence is right for people whose ferry has just been cancelled?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Due to operational circumstances, service is temporarily suspended."', why: 'What does that mean for me, now?' },
      { text: '"Your 10:15 to Alder is cancelled. The 11:30 has 34 places."', why: 'What happened, and what you can do.' },
      { text: '"Oops! The sea is a bit wild today 🌊"', why: 'Funny for those who are dry at home.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the aesthetic-usability effect?', options: ['Beautiful products are always easier to use', 'People forgive small faults more easily if they like something', 'People don\'t notice beauty until they\'ve finished their task'], answer: 1, explain: 'It helps with small faults only. Big ones stay big.' },
    { q: 'After how long must a button show that it was pressed?', options: ['After 0.1 seconds', 'After 1 second at the latest, since that\'s still fast', 'As soon as the server has answered'], answer: 0, explain: 'The result may take longer, but the reaction may not.' },
    { q: 'The payment takes 12 seconds and can\'t be sped up. What helps?', options: ['Hide the time, so that nobody gets impatient', 'Play music', 'Say how long it takes and what\'s happening'], answer: 2, explain: 'Waiting without knowing feels longer, and people are afraid of paying twice.' },
    { q: 'A fee appears on the last page. What does it cost the company?', options: ['Nothing, as people have already decided', 'Trust, and many buyers who leave there', 'Only the time to explain it'], answer: 1, explain: 'The whole price belongs at the beginning.' }
  ],
  project:
  {
    id: 'feelings-trust-p',
    title: 'A bad moment, designed well',
    instructions: `<p>Choose a bad moment from your own life with a service: a rejected card, a lost parcel, a cancelled train.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you feel at that moment?', placeholder: '...', rows: 4 }, { label: 'What did the screen or the person say to you?', placeholder: '...', rows: 4 }, { label: 'What did you need to know first?', placeholder: '...', rows: 4 }, { label: 'Write the message as you would have liked to read it, three sentences at most', placeholder: '...', rows: 4 }],
    checklist: ['The first sentence says what happened', 'There\'s a next step in it', 'There\'s no blame and no joke'],
    model: `<p><b>A rejected card at the supermarket.</b> I felt ashamed, with six people behind me.</p>
<p><b>The machine said:</b> "TRANSACTION DECLINED 05", and beeped.</p>
<p><b>I needed to know</b> whether it was my money, my card or the machine.</p>
<p><b>Better:</b> "This card didn't work. Your money hasn't been touched. Please try another card, or ask us to set your basket aside."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
