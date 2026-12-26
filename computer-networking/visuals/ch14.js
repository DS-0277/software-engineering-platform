/* Chapter 14: QUIC and newer transports. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };

  KT3D.lab('one-queue-3d', { set: 'layout', view: V, actors: Object.assign({
    srv: R.at('t_server', -4.1, 0.9, 'teal', 'Shop', ['The server', 'It sends three files at the same time.']), anna: R.at('t_laptop', 4.1, 0.9, 'persimmon', 'Anna\'s browser', ['Anna\'s browser', 'It can show a picture as soon as this picture is complete.']),
    gate: R.at('bar_post', 2.1, 1.3, 'clay', 'in order!', ['Delivery in order', 'TCP hands over nothing as long as something in front is missing.']),
    a: R.at('t_crate', -3, 1.3, 'persimmon', 'picture A', null, { vis: 0, s: 0.95 }), b: R.at('t_crate', -3, 1.3, 'mustard', 'picture B', null, { vis: 0, s: 0.95 }), c: R.at('t_crate', -3, 1.3, 'teal', 'picture C', null, { vis: 0, s: 0.95 }), d: R.at('t_crate', -3, 1.3, 'persimmon', 'A again', null, { vis: 0, s: 0.95 })
  }, R.line({ s1: [-3.4, 0.2], e1: [3.3, 0.2], s2: [-3.4, 1.3], e2: [3.3, 1.3], s3: [-3.4, 2.4], e3: [3.3, 2.4] }, [['s1', 'e1', 'persimmon'], ['s2', 'e2', 'mustard'], ['s3', 'e3', 'teal']])), scenes: [
    { tab: 'TCP: one queue', start: ['Three pictures, one queue', 'TCP only sees a single long row.'], steps: [
      { t: 'All three set off', p: 'A in front, then B, then C. All on the same track.', do: { a: { vis: 1, x: 0.6 }, b: { vis: 1, x: -0.8 }, c: { vis: 1, x: -2.2 } } },
      { t: 'A gets lost', p: 'A router on the way was full and threw it away.', do: { a: { x: 0.4, z: 3.2, rz: 0.6, tag: 'lost', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: everything waits', 'B and C have nothing to do with A. But TCP must not hand over anything as long as something in front is missing.', 'next', 'And then?'] },
      { t: 'B and C arrive', p: 'They are there, but the barrier stays down. Anna sees nothing.', do: { a: { idle: '' }, b: { x: 1.1, tag: 'B waits', tone: 'red' }, c: { x: -0.3, tag: 'C waits', tone: 'red' }, gate: { idle: 'shake' } } },
      { t: 'A comes once more', p: 'It took a whole round trip. Only now everything goes through at once.', do: { gate: { idle: '', tag: 'open', tone: 'moss' }, a: { vis: 0 }, d: { vis: 1, x: 2.7, z: 0.2 }, b: { x: 2.7, z: 1.4, tag: 'picture B', tone: 'mustard' }, c: { x: 2.7, z: 2.6, tag: 'picture C', tone: 'teal' }, anna: { idle: 'glow' } } }
    ] },
    { tab: 'QUIC: many queues', set: { gate: { vis: 0 } }, start: ['Three pictures, three streams', 'One connection, but each picture has its own order.'], steps: [
      { t: 'All three set off', p: 'Each on its own track. They all belong to the same connection.', do: { a: { vis: 1, x: 0, z: 0.2 }, b: { vis: 1, x: 0, z: 1.3 }, c: { vis: 1, x: 0, z: 2.4 } } },
      { t: 'A gets lost', p: 'The same bad luck as before.', do: { a: { x: -1.4, z: 3.4, rz: 0.6, tag: 'lost', tone: 'red', idle: 'shake' } } },
      { t: 'B and C simply go on', p: 'Anna already sees two of the three pictures.', do: { a: { idle: '' }, b: { x: 2.6 }, c: { x: 2.6 }, anna: { idle: 'glow' } } },
      { t: 'A comes once more', p: 'Only picture A was late by a round trip.', do: { a: { vis: 0 }, d: { vis: 1, x: 2.6, z: 0.2 } } }
    ] }
  ] });

  KTLAB.custom('lose-one', function (box) {
    var N = 12, G = 10, RTT = 100, names = ['A', 'B', 'C'], tones = ['persimmon', 'mustard', 'teal'], lost = 3, btns = [], row = el('div', { class: 'cn-pkts', role: 'group', 'aria-label': 'Twelve packets, tap one to lose it' }), out = el('div', { 'aria-live': 'polite' });
    for (var i = 0; i < N; i++) (function (k) { var b = el('button', { type: 'button', class: 'cn-pkt', 'data-c': tones[k % 3], 'aria-label': 'Packet ' + (k + 1) + ', picture ' + names[k % 3], onclick: function () { lost = lost === k ? -1 : k; draw(); } }); b.innerHTML = '<b>' + names[k % 3] + '</b><span>' + (k + 1) + '</span>'; btns.push(b); row.appendChild(b); })(i);
    box.appendChild(row); box.appendChild(out);
    function draw() {
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === lost)); });
      // one packet every 10 ms; the lost one is there one round trip later
      var m = 0, at = btns.map(function (b, k) { return (k + 1) * G + (k === lost ? RTT : 0); }), tcp = at.map(function (t) { return (m = Math.max(m, t)); }), quic = at.map(function (t, k) { for (var x = 0, j = k % 3; j <= k; j += 3) x = Math.max(x, at[j]); return x; }), max = N * G + RTT + G;
      var line = function (title, L) { return '<h4>' + title + '</h4>' + names.map(function (n, f) { for (var held = 0, j = f; j < N; j += 3) if (L[j] > at[j]) held++; return '<div class="cn-lane"><b data-c="' + tones[f] + '">' + n + '</b><div class="cn-road"><i style="width:' + (L[f + 9] / max * 100).toFixed(1) + '%" data-c="' + tones[f] + '"></i></div><b>' + L[f + 9] + ' ms</b><small>' + (held ? held + (held === 1 ? ' packet waits' : ' packets wait') + ' for number ' + (lost + 1) : lost >= 0 && lost % 3 === f ? 'waits for its own packet' : 'not affected') + '</small></div>'; }).join(''); };
      out.innerHTML = line('With TCP, a picture is complete after', tcp) + line('With QUIC, a picture is complete after', quic) + '<div class="hb-note">' + (lost < 0 ? 'Nothing is lost: both are equally fast.' : 'Packet ' + (lost + 1) + ' is lost and arrives 100 ms later. ' + (lost > 8 ? 'It is near the end, so there is little behind it that could wait. ' : 'With TCP, everything behind it waits. ') + 'With QUIC, only picture ' + names[lost % 3] + ' is late.') + '</div>';
    }
    draw();
  });

  HARBOUR.steps('zero-rtt', { tabs: [
    { tab: 'TCP and TLS', intro: 'The first visit in the classic way. One round trip takes 100 ms.', cols: ['Anna', 'Shop'], steps: [
      ['Anna', 'Shop', 'SYN', 'May I connect?'], ['Shop', 'Anna', 'SYN, ACK', '100 ms have passed, and nothing has been said yet.'], ['Anna', 'Shop', 'TLS: Client Hello', 'These are the kinds of encryption I know.'], ['Shop', 'Anna', 'TLS: Server Hello, certificate', '200 ms. Now both have the same secret keys.'], ['Anna', 'Shop', 'GET /', 'At last, the question.'], ['Shop', 'Anna', 'The page', '300 ms until the first byte.']] },
    { tab: 'QUIC', intro: 'The first visit over QUIC.', cols: ['Anna', 'Shop'], steps: [
      ['Anna', 'Shop', 'Initial: Client Hello', 'Connection and encryption at the same time.'], ['Shop', 'Anna', 'Initial and Handshake: certificate', '100 ms. Everything has been agreed.'], ['Anna', 'Shop', 'GET /', 'Encrypted, in stream 0.'], ['Shop', 'Anna', 'The page, and a ticket', '200 ms. The ticket is for the next visit.']] },
    { tab: 'With a ticket', intro: 'The second visit: 0-RTT.', cols: ['Anna', 'Shop'], steps: [
      ['Anna', 'Shop', 'Client Hello, ticket, and GET /', 'All of it in the first go. The question is encrypted with a key from the last visit.'], ['Shop', 'Anna', 'Handshake, and already the page', '100 ms. It can\'t be faster, because the way itself takes that long.']] },
    { tab: 'The catch', intro: 'Somebody on the way records the first packets.', cols: ['Anna', 'Shop', 'Stranger'], steps: [
      ['Anna', 'Shop', '0-RTT: POST /order', 'A badly built shop accepts an order this way.'], ['Shop', 'Anna', 'Thank you for your order', 'So far, so good.'], ['Stranger', 'Shop', 'The same packets again', 'The stranger can\'t read them. That isn\'t necessary either.', 'bad'], ['Shop', 'Shop', 'A second order', 'The shop has to refuse such requests in 0-RTT: 425 Too Early.', 'bad']] }
  ] });

  KT3D.lab('leave-house', { set: 'layout', view: V, actors: Object.assign({
    home: R.at('t_cottage', -4, -0.3, 'clay', 'Wi-Fi at home', ['At home', 'The phone has the address 192.168.1.20 here. Outside, the address of the home router is seen.'], { s: 0.85 }), mast: R.at('t_mast', -1.7, 3.1, 'lake', 'mobile mast', ['The mobile network', 'Here the phone gets another address.']), srv: R.at('t_server', 4.1, 0.8, 'teal', 'Shop', ['The server', 'It has to decide to whom a packet belongs.']),
    ph: R.at('t_phone', -3, 1.2, 'persimmon', 'Anna\'s phone', ['Anna\'s phone', 'It goes for a walk.']), key: R.at('t_card', 1.9, 3.2, 'mustard', 'ID 7c41', ['The connection ID', 'A random number that both sides know.'], { vis: 0, s: 0.8 }), book: R.at('t_book', 3.6, 2.7, 'plum', 'from: home', ['What the server has noted', 'With TCP, the address of the other side. With QUIC, the ID.'], { s: 0.8 })
  }, R.line({ h: [-3.4, 0.4], m: [-1.4, 2.5], x: [0.6, 1.2], y: [3.5, 1.2] }, [['h', 'x', 'moss'], ['m', 'x', 'lake'], ['x', 'y']]), R.train('w', { x: 3, z: 1.9, vis: 0 })), scenes: [
    { tab: 'With TCP', start: ['A download over TCP', 'The server has noted the address of the other side.'], steps: [
      { t: 'It is running', p: 'The packets go to the address at home.', do: R.go('w', { x: -0.6, z: 1.3 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to: home', tone: 'persimmon' }, L: { vis: 1 } }) },
      { t: 'Anna leaves the house', p: 'The phone now has another address, from the mobile network.', do: { ph: { x: -0.4, z: 3.3, tag: 'new address', tone: 'lake' } } },
      { t: 'The packets go to the old place', p: 'Nobody is there any more.', do: Object.assign({ home: { idle: 'shake' } }, R.go('w', { x: -2.4, z: 1 }, { P: { tag: 'nobody here', tone: 'red' } })), pop: ['red', 'Flow broken: the connection is dead', 'Addresses and ports identify a TCP connection. The new address belongs to no connection that the server knows.', 'next', 'And then?'] },
      { t: 'All over again', p: 'After a few seconds, the app gives up, connects again and starts from the beginning.', do: Object.assign({ home: { idle: '' }, book: { tag: 'a new customer', tone: 'red', idle: 'glow' } }, R.go('w', { x: 1.6, z: 1.7 }, { P: { tag: 'byte 1 again', tone: 'red' } })) }
    ] },
    { tab: 'With QUIC', set: { key: { vis: 1 }, book: { tag: 'ID 7c41' } }, start: ['The same download over QUIC', 'The server has noted a number instead of the address.'], steps: [
      { t: 'It is running', p: 'Every packet carries the connection ID.', do: R.go('w', { x: -0.6, z: 1.3 }, { W: { vis: 1 }, P: { vis: 1, tag: 'ID 7c41', tone: 'mustard' }, L: { vis: 1 } }) },
      { t: 'Anna leaves the house', p: 'The phone writes from the new address, with the next ID from the common stock: 9e02.', do: Object.assign({ ph: { x: -0.4, z: 3.3, tag: 'new address', tone: 'lake' }, key: { tag: 'ID 9e02', idle: 'glow' } }, R.go('w', { x: 1.7, z: 1.5 }, { P: { tag: 'ID 9e02', tone: 'lake' } })) },
      { t: 'Is it really you?', p: 'The server sends a random number to the new address. The phone sends it back.', do: Object.assign({ key: { idle: '' }, book: { tag: 'known: 9e02', idle: 'glow' } }, R.go('w', { x: 0.2, z: 2 }, { P: { tag: 'number 5310?', tone: 'plum' } })) },
      { t: 'It goes on', p: 'Exactly where it stopped. Anna notices nothing.', do: Object.assign({ book: { idle: '' }, ph: { idle: 'glow' } }, R.go('w', { x: 0.7, z: 1.9 }, { P: { tag: 'byte 32,800,001', tone: 'moss' } })) }
    ] }
  ] });

  KTINFO.sheet('choose-transport', { title: 'Which transport?', sub: 'Four questions, in this order.', c: 'teal', blocks: [
    { path: [
      ['Is a late piece worthless?', 'A voice, a game, a live picture', 'UDP, or WebRTC, or QUIC datagrams', 'persimmon'], ['One short question, one answer?', 'A name, the time, a value from a sensor', 'UDP, and ask again if nothing comes', 'mustard'], ['Many things side by side, or users on the move?', 'Web pages and apps for phones', 'QUIC, with TCP as a second way', 'teal'], ['Everything else', 'Files, databases, a command line', 'TCP. It gets through nearly everywhere', 'moss']
    ] },
    { title: 'Five apps and what they really use', head: ['App', 'Transport', 'Because'], table: [['Web browser', 'QUIC, otherwise TCP', 'many files, and phones on the move'], ['Video call', 'UDP (WebRTC)', 'too late is as bad as lost'], ['Database', 'TCP', 'short way, everything in order'], ['Name lookup', 'UDP, long answers TCP', 'one question, one answer'], ['Online game', 'UDP', 'only the newest position counts']] },
    { note: 'If you use HTTP, you don\'t have to choose at all: the library takes HTTP/3 if it works, and TCP if it doesn\'t.' }
  ] });
})();
