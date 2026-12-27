window.LESSONS.push({
  id: 'cash-flow',
  title: 'Cash flow',
  summary: 'When money leaves and when it arrives.',
  sections: [
    {
      heading: 'Rich on paper, broken in March',
      html: `
<p>The budget is right, everybody has agreed, and in March the wages can't be paid. How is that possible? Because the bank pays only when the frame stands, and the carpenter wants his money <i>before</i> the frame stands.</p>
<p><b>Budget</b> answers: how much? <b>Cash flow</b> answers: when? A project can be within its budget and still be unable to pay.</p>
`
    },
    {
      heading: 'Four dates per bill',
      html: `
<p>The timber is ordered on 1 February, delivered on 1 March, the bill comes on 5 March, and it's paid on 4 April. These are four dates, and only the last one empties the account.</p>
<p>This is where you can do something without anything becoming cheaper:</p>
<ul><li><b>Pay later:</b> "30 days" instead of "at once".</li><li><b>Pay in stages:</b> a third at the order, a third on delivery, a third after acceptance. This also protects you from bad work.</li><li><b>Receive sooner:</b> ask the bank for a first part when the foundation stands.</li><li><b>Move the work:</b> the garden path can wait until April.</li></ul>
`,
      tip: 'Look at the lowest point of the account, not at the end of it. A project fails in its worst month, not on average.'
    }
  ],
  exercises: [
    {
      id: 'cash-flow-1',
      title: 'The money of five months',
      instructions: `<p>Work out the state of the account at the end of each month. Then get rid of the hole.</p>`,
      kind: 'sheet',
      sheet: `. | Jan | Feb | Mar | Apr | May
At the beginning | 24000 | . | . | . | .
Comes in | 0 | 8000 | 8000 | 45000 | 8000
Goes out | 4800 | 9600 | 29600 | 23200 | 13800
At the end | . | . | . | . | .
.
Lowest point
!format B2:F5 $#,##0;-$#,##0
!format B7 $#,##0;-$#,##0
!width A 160
!input B4:F5
!input C2:F2
!input B7`,
      goals: [
      { t: 'Row 5: beginning + in − out. The next month begins with what is left', f: function (s, h) { return (['B','C','D','E','F'].every(c => h.is(c + '5', '=' + c + '2+' + c + '3-' + c + '4')) && [['C','B'],['D','C'],['E','D'],['F','E']].every(x => h.is(x[0] + '2', '=' + x[1] + '5'))); } },
      { t: 'B7: the lowest of the five values', f: function (s, h) { return (h.is('B7', '=MIN(B5:F5)')); } },
      { t: 'The bill for the windows ($9,600) may be paid 30 days later. Take it out of March, put it into April, and the hole is gone', f: function (s, h) { return (h.v('D4') === 20000 && h.v('E4') === 32800 && h.v('B7') > 0); } }
    ],
      ask: [
      { q: 'Has the café become cheaper by moving the bill?', options: [['No. All the bills together are still $81,000. Only the date has changed', 'And that was enough.'], ['Yes, because of the interest', 'At best by a few dollars.'], ['Yes, by $9,600', 'Add up row 4.']], answer: 0 }
    ],
      hint: 'B5 <code>=B2+B3-B4</code>, C2 <code>=B5</code>. Then fill both to the right.',
      solution: `B5: =B2+B3-B4
C2: =B5
fill B5 to C5:F5
fill C2 to D2:F2
B7: =MIN(B5:F5)
D4: 20000
E4: 32800`
    },
    {
      id: 'cash-flow-2',
      title: 'The carpenter\'s wish',
      instructions: `<p>The carpenter: "I'd like the whole $20,000 in advance. Then you get 3% off." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"One third now for the timber, one third when the frame stands, one third after the acceptance."', why: 'He can buy timber, and you both have a reason to finish.' },
      { text: 'Pay everything at the end.', why: 'Then <i>he</i> has an empty month, and works for someone who pays sooner.' },
      { text: 'Pay him in cash.', why: 'Without a bill? Better not.' },
      { text: 'Agree, $600 saved.', why: 'And if he goes bankrupt, or the roof leaks? Then the money is with him.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'A project is within the budget and still can\'t pay its bills. How come?', options: ['It has been calculated wrongly', 'The money comes in later than it has to go out', 'The bills are too high', 'That can\'t happen'], answer: 1, explain: 'Budget says how much, cash flow says when.' },
    { q: 'Which date empties the account?', options: ['The date of the order', 'The date of the delivery', 'The date on the bill', 'The date of payment'], answer: 3, explain: 'That\'s the one that belongs in the cash flow table.' },
    { q: 'Why pay in stages?', options: ['Because it\'s cheaper', 'Because both sides then have a reason to go on, and nobody carries the whole risk', 'Because the bank demands it', 'So that there are more bills'], answer: 1, explain: 'With the last part after the acceptance.' }
  ],
  project:
  {
    id: 'cash-flow-p',
    title: 'Your empty month',
    instructions: `<p>Take a project or your household, five to six months.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A table: beginning, in, out, end', placeholder: '...', rows: 4 }, { label: '2. The lowest point, and why it is there', placeholder: '...', rows: 4 }, { label: '3. Two levers that would help without anything getting cheaper', placeholder: '...', rows: 4 }, { label: '4. How much air do you want at the lowest point?', placeholder: '...', rows: 4 }],
    checklist: ['The payments stand in the month in which they\'re really paid', 'I know my lowest point', 'The levers don\'t harm anybody who has less money than I do'],
    model: `<p><b>Moving flat:</b> January 2,900. February: deposit 1,800 + first rent 900 + van 160, old rent 750. End: 1,090. March: both rents overlap, kitchen 1,200. <b>End: −310.</b></p>
<p><b>Why:</b> the old deposit comes back only in May.</p>
<p><b>Levers:</b> kitchen in two instalments (−600 in April). Ask the old landlord whether somebody can take over the flat on 15 March.</p>
<p><b>Air:</b> at least one month's food, $400.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
