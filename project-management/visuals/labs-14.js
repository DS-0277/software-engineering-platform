/* Tools inside the lessons of chapter 14 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('first-release', {
    kind: 'sim',
    meters: { money: ['Money', 8000, '', 0, 8000, '$'], know: ['What we know', 10], love: ['Trust of the shop team', 60] },
scenes: {
  a: { t: 'Week 1', p: 'Everybody has ideas. Where do you begin?', c: [
    { a: 'Build the whole thing: list, order, payment, messages, care tips.', e: 'money-5200', f: 'big', r: 'After six weeks, much is 80% finished.', later: [1, 'know+5 love-10', 'Ida asks every week when she can try something.'] },
    { a: 'A sign on the counter for five days: "Order by phone? Leave your number."', e: 'money-60 know+20', f: 'sign', r: '41 of 190 customers leave their number. Most of them are under 50. Two write: "At last!"' },
    { a: 'A survey with 20 questions.', e: 'money-400 know+5', r: '83% say that they\'d "probably" use an app. They also say that they do sport three times a week.' } ] },
  b: { t: 'Week 2 to 3', p: 'What is the next question?', c: [
    { if: '!big', a: 'By hand: a web form for 12 plants, and Ida packs from a printed list.', e: 'money-500 know+20 love+10', f: 'hand', r: '23 orders in the first week. In nine of them the pot size is missing. Ida: "Good that I noticed that and not a computer."' },
    { if: 'big', a: 'Carry on, half of it is there already.', e: 'money-2000 know+0', r: 'The payment page needs a contract with the bank.' },
    { a: 'A logo and a name for the app.', e: 'money-900', r: '"FernFinder". Sounds nice.' },
    { a: 'Go straight to all four shops.', e: 'money-1500 know+5 love-20', r: 'In Oakford there is no space to store orders. Nobody had asked.' } ] },
  c: { t: 'Week 4 to 7', p: 'Mina can programme now. What goes into the first real version?', c: [
    { if: 'hand', a: '20 plants with pot size, ordering, "ready" on a list in the shop. Nothing else.', e: 'money-3200 know+15 love+10', f: 'app', r: 'It works from beginning to end. It looks simple, and nothing gets lost.' },
    { a: 'All 640 plants, but ordering comes later.', e: 'money-3500 know+3', r: 'A beautiful catalogue. Nobody can order anything.' },
    { a: 'Payment first, it\'s the hardest.', e: 'money-3800 know+5', r: 'It works. For an order that can\'t be placed.' } ] },
  d: { t: 'Week 8 to 9', p: '64 orders have come in. 12 weren\'t collected. What do you do?', c: [
    { if: 'app', a: 'Phone the 12: "Why didn\'t you come?"', e: 'money-50 know+15', r: 'Eight times: "I didn\'t know that it was ready." So the messages are worth more than the care tips. That\'s worth a lot of money.' },
    { a: 'Report: "64 orders, a success!"', e: 'know+0 love-10', r: 'Ida knows about the twelve. She says nothing in the meeting.' },
    { a: 'Build the care tips quickly.', e: 'money-900', r: 'Nice ones. Read by six people.' } ] },
  end: { t: 'Week 10: Rosa decides' }
},
ends: [
  [function (m) { return m.know >= 70 && m.money > 0; }, 'good', 'A good decision', 'You show four numbers and one surprise. Rosa approves the money, but for something different from what she had in mind in January: first the messages, then the second shop. And you have $4,190 left.'],
  [function (m) { return m.know >= 35; }, 'mixed', 'Half a picture', 'You know something. But the most important question is still open, and Rosa has to guess.'],
  [function () { return true; }, 'bad', 'Much built, little learned', 'Rosa asks: "Will people use it?" You have a beautiful piece of software and no answer.']
],
    goals: [
      { t: 'Knowledge of at least 70', f: function (s, h) { return (h.over && h.m.know >= 70); } },
      { t: 'At the end there is money left', f: function (s, h) { return (h.over && h.m.money > 0); } }
    ],
    hint: 'First find out whether anybody wants it. Then by hand. Only then programme.',
    solution: `2
1
1
1`
  });
})();
