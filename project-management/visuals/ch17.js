/* Chapter 17: Kanban and flow. */
(function () {
  'use strict';
  var j = function (q, a, o, more) { var r = { q: q, options: o, answer: a }; Object.keys(more || {}).forEach(function (k) { r[k] = more[k]; }); return r; };
  var ST = { board: [-3.6, 'chop'], oven: [-0.3, 'cook'], out: [3.4, 'serve'] }, A = {
    t1: ['t_table', { x: -3.6, z: 0.2, s: 1.25, tag: 'chop', tone: 'teal', info: ['Station 1', 'Vegetables are chopped here.'] }], o1: ['oven', { x: -0.3, z: -0.4, s: 1.3, tag: 'cook', tone: 'persimmon', info: ['Station 2', 'One stove with room for two pans.'] }], t2: ['t_table', { x: 3.4, z: 0.2, s: 1.25, tag: 'serve', tone: 'moss', info: ['Station 3', 'Finished plates go out.'] }],
    c1: ['ann', { x: -1.9, z: -0.5, s: 0.78, ry: 0.3, tag: 'Omar', tone: 'mustard' }], c2: ['ben', { x: 1.5, z: -0.5, s: 0.78, ry: -0.3, tag: 'Noor', tone: 'lake' }], cal: ['t_calendar', { x: 5.3, z: 2.6, s: 0.8, tint: 'lake', tag: '0 minutes', tone: 'lake' }] };
  var TC = ['mustard', 'teal', 'rose', 'lake', 'moss', 'plum', 'persimmon', 'mustard'], start = function (i) { return { x: -5.0 + i * 0.82, z: 2.9 }; }, i;
  for (i = 0; i < 8; i++) { var p = start(i); A['d' + i] = ['t_sticky', { x: p.x, z: p.z, s: 0.75, tint: TC[i], info: ['Order ' + (i + 1), 'A guest is waiting for it.'] }]; }
  var at = function (list) { var o = {}; list.forEach(function (r) { o['d' + r[0]] = Object.assign({ x: r[1], z: r[2], hop: 0.4 }, r[3] || {}); }); return o; }, done = function (n) { return { x: 2.7 + (n % 4) * 0.62, z: 1.5 + Math.floor(n / 4) * 0.7, tint: 'moss' }; }, dn = function (l) { return at(l.map(function (k) { var d = done(k); return [k, d.x, d.z, { tint: 'moss', tag: '' }]; })); };
  KT3D.lab('crowded-kitchen-3d', {
    set: 'projectroom', view: { dist: 13.6, pitch: 0.56, y: 0.5, z: 0.9 }, actors: A,
    scenes: [
      { tab: 'At most two', start: ['Eight orders, two cooks', 'The slips are lying at the front. The rule today: at most two in progress.'], steps: [
        { t: 'Begin two', p: 'One for each cook. Six slips stay where they are. <b>Nobody has touched them, so they can\'t get in the way.</b>', do: at([[0, -3.9, 1.5], [1, -3.1, 1.5]]) },
        { t: 'After 10 minutes: two finished', p: 'The first two guests are eating. Only now do the next two begin.', do: Object.assign(dn([0, 1]), at([[2, -0.7, 1.4], [3, 0.1, 1.4]]), { cal: { tag: '10 minutes' }, c1: { idle: 'nod' }, c2: { idle: 'nod' } }) },
        { t: 'After 20 minutes', p: 'Four are finished. Guest five waits, but he can see that things are moving.', do: Object.assign(dn([2, 3]), at([[4, -3.9, 1.5], [5, -3.1, 1.5]]), { cal: { tag: '20 minutes' } }) },
        { t: 'After 40 minutes: all eight', p: 'Every ten minutes, two plates. On average a guest waited <b>25 minutes</b>.', do: Object.assign(dn([4, 5, 6, 7]), { cal: { tag: '40 minutes', tint: 'moss', tone: 'moss' } }) }
      ] },
      { tab: 'All at once', start: ['The same eight orders', 'This time everybody wants to be nice to everybody: all eight are begun at once.'], steps: [
        { t: 'Begin eight', p: 'Every guest hears: "We\'re already working on yours!"', do: at([[0, -4.4, 1.3], [1, -3.7, 1.7], [2, -3.0, 1.3], [3, -1.4, 1.5], [4, -0.7, 1.2], [5, 0.0, 1.6], [6, 0.7, 1.2], [7, 1.4, 1.6]]) },
        { t: 'After 20 minutes', p: 'One stove for eight pans. The cooks step on each other\'s feet, look for things, start again. Nothing is finished.', do: Object.assign(at([[1, -4.0, 1.9, { tint: 'red' }], [4, -0.9, 1.9, { tint: 'red' }]]), { o1: { tag: 'eight pans, room for two', tone: 'red' }, cal: { tag: '20 minutes', tone: 'mustard' }, c1: { x: -1.2, idle: 'shake' }, c2: { x: 0.8, idle: 'shake' } }) },
        { t: 'After 50 minutes', p: 'Now they all come at the same time, half of them cold. Every guest has waited <b>50 minutes</b>.', do: Object.assign(at([0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { var d = done(k); return [k, d.x, d.z, { tint: 'red' }]; })), { t2: { tag: 'all at once, half cold', tone: 'red' }, o1: { tag: 'cook', tone: 'persimmon' }, cal: { tag: '50 minutes', tint: 'red', tone: 'red' } }), pop: ['red', 'Flow broken: everything begun, nothing finished', 'Eight in progress with room for two. The first guest waited five times as long as before, and nobody was served sooner.', 0, 'At most two'] }
      ] }
    ]
  });
  BENCH.dials('three-sliders', {
    controls: [{ id: 'w', label: 'Cards in progress', min: 1, max: 30, value: 18 }, { id: 't', label: 'Finished per week', min: 1, max: 10, value: 3 }],
    run: function (v) {
      var c = v.w / v.t, D = []; for (var w = 1; w <= 30; w++) D.push({ w: w, k: 'Time per card', v: Math.round(w / v.t * 100) / 100 });
      return { c: c, chart: { type: 'line', data: D, x: 'w', y: 'v', xt: 'num', h: 230, y0: 0, legend: false, xTitle: 'Cards in progress (at ' + v.t + ' per week)', yTitle: 'Weeks per card', notes: [] }, cards: [['In progress', v.w, 'mustard'], ['Finished per week', v.t, 'teal'], ['A card takes', (Math.round(c * 10) / 10) + (c === 1 ? ' week' : ' weeks'), c <= 2 ? 'moss' : 'persimmon']], tone: c <= 2 ? 'good' : 'bad', say: '<b>' + v.w + ' ÷ ' + v.t + ' = ' + (Math.round(c * 10) / 10) + '.</b> ' + (c > 5 ? 'Whoever hands in something today will get it in ' + Math.round(c) + ' weeks.' : c > 2 ? 'Better. Which slider was cheaper to move?' : 'A card is finished in two weeks or less.') };
    },
    goals: [['Get to 2 weeks per card without finishing more per week (leave the lower slider at 3)', function (v, r) { return v.t === 3 && r.c <= 2; }], ['Now with 18 cards in progress: how many per week would you need for the same thing?', function (v, r) { return v.w === 18 && r.c <= 2; }]], tries: [{ w: 6, t: 3 }, { w: 18, t: 9 }]
  });
  var flow = function (f) { var D = []; for (var d = 1; d <= 20; d++) { var r = f(d); ['Done', 'Test', 'Doing', 'To do'].forEach(function (k, i) { D.push({ d: d, k: k, v: Math.max(0, Math.round(r[i] * 10) / 10) }); }); } return { type: 'area', data: D, x: 'd', y: 'v', color: 'k', stack: true, xt: 'num', h: 250, y0: 0, xTitle: 'Day', yTitle: 'Cards' }; };
  var L = ['It flows evenly', 'A jam in front of the test', 'Nothing is being finished', 'More and more is being added'], o = function (why) { return L.map(function (t, i) { return [t, why[i]]; }); };
  BENCH.judge('read-the-bands', { word: 'Diagram', items: [
    j('What is going on here?', 1, o(['Look at the band in the middle: it gets wider every day.', 'Three a day arrive at the test, one and a half leave it. The band "Test" shows it days before anybody complains.', 'Done is rising, only slowly.', 'The top line stays level.']), { chart: flow(function (d) { var f = 2.4 * d, t = 1.1 * d; return [t, f - t, 5, 58 - f - 5]; }) }),
    j('And here?', 0, o(['All the bands stay equally wide, and Done rises like stairs. Boring, and that\'s how it should be.', 'The test band stays narrow.', 'Done rises every day.', 'The top line is level.']), { chart: flow(function (d) { return [2 * d, 4, 5, 60 - 2 * d - 9]; }) }),
    j('The team says: "We\'re working a lot!"', 2, o(['Done lies almost flat at the bottom.', 'The test band is narrow. The jam is one step earlier: under "Doing".', 'Everything\'s being begun, "Doing" swallows it all. Since day 6, hardly anything has been finished.', 'The top line is level.']), { chart: flow(function (d) { var b = d < 6 ? 1.5 * d : 9 + (d - 6) * 0.1, s = Math.min(48, 2.6 * d + 3); return [b, 2, Math.max(2, s - b - 2), 60 - Math.max(s, b + 4)]; }) }),
    j('Here the team finishes two a day, quite reliably. And yet Rosa\'s unhappy. Why?', 3, o(['Done does. But look at the very top.', 'The test band is narrow.', 'Two a day are finished.', 'The top line rises just as fast as Done. After 20 days, just as much is left as at the beginning.']), { chart: flow(function (d) { return [2 * d, 4, 5, 25]; }) })
  ], end: 'Wider band: jam. Flat Done: nothing finished. Rising top line: growing scope.' });
  var M = ['Rather Scrum', 'Rather Kanban', 'A mixture'], m = function (q, a, why) { return j(q, a, M.map(function (t, i) { return [t, why[i]]; })); };
  BENCH.judge('match-the-team', { word: 'Team', items: [
    m('Help desk: 30 to 50 requests a day, nobody knows which.', 1, ['What would the Sprint Goal be? "Answer everything that comes"?', 'Limit what\'s begun, look at age and cycle time.', 'You could. But there\'s hardly any reason for sprints here.']),
    m('Seven people are developing a new app that nobody has tried yet.', 0, ['A shared goal, regular feedback, a rhythm. Exactly what it was made for.', 'Would work too, but the regular look at the goal would be missing.', 'Later, perhaps. First learn one thing properly.']),
    m('A Scrum team: on day 9 of 10, all the cards are always in "Test".', 2, ['They\'ve got that already, and it\'s jammed.', 'The goal and the review would be lost. They work well.', 'Keep the sprints, and add a limit of 2 to "Test".']),
    m('Editorial team: ten articles a week, each with a different deadline.', 1, ['Every article has its own rhythm.', 'Columns for text, photo, checking. Classes for fixed dates.', 'Possible. But what for?']),
    m('A team of five: new functions and at the same time twelve questions from the shops every day.', 2, ['The questions will blow up every sprint.', 'Then the new functions will always be put off until tomorrow.', 'One person per week for the questions with Kanban, the others with a sprint goal.']),
    m('Accounts department, 15 years of the same process, a bit tired of change.', 1, ['New roles and five meetings at once? They\'ll wait until it\'s over.', 'Begin with what is, make it visible, change one thing a month.', 'Too much at once.'])
  ], end: 'Goal and rhythm: Scrum. Coming in as it likes: Kanban. Both kinds of work: both, clearly separated.' });
})();
