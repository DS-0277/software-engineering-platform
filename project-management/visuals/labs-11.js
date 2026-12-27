/* Tools inside the lessons of chapter 11 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('spend-the-risk-money', {
    kind: 'sim',
    meters: { money: ['Money for measures', 3000, '', -5000, 3000, '$'], late: ['Days late', 0, '', 0, 40], calm: ['Calm in the team', 60] },
scenes: {
  a: { t: 'January: the timber', p: 'A single sawmill, 30% chance of two weeks late. The roof is on the critical path.', c: [
    { a: 'Reduce: order today and pay for storage, $400.', e: 'money-400 calm+5', r: 'It lies dry under a roof from the middle of February.', f: 'wood' },
    { a: 'Accept: it\'ll be all right.', e: '', r: 'You save $400.', later: [1, 'late+9 calm-10', 'The sawmill has a broken blade. Nine days.'] },
    { a: 'Avoid: build the walls in brick.', e: 'money-1900 late+4', r: 'Safe from the sawmill. Tom has to draw everything again.' } ] },
  b: { t: 'February: the chairs', p: 'The colour that Ida likes might be sold out: 40%. There are twelve other colours.', c: [
    { a: 'Accept. Write it on the list and go on.', e: 'calm+5', r: 'It took you nine seconds. Good.' },
    { a: 'Reduce: reserve them for $350.', e: 'money-350', r: 'They\'re the right colour. The $350 will be missing somewhere else.' },
    { a: 'Share: a contract with a penalty.', e: 'money-600 calm-5', r: 'The lawyer costs more than the chairs.' } ] },
  c: { t: 'March: the emergency exit', p: 'Ms Lind might ask for a second one: 50%. In April it would mean opening the wall: $2,800 and 8 days. What now?', c: [
    { a: 'Go to her today with the drawing and ask.', e: 'calm+5', r: '"With 30 seats, yes. Put it on the north side." The wall isn\'t built yet: $300.', later: [0, 'money-300', 'A door instead of a window.'] },
    { a: 'Don\'t wake sleeping dogs.', e: '', r: 'A quiet month.', later: [1, 'money-2800 late+8 calm-15', 'The inspection, 20 April: "Where is the second exit?"'] },
    { a: 'Put $2,800 aside, just in case.', e: 'money-2800', r: 'Now you\'re insured against a question that you could have asked.' } ] },
  d: { t: 'April: the oven', p: '35% chance that it comes ten days late. It\'s made to order, nothing can be hurried.', c: [
    { a: 'Plan B: reserve a rental oven, $200. Trigger: no delivery note by 9 April, then rent it.', e: 'money-200 calm+5', r: '9 April: no delivery note. You rent it, without a discussion.', later: [1, 'money-700 late+1', 'The rental oven is there on time.'] },
    { a: 'Call every day.', e: 'calm-10', r: 'The lady on the phone knows your voice.', later: [1, 'late+10', 'It comes ten days late. She\'s sorry.'] },
    { a: 'Share: demand a penalty.', e: 'money+0', r: 'They sign: $50 for each day.', later: [1, 'late+10 money+500', 'Ten days late. You get $500 and have no oven.'] } ] },
  e: { t: 'May: the opening day', p: '45% chance of rain. 200 people are expected, 30 seats inside.', c: [
    { a: 'Reduce: borrow two large tents from the fire brigade, $100 and a crate of lemonade.', e: 'money-100 calm+10', r: 'It drizzles. Nobody leaves.' },
    { a: 'Avoid: postpone the opening.', e: 'late+14 calm-20', r: 'After the festival. The one date that mattered.' },
    { a: 'Share: insurance against rain, $900.', e: 'money-900', r: 'It rains, the insurance pays, and 170 people go home.' } ] },
  end: { t: 'Afterwards' }
},
ends: [
  [function (m) { return m.late <= 5 && m.money >= 0; }, 'good', 'Open on time', 'You spent money where it was worth it, and nothing on the chairs. Of the five answers, one was "accept", and it was the right one.'],
  [function (m) { return m.late <= 5; }, 'mixed', 'On time, but dear', 'The café is open, only the money for measures wasn\'t enough. Which measure was dearer than its risk?'],
  [function () { return true; }, 'bad', 'Every surprise had been announced', 'None of the five came out of the blue. Each of them stood on your list beforehand.']
],
    goals: [
      { t: 'At most 5 days late', f: function (s, h) { return (h.over && h.m.late <= 5); } },
      { t: 'The money for measures was enough', f: function (s, h) { return (h.over && h.m.money >= 0); } }
    ],
    hint: 'Ask first whether a question or a phone call would settle it. That\'s the cheapest measure of all.',
    solution: `1
1
1
1
1`
  });

  DESK.lab('refresh-the-register', {
    kind: 'doc',
    title: 'Risk 6: the oven',
facts: '<b>What you know on 18 March</b><ul><li>In the register it says: "Risk: oven. Likelihood: medium. Owner: team. Measure: keep an eye on it."</li><li>The oven is made to order. There is only one maker, and he delivers in 8 to 11 weeks. Ordered on 1 February.</li><li>Without the oven, the kitchen can\'t be accepted (planned for 16 April).</li><li>Omar ordered it and knows the maker.</li><li>Rental: $200 for reserving, $700 if we use it. Must be reserved by 25 March.</li><li>The maker always sends a delivery note one week before.</li></ul>',
parts: [
  { id: 'risk', label: 'The risk in one sentence', hint: 'Because ..., the oven may ..., so that ...', rows: 3, need: [[{ all: ['because', 'may', 'so that'] }, 'Cause, event and effect (because ... may ... so that)'], [['kitchen', 'accept', 'opening', '16 april', 'april 16'], 'What it does to the project']] },
  { id: 'owner', label: 'Owner', hint: 'One name', rows: 1, need: [[['omar'], 'A person who can do something about it'], [{ not: ['team', 'all', 'everybody'] }, 'Not a group']] },
  { id: 'do', label: 'Measure and date', hint: 'What, how much, until when', rows: 2, need: [[['rent', 'rental'], 'What we do'], [['$', '200'], 'What it costs'], [{ date: true }, 'By when']] },
  { id: 'trig', label: 'Trigger', hint: 'What do we see, on which day, and what happens then?', rows: 2, need: [[['delivery note', 'note'], 'A sign that can be seen'], [{ date: true }, 'A date']] }
],
check: ['Would somebody who takes over tomorrow know what to do?', 'Is the measure in the plan as a task?'],
    solution: `risk: Because the oven is made to order and only one maker delivers it in 8 to 11 weeks, it may come after 9 April, so that the kitchen can't be accepted on 16 April.
owner: Omar
do: Omar reserves a rental oven for $200 by 24 March. If we use it, it costs another $700.
trig: If there is no delivery note by 9 April, noon, Omar takes the rental oven, without asking again.`
  });
})();
