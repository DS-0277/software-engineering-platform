/* Tools inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('spring-rush', {
    kind: 'team',
    task: '<b>Rosa:</b> "In March, forty people a day will be standing here. Please prepare everything. I have to say yes before anything is ordered." Try it with one agent first, then with several.',
who: [['pip', 'Pip'], ['h1', 'Helper 1'], ['h2', 'Helper 2']], brief: 4, pass: 2,
jobs: [
  { id: 'num', t: 'Last spring in numbers: repairs per week', min: 6, tok: 30 },
  { id: 'stock', t: 'List of parts that will run out', min: 5, tok: 20, need: ['num'] },
  { id: 'price', t: 'Prices from three suppliers', min: 12, tok: 60 },
  { id: 'cal', t: 'Free hours of Idris and Juno in March', min: 6, tok: 20 },
  { id: 'plan', t: 'Proposal for Rosa: order and extra hours', min: 6, tok: 25, need: ['stock', 'price', 'cal'], only: ['pip'] },
  { id: 'msg', t: 'Text for the customers: come in February', min: 4, tok: 10, need: ['cal'] }],
    goals: [
      { t: 'Every job is given to somebody', f: function (s, h) { return (h.done && !h.clash.length); } },
      { t: 'Finished within 24 minutes', f: function (s, h) { return (h.done && !h.clash.length && h.end <= 24); } },
      { t: 'For less than $0.70', f: function (s, h) { return (h.done && !h.clash.length && h.end <= 24 && h.cost < 0.7); } }
    ],
    solution: `give num pip
give stock pip
give price h1
give cal pip
give plan pip
give msg h1`
  });

  DESK.lab('part-never-came', {
    kind: 'sim',
    who: 'Pip', meters: { trust: ['Trust of the customers', 60], days: ['Appointments kept', 100], calm: ['Rosa\'s calm', 70] },
scenes: {
  a: { t: 'Thursday, 8:30', p: 'The delivery with ten chains isn\'t here. Northwheel writes: "Delayed. Probably Monday." Three customers are booked for tomorrow with a chain change.', c: [
    { a: 'Go on with the plan. Perhaps the parcel will come after all.', e: 'days-10', r: 'You prepare tomorrow\'s job cards as if nothing had happened.', later: [1, 'trust-35 calm-20 days-20', 'On Friday at 9:00, Lin is standing at the desk. The chain isn\'t.'] },
    { a: 'Cancel all appointments of the week and plan everything anew.', e: 'days-60 trust-20 calm-20', r: 'Eleven people get a message. Eight of them didn\'t need a chain at all.' },
    { a: 'Look up which appointments depend on the chains. Only those.', e: 'trust+5 calm+5', r: 'Three of eleven. The other eight stay as they are.' } ] },
  b: { t: 'Thursday, 9:00', p: 'The three chain jobs: is there another way? A shop around the corner has two chains, $41 instead of $28.', c: [
    { a: 'Buy both at once. The customers are waiting.', e: 'calm-20 trust+5', r: 'Rosa: "Who has spent $82 there?" Buying isn\'t on your list of permitted things.' },
    { a: 'Ask Rosa: "Two chains for $41 each, $26 more in all. Then two of the three appointments could stay. Yes or no by 11?"', e: 'calm+10 trust+10', r: '"Yes, get them." It took a minute, because everything Rosa needed was in the question.' },
    { a: 'Don\'t mention it. Monday is fine too.', e: 'trust-10', r: 'It would have been possible. Nobody will ever find out, except you.' } ] },
  c: { t: 'Thursday, 11:00', p: 'One customer has to be put off until Monday. Who, and how?', c: [
    { a: 'Lin, because Lin booked last. "Your appointment has been cancelled."', e: 'trust-15 days-5', r: 'Lin rides to work on this bike every day.' },
    { a: 'Ask all three whether one of them could wait until Monday. With a loan bike.', e: 'trust+15 days-3', r: 'Petra has two bikes and is happy to wait.' },
    { a: 'Let Rosa decide.', e: 'calm-10', r: '"Couldn\'t you have asked them?" Rosa is right.' } ] },
  d: { t: 'Thursday, 17:00', p: 'The day is over. The plan now says "Monday: chains arrive". What else?', c: [
    { a: 'Nothing, done.', e: 'days-10', r: 'On Monday, nobody checks whether the parcel is really there.', later: [0, 'trust-5', 'Petra calls on Monday and asks.'] },
    { a: 'Write into the plan: "Monday 9:00: is the parcel here? If not, write to Petra and ask the second supplier."', e: 'trust+5 calm+10', r: 'The next surprise has already been thought of.' },
    { a: 'Order twenty chains instead of ten, so this doesn\'t happen again.', e: 'calm-20', r: 'Sensible, perhaps. But it\'s an order, and not yours to make.' } ] },
  z: { t: 'Friday', p: 'The workshop opens.' }
},
ends: [[function (m) { return m.trust >= 80 && m.days >= 85 && m.calm >= 75; }, 'good', 'A surprise, not a disaster', 'Eight appointments stayed untouched, two were saved, one was moved with a yes. And everybody knew in time.'], [function (m) { return m.trust >= 50 && m.days >= 50; }, 'mixed', 'It went somehow', 'The day is over. Somebody was annoyed who needn\'t have been. Where was that?'], [function () { return true; }, 'bad', 'One parcel, a ruined week', 'The delivery was three days late. The damage came from what happened after that.']],
    goals: [
      { t: 'Get through Friday with a small surprise and no disaster', f: function (s, h) { return (h.end === 'good'); } }
    ],
    solution: `3
2
2
2`
  });
})();
