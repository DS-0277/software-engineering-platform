/* Chapter 13: TCP and UDP. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };

  KT3D.lab('platforms-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: R.at('t_laptop', -4.1, 1.7, 'persimmon', 'Anna, port 51000', ['Anna\'s laptop', 'Its own port was picked by chance. The answer comes back to it.']), st: R.at('t_yard', -0.7, 1.2, 'oak', '10.0.0.80', ['The server', 'One address, but many platforms.'], { s: 1.05 }),
    p1: R.at('t_office', 3.1, -0.6, 'teal', '80, web pages', ['Platform 80', 'The web server listens here.'], { s: 0.6 }), p2: R.at('t_office', 3.9, 1.2, 'mustard', '443, encrypted', ['Platform 443', 'The same web server, encrypted.'], { s: 0.6 }), p3: R.at('t_office', 3.3, 3, 'plum', '22, SSH', ['Platform 22', 'The remote command line.'], { s: 0.6 }), no: R.at('t_card', 0.9, 3.2, 'red', '81: nobody here', null, { vis: 0 })
  }, R.line({ a: [-4.1, 1.7], s: [-0.7, 1.2], x: [3.1, -0.6], y: [3.9, 1.2], z: [3.3, 3] }, [['a', 's'], ['s', 'x', 'teal'], ['s', 'y', 'mustard'], ['s', 'z', 'plum']]), R.train('w', { x: -3.2, z: 2.2, vis: 0 })), scenes: [
    { tab: 'The right platform', start: ['A wagon for 10.0.0.80, port 443', 'The address leads it to the station. And then?'], steps: [
      { t: 'To the station', p: 'IP has done its job: the packet is at the right computer.', do: R.go('w', { x: -1.7, z: 2 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to port 443', tone: 'mustard' }, L: { vis: 1 } }) },
      { t: 'Read the number', p: 'Inside the TCP header it says: destination port 443.', do: { st: { idle: 'glow' } } },
      { t: 'To platform 443', p: 'The program that listens there gets the contents.', do: Object.assign({ st: { idle: '' }, p2: { idle: 'glow' } }, R.go('w', { x: 2.8, z: 1.7 })) }
    ] },
    { tab: 'And back', set: { p2: { idle: 'glow' } }, start: ['The answer', 'Where does the server know from where to send it?'], steps: [
      { t: 'Swap the numbers', p: 'From 443, to 51000. The server has read this number in the request.', do: R.go('w', { x: 2.7, z: 1.7 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to port 51000', tone: 'persimmon' }, L: { vis: 1 } }) },
      { t: 'Home', p: 'On Anna\'s laptop, the browser tab with this number gets the answer.', do: Object.assign({ p2: { idle: '' }, anna: { idle: 'glow' } }, R.go('w', { x: -3.1, z: 2.2 })) }
    ] },
    { tab: 'Nobody there', start: ['A wagon for port 81', 'A typing error, or somebody is just trying it out.'], steps: [
      { t: 'To the station', p: 'The address is right, so it arrives.', do: R.go('w', { x: -1.7, z: 2 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to port 81', tone: 'red' }, L: { vis: 1 } }) },
      { t: 'No such platform', p: 'No program has opened port 81.', do: { no: { vis: 1, idle: 'shake' }, st: { idle: 'shake' } }, pop: ['red', 'Flow broken: connection refused', 'The server answers with RST: the computer is here, but nobody listens on this port.', 'next', 'I see'] },
      { t: 'Back at once', p: 'Anna knows it immediately. A firewall would simply have kept quiet.', do: Object.assign({ st: { idle: '' }, no: { idle: '' } }, R.go('w', { x: -3.1, z: 2.2 }, { P: { tag: 'refused', tone: 'red' } })) }
    ] }
  ] });

  KTINFO.sheet('udp-tcp-heads', { title: 'Two headers side by side', sub: 'This much is written in front of your data.', c: 'teal', blocks: [
    { cards: [{ op: '8 bytes', title: 'UDP', text: 'Source port, destination port, length, checksum. That\'s all.', c: 'mustard' }, { op: '20 bytes or more', title: 'TCP', text: 'The two ports, sequence number, acknowledgement number, flags, window, checksum, and options.', c: 'teal' }], n: 2 },
    { title: 'What each one does for you', head: ['', 'UDP', 'TCP'], table: [['Right program', 'yes, ports', 'yes, ports'], ['Damaged contents noticed', 'yes, checksum', 'yes, checksum'], ['Lost pieces sent again', 'no', 'yes'], ['Right order', 'no', 'yes'], ['Slows down for the receiver', 'no', 'yes, window'], ['Slows down for the network', 'no', 'yes, congestion control'], ['Before the first byte', 'nothing', 'one round trip'], ['One message stays one message', 'yes', 'no, a stream of bytes']] },
    { note: 'The last line surprises many programmers: TCP doesn\'t know messages. What you send in two pieces can arrive in one, or in five.' }
  ] });

  HARBOUR.steps('handshake-steps', { tabs: [
    { tab: 'It works', intro: 'Anna\'s laptop wants to talk to port 80 of the server.', cols: ['Anna', 'Server'], steps: [
      ['Anna', 'Server', 'SYN, seq 1000', 'I want to talk to you, and I start at 1000. State: SYN-SENT.'], ['Server', 'Anna', 'SYN, ACK, seq 5000, ack 1001', 'All right. I start at 5000, and expect your byte 1001 next.'], ['Anna', 'Server', 'ACK, ack 5001', 'Got it. Both are now in the state ESTABLISHED.'], ['Anna', 'Server', 'GET / HTTP/1.1, 78 bytes', 'The first real data. It starts at 1001.'], ['Server', 'Anna', 'ACK, ack 1079', '1001 plus 78 is 1079: this is the byte that the server expects next.']] },
    { tab: 'Refused', intro: 'Nobody listens on port 81.', cols: ['Anna', 'Server'], steps: [
      ['Anna', 'Server', 'SYN to port 81', 'As before.'], ['Server', 'Anna', 'RST, ACK', 'There is nobody here. The program says "Connection refused", after a few milliseconds.', 'bad']] },
    { tab: 'Ignored', intro: 'A firewall silently throws packets for port 82 away.', cols: ['Anna', 'Server'], steps: [
      ['Anna', 'Server', 'SYN', 'No answer. Has it been lost?', 'bad'], ['Anna', 'Server', 'SYN again, after 1 second', 'Still nothing.', 'bad'], ['Anna', 'Server', 'SYN again, after 2 more seconds', 'And so on, with longer and longer pauses. In the end: "Connection timed out".', 'bad']] },
    { tab: 'SYN lost', intro: 'The port is open, but the first packet gets lost on the way.', cols: ['Anna', 'Server'], steps: [
      ['Anna', 'Server', 'SYN', 'Lost on the way.', 'bad'], ['Anna', 'Server', 'SYN again, after 1 second', 'This time it arrives.'], ['Server', 'Anna', 'SYN, ACK', 'Everything is fine now, but it took one second longer.'], ['Anna', 'Server', 'ACK', 'If a page sometimes needs exactly one second more, think of a lost SYN.']] }
  ] });

  HARBOUR.steps('repair-steps', { tabs: [
    { tab: 'Three duplicate ACKs', intro: 'The server sends pieces of 1000 bytes each. Number 2 gets lost.', cols: ['Server', 'Anna'], steps: [
      ['Server', 'Anna', 'Piece 1: bytes 1 to 1000', 'Arrived.'], ['Anna', 'Server', 'ACK 1001', 'I expect 1001 next.'], ['Server', 'Anna', 'Piece 2: bytes 1001 to 2000', 'Lost on the way.', 'bad'], ['Server', 'Anna', 'Pieces 3, 4 and 5', 'They arrive, but there is a hole in front of them. Anna\'s laptop keeps them.'], ['Anna', 'Server', 'ACK 1001, ACK 1001, ACK 1001', 'For each piece, once more: I still expect 1001.'], ['Server', 'Anna', 'Piece 2 again', 'Three repetitions are enough. The server doesn\'t wait for its timer.'], ['Anna', 'Server', 'ACK 5001', 'The hole is closed, and everything up to 5000 is there.']] },
    { tab: 'With SACK', intro: 'Two holes at once: pieces 2 and 5 of 8 get lost.', cols: ['Server', 'Anna'], steps: [
      ['Server', 'Anna', 'Pieces 1 to 8', '2 and 5 are missing.', 'bad'], ['Anna', 'Server', 'ACK 1001, SACK 5001 to 8000 and 2001 to 4000', 'I still expect 1001. But I already have these two blocks.'], ['Server', 'Anna', 'Piece 2 and piece 5', 'The server sees both holes at once and only fills those.'], ['Anna', 'Server', 'ACK 8001', 'Finished after one round trip. Without SACK, the server would only have learned about the second hole afterwards.']] },
    { tab: 'The timer', intro: 'The very last piece gets lost. Nothing comes after it.', cols: ['Server', 'Anna'], steps: [
      ['Server', 'Anna', 'The last piece', 'Lost.', 'bad'], ['Server', 'Server', 'Waiting: at least 200 ms', 'Nobody complains, because Anna\'s laptop doesn\'t know that something is missing.'], ['Server', 'Anna', 'The last piece again', 'The timer has run out. Next time, it would wait twice as long.'], ['Anna', 'Server', 'ACK', 'Done. Newer systems send a small test earlier in this case (a tail loss probe) to save time.']] }
  ] });

  KT3D.lab('ramp-3d', { set: 'layout', view: V, actors: Object.assign({
    srv: R.at('t_server', -4.1, 1.2, 'teal', 'server', ['The sender', 'It could deliver much faster.']), ramp: R.at('t_office', 3.9, -0.5, 'mustard', 'printer', ['The receiver', 'Its program unloads one crate after the other.'], { s: 0.85 }), sign: R.at('t_card', 1.1, 3.2, 'moss', 'window: 4', ['The window', 'So many crates still fit on the ramp. It is in every ACK.']),
    c1: R.at('t_crate', 1.5, 0.9, 'persimmon', '', null, { vis: 0, s: 0.9 }), c2: R.at('t_crate', 2.4, 0.9, 'persimmon', '', null, { vis: 0, s: 0.9 }), c3: R.at('t_crate', 3.3, 1.4, 'persimmon', '', null, { vis: 0, s: 0.9 }), c4: R.at('t_crate', 2.4, 1.9, 'persimmon', '', null, { vis: 0, s: 0.9 })
  }, R.line({ a: [-4.1, 1.2], b: [1.2, 1.6] }, [['a', 'b', 'teal']]), R.train('w', { x: -3, z: 1.9, vis: 0 })), scenes: [
    { tab: 'Slow receiver', start: ['The ramp has four places', 'The sign says: window 4.'], steps: [
      { t: 'Two crates arrive', p: 'The program hasn\'t fetched them yet. Two places are left.', do: Object.assign({ c1: { vis: 1 }, c2: { vis: 1 }, sign: { tag: 'window: 2', tone: 'mustard' } }, R.go('w', { x: 0, z: 2.1 }, { W: { vis: 1 }, P: { vis: 1, tag: 'more data', tone: 'persimmon' }, L: { vis: 1 } })) },
      { t: 'Two more', p: 'The ramp is full. The ACK says: window 0.', do: Object.assign({ c3: { vis: 1 }, c4: { vis: 1 }, sign: { tag: 'window: 0', tone: 'red', idle: 'shake' } }, R.go('w', { x: -2.6, z: 2 }, { P: { tag: 'must wait', tone: 'red' } })), pop: ['red', 'Flow broken: zero window', 'The sender has to stop. Nothing is lost, and nothing is wrong with the network: the program unloads too slowly.', 'next', 'And then?'] },
      { t: 'Is there space?', p: 'The sender asks from time to time, with a tiny packet: a window probe.', do: Object.assign({ sign: { idle: '' } }, R.go('w', { x: -0.4, z: 2.1 }, { P: { tag: 'space again?', tone: 'mustard', s: 0.6 } })) },
      { t: 'Three have been unloaded', p: 'The printer reports by itself: window 3. It goes on.', do: Object.assign({ c1: { vis: 0 }, c2: { vis: 0 }, c3: { vis: 0 }, ramp: { idle: 'glow' }, sign: { tag: 'window: 3', tone: 'moss' } }, R.go('w', { x: 0.2, z: 2.1 }, { P: { tag: 'more data', tone: 'persimmon', s: 1 } })) }
    ] },
    { tab: 'Without a window', set: { sign: { vis: 0 } }, start: ['What if nobody counted?', 'The sender drives at full speed.'], steps: [
      { t: 'The ramp fills up', p: 'Four crates, and the next train is already coming.', do: Object.assign({ c1: { vis: 1 }, c2: { vis: 1 }, c3: { vis: 1 }, c4: { vis: 1 } }, R.go('w', { x: 0.2, z: 2.1 }, { W: { vis: 1 }, P: { vis: 1, tag: 'more data', tone: 'persimmon' }, L: { vis: 1 } })) },
      { t: 'It falls off', p: 'No space, so it is thrown away. Then it has to be sent again.', do: { wP: { x: 0.9, z: 3.1, rz: 0.6, tag: 'thrown away', tone: 'red' } }, pop: ['red', 'Flow broken: data lost', 'With UDP it can really happen like this: if the program doesn\'t read fast enough, datagrams get lost on the receiving computer itself.', 'close', 'I see'] }
    ] }
  ] });

  var human = function (b) { return b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1).replace(/\.0$/, '') + ' MB' : Math.round(b / 1024) + ' KB'; }, speed = function (m) { return m >= 1000 ? (m / 1000).toFixed(1).replace(/\.0$/, '') + ' Gbit/s' : m >= 10 ? Math.round(m) + ' Mbit/s' : m.toFixed(1) + ' Mbit/s'; };
  KTLAB.custom('window-calc', function (box) {
    var L = [1, 10, 25, 50, 100, 250, 1000, 10000], T = [1, 5, 20, 50, 100, 160, 250, 600], W = [16, 64, 256, 1024, 2048, 6144, 16384].map(function (x) { return x * 1024; }), v = [4, 5, 1], ui = [], card = el('div', { class: 'cn-way' }), out = el('div', { 'aria-live': 'polite' });
    [['Speed of the line', L, speed], ['Travel time there and back', T, function (x) { return x + ' ms'; }], ['Receive window', W, human]].forEach(function (f, i) { var b = el('b'), r = el('input', { type: 'range', min: 0, max: f[1].length - 1, value: v[i], 'aria-label': f[0], oninput: function () { v[i] = +r.value; draw(); } }); ui[i] = function () { b.textContent = f[2](f[1][v[i]]); }; card.appendChild(el('label', {}, [el('span', { text: f[0] }), b, r])); });
    box.appendChild(card); box.appendChild(out);
    function draw() {
      ui.forEach(function (f) { f(); }); var line = L[v[0]], rtt = T[v[1]], w = W[v[2]], need = line * 1e6 / 8 * rtt / 1000, got = Math.min(line, w * 8 / rtt / 1000), part = Math.min(100, w / need * 100), ok = part >= 100;
      out.innerHTML = '<div class="cn-road" role="img" aria-label="' + Math.round(part) + ' percent of the road is filled"><i style="width:' + part.toFixed(1) + '%"></i></div><div class="cn-vals"><div><b>' + human(need) + '</b><span>has to be on the way to fill the line</span></div><div><b>' + human(w) + '</b><span>may be on the way at most</span></div><div><b>' + speed(got) + '</b><span>is what one transfer can reach</span></div></div><p class="hb-note' + (ok ? '' : ' bad') + '">' + (ok ? 'The window is large enough. Now the line itself is the limit.' : 'The road is empty for ' + Math.round(100 - part) + ' percent of the time: the sender waits for confirmations. A faster line would change nothing.') + '</p>';
    }
    draw();
  });

  KTLAB.custom('cc-race', function (box) {
    var cc = 'cubic', q = 60, loss = 0, ready = false, seg = KTLAB.seg(['Reno', 'CUBIC', 'BBR'], function (i) { cc = ['reno', 'cubic', 'bbr'][i]; if (ready) draw(); }), qs = [15, 30, 60, 120, 250, 500], qb = el('b'), sl = el('input', { type: 'range', min: 0, max: 5, value: 2, 'aria-label': 'Length of the queue', onchange: function () { q = qs[+sl.value]; draw(); }, oninput: function () { qb.textContent = qs[+sl.value] + ' packets'; } }), dirt = el('button', { type: 'button', class: 'btn small', 'aria-pressed': 'false', text: 'Disturbed line: 1 % lost', onclick: function () { loss = loss ? 0 : 0.01; dirt.setAttribute('aria-pressed', loss ? 'true' : 'false'); dirt.classList.toggle('on', !!loss); draw(); } }), out = el('div', { 'aria-live': 'polite' });
    box.appendChild(el('div', { class: 'kl-row' }, [seg.root || seg, dirt])); box.appendChild(el('div', { class: 'cn-way' }, [el('label', {}, [el('span', { text: 'Queue in front of the narrow place' }), qb, sl])])); box.appendChild(out);
    function run() {
      var n = NETLAB.parse('server a 0,0 ip=10.0.0.1/24\nserver b 0,0 ip=10.0.0.2/24\na -- b rate=20 ms=20 queue=' + q + (loss ? ' loss=' + loss : ''), {}, 5); n.run(3000); n.dev('b').stack.tcp.listen(5201, function (c) { c.ondata = function () {}; });
      var P = [], t0 = n.t, L = n.links[0], got = 0, wait = 0, k = n.dev('a').stack.tcp.connect('10.0.0.2', 5201, { cc: cc, onopen: function () { k.send('\0'.repeat(32e6)); } }); n.links[0].queue = q;
      for (var i = 0; i < 240; i++) { n.run(50); var w = Math.max(0, (L.freeA || 0) - n.t); wait += w; P.push([k.cwnd * k.mss, w]); } got = k.bytesOut - k.flight.reduce(function (m, y) { return m + y.len; }, 0); return { P: P, mb: got * 8 / (n.t - t0) / 1000, re: k.re, wait: wait / 240 };
    }
    function draw() {
      seg.set && seg.set(['reno', 'cubic', 'bbr'].indexOf(cc)); qb.textContent = q + ' packets'; var r = run(), bdp = 20e6 / 8 * 0.0404, full = bdp + q * 1500, top = Math.max(full * 1.25, bdp * 2.2), X = function (i) { return 54 + i / 239 * 536; }, Y = function (b) { return 200 - Math.min(1, b / top) * 176; }, clip = function (b) { return Math.min(b, top); };
      var d = r.P.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(clip(p[0])).toFixed(1); }).join(''), s = '<div class="cn-cc"><svg viewBox="0 0 600 244" role="img" aria-label="The congestion window over 12 seconds"><rect x="54" y="' + Y(full) + '" width="536" height="' + (Y(bdp) - Y(full)) + '" fill="#ecd9a8"/><rect x="54" y="' + Y(bdp) + '" width="536" height="' + (200 - Y(bdp)) + '" fill="#dfe2b8"/><path d="M54 200H590M54 24V200" stroke="#8a7350" fill="none"/>';
      [0, 3, 6, 9, 12].forEach(function (t) { s += '<text x="' + X(t / 12 * 239) + '" y="218" text-anchor="' + (t === 12 ? 'end' : t ? 'middle' : 'start') + '">' + t + ' s</text>'; }); s += '<path d="' + d + '" fill="none" stroke="#b9531f" stroke-width="2.6" stroke-linejoin="round"/></svg><ul><li><i style="background:#b9531f"></i>congestion window</li><li><i style="background:#dfe2b8"></i>on the way, line not yet full</li><li><i style="background:#ecd9a8"></i>waiting in the queue</li></ul></div>';
      var say = loss && cc !== 'bbr' ? 'Each lost packet looks like a full line to it. So it slows down again and again, although there is plenty of space.' : cc === 'bbr' ? (loss ? 'BBR doesn\'t care much about single losses. It goes by the speed that it has measured.' : 'After a short test at the start, BBR stays at the edge: the line is full, but the queue stays almost empty.') : q >= 250 ? 'A huge queue: it takes a long time until something gets lost. Until then, everybody waits ' + Math.round(r.wait) + ' ms longer.' : 'The curve rises until the queue overflows, falls, and rises again. This saw tooth is quite normal.';
      out.innerHTML = s + '<div class="cn-vals"><div><b>' + r.mb.toFixed(1) + ' Mbit/s</b><span>of 20 on average</span></div><div><b>' + r.re + '</b><span>packets sent again</span></div><div><b>+' + Math.round(r.wait) + ' ms</b><span>average wait in the queue</span></div></div><p class="hb-note">' + say + '</p>';
    }
    ready = true; draw();
  });

  // both ends of a connection, with packets that the learner delivers one by one
  KTLAB.custom('state-walk', function (box) {
    var ALL = ['CLOSED', 'LISTEN', 'SYN-SENT', 'SYN-RECEIVED', 'ESTABLISHED', 'FIN-WAIT-1', 'FIN-WAIT-2', 'CLOSING', 'TIME-WAIT', 'CLOSE-WAIT', 'LAST-ACK'], N = ['Anna', 'Server'], st, net, seen = { CLOSED: 1 }, say, out = el('div', { class: 'cn-walk', 'aria-live': 'polite' }), row = el('div', { class: 'kl-row' }); box.appendChild(out); box.appendChild(row);
    var TELL = { CLOSED: 'There is no connection.', LISTEN: 'Waits for somebody to knock.', 'SYN-SENT': 'Has knocked and waits for an answer.', 'SYN-RECEIVED': 'Has answered and waits for the last confirmation.', ESTABLISHED: 'Connected. Data can flow in both directions.', 'FIN-WAIT-1': 'Has hung up and waits for the confirmation.', 'FIN-WAIT-2': 'The confirmation is here. Now the other side has to hang up too.', CLOSING: 'Both hung up at the same moment.', 'TIME-WAIT': 'Finished, but waits 60 seconds for late packets.', 'CLOSE-WAIT': 'The other side has hung up. The program here has to close too.', 'LAST-ACK': 'Has hung up as the second one and waits for the last confirmation.' };
    function go(k, s) { st[k] = s; seen[s] = 1; } function send(k, t) { net.push([k, t]); }
    function recv(k, t) {
      var s = st[k], o = N[1 - k]; if (t === 'RST') { if (s !== 'LISTEN' && s !== 'CLOSED') { go(k, 'CLOSED'); say = N[k] + ' got an RST: the connection is over at once.'; } else say = 'An RST for nobody. It is ignored.'; return; }
      if (s === 'CLOSED') { send(k, 'RST'); say = N[k] + ' knows nothing about this connection and answers with RST.'; return; }
      if (s === 'LISTEN') { if (t === 'SYN') { go(k, 'SYN-RECEIVED'); send(k, 'SYN, ACK'); say = 'Somebody knocks. ' + N[k] + ' answers with SYN, ACK.'; } else { send(k, 'RST'); say = 'This doesn\'t belong to any connection: RST.'; } return; }
      if (t === 'SYN' && s === 'SYN-SENT') { go(k, 'SYN-RECEIVED'); send(k, 'SYN, ACK'); say = 'Both knocked at the same time. This is allowed.'; return; } if (t === 'SYN, ACK') { if (s === 'SYN-SENT' || s === 'SYN-RECEIVED') { go(k, 'ESTABLISHED'); send(k, 'ACK'); say = N[k] + ' is connected and confirms it.'; } return; }
      if (t === 'data') { if (/ESTAB|FIN-WAIT/.test(s)) { send(k, 'ACK'); say = N[k] + ' has received data and confirms it.'; } return; }
      if (t === 'ACK' || t === 'ACK of FIN') { if (s === 'SYN-RECEIVED') { go(k, 'ESTABLISHED'); say = N[k] + ' is connected too.'; } else if (t === 'ACK of FIN') { var to = { 'FIN-WAIT-1': 'FIN-WAIT-2', CLOSING: 'TIME-WAIT', 'LAST-ACK': 'CLOSED' }[s]; if (to) { go(k, to); say = o + ' has confirmed the FIN.'; } } else say = N[k] + ' got the confirmation.'; return; }
      if (t === 'FIN') { send(k, 'ACK of FIN'); var f = { ESTABLISHED: 'CLOSE-WAIT', 'SYN-RECEIVED': 'CLOSE-WAIT', 'FIN-WAIT-1': 'CLOSING', 'FIN-WAIT-2': 'TIME-WAIT' }[s]; if (f) go(k, f); say = o + ' has hung up. ' + N[k] + ' confirms it' + (f === 'CLOSE-WAIT' ? ', but can still send.' : '.'); }
    }
    var ACT = [['Listen', function (s) { return s === 'CLOSED'; }, function (k) { go(k, 'LISTEN'); say = N[k] + ' now waits for connections.'; }], ['Connect', function (s) { return s === 'CLOSED'; }, function (k) { go(k, 'SYN-SENT'); send(k, 'SYN'); say = N[k] + ' knocks.'; }], ['Send data', function (s) { return s === 'ESTABLISHED' || s === 'CLOSE-WAIT'; }, function (k) { send(k, 'data'); say = N[k] + ' sends something.'; }], ['Close', function (s) { return /ESTABLISHED|CLOSE-WAIT|SYN-SENT|LISTEN/.test(s); }, function (k) { var s = st[k]; if (s === 'ESTABLISHED' || s === 'CLOSE-WAIT') { send(k, 'FIN'); go(k, s === 'ESTABLISHED' ? 'FIN-WAIT-1' : 'LAST-ACK'); say = N[k] + ' hangs up: FIN.'; } else { go(k, 'CLOSED'); say = N[k] + ' has given up.'; } }], ['Wait 60 s', function (s) { return s === 'TIME-WAIT'; }, function (k) { go(k, 'CLOSED'); say = 'The time is up. Nothing is left of the connection.'; }], ['Pull the plug', function (s) { return s !== 'CLOSED'; }, function (k) { go(k, 'CLOSED'); say = N[k] + ' has restarted and remembers nothing. The other side hasn\'t noticed.'; }]];
    function draw() {
      out.innerHTML = ''; [0, 1].forEach(function (k) { out.appendChild(el('div', { class: 'cn-way' }, [el('strong', { text: N[k] }), el('code', { class: 'cn-state', text: st[k] }), el('span', { text: TELL[st[k]] }), el('div', { class: 'kl-row' }, ACT.filter(function (a) { return a[1](st[k]); }).map(function (a) { return el('button', { type: 'button', class: 'btn small', text: a[0], onclick: function () { a[2](k); draw(); } }); }))])); });
      var p = net[0]; row.innerHTML = ''; if (p) { row.appendChild(el('button', { type: 'button', class: 'btn', text: 'Deliver: ' + p[1] + ' to ' + N[1 - p[0]], onclick: function () { net.shift(); recv(1 - p[0], p[1]); draw(); } })); if (net.length > 1) row.appendChild(el('span', { class: 'cn-more', text: 'and ' + (net.length - 1) + ' more on the way' })); } row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { reset(); draw(); } }));
      note.textContent = say; var got = ALL.filter(function (s) { return seen[s]; }).length; chips.innerHTML = ALL.map(function (s) { return '<span class="' + (seen[s] ? 'on' : '') + '">' + s + '</span>'; }).join(''); count.textContent = got === ALL.length ? 'You have seen all 11 states.' : got + ' of 11 states seen.' + (got >= 9 && !seen.CLOSING ? ' For CLOSING, both have to hang up before a FIN is delivered.' : '');
    }
    var note = el('p', { class: 'hb-note' }), chips = el('div', { class: 'cn-chips' }), count = el('p', { class: 'cn-more' }); box.appendChild(note); box.appendChild(chips); box.appendChild(count);
    function reset() { st = ['CLOSED', 'CLOSED']; net = []; say = 'Let the server listen first, then connect from Anna.'; } reset(); draw();
  });

  KTINFO.sheet('tcp-sheet', { title: 'Does it connect, does it flow?', sub: 'Three questions, always in this order.', c: 'teal', blocks: [
    { path: [
      ['Does the connection come about?', '`nc -vz -w 5 host port`', 'Refused: service or its address. Silence: firewall or the way', 'persimmon'], ['Does the program answer?', '`ss -tan` on the server', 'Recv-Q full or many CLOSE-WAIT: the program is stuck', 'mustard'], ['How fast is it?', '`iperf3 -c host`', 'Losses, a small window, or a queue that is too long', 'teal']
    ] },
    { title: 'Signs', head: ['You see', 'Think of'], table: [['Refused from outside, works on the server itself', 'It only listens on 127.0.0.1'], ['TCP blocked although the port is allowed', 'The rule is only for UDP'], ['Many retransmissions, CRC errors', 'A bad cable or connector'], ['No losses, but always the same low speed', 'A small window on a long line'], ['ping rises a lot during a transfer', 'Bufferbloat: shorten the queue'], ['Window 0 in the capture', 'The receiving program reads too slowly'], ['Exactly one second more, now and then', 'A lost SYN']] },
    { note: 'Capture on both sides if you can. What one side has sent and the other one hasn\'t received got lost in between.' }
  ] });
})();
