window.LESSONS.push({
  id: 'finding-risks',
  title: 'Finding risks',
  summary: 'Checklists, workshops and imagining failure first.',
  sections: [
    {
      heading: 'Nobody finds them alone',
      html: `
<p>Ask somebody "What could go wrong?" and they'll say "Nothing, really" or "Everything". The question is too large. You find risks in small pieces and with several pairs of eyes. Four ways, each finds something different:</p>
<ul><li><b>Go there.</b> On the site you see what no plan shows: the overhead cable, the slope, the oak.</li><li><b>Ask those who've done it before.</b> "What went wrong last time?" The café in Oakford is an hour's drive away.</li><li><b>Use a checklist.</b> People, money, technology, suppliers, law, weather, neighbours. Boring and very useful.</li><li><b>Read your own plan as an enemy.</b> Where do paths meet? Where does only one person know how? Where have we assumed something?</li></ul>
`
    },
    {
      heading: 'The premortem',
      html: `
<p>The best question is a small trick, described by Gary Klein in 2007. You sit together with the team and say:</p>
<p>> <b>"It is 20 May. The café is a disaster. Everybody take five minutes and write down why."</b></p>
<p>Then everybody reads out one reason, round and round, until none are left.</p>
<p>Why does this work better than "What could go wrong?" Because the question is reversed. Whoever worries usually spoils the mood. Here, whoever finds the best reason is the hero. And people say things for which nobody ever asked them: "Because Milo leaves in April." Milo goes red.</p>
`,
      tip: 'Let people write first and only then talk. Otherwise the loudest says "the weather", and everybody talks about the weather.'
    }
  ],
  exercises: [
    {
      id: 'finding-risks-1',
      title: 'A premortem in 40 minutes',
      instructions: `<p>Put it in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Explain the project in two minutes', '"It\'s 20 May, and it has gone wrong. Why?"', 'Everybody writes alone, five minutes, in silence', 'One reason each, round after round, without discussion', 'Put similar ones together and mark the three worst', 'For these three: what do we change today?']
    },
    {
      id: 'finding-risks-2',
      title: 'Which way would have found it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Going there', 'Asking somebody who has done it', 'A premortem'],
      items: [
      { text: 'A cable hangs over the drive, 3.2 metres high. The lorry is 3.8', bucket: 'Going there', why: '' },
      { text: 'The meadow behind the greenhouse is under water after rain', bucket: 'Going there', why: '' },
      { text: 'The extraction hood needs a permission of its own', bucket: 'Asking somebody who has done it', why: '' },
      { text: 'In the first summer the terrace was too small', bucket: 'Asking somebody who has done it', why: '' },
      { text: 'Milo is thinking of leaving', bucket: 'A premortem', why: '' },
      { text: 'Nobody dares to tell Rosa that 14 May is tight', bucket: 'A premortem', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a premortem?', options: ['An evaluation after the end', 'Imagining that the project has failed and writing down why', 'A list of the costs', 'An insurance'], answer: 1, explain: 'It turns worrying into a contribution.' },
    { q: 'Why does everybody write alone first?', options: ['To save time', 'So that the first loud voice doesn\'t decide what everybody thinks about', 'Because of the minutes', 'So that nobody talks'], answer: 1, explain: 'Otherwise you find one risk ten times.' },
    { q: 'Which way finds a cable that hangs too low?', options: ['The checklist about law', 'The premortem in the office', 'Going there and looking up', 'A simulation'], answer: 2, explain: 'Some risks aren\'t in any document.' }
  ],
  project:
  {
    id: 'finding-risks-p',
    title: 'Your premortem',
    instructions: `<p>Do it for a project of yours, best with two or three others (a call is enough).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. "It is [date], and it has gone wrong, because ..." At least ten reasons', placeholder: '...', rows: 4 }, { label: '2. The three worst', placeholder: '...', rows: 4 }, { label: '3. Which one surprised you?', placeholder: '...', rows: 4 }, { label: '4. What do you change today because of it?', placeholder: '...', rows: 4 }],
    checklist: ['The sentence is written in the past, as if it had happened', 'Everybody wrote before anybody spoke', 'At least one reason has to do with people', 'Something in my plan has changed'],
    model: `<p><b>"It is 4 August, and the wedding of my brother was a disaster, because ..."</b> the speech was too long; the ring lay at home; nobody had arranged a taxi at night; two uncles met; the band needed electricity in the garden; it was 38 degrees; I had never tried on the suit; the photographer had written down the wrong Saturday; the vegetarian menu was forgotten; the grandmother couldn't get up the stairs.</p>
<p><b>Worst:</b> photographer, grandmother, electricity.</p>
<p><b>Surprising:</b> the grandmother. My sister said it.</p>
<p><b>Today:</b> I'll call the photographer and ask for the date in writing. And I'll ask about the lift.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
