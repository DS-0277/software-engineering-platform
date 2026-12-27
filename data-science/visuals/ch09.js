/* Chapter 9: probability. */
(function () {
  'use strict';
  var G = GREENHOUSE, UP = ['1010010110', '1101111011', '1110110101'], X = function (i) { return -3.3 + i * 0.72; }, Z = [-1.7, 0.2, 2.1];
  var a = { rule: ['t_line', { x: 0, z: 0, vis: 0 }], bot: ['bot', { x: 5.1, z: -1.6, s: 0.7, ry: -0.6, tag: 'you' }] };
  Z.forEach(function (z, r) {
    a['m' + r] = ['t_mark', { x: -4.7, z: z, s: 0.85, tint: ['persimmon', 'teal', 'plum'][r], tag: 'tray ' + (r + 1) }];
    for (var i = 0; i < 10; i++) a['s' + r + i] = ['t_dot', { x: X(i), z: z, y: 0.1, s: 1.1, tint: 'grey', vis: r ? 0 : 1, info: ['One seed', 'It comes up with a probability of 0.7. Before, nobody knows whether this one will.'] }];
    a['b' + r] = ['t_step', { x: -3.6, z: z, y: 0.05, sx: 0.05, sz: 0.55, sy: 1.2, tint: ['persimmon', 'teal', 'plum'][r], vis: 0 }];
    a['g' + r] = ['t_flag', { x: 1.45, z: z + 0.05, s: 0.8, tint: 'moss', vis: 0, tag: r ? '' : '70%' }];
  });
  delete a.rule;
  function sow(r) { var o = {}; for (var i = 0; i < 10; i++) o['s' + r + i] = { vis: 1, hop: 0.5, tint: UP[r][i] === '1' ? 'moss' : 'clay' }; return o; }
  function hide() { var o = {}; Z.forEach(function (z, r) { for (var i = 0; i < 10; i++) o['s' + r + i] = { vis: 0 }; }); return o; }
  function share(v, n) { var o = {}; v.forEach(function (p, r) { o['b' + r] = { vis: 1, x: -3.6 + p * 7.2 / 2, sx: p * 7.2 / 1.31 }; o['m' + r] = { tag: n + ': ' + Math.round(p * 1000) / 10 + '%' }; o['g' + r] = { vis: 1 }; }); return o; }
  KT3D.lab('seed-drop-3d', {
    set: 'seedlab', view: { dist: 11.0, pitch: 0.72, y: 0.6, z: -0.3 }, actors: a,
    scenes: [
      { tab: 'The long run', start: ['Ten seeds, 70%', 'The packet promises: 70% come up. We sow ten seeds in the first tray.'], steps: [
        { t: 'Five of ten', p: 'Only five came up (green). That is 50%. A bad packet?', do: G.mix(sow(0), { m0: { tag: '5 of 10' } }) },
        { t: 'Two more trays', p: 'The same packet: eight of ten, then seven of ten. With ten seeds, anything between four and nine is normal.', do: G.mix(sow(1), sow(2), { m1: { tag: '8 of 10' }, m2: { tag: '7 of 10' } }) },
        { t: '100 seeds in each tray', p: 'Now each bar shows the share of 100 seeds. All three move closer to the green flags at 70%.', do: G.mix(hide(), share([0.64, 0.75, 0.71], 'n=100')) },
        { t: '1,000 seeds in each tray', p: 'Now there is hardly any difference. This is what a probability means: the share <b>in the long run</b>.', do: share([0.689, 0.706, 0.698], 'n=1,000') }
      ] },
      { tab: 'No memory', start: ['One seed after the other', 'Same packet, same 70%. Imagine you sow one seed at a time.'], steps: [
        { t: 'Five failures in a row', p: 'It can happen, about twice in 1,000 tries.', do: (function () { var o = { m0: { tag: 'seed by seed' } }; for (var i = 0; i < 5; i++) o['s0' + i] = { tint: 'clay', hop: 0.3 }; return o; })() },
        { t: '"The next one has to come up!"', p: 'You put all your money on seed number six.', do: { s05: { tint: 'mustard', idle: 'glow', tag: '100%?', tone: 'red' }, bot: { idle: 'nod', tag: 'sure of it' } }, pop: ['red', 'Flow broken: seeds have no memory', 'The sixth seed knows nothing about the first five. Its chance is still 70%. Bad luck isn\'t paid back, it is only drowned by all that comes later.', 0, 'Sow on calmly'] }
      ] }
    ]
  });
  // gates: 20 visitors, 12 on a phone, 2 of them buy; 8 on a computer, 2 of them buy
  var P = [], buy = { 3: 1, 8: 1, 14: 1, 17: 1 }; for (var i = 0; i < 20; i++) P.push({ phone: i < 12, buy: !!buy[i] });
  var v = G.mix({ g1: ['t_gate', { x: -1.5, z: 0.3, s: 1.1, tint: 'lake', tag: 'gate 1', tagY: 2.2 }], g2: ['t_gate', { x: 2.0, z: 0.3, s: 1.1, tint: 'persimmon', tag: 'gate 2', tagY: 2.2 }], c: ['t_board', { x: 0.2, z: -2.6, s: 1.2, tag: 'share', tagY: 3.4 }] }, G.each(G.names('v', 20), function (n, i) { return ['t_dot', { x: -5.0 + (i % 4) * 0.72, z: -1.5 + Math.floor(i / 4) * 0.9, y: 0.1, s: 1.15, tint: P[i].phone ? 'lake' : 'mustard', info: [P[i].phone ? 'On a phone' : 'On a computer', P[i].buy ? 'This visitor buys.' : 'This visitor buys nothing.'] }]; }));
  function gate(fn1, fn2, stage) {
    var o = {}, k = 0, m = 0, w = 0; P.forEach(function (p, i) { if (!fn1(p)) { if (stage === 1) o['v' + i] = { tint: 'grey', op: 0.3 }; return; } if (stage === 1) { o['v' + i] = { x: -0.75 + (k % 3) * 0.66, z: -0.9 + Math.floor(k / 3) * 0.8, hop: 0.5 }; k++; } else if (fn2(p)) { o['v' + i] = { x: 3.0 + (m % 2) * 0.75, z: 0 + Math.floor(m / 2) * 0.8, hop: 0.5 }; m++; } });
    return o;
  }
  var ph = function (p) { return p.phone; }, bu = function (p) { return p.buy; };
  KT3D.lab('path-gates-3d', {
    set: 'trialgarden', view: { dist: 11.6, pitch: 0.66, y: 0.6, z: -0.6 }, actors: v,
    scenes: [
      { tab: 'P(buys | phone)', start: ['100 visitors', 'Each ball stands for five visitors. Blue came with a phone (60), yellow with a computer (40).'], steps: [
        { t: 'Given: phone', p: 'The first gate only lets phones through. From now on, <b>60</b> visitors are "all".', do: G.mix(gate(ph, bu, 1), { g1: { tag: 'phone?', idle: 'nod' }, c: { tag: '60 through' } }) },
        { t: 'Who buys?', p: '10 of these 60 buy. So P(buys | phone) = 10 / 60 = <b>17%</b>.', do: G.mix(gate(ph, bu, 2), { g1: { idle: '' }, g2: { tag: 'buys?' }, c: { tag: '10 of 60 = 17%', idle: 'glow' } }) }
      ] },
      { tab: 'P(phone | buys)', start: ['The same 100 visitors', 'Nothing about the visitors has changed. We only swap the gates.'], steps: [
        { t: 'Given: buys', p: 'Now the first gate only lets buyers through. That is 20 visitors.', do: G.mix(gate(bu, ph, 1), { g1: { tag: 'buys?', tint: 'persimmon' }, g2: { tint: 'lake' }, c: { tag: '20 through' } }) },
        { t: 'Who came with a phone?', p: '10 of the 20. So P(phone | buys) = <b>50%</b>. The same ten people as before, but a completely different "of what".', do: G.mix(gate(bu, ph, 2), { g2: { tag: 'phone?' }, c: { tag: '10 of 20 = 50%', idle: 'glow' } }) },
        { t: 'The headline', p: '"Half of all phone visitors buy something!"', do: { c: { tag: '50% of phones?', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: percent of what?', 'Half of the buyers are on a phone. But only 17% of the phone visitors buy. If you swap the group you divide by, you get another number with another meaning.', 0, 'Read it properly'] }
      ] }
    ]
  });
  BENCH.dials('overlapping-beds', {
    controls: [{ id: 'a', label: 'P(A): sunny beds', min: 10, max: 90, step: 10, value: 50, fmt: function (x) { return x + '%'; } }, { id: 'b', label: 'P(B): watered beds', min: 10, max: 90, step: 10, value: 40, fmt: function (x) { return x + '%'; } }, { id: 'm', label: 'How do they belong together?', options: [['ind', 'independent'], ['with', 'B prefers A'], ['not', 'B avoids A']], value: 'with' }],
    run: function (v) {
      var a = v.a / 10, b = v.b / 10, both = 0, any = 0, s = ''; for (var c = 0; c < 10; c++) for (var r = 0; r < 10; r++) {
        var k = c * 10 + r, A = c < a, B = v.m === 'ind' ? r < b : v.m === 'with' ? k < v.b : k >= 100 - v.b; both += A && B; any += A || B;
        s += '<rect x="' + (c * 30 + 4) + '" y="' + (r * 22 + 4) + '" width="27" height="19" rx="4" fill="' + (A && B ? '#5c3559' : A ? '#dba43a' : B ? '#5f93bb' : '#ead9b5') + '"/>';
      }
      var pa = v.a / 100, pb = v.b / 100, prod = pa * pb; both /= 100; any /= 100; var f = function (x) { return Math.round(x * 100) + '%'; };
      return { both: both, any: any, html: '<svg viewBox="0 0 304 228" style="display:block;width:100%;max-width:440px;margin:0 auto" role="img" aria-label="A field of 100 beds">' + s + '</svg><p style="margin:8px 0 0;text-align:center"><b style="color:#7d5a0c">yellow</b> only A &nbsp; <b style="color:#2f6791">blue</b> only B &nbsp; <b style="color:#5c3559">plum</b> both</p>',
        cards: [['A and B', f(both), 'plum'], ['P(A) × P(B)', f(prod), 'mustard'], ['A or B = ' + f(pa) + ' + ' + f(pb) + ' − ' + f(both), f(any), 'teal'], ['P(B | A)', f(both / pa), 'lake']],
        say: Math.abs(both - prod) < .005 ? '<b>Independent:</b> multiplying gives exactly the overlap, and P(B | A) is the same as P(B).' : 'Here multiplying gives the <b>wrong</b> overlap: ' + f(prod) + ' instead of ' + f(both) + '. Among the sunny beds, ' + f(both / pa) + ' are watered, among all ' + f(pb) + '.', tone: Math.abs(both - prod) < .005 ? 'good' : '' };
    },
    goals: [['Make "and" exactly as large as P(A) × P(B).', function (v) { return v.m === 'ind'; }], ['Bring the overlap to 0, so that you can simply add up for "or".', function (v, r) { return r.both === 0; }], ['Reach "A or B" = 100%.', function (v, r) { return r.any === 1; }]], tries: [{ m: 'ind' }, { m: 'not', a: 50, b: 40 }, { m: 'not', a: 60, b: 40 }]
  });
  BENCH.dials('disease-test', {
    controls: [{ id: 'p', label: 'Really ill', min: 1, max: 40, step: 1, value: 2, fmt: function (x) { return x + '%'; } }, { id: 'h', label: 'The test finds, of the ill', min: 50, max: 100, step: 5, value: 90, fmt: function (x) { return x + '%'; } }, { id: 'f', label: 'False alarms (healthy)', min: 0, max: 20, step: 1, value: 6, fmt: function (x) { return x + '%'; } }],
    run: function (v) {
      var ill = v.p * 10, hit = Math.round(ill * v.h / 100), fa = Math.round((1000 - ill) * v.f / 100), s = '', post = hit / (hit + fa || 1);
      for (var i = 0; i < 1000; i++) { var isIll = i < ill, pos = isIll ? i < hit : i < ill + fa; s += '<circle cx="' + (8 + Math.floor(i / 20) * 12) + '" cy="' + (8 + (i % 20) * 11) + '" r="4.4" fill="' + (isIll ? (pos ? '#a83422' : '#e0a090') : pos ? '#a87a10' : '#dcc99e') + '"/>'; }
      return { post: post, html: '<svg viewBox="0 0 604 226" style="display:block;width:100%" role="img" aria-label="1,000 ferns">' + s + '</svg><p style="margin:8px 0 0"><b style="color:#a83422">● ill, test positive: ' + hit + '</b> &nbsp; <span style="color:#99483a">● ill, missed: ' + (ill - hit) + '</span> &nbsp; <b style="color:#7d5a0c">● healthy, false alarm: ' + fa + '</b> &nbsp; <span style="color:#6b5a45">● healthy, negative: ' + (1000 - ill - fa) + '</span></p>',
        cards: [['positive tests', hit + fa, 'mustard'], ['of these really ill', hit, 'red'], ['P(ill | positive)', Math.round(post * 100) + '%', post > .5 ? 'moss' : 'red']],
        say: post < .5 ? 'Most alarms are <b>false</b>. There are so many healthy ferns that even ' + v.f + '% of them outweigh the ill ones.' : 'Now a positive test means: rather ill than healthy. Which dial helped most?', tone: post < .5 ? 'bad' : 'good' };
    },
    goals: [['Leave the disease at 2% and bring P(ill | positive) above 50%.', function (v, r) { return v.p === 2 && r.post > .5; }], ['Leave the test as it was (90% and 6%) and bring it above 80%.', function (v, r) { return v.h === 90 && v.f === 6 && r.post > .8; }]], tries: [{ p: 2, f: 1 }, { p: 30, h: 90, f: 6 }]
  });
})();
