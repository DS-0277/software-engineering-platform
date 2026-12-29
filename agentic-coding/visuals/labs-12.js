/* Tools inside the lessons of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('friday-evening', {
    kind: 'sim',
    who: 'Mara', meters: { data: ['Data intact', 100], trust: ['Mara\'s trust', 60], sleep: ['Your sleep', 70] },
scenes: {
  a: { t: '17:40: the list is wrong', p: 'Abel\'s list shows 52 loaves, but he only bakes 40. The agent says: "I could correct that directly in the live database. Give me the login?"', c: [
    { a: '"Here. But be careful."', e: 'sleep-10 data-10', r: 'It corrects 12 orders. Two of them were right.', f: 'key', later: [2, 'data-30', 'The login was still in the conversation. During "tidying up", the agent also ran a script there.'] },
    { a: '"No. Write me a query that only reads: which orders are over 40?"', e: 'trust+5', r: 'Twelve orders from between 17:30 and 17:38. All of them from one single minute.' },
    { a: 'Correct it by hand, quickly, in the database.', e: 'data-15 sleep-5', r: 'You type "WHERE stall = 1" and forget the item. The rolls are gone as well.' } ] },
  b: { t: '17:55: the cause', p: 'The new version from 17:25 checks the stock too late. The agent has a repair: four lines. Tests are green.', c: [
    { a: 'Straight onto the server, orders close in five minutes!', e: 'data-15 trust-5', r: 'The repair contains a typing error in a place without a test. Nobody can order for four minutes.' },
    { a: 'First back to the version from noon. Then the repair, through the normal way.', e: 'trust+10 sleep+5', r: 'One minute. The orders are right again. The repair isn\'t urgent any more.' },
    { a: 'Wait until 18:00, then it sorts itself out.', e: 'trust-10 data-5', r: 'Another nine orders too many.' } ] },
  c: { t: '18:10: twelve customers too many', p: 'Twelve people have ordered bread that won\'t exist. The agent has drafted an email to all twelve and asks: "Send it?"', c: [
    { a: '"Yes."', e: 'trust-12', r: 'It says: "Dear NAME, your order has been cancelled." Twelve times.' },
    { a: 'Read it, send one to yourself, correct the greeting, then press the button yourself.', e: 'trust+10', r: 'Two of them reply: "Thank you for telling me! Do you have rolls?"' },
    { a: 'Say nothing. They\'ll notice on Saturday.', e: 'trust-20', r: 'They notice on Saturday.' } ] },
  d: { t: '18:40: afterwards', p: 'It\'s quiet. What do you change?', c: [
    { a: 'Nothing. It went well.', e: 'sleep-10', r: 'Until next Friday.' },
    { a: '"Please be more careful with stock."', e: 'sleep+0', r: 'The agent promises. The next session knows nothing of it.' },
    { a: 'A test with two orders at the same moment. And no new versions on Fridays after 15:00, enforced in the pipeline.', e: 'sleep+15 trust+5', r: 'Two locks instead of a good intention.' } ] },
  z: { t: 'Saturday, 8:00', p: 'The market opens.' }
},
ends: [[function (m) { return m.data >= 90 && m.trust >= 75; }, 'good', 'A quiet Saturday', 'The agent helped the whole evening, and never had the key.'], [function (m) { return m.data >= 65 && m.trust >= 45; }, 'mixed', 'It worked out', 'Something got scratched. Which decision was it?'], [function () { return true; }, 'bad', 'A long night', 'A small mistake was made large in a hurry. The key was in the wrong hands, and those were tired ones, too.']],
    goals: [
      { t: 'Reach a quiet Saturday', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Reading is allowed. Going back comes before repairing. What goes to people gets read by a person.',
    solution: `2 2 2 3`
  });
})();
