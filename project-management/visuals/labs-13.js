/* Tools inside the lessons of chapter 13 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('payment-page', {
    kind: 'sheet',
    sheet: `. | Build | Buy
One-time cost | 9000 | 600
Fixed cost a month | 220 | 15
Cost per order | 0.10 | 0.55
Months | 36 | 36
Orders a month | 400 | 400
.
Cost over all months
.
From how many orders a month are both the same?
!format B2:C3 $#,##0
!format B4:C4 $0.00
!format B8:C8 $#,##0
!format B10 0
!width A 330
!input B8:C8
!input B10`,
    goals: [
      { t: 'Row 8: one-time, plus months times (fixed cost plus orders times cost per order)', f: function (s, h) { return (['B','C'].every(c => h.is(c + '8', '=' + c + '2+' + c + '5*(' + c + '3+' + c + '6*' + c + '4)'))); } },
      { t: 'B10: difference of the one-time and fixed costs, divided by the difference per order over all months', f: function (s, h) { return (h.is('B10', '=((B2+B5*B3)-(C2+C5*C3))/(C5*C4-B5*B4)')); } }
    ],
    ask: [
      { q: 'We expect 400 orders a month in the first year. What do you recommend?', options: [['Neither', 'Then nobody can pay.'], ['Build: it\'s cheaper per order', 'Look at row 8.'], ['Buy. Only from about 975 orders a month would building be cheaper, and it takes Mina away for three weeks', 'If it ever gets that far, you can still change.']], answer: 2 }
    ],
    hint: 'B8 <code>=B2+B5*(B3+B6*B4)</code>. B10 <code>=((B2+B5*B3)-(C2+C5*C3))/(C5*C4-B5*B4)</code>.',
    solution: `B8: =B2+B5*(B3+B6*B4)
C8: =C2+C5*(C3+C6*C4)
B10: =((B2+B5*B3)-(C2+C5*C3))/(C5*C4-B5*B4)`
  });

  DESK.lab('the-late-kitchen', {
    kind: 'sim',
    meters: { days: ['Days to spare', 10, '', -20, 20], rel: ['Relationship with Hansen', 60], money: ['Reserve', 2500, '', -5000, 5000, '$'] },
scenes: {
  a: { t: '6 April', p: 'Ten days until delivery. No news. What do you do?', c: [
    { a: 'Wait for the 16th. It\'s in the contract.', e: 'days-4', r: 'On the 16th nothing comes. Hansen: "Didn\'t my colleague call you?"' },
    { a: 'Call: "Can I come by on Thursday and look at the cupboards?"', e: 'days+0 rel+5', f: 'seen', r: 'In the workshop: the cupboards are standing there. The hood is missing. "It comes from Italy. Perhaps on the 20th."' },
    { a: 'Write a letter: "We remind you of the penalty in paragraph 9."', e: 'rel-20 days-2', r: '"Then we\'ll communicate only in writing from now on." He takes his time.' } ] },
  b: { t: 'The hood', p: 'It won\'t be there before the 27th. Hansen is embarrassed. "I ordered it too late. But I also waited nine days for your answer about the colour."', who: 'Hansen', c: [
    { a: '"That\'s your problem."', e: 'rel-20 days-6', r: 'True, half true. He now looks for more things that are your fault.' },
    { a: '"That\'s true about the colour. What can be installed without the hood?"', e: 'days-2 rel+15', r: '"Everything, if the electrician comes twice." You agree: cupboards on the 16th, hood on the 27th. You write it down in two lines.' },
    { a: 'Cancel the contract and look for another builder.', e: 'days-20 rel-40 money-2000', r: 'The next one can come in June.' } ] },
  c: { t: '19 April', p: 'Hansen sends a bill: "Second trip of the electrician, $380."', c: [
    { a: 'Refuse. It\'s his delay.', e: 'rel-10', r: 'Right, on paper. The second trip is postponed "for reasons of planning".', later: [1, 'days-4', 'The electrician comes four days later.'] },
    { a: 'Half each. Nine days were our fault. And from now on, extras only if they\'re agreed beforehand.', e: 'money-190 rel+10', r: '"Fair enough." Both sign the note.' },
    { a: 'Pay everything, to keep the peace.', e: 'money-380 rel+5', r: 'And next week another small bill arrives.', later: [1, 'money-450', '"Additional material, $450."'] } ] },
  d: { t: '29 April, acceptance', p: 'Everything stands. One drawer jams and a strip is missing. Hansen would like the last third of the money.', c: [
    { a: 'Pay everything. He has worked hard.', e: 'rel+5', r: 'The strip is never fitted. He really does mean to come.', later: [0, 'days-1', 'You fit it yourself.'] },
    { a: 'Pay nothing until everything is perfect.', e: 'rel-15 days-1', r: '$4,300 for a strip. He feels blackmailed.' },
    { a: 'Write both points down, with the date 4 May. Pay all but $200.', e: 'rel+10', r: 'He comes on 3 May, with the strip and a cake.' } ] },
  end: { t: '7 May' }
},
ends: [
  [function (m) { return m.days >= 0 && m.rel >= 60 && m.money >= 0; }, 'good', 'Accepted, and a coffee together', 'Ms Lind signs. Hansen says: "If anything\'s the matter, call me." Two years from now, on a Sunday in July, this sentence will be worth more than the penalty.'],
  [function (m) { return m.days >= 0; }, 'mixed', 'The kitchen stands', 'On time, but nobody would like to work with the other again. At the first repair, you\'ll notice it.'],
  [function () { return true; }, 'bad', 'Too late', 'You were often right. The kitchen isn\'t finished all the same.']
],
    goals: [
      { t: 'The kitchen is accepted in time', f: function (s, h) { return (h.over && h.m.days >= 0); } },
      { t: 'The relationship is at 60 or more, and the reserve holds', f: function (s, h) { return (h.over && h.m.rel >= 60 && h.m.money >= 0); } }
    ],
    hint: 'Look early, own up to your own part, write down agreements in two lines.',
    solution: `2
2
2
3`
  });

  DESK.lab('the-question-list', {
    kind: 'doc',
    title: 'Questions for the supplier: booking system',
facts: '<b>What you know</b><ul><li>30 seats, 6 people work with it, later perhaps 25 in all shops.</li><li>Saturday is the most important day.</li><li>Names and telephone numbers of guests are stored in it.</li><li>The offer: "from $12 per person per month, 99.5% available, contract for 24 months".</li></ul>',
parts: [
  { id: 'price', label: 'Price', hint: 'What will it cost in three years?', rows: 2, need: [[['25', 'more people', 'all shops', 'per person'], 'What happens with more people'], [['raise', 'increase', 'three years', '3 years', 'rise'], 'How the price may change']] },
  { id: 'sla', label: 'When it stands still', hint: 'Availability and help', rows: 2, need: [[['saturday', 'weekend'], 'Our most important day'], [['how fast', 'how quickly', 'how long', 'hours', 'minutes'], 'How fast somebody helps']] },
  { id: 'data', label: 'Data', hint: 'Whose, where, who may see it?', rows: 2, need: [[['where'], 'Where it is stored'], [['who'], 'Who may read it'], [['delete', 'deleted', 'erase'], 'What happens to it at the end']] },
  { id: 'out', label: 'Getting out', hint: 'Notice and taking the data along', rows: 2, need: [[['notice', 'cancel', 'end the contract', 'leave'], 'How we end it'], [['export', 'take our data', 'csv', 'format'], 'How we get our data out'], [['24', 'shorter', 'month'], 'The 24 months']] }
],
check: ['Could the answers be written into the contract?', 'Have I asked a customer who left them?'],
    solution: `price: What does it cost per person if 25 people work with it, and by how much may the price rise in the next three years?
sla: If it stands still on a Saturday at noon, how fast does somebody answer, and what do we get back?
data: Where are the names of our guests stored, and who may read them? Will they be deleted after the end of the contract?
out: How do we cancel, and in which format can we export all of our data? Is there a shorter contract than 24 months?`
  });
})();
