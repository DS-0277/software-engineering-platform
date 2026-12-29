/* Tools inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('mara-calls', {
    kind: 'sim',
    who: 'Mara', meters: { fit: ['Page and app agree', 90], trust: ['Mara\'s trust', 60], days: ['Days of reserve', 4, '', -6, 6] },
scenes: {
  a: { t: 'Monday', p: '"Orders should still be possible on Saturday morning until 7. Only for vegetables. Ines doesn\'t have to bake."', c: [
    { a: '"Sure!" You have it changed in the code at once.', e: 'fit-25 trust+5', r: 'It works. The page still says: Friday 18:00 for all.', later: [2, 'days-2 trust-10', 'A new session read the page and set vegetables back to Friday. "The code deviated from the spec, I\'ve corrected it."'] },
    { a: '"What happens at Ines\'s stall if an order comes in at 6:59?" Then page, test, code.', e: 'trust+8 days-1', r: 'She rings Ines. "Better 6:00." One sentence on the page, two new tests, half a day.' },
    { a: '"Too late, the spec is finished."', e: 'trust-15', r: 'The spec is there for the market, not the other way round.' } ] },
  b: { t: 'Tuesday', p: '"Could people also pay online? You\'d have it done in no time with your agents."', c: [
    { a: 'Have it built. The agent only needs an hour.', e: 'days-4 fit-20', r: 'An hour for the code. Then: test accounts, refunds, tax, a contract with the payment service.' },
    { a: '"It says \'Not included: online payment, this year\'. Has something changed?"', e: 'trust+6', r: '"No. I\'d just heard about it somewhere." It stays on the list for next year.' },
    { a: '"No."', e: 'trust-5', r: 'Right, but she wonders why.' } ] },
  c: { t: 'Wednesday', p: 'Tomas: his scales only show steps of 50 g. The spec says "any weight from 100 g".', c: [
    { a: 'The agent rounds quietly to 50 g.', e: 'fit-15 trust-6', r: 'Somebody orders 330 g and gets 350 g. Nowhere does it say that this is on purpose.' },
    { a: 'Change the sentence: "in steps of 50 g, because of the scales". Example: 330 g is refused, with a suggestion.', e: 'trust+6 fit+5 days-1', r: 'The test for 330 g is red, then green. Tomas nods.' },
    { a: 'Tomas should buy new scales.', e: 'trust-12', r: '"They cost $900."' } ] },
  d: { t: 'Thursday', p: 'An agent reports: "Spec and code contradict each other on the pick-up time: 12:00 and 13:00."', c: [
    { a: '"Then adapt the code to the spec."', e: 'trust-4 fit+3', r: 'As it happens, the page was right. This time.' },
    { a: 'Ask Mara which one is right. Then correct the wrong one.', e: 'trust+5 fit+10', r: '"12:00! Where does the 13 come from?" From a brief in October. The test for it was missing.' },
    { a: 'Ignore it.', e: 'fit-15', r: 'On Saturday at 12:30, somebody stands in front of an empty stall.' } ] },
  e: { t: 'Friday', p: '"And the colour of the button, please a bit warmer."', c: [
    { a: 'A new version of the spec, with a meeting.', e: 'days-2 trust-4', r: 'For a colour? The page has rules on it, not colours.' },
    { a: 'Just do it.', e: 'trust+4', r: 'One sentence, one line. Not everything has to go through the page.' } ] },
  z: { t: 'Saturday', p: 'The market opens.' }
},
ends: [[function (m) { return m.fit >= 85 && m.trust >= 70 && m.days >= 0; }, 'good', 'One truth', 'The page, the tests and the app say the same. The next session can rely on it.'], [function (m) { return m.fit >= 55 && m.trust >= 45; }, 'mixed', 'It holds, for now', 'The market is running. But the page no longer describes the app everywhere. Which call was it?'], [function () { return true; }, 'bad', 'Two truths', 'The app does one thing, the page says another, and every new session chooses for itself.']],
    goals: [
      { t: 'Reach Saturday with one single truth', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Whatever changes a rule goes through the page. What doesn\'t, doesn\'t.',
    solution: `2 2 2 2 2`
  });
})();
