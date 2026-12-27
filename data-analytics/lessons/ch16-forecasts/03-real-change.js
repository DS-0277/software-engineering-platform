window.LESSONS.push({
  id: 'real-change',
  title: 'A real change or a wobble?',
  summary: 'Control charts and alert limits.',
  sections: [
    {
      heading: 'The daily question',
      html: `
<p>Every morning a number is a little higher or lower. Whoever asks for a reason each time will always get one, and most of them are made up. What is needed is a rule for <b>when to look at all</b>.</p>
<p>The <b>control chart</b> (Walter Shewhart, 1920s, for factory machines) is the simplest one:</p>
<ol><li>Take a quiet period: 20 to 30 points in which nothing special happened.</li><li>Calculate its average and its standard deviation.</li><li>Draw the band: average ± 2 or ± 3 standard deviations.</li><li>A point outside is a reason to look. A point inside isn't.</li></ol>
`
    },
    {
      heading: 'Two kinds of alarms',
      html: `
<ul><li>A <b>narrow</b> band (± 1) rings all the time. After three weeks, nobody listens.</li><li>A <b>wide</b> band (± 3) only rings in a disaster. Small, lasting changes slip through.</li></ul>
<p>For slow changes there is a second rule: <b>several points in a row on the same side</b>. Eight in a row below the average is as unlikely as eight heads in a row: 1 in 256. No single point has to be outside for this.</p>
`
    },
    {
      heading: 'With season, only like this',
      html: `
<p>Sales with a season don't fit into a straight band: in January, every week would be an alarm. So watch something without a season:</p>
<ul><li>the ratio to the same week of last year</li><li>seasonally adjusted values</li><li>rates such as conversion or returns</li></ul>
<p>At Station Road the weekly sales in March looked quite normal, about as in winter. Only the comparison with last spring shows that the spring is missing.</p>
`,
      tip: 'Write below each alarm limit who gets the message and what this person then does. An alarm without a next step is noise.'
    }
  ],
  exercises: [
    {
      id: 'real-change-1',
      title: 'Build the band',
      instructions: `<p>Returns per 100 parcels for 20 weeks. The first 12 weeks were quiet.</p>
<ol><li><code>E2</code>: average, <code>E3</code>: standard deviation (<code>STDEV.S</code>), only of weeks 1 to 12.</li><li><code>E4</code>, <code>E5</code>: lower and upper limit with ± 2 standard deviations. The lower one not below 0 (<code>MAX</code>).</li><li><code>C2:C21</code>: <code>"alarm"</code> if the week lies above the upper limit, otherwise <code>""</code>.</li><li><code>E6</code>: the number of the first week with an alarm.</li></ol>`,
      kind: 'sheet',
      sheet: `Week | Returns | Alarm? | | Value
1 | 3.1
2 | 2.6
3 | 3.4
4 | 2.9
5 | 3.8
6 | 2.4
7 | 3.0
8 | 3.3
9 | 2.7
10 | 3.5
11 | 2.8
12 | 3.1
13 | 3.6
14 | 2.9
15 | 4.6
16 | 4.1
17 | 4.9
18 | 3.8
19 | 4.4
20 | 4.7
!cell D2 Average
!cell D3 Standard deviation
!cell D4 Lower limit
!cell D5 Upper limit
!cell D6 First alarm in week
!format E2:E5 0.00
!width D 180
!input C2:C21
!input E2:E6`,
      goals: [
      { t: 'Average and standard deviation of the quiet weeks', f: function (s, h) { return (h.is('E2', '=AVERAGE(B2:B13)') && h.is('E3', '=STDEV.S(B2:B13)')); } },
      { t: 'The limits', f: function (s, h) { return (h.is('E4', '=MAX(0,AVERAGE(B2:B13)-2*STDEV.S(B2:B13))') && h.is('E5', '=AVERAGE(B2:B13)+2*STDEV.S(B2:B13)')); } },
      { t: 'The alarms, by formula', f: function (s, h) { return (h.vals('C2:C21').map((v) => v === 'alarm' ? 1 : 0).join('') === '00000000000000111011' && h.f('C2')[0] === '='); } },
      { t: 'The first week', f: function (s, h) { return (h.is('E6', 15)); } }
    ],
      ask: [
      { q: 'Week 18 is inside the band. Is everything fine again?', options: [['No: five of six weeks are above the limit, and all six above the average. The level has moved', 'The pattern counts, not the single point.'], ['Week 18 is a typing error', 'It is an ordinary wobble on the new level.'], ['Yes, the alarm is over', 'Look at the weeks around it.']], answer: 0 }
    ],
      hint: '<code>=IF(B2&gt;$E$5, "alarm", "")</code> and <code>=XLOOKUP("alarm", C2:C21, A2:A21)</code>',
      solution: `E2: =AVERAGE(B2:B13)
E3: =STDEV.S(B2:B13)
E4: =MAX(0,E2-2*E3)
E5: =E2+2*E3
C2: =IF(B2>$E$5,"alarm","")
fill C2 to C3:C21
E6: =XLOOKUP("alarm",C2:C21,A2:A21)`
    },
    {
      id: 'real-change-2',
      title: '100 alarms',
      instructions: `<p>A dashboard watches 100 metrics, each with a band of ± 2 standard deviations. How many alarms do you expect on a completely ordinary day?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'About 5', why: 'About 5% of ordinary values lie outside ± 2. With 100 metrics, this happens every day.' },
      { text: 'About 50', why: 'That would be a band of ± 0.7.' },
      { text: 'Exactly 2', why: 'The 2 is the width, not the number.' },
      { text: 'None', why: 'Each one has a small chance of its own.' }
    ],
      answer: 0,
      explain: 'With many metrics: wider bands, or an alarm only for two days in a row.'
    }
  ],
  quiz: [
    { q: 'What does the band of a control chart show?', options: ['The target', 'How far the numbers usually swing if nothing special happens', 'The best and the worst value', 'The forecast'], answer: 1, explain: 'It comes from a quiet period.' },
    { q: 'Nine weeks in a row slightly below average, none outside the band. What is this?', options: ['Nothing', 'Probably a real, small change', 'Chance, certainly', 'A mistake in the band'], answer: 1, explain: '1 in 512 by pure chance.' },
    { q: 'Why does a normal band not work for the sales of a garden shop?', options: ['Too few values', 'The season alone would ring it every spring and every winter', 'Sales can\'t be measured', 'It does work'], answer: 1, explain: 'Take the ratio to last year or adjusted values.' }
  ],
  project:
  {
    id: 'real-change-p',
    title: 'An alarm that somebody hears',
    instructions: `<p>Omar wants to be warned if online deliveries get slower. Write the rule.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is measured, and per what?', placeholder: '...', rows: 4 }, { label: 'The quiet period and the band', placeholder: '...', rows: 4 }, { label: 'When does it ring?', placeholder: '...', rows: 4 }, { label: 'Who gets it, and what does this person do?', placeholder: '...', rows: 4 }],
    checklist: ['The measure has no season, or it was taken out', 'There is a rule for a single point and one for a slow change', 'One person is named, with a first step', 'It says when the band is calculated again'],
    model: `<p><b>Measure.</b> Share of online orders that take 5 days or more, per week.</p>
<p><b>Band.</b> Average and standard deviation of January to April 2026. Limit: average + 2 standard deviations.</p>
<p><b>It rings</b> if a week lies above the limit, or if six weeks in a row are above the average.</p>
<p><b>Who and what.</b> Omar gets a mail on Monday at 9. First step: look at the list of late parcels by depot and carrier. If it is one carrier, call there on the same day.</p>
<p><b>New band</b> after every known change (new carrier, new promise), otherwise once a year in January.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
