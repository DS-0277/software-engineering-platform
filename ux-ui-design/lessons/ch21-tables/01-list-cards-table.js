window.LESSONS.push({
  id: 'list-cards-table',
  title: 'List, cards or table?',
  summary: 'Browsing or comparing.',
  sections: [
    {
      heading: 'Three people, one timetable',
      html: `
<p>Marek wants to know: "Where shall we go?" Leila: "When's the next one?" Grace: "Which sailings are empty?" The same data, and three completely different ways of reading it:</p>
<ul><li><b>Browse:</b> look around, get ideas. That needs pictures and air. <b>Cards.</b></li><li><b>Pick:</b> find one entry and go in. <b>List.</b></li><li><b>Compare:</b> several columns, up and down, to and fro. <b>Table.</b></li></ul>
`
    },
    {
      heading: 'How to decide',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>List</th><th>Cards</th><th>Table</th></tr><tr><td>How many properties per entry matter?</td><td>1 to 3</td><td>2 to 4 and a picture</td><td>3 and more</td></tr><tr><td>What do people do?</td><td>find one, open it</td><td>look around</td><td>compare, add up, edit</td></tr><tr><td>How many entries?</td><td>any number</td><td>up to about 20</td><td>any number</td></tr><tr><td>On the phone?</td><td>perfect</td><td>good</td><td>difficult (Lesson 21.4)</td></tr></table></div>
<p>And sometimes, a <b>switch</b> is right: "List / Map" for places. But only if both are really needed. Every switch is a question to the person.</p>
`
    },
    {
      heading: 'Good list rows',
      html: `
<ul><li>The <b>most important thing on the left and bold,</b> a second line for the rest, a number on the right.</li><li><b>The whole row</b> can be tapped, at least 48 high.</li><li><b>At most three pieces of information.</b> The rest is on the details page.</li><li><b>Order with a reason:</b> time, distance, last used. If it isn't obvious, write it above: "By departure".</li></ul>
`,
      tip: 'Ask yourself what people do with their <b>finger</b> on paper: point at one thing, or run up and down? With running, it\'s a table.'
    }
  ],
  exercises: [
    {
      id: 'list-cards-table-1',
      title: 'Which form?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Table', 'Cards', 'List'],
      items: [
      { text: 'Grace compares the numbers of passengers over seven days', bucket: 'Table', why: 'Rows and columns.' },
      { text: 'Three islands with a photo', bucket: 'Cards', why: 'Looking around.' },
      { text: 'Your last 20 tickets', bucket: 'List', why: 'Find one and open it.' },
      { text: 'Bea checks 60 refunds with date, amount and status', bucket: 'Table', why: 'Compare and edit.' },
      { text: 'Messages', bucket: 'List', why: 'Sender and subject, open it.' },
      { text: 'Five ideas for a day out', bucket: 'Cards', why: 'Pictures and a sentence.' }
    ]
    },
    {
      id: 'list-cards-table-2',
      title: '"On the phone, we\'ll show the table with 9 columns"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'With a tiny font, everything fits', why: 'And nobody can read it.' },
      { text: 'First ask what people compare on the phone. Usually two or three things are enough', why: 'Then it\'s a list with details.' },
      { text: 'Block it: "Please use a computer"', why: 'At the pier?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'When is a table the right form?', options: ['When people compare several properties', 'When there are more than ten entries', 'When a page needs to look serious and professional'], answer: 0, explain: 'Up and down the columns.' },
    { q: 'What are cards good for?', options: ['For looking up something in 300 entries', 'For looking around, with pictures', 'For all kinds of content, because they can be arranged in any way you like'], answer: 1, explain: 'Few entries, plenty of air.' },
    { q: 'How much belongs in a list row?', options: ['Everything that\'s known', 'Only the name', 'Two or three things, the rest after a tap'], answer: 2, explain: 'The most important thing on the left and bold.' }
  ],
  project:
  {
    id: 'list-cards-table-p',
    title: 'Three forms',
    instructions: `<p>Show the same data from your project as a list, as cards and as a table.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which data?', placeholder: '...', rows: 4 }, { label: 'The three sketches in words', placeholder: '...', rows: 4 }, { label: 'Which question does each one answer best?', placeholder: '...', rows: 4 }, { label: 'Which one does your project get, and where?', placeholder: '...', rows: 4 }],
    checklist: ['I asked somebody the same question with all three forms'],
    model: `<p><b>Data:</b> who puts out the bins when.</p>
<p><b>List:</b> seven rows, date and name. <b>Cards:</b> one per person, with their next turn. <b>Table:</b> weeks as rows, bins as columns, names in it.</p>
<p><b>Questions:</b> "Whose turn is it?" list. "When's my turn?" card. "Is it fair?" table.</p>
<p><b>Mine:</b> list on the start page, my card above it. The table only once a year for the house meeting.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
