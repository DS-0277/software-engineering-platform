window.LESSONS.push({
  id: 'choosing-a-supplier',
  title: 'Choosing a supplier',
  summary: 'Requests, scoring and fairness.',
  sections: [
    {
      heading: 'Ask so that you can compare',
      html: `
<p>Three kitchen builders send three offers: "Complete, $14,000", "Machines $9,800 plus work", and eleven pages with every screw. They can't be compared, and that's your fault, because you asked: "What would it cost?"</p>
<p>Large companies know three letters for that:</p>
<ul><li><b>RFI</b> (request for information): "What is there, and who can do it?"</li><li><b>RFQ</b> (request for quotation): "We know exactly what we want. How much?"</li><li><b>RFP</b> (request for proposal): "Here's our problem. How would you solve it, and for how much?"</li></ul>
<p>Even for a small project, one page is worth it: what we need, by when, what must be included, <b>in which form</b> the price is to be given, and how we'll choose.</p>
`
    },
    {
      heading: 'First the criteria, then the offers',
      html: `
<p>Decide on the criteria and their weights <b>before</b> you open the offers. Otherwise you'll find, quite by chance, that the most important thing is what your favourite does best.</p>
<p>Four to six criteria are enough: price, experience, date, service, impression. Each gets a weight (together 100%), each offer gets points from 1 to 5. <b>Weighted sum</b>, finished.</p>
<p>And in front of it, there are <b>knock-out criteria</b>: whoever can't deliver by 20 April needs no points.</p>
`
    },
    {
      heading: 'Fair, also to the losers',
      html: `
<ul><li>Everybody gets the same information. If one asks a question, all of them get the answer.</li><li>Nobody hears what the others offer.</li><li>Whoever is related to a bidder, or gets gifts from them, says so and doesn't take part in the decision.</li><li>Whoever loses gets a short, honest reason. In three years you'll need them again.</li></ul>
`,
      tip: 'Call two former customers of the winner. One question is enough: "What was it like when something went wrong?"'
    }
  ],
  exercises: [
    {
      id: 'choosing-a-supplier-1',
      title: 'The weighted sum',
      instructions: `<p>Knock-out: delivery by 20 April. Work out the total points of each kitchen builder, but "out" for whoever is too late.</p>`,
      kind: 'sheet',
      sheet: `Criterion | Weight | Hansen | Kitchen Pro | Nord
Price | 35% | 3 | 5 | 2
Experience | 25% | 5 | 3 | 5
Service | 25% | 4 | 2 | 5
Impression | 15% | 4 | 3 | 4
Day of delivery in April | . | 16 | 14 | 28
.
Points
Result
!format B2:B5 0%
!format C8:E8 0.00
!width A 220
!width D 120
!input C8:E9`,
      goals: [
      { t: 'Row 8: weight times points, added up', f: function (s, h) { return (['C','D','E'].every(c => h.is(c + '8', '=SUMPRODUCT($B$2:$B$5,' + c + '2:' + c + '5)'))); } },
      { t: 'Row 9: "out" if the day is later than 20, otherwise the points', f: function (s, h) { return (['C','D','E'].every(c => h.is(c + '9', '=IF(' + c + '6>20,"out",SUMPRODUCT($B$2:$B$5,' + c + '2:' + c + '5))'))); } }
    ],
      ask: [
      { q: 'Kitchen Pro is the cheapest. Why does Hansen win?', options: [['By chance', 'Work it out by hand.'], ['Because of the date', 'Both are on time.'], ['Because price counts for only 35%, and Hansen is clearly better in the other three', 'With 70% for the price, it would be the other way round. That\'s why the weights are fixed beforehand.']], answer: 2 }
    ],
      hint: '<code>=SUMPRODUCT($B$2:$B$5,C2:C5)</code>, and <code>=IF(C6&gt;20,"out",C8)</code>.',
      solution: `C8: =SUMPRODUCT($B$2:$B$5,C2:C5)
fill C8 to D8:E8
C9: =IF(C6>20,"out",C8)
fill C9 to D9:E9`
    },
    {
      id: 'choosing-a-supplier-2',
      title: 'The basket',
      instructions: `<p>One bidder sends you a basket with wine and cheese, worth $120, "just like that", a week before the decision. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Send it back with thanks, tell Rosa, and note it down.', why: 'Then the decision stays clean, for everybody.' },
      { text: 'Eat it and choose somebody else.', why: 'Now you\'ve got two problems.' },
      { text: 'Ask the others for a basket as well.', why: 'Fair, in a way.' },
      { text: 'Keep it. It doesn\'t influence you.', why: 'Everybody believes that of themselves. And how would it look?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'You have a problem and are open about the solution. What do you send out?', options: ['RFI', 'RFQ', 'RFP', 'An invoice'], answer: 2, explain: 'Request for proposal: proposals for a solution with a price.' },
    { q: 'When do you decide on the weights of the criteria?', options: ['After the first look at the offers', 'Before anybody opens an offer', 'At the end, if there\'s a tie', 'The supplier decides'], answer: 1, explain: 'Otherwise the weights follow the favourite.' },
    { q: 'What\'s a knock-out criterion?', options: ['The most important criterion with the highest weight', 'A condition without which an offer isn\'t looked at any further', 'The highest price', 'A bad impression'], answer: 1, explain: 'No points can make up for it.' }
  ],
  project:
  {
    id: 'choosing-a-supplier-p',
    title: 'One page for three offers',
    instructions: `<p>Write a request with which three suppliers send you comparable offers. For the kitchen, a move, a painter.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What we need, and by when', placeholder: '...', rows: 4 }, { label: '2. What must be included in the price', placeholder: '...', rows: 4 }, { label: '3. In which form should the price come?', placeholder: '...', rows: 4 }, { label: '4. Knock-out criteria, then criteria with weights (together 100%)', placeholder: '...', rows: 4 }, { label: '5. By when do they get an answer, and from whom?', placeholder: '...', rows: 4 }],
    checklist: ['The weights are fixed before the first offer arrives', 'Offers can be laid side by side', 'The knock-out criteria are really knock-out', 'The losers get an answer'],
    model: `<p><b>We're looking for:</b> a painter for a flat, 64 m², empty from 3 to 9 August.</p>
<p><b>Included:</b> covering, filling holes, two coats, taking away the rest, tax.</p>
<p><b>Price:</b> one total, plus the price for an hour for extra work.</p>
<p><b>Knock-out:</b> not free in the week from 3 August. No insurance.</p>
<p><b>Criteria:</b> price 40%, former customers 35%, guarantee 15%, impression 10%.</p>
<p><b>Answer:</b> Everybody hears from me by 10 July, also with a no.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
