window.LESSONS.push({
  id: 'choosing-projects',
  title: 'Choosing projects',
  summary: 'Scoring, balance and limits.',
  sections: [
    {
      heading: 'More good ideas than money',
      html: `
<p>Bad ideas are easy to turn down. Eight good ones with money for four are hard. If there's no procedure, then whoever's loudest, or was in Rosa's office last, will win.</p>
<p>A simple procedure:</p>
<ol><li><b>What has to be?</b> Law, safety. These come first, without points.</li><li><b>Score</b> the rest by three to five criteria that come from the strategy.</li><li><b>Limits:</b> money <i>and</i> people. The scarcest thing decides.</li><li><b>Balance:</b> not everything for the day after tomorrow, not everything for today. Not everything risky.</li><li><b>Say no,</b> with reasons, and with a date on which it'll be looked at again.</li></ol>
`
    },
    {
      heading: 'Points aren\'t the truth',
      html: `
<p>A score of 7.4 isn't "better" than 7.2. The points are there so that you <b>talk about the same things</b>: "Why do you give the van a 9 for customers?" If the result feels wrong, then a criterion's missing, or the feeling is. Find out which. And don't turn the weights until your favourite wins.</p>
`,
      tip: 'Never ask "Is this a good project?". Ask: "Is it better than the one that we\'d have to leave out for it?" That changes every conversation.'
    }
  ],
  exercises: [
    {
      id: 'choosing-projects-1',
      title: 'Score five ideas',
      instructions: `<p>Three criteria with weights: customers 50%, money 30%, how easy it is 20%. Work out the points, and which is the best value for its price.</p>`,
      kind: 'sheet',
      sheet: `Weight | . | 50% | 30% | 20%
Idea | Cost (thousand $) | Customers | Money | Easy | Points | Points per $10k
Collection shelves | 12 | 8 | 6 | 9 | . | .
Greenhouse roof | 45 | 4 | 5 | 6 | . | .
Plant evenings | 6 | 7 | 4 | 9 | . | .
Delivery van | 38 | 8 | 5 | 4 | . | .
Loyalty card | 20 | 6 | 7 | 5 | . | .
!format C1:E1 0%
!format F3:G7 0.0
!width A 170
!width B 150
!width G 130
!input F3:G7`,
      goals: [
      { t: 'Column F: points times weight, added up', f: function (s, h) { return ([3,4,5,6,7].every(r => h.is('F' + r, '=C' + r + '*$C$1+D' + r + '*$D$1+E' + r + '*$E$1'))); } },
      { t: 'Column G: points for every $10,000', f: function (s, h) { return ([3,4,5,6,7].every(r => h.is('G' + r, '=F' + r + '/B' + r + '*10'))); } }
    ],
      ask: [
      { q: 'Plant evenings get by far the most points per $10,000. The roof gets the fewest. The roof is leaking. What do you do?', options: [['Follow the numbers: evenings yes, roof no', 'Until it\'s raining on the evenings.'], ['Take the roof out of the list: it isn\'t a wish but a must. The points are for the others', 'First what has to be, then the points.'], ['Give the roof more points', 'Then you\'re bending the ruler.']], answer: 1 }
    ],
      solution: `F3: =SUMPRODUCT(C3:E3,$C$1:$E$1)
fill F3 to F4:F7
G3: =F3/B3*10
fill G3 to G4:G7`
    },
    {
      id: 'choosing-projects-2',
      title: 'Must, or wish?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Must', 'Wish'],
      items: [
      { text: 'New rules for tills from January', bucket: 'Must', why: '' },
      { text: 'The handrail that\'s come loose', bucket: 'Must', why: '' },
      { text: 'The contract for the server runs out in June', bucket: 'Must', why: '' },
      { text: 'The loyalty card', bucket: 'Wish', why: '' },
      { text: 'A nicer website', bucket: 'Wish', why: '' },
      { text: 'A third counter', bucket: 'Wish', why: '' }
    ]
    },
    {
      id: 'choosing-projects-3',
      title: 'Rosa\'s favourite',
      instructions: `<p>The robot that waters the plants got the fewest points. Rosa: "But I'd really like to have it!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"You may decide that. Then the collection shelves would have to wait. Is it worth that to you?"', why: 'She\'s the owner. You show her the price.' },
      { text: '"The points say no."', why: 'Points don\'t own the company.' },
      { text: '"Good, both!"', why: 'With which money?' },
      { text: '"Then we\'ll give it a 10 for customers."', why: 'From now on, nobody will believe the points.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What comes first when choosing projects?', options: ['The one with the most points', 'What has to be, because of law or safety', 'The cheapest', 'The boss\'s favourite'], answer: 1, explain: 'Then comes the scoring.' },
    { q: 'What are points good for?', options: ['They decide for you', 'They make you talk about the same criteria and show the reasons', 'They\'re exact', 'They show who\'s right'], answer: 1, explain: '7.4 isn\'t truer than 7.2.' },
    { q: 'You\'ve got enough money, but only two developers. What limits the portfolio?', options: ['The money', 'The developers: the scarcest thing decides', 'Nothing', 'The strategy'], answer: 1, explain: 'That\'s why there are two limits in the lab.' }
  ],
  project:
  {
    id: 'choosing-projects-p',
    title: 'Choose for yourself',
    instructions: `<p>Five wishes for the coming year, and not enough money or time for all of them.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What has to be?', placeholder: '...', rows: 4 }, { label: '2. Three criteria with weights that add up to 100%', placeholder: '...', rows: 4 }, { label: '3. The points, and your limit (money or evenings)', placeholder: '...', rows: 4 }, { label: '4. What do you say no to, and until when?', placeholder: '...', rows: 4 }],
    checklist: ['The must is separate', 'I didn\'t change the weights afterwards', 'There\'s a clear no, with a date'],
    model: `<p><b>Must:</b> new brakes ($210).</p>
<p><b>Criteria:</b> joy 50%, lasts 30%, little work 20%.</p>
<p><b>Points:</b> balcony garden 8.1; guitar lessons 7.6; new sofa 5.9; trip to Lisbon 7.4; pizza oven 4.8. <b>Limit:</b> 40 free evenings. Balcony takes 12, guitar 40!</p>
<p><b>No:</b> guitar, until autumn, then I'll look again. Pizza oven: for good. (Sorry, Lee.)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
