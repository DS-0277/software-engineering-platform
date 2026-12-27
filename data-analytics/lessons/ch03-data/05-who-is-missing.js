window.LESSONS.push({
  id: 'who-is-missing',
  title: 'Who is missing?',
  summary: 'Selection and survivorship bias, old data, and questions that push people.',
  sections: [
    {
      heading: 'The rows that aren\'t there',
      html: `
<p>You check the rows that you have: typing errors, empty cells, wrong dates. The more dangerous mistake is in the rows that you <b>don't</b> have. No program can show them to you.</p>
<p>Three examples from the company:</p>
<ul><li>Ida reads 400 reviews of the online shop, and 92% are happy. But only people who <b>received</b> their parcel are asked. Nobody asked those who gave up in the middle of the order.</li><li>Omar says: "Customers who have had the plant box for a year are delighted. So the box is good." Everybody who was unhappy left long ago. This is called <b>survivorship bias</b>: you only ask those who are left.</li><li>Milo asks people in the shop whether the opening hours are fine. They are, of course. The others are at work.</li></ul>
<p>In all three cases, being in the data depends on the very thing you want to know.</p>
`
    },
    {
      heading: 'Data gets old, and questions push',
      html: `
<p><b>Old data.</b> The table of customers says that somebody lives in Oakford. That was true when they signed up. In three years, a fifth of all people have moved.</p>
<p><b>Leading questions.</b> "Don't you agree that our plants are especially fresh?" gets many yeses. "How fresh were the plants when they arrived: very, quite, not very, not at all?" gets answers.</p>
<p><b>Only the loud ones.</b> Reviews are mostly written by people who are delighted or furious. Everybody in between has better things to do.</p>
`
    },
    {
      heading: 'What you can do',
      html: `
<p>You can rarely repair it. But you can do four things:</p>
<ol><li><b>Ask how a row gets into the table.</b> Go backwards: who had no chance to be in it?</li><li><b>Count the others.</b> 400 reviews from how many orders? If it is 400 of 9,000, say so.</li><li><b>Compare with something known.</b> If 60% of the answers come from Saltmarsh, but only 38% of the customers, one town is too loud.</li><li><b>Say it out loud.</b> "This holds for customers with a loyalty card. We know nothing about the other 38% of the orders."</li></ol>
`,
      tip: 'Under every average, write down two numbers: how many are in it, and out of how many. "4.6 stars (400 of 9,000 orders)" protects you and the reader.'
    }
  ],
  exercises: [
    {
      id: 'who-is-missing-1',
      title: 'Does the sample fit the customers?',
      instructions: `<p>Ida asked customers in the newsletter how they like the new website. Compare the towns of those who answered with the towns of all customers.</p>
<ol><li><code>D2:D6</code>: the share of each town among <b>all customers</b> (column B).</li><li><code>E2:E6</code>: the share among the <b>answers</b> (column C).</li><li><code>F2:F6</code>: the difference, answers minus customers.</li></ol>`,
      kind: 'sheet',
      sheet: `Town | All customers | Answers | Share customers | Share answers | Difference
Saltmarsh | 1104 | 171
Oakford | 852 | 62
Westbury | 654 | 28
Northcote | 170 | 21
Elmhurst | 162 | 18
Total | =SUM(B2:B6) | =SUM(C2:C6)
!format B #,##0
!format D:F 0%
!width D 130
!width E 120
!input D2:F6`,
      goals: [
      { t: 'The share of all customers', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('D' + r, '=B' + r + '/B$7'))); } },
      { t: 'The share of the answers', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('E' + r, '=C' + r + '/C$7'))); } },
      { t: 'The difference', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('F' + r, '=E' + r + '-D' + r))); } }
    ],
      ask: [
      { q: 'What do you tell Ida?', options: [['The answers are fine, 300 is a lot', 'Many answers don\'t help if one group is missing.'], ['Saltmarsh is much too loud, and Westbury hardly answered. The result says little about Westbury', '57% instead of 38%, and 9% instead of 22%.'], ['The survey must be thrown away', 'No. But it must be read with care, or weighted, as Chapter 10 shows.']], answer: 1 }
    ],
      hint: '<code>B$7</code> keeps the row of the total when you fill the formula down.',
      solution: `D2: =B2/B$7
E2: =C2/C$7
F2: =E2-D2
fill D2:F2 to D3:F6`
    },
    {
      id: 'who-is-missing-2',
      title: 'The returned planes',
      instructions: `<p>A classic from the Second World War: engineers looked at planes that came back from a mission and marked where they had been hit. The wings had many holes, the engines hardly any. Where should the armour go?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nowhere, since the planes came back.', why: 'Those that came back did.' },
      { text: 'On the wings, since they are hit the most.', why: 'These planes came back in spite of the holes.' },
      { text: 'On the engines, because planes that were hit there didn\'t come back.', why: 'The missing planes are the answer. The statistician Abraham Wald pointed this out.' },
      { text: 'Everywhere the same.', why: 'Too heavy to fly.' }
    ],
      answer: 2,
      explain: 'The same thought for a shop: don\'t only ask what customers liked, ask what those saw who never came back.'
    }
  ],
  quiz: [
    { q: 'What is survivorship bias?', options: ['Old data is worse than new data', 'You only look at those who are left, and forget those who dropped out on the way', 'Healthy plants sell better', 'Large shops are over-represented'], answer: 1, explain: 'The unhappy ones have already left, so everybody you ask is happy.' },
    { q: '10,000 people answered a survey on your website. Is that enough to speak about all customers?', options: ['Yes, 10,000 is a lot', 'Not by itself: people who never use the website had no chance to answer', 'No, it has to be 50,000', 'Yes, if the website is well made'], answer: 1, explain: 'Size doesn\'t repair a group that is missing.' },
    { q: 'Which question gets the most useful answers?', options: ['"Don\'t you find our delivery wonderfully fast?"', '"Is our delivery fast and careful?"', '"How many days did your last delivery take?"', '"Why is our delivery so good?"'], answer: 2, explain: 'It pushes nobody, it asks one thing only, and it asks for something people know.' }
  ],
  project:
  {
    id: 'who-is-missing-p',
    title: 'Four claims with a hole',
    instructions: `<p>Write down for each claim who is missing, and how you would find out how large the hole is.</p>`,
    kind: 'decision',
    prompts: [{ label: '"People who follow us on Instagram spend 40% more than the others."', placeholder: 'Who is missing or different?', rows: 4 }, { label: '"Our long-time customers never complain about the prices."', placeholder: '...', rows: 4 }, { label: '"On average parcels arrive after 3.1 days", calculated from all parcels with a delivery date', placeholder: '...', rows: 4 }, { label: '"Nobody at Station Road has ever asked for a Monday opening."', placeholder: '...', rows: 4 }],
    checklist: ['For each claim I named a group that had no chance of being in the data', 'For the parcels I thought of those that never arrived', 'For at least two claims I wrote how to count the missing ones', 'I didn\'t write that the claims are wrong, only what they can\'t show'],
    model: `<p><b>Instagram.</b> People follow a shop that they already like. The spending may come first and the following second. Compare the same people before and after they followed.</p>
<p><b>Long-time customers.</b> Those who found it too expensive are no longer there. Look at the customers of 2024 who didn't come back, and ask 30 of them.</p>
<p><b>Parcels.</b> A parcel without a delivery date is not in the average: lost, still on the way, or not scanned. Count the orders without a date and how old they are. If the oldest are three weeks old, the true average is higher.</p>
<p><b>Monday.</b> Where would somebody have asked, and who would have written it down? Put a sheet on the counter for two weeks, or look at how many people open the website on Mondays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
