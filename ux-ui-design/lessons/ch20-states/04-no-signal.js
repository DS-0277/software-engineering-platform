window.LESSONS.push({
  id: 'no-signal',
  title: 'No signal',
  summary: 'Tickets that work offline.',
  sections: [
    {
      heading: 'In the middle of the sea',
      html: `
<p>Between Saltmere and Tern there's a hole. For 25 minutes, no phone has any signal. That's exactly when the ticket is checked again on board. The old app shows: "No internet connection. Please try again."</p>
<p>The ticket had been on the phone. The app only wanted to <b>ask whether it was allowed to show it</b>.</p>
`
    },
    {
      heading: 'Three questions for every function',
      html: `
<ol><li><b>Can it work from memory?</b> Ticket, timetable, map: store them as soon as there's a connection. <b>Show the age:</b> "As of 08:52."</li><li><b>Can it wait?</b> Reports, notes, likes: into a queue, send later, say so.</li><li><b>Does it have to be live?</b> Paying, free places: say so clearly, and offer another way: "Buying isn't possible at the moment. On board, you can pay with cash."</li></ol>
<p>For websites, a "service worker" can do this. Theo knows how. You decide <b>what</b> has to work.</p>
`
    },
    {
      heading: 'Say it calmly',
      html: `
<p>"No internet" isn't an error of the person and not a catastrophe. A calm line at the top, no dialog. And say <b>what works</b>, not only what doesn't. When the connection's back: the line disappears, the waiting things are sent, done.</p>
<p><b>Between yes and no</b> there's "bad": it takes 20 seconds. After about 5 seconds, show what's in memory, and go on trying in the background.</p>
`,
      tip: 'Set your phone to flight mode and go through your app. Everything that worries people while flying will worry them on the ferry as well.'
    }
  ],
  exercises: [
    {
      id: 'no-signal-1',
      title: 'Offline: what happens to it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['From memory', 'Into the queue', 'Only live'],
      items: [
      { text: 'The ticket', bucket: 'From memory', why: 'Stored when bought.' },
      { text: 'Map of the harbour', bucket: 'From memory', why: 'Hardly changes.' },
      { text: '"The toilet on deck 2 is blocked"', bucket: 'Into the queue', why: 'Can be sent later.' },
      { text: 'Buying the last 9 places to Tern', bucket: 'Only live', why: 'Others are buying too.' },
      { text: 'Timetable, with "As of 08:52"', bucket: 'From memory', why: 'With its age.' },
      { text: 'Is my ferry sailing in spite of the wind?', bucket: 'Only live', why: 'An old answer would be dangerous.' }
    ]
    },
    {
      id: 'no-signal-2',
      title: 'A calm line',
      instructions: `<p>Offline, the ticket page shows a red alarm and hides the ticket. Turn it into a calm line, and bring the ticket back.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Offline"
  e text "ERROR: NO INTERNET CONNECTION!!!" size=18 weight=700 color=red
  c frame fill=sand radius=12 pad=16 gap=4
    c1 text "Ticket unavailable" size=26 weight=700
    c2 text "Please try again later."
  b button "Try again" kind=main w=fill`,
      can: { e: ['text', 'size', 'weight', 'color'], c1: ['text'], c2: ['text'], b: ['text', 'kind'] }, remove: ['b'], check: ['small', 'contrast'],
      goals: [
      { t: 'The line at the top is calm: no capitals, no exclamation marks, not red', f: function (s, h) { return (!/!/.test(h.text('e')) && h.text('e') !== h.text('e').toUpperCase() && h.p('e', 'color') !== 'red'); } },
      { t: 'It says what works', f: function (s, h) { return (/ticket|work|still|valid/i.test(h.text('e'))); } },
      { t: 'The ticket shows time and island', f: function (s, h) { return (/\d\d:\d\d/.test(h.text('c1')) && /alder|rowan|tern/i.test(h.text('c1'))); } },
      { t: 'The booking number is there, too, in case the scanner fails', f: function (s, h) { return (/LF-\d{4}/.test(h.text('c2'))); } },
      { t: 'No main button that can\'t do anything', f: function (s, h) { return (!h.has('b') || h.p('b', 'kind') !== 'main'); } }
    ],
      hint: '"No connection. Your ticket works anyway.", then "09:40 to Alder" and "Booking LF-4827, valid today".',
      solution: `e "No connection. Your ticket works anyway."
e size=16 weight=600 color=ink
c1 "09:40 to Alder"
c2 "Booking LF-4827, valid today"
remove b`
    },
    {
      id: 'no-signal-3',
      title: 'The timetable from memory is 5 hours old',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Show it as if it were fresh', why: 'And the 10:15 has been cancelled.' },
      { text: 'Show it with "As of 07:10" and a hint about the notices on board and at the pier', why: 'Useful and honest.' },
      { text: 'Don\'t show it', why: 'It\'s right on 347 days of the year.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What has to work without a connection above all?', options: ['Buying new tickets', 'Showing the ticket that\'s been bought', 'The news about the company and its islands, so that people aren\'t bored'], answer: 1, explain: 'It was paid for, and the phone knows it.' },
    { q: 'You show a timetable from memory. What belongs with it?', options: ['A red warning', 'Nothing, because people wouldn\'t understand the difference anyway', 'Its age: "As of 08:52"'], answer: 2, explain: 'Useful and honest.' },
    { q: 'Somebody sends a report without a signal. What\'s the best behaviour?', options: ['Keep it, send it later, and say so', 'Report an error', 'Ask the person to write it down and enter it again when back in the harbour'], answer: 0, explain: 'Nobody writes it twice.' }
  ],
  project:
  {
    id: 'no-signal-p',
    title: 'Flight mode',
    instructions: `<p>Test an app in flight mode, and plan your own.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which app? What worked, what didn\'t?', placeholder: '...', rows: 4 }, { label: 'How did it tell you?', placeholder: '...', rows: 4 }, { label: 'Your project: from memory, into the queue, only live', placeholder: '...', rows: 4 }, { label: 'The calm line, word for word', placeholder: '...', rows: 4 }, { label: 'What happens when the connection\'s back?', placeholder: '...', rows: 4 }],
    checklist: ['I also tested with a bad connection, not only without one'],
    model: `<p><b>Podcast app.</b> Downloaded episodes: yes. List of new ones: empty page. Search: spinner without end!</p>
<p><b>Told me:</b> not at all.</p>
<p><b>Mine:</b> from memory: the week. Queue: ticking off, swap requests. Live: inviting.</p>
<p><b>Line:</b> "No connection. You can see the week as of today, 08:10. Ticks will be sent later."</p>
<p><b>Back:</b> the line goes, ticks get sent. If two people ticked the same thing: the first one counts, no message.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
