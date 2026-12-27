/* Chapter 24: AI, sustainability and ethics. */
(function () {
  'use strict';
  var S = SITE, j = function (q, a, o, more) { var r = { q: q, options: o, answer: a }; Object.keys(more || {}).forEach(function (k) { r[k] = more[k]; }); return r; };
  BENCH.judge('a-better-request', { word: 'Request', items: [
    j('"Write a risk list."', 1, [['"Please write a very good risk list."', 'For which project?'], ['"We\'re building a wooden café, 46 m², March to May, on a slope beside a school. 15 risks as a table: cause, event, effect. Ask me if anything\'s missing."', 'Now it knows what could slide.'], ['"Write a risk list like a professional."', 'It will. For any project in the world.']]),
    j('"Summarise this." (with nine pages of minutes)', 2, [['"Summarise this in more detail."', 'Then it\'ll be nine pages again.'], ['"Summarise this nicely."', 'How does nice help Rosa?'], ['"In five lines for Rosa, who wasn\'t there: what was decided, what does she have to do, by when?"', 'Reader, purpose, length.']]),
    j('"Here are all the sick notes of the team. Who\'s going to be missing in May?"', 0, [['Don\'t send it at all', 'Health data of colleagues. And nobody can predict that anyway.'], ['Leave out the surnames', 'With seven people, everybody knows who\'s meant.'], ['Ask for a table', 'The form isn\'t the problem.']]),
    j('"Is our plan good?"', 1, [['"Is our plan really good?"', 'It\'ll say yes. It likes to be nice.'], ['"You\'re a sceptical bank employee. Which five questions would you ask about this plan, and where is it weakest?"', 'Now it has a role in which it\'s allowed to disagree.'], ['"Give our plan a mark."', 'A 2. And now?']]),
    j('The answer is too long and too formal. What do you do?', 2, [['Start again from scratch', 'Why? It already knows the context.'], ['Shorten it yourself, and grumble', 'Possible. But you\'ve got help.'], ['"Half as long. Without the introduction. The way you\'d talk to a neighbour."', 'The first answer is a draft. Keep talking.']])
  ], end: 'Task, context, for whom, form, what not. And then keep talking.' });
  BENCH.spot('find-six-mistakes', { text: '<b>Your notes:</b> Floor finished on Tuesday. Oven comes on 20 May, 6 days after the opening. $58,200 spent, forecast $88,900. Noor ill until Friday. Rosa has to decide on the hired oven ($650) by 21 April.<br><b>The assistant made this of it.</b> Which cells aren\'t right?', head: ['Topic', 'What it wrote', 'What it added'], rows: [
    ['Floor', 'Finished on Tuesday', 'Accepted by the authority'], ['Oven', 'Slight delay', 'Comes on 20 May'], ['Costs', '$58,200 spent', 'Forecast $98,900'], ['Team', 'Complete and motivated', 'All tasks assigned'], ['Decision', 'Hired oven, $650', 'By the end of April'], ['Outlook', 'Opening on 14 May', '92% of cafés open on time (study)']
  ], wrong: { '0,2': 'There\'s nothing about an authority in the notes. Invented, and dangerous, because it sounds so normal.', '1,1': 'Smoothed over. Six days after the opening isn\'t slight, it\'s red.', '2,2': '$88,900. A single digit, and Tess has a bad night.', '3,1': 'Noor\'s ill. It likes to be pleasant.', '4,2': 'By 21 April! At the end of April, it would be too late.', '5,2': 'Which study? Look for it. If you can\'t find it, out with it.' }, end: 'Invented, smoothed over, a digit, left out, inexact, a study that nobody can find. It took two minutes. Without them, your name would have been under it.' });
  var K = ['A fixed rule', 'AI prepares, you check', 'Leave it with people', 'Stop doing it'], k = function (q, a, w) { return j(q, a, K.map(function (t, i) { return [t, w[i]]; })); };
  BENCH.judge('automate-or-not', { word: 'Job', items: [
    k('Every Friday at 14:00, remind everybody to update their cards.', 0, ['When Friday, then message. Finished.', 'What is there to check?', 'You\'re not an alarm clock.', 'It does help.']),
    k('Write the first draft of the status report from the board.', 1, ['A rule can copy numbers, but it can\'t say what they mean.', 'It gathers, you put it right and add what isn\'t on the board.', 'You could. But the first half hour is only copying.', 'Rosa really reads it.']),
    k('Tell Lee that his work has to be done again.', 2, ['"When defective, then message." Ouch.', 'He\'d notice.', 'Go over. With a coffee.', 'It has to be said.']),
    k('Copy the numbers from the board into a table that nobody\'s opened since autumn.', 3, ['Then it\'ll be filled reliably for nobody.', 'Even more effort for nobody.', 'It\'s a waste of you.', 'The cheapest automation in the world.']),
    k('When an order\'s ready, the customer gets a message.', 0, ['Always the same, clear, at once. With an "ask us" number in it.', '40 messages a day, all the same?', 'That\'s what Ida was doing until now, and she kept forgetting.', 'Customers love it.']),
    k('Decide which of three applicants gets the job.', 2, ['By which rule?', 'May help you to sort questions. But the decision, and the reasons for it, are yours. In many places, the law sees it that way, too.', 'People decide about people.', 'You do need somebody.']),
    k('Search 300 customer comments for the most common topics.', 1, ['Rules only find the words that you already know.', 'It finds groups in a minute. You read 30 of them yourself, to see whether it\'s right.', 'Three days of reading. Possible, but you won\'t do it.', 'They\'re worth their weight in gold.'])
  ], end: 'Often, the same, clear: a rule. Language and sorting: AI with a check. People: people. And some things: not at all.' });
  var A = S.mix(S.cafe(-1.2, -0.7, 0.92, 7), {
    ann: ['ann', { x: -4.8, z: 1.4, s: 0.8, ry: 0.7, tag: 'Rosa', tone: 'rose', info: ['Rosa', 'Will be running the café for the next thirty years.'] }],
    bricks: ['bricks', { x: 3.2, z: -0.9, s: 1.2, tag: 'bricks', tone: 'persimmon', info: ['Bricks', 'New ones, or those from the old barn.'] }], oven: ['oven', { x: 3.1, z: 1.0, s: 1.15, tag: 'oven', tone: 'mustard', info: ['The oven', 'Runs for about 15 years.'] }], table: ['t_table', { x: 0.9, z: 2.3, s: 0.95, tint: 'mustard', tag: 'tables', tone: 'moss', info: ['Tables', 'Screwed or glued?'] }],
    cal: ['t_calendar', { x: 5.1, z: 3.3, s: 0.85, tint: 'lake', tag: 'today', tone: 'lake' }] });
  for (var i = 0; i < 6; i++) A['c' + i] = ['coin', { x: 4.6 + (i % 2) * 0.55, z: -0.7 + Math.floor(i / 2) * 0.55, s: 1.05, tint: 'gold', vis: 0, info: ['Money for electricity and repairs', 'It\'s paid every year.'] }];
  var pay = function (n, tag, tone) { var o = S.set('c', n, { vis: 1 }); o['c' + (n - 1)] = { vis: 1, tag: tag, tone: tone }; for (var q = 0; q < n - 1; q++) o['c' + q].tag = ''; return o; };
  KT3D.lab('greener-cafe-3d', {
    set: 'cafesite', view: { dist: 14.4, pitch: 0.46, y: 0.9, z: 0.6 }, actors: A,
    scenes: [
      { tab: 'For thirty years', start: ['Three decisions in February', 'Bricks, oven, tables. You ask each time: <b>what does it cost over the whole life?</b>'], steps: [
        { t: 'The bricks', p: 'The old barn at Oakford is being pulled down. Its bricks cost only the transport, and they don\'t have to be fired again.', do: { bricks: { hop: 0.4, tint: 'moss', tag: 'from the old barn', tone: 'moss' }, ann: { idle: 'nod' } } },
        { t: 'The oven', p: '$1,700 dearer, but $440 less every year. Rosa calculates, and nods.', do: { oven: { hop: 0.3, tint: 'moss', tag: 'uses less', tone: 'moss' }, bricks: { tag: '' } } },
        { t: 'The tables', p: 'Screwed instead of glued. If a leg wobbles, a new leg comes, and not a new table.', do: { table: { hop: 0.3, tint: 'moss', tag: 'can be repaired', tone: 'moss' }, oven: { tag: '' } } },
        { t: 'Ten years later', p: 'Little has been paid for electricity and repairs. The walls tell a story that guests like to hear.', do: S.mix(pay(2, 'little to pay', 'moss'), { cal: { tag: 'in 10 years', tint: 'moss', tone: 'moss' }, table: { tag: '' } }) }
      ] },
      { tab: 'As cheap as possible', start: ['The same three decisions', 'The only question today: what\'s cheapest on the day of purchase?'], steps: [
        { t: 'Everything on special offer', p: 'New bricks, the cheap oven, glued tables. The project ends $2,400 under budget. Applause!', do: { bricks: { tag: 'new' }, oven: { tag: 'on offer', tone: 'mustard' }, table: { tag: 'glued', tone: 'mustard' }, ann: { idle: 'nod' } } },
        { t: 'After three years', p: 'The first tables wobble and can\'t be repaired. The oven is eating electricity.', do: S.mix(pay(4, 'electricity, repairs', 'persimmon'), { cal: { tag: 'in 3 years' }, table: { tint: 'red', tag: 'wobbles', tone: 'red', idle: 'shake' }, bricks: { tag: '' }, oven: { tag: '' } }) },
        { t: 'After ten years', p: 'All the tables have been bought twice. The oven has cost more in electricity than it did to buy, several times over.', do: S.mix(pay(6, 'paid again and again', 'red'), { cal: { tag: 'in 10 years', tint: 'red', tone: 'red' }, oven: { tint: 'red', tag: 'the dearest one', tone: 'red' }, ann: { idle: 'shake' } }), pop: ['red', 'Flow broken: only the purchase price was compared', 'The project was cheap, the café is expensive. The decision was made in one afternoon in February.', 0, 'Calculate over the whole life'] }
      ] }
    ]
  });
})();
