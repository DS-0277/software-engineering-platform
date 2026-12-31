window.LESSONS.push({
  id: 'empty-screens',
  title: 'Nothing here yet',
  summary: 'Empty screens that show the next step.',
  sections: [
    {
      heading: 'A white wall',
      html: `
<p>Ines Moreau from the café on Tern opens the new area for partners. White surface, one word: "Empty". Did it work? Is something broken? What's supposed to appear here?</p>
<p>There are three kinds of empty, and each needs a different answer:</p>
<ol><li><b>Still empty:</b> first visit. Explain, and give a first step.</li><li><b>Emptied:</b> everything's done. A small pleasure.</li><li><b>Nothing found:</b> search or filter without a result. Help to continue.</li></ol>
`
    },
    {
      heading: 'Building blocks',
      html: `
<ul><li><b>A picture or icon:</b> optional, small. It mustn't push the text down.</li><li><b>Heading:</b> what's the case? "No messages yet."</li><li><b>One sentence:</b> what will be here, and what's it good for?</li><li><b>One action:</b> the first step. Not three.</li></ul>
<p>And sometimes there's something better than an empty page: <b>fill it sensibly.</b> Example entries that people can delete. The most popular sailings. The last thing they looked at.</p>
`
    },
    {
      heading: 'Filters are tricky',
      html: `
<p>"Ferries to Rowan, before 8, with places for bicycles, on Sunday": 0 results. People then think there are none <b>at all</b>. Say <b>which filter</b> is to blame, and what would be there without it: "None before 8. The first one leaves at 8:30."</p>
`,
      tip: 'Set up a new, empty account in your app once a month. After half a year in the team, nobody knows any more what the first minute looks like.'
    }
  ],
  exercises: [
    {
      id: 'empty-screens-1',
      title: 'Three empties',
      instructions: `<p>Write the texts for three empty screens.</p>`,
      kind: 'doc',
      title: 'Three empty screens',
facts: '<p><b>A.</b> Favourites: Leila can save sailings and then buy them with one touch. Nothing saved yet.<br><b>B.</b> The list of refunds in the ticket office: Bea has just finished the last one of 9.<br><b>C.</b> Search: sailings to Rowan on Sunday before 08:00. There are none, the first one leaves at 08:30.</p>',
parts: [
  { id: 'a', label: 'A: heading, one sentence, button', hint: 'Still empty', rows: 3, need: [[['yet', 'no ', 'nothing'], 'that nothing\'s there yet'], [['one touch', 'quick', 'again', 'save'], 'what it\'s good for'], [{ min: 10 }, 'at least 10 words']] },
  { id: 'b', label: 'B: heading and one sentence', hint: 'Emptied', rows: 2, need: [[['done', 'finished', 'all'], 'that everything\'s finished'], [{ max: 20 }, 'at most 20 words'], [{ not: ['error', 'no data'] }, 'no "error" and no "no data"']] },
  { id: 'c', label: 'C: heading, reason, way on', hint: 'Nothing found', rows: 3, need: [[['08:30', '8:30'], 'the next possible ferry'], [['before', 'early', '08:00', '8:00'], 'which condition was too strict'], [['rowan', 'sunday'], 'what was searched for']] }
],
check: ['Each of them says something about the next step, or that there is none', 'No sentence blames anybody'],
      solution: `a: No favourites yet. Save a sailing with the heart, and next time you can buy it with one touch. Button: Show today's sailings
b: All done. The 9 refunds are on their way.
c: No ferry to Rowan on Sunday before 08:00. The first one leaves at 08:30. Button: Show the 08:30`
    },
    {
      id: 'empty-screens-2',
      title: 'An empty list of tickets',
      instructions: `<p>Which button do you put on it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Learn more"', why: 'About what?' },
      { text: '"Buy a ticket"', why: 'Exactly what fills this page.' },
      { text: '"Buy a ticket", "Timetable", "Newsletter", "Help"', why: 'Four doors, no direction.' }
    ],
      answer: 1
    },
    {
      id: 'empty-screens-3',
      title: 'Which kind of empty?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Still empty', 'Emptied', 'Nothing found'],
      items: [
      { text: 'First opening of "My trips"', bucket: 'Still empty', why: 'Explain and begin.' },
      { text: 'Inbox at zero', bucket: 'Emptied', why: 'Praise.' },
      { text: 'Search for "Rowen"', bucket: 'Nothing found', why: 'Guess the slip.' },
      { text: 'Filter "with bicycle, before 6"', bucket: 'Nothing found', why: 'Say which filter is to blame.' },
      { text: 'All bins have been put out this week', bucket: 'Emptied', why: 'A small pleasure.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which three kinds of empty screens are there?', options: ['Small, medium and large', 'Still empty, emptied, nothing found', 'Empty because of an error, because of the network, or because of a missing permission'], answer: 1, explain: 'Each needs a different answer.' },
    { q: '"0 results" with four filters switched on. What helps?', options: ['A larger font', 'Deleting all filters automatically so that something\'s shown in any case', 'Saying which filter is too strict, and what there would be without it'], answer: 2, explain: '"None before 8. The first one leaves at 8:30."' },
    { q: 'How many actions belong on an empty screen?', options: ['One, the next step', 'At least three', 'As many as there are functions in the app that might be of interest'], answer: 0, explain: 'The first step, nothing more.' }
  ],
  project:
  {
    id: 'empty-screens-p',
    title: 'Your empty screens',
    instructions: `<p>Find all the places in your project that can be empty.</p>`,
    kind: 'decision',
    prompts: [{ label: 'List of the places, with the kind of empty', placeholder: '...', rows: 4 }, { label: 'Heading, sentence and button for the three most important', placeholder: '...', rows: 4 }, { label: 'Where do you fill it with something sensible instead?', placeholder: '...', rows: 4 }, { label: 'What does somebody see after one minute, one day, one week?', placeholder: '...', rows: 4 }],
    checklist: ['I looked at the first minute of another app'],
    model: `<p><b>Places:</b> people (still empty), week without people (still empty), swaps (still empty, then emptied), history (still empty).</p>
<p><b>People:</b> "Who lives here? Add the first person, or send the link to the house group." Button: "Send the link".</p>
<p><b>Swaps:</b> "Nobody wants to swap at the moment." No button.</p>
<p><b>Filled:</b> the week shows the collection days of the town straight away, even without people.</p>
<p><b>One minute:</b> link and collection days. <b>One day:</b> names. <b>One week:</b> the first tick.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
