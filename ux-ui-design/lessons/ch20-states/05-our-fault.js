window.LESSONS.push({
  id: 'our-fault',
  title: 'When it\'s our fault',
  summary: 'Broken service, honest message, another way.',
  sections: [
    {
      heading: 'Tuesday, 7:05',
      html: `
<p>Wind force 8. The Puffin stays in the harbour. 400 people open the website at the same time, and it breaks down. On the screen: "503 Service Unavailable. nginx." At the counter: a queue up to the car park. On the phone: engaged.</p>
<p>On days like these, people decide what they think of you.</p>
`
    },
    {
      heading: 'The honest message',
      html: `
<p>Four parts, in this order:</p>
<ol><li><b>What's going on?</b> "The website can't sell tickets at the moment."</li><li><b>What's still true?</b> "Tickets you've bought are valid. The ferries are sailing."</li><li><b>What can I do now?</b> "Buy at window 1 or on board. By phone: 555 0142."</li><li><b>When will there be news?</b> "Next update at 7:30." <b>And then keep to it,</b> even if there's nothing new.</li></ol>
<p>And: <b>say sorry, once, simply.</b> "We're sorry" is enough. No "due to an unexpectedly high volume of requests".</p>
`
    },
    {
      heading: 'Prepare for bad days',
      html: `
<ul><li><b>A simple emergency page</b> that works without the rest of the system: status, times, phone number.</li><li><b>Texts in the drawer:</b> written on a calm day, checked by Sunil and Grace.</li><li><b>One place that's right.</b> Website, app, board and phone line say the same, because they come from the same source.</li><li><b>Afterwards:</b> say what happened and what you're changing. Money back without a form.</li></ul>
`
    },
    {
      heading: 'The 404 page',
      html: `
<p>A page doesn't exist (any more). Say so simply, offer search and the three most important ways, and check which link was wrong. A small joke is allowed, but only <b>below</b> the help.</p>
`,
      tip: 'Once a year, play through "storm day" with the whole team: two hours, with real roles. You\'ll find more holes than in any review.'
    }
  ],
  exercises: [
    {
      id: 'our-fault-1',
      title: 'The emergency page',
      instructions: `<p>Write the emergency page for Tuesday, 7:10. It has to be right even if everything else is broken.</p>`,
      kind: 'doc',
      title: 'Emergency page, Tuesday 07:10',
facts: '<p>The booking system has been down since 07:05. Tickets already bought are valid. The <b>Heron</b> is sailing to Alder and Rowan as planned. The <b>Puffin</b> (10:15 to Tern) is cancelled because of wind. Tickets are available at window 1 and on board. Phone: 555 0142. Sunil decides again at 09:00.</p>',
parts: [
  { id: 'head', label: 'Heading', hint: 'What\'s going on? No code, no "503"', rows: 1, need: [[{ max: 12 }, 'at most 12 words'], [{ not: ['503', 'server', 'unavailable'] }, 'no technical words'], [['ticket', 'book', 'buy', 'online'], 'what isn\'t working']] },
  { id: 'true', label: 'What\'s still true?', hint: 'Valid tickets, which ferries', rows: 2, need: [[['valid'], 'that tickets are valid'], [['heron', 'alder', 'rowan'], 'what\'s sailing'], [['tern', '10:15', 'puffin'], 'what isn\'t sailing']] },
  { id: 'now', label: 'What can I do now?', hint: 'At least two ways', rows: 2, need: [[['window', 'board', 'ticket office'], 'a place to buy'], [['555 0142'], 'the phone number']] },
  { id: 'next', label: 'When will there be news?', hint: 'A time', rows: 1, need: [[{ all: ['09:00'] }, 'the time of the next decision']] },
  { id: 'sorry', label: 'Sorry', hint: 'Once, simply', rows: 1, need: [[['sorry'], 'the word "sorry"'], [{ max: 15 }, 'at most 15 words']] }
],
check: ['Henrik understands it on the first reading', 'Nothing in it is a guess'],
      solution: `head: You can't buy tickets online at the moment
true: Tickets you've bought are valid. The Heron is sailing to Alder and Rowan as planned. The 10:15 to Tern is cancelled because of the wind.
now: Buy your ticket at window 1 or on board. Questions: 555 0142.
next: We'll decide about Tern again at 09:00 and write it here.
sorry: We're sorry for the trouble this morning.`
    },
    {
      id: 'our-fault-2',
      title: 'The parts of an honest message',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['What\'s going on?', 'What\'s still true?', 'What can you do now?', 'When will there be news?']
    },
    {
      id: 'our-fault-3',
      title: 'It\'s 7:30, and there\'s nothing new',
      instructions: `<p>You had promised an update.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Say nothing until there\'s something to report', why: '"Have they forgotten us?"' },
      { text: '"7:30: Still no online sales. Next update at 8:00."', why: 'Silence is worse than "nothing new".' },
      { text: '"It\'ll work again in 5 minutes"', why: 'Do you know that?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What comes right after "What\'s going on"?', options: ['The technical reason', 'What\'s still true, for example that tickets are valid', 'An apology of at least two sentences and the name of the responsible person'], answer: 1, explain: 'That takes away the greatest worry.' },
    { q: 'You promised news for 7:30, and there\'s none. What do you do?', options: ['Write that there\'s nothing new, and when the next update comes', 'Wait until there\'s something to say', 'Delete the promise, so that nobody can refer to it later on'], answer: 0, explain: 'Silence unsettles people more.' },
    { q: 'What has to work when everything else is broken?', options: ['The statistics', 'The complete booking with all kinds of payment, on a second computer', 'A simple emergency page with status, times and phone number'], answer: 2, explain: 'Independent of the rest.' }
  ],
  project:
  {
    id: 'our-fault-p',
    title: 'A bad day',
    instructions: `<p>Prepare your project for its worst day.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What\'s the worst thing that could happen?', placeholder: '...', rows: 4 }, { label: 'The message in four parts', placeholder: '...', rows: 4 }, { label: 'The way out without your product', placeholder: '...', rows: 4 }, { label: 'Where\'s the emergency page if everything\'s broken?', placeholder: '...', rows: 4 }, { label: 'What do you do afterwards?', placeholder: '...', rows: 4 }],
    checklist: ['I read the message to somebody who knew nothing about it'],
    model: `<p><b>Worst thing:</b> the app sends the wrong name for three weeks, and nobody notices.</p>
<p><b>Message:</b> "We showed the wrong names from 3 to 24 May. The collection days were right. The correct list hangs in the hallway, photo attached. We'll check it by hand every evening until 7 June, and tell you then."</p>
<p><b>Way out:</b> paper list in the hallway, always.</p>
<p><b>Afterwards:</b> "What happened" in five sentences, and a check that compares names and weeks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
