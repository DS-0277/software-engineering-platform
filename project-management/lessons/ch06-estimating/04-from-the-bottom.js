window.LESSONS.push({
  id: 'from-the-bottom',
  title: 'From the bottom',
  summary: 'Adding up small tasks, and what gets forgotten.',
  sections: [
    {
      heading: 'Many small guesses',
      html: `
<p>From the top you get a quick picture. From the bottom you get a plan. You take the work packages from the WBS, let <b>the person who does the work</b> estimate each one, and add them up.</p>
<p>The advantage: mistakes partly cancel each other out. If one task takes longer, another one may be quicker. The disadvantage: <b>you can only add up what is written down.</b> And the most expensive tasks are the ones that nobody has thought of.</p>
`
    },
    {
      heading: 'What is always missing',
      html: `
<p>Here is a list from real projects. Go through it every time:</p>
<ul><li>Talking to each other, meetings, answering questions</li><li>Waiting: for a delivery, an answer, a signature, for paint to dry</li><li>Checking, and <b>repairing what the check has found</b></li><li>Getting started: setting up, finding out how something works</li><li>Training, manuals, handing over</li><li>Clearing up, taking away the old thing</li><li>Holidays, illness, other work</li></ul>
`
    },
    {
      heading: 'Work isn\'t duration',
      html: `
<p>Mina needs 6 days of work for the list. She is there for two days a week for our project. So it takes three weeks. <b>Work</b> (also called effort) is how much there is to do. <b>Duration</b> is how long it takes on the calendar. Whoever mixes them up is late on the first day.</p>
<p>And nobody works on one thing for eight hours a day. There is lunch, the phone, the colleague with a question. If you calculate with <b>five to six good hours</b> a day, you are closer to the truth.</p>
`,
      tip: 'Ask after every estimate: "Does that include the test and the corrections?" In most cases, the answer is a short silence.'
    }
  ],
  exercises: [
    {
      id: 'from-the-bottom-1',
      title: 'From work to duration',
      instructions: `<p>Five work packages of the app. Column B is the pure work in hours. Mina is there two days a week for us, with 6 good hours a day. Work out the weeks.</p>`,
      kind: 'sheet',
      sheet: `Package | Work in hours | With 25% for tests and repairs | Weeks
Plant list | 20
Ordering | 32
Order list for the shop | 24
Messages | 16
Setting up | 12
Total
.
Days per week | 2
Good hours per day | 6
Extra for tests and repairs | 25%
!format C2:C7 0.0
!format D2:D7 0.0
!format B11 0%
!width A 220
!width C 210
!input C2:D7
!input B7`,
      goals: [
      { t: 'C2 to C6: the hours with the extra', f: function (s, h) { return ([2,3,4,5,6].every(r => h.is('C' + r, '=B' + r + '*(1+$B$11)'))); } },
      { t: 'D2 to D6: the weeks', f: function (s, h) { return ([2,3,4,5,6].every(r => h.is('D' + r, '=B' + r + '*(1+$B$11)/($B$9*$B$10)'))); } },
      { t: 'The totals in row 7', f: function (s, h) { return (h.is('B7', '=SUM(B2:B6)') && h.is('D7', '=SUM(B2:B6)*(1+B11)/(B9*B10)')); } }
    ],
      ask: [
      { q: '104 hours sound like two and a half weeks. How long does it take?', options: [['Almost eleven weeks', 'Two days a week with six good hours: that is 12 hours a week.'], ['Six weeks', 'You have forgotten the extra or the second day.'], ['Two and a half weeks', 'That would be 40 hours a week without a break.']], answer: 0 }
    ],
      hint: 'C2: <code>=B2*(1+$B$11)</code>. D2: <code>=C2/($B$9*$B$10)</code>.',
      solution: `C2: =B2*(1+$B$11)
fill C2 to C3:C6
D2: =C2/($B$9*$B$10)
fill D2 to D3:D6
B7: =SUM(B2:B6)
C7: =SUM(C2:C6)
D7: =SUM(D2:D6)`
    }
  ],
  quiz: [
    { q: 'What is the greatest weakness of an estimate from the bottom?', options: ['It takes too long', 'What isn\'t on the list isn\'t in the sum', 'The errors add up, always', 'Only experts can do it'], answer: 1, explain: 'So always compare it with an estimate from the top.' },
    { q: 'Mina needs 6 days of work and has 2 days a week. What is the duration?', options: ['6 days', '2 weeks', '3 weeks', '12 days'], answer: 2, explain: 'Work is what there is to do. Duration is what the calendar shows.' },
    { q: 'Who should estimate a work package?', options: ['The project manager', 'The sponsor', 'The person who will do the work', 'An outsider, because they are neutral'], answer: 2, explain: 'They know most about it, and it becomes their number.' }
  ],
  project:
  {
    id: 'from-the-bottom-p',
    title: 'Estimate from the bottom',
    instructions: `<p>Take your WBS for the festival (Lesson 5.4), or a small project of your own. Choose five work packages.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Work in hours for each', placeholder: '...', rows: 4 }, { label: '2. Go through the list "What is always missing". What do you add?', placeholder: '...', rows: 4 }, { label: '3. Who does it, and how many days a week do they have?', placeholder: '...', rows: 4 }, { label: '4. Duration on the calendar', placeholder: '...', rows: 4 }, { label: '5. Compare with an estimate from the top. What do you make of the difference?', placeholder: '...', rows: 4 }],
    checklist: ['Work and duration are kept apart', 'At least three forgotten things are in there now', 'Nobody works 8 hours a day on one thing', 'I compared it with a similar case'],
    model: `<p><b>Poster and website:</b> 14 hours. <b>Six workshops with leaders:</b> 18 hours of phone calls. <b>Rota for volunteers:</b> 8 hours. <b>Permission:</b> 5 hours of forms. <b>Site plan:</b> 6 hours.</p>
<p><b>Added:</b> waiting for the town (3 weeks), two workshop leaders who cancel (6 hours), corrections to the poster (3 hours), a meeting every week (8 hours).</p>
<p><b>Who:</b> me, one and a half days a week, so about 9 good hours.</p>
<p><b>Duration:</b> 68 hours, that's 7.5 weeks, plus the waiting for the town at the same time. So 8 to 10 weeks.</p>
<p><b>From the top:</b> Ida's last festival took 12 weeks. That's a warning. I ask her what I have forgotten.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
