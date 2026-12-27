/* Chapter 15: running A/B tests. */
(function () {
  'use strict';
  var G = GREENHOUSE, a = {}, BN = [17, 18, 19, 20, 21, 22], GO = [1, 0, 1, 0, 0, 1], HX = function (i) { return -3.8 + i * .95; };
  var SPOT = function (g, k) { return { x: (g ? 2 : -3.4) + (k % 3) * .8, z: -.95 + Math.floor(k / 3) * .8, y: 1 }; };
  a.ba = ['t_bed', { x: -2.6, z: -1.6, s: 1.1, tint: 'mustard' }]; a.bb = ['t_bed', { x: 2.8, z: -1.6, s: 1.1, tint: 'plum' }];
  ST.seq(3).forEach(function (k) { a['fa' + k] = ['t_bloom', { x: -3.5 + k * .9, z: -1.7, y: .3, s: .55, tint: 'mustard', info: ['Old page', 'Version A']}]; a['fb' + k] = ['t_bloom', { x: 1.9 + k * .9, z: -1.7, y: .3, s: .55, tint: 'plum', info: ['New page', 'Version B'] }]; });
  a.ma = ['t_mark', { x: -4.4, z: -.4, s: .75, tint: 'mustard', tag: 'old' }]; a.mb = ['t_mark', { x: 4.5, z: -.4, s: .75, tint: 'plum', tag: 'new' }];
  a.sign = ['signpost', { x: 0, z: .4, s: 1, tag: 'hash(test + visitor)', tagY: 2.35, info: ['The signpost', 'It turns the visitor\'s number and the name of the test into a direction. The same number always gives the same one.'] }];
  a.log = ['t_book', { x: 3.6, z: 1.7, s: 1, tint: 'teal', tag: 'log: empty', info: ['The log', 'Who saw which version, and when.'] }];
  BN.forEach(function (n, i) { a['b' + i] = ['t_bee', { x: HX(i), z: 2.6, y: .7, s: .8, tag: String(n), info: ['Visitor ' + n, 'Goes ' + (GO[i] ? 'to the new page.' : 'to the old page.')] }]; });
  function fly(L) { var o = {}, c = [0, 0]; GO.forEach(function (g, i) { var k = c[g]++; if (L.indexOf(i) >= 0) o['b' + i] = Object.assign({ hop: .6 }, SPOT(g, k)); }); return o; }
  function back() { var o = {}; BN.forEach(function (n, i) { o['b' + i] = { x: HX(i), z: 2.6, y: .7, hop: .5 }; }); return o; }
  KT3D.lab('fork-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .58, y: .7, z: -.1 }, actors: a,
    scenes: [
      { tab: 'A test runs', start: ['Six visitors', 'Each bee has a number. The path forks: the old page on the left, the new one on the right.'], steps: [
        { t: 'Assignment', p: 'Bee 17 reaches the signpost. Its number and the name of the test decide: to the right.', do: { b0: { x: 0, z: 1.3, y: 1.6, hop: .6 }, sign: { idle: 'glow' } } },
        { t: 'Exposure and logging', p: 'It sees the new page. At that moment this is written down: "17, new, 10:04".', do: G.mix(fly([0]), { log: { tag: 'log: 1 line', idle: 'glow' } }) },
        { t: 'All the others', p: 'Each goes its own way. The old group is logged in the same way as the new one.', do: G.mix(fly([0, 1, 2, 3, 4, 5]), { log: { tag: 'log: 6 lines' } }) },
        { t: 'The next day', p: 'They fly home, and come back the next day. The signpost has nothing stored.', do: G.mix(back(), { sign: { idle: '' }, log: { idle: '' } }) },
        { t: 'The same way again', p: 'Same number, same test, same direction. Everybody sees what they already know.', do: G.mix(fly([0, 1, 2, 3, 4, 5]), { sign: { idle: 'glow' } }) }
      ] },
      { tab: 'A coin each time', set: { sign: { tag: 'a coin for each visit' } }, start: ['A simpler idea?', 'A colleague saves themselves the hash: "We just toss a coin at every visit."'], steps: [
        { t: 'Day 1', p: 'It looks just as good.', do: G.mix(fly([0, 1, 2, 3, 4, 5]), { log: { tag: 'log: 6 lines' } }) },
        { t: 'Day 2: bee 17 is on the left', p: 'Yesterday it saw the new price, today the old one. And who gets the credit if it buys now?', do: { b0: { x: -1.7, z: -.7, y: 1.2, hop: 1, tone: 'red', tag: '17: ???', idle: 'shake' }, b3: { x: 2.9, z: -.6, y: 1.2, hop: 1, tone: 'red', tag: '20: ???', idle: 'shake' }, log: { tone: 'red', tag: '17 old, 17 new' } }, pop: ['red', 'Flow broken: a visitor on both sides', 'The groups mix, visitors are confused, and purchases can no longer be matched to one version.', 0, 'Use the hash'] }
      ] }
    ]
  });
  // peeking
  var PK = { 1: 1.96, 2: 2.178, 5: 2.413, 10: 2.555, 20: 2.67 }, OF = { 1: 1.96, 2: 1.977, 5: 2.04, 10: 2.087, 20: 2.126 }, Z = null;
  function paths() { if (Z) return Z; var g = ST.rng(20), n = 1500; Z = ST.seq(n, function () { var s = 0; return ST.seq(20, function (d) { s += g.n(); return s / Math.sqrt(d + 1); }); }); return Z; }
  BENCH.dials('stop-when', {
    controls: [{ id: 't', label: 'Test number', min: 1, max: 60, step: 1, value: 1 }, { id: 'k', label: 'How often do you look?', options: [[1, 'once'], [2, '2 ×'], [5, '5 ×'], [10, '10 ×'], [20, 'daily']], value: 20 }, { id: 'b', label: 'When do you stop?', options: [['n', 'p < 0.05'], ['p', 'Pocock'], ['o', 'O\'Brien-Fleming']], value: 'n' }],
    run: function (v) {
      var P = paths(), k = +v.k, L = ST.seq(k, function (i) { return Math.round(20 * (i + 1) / k); }), bar = function (i) { return v.b === 'n' ? 1.96 : v.b === 'p' ? PK[k] : OF[k] * Math.sqrt(k / (i + 1)); }, stop = function (z) { for (var i = 0; i < k; i++) if (Math.abs(z[L[i] - 1]) > bar(i)) return i; return -1; };
      var r = P.filter(function (z) { return stop(z) >= 0; }).length / P.length, z = P[v.t - 1], s = stop(z), line = z.map(function (y, d) { return [d + 1, y]; }), last = s >= 0 ? L[s] : 20, B = L.map(function (d, i) { return [d, Math.min(bar(i), 4.6)]; }), D = L.filter(function (d) { return d <= last; }).map(function (d) { return [d, z[d - 1]]; });
      return { r: r, hit: s >= 0, html: PLOT({ x: [.4, 20.6], y: [-4.8, 4.8], yl: 'z', xl: 'day', h: 280, xt: [1, 5, 10, 15, 20], label: 'The z value day by day' }, [{ h: 0, c: 'grey', w: 1 }, k > 1 ? { line: B, c: 'red', w: 1.5, dash: 1 } : null, k > 1 ? { line: B.map(function (p) { return [p[0], -p[1]]; }), c: 'red', w: 1.5, dash: 1 } : null, { dots: B.concat(B.map(function (p) { return [p[0], -p[1]]; })), c: 'red', r: 3 }, { line: line, c: 'pale', w: 2 }, { line: line.slice(0, last), c: 'teal', w: 3 }, { dots: D, c: 'teal', r: 4.5 }, s >= 0 ? { dots: [[last, z[last - 1]]], c: 'red', r: 9 } : null]),
        cards: [['this test', s >= 0 ? 'stopped on day ' + last : 'no winner', s >= 0 ? 'red' : 'moss'], ['false alarms in 1,500 tests', Math.round(r * 100) + '%', r > .065 ? 'red' : 'moss']],
        say: (s >= 0 ? '<b>"We have a winner!"</b> But both versions are identical. ' : 'Rightly no winner: both versions are identical. ') + (r > .065 ? 'With this rule, ' + Math.round(r * 100) + ' of 100 such tests raise a false alarm.' : 'With this rule, the promised 5% hold.'), tone: r > .065 ? 'bad' : 'good' };
    },
    goals: [['Crown a wrong winner by looking daily.', function (v, r) { return +v.k === 20 && v.b === 'n' && r.hit; }], ['Look 5 times or more, and still keep to about 5% false alarms.', function (v, r) { return +v.k >= 5 && r.r <= .065; }]], tries: [{ t: 1 }, { t: 2 }, { t: 3 }, { t: 4 }, { t: 5 }, { t: 6 }, { t: 7 }, { t: 8 }, { t: 9 }, { t: 10 }, { t: 11 }, { t: 12 }, { t: 13 }, { t: 14 }, { t: 15 }, { k: 5, b: 'o' }]
  });
  var XX = null;
  BENCH.dials('shrink-interval', {
    controls: [{ id: 'r', label: 'Correlation', min: 0, max: .95, step: .05, value: 0, fmt: function (x) { return x.toFixed(2); } }, { id: 'n', label: 'Customers per group', options: [[500, '500'], [1000, '1,000'], [2000, '2,000'], [4000, '4,000']], value: 1000 }],
    run: function (v) {
      if (!XX) { var g = ST.rng(12); XX = ST.seq(260, function () { return [g.n(), g.n()]; }); }
      var q = Math.sqrt(1 - v.r * v.r), P = XX.map(function (e) { return [40 + 14 * e[0], 40 + 14 * (v.r * e[0] + q * e[1])]; }), se = 14 * Math.sqrt(2 / v.n), h1 = 1.96 * se, h2 = h1 * q, eff = 1, clear = eff - h2 > 0;
      return { clear: clear, need: 1 - q * q, html: PLOT({ x: [8, 72], y: [8, 72], xl: 'spend before the test in $', yl: 'spend during it in $', h: 270, label: 'Before and during' }, [{ dots: P, c: 'teal', r: 3, o: .5 }, { line: [[8, 40 - 32 * v.r], [72, 40 + 32 * v.r]], c: 'persimmon', w: 2.5 }]) + '<p style="margin:10px 0 4px"><b>The interval for the effect</b> (truth: +$1)</p>' + PLOT({ x: [-.6, 2.6], y: [0, 3], yt: 0, xl: 'new minus old in $', h: 150, label: 'Two intervals' }, [{ v: 0, c: 'ink', w: 1.5 }, { line: [[eff - h1, 2], [eff + h1, 2]], c: 'grey', w: 6 }, { dots: [[eff, 2]], c: 'grey', r: 8 }, { line: [[eff - h2, .9], [eff + h2, .9]], c: 'teal', w: 6 }, { dots: [[eff, .9]], c: 'teal', r: 8 }, { text: [2.1, 2.45, 'without'], c: 'grey' }, { text: [2.1, .35, 'with the past'], c: 'teal' }]),
        cards: [['variance left', Math.round(100 * q * q) + '%', 'plum'], ['worth as much as', Math.round(v.n / (q * q)).toLocaleString('en-US') + ' per group', 'lake'], ['zero ruled out?', clear ? 'yes' : 'no', clear ? 'moss' : 'red']],
        say: v.r === 0 ? 'The past says nothing about the present. The adjustment brings nothing, but does no harm either.' : clear && !(eff - h1 > 0) ? '<b>Same customers, clear answer.</b> Without the past, this test would have ended with "can\'t tell".' : clear ? 'Enough customers even without the past.' : 'It is getting narrower, but it isn\'t enough yet.', tone: clear ? 'good' : '' };
    },
    goals: [['1,000 per group: make the effect visible without a single extra customer.', function (v, r) { return +v.n === 1000 && r.clear; }], ['Find the correlation that halves the number of customers needed.', function (v, r) { return r.need >= .48 && r.need <= .52; }]], tries: [{ r: .5 }, { r: .7 }, { r: .95 }]
  });
  // spillover on a slope
  var c = {};
  c.top = ['t_step', { x: -2.6, z: -1.5, y: 0, s: 1, sx: 3.1, sy: 3.2, sz: 2.2, tint: 'moss' }]; c.u = ['t_bed', { x: -2.6, z: -1.5, y: 1.25, s: 1.05, tint: 'plum' }]; c.d = ['t_bed', { x: 2.5, z: -1.2, y: 0, s: 1.05, tint: 'mustard' }];
  ST.seq(3).forEach(function (k) { c['u' + k] = ['t_bloom', { x: -3.6 + k, z: -1.5, y: 1.5, s: .5, tint: 'plum', info: ['Upper bed', 'Gets the new feed.'] }]; c['d' + k] = ['t_bloom', { x: 1.5 + k, z: -1.2, y: .25, s: .5, tint: 'mustard', info: ['Lower bed', 'Should get nothing.'] }]; });
  c.can = ['t_can', { x: -4.4, z: 1.2, s: .9, tint: 'teal', tag: 'new feed' }];
  ST.seq(9).forEach(function (k) { c['w' + k] = ['t_ball', { x: -3.6 + (k % 3), z: -1.1, y: 2, s: .3, tint: 'teal', vis: 0, info: ['Feed', 'It runs where the ground takes it.'] }]; });
  c.mu = ['t_mark', { x: -2.6, z: 1.3, s: .8, tint: 'plum', tag: 'new: 20 cm' }]; c.md = ['t_mark', { x: 2.5, z: 1.3, s: .8, tint: 'mustard', tag: 'old: 20 cm' }];
  c.res = ['t_board', { x: 0, z: -3.7, s: 1, tag: 'difference: 0 cm', tagY: 3.1 }]; c.wall = ['t_hedge', { x: .15, z: -.9, s: 1, sx: .55, sz: 2.6, sy: .9, tint: 'moss', vis: 0, tag: 'a wall between' }];
  var pour = G.set('w', 9, function (k) { return { vis: 1, x: -3.6 + (k % 3) * 1, z: -1.5 + (Math.floor(k / 3) - 1) * .35, y: 1.65, hop: .6 }; }), run = G.set('w', 9, function (k) { return k % 2 ? { x: 1.3 + (k % 4) * .8, z: -1 + (k % 3 - 1) * .3, y: .4, hop: .5 } : {}; });
  function tall(p, s) { return G.set(p, 3, { s: s }); }
  KT3D.lab('downhill-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .5, y: .9, z: .1 }, actors: c,
    scenes: [
      { tab: 'On a slope', start: ['Two beds', 'The upper one gets the new feed, the lower one nothing. The feed really brings 10 cm.'], steps: [
        { t: 'Pour', p: 'The can goes to the upper bed only. Everything according to plan.', do: G.mix({ can: { x: -4.5, z: -.3, y: 2.4 } }, pour) },
        { t: 'It rains', p: 'Water runs downhill, and takes part of the feed with it.', do: run },
        { t: 'Four weeks later', p: 'Both have grown. The upper one by 10 cm, the lower one by 6.', do: G.mix(tall('u', .85), tall('d', .72), { mu: { tag: 'new: 30 cm' }, md: { tag: 'old: 26 cm' } }) },
        { t: 'The test says: only 4 cm', p: 'Rosa thinks the feed is hardly worth it.', do: { res: { tag: 'difference: 4 cm', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: spillover', 'The old group got something as well. The difference in the test is no longer the difference between "everybody" and "nobody".', 1, 'Separate the beds'] }
      ] },
      { tab: 'Separated', set: { wall: { vis: 1 } }, start: ['A wall', 'Whatever is poured on one side stays there. On websites, such walls are whole towns, days or separate stocks.'], steps: [
        { t: 'Pour and wait for rain', p: 'The feed stays in the upper bed.', do: G.mix({ can: { x: -4.5, z: -.3, y: 2.4 } }, pour) },
        { t: 'Four weeks later', p: 'Upper bed +10 cm, lower bed unchanged.', do: G.mix(tall('u', .85), { mu: { tag: 'new: 30 cm' } }) },
        { t: 'The test says 10 cm', p: 'Now the test answers the right question: what if everybody got it?', do: { res: { tag: 'difference: 10 cm', tone: 'green', idle: 'glow' } } }
      ] }
    ]
  });
  var CH = { leaf: ['a blinking leaf on the button', function (w) { return .1 + 3 * Math.exp(-(w - 1) / 1.1); }, .1], menu: ['a new menu', function (w) { return 1.5 - 4.2 * Math.exp(-(w - 1) / 1.6); }, 1.5], fast: ['a faster page', function () { return 1.2; }, 1.2], mail: ['a reminder every day', function (w) { return 2.2 - .55 * w; }, -2.2] };
  BENCH.dials('week-one', {
    controls: [{ id: 'c', label: 'What is being changed?', options: [['leaf', CH.leaf[0]], ['menu', CH.menu[0]], ['fast', CH.fast[0]], ['mail', CH.mail[0]]], value: 'leaf' }, { id: 'w', label: 'You decide after week', min: 1, max: 8, step: 1, value: 1 }],
    run: function (v) {
      var f = CH[v.c][1], g = ST.rng(5 + v.c.length + v.c.charCodeAt(0)), P = ST.seq(8, function (i) { return [i + 1, f(i + 1) + g.n(0, .22)]; }), S = P.slice(0, v.w), m = ST.mean(S.map(function (p) { return p[1]; })), l = S[S.length - 1][1], long = CH[v.c][2], sayGood = m > .3, right = sayGood === (long > .3);
      return { m: m, right: right, sayGood: sayGood, html: PLOT({ x: [.5, 8.5], y: [-3.4, 3.8], xl: 'week since the first visit', yl: 'effect in points', xt: [1, 2, 3, 4, 5, 6, 7, 8], h: 270, label: 'Effect by week' }, [{ h: 0, c: 'ink', w: 1.5 }, { rect: [.5, v.w + .5, -3.4, 3.8], c: 'teal', o: .1 }, v.w === 8 ? { h: long, c: 'moss', dash: 1, w: 2 } : null, { line: S, c: 'teal' }, { dots: S.map(function (p) { return [p[0], p[1], 6]; }), c: 'teal' }]),
        cards: [['mean so far', (m > 0 ? '+' : '') + m.toFixed(1) + ' points', 'teal'], ['last week', (l > 0 ? '+' : '') + l.toFixed(1), 'lake'], ['you would', sayGood ? 'introduce it' : 'drop it', 'plum'], ['in the long run', v.w < 8 ? '?' : (long > 0 ? '+' : '') + long.toFixed(1) + ' points', 'moss']],
        say: v.w < 8 ? (v.w < 3 ? 'One or two weeks. Is this the effect, or only the surprise?' : 'Look at the direction, not only at the mean.') : right ? '<b>After eight weeks your decision is right.</b>' : '<b>The mean of all the weeks still misleads you.</b> Look at the last weeks: that is where it is heading.', tone: v.w < 8 ? '' : right ? 'good' : 'bad' };
    },
    goals: [['Find a change that looks bad in week 1 and turns out well.', function (v, r) { return v.c === 'menu' && v.w === 8; }], ['Find a change that looks good in week 1 and does harm in the long run.', function (v) { return v.c === 'mail' && v.w === 8; }], ['Find the one for which a single week would have been enough.', function (v) { return v.c === 'fast' && v.w === 1; }]], tries: [{ c: 'menu', w: 8 }, { c: 'mail', w: 8 }, { c: 'fast', w: 1 }]
  });
  var RT = [.04, .05, .08, .05, .03], memo = {};
  function gam(g, k) { if (k < 1) return gam(g, k + 1) * Math.pow(1 - g.u(), 1 / k); var d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { var x = g.n(), v = Math.pow(1 + c * x, 3); if (v > 0 && Math.log(1 - g.u()) < .5 * x * x + d - d * v + d * Math.log(v)) return d * v; } }
  function race(s) {
    if (memo[s]) return memo[s]; var g = ST.rng(161), k = [0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0], O = [], got = 0;
    for (var t = 0; t < 6000; t++) {
      if (t % 100 === 0) O.push({ n: n.slice(), k: k.slice(), got: got }); var i = 0, best = -1;
      if (s === 'equal') i = t % 5; else if (s === 'greedy' && g.u() < .1) i = g.i(5); else for (var j = 0; j < 5; j++) { var q; if (s === 'greedy') q = n[j] < 20 ? 2 - n[j] / 100 : k[j] / n[j]; else { var x = gam(g, 1 + k[j]), y = gam(g, 1 + n[j] - k[j]); q = x / (x + y); } if (q > best) { best = q; i = j; } }
      n[i]++; if (g.b(RT[i])) k[i]++; got += RT[i];
    } O.push({ n: n.slice(), k: k.slice(), got: got }); return memo[s] = O;
  }
  BENCH.dials('five-cans', {
    controls: [{ id: 's', label: 'Strategy', options: [['equal', 'equal split'], ['greedy', '90% to the best so far'], ['thompson', 'Thompson sampling']], value: 'equal' }, { id: 't', label: 'Visitors so far', min: 100, max: 6000, step: 100, value: 100 }],
    run: function (v) {
      var o = race(v.s)[v.t / 100], T = ['persimmon', 'mustard', 'moss', 'lake', 'plum'], loss = v.t * .08 - o.got, curve = function (s) { return race(s).slice(0, v.t / 100 + 1).map(function (q, i) { return [i * 100, i * 8 - q.got]; }); };
      var rows = o.n.map(function (n, i) { var w = 100 * n / v.t; return '<div style="display:grid;grid-template-columns:62px 1fr 128px;gap:8px;align-items:center;margin:5px 0;font-size:14px;color:#3a2f25"><b>Can ' + 'ABCDE'[i] + '</b><span style="background:#e6d3ab;border-radius:7px;height:18px;display:block"><span style="display:block;height:18px;border-radius:7px;width:' + Math.max(1.5, w) + '%;background:' + { persimmon: '#b04a1c', mustard: '#a87a10', moss: '#4d6b2b', lake: '#2f6791', plum: '#5c3559' }[T[i]] + '"></span></span><span>' + n.toLocaleString('en-US') + ' visitors, ' + (n ? (100 * o.k[i] / n).toFixed(1) + '%' : 'none') + '</span></div>'; }).join('');
      return { loss: loss, c: o.n[2] / v.t, html: rows + '<p style="margin:12px 0 4px"><b>Regret:</b> buyers lost compared with "the best can from the start"</p>' + PLOT({ x: [0, 6000], y: [0, 190], h: 210, xl: 'visitors', label: 'Regret' }, [v.s !== 'equal' ? { line: curve('equal'), c: 'pale', w: 2.5 } : null, { line: curve(v.s), c: 'teal' }]), cards: [['can C (really 8%) gets', Math.round(100 * o.n[2] / v.t) + '%', 'moss'], ['buyers lost', loss.toFixed(0), loss > 60 ? 'red' : 'teal']],
        say: v.t < 600 ? 'Too early: the shares still jump about. Turn up the visitors.' : v.s === 'equal' ? 'Four fifths of all visitors get a worse can, until the last day. In return you know all five rates about equally well.' : v.s === 'greedy' ? 'The regret keeps growing: one in ten visitors is always sent somewhere at random.' : '<b>The curve flattens out.</b> As soon as it is clear which can is best, hardly anybody gets another one. The price: you know very little about the losers.', tone: v.t >= 600 && v.s === 'thompson' ? 'good' : '' };
    },
    goals: [['Follow the equal split to 6,000 visitors.', function (v) { return v.s === 'equal' && v.t === 6000; }], ['Find a strategy that gives can C more than 60% of 6,000 visitors.', function (v, r) { return v.t === 6000 && r.c > .6; }]], tries: [{ t: 6000 }, { s: 'thompson', t: 6000 }]
  });
})();
