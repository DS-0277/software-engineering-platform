/* Chapter 19, mail, files, time and voice: the mail wagon, SMTP and IMAP line by line, six letters and three checks, tunnels, the station clocks, four times, a call to tune, one film for many. */
(function () {
  'use strict';
  var R = window.RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var seg = function (L, f) { var s = KTLAB.seg(L, f); s.set(0); f(0); return s; };
  var air = function () { return el('div', { class: 'cn-air', 'aria-live': 'polite' }); };
  var slide = function (name, a, b, v, f, show, step) { var t = el('b', { text: show(v), style: 'white-space:nowrap;min-width:4.4rem;text-align:right' }), i = el('input', { type: 'range', min: a, max: b, step: step || 1, value: v, 'aria-label': name, oninput: function () { t.textContent = show(+i.value); f(+i.value); } }); return el('label', { class: 'cn-lab' }, [el('span', { text: name, style: 'flex:none' }), i, t]); };
  var C = { teal: '#2f7f79', red: '#b5482f', mustard: '#c2932f', plum: '#75507b', moss: '#6f8a45', lake: '#3f7396', grey: '#a8977a' };
  var key = function (L) { return '<div class="kl-row" style="gap:.4rem .8rem;margin:.6rem 0">' + L.map(function (k) { return '<span style="display:inline-flex;align-items:center;gap:.35rem"><i style="flex:none;width:.8rem;height:.8rem;border-radius:.2rem;background:' + C[k[0]] + '"></i>' + k[1] + '</span>'; }).join('') + '</div>'; };
  var sw = function (t, on, f) { var b = el('button', { type: 'button', class: 'btn small', text: t, 'aria-pressed': on, onclick: function () { on = !on; b.setAttribute('aria-pressed', on); f(on); } }); return b; };

  KT3D.lab('mail-wagon-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: R.at('t_laptop', -4.4, 0.3, 'teal', 'Anna', ['Anna\'s mail program', 'It only knows its own server.'], { s: 0.9 }), out: R.at('t_server', -1.6, 0.3, 'persimmon', 'mail.birch', ['The mail server of Birch', 'It takes Anna\'s letters and looks for the way.'], { s: 0.85 }), inn: R.at('t_server', 1.6, 0.3, 'lake', 'mail.oak', ['The mail server of Oak', 'Named in the MX record of oak.example.'], { s: 0.85 }), ben: R.at('t_phone', 4.4, 0.3, 'moss', 'Ben', ['Ben\'s phone', 'It looks into the mailbox over IMAP.'], { s: 1 }),
    l: R.at('t_letter', -4.4, 1.9, 'cream', 'to ben@oak', ['The letter', 'Envelope outside, headers and text inside.'], { s: 1.5 }), mx: R.at('t_board', 0, -0.5, 'mustard', 'MX: mail.oak', ['The MX record', 'DNS says which server takes the mail.'], { s: 0.8, vis: 0 }), thief: R.at('t_cottage', -4.3, 2.9, 'dark', 'a stranger', null, { s: 0.6, vis: 0 }), box: R.at('t_crate', 1.6, 2.1, 'oak', 'mailbox of Ben', ['The mailbox', 'It stays on the server.'], { s: 0.8 })
  }, R.line({ a: [-4.4, 0.9], o: [-1.6, 0.9], i: [1.6, 0.9], b: [4.4, 0.9] }, [['a', 'o', 'teal'], ['o', 'i', 'grey'], ['i', 'b', 'moss']])), scenes: [
    { tab: 'All is well', start: ['Anna writes to Ben', 'Press Next and follow the letter.'], steps: [
      { t: 'Into the outbox', p: 'Over SMTP on port 587, with her password. From here on, Anna\'s laptop could be closed.', do: { l: { x: -1.6, z: 1.7 }, out: { idle: 'glow' } } },
      { t: 'Where does oak.example live?', p: 'The server asks DNS for the MX record.', do: { mx: { vis: 1, hop: 1 } } },
      { t: 'To the other server', p: 'SMTP again, this time on port 25, from server to server.', do: { mx: { vis: 0 }, out: { idle: '' }, l: { x: 1.1, z: 1.7 }, inn: { idle: 'glow' } } },
      { t: 'Into the mailbox', p: 'Here SMTP is finished. The letter lies there until Ben looks.', do: { l: { x: 1.6, z: 2.1, y: 0.75 }, inn: { idle: '' }, box: { idle: 'glow' } } },
      { t: 'Ben reads', p: 'IMAP shows him the letter. The original stays on the server, also for his laptop.', do: { box: { idle: '' }, ben: { idle: 'glow' } } }
    ] },
    { tab: 'No such person', set: { l: { x: -1.6, z: 1.7, tag: 'to bne@oak' } }, start: ['A slip of the finger', 'The address says bne in place of ben.'], steps: [
      { t: 'The server is found', p: 'The part after the @ is right, so the letter comes this far.', do: { l: { x: 1.1, z: 1.7 }, inn: { idle: 'shake' } }, pop: ['red', 'Flow broken: 550 User unknown', 'A 5 at the front means: final. Trying again is pointless.', 'next', 'And then?'] },
      { t: 'Back to the sender', p: 'Anna\'s own server writes her a letter: Undelivered Mail Returned to Sender.', do: { inn: { idle: '' }, l: { x: -4.2, z: 1.9, tag: 'undeliverable', tint: 'rose', tone: 'rose' } } }
    ] },
    { tab: 'Server away', set: { l: { x: -1.6, z: 1.7 }, inn: { tint: 'dark', tag: 'mail.oak, switched off' } }, start: ['Oak rebuilds its server', 'It will be gone for two hours.'], steps: [
      { t: 'Nobody opens', p: 'The connection to port 25 doesn\'t come about.', do: { l: { x: 0.2, z: 1.7, idle: 'shake' } }, pop: ['red', 'Flow broken: deferred', 'But nothing is lost. The letter goes back into the queue.', 'next', 'How long does it wait?'] },
      { t: 'In the queue', p: 'The server tries again after a few minutes, then less and less often, for up to five days.', do: { l: { x: -1.6, z: 1.7, idle: '', tag: 'waiting' } } },
      { t: 'Two hours later', p: 'On the next try, the door is open. Ben only notices that the letter is late.', do: { inn: { tint: 'lake', tag: 'mail.oak', idle: 'glow' }, l: { x: 1.6, z: 2.1, y: 0.75, tag: 'to ben@oak' } } }
    ] },
    { tab: 'Open to all', set: { thief: { vis: 1 }, anna: { vis: 0 }, l: { x: -4.3, z: 1.7, tag: 'spam to everybody', tint: 'dark', tone: 'dark' } }, start: ['A server that asks nobody', 'It carries letters from anybody to anybody: an open relay.'], steps: [
      { t: 'A stranger hands in', p: 'A hundred thousand letters. The server accepts them all.', do: { l: { x: -1.6 }, out: { idle: 'shake' } } },
      { t: 'In the name of Birch', p: 'For the rest of the world, the spam comes from the server of Birch.', do: { l: { x: 1.1 }, out: { idle: '' } }, pop: ['red', 'Flow broken: on the blocklist', 'By the evening, nobody takes mail from this server any more, not even the genuine ones.', 'next', 'What is right?'] },
      { t: 'Only for its own people', p: 'For strangers, a server only takes letters to its own domain. For everything else, it asks for a password: 554 Relay access denied.', do: { l: { x: -3.2, idle: 'shake' }, out: { idle: 'glow' } } }
    ] }
  ] });

  HARBOUR.steps('smtp-talk', { tabs: [
    { tab: 'Sending, SMTP', intro: 'The server of Birch has opened a connection to port 25 of the server of Oak.', cols: ['Birch', 'Oak'], steps: [
      ['Oak', 'Birch', '220 mail.oak.example', 'The one that was called speaks first.'], ['Birch', 'Oak', 'EHLO mail.birch.example', 'Hello, that\'s me. What can you do?'], ['Oak', 'Birch', '250 STARTTLS, SIZE, ...', 'The list of abilities. With STARTTLS, both now switch to encryption.'], ['Birch', 'Oak', 'MAIL FROM:<anna@birch...>', 'The sender on the envelope. Errors go back to this address.'], ['Birch', 'Oak', 'RCPT TO:<ben@oak...>', 'The recipient on the envelope. An unknown one is refused right here.'], ['Birch', 'Oak', 'DATA, headers, text, dot', 'The letter itself. A line with only a dot ends it.'], ['Oak', 'Birch', '250 queued as B27B...', 'From here on, Oak is responsible for the letter.']] },
    { tab: 'Reading, IMAP', intro: 'Ben\'s phone is connected to port 993. Every command has a number of its own, so answers can come mixed.', cols: ['Phone', 'Oak'], steps: [
      ['Phone', 'Oak', 'a1 LOGIN ben ...', 'Inside TLS, so the password isn\'t readable on the way.'], ['Phone', 'Oak', 'a2 SELECT INBOX', 'Open this folder.'], ['Oak', 'Phone', '* 214 EXISTS', 'So many letters lie in it.'], ['Phone', 'Oak', 'a3 FETCH 210:214 headers', 'At first only senders and subjects. That saves data.'], ['Phone', 'Oak', 'a4 FETCH 214 body', 'Ben has tapped on a letter. Now its text comes.'], ['Phone', 'Oak', 'a5 IDLE', 'Tell me when something new arrives. That is how the phone rings at once.']] }
  ] });

  KTLAB.custom('mail-checks', function (box) {
    var L = [
      ['From Anna\'s server', 'mail.birch.example', 'anna@birch.example', 'anna@birch.example', ['pass', 'The server is in the list, by mx.'], ['pass', 'Sealed with the key of birch.example.'], ['pass', 'Both fit the visible sender.'], 'Into the inbox.'],
      ['From the newsletter service', 'mail.post.example', 'news@birch.example', 'news@birch.example', ['pass', 'By include:post.example.'], ['none', 'The service hasn\'t been given a key.'], ['pass', 'SPF is enough. A seal as well would be better.'], 'Into the inbox. But if somebody forwards it, it fails.'],
      ['Forged in a simple way', '203.0.113.66', 'anna@birch.example', 'anna@birch.example', ['fail', 'This address isn\'t in the list, and -all stands at the end.'], ['none', 'No seal.'], ['fail', 'Nothing fits.'], 'With p=reject, it isn\'t even accepted.'],
      ['Forged more cleverly', '203.0.113.66', 'x@quick-cash.example', 'anna@birch.example', ['pass', 'For quick-cash.example! The cheat has an SPF record of his own.'], ['pass', 'Also for quick-cash.example.'], ['fail', 'Both passed, but for another domain than the one that Ben sees.'], 'This is what DMARC was made for.'],
      ['Forwarded by a university', 'mail.uni.example', 'anna@birch.example', 'anna@birch.example', ['fail', 'The university isn\'t in the list of Birch.'], ['pass', 'The seal is still unbroken.'], ['pass', 'DKIM is enough.'], 'Into the inbox. Without DKIM, it would have been lost.'],
      ['A look-alike domain', 'mail.bìrch.example', 'anna@bìrch.example', 'anna@bìrch.example', ['pass', 'The cheat owns this domain, with an accent on the i.'], ['pass', 'Sealed properly.'], ['pass', 'Everything fits.'], 'None of the three helps here: the letter really comes from that domain. Only a careful look does.']
    ], TT = { pass: 'moss', fail: 'red', none: 'grey' }, out = air(); var b = el('div', { class: 'cn-opts' });
    function pick(i) { var m = L[i]; [].forEach.call(b.children, function (x, k) { x.setAttribute('aria-pressed', k === i); }); out.innerHTML = '<div class="cn-code" style="white-space:normal;overflow-wrap:anywhere"><div>Sending server: <b>' + m[1] + '</b></div><div>Envelope: MAIL FROM <b>' + m[2] + '</b></div><div>Visible: From: <b>' + m[3] + '</b></div></div>' + [['SPF', 4], ['DKIM', 5], ['DMARC', 6]].map(function (c) { var r = m[c[1]]; return '<div style="display:flex;gap:.8rem;align-items:flex-start;margin:.55rem 0"><b style="flex:none;width:4.2rem">' + c[0] + '</b><b style="flex:none;width:3.2rem;color:#fdf6e6;background:' + C[TT[r[0]]] + ';border-radius:.4rem;text-align:center;padding:.05rem .3rem">' + r[0] + '</b><span style="flex:1 1 0;min-width:0">' + r[1] + '</span></div>'; }).join('') + '<p class="hb-note' + (m[6][0] === 'fail' || i === 5 ? ' bad' : '') + '">' + m[7] + '</p>'; }
    L.forEach(function (m, i) { b.appendChild(el('button', { type: 'button', class: 'cn-opt', text: m[0], onclick: function () { pick(i); } })); }); box.appendChild(b); box.appendChild(out); pick(0);
  });

  HARBOUR.steps('ssh-ways', { tabs: [
    { tab: 'To there, -L', intro: 'ssh -L 8080:10.0.0.80:80 gate. Anna wants to see a page that is only reachable in the office.', cols: ['Browser', 'ssh', 'Gate', 'Stock'], steps: [
      ['ssh', 'Gate', 'SSH connection, port 22', 'It stays open the whole time.'], ['Browser', 'ssh', 'http://localhost:8080', 'Anna\'s own computer is the entrance.'], ['ssh', 'Gate', 'Encrypted: the request', 'On the internet, nobody sees more than "SSH".'], ['Gate', 'Stock', 'Port 80, in the open', 'The last stretch isn\'t encrypted. For the stock system, the visitor is the gate.'], ['Stock', 'Browser', 'The page', 'The same way back.']] },
    { tab: 'From there, -R', intro: 'ssh -R 9000:localhost:3000 gate. A colleague is to look at the program on Anna\'s laptop.', cols: ['Program', 'ssh', 'Gate', 'Colleague'], steps: [
      ['ssh', 'Gate', 'SSH, "open port 9000"', 'The connection begins at Anna\'s side, so it also works behind a NAT.'], ['Colleague', 'Gate', 'Port 9000', 'By default only from the gate itself. GatewayPorts in the settings changes that.'], ['Gate', 'ssh', 'Encrypted: the request', 'Backwards through the open connection.'], ['ssh', 'Program', 'localhost:3000', 'It arrives at Anna\'s program.'], ['Gate', 'Gate', 'Forgotten?', 'If nobody closes the tunnel, a door into the inside stays open. Admins therefore often forbid it.', 'bad']] },
    { tab: 'Jump, -J', intro: 'ssh -J gate anna@stock. A command line on a machine behind the gate.', cols: ['Anna', 'Gate', 'Stock'], steps: [
      ['Anna', 'Gate', 'First SSH connection', 'With Anna\'s key.'], ['Gate', 'Stock', 'Only passes bytes on', 'The gate opens a TCP connection to port 22, nothing more.'], ['Anna', 'Stock', 'Second SSH, inside the first', 'Encrypted from end to end. Not even the gate can read it, and Anna\'s private key stays at home.']] }
  ] });

  KT3D.lab('station-clocks-3d', { set: 'layout', view: V, actors: Object.assign({
    sat: R.at('t_sat', -4.4, -0.2, 'mustard', 'satellites', ['Satellites', 'On board, they have atomic clocks.'], { y: 1.4, s: 0.8 }), s1: R.at('t_drum', -3.9, 1.3, 'mustard', 'stratum 1: 08:00:00', ['Stratum 1', 'It has its own receiver.'], { s: 0.9 }), s2: R.at('t_drum', -0.6, 1.3, 'teal', 'stratum 2: 08:00:00', ['Stratum 2', 'It asks stratum 1, and is itself asked by many.'], { s: 0.9 }), c1: R.at('t_laptop', 1.9, -0.2, 'persimmon', 'Anna: 07:59:41', ['Anna\'s laptop', 'Its clock is cheap.'], { s: 0.8 }), c2: R.at('t_server', 4.1, 1.7, 'lake', 'server: 08:00:12', ['A server', 'Its clock is no better.'], { s: 0.75 }),
    q: R.at('t_letter', 3, 1.2, 'cream', 'what time is it?', null, { s: 1.2, vis: 0 }), liar: R.at('t_drum', -3.6, 2.5, 'dark', 'another source: 09:14:00', ['A false clock', 'Broken, or on purpose.'], { s: 0.8, vis: 0 }), third: R.at('t_drum', 1.3, -0.2, 'moss', 'third source: 08:00:00', null, { s: 0.8, vis: 0 })
  }, R.line({ a: [-3.9, 1.3], b: [-0.6, 1.3], c: [1.6, 0.3], d: [3.9, 1.8] }, [['a', 'b', 'mustard'], ['b', 'c', 'teal'], ['b', 'd', 'teal']])), scenes: [
    { tab: 'Setting the clocks', start: ['Every clock drifts', 'Anna\'s laptop is 19 seconds behind, the server 12 seconds ahead.'], steps: [
      { t: 'The exact time comes from above', p: 'The server on stratum 1 listens to satellites. It is right to within a millionth of a second.', do: { sat: { idle: 'glow' }, s1: { idle: 'glow' } } },
      { t: 'Stratum 2 asks stratum 1', p: 'So the few good servers aren\'t asked by the whole world.', do: { sat: { idle: '' }, s1: { idle: '' }, s2: { idle: 'glow' } } },
      { t: 'Anna asks', p: 'Question there, answer back. From the four times on it, the laptop works out its error.', do: { s2: { idle: '' }, q: { vis: 1, x: 0.4, z: 1.1 } } },
      { t: 'Everybody agrees', p: 'The laptop has jumped once. From now on, small corrections are enough.', do: { q: { vis: 0 }, c1: { tag: 'Anna: 08:00:00', idle: 'bob' }, c2: { tag: 'server: 08:00:00', idle: 'bob' } } }
    ] },
    { tab: 'Nobody asks', set: { sat: { vis: 0 }, s1: { vis: 0 }, s2: { vis: 0 } }, start: ['A network without NTP', 'A customer complains: "At 8 o\'clock, my order was lost."'], steps: [
      { t: 'In the log of the laptop', p: 'Order sent at 07:59:41.', do: { c1: { idle: 'glow' } } },
      { t: 'In the log of the server', p: 'Order received at 08:00:12. So the network needed 31 seconds?', do: { c1: { idle: '' }, c2: { idle: 'shake' } }, pop: ['red', 'Flow broken: logs without value', 'In truth, it was half a second. With clocks that differ, nobody can find out what happened first.', 0, 'So set them'] }
    ] },
    { tab: 'Two sources', set: { s1: { vis: 0 }, sat: { vis: 0 }, s2: { tag: 'one source: 08:00:00' }, liar: { vis: 1 }, c1: { vis: 0 } }, start: ['Two clocks, two times', 'The server asks both.'], steps: [
      { t: 'Which one is right?', p: 'One says 8 o\'clock, the other 9:14. There is no way to know.', do: { c2: { idle: 'shake' }, liar: { idle: 'glow' } }, pop: ['red', 'Flow broken: no majority', 'Two sources are the worst number of all.', 'next', 'And three?'] },
      { t: 'A third source', p: 'Two agree. The false one is outvoted and marked with an x.', do: { third: { vis: 1, hop: 1 }, liar: { idle: '', tint: 'red', tone: 'red', tag: 'outvoted: 09:14:00' }, c2: { idle: 'glow', tag: 'server: 08:00:00' } } }
    ] }
  ] });

  KTLAB.custom('four-times', function (box) {
    var off = -50, there = 20, back = 20, out = air();
    function draw() {
      var t1 = 100 + off, t2 = 100 + there, t3 = t2 + 5, t4 = 100 + there + 5 + back + off, delay = (t4 - t1) - (t3 - t2), est = ((t2 - t1) + (t3 - t4)) / 2, err = Math.round(-off - est) || 0, row = function (n, w, v, c) { return '<div style="display:flex;gap:.7rem;align-items:baseline;margin:.3rem 0"><b style="flex:none;width:2rem;color:' + C[c] + '">' + n + '</b><span style="flex:1 1 0;min-width:0">' + w + '</span><b style="white-space:nowrap">' + v + ' ms</b></div>'; };
      out.innerHTML = row('T1', 'Question sent, clock of the laptop', t1, 'lake') + row('T2', 'Question arrived, clock of the server', t2, 'moss') + row('T3', 'Answer sent, clock of the server', t3, 'moss') + row('T4', 'Answer arrived, clock of the laptop', t4, 'lake') + '<div class="cn-vals"><div><b>' + delay + ' ms</b><span>way, there and back</span></div><div><b>' + (est > 0 ? '+' : '') + est + ' ms</b><span>correction for the laptop</span></div><div><b>' + Math.abs(err) + ' ms</b><span>still wrong afterwards</span></div></div><p class="hb-note' + (err ? ' bad' : '') + '">' + (err ? 'The two ways aren\'t equally long. NTP can\'t see that. Half of the difference stays as an error, so servers close by are better.' : 'Both ways take equally long, so the result is exact, however long they are.') + '</p>';
    }
    var f = function (v) { return v + ' ms'; }; box.appendChild(slide('Error of the laptop', -100, 100, off, function (v) { off = v; draw(); }, f, 10)); box.appendChild(slide('Way there', 5, 100, there, function (v) { there = v; draw(); }, f, 5)); box.appendChild(slide('Way back', 5, 100, back, function (v) { back = v; draw(); }, f, 5)); box.appendChild(out); draw();
  });

  KTLAB.custom('call-tuner', function (box) {
    var jit = 40, loss = 4, buf = 20, fec = false, N = 50, rnd = [], out = air(), s = 5; for (var i = 0; i < N * 2 + 2; i++) { s = (s * 16807) % 2147483647; rnd.push(s / 2147483647); }
    function draw() {
      var L = [], gaps = 0, late = 0, lost = 0, saved = 0, i, ok = function (k) { return k < N && !L[k].lost && L[k].d <= buf; }; for (i = 0; i < N; i++) L.push({ d: rnd[i] * jit, lost: rnd[N + i] < loss / 100 });
      var cells = L.map(function (p, k) { var c = 'moss', t = 'in time'; if (!ok(k)) { if (p.lost) { lost++; c = 'red'; t = 'lost'; } else { late++; c = 'mustard'; t = 'too late'; } if (fec && k + 1 < N && !L[k + 1].lost && L[k + 1].d + 20 <= buf) { saved++; c = 'lake'; t = 'repaired'; } else gaps++; } return '<i title="' + t + '" style="flex:1 0 .5rem;height:1.5rem;border-radius:.2rem;background:' + C[c] + '"></i>'; }).join(''), ear = 45 + buf + 20, pc = gaps / N * 100;
      out.innerHTML = '<p>One second of speech, 50 packets:</p><div style="display:flex;flex-wrap:wrap;gap:3px">' + cells + '</div>' + key([['moss', 'in time'], ['mustard', 'too late'], ['red', 'lost'], ['lake', 'repaired']]) + '<div class="cn-vals"><div><b>' + pc + ' %</b><span>gaps</span></div><div><b>' + ear + ' ms</b><span>mouth to ear</span></div></div><p class="hb-note' + (pc > 2 || ear > 200 ? ' bad' : '') + '">' + (pc > 10 ? 'Words are missing. You ask: "What did you say?"' : pc > 2 ? 'You hear crackling and small dropouts.' : ear > 250 ? 'It sounds clear, but both begin to speak at the same time.' : ear > 150 ? 'It sounds clear, with a noticeable delay.' : 'It sounds as if Ben were sitting next to you.') + '</p>';
    }
    var f = function (v) { return v + ' ms'; }; box.appendChild(slide('Jitter up to', 0, 120, jit, function (v) { jit = v; draw(); }, f, 5)); box.appendChild(slide('Loss', 0, 20, loss, function (v) { loss = v; draw(); }, function (v) { return v + ' %'; })); box.appendChild(slide('Buffer', 0, 300, buf, function (v) { buf = v; draw(); }, f, 10)); box.appendChild(el('div', { class: 'kl-row' }, [sw('Repair with a copy in the next packet', false, function (v) { fec = v; draw(); })])); box.appendChild(out); draw();
  });

  KTLAB.custom('one-for-many', function (box) {
    var n = 8, mode = 0, out = air(), T = ['A copy for each (unicast)', 'To everybody (broadcast)', 'To the group (multicast)'], had = false;
    function draw() { var idle = 24 - n, a = [n, 1, 1][mode], b = [n, 1, 1][mode], w = [0, idle, 0][mode], M = 5; out.innerHTML = '<p>24 devices hang on the switch. ' + n + ' of them want to see the film, 5 Mbit/s.</p><div style="display:flex;flex-wrap:wrap;gap:.35rem;margin:.5rem 0">' + Array.apply(null, Array(24)).map(function (_, i) { var see = i < n, c = see ? 'moss' : mode === 1 ? 'red' : 'grey'; return '<i title="' + (see ? 'sees the film' : mode === 1 ? 'gets it without wanting it' : 'left in peace') + '" style="width:1.5rem;height:1.3rem;border-radius:.3rem;background:' + C[c] + '"></i>'; }).join('') + '</div>' + key([['moss', 'sees the film'], ['red', 'gets it without wanting it'], ['grey', 'left in peace']]) + '<div class="cn-vals"><div><b>' + a * M + ' Mbit/s</b><span>leaves the server</span></div><div><b>' + b + '</b><span>' + (b === 1 ? 'copy' : 'copies') + ' on the cable to the switch</span></div><div><b>' + w + '</b><span>disturbed devices</span></div></div><p class="hb-note' + (mode === 1 || mode === 0 && n > 12 ? ' bad' : '') + '">' + ['Every viewer costs the server and its cable a stream of its own. That works over any network, and everybody can pause.', 'One copy, but it goes to all devices, and no further than the first router.', 'One copy up to the switch. It then copies the stream only for the ports that have asked with IGMP.'][mode] + '</p>'; }
    var S = seg(T, function (i) { mode = i; if (had) draw(); }); box.appendChild(S); box.appendChild(slide('Viewers', 1, 24, n, function (v) { n = v; draw(); }, function (v) { return v + ' of 24'; })); box.appendChild(out); had = true; draw();
  });
})();
