window.LESSONS.push({
  id: 'from-the-top',
  title: 'From the top',
  summary: 'Comparing with similar projects, and using cost per unit.',
  sections: [
    {
      heading: 'Somebody has done it before',
      html: `
<p>The quickest honest estimate comes from the past: <b>How long did something similar take, and what did it cost?</b> This is called an <b>analogous</b> or top-down estimate. The shop on Station Road was rebuilt in 2024: 16 weeks, $118,000. The café is about half as large, but has a kitchen. So roughly 12 to 15 weeks?</p>
<p>It takes ten minutes and is often better than a careful list of all the tasks, because the past already contains the wrong screws and the flu.</p>
<p>But compare honestly. What was different then? Prices have risen. The ground was a different one. And don't pick only the project that went best.</p>
`
    },
    {
      heading: 'Cost per unit',
      html: `
<p>If you have several examples, you can calculate with a unit: cost per square metre, days per screen, minutes per parcel. That is a <b>parametric</b> estimate.</p>
<p>Three cafés of similar size cost $1,650, $1,900 and $2,150 per square metre. Ours has 46 square metres. So: 46 × 1,650 = $75,900 up to 46 × 2,150 = $98,900.</p>
<p>It works if the unit really drives the cost. Painting: yes, twice the wall is twice the paint. Kitchens: hardly. A kitchen for 30 guests costs almost as much as one for 45.</p>
`
    },
    {
      heading: 'Reference class',
      html: `
<p>A trick that even experts use for very large projects: Before you think about your own case, ask <b>"How did the others end?"</b> If eight of ten similar projects cost 20% to 40% more than planned, then plan for 30% more, even if you know exactly why <i>yours</i> will be different. The other eight knew that too.</p>
`,
      tip: 'Keep a small table of finished projects: what was planned, what it really was, and why. After two years it\'s worth more than any estimating tool.'
    }
  ],
  exercises: [
    {
      id: 'from-the-top-1',
      title: 'The café per square metre',
      instructions: `<p>Three cafés, with the year in which they were built. Prices have risen by 4% a year since then. Bring them all to 2027, work out the price per square metre, and then the range for ours (46 m²).</p>`,
      kind: 'sheet',
      sheet: `Café | Year | Cost | Size in m² | Cost in 2027 | Per m² in 2027
Oakford Gardens | 2023 | 88000 | 55 | . | .
River Nursery | 2025 | 62000 | 38 | . | .
Hill Farm Shop | 2024 | 104000 | 50 | . | .
.
Price increase per year | 4%
Our size in m² | 46
.
Lowest estimate
Middle estimate
Highest estimate
!format C2:C4 $#,##0
!format E2:F4 $#,##0
!format B6 0%
!format B9:B11 $#,##0
!width A 210
!width E 130
!width F 140
!input E2:F4
!input B9:B11`,
      goals: [
      { t: 'Column E: the cost in 2027 (cost times 1.04 to the power of the years since then)', f: function (s, h) { return ([2,3,4].every(r => h.is('E' + r, '=C' + r + '*(1+$B$6)^(2027-B' + r + ')'))); } },
      { t: 'Column F: per square metre', f: function (s, h) { return ([2,3,4].every(r => h.is('F' + r, '=C' + r + '*(1+$B$6)^(2027-B' + r + ')/D' + r))); } },
      { t: 'B9 to B11: lowest, middle (average) and highest price per m², times our size', f: function (s, h) { return (h.is('B9', '=MIN(F2:F4)*B7') && h.is('B10', '=AVERAGE(F2:F4)*B7') && h.is('B11', '=MAX(F2:F4)*B7')); } }
    ],
      ask: [
      { q: 'Hill Farm Shop is much dearer than the others. What do you do with it?', options: [['Take only this one, to be safe', 'Then you would be planning for the worst case only.'], ['Leave it out, it spoils the average', 'Then you throw away exactly the example that warns you.'], ['Find out why. If the reason applies to us as well, it counts more than the others', 'They had to renew the water pipe in the garden. We don\'t know yet whether ours is large enough!']], answer: 2 }
    ],
      hint: 'E2: <code>=C2*(1+$B$6)^(2027-B2)</code>. F2: <code>=E2/D2</code>. B9: <code>=MIN(F2:F4)*B7</code>.',
      solution: `E2: =C2*(1+$B$6)^(2027-B2)
fill E2 to E3:E4
F2: =E2/D2
fill F2 to F3:F4
B9: =MIN(F2:F4)*B7
B10: =AVERAGE(F2:F4)*B7
B11: =MAX(F2:F4)*B7`
    },
    {
      id: 'from-the-top-2',
      title: 'Does the unit work?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes, twice as much is about twice the cost', 'No, be careful'],
      items: [
      { text: 'Painting walls, per square metre', bucket: 'Yes, twice as much is about twice the cost', why: '' },
      { text: 'Translating texts, per word', bucket: 'Yes, twice as much is about twice the cost', why: '' },
      { text: 'Sticking labels on pots, per pot', bucket: 'Yes, twice as much is about twice the cost', why: '' },
      { text: 'Kitchen, per guest', bucket: 'No, be careful', why: '' },
      { text: 'Developing an app, per screen', bucket: 'No, be careful', why: '' },
      { text: 'A concert, per visitor', bucket: 'No, be careful', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What is an analogous estimate?', options: ['An estimate without numbers', 'You compare with a similar project from the past', 'You add up all the tasks', 'You ask three people'], answer: 1, explain: 'Quick and often surprisingly good, if the comparison is honest.' },
    { q: 'When does cost per unit fail?', options: ['When there are many units', 'When the unit isn\'t what drives the cost', 'When the numbers are old, always', 'When the project is small'], answer: 1, explain: 'Old numbers can be brought up to date. A wrong unit can\'t.' },
    { q: 'Eight of ten similar projects cost about 30% more than planned. You have a good reason why yours won\'t. What do you do?', options: ['Trust your reason', 'Plan for 30% more anyway', 'Look for other examples', 'Cancel the project'], answer: 1, explain: 'The other eight had good reasons too.' }
  ],
  project:
  {
    id: 'from-the-top-p',
    title: 'Look at the others first',
    instructions: `<p>You want to organise a workshop day with 40 people. Or choose something that you will really do soon.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Two or three similar cases that you know or can ask about', placeholder: '...', rows: 4 }, { label: '2. How long did they take, what did they cost, how did they end?', placeholder: '...', rows: 4 }, { label: '3. What is different in yours? In both directions', placeholder: '...', rows: 4 }, { label: '4. Your range', placeholder: '...', rows: 4 }],
    checklist: ['I also looked at a case that didn\'t go well', 'I asked how it really was, not how it was planned', 'My range contains the bad case'],
    model: `<p><b>Similar cases:</b> Ida's herb workshop (25 people, $900, six weeks of preparation). The anniversary party (120 people, $4,800). A workshop day of the gardening club (45 people), which was cancelled at short notice because only 9 people had registered.</p>
<p><b>Different here:</b> We need a room, Ida had the greenhouse. But we already have the list of participants from last time.</p>
<p><b>Per person:</b> $36 to $40.</p>
<p><b>Range:</b> $1,400 to $2,200, seven to ten weeks. And a date three weeks before, on which we decide whether enough people come.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
