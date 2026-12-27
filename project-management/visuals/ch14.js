/* Chapter 14: agile foundations. */
(function () {
  'use strict';
  var S = SITE;
  KTINFO.sheet('values-and-principles', { title: 'The Agile Manifesto on one page', sub: 'February 2001, 17 authors. Both sides have value; the left counts more when they collide.', c: 'teal', blocks: [
    { title: 'Four values', cards: [{ title: 'People and talking', text: 'over processes and tools. Walk over and ask before you fill in a form.', c: 'teal' }, { title: 'Something that works', text: 'over comprehensive documentation. A list that can be used says more than 80 pages about it.', c: 'persimmon' }, { title: 'Working with the customer', text: 'over negotiating contracts. You want the same thing.', c: 'lake' }, { title: 'Answering change', text: 'over following a plan. The plan was made when you knew less.', c: 'moss' }], n: 2 },
    { title: 'The twelve principles, in short', list: [['For customers', 'Deliver something valuable early and often, in weeks rather than months. Welcome changes, even late ones.'], ['For working together', 'Business people and developers work together daily. Talk face to face. Trust motivated people and give them what they need.'], ['For the work', 'Working software is the main measure of progress. Keep a pace that you could keep up for ever. Good technique makes you quick.'], ['For staying light', 'Simplicity: the art of not doing work. Teams organise themselves. Look back regularly, and change something.']] },
    { note: 'Principles in our own words. The original has twelve sentences and is worth reading.' }
  ] });
  var CUST = [['ann', -0.2], ['postie', 1.6], ['cleo', 3.4]], A = { mina: ['ben', { x: -4.3, z: 1.4, s: 0.85, ry: 0.9, tag: 'Mina', tone: 'teal', info: ['Mina', 'Builds the app.'] }], phone: ['t_phone', { x: -2.6, z: 1.3, s: 1.15, tint: 'mustard', tag: 'version 1', tone: 'mustard', info: ['The app', 'Small, but it works from beginning to end.'] }], cal: ['t_calendar', { x: -4.6, z: 3.1, s: 0.8, tint: 'lake', tag: 'week 1', tone: 'lake' }], sum: ['t_sticky', { x: -2.4, z: 3.1, s: 1.05, tint: 'rose', vis: 0 }] };
  CUST.forEach(function (c, i) { A['c' + i] = [c[0], { x: c[1], z: 0.2 + i * 0.25, s: 0.85, ry: -0.5, tint: null, info: ['A customer', 'Knows what they need when they see it.'] }]; });
  KT3D.lab('app-in-the-shop-3d', {
    set: 'projectroom', view: { dist: 13.6, pitch: 0.5, y: 0.7, z: 0.8 }, actors: A,
    scenes: [
      { tab: 'Three short loops', start: ['Week 1', 'The first version can do one thing: show 20 plants.'], steps: [
        { t: 'Week 2: hand it over', p: '"Please find a fern." The customer types the word "fern". There is no search. <b>They look for the photo of their neighbour\'s plant.</b>', do: { phone: { x: -1.0, z: 1.5 }, c0: { idle: 'nod', tag: 'where is the photo?', tone: 'persimmon' }, cal: { tag: 'week 2' } } },
        { t: 'Learn and adjust', p: 'So: large photos instead of a search. Two days of work, and one planned function dropped.', do: { phone: { x: -2.6, z: 1.3, tint: 'teal', tag: 'version 2: photos', tone: 'teal' }, c0: { idle: '', tag: '' }, sum: { vis: 1, tag: 'learned: photos', tone: 'rose' } } },
        { t: 'Week 4: the next one', p: '"Please order two." It works. "And when may I come?"', do: { phone: { x: 0.8, z: 1.6 }, c1: { idle: 'nod', tag: 'when is it ready?', tone: 'persimmon' }, cal: { tag: 'week 4' } } },
        { t: 'Week 6: three people, no questions', p: 'With "ready from 16:00" on it, everybody manages alone. Three loops, and it has become something else than the plan of week 1.', do: { phone: { x: 2.6, z: 1.7, tint: 'moss', tag: 'version 3: ready at', tone: 'moss' }, c1: { tag: '' }, c2: { idle: 'nod' }, c0: { idle: 'nod' }, sum: { tag: 'learned: "ready at"', tint: 'moss', tone: 'moss' }, cal: { tag: 'week 6', tint: 'moss', tone: 'moss' } } }
      ] },
      { tab: 'One long loop', start: ['Week 1', 'Everything is planned: search, account, points, care tips. "We\'ll show it when it\'s finished."'], steps: [
        { t: 'Week 5', p: 'Mina builds, and it grows. The customers don\'t know anything about it.', do: { phone: { s: 1.5, tag: '9 functions', tone: 'mustard' }, cal: { tag: 'week 5' } } },
        { t: 'Week 10: the great day', p: 'Everybody gets it at the same time.', do: { phone: { x: 0.8, z: 2.1, s: 1.7, tag: '14 functions', tone: 'mustard' }, cal: { tag: 'week 10', tint: 'mustard', tone: 'mustard' } } },
        { t: '"Where are the photos?"', p: 'The same question as in week 2. Only now, nine weeks are built on top of it.', do: { c0: { idle: 'shake', tag: 'no photos?', tone: 'red' }, c1: { idle: 'shake' }, c2: { idle: 'shake', tag: 'when is it ready?', tone: 'red' }, phone: { tint: 'red', tag: '', idle: 'shake' }, cal: { tint: 'red', tone: 'red' } }, pop: ['red', 'Flow broken: ten weeks without a customer', 'The first question came on the first day of use. It could have come in week 2, for two days of work.', 0, 'Try short loops'] }
      ] }
    ]
  });
  BENCH.judge('which-one-mattered', { word: 'Round', items: [
    { q: 'After six weeks, the teams report. Who gets the next money?', table: { head: ['', 'Team A', 'Team B'], rows: [['Delivered', '9 functions', '2 functions'], ['On time', 'yes', 'one week late'], ['Calls to the shop per day', '31, before 30', '12, before 30']] }, options: [['Team A: 9 functions on time', 'And what has changed for Ida? One call more.'], ['Team B: 12 calls instead of 30', 'Two functions, but the right ones. That\'s what the money was for.'], ['Both the same', 'Then the result wouldn\'t matter.']], answer: 1 },
    { q: 'The café team has a goal: "Hold four training days by June." All four took place. Guests still wait 11 minutes. Was the goal reached?', options: [['Yes, four of four', 'On paper. The goal was an output.'], ['The goal was the wrong one', 'Better: "Guests wait at most 5 minutes by June." Training may be one way.'], ['No, five are needed', 'More of what didn\'t work?']], answer: 1 },
    { q: 'Which of these key results describes an outcome?', options: [['"Messages are live by 1 May"', 'A date for a function.'], ['"Of ten orders, nine are collected on the same day"', 'Who does what, and how much. How the team gets there is open.'], ['"All 640 plants have a photo"', 'Work done. Does anybody find their plant sooner?']], answer: 1 },
    { q: 'The search has been live for two months. 4 of 380 customers use it. What now?', options: [['Improve the search', 'For four people?'], ['Ask some of the 376 how they find their plant, and then perhaps take it out', 'Perhaps they simply scroll through the photos. Then the search only costs maintenance.'], ['Nothing, it has been paid for', 'It goes on costing: every change to the list has to be tested with the search too.']], answer: 1 }
  ], end: 'What was made is easy to count. What has changed is what counts.' });
  var TFD = ['True', 'False', 'It depends'], j = function (q, a, w) { return { q: q, options: TFD.map(function (t, i) { return [t, w[i]]; }), answer: a }; };
  BENCH.judge('true-false-depends', { word: 'Sentence', items: [
    j('"Agile projects have no end date."', 1, ['Many have a very firm one: the festival, for example.', 'Date and money can be fixed. Then the scope moves.', 'It doesn\'t depend. A date is always possible.']),
    j('"Agile is cheaper."', 2, ['If the direction is already certain, the loops only cost extra.', 'If it keeps you from building the wrong thing, it\'s much cheaper.', 'On how uncertain the direction is.']),
    j('"With agile, customers must have time."', 0, ['Without somebody who looks at it and decides, there is nothing to learn.', 'Who would tell you that you\'re wrong?', 'How much, that depends. But none at all doesn\'t work.']),
    j('"Agile means that requirements may change every day."', 1, ['Then nobody would finish anything.', 'Within a sprint, the goal stays. The backlog may change.', 'There are rules for it, see Chapter 15.']),
    j('"You can use it for a building as well."', 2, ['The foundation?', 'The menu, the terrace, the furniture: why not?', 'Parts of it, yes. The parts that are cheap to change.']),
    j('"An agile team needs no project manager."', 2, ['Money, suppliers, permissions, other teams: somebody has to do that.', 'In a single Scrum team, there is no such role.', 'On what is around the team. In a hybrid project, the job is there under one name or another.']),
    j('"Documentation is part of it."', 0, ['As much as somebody will need, no more.', 'Look at the manifesto: "there is value in the items on the right".', 'Only how much depends.']),
    j('"Agile teams are always small."', 2, ['One team, yes: usually ten people or fewer.', 'There are large ones made of many small teams (Chapter 19).', 'On whether you mean one team or a whole company.']),
    j('"Whoever does Scrum is agile."', 1, ['With a fixed scope for twelve months?', 'You can hold all the meetings and learn nothing.', 'Scrum helps. But it\'s no proof.']),
    j('"You find mistakes sooner."', 0, ['If you show it early to real people.', 'That\'s exactly what the short loops are for.', 'Only if nobody looks at the results. Then it isn\'t agile.'])
  ], end: 'Four times "it depends". Beware of everybody who never says that.' });
})();
