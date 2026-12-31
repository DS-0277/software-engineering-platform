window.LESSONS.push({
  id: 'unhappy-paths',
  title: 'All the other paths',
  summary: 'Full ferry, wrong date, lost signal.',
  sections: [
    {
      heading: 'It goes wrong more often than you think',
      html: `
<p>In Priya's presentation, everything works. At the harbour, the 10:15 is full, the card is declined, and in the middle of paying, the signal is gone.</p>
<p>Of 100 bookings that were started, 46 come to an end. The other 54 people didn't disappear. They're on ways that <b>nobody had drawn</b>.</p>
`
    },
    {
      heading: 'Six questions for every box',
      html: `
<p>Go along your happy path, and at every box ask:</p>
<ol><li><b>Empty:</b> What if there's nothing? (No more sailings today)</li><li><b>Full:</b> What if there's too much? (Ferry full, 40 results)</li><li><b>Wrong:</b> What if the input isn't right? (Yesterday's date)</li><li><b>Broken:</b> What if the technology fails? (No signal, payment declined)</li><li><b>Changed their mind:</b> What if somebody wants to go back?</li><li><b>Meanwhile:</b> What if something has changed? (The last place has been sold)</li></ol>
<p>For each, you decide: prevent it, solve it automatically, or help the person on. <b>An error message is the last choice</b>, not the first.</p>
`
    },
    {
      heading: 'Don\'t draw everything',
      html: `
<p>There are hundreds of possibilities. Ask of each: <b>How often?</b> and <b>How bad?</b> The two together show which ones need a screen of their own:</p>
<ul><li><b>Often and bad:</b> ferry full, card declined. Design them as carefully as the happy path.</li><li><b>Rare and bad:</b> paid twice. A clear message and a person to turn to.</li><li><b>Often and harmless:</b> someone goes back. It just has to work.</li><li><b>Rare and harmless:</b> a general help text is enough.</li></ul>
`,
      tip: 'Ask Bea: "What did somebody last stand in front of you and curse about?" That way, you find out about unhappy paths faster than by thinking.'
    }
  ],
  exercises: [
    {
      id: 'unhappy-paths-1',
      title: 'Repair the booking',
      instructions: `<p>On this plan, people get stuck in two places. Find the ends of the road and lead them on. You may add boxes.</p>`,
      kind: 'flow',
      flow: `need start "Home before six"
times screen "Next sailings"
room ask "Places left?"
full screen "This ferry is full"
pay screen "Pay"
ok ask "Card accepted?"
no screen "Card declined"
done end "Ticket"
need > times
times > room
room > pay "yes"
room > full "no"
pay > ok
ok > done "yes"
ok > no "no"`,
      lock: ['need', 'times', 'room', 'full', 'pay', 'ok', 'no', 'done'],
      goals: [
      { t: 'Nobody gets stuck any more', f: function (s, h) { return (!h.dead.length); } },
      { t: 'From the full ferry, there\'s a way to the ticket', f: function (s, h) { return (h.reach('full', 'done')); } },
      { t: 'After a declined card, too', f: function (s, h) { return (h.reach('no', 'done')); } },
      { t: 'People don\'t have to start from the need again', f: function (s, h) { return (!h.link('full', 'need') && !h.link('no', 'need')); }, keep: true },
      { t: 'Every new line has a word on it', f: function (s, h) { return (h.out('full').concat().every(function (x) { return typeof h.link('full', x) === 'string'; }) && h.out('no').every(function (x) { return typeof h.link('no', x) === 'string'; }) && h.out('full').length > 0 && h.out('no').length > 0); } }
    ],
      hint: 'After "full": to the next ferry. After "declined": another card, or pay on board. Fill in the label before drawing the line.',
      solution: `full > times "next ferry"
no > pay "other card"`
    },
    {
      id: 'unhappy-paths-2',
      title: '"Something went wrong"',
      instructions: `<p>The bank hasn't answered. What should the screen say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We don\'t know yet whether your payment went through. Please don\'t pay again. We\'ll text you within ten minutes."', why: 'Honest, with a clear instruction and a time.' },
      { text: 'Nothing, just the loading symbol', why: 'After a minute, people press everything.' },
      { text: '"Something went wrong. Please try again."', why: 'Then half of them pay twice.' }
    ],
      answer: 0
    },
    {
      id: 'unhappy-paths-3',
      title: 'Prevent, solve or help on?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Prevent', 'Solve by itself', 'Help on'],
      items: [
      { text: 'Dates in the past can\'t be chosen', bucket: 'Prevent', why: 'The mistake never arises.' },
      { text: 'The signal\'s gone, the app sends it again later', bucket: 'Solve by itself', why: 'The person doesn\'t have to do anything.' },
      { text: 'The ferry\'s full, here\'s the next one', bucket: 'Help on', why: 'A decision that only the person can make.' },
      { text: 'The button says "Paying ..." and can\'t be pressed a second time', bucket: 'Prevent', why: 'No double purchase.' },
      { text: '"0555 0142" and "555-0142" are both understood', bucket: 'Solve by itself', why: 'The system tidies up.' },
      { text: 'Card declined: another card or pay on board?', bucket: 'Help on', why: 'Two ways on.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s an "unhappy path"?', options: ['A badly designed screen', 'The way of people who give the app one star afterwards', 'The way when something doesn\'t go as planned'], answer: 2, explain: 'Full, wrong, broken, back again, changed in the meantime.' },
    { q: 'What\'s the best way of dealing with an error?', options: ['Prevent it in the first place', 'Explain it in detail', 'Show it in red with a sign that nobody can miss'], answer: 0, explain: 'Then solve it automatically, then help people on.' },
    { q: 'You find 60 possible problems. Which do you design first?', options: ['All of them, in order', 'The frequent and serious ones', 'The technically interesting ones that the team enjoys most'], answer: 1, explain: 'How often, and how bad?' }
  ],
  project:
  {
    id: 'unhappy-paths-p',
    title: 'Six questions for one screen',
    instructions: `<p>Take one screen of an app and ask it the six questions.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which screen?', placeholder: '...', rows: 4 }, { label: 'Empty, full, wrong: what happens?', placeholder: '...', rows: 4 }, { label: 'Broken, back, meanwhile: what happens?', placeholder: '...', rows: 4 }, { label: 'Which of them is frequent and bad?', placeholder: '...', rows: 4 }, { label: 'How would you lead people on?', placeholder: '...', rows: 4 }],
    checklist: ['I tried out at least three of the cases myself (flight mode helps)'],
    model: `<p><b>The shopping list we share.</b></p>
<p><b>Empty:</b> a white area. No hint. <b>Full:</b> 80 items, no groups. <b>Wrong:</b> "2 x" without a word is accepted.</p>
<p><b>Broken:</b> flight mode: the item disappears without a word! <b>Back:</b> fine. <b>Meanwhile:</b> Jo deletes, I tick, it's back again.</p>
<p><b>Frequent and bad:</b> no signal, because our supermarket is in a cellar.</p>
<p><b>Lead on:</b> keep the item, with a small clock and "will be sent as soon as there's a signal".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
