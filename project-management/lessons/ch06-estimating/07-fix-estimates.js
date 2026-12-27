window.LESSONS.push({
  id: 'fix-estimates',
  title: 'Fix-it set: estimates',
  summary: 'Five estimates from other projects that won\'t hold. Find out why.',
  sections: [
    {
      heading: 'Five numbers that look solid',
      html: `
<p>Each ticket shows an estimate that somebody has already passed on. Find the mistake, and repair it with the spreadsheet or the planner.</p>
<p>Before that, a warm-up: seven sentences from meetings. Which one is an honest estimate?</p>
`,
      tip: 'The most common mistake isn\'t a wrong number. It\'s a missing line.'
    }
  ],
  exercises: [
    {
      id: 'fix-estimates-1',
      title: 'Ticket 1: The move',
      instructions: `<p>Omar's estimate for moving 640 boxes. "Two people, 5 minutes a box, so 27 hours." Then he divided by 8 hours. Correct it: only <b>6 good hours</b> a day, and the boxes also have to be <b>unpacked</b> (3 minutes each).</p>`,
      kind: 'sheet',
      sheet: `What | Value
Boxes | 640
Minutes per box, packing and carrying | 5
Minutes per box, unpacking | 0
People | 2
Good hours per day | 8
.
Hours in total | =B2*(B3+B4)/60
Working days | =B8/(B5*B6)
!format B8:B9 0.0
!width A 290
!input B4
!input B6`,
      goals: [
      { t: 'Unpacking is in there', f: function (s, h) { return (h.v('B4') === 3); } },
      { t: 'Six good hours a day', f: function (s, h) { return (h.v('B6') === 6); } }
    ],
      ask: [
      { q: 'What does the plan say now?', options: [['3.3 days, as before', 'Look at B9.'], ['7.1 days, more than twice as long as before', 'Nobody made a mistake in the calculation. Two assumptions were wrong.'], ['5.3 days', 'One of the two changes is still missing.']], answer: 1 }
    ],
      solution: `B4: 3
B6: 6`
    },
    {
      id: 'fix-estimates-2',
      title: 'Ticket 2: The average of the best',
      instructions: `<p>Somebody estimated the new website from three earlier ones, but took only the two that went well. Take <b>all three</b>, and <b>what it really was</b>, not what was planned.</p>`,
      kind: 'sheet',
      sheet: `Website | Planned | Really | Pages
Shop 2022 | 20 | 24 | 12
Festival 2024 | 15 | 21 | 7
Plant guide 2025 | 30 | 66 | 22
.
Pages of the new website | 15
Days per page | =AVERAGE(B2/D2,B3/D3)
Estimate in days | =B6*B7
!format B7 0.00
!format B8 0.0
!width A 230
!input B7`,
      goals: [
      { t: 'B7: the average of the days per page of all three, with the real days', f: function (s, h) { return (h.is('B7', '=AVERAGE(C2/D2,C3/D3,C4/D4)')); } }
    ],
      ask: [
      { q: 'By how much was the first estimate too low?', options: [['It was right', 'It contained only planned numbers, and only two of three.'], ['By about 10%', 'Compare 28.6 days with the new value in B8.'], ['By about a third: 40 days instead of 29', 'The plant guide was left out as "an exception".']], answer: 2 }
    ],
      solution: `B7: =AVERAGE(C2/D2,C3/D3,C4/D4)`
    },
    {
      id: 'fix-estimates-3',
      title: 'Ticket 3: Somebody has forgotten to wait',
      instructions: `<p>The plan for the new floor. In reality it took nine days longer. Concrete has to dry for <b>7 days</b> before tiles can go on it (new task <b>E "Drying"</b> after A), and the tiles have a <b>delivery time of 10 days</b> (new task <b>F "Tiles are delivered"</b>, no predecessor). Both must be finished before B.</p>`,
      kind: 'plan',
      plan: `start 2027-02-01
A | Pour the floor | 2
B | Lay the tiles | 3 | A
C | Joints | 1 | B
D | Clean | 1 | C`,
      can: ['days', 'links', 'add'], show: ['gantt', 'net'],
      goals: [
      { t: 'E "Drying": 7 days, after A', f: function (s, h) { return (h.has('E') && h.t('E').d === 7 && h.links('E') === 'A'); } },
      { t: 'F: 10 days, waits for nothing', f: function (s, h) { return (h.has('F') && h.t('F').d === 10 && h.links('F') === ''); } },
      { t: 'B waits for E and F', f: function (s, h) { return (/E/.test(h.links('B')) && /F/.test(h.links('B'))); } }
    ],
      ask: [
      { q: 'Which one decides the end now?', options: [['The drying: 2 + 7 days', 'That\'s nine days. What takes longer?'], ['The delivery: 10 days', 'Order the tiles a week earlier, and the drying decides. A phone call moves the whole project.'], ['The laying of the tiles', 'It\'s on the critical path too, but it has only three days.']], answer: 1 }
    ],
      hint: '"+ Task" twice. Then write <code>E, F</code> in the column "Waits for" of B.',
      solution: `add E | Drying | 7 | A
add F | Tiles are delivered | 10 |
links B = E, F`
    },
    {
      id: 'fix-estimates-4',
      title: 'Ticket 4: The most likely value',
      instructions: `<p>A plan was built from the likely values only. Add the <b>expected value</b> (PERT) in column E, and compare the sums in row 6.</p>`,
      kind: 'sheet',
      sheet: `Task | O | M | P | Expected
Design | 4 | 5 | 12
Build | 10 | 14 | 36
Test | 3 | 4 | 17
Train | 2 | 2 | 5
Sum | . | =SUM(C2:C5) | . | .
!format E2:E6 0.0
!width E 120
!input E2:E6`,
      goals: [
      { t: 'The expected values', f: function (s, h) { return ([2,3,4,5].every(r => h.is('E' + r, '=(B' + r + '+4*C' + r + '+D' + r + ')/6'))); } },
      { t: 'Their sum in E6', f: function (s, h) { return (h.is('E6', '=SUM(E2:E5)')); } }
    ],
      ask: [
      { q: 'How many days are missing in the old plan?', options: [['None', 'Compare C6 and E6.'], ['About 6.5 days, although nobody estimated wrongly', '25 days against 31.5.'], ['40 days', 'That would be the case if everything went as badly as possible.']], answer: 1 }
    ],
      solution: `E2: =(B2+4*C2+D2)/6
fill E2 to E3:E5
E6: =SUM(E2:E5)`
    },
    {
      id: 'fix-estimates-5',
      title: 'Ticket 5: The promise in the subject line',
      instructions: `<p>Somebody has sent this to the sponsor: <i>"The app will be ready on 1 June."</i> It was an estimate, two months before anybody knew how the till system works. Rewrite it.</p>`,
      kind: 'doc',
      title: 'Message to Rosa',
facts: '<b>What you know</b><ul><li>Mina expects <b>6 to 11 weeks</b> from 29 March on.</li><li>The largest unknown is the connection to the till system.</li><li>Mina tries it out until <b>9 April</b>.</li></ul>',
parts: [{ id: 'range', label: 'When will it be ready?', rows: 2, start: 'The app will be ready on 1 June.', need: [[(t) => /6 to 11|6-11|(may|june).*(to|and).*(june)/i.test(t), 'A range'], [{ not: ['will be ready on 1 June'] }, 'No fixed day']] },
{ id: 'why', label: 'What does it depend on?', rows: 2, need: [[['till'], 'The largest unknown']] },
{ id: 'next', label: 'When will you know more?', rows: 1, need: [[{ all: [['9 april', 'april 9']] }, 'A date']] }],
check: ['Rosa can plan with it', 'It sounds confident, not evasive'],
      solution: `range: The app will be ready in 6 to 11 weeks, so between mid-May and mid-June.
why: It depends mostly on how easily it can be connected to our till system.
next: Mina is trying that out. On 9 April I will give you a narrower range.`
    }
  ],
  quiz: [
    { q: 'In which way were most of the five estimates wrong?', options: ['The calculation was wrong', 'Something was missing or an assumption was too friendly', 'The numbers were invented', 'The tool was unsuitable'], answer: 1, explain: 'So don\'t check the arithmetic first. Check what isn\'t there.' },
    { q: '"The plant guide was an exception, I left it out." What do you say?', options: ['"Good, exceptions distort the average."', '"Exceptions happen again and again. Put it back in."', '"Then leave out the best one as well."', '"Take the median, then it doesn\'t matter."'], answer: 1, explain: 'If one of three is an exception, it\'s not an exception.' },
    { q: 'Tiles take 10 days to arrive, the floor needs 9 days to be ready. What can you do to finish earlier?', options: ['Let the floor dry faster', 'Order the tiles earlier', 'Lay the tiles faster', 'Nothing'], answer: 1, explain: 'The delivery decides the date, so only the delivery helps. Chapter 7 is about exactly this.' }
  ],
  project:
  {
    id: 'fix-estimates-p',
    title: 'Your estimating card',
    instructions: `<p>Write a small card with which you would have caught all five tickets.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Four to six questions for every estimate, yours and those of others', placeholder: '...', rows: 4 }, { label: '2. Two sentences with which you pass on an estimate without making a promise', placeholder: '...', rows: 4 }, { label: '3. Where do you write down planned and real times from now on?', placeholder: '...', rows: 4 }],
    checklist: ['Each question would have caught one of the tickets', 'I can say the two sentences without sounding evasive', 'There is a place for real times, and I have made the first entry'],
    model: `<p><b>Questions:</b> 1. Are unpacking, testing, repairing and clearing up in there? 2. How many good hours a day, on how many days a week? 3. How long did it really take the last three times, including the bad one? 4. What has to wait or dry, and what has a delivery time? 5. Is it the likely value or the expected one? 6. Is it an estimate, a wish or a promise?</p>
<p><b>Sentences:</b> "I expect six to eleven weeks. On 9 April I'll know more." "I can promise you the ordering part for June. For the rest I'd like to wait until the test."</p>
<p><b>Place:</b> a sheet with four columns: what, estimated, real, why different. First entry: this lesson, 40 minutes, was 65, because I tried out everything.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
