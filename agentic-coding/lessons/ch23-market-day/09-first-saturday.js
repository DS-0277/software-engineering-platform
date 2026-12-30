window.LESSONS.push({
  id: 'first-saturday',
  title: 'The first Saturday',
  summary: 'Watching, fixing, thanking, planning.',
  sections: [
    {
      heading: '7:40, Linden Square',
      html: `
<p>The first car's unloading. 83 orders came in. Abel has 40 loaves with names on them. Then Bea calls: "I've got an order for minus two jars here."</p>
<p>Today, other rules apply than on a Tuesday. <b>Today, only what hurts gets repaired.</b> Small, with a test, and with the way back in your pocket. Everything else goes on a list.</p>
`
    },
    {
      heading: 'Working with an agent when it\'s burning',
      html: `
<ul><li><b>First help, then repair.</b> Bea crosses out the order and calls the customer. That takes a minute, any code takes twenty</li><li><b>Find the cause, don't guess</b> (Lesson 11.3). "Show me all orders with a quantity below 1, and how they could come in. Don't change anything."</li><li><b>The smallest change,</b> with a test. No "while we're at it"</li><li><b>Nobody may skip the check.</b> Especially not today</li><li><b>Write along:</b> time, what was observed, what was done. For Monday</li></ul>
`
    },
    {
      heading: 'Monday',
      html: `
<p>Sit down with Mara, 30 minutes. The number from the page of ideas: 83 orders (the goal was 40), Abel took home 2 rolls (fewer than 5). What did people say? Which three things come next, and <b>which line in AGENTS.md is missing?</b> ("Quantities are at least 1. Everywhere.")</p>
<p>And bring the stallholders some cake.</p>
`
    }
  ],
  exercises: [
    {
      id: 'first-saturday-1',
      title: 'Saturday, 7:40 to 12:00',
      instructions: `<p>Three things happen. You've got an agent, a phone, and two hands.</p>`,
      kind: 'sim',
      who: 'you',
meters: { trust: ['Trust of the stalls', 60], calm: ['Calm', 70], bugs: ['New faults', 0, 'min', 0, 5] },
scenes: {
  a: { t: '7:40', p: 'Bea: "Minus two jars! What am I supposed to do with that?"', c: [ { a: 'To Bea: "Cross it out, I\'ll call the customer." Then: how many more are there?', e: 'trust+15', r: 'It was a typing error, she wanted 2. A query shows: only this one. The check in the form was missing.', f: 'help' }, { a: 'Agent: "Repair this at once and put it online!"', e: 'calm-15 bugs+1', r: 'Seven minutes later, it\'s online. Now you can\'t order 10 pieces any more, either. Bea still doesn\'t know what to do.' }, { a: 'Switch everything off until it\'s clear', e: 'trust-25 calm-20', r: '82 orders were fine. Now nobody can look at them.' }] },
  b: { t: '9:15', p: 'The page takes twelve seconds. There\'s a queue at Abel\'s because everybody\'s showing their order on their phone.', c: [ { a: 'Hand out the printed lists, then look for the cause', e: 'trust+20 calm+10', r: 'The queue moves. The agent finds: the start page calculates the stock for all products, for every visitor.', f: 'paper' }, { a: 'Have the agent rebuild the start page', e: 'calm-20 bugs+2', r: '300 changed lines at 9:40 on a Saturday. The prices are now missing.' }, { a: 'Back to the version from Thursday', e: 'calm-5', r: 'One command. It\'s just as slow, so it wasn\'t the new version. At least you know that now.' }] },
  c: { t: '11:30', p: 'Mara\'s beaming: "Great! Could you quickly add that people can tip? Everybody\'s here right now!"', c: [ { a: '"On Monday, we\'ll look at it together." And write it down', e: 'trust+5 calm+10', r: 'She nods. On Monday, it turns out that nobody else wants it.', f: 'list' }, { a: '"Sure, the agent does that in five minutes"', e: 'bugs+2 calm-15', r: 'It does. And at 11:52, the total is wrong with every order that has a tip of zero.' }] },
  end: { t: '12:00', p: 'The tables are being folded up.' } },
ends: [[function (m, f) { return f.help && f.paper && f.list && m.bugs === 0; }, 'good', 'A good first Saturday', '83 orders, 82 right, 1 crossed out. Abel took home two rolls. And three things are on the list for Monday.'], [function (m) { return m.trust < 50 || m.bugs >= 4; }, 'bad', 'Everybody was very friendly', 'And on the following Saturday, they ordered by telephone again.'], [function () { return true; }, 'mixed', 'Got through it', 'The market took place. Which repair would have been better on Monday?']],
      goals: [
      { t: 'Get through the morning without a new fault', f: function (s, h) { return (h.end === 'good'); } }
    ],
      hint: 'First the people, then the code. And only what hurts.',
      solution: `1 1 1`
    }
  ],
  quiz: [
    { q: 'A fault turns up in the middle of operation. What comes first?', options: ['Help the people, then look for the cause', 'Have the agent rebuild everything', 'Switch it all off'], answer: 0, explain: 'A minute with the phone beats twenty minutes of code.' },
    { q: 'What do you change on a Saturday morning?', options: ['Everything that strikes you', 'Only what hurts, small, with a test and a way back', 'Nothing under any circumstances'], answer: 1, explain: 'The rest goes on Monday\'s list.' },
    { q: 'What should be left behind from each fault?', options: ['A list of who did what, so that it\'s clear who was guilty', 'A new tool', 'A test or a rule, so that it doesn\'t come back'], answer: 2, explain: 'That\'s how the frame grows.' }
  ],
  project:
  {
    id: 'first-saturday-p',
    title: 'Your first Saturday',
    instructions: `<p>Your project has met real people. Write it down.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What happened? With times', placeholder: '...', rows: 4 }, { label: '2. What did you repair at once, what did you put on the list?', placeholder: '...', rows: 4 }, { label: '3. The number from your page of ideas: goal and reality', placeholder: '...', rows: 4 }, { label: '4. The three next things', placeholder: '...', rows: 4 }, { label: '5. What gets added to the instructions, tests or checks?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody has thanked somebody', 'Every fault has left behind a test or a rule'],
    model: `<p><b>Happened:</b> 10:20 the caretaker removed a key by mistake. 14:00 Ben had two keys with the same name.</p>
<p><b>At once:</b> brought the key back. <b>List:</b> "Lost" button, clear names.</p>
<p><b>Number:</b> two messages "Who has the key?" instead of twelve.</p>
<p><b>Next:</b> lost, history, reminder after four weeks.</p>
<p><b>Added:</b> "Nothing gets deleted" is now a test as well.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
