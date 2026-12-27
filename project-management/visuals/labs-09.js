/* Tools inside the lessons of chapter 9 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('timber-costs-more', {
    kind: 'sim',
    meters: { cost: ['Forecast at the end', 81000, '', 60000, 120000, '$'], trust: ['Rosa\'s trust', 65], quality: ['Quality', 80] },
scenes: {
  a: { t: '9 February', p: 'Tom calls: "The timber costs 22% more from the 15th. For us, that\'s $2,200." You have contingency money for exactly this risk.', who: 'Tom', c: [
    { a: 'Order today at the old price, and pay a deposit.', e: 'cost+300', f: 'ordered', r: '$300 for storing it. The timber is ours.' },
    { a: 'Wait and see. Prices also fall sometimes.', e: '', r: 'You read the timber news every morning.', later: [1, 'cost+3400', 'It has risen again. $3,400 more.'] },
    { a: 'Take thinner beams.', e: 'cost-400 quality-25', r: 'Tom looks at you for a long time.', later: [2, 'cost+5200 trust-10', 'The building office wants the calculated beams. Everything is exchanged.'] } ] },
  b: { t: '1 March, monthly forecast', p: 'You ask everybody: "What do you still need from today on?" Lee: "I think four days more than planned. About $2,000." The report is due.', who: 'Lee', c: [
    { a: 'You write: "Forecast $2,000 higher. Electricity takes longer. It\'s covered by the reserve."', e: 'cost+2000 trust+8', f: 'honest', r: '"Good to know," says Rosa. That\'s all.' },
    { a: 'You write: "Within the budget." You can still sort that out.', e: 'cost+2000', r: 'A quiet month.', later: [2, 'trust-25', 'Tess has added up the bills. "Since when have you known?"'] },
    { a: 'You ask Lee to manage with the old number.', e: 'cost+0', r: 'Lee says nothing more.', later: [1, 'cost+4500 quality-10 trust-5', 'Lee needed the four days anyway. In the end, on a Saturday, at the double rate, with one socket missing.'] } ] },
  c: { t: '2 April', p: 'The floor builder makes a mistake with the measurements: $3,100 more. It\'s his mistake, but he says you gave him the wrong drawing.', c: [
    { a: 'You look it up: he got the right drawing on 11 March, by mail. You show it to him, calmly, and offer to help with the van.', e: 'cost+200 trust+5', r: '"Damn. All right, that\'s on me."' },
    { a: 'You pay. No time for a fight.', e: 'cost+3100', r: 'He says thank you and is a little surprised.' },
    { a: 'You write a letter with your lawyer.', e: 'cost+1500 quality-10', r: 'The floor lies there half finished for ten days.' } ] },
  d: { t: '20 April', p: 'Rosa sees the forecast. "There\'s something left! Then let\'s take the good lamps after all, $2,600."', who: 'Rosa', c: [
    { a: '"There are three weeks to go, and the kitchen is still open. On 10 May I\'ll tell you what\'s really left, and then the lamps come first."', e: 'trust+5', r: '"Fair." She puts the picture of the lamps on the wall.' },
    { a: '"Gladly!"', e: 'cost+2600 trust+5', r: 'They look wonderful.', later: [1, 'cost+2400 trust-10', 'The extraction hood of the kitchen needs a stronger cable. $2,400, and the purse is empty.'] },
    { a: '"No, reserves aren\'t for lamps."', e: 'trust-8', r: 'Right, but it didn\'t have to sound like that.' } ] },
  end: { t: '14 May' }
},
ends: [
  [function (m) { return m.cost <= 90000 && m.trust >= 60 && m.quality >= 60; }, 'good', 'Within the budget, and nobody was surprised', 'The timber did cost more, and so did the electricity. But Rosa knew it before anybody asked. And next week she gets her lamps.'],
  [function (m) { return m.cost <= 90000; }, 'mixed', 'The money was enough', 'The number is right, and yet somebody is unhappy. Look at the moments at which something came to light that you had known before.'],
  [function () { return true; }, 'bad', 'More than $90,000', 'Tess has to go to the bank. It was no single large mistake, but four small ones that were found late.']
],
    goals: [
      { t: 'The forecast is $90,000 or less', f: function (s, h) { return (h.over && h.m.cost <= 90000); } },
      { t: 'Rosa\'s trust is at least 60, quality at least 60', f: function (s, h) { return (h.over && h.m.trust >= 60 && h.m.quality >= 60); } }
    ],
    hint: 'The cheapest moment to act is always the first one.',
    solution: `1
1
1
1`
  });
})();
