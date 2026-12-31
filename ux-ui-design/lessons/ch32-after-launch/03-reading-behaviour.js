window.LESSONS.push({
  id: 'reading-behaviour',
  title: 'Reading behaviour',
  summary: 'Success, time, errors, and false conclusions.',
  sections: [
    {
      heading: 'Numbers don\'t lie, but they keep quiet',
      html: `
<p>"Since the redesign, people are on the timetable for only 20 seconds instead of 90!" Is that good or bad? Do they find their ferry at once? Or do they run away?</p>
<p>A number says <b>what</b> happens. Never <b>why</b>.</p>
`
    },
    {
      heading: 'The three basic numbers',
      html: `
<ul><li><b>Success rate:</b> how many finish the task? The most important one of all.</li><li><b>Time:</b> how long do they take? Take the <b>median,</b> not the average: one person who goes for lunch in between spoils it.</li><li><b>Errors:</b> where, how often, how do they get out again?</li></ul>
`
    },
    {
      heading: 'Where do people get off?',
      html: `
<p>A <b>funnel</b> shows step by step how many are still there:</p>
<div class="tbl"><table><tr><th>Step</th><th>People</th><th>Of those before</th></tr><tr><td>Choose a sailing</td><td>1,000</td><td></td></tr><tr><td>Passengers</td><td>820</td><td>82%</td></tr><tr><td>Account</td><td>510</td><td><b>62%</b></td></tr><tr><td>Pay</td><td>470</td><td>92%</td></tr><tr><td>Ticket</td><td>460</td><td>98%</td></tr></table></div>
<p>"Account" is the leak. <b>Why?</b> The funnel doesn't know. For that, you watch five people do this step.</p>
`
    },
    {
      heading: 'Usual false conclusions',
      html: `
<ol><li><b>"After it, so because of it."</b> The bookings have risen since the redesign. Also since the sun has been shining.</li><li><b>"The average passenger."</b> Behind 4 minutes are Leila with one minute and Henrik with 12.</li><li><b>"They click on it a lot, so they like it."</b> Perhaps they're looking for the way out.</li><li><b>"Nobody uses it, throw it out."</b> The button "Wheelchair" is rarely pressed. It's indispensable.</li><li><b>Only looking at those who are there.</b> Whoever gave up doesn't appear in the satisfaction.</li></ol>
`
    },
    {
      heading: 'Watching, with respect',
      html: `
<p>There are tools that record clicks, scrolling and whole sessions, and show them as <b>heat maps</b>. Useful, and quickly creepy. Ask for consent (in the EU, usually a duty), hide everything typed in, and delete recordings soon. You learn the same thing from five test persons who know about it.</p>
`,
      tip: 'For every number, write down two stories: a good one and a bad one. Then ask which second number would decide between them.'
    }
  ],
  exercises: [
    {
      id: 'reading-behaviour-1',
      title: 'Find the leak',
      instructions: `<p>Work out what share gets on to the next step, and how many get lost.</p>`,
      kind: 'sheet',
      sheet: `# Funnel
Step | People | Share of the step before | Lost
Choose a sailing | 1000 | |
Passengers | 820 | |
Account | 510 | |
Pay | 470 | |
Ticket | 460 | |
!format C 0%`,
      goals: [
      { t: 'Share from "sailing" to "passengers": 82%', f: function (s, h) { return (Math.abs(+h.v('C3') - 0.82) < 0.001); } },
      { t: 'All shares, to the end', f: function (s, h) { return (Math.abs(+h.v('C4') - 510 / 820) < 0.001 && Math.abs(+h.v('C5') - 470 / 510) < 0.001 && Math.abs(+h.v('C6') - 460 / 470) < 0.001); } },
      { t: 'Column D: how many are lost at each step', f: function (s, h) { return (+h.v('D3') === 180 && +h.v('D4') === 310 && +h.v('D5') === 40 && +h.v('D6') === 10); } }
    ],
      hint: 'C3: <code>=B3/B2</code>, D3: <code>=B2-B3</code>, then fill down.',
      solution: `C3: =B3/B2
fill C3 to C4:C6
D3: =B2-B3
fill D3 to D4:D6`
    },
    {
      id: 'reading-behaviour-2',
      title: 'What does it need?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A number is enough', 'Watch or ask'],
      items: [
      { text: 'How many finish the booking?', bucket: 'A number is enough', why: 'Countable.' },
      { text: 'Why do they stop at "Account"?', bucket: 'Watch or ask', why: 'A reason.' },
      { text: 'Which island is booked most often?', bucket: 'A number is enough', why: 'Countable.' },
      { text: 'Do people understand the word "concession"?', bucket: 'Watch or ask', why: 'Only a person can say.' },
      { text: 'How long does paying take?', bucket: 'A number is enough', why: 'Measure.' },
      { text: 'What did they expect behind this button?', bucket: 'Watch or ask', why: 'Expectation.' }
    ]
    },
    {
      id: 'reading-behaviour-3',
      title: '"Only 2% use the wheelchair option, so out with it"',
      instructions: `<p>What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"How many need it, and what do they do without it?"', why: 'Rarely used isn\'t the same as unimportant.' },
      { text: '"Then it has to get bigger!"', why: 'Perhaps. But why?' },
      { text: '2% is little, agreed', why: 'For these 2%, it\'s 100%.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'The time on a page falls sharply. What does that mean?', options: ['The page has become better', 'The page has become worse, because people who like something always stay there for longer', 'You can\'t tell without a second number'], answer: 2, explain: 'Quickly found, or quickly gone?' },
    { q: 'Why the median and not the average for times?', options: ['It\'s easier to pronounce', 'One very long time hardly shifts it', 'The average may only be used for amounts of money and for the temperature of the water'], answer: 1, explain: 'Somebody always goes for lunch.' },
    { q: 'The funnel shows a leak at "Account". What do you do?', options: ['Watch people at this step', 'Delete the step before it', 'Make the button at this step twice as large and wait to see whether something changes'], answer: 0, explain: 'The number says where, not why.' }
  ],
  project:
  {
    id: 'reading-behaviour-p',
    title: 'Two stories',
    instructions: `<p>Take three numbers from your project or from the news and tell two stories about each.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Number 1: good story, bad story', placeholder: '...', rows: 4 }, { label: 'Number 2: good story, bad story', placeholder: '...', rows: 4 }, { label: 'Number 3: good story, bad story', placeholder: '...', rows: 4 }, { label: 'Which second number would decide?', placeholder: '...', rows: 4 }, { label: 'What can only be found out by watching?', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t confused "after it" with "because of it"'],
    model: `<p><b>1. The bins app is opened less often.</b> Good: everybody knows the plan by heart. Bad: nobody looks any more. <b>Decides:</b> forgotten collections.</p>
<p><b>2. More swaps.</b> Good: swapping's easy. Bad: the plan's unfair. <b>Decides:</b> who swaps?</p>
<p><b>3. Chat's quieter.</b> Good: less quarrelling. Bad: they no longer talk to each other. <b>Only by watching:</b> that one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
