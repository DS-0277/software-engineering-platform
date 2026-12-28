window.LESSONS.push({
  id: 'capstone-slow-team',
  title: 'The slow team',
  summary: 'Finding what\'s blocking, and redesigning the way of working.',
  sections: [
    {
      heading: '"They\'re just slow"',
      html: `
<p><b>Harbour Insurance</b> calls. Their team of nine has been "getting slower for a year". The boss would like you to "motivate them". You ask for three things instead: the last ten tickets with their dates, the calendar, and an hour with each person.</p>
<p>What you find:</p>
<ul><li>A small change takes <b>38 days</b> from idea to live. Work is done on it for <b>3</b> of them</li><li><b>23</b> tickets are in progress. For nine people</li><li>Reviews wait for 5 days, because only <b>Sven</b> may approve</li><li>Testing begins when everything's finished, once a month</li><li>Bringing it live needs a form, a meeting on Thursday and an evening</li></ul>
`
    },
    {
      heading: 'Your order',
      html: `
<p>You've got everything that you need from Chapters 17, 23 and 27: measure, find the bottleneck, change <b>one</b> thing, measure again. And the hardest part: explaining it to a boss who's already got a solution, namely "motivation".</p>
`,
      tip: 'Start with something the team itself is annoyed about, and that works within two weeks. After that, they\'ll believe you with the rest as well.'
    }
  ],
  exercises: [
    {
      id: 'capstone-slow-team-1',
      title: 'Where do the 38 days go?',
      instructions: `<p>The average of ten tickets. Fill in the sums, then look for the largest number.</p>`,
      kind: 'sheet',
      sheet: `Station | Work (days) | Waiting (days) | Together
Understand and plan | 0.5 | 9 | .
Write code | 1.5 | 3 | .
Review | 0.2 | 5 | .
Test | 0.6 | 11 | .
Bring live | 0.2 | 7 | .
All of it | . | . | .
Share of work | . | . | .
!format B2:D7 0.0
!format D8 0%
!width A 200
!input D2:D6
!input B7:D7
!input D8`,
      goals: [
      { t: 'Column D: work plus waiting', f: function (s, h) { return ([2,3,4,5,6].every(r => h.is('D' + r, '=B' + r + '+C' + r))); } },
      { t: 'Row 7: the three sums', f: function (s, h) { return (h.is('B7', '=SUM(B2:B6)') && h.is('C7', '=SUM(C2:C6)') && h.is('D7', '=SUM(D2:D6)')); } },
      { t: 'D8: which share of the time is work?', f: function (s, h) { return (h.is('D8', '=B7/D7')); } }
    ],
      ask: [
      { q: 'The boss wants to train the developers to write code twice as fast. What does that bring?', options: [['Less than one day out of 38', '1.5 days would become 0.75. The other 35 are waiting.'], ['19 days', 'That\'s what it feels like in the presentation.'], ['Twice as many tickets', 'Only if everything was code.']], answer: 0 }
    ],
      hint: 'D2 <code>=B2+C2</code>, B7 <code>=SUM(B2:B6)</code>, D8 <code>=B7/D7</code>.',
      solution: `D2: =B2+C2
D3: =B3+C3
D4: =B4+C4
D5: =B5+C5
D6: =B6+C6
B7: =SUM(B2:B6)
C7: =SUM(C2:C6)
D7: =SUM(D2:D6)
D8: =B7/D7`
    },
    {
      id: 'capstone-slow-team-2',
      title: 'The way to live',
      instructions: `<p>Once a month, on a Thursday evening, with a form. Rebuild it: nothing may slip through, and the machine's part takes at most <b>30 minutes</b>, so that they can release every day.</p>`,
      kind: 'pipe',
      jobs: 'build | Build | 4 | broken | - | One package\nunit | Unit tests | 5 | logic | - | Fast\ncontract | Contract tests with the partner system | 4 | contract | - | Agreed examples\ne2e | The five most important ways | 11 | screen | build | In a test place\nsec | Look for known weaknesses | 3 | hole | - | Packages and code\nform | Form with 31 fields and a meeting | 420 | logic | build | On Thursdays\nold | Click through all 400 cases by hand | 960 | screen, logic | build | Two people, two days\nlive | Go live, 5% first | 5 | LIVE | build, form, old | Way back in one minute',
start: ['build', 'form', 'old', 'live'],
changes: 'c1 | New sentence on the page | -\nc2 | Discount wrong | logic\nc3 | Partner system gets the wrong field | contract\nc4 | The button "Report damage" is missing | screen\nc5 | A package with a known hole | hole\nc6 | Doesn\'t build | broken',
      goals: [
      { t: 'Nothing slips through', f: function (s, h) { return (h.escaped.length === 0); } },
      { t: 'Live in 30 minutes at most', f: function (s, h) { return (h.escaped.length === 0 && h.time !== null && h.time <= 30); } },
      { t: 'The form and the two days of clicking are gone', f: function (s, h) { return (h.escaped.length === 0 && !h.has('form') && !h.has('old')); } }
    ],
      solution: `remove form
remove old
add unit
add contract
add e2e
add sec
needs live unit, contract, e2e, sec`
    },
    {
      id: 'capstone-slow-team-3',
      title: 'The proposal to the boss',
      instructions: `<p>One page. She has five minutes, and still believes in motivation.</p>`,
      kind: 'doc',
      title: 'Harbour Insurance: from 38 days to under 10',
facts: '<b>What you know</b><ul><li>38 days, <b>3</b> of them work. 23 tickets in progress, nine people.</li><li>Reviews: 5 days waiting, only Sven may approve.</li><li>First experiment: <b>at most 9 tickets in progress, and three people may approve</b>. Four weeks, costs nothing.</li><li>Then: the pipeline, about 15 days of work.</li><li>The five DORA numbers are written down today.</li></ul>',
parts: [
  { id: 'say', label: '1. The most important thing in one sentence', hint: 'With the number that surprises her', rows: 2, need: [[['38'], '38 days'], [['3', 'three', '8%'], 'How much of it is work?']] },
  { id: 'people', label: '2. About the people', hint: 'Is it them?', rows: 2, need: [[['wait', 'system', 'way of working', 'workflow', 'queue'], 'What is it really?'], [{ not: ['lazy', 'too slow', 'unmotivated', 'fault'] }, 'Without blame']] },
  { id: 'try', label: '3. The first experiment', rows: 3, need: [[['9', 'nine'], 'The limit'], [['approve', 'review'], 'The reviews'], [['four weeks', '4 weeks', 'month'], 'For how long?']] },
  { id: 'see', label: '4. How we\'ll see whether it helps', rows: 2, need: [[['days', 'lead time', 'time'], 'The time'], [['fault', 'failure', 'fail', 'incident', 'stable', 'stability'], 'And something about quality, as a pair']] },
  { id: 'ask', label: '5. What I need from you', rows: 2, need: [[{ min: 5 }, 'Something concrete'], [['you', 'your'], 'From her']] }
],
check: ['She understands it without technical words', 'If it doesn\'t help, we go back, and it says so'],
      solution: `say: A small change takes 38 days, but only 3 of them are work.
people: The nine are working well. Their tickets are waiting for one another, so it's the way of working that we have to change.
try: For four weeks, at most 9 tickets are in progress at once, and three people may approve reviews instead of one. If it doesn't help, we go back.
see: We compare the days from idea to live, and at the same time the number of incidents, so that we're not just getting careless.
ask: Please don't start anything new in between for four weeks, and tell your colleagues in sales yourself.`
    }
  ],
  quiz: [
    { q: 'A change takes 38 days, 3 of them are work. Where do you begin?', options: ['With faster typing', 'With the waiting', 'With overtime'], answer: 1, explain: '35 of 38 days are waiting.' },
    { q: 'What does a limit for open tickets do?', options: ['Fewer at once, so each one is finished sooner', 'Fewer tickets get finished', 'It makes people work faster'], answer: 0, explain: 'Little\'s law, Lesson 27.3.' },
    { q: 'Why do you ask what an annoying meeting was once for?', options: ['Out of politeness', 'To gain time', 'Because there\'s a real concern behind it, which has to be met in some other way'], answer: 2, explain: 'Otherwise it comes back, under a new name.' }
  ],
  project:
  {
    id: 'capstone-slow-team-p',
    title: 'After four weeks',
    instructions: `<p>It's worked: 38 days have become 17. Two people are unhappy: Sven and the woman from the Thursday meeting. Write down how it goes on.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did the numbers show, both of them?', placeholder: '...', rows: 4 }, { label: '2. What do you say to Sven, who used to approve everything?', placeholder: '...', rows: 4 }, { label: '3. What do you say to the person from the meeting? What was she actually protecting?', placeholder: '...', rows: 4 }, { label: '4. The next experiment, only one', placeholder: '...', rows: 4 }, { label: '5. How does it go on without you?', placeholder: '...', rows: 4 }],
    checklist: ['Sven keeps something that matters to him', 'The concern behind the meeting is met in some other way', 'Only one new experiment', 'Somebody from the team carries on with the numbers'],
    model: `<p><b>Numbers:</b> 38 to 17 days. Incidents: 2 before, 2 now. So not more careless.</p>
<p><b>Sven:</b> "You've taught three people what you look for. Would you like to write the list, and look at the two risky areas yourself?" He writes the list. It's excellent.</p>
<p><b>The meeting:</b> she was protecting the customers from surprises at the end of the month. Now there's a switch, and she presses it. And from the 28th to the 2nd, nothing risky goes live.</p>
<p><b>Next:</b> contract tests with the partner system. They caused both incidents.</p>
<p><b>Without me:</b> Mara writes down five numbers every Friday. I'll come once more in January, for cake.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
