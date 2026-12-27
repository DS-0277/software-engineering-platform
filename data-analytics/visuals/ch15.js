/* Chapter 15: customers and products. */
(function () {
  'use strict';
  var G = GREENHOUSE, INK = '#3a2f25', MUT = '#6b5a47', HUE = ['#146b66', '#b04a1c', '#2f6791', '#a87a10', '#a34a61', '#4d6b2b', '#5c3559', '#8a7760'];
  var TAPE = [0, 2, 5, 19, 58, 61, 63, 205, 207, 214, 236, 238], WHAT = ['home', 'Monstera', 'pots', 'Monstera', 'home', 'Monstera', 'basket', 'home', 'basket', 'address', 'address', 'paid'];
  function clock(m) { var t = 9 * 60 + 12 + m; return ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + t % 60).slice(-2); }
  BENCH.dials('event-tape', {
    controls: [{ id: 'g', label: 'A new visit begins after a pause of', min: 5, max: 180, step: 5, value: 5, fmt: function (x) { return x + ' minutes'; } }],
    run: function (v) {
      var n = 0, rows = TAPE.map(function (m, i) { var gap = i ? m - TAPE[i - 1] : null, nw = gap === null || gap > v.g; if (nw) n++; return { m: m, gap: gap, n: n, nw: nw, w: WHAT[i] }; }), W = 640, x = function (m) { return 30 + m / 240 * (W - 60); }, s = '<svg viewBox="0 0 640 112" role="img" aria-label="Twelve clicks on a time line" style="width:100%;height:auto;display:block"><line x1="30" x2="610" y1="58" y2="58" stroke="#bcab90" stroke-width="3"/>';
      for (var k = 1; k <= n; k++) { var R = rows.filter(function (r) { return r.n === k; }), a = x(R[0].m) - 11, b = x(R[R.length - 1].m) + 11; s += '<rect x="' + a + '" y="32" width="' + (b - a) + '" height="52" rx="14" fill="' + HUE[(k - 1) % 8] + '" opacity="0.22"/>'; if (n < 7) s += '<text x="' + (a + b) / 2 + '" y="22" font-size="15" font-weight="700" text-anchor="middle" fill="' + INK + '">' + (b - a > 60 || n < 5 ? 'visit ' : '') + k + '</text>'; }
      rows.forEach(function (r) { s += '<circle cx="' + x(r.m) + '" cy="58" r="7" fill="' + HUE[(r.n - 1) % 8] + '" stroke="#f6eddb" stroke-width="2"/>'; }); [0, 60, 120, 180, 240].forEach(function (m) { s += '<text x="' + x(m) + '" y="105" font-size="13" text-anchor="middle" fill="' + MUT + '">' + clock(m) + '</text>'; });
      return { html: s + '</svg>', cards: [['Events', 12, 'lake'], ['Visits', n, 'persimmon'], ['Visits with a purchase', '1 of ' + n, 'moss'], ['Conversion per visit', (100 / n).toFixed(0) + '%', 'mustard']], table: { head: ['At', 'Event', 'Pause before', 'New visit?', 'Visit'], h: 250, rows: rows.map(function (r) { return [clock(r.m), r.w, r.gap === null ? 'none' : r.gap + ' min', r.nw ? 'yes: 1' : '0', r.n]; }) }, n: n, g: v.g, say: 'One person, one plant, one purchase. And yet the conversion is ' + (100 / n).toFixed(0) + '%, only because of the rule.' };
    },
    goals: [['Set the usual limit of 30 minutes.', function (v) { return v.g === 30; }], ['Find a limit at which there is only one visit, with a conversion of 100%.', function (v, r) { return r.n === 1; }]], tries: [{ g: 30 }, { g: 145 }]
  });

  var N = G.names('v', 20), col = function (i) { return i < 13 ? 'persimmon' : 'teal'; };
  function place(L, x) { var o = {}; L.forEach(function (i, n) { o['v' + i] = { x: x + (n % 4) * 0.36, z: -0.9 + Math.floor(n / 4) * 0.48, hop: 0.4, wait: n * 0.02, vis: 1 }; }); return o; }
  function off(L) { var o = {}; L.forEach(function (i, n) { o['v' + i] = { z: 2.3 + (n % 2) * 0.3, s: 0.5, tint: 'grey', hop: 0.3 }; }); return o; }
  var all = N.map(function (_, i) { return i; }), s2 = all.filter(function (i) { return [3, 9, 17].indexOf(i) < 0; }), s3 = [0, 1, 4, 6, 7, 11, 12, 13, 14, 16, 18], s4 = [0, 1, 4, 6, 7, 13, 14, 16], s5 = [4, 13, 14, 16], s5b = [0, 4, 6, 7, 13, 14, 16];
  function minus(a, b) { return a.filter(function (i) { return b.indexOf(i) < 0; }); }
  var gates = ['home', 'product', 'basket', 'address', 'paid'], gx = [-4.6, -2.7, -0.8, 1.1, 3.0];
  KT3D.lab('garden-path-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.55, y: 0.6, z: 0.2 },
    actors: G.mix(G.each(N, function (k, i) { return ['t_dot', { x: gx[0] + (i % 4) * 0.36, z: -0.9 + Math.floor(i / 4) * 0.48, s: 0.8, tint: col(i), info: [i < 13 ? 'A visitor on a phone' : 'A visitor on a computer', 'One of twenty.'] }]; }), G.each(['g1', 'g2', 'g3', 'g4'], function (k, i) { return ['t_gate', { x: gx[i + 1] - 0.42, z: -1.9, tint: 'moss', tag: gates[i + 1], tone: 'moss', s: 0.85, info: ['Step: ' + gates[i + 1], 'Whoever gets this far is counted here.'] }]; }), { key: ['t_mark', { x: -4.2, z: -2.3, tint: 'cream', tag: '20 at the start', tone: 'dark', s: 1.1 }] }),
    scenes: [
      { tab: 'Down the path', start: ['Twenty visitors', 'Orange: on a phone (13). Green: on a computer (7).'], steps: [
        { t: 'They look at a product', p: '<b>17 of 20</b> go on. The others only wanted the opening hours.', do: G.mix(place(s2, gx[1]), off(minus(all, s2)), { g1: { tag: 'product: 17' } }) },
        { t: 'Into the basket', p: '<b>11 of 17</b>. (On the real website fewer do. But then we would soon have nobody to look at.)', do: G.mix(place(s3, gx[2]), off(minus(s2, s3)), { g2: { tag: 'basket: 11' } }) },
        { t: 'The address form', p: '<b>8 of 11</b> begin to fill it in: 5 phones, 3 computers. These people <b>want</b> to buy.', do: G.mix(place(s4, gx[3]), off(minus(s3, s4)), { g3: { tag: 'address: 8' } }) },
        { t: 'Paid', p: '4 of 8. All three computers get through, but only <b>one of five phones</b>.', do: G.mix(place(s5, gx[4]), { v0: { idle: 'shake' }, v1: { idle: 'shake' }, v6: { idle: 'shake' }, v7: { idle: 'shake' }, g4: { tag: 'paid: 4', tint: 'red', tone: 'red', idle: 'shake' } }), pop: ['red', 'Flow broken: the gate sticks for phones', 'The keyboard covers the button "Continue". Nobody in the office noticed: they all work on computers.', 1, 'Repair the gate'] }
      ] },
      { tab: 'After the repair', set: G.mix(place(s4, gx[3]), G.set('v', 20, function (i) { return s4.indexOf(i) < 0 ? { vis: 0 } : {}; }), { g4: { tag: 'paid' }, key: { tag: 'the last step' } }), start: ['The button is visible now', 'Eight people stand at the form again.'], steps: [
        { t: 'Seven of eight', p: 'Four of five phones and all computers. One still changes their mind, as is normal.', do: G.mix(place(s5b, gx[4]), { g4: { tag: 'paid: 7', idle: 'glow' } }) }
      ] }
    ]
  });

  var TRI = [['2024 Q3', 219, 48, 45, 53, 39], ['2024 Q4', 201, 40, 47, 29, 28], ['2025 Q1', 220, 41, 30, 33, 32], ['2025 Q2', 335, 29, 30, 27, 32], ['2025 Q3', 267, 33, 28, 34, ''], ['2025 Q4', 291, 30, 36, '', ''], ['2026 Q1', 284, 32, '', '', '']];
  BENCH.dials('read-triangle', {
    controls: [{ id: 'd', label: 'Look', options: [['row', 'to the right'], ['col', 'down'], ['dia', 'diagonally']] }],
    run: function (v) {
      var hit = function (r, c) { return c < 2 || TRI[r][c] === '' ? false : v.d === 'row' ? r === 1 : v.d === 'col' ? c === 2 : r + c === 8; }, head = ['First bought', 'Size', '+1 quarter', '+2', '+3', '+4'];
      var h = '<div style="overflow-x:auto"><table style="border-collapse:separate;border-spacing:3px;width:100%;min-width:430px;font-variant-numeric:tabular-nums"><tr>' + head.map(function (t, i) { return '<th style="text-align:' + (i ? 'right' : 'left') + ';padding:6px 8px;color:' + MUT + ';font-weight:600">' + t + '</th>'; }).join('') + '</tr>' + TRI.map(function (r, i) { return '<tr>' + r.map(function (c, k) { var on = hit(i, k), a = k > 1 && c !== '' ? (c - 20) / 40 : 0; return '<td style="padding:7px 8px;border-radius:7px;text-align:' + (k ? 'right' : 'left') + ';color:' + INK + ';background:' + (k > 1 && c !== '' ? 'rgba(20,107,102,' + (a * 0.6).toFixed(2) + ')' : 'transparent') + ';' + (on ? 'outline:3px solid #b04a1c;font-weight:700' : '') + '">' + (c === '' ? '' : k > 1 ? c + '%' : c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
      return { html: h, d: v.d, say: { row: '<b>One group over time.</b> Of the customers of autumn 2024, 40% came again in the next quarter, and after a year still 28%. How do they fade?', col: '<b>The same age, different groups.</b> One quarter after the start: 48, 40, 41, 29, 33, 30, 32%. Newer customers come back less often than older ones. This is the bad news of the triangle, and nobody sees it in the total sales.', dia: '<b>One quarter in the calendar</b> (here: April to June 2026). All groups at the same moment. If something had happened then, all these fields would be weak at once.' }[v.d] };
    },
    goals: [['Which direction shows whether newer groups are better than older ones?', function (v) { return v.d === 'col'; }], ['And which one shows a single quarter in the calendar?', function (v) { return v.d === 'dia'; }]], tries: [{ d: 'col' }, { d: 'dia' }]
  });

  var PEOPLE = null;
  function people() { if (PEOPLE) return PEOPLE; var o = {}, end = Date.parse('2026-06-30'); FERN.sales().forEach(function (s) { if (!s.customer_id) return; var c = o[s.customer_id] = o[s.customer_id] || { last: '', n: {}, m: 0 }; if (s.date > c.last) c.last = s.date; c.n[s.order_id] = 1; c.m += s.sales; }); return (PEOPLE = Object.keys(o).map(function (k) { return { d: Math.round((end - Date.parse(o[k].last)) / 864e5), n: Object.keys(o[k].n).length, m: o[k].m }; })); }
  BENCH.dials('sort-the-customers', {
    controls: [{ id: 'f', label: 'Fading after', min: 60, max: 360, step: 10, value: 360, fmt: function (x) { return x + ' days'; } }, { id: 'l', label: 'Loyal from', min: 2, max: 15, step: 1, value: 15, fmt: function (x) { return x + ' purchases'; } }],
    run: function (v) {
      var P = people(), W = 640, H = 300, x = function (d) { return 44 + d / 920 * (W - 58); }, y = function (n) { return H - 36 - Math.min(20, n) / 20 * (H - 54); }, K = { fading: ['#a87a10', 0, 0], loyal: ['#146b66', 0, 0], other: ['#b3a184', 0, 0] }, tot = 0, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Customers by days since the last purchase and number of purchases" style="width:100%;height:auto;display:block">';
      P.forEach(function (p, i) { var k = p.d > v.f ? 'fading' : p.n >= v.l ? 'loyal' : 'other'; K[k][1]++; K[k][2] += p.m; tot += p.m; if (i % 4 === 0) s += '<circle cx="' + (x(p.d) + (i * 7 % 5) - 2).toFixed(1) + '" cy="' + (y(p.n) + (i * 13 % 9) - 4).toFixed(1) + '" r="3" fill="' + K[k][0] + '" opacity="0.7"/>'; });
      s += '<line x1="' + x(v.f) + '" x2="' + x(v.f) + '" y1="10" y2="' + (H - 36) + '" stroke="' + INK + '" stroke-dasharray="6 4"/><line x1="44" x2="' + x(v.f) + '" y1="' + y(v.l - 0.5) + '" y2="' + y(v.l - 0.5) + '" stroke="' + INK + '" stroke-dasharray="6 4"/>'; [0, 180, 365, 730].forEach(function (d) { s += '<text x="' + x(d) + '" y="' + (H - 18) + '" font-size="13" text-anchor="middle" fill="' + MUT + '">' + d + '</text>'; }); [1, 5, 10, 15, 20].forEach(function (n) { s += '<text x="36" y="' + (y(n) + 4) + '" font-size="13" text-anchor="end" fill="' + MUT + '">' + n + (n === 20 ? '+' : '') + '</text>'; }); s += '<text x="' + (W - 14) + '" y="' + (H - 3) + '" font-size="13" text-anchor="end" font-weight="600" fill="' + INK + '">days since the last purchase</text></svg>';
      var c = function (k, col) { return [{ fading: 'Fading or gone', loyal: 'Loyal', other: 'The rest' }[k], K[k][1].toLocaleString('en-US') + ' · ' + Math.round(100 * K[k][2] / tot) + '% of sales', col]; }, share = K.loyal[1] / P.length;
      return { html: s, cards: [c('loyal', 'teal'), c('other', 'plum'), c('fading', 'mustard')], share: share, money: K.loyal[2] / tot, f: v.f, l: v.l, say: 'Up: more purchases. To the right: longer ago. ' + (share < 0.05 ? 'Hardly anybody is loyal by this rule. A letter for ' + K.loyal[1] + ' people is a nice gesture, but no strategy.' : share > 0.4 ? 'If nearly everybody is loyal, nobody is.' : Math.round(share * 100) + '% of the customers bring ' + Math.round(100 * K.loyal[2] / tot) + '% of the sales.') };
    },
    goals: [['Set the limits so that the loyal ones are about 20% of the customers and bring more than half of the sales.', function (v, r) { return r.share > 0.15 && r.share < 0.25 && r.money > 0.5; }], ['Make "fading" begin after half a year.', function (v, r) { return r.f === 180; }]], tries: [{ f: 200, l: 5 }, { f: 180, l: 5 }]
  });

  BENCH.dials('lift-lab', {
    controls: [{ id: 'a', label: 'Receipts with cake', min: 50, max: 400, step: 10, value: 100 }, { id: 'b', label: 'Receipts with coffee', min: 100, max: 900, step: 10, value: 300 }, { id: 'c', label: 'Of those with cake, also coffee', min: 0, max: 100, step: 5, value: 60, fmt: function (x) { return x + '%'; } }],
    run: function (v) { var both = Math.round(v.a * v.c / 100), lift = (v.c / 100) / (v.b / 1000), ex = v.a * v.b / 1000; return { chart: { type: 'bar', x: 'what', y: 'receipts', data: [{ what: 'both, really', receipts: both }, { what: 'both, by chance alone', receipts: Math.round(ex) }], label: true, ymax: 400, hl: 'both, really', h: 150, title: 'Of 1,000 receipts' }, cards: [['Support', (both / 10).toFixed(0) + '%', 'lake'], ['Confidence', v.c + '%', 'mustard'], ['Coffee in general', (v.b / 10).toFixed(0) + '%', 'plum'], ['Lift', lift.toFixed(2), lift > 1.2 ? 'moss' : lift < 0.8 ? 'red' : 'persimmon']], lift: lift, c: v.c, say: lift > 1.2 ? 'More often together than chance would bring: they belong together.' : lift < 0.8 ? 'Rarer than by chance: either cake or coffee.' : 'As often as by chance. The confidence of ' + v.c + '% says nothing, since ' + (v.b / 10).toFixed(0) + '% of all people take coffee.', tone: lift > 1.2 ? 'good' : '' }; },
    goals: [['Confidence of at least 80%, and yet no connection at all (lift about 1).', function (v, r) { return r.c >= 80 && Math.abs(r.lift - 1) < 0.05; }], ['Confidence of only 30%, but a lift of at least 2.', function (v, r) { return r.c <= 30 && r.lift >= 2; }]], tries: [{ a: 100, b: 800, c: 80 }, { a: 100, b: 150, c: 30 }]
  });

  BENCH.dials('warning-light', {
    controls: [{ id: 'd', label: 'The light goes on after', min: 5, max: 55, step: 1, value: 55, fmt: function (x) { return x + ' silent days'; } }, { id: 'c', label: 'What we do then', options: [['0', 'a friendly mail'], ['5', 'a $5 voucher'], ['20', 'a $20 voucher']] }],
    run: function (v) {
      var W = CASES.warning(), on = W.filter(function (r) { return r.days_silent >= v.d; }), hit = on.filter(function (r) { return r.left === 'yes'; }).length, all = W.filter(function (r) { return r.left === 'yes'; }).length, p = on.length ? hit / on.length : 0, rc = hit / all, saved = hit * 0.25 * 50 - on.length * +v.c;
      var bins = []; for (var b = 0; b < 60; b += 5) ['stayed', 'left'].forEach(function (k) { bins.push({ days: String(b), who: k, people: W.filter(function (r) { return r.days_silent >= b && r.days_silent < b + 5 && (r.left === 'yes') === (k === 'left'); }).length }); });
      return { chart: { type: 'column', x: 'days', y: 'people', color: 'who', stack: true, data: bins, ordered: true, h: 230, colors: { stayed: '#bcab90', left: '#a83422' }, title: 'Subscribers by days of silence on 1 June' }, cards: [['Lights on', on.length, 'mustard'], ['Caught (recall)', hit + ' of ' + all + ' = ' + Math.round(rc * 100) + '%', 'teal'], ['Right alarms (precision)', Math.round(p * 100) + '%', 'lake'], ['Gain, if every 4th stays', '$' + Math.round(saved), saved > 0 ? 'moss' : 'red']], rc: rc, p: p, saved: saved, c: v.c, say: rc >= 0.9 ? 'You find nearly everyone. The price: ' + (on.length - hit) + ' false alarms.' : p >= 0.8 ? 'Hardly any false alarms, but ' + (all - hit) + ' people leave without a word from you.' : 'In between: ' + (on.length - hit) + ' false alarms, ' + (all - hit) + ' overlooked.' };
    },
    goals: [['Catch at least 90% of those who leave.', function (v, r) { return r.rc >= 0.9; }], ['With the $5 voucher: find a limit at which something is still gained.', function (v, r) { return r.c === '5' && r.saved > 0; }]], tries: [{ d: 25, c: '0' }, { d: 30, c: '5' }]
  });

  BENCH.dials('ltv-dials', {
    controls: [{ id: 'c', label: 'Advertising per new customer', min: 2, max: 60, step: 1, value: 40, fmt: function (x) { return '$' + x; } }, { id: 'o', label: 'Purchases per year', min: 1, max: 8, step: 0.5, value: 2 }, { id: 'a', label: 'Average order', min: 10, max: 60, step: 1, value: 27, fmt: function (x) { return '$' + x; } }, { id: 'm', label: 'Gross margin', min: 20, max: 80, step: 1, value: 58, fmt: function (x) { return x + '%'; } }],
    run: function (v) {
      var pm = v.o / 12 * v.a * v.m / 100, L = []; for (var m = 0; m <= 24; m++) L.push({ month: m, balance: Math.round((pm * m - v.c) * 100) / 100 }); var pay = v.c / pm, r = pm * 12 / v.c;
      return { chart: { type: 'line', x: 'month', y: 'balance', data: L, xt: 'num', fy: '$0', h: 240, refs: [{ v: 0, text: 'paid back' }], title: 'What a customer has brought in after so many months' }, cards: [['Profit in 12 months', '$' + (pm * 12).toFixed(0), 'teal'], ['Value ÷ cost', r.toFixed(1), r >= 3 ? 'moss' : r >= 1 ? 'mustard' : 'red'], ['Paid back after', pay > 60 ? 'years' : pay.toFixed(0) + ' months', 'lake']], r: r, pay: pay, v: v, say: r < 1 ? 'After a year, the advertising hasn\'t been paid back yet. Until then you lend every customer money.' : r < 3 ? 'It pays off, but wages and rent have to come out of the rest.' : 'Three times the cost within a year. Here you may spend more.', tone: r >= 3 ? 'good' : r < 1 ? 'bad' : '' };
    },
    goals: [['Without changing the advertising ($40), reach a payback within 12 months.', function (v, r) { return v.c === 40 && r.pay <= 12; }], ['Reach a ratio of at least 3.', function (v, r) { return r.r >= 3; }]], tries: [{ c: 40, o: 3, a: 27, m: 58 }, { c: 10, o: 2, a: 27, m: 58 }]
  });
})();
