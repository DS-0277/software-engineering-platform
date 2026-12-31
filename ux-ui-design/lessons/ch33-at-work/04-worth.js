window.LESSONS.push({
  id: 'worth',
  title: 'What design is worth',
  summary: 'Fewer calls, more bookings, honest claims.',
  sections: [
    {
      heading: '"And what does that bring us?"',
      html: `
<p>Grace has $90,000 and two suggestions on the table: a new booking, or a new coat of paint for the Curlew. The paint can be seen. What can be seen of the booking?</p>
<p>You needn't become a business person. But whoever can work out <b>roughly</b> what a design brings will be listened to.</p>
`
    },
    {
      heading: 'The assumptions behind it',
      html: `
<p>60,000 bookings are begun in a year, $15 per ticket on average, 4 minutes per call, $24 per working hour. <b>Write your assumptions next to every number.</b> Then somebody can say "I think it's 3 minutes", and you work it out again. That's no attack, but help.</p>
`
    },
    {
      heading: 'What design can save or bring',
      html: `
<div class="tbl"><table><tr><th></th><th>Example</th></tr><tr><td><b>Fewer calls and complaints</b></td><td>60 a day become 30</td></tr><tr><td><b>More who finish</b></td><td>46 out of 100 become 70</td></tr><tr><td><b>Less rebuilding</b></td><td>a mistake in the sketch costs an hour, after building it costs weeks</td></tr><tr><td><b>Quicker training</b></td><td>new staff need 2 days instead of 2 weeks</td></tr><tr><td><b>No legal trouble</b></td><td>accessibility, honest prices</td></tr><tr><td><b>Trust</b></td><td>hard to count, easily lost</td></tr></table></div>
`
    },
    {
      heading: 'Being honest',
      html: `
<ol><li><b>Take the cautious value.</b> Rather be surprised upwards.</li><li><b>Name what else is at work:</b> good weather, a new hotel on Tern.</li><li><b>Say a range,</b> not "$83,417", but "between 50,000 and 100,000".</li><li><b>Don't promise what you can't influence.</b></li><li><b>Look again afterwards.</b> Whoever comes in September with "We estimated 70, it's 66" gets the next project.</li></ol>
<p>There are famous studies according to which design pays off a hundredfold. Look closely at where the numbers come from before you quote them: many go back to old, hardly checkable estimates. Your own 46 of 100 is worth more.</p>
`,
      tip: 'Translate into the language of the other person. For Grace, money and risk. For Sunil, safety on the pier. For Bea, less stress on the phone. It\'s the same design.'
    }
  ],
  exercises: [
    {
      id: 'worth-1',
      title: 'What do the calls cost?',
      instructions: `<p>Work it out for Grace: today and after the redesign. 360 days, 4 minutes per call, $24 per hour.</p>`,
      kind: 'sheet',
      sheet: `# Calls
 | Today | After
Calls per day | 60 | 30
Minutes per call | 4 | 4
Days per year | 360 | 360
Hours per year | |
Cost at $24 an hour | |
Saved per year | |`,
      goals: [
      { t: 'Hours today: 1,440', f: function (s, h) { return (+h.v('B5') === 1440); } },
      { t: 'Hours after', f: function (s, h) { return (+h.v('C5') === 720); } },
      { t: 'Costs of both', f: function (s, h) { return (+h.v('B6') === 34560 && +h.v('C6') === 17280); } },
      { t: 'The saving in C7', f: function (s, h) { return (+h.v('C7') === 17280); } }
    ],
      hint: 'B5: <code>=B2*B3*B4/60</code>, B6: <code>=B5*24</code>, C7: <code>=B6-C6</code>.',
      solution: `B5: =B2*B3*B4/60
C5: =C2*C3*C4/60
B6: =B5*24
C6: =C5*24
C7: =B6-C6`
    },
    {
      id: 'worth-2',
      title: 'Which sentence convinces Grace, and is honest?',
      instructions: `<p>About the new booking.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"You can\'t express design in numbers."', why: 'Then the Curlew gets painted.' },
      { text: '"Good design increases sales by 200%, as studies show."', why: 'Which? For whom?' },
      { text: '"We cautiously estimate 50,000 to 90,000 a year, mainly from fewer broken-off bookings. The assumptions are on page 2."', why: 'A range, a reason, can be checked.' }
    ],
      answer: 2
    },
    {
      id: 'worth-3',
      title: 'Can it be claimed like this?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: '"Since the change, there\'ve been 28 calls instead of 60. In the same weeks, the weather was similar."', bucket: 'Yes', why: 'Compared fairly.' },
      { text: '"Our redesign has brought 30% more passengers." (The hotel on Tern has opened.)', bucket: 'No', why: 'Two causes.' },
      { text: '"Between $50,000 and $90,000, if our assumptions are right."', bucket: 'Yes', why: 'A range and assumptions.' },
      { text: '"Every dollar for design brings 100 back."', bucket: 'No', why: 'Nobody can show that for you.' },
      { text: '"5 of 5 test persons finished, before it was 2 of 5."', bucket: 'Yes', why: 'Small, but true.' },
      { text: '"All passengers love the new page."', bucket: 'No', why: 'Nobody asked all of them.' }
    ]
    }
  ],
  quiz: [
    { q: 'How do you state an estimate?', options: ['As exactly as possible, down to the dollar', 'As a range, with the assumptions beside it', 'As high as possible, since the management always takes away half of it anyway'], answer: 1, explain: 'Cautious, and checkable.' },
    { q: 'What should you do half a year after the launch?', options: ['Compare the estimate with what really happened', 'Delete the estimate', 'Look for the number that has risen the most, whatever it is, and show that one'], answer: 0, explain: 'That makes people believe your next estimate.' },
    { q: 'Why\'s "Design brings a hundredfold back" a weak argument?', options: ['The number\'s too low', 'Nobody in a small company has ever been interested in getting money back', 'You can\'t show where it comes from or whether it applies to you'], answer: 2, explain: 'Your own numbers convince more.' }
  ],
  project:
  {
    id: 'worth-p',
    title: 'What\'s your design worth?',
    instructions: `<p>Work out a rough estimate for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Whom does it save what (time, money, trouble)?', placeholder: '...', rows: 4 }, { label: 'The calculation with assumptions', placeholder: '...', rows: 4 }, { label: 'A cautious and a hopeful value', placeholder: '...', rows: 4 }, { label: 'What else could be the cause?', placeholder: '...', rows: 4 }, { label: 'The sentence for the person who decides', placeholder: '...', rows: 4 }],
    checklist: ['Somebody could check every assumption'],
    model: `<p><b>Bins:</b> 41 messages a month, 1 minute each for 4 people: almost 3 hours. Fine of $25 for an overfilled bin, three times in a year.</p>
<p><b>Cautious:</b> 1 hour a month and $25 a year. <b>Hopeful:</b> 3 hours and $75.</p>
<p><b>Other cause:</b> Sam's moving out.</p>
<p><b>Sentence:</b> "One hour less quarrelling a month, and nobody has to carry bins in the rain."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
