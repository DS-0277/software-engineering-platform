window.LESSONS.push({
  id: 'learning-from-use',
  title: 'Learning from use',
  summary: 'Did the change help? How to find out without fooling yourself.',
  sections: [
    {
      heading: 'Out is not the same as better',
      html: `
<p>"Find a time" is live, the ticket's in <i>Done</i>. But the reason for it was: <i>fewer people should give up when booking.</i> Did that happen?</p>
<p>For every larger change, write down <b>beforehand</b>:</p>
<p>> We believe that ___ helps ___. We'll see it if ___ goes from ___ to ___ within ___.</p>
<p>So: "We believe that the large 'Find a time' button helps people who haven't booked before. We'll see it if 60 instead of 52 out of 100 finish booking, within four weeks."</p>
`
    },
    {
      heading: 'What you can measure, and what you shouldn\'t',
      html: `
<p>Good numbers are about whether people get what they came for:</p>
<ul><li><b>Finished:</b> how many who begin to book also finish?</li><li><b>Came back:</b> who books again within six months?</li><li><b>Healthy:</b> how many plants recovered? (Lena asks after three weeks)</li></ul>
<p>Numbers that only look nice (<b>vanity metrics</b>): visits to the page, downloads, clicks. They nearly always go up, and nobody knows what to do with them.</p>
<p>And one <b>counter-number</b>, so that you don't win on one side and lose on the other: more bookings, but do more people cancel too?</p>
`
    },
    {
      heading: 'Fair play',
      html: `
<ul><li>Collect only what you need for the question. No names</li><li>Whoever says no is left out, and everything still works</li><li>Nobody gets a worse price in an experiment, or worse help</li><li>No tricks such as a hidden "Cancel" button. They work, and cost trust for years</li></ul>
<p>With 60 visits a week, many experiments take too long. Then five people beside you (Lesson 21.6) will teach you more than any number.</p>
`,
      tip: 'Look at the result on the day that you agreed on, not every morning. If you look every day and stop when you happen to be ahead, you\'ll "prove" nearly anything.'
    }
  ],
  exercises: [
    {
      id: 'learning-from-use-1',
      title: 'Does this number help you decide?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Helps', 'Looks nice'],
      items: [
      { text: '52 of 100 finish booking, 31 give up when choosing a time', bucket: 'Helps', why: 'You know where to look' },
      { text: '12,000 visits to the page', bucket: 'Looks nice', why: 'And then?' },
      { text: '6 of 10 book a second visit within six months', bucket: 'Helps', why: 'Shows whether it was worth it to them' },
      { text: '800 downloads of the app', bucket: 'Looks nice', why: 'How many opened it twice?' },
      { text: 'The time until Lena answers went from 9 to 5 hours', bucket: 'Helps', why: 'Somebody\'s waiting there' },
      { text: '40% more clicks on the button since it\'s been red', bucket: 'Looks nice', why: 'Did they get anywhere?' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you write down before building?', options: ['Only the deadline', 'What you believe, and which number will show it', 'The names of all users'], answer: 1, explain: 'Afterwards, everybody always knew.' },
    { q: '"Clicks went up by 40%." What do you ask?', options: ['Did people get what they came for?', 'Why not 50%?', 'Which red is it?'], answer: 0, explain: 'Clicks aren\'t a goal.' },
    { q: 'Why shouldn\'t you stop an experiment as soon as you\'re ahead?', options: ['It\'s impolite', 'The computer needs time', 'You\'ll be ahead by chance now and then, even if both are the same'], answer: 2, explain: 'Set the day beforehand.' }
  ],
  project:
  {
    id: 'learning-from-use-p',
    title: 'A bet',
    instructions: `<p>Choose a change that you're planning. Write down the bet before you build it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. We believe that ___ helps ___', placeholder: '...', rows: 4 }, { label: '2. We\'ll see it if ___ goes from ___ to ___', placeholder: '...', rows: 4 }, { label: '3. By when? Are there enough people for that?', placeholder: '...', rows: 4 }, { label: '4. The counter-number: what mustn\'t get worse?', placeholder: '...', rows: 4 }, { label: '5. What will you do if it doesn\'t work?', placeholder: '...', rows: 4 }],
    checklist: ['The first number is known today', 'There\'s a day for looking, and not before', '"It didn\'t work" is an allowed result'],
    model: `<p><b>Bet:</b> the sign "back on Thursday" helps people who come for nothing.</p>
<p><b>See it:</b> "is it there?" on the phone goes from 6 to 2 a week.</p>
<p><b>When:</b> four weeks, Tom makes tally marks.</p>
<p><b>Counter-number:</b> complaints that something wasn't back on Thursday after all.</p>
<p><b>If not:</b> take it down again. It was one evening.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
