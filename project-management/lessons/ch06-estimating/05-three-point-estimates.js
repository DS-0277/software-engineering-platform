window.LESSONS.push({
  id: 'three-point-estimates',
  title: 'Three-point estimates',
  summary: 'Best, likely and worst case, and one number that takes all three into account.',
  sections: [
    {
      heading: 'Three questions instead of one',
      html: `
<p>"How long does the counter take?" gives you one number. Ask three questions instead, and you get a picture:</p>
<ul><li><b>O, optimistic:</b> if everything goes well? <i>3 days.</i></li><li><b>M, most likely:</b> if it goes as usual? <i>5 days.</i></li><li><b>P, pessimistic:</b> if things go wrong? <i>13 days.</i></li></ul>
<p>Look at the shape: there are 2 days between good and usual, but 8 days between usual and bad. This is typical. Work can hardly be much faster, but it can be very much slower. So the average is <b>not</b> the most likely value. It is higher.</p>
`
    },
    {
      heading: 'The formula',
      html: `
<p>From the three numbers, you get the expected value. The PERT formula counts the likely case four times:</p>
<p><b>E = (O + 4 × M + P) / 6</b> = (3 + 20 + 13) / 6 = <b>6 days</b></p>
<p>And the spread, the <i>standard deviation</i>:</p>
<p><b>SD = (P − O) / 6</b> = (13 − 3) / 6 = <b>1.7 days</b></p>
<p>Whoever writes "5 days" for the counter plans one day too short. For a single task that doesn't matter. For forty tasks, it's how a project gets six weeks late without anybody making a mistake.</p>
<p>There is also a simpler version, the <i>triangle</i>: (O + M + P) / 3. It takes the bad case more seriously. Here it gives 7 days.</p>
`
    },
    {
      heading: 'Several tasks together',
      html: `
<p>You may add up the expected values. You may <b>not</b> simply add up the spreads: it's unlikely that everything goes wrong at once. Square them, add them up, and take the root. For three tasks with SD 1.7, 2 and 1: √(2.9 + 4 + 1) = 2.8, not 4.7.</p>
<p>With E = 20 days and SD = 2.8, about 84 of 100 projects are finished after E + 1 × SD = 23 days, and about 98 of 100 after E + 2 × SD = 26 days. That is a rule of thumb for tasks that come one after another. In Lesson 8.2 you simulate it, and then parallel paths are right as well.</p>
`,
      tip: 'Ask for the worst case first. Whoever has said "5 days" beforehand will only move from there to "well, maybe 6".'
    }
  ],
  exercises: [
    {
      id: 'three-point-estimates-1',
      title: 'Three points for the counter',
      instructions: `<p>Four tasks one after the other. Work out the expected value and the spread of each, and then of all together.</p>`,
      kind: 'sheet',
      sheet: `Task | O | M | P | Expected | SD | SD squared
Counter, frame | 3 | 5 | 13 | . | . | .
Counter, top | 2 | 3 | 7 | . | . | .
Connect water | 1 | 2 | 9 | . | . | .
Paint | 2 | 3 | 4 | . | . | .
Together
.
84 of 100 are ready after
98 of 100 are ready after
!format E2:G6 0.00
!format B8:B9 0.0
!width A 220
!width G 110
!input E2:G6
!input B8:B9`,
      goals: [
      { t: 'Column E: (O + 4M + P) / 6', f: function (s, h) { return ([2,3,4,5].every(r => h.is('E' + r, '=(B' + r + '+4*C' + r + '+D' + r + ')/6'))); } },
      { t: 'Column F: (P - O) / 6, and column G: its square', f: function (s, h) { return ([2,3,4,5].every(r => h.is('F' + r, '=(D' + r + '-B' + r + ')/6') && h.is('G' + r, '=((D' + r + '-B' + r + ')/6)^2'))); } },
      { t: 'Row 6: the sum of E, the sum of G, and in F6 the root of G6', f: function (s, h) { return (h.is('E6', '=SUM(E2:E5)') && h.is('G6', '=SUM(G2:G5)') && h.is('F6', '=SQRT(SUM(G2:G5))')); } },
      { t: 'B8 and B9: expected value plus one and plus two times the spread', f: function (s, h) { return (h.is('B8', '=E6+F6') && h.is('B9', '=E6+2*F6')); } }
    ],
      ask: [
      { q: 'If everybody had simply named the likely value, what would be in the plan?', options: [['15.8 days', 'That is the expected value, with the bad cases in it.'], ['18.2 days', 'That is what you can promise with good confidence.'], ['13 days, almost three days too few', '5 + 3 + 2 + 3. The expected value is 15.8 days.']], answer: 2 }
    ],
      hint: 'E2: <code>=(B2+4*C2+D2)/6</code>, F2: <code>=(D2-B2)/6</code>, G2: <code>=F2^2</code>, F6: <code>=SQRT(G6)</code>.',
      solution: `E2: =(B2+4*C2+D2)/6
F2: =(D2-B2)/6
G2: =F2^2
fill E2:G2 to E3:G5
E6: =SUM(E2:E5)
G6: =SUM(G2:G5)
F6: =SQRT(G6)
B8: =E6+F6
B9: =E6+2*F6`
    },
    {
      id: 'three-point-estimates-2',
      title: 'Which worst case?',
      instructions: `<p>You ask Tom for the pessimistic value for the roof. He says: "Well, if a plane crashes on it, never." What do you ask for?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"So let\'s say 10% more than usual."', why: 'That is just the usual case with a hat on.' },
      { text: '"Then we\'ll leave it out."', why: 'You\'d be leaving out what you wanted to know.' },
      { text: 'For the plane as well. A worst case is a worst case.', why: 'Then every pessimistic value would be endless.' },
      { text: '"How long did it take in the worst one of your last twenty roofs?"', why: 'A bad case that really happens, about once in twenty times. Such things as planes belong to insurance.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'O = 2, M = 4, P = 12. What is the PERT value?', options: ['4', '5', '6', '18'], answer: 1, explain: '(2 + 16 + 12) / 6 = 5.' },
    { q: 'Why is the expected value usually higher than the most likely one?', options: ['Because of a mistake in the formula', 'Because work can get a lot slower, but only a little faster', 'Because people are lazy', 'Because the worst case always happens'], answer: 1, explain: 'The long tail on the right pulls the average up.' },
    { q: 'Three tasks have the spreads 3, 4 and 0. How large is the spread together?', options: ['7', '5', '3.5', '12'], answer: 1, explain: '√(9 + 16) = 5. It\'s unlikely that everything goes wrong at once.' }
  ],
  project:
  {
    id: 'three-point-estimates-p',
    title: 'Three points for your week',
    instructions: `<p>Take five things that you have to do this week, one after the other.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. O, M and P for each', placeholder: '...', rows: 4 }, { label: '2. Expected value of each, and the sum', placeholder: '...', rows: 4 }, { label: '3. The sum of the likely values. How large is the difference?', placeholder: '...', rows: 4 }, { label: '4. Which task has the widest spread, and what could you do about it today?', placeholder: '...', rows: 4 }],
    checklist: ['I asked for the bad case first', 'My P really happens, about once in twenty times', 'I worked out the expected values', 'I know which task to look at first'],
    model: `<p><b>Report:</b> 2 / 4 / 12 hours, E = 5. <b>Shopping:</b> 1 / 1 / 2, E = 1.2. <b>Visit to the office:</b> 1 / 2 / 6, E = 2.5. <b>Repair the lamp:</b> 0.5 / 1 / 5, E = 1.6. <b>Call grandma:</b> 0.5 / 1 / 2, E = 1.1.</p>
<p><b>Sum:</b> 11.4 hours. Sum of the likely values: 9 hours. I'd be missing two and a half hours.</p>
<p><b>Widest:</b> the report, because I'm waiting for figures from Tess. Today I ask her for them, and then the 12 turns into about 6.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
