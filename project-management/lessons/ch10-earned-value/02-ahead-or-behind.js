window.LESSONS.push({
  id: 'ahead-or-behind',
  title: 'Ahead or behind?',
  summary: 'Variances and indexes.',
  sections: [
    {
      heading: 'Two subtractions',
      html: `
<p>As soon as you've got the three numbers, two subtractions say everything important. <b>EV always comes first.</b></p>
<ul><li><b>Schedule variance: SV = EV − PV.</b> More work finished than planned is positive.</li><li><b>Cost variance: CV = EV − AC.</b> Work worth more than it cost is positive.</li></ul>
<p>The café on 1 April: PV 52,000, EV 44,000, AC 46,500.</p>
<p>SV = 44,000 − 52,000 = <b>−8,000</b>. We're behind by work worth $8,000. CV = 44,000 − 46,500 = <b>−2,500</b>. The finished work has cost $2,500 too much.</p>
<p><b>Negative is bad</b>, both times.</p>
`
    },
    {
      heading: 'Two divisions',
      html: `
<p>−$8,000: is that a lot? For the café, yes. For an airport, no. That's why we divide as well:</p>
<ul><li><b>SPI = EV / PV</b> = 44 / 52 = <b>0.85</b>. For each day planned, we do 0.85 days of work.</li><li><b>CPI = EV / AC</b> = 44 / 46.5 = <b>0.95</b>. For each dollar we get work worth 95 cents.</li></ul>
<p><b>Below 1 is bad, above 1 is good.</b> That's how you compare projects of different sizes.</p>
`
    },
    {
      heading: 'What the numbers don\'t say',
      html: `
<p><b>SPI doesn't look at the critical path.</b> Perhaps you've painted walls that had time, and the oven that everything is waiting for hasn't come. The SPI is then 1.05, and the opening is lost. So always look at the plan as well.</p>
<p><b>CPI of 1.3 can be bad news too.</b> Either somebody estimated far too high, or something hasn't been billed yet, or quality is missing. Ask.</p>
<p>And <b>why</b> something is late isn't in any number. You find that out on the site.</p>
`,
      tip: 'Show the CPI of the last six weeks as a line. One value of 0.95 is weather. 0.99, 0.97, 0.95, 0.92 is a trend, and trends don\'t turn round by themselves.'
    }
  ],
  exercises: [
    {
      id: 'ahead-or-behind-1',
      title: 'Two subtractions, two divisions',
      instructions: `<p>Three projects of Fern & Field. Work out all four values.</p>`,
      kind: 'sheet',
      sheet: `Project | PV | EV | AC | SV | CV | SPI | CPI
Café | 52000 | 44000 | 46500 | . | . | . | .
Ordering app | 4000 | 4400 | 4300 | . | . | . | .
New storeroom | 15000 | 15600 | 19500 | . | . | . | .
!format B2:F4 $#,##0;-$#,##0
!format G2:H4 0.00
!width A 160
!input E2:H4`,
      goals: [
      { t: 'SV and CV: EV always comes first', f: function (s, h) { return ([2,3,4].every(r => h.is('E' + r, '=C' + r + '-B' + r) && h.is('F' + r, '=C' + r + '-D' + r))); } },
      { t: 'SPI and CPI: EV always on top', f: function (s, h) { return ([2,3,4].every(r => h.is('G' + r, '=C' + r + '/B' + r) && h.is('H' + r, '=C' + r + '/D' + r))); } }
    ],
      ask: [
      { q: 'Which project would you look at first?', options: [['The app, it\'s ahead of the plan', 'There everything is fine.'], ['The storeroom: it\'s on time, but gets only 80 cents of work for each dollar', 'On time isn\'t enough. That\'s the project in which money is running away.'], ['The café, because it is the largest', 'It needs attention too. But look at the CPI.']], answer: 1 }
    ],
      hint: 'E2 <code>=C2-B2</code>, F2 <code>=C2-D2</code>, G2 <code>=C2/B2</code>, H2 <code>=C2/D2</code>, then fill down.',
      solution: `E2: =C2-B2
F2: =C2-D2
G2: =C2/B2
H2: =C2/D2
fill E2:H2 to E3:H4`
    },
    {
      id: 'ahead-or-behind-2',
      title: 'What does the value tell you?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Bad'],
      items: [
      { text: 'CPI 1.02', bucket: 'Good', why: '' },
      { text: 'SV +$400', bucket: 'Good', why: '' },
      { text: 'SPI 1.00', bucket: 'Good', why: '' },
      { text: 'CPI 0.88', bucket: 'Bad', why: '' },
      { text: 'CV −$1,900', bucket: 'Bad', why: '' },
      { text: 'SPI 0.7', bucket: 'Bad', why: '' }
    ]
    },
    {
      id: 'ahead-or-behind-3',
      title: 'SPI 1.05, and nobody can open',
      instructions: `<p>The report shows SPI 1.05. Tom says: "But the oven is two weeks late, and without it nothing works." Who's right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The report.', why: 'Numbers don\'t lie, but they sometimes answer another question.' },
      { text: 'Tom, the report is wrong.', why: 'It\'s calculated correctly.' },
      { text: 'Both: we\'ve done more work than planned, only not the work that\'s critical.', why: 'The SPI counts dollars, not dependencies. Look at the critical path as well.' },
      { text: 'Neither.', why: 'Read both sentences again.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'EV = 60, PV = 75, AC = 50. What\'s going on?', options: ['Late and too dear', 'Late, but cheaper than planned', 'Early and cheap', 'Early, but too dear'], answer: 1, explain: 'SPI 0.8, CPI 1.2.' },
    { q: 'CPI = 0.9. What does it mean?', options: ['90% of the work is done', 'We are 10% late', 'For each dollar spent, we get work worth 90 cents', '10% of the budget is left'], answer: 2, explain: 'Below 1 means: more expensive than planned.' },
    { q: 'The SPI is 1.1. Can the project still finish late?', options: ['No', 'Yes, if the work that is ahead isn\'t on the critical path', 'Only if the CPI is below 1', 'Only at the end'], answer: 1, explain: 'The SPI doesn\'t know what depends on what.' }
  ],
  project:
  {
    id: 'ahead-or-behind-p',
    title: 'Your traffic light',
    instructions: `<p>Write rules for a small traffic light for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. From which CPI is it green, yellow, red?', placeholder: '...', rows: 4 }, { label: '2. From which SPI?', placeholder: '...', rows: 4 }, { label: '3. What do you check besides that, so that no critical delay is hidden?', placeholder: '...', rows: 4 }, { label: '4. What happens at yellow, what at red? Who does what?', placeholder: '...', rows: 4 }],
    checklist: ['The limits stand there before the first report', 'Each colour has an action', 'The critical path is checked separately'],
    model: `<p><b>Cost:</b> green from 0.97, yellow 0.90 to 0.97, red below that. <b>Time:</b> green from 0.95, yellow 0.85 to 0.95, red below.</p>
<p><b>Besides:</b> the float of the critical path. If less than three days are left, it's red, no matter what the SPI says.</p>
<p><b>Yellow:</b> I look for the reason and report it in the weekly note. <b>Red:</b> a talk with Rosa within two days, with two options.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
