window.LESSONS.push({
  id: 'delivery-measures',
  title: 'Delivery measures',
  summary: 'DORA measures, read by a project manager.',
  sections: [
    {
      heading: 'Can we deliver?',
      html: `
<p>Building isn't delivering. Only when something is with the customers does it do anything. The research programme <b>DORA</b> (<i>DevOps Research and Assessment</i>, part of Google today) has been asking thousands of teams since 2014 what the good ones do differently. A handful of numbers has come out of this:</p>
<div class="tbl"><table><tr><th>Measure</th><th>Question</th></tr><tr><td><b>Deployment frequency</b></td><td>How often does something reach the customers?</td></tr><tr><td><b>Lead time for changes</b></td><td>How long from the finished code to the customers?</td></tr><tr><td><b>Failed deployment recovery time</b></td><td>If a delivery breaks something: how long until it works again?</td></tr><tr><td><b>Change fail rate</b></td><td>How many deliveries break something?</td></tr><tr><td><b>Rework rate</b></td><td>How many deliveries were unplanned, to repair something?</td></tr></table></div>
<p>The first three tell you about <b>speed</b>, the last two about <b>stability</b>. How a team technically reaches these is the subject of the DevOps course. You need to be able to read them.</p>
`
    },
    {
      heading: 'The most surprising result',
      html: `
<p>You'd think: whoever's quick makes more mistakes. The data have shown the opposite for years: the good teams are <b>fast and stable at the same time</b>. The reason is small steps. Whoever delivers three lines finds the mistake in five minutes. Whoever delivers three months' work searches for it for three weeks.</p>
`
    },
    {
      heading: 'Questions instead of targets',
      html: `
<p>If you see that something goes out only every six weeks, then don't ask "Why so slow?", but: "What would have to be true for us to be able to deliver every week?" The answers are your list: tests by hand, approval by three people, fear of Fridays.</p>
`,
      tip: 'One number is enough to begin with: "When did something last reach a customer?" If it\'s more than a month ago, then you\'ve found your topic.'
    }
  ],
  exercises: [
    {
      id: 'delivery-measures-1',
      title: 'Never again on a Friday',
      instructions: `<p>After a broken delivery, Tess demands: "From now on, only once a quarter, and with four signatures." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Agreed, safety first."', why: 'The deliveries get larger, and with them the risk.' },
      { text: '"I understand. But the larger the package, the harder it is to find the mistake. Let\'s deliver smaller, with a way back within ten minutes, and count for two months how often something breaks."', why: 'You take the worry seriously and propose something that can be checked.' },
      { text: '"We\'re agile, we don\'t do signatures."', why: 'Now it\'s a question of faith.' },
      { text: '"It won\'t happen again."', why: 'It will.' }
    ],
      answer: 1
    },
    {
      id: 'delivery-measures-2',
      title: 'From the list of deliveries',
      instructions: `<p>Ten deliveries. Work out how long they took on average from finished to the customer, and how many broke something.</p>`,
      kind: 'sheet',
      sheet: `Delivery | Days until with customers | Broke something
1 | 2 | no
2 | 1 | no
3 | 9 | yes
4 | 2 | no
5 | 1 | no
6 | 14 | yes
7 | 1 | no
8 | 2 | no
9 | 1 | no
10 | 7 | no
.
Average days | .
Broken | .
Average days, broken ones | .
!format B13 0.0
!format B14 0%
!format B15 0.0
!width A 220
!width B 200
!width C 150
!input B13:B15`,
      goals: [
      { t: 'B13: the average days', f: function (s, h) { return (h.is('B13', '=AVERAGE(B2:B11)')); } },
      { t: 'B14: the share that broke something', f: function (s, h) { return (h.is('B14', '=COUNTIF(C2:C11,"yes")/10')); } },
      { t: 'B15: the average days of those that broke something', f: function (s, h) { return (h.v('B15') === 11.5); } }
    ],
      ask: [
      { q: 'What stands out?', options: [['It\'s a coincidence', 'Possible with ten. Keep on counting.'], ['20% is bad, so deliver less often', 'Look at which ones broke.'], ['The two that broke had waited longest. The six that went out within two days were all fine', 'Small and quick is also safer. Ten cases prove nothing, but they fit with what DORA finds.']], answer: 2 }
    ],
      solution: `B13: =AVERAGE(B2:B11)
B14: =COUNTIF(C2:C11,"yes")/10
B15: =AVERAGEIF(C2:C11,"yes",B2:B11)`
    }
  ],
  quiz: [
    { q: 'What do the DORA measures look at?', options: ['The satisfaction of the developers', 'How quickly and how reliably changes reach customers', 'The number of story points', 'The size of the budget'], answer: 1, explain: 'Speed and stability.' },
    { q: 'What did DORA find about speed and stability?', options: ['You have to choose', 'Good teams are better at both at the same time', 'Slow teams are more stable', 'It depends on the programming language'], answer: 1, explain: 'Small steps help with both.' },
    { q: 'How should a project manager use these numbers?', options: ['As a target with a bonus', 'As a reason for questions: what stops us from delivering in smaller pieces?', 'To compare people', 'Not at all'], answer: 1, explain: 'A target would only change the numbers.' }
  ],
  project:
  {
    id: 'delivery-measures-p',
    title: 'Delivery in your life',
    instructions: `<p>Take something that you "deliver" (newsletters, homework, cakes, invoices).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How often?', placeholder: '...', rows: 4 }, { label: '2. How long from finished to the other person? What is it waiting for?', placeholder: '...', rows: 4 }, { label: '3. How often is something wrong with it, and how quickly is it put right?', placeholder: '...', rows: 4 }, { label: '4. What would the smallest, fastest delivery be?', placeholder: '...', rows: 4 }],
    checklist: ['I counted, not guessed', 'I found out what it\'s waiting for', 'My step makes it smaller, not more careful'],
    model: `<p><b>Club newsletter:</b> four times a year. From finished to sent: 12 days, because three people want to read it.</p>
<p><b>Wrong:</b> in each of the last three issues, one date. Put right: in the next issue, so three months later!</p>
<p><b>Smallest delivery:</b> one piece of news as soon as there is one, five lines. One person reads it. If a date's wrong, a second message comes ten minutes later.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
