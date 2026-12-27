/* Chapter 18: causes without an experiment. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  // 1. two worlds
  var a = {}, g1 = ST.rng(181);
  a.w1 = ['t_step', { x: -2.45, z: -.3, sx: 1.45, sy: .5, sz: 1.5, tint: 'oak' }]; a.w2 = ['t_step', { x: 2.45, z: -.3, sx: 1.45, sy: .5, sz: 1.5, tint: 'plum' }];
  a.n1 = ['t_mark', { x: -2.45, z: 2.2, s: .75, tint: 'teal', tag: 'our world' }]; a.n2 = ['t_mark', { x: 2.45, z: 2.2, s: .75, tint: 'plum', tag: 'the other world' }];
  a.p1 = ['t_sprout', { x: -2.45, z: -.2, y: .25, s: 1.6, tint: 'green', info: ['Our plant', 'The one that Juno waters every day.'] }]; a.p2 = ['t_sprout', { x: 2.45, z: -.2, y: .25, s: 1.6, tint: 'green', info: ['The same plant', 'The same seed, the same soil, the same summer. Only one thing is different.'] }];
  a.f = ['t_can', { x: -4.1, z: .9, y: 0, s: .8, tint: 'persimmon', vis: 0, info: ['The new feed', 'Only given in our world.'] }];
  a.q = ['t_sprout', { x: 2.45, z: -.2, y: .25, s: 1.9, tint: 'moss', vis: 0, info: ['The neighbour\'s plant', 'Another plant, in the shade, without feed.'] }];
  a.b = ['t_board', { x: 0, z: -3.4, s: 1, tag: 'one plant', tagY: 3.1 }];
  KT3D.lab('two-worlds-3d', {
    set: 'trialgarden', view: { dist: 11.2, pitch: .5, y: .75, z: 0 }, actors: a,
    scenes: [
      { tab: 'Both worlds', start: ['One plant, two worlds', 'On the left our garden. On the right the same garden in another world, on the same day.'], steps: [
        { t: 'One thing is different', p: 'In our world Juno gives the plant the new feed. In the other world not. Everything else is the same.', do: { f: { vis: 1, hop: .6 }, n1: { tag: 'with feed' }, n2: { tag: 'without feed' } } },
        { t: 'Ten weeks later', p: 'Left 5.0 kg, right 4.2 kg.', do: { p1: { s: 4.4 }, p2: { s: 3.7 }, n1: { tag: 'Y1 = 5.0 kg' }, n2: { tag: 'Y0 = 4.2 kg' } } },
        { t: 'The effect', p: 'For <b>this</b> plant the feed brought 0.8 kg. This is what "effect" means: the same plant, two worlds, one difference.', do: { b: { tag: 'effect: +0.8 kg', tone: 'green', idle: 'glow' } } },
        { t: 'Back to reality', p: 'The other world is closed to us. We see 5.0 kg, and nothing to compare it with. It is like this with every plant, every customer, every shop.', do: { p2: { vis: 0 }, w2: { tint: 'grey' }, n2: { tag: 'Y0 = ?' }, b: { tag: 'effect: ?', tone: 'dark', idle: '' } } }
      ] },
      { tab: 'Ask the neighbour', set: { p1: { s: 4.4 }, p2: { vis: 0 }, n1: { tag: 'with feed: 5.0 kg' }, n2: { tag: 'the neighbour' }, w2: { tint: 'grey' } }, start: ['A stand-in', 'We need somebody for the empty place. How about the plant next door that got no feed?'], steps: [
        { t: 'Put it there', p: 'It bears 2.6 kg. 5.0 minus 2.6 is 2.4 kg. A fantastic feed!', do: { q: { vis: 1, s: 2.3, hop: .5 }, n2: { tag: 'without: 2.6 kg' }, b: { tag: 'effect: +2.4 kg?', tone: 'mustard' } } },
        { t: 'Look more closely', p: 'The neighbour stands in the shade. Even in the other world, our plant would have borne 4.2 kg, not 2.6.', do: { q: { idle: 'shake' }, b: { tag: '0.8 effect + 1.6 sun', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: a poor stand-in', 'Of the 2.4 kg, only 0.8 are due to the feed. The other 1.6 would have been there anyway. All methods in this chapter look for a better stand-in.', 0, 'Back to both worlds'] }
      ] }
    ]
  });
  // 2 + 3. small diagrams
  function dag(P, E, o) { // P: { id: [x, y, words, state] }, E: [[from, to, colour, dash]]
    o = o || {}; var w = 620, h = o.h || 250, s = '<defs>' + ['ink', 'teal', 'red', 'grey'].map(function (c) { return '<marker id="dg-' + c + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + CO[c] + '"/></marker>'; }).join('') + '</defs>', bw = function (id) { return Math.max(84, P[id][2].length * 8.6 + 26); };
    E.forEach(function (e) { var p = P[e[0]], q = P[e[1]], dx = q[0] - p[0], dy = q[1] - p[1], cut = function (id) { return Math.min(Math.abs((bw(id) / 2 + 5) / (dx || 1e-6)), Math.abs(24 / (dy || 1e-6))); }, t0 = cut(e[0]), t1 = 1 - cut(e[1]); s += '<line x1="' + (p[0] + dx * t0) + '" y1="' + (p[1] + dy * t0) + '" x2="' + (p[0] + dx * t1) + '" y2="' + (p[1] + dy * t1) + '" stroke="' + CO[e[2] || 'ink'] + '" stroke-width="3"' + (e[3] ? ' stroke-dasharray="7 6"' : '') + ' marker-end="url(#dg-' + (e[2] || 'ink') + ')"/>'; });
    Object.keys(P).forEach(function (k) { var p = P[k], b = bw(k), st = p[3] || 'plain', f = { plain: '#f0dfb8', main: '#cfe0d8', held: '#e8c9a8' }[st]; s += '<rect x="' + (p[0] - b / 2) + '" y="' + (p[1] - 19) + '" width="' + b + '" height="38" rx="10" fill="' + f + '" stroke="' + (st === 'held' ? '#b04a1c' : '#a08a68') + '" stroke-width="' + (st === 'held' ? 4 : 1.5) + '"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#3a2f25">' + p[2] + '</text>'; });
    return '<div style="overflow-x:auto"><svg viewBox="0 0 ' + w + ' ' + h + '" style="display:block;width:100%;min-width:430px;max-width:720px;margin:0 auto" role="img" aria-label="Diagram with arrows">' + s + '</svg></div>';
  }
  var CO = { ink: '#3a2f25', teal: '#146b66', red: '#a83422', grey: '#a08a68' };
  var ST4 = {
    ice: ['Ice cream and fans', 'On days when a lot of ice cream is sold, the shop also sells many fans. Nobody buys a fan because of an ice cream. Both sell on hot days.', ['ice cream', 'fans', 'heat'], ['-', 'ba', 'ba'], 'A <b>fork</b>. Heat is a common cause (a confounder). If you compare days with the same heat, ice cream and fans have nothing to do with each other.'],
    net: ['Net and harvest', 'A net keeps snails out. Fewer snails eat fewer leaves, so the harvest is larger. The net does nothing else.', ['net', 'harvest', 'snails'], ['-', 'ab', 'ba'], 'A <b>chain</b>. The snails are a mediator. If you hold them still, the effect of the net disappears.'],
    win: ['The shop window', 'A plant gets into the window if it is pretty, or if it is cheap. Pretty plants aren\'t cheaper or dearer than others.', ['pretty', 'cheap', 'window'], ['-', 'ab', 'ab'], 'A <b>collider</b>. The window is a common consequence. In the window, pretty plants are dear, but this comes only from the selection.'],
    card: ['The loyalty card', 'Keen gardeners take the card more often, and they spend more. The card itself also makes people spend more.', ['card', 'spend', 'keen'], ['ab', 'ba', 'ba'], 'A direct effect <b>and</b> a confounder. This is the most common case: the effect exists, but the simple comparison exaggerates it.']
  };
  // pairs: A-B, A-C, B-C. 'ab' = from the first to the second
  BENCH.dials('draw-the-arrows', {
    controls: [{ id: 's', label: 'The story', options: Object.keys(ST4).map(function (k) { return [k, ST4[k][0]]; }), value: 'ice' }, { id: 'p', label: 'A and B', options: [['-', 'no arrow'], ['ab', 'A → B'], ['ba', 'B → A']], value: '-' }, { id: 'q', label: 'A and C', options: [['-', 'no arrow'], ['ab', 'A → C'], ['ba', 'C → A']], value: '-' }, { id: 'r', label: 'B and C', options: [['-', 'no arrow'], ['ab', 'B → C'], ['ba', 'C → B']], value: '-' }],
    run: function (v) {
      var S = ST4[v.s], D = [v.p, v.q, v.r], N = [['a', 'b'], ['a', 'c'], ['b', 'c']], E = [], ok = 0; D.forEach(function (d, i) { if (d === S[3][i]) ok++; if (d !== '-') E.push(d === 'ab' ? N[i] : [N[i][1], N[i][0]]); });
      var all = ok === 3, loop = (v.p === 'ab' && v.r === 'ab' && v.q === 'ba') || (v.p === 'ba' && v.r === 'ba' && v.q === 'ab');
      return { all: all, html: '<p style="margin:0 0 6px">' + S[1] + '</p>' + dag({ a: [120, 190, 'A: ' + S[2][0], 'main'], b: [500, 190, 'B: ' + S[2][1], 'main'], c: [310, 50, 'C: ' + S[2][2]] }, E.map(function (e) { return e.concat([all ? 'teal' : 'ink']); })), cards: [['pairs right', ok + ' of 3', all ? 'moss' : 'mustard']], say: all ? S[4] : loop ? 'These arrows lead in a circle. That isn\'t allowed: nothing can be its own cause.' : 'An arrow only for a <b>direct</b> effect that the story tells you about. If the story doesn\'t say so, no arrow.', tone: all ? 'good' : loop ? 'bad' : 'info' };
    },
    goals: Object.keys(ST4).map(function (k) { return [ST4[k][0] + ': all three pairs right.', function (v, r) { return v.s === k && r.all; }]; }), tries: Object.keys(ST4).map(function (k) { var t = ST4[k][3]; return { s: k, p: t[0], q: t[1], r: t[2] }; })
  });
  // 3. open and close
  function ols(M, y) { var p = M[0].length, A = ST.seq(p, function (i) { return ST.seq(p + 1, function (j) { return ST.sum(M.map(function (r, k) { return r[i] * (j < p ? r[j] : y[k]); })); }); }); for (var i = 0; i < p; i++) for (var k = 0; k < p; k++) if (k !== i) { var f = A[k][i] / A[i][i]; for (var j = i; j <= p; j++) A[k][j] -= f * A[i][j]; } return A.map(function (r, i) { return r[p] / r[i]; }); }
  var DG = {
    a: ['A common cause', ['light', 'heating'], function (g) { var u = g.n(), w = g.n(), t = u + g.n() > 0 ? 1 : 0; return [t, 4 * t + 3 * u + 2 * w + g.n(0, 2), u, w]; }, [['u', 't'], ['u', 'y'], ['w', 'y'], ['t', 'y']], { u: 1 }, { u: 'You close the back door through the light. That is what matters.', w: 'Heating acts only on the sales. It repairs nothing, but makes the result more precise.', uw: 'Perfect: the back door is closed, and the heating removes some of the scatter.', '': 'The back door is open: bright corners got the new shelf <b>and</b> sell better anyway.' }],
    b: ['A step in between', ['stock', 'season'], function (g) { var w = g.n(), t = w + g.n() > 0 ? 1 : 0, u = 2 * t + g.n(); return [t, 2 * t + u + 2.5 * w + g.n(0, 1.5), u, w]; }, [['t', 'u'], ['u', 'y'], ['w', 't'], ['w', 'y'], ['t', 'y']], { w: 1 }, { u: 'The way through the stock is blocked, and the back door through the season is open. Twice wrong.', w: 'Right. The season is closed, and the stock stays free: it is part of the effect.', uw: 'The back door is closed, but you have also cut off the part that works through the larger stock.', '': 'The season acts on both. Back door open.' }],
    c: ['A common consequence', ['photo', 'size'], function (g) { var w = g.n(), t = g.b(.5), y = 4 * t + 2 * w + g.n(0, 2), u = 1.5 * t + .5 * y + g.n(0, .8); return [t, y, u, w]; }, [['t', 'u'], ['y', 'u'], ['w', 'y'], ['t', 'y']], { '': 1, w: 1 }, { u: 'You have opened a path that was closed: the photo is a consequence of both.', w: 'Good. The size acts only on the sales, and makes the result more precise.', uw: 'The size does no harm, but the photo ruins everything.', '': 'Right: here there is no back door at all. The shelf was given out by lot.' }],
    d: ['The M', ['childhood', 'luck'], function (g) { var p = g.n(), q = g.n(), u = p + q + g.n(0, .4), w = g.n(), t = 1.3 * p + g.n(0, .7) > 0 ? 1 : 0; return [t, 4 * t + 3.5 * q + 1.5 * w + g.n(0, 1.5), u, w]; }, [['p', 't'], ['p', 'u'], ['q', 'u'], ['q', 'y'], ['w', 'y'], ['t', 'y']], { '': 1, w: 1 }, { u: '"Childhood" comes <b>before</b> the treatment and still ruins the result: it is a collider between two hidden causes. This is rare, but it exists.', w: 'Good. The path over childhood is closed by itself. Leave it alone.', uw: 'Luck does no harm. Childhood has opened a path between two hidden causes.', '': 'Right: the path is closed by itself.' }]
  }, cache = {};
  function data(k) { if (cache[k]) return cache[k]; var g = ST.rng(1830), D = []; for (var i = 0; i < 3000; i++) D.push(DG[k][2](g)); return cache[k] = D; }
  BENCH.dials('open-and-close', {
    controls: [{ id: 'd', label: 'The diagram', options: Object.keys(DG).map(function (k) { return [k, DG[k][0]]; }), value: 'a' }, { id: 'u', label: 'Upper box in the model?', options: [['0', 'no'], ['1', 'yes']], value: '0' }, { id: 'w', label: 'Lower box in the model?', options: [['0', 'no'], ['1', 'yes']], value: '0' }],
    run: function (v) {
      var S = DG[v.d], D = data(v.d), u = v.u === '1', w = v.w === '1', M = D.map(function (r) { var q = [1, r[0]]; if (u) q.push(r[2]); if (w) q.push(r[3]); return q; }), b = ols(M, D.map(function (r) { return r[1]; }))[1], key = (u ? 'u' : '') + (w ? 'w' : ''), ok = !!S[4][key] || (v.d === 'a' && key === 'uw');
      var P = { t: [110, 150, 'shelf', 'main'], y: [510, 150, 'sales', 'main'], u: [310, 45, S[1][0], u ? 'held' : 'plain'], w: [v.d === 'b' ? 310 : 420, 250, S[1][1], w ? 'held' : 'plain'] }; if (v.d === 'd') { P.p = [110, 45, 'hidden 1']; P.q = [510, 45, 'hidden 2']; }
      return { ok: ok, b: b, html: dag(P, S[3].map(function (e) { return e.concat([e[0] === 't' && e[1] === 'y' ? 'teal' : e[0] === 'p' || e[0] === 'q' ? 'grey' : 'ink', e[0] === 'p' || e[0] === 'q']); }), { h: 290 }), cards: [['estimated effect', b.toFixed(1), ok ? 'moss' : 'red'], ['the truth', '4.0', 'teal']], say: S[5][key], tone: ok ? 'good' : 'bad' };
    },
    goals: Object.keys(DG).map(function (k) { return [DG[k][0] + ': find a model that comes close to 4.0' + (k === 'c' || k === 'd' ? ', and one that ruins it.' : '.'), k === 'c' || k === 'd' ? function (v, r) { return v.d === k && !r.ok; } : function (v, r) { return v.d === k && r.ok; }]; }), tries: [{ d: 'a', u: '1', w: '0' }, { d: 'b', u: '0', w: '1' }, { d: 'c', u: '1' }, { d: 'd', u: '1' }]
  });
  // 4. twins
  var c = {}, g4 = ST.rng(184), H = [44, 58, 36, 50, 64], KM = [0, 1, 1, 0, 2], T3 = ['teal', 'mustard', 'plum'], KN = ['near', 'middle', 'far'], X4 = function (i) { return -3.1 + i * 1.55; }, U = [];
  H.forEach(function (h, i) { U.push([h + [1, -2, 1, -1, 2][i], KM[i], i]); }); [[20, 0], [16, 1], [27, 2], [22, 2], [31, 0], [14, 1], [25, 1], [18, 2], [29, 2]].forEach(function (u) { U.push([u[0], u[1], -1]); });
  var ORD = g4.shuffle(ST.seq(U.length)), SZ = function (h) { return .22 + h * .0155; };
  H.forEach(function (h, i) { c['t' + i] = ['t_bloom', { x: X4(i), z: 1.35, s: SZ(h), tint: T3[KM[i]], info: ['Card holder ' + (i + 1), 'Spent $' + h + ' a month before. Lives ' + KN[KM[i]] + '.'] }]; c['k' + i] = ['t_card', { x: X4(i) + .42, z: 1.9, y: .02, s: .5, tint: 'persimmon', info: ['The card', 'They have a loyalty card.'] }]; });
  U.forEach(function (u, i) { var k = ORD.indexOf(i), r = k < 7 ? 0 : 1; c['u' + i] = ['t_bloom', { x: -3.9 + (k % 7) * 1.3 + r * .3, z: -1.05 - r * 1.15, s: SZ(u[0]), tint: T3[u[1]], info: ['Without a card', 'Spent $' + u[0] + ' a month before. Lives ' + KN[u[1]] + '.'] }]; });
  c.n1 = ['t_mark', { x: -4.75, z: 1.9, s: .7, tint: 'persimmon', tag: 'with card' }]; c.n2 = ['t_mark', { x: -4.75, z: -.6, s: .7, tint: 'grey', tag: 'without' }]; c.b = ['t_board', { x: 0, z: -3.7, s: 1, tag: 'who fits whom?', tagY: 3.0 }];
  var mT = ST.mean(H), mU = ST.mean(U.map(function (u) { return u[0]; })), mM = ST.mean(U.slice(0, 5).map(function (u) { return u[0]; })), rest = ST.seq(9).map(function (i) { return 'u' + (i + 5); });
  KT3D.lab('finding-twins-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .68, y: .45, z: -.2 }, actors: c,
    scenes: [
      { tab: 'Find twins', start: ['Five card holders, fourteen others', 'The size of the flower is the spend <b>before</b> the card. The colour is the distance to the shop: teal near, yellow middle, plum far.'], steps: [
        { t: 'All against all', p: 'Before the card, the card holders spent $' + mT.toFixed(0) + ' on average, the others $' + mU.toFixed(0) + '. If you compare afterwards, you find this gap again.', do: { b: { tag: '$' + mT.toFixed(0) + ' against $' + mU.toFixed(0), tone: 'red', idle: 'shake' } } },
        { t: 'Look for twins', p: 'For each card holder: the one in the back with the same colour and nearly the same size.', do: G.mix(G.set('u', 5, { idle: 'glow', hop: .5 }), { b: { tag: 'same colour, same size', tone: 'dark', idle: '' } }) },
        { t: 'Put them side by side', p: 'Five pairs. All the others aren\'t needed: nobody with a card is like them.', do: G.mix(G.set('u', 5, function (i) { return { x: X4(i), z: -.35, idle: '' }; }), G.set(rest, function () { return { vis: 0 }; })) },
        { t: 'First the balance', p: 'Now it is $' + mT.toFixed(0) + ' against $' + mM.toFixed(0) + ' <b>before</b> the card. Only now may you look at what happened afterwards.', do: { b: { tag: 'before: $' + mT.toFixed(0) + ' and $' + mM.toFixed(0), tone: 'green', idle: 'glow' } } }
      ] },
      { tab: 'No twin', set: G.set(['u4'], function () { return { vis: 0 }; }), start: ['One is missing', 'The customer who was like card holder 5 has moved away.'], steps: [
        { t: 'Four are easy', p: 'Four card holders find a good twin.', do: G.set('u', 4, function (i) { return { x: X4(i), z: -.35, hop: .4 }; }) },
        { t: 'And the fifth?', p: 'The best that is left is half as big. "Better than nothing", says the software, and pairs them.', do: { u7: { x: X4(4), z: -.35, hop: .4, idle: 'shake' }, b: { tag: '$64 against $27', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: nobody comparable', 'If you pair them anyway, their old difference counts as an effect. Leave the fifth one out, and write down for whom the result holds.', 0, 'Find real twins'] }
      ] }
    ]
  });
  // 6. the free-delivery line
  var d = {}, g6 = ST.rng(1863), N6 = 34, PT = ST.seq(N6, function (i) { return 330 + i * 10.3; }), X6 = function (p) { return -4.3 + (p - 330) / 340 * 8.6; }, Y6 = function (s) { return .2 + (s - 30) * .075; }, L6 = function (p) { return 34 + .035 * (p - 330) + (p >= 500 ? 11 : 0); }, S6 = PT.map(function (p) { return L6(p) + g6.n(0, 2.6); });
  PT.forEach(function (p, i) { d['p' + i] = ['t_ball', { x: X6(p), z: 0, y: Y6(S6[i]), s: .5, tint: p >= 500 ? 'teal' : 'mustard', info: [Math.round(p) + ' points', 'Spends $' + S6[i].toFixed(0) + ' a month. ' + (p >= 500 ? 'Free delivery.' : 'Pays for delivery.')] }]; });
  ST.seq(20).forEach(function (i) { var p = i < 10 ? 408 + i * 9.8 : 502 + (i - 10) * 9.8; d['l' + i] = ['t_ball', { x: X6(p), z: .1, y: Y6(L6(p)), s: .26, tint: 'dark', vis: 0 }]; });
  d.gate = ['t_step', { x: X6(499), z: 0, y: 0, sx: .05, sz: .9, sy: 9.5, tint: 'red', info: ['500 points', 'From here on, delivery is free.'] }]; d.j = ['t_cyl', { x: X6(499) + .02, z: .5, y: Y6(L6(499)), sx: .4, sz: .4, sy: 2 * (Y6(L6(500)) - Y6(L6(499))), tint: 'persimmon', vis: 0, info: ['The jump', 'The effect of free delivery, for customers around 500 points.'] }];
  [350, 500, 650].forEach(function (p, i) { d['m' + i] = ['t_mark', { x: X6(p), z: 2, s: .7, tint: i === 1 ? 'red' : 'mustard', tag: p + ' points' }]; }); d.b = ['t_board', { x: 0, z: -3.5, s: 1, tag: 'spend a month', tagY: 3.5 }];
  var IN = PT.map(function (p) { return Math.abs(p - 499) < 92; }), CH = [13, 14, 15, 16];
  KT3D.lab('free-delivery-line-3d', {
    set: 'trialgarden', view: { dist: 11.3, pitch: .32, y: 1.2, z: 0 }, actors: d,
    scenes: [
      { tab: 'At the line', start: ['Customers in a row', 'To the right: more points. Higher: more spend. From the red post at 500 on, delivery is free (teal).'], steps: [
        { t: 'Don\'t compare everybody', p: 'Those far to the right are simply better customers. They would also spend more without free delivery.', do: { p31: { idle: 'glow' }, p32: { idle: 'glow' }, p33: { idle: 'glow' }, p0: { idle: 'glow' }, p1: { idle: 'glow' }, p2: { idle: 'glow' }, b: { tag: 'different people' } } },
        { t: 'Only close to the line', p: 'We only keep customers between 410 and 590 points. A few points more or less are chance.', do: G.mix(G.set('p', N6, function (i) { return IN[i] ? { idle: '' } : { vis: 0, idle: '' }; }), { b: { tag: 'almost the same people' } }) },
        { t: 'A line on each side', p: 'On both sides, the spend rises slowly with the points. The two lines don\'t meet.', do: G.set('l', 20, { vis: 1 }) },
        { t: 'The jump', p: 'Exactly at the line, the spend jumps by about $11. Nothing else changes there. This is the effect of free delivery.', do: { j: { vis: 1, idle: 'glow' }, b: { tag: 'jump: +$11', tone: 'green' } } }
      ] },
      { tab: 'Somebody pushes', start: ['The offer: "Only 20 points missing!"', 'The website now tells customers how many points they need. A pack of seeds is enough.'], steps: [
        { t: 'The clever ones move', p: 'Whoever orders a lot anyway quickly buys something more, and lands just above the line.', do: G.set(CH.map(function (i) { return 'p' + i; }), function (k) { return { x: X6(506 + 9 * k), y: Y6(L6(505)) + .55 + (k % 2) * .5, tint: 'persimmon', hop: .7 }; }) },
        { t: 'A gap and a heap', p: 'Just below the line almost nobody is left, just above there is a crowd. And in this crowd are the best customers.', do: { b: { tag: 'a heap at the line', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: they chose their side', 'Now those just above are different people from those just below. The jump measures both: free delivery and cleverness. Always count the customers on each side.', 0, 'Back to the honest line'] }
      ] }
    ]
  });
  // 8. mix the other shops
  var g8 = ST.rng(188), TT = 100, fA = 0, fB = 0, SH = { s: [], n: [], a: [] }, OAK = []; for (var t = 0; t < TT; t++) { fA += g8.n(0, .06); fB += g8.n(0, .06); var se = Math.sin(t * 2 * Math.PI / 52); SH.s.push(4.6 + .7 * fA + .15 * se + .004 * t); SH.n.push(8.7 + 1.1 * fB + 1.25 * se + .001 * t); SH.a.push(6.0 - .5 * fA + .4 * Math.cos(t * 2 * Math.PI / 52) + .012 * t); OAK.push(.5 * SH.s[t] + .3 * SH.n[t] + .2 * SH.a[t] + g8.n(0, .045) + (t >= 60 ? .55 : 0)); }
  BENCH.dials('mix-the-shops', {
    controls: [{ id: 's', label: 'Saltmarsh', min: 0, max: 100, step: 5, value: 100, fmt: String }, { id: 'n', label: 'Northcote', min: 0, max: 100, step: 5, value: 100, fmt: String }, { id: 'a', label: 'Ashby', min: 0, max: 100, step: 5, value: 100, fmt: String }],
    run: function (v) {
      var z = v.s + v.n + v.a || 1, w = [v.s / z, v.n / z, v.a / z], M = ST.seq(TT, function (t) { return w[0] * SH.s[t] + w[1] * SH.n[t] + w[2] * SH.a[t]; }), e = ST.mean(ST.seq(60, function (t) { return Math.abs(OAK[t] - M[t]); })), gap = ST.mean(ST.seq(40, function (t) { return OAK[60 + t] - M[60 + t]; })), good = e < .09, pc = function (x) { return Math.round(100 * x) + '%'; };
      return { e: e, good: good, w: w, html: PLOT({ x: [1, 100], y: [4, 9], xl: 'week', yl: 'sales ($1,000)', h: 300, label: 'Oakford and the mixture' }, [{ rect: [61, 100, 4, 9], c: 'mustard', o: .13 }, { line: OAK.map(function (y, t) { return [t + 1, y]; }), c: 'ink', w: 3 }, { line: M.map(function (y, t) { return [t + 1, y]; }), c: good ? 'moss' : 'persimmon', w: 3, dash: 1 }, { v: 60.5, c: 'plum', t: 'café opens', w: 2 }]) + '<p style="margin:6px 0 0">Black: Oakford. Dashed: the mixture of ' + pc(w[0]) + ' Saltmarsh, ' + pc(w[1]) + ' Northcote and ' + pc(w[2]) + ' Ashby.</p>', cards: [['mean gap before', e.toFixed(2), good ? 'moss' : 'red'], ['mean gap after', (gap > 0 ? '+' : '') + gap.toFixed(2), good ? 'teal' : 'grey']], say: good ? 'The mixture follows Oakford for 60 weeks. After the opening, Oakford runs about ' + gap.toFixed(2) + ' thousand dollars a week above it. This is the café (true value: 0.55).' : 'As long as the dashed line doesn\'t follow the black one <b>before</b> the café, the gap after it means nothing.', tone: good ? 'good' : 'bad' };
    },
    goals: [['Try a single shop: only Northcote.', function (v, r) { return r.w[1] > .99; }], ['Mix so that the mean gap before is below 0.09.', function (v, r) { return r.good; }]], tries: [{ s: 0, a: 0, n: 100 }, { s: 50, n: 30, a: 20 }]
  });
})();
