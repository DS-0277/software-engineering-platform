window.LESSONS.push({
  id: 'changes-and-tracing',
  title: 'Changes and tracing',
  summary: 'Following each need to its code and its tests.',
  sections: [
    {
      heading: '"It\'s only a small change"',
      html: `
<p>In March, Rosa says: "A visit should last 30 minutes, not 20." One number. What hangs on it?</p>
<p>The free times, the number of visits a day, the price, the reminder text, the label, four tests, and the promise that Lena has at most 14 visits. If you forget one, it'll be noticed on a Saturday.</p>
<p><b>Traceability</b> means: you can follow every need forwards to design, code and tests, and every piece of code back to its need.</p>
`
    },
    {
      heading: 'Tracing without a pile of paper',
      html: `
<p>For a train door, every thread is kept in a special tool and an authority looks at it. For Plant Clinic, three habits are enough:</p>
<ul><li>Every requirement has a <b>number</b> that never changes: <code>BOOK-12</code>.</li><li>The number stands <b>in the ticket and in the change to the code</b>: "BOOK-12: visits last 30 minutes".</li><li>The <b>test</b> names what it checks: "BOOK-12: the 15th visit of a day is refused".</li></ul>
<p>Then a search for <code>BOOK-12</code> finds everything. That's traceability for free.</p>
`
    },
    {
      heading: 'Changes go through one door',
      html: `
<p>Changes aren't a disturbance. They're the sign that somebody has learned something. They only need one door: <i>What? What for? What does it touch, what does it cost? Who decides?</i> For Plant Clinic that's a ticket and a ten-minute talk on Tuesdays. What a change means for the contract comes in Lesson 7.9.</p>
`,
      tip: 'Before you estimate a change, search for its number. The list you find is longer than your first feeling, nearly always.'
    }
  ],
  exercises: [
    {
      id: 'changes-and-tracing-1',
      title: 'What does it touch?',
      instructions: `<p>Rosa wants the price to rise from $25 to $30.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Touched', 'Not touched'],
      items: [
      { text: 'The page on which people pay', bucket: 'Touched', why: 'The price stands there.' },
      { text: 'The test "25 dollars go back when cancelling"', bucket: 'Touched', why: 'The number is in it.' },
      { text: 'Sending photos', bucket: 'Not touched', why: 'Free, as before.' },
      { text: 'Visits that are already booked for $25', bucket: 'Touched', why: 'Which price do they pay? Has anybody asked?' },
      { text: 'The label with the plant\'s name', bucket: 'Not touched', why: 'No price on it.' },
      { text: 'The email with the confirmation', bucket: 'Touched', why: '"You\'ve paid $25".' }
    ]
    },
    {
      id: 'changes-and-tracing-2',
      title: 'The forgotten piece',
      instructions: `<p>In the code there's a function "sendFax". No requirement mentions it, and no ticket. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Find out whether anybody uses it. If not: delete it, with a note about why.', why: 'Tracing backwards is also useful: code without a need is a cost.' },
      { text: 'Write a requirement for it', why: 'Then there\'d be a need that nobody has.' },
      { text: 'Delete it at once', why: 'Perhaps an old customer still uses it.' },
      { text: 'Leave it and say nothing', why: 'Then the next person wonders about it in two years.' }
    ],
      answer: 0,
      explain: 'Every line of code has to be looked after. What nobody needs should go.'
    }
  ],
  quiz: [
    { q: 'What does traceability mean?', options: ['You can see where a user is', 'You can follow every need to its design, code and tests, and back', 'Every change is forbidden'], answer: 1, explain: 'It shows what a change touches, and where a test is missing.' },
    { q: 'What\'s the cheapest way to trace in a small team?', options: ['An expensive tool', 'A large table that somebody updates every evening', 'A fixed number for every requirement, named in ticket, change and test'], answer: 2, explain: 'Then a simple search is enough.' },
    { q: 'You find code without any need. What does that mean?', options: ['It costs something for years. Find out whether somebody uses it, and otherwise remove it', 'It\'s a bonus for the client', 'It must be secret'], answer: 0, explain: 'Tracing also works backwards.' }
  ],
  project:
  {
    id: 'changes-and-tracing-p',
    title: 'Follow one thread',
    instructions: `<p>Take one requirement of Plant Clinic or your own product and follow it all the way.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Number and text of the requirement', placeholder: '...', rows: 4 }, { label: '2. Which screens or parts belong to it?', placeholder: '...', rows: 4 }, { label: '3. Which tests would show that it\'s fulfilled?', placeholder: '...', rows: 4 }, { label: '4. A small change to it: what does it touch?', placeholder: '...', rows: 4 }, { label: '5. Where would the number have to stand so that a search finds everything?', placeholder: '...', rows: 4 }],
    checklist: ['The number never changes', 'I found something that I\'d have forgotten', 'There\'s a test for it'],
    model: `<p><b>CANCEL-3:</b> a customer can cancel a visit for free, 24 hours or more before it begins.</p>
<p><b>Belongs to it:</b> the page of the booking, the rule on the server, paying back, the message.</p>
<p><b>Tests:</b> 25 hours, exactly 24, 23 hours 59 minutes, and in the night when the clocks change.</p>
<p><b>Change to 48 hours:</b> also the text of the reminder. It comes 24 hours before, so then it's too late to cancel. I'd have forgotten that.</p>
<p><b>The number</b> stands in the ticket, in the change and in the name of the test.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
