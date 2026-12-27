/* Chapter 12: quality. */
(function () {
  'use strict';
  var S = SITE, OK = ['Only simple. Leave it.', 'A defect. Repair it.'];
  BENCH.judge('cheap-or-bad', { word: 'Finding', items: [
    ['The tables are made of pine, not oak.', 0, 'Exactly. Pine was ordered, and they stand firm.', 'What doesn\'t work? They\'re only a simpler class.'], ['A table wobbles.', 1, 'Even the cheapest table has to stand firm.', 'It isn\'t fit for use. Ten minutes with a screwdriver.'], ['The lamps have no dimmer.', 0, 'Nobody asked for one, and there is light.', 'It isn\'t in the scope. That would be a wish.'],
    ['The emergency exit opens inwards.', 1, 'The law says: outwards.', 'And not a small one. Before the opening, please.'], ['The menu is printed in black and white.', 0, 'It can be read. Grade: simple.', 'Is a price missing? No? Then it\'s only simple.'], ['The menu says $4, the till asks for $4.50.', 1, 'What was promised doesn\'t match.', 'It looks small and annoys every single guest.'],
    ['The table is 74.3 cm high. Agreed: 74 cm, 5 mm more or less.', 0, 'Within the tolerance, so it\'s right.', '3 mm. That\'s what the tolerance is there for.'], ['The door handle is plain steel instead of brass.', 0, 'It opens the door. That was agreed.', 'Only if brass was in the contract.'], ['In the toilet for wheelchair users, the light switch is 1.60 m high.', 1, 'Fit for use, for whom?', 'For the person who needs it, it can\'t be reached.'], ['The app has only one colour scheme.', 0, 'All right, as long as it can be read.', 'Did anybody need two? Then no.']
  ].map(function (r) { return { q: r[0], options: OK.map(function (o, i) { return [o, r[2 + i]]; }), answer: r[1] }; }), end: 'Ask every time: does it do what it is needed for, and what was agreed? If yes, it may be as simple as it likes.' });
  KT3D.lab('leak-behind-the-wall-3d', {
    set: 'cafesite', view: { dist: 13.4, pitch: 0.42, y: 1.0, z: 0.4 },
    actors: S.mix(S.cafe(0.4, -0.9, 1.15, 3), { pipe: ['t_pipe', { x: 0.2, z: 0.9, y: 0.35, s: 0.95, tint: 'lake', tag: 'water pipe', tone: 'lake', info: ['The pipe', 'A seal is missing at one joint. You can\'t see it.'] }], drop: ['t_stone', { x: 0.9, z: 1.3, s: 0.8, sy: 0.08, tint: 'lake', vis: 0 }], lee: ['ann', { x: -2.4, z: 1.8, s: 0.82, ry: 0.6, tag: 'Lee', info: ['Lee', 'Has laid the pipe.'] }], tom: ['ben', { x: 3.6, z: 1.9, s: 0.82, ry: -0.6, tag: 'Tom' }], bill: ['t_letter', { x: 4.4, z: 3.0, s: 1.0, tint: 'moss', vis: 0 }] }),
    scenes: [
      { tab: 'Found at once', start: ['Tuesday, 15:10', 'The pipe is laid. A seal is missing, and nobody knows.'], steps: [
        { t: 'Lee checks her own work', p: 'She closes the tap and puts pressure on the pipe. That\'s part of "finished".', do: { lee: { x: -1.1, z: 1.9 }, pipe: { idle: 'glow', tag: 'under pressure', tone: 'mustard' } } },
        { t: 'Drip', p: 'She sees it straight away.', do: { drop: { vis: 1 }, pipe: { tag: 'drip', tone: 'persimmon', idle: '' } } },
        { t: 'A new seal', p: 'Five minutes and 40 cents.', do: { drop: { vis: 0 }, pipe: { tag: 'tight', tone: 'moss' }, bill: { vis: 1, hop: 0.4, tag: '$0.40', tone: 'moss' } } }
      ] },
      { tab: 'Found before the wall', start: ['Tuesday, 16:00', 'Lee is in a hurry and goes home. But before a wall is closed, Tom always looks.'], steps: [
        { t: 'The stop before the wall', p: 'Tom opens the tap for ten minutes and goes along the pipe with a paper towel.', do: { lee: { vis: 0 }, tom: { x: 1.9, z: 1.9 }, pipe: { idle: 'glow' }, drop: { vis: 1 } } },
        { t: 'Lee comes back', p: 'Half an hour for two people. The wall waits until tomorrow.', do: { lee: { vis: 1, x: -1.0, z: 1.9 }, drop: { vis: 0 }, pipe: { idle: '', tag: 'tight', tone: 'moss' }, bill: { vis: 1, hop: 0.4, tag: '$60', tone: 'mustard', tint: 'mustard' } } }
      ] },
      { tab: 'Found by a guest', start: ['Tuesday, 16:00', 'Nobody looks. The wall is closed, painted, and everybody is pleased.'], set: { pipe: { tag: '' } }, steps: [
        { t: 'Three weeks later', p: 'The café is open. The pipe is where nobody can see it.', do: S.mix(S.built(7), { pipe: { vis: 0 }, lee: { vis: 0 }, tom: { vis: 0 } }) },
        { t: 'A dark patch', p: 'A guest asks why her bag is wet.', do: { drop: { vis: 1, x: 2.0, z: 1.3, s: 1.5, tag: 'where does that come from?', tone: 'red' }, tom: { vis: 1, x: 3.6, idle: 'shake' }, wall: { tint: 'clay' } } },
        { t: 'The wall is opened', p: 'Dry it, repair it, close it, paint it. And the café is shut for a week.', do: { glass: { vis: 0 }, wall: { idle: 'shake' }, lee: { vis: 1, x: -1.4, z: 2.0 }, drop: { tag: '' }, bill: { vis: 1, tag: '$6,300', tone: 'red', tint: 'red', x: 4.4, z: 2.9 } }, pop: ['red', 'Flow broken: the check came too late', 'The same seal for 40 cents. What makes it dear isn\'t the mistake, but everything that was built on top of it.', 0, 'Find it at once'] }
      ] }
    ]
  });
  /* five whys as paths */
  var W = {
    a: ['The app is slow. The plant list takes six seconds. Why?', [['The tablet is old.', 'x1'], ['It loads 640 photos in full size.', 'b'], ['Customers are impatient.', 'x2']]],
    b: ['Why are the photos so large?', [['They come straight from Omar\'s camera.', 'c'], ['Plants are large.', 'x3'], ['Because Omar isn\'t careful.', 'x4']]],
    c: ['Why does nobody make them smaller?', [['Nobody has told Omar which size is needed.', 'd'], ['There\'s a program for that, it costs $90.', 'x5']]],
    d: ['Why has nobody told him?', [['There\'s no description of how plants get into the list.', 'end'], ['He should have asked.', 'x4']]]
  }, X = { x1: 'You buy a new one for $300. The list takes 5.4 seconds. <b>The messages page is fast on the old tablet, too:</b> so it wasn\'t the tablet.', x2: 'Six seconds are six seconds. You can\'t change the customers.', x3: 'Funny, but it doesn\'t lead anywhere.', x4: '<b>Never stop at a person.</b> Tomorrow somebody else would make the same mistake. Ask why it was possible.', x5: 'That treats the symptom: from now on, somebody has to run the program every time. Ask on.' };
  KTLAB.custom('why-is-it-slow', function (box) {
    var path = [], at = 'a', done = el('ol', { class: 'whys' }), q = el('p', { class: 'bn-q' }), opts = el('div', { class: 'bn-opts' }), say = el('div', { class: 'bn-say', 'aria-live': 'polite', html: 'Choose the answer that leads you further down.' });
    function show() {
      done.replaceChildren.apply(done, path.map(function (p) { return el('li', { text: p }); })); done.hidden = !path.length;
      if (at === 'end') { q.textContent = 'You\'ve reached a cause that you can change.'; opts.replaceChildren(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { at = 'a'; path = []; say.className = 'bn-say'; say.textContent = 'Choose the answer that leads you further down.'; show(); } })); say.className = 'bn-say good'; say.innerHTML = '<b>Half a page is enough:</b> "How a plant gets into the list: photo, 800 pixels wide, name, price, pot size." It costs an hour, and the 641st photo will be the right size as well.'; return; }
      q.textContent = W[at][0]; opts.replaceChildren.apply(opts, W[at][1].map(function (o) { return el('button', { type: 'button', class: 'bn-opt', text: o[0], onclick: function () { if (X[o[1]]) { say.className = 'bn-say bad'; say.innerHTML = X[o[1]]; } else { path.push(o[0]); at = o[1]; say.className = 'bn-say good'; say.innerHTML = 'Yes. One step further down.'; show(); } } }); }));
    }
    box.appendChild(done); box.appendChild(q); box.appendChild(opts); box.appendChild(say); show();
  });
  var line = function (V, hi, lo, mid) { return { type: 'line', data: V.map(function (v, i) { return { d: i + 1, v: v }; }), x: 'd', y: 'v', xt: 'num', h: 210, y0: 0, ymax: 20, legend: false, refs: [{ v: hi, text: 'upper limit' }, { v: mid }, { v: lo, text: 'lower limit' }], xTitle: 'Day (middle line: average)', yTitle: 'Minutes per order' }; }, NS = ['Leave it. That is noise.', 'Go there and ask. A signal.', 'Change the process.'];
  BENCH.judge('signal-or-noise', { word: 'Chart', items: [
    [[8, 9, 7, 8, 10, 7, 9, 8, 6, 9, 8, 7, 9, 10, 8, 7], 0, ['Up and down, and always between the limits. Nothing to do.', 'Whom would you ask, and about which day?', 'It works well as it is.']],
    [[8, 9, 7, 8, 10, 7, 9, 8, 6, 9, 17, 7, 9, 8, 8, 7], 1, ['Day 11 lies far outside.', 'Day 11: the printer for the labels was broken. Repaired, finished.', 'One day doesn\'t make a process.']],
    [[8, 9, 7, 8, 7, 7, 9, 10, 9.2, 9, 9.6, 10, 9.4, 10.2, 9.1, 9.8], 1, ['Look at the last nine points: all of them above the middle.', 'Right. All within the limits, but nine in a row above the middle. Since day 8 a new person has been packing without the list.', 'First ask what has shifted.']],
    [[8, 9, 7, 11, 5, 7, 9, 12, 6, 9, 8, 10, 6, 11, 8, 7], 0, ['It jumps more, but it stays within the limits and on both sides.', 'No single day stands out.', 'Only if this spread is too large for the customers.']],
    [[4, 13, 7, 15, 5, 11, 3, 14, 8, 12, 5, 15, 9, 4, 13, 8], 2, ['The limits are kept, but the customers were promised ten minutes.', 'Which day would you ask about? They\'re all like that.', 'Right. The process itself varies this much. A list, a fixed place for each pot, a second person.'], 'Here the limits are 0 and 19. Customers were promised 10 minutes.', 18.5, 0.5, 9.3]
  ].map(function (r) { return { q: r[3] || 'What do you do?', chart: line(r[0], r[4] || 12.5, r[5] === undefined ? 3.5 : r[5], r[6] || 8.1), options: NS.map(function (n, i) { return [n, r[2][i]]; }), answer: r[1] }; }), end: 'Outside the limits, or eight in a row on one side: ask. Inside but too wide: change the process. Everything else: leave it alone.' });
})();
