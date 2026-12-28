window.LESSONS.push({
  id: 'when-it-breaks',
  title: 'When it breaks',
  summary: 'From the alarm to calm to a lesson.',
  sections: [
    {
      heading: 'First help, then understand',
      html: `
<p>An <b>incident</b> is anything that keeps people from doing what they came for. The order feels wrong and is right:</p>
<ol><li><b>Notice</b> it, best before the customers do</li><li><b>Say</b> it: "We've noticed. Next message in 30 minutes."</li><li><b>Stop the damage:</b> switch off, go back, divert. Not repair!</li><li><b>Find the cause</b>, now in peace</li><li><b>Repair it</b> properly, with a test</li><li><b>Learn from it</b>, without looking for somebody to blame (Lesson 27.4)</li></ol>
<p>Step 3 before step 4 is the hardest thing for developers. They want to know why. But 40 people are standing at the till.</p>
`
    },
    {
      heading: 'Being on call, as a small team',
      html: `
<p>Little Oak can't watch day and night. That's in the agreement (Lesson 7.8): Tuesday to Saturday from 8 to 18. Whatever happens on Saturday evening is goodwill. <b>Say so</b>, and pay for it if you do it: time off, money, or both.</p>
<p>What helps: a page with the three most common accidents and how to help yourself (a <b>runbook</b>), and a switch for the page "Please call us, we'll note down your booking".</p>
`,
      tip: 'Write the first message now, while everything\'s calm: "We\'ve noticed that ___ isn\'t working at the moment. We\'re on it. In the meantime you can ___. Next message at ___." On the evening itself, you\'ll only have to fill it in.'
    }
  ],
  exercises: [
    {
      id: 'when-it-breaks-1',
      title: 'An evening with an incident',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Say: "I\'ve seen it, I\'m looking"', 'Check what changed last', 'Go back to the version before', 'Tell those affected, with numbers and times', 'Sleep', 'Look for the cause together, repair it with a test']
    }
  ],
  quiz: [
    { q: 'What comes first in an incident?', options: ['Finding out why', 'Stopping the damage', 'Finding out who'], answer: 1, explain: 'Go back, switch off, divert. Understanding comes afterwards.' },
    { q: 'What should the first message contain?', options: ['What isn\'t working, that you\'re on it, and when you\'ll be in touch again', 'Which column is missing', 'Who\'s responsible'], answer: 0, explain: 'People want to know whether somebody\'s there.' },
    { q: 'Why don\'t you repair it properly at 21:30?', options: ['Because it\'s forbidden', 'Because Jonas isn\'t allowed to', 'Because it\'s running again, and tired repairs often break something else'], answer: 2, explain: 'Monday, 9:00, with a test.' }
  ],
  project:
  {
    id: 'when-it-breaks-p',
    title: 'Your runbook',
    instructions: `<p>Write one page for the person who's alone when it breaks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The three most likely accidents', placeholder: '...', rows: 4 }, { label: '2. For each: how do you notice it, and what do you do first?', placeholder: '...', rows: 4 }, { label: '3. The way back, step by step', placeholder: '...', rows: 4 }, { label: '4. The first message, ready to be filled in', placeholder: '...', rows: 4 }, { label: '5. Who may be called, and until when?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody who didn\'t build it could manage with it', 'Helping comes before understanding', 'There\'s a time after which nobody has to answer'],
    model: `<p><b>Accidents:</b> computer doesn't start, list is empty, printer.</p>
<p><b>First:</b> second laptop from the cupboard. List empty: don't enter anything, call me. Printer: write by hand, there's a pad.</p>
<p><b>Back:</b> start the folder "old".</p>
<p><b>Message:</b> a sheet for the door: "Today we write by hand. It takes a little longer."</p>
<p><b>Call:</b> me until 20:00, then not until morning. It's only tools.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
