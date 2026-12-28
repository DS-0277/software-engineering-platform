window.LESSONS.push({
  id: 'load-stress-spike',
  title: 'Load, stress and spike testing',
  summary: 'Expected traffic, the breaking point and a sudden rush.',
  sections: [
    {
      heading: 'Three questions about many people',
      html: `
<ul><li><b>Load test:</b> does it manage what we <b>expect</b>? 100 visitors, for half an hour.</li><li><b>Stress test:</b> where does it <b>break</b>, and how? Always a little more, until it gives in.</li><li><b>Spike test:</b> what happens with a <b>sudden rush</b>? From 20 to 500 in one minute, because the newspaper has published the link.</li></ul>
<p>The second question is the most interesting. Everything breaks somewhere. What matters is <b>how</b>: does it get slower and say "Please wait", or does it lose bookings?</p>
`
    },
    {
      heading: 'Break in a good way',
      html: `
<p>A system that's well built gives in politely:</p>
<ol><li>It gets slower, but bookings are still right</li><li>Then it lets people wait: "You're number 34"</li><li>It switches off the unimportant: first the pictures, then the recommendations</li><li>It <b>recovers by itself</b> when the rush is over</li></ol>
<p>Badly built systems do the opposite: everybody presses "Reload", and that makes the rush three times as large.</p>
`
    },
    {
      heading: 'Before you start',
      html: `
<ul><li><b>Never without asking on the live system.</b> And never against somebody else's: a load test looks exactly like an attack, and it's punishable.</li><li>Tell the host beforehand. Some of them have rules about it.</li><li>Replace outside services with stand-ins. The payment service won't thank you for 500 test payments a second.</li><li>Use data like in real life: 300 photos, not three.</li></ul>
`,
      tip: 'Look at the graph of the requests from last year before you choose numbers. Real people don\'t come evenly. They come on Monday at 9:00 and on the evening before the fair.'
    }
  ],
  exercises: [
    {
      id: 'load-stress-spike-1',
      title: 'Which test?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Load', 'Stress', 'Spike'],
      items: [
      { text: '100 visitors for 30 minutes, as on a normal Saturday', bucket: 'Load', why: 'What we expect.' },
      { text: '50 more every minute until something breaks', bucket: 'Stress', why: 'Where\'s the limit?' },
      { text: 'From 20 to 500 within one minute, and back', bucket: 'Spike', why: 'The newspaper.' },
      { text: 'What breaks first: the page, the database, the connection?', bucket: 'Stress', why: 'The weakest link.' },
      { text: 'Does it recover by itself afterwards?', bucket: 'Spike', why: 'Important after a rush.' },
      { text: 'Do we keep to 2 seconds at p95?', bucket: 'Load', why: 'Against a goal.' }
    ]
    },
    {
      id: 'load-stress-spike-2',
      title: 'It breaks at 340',
      instructions: `<p>The stress test shows: with 340 visitors, the database gives in. 150 are expected at the fair, 300 perhaps. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Tell Rosa: "Up to 300 it\'s fine. Above that, we\'ll show a waiting page." And build that page', why: 'You know the limit, and what happens there.' },
      { text: 'Say nothing, 300 is less than 340', why: '13% margin. And if the newspaper comes?' },
      { text: 'Call off the fair', why: 'Oh dear.' },
      { text: 'Repair it until it can manage 10,000', why: 'For whom?' }
    ],
      answer: 0,
      explain: 'A known limit with a plan is worth more than a large number without one.'
    }
  ],
  quiz: [
    { q: 'What does a stress test look for?', options: ['The colour of the page', 'The breaking point, and how it breaks', 'The average day'], answer: 1, explain: 'Politely or with lost bookings?' },
    { q: 'What is a spike test?', options: ['A sudden rush and the time after it', 'A very long test', 'A test with a hammer'], answer: 0, explain: 'Does it recover by itself?' },
    { q: 'May you run a load test on somebody else\'s page?', options: ['Yes, it\'s public', 'Only at night', 'No, never without permission. It looks like an attack'], answer: 2, explain: 'And that\'s punishable in many countries.' }
  ],
  project:
  {
    id: 'load-stress-spike-p',
    title: 'Your rush',
    instructions: `<p>Plan the three tests for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s a normal day, what\'s your busiest hour? Where do the numbers come from?', placeholder: '...', rows: 4 }, { label: '2. Load: how many, how long, which goal?', placeholder: '...', rows: 4 }, { label: '3. Stress: what do you expect to break first?', placeholder: '...', rows: 4 }, { label: '4. Spike: which event could trigger it?', placeholder: '...', rows: 4 }, { label: '5. How should it behave at the limit? Three steps', placeholder: '...', rows: 4 }],
    checklist: ['The numbers come from somewhere', 'Outside services are replaced', 'There\'s an answer to "and then?"'],
    model: `<p><b>Normal:</b> 3 at a time. <b>Busiest:</b> the spring party, 25. From last year's list.</p>
<p><b>Load:</b> 25 for 10 minutes, 2 seconds.</p>
<p><b>Stress:</b> I guess the pictures. They're far too large.</p>
<p><b>Spike:</b> the local newspaper.</p>
<p><b>At the limit:</b> pictures off, then "Just a moment", then a telephone number.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
