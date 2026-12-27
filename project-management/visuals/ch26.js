/* Chapter 26: programmes and portfolios. */
(function () {
  'use strict';
  var S = SITE, el = KTLAB.el || function (t, a, k) { var e = document.createElement(t); Object.keys(a || {}).forEach(function (n) { if (n === 'text') e.textContent = a[n]; else if (n === 'html') e.innerHTML = a[n]; else if (n.slice(0, 2) === 'on') e.addEventListener(n.slice(2), a[n]); else e.setAttribute(n, a[n]); }); (k || []).forEach(function (c) { e.appendChild(c); }); return e; };
  var j = function (q, a, o) { return { q: q, options: o, answer: a }; }, road = function (a, b, t) { return ['road', { a: a, b: b, tint: t || 'mustard', sx: 0.6 }]; };
  var card = function (x, tint, tag, info, more) { return S.at('t_sticky', x, 2.7, tint, tag, info, Object.assign({ s: 1.15 }, more)); };
  KT3D.lab('table-map-3d', {
    set: 'projectroom', view: { dist: 13.6, pitch: 0.58, y: 0.4, z: 0.9 }, actors: {
      ann: ['ann', { x: -2.0, z: -1.5, s: 0.8, ry: 0.4, tag: 'Rosa', tone: 'rose', info: ['Rosa', 'Looks after the whole: which ones, how many, what for?'] }],
      port: ['t_table', { x: 0.2, z: -1.2, s: 1.3, tint: 'plum', tag: 'portfolio', tone: 'plum', info: ['The portfolio', 'Everything the company does. Are we doing the right things?'] }], purse: ['bucket', { x: 2.5, z: -1.3, s: 0.9, tint: 'mustard', tag: 'money', tone: 'mustard', info: ['The money for the year', '$120,000. And it isn\'t enough for everything.'] }],
      prog: ['t_diamond', { x: 1.9, z: 0.9, s: 1.25, tint: 'teal', tag: 'programme', tone: 'teal', info: ['Programme: shopping without waiting', 'Four projects that only help together.'] }],
      c1: card(-4.7, 'persimmon', 'café', ['The garden café', 'A project of its own.']), c2: card(-2.7, 'lake', 'roof', ['A new roof for Oakford', 'It\'s leaking. It has to be done.']), c3: card(-0.4, 'moss', 'app', ['The app', 'Order from home.']), c4: card(1.2, 'moss', 'till', ['The new till', 'Without it, orders can\'t be paid.']), c5: card(2.8, 'moss', 'shelves', ['Collection shelves', 'Without them, nobody finds the order.']), c6: card(4.4, 'moss', 'training', ['Training', 'Without it, the tablet stays in the drawer.']),
      r1: road('port', 'c1', 'persimmon'), r2: road('port', 'c2', 'lake'), r3: road('port', 'prog', 'plum'), q3: road('prog', 'c3', 'moss'), q4: road('prog', 'c4', 'moss'), q5: road('prog', 'c5', 'moss'), q6: road('prog', 'c6', 'moss') },
    scenes: [
      { tab: 'Three levels', start: ['Six projects on the floor', 'At the front the projects, behind them the programme, at the back Rosa\'s table.'], steps: [
        { t: 'Projects: are we doing it right?', p: 'Tom looks after the café, Omar after the roof. Each one has an end, and somebody responsible.', do: { c1: { hop: 0.4 }, c2: { hop: 0.4 }, prog: { tag: '' }, port: { tag: '' } } },
        { t: 'Programme: do they fit together?', p: 'The app is finished in May, the till in June. Alone, the app\'s no use to anybody. So someone looks after all <b>four</b>, and moves the start.', do: { prog: { hop: 0.4, tag: 'only together', tone: 'teal' }, c3: { hop: 0.2 }, c4: { hop: 0.2 }, c5: { hop: 0.2 }, c6: { hop: 0.2 }, c1: { tag: '' }, c2: { tag: '' } } },
        { t: 'Portfolio: are we doing the right things?', p: 'Rosa and Tess look at everything, four times a year. The loyalty card isn\'t on the floor: they\'ve said no to it, until autumn.', do: { port: { tag: 'the right things?', tone: 'plum', hop: 0.3 }, ann: { idle: 'nod' }, prog: { tag: '' } } }
      ] },
      { tab: 'Nobody looks', start: ['The same company without a table at the back', 'Each project has a good reason, a team, and a green light.'], steps: [
        { t: 'Everybody gets some', p: 'The money\'s been spread evenly over all of them. Fair, isn\'t it?', do: { port: { vis: 0 }, ann: { tag: '' }, r1: { vis: 0 }, r2: { vis: 0 }, r3: { vis: 0 }, purse: { tag: 'a bit for each', tone: 'mustard' }, prog: { vis: 0 }, q3: { vis: 0 }, q4: { vis: 0 }, q5: { vis: 0 }, q6: { vis: 0 } } },
        { t: 'The app is finished', p: 'On time! But the till won\'t be ready until the autumn. In the shop, nobody can do anything with it.', do: { c3: { tint: 'mustard', tag: 'finished, no use', tone: 'mustard' }, c4: { tint: 'red', tag: 'in autumn', tone: 'red' }, c1: { tag: '' }, c5: { tag: '' }, c6: { tag: '' } } },
        { t: 'And it\'s raining in Oakford', p: 'There\'s no money left for the roof. It went to six good ideas.', do: { purse: { tint: 'red', tag: 'empty', tone: 'red', idle: 'shake' }, c2: { tint: 'red', tag: 'leaking', tone: 'red', idle: 'shake' }, ann: { idle: 'shake' } }, pop: ['red', 'Flow broken: six right projects, one wrong whole', 'Every single one was well managed. Nobody was looking at all of them together.', 0, 'Put the table back'] }
      ] }
    ]
  });
  var W = [['New rules for tills', 14, 4, 0, 'required by law'], ['App for all shops', 34, 10, 9], ['Roof in Oakford', 45, 0, 5], ['Collection shelves', 12, 0, 6], ['Plant evenings', 6, 0, 4], ['Delivery van', 38, 2, 6], ['Loyalty card', 20, 8, 5], ['Watering robot', 40, 6, 4]];
  KTLAB.custom('eight-ideas', function (box) {
    var on = {}, list = el('div', { class: 'pick-list' }), out = el('div', { class: 'bn', 'aria-live': 'polite' });
    W.forEach(function (w, i) { list.appendChild(el('button', { type: 'button', 'aria-pressed': 'false', onclick: function (e) { on[i] = !on[i]; e.currentTarget.setAttribute('aria-pressed', String(!!on[i])); show(); } }, [el('b', { text: w[0] }), el('span', { text: '$' + w[1] + 'k, ' + w[2] + ' weeks, ' + (w[4] || w[3] + ' points') })])); });
    function show() {
      var c = 0, d = 0, v = 0; W.forEach(function (w, i) { if (on[i]) { c += w[1]; d += w[2]; v += w[3]; } });
      var over = c > 120 || d > 20, must = !!on[0], best = !over && must && v >= 25;
      out.replaceChildren(el('div', { class: 'bn-cards' }, [['Money', '$' + c + 'k of $120k', c > 120 ? '#a83422' : '#146b66'], ['Developers', d + ' of 20 weeks', d > 20 ? '#a83422' : '#146b66'], ['Value', v + ' points', '#a87a10']].map(function (x) { return el('div', { class: 'bn-card', style: '--c:' + x[2] }, [el('small', { text: x[0] }), el('b', { text: x[1] })]); })),
        el('div', { class: 'bn-say ' + (best ? 'good' : over || (c && !must) ? 'bad' : ''), html: !c ? 'What has to be there, no matter how many points it has?' : over ? '<b>Too much.</b> ' + (c > 120 ? 'The money isn\'t enough.' : 'The developers would need more than 20 weeks.') + ' What brings the least for it?' : !must ? 'The new rules for tills bring no points at all. But without them, you\'re not allowed to sell anything from January.' : best ? '<b>25 points, more isn\'t possible.</b> The van costs less than the roof and has more points. But then Rosa asks: "And what about the leak in Oakford?" Is the roof a wish, or a must? With the roof instead of the van, you\'d have 24.' : 'It fits, and it\'s allowed. <b>Can you find more value for the same limits?</b> 25 points are possible.' }));
    }
    box.appendChild(list); box.appendChild(out); show();
  });
  BENCH.dials('start-fewer', {
    controls: [{ id: 'k', label: 'At the same time', min: 1, max: 6, step: 1, value: 6, fmt: function (v) { return v === 1 ? '1 project' : v + ' projects'; } }, { id: 'l', label: 'Lost by switching', options: [['0', 'nothing'], ['5', '5% per extra project'], ['10', '10% per extra project']], value: '5' }],
    run: function (v) {
      var k = +v.k, l = +v.l / 100, t = 0, L = []; while (L.length < 6) { var n = Math.min(k, 6 - L.length), s = t; t += n * 10 / (1 - l * (n - 1)); for (var i = 0; i < n; i++) L.push([s, t]); }
      var avg = L.reduce(function (a, x) { return a + x[1]; }, 0) / 6;
      return { k: k, l: l, first: L[0][1], avg: avg, chart: { type: 'column', data: L.map(function (x, i) { return { p: 'P' + (i + 1), w: Math.round(x[1]) }; }), x: 'p', y: 'w', h: 250, y0: 0, ymax: 120, xTitle: 'project', yTitle: 'finished in week' },
        cards: [['First one finished', 'week ' + Math.round(L[0][1]), 'teal'], ['Last one finished', 'week ' + Math.round(t), 'persimmon'], ['On average', 'week ' + Math.round(avg), 'lake']], tone: k <= 2 ? 'good' : k > 4 ? 'bad' : '',
        say: k === 1 ? '<b>The first one\'s finished after ten weeks</b>, and is already being useful while the others are still being built. The last isn\'t later than before.' : +v.l === 0 && k === 6 ? 'Nothing\'s lost by switching, and still: all six are only finished at the very end. <b>For 59 weeks, nobody has anything.</b>' : k > 3 ? 'Everybody\'s busy, every project\'s "running". And for ' + Math.round(L[0][1]) + ' weeks nothing at all is finished.' : 'Better. Each step towards "fewer" brings the first result closer.' };
    },
    goals: [['Get the first project finished by week 10', function (v, r) { return r.first <= 10; }], ['Average at week 35 or earlier', function (v, r) { return r.avg <= 35.01; }], ['Look at six at once with nothing lost by switching: is it as good then?', function (v, r) { return r.k === 6 && r.l === 0; }]],
    tries: [{ k: 1 }, { k: 6, l: '0' }]
  });
  KTLAB.sort('serves-the-goal', { bins: ['Pays into it', 'Only with a change', 'Doesn\'t'], items: [
    ['Order in the app, collect in the shop', 'Pays into it', 'Whoever\'s ordered no longer stands in the queue.'], ['Collection shelves by the entrance', 'Pays into it', 'Ida no longer has to go to the back for every order.'], ['A second till on Saturdays', 'Pays into it', 'Unspectacular, and possible from next week.'],
    ['Statistics about plants in the app', 'Doesn\'t', 'Interesting for Omar. Nobody waits any less.'], ['New logo', 'Doesn\'t', 'Perhaps a good idea. But not for this objective.'], ['Photo wall of the team', 'Doesn\'t', 'Lovely, and at some other time.'],
    ['Training for the new till', 'Only with a change', 'If it\'s about selling faster, and not about all 60 functions.'], ['Loyalty card', 'Only with a change', 'A card at the till makes the queue longer. In the app, it doesn\'t.'], ['Garden café', 'Only with a change', 'People like waiting with a coffee, if a message comes when the order\'s ready.']] });
  var K = ['Help', 'Burden', 'Depends on how'], k = function (q, a, w) { return j(q, a, K.map(function (t, i) { return [t, w[i]]; })); };
  BENCH.judge('help-or-burden', { word: 'Service', items: [
    k('"Here are the real costs and durations of our last eight projects."', 0, ['Your next estimate starts from facts. Worth more than ten templates.', 'It\'s a table that you may look at.', 'As long as nobody\'s judged by it, always.']),
    k('Every project fills in the same 14 pages, whether it\'s $3,000 or $3 million.', 1, ['For the large one.', 'For the small one, the application costs more than the project.', 'The "whether" is the problem.']),
    k('Every quarter, everybody sees who\'s booked on what. Mina is on five projects.', 0, ['Nobody could see that from inside a single project.', 'Ten minutes for everybody.', 'Rosa should do something about it, of course.']),
    k('Status report every Friday in the same form.', 2, ['If somebody reads it, and decides something because of it.', 'If it\'s copied out from the board, and nobody opens it.', 'If five numbers come from the board by themselves and somebody replies, it\'s help. If not, it isn\'t.']),
    k('"Without our stamp, you\'re not allowed to talk to the supplier."', 1, ['Who for?', 'Two days for every question. The supplier will soon be ringing Lee privately.', 'For signing contracts, perhaps. But not for talking.']),
    k('Someone experienced comes along to your first difficult meeting with a sponsor.', 0, ['And says little. But you know that they\'re there.', 'If you asked for it, never.', 'Best on request.']),
    k('A project check: two outsiders look at a project for a day.', 2, ['If at the end there are three pieces of advice for the team.', 'If at the end there\'s a mark for Rosa.', 'Who gets the result, and what for? Settle that beforehand.'])
  ], end: 'Ask the people in the projects once a year: "What would you miss if we stopped it?" Then stop whatever nobody names.' });
})();
