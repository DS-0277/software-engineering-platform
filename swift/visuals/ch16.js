/* Chapter 16: Capstones. Each lab shows what the finished program will do, before you write it. */
(function () {
  'use strict';
  var seg = KTLAB.seg, btn = KTLAB.btn;
  function col(items) { return el('div', { style: 'display:grid;gap:10px;align-content:start;min-width:0' }, items); }
  function stepper(name, value, min, max, pick) {
    var num = el('b', { class: 'mono', style: 'min-width:34px;text-align:center;font-size:17px', text: String(value) });
    function go(d) { value = Math.max(min, Math.min(max, value + d)); num.textContent = value; pick(value); }
    return el('div', { class: 'kl-row', style: 'align-items:center' }, [el('span', { style: 'min-width:92px', text: name }), btn('−', function () { go(-1); }), num, btn('+', function () { go(1); })]);
  }

  /* the ticket office */
  KTLAB.custom('ticket-office', function (box) {
    var S = { adult: 2, child: 1, bike: 1 }, back = 1, P = { adult: 6000, child: 3000, bike: 2550 }, line = el('pre', { class: 'kl-code' }), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), goals = KTLAB.goals(['A return trip for less than 100', 'Get the group discount', 'Find the order that gets no ticket']), touched = false;
    var way = seg(['One way', 'Return'], function (i) { back = i; touched = true; show(); });
    function money(o) { return Math.floor(o / 100) + '.' + String(o % 100).padStart(2, '0'); }
    function row(a, b) { return a.padEnd(10) + b.padStart(10); }
    function show() {
      way.set(back); var ks = ['adult', 'child', 'bike'].filter(function (k) { return S[k]; }), people = S.adult + S.child, sum = ks.reduce(function (t, k) { return t + P[k] * S[k]; }, 0);
      line.innerHTML = '<span class="ln">' + esc(ks.map(function (k) { return k + ' ' + S[k]; }).join(', ') + (back ? ' return' : '')) + ' </span>';
      if (!people) { out.textContent = 'please say who travels'; out.classList.add('bad'); note.innerHTML = '<p>' + (S.bike ? 'A bike alone cannot travel. ' : '') + 'The program answers with a sentence and does not stop.</p>'; if (touched) goals.done(2); return; }
      out.classList.remove('bad'); var rows = ks.map(function (k) { return row(k + ' x' + S[k], money(P[k] * S[k])); }), d = people >= 10 ? 20 : back ? 10 : 0;
      if (back) { rows.push(row('return', '+' + money(sum))); sum *= 2; }
      if (d) { var less = Math.floor((sum * d + 50) / 100); rows.push(row('discount', '-' + money(less))); sum -= less; }
      rows.push(row('total', money(sum))); out.textContent = rows.join('\n');
      note.innerHTML = '<p>' + (people >= 10 ? '<b>20 percent</b> for a group of ' + people + (back ? '. The 10 percent for the return trip are not added: the larger one counts.' : '.') : back ? '<b>10 percent</b> less on everything, because it is a return trip.' : 'One way, no discount.') + '</p>';
      if (touched) { if (back && sum < 10000) goals.done(0); if (people >= 10) goals.done(1); }
    }
    function set(k) { return function (v) { S[k] = v; touched = true; show(); }; }
    box.appendChild(el('div', { class: 'kl-two' }, [col([stepper('adult', 2, 0, 12, set('adult')), stepper('child', 1, 0, 12, set('child')), stepper('bike', 1, 0, 5, set('bike')), way, el('b', { text: 'The line that was typed' }), line]), col([el('b', { text: 'The receipt' }), out, note, goals])])); show();
  });

  /* the bakery states */
  KTLAB.custom('order-states', function (box) {
    var now = 'placed', shelf = 0, trail = ['placed'], row = el('div', { class: 'kl-row', style: 'align-items:center' }), code = el('div'), note = el('div', { class: 'kl-card' }), path = el('pre', { class: 'kl-out' }), acts = el('div', { class: 'kl-row' });
    var goals = KTLAB.goals(['Bring an order to the customer', 'Cancel one while it is baking', 'Try something that is not allowed']);
    var NEXT = { placed: { start: 'baking', cancel: 'cancelled' }, baking: { finish: 'ready', cancel: 'cancelled' }, ready: { collect: 'collected' }, collected: {}, cancelled: {} };
    var SAY = { placed: 'The order is on the list. Nobody has touched the flour yet.', baking: 'It is in the oven. It can still be cancelled.', ready: 'It lies on <b>shelf 3</b>. The number belongs to this case and exists only here.', collected: 'Done. From here no arrow leads on.', cancelled: 'Gone, with a <b>reason</b>. Only this case has one.' };
    function name(s) { return s === 'ready' ? 'ready(shelf: 3)' : s === 'cancelled' ? 'cancelled(reason: "sold out")' : s; }
    function act(e) {
      var to = NEXT[now][e], from = now;
      if (!to) { goals.done(2); show('<b>TrackerError.notAllowed.</b> There is no arrow for <code>' + e + '</code> from <code>' + now + '</code>. The status stays as it was.', true); return; }
      now = to; trail.push(to); if (to === 'collected') goals.done(0); if (to === 'cancelled' && from === 'baking') goals.done(1); show();
    }
    function show(text, bad) {
      row.innerHTML = ''; ['placed', 'baking', 'ready', 'collected', 'cancelled'].forEach(function (s, i) { if (i && i < 4) row.appendChild(el('span', { 'aria-hidden': 'true', text: '→' })); if (i === 4) row.appendChild(el('span', { text: 'or' })); row.appendChild(el('span', { class: 'kl-pick mono' + (s === now ? s === 'cancelled' ? ' wrong' : ' good' : ''), style: 'cursor:default', text: s })); });
      code.innerHTML = ''; code.appendChild(KTLAB.code('order.status = .' + name(now)));
      note.innerHTML = '<p>' + (text || SAY[now]) + '</p>'; note.style.borderColor = bad ? '#b0392b' : ''; path.textContent = trail.map(function (s) { return '.' + name(s); }).join('\n');
    }
    ['start', 'finish', 'collect', 'cancel'].forEach(function (e) { acts.appendChild(btn(e, function () { act(e); }, e === 'cancel' ? '' : 'run')); }); acts.appendChild(btn('New order', function () { now = 'placed'; trail = ['placed']; show(); }));
    box.appendChild(row); box.appendChild(el('div', { class: 'kl-two' }, [col([acts, code, note]), col([el('b', { text: 'What has happened so far' }), path, goals])])); show();
  });

  /* the game, playable */
  KTLAB.custom('lighthouse-game', function (box) {
    var DIR = ['north', 'east', 'south', 'west'], G, log, screen = el('pre', { class: 'kl-out', style: 'min-height:210px;max-height:320px;overflow:auto;white-space:pre-wrap' }), input = el('input', { type: 'text', class: 'kl-pick mono', 'aria-label': 'What do you do?', style: 'flex:1 1 180px;min-width:0;text-align:left', placeholder: 'look', spellcheck: 'false' });
    var cmd = el('pre', { class: 'kl-code' }), map = el('div', { style: 'display:grid;gap:6px' }), goals = KTLAB.goals(['Find out what is locked', 'Open it', 'Light the lamp']);
    function fresh() { G = { w: { quay: { t: 'on the quay', s: ['key', 'rope'], v: { north: 'door' } }, door: { t: 'at the lighthouse door', s: [], v: { north: 'tower', south: 'quay' } }, tower: { t: 'in the lamp room', s: ['matches'], v: { south: 'door' } } }, at: 'quay', bag: [], open: false, over: false, moves: 0 }; log = []; play('look', true); }
    function dir(x) { return DIR.filter(function (d) { return d === x || d[0] === x; })[0]; }
    function read(l) {
      var w = l.toLowerCase().split(/\s+/).filter(Boolean), v = w[0], r = w.slice(1).join(' ');
      if ((v === 'look' || v === 'l') && !r) return ['look']; if (v === 'bag' && !r) return ['bag'];
      if (['take', 'drop', 'use'].indexOf(v) >= 0 && r) return [v, r]; if (v === 'go' && dir(r)) return ['go', dir(r)]; if (!r && dir(v)) return ['go', dir(v)]; return ['unknown', l];
    }
    function view() { var p = G.w[G.at]; return 'You are ' + p.t + '.' + (p.s.length ? ' Here: ' + p.s.slice().sort().join(', ') + '.' : '') + ' Ways: ' + DIR.filter(function (d) { return p.v[d]; }).join(', '); }
    function answer(c) {
      var p = G.w[G.at], x = c[1], i;
      if (G.over) return 'The game is over.'; G.moves++;
      if (c[0] === 'look') return view(); if (c[0] === 'bag') return G.bag.length ? 'You carry: ' + G.bag.join(', ') : 'Your bag is empty.';
      if (c[0] === 'go') { if (!p.v[x]) return 'You cannot go ' + x + '.'; if (p.v[x] === 'tower' && !G.open) { goals.done(0); return 'The door is locked.'; } G.at = p.v[x]; return view(); }
      if (c[0] === 'take') { i = p.s.indexOf(x); if (i < 0) return 'There is no ' + x + ' here.'; if (G.bag.length >= 3) return 'Your bag is full.'; p.s.splice(i, 1); G.bag.push(x); return 'Taken: ' + x; }
      if (c[0] === 'drop') { i = G.bag.indexOf(x); if (i < 0) return 'You have no ' + x + '.'; G.bag.splice(i, 1); p.s.push(x); return 'Dropped: ' + x; }
      if (c[0] === 'use') { if (G.bag.indexOf(x) < 0) return 'You have no ' + x + '.'; if (x === 'key' && G.at === 'door') { G.open = true; goals.done(1); return 'Click. The door is open.'; } if (x === 'matches' && G.at === 'tower') { G.over = true; goals.done(2); return 'The lamp burns! You win after ' + G.moves + ' moves.'; } return 'Nothing happens.'; }
      return 'I do not understand "' + x + '".';
    }
    function play(l, quiet) {
      var c = read(l), a = answer(c); if (quiet) G.moves = 0; log.push('> ' + l + '\n' + a); screen.textContent = log.slice(-12).join('\n'); screen.scrollTop = 1e6;
      cmd.innerHTML = '<span class="ln">' + esc('read("' + l + '")\n→ .' + c[0] + (c[1] ? '(' + (c[0] === 'go' ? '.' + c[1] : '"' + c[1] + '"') + ')' : '')).replace('\n', ' </span><span class="ln">') + ' </span>';
      map.innerHTML = ''; ['tower', 'door', 'quay'].forEach(function (k) { map.appendChild(el('div', { class: 'kl-pick' + (G.at === k ? ' good' : ''), style: 'cursor:default;text-align:left', text: (G.at === k ? '● ' : '○ ') + k + (k === 'tower' && !G.open ? ' (locked)' : '') + (G.w[k].s.length && k !== 'tower' ? ': ' + G.w[k].s.join(', ') : '') })); });
    }
    function enter() { var l = input.value.trim(); if (!l) return; input.value = ''; play(l); input.focus({ preventScroll: true }); }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') enter(); });
    var quick = el('div', { class: 'kl-row' }); ['look', 'north', 'south', 'take key', 'take matches', 'use key', 'use matches', 'bag'].forEach(function (q) { quick.appendChild(el('button', { type: 'button', class: 'kl-pick mono', text: q, onclick: function () { play(q); } })); });
    box.appendChild(el('div', { class: 'kl-two' }, [col([screen, el('div', { class: 'kl-row' }, [input, btn('Enter', enter, 'run'), btn('Start again', fresh)]), quick]), col([el('b', { text: 'What was typed becomes a command' }), cmd, el('b', { text: 'The world is data' }), map, goals])])); fresh();
  });

  /* shelves that cannot be mixed up */
  KTLAB.custom('typed-shelves', function (box) {
    var R = [['thin', 90, 20, 3], ['thick', 240, 50, 1], ['tow rope', 400, 30, 2]], L = [['lantern', 350, 'warm', 2], ['headlight', 900, 'white', 1]];
    var idT = 0, stT = 0, f = {}, row = el('div', { class: 'kl-row' }), code = el('div'), out = el('pre', { class: 'kl-out' }), note = el('div', { class: 'kl-card' }), list = el('div', { style: 'display:grid;gap:7px' }), fcode = el('div');
    var goals = KTLAB.goals(['Ask a store for something of the other kind', 'Ask the right one', 'Find only the cheap long rope']);
    var a = seg(['ID&lt;Rope&gt;'.replace(/&lt;/g, '<').replace(/&gt;/g, '>'), 'ID<Lamp>'], function (i) { idT = i; ask(); }, true), b = seg(['ropes', 'lamps'], function (i) { stT = i; ask(); }, true), asked = false;
    function ask(first) {
      a.set(idT); b.set(stT); code.innerHTML = ''; code.appendChild(KTLAB.code('let id = ID<' + ['Rope', 'Lamp'][idT] + '>(number: 1)\nlet ropes: Store<Rope>, lamps: Store<Lamp>\nprint(' + ['ropes', 'lamps'][stT] + '[id]?.name ?? "nothing")', { bad: idT !== stT ? [3] : [] }));
      out.classList.toggle('bad', idT !== stT); out.textContent = idT !== stT ? "error: cannot convert value of type 'ID<" + ['Rope', 'Lamp'][idT] + ">' to expected argument type 'ID<" + ['Rope', 'Lamp'][stT] + ">'" : [R, L][stT][0][0];
      note.innerHTML = '<p>' + (idT !== stT ? 'Both numbers are 1, and both would be found. With plain <code>Int</code>s, the wrong thing would simply come out. Here the program is not even built.' : 'The types fit. At run time, the identifier is nothing more than the number 1.') + '</p>';
      if (!first) { if (idT !== stT) goals.done(0); else goals.done(1); }
    }
    [['cheap', 'price ≤ 250', '.atMost(\\.price, 250)', function (r) { return r[1] <= 250; }], ['long', 'metres ≥ 30', '!.atMost(\\.metres, 29)', function (r) { return r[2] >= 30; }]].forEach(function (x) { var bt = el('button', { type: 'button', class: 'kl-pick', text: x[1], onclick: function () { f[x[0]] = f[x[0]] ? null : x; bt.classList.toggle('good', !!f[x[0]]); filter(); } }); row.appendChild(bt); });
    function filter() {
      var on = ['cheap', 'long'].map(function (k) { return f[k]; }).filter(Boolean); fcode.innerHTML = ''; fcode.appendChild(KTLAB.code(on.length ? 'ropes.find(' + on.map(function (x) { return x[2]; }).join(' && ') + ')' : 'ropes.lines'));
      list.innerHTML = ''; R.forEach(function (r) { var ok = on.every(function (x) { return x[3](r); }); list.appendChild(el('div', { class: 'kl-pick' + (ok && on.length ? ' good' : ''), style: 'cursor:default;text-align:left;opacity:' + (ok ? 1 : 0.45), text: r[0] + ', ' + r[2] + ' m, ' + r[1] + ' kr' })); }); if (on.length === 2) goals.done(2);
    }
    box.appendChild(el('div', { class: 'kl-two' }, [col([el('b', { text: 'An identifier with a type' }), el('div', { class: 'kl-row' }, [el('span', { text: 'The number is an' }), a]), el('div', { class: 'kl-row' }, [el('span', { text: 'I ask' }), b]), code, out, note]), col([el('b', { text: 'Filters that can be put together' }), row, fcode, list, goals])])); ask(true); filter();
  });

  /* the page builder */
  KTLAB.custom('page-builder', function (box) {
    var S = { open: true, boats: 2, card: true }, text = el('input', { type: 'text', class: 'kl-pick', 'aria-label': 'Title', style: 'width:100%;box-sizing:border-box;text-align:left', value: 'Swift Harbour' }), BOATS = ['Heron', 'Tern', 'Gull'];
    var code = el('div'), html = el('pre', { class: 'kl-out', style: 'white-space:pre-wrap;overflow-wrap:anywhere' }), page = el('div', { class: 'kl-card', style: 'overflow-wrap:anywhere' }), goals = KTLAB.goals(['Switch <code>if</code> off and on', 'Put &lt;b&gt;tags&lt;/b&gt; into the title', 'An empty list']);
    var o = seg(['isOpen = true', 'isOpen = false'], function (i) { S.open = !i; goals.done(0); show(); }, true), n = seg(['0 boats', '1', '2', '3'], function (i) { S.boats = i; if (!i) goals.done(2); show(); }), c = seg(['.class("card")', 'without'], function (i) { S.card = !i; show(); }, true);
    function show() {
      var t = text.value, bs = BOATS.slice(0, S.boats); o.set(S.open ? 0 : 1); n.set(S.boats); c.set(S.card ? 0 : 1);
      code.innerHTML = ''; code.appendChild(KTLAB.code('Div {\n    H1(' + JSON.stringify(t) + ')\n    if isOpen { P("Open until 22:00") }\n    List(' + JSON.stringify(bs).replace(/,/g, ', ') + ') { P($0) }\n}' + (S.card ? '\n.class("card")' : '')));
      html.textContent = '<div' + (S.card ? ' class="card"' : '') + '>\n  <h1>' + esc(t) + '</h1>\n' + (S.open ? '  <p>Open until 22:00</p>\n' : '') + '  <ul>' + bs.map(function (b) { return '<li><p>' + b + '</p></li>'; }).join('') + '</ul>\n</div>';
      page.innerHTML = ''; page.style.borderStyle = S.card ? '' : 'dashed'; page.appendChild(el('h4', { style: 'font-size:20px;margin:0 0 6px', text: t })); if (S.open) page.appendChild(el('p', { text: 'Open until 22:00' })); if (bs.length) page.appendChild(el('ul', {}, bs.map(function (b) { return el('li', { text: b }); })));
      if (/<\w+>/.test(t)) goals.done(1);
    }
    text.addEventListener('input', show);
    box.appendChild(el('div', { class: 'kl-two' }, [col([el('label', { text: 'The title' }), text, o, n, c, code]), col([el('b', { text: 'render() gives this text' }), html, el('b', { text: 'A browser makes this of it' }), page, goals])])); show();
  });

  /* traffic control */
  KTLAB.custom('traffic-control', function (box) {
    var N = ['Heron', 'Tern', 'Gull', 'Swan', 'Puffin', 'Skua'], berths, queue, log, next, goals = KTLAB.goals(['Fill both berths and let two more wait', 'Let one leave: who gets the place?', 'Let one in the queue give up']);
    var docks = el('div', { style: 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px' }), q = el('div', { style: 'display:grid;gap:7px' }), board = el('pre', { class: 'kl-out', style: 'min-height:170px;max-height:260px;overflow:auto' }), note = el('div', { class: 'kl-card' }), arrive = btn('A ship arrives', come, 'run');
    function tell(t) { log.push(t); }
    function come() {
      var s = N[next % N.length] + (next >= N.length ? ' ' + (Math.floor(next / N.length) + 1) : ''); next++;
      var i = berths.indexOf(null); if (i >= 0) { berths[i] = s; tell(s + ' docks at ' + (i + 1)); say('A berth was free. <code>dock</code> returns at once, without waiting.'); } else { queue.push(s); tell(s + ' waits'); say(s + '’s task sleeps at <code>await</code>. Its continuation is in the queue. It does not ask again and again.'); if (queue.length >= 2) goals.done(0); } show();
    }
    function leave(i) { var s = berths[i]; berths[i] = null; tell(s + ' leaves ' + (i + 1)); if (queue.length) { berths[i] = queue.shift(); tell(berths[i] + ' docks at ' + (i + 1)); goals.done(1); say('The berth went <b>directly</b> to ' + berths[i] + '. It was never free in between, so nobody could push in.'); } else say('Nobody is waiting. The berth is free now.'); show(); }
    function give(i) { var s = queue.splice(i, 1)[0]; tell(s + ' gives up'); goals.done(2); say('The task was cancelled. Its continuation is taken out of the queue and resumed with a <code>CancellationError</code>. If it stayed there, a berth would later go to a ship that is not there.'); show(); }
    function say(t) { note.innerHTML = '<p>' + t + '</p>'; }
    function show() {
      docks.innerHTML = ''; berths.forEach(function (s, i) { docks.appendChild(el('div', { class: 'kl-card', style: 'display:grid;gap:8px;min-width:0;border-width:2px;border-color:' + (s ? '#146b66' : '') }, [el('small', { text: 'Berth ' + (i + 1) }), el('b', { text: s || 'free' }), s ? btn('leaves', function () { leave(i); }) : el('span', { text: ' ' })])); });
      q.innerHTML = ''; if (!queue.length) q.appendChild(el('span', { text: 'Nobody is waiting.' })); queue.forEach(function (s, i) { q.appendChild(el('div', { class: 'kl-row', style: 'align-items:center' }, [el('b', { style: 'min-width:86px', text: (i + 1) + '. ' + s }), btn('gives up', function () { give(i); })])); }); arrive.disabled = queue.length >= 4;
      board.textContent = log.join('\n'); board.scrollTop = 1e6;
    }
    function fresh() { berths = [null, null]; queue = []; log = []; next = 0; say('Two berths, and ships that come when they like. Send some.'); show(); }
    box.appendChild(el('div', { class: 'kl-two' }, [col([el('div', { class: 'kl-row' }, [arrive, btn('Start again', fresh)]), docks, el('b', { text: 'The queue' }), q, note]), col([el('b', { text: 'The live board (an AsyncStream)' }), board, goals])])); fresh();
  });
})();
