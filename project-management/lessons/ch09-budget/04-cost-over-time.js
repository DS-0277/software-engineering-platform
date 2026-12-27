window.LESSONS.push({
  id: 'cost-over-time',
  title: 'Cost over time',
  summary: 'The spending curve and the baseline.',
  sections: [
    {
      heading: 'Money has a date',
      html: `
<p>$81,000. But when? Not one eighty-first every day. At the beginning, two people sit over drawings: cheap. In the middle, timber, windows and five craftspeople arrive: expensive. At the end somebody screws on lamps: cheap again.</p>
<p>If you add this up week by week, you get a line shaped like a lying S. It's called the <b>S-curve</b>.</p>
`
    },
    {
      heading: 'The baseline',
      html: `
<p>You draw this curve once at the beginning, from schedule and budget together. As soon as the sponsor has agreed, you freeze it. This is the <b>baseline</b>: the yardstick for everything that comes later.</p>
<p>You don't change it because reality looks different. Reality gets its <b>own</b> line beside it. The distance between them is exactly what you want to see. A new baseline exists only after an approved change (Lesson 5.7), and then the old one is kept.</p>
`
    },
    {
      heading: 'Two lines aren\'t enough',
      html: `
<p>In the sixth week, $30,000 were planned and only $26,000 are spent. Good or bad? You can't know! Perhaps you worked cheaply. Perhaps nothing has been done.</p>
<p>Remember this trap well. The way out needs a <b>third</b> number: how much of the work is <i>really</i> finished. This is what Chapter 10 is about.</p>
`
    }
  ],
  exercises: [
    {
      id: 'cost-over-time-1',
      title: 'From weeks to the curve',
      instructions: `<p>Planned costs per two weeks. Work out the running total and what share of the budget it is.</p>`,
      kind: 'sheet',
      sheet: `Weeks | Planned | Running total | Share
1 and 2 | 4800 | . | .
3 and 4 | 9600 | . | .
5 and 6 | 11000 | . | .
7 and 8 | 18600 | . | .
9 and 10 | 14200 | . | .
11 and 12 | 11800 | . | .
13 and 14 | 7600 | . | .
15 and 16 | 3400 | . | .
!format B2:C9 $#,##0
!format D2:D9 0%
!width A 140
!width C 140
!input C2:D9`,
      goals: [
      { t: 'Column C: everything up to and including this row', f: function (s, h) { return ([2,3,4,5,6,7,8,9].every(r => h.is('C' + r, '=SUM($B$2:B' + r + ')'))); } },
      { t: 'Column D: the share of the whole', f: function (s, h) { return ([2,3,4,5,6,7,8,9].every(r => h.is('D' + r, '=C' + r + '/SUM($B$2:$B$9)'))); } }
    ],
      ask: [
      { q: 'After half the time (8 weeks), how much of the money should be spent?', options: [['50%, half the time, half the money', 'Look at row 5.'], ['54%', 'And after a quarter of the time only 18%. That\'s the S.'], ['25%', 'Costs don\'t come at the end only.']], answer: 1 }
    ],
      hint: '<code>=SUM($B$2:B2)</code> in C2, then fill down. The first dollar signs hold the beginning in place.',
      solution: `C2: =SUM($B$2:B2)
fill C2 to C3:C9
D2: =C2/SUM($B$2:$B$9)
fill D2 to D3:D9`
    },
    {
      id: 'cost-over-time-2',
      title: 'Under the curve',
      instructions: `<p>Week 8. $44,000 planned, $36,000 spent. Tess is pleased: "$8,000 saved!" What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"The plan was wrong."', why: 'Possibly too. But first look.' },
      { text: '"Yes, we were careful."', why: 'Perhaps. Do you know that?' },
      { text: '"Let me look at what is finished. If the windows aren\'t in yet, we haven\'t saved anything, we\'re only late."', why: 'Money not spent is often work not done.' },
      { text: '"Then we can buy the terrace now."', why: 'With money that the windows need.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why does the spending curve look like an S?', options: ['Because prices rise', 'Because little is spent at the beginning and at the end, and most in the middle', 'Because of the tax', 'Because of the weeks with holidays'], answer: 1, explain: 'In the middle, most people work and the material arrives.' },
    { q: 'What is a baseline?', options: ['The lowest price', 'The approved plan, frozen, against which you measure later', 'The current state', 'The first payment'], answer: 1, explain: 'It changes only with an approved change.' },
    { q: 'Less has been spent than planned. What do you know now?', options: ['We are cheaper', 'We are late', 'Nothing yet. You need to know how much work is finished', 'The plan was wrong'], answer: 2, explain: 'The third number is the earned value. See Chapter 10.' }
  ],
  project:
  {
    id: 'cost-over-time-p',
    title: 'Your curve',
    instructions: `<p>Take your budget and spread it over time.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A table with weeks or months and the planned costs', placeholder: '...', rows: 4 }, { label: '2. The running total', placeholder: '...', rows: 4 }, { label: '3. Where is the curve steepest? What happens there?', placeholder: '...', rows: 4 }, { label: '4. What would you conclude if half as much had been spent there?', placeholder: '...', rows: 4 }],
    checklist: ['The money stands where it becomes due, not evenly spread', 'I know my most expensive week', 'I know that "less spent" can mean two things'],
    model: `<p><b>Kitchen at home:</b> month 1: 200 (drawings). Month 2: 2,400 (deposit). Month 3: 6,800 (kitchen, electrician, tiler). Month 4: 900. <b>Running total:</b> 200, 2,600, 9,400, 10,300.</p>
<p><b>Steepest:</b> month 3. Then three trades and the delivery come together. No holiday in that month!</p>
<p><b>If only half is spent there:</b> either the kitchen has a delay, or the bill isn't here yet. I'd look into the kitchen, not into the account.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
