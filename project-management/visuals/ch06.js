/* Chapter 6: estimating. */
(function () {
  'use strict';
  var S = SITE;
  /* eight questions; the learner gives a range for each */
  var Q = [['How many steps has the Eiffel Tower, from the ground to the top?', 1665, 'steps'], ['How many days does a hen sit on her eggs?', 21, 'days'], ['How long is the coast of Norway without its islands and fjords, in km?', 2650, 'km'], ['How many bones does an adult human have?', 206, 'bones'], ['In which year was the first email sent between two computers?', 1971, ''], ['How many keys has a piano?', 88, 'keys'], ['How high is Mount Kilimanjaro, in metres?', 5895, 'metres'], ['How many days does Mars need to go around the sun?', 687, 'days']];
  KTLAB.custom('guess-ten', function (box) {
    var rows = Q.map(function (q, i) { var lo = el('input', { class: 'gs-in', type: 'number', 'aria-label': 'Lower limit, question ' + (i + 1), placeholder: 'from' }), hi = el('input', { class: 'gs-in', type: 'number', 'aria-label': 'Upper limit, question ' + (i + 1), placeholder: 'to' }), r = el('div', { class: 'gs-r', 'aria-live': 'polite' }); box.appendChild(el('div', { class: 'gs' }, [el('p', { text: q[0] }), el('div', { class: 'gs-f' }, [lo, el('span', { text: 'to' }), hi]), r])); return [lo, hi, r]; });
    var say = el('div', { class: 'bn-say', 'aria-live': 'polite', html: 'Make each range so wide that you are <b>80% sure</b>. Leave out what you like, but then it counts as missed.' }), b = el('button', { type: 'button', class: 'btn small run', text: 'Show the answers', onclick: function () {
      var hit = 0; rows.forEach(function (r, i) { var a = Q[i][1], ok = r[0].value !== '' && r[1].value !== '' && +r[0].value <= a && a <= +r[1].value; if (ok) hit++; r[2].className = 'gs-r ' + (ok ? 'ok' : 'no'); r[2].textContent = (ok ? 'In your range: ' : 'Outside: ') + (a > 1900 && a < 2000 ? a : a.toLocaleString('en-US')) + ' ' + Q[i][2]; });
      say.className = 'bn-say ' + (hit >= 6 && hit < 8 ? 'good' : ''); say.innerHTML = '<b>' + hit + ' of 8.</b> ' + (hit >= 8 ? 'All of them? Then your ranges were probably wider than needed. With 80%, one or two should be outside.' : hit >= 6 ? 'Very well judged. With 80% you would expect 6 or 7.' : 'With 80% it should have been 6 or 7. <b>Most people get 3 to 5</b>, because they think that they know more than they do. Your next range for a project: make it wider.'); } });
    box.appendChild(el('div', { class: 'bn-row' }, [b])); box.appendChild(say);
  });
  function path(w) { return w.map(function (v, i) { return [i, v]; }); }
  var X = [-4.6, -1.6, 1.4, 4.4], WD = [2.6, 1.7, 0.95, 0.35], COLS = ['persimmon', 'mustard', 'teal', 'moss'];
  var posts = {}; path(WD).forEach(function (p) { ['u', 'd'].forEach(function (s) { posts[s + p[0]] = ['t_diamond', { x: X[p[0]], z: 0.5 + (s === 'u' ? -1 : 1) * p[1], s: 0.6, tint: COLS[p[0]], vis: p[0] ? 0 : 1, info: ['The edge of the range', s === 'u' ? 'The good case.' : 'The bad case.'] }]; }); });
  ['u', 'd'].forEach(function (s) { for (var i = 0; i < 3; i++) posts['l' + s + i] = ['road', { a: s + i, b: s + (i + 1), tint: COLS[i + 1], sx: 0.5 }]; });
  KT3D.lab('narrowing-path-3d', {
    set: 'projectroom', view: { dist: 14.6, pitch: 0.66, y: 0.3, z: 0.7 },
    actors: S.mix(posts, { you: ['bot', { x: -4.6, z: 0.5, s: 0.62, ry: 1.2, tag: '$60,000 to $150,000', tone: 'persimmon' }], goal: ['t_flag', { x: 5.7, z: 0.5, s: 0.9, tint: 'moss', tag: 'opening', tone: 'moss' }],
      k1: S.at('plansheet', -1.6, -2.0, null, '', ['The drawings', 'Decided: 30 seats, 46 square metres.'], { vis: 0, s: 0.8 }), k2: S.at('t_letter', 1.4, -1.5, 'teal', '', ['Three offers', 'In writing, with prices.'], { vis: 0, s: 0.9 }), k3: S.at('t_seal', 4.4, -1.2, 'moss', '', ['The contract', 'Signed. Now only surprises can move the price.'], { vis: 0, s: 0.8 }), cal: ['t_calendar', { x: -1.6, z: -2.0, s: 0.8, tint: 'mustard', vis: 0 }] }),
    scenes: [
      { tab: 'Finding out', start: ['January: only an idea', 'A café, about this size. The path is wide: anything between $60,000 and $150,000 is possible.'], steps: [
        { t: 'The drawings', p: 'Now it is decided how large it will be. <b>Decisions make the path narrower.</b>', do: { u1: { vis: 1 }, d1: { vis: 1 }, k1: { vis: 1, hop: 0.4, tag: 'drawings', tone: 'mustard' }, you: { x: -1.6, tag: '$80,000 to $110,000', tone: 'mustard' } } },
        { t: 'Three offers', p: 'You ask three companies. <b>Asking makes the path narrower.</b>', do: { u2: { vis: 1 }, d2: { vis: 1 }, k2: { vis: 1, hop: 0.4, tag: 'offers', tone: 'teal' }, you: { x: 1.4, tag: '$87,000 to $94,000', tone: 'teal' }, k1: { tag: '' } } },
        { t: 'The contract', p: 'What is left is what nobody can know: the ground, the weather.', do: { u3: { vis: 1 }, d3: { vis: 1 }, k3: { vis: 1, hop: 0.4, tag: 'contract', tone: 'moss' }, you: { x: 4.4, tag: '$89,000 to $92,000', tone: 'moss' }, k2: { tag: '' } } }
      ] },
      { tab: 'Waiting', start: ['The same idea', '"Let\'s wait until the numbers are clearer."'], steps: [
        { t: 'February', p: 'Nobody has drawn anything, and nobody has asked. The path is as wide as before.', do: { cal: { vis: 1, tag: 'one month later', tone: 'mustard' }, you: { x: -3.4 } } },
        { t: 'March', p: 'The bank asks for a number. Somebody says "$90,000", because it sounds good.', do: { cal: { x: 1.4, tag: 'two months later', tone: 'red', tint: 'red' }, you: { x: 1.4, tag: '"$90,000"', tone: 'red', idle: 'shake' }, u0: { tint: 'red' }, d0: { tint: 'red' } }, pop: ['red', 'Flow broken: time passed, and nobody learned anything', 'The range is still $60,000 to $150,000. Only the sentence has become exact.', 0, 'Find something out'] }
      ] }
    ]
  });
  var EX = [['Oakford Gardens, 55 m², 2023', 1872, 'A café in a garden centre, same kind of building.', 1], ['River Nursery, 38 m², 2025', 1765, 'Small, wooden, with a kitchen.', 1], ['Hill Farm Shop, 50 m², 2024', 2340, 'Had to renew the water pipe. Could happen to us.', 1], ['Station café in the city, 210 m²', 3900, 'A listed building with an escalator. Another world.', 0], ['Our garden shed, 12 m²', 410, 'No kitchen, no water, no permission.', 0], ['Pavilion in Westbury, 44 m²', 2010, 'Same size, same ground.', 1]];
  KTLAB.custom('per-square-metre', function (box) {
    var on = EX.map(function () { return true; }), list = el('div', { class: 'pick-list' }), out = el('div', { class: 'bn', 'aria-live': 'polite' });
    EX.forEach(function (x, i) { list.appendChild(el('button', { type: 'button', 'aria-pressed': 'true', title: x[2], onclick: function (e) { on[i] = !on[i]; e.currentTarget.setAttribute('aria-pressed', String(on[i])); show(x, on[i]); } }, [el('b', { text: x[0] }), el('span', { text: '$' + x[1].toLocaleString('en-US') })])); });
    function show(x, now) {
      var V = EX.filter(function (_, i) { return on[i]; }).map(function (r) { return r[1]; }), wrong = EX.filter(function (r, i) { return on[i] !== !!r[3]; }).length, f = function (v) { return '$' + (Math.round(v * 46 / 100) * 100).toLocaleString('en-US'); };
      out.replaceChildren(el('div', { class: 'bn-cards' }, (V.length ? [['Lowest', f(Math.min.apply(null, V)), '#146b66'], ['Middle', f(V.reduce(function (a, b) { return a + b; }) / V.length), '#a87a10'], ['Highest', f(Math.max.apply(null, V)), '#b04a1c']] : [['Estimate', 'none', '#a83422']]).map(function (c) { return el('div', { class: 'bn-card', style: '--c:' + c[2] }, [el('small', { text: c[0] }), el('b', { text: c[1] })]); })),
        el('div', { class: 'bn-say ' + (wrong ? '' : 'good'), html: !wrong ? '<b>Four fair comparisons.</b> The dear one stays in: its reason could be ours too.' : x ? '<b>' + x[0].split(',')[0] + ':</b> ' + x[2] + (x[3] && !now ? ' <b>Are you leaving it out because it doesn\'t fit, or because you don\'t like the price?</b>' : '') : 'For our 46 m². A range this wide helps nobody. Which of the examples can\'t be compared with us?' }));
    }
    box.appendChild(list); box.appendChild(out); show();
  });
  BENCH.dials('shape-the-curve', {
    controls: [{ id: 'o', label: 'Optimistic', min: 1, max: 8, value: 3, fmt: function (v) { return v + ' days'; } }, { id: 'm', label: 'Most likely', min: 2, max: 14, value: 5, fmt: function (v) { return v + ' days'; } }, { id: 'p', label: 'Pessimistic', min: 4, max: 24, value: 13, fmt: function (v) { return v + ' days'; } }],
    run: function (v) {
      var o = Math.min(v.o, v.m), m = v.m, p = Math.max(v.p, v.m + 1), e = (o + 4 * m + p) / 6, t = (o + m + p) / 3, sd = (p - o) / 6, a = 1 + 4 * (m - o) / (p - o), b = 1 + 4 * (p - m) / (p - o), D = [];
      for (var i = 0; i <= 60; i++) { var x = i / 60, y = Math.pow(x, a - 1) * Math.pow(1 - x, b - 1); D.push({ day: Math.round((o + x * (p - o)) * 100) / 100, y: y }); } var mx = Math.max.apply(null, D.map(function (d) { return d.y; })); D.forEach(function (d) { d.y = Math.round(d.y / mx * 1000) / 10; });
      return { e: e, m: m, chart: { type: 'area', data: D, x: 'day', y: 'y', xt: 'num', h: 220, legend: false, fy: function () { return ''; }, xTitle: 'Days', yTitle: 'How likely' }, cards: [['Most likely', m + ' days', 'mustard'], ['Expected (PERT)', e.toFixed(1) + ' days', 'teal'], ['Triangle', t.toFixed(1) + ' days', 'lake'], ['Spread (SD)', sd.toFixed(1) + ' days', 'persimmon']], tone: e - m > 0.45 ? 'bad' : 'good', say: Math.abs(e - m) < 0.05 ? '<b>The same on both sides.</b> Only now is the most likely value also the average. In real work this is rare.' : e > m ? 'Whoever writes down "' + m + ' days" is short by <b>' + (e - m).toFixed(1) + ' days</b> on average. For forty tasks like this one, that would be ' + Math.round((e - m) * 40) + ' days.' : 'Here the good case is far away and the bad one close. Does that ever happen? Perhaps when somebody has already put a reserve into the likely value.' };
    },
    goals: [['Make the curve the same on both sides, so that the average equals the likely value', function (v, r) { return Math.abs(r.e - r.m) < 0.05; }], ['Make the average at least 2 days larger than the likely value', function (v, r) { return r.e - r.m >= 2; }]], tries: [{ o: 3, m: 8, p: 13 }, { o: 3, m: 5, p: 20 }]
  });
  S.talk('card-table', { cases: [
    { title: 'The order list', who: 'The table', intro: 'Four people have chosen their cards for "Order list for the shop".', turns: [
      { say: 'The cards are turned over: Mina 13, Lee 3, Sam 5, Noor 5.', options: [['The average is 6.5. Let\'s take 5.', 'Mina shrugs and says nothing. In week three it turns out what she knew.', 0], ['Mina and Lee, what do you see that the others don\'t?', 'Mina: "What happens to orders that come in while the tablet is off?" Lee: "I built something like that last year, half of it can be reused."', 2], ['Mina, 13? Isn\'t that a bit much?', 'Mina: "Then write 8." She will never show a 13 again.', 0]] },
      { say: 'Everybody has heard both sides. Sam scratches his head.', options: [['Then we play again.', 'Mina 8, Lee 5, Sam 8, Noor 8.', 2], ['So let\'s say 8, all right?', 'Everybody nods. Lee looks as if he would have liked to say something.', 1], ['Let\'s discuss it until we agree.', 'Twenty minutes later the coffee is cold.', 0]] },
      { say: 'Lee is still at 5, the others are at 8.', options: [['Lee, please join the majority.', 'Lee joins them. He doesn\'t say why he had 5.', 0], ['Can you live with 8, Lee, or does something important go missing?', 'Lee: "I can live with it. But let\'s write down that my old code exists." Good that he said it.', 2], ['A third round.', 'The same cards again.', 1]] }
    ], end: 'The number is 8. The profit is different: everybody now knows about the tablet that is switched off, and about Lee\'s old code.' },
    { title: 'The till system', who: 'The table', intro: 'Now "Connect the till system". Nobody has done that before.', turns: [
      { say: '20, 13, 2 and a question mark.', options: [['Then we take 20 to be safe.', 'The 20 now stands in the plan and looks like knowledge.', 0], ['Whoever has the question mark: what would you need to know?', 'Noor: "Whether the till has any interface at all. One phone call to the maker."', 2], ['A question mark isn\'t a card.', 'It is the most honest one on the table.', 0]] },
      { say: 'Sam: "I had 2 because the brochure says: easy to connect."', options: [['Brochures!', 'Laughter. Sam is embarrassed.', 0], ['Good, that is a hint. Who calls the maker, and how much time do we want to spend on finding out?', 'Noor calls. Two days for trying it out, then you estimate again.', 2], ['Then let\'s average between 2 and 20.', '11 isn\'t even a card.', 0]] }
    ], end: 'Sometimes the best result is <b>no number</b>, but a small task: find out for two days, then estimate again.' }
  ] });
  var YN = ['I would build on it', 'I would ask first'];
  BENCH.judge('honest-estimate', { word: 'Sentence', items: [
    ['"The last three kitchens took 5, 6 and 9 weeks. I expect 5 to 9."', 0, 'Real numbers, a range, and the bad case is in it.', 'What would you ask? It is already in there.'],
    ['"It takes four days, if nothing gets in the way."', 1, 'Something always gets in the way.', 'And what got in the way the last time?'],
    ['"$12,417.50."', 1, 'Two decimal places don\'t make a guess better.', 'What is it based on, and what is the range?'],
    ['"8 to 14 days. It depends on when the wood comes. I will know on Thursday."', 0, 'Range, reason, date.', 'A model sentence. Nothing is missing.'],
    ['"You need it by the 9th? Then it will be ready by the 9th."', 1, 'That is your target, coming back to you as an estimate.', 'How long would you say if I hadn\'t named a date?'],
    ['"We need 40 hours, so one week."', 1, 'Nobody has 40 undisturbed hours a week.', 'Who does it, and how many days a week do they have for us?'],
    ['"I don\'t know. Give me two days, then I will tell you what I found out."', 0, 'An honest answer with a date. That is worth more than a made-up number.', 'You could ask what the person will try in the two days. But the sentence is good.']
  ].map(function (r) { return { q: r[0], options: YN.map(function (w, i) { return [w, r[2 + i]]; }), answer: r[1] }; }), end: 'Honest estimates have a range, a reason and a date for the next one. Exact numbers without a reason are the ones to be careful with.' });
})();
