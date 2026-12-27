window.LESSONS.push({
  id: 'funnels',
  title: 'Funnels',
  summary: 'Where people leave, time limits, order of steps.',
  sections: [
    {
      heading: 'The way to the till',
      html: `
<p>A <b>funnel</b> counts how many are still there at each step. For the website in the week from 8 June 2026:</p>
<div class="tbl"><table><tr><th>Step</th><th>Visitors</th><th>Of the step before</th></tr><tr><td>home</td><td>420</td><td></td></tr><tr><td>looked at a product</td><td>350</td><td>83%</td></tr><tr><td>put something into the basket</td><td>132</td><td>38%</td></tr><tr><td>address form</td><td>88</td><td>67%</td></tr><tr><td>paid</td><td>48</td><td><b>55%</b></td></tr></table></div>
<p>Where does one start? Not automatically at the smallest percentage. Many people only want to look, that is normal. But whoever types in an address <b>wants to buy</b>. If nearly half of them give up there, something is in the way.</p>
`
    },
    {
      heading: 'Four decisions behind every funnel',
      html: `
<ol><li><b>Who is counted?</b> Visitors, visits or people?</li><li><b>In which order?</b> Must the steps follow each other? Somebody with a link from the newsletter never sees the home page.</li><li><b>How much time?</b> Within one visit, or within 7 days? For a pot, a day is plenty. For a kitchen, months.</li><li><b>What may lie in between?</b> Usually anything.</li></ol>
<p>Change one of them, and the funnel is another one. So write it below the chart: "Visitors, steps in any order, 7 days."</p>
`
    },
    {
      heading: 'Always split it',
      html: `
<p>The total funnel is an average. Split it by device, by channel, by new and returning. If <b>one</b> group falls out at <b>one</b> step, you have found the reason, or nearly.</p>
`,
      tip: 'Go down the path yourself, on an old phone, with one hand. In ten minutes you will learn more than from ten charts.'
    }
  ],
  exercises: [
    {
      id: 'funnels-1',
      title: 'Two devices, two funnels',
      instructions: `<p>One row per <code>device</code> with the number of different visitors who reached each step: <code>visitors</code>, <code>product</code> (a view of a page that isn't <code>home</code>), <code>basket</code>, <code>checkout</code>, <code>purchase</code>. Then <code>finish</code>: the share of purchases among checkouts in percent, whole number. Sorted by <code>device</code>.</p>`,
      kind: 'sql',
      start: "SELECT event, COUNT(DISTINCT visitor) AS visitors\nFROM events\nGROUP BY event;", tables: ['events'], get setup() { return CASES.sql('events', CASES.events()); },
      goals: [
      { t: 'The funnel per device', sql: `SELECT device,
       COUNT(DISTINCT visitor) AS visitors,
       COUNT(DISTINCT CASE WHEN event = 'view' AND page <> 'home' THEN visitor END) AS product,
       COUNT(DISTINCT CASE WHEN event = 'basket' THEN visitor END) AS basket,
       COUNT(DISTINCT CASE WHEN event = 'checkout' THEN visitor END) AS checkout,
       COUNT(DISTINCT CASE WHEN event = 'purchase' THEN visitor END) AS purchase,
       CAST(ROUND(100.0 * COUNT(DISTINCT CASE WHEN event = 'purchase' THEN visitor END)
             / COUNT(DISTINCT CASE WHEN event = 'checkout' THEN visitor END)) AS INTEGER) AS finish
FROM events
GROUP BY device
ORDER BY device;`, ordered: true }
    ],
      ask: [
      { q: 'What do you report?', options: [['"The basket is the problem."', '88 of 239 and 44 of 111: about the same.'], ['"People on phones buy less."', 'True, but where? Look at the steps before.'], ['"Up to the address form, phones and computers are alike. In the form, 64% give up on the phone, and only 15% on the computer."', 'One place, one group, two numbers. Somebody can begin with it tomorrow.']], answer: 2 }
    ],
      hint: '<code>COUNT(DISTINCT CASE WHEN event = \'basket\' THEN visitor END)</code>',
      solution: `SELECT device,
       COUNT(DISTINCT visitor) AS visitors,
       COUNT(DISTINCT CASE WHEN event = 'view' AND page <> 'home' THEN visitor END) AS product,
       COUNT(DISTINCT CASE WHEN event = 'basket' THEN visitor END) AS basket,
       COUNT(DISTINCT CASE WHEN event = 'checkout' THEN visitor END) AS checkout,
       COUNT(DISTINCT CASE WHEN event = 'purchase' THEN visitor END) AS purchase,
       CAST(ROUND(100.0 * COUNT(DISTINCT CASE WHEN event = 'purchase' THEN visitor END)
             / COUNT(DISTINCT CASE WHEN event = 'checkout' THEN visitor END)) AS INTEGER) AS finish
FROM events
GROUP BY device
ORDER BY device;`
    },
    {
      id: 'funnels-2',
      title: 'What would it bring?',
      instructions: `<p>If the form worked on the phone as well as on the computer: how many more orders per week?</p>
<ol><li><code>B7</code>: share that finishes on the phone, <code>B8</code>: on the computer.</li><li><code>B9</code>: additional purchases on the phone, if it finished as often as the computer.</li><li><code>B10</code>: additional sales per year (52 weeks, <code>B4</code> dollars per order).</li></ol>`,
      kind: 'sheet',
      sheet: ` | Phone | Computer
Address form | 55 | 33
Paid | 20 | 28
Average order | 26
.
Question | Answer
Finishes on the phone |
Finishes on the computer |
More orders per week |
More sales per year |
!format B7:B8 0%
!format B9 0.0
!format B10 #,##0
!width A 220
!input B7:B10`,
      goals: [
      { t: 'Both shares', f: function (s, h) { return (h.is('B7', '=B3/B2') && h.is('B8', '=C3/C2')); } },
      { t: 'More orders per week', f: function (s, h) { return (h.is('B9', '=B2*C3/C2-B3', { within: 0.05 })); } },
      { t: 'More sales per year', f: function (s, h) { return (h.is('B10', '=(B2*C3/C2-B3)*52*B4', { within: 5 })); } }
    ],
      ask: [
      { q: 'Is this number a promise?', options: [['No, it is completely useless', 'It gives the size, and that is what decides about the priority.'], ['Yes', 'Computers may have other users.'], ['No, it is the upper limit: people on phones may also be more undecided. But it shows that it is worth trying', '$36,000 against sales of about $64,000 online a year. Even a third of it would be a lot.']], answer: 2 }
    ],
      solution: `B7: =B3/B2
B8: =C3/C2
B9: =B2*B8-B3
B10: =B9*52*B4`
    }
  ],
  quiz: [
    { q: 'Of 100 who fill in the address, 45 pay. Of 1,000 who see a product, 400 put it into the basket. Where do you look first?', options: ['At the product, since 600 are lost there', 'At the form: people who type in their address want to buy', 'At both equally', 'Nowhere'], answer: 1, explain: 'The later the step, the more serious the intention.' },
    { q: 'A funnel "within one visit" becomes one "within 30 days". The conversion ...', options: ['rises', 'falls', 'stays the same', 'can\'t be calculated any more'], answer: 0, explain: 'Those who come back tomorrow are now counted as well.' },
    { q: 'What finds the cause fastest?', options: ['A nicer funnel chart', 'Splitting the funnel by device, channel, new and returning', 'More data', 'A longer period'], answer: 1, explain: 'One group falls out at one step.' }
  ],
  project:
  {
    id: 'funnels-p',
    title: 'Three sentences for the web designer',
    instructions: `<p>The designer, Lena, doesn't know the numbers and has half a day of time. Write to her.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is happening?', placeholder: '...', rows: 4 }, { label: 'How large is it?', placeholder: '...', rows: 4 }, { label: 'What should she look at first, and how do we notice that it has helped?', placeholder: '...', rows: 4 }],
    checklist: ['The place (address form) and the group (phones) are named', 'There is a comparison, not only one number', 'It says what will be measured afterwards, and when', 'No solution is ordered: the reason isn\'t known yet'],
    model: `<p>Hello Lena, in the week from 8 June, 55 visitors reached our address form on the phone, and only 20 of them paid. On the computer it was 28 of 33. Up to this page, both groups behave alike.</p>
<p>If phones did as well as computers, that would be about 27 more orders a week, the largest single thing we could improve online.</p>
<p>Could you fill in the form on two or three different phones and write down where it sticks (keyboard, postcode, error messages)? After the change we compare the share of "form, then paid" on phones for two weeks with the 36% of today.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
