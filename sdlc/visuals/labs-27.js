/* Tools inside the lessons of chapter 27 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('careful-what-you-count', {
    kind: 'sim',
    who: 'The team', meters: { trust: ['Trust', 70], value: ['What customers get', 50], show: ['The number', 50] },
scenes: {
  a: { t: 'January', p: 'Mira: "An investor asks how productive we are. Can we count something?"', c: [
    { a: 'Lines of code per person. It\'s in Git already', e: 'show+30 value-15 trust-15', r: 'In February, there are 40% more lines. Jonas has unrolled a loop.' },
    { a: 'First ask: what do you want to be able to decide with it?', e: 'trust+10', r: 'Mira thinks for a moment. "Whether we should hire somebody. And where it gets stuck."' },
    { a: 'You can\'t measure that', e: 'trust-5', r: 'Then somebody else chooses the number. Lines of code.' } ] },
  b: { t: 'April', p: '"Then let\'s take the finished tickets per week, and whoever has the most gets a bonus."', c: [
    { a: 'Good, everybody understands that', e: 'show+25 trust-25 value-15', r: 'Nobody helps Elif any more. You don\'t get a ticket for helping.' },
    { a: 'As a number for the whole team, together with "how many wishes came back as faults", without a bonus', e: 'show+10 trust+10 value+15', r: 'Two numbers that keep an eye on each other. And they belong to everybody.' },
    { a: 'With a bonus, but secretly', e: 'trust-35', r: 'It takes three days until everybody knows about it.' } ] },
  c: { t: 'July', p: 'The lead time has risen from 4 to 9 days. Mira: "Who\'s slowing us down?"', c: [
    { a: 'Show the number per person', e: 'trust-25', r: 'Elif is at the end of the chain, so she\'s "the slowest". She updates her CV.' },
    { a: '"Not who, but where. Let\'s look at two tickets together."', e: 'trust+15 value+15', r: 'They wait for five days for a review. Because everybody\'s working alone on their own ticket.' },
    { a: 'Change the way it\'s calculated', e: 'show+20 value-10', r: 'The number\'s lovely again. The customers don\'t notice anything of it.' } ] },
  d: { t: 'October', p: 'The numbers are good. Hana says: "The customers aren\'t any happier, though."', c: [
    { a: 'The numbers are good, so it\'ll be fine', e: 'value-10 trust-5', r: 'Watermelon: green outside, red inside.' },
    { a: 'Take a look at what people get: do they finish booking? Do they come back? And drop one of the old numbers', e: 'value+20 trust+10', r: 'Two of the four new functions are hardly used. In November, you build less, and the right things.' },
    { a: 'Ask Hana to be more positive', e: 'trust-20', r: 'Hana says nothing more. That\'s the most expensive number of all.' } ] },
  z: { t: 'December', p: 'Mira looks at the page with the numbers.' }
},
ends: [[function (m) { return m.trust >= 100 && m.value >= 95; }, 'good', 'Four numbers that start conversations', 'You asked for the decision behind the number, counted as a team, looked for places instead of people, and checked with the customers.'], [function (m) { return m.trust >= 60; }, 'mixed', 'It\'s all right, but somebody has started breeding snakes', 'Try again: which number was about individual people?'], [function () { return true; }, 'bad', 'A wonderful curve, and three people have handed in their notice', 'Try again. First ask: what do we want to decide with it?']],
    goals: [
      { t: 'Reach the end with numbers that start conversations', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Always the answer that asks about the reason, counts for the team, looks for the place, and thinks of the customers.',
    solution: `2 2 2 2`
  });

  DESK.lab('review-meeting', {
    kind: 'sim',
    who: 'The round', meters: { open: ['Openness', 50], deep: ['How deep you get', 10] },
scenes: {
  a: { t: 'The first sentence', p: 'Everybody\'s sitting. What do you say?', c: [
    { a: '"So, Jonas, what happened there?"', e: 'open-25', r: 'Jonas goes red. "I forgot it. Won\'t happen again." The meeting would be over.' },
    { a: '"Everybody did what made sense at the time. Today we want to find out how it was possible. Let\'s start with the times."', e: 'open+20 deep+10', r: 'Jonas looks up.' },
    { a: '"Things like that happen. Let\'s not talk about it for long."', e: 'open+5 deep-5', r: 'And in July, it happens again.' } ] },
  b: { t: 'The timeline', p: '20:45: change live. 21:04: alarm. 21:18: booking works again. Mira: "Why does anybody bring something live on a Saturday evening?"', c: [
    { a: '"Yes, why, Jonas?"', e: 'open-20', r: '"Because it was finished." Silence.' },
    { a: '"Good question. What made it look safe?"', e: 'open+15 deep+20', r: 'Jonas: "The pipeline was green. And Rosa was waiting for it." Two causes in one sentence.' },
    { a: '"We\'ll forbid that from now on"', e: 'deep-5', r: 'The solution before the cause. Often wrong, always quick.' } ] },
  c: { t: 'Why was it green?', p: 'Priya: "The tests set up their database from scratch. There, the column\'s always there."', c: [
    { a: '"Then the tests are bad"', e: 'open-10', r: 'Elif: "They found 40 faults this month."' },
    { a: '"So nobody tries out the change on a copy of the old tables. Who knew that?"', e: 'open+10 deep+25', r: 'Kofi, quietly: "I did. I mentioned it in March. Then came the fair." That\'s how you find the real gap.' },
    { a: '"Let\'s write 200 more tests"', e: 'deep+0', r: 'All with the new tables.' } ] },
  d: { t: 'What helped?', p: 'Hana: "Only eleven minutes. It could\'ve been an entire weekend."', c: [
    { a: '"We\'re here to talk about mistakes"', e: 'open-10', r: 'And you don\'t get to hear why it went so quickly.' },
    { a: '"Right! What made it so quick?"', e: 'open+10 deep+10', r: 'The alarm on bookings, the way back that had been practised. Both are to stay.' },
    { a: '"Luck"', e: 'deep-5', r: 'It wasn\'t luck. It was Kofi\'s work in April.' } ] },
  e: { t: 'What do we change?', p: 'There are nine suggestions on the board.', c: [
    { a: 'All nine', e: 'deep-10', r: 'In August, two are done, and nobody knows which.' },
    { a: 'Two: the pipeline tries it on a copy (Kofi, 11 June), and Rosa sees when something\'s planned (Noor, 4 June)', e: 'open+10 deep+20', r: 'Two gaps closed, two names, two dates.' },
    { a: '"Everybody has to be more careful"', e: 'deep-15', r: 'Everybody nods. Nothing changes.' } ] },
  z: { t: '10:45', p: 'Jonas stays behind for a moment. "Thanks. I\'d expected something else."' }
},
ends: [[function (m) { return m.open >= 100 && m.deep >= 85; }, 'good', 'The gap is closed, and next time somebody will speak up in March', 'You asked how, not who. You found what had been known for months, and what went well.'], [function (m) { return m.open >= 50; }, 'mixed', 'A friendly meeting, but the gap\'s still there', 'Try again: ask once more what made it look safe.'], [function () { return true; }, 'bad', '"Jonas will be more careful"', 'Try again. The first sentence decides on everything that you get to hear.']],
    goals: [
      { t: 'Reach the end in which the gap is closed', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'No names in your questions. Ask what made it look safe, and what helped. At the end: two points, with name and date.',
    solution: `2 2 2 2 2`
  });
})();
