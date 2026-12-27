window.LESSONS.push({
  id: 'honest-status',
  title: 'Status that tells the truth',
  summary: 'Red, amber, green and the "watermelon" report.',
  sections: [
    {
      heading: 'What nobody needs',
      html: `
<p>A report of nine pages with everything that everybody has done. Nobody reads it, and the one important sentence is on page 7.</p>
<p>A good status report answers <b>four questions</b> in half a page:</p>
<ol><li><b>Where do we stand?</b> Agreed, forecast, trend.</li><li><b>What was finished?</b> Results, not activities.</li><li><b>What's in danger, and what are we doing about it?</b></li><li><b>What do I need from you, by when?</b></li></ol>
<p>The fourth is the reason why you're writing at all.</p>
`
    },
    {
      heading: 'Red, amber, green',
      html: `
<p>The traffic light only works if it's clear what it means. For example:</p>
<ul><li><b>Green:</b> we'll reach what was agreed. No help needed.</li><li><b>Amber:</b> in danger, but we've got a plan. You should know.</li><li><b>Red:</b> we can't do it by ourselves. We need a decision.</li></ul>
<p><b>Red isn't a grade.</b> It's a call for help. If red is punished, there'll be no more red, only <b>watermelons</b>: green on the outside, red inside. In May they burst, all at once.</p>
`
    },
    {
      heading: 'Say it before it\'s written',
      html: `
<p>Bad news never goes into a report first. Call beforehand: "Rosa, there'll be something red in there on Friday. I'd like to tell you myself." Nobody likes to be surprised by a table.</p>
`,
      tip: 'The test for every report: cross out all the sentences after which nobody would do anything differently. What\'s left is the report.'
    }
  ],
  exercises: [
    {
      id: 'honest-status-1',
      title: '"Then write green, please"',
      instructions: `<p>The head of department: "Your red looks bad in front of the management. Can't we write amber?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write it in small print.', why: 'Then you\'ve told nobody and yet are to blame.' },
      { text: '"All right."', why: 'You\'ve just planted a watermelon.' },
      { text: '"Red means that we need a decision from above. If we get it today, it\'s amber on Friday. Can you get it for us?"', why: 'Red is a request. And now he has a job.' },
      { text: '"Never!"', why: 'Honest. But he\'s alone with his worry now.' }
    ],
      answer: 2
    },
    {
      id: 'honest-status-2',
      title: 'What belongs in it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Into the report', 'Leave out'],
      items: [
      { text: 'The forecast has moved from 16 to 18 May', bucket: 'Into the report', why: '' },
      { text: 'The kitchen can be used as of today', bucket: 'Into the report', why: '' },
      { text: 'We need your yes to $900 by Tuesday', bucket: 'Into the report', why: '' },
      { text: 'There were four meetings', bucket: 'Leave out', why: '' },
      { text: 'Noor updated the folder structure', bucket: 'Leave out', why: '' },
      { text: 'We\'re working hard on it', bucket: 'Leave out', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a "watermelon" report?', options: ['One with a lot of pictures', 'Green on the outside, red inside', 'One that\'s too long', 'A report in summer'], answer: 1, explain: 'It comes about where red is punished.' },
    { q: 'What does red mean, sensibly?', options: ['The project manager has failed', 'We can\'t do it by ourselves, we need a decision', 'The project will be cancelled', 'A task is one day late'], answer: 1, explain: 'A call for help, not a grade.' },
    { q: 'What\'s the most important part of a status report?', options: ['The list of meetings', 'The cover page', 'What I need from you, by when', 'The number of hours worked'], answer: 2, explain: 'Otherwise you wouldn\'t have to write it.' }
  ],
  project:
  {
    id: 'honest-status-p',
    title: 'A report that somebody reads',
    instructions: `<p>Write a status report about something that's running, for a real person, in at most 120 words.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The light and why', placeholder: '...', rows: 4 }, { label: '2. Agreed, forecast, trend', placeholder: '...', rows: 4 }, { label: '3. Finished', placeholder: '...', rows: 4 }, { label: '4. What I need, by when', placeholder: '...', rows: 4 }],
    checklist: ['At most 120 words', 'The light has a definition that I could explain', 'The person has something to decide (or it says: "nothing needed")'],
    model: `<p><b>To my brother: Dad's flat, 3 October</b></p>
<p><b>Amber.</b> Handing over on 31 October could get tight.</p>
<p><b>Agreed</b> 31 October, <b>forecast</b> 7 November (last week: 31 October). Money: $640 of $1,000.</p>
<p><b>Finished:</b> cellar empty, kitchen sold, electricity cancelled.</p>
<p><b>I need</b> from you by Sunday: do you want the wardrobe? If yes, by when will you fetch it? If I don't hear anything, it goes to the neighbour on Monday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
