window.LESSONS.push({
  id: 'fix-earned-value',
  title: 'Fix-it set: reports',
  summary: 'Five reports with wrong conclusions.',
  sections: [
    {
      heading: 'Five reports on your desk',
      html: `
<p>Each of these reports is neatly calculated, and each of them draws a wrong conclusion or contains one wrong formula. Find it, repair it, and answer the question.</p>
<p>Warm up with a table in which three cells can't be right.</p>
`,
      tip: 'Check strange reports with three questions: Is EV on top everywhere? Where does "% finished" come from? Does the forecast fit the reason?'
    }
  ],
  exercises: [
    {
      id: 'fix-earned-value-1',
      title: 'Ticket 1: Upside down',
      instructions: `<p>"CPI 1.25, we're cheap!" reports the garden team. Somebody has mixed up the fractions. Repair B5 and B6.</p>`,
      kind: 'sheet',
      sheet: `PV | 12000
EV | 9600
AC | 12000
.
CPI | =B3/B2
SPI | =B1/B2
!format B1:B3 $#,##0
!format B5:B6 0.00
!width A 140
!input B5:B6`,
      goals: [
      { t: 'B5: CPI, with EV on top', f: function (s, h) { return (h.is('B5', '=B2/B3')); } },
      { t: 'B6: SPI, with EV on top', f: function (s, h) { return (h.is('B6', '=B2/B1')); } }
    ],
      ask: [
      { q: 'What does the report really say?', options: [['Cheap but late', 'CPI is below 1.'], ['All fine', 'Look at EV: it\'s the smallest of the three.'], ['Late and too dear: 0.80 for both', 'The opposite of the first report, with the same numbers.']], answer: 2 }
    ],
      solution: `B5: =B2/B3
B6: =B2/B1`
    },
    {
      id: 'fix-earned-value-2',
      title: 'Ticket 2: The saved money',
      instructions: `<p>"We've spent $6,000 less than planned, so we'll finish $6,000 cheaper." The team has worked out the forecast as BAC minus the "saving". Put in the right value in B6 (assumption: it goes on like this).</p>`,
      kind: 'sheet',
      sheet: `BAC | 60000
PV | 30000
EV | 22000
AC | 24000
.
Forecast at the end | =B1-(B2-B4)
!format B1:B6 $#,##0
!width A 200
!input B6`,
      goals: [
      { t: 'B6: BAC divided by the CPI', f: function (s, h) { return (h.is('B6', '=B1/(B3/B4)')); } }
    ],
      ask: [
      { q: 'Where did the "saving" come from?', options: [['The team worked cheaply', 'For 24,000 they delivered work worth 22,000.'], ['From work that hasn\'t been done', '8,000 of the planned work is missing. That saves money only until it\'s done after all.'], ['From a discount', 'There\'s nothing about that.']], answer: 1 }
    ],
      solution: `B6: =B1/(B3/B4)`
    },
    {
      id: 'fix-earned-value-3',
      title: 'Ticket 3: Everything 90%',
      instructions: `<p>Somebody has entered EV from the feelings of the team. The agreed rule is 0/100 (column E says whether it has been accepted). Calculate column F by the rule, and the total.</p>`,
      kind: 'sheet',
      sheet: `Task | Budget | "Finished" | EV reported | Accepted? | EV by the rule
Screens | 2000 | 100% | =B2*C2 | yes | .
Plant list | 1500 | 95% | =B3*C3 | no | .
Order list | 2500 | 90% | =B4*C4 | no | .
Messages | 1000 | 90% | =B5*C5 | no | .
Tablet | 500 | 100% | =B6*C6 | yes | .
Total | =SUM(B2:B6) | . | =SUM(D2:D6) | . | .
!format B2:B7 $#,##0
!format C2:C6 0%
!format D2:D7 $#,##0
!format F2:F7 $#,##0
!width A 130
!width D 130
!width F 140
!input F2:F7`,
      goals: [
      { t: 'Column F: the full budget if it\'s accepted, otherwise 0', f: function (s, h) { return ([2,3,4,5,6].every(r => h.is('F' + r, '=IF(E' + r + '="yes",B' + r + ',0)'))); } },
      { t: 'F7: the total', f: function (s, h) { return (h.is('F7', '=SUM(F2:F6)')); } }
    ],
      ask: [
      { q: 'Reported: 94% of the work. By the rule: 33%. Which one is the truth?', options: [['Something in between. But 33% is what\'s <i>certain</i>, and if the tasks are small, the difference disappears by next week', '0/100 is strict on purpose. If that disturbs you, cut the tasks smaller.'], ['33%, exactly', 'The other three are certainly not at zero.'], ['94%', 'Then nothing much could go wrong any more. Three acceptances say otherwise.']], answer: 0 }
    ],
      solution: `F2: =IF(E2="yes",B2,0)
fill F2 to F3:F6
F7: =SUM(F2:F6)`
    },
    {
      id: 'fix-earned-value-4',
      title: 'Ticket 4: The healthy patient',
      instructions: `<p>Week 11 of 10. The report says "SPI 0.97, almost on time". Work out ES (B6), SPI(t) (B7) and the forecast (B8). In the plan, 97% are reached in week 9.5.</p>`,
      kind: 'sheet',
      sheet: `Planned weeks | 10
Today: week | 11
EV | 97%
PV | 100%
.
ES: in which week should 97% have been reached?
SPI(t)
Forecast in weeks
!format B3:B4 0%
!format B7 0.00
!format B8 0.0
!width A 360
!input B6:B8`,
      goals: [
      { t: 'B6 is taken from the plan', f: function (s, h) { return (h.v('B6') === 9.5); } },
      { t: 'B7 and B8 are calculated from it', f: function (s, h) { return (h.is('B7', '=B6/B2') && h.is('B8', '=B1/(B6/B2)')); } }
    ],
      ask: [
      { q: 'So how late is it?', options: [['3%', 'That\'s the difference in dollars.'], ['About one and a half weeks', 'And it isn\'t finished yet. The last 3% are often the slowest.'], ['On time', 'The calendar says week 11 of 10.']], answer: 1 }
    ],
      solution: `B6: 9.5
B7: =B6/B2
B8: =B1/B7`
    },
    {
      id: 'fix-earned-value-5',
      title: 'Ticket 5: The wrong assumption',
      instructions: `<p>The forecast says $75,000 (BAC / CPI). The extra cost came from <b>one</b> storm that knocked over the scaffold: $3,000. The insurance has already repaired the fence. Put in the forecast that fits, and the TCPI for the old budget.</p>`,
      kind: 'sheet',
      sheet: `BAC | 60000
EV | 12000
AC | 15000
.
Forecast | =B1/(B2/B3)
TCPI for the old budget
!format B1:B5 $#,##0
!format B6 0.00
!width A 220
!input B5:B6`,
      goals: [
      { t: 'B5: spent so far, plus the rest as planned', f: function (s, h) { return (h.is('B5', '=B3+B1-B2')); } },
      { t: 'B6: work that\'s left divided by money that\'s left', f: function (s, h) { return (h.is('B6', '=(B1-B2)/(B1-B3)')); } }
    ],
      ask: [
      { q: 'What do you tell the sponsor?', options: [['"$63,000. The storm was unique. For the old budget we\'d have to work 7% cheaper from now on, and I can\'t see how."', 'Number, assumption, and an honest answer to the next question.'], ['$60,000, the insurance pays', 'For the fence. Not for the scaffold.'], ['$75,000, to be careful', 'She would stop the project because of a storm that\'s over.']], answer: 0 }
    ],
      solution: `B5: =B3+(B1-B2)
B6: =(B1-B2)/(B1-B3)`
    }
  ],
  quiz: [
    { q: 'A report says CPI = AC / EV = 0.8. What does it really mean?', options: ['Too dear by 20%', 'The fraction is upside down: the CPI is 1.25, the project is cheaper than planned', 'It\'s late', 'Nothing'], answer: 1, explain: 'EV is always on top.' },
    { q: 'What does "cheaper, because less was spent than planned" leave out?', options: ['How much work has been done for it', 'The exchange rate', 'The number of people', 'The interest'], answer: 0, explain: 'Without EV, nobody can say anything about saving.' },
    { q: 'Which question do you ask first about "87% finished"?', options: ['"Why not 90%?"', '"By which rule was it measured?"', '"Who said so?"', '"When will it be 100%?"'], answer: 1, explain: 'The rule decides whether the number is worth anything.' }
  ],
  project:
  {
    id: 'fix-earned-value-p',
    title: 'A report for Rosa',
    instructions: `<p>Write the café report of 1 April. PV 52,000, EV 44,000, AC 46,500, BAC 81,000. Reasons: gravel in the foundation (over), windows a week late (on the critical path).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The first sentence: how do things stand, without abbreviations?', placeholder: '...', rows: 4 }, { label: '2. Three numbers with their meaning', placeholder: '...', rows: 4 }, { label: '3. Forecast with its assumption', placeholder: '...', rows: 4 }, { label: '4. What do you do, and what do you need from Rosa?', placeholder: '...', rows: 4 }],
    checklist: ['No abbreviation without an explanation', 'The forecast fits the reason', 'The delay on the critical path is named in days', 'At the end stands a clear request or "Nothing to decide"'],
    model: `<p><b>The café is about one week late and will cost around $2,500 more than planned. Both fit into our reserves.</b></p>
<p>Work worth $44,000 is finished; it should be $52,000. We paid $46,500 for it.</p>
<p><b>Reason:</b> soft ground (gravel, $850 and two days of work) and windows that came a week late. The ground is finished, so I expect <b>$83,500</b> at the end, if nothing similar comes up.</p>
<p><b>Time:</b> The windows are on the critical path. The kitchen moves from 9 to 16 April. Of our 16 days of buffer, 11 are left.</p>
<p><b>You don't have to decide anything.</b> On 15 April, when the kitchen is in, you'll hear from me again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
