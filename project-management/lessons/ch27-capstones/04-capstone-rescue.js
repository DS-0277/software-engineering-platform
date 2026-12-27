window.LESSONS.push({
  id: 'capstone-rescue',
  title: 'The rescue',
  summary: 'Taking over a failing project and winning back trust.',
  sections: [
    {
      heading: 'Your task',
      html: `
<p>Monday, 8:15. Rosa: "The new <b>warehouse in Oakford</b> is standing still. Its project manager left on Friday. Budget $72,000, week 14 of 22. The last report said 'green'. Can you take it over?"</p>
<p>You already know the steps from Lesson 21.7: <b>listen, stop the bleeding, find out the truth, offer choices, rebuild trust.</b> Now you do them on your own:</p>
<ol><li><b>The truth in numbers</b></li><li><b>Two weeks that decide</b></li><li><b>The letter to Rosa,</b> with options</li></ol>
`
    },
    {
      heading: 'What the numbers don\'t tell you',
      html: `
<p>SPI 0.67 and CPI 0.71: a third too slow, and every dollar brings 71 cents. But <b>why</b>? You find out by asking. Six conversations of 20 minutes each, always the same three questions:</p>
<ul><li>What's stopping you at the moment?</li><li>What would you do first, if it were up to you?</li><li>What have you already said that nobody listened to?</li></ul>
`,
      tip: 'Don\'t promise anything in the first week. Not a date, not a sum, not even "we\'ll manage it". Say when you\'ll know more: "On Friday the 14th, you\'ll get three options from me."'
    }
  ],
  exercises: [
    {
      id: 'capstone-rescue-1',
      title: 'Step 2: two weeks that decide',
      instructions: `<p>The team is tired, the supplier's angry, and Rosa would like a date.</p>`,
      kind: 'sim',
      meters: { trust: ['Rosa\'s trust', 30], team: ['The team', 35], truth: ['How much you know', 20] },
scenes: {
  a: { t: 'Monday', p: 'Everybody\'s looking at you. What do you begin with?', c: [
    { a: 'A new plan. By this evening.', e: 'team-15', r: 'A plan made of the numbers that got the project to where it is.' },
    { a: 'Go to the site. Six conversations of 20 minutes.', e: 'truth+30 team+20', r: 'Four of six say the same: "We\'ve been waiting for the drawings for the gates for three weeks."' },
    { a: 'A speech: "From today on, everything\'s going to be different!"', e: 'team-10', r: 'They heard that in week 9.' } ] },
  b: { t: 'Tuesday', p: 'Rosa rings: "So, when will it be finished?"', who: 'Rosa', c: [
    { a: '"In week 22, as planned."', e: 'trust+5 truth-10', r: 'She\'s relieved. For about ten days.' },
    { a: '"I don\'t know yet. On Friday next week, you\'ll get three options with dates and prices. Until then, a message every evening."', e: 'trust+20', f: 'daily', r: '"Every evening? Good." She hasn\'t heard anything for four weeks.' },
    { a: '"That\'s impossible to say with this mess."', e: 'trust-15', r: 'True. And how does that help her?' } ] },
  c: { t: 'Wednesday', p: 'The drawings for the gates: the office says they were sent long ago. The supplier says they never came. $6,000 are waiting.', c: [
    { a: 'Write a mail to both, with everybody in copy.', e: 'team-5', r: 'Two long answers. Both are right.' },
    { a: 'Get both of them on the phone at the same time, and stay on the line until the file has been opened.', e: 'team+20 truth+15', r: 'It was in the spam folder. 11 minutes. In the afternoon, Lee brings you a coffee.' },
    { a: 'Threaten the supplier with a lawyer.', e: 'team-10 trust-5', r: 'Now he\'s looking for the contract instead of the drawing.' } ] },
  d: { t: 'Friday', p: 'You\'ve now counted everything. It isn\'t 58%, it\'s 42%. In the team, they knew.', c: [
    { a: 'Ask who falsified the number.', e: 'team-30', r: 'From now on, nobody will tell you anything.' },
    { a: '"Thank you for telling me. From now on, only what\'s been accepted counts. We\'ll look at it together every Friday."', e: 'team+15 truth+20 trust+10', r: 'Lee: "Finally." Somebody admits that the wall on the north side isn\'t straight. Better today than in week 21.' },
    { a: 'Keep it to yourself until you\'ve got a solution.', e: 'trust-20', r: 'Rosa hears it from Tess at lunch.' } ] },
  e: { t: 'Second week', p: 'What does the team do while you\'re working out the options?', c: [
    { a: 'Everybody carries on with everything.', e: 'truth-5', r: 'Six half-finished things.' },
    { a: 'Everybody together on one thing: finish the steel frame by Thursday. Have it accepted, take a photo, send it to Rosa.', e: 'team+20 trust+25', r: 'The first thing to be finished in five weeks. Rosa prints out the photo.' },
    { a: 'Break until the plan\'s ready.', e: 'team-10 trust-10', r: 'That\'s another $3,000.' } ] },
  end: { t: 'Friday of the second week' }
},
ends: [
  [function (m) { return m.trust >= 80 && m.team >= 90 && m.truth >= 80; }, 'good', 'Now you can decide', 'Nothing\'s been rescued yet. But the numbers are right, the team\'s talking, and Rosa believes what you tell her. Now for the options.'],
  [function (m) { return m.trust >= 45 && m.team >= 45; }, 'mixed', 'A start', 'Some of it\'s better. But somewhere there\'s still something that nobody\'s telling you.'],
  [function () { return true; }, 'bad', 'Week 9, once again', 'A new manager, the same silence.']
],
      goals: [
      { t: 'Rosa\'s trust: 80 or more', f: function (s, h) { return (h.over && h.m.trust >= 80); } },
      { t: 'The team: 90 or more, and you know 80 or more of what\'s going on', f: function (s, h) { return (h.over && h.m.team >= 90 && h.m.truth >= 80); } }
    ],
      solution: `2
2
2
2
2`
    },
    {
      id: 'capstone-rescue-2',
      title: 'Step 3: the letter to Rosa',
      instructions: `<p>Now three options that she can really choose from, with your recommendation.</p>`,
      kind: 'doc',
      title: 'Warehouse in Oakford: where we stand and what we can do',
facts: '<b>What you worked out</b><ul><li>Accepted: 42% ($30,000 of $72,000). Spent: $42,000.</li><li>If we carry on like this: about $100,000, finished in week 33.</li><li><b>A.</b> The whole warehouse with a second team: $94,000, week 27.</li><li><b>B.</b> First half with 60% of the shelves, usable from week 23, for $76,000. Second half next year, after a new decision.</li><li><b>C.</b> Stop and make it safe: $47,000 in total, no warehouse.</li><li>The harvest needs space from week 24.</li></ul>',
parts: [
  { id: 'now', label: 'Where do we stand, honestly?', rows: 2, need: [[{ all: [['42%', '30,000']] }, 'What\'s been achieved'], [{ all: [['42,000']] }, 'What it cost'], [{ not: ['fault', 'blame', 'failed'] }, 'Without looking for somebody to blame']] },
  { id: 'opts', label: 'Three options', hint: 'For each: what, how much, when', rows: 4, need: [[{ all: [['94,000'], ['76,000'], ['47,000']] }, 'All three prices'], [{ all: [['27'], ['23']] }, 'The dates for A and B']] },
  { id: 'rec', label: 'My recommendation, and why', rows: 2, need: [[['recommend', 'suggest'], 'A clear recommendation'], [['harvest', 'week 24', 'because'], 'The reason']] },
  { id: 'price', label: 'What does this option cost us, honestly?', rows: 1, need: [[['over', 'more', 'less', 'half', 'only', '4,000', 'later'], 'The disadvantage']] },
  { id: 'diff', label: 'What will be different from now on?', rows: 2, need: [[['friday', 'week', 'weekly', 'every'], 'A rhythm'], [['accepted', 'finished', 'photo'], 'Only what\'s really finished counts']] },
  { id: 'ask', label: 'What do I need from you, by when?', rows: 1, need: [[{ date: true }, 'A date'], [['decide', 'decision', 'approve', 'approval', 'yes'], 'A decision']] }
],
check: ['Every option is one that I could really carry out', 'Somebody who doesn\'t know the project understands it in three minutes'],
      solution: `now: 42% has been accepted, work worth $30,000. We have spent $42,000 on it. The last reports mixed up money spent with work done.
opts: A: the whole warehouse with a second team, $94,000, week 27. B: the first half with 60% of the shelves, $76,000, usable from week 23. C: stop and make it safe, $47,000, no warehouse.
rec: I recommend B, because the harvest needs the space from week 24 and we then decide about the second half with real numbers.
price: We are $4,000 over the budget and only get 60% of the shelves this year.
diff: Every Friday you get one page. Only what has been accepted counts, with a photo.
ask: Please decide between A, B and C by 16 June, then we order the shelves on Monday.`
    },
    {
      id: 'capstone-rescue-3',
      title: 'Three weeks later',
      instructions: `<p>Option B is running, it's going well. Rosa: "Great! Then let's do A after all!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Gladly, we\'ve got a run!"', why: 'And in week 27 you\'ll be standing here again.' },
      { text: '"Let\'s finish B first, in week 23. Then we\'ll know what a half costs us, and you can decide about the other one with real numbers."', why: 'Winning back trust means keeping the first promise, not making the next one.' },
      { text: '"No, we decided on B."', why: 'She\'s allowed to change her mind. But she should know the price.' },
      { text: '"Only with more money."', why: 'That\'s part of it. But not the most important part.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: '$42,000 of $72,000 have been spent, and work worth $30,000 has been accepted. How much is finished?', options: ['58%', '42%', '71%', '67%'], answer: 1, explain: '30 of 72. Spent isn\'t finished.' },
    { q: 'What do you say on your second day when the sponsor wants a date?', options: ['The old date', 'A later one, to be on the safe side', '"I don\'t know yet, on such and such a day you\'ll get options from me", and you keep them informed until then', 'Nothing'], answer: 2, explain: 'A date for the answer is a promise that you can keep.' },
    { q: 'Why does everybody finish one thing together first?', options: ['It\'s cheaper', 'The team and the sponsor need to see that something can be finished again', 'So that nobody\'s bored', 'Because of the photo'], answer: 1, explain: 'Trust comes from what\'s been finished, not from plans.' }
  ],
  project:
  {
    id: 'capstone-rescue-p',
    title: 'Your rescue plan as a template',
    instructions: `<p>Write a page that you could take out if you had to take over something tomorrow.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. My first day: whom do I talk to, what do I ask?', placeholder: '...', rows: 4 }, { label: '2. How do I find out what\'s really finished?', placeholder: '...', rows: 4 }, { label: '3. What do I say when somebody asks for a date straight away?', placeholder: '...', rows: 4 }, { label: '4. How do I recognise the first small success?', placeholder: '...', rows: 4 }],
    checklist: ['The first step is listening', 'There\'s no promise in the first week', 'It fits on one page'],
    model: `<p><b>Day 1:</b> Six people, 20 minutes each, at their workplace. "What's stopping you? What would you do first? What has nobody listened to?" Don't comment, write it down.</p>
<p><b>Finished?</b> I have it shown to me. If I can't touch it or click on it, it counts as zero.</p>
<p><b>A date?</b> "I don't know yet. On Friday next week, you'll get options from me. Until then, a message every evening."</p>
<p><b>First success:</b> one thing that everybody can see, within ten days, with a photo. And the name of whoever did it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
