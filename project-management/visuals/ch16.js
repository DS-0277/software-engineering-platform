/* Chapter 16: backlogs and user stories. */
(function () {
  'use strict';
  var j = function (q, a, o) { return { q: q, options: o, answer: a }; };
  BENCH.judge('repair-the-story', { word: 'Story', items: [
    j('"As a user, I want a filter, so that I can filter."', 1, [['Fine as it is', 'Why does somebody want to filter?'], ['"As Ida on a Saturday, I want to see only today\'s orders, so that I find the customer standing in front of me"', 'A person, a situation, a real reason.'], ['"As a user, I want a very good filter"', 'Now it\'s very good and we still don\'t know why.']]),
    j('"As a developer, I want to update the library to version 8."', 2, [['Fine as it is', 'The form is there, but nobody gets anything out of it.'], ['"As a customer, I want version 8"', 'No customer has ever wanted that.'], ['Call it a task: "Update the library, because the old one gets no security fixes after June"', 'Honest, with a reason. It doesn\'t have to be a story.']]),
    j('"As a customer, I want an app with which I can do everything."', 0, [['That\'s an epic, or a dream. Split it: what does the customer want to do first?', 'For example: see whether the fern is there before leaving.'], ['Estimate it: 100 points', 'And then?'], ['Put it at the top, it\'s important', 'Nobody could start tomorrow morning.']]),
    j('"As Ida, I want a red button at the top right, 40 pixels, with a shadow."', 1, [['Perfect, everything clear', 'Clear, but why a button?'], ['Ask what it\'s for: "so that I notice a new order while I\'m serving"', 'Then perhaps a sound is better than a button.'], ['Add the colour code', 'Even more solution, still no reason.']]),
    j('"As a customer, I want a message when my order is ready, so that I don\'t come too early."', 0, [['Good. Talk about it: how, how fast, what if there\'s no signal?', 'Now the conversation begins. That\'s what the card is for.'], ['There\'s a lot missing, write two pages', 'The conversation is missing, not the pages.'], ['Too small', 'Small is good.']]),
    j('"As a customer I want to see orders, cancel them, pay, and rate plants, so that it\'s convenient."', 2, [['Fine, four birds with one stone', 'And finished only when the last one is finished.'], ['Leave out the "so that"', 'It\'s weak, but that\'s not the main problem.'], ['Make four stories of it, each with its own reason', 'Then cancelling can be in the shop next week.']])
  ], end: 'A real person, a real reason, small enough. And whatever isn\'t a story may be called something else.' });
  BENCH.judge('slice-the-cake', { word: 'Cut', items: [
    j('Your first piece of "Order plants with the phone" should be ...', 2, [['The database for plants, customers and orders', 'The base, without cream. Nobody can taste it.'], ['The design of all screens', 'The icing, without a cake underneath.'], ['One plant, one button, Ida gets it as a line in a list', 'A thin slice, but with everything in it.']]),
    j('Paying is large: card, on account, vouchers, refunds. What first?', 0, [['Pay by card, the normal case', 'Normal case first. The others are slices of their own.'], ['A framework for all kinds of payment', 'A layer. Useful for something that perhaps never comes.'], ['Vouchers, they\'re the hardest', 'The hardest first can make sense if you need to learn something. But is that what you want to know?']]),
    j('The till should hand over orders automatically. Nobody knows whether it can do that.', 1, [['Estimate: 13 points', 'An invented number.'], ['One day of trying it out (a spike). Meanwhile Ida types it in by hand', 'You learn, and customers can order anyway.'], ['Wait for the maker\'s answer', 'He\'s on holiday.']]),
    j('Station Road works differently from Mill Lane. How do you cut?', 0, [['First everything for Mill Lane, then see what\'s different at Station Road', 'A cut along places. After the first, you\'ll know more about the second.'], ['Build a system with 40 settings', 'For three shops?'], ['Half of the functions for both', 'Then neither of them can work with it.']]),
    j('"Search for plants" is still 8 points. Which piece goes first?', 2, [['Search with suggestions, typing mistakes and photos', 'That\'s the whole thing, only with more words.'], ['The search index', 'Nobody sees anything of it.'], ['Search by name only', 'Simple first. Perhaps that\'s enough for 20 plants!']])
  ], end: 'Thin, through all layers, and somebody can use it. If you can only say "imagine that", you\'ve cut the wrong way.' });
  BENCH.judge('points-or-hours', { word: 'Situation', items: [
    j('The team is choosing how much fits into the next sprint.', 0, [['Points are good for this', 'Compare with what was finished in the last sprints.'], ['Hours are better', 'Possible, but estimating to the hour takes longer and isn\'t more accurate.'], ['Neither', 'You need some measure, even if it\'s only the number of cards.']]),
    j('Tess wants to write an invoice to a partner for Mina\'s work.', 1, [['Points', 'Nobody pays in points.'], ['Hours', 'What was worked is billed, so you need real hours.'], ['Neither', 'Tess needs something for the invoice.']]),
    j('The boss wants to know who the best developer is.', 2, [['Points per person', 'From tomorrow nobody will help anybody.'], ['Hours per person', 'Then the slowest wins.'], ['Neither. Ask what the question is really about', 'Work is a team result. Numbers per person destroy it.']]),
    j('Two electricians are coming to the café for a fixed date.', 1, [['Points', 'The electrician looks at you kindly.'], ['Hours or days', 'Known work, a booked date: days are clear here.'], ['Neither', 'They need to know how long.']]),
    j('Nobody knows whether the till can talk to the app.', 2, [['13 points', 'A number for not knowing.'], ['20 hours', 'Even more exact, just as invented.'], ['Neither. One day for finding out, then estimate', 'A spike has a fixed length instead of an estimate.']]),
    j('All stories are about the same small size: one to two days.', 2, [['Points anyway', 'You can. It costs time and gives you hardly anything.'], ['Hours', 'What for?'], ['Neither. Simply count them', 'Seven finished per sprint. That\'s all you need.']]),
    j('Rosa: "When will ordering be finished?"', 0, [['Points (or counting) and the speed so far, and from that a range', 'Lesson 18.3 shows how.'], ['Add up all the hours', 'That forgets waiting, illness and Mondays.'], ['Neither, agile has no dates', 'Rosa has rent to pay.']])
  ], end: 'Points: for the team\'s own planning. Hours: for invoices and appointments. Counting: often enough.' });

  var S = SITE, TC = ['mustard', 'teal', 'rose', 'lake', 'moss'], NAMES = ['find', 'choose', 'order', 'collect', 'care'], act = {}, all = {}, r, c;
  for (c = 0; c < 5; c++) {
    act['h' + c] = ['t_sticky', { x: -4.0 + c * 1.8, z: -0.9, s: 1.0, tint: 'persimmon', vis: 0, info: ['Step: ' + NAMES[c], 'The backbone: what a customer does.'] }];
    for (r = 0; r < 3; r++) act['s' + r + c] = ['t_sticky', { x: -5.2 + ((r * 5 + c) * 0.37) % 1.5, z: 1.0 + ((r * 5 + c) * 0.53) % 2, s: 0.8, tint: TC[(r + c) % 5], info: ['A story', 'One of many in the backlog.'] }];
  }
  var place = function (r, c, more) { var o = { x: -4.0 + c * 1.8, z: 0.3 + r * 0.95 + (r > 0 ? 0.35 : 0), hop: 0.3 }; for (var k in (more || {})) o[k] = more[k]; return o; };
  for (c = 0; c < 5; c++) all['h' + c] = { vis: 1, hop: 0.4, tag: NAMES[c], tone: 'persimmon' };
  var rows = function (list) { var o = {}; list.forEach(function (r) { for (var c = 0; c < 5; c++) o['s' + r + c] = place(r, c); }); return o; }, tint = function (r, t) { var o = {}; for (var c = 0; c < 5; c++) o['s' + r + c] = { tint: t }; return o; };
  var strip = function (z, t) { return ['plank', { x: -0.4, z: z, s: 1.0, sx: 5, tint: t, vis: 0 }]; };
  act.ann = ['ann', { x: 5.0, z: -0.6, s: 0.75, ry: -0.6, tag: 'Ida', tone: 'rose' }];
  act.ben = ['ben', { x: 5.2, z: 1.6, s: 0.75, ry: -0.9, tag: 'Mina', tone: 'lake' }];
  act.flag = ['t_flag', { x: 4.4, z: 0.5, s: 0.7, tint: 'moss', vis: 0 }];
  KT3D.lab('wall-of-cards-3d', {
    set: 'projectroom', view: { dist: 13.2, pitch: 0.62, y: 0.4, z: 1.0 }, actors: act,
    scenes: [
      { tab: 'From the pile to the map', start: ['A pile', 'Fifteen stories on the floor. All of them right, and nobody sees how they belong together.'], steps: [
        { t: 'The backbone', p: 'What does a customer do, from left to right? <b>Find, choose, order, collect, care for.</b> Read it aloud: it tells a story.', do: all },
        { t: 'Put the stories under it', p: 'Each story goes under its step, the most important at the top. Now you can see where there\'s a gap, and where there\'s too much.', do: S.mix(rows([0, 1, 2]), { ann: { idle: 'nod' }, ben: { idle: 'nod' } }) },
        { t: 'Draw the first line', p: 'Only the top row: one simple thing for <b>each</b> step. It works from finding to caring for the plant. This is release 1.', do: S.mix(tint(0, 'moss'), { flag: { vis: 1, hop: 0.4, tag: 'release 1', tone: 'moss' }, s12: { tag: 'later', tone: 'plum' } }) },
        { t: 'Customers try it out', p: 'After two weeks you know: nobody finds the counter for collecting. A card moves up, another one down. The map lives.', do: { s13: { x: 2.3, z: 0.3, hop: 0.6, tag: 'where is the counter?', tone: 'persimmon', tint: 'persimmon' }, s12: { tag: '' } } }
      ] },
      { tab: 'One step, perfect', start: ['A pile', 'The same stories. This time, you begin with finding, and want to make it perfect.'], steps: [
        { t: 'Search, filters, photos', p: 'Under "find" there\'s everything anybody could think of.', do: S.mix(all, { s00: place(0, 0, { tint: 'moss' }), s10: place(1, 0, { tint: 'moss' }), s20: place(2, 0, { tint: 'moss' }), h1: { tag: '' }, h2: { tag: '' }, h3: { tag: '' }, h4: { tag: '' } }) },
        { t: 'Six weeks later', p: 'Finding is wonderful. The rest is empty.', do: { h0: { tag: 'perfect', tone: 'moss' }, h1: { tint: 'red', tag: '' }, h2: { tint: 'red', tag: 'missing', tone: 'red' }, h3: { tint: 'red', tag: 'missing', tone: 'red' }, h4: { tint: 'red' }, ann: { idle: 'shake' } }, pop: ['red', 'Flow broken: nobody can order', 'One step is perfect, four are missing. After six weeks, no customer has ordered a single plant, and you\'ve learned nothing about collecting.', 0, 'Draw a line across'] }
      ] }
    ]
  });
})();
