/* Chapter 15, network programming in Python: line by line on the wire, the door and the counters, cutting a stream, byte order, backing off, clerks, a chat server to tease. */
(function () {
  'use strict';
  var R = window.RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 }, esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var seg = function (L, f) { var s = KTLAB.seg(L, f); s.set(0); return s; };
  var btn = function (t, f, c) { return el('button', { type: 'button', class: 'btn small' + (c ? ' ' + c : ''), text: t, onclick: f }); };

  // a program, line by line: what it does, and which packets leave because of it
  KTLAB.custom('code-wire', function (box) {
    var C = ['with socket.create_connection(("192.168.1.5", 7000), timeout=5) as s:', '    s.sendall(b"chair\\n")', '    answer = s.recv(1024)', '# end of the with block', 'print(answer.decode())'];
    var S = [
      [-1, 'Ready', 'Nothing has happened yet. Press “Next line”.', []],
      [0, 'Connecting', 'The system asks the server three times back and forth. Only then does the line end, and the program goes on.', [['a', 'SYN', 'May I connect?'], ['b', 'SYN, ACK', 'Yes, come in'], ['a', 'ACK', 'Good, here I am']]],
      [1, 'Sending', 'The six bytes go to the system. The line ends at once. The packet leaves in the background, and the server\'s system confirms it.', [['a', 'PSH, ACK: "chair\\n"', '6 bytes of data'], ['b', 'ACK', 'Received, comes from the system, not from the program']]],
      [2, 'Receiving', 'The line waits until something arrives. The program sleeps meanwhile and needs no computing time.', [['b', 'PSH, ACK: "12\\n"', '3 bytes of data'], ['a', 'ACK', 'Received']]],
      [3, 'Closing', 'At the end of the block, Python closes the socket. The system sends the FIN, and the server\'s side does the same.', [['a', 'FIN, ACK', 'I have nothing more to say'], ['b', 'FIN, ACK', 'Neither have I'], ['a', 'ACK', 'Goodbye']]],
      [4, 'Printing', 'This line has nothing to do with the network any more. The bytes lie in the memory of the program: 12.', []]
    ], at = 0, code = el('div', { class: 'cn-code' }), out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    C.forEach(function (l) { code.appendChild(el('div', { text: l })); }); var next = btn('Next line', function () { at = (at + 1) % S.length; draw(); }, 'check'), back = btn('Back', function () { at = Math.max(0, at - 1); draw(); });
    box.appendChild(code); box.appendChild(el('div', { class: 'kl-row' }, [next, back])); box.appendChild(out);
    function draw() { var s = S[at]; [].forEach.call(code.children, function (d, i) { d.className = i === s[0] ? 'on' : i < s[0] ? 'was' : ''; }); next.textContent = at === S.length - 1 ? 'From the start' : 'Next line'; back.disabled = !at; out.innerHTML = '<h4>' + s[1] + '</h4><p>' + s[2] + '</p>' + (s[3].length ? '<div class="cn-wire">' + s[3].map(function (p) { return '<div class="' + p[0] + '"><b>' + (p[0] === 'a' ? 'Client sends' : 'Server sends') + '</b><code>' + esc(p[1]) + '</code><span>' + p[2] + '</span></div>'; }).join('') + '</div>' : '<div class="hb-note">No packet leaves for this line.</div>'); }
    draw();
  });

  // the door socket and one more socket for each customer
  KTLAB.custom('two-sockets', function (box) {
    var names = ['Anna', 'Ben', 'Lena', 'Tom', 'Cleo'], q = [], in_ = [], no = 0, fd = 4, msg = 'Send somebody to the server.', out = el('div', { class: 'cn-air', 'aria-live': 'polite' }), max = 3;
    var b1 = btn('A customer connects', function () { if (q.length >= max) { msg = 'The queue is full. New connections are ignored until the program calls accept again.'; return draw(); } q.push([names[no % 5], '192.168.1.' + (10 + no % 5), 50000 + no * 7]); no++; msg = q[q.length - 1][0] + ' has done the handshake with the operating system and waits in the queue. The program doesn\'t know about it yet.'; draw(); }), b2 = btn('conn, addr = accept()', function () { if (!q.length) { msg = 'Nobody is there. The program would stand still in this line until somebody comes.'; return draw(); } var c = q.shift(); c.push(fd++); in_.push(c); msg = 'accept returned a new socket, number ' + c[3] + ', only for ' + c[0] + '. The door socket is free for the next one.'; draw(); }, 'check'), b3 = btn('conn.close()', function () { if (!in_.length) { msg = 'There is no talk that could be closed.'; return draw(); } var c = in_.shift(); msg = 'The talk with ' + c[0] + ' is over. The door stays open.'; draw(); });
    box.appendChild(el('div', { class: 'kl-row' }, [b1, b2, b3])); box.appendChild(out);
    function draw() { var card = function (t, s, L, none) { return '<div class="cn-way"><b>' + t + '</b><small>' + s + '</small>' + (L.length ? L.map(function (x) { return '<div class="cn-chip2">' + x + '</div>'; }).join('') : '<p>' + none + '</p>') + '</div>'; }; out.innerHTML = '<div class="cn-three">' + card('Door socket, number 3', 'listens on 0.0.0.0:7000, never carries data', ['LISTEN'], '') + card('Queue of the system', 'at most ' + max + ' may wait here', q.map(function (c) { return c[0] + '<br>' + c[1] + ':' + c[2]; }), 'nobody waits') + card('Talk sockets', 'one per customer, for recv and sendall', in_.map(function (c) { return 'number ' + c[3] + ': ' + c[0] + '<br>7000 with ' + c[1] + ':' + c[2]; }), 'nobody is served') + '</div><div class="hb-note">' + msg + '</div>'; }
    draw();
  });

  // three messages, cut anywhere: how does the receiver find the ends?
  KTLAB.custom('framing', function (box) {
    var M = ['chair 2', 'table 1', 'lamp 5'], way = 0, cuts = 0, out = el('div', { class: 'cn-air', 'aria-live': 'polite' }), CUT = [[14], [9, 17], [3, 8, 16], [21], [5, 11, 13, 20]];
    var bytes = function () { var o = []; M.forEach(function (m, i) { if (way === 2) o.push(['0', i, 'len'], ['0', i, 'len'], ['0', i, 'len'], [String(m.length), i, 'len']); m.split('').forEach(function (c) { o.push([c === ' ' ? '\u00a0' : c, i, '']); }); if (way === 1) o.push(['\\n', i, 'len']); }); return o; };
    box.appendChild(seg(['No mark', 'Line end', 'Length first'], function (i) { way = i; draw(); })); box.appendChild(el('div', { class: 'kl-row' }, [btn('Cut it differently', function () { cuts = (cuts + 1) % CUT.length; draw(); })])); box.appendChild(out);
    var tones = ['persimmon', 'teal', 'mustard'], cell = function (b) { return '<i class="cn-byte' + (b[2] ? ' mark' : '') + '" data-c="' + tones[b[1]] + '">' + b[0] + '</i>'; };
    function draw() {
      var B = bytes(), at = 0, P = []; CUT[cuts].concat(B.length).forEach(function (c) { if (c > at) { P.push(B.slice(at, Math.min(c, B.length))); at = c; } });
      var got = way ? M.map(function (m) { return [m, true]; }) : P.map(function (p) { var t = p.map(function (b) { return b[0]; }).join(''); return [t, M.indexOf(t.replace(/\u00a0/g, ' ')) >= 0]; });
      out.innerHTML = '<h4>The pieces that recv returns</h4><div class="cn-pieces">' + P.map(function (p, i) { return '<div class="cn-piece"><small>recv ' + (i + 1) + '</small><span>' + p.map(cell).join('') + '</span></div>'; }).join('') + '</div><h4>What the receiver takes for messages</h4><div class="cn-chips">' + got.map(function (g) { return '<span class="cn-got' + (g[1] ? '' : ' bad') + '">' + esc(g[0]) + '</span>'; }).join('') + '</div><div class="hb-note' + (way ? '' : ' bad') + '">' + ['Each recv was taken for one message. That is wrong nearly every time.', 'The receiver collects until a line end has come. What lies behind it already belongs to the next message. Now the cuts don\'t matter.', 'The receiver first reads four digits, then exactly as many bytes. Now the cuts don\'t matter, and every byte value is allowed inside.'][way] + '</div>';
    }
    draw();
  });

  KTLAB.custom('endian', function (box) {
    var v = 1000, out = el('div', { class: 'cn-air', 'aria-live': 'polite' }), r = el('input', { type: 'range', min: 0, max: 65535, value: v, 'aria-label': 'The number', oninput: function () { v = +r.value; n.value = v; draw(); } }), n = el('input', { type: 'number', class: 'cn-inp', min: 0, max: 65535, value: v, 'aria-label': 'The number as text', oninput: function () { v = Math.max(0, Math.min(65535, Math.round(+n.value) || 0)); r.value = v; draw(); } });
    box.appendChild(el('div', { class: 'kl-row' }, [r, n])); box.appendChild(el('div', { class: 'kl-row' }, [[80, 'Port 80'], [1000, '1000'], [1, '1'], [256, '256'], [257, '257'], [8080, 'Port 8080']].map(function (p) { return btn(p[1], function () { v = p[0]; r.value = n.value = v; draw(); }); }))); box.appendChild(out);
    var hx = function (x) { return x.toString(16).padStart(2, '0'); };
    function draw() { var a = v >> 8, b = v & 255, w = b * 256 + a; out.innerHTML = '<p>' + v + ' = <b>' + a + '</b> times 256 plus <b>' + b + '</b></p><div class="cn-two"><div class="cn-way on"><b>Big endian, in the network</b><div class="cn-bytes"><i>' + hx(a) + '</i><i>' + hx(b) + '</i></div><small>struct.pack("!H", ' + v + ')</small></div><div class="cn-way"><b>Little endian, in most processors</b><div class="cn-bytes"><i>' + hx(b) + '</i><i>' + hx(a) + '</i></div><small>struct.pack("&lt;H", ' + v + ')</small></div></div><div class="hb-note' + (w === v ? '' : ' bad') + '">' + (w === v ? 'Both bytes are the same, so here the order makes no difference. Such numbers hide the mistake during tests.' : 'Whoever sends it one way and reads it the other way gets <b>' + w + '</b> instead of ' + v + '.') + '</div>'; }
    draw();
  });

  // how many questions per second hit a server that comes back after four seconds
  KTLAB.custom('backoff', function (box) {
    var way = 0, out = el('div', { class: 'cn-air', 'aria-live': 'polite' }); box.appendChild(seg(['Every 0.5 s', 'Doubled', 'Doubled, with chance'], function (i) { way = i; draw(); })); box.appendChild(out);
    var seed, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    function draw() {
      seed = 42; var N = 1000, T = 20, back = 4, slots = 40, H = Array(slots).fill(0), CAP = 150, load, total = 0, done = 0, peak = 0, last = 0, ev = []; for (var i = 0; i < N; i++) ev.push([0, 0]); var Q = Array.from({ length: slots + 1 }, function () { return []; }); ev.forEach(function (e) { Q[0].push(e); });
      for (var s = 0; s < slots; s++) { var L = Q[s], t = s * T / slots; H[s] = L.length; total += L.length; if (t >= back) peak = Math.max(peak, L.length); load = t >= back ? (L.length > 4 * CAP ? Math.floor(CAP / 3) : CAP) : 0; L.forEach(function (e, k) { if (k < load) { done++; last = t; return; } var w = way === 0 ? 0.5 : Math.min(8, 0.5 * Math.pow(2, e[1])), x = way === 2 ? w * (0.5 + rnd()) : w, z = Math.max(s + 1, Math.round((t + x) * slots / T)); if (z <= slots) Q[z].push([0, e[1] + 1]); }); }
      var max = Math.max.apply(null, H), W = 640, HH = 190, bw = W / slots;
      out.innerHTML = '<svg class="cn-chart" viewBox="0 0 700 250" role="img" aria-label="Questions per half second"><rect x="44" y="20" width="' + (W * back / T) + '" height="' + HH + '" fill="#a4482c" opacity=".13"/><text x="50" y="38" font-size="14" fill="#8a3a22">server away</text>' + H.map(function (h, i) { var y = h / max * (HH - 26); return '<rect x="' + (44 + i * bw + 1).toFixed(1) + '" y="' + (20 + HH - y).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + y.toFixed(1) + '" rx="2" fill="#2f7f7a"/>'; }).join('') + '<path d="M44 210H684" stroke="#7d6248" stroke-width="2"/>' + [0, 5, 10, 15, 20].map(function (x) { return '<text x="' + (44 + W * x / T) + '" y="230" font-size="14" text-anchor="middle" fill="#4a3a2a">' + x + ' s</text>'; }).join('') + '<text x="38" y="30" font-size="13" text-anchor="end" fill="#4a3a2a">' + max + '</text></svg><p class="nl-none">Questions per half second from 1000 clients. The server manages ' + CAP + ' at a time.</p><div class="cn-vals"><div><small>Questions in total</small><b>' + total + '</b></div><div><small>Highest load after it is back</small><b>' + peak + '</b></div><div><small>Clients served</small><b>' + done + ' of 1000</b></div></div><div class="hb-note' + (way ? '' : ' bad') + '">' + ['All thousand come at every beat. The server is back, but so overloaded that it hardly manages any work. The clients keep the problem alive.', 'Far fewer questions in total. But all clients have the same rhythm, so they still come in waves: a full second here, nobody there.', 'The waves have blurred. The questions come spread out, and the server can work through them one by one.'][way] + '</div>';
    }
    draw();
  });

  HARBOUR.steps('retry-steps', { tabs: [
    { tab: 'Question lost', intro: 'The simple case. Repeating is enough.', cols: ['Client', 'Server'], steps: [['Client', 'Server', 'Number 1: temperature?', 'It gets lost on the way.', 'bad'], ['Client', 'Client', '0.5 s pass', 'No answer. So once more.'], ['Client', 'Server', 'Number 1: temperature?', 'The same number, because it is the same question.'], ['Server', 'Client', 'Number 1: 21.5', 'Done.']] },
    { tab: 'Answer lost', intro: 'For the client, it looks exactly the same.', cols: ['Client', 'Server'], steps: [['Client', 'Server', 'Number 2: order a lamp', 'It arrives. The server books a lamp.'], ['Server', 'Client', 'Number 2: booked', 'This one gets lost.', 'bad'], ['Client', 'Server', 'Number 2: order a lamp', 'The client can\'t know, and repeats.'], ['Server', 'Server', 'Number 2 is already done', 'A careful server looks into its list and does not book again.'], ['Server', 'Client', 'Number 2: booked', 'It sends the stored answer once more.']] },
    { tab: 'Answer late', intro: 'Nothing is lost, it is only slow.', cols: ['Client', 'Server'], steps: [['Client', 'Server', 'Number 3: price of a chair?', 'The server has a lot to do.'], ['Client', 'Server', 'Number 3: price of a chair?', 'Time is up, so the client repeats.'], ['Server', 'Client', 'Number 3: 89', 'The answer to the first try. All is well.'], ['Client', 'Server', 'Number 4: price of a lamp?', 'The next question.'], ['Server', 'Client', 'Number 3: 89', 'The answer to the second try. Without a number, the client would now believe that a lamp costs 89!', 'bad'], ['Server', 'Client', 'Number 4: 35', 'The client skips number 3, waits on, and gets the right one.']] }
  ] });

  // one ticket office, three ways to work
  var P = { a: ['t_card', 'persimmon', 'Anna'], b: ['t_card', 'lake', 'Ben'], c: ['t_card', 'mustard', 'Lena'] }, act = { door: R.at('bar_post', -4.3, 0.9, 'clay', 'port 7000', ['The door', 'The listening socket. Everybody comes in here.']), k1: R.at('t_office', 3.2, -0.4, 'teal', 'clerk 1', ['A clerk', 'One course of work, a thread.'], { s: 0.8 }), k2: R.at('t_office', 0.8, -0.4, 'moss', 'clerk 2', ['Another clerk', 'A second thread. It costs memory.'], { s: 0.8, vis: 0 }), k3: R.at('t_office', -1.6, -0.4, 'plum', 'clerk 3', ['A third clerk', 'And so on, for each customer.'], { s: 0.8, vis: 0 }), bell: R.at('t_board', 0.4, -0.5, 'gold', 'who is ready?', ['The list of the system', 'It rings as soon as one of the customers has something to say.'], { vis: 0, s: 0.8 }) };
  Object.keys(P).forEach(function (k, i) { act[k] = R.at(P[k][0], -2.6 - i * 0.7, 1 + i * 0.9, P[k][1], P[k][2], null, { vis: 0, s: 1.5 }); });
  KT3D.lab('clerk-3d', { set: 'layout', view: V, actors: act, scenes: [
    { tab: 'One after the other', start: ['One clerk', 'He serves one customer until the end, then the next one.'], steps: [
      { t: 'Three customers come', p: 'All three connections stand. The system lines them up.', do: { a: { vis: 1, x: -1.6, z: 0.1 }, b: { vis: 1, x: -2, z: 1.4 }, c: { vis: 1, x: -2.4, z: 2.7 } } },
      { t: 'Anna is served', p: 'The clerk waits for her question.', do: { a: { x: 2.6, z: 1.7 }, k1: { idle: 'glow' } } },
      { t: 'Anna says nothing', p: 'She is looking for her purse. The clerk stands in recv and waits.', do: { a: { tag: 'one moment', tone: 'red', idle: 'shake' }, k1: { idle: '', tag: 'waits in recv', tone: 'red' }, b: { tag: 'Ben waits' }, c: { tag: 'Lena waits' } }, pop: ['red', 'Flow broken: everybody waits', 'One silent customer blocks the whole server. Ben and Lena get no answer until their time is up.', 'next', 'And then?'] },
      { t: 'Ben and Lena leave', p: 'Their programs report a TimeoutError, although the server is running.', do: { a: { idle: '' }, b: { x: -4.2, z: 2.2, tag: 'TimeoutError', tone: 'red' }, c: { x: -3.4, z: 3.4, tag: 'TimeoutError', tone: 'red' } } }
    ] },
    { tab: 'A clerk for each', set: { k2: { vis: 1 }, k3: { vis: 1 } }, start: ['Threads', 'Whoever comes in gets a clerk of their own.'], steps: [
      { t: 'Everybody has a clerk', p: 'The main thread only stands at the door and hands them on.', do: { a: { vis: 1, x: 2.9, z: 1.7 }, b: { vis: 1, x: 0.5, z: 1.7 }, c: { vis: 1, x: -1.9, z: 1.7 } } },
      { t: 'Anna says nothing', p: 'Only her own clerk waits.', do: { a: { tag: 'one moment', tone: 'red', idle: 'shake' }, k1: { tag: 'waits', tone: 'red' }, k2: { idle: 'glow' }, k3: { idle: 'glow' } } },
      { t: 'Ben and Lena are done', p: 'That is how it should be. But a thousand customers would need a thousand clerks.', do: { a: { idle: '' }, b: { x: 0.3, z: 3, tag: 'Ben is done', tone: 'moss' }, c: { x: -2.4, z: 3, tag: 'Lena is done', tone: 'moss' }, k2: { idle: '' }, k3: { idle: '' } } }
    ] },
    { tab: 'One who never waits', set: { bell: { vis: 1 } }, start: ['select and asyncio', 'One clerk again. But now he asks first who is ready.'], steps: [
      { t: 'All three sit down', p: 'The clerk puts them all on his list.', do: { a: { vis: 1, x: -2.6, z: 1.4 }, b: { vis: 1, x: -1.4, z: 2.6 }, c: { vis: 1, x: 0.4, z: 3.2 } } },
      { t: 'Ben is ready', p: 'The board lights up. The clerk answers him, which takes only a moment.', do: { a: { tag: 'one moment' }, bell: { tag: 'Ben is ready', idle: 'glow' }, b: { x: 2.6, z: 1.6 }, k1: { idle: 'glow' } } },
      { t: 'Then Lena', p: 'Nobody blocks anybody, although only one is working.', do: { bell: { tag: 'Lena is ready' }, b: { x: -1.4, z: 2.6, tag: 'Ben is done', tone: 'moss' }, c: { x: 2.6, z: 1.6 } } },
      { t: 'And Anna, at some point', p: 'Waiting customers cost almost nothing. That is how one thread serves tens of thousands.', do: { bell: { tag: 'Anna is ready' }, c: { x: 0.4, z: 3.2, tag: 'Lena is done', tone: 'moss' }, a: { x: 2.6, z: 1.6, tag: 'Anna' } } }
    ] }
  ] });

  // a chat server to tease
  KTLAB.custom('chat-check', function (box) {
    var state, log, M = [['A good hello', '{"type": "hello", "version": 1, "name": "Anna"}'], ['Say something', '{"type": "say", "text": "Good morning"}'], ['No JSON', 'hello there'], ['Field missing', '{"type": "say"}'], ['Unknown field', '{"type": "say", "text": "Hi", "color": "red"}'], ['Wrong version', '{"type": "hello", "version": 9, "name": "Zoe"}'], ['Endless line', '{"type": "say", "text": "' + 'aaaaaaaaaa'.repeat(1200)]];
    var inp = el('input', { class: 'cn-inp wide', type: 'text', value: M[1][1], 'aria-label': 'Message to the server', spellcheck: 'false', autocapitalize: 'off', onkeydown: function (e) { if (e.key === 'Enter') send(inp.value); } }), out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    box.appendChild(el('div', { class: 'kl-row' }, M.map(function (m) { return btn(m[0], function () { inp.value = m[1].length > 200 ? m[1].slice(0, 60) : m[1]; send(m[1]); }); }))); box.appendChild(el('div', { class: 'kl-row' }, [inp, btn('Send', function () { send(inp.value); }, 'check'), btn('Connect again', function () { reset(); draw(); })])); box.appendChild(out);
    function reset() { state = 'connected'; log = []; }
    function answer(t) {
      if (state === 'closed') return ['(nothing)', 'The connection is closed. Press “Connect again”.', 'bad']; if (t.length > 10000) { state = 'closed'; return ['{"type": "error", "text": "line too long"}', 'Without a line end, nobody knows where the next message begins. So the server closes.', 'bad']; }
      var m; try { m = JSON.parse(t); } catch (e) { return ['{"type": "error", "text": "this is not JSON"}', 'The line is nonsense, but its end was clear. So the server can go on.', 'bad']; } if (!m || typeof m !== 'object' || Array.isArray(m)) return ['{"type": "error", "text": "expected an object"}', 'Valid JSON, but not what was agreed.', 'bad'];
      if (m.type === 'hello') { if (state === 'in') return ['{"type": "error", "text": "you are already in"}', 'It doesn\'t fit the state.', 'bad']; if (typeof m.name !== 'string' || !m.name) return ['{"type": "error", "text": "hello needs a name"}', 'The field is missing or no text.', 'bad']; if (m.version !== 1) { state = 'closed'; return ['{"type": "error", "text": "I only speak version 1"}', 'The server says clearly why, then it closes. That is much better than strange errors later.', 'bad']; } state = 'in'; return ['{"type": "welcome", "people": ["Ben"]}', 'The state changes: from now on, say is allowed.', '']; }
      if (state !== 'in') return ['{"type": "error", "text": "say hello first"}', 'The message is fine, but it comes too early.', 'bad']; if (m.type === 'say') { if (typeof m.text !== 'string') return ['{"type": "error", "text": "say needs a text"}', 'The field is missing or no text.', 'bad']; var x = Object.keys(m).filter(function (k) { return !/^(type|text)$/.test(k); }); return ['{"type": "said", "name": "Anna", "text": ' + JSON.stringify(m.text) + '}', x.length ? 'The field ' + x[0] + ' is unknown and is skipped. A newer client may know it.' : 'Everybody in the chat gets this line.', '']; } return ['{"type": "error", "text": "I don\'t understand that"}', 'An unknown type. The server stays polite.', 'bad'];
    }
    function send(t) { var a = answer(t); log.push([t.length > 90 ? t.slice(0, 60) + ' ... (' + t.length + ' characters, no end)' : t, a]); if (log.length > 4) log.shift(); draw(); }
    function draw() { out.innerHTML = '<div class="cn-states">' + [['connected', 'Connected, hello is missing'], ['in', 'In the chat'], ['closed', 'Closed']].map(function (s) { return '<span class="' + (s[0] === state ? 'on' : '') + '">' + s[1] + '</span>'; }).join('') + '</div>' + log.map(function (l) { return '<div class="cn-talk"><div><b>You</b><code>' + esc(l[0]) + '</code></div><div class="' + l[1][2] + '"><b>Server</b><code>' + esc(l[1][0]) + '</code><small>' + l[1][1] + '</small></div></div>'; }).join(''); }
    reset(); draw();
  });
})();
