window.LESSONS.push({
  id: 'kinds-of-contract',
  title: 'Kinds of contract',
  summary: 'Fixed price, time and materials, cost plus.',
  sections: [
    {
      heading: 'Who pays when it takes longer?',
      html: `
<p>This is the question behind every contract. The work takes three weeks longer than expected. Who pays for them? The answer depends on the kind of contract:</p>
<div class="tbl"><table><tr><th>Kind</th><th>You pay</th><th>Who carries the risk?</th><th>Fits when</th></tr><tr><td><b>Fixed price</b></td><td>The agreed sum</td><td>Mostly the supplier</td><td>It's clear what is wanted</td></tr><tr><td><b>Time and materials</b> (T&M)</td><td>Hours × rate + material</td><td>You</td><td>It's still open, or small</td></tr><tr><td><b>T&M with a cap</b></td><td>Hours, but no more than X</td><td>Shared</td><td>It's half clear</td></tr><tr><td><b>Cost plus</b></td><td>Real costs + fee</td><td>Almost entirely you</td><td>Research, first of its kind</td></tr></table></div>
<p>In many countries there are special rules for building contracts, and for large sums you need a lawyer. This lesson replaces neither.</p>
`
    },
    {
      heading: 'The price of safety',
      html: `
<p>A fixed price sounds lovely. But the supplier isn't a charity: they put their risk <b>into the price</b>. The more unclear the job is, the thicker the cushion. And if it isn't thick enough, they'll save on quality, or they'll live on <b>change requests</b>: "That wasn't in the contract."</p>
<p>That's why a fixed price is worth as much as the description that goes with it. "One kitchen, $13,000" will be expensive.</p>
`
    },
    {
      heading: 'What has to be in it',
      html: `
<p>Whatever the kind: what's delivered (and what isn't), how it's accepted, dates, price and payment stages, what happens when something <b>changes</b>, what happens when it's <b>late</b>, who owns the result, how to get out. And who speaks for whom.</p>
<p>A penalty for delay sounds strong. But it's only worth something if the date was realistic, and it doesn't bring back the festival. A <b>bonus</b> for being early often works better.</p>
`,
      tip: 'Read the contract with one question: "What happens if we quarrel?" If it says nothing about that, that\'s the point at which you\'ll quarrel.'
    }
  ],
  exercises: [
    {
      id: 'kinds-of-contract-1',
      title: 'Which contract?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fixed price', 'Time and materials', 'With a cap'],
      items: [
      { text: '30 chairs from the catalogue', bucket: 'Fixed price', why: '' },
      { text: 'Paint 210 square metres of wall in one colour', bucket: 'Fixed price', why: '' },
      { text: '"Please find out why the greenhouse is damp"', bucket: 'Time and materials', why: '' },
      { text: 'Mina\'s former colleague helps for a few days', bucket: 'Time and materials', why: '' },
      { text: 'Adapt the till; about two weeks, but some things aren\'t clear', bucket: 'With a cap', why: '' },
      { text: 'Repair the old roof; what\'s underneath will show', bucket: 'With a cap', why: '' }
    ]
    },
    {
      id: 'kinds-of-contract-2',
      title: '"Fixed price, please"',
      instructions: `<p>Rosa wants the whole ordering app from an agency at a fixed price, "so that nothing can happen". What customers really want will only be known after the test. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Agencies are always too expensive."', why: 'Sometimes, sometimes not.' },
      { text: '"Then a contract with a high penalty."', why: 'For what, if nobody knows what it\'s supposed to be?' },
      { text: '"Good idea, that\'s safest."', why: 'The agency adds 40% for the unknown, and each change after the test costs extra.' },
      { text: '"Then we\'d be buying something today that we\'ll want differently in five weeks. Better: a fixed price for the test, then we decide again."', why: 'Small, clear pieces with a fixed price. Large, open ones step by step.' }
    ],
      answer: 3
    },
    {
      id: 'kinds-of-contract-3',
      title: 'Two offers, three futures',
      instructions: `<p>The storeroom's floor. A: fixed price of $5,600. B: $60 an hour. The work takes 60 hours if all goes well (25%), 80 normally (50%), 130 if the floor underneath is rotten (25%). Compare.</p>`,
      kind: 'sheet',
      sheet: `Case | Probability | Hours | B costs
Goes well | 25% | 60 | .
Normal | 50% | 80 | .
Rotten | 25% | 130 | .
.
Rate | 60
B on average
A, fixed price | 5600
.
B at worst
!format B2:B4 0%
!format D2:D4 $#,##0
!format B6:B10 $#,##0
!width A 190
!input D2:D4
!input B7
!input B10`,
      goals: [
      { t: 'Column D: hours times rate', f: function (s, h) { return ([2,3,4].every(r => h.is('D' + r, '=C' + r + '*$B$6'))); } },
      { t: 'B7: the average of B, weighted with the probabilities', f: function (s, h) { return (h.is('B7', '=SUMPRODUCT(B2:B4,C2:C4)*B6')); } },
      { t: 'B10: what B costs in the worst case', f: function (s, h) { return (h.is('B10', '=MAX(C2:C4)*B6')); } }
    ],
      ask: [
      { q: 'B is cheaper on average, by a little. When do you still take A?', options: [['Never', 'Look at the worst case.'], ['If $7,800 would break your budget: A costs a little more and takes this case away from you', 'It\'s insurance, and you can work out its price: 5,600 − 5,250 = $350.'], ['Always', 'If you had fifty floors to do, you\'d take B.']], answer: 1 }
    ],
      hint: '<code>=SUMPRODUCT(B2:B4,C2:C4)*B6</code>',
      solution: `D2: =C2*$B$6
fill D2 to D3:D4
B7: =SUMPRODUCT(B2:B4,C2:C4)*B6
B10: =MAX(C2:C4)*B6`
    }
  ],
  quiz: [
    { q: 'With which kind of contract do you carry the risk of extra hours?', options: ['Fixed price', 'Time and materials', 'None', 'Both the same'], answer: 1, explain: 'You pay for each hour, whether planned or not.' },
    { q: 'Why is a fixed price for an unclear job a bad idea?', options: ['It\'s forbidden', 'The supplier puts the uncertainty into the price or lives on change requests', 'They work too fast', 'It can\'t be paid in stages'], answer: 1, explain: 'A fixed price is only as good as its description.' },
    { q: 'What does a cap do with time and materials?', options: ['It raises the price', 'You pay by hours, but never more than the agreed maximum', 'It limits the hours a day', 'It replaces the acceptance'], answer: 1, explain: 'The risk above it lies with the supplier.' }
  ],
  project:
  {
    id: 'kinds-of-contract-p',
    title: 'Your contract on one page',
    instructions: `<p>For a job that you'd like to give to somebody:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which kind of contract, and why?', placeholder: '...', rows: 4 }, { label: '2. What\'s delivered, what not, and how is it accepted?', placeholder: '...', rows: 4 }, { label: '3. Price, stages of payment, dates', placeholder: '...', rows: 4 }, { label: '4. What happens with changes, delays and quarrels?', placeholder: '...', rows: 4 }],
    checklist: ['The kind fits how clear the job is', 'There\'s a sentence for the case that something changes', 'I know who pays if it takes twice as long', 'For large sums, somebody with legal knowledge looks at it'],
    model: `<p><b>Garden wall, 9 m.</b> Fixed price, because everything can be measured.</p>
<p><b>Delivered:</b> wall 9 m × 1.2 m, foundation, taking away the earth. <b>Not:</b> plants, gate. <b>Accepted:</b> together, with a spirit level, on the last day.</p>
<p><b>Price:</b> $3,400. A third when the stones arrive, a third when the wall is up, a third after acceptance. Finished by 30 June.</p>
<p><b>Changes:</b> only in writing, with a price, before the work. <b>Delay:</b> he says so as soon as he knows. From 15 July on, $30 a day. <b>Quarrel:</b> we both ask the master of the guild, and accept what they say.</p>
<p><b>Twice as long:</b> he pays for it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
