window.LESSONS.push({
  id: 'working-rows',
  title: 'Sorting, filtering, selecting',
  summary: 'Working with many rows.',
  sections: [
    {
      heading: '214 bookings before lunch',
      html: `
<p>Bea has a list with 214 bookings. Five of them concern the cancelled 10:15 and need a refund. Scroll, look, open, refund, back. The list starts at the top again. Scroll ...</p>
<p>People who <b>work</b> with tables need three tools: <b>sort, filter, select several.</b> And the table mustn't forget anything.</p>
`
    },
    {
      heading: 'Sorting',
      html: `
<ul><li>A click on the <b>column heading</b> sorts, a second one reverses it. An arrow shows by what and in which direction.</li><li><b>A sensible order from the start:</b> what needs doing first.</li><li>Names by surname? Numbers as numbers (9 before 88)? Test it with real data.</li></ul>
`
    },
    {
      heading: 'Filtering',
      html: `
<ul><li>The <b>three most frequent filters</b> visible, the rest behind "More filters".</li><li><b>What's switched on is visible</b> and can be removed one by one: "10:15 ✕".</li><li><b>The number</b> beside it: "16 of 214".</li><li>The filters stay when Bea comes back from a booking. And, best of all, they're in the address, so that Bea can send the link to a colleague.</li></ul>
`
    },
    {
      heading: 'Selecting several',
      html: `
<ul><li>Boxes at the front, one in the heading for all.</li><li>As soon as something's selected, a <b>bar with the actions</b> appears, and it says how many: "Refund 5".</li><li><b>"All" is dangerous:</b> the 20 you can see, or all 214? Say it: "All 20 on this page are selected. Select all 214?"</li><li>For large actions: say the consequence and offer a way back.</li></ul>
`,
      tip: 'Sit beside somebody who works with the table every day, and count the clicks for their most frequent task. In staff systems, one click less is worth hours a year.'
    }
  ],
  exercises: [
    {
      id: 'working-rows-1',
      title: 'Refund the cancelled ferry',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Filter by the 10:15', 'Select all that are shown', 'Read the number and the amount', 'Refund', 'Read the confirmation, "Undo" is possible for a while']
    },
    {
      id: 'working-rows-2',
      title: 'Bea opens a booking and comes back',
      instructions: `<p>What should the list look like?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Fresh from the top', why: 'Bea starts searching again, 5 times.' },
      { text: 'Exactly as before: filter, order, position, selection', why: 'The table remembers.' },
      { text: 'Sorted by the last one opened', why: 'Then nothing\'s where it was.' }
    ],
      answer: 1
    },
    {
      id: 'working-rows-3',
      title: 'Sort, filter or select?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Filter', 'Sort', 'Select'],
      items: [
      { text: 'Only show the open refunds', bucket: 'Filter', why: 'Less.' },
      { text: 'The largest amounts at the top', bucket: 'Sort', why: 'Another order.' },
      { text: 'Send an email to these seven', bucket: 'Select', why: 'Several at once.' },
      { text: 'Only passengers with bicycles', bucket: 'Filter', why: 'Less.' },
      { text: 'Names from A to Z', bucket: 'Sort', why: 'Another order.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which order should a work list have at the start?', options: ['Alphabetical', 'What needs doing first', 'By date of creation, since that\'s how the data is stored'], answer: 1, explain: 'Open and oldest at the top.' },
    { q: '"Select all" with 214 bookings, 20 of which are visible. What matters?', options: ['Saying whether it means 20 or 214', 'Always selecting all 214', 'Not offering it, because the danger of a mistake is too great for everybody'], answer: 0, explain: 'And saying the consequence before a large action.' },
    { q: 'Where do you see by what the table is sorted?', options: ['In the settings', 'You notice it after reading the first few rows of the table carefully', 'By an arrow in the column heading'], answer: 2, explain: 'A click on it reverses the order.' }
  ],
  project:
  {
    id: 'working-rows-p',
    title: 'A table to work with',
    instructions: `<p>Plan a table with which somebody in your project works.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who works with it, how often, on what?', placeholder: '...', rows: 4 }, { label: 'The most frequent task, and the clicks it takes today', placeholder: '...', rows: 4 }, { label: 'Order at the start', placeholder: '...', rows: 4 }, { label: 'Three visible filters', placeholder: '...', rows: 4 }, { label: 'Actions for several rows, and how can they be undone?', placeholder: '...', rows: 4 }],
    checklist: ['The table remembers everything when you come back'],
    model: `<p><b>Who:</b> Mrs Petrov from the property management. 11 houses, once a week.</p>
<p><b>Task:</b> "Which house forgot the bins?" Today: ring 11 people.</p>
<p><b>Order:</b> forgotten at the top, then by house.</p>
<p><b>Filters:</b> this week, forgotten, no list.</p>
<p><b>Several:</b> "Remind 3 houses". Can't be undone, so it says who will be written to beforehand.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
