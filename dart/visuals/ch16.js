/* Chapter 16: Capstones. Each lab is the finished program, to play with before you build it. */
(function () {
  'use strict';
  function col(kids) { return el('div', { style: 'display:grid;gap:12px;align-content:start;min-width:0' }, kids); }
  function two(a, b) { return el('div', { class: 'kl-two' }, [col(a), col(b)]); }
  function press(b, on) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.background = on ? '#146b66' : ''; b.style.color = on ? '#fff6e6' : ''; return b; }
  function slider(label, min, max, step, value, show, set) {
    var t = el('b'), i = el('input', { type: 'range', min: min, max: max, step: step, 'aria-label': label });
    i.value = value; function f() { t.textContent = label + ': ' + show(+i.value); }
    i.oninput = function () { f(); set(+i.value); }; f();
    return el('label', { class: 'kl-card', style: 'display:grid;gap:4px' }, [t, i]);
  }
  function p2(n) { return String(n).padStart(2, '0'); }
  function esc2(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* 16.1 */
  KTLAB.custom('budget-lab', function (box) {
    var budget = 300, rate = 85, on = [1, 1, 1, 0, 0, 0];
    var lines = [['1', 'hotel', 120000, 'NOK', 'hotel 1200 NOK Fjord Inn'], ['1', 'food', 1850, 'EUR', 'food 18.50 EUR lunch at the harbour'], ['2', 'train', 49900, 'NOK', 'train 499 NOK Oslo to Bergen'], ['2', 'food', 24000, 'NOK', 'food 240 NOK fish soup'], ['3', 'hotel', 145000, 'NOK', 'hotel 1450 NOK harbour view'], ['3', 'food', 0, '', 'food cheap EUR']];
    var list = el('div', { style: 'display:grid;gap:7px' }), out = el('pre', { class: 'kl-out' }), bars = el('div', { class: 'kl-card', style: 'display:grid;gap:8px' }), goals = KTLAB.goals(['Spend more than you have', 'Stay within the budget with five receipts', 'Hand in a line that makes no sense']);
    function m(c) { return Math.floor(c / 100) + '.' + p2(c % 100); }
    function run() {
      list.innerHTML = ''; bars.innerHTML = '';
      lines.forEach(function (l, i) { var b = press(KTLAB.btn((on[i] ? '✓ ' : '+ ') + 'day ' + l[0] + ': ' + l[4], function () { on[i] = on[i] ? 0 : 1; run(); }), on[i]); b.style.textAlign = 'left'; list.appendChild(b); });
      var text = ['budget ' + budget + ' EUR', 'rate NOK 0.' + String(rate).padStart(3, '0')], days = {}, kinds = {}, order = [], sum = 0, day = '', err = '';
      lines.forEach(function (l, i) {
        if (!on[i]) return; if (l[0] !== day) { day = l[0]; text.push('day ' + day); } text.push(l[4]);
        if (!l[3]) { err = 'FormatException: line ' + text.length + ': cannot read "' + l[4] + '"'; return; }
        var c = l[3] === 'EUR' ? l[2] : Math.floor((l[2] * rate * 1000 + 500000) / 1000000);
        if (!days[day]) order.push(day); days[day] = (days[day] || 0) + c; kinds[l[1]] = (kinds[l[1]] || 0) + c; sum += c;
      });
      out.className = 'kl-out' + (err ? ' bad' : '');
      if (err) { out.textContent = err; goals.done(2); bars.appendChild(el('span', { text: 'One bad line, and there is no report. But the message says exactly where to look.' })); return; }
      var k = Object.keys(kinds).sort(function (a, b) { return kinds[b] - kinds[a] || (a < b ? -1 : 1); }), left = budget * 100 - sum;
      out.textContent = order.map(function (d) { return 'day ' + d + ': ' + m(days[d]) + ' EUR'; }).concat(k.map(function (x) { return x + ' ' + m(kinds[x]) + ' (' + Math.round(kinds[x] * 100 / sum) + '%)'; }), left < 0 ? 'over by: ' + m(-left) + ' EUR' : 'left: ' + m(left) + ' EUR').join('\n');
      var max = Math.max(sum, budget * 100), cols = { hotel: '#5c3559', food: '#b04a1c', train: '#146b66' };
      var bar = el('div', { style: 'position:relative;display:flex;height:30px;border-radius:9px;overflow:hidden;background:#d9c69c' }); k.forEach(function (x) { bar.appendChild(el('div', { style: 'width:' + kinds[x] / max * 100 + '%;background:' + cols[x], title: x })); });
      bar.appendChild(el('div', { style: 'position:absolute;top:0;bottom:0;left:calc(' + budget * 10000 / max + '% - 4px);width:4px;background:#33281f' }));
      bars.appendChild(bar); bars.appendChild(el('div', { class: 'kl-row', html: k.map(function (x) { return '<span style="display:inline-flex;gap:6px;align-items:center"><i style="width:13px;height:13px;border-radius:4px;background:' + cols[x] + '"></i>' + x + '</span>'; }).join('') + '<span>dark line: the budget</span>' }));
      if (left < 0) goals.done(0); if (left >= 0 && on.slice(0, 5).every(Boolean)) goals.done(1);
    }
    box.appendChild(two([slider('Budget', 100, 800, 50, budget, function (v) { return v + ' EUR'; }, function (v) { budget = v; run(); }), slider('1 NOK is', 60, 120, 1, rate, function (v) { return '0.' + String(v).padStart(3, '0') + ' EUR'; }, function (v) { rate = v; run(); }), list], [out, bars, goals]));
    run();
  });

  /* 16.2 */
  KTLAB.custom('eights-table', function (box) {
    var game, names = ['Ada', 'Ben'], SU = 'HDCS', sign = { H: '♥', D: '♦', C: '♣', S: '♠' }, timer = null, table = el('div', { style: 'display:grid;gap:12px' }), log = el('pre', { class: 'kl-out', style: 'height:250px;overflow:auto' }), goals = KTLAB.goals(['See an eight and its wish', 'Play until somebody has won', 'Deal again and get another winner']), first = null;
    function rank(c) { return c.slice(0, -1); } function suit(c) { return c.slice(-1); } function eight(c) { return rank(c) === '8'; }
    function deal() {
      var d = []; SU.split('').forEach(function (s) { '2 3 4 5 6 7 8 9 10 J Q K A'.split(' ').forEach(function (r) { d.push(r + s); }); });
      for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; }
      game = { hands: [d.slice(0, 5), d.slice(5, 10)], top: d[10], pile: d.slice(11), wish: null, turn: 0, passes: 0, story: ['top ' + d[10]], over: false }; draw();
    }
    function step() {
      if (game.over) return; var g = game, w = g.turn % 2, h = g.hands[w], n = names[w];
      var c = h.filter(function (x) { return !eight(x) && (g.wish ? suit(x) === g.wish : suit(x) === suit(g.top) || rank(x) === rank(g.top)); })[0] || h.filter(eight)[0];
      if (c) {
        h.splice(h.indexOf(c), 1); g.top = c; g.passes = 0; g.wish = null;
        if (eight(c)) { var best = 'H', count = function (s) { return h.filter(function (x) { return !eight(x) && suit(x) === s; }).length; }; 'DCS'.split('').forEach(function (s) { if (count(s) > count(best)) best = s; }); g.wish = best; goals.done(0); }
        g.story.push(n + ' plays ' + c + (g.wish ? ' and wishes ' + g.wish : ''));
        if (!h.length) { g.over = true; g.story.push(n + ' wins'); goals.done(1); if (first && first !== n) goals.done(2); first = first || n; }
      } else if (g.pile.length) { h.push(g.pile.shift()); g.passes = 0; g.story.push(n + ' draws'); }
      else { g.story.push(n + ' passes'); if (++g.passes === 2) { g.over = true; g.story.push('nobody wins'); } }
      g.turn++; draw();
    }
    function card(c, big) { var red = 'HD'.indexOf(suit(c)) >= 0; return el('span', { style: 'display:inline-grid;place-items:center;border-radius:9px;background:#fbf0d9;border:2px solid ' + (eight(c) ? '#d79a22' : '#c7ab78') + ';color:' + (red ? '#a83422' : '#33281f') + ';font:700 ' + (big ? '24px' : '16px') + '/1.15 Inter,sans-serif;width:' + (big ? '58px;height:80px' : '40px;height:54px'), html: rank(c) + '<br>' + sign[suit(c)] }); }
    function draw() {
      table.innerHTML = ''; var g = game;
      function hand(i) { var act = !g.over && g.turn % 2 === i; return el('div', { class: 'kl-card', style: act ? 'outline:3px solid #146b66' : '' }, [el('b', { text: names[i] + (act ? ', it is their turn' : '') + ' (' + g.hands[i].length + ')' }), el('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;min-height:54px' }, g.hands[i].map(function (c) { return card(c); }))]); }
      table.appendChild(hand(0));
      table.appendChild(el('div', { class: 'kl-row', style: 'justify-content:center;gap:18px' }, [el('span', { style: 'display:inline-grid;place-items:center;width:58px;height:80px;border-radius:9px;background:#146b66;color:#fff6e6;font:700 15px/1.2 Inter,sans-serif;text-align:center', html: g.pile.length + '<br>left' }), card(g.top, true), el('b', { text: g.wish ? 'wish: ' + sign[g.wish] : 'no wish' })]));
      table.appendChild(hand(1)); log.textContent = g.story.join('\n'); log.scrollTop = log.scrollHeight;
    }
    function auto() { if (timer) { clearInterval(timer); timer = null; } else timer = setInterval(function () { if (!box.isConnected || game.over) { clearInterval(timer); timer = null; play.textContent = 'Play by itself'; return; } step(); }, 500); play.textContent = timer ? 'Pause' : 'Play by itself'; }
    var play = KTLAB.btn('Play by itself', auto);
    box.appendChild(el('div', { class: 'kl-row' }, [KTLAB.btn('One turn', step, 'run'), play, KTLAB.btn('Deal again', deal)]));
    box.appendChild(two([table], [log, goals])); deal();
  });

  /* 16.3 */
  KTLAB.custom('calc-tree', function (box) {
    var input = el('input', { type: 'text', value: '2 + 3 * 4', 'aria-label': 'Formula', spellcheck: 'false', autocomplete: 'off', style: 'flex:1;min-width:0;font:600 17px/1.4 "JetBrains Mono",monospace;padding:9px 12px;border-radius:10px;border:2px solid #146b66;background:#fbf0d9;color:#33281f' });
    var toks = el('div', { class: 'kl-row' }), tree = el('div', { class: 'kl-card', style: 'overflow-x:auto' }), out = el('pre', { class: 'kl-out' }), goals = KTLAB.goals(['Get 20 out of 2, 3 and 4 by adding brackets', 'Build a tree in which ^ leans to the right', 'Make the parser stop with an error']);
    function tokenize(s) { var r = [], re = /\s*(?:(\d+(?:\.\d+)?|[a-zA-Z][a-zA-Z0-9]*|[-+*/^()=])|(\S))/g, m; while ((m = re.exec(s))) { if (m[2]) throw 'unexpected ' + m[2] + ' at ' + (re.lastIndex - 1); r.push([m[1], re.lastIndex - m[1].length]); } return r; }
    function parse(t) {
      var i = 0; function next() { return i < t.length ? t[i][0] : null; }
      function no() { if (next() === null) throw 'unexpected end'; throw 'unexpected ' + t[i][0] + ' at ' + t[i][1]; }
      function chain(signs, part) { var l = part(); while (next() !== null && signs.indexOf(next()) >= 0) { var s = t[i++][0]; l = [s, l, part()]; } return l; }
      function sum() { return chain(['+', '-'], prod); } function prod() { return chain(['*', '/'], minus); }
      function minus() { if (next() === '-') { i++; return ['neg', minus()]; } return pow(); }
      function pow() { var b = atom(); if (next() === '^') { i++; return ['^', b, minus()]; } return b; }
      function atom() { if (next() === '(') { i++; var e = sum(); if (next() !== ')') no(); i++; return e; } if (next() === null || !/^\d/.test(next())) { if (next() !== null && /^[a-z]/i.test(next())) throw 'unknown name: ' + next(); no(); } return +t[i++][0]; }
      var e = sum(); if (next() !== null) no(); return e;
    }
    function ev(e) { if (typeof e === 'number') return e; if (e[0] === 'neg') return -ev(e[1]); var a = ev(e[1]), b = ev(e[2]); if (e[0] === '/' && b === 0) throw 'division by zero'; return e[0] === '+' ? a + b : e[0] === '-' ? a - b : e[0] === '*' ? a * b : e[0] === '/' ? a / b : Math.pow(a, b); }
    function show(v) { var s = v.toFixed(6).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; }
    var cols = { '+': '#146b66', '-': '#146b66', '*': '#b04a1c', '/': '#b04a1c', '^': '#5c3559', neg: '#8f6207' };
    function node(e) {
      if (typeof e === 'number') return el('div', { style: 'padding:6px 12px;border-radius:9px;background:#fbf0d9;border:2px solid #c7ab78;font:700 16px/1.3 "JetBrains Mono",monospace', text: String(e) });
      var c = cols[e[0]]; return el('div', { style: 'display:grid;justify-items:center;gap:7px;padding:7px;border-radius:12px;border:2px solid ' + c + ';background:rgba(251,240,217,.45)' }, [el('div', { style: 'padding:4px 12px;border-radius:9px;color:#fff6e6;font:700 15px/1.3 "JetBrains Mono",monospace;white-space:nowrap;background:' + c, text: (e[0] === 'neg' ? 'minus' : e[0]) + ' = ' + show(ev(e)) }), el('div', { style: 'display:flex;gap:9px;align-items:start' }, e.slice(1).map(node))]);
    }
    function run() {
      toks.innerHTML = ''; tree.innerHTML = '';
      try {
        var t = tokenize(input.value); t.forEach(function (x) { toks.appendChild(el('span', { style: 'padding:4px 10px;border-radius:8px;background:#e6d5b4;font:700 15px/1.4 "JetBrains Mono",monospace', text: x[0] })); });
        if (!t.length) { out.textContent = ' '; return; }
        var e = parse(t), v = ev(e); tree.appendChild(el('div', { style: 'display:flex;min-width:max-content' }, [node(e)])); out.className = 'kl-out'; out.textContent = show(v);
        if (v === 20 && t.some(function (x) { return x[0] === '('; }) && /2/.test(input.value) && /3/.test(input.value) && /4/.test(input.value)) goals.done(0);
        if (JSON.stringify(e).match(/\["\^",[^\]]*,\["\^"/)) goals.done(1);
      } catch (x) { if (typeof x !== 'string') throw x; out.className = 'kl-out bad'; out.textContent = x; tree.appendChild(el('span', { text: 'No tree: the program stops at the first piece that does not fit.' })); goals.done(2); }
    }
    input.oninput = run;
    var ex = el('div', { class: 'kl-row' }, ['2 + 3 * 4', '(2 + 3) * 4', '10 - 4 - 3', '2 ^ 3 ^ 2', '-3 ^ 2', '3 + * 4', '1 / 0'].map(function (f) { return KTLAB.btn(f, function () { input.value = f; run(); }); }));
    box.appendChild(el('div', { class: 'kl-row', style: 'flex-wrap:nowrap' }, [input])); box.appendChild(ex);
    box.appendChild(two([el('b', { text: '1. Pieces' }), toks, el('b', { text: '3. Result' }), out, goals], [el('b', { text: '2. Tree' }), tree])); run();
  });

  /* 16.4 */
  KTLAB.custom('recipe-shop', function (box) {
    var R = [['Waffles', 4, [['flour', 250, 'g'], ['egg', 2, ''], ['milk', 0.5, 'l']], 6], ['Pancakes', 2, [['flour', 100, 'g'], ['egg', 1, ''], ['butter', 20, 'g']], 0], ['Tomato soup', 3, [['tomato', 800, 'g'], ['butter', 30, 'g'], ['flour', 2, 'spoons']], 0]];
    var broken = false, out = el('pre', { class: 'kl-out' }), who = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['Cook two recipes at the same time', 'Find flour on two separate lines. Why?', 'Break one recipe in the file: the others still work']), q = el('input', { type: 'search', placeholder: 'search: egg, soup …', 'aria-label': 'Search recipes', style: 'font:600 15px/1.4 Inter,sans-serif;padding:9px 12px;border-radius:10px;border:2px solid #146b66;background:#fbf0d9;color:#33281f;min-width:0' });
    function pretty(v) { return v.toFixed(2).replace(/\.?0+$/, ''); }
    function run() {
      var sums = {}, from = {}, used = 0;
      R.forEach(function (r, i) { if (!r[3] || (broken && i === 1)) return; used++; r[2].forEach(function (x) { var k = x[0] + '|' + x[2]; sums[k] = (sums[k] || 0) + x[1] * r[3] / r[1]; (from[k] = from[k] || []).push(r[0]); }); });
      var keys = Object.keys(sums).sort(); out.textContent = (broken ? 'Pancakes: bad ingredient 2\n\n' : '') + (keys.map(function (k) { var p = k.split('|'); return p[0] + ' ' + pretty(sums[k]) + (p[1] ? ' ' + p[1] : ''); }).join('\n') || 'nothing to buy');
      var t = q.value.trim().toLowerCase(), hits = R.filter(function (r, i) { return !(broken && i === 1) && (r[0].toLowerCase().indexOf(t) >= 0 || r[2].some(function (x) { return x[0].indexOf(t) >= 0; })); }).map(function (r) { return r[0]; }).sort();
      who.innerHTML = t ? '<b>search("' + esc2(t) + '")</b><br>' + (hits.join(', ') || 'no recipe') : keys.filter(function (k) { return from[k].length > 1; }).map(function (k) { return '<b>' + k.split('|')[0] + '</b> is needed for ' + from[k].join(' and '); }).join('<br>') || 'Items that several recipes need will be named here.';
      if (used > 1) goals.done(0); if (sums['flour|g'] && sums['flour|spoons']) goals.done(1); if (broken) goals.done(2);
    }
    var br = KTLAB.btn('Break the pancakes in the file', function () { broken = !broken; press(br, broken); run(); }); q.oninput = run;
    box.appendChild(two(R.map(function (r) { return slider(r[0] + ' (recipe for ' + r[1] + ')', 0, 12, 1, r[3], function (v) { return v ? v + ' guests' : 'not today'; }, function (v) { r[3] = v; run(); }); }).concat([q, el('div', { class: 'kl-row' }, [br])]), [out, who, goals])); run();
  });

  /* 16.5 */
  KTLAB.custom('station-plan', function (box) {
    var n = 1, stay = 4, gap = 2, T = ['Comet', 'Swan', 'Gull', 'Arrow', 'Heron', 'Lynx'], C = ['#146b66', '#b04a1c', '#5c3559', '#8f6207', '#2f6791', '#4d6b2b'];
    var chart = el('div', { class: 'kl-card', style: 'overflow-x:auto' }), log = el('pre', { class: 'kl-out', style: 'height:230px;overflow:auto' }), goals = KTLAB.goals(['Nobody has to wait', 'Somebody waits longer than 10 minutes', 'Find the smallest number of platforms without waiting']), tried = {};
    function t(m) { return Math.floor(m / 60) + ':' + p2(m % 60); }
    function run() {
      var free = Array(n).fill(0), ev = [], bars = [], end = 0, longest = ['', 0];
      T.forEach(function (name, i) { var at = i * gap, s = stay + (i % 3), k = 0, best = 1e9; free.forEach(function (f, j) { var st = Math.max(at, f); if (st < best) { best = st; k = j; } }); free[k] = best + s; bars.push([i, k, at, best, best + s]); if (best > at) ev.push([at, 2, name + ' waits']); ev.push([best, 1, name + ' arrives on ' + (k + 1)]); ev.push([best + s, 0, name + ' leaves ' + (k + 1)]); if (best - at > longest[1]) longest = [name, best - at]; end = Math.max(end, best + s); });
      ev.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      log.textContent = ev.map(function (e) { return t(e[0]) + ' ' + e[2]; }).concat(longest[1] ? 'longest wait: ' + longest[0] + ' ' + longest[1] + ' min' : 'nobody had to wait').join('\n');
      chart.innerHTML = ''; var W = Math.max(end, 20), wrap = el('div', { style: 'min-width:460px;display:grid;gap:7px' });
      T.forEach(function (name, i) { var b = bars[i], row = el('div', { style: 'display:grid;grid-template-columns:62px 1fr;gap:8px;align-items:center' }), line = el('div', { style: 'position:relative;height:28px;border-radius:7px;background:#e6d5b4' });
        if (b[3] > b[2]) line.appendChild(el('div', { style: 'position:absolute;top:9px;height:10px;border-radius:5px;left:' + b[2] / W * 100 + '%;width:' + (b[3] - b[2]) / W * 100 + '%;background:repeating-linear-gradient(90deg,#a83422 0 6px,#e9b8a4 6px 11px)', title: 'waits' }));
        line.appendChild(el('div', { style: 'position:absolute;top:0;bottom:0;border-radius:7px;display:grid;place-items:center;color:#fff6e6;font:700 14px/1 Inter,sans-serif;left:' + b[3] / W * 100 + '%;width:' + (b[4] - b[3]) / W * 100 + '%;background:' + C[i], text: String(b[1] + 1) }));
        row.appendChild(el('b', { text: name })); row.appendChild(line); wrap.appendChild(row); });
      chart.appendChild(wrap); chart.appendChild(el('small', { text: 'Red dashes: waiting. Coloured: at the platform with this number. Total time: ' + end + ' minutes.' }));
      if (!longest[1]) goals.done(0); if (longest[1] > 10) goals.done(1); var key = stay + '-' + gap; if (longest[1]) tried[key + '-' + n] = 1; else if (n === 1 || tried[key + '-' + (n - 1)]) { if (n > 1) goals.done(2); }
    }
    box.appendChild(el('div', { class: 'kl-two' }, [slider('Platforms', 1, 5, 1, n, String, function (v) { n = v; run(); }), slider('A train comes every', 1, 6, 1, gap, function (v) { return v + ' min'; }, function (v) { gap = v; run(); })]));
    box.appendChild(slider('Shortest stay', 1, 8, 1, stay, function (v) { return v + ' min'; }, function (v) { stay = v; run(); }));
    box.appendChild(chart); box.appendChild(two([log], [goals])); run();
  });

  /* 16.6 */
  KTLAB.custom('sensor-board', function (box) {
    var S = [{ n: 'temp', v: 24, on: 30, off: 25, min: 15, max: 40 }, { n: 'volt', v: 12, min: 0, max: 24 }], ev = [], tick = 0, timer = null, noise = false;
    S.forEach(function (s) { s.h = []; s.high = false; s.last = 0; s.silent = false; s.live = true; });
    var log = el('pre', { class: 'kl-out', style: 'height:170px;overflow:auto' }), cards = el('div', { style: 'display:grid;gap:10px' }), goals = KTLAB.goals(['Trigger "temp high"', 'Go back to 28 degrees: no message. Then make it normal', 'Cut a cable and wait for "silent"', 'Plug it in again']);
    function say(t) { ev.push(t); if (ev.length > 60) ev.shift(); log.textContent = ev.join('\n'); log.scrollTop = log.scrollHeight; }
    function step() {
      if (!box.isConnected) { clearInterval(timer); timer = null; return; } tick++;
      S.forEach(function (s) {
        if (s.live) {
          var v = Math.round((s.v + (noise ? Math.random() * 2 - 1 : 0)) * 10) / 10; s.h.push(v); if (s.h.length > 40) s.h.shift(); s.last = tick;
          if (s.silent) { s.silent = false; say(s.n + ' back'); goals.done(3); }
          if (s.on) { var hi = v >= s.on || (s.high && v > s.off); if (hi !== s.high) { s.high = hi; say(s.n + (hi ? ' high ' : ' normal ') + v.toFixed(1)); goals.done(hi ? 0 : 1); } }
        } else if (!s.silent && tick - s.last >= 6) { s.silent = true; say(s.n + ' silent'); goals.done(2); }
      }); draw();
    }
    function draw() {
      cards.innerHTML = '';
      S.forEach(function (s) {
        var w = 300, h = 74, y = function (v) { return h - (v - s.min) / (s.max - s.min) * h; }, l5 = s.h.slice(-5), avg = l5.length ? l5.reduce(function (a, b) { return a + b; }, 0) / l5.length : 0;
        var line = function (v, c) { return '<line x1="0" x2="' + w + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + c + '" stroke-width="2" stroke-dasharray="6 5"/>'; };
        cards.appendChild(el('div', { class: 'kl-card', style: 'outline:3px solid ' + (s.silent ? '#a83422' : s.high ? '#b04a1c' : '#4d6b2b') }, [el('b', { text: s.n + ': ' + (s.silent ? 'silent' : s.high ? 'high' : 'fine') + ', last ' + (s.h.length ? s.h[s.h.length - 1].toFixed(1) : '-') + ', mean of five ' + avg.toFixed(1) }), el('div', { html: '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:74px;display:block" preserveAspectRatio="none" aria-hidden="true">' + (s.on ? line(s.on, '#a83422') + line(s.off, '#4d6b2b') : '') + '<polyline fill="none" stroke="#146b66" stroke-width="3" points="' + s.h.map(function (v, i) { return i * w / 39 + ',' + y(v); }).join(' ') + '"/></svg>' })]));
      });
    }
    function sl(s) { return slider('Real ' + (s.n === 'temp' ? 'temperature' : 'voltage'), s.min, s.max, 1, s.v, String, function (v) { s.v = v; }); }
    var cut = S.map(function (s) { var b = KTLAB.btn('Cut the ' + s.n + ' cable', function () { s.live = !s.live; b.textContent = s.live ? 'Cut the ' + s.n + ' cable' : 'Plug ' + s.n + ' in again'; press(b, !s.live); }); return b; });
    var nb = KTLAB.btn('Shaky values', function () { noise = !noise; press(nb, noise); }), bad = KTLAB.btn('Send nonsense', function () { say('bad line "te%p=?"'); });
    box.appendChild(two([sl(S[0]), sl(S[1]), el('div', { class: 'kl-row' }, cut.concat([nb, bad])), log], [cards, el('small', { text: 'Red dashes: alarm on at 30. Green dashes: alarm off at 25.' }), goals]));
    step(); timer = setInterval(step, 500);
  });
})();
