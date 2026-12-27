/* Chapter 7: building a schedule. */
(function () {
  'use strict';
  var S = SITE;
  KT3D.lab('walls-before-roof-3d', {
    set: 'cafesite', view: { dist: 14.8, pitch: 0.44, y: 1.2, z: 0.4 },
    actors: S.mix(S.cafe(1.2, -0.6, 1, 2), {
      tom: ['ben', { x: -2.6, z: 2.4, s: 0.8, ry: 0.4, tag: 'Tom', info: ['Tom', 'Leads the building work.'] }], lee: ['ann', { x: -4.3, z: 2.0, s: 0.8, ry: 0.4, tag: 'Lee', info: ['Lee', 'Paints and does the electrical work.'] }],
      load: ['cafe_roof', { x: -3.4, z: -1.6, y: -1.55, s: 0.62, info: ['The roof', 'Lies ready on the site. It waits for the walls.'] }], cal: ['t_calendar', { x: 4.6, z: 2.2, s: 0.8, tint: 'teal', vis: 0 }], cans: ['bucket', { x: -4.0, z: 2.9, s: 0.7, vis: 0 }]
    }),
    scenes: [
      { tab: 'FS: first this, then that', start: ['The foundation is hard', 'What can begin now? Only what doesn\'t wait for anything any more.'], steps: [
        { t: 'Frame after foundation (FS)', p: 'The link finish to start: the frame can begin when the foundation is <b>finished</b>.', do: S.mix(S.built(3), { base: { tag: 'A finished', tone: 'moss' }, frame: { vis: 1, hop: 0.4, tag: 'B begins', tone: 'teal' } }) },
        { t: 'Walls after the frame (FS)', p: 'And again. A chain of FS links is the normal case.', do: { base: { tag: '' }, frame: { tag: 'B finished', tone: 'moss' }, wall: { vis: 1, hop: 0.3, tag: 'C begins', tone: 'teal' } } },
        { t: 'The roof', p: 'Now it can go on. It has waited for a week, and that was right.', do: { load: { vis: 0 }, roof: { vis: 1, hop: 0.8, tag: 'D begins', tone: 'teal' }, frame: { tag: '' }, wall: { tag: 'C finished', tone: 'moss' }, glass: { vis: 1 } } }
      ] },
      { tab: 'SS+2 and FS+3', start: ['Plaster, paint, floor', 'Not everything has to wait for the end of something else.'], set: { frame: { vis: 1 }, wall: { vis: 1 }, load: { vis: 0 } }, steps: [
        { t: 'Day 1: Tom plasters', p: 'He begins at the back wall.', do: { tom: { x: -0.6, z: 1.6 }, cal: { vis: 1, tag: 'day 1', tone: 'teal' } } },
        { t: 'Day 3: Lee begins to paint (SS+2)', p: 'Two days after the <b>start</b> of the plastering, there is enough wall to begin with. They work one behind the other.', do: { lee: { x: -2.4, z: 1.7 }, cans: { vis: 1, x: -1.9, z: 2.3 }, cal: { tag: 'day 3', tone: 'teal' }, tom: { x: 1.4, z: 1.6 } } },
        { t: 'Day 7: the paint is on', p: 'Now nobody works here for three days. <b>FS+3</b>: waiting time. It is in the plan, although nobody does anything.', do: { lee: { x: -4.2, z: 2.4 }, tom: { x: -2.9, z: 2.7 }, wall: { idle: 'glow', tag: 'drying', tone: 'mustard' }, cal: { tag: 'day 7', tone: 'mustard', tint: 'mustard' } } },
        { t: 'Day 11: the windows go in', p: 'Two days saved by overlapping, and three days waited for honestly.', do: { wall: { idle: '', tag: '' }, glass: { vis: 1, hop: 0.4 }, cal: { tag: 'day 11', tone: 'moss', tint: 'moss' }, tom: { x: 0.6, z: 1.9 } } }
      ] },
      { tab: 'No links', start: ['Eager people', 'Everybody has a list of tasks. Nobody has drawn a line between them.'], steps: [
        { t: 'Lee is quick', p: 'She has the paint, she has time, she begins.', do: { frame: { vis: 1 }, lee: { x: -0.4, z: 1.8 }, cans: { vis: 1, x: 0.1, z: 2.3 }, wall: { vis: 1, tint: 'mustard', tag: 'freshly painted', tone: 'mustard' } } },
        { t: 'Tom is quick too', p: 'The electrician needs slots in the wall. He makes them.', do: { lee: { tag: 'paints again', tone: 'red' }, tom: { x: 2.4, z: 1.8, idle: 'shake', tag: 'cuts slots', tone: 'red' }, wall: { idle: 'shake', tag: '', tint: 'clay' }, load: { vis: 0 }, roof: { vis: 1, ry: 0.12, rz: 0.1 } }, pop: ['red', 'Flow broken: a link was missing', 'Both did good work, and both have to do it again. A line between two boxes would have cost nothing.', 0, 'See it with links'] }
      ] }
    ]
  });
  /* forward and backward pass by hand */
  var N = { A: [3, []], B: [4, ['A']], C: [6, ['A']], D: [2, ['B']], E: [3, ['B', 'C']], F: [4, ['D']], G: [2, ['E', 'F']] }, POS = { A: [40, 110], B: [170, 40], C: [170, 190], D: [310, 40], E: [310, 190], F: [450, 40], G: [580, 110] };
  KTLAB.custom('step-the-network', function (box) {
    var ids = Object.keys(N), V = {}, ES = {}, EF = {}, LS = {}, LF = {}; ids.forEach(function (i) { ES[i] = Math.max.apply(null, [0].concat(N[i][1].map(function (p) { return EF[p]; }))); EF[i] = ES[i] + N[i][0]; });
    var next = function (i) { return ids.filter(function (k) { return N[k][1].indexOf(i) >= 0; }); }; ids.slice().reverse().forEach(function (i) { var n = next(i); LF[i] = n.length ? Math.min.apply(null, n.map(function (k) { return LS[k]; })) : EF.G; LS[i] = LF[i] - N[i][0]; });
    var order = ids.map(function (i) { return [i, 'EF', EF[i]]; }).concat(ids.slice().reverse().map(function (i) { return [i, 'LS', LS[i]]; })), at = 0;
    var NS = 'http://www.w3.org/2000/svg', s = function (t, a, x) { var e = document.createElementNS(NS, t); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); if (x !== undefined) e.textContent = x; return e; };
    var pic = el('div', { class: 'pl-pic' }), q = el('p', { class: 'bn-q' }), say = el('div', { class: 'bn-say', 'aria-live': 'polite', html: 'In every box: the name and the days. At the bottom left ES, bottom right EF. At the top LS and LF.' }), inp = el('input', { class: 'gs-in', type: 'number', 'aria-label': 'Your answer', onkeydown: function (e) { if (e.key === 'Enter') go(); } }), b = el('button', { type: 'button', class: 'btn small run', text: 'Check', onclick: go }), help = el('button', { type: 'button', class: 'btn small', text: 'Show this number', onclick: function () { inp.value = order[at][2]; go(); } }), row = el('div', { class: 'bn-row' }, [inp, b, help]);
    function draw() {
      var g = s('svg', { style: 'width:100%;min-width:560px;height:auto;display:block', viewBox: '0 0 720 270', role: 'img', 'aria-label': 'Network of seven tasks' }), done = at >= order.length;
      ids.forEach(function (i) { N[i][1].forEach(function (p) { var hot = done && LS[i] === ES[i] && LS[p] === ES[p] && EF[p] === ES[i]; g.appendChild(s('line', { x1: POS[p][0] + 104, y1: POS[p][1] + 32, x2: POS[i][0], y2: POS[i][1] + 32, stroke: hot ? '#b8502a' : '#a98d62', 'stroke-width': hot ? 4 : 2 })); }); });
      ids.forEach(function (i) { var x = POS[i][0], y = POS[i][1], crit = done && LS[i] === ES[i], now = !done && order[at][0] === i, v = V[i] || {}; g.appendChild(s('rect', { x: x, y: y, width: 104, height: 64, rx: 9, fill: crit ? '#eec3a4' : now ? '#cfe0d6' : '#efe0bf', stroke: crit ? '#b8502a' : now ? '#2f6f79' : '#c3a877', 'stroke-width': now || crit ? 3 : 1.5 })); var T = function (tx, ty, t, a, w) { g.appendChild(s('text', { x: tx, y: ty, 'text-anchor': a, 'font-size': 14, 'font-weight': w || 500, fill: '#33281f' }, t)); }; T(x + 52, y + 37, i + '  ' + N[i][0] + ' d', 'middle', 700); if (v.EF !== undefined) { T(x + 8, y + 57, ES[i], 'start'); T(x + 96, y + 57, EF[i], 'end'); } if (v.LS !== undefined) { T(x + 8, y + 17, LS[i], 'start'); T(x + 96, y + 17, LF[i], 'end'); } });
      pic.replaceChildren(g);
      if (done) { q.textContent = 'Critical: A, B, D, F, G. 15 days.'; row.hidden = true; say.className = 'bn-say good'; say.innerHTML = 'Where ES and LS are the same, there is no spare time. C and E have <b>' + (LS.C - ES.C) + ' days</b> of it. This is all that planning software does, only faster.'; return; }
      var o = order[at], i = o[0]; q.textContent = o[1] === 'EF' ? 'Forward. Earliest finish (EF) of ' + i + '? It takes ' + N[i][0] + ' days' + (N[i][1].length ? ' and waits for ' + N[i][1].join(' and ') + '.' : ' and begins at 0.') : 'Backward. Latest start (LS) of ' + i + '? It takes ' + N[i][0] + ' days' + (next(i).length ? '. After it: ' + next(i).join(' and ') + '.' : '. It is the last one: LF = 15.');
    }
    function go() {
      var o = order[at]; if (at >= order.length || inp.value === '') return; if (+inp.value === o[2]) { V[o[0]] = V[o[0]] || {}; V[o[0]][o[1]] = o[2]; at++; inp.value = ''; say.className = 'bn-say good'; say.innerHTML = '<b>Right.</b> ' + (o[1] === 'EF' ? 'Largest EF before it (' + ES[o[0]] + ') + ' + N[o[0]][0] + ' = ' + o[2] + '.' : 'Smallest LS after it (' + LF[o[0]] + ') − ' + N[o[0]][0] + ' = ' + o[2] + '.'); draw(); inp.focus(); }
      else { say.className = 'bn-say bad'; say.innerHTML = o[1] === 'EF' ? '<b>Not quite.</b> Take the <b>largest</b> EF of everything before it, and add the duration.' : '<b>Not quite.</b> Take the <b>smallest</b> LS of everything after it, and subtract the duration.'; }
    }
    box.appendChild(pic); box.appendChild(q); box.appendChild(row); box.appendChild(say); draw();
  });
  /* buying days */
  var T7 = { A: ['Walls', 8, 5, 500], B: ['Paint outside', 10, 6, 100], C: ['Kitchen', 14, 8, 300], D: ['Safety check', 3, 3, 0], E: ['Train the team', 9, 5, 200], F: ['Set up', 5, 2, 350] };
  KTLAB.custom('save-two-weeks', function (box) {
    var d = {}, list = el('div', { class: 'pick-list' }), out = el('div', { class: 'bn', 'aria-live': 'polite' }); Object.keys(T7).forEach(function (k) { d[k] = T7[k][1]; });
    function len() { var p = { 'A, C, D, F': d.A + d.C + d.D + d.F, 'A, E, F': d.A + 4 + d.E + d.F, 'A, B, F': d.A + d.B + d.F }; return p; }
    Object.keys(T7).forEach(function (k) { list.appendChild(el('button', { type: 'button', onclick: function () { if (d[k] > T7[k][2]) d[k]--; show(); } }, [el('b'), el('span')])); });
    function show() {
      Object.keys(T7).forEach(function (k, i) { var b = list.children[i]; b.children[0].textContent = k + ' ' + T7[k][0] + ', ' + d[k] + ' days'; b.children[1].textContent = d[k] > T7[k][2] ? '−1 day: $' + T7[k][3] : 'no more'; b.disabled = d[k] <= T7[k][2]; });
      var p = len(), m = Math.max.apply(null, Object.keys(p).map(function (k) { return p[k]; })), crit = Object.keys(p).filter(function (k) { return p[k] === m; }), cost = Object.keys(T7).reduce(function (a, k) { return a + (T7[k][1] - d[k]) * T7[k][3]; }, 0), best = m <= 20 && cost <= 3750;
      out.replaceChildren(el('div', { class: 'bn-cards' }, [['Length', m + ' days', m <= 20 ? '#146b66' : '#b04a1c'], ['Paid so far', '$' + cost.toLocaleString('en-US'), '#a87a10'], ['Critical', crit.join(' and '), '#2f6791']].map(function (c) { return el('div', { class: 'bn-card', style: '--c:' + c[2] }, [el('small', { text: c[0] }), el('b', { text: c[1] })]); })),
        el('div', { class: 'bn-say ' + (best ? 'good' : m <= 20 ? 'bad' : ''), html: best ? '<b>Ten days for $' + cost.toLocaleString('en-US') + '.</b> The first days cost $300 to $350. The last three cost $500 each, because two paths are critical by then. Would Rosa pay that, or rather leave something out?' : m <= 20 ? 'Done, but for $' + cost.toLocaleString('en-US') + '. <b>It can be done for $3,750.</b> Did you buy a day that wasn\'t critical?' : m === 30 && cost > 0 ? 'You have paid, and the length is the same. <b>That task isn\'t on the critical path.</b>' : 'From 30 to 20 days: which day on the critical path is the cheapest?' }),
        el('div', { class: 'bn-row' }, [el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { Object.keys(T7).forEach(function (k) { d[k] = T7[k][1]; }); show(); } })]));
    }
    box.appendChild(el('p', { text: 'Paths: A, C, D, F is the longest. A, E, F starts E four days after A. A, B, F has much air. Click a task to buy one day.' })); box.appendChild(list); box.appendChild(out); show();
  });
  var TF = ['Can be true', 'Can\'t be true'];
  BENCH.judge('can-it-be-true', { word: 'Sentence', items: [
    ['"This project has two critical paths."', 0, 'If both have the same length, yes.', 'There can be several paths of the same length.'],
    ['"We shortened a task by five days, and the project is as long as before."', 0, 'If the task had float. It happens every day.', 'It happens as soon as the task isn\'t critical.'],
    ['"The drying of the paint is on the critical path."', 0, 'Critical is about time, not about work.', 'Waiting takes time as well.'],
    ['"A task on the critical path has three days of spare time."', 1, 'Then it wouldn\'t be critical.', 'Critical means zero float (as long as the deadline is the calculated end).'],
    ['"A waits for B, B waits for C, and C waits for A."', 1, 'Who should begin?', 'A loop. Nothing can ever start.'],
    ['"The work takes 6 days, the duration is 3 weeks."', 0, 'Somebody has two days a week for it.', 'Work and duration are different things.'],
    ['"The free float is larger than the total float."', 1, 'If nobody at all may notice it, the end mustn\'t move either.', 'Free float is at most as large as total float.'],
    ['"We added two people, and it took longer."', 0, 'Brooks\'s law. They had to be trained.', 'Whoever trains somebody doesn\'t get their own work done.']
  ].map(function (r) { return { q: r[0], options: TF.map(function (w, i) { return [w, r[2 + i]]; }), answer: r[1] }; }), end: 'Whoever can explain all eight has understood schedules.' });
})();
