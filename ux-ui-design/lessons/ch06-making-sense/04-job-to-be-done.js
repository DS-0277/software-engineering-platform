window.LESSONS.push({
  id: 'job-to-be-done',
  title: 'The job to be done',
  summary: 'What people are trying to get finished.',
  sections: [
    {
      heading: 'Nobody wants a ferry ticket',
      html: `
<p>Nobody wakes up in the morning and wishes for a ticket. Leila wants to go to bed. Marek wants a day the children will remember. Ines wants fresh milk on Tern by eleven.</p>
<p>The ticket is something they <b>hire</b> to get a job done. That's the idea behind <b>jobs to be done</b>, made famous by Clayton Christensen's story of the milkshake: in the morning, people buy it not because they're thirsty but because the drive to work is long and boring. So its rival isn't another milkshake but a banana.</p>
`
    },
    {
      heading: 'The sentence',
      html: `
<p>> <b>When</b> (situation), <b>I want to</b> (what I'm trying to do), <b>so that</b> (what it's good for).</p>
<ul><li>When I come off a night shift, I want to know if my ferry sails, so that I can sleep in the ward room if it doesn't.</li><li>When I plan a day with two children, I want to know what it all costs, so that there's no argument at the window.</li></ul>
<p>There's no product in the sentence. And that's exactly why you find rivals you'd never have thought of: Kaya's message, a sleeping place in the hospital, a day at the swimming pool.</p>
`
    },
    {
      heading: 'Three layers',
      html: `
<p>A job usually has three sides:</p>
<ul><li><b>Practical:</b> get to Alder.</li><li><b>For me:</b> not to feel stupid at the machine.</li><li><b>In front of others:</b> to be the parent who's got everything under control.</li></ul>
<p>The second and the third are rarely said aloud. But they explain why people go to the window although the machine is free.</p>
`
    },
    {
      heading: 'Personas or jobs?',
      html: `
<p>Both. The <b>persona</b> tells you who's sitting there, and in what situation. The <b>job</b> tells you what this person wants to get done. Leila and a tourist can have the same job ("know whether it sails") and need different words for it.</p>
`,
      tip: 'Ask "so that ...?" until you get to something one could tell at dinner. "So that I have a PDF" can\'t be the end.'
    }
  ],
  exercises: [
    {
      id: 'job-to-be-done-1',
      title: 'Three jobs',
      instructions: `<p>Complete the sentences for three passengers. No product may occur in them.</p>`,
      kind: 'doc',
      title: 'Jobs to be done',
facts: '<ul><li><b>Henrik</b> goes to the eye doctor in town every Tuesday and is afraid of missing the last ferry home.</li><li><b>Ines</b> sends four boxes and rings up to ask whether they\'ve arrived.</li><li><b>Sophea</b> buys tickets for parents who don\'t read English.</li></ul>',
parts: [
  { id: 'henrik', label: 'Henrik', hint: 'When ..., I want to ..., so that ...', rows: 3, need: [[['when '], 'When'], [['i want to'], 'I want to'], [['so that'], 'So that'], [{ not: ['app', 'website', 'ticket machine', 'notification'] }, 'No product']] },
  { id: 'ines', label: 'Ines', rows: 3, need: [[['when '], 'When'], [['i want to'], 'I want to'], [['so that'], 'So that'], [['box', 'boxes', 'delivery', 'goods'], 'It\'s about the boxes'], [{ not: ['app', 'website', 'tracking number'] }, 'No product']] },
  { id: 'sophea', label: 'Sophea', rows: 3, need: [[['when '], 'When'], [['i want to'], 'I want to'], [['so that'], 'So that'], [['parent', 'parents', 'mother', 'father'], 'It\'s about the parents'], [{ not: ['app', 'website', 'translation function'] }, 'No product']] }
],
check: ['I can think of at least two completely different solutions for each one'],
      hint: 'What does the person get out of it in the end? Peace of mind, for example.',
      solution: `henrik: When I'm at the eye doctor in town, I want to know when the last ferry leaves, so that I don't sit there on the edge of the chair.
ines: When I've handed over my boxes, I want to know that they've arrived on Tern, so that I can open the café without ringing anybody.
sophea: When my parents travel alone, I want to be sure that they can show the right thing at the gate, so that they don't have to ask anybody.`
    },
    {
      id: 'job-to-be-done-2',
      title: 'Practical, for me, in front of others?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Practical', 'For me', 'In front of others'],
      items: [
      { text: 'Be at the pier at 09:30', bucket: 'Practical', why: 'Something you could check with a clock.' },
      { text: 'Not have a bad feeling the whole day long', bucket: 'For me', why: 'A feeling of one\'s own.' },
      { text: 'Look prepared when the friends arrive', bucket: 'In front of others', why: 'It\'s about their eyes.' },
      { text: 'Not feel stupid at the machine', bucket: 'For me', why: 'Even if nobody\'s watching.' },
      { text: 'Get two bicycles on board', bucket: 'Practical', why: 'A task.' },
      { text: 'Not hold up the queue', bucket: 'In front of others', why: 'Henrik says it, and nearly everybody feels it.' }
    ]
    },
    {
      id: 'job-to-be-done-3',
      title: 'What\'s the job?',
      instructions: `<p>Many day trippers take a photo of the board with the return times. What are they trying to get done?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'They want an app with a timetable', why: 'That\'s a product.' },
      { text: 'They want to be sure not to miss the last ferry home', why: 'And for that, one line on the ticket might be enough.' },
      { text: 'They want a photo as a souvenir', why: 'Hm. Of a timetable?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which sentence is a job to be done?', options: ['"I want an app with push messages."', '"When it\'s windy, I want to know early if it sails."', '"As a frequent traveller, I\'m 34 years old and live on Alder."'], answer: 1, explain: 'Situation, wish and purpose, without a product.' },
    { q: 'In the story of the milkshake, what\'s its rival in the morning?', options: ['A cheaper milkshake', 'Another shop that sells milkshakes further down the road', 'A banana'], answer: 2, explain: 'Anything that does the same job: something for a long, boring drive.' },
    { q: 'What does a job tell you that a persona doesn\'t?', options: ['What the person is trying to get done', 'How old the person is', 'How many such people there are on the islands'], answer: 0, explain: 'The persona tells you who and in which situation. Use both.' }
  ],
  project:
  {
    id: 'job-to-be-done-p',
    title: 'What did you hire it for?',
    instructions: `<p>Think of the last three things you bought or used.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Thing 1: when ..., I want to ..., so that ...', placeholder: '...', rows: 4 }, { label: 'Thing 2', placeholder: '...', rows: 4 }, { label: 'Thing 3', placeholder: '...', rows: 4 }, { label: 'For one of them: what would have been a completely different solution?', placeholder: '...', rows: 4 }, { label: 'What was the part you wouldn\'t say aloud?', placeholder: '...', rows: 4 }],
    checklist: ['The names of the products don\'t occur in the sentences', 'At least one rival comes from quite a different field'],
    model: `<p><b>1.</b> When I sit in the train for two hours, I want to have something to look at, so that nobody speaks to me. (A magazine.)</p>
<p><b>2.</b> When guests come, I want to have something on the table quickly, so that I'm not in the kitchen all evening. (Olives.)</p>
<p><b>3.</b> When it rains, I want to get to work dry, so that I don't sit there wet until noon. (A taxi.)</p>
<p><b>Different:</b> for the third one, a second pair of trousers at the office.</p>
<p><b>Not aloud:</b> the magazine was a clever one. I hardly read it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
