/* Chapter 17, TLS: what the café sees, the tools as boxes and keys, a secret in public, the handshake, checking a certificate, ACME, lifetimes, two cards, key sizes, the check sheet. */
(function () {
  'use strict';
  var R = window.RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var seg = function (L, f) { var s = KTLAB.seg(L, f); s.set(0); f(0); return s; };
  var rows = function (L) { return L.map(function (x) { return '<div class="cn-chip2" data-see="' + x[1] + '">' + ['hidden: ', 'readable: ', 'partly: '][x[1]] + x[0] + '</div>'; }).join(''); };

  // the same login, seen from the router of the café
  KTLAB.custom('http-https', function (box) {
    var K = [
      ['HTTP', ['POST /login HTTP/1.1', 'Host: shop.birch.example', '', 'user=anna&amp;password=birch42'], [['the address 203.0.113.80', 1], ['the name of the website', 1], ['which page', 1], ['the password', 1], ['the answer', 1]], 'bad', 'An open postcard', 'Whoever passes it on can read it, copy it, and even write something else on it.'],
      ['HTTPS', ['Client Hello, name: shop.birch.example', '17 03 03 00 9a 5e c1 07 b2 88 f4 1d', '3a 90 6c e8 41 7b 22 d5 0f a6 93 c4'], [['the address 203.0.113.80', 1], ['the name, in the first message', 1], ['which page', 0], ['the password', 0], ['the answer', 0]], 'ok', 'A sealed envelope', 'If a single bit is changed on the way, the check fails and the connection ends.']
    ], out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    box.appendChild(seg(K.map(function (k) { return k[0]; }), function (i) { var k = K[i]; out.innerHTML = '<h4>What passes the café</h4><div class="cn-code">' + k[1].map(function (l) { return '<div>' + (l || '&nbsp;') + '</div>'; }).join('') + '</div><div class="cn-way">' + rows(k[2]) + '</div><div class="cn-verdict ' + k[3] + '"><b>' + k[4] + '</b><span>' + k[5] + '</span></div>'; })); box.appendChild(out);
  });

  var anna = function (more) { return R.at('t_laptop', -4, 0.6, 'teal', 'Anna', ['Anna', 'She wants to send something that nobody else can read.'], Object.assign({ s: 1.1 }, more)); }, ben = function (more) { return R.at('t_laptop', 4, 0.6, 'persimmon', 'Ben', ['Ben', 'He has a pair of keys: one public, one private.'], Object.assign({ s: 1.1 }, more)); };
  var spy = R.at('t_cottage', 0, -0.5, 'dark', 'somebody listening', ['The café, the provider, a thief', 'Everything on the line comes past here.'], { s: 0.75 }), way = R.line({ a: [-4, 0.6], m: [0, 0.6], b: [4, 0.6] }, [['a', 'm', 'grey'], ['m', 'b', 'grey']]);
  KT3D.lab('two-key-box-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: anna(), ben: ben(), spy: spy,
    box: R.at('t_crate', -3, 1.9, 'oak', 'box', ['The message', 'What is inside can only be seen by whoever can open the lock.'], { s: 1.1, vis: 0 }),
    k1: R.at('t_key', -4.4, 2.6, 'mustard', 'key', ['A key', 'One for locking and unlocking.'], { s: 1.4, vis: 0 }), k2: R.at('t_key', 4.4, 2.6, 'mustard', 'key', null, { s: 1.4, vis: 0 }),
    priv: R.at('t_key', 4.5, 2.6, 'plum', 'private key', ['Ben\'s private key', 'It never leaves his computer.'], { s: 1.4, vis: 0 }), pub: R.at('t_seal', 3, 2.6, 'moss', 'public key', ['Ben\'s public key', 'Everybody may have it.'], { s: 1.3, vis: 0 })
  }, way), scenes: [
    { tab: 'One key', set: { k1: { vis: 1 }, box: { vis: 1 } }, start: ['One key for both sides', 'Anna can lock the box. But how does Ben open it?'], steps: [
      { t: 'The box travels safely', p: 'Nobody on the way can open it. Neither can Ben.', do: { box: { x: 0, z: 1.9, idle: 'glow' } } },
      { t: 'Send the key after it?', p: 'It travels on the same line.', do: { box: { x: 3, z: 1.9, idle: '' }, k1: { x: 0, z: 1.9, tone: 'red', idle: 'shake' }, spy: { idle: 'glow' } }, pop: ['red', 'Flow broken: the key was copied', 'Whoever listens now has the key as well. One key is fast, but it can\'t come over the open line.', 1, 'What now?'] }
    ] },
    { tab: 'Agree in public', start: ['Both need the same key', 'And everybody can listen. The solution: mix it on both sides.'], steps: [
      { t: 'Both think up a secret', p: 'Nobody ever tells the other what it is.', do: { k1: { vis: 1, tint: 'teal', tone: 'teal', tag: 'Anna\'s secret' }, k2: { vis: 1, tint: 'persimmon', tone: 'persimmon', tag: 'Ben\'s secret' } } },
      { t: 'They swap the mixtures', p: 'The listener sees both. But nobody can take a mixture apart again.', do: { box: { vis: 1, x: 1.2, z: 1.9, tag: 'mixture A', tint: 'teal', tone: 'teal' }, pub: { vis: 1, x: -1.2, z: 1.9, tag: 'mixture B', tint: 'persimmon', tone: 'persimmon' }, spy: { idle: 'shake' } } },
      { t: 'Both mix once more', p: 'Each adds its own secret to the mixture of the other. The same key comes out, and it never travelled.', do: { spy: { idle: '' }, box: { vis: 0 }, pub: { vis: 0 }, k1: { tint: 'mustard', tone: 'mustard', tag: 'the same key', idle: 'glow' }, k2: { tint: 'mustard', tone: 'mustard', tag: 'the same key', idle: 'glow' } } }
    ] },
    { tab: 'Sign', set: { priv: { vis: 1 }, box: { vis: 1, x: 3, z: 1.9, tag: 'price list', tint: 'cream' }, pub: { vis: 1, x: -4.4, z: 2.6, tag: 'Ben\'s public key' } }, start: ['Everybody may read it', 'But Anna wants to be sure that it comes from Ben. She already has his public key.'], steps: [
      { t: 'Ben signs', p: 'With the private key. Only he can do that.', do: { priv: { idle: 'glow' }, box: { tag: 'price list, signed', tint: 'plum', tone: 'plum' } } },
      { t: 'Anna checks', p: 'With the public key. The signature fits the text and Ben\'s key.', do: { priv: { idle: '' }, box: { x: -3, z: 1.9, idle: 'glow' }, pub: { idle: 'glow' } } },
      { t: 'And if somebody changes it?', p: 'The next list is changed on the way: 9 euros instead of 95.', do: { box: { x: -2.2, tag: 'chair: 9 EUR', tint: 'red', tone: 'red', idle: 'shake' }, spy: { idle: 'glow' }, pub: { idle: '' } }, pop: ['red', 'Flow broken: signature doesn\'t fit', 'The thief can change the text, but can\'t sign again, because the private key is missing.', 'close', 'Good'] }
    ] },
    { tab: 'Who are you?', set: { k1: { vis: 1, tag: 'key with the thief' }, spy: { x: 0, z: 0.6, tag: 'the thief in the middle', tint: 'red', tone: 'red' } }, start: ['The thief doesn\'t only listen', 'They sit on the line and pretend to be Ben.'], steps: [
      { t: 'Two secrets', p: 'Anna agrees on a key, but with the thief. The thief agrees on another one with Ben.', do: { k2: { vis: 1, tag: 'key with the thief' }, spy: { idle: 'glow' } } },
      { t: 'Nobody notices', p: 'The thief opens each box, reads it, and locks it again for the other side.', do: { box: { vis: 1, x: 0.2, z: 2, tag: 'open', tint: 'red', tone: 'red' } }, pop: ['red', 'Flow broken: a stranger in the middle', 'A key exchange alone doesn\'t say with whom. So the server also has to sign, and a certificate says whose key that is.', 'close', 'So that is it'] }
    ] }
  ] });

  // Diffie-Hellman with small numbers
  KTLAB.custom('key-mix', function (box) {
    var P = 23, G = 5, a = 6, b = 15, pw = function (g, e) { var r = 1; for (var i = 0; i < e; i++) r = r * g % P; return r; }, out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    var inp = function (name, v, f) { var t = el('b', { text: v, style: 'white-space:nowrap;min-width:1.6rem' }), i = el('input', { type: 'range', min: 2, max: 21, value: v, 'aria-label': name, oninput: function () { t.textContent = i.value; f(+i.value); draw(); } }); return el('label', { class: 'cn-lab' }, [el('span', { text: name + ' ' }), i, t]); };
    box.appendChild(inp('Anna\'s secret number', a, function (v) { a = v; })); box.appendChild(inp('Ben\'s secret number', b, function (v) { b = v; })); box.appendChild(out);
    function draw() { var A = pw(G, a), B = pw(G, b), S = pw(B, a), w = function (t, L) { return '<div class="cn-way"><b>' + t + '</b>' + L.map(function (x) { return '<div class="cn-chip2">' + x + '</div>'; }).join('') + '</div>'; };
      out.innerHTML = '<div class="cn-three">' + w('Anna', ['5 to the power of ' + a, 'divided by 23, rest ' + A, 'sends ' + A]) + w('On the line', ['5 and 23, known to all', A + ' from Anna', B + ' from Ben']) + w('Ben', ['5 to the power of ' + b, 'divided by 23, rest ' + B, 'sends ' + B]) + '</div><div class="cn-two">' + w('Anna mixes again', [B + ' to the power of ' + a, 'divided by 23, rest <b>' + S + '</b>']) + w('Ben mixes again', [A + ' to the power of ' + b, 'divided by 23, rest <b>' + pw(A, b) + '</b>']) + '</div><div class="cn-verdict ok"><b>The common secret is ' + S + '</b><span>It was never on the line. With such small numbers, a listener could try out all of them. Real ones have more than 70 digits.</span></div>'; }
    draw();
  });

  HARBOUR.steps('handshake-13', { tabs: [
    { tab: 'TLS 1.3', intro: 'TCP already stands. Now one round trip for TLS.', cols: ['Browser', 'Server'], steps: [
      ['Browser', 'Server', 'Client Hello: name, methods, my part of the key', 'Readable for everybody, for there is no key yet.'], ['Server', 'Browser', 'Server Hello: the method, my part of the key', 'Both can now work out the secret. From here on, everything is encrypted.'], ['Server', 'Browser', 'Certificate, signature, Finished', 'The signature covers the whole conversation. Only the owner of the private key can make it.'], ['Browser', 'Server', 'Finished, and right behind it GET /', 'The browser has checked the certificate. The request leaves after a single round trip.'], ['Server', 'Browser', 'The page, and a ticket for next time', 'With the ticket, the next visit is shorter. See the third tab.']] },
    { tab: 'TLS 1.2', intro: 'The older version, still allowed. Two round trips.', cols: ['Browser', 'Server'], steps: [
      ['Browser', 'Server', 'Client Hello: name, methods', 'Without a part of the key.'], ['Server', 'Browser', 'Server Hello, certificate, part of the key', 'Everybody on the way can read the certificate.'], ['Browser', 'Server', 'My part of the key, Finished', 'Only now do both have the secret.'], ['Server', 'Browser', 'Finished', 'The second round trip is over.'], ['Browser', 'Server', 'GET /', 'One round trip later than with 1.3.']] },
    { tab: 'Second visit', intro: 'The browser still has the ticket from last time.', cols: ['Browser', 'Server'], steps: [
      ['Browser', 'Server', 'Client Hello with the ticket', 'With 0-RTT, the first request may already travel along here.'], ['Server', 'Browser', 'Server Hello, Finished', 'No certificate and no signature: whoever can use the ticket was here before.'], ['Browser', 'Server', 'Finished, GET /', 'Less data, and less computing for both.']] },
    { tab: 'It fails', intro: 'The certificate is for another name.', cols: ['Browser', 'Server'], steps: [
      ['Browser', 'Server', 'Client Hello: www.birch.example', 'The name that the visitor typed.'], ['Server', 'Browser', 'Server Hello, certificate for shop.birch.example', 'The server has nothing better.'], ['Browser', 'Server', 'Alert: bad certificate', 'The names don\'t match. The browser ends the connection before it has sent anything secret.', 'bad']] }
  ] });

  // the browser goes through its list
  KTLAB.custom('cert-inspector', function (box) {
    var OK = ['shop.birch.example', '22 Dec 2026 to 22 Mar 2027', 'Open Gate R12, sent along', 'Open Gate Root X1, known', 'fits'], K = [
      ['All is well', OK, -1, 'Every point is fulfilled. The page opens.'], ['Wrong name', ['birch.example only', OK[1], OK[2], OK[3], 'fits'], 0, 'Request a certificate with all the names that visitors use.'], ['Expired', [OK[0], '20 Sep to 18 Dec 2026', OK[2], OK[3], 'fits'], 1, 'The renewal has failed, or the server hasn\'t loaded the new file.'], ['Gap in the chain', [OK[0], OK[1], 'Open Gate R12, not sent', 'can\'t be reached', 'can\'t be checked'], 2, 'Give the server the file with the whole chain.'], ['Self-signed', [OK[0], OK[1], 'signed by itself', 'unknown', 'fits, but by whom?'], 3, 'Good enough for a test at your own desk. For visitors, get one from an authority.'], ['Changed', [OK[0], OK[1], OK[2], OK[3], 'doesn\'t fit the content'], 4, 'Somebody has changed the certificate. Even a single letter is enough.']
    ], Q = ['Does the name fit?', 'Is it valid today?', 'Is the intermediate one there?', 'Do I know the root?', 'Does the signature fit?'], out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    box.appendChild(seg(K.map(function (k) { return k[0]; }), function (i) { var k = K[i], bad = k[2]; out.innerHTML = '<p>Address: <b>https://shop.birch.example</b>, today is 11 January 2027</p><div class="cn-steps">' + Q.map(function (q, j) { var no = j === bad; return '<div class="cn-step' + (bad >= 0 && j > bad ? ' off' : '') + '"><b>' + (no ? '✕' : bad >= 0 && j > bad ? '?' : '✓') + '</b><div><span><b>' + q + '</b> ' + k[1][j] + '</span></div></div>'; }).join('') + '</div><div class="cn-verdict ' + (bad < 0 ? 'ok' : 'bad') + '"><b>' + (bad < 0 ? 'Connected' : 'Warning') + '</b><span>' + k[3] + '</span></div>'; })); box.appendChild(out);
  });

  HARBOUR.steps('acme-steps', { tabs: [
    { tab: 'A file, http-01', intro: 'certbot runs on the web server and wants a certificate for shop.birch.example.', cols: ['certbot', 'Authority', 'Web server'], steps: [
      ['certbot', 'Authority', 'I would like one for shop.birch.example', 'Over HTTPS, signed with the key of its account.'], ['Authority', 'certbot', 'Prove it: put the word k7Qx... on the website', 'A random word, new every time.'], ['certbot', 'Web server', 'Puts the file into /.well-known/acme-challenge/', 'In the folder that the web server hands out.'], ['Authority', 'Web server', 'GET http://shop.birch.example/.well-known/...', 'The authority looks up the name in DNS and comes over port 80, from several places in the world.'], ['Web server', 'Authority', 'k7Qx...', 'Right: whoever wants the certificate controls this name.'], ['certbot', 'Authority', 'Here is my public key, please sign', 'The private key stays on the server.'], ['Authority', 'certbot', 'The certificate, with the chain', 'All of that took a few seconds.']] },
    { tab: 'A record, dns-01', intro: 'For a star, or for a server that can\'t be reached from outside.', cols: ['certbot', 'Authority', 'Name server'], steps: [
      ['certbot', 'Authority', 'I would like one for *.birch.example', 'The star stands for all names below the domain.'], ['Authority', 'certbot', 'Prove it: enter the word in DNS', 'Only whoever manages the zone can do that.'], ['certbot', 'Name server', '_acme-challenge TXT "k7Qx..."', 'Over the interface of the DNS provider. The access data for it lies on the server, so give it only the rights it needs.'], ['Authority', 'Name server', '_acme-challenge.birch.example TXT?', 'The authority asks the name servers of the zone directly.'], ['Name server', 'Authority', '"k7Qx..."', 'No port had to be opened.'], ['Authority', 'certbot', 'The certificate', 'Valid for every name such as shop, www and mail.']] },
    { tab: 'It fails', intro: 'Three months later. In the meantime, somebody has closed port 80 "for safety".', cols: ['certbot', 'Authority', 'Web server'], steps: [
      ['certbot', 'Authority', 'Please renew shop.birch.example', 'At night, nobody is watching.'], ['Authority', 'Web server', 'GET http://shop.birch.example/...', 'Port 80 is closed.', 'bad'], ['Authority', 'certbot', 'Timeout during connect', 'certbot tries again tomorrow, and writes it into a log file.', 'bad'], ['certbot', 'Web server', 'The old certificate remains', 'In 30 days, it expires. Whoever watches the date has enough time.', 'bad']] }
  ] });

  KTLAB.custom('cert-life', function (box) {
    var K = [['2015', 1185, 'Up to 39 months. Once every three years, somebody looked for the instructions.'], ['2020', 398, 'About 13 months. Still a date in the calendar.'], ['Today', 200, 'Since 15 March 2026.'], ['March 2027', 100, 'From 15 March 2027.'], ['March 2029', 47, 'From 15 March 2029. The proof of control then only counts for 10 days.']], n = 5, cur = 2, out = el('div', { class: 'cn-air', 'aria-live': 'polite' }), num = el('b', { text: n, style: 'white-space:nowrap;min-width:1.6rem' });
    var r = el('input', { type: 'range', min: 1, max: 60, value: n, 'aria-label': 'Number of websites', oninput: function () { n = +r.value; num.textContent = n; draw(); } });
    function draw() { var k = K[cur], per = Math.ceil(365 / (k[1] * 2 / 3)), all = k[1] > 365 ? Math.max(1, Math.round(n * 365 / k[1])) : per * n, h = all * 0.5; out.innerHTML = '<div class="cn-vals"><div><b>' + k[1] + ' days</b><span>longest lifetime</span></div><div><b>' + all + '</b><span>renewals a year</span></div><div><b>' + (h < 1 ? '30 min' : Math.round(h) + ' h') + '</b><span>by hand, half an hour each</span></div></div><div class="cn-verdict ' + (all > 12 ? 'bad' : 'ok') + '"><b>' + (all > 12 ? 'Not by hand' : 'Still possible by hand') + '</b><span>' + k[2] + (all > 12 ? ' Sooner or later, one is forgotten.' : ' But one is easily forgotten.') + '</span></div>'; }
    box.appendChild(el('label', { class: 'cn-lab' }, [el('span', { text: 'Websites', style: 'white-space:nowrap;flex:none' }), r, num])); var s = KTLAB.seg(K.map(function (k) { return k[0]; }), function (i) { cur = i; draw(); }); s.set(2); box.appendChild(s); box.appendChild(out); draw();
  });

  var gate = R.at('t_gate', 0, 0.6, 'mustard', 'the entrance', ['TLS on the server', 'Here the cards are checked.'], { s: 1 });
  KT3D.lab('mtls-3d', { set: 'layout', view: V, actors: Object.assign({
    a: R.at('t_laptop', -4, 0.6, 'teal', 'Anna', ['The client', 'It wants to get to the customer data.'], { s: 1.1 }), gate: gate, srv: R.at('t_server', 4, 0.6, 'persimmon', 'api.birch.example', ['The interface', 'Behind it are the customer data.'], { s: 1 }),
    sc: R.at('t_card', 1.6, 2.4, 'persimmon', 'card of the server', ['The certificate of the server', 'Signed by a public authority.'], { s: 1.5 }), cc: R.at('t_card', -3.4, 2.6, 'teal', 'Anna\'s card', ['The certificate of the client', 'Signed by Birch\'s own authority.'], { s: 1.5, vis: 0 }), ca: R.at('t_office', -4.2, -0.6, 'moss', 'Birch authority', ['The own authority', 'It issues cards only to its own computers.'], { s: 0.6 })
  }, R.line({ a: [-4, 0.6], g: [0, 0.6], s: [4, 0.6] }, [['a', 'g', 'teal'], ['g', 's', 'persimmon']])), scenes: [
    { tab: 'The usual way', set: { ca: { vis: 0 } }, start: ['Only the server shows its card', 'As with every website.'], steps: [
      { t: 'The server identifies itself', p: 'Anna\'s browser checks name, date and chain.', do: { sc: { x: -1.6, idle: 'glow' } } },
      { t: 'Who is Anna?', p: 'The server doesn\'t know. It has to ask inside the tunnel, for example with a password.', do: { sc: { idle: '' }, a: { idle: 'bob', tag: 'somebody' } } }
    ] },
    { tab: 'Both cards', set: { cc: { vis: 1 } }, start: ['Anna has a card, too', 'Birch\'s own authority has signed it.'], steps: [
      { t: 'The server shows its card', p: 'And in the same step asks for Anna\'s.', do: { sc: { x: -1.6, idle: 'glow' } } },
      { t: 'Anna shows hers', p: 'With a signature: the private key for it lies on her laptop.', do: { sc: { idle: '' }, cc: { x: -0.4, z: 2.6, idle: 'glow' }, gate: { idle: 'glow' } } },
      { t: 'Come in', p: 'The server knows who is there, before the first request. No password was needed.', do: { cc: { x: 2.8, z: 2.6, idle: '' }, gate: { idle: '', tint: 'moss', tone: 'moss' }, srv: { idle: 'glow' } } }
    ] },
    { tab: 'No card', start: ['A stranger with a browser', 'They know the address, but nothing more.'], steps: [
      { t: 'Please show your card', p: 'The stranger has none.', do: { a: { tag: 'stranger', tint: 'dark' }, gate: { idle: 'shake' } }, pop: ['red', 'Flow broken: no certificate', 'The entrance stays closed. There isn\'t even a login page where somebody could try out passwords.', 'close', 'I see'] }
    ] },
    { tab: 'A foreign card', set: { cc: { vis: 1, tint: 'plum', tone: 'plum', tag: 'card from elsewhere' } }, start: ['A real card, but from another authority', 'It is valid, only not here.'], steps: [
      { t: 'The entrance looks at the issuer', p: 'It only accepts cards from Birch\'s authority.', do: { cc: { x: -0.6, idle: 'shake', tone: 'red' }, ca: { idle: 'glow' } }, pop: ['red', 'Flow broken: unknown issuer', 'That is why companies use their own authority for this. A public one would vouch for half the world.', 'close', 'I see'] }
    ] },
    { tab: 'A lost laptop', set: { cc: { vis: 1, tag: 'valid for 2 years' }, a: { tag: 'stolen laptop', tint: 'dark' } }, start: ['Anna\'s laptop is stolen', 'The card and the key are still on it.'], steps: [
      { t: 'The thief gets in', p: 'The card is still valid for two years.', do: { cc: { x: 2.8, idle: 'shake', tone: 'red' }, srv: { idle: 'shake' } }, pop: ['red', 'Flow broken: the card still counts', 'Withdraw it, with a list that every server has to look at. Or issue cards that only count for a day.', 'next', 'The better way?'] },
      { t: 'Short cards', p: 'Many companies let a program issue a new card every day, or even every hour. After a theft, it simply stops doing so.', do: { cc: { x: -3.4, idle: '', tag: 'valid for 1 day', tint: 'moss', tone: 'moss' }, srv: { idle: '' } } }
    ] }
  ] });

  KTLAB.custom('key-sizes', function (box) {
    var K = [['Before 2024', [['Part of the key, browser', 32], ['Part of the key, server', 32], ['Signature of the server', 71], ['Certificates, two of them', 2100]], 1, 'Everything small. The Client Hello fits into one packet.'], ['Today', [['Part of the key, browser', 1216], ['Part of the key, server', 1120], ['Signature of the server', 71], ['Certificates, two of them', 2100]], 2, 'The key exchange is protected with X25519MLKEM768. Signatures are still the old ones: nobody can forge them backwards in time.'], ['If signatures change too', [['Part of the key, browser', 1216], ['Part of the key, server', 1120], ['Signature of the server', 2420], ['Certificates, two of them', 15000]], 2, 'With ML-DSA-44 everywhere, about 15 kB for the certificates. More than fits into the first packets that a server may send. That is why other forms are being tried out.']], out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    box.appendChild(seg(K.map(function (k) { return k[0]; }), function (i) { var k = K[i], sum = k[1].reduce(function (s, x) { return s + x[1]; }, 0); out.innerHTML = k[1].map(function (x) { return '<div style="margin:.5rem 0"><div style="display:flex;justify-content:space-between;gap:1rem"><span>' + x[0] + '</span><b style="white-space:nowrap">' + x[1].toLocaleString('en-US') + ' B</b></div><div style="height:.7rem;border-radius:.35rem;background:#d8c7a6"><div style="height:100%;border-radius:.35rem;background:#2f7f79;width:' + Math.max(1, Math.sqrt(x[1] / 15000) * 100) + '%"></div></div></div>'; }).join('') + '<div class="cn-vals"><div><b>' + (sum / 1000).toFixed(1) + ' kB</b><span>together</span></div><div><b>' + k[2] + '</b><span>packet' + (k[2] > 1 ? 's' : '') + ' for the Client Hello</span></div></div><p class="hb-note">' + k[3] + ' The bars are drawn on a scale that makes small values easier to see.</p>'; })); box.appendChild(out);
  });

  KTINFO.sheet('tls-triage', { title: 'What does the message mean?', sub: 'Read it word for word, then go to the right place.', c: 'plum', blocks: [
    { path: [
      ['Does TCP reach port 443?', '`nc -vz NAME 443`', 'Firewall, or nginx isn\'t running', 'persimmon'], ['What does the client complain about?', '`curl -v https://NAME/`', 'The last line before the end names it', 'mustard'], ['What comes over the line?', '`openssl s_client -connect NAME:443`', 'Names, dates, chain of the real certificate', 'teal'], ['Has the server loaded the file?', '`nginx -t`, then reload', 'The disk and the line show different dates', 'lake'], ['Only on this computer?', '`date`, and the trusted roots', 'Wrong clock, or a company authority', 'plum']
    ] },
    { title: 'Messages', head: ['You read', 'Think of'], table: [['certificate has expired', 'Renewal failed, or no reload'], ['certificate is not yet valid', 'The clock is wrong, or loaded too early'], ['no alternative certificate subject name', 'The name is missing in the certificate'], ['unable to get local issuer certificate', 'The intermediate one is missing, or a company root'], ['self-signed certificate', 'A test certificate was forgotten'], ['alert protocol version', 'One side is too old'], ['key values mismatch', 'Key and certificate don\'t belong together'], ['wrong version number', 'The port speaks plain HTTP']] },
    { note: '`curl -k` helps when looking. It is never the repair.' }
  ] });
})();
