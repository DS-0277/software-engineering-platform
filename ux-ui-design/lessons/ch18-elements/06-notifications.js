window.LESSONS.push({
  id: 'notifications',
  title: 'Messages and notifications',
  summary: 'Now, later, or not at all.',
  sections: [
    {
      heading: '63 a day',
      html: `
<p>Many people get more than 60 notifications a day. The app of Lantern Ferries sends: "Summer is coming!", "Have you heard about our T-shirts?", "Rate us!". So Leila switched them off. On the day of the storm, Leila stood at the pier at 5:50. The one message that would have counted never arrived.</p>
<p><b>Every unimportant message costs you a bit of the right to be heard.</b></p>
`
    },
    {
      heading: 'Two questions decide',
      html: `
<ol><li><b>How urgent is it?</b> Do they have to act now?</li><li>**Is it about <i>them</i>?** Their ticket, their ferry?</li></ol>
<div class="tbl"><table><tr><th></th><th>About them</th><th>About everybody</th></tr><tr><td><b>Urgent</b></td><td><b>push notification</b> ("Your 07:40 is cancelled")</td><td>message at the top of the page</td></tr><tr><td><b>Not urgent</b></td><td>in the app, or an email ("Your receipt")</td><td>nothing. Or a newsletter for those who asked for it</td></tr></table></div>
`
    },
    {
      heading: 'Inside the app: four kinds',
      html: `
<ul><li><b>Short message (toast, snackbar):</b> "Saved." Disappears after 4 to 8 seconds. Never for errors, and never for something that has to be read. Whoever reads slowly will miss it.</li><li><b>Message in its place:</b> beside the field, the ticket, the row. Stays as long as it's true.</li><li><b>Bar at the top (banner):</b> concerns the whole page. Can be closed, unless it's serious.</li><li><b>A number on the symbol (badge):</b> "2 new". Only if it's really worth looking.</li></ul>
`
    },
    {
      heading: 'Asking for permission',
      html: `
<p>iOS and Android (from version 13) ask people before the first notification. You only get <b>one</b> good chance. Never ask on the first start: why should they? Ask <b>when the benefit is clear</b>: after buying a ticket. "Shall we tell you if your ferry gets cancelled?" Then the system's question makes sense.</p>
`,
      tip: 'Write the message as if you were ringing somebody up about it. Would you phone Leila because of T-shirts?'
    }
  ],
  exercises: [
    {
      id: 'notifications-1',
      title: 'Three messages',
      instructions: `<p>Write three messages for the storm day. A push notification has room for about 10 words in the title and 20 in the text.</p>`,
      kind: 'doc',
      title: 'Messages for Tuesday',
facts: '<p>From 14:00, the wind is too strong. The <b>15:30 to Rowan</b> is cancelled. Henrik has a ticket for it. The last ferry before the storm leaves at <b>13:10</b> from pier 2. Changing is free. All sailings from 14:00 are cancelled. The phone number is 555 0142.</p>',
parts: [
  { id: 'push', label: 'Push for Henrik: title', hint: 'What has happened? At most 10 words', rows: 1, need: [[{ max: 10 }, 'at most 10 words'], [['15:30'], 'which ferry'], [['cancel', 'not sail', 'isn\'t'], 'what has happened']] },
  { id: 'text', label: 'Push for Henrik: text', hint: 'What can Henrik do? At most 20 words', rows: 2, need: [[{ max: 20 }, 'at most 20 words'], [['13:10'], 'the way out, with its time'], [['change', 'free', 'take'], 'what Henrik can do']] },
  { id: 'top', label: 'Bar at the top of the website', hint: 'For everybody, one sentence', rows: 2, need: [[{ max: 25 }, 'at most 25 words'], [['14:00', '2 pm'], 'from when'], [['storm', 'wind'], 'the reason']] },
  { id: 'ask', label: 'The question for permission after the purchase', hint: 'With the benefit', rows: 2, need: [[['cancel', 'late', 'pier', 'change'], 'the benefit: what do they learn?'], [{ not: ['notification', 'push'] }, 'no technical word such as "push notification"'], [{ max: 20 }, 'at most 20 words']] }
],
check: ['Henrik knows what to do without opening the app', 'Nobody without a ticket gets the push'],
      solution: `push: Your 15:30 to Rowan is cancelled
text: Too much wind. Take the 13:10 from pier 2 instead. Tap to change free of charge, or ring 555 0142.
top: Storm: all sailings from 14:00 today are cancelled. The last ferry to Rowan leaves at 13:10.
ask: Shall we tell you if your ferry is cancelled or leaves from another pier?`
    },
    {
      id: 'notifications-2',
      title: 'Which kind of message?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Push', 'Short message', 'In its place', 'Bar at the top'],
      items: [
      { text: '"Your 07:40 is cancelled"', bucket: 'Push', why: 'Urgent and personal.' },
      { text: '"Ticket saved"', bucket: 'Short message', why: 'Good news, needs no answer.' },
      { text: '"Please enter a date from tomorrow on"', bucket: 'In its place', why: 'Beside the field.' },
      { text: '"Our phone line is out of order today"', bucket: 'Bar at the top', why: 'Concerns everybody.' },
      { text: '"Sold out" beside the 10:15', bucket: 'In its place', why: 'Belongs to this sailing.' }
    ]
    },
    {
      id: 'notifications-3',
      title: 'An error when paying',
      instructions: `<p>Where does "Your card was declined" go?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'In an email', why: 'Marek is standing at the pier.' },
      { text: 'In a short message for 4 seconds', why: 'Whoever was looking for the card has missed it.' },
      { text: 'On the page, at the payment, until it\'s solved', why: 'With the reason and the way out.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which message deserves a push notification?', options: ['New T-shirts have arrived', '"Your ferry at 07:40 is cancelled"', '"Your receipt has been sent and can be downloaded in the app"'], answer: 1, explain: 'Urgent and personal.' },
    { q: 'What\'s not suitable for a short message that disappears by itself?', options: ['"Saved"', '"Link copied"', 'An error that has to be solved'], answer: 2, explain: 'It has to stay until it\'s solved.' },
    { q: 'When do you ask for permission for notifications?', options: ['When the benefit is clear, for example after buying a ticket', 'When the app is opened for the first time', 'Before every message, so that people keep control over what they receive'], answer: 0, explain: 'You usually only get one good chance.' }
  ],
  project:
  {
    id: 'notifications-p',
    title: 'Your messages',
    instructions: `<p>Plan the messages of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'List all events that could trigger a message', placeholder: '...', rows: 4 }, { label: 'Map: urgent? about them?', placeholder: '...', rows: 4 }, { label: 'Which kind for each? Which ones do you leave out?', placeholder: '...', rows: 4 }, { label: 'When and how do you ask for permission?', placeholder: '...', rows: 4 }, { label: 'The text of the most important one', placeholder: '...', rows: 4 }],
    checklist: ['I crossed out at least two', 'Everything can be switched off one by one'],
    model: `<p><b>Events:</b> it's your turn (today), swap requested, swap accepted, somebody overdue, new person in the house, month finished.</p>
<p><b>Push:</b> your turn (18:00), swap requested. <b>In the app:</b> the rest.</p>
<p><b>Crossed out:</b> "month finished", "somebody overdue" (otherwise the app becomes a tell-tale).</p>
<p><b>Permission:</b> after the first task has been taken on: "Shall we remind you at 6 pm on the day before?"</p>
<p><b>Text:</b> "Bins tomorrow: it's your turn. Green and paper."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
