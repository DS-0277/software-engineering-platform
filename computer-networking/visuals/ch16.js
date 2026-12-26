/* Chapter 16, DNS: the name tree, a lookup step by step, record types, reading dig, primary and secondary, the chain of trust, who sees your lookups, the check sheet. */
(function () {
  'use strict';
  var R = window.RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var seg = function (L, f) { var s = KTLAB.seg(L, f); s.set(0); f(0); return s; };
  var btn = function (t, f, c) { return el('button', { type: 'button', class: 'btn small' + (c ? ' ' + c : ''), text: t, onclick: f }); };

  // the tree lies on its side: the root on the left, the host on the right
  var post = function (x, z, tint, tag, info, more) { return R.at('t_cottage', x, z, tint, tag, info, Object.assign({ s: 0.85 }, more)); };
  KT3D.lab('name-tree-3d', { set: 'layout', view: V, actors: Object.assign({
    root: R.at('t_sigbox', -4.2, 1, 'plum', 'root  .', ['The root servers', 'They only know who is responsible for each TLD.'], { s: 0.9 }),
    ex: post(-1.4, 1, 'teal', '.example', ['The registry of .example', 'It knows the name servers of every domain below .example.']),
    com: post(-1.6, -0.6, 'grey', '.com', ['Another TLD', 'With its own registry and its own servers.'], { s: 0.7 }),
    birch: post(1.5, 1, 'persimmon', 'birch.example', ['The name server of Birch & Co.', 'It knows every name in the zone birch.example.']),
    oak: post(1.3, -0.6, 'moss', 'oak.example', ['Somebody else\'s domain', 'Birch can\'t change anything here.'], { s: 0.7 }),
    www: R.at('t_server', 4.3, 1, 'mustard', 'www', ['The web server', 'www.birch.example has the address 203.0.113.80.'], { s: 0.9 }),
    north: post(4.2, -0.5, 'lake', 'north', ['Dan\'s zone', 'north.birch.example has a name server of its own.'], { s: 0.7, vis: 0 }),
    res: R.at('t_office', -4.2, 3, 'rose', 'resolver', ['The resolver', 'It asks its way down the tree.'], { s: 0.7 }),
    ask: R.at('t_card', -3.2, 3.1, 'cream', 'www.birch.example?', null, { vis: 0, s: 1.4 })
  }, R.line({ r: [-4.2, 1], e: [-1.4, 1], c: [-1.6, -0.6], b: [1.5, 1], o: [1.3, -0.6], w: [4.3, 1], n: [4.2, -0.5] }, [['r', 'e', 'teal'], ['r', 'c', 'grey'], ['e', 'b', 'persimmon'], ['e', 'o', 'moss'], ['b', 'w', 'mustard'], ['b', 'n', 'lake']])), scenes: [
    { tab: 'Walk to a name', set: { track_b_n: { vis: 0 } }, start: ['www.birch.example', 'Read it from the right: root, example, birch, www. The resolver knows only the address of the root.'], steps: [
      { t: 'Ask the root', p: 'It doesn\'t know www.birch.example. But it knows who is responsible for .example.', do: { ask: { vis: 1, x: -3.4, z: 2.4 }, root: { idle: 'glow' } } },
      { t: 'Ask .example', p: 'It doesn\'t know the address either. But it knows the name server of birch.example, with its address.', do: { root: { idle: '' }, ex: { idle: 'glow' }, ask: { x: -1.2, z: 2.6, tag: '"ask 192.0.2.30"' } } },
      { t: 'Ask birch.example', p: 'This server is responsible itself. Its answer counts.', do: { ex: { idle: '' }, birch: { idle: 'glow' }, ask: { x: 1.6, z: 2.6, tag: '"ask 203.0.113.53"' } } },
      { t: 'Found', p: 'Three questions, three servers, and nobody had the whole list.', do: { birch: { idle: '' }, www: { idle: 'glow' }, ask: { x: 3.7, z: 2.6, tag: '203.0.113.80', tone: 'mustard', tint: 'mustard' } } }
    ] },
    { tab: 'Hand over a branch', set: { oak: { vis: 0 }, track_e_o: { vis: 0 }, com: { vis: 0 }, track_r_c: { vis: 0 }, res: { vis: 0 }, track_b_n: { vis: 0 } }, start: ['Dan wants to manage his own names', 'So far, everything below birch.example lies in one zone.'], steps: [
      { t: 'Dan sets up a server', p: 'It looks after north.birch.example. But nobody knows about it yet.', do: { north: { vis: 1, idle: 'bob' } } },
      { t: 'The zone above points to it', p: 'An NS record, and the address as glue. That is all a delegation is.', do: { north: { idle: '' }, track_b_n: { vis: 1 }, ask: { vis: 1, x: 2.7, z: 2.5, tag: 'north NS ns.north', tone: 'lake', tint: 'lake' }, birch: { idle: 'glow' } } },
      { t: 'From now on, Dan decides', p: 'Birch no longer knows the names below north. It only says who does.', do: { birch: { idle: '' }, north: { idle: 'glow' } } }
    ] },
    { tab: 'A server is missing', set: { track_b_n: { vis: 0 }, ask: { vis: 1 } }, start: ['Birch\'s only name server fails', 'The website itself runs without any problem.'], steps: [
      { t: 'Root and .example answer', p: 'Down to there, everything works.', do: { ask: { x: -1.2, z: 2.6 }, ex: { idle: 'glow' } } },
      { t: 'Then nothing', p: 'Nobody answers at 203.0.113.53.', do: { ex: { idle: '' }, birch: { idle: 'shake', tag: 'no answer', tone: 'red', tint: 'dark' }, ask: { x: 1.4, z: 2.6, tone: 'red' }, www: { tag: 'www, runs fine' } }, pop: ['red', 'Flow broken: no name server', 'The website runs, but nobody can find it any more. That is why every zone needs at least two name servers, in different places.', 'close', 'I see'] }
    ] }
  ] });

  HARBOUR.steps('lookup-steps', { tabs: [
    { tab: 'Empty memory', intro: 'Anna opens www.birch.example. Nobody has asked for it lately.', cols: ['Anna', 'Resolver', 'Name servers'], steps: [
      ['Anna', 'Resolver', 'www.birch.example? Please find it out', 'The only question that Anna\'s laptop asks. It is recursive.'], ['Resolver', 'Name servers', 'To the root: www.birch.example?', 'The resolver looks into its memory first: nothing there.'], ['Name servers', 'Resolver', 'Ask the server of .example', 'It may remember this for two days.'], ['Resolver', 'Name servers', 'To .example: www.birch.example?', 'The same question once more.'], ['Name servers', 'Resolver', 'Ask ns1.birch.example, 203.0.113.53', 'With the address as glue.'], ['Resolver', 'Name servers', 'To ns1.birch.example: www?', 'And once more.'], ['Name servers', 'Resolver', '203.0.113.80, TTL 3600', 'The flag aa is set: this comes from the source.'], ['Resolver', 'Anna', '203.0.113.80, TTL 3600', 'About 200 ms have passed. The resolver keeps everything it has learned.']] },
    { tab: 'Full memory', intro: 'Ten minutes later, Ben opens the same page.', cols: ['Ben', 'Resolver', 'Name servers'], steps: [
      ['Ben', 'Resolver', 'www.birch.example?', 'The same question as Anna\'s.'], ['Resolver', 'Ben', '203.0.113.80, TTL 3000', 'From the memory, in 2 ms. 600 of the 3600 seconds are over. The flag aa is missing now.']] },
    { tab: 'Half full', intro: 'Ben looks for mail.birch.example. The resolver already knows who is responsible for birch.example.', cols: ['Ben', 'Resolver', 'Name servers'], steps: [
      ['Ben', 'Resolver', 'mail.birch.example?', 'A new name, but a known zone.'], ['Resolver', 'Name servers', 'To ns1.birch.example: mail?', 'Straight to the right server. Root and .example aren\'t needed. That is the usual case.'], ['Name servers', 'Resolver', '203.0.113.25, TTL 3600', 'One question instead of three.'], ['Resolver', 'Ben', '203.0.113.25, TTL 3600', '']] },
    { tab: 'No such name', intro: 'Somebody mistypes the name.', cols: ['Ben', 'Resolver', 'Name servers'], steps: [
      ['Ben', 'Resolver', 'wwww.birch.example?', 'One w too many.'], ['Resolver', 'Name servers', 'To ns1.birch.example: wwww?', ''], ['Name servers', 'Resolver', 'NXDOMAIN, and the SOA record', 'The last number in the SOA record says how long the "no" counts: 300 seconds.', 'bad'], ['Resolver', 'Ben', 'NXDOMAIN', 'If the name is created now, Ben still gets the "no" for up to five minutes.', 'bad']] }
  ] });

  // a task, the record for it, and the trap
  KTLAB.custom('record-types', function (box) {
    var T = [
      ['Website', 'A and AAAA', ['www   A     203.0.113.80', 'www   AAAA  2001:db8:80::80'], 'One record for IPv4, one for IPv6. Two A records with the same name share the visitors roughly evenly.', 'An AAAA record for a server that isn\'t reachable over IPv6. Then many visitors wait before the fallback.'],
      ['Second name', 'CNAME', ['shop  CNAME  www', 'blog  CNAME  pages.provider.example.'], 'The address stands in only one place. If it changes, all the names follow.', 'Not possible at the top of the zone, and nothing else may stand next to it.'],
      ['Receive mail', 'MX', ['@     MX  10 mail', '@     MX  20 mail2'], 'The smaller number is tried first. mail2 is the reserve.', 'An MX must not point to an address or to a CNAME. It needs a name with an A or AAAA record.'],
      ['Send mail', 'TXT', ['@       TXT  "v=spf1 mx -all"', '_dmarc  TXT  "v=DMARC1; p=reject"'], 'Free text that machines read. SPF says who may send mail in your name.', 'Only one SPF record for each name. Two of them count as an error.'],
      ['Find a service', 'SRV', ['_submissions._tcp  SRV  0 1 465 mail'], 'Priority, weight, port, server. Used for mail programs, telephones and Windows domains.', 'Browsers don\'t look at SRV. For websites, there is the HTTPS record.'],
      ['Start faster', 'HTTPS', ['@     HTTPS  1 . alpn="h3,h2"'], 'The browser knows before the first packet that it can start with HTTP/3.', 'The number 0 means something different: "look at another name", as with a CNAME, but also allowed at the top.'],
      ['Address to name', 'PTR', ['80.113.0.203.in-addr.arpa.', '      PTR  www.birch.example.'], 'The address turned around, so that the tree works here too.', 'You can\'t enter it in your own zone. The owner of the address has to do it.'],
      ['Certificates', 'CAA', ['@     CAA  0 issue "opengate.example"'], 'Only this authority may issue certificates for the domain.', 'If you change the authority, change the record first. Otherwise, the next certificate is refused.']
    ], out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    box.appendChild(seg(T.map(function (t) { return t[0]; }), function (i) { var t = T[i]; out.innerHTML = '<h4>' + t[1] + '</h4><div class="cn-code">' + t[2].map(function (l) { return '<div>' + l + '</div>'; }).join('') + '</div><p>' + t[3] + '</p><p class="hb-note bad"><b>The trap:</b> ' + t[4] + '</p>'; })); box.appendChild(out);
  });

  // tap a line of dig's answer
  KTLAB.custom('dig-reader', function (box) {
    var L = [
      [';; ->>HEADER<<- status: NOERROR, id: 27391', 'The status', 'NOERROR: the question was answered. Always read this first. NXDOMAIN means that the name doesn\'t exist, SERVFAIL that the resolver couldn\'t find it out. The id ties the answer to the question.'],
      [';; flags: qr rd ra; ANSWER: 1', 'The flags', 'No aa: this answer comes from a memory, not from the source. ra: this server also asks others for you, so it is a resolver. ANSWER: 1 means one record. With 0 and NOERROR, the name exists, but not with this type.'],
      ['; EDNS: version: 0, flags:; udp: 1232', 'The extension', 'EDNS lets answers be larger than the old 512 bytes. 1232 is a size that gets through nearly everywhere without being cut into pieces.'],
      [';www.birch.example.  IN  A', 'The question', 'dig repeats what it has asked. Look closely: is it really the name you meant, and the right type?'],
      ['www.birch.example.  3412  IN  A  203.0.113.80', 'The answer', 'Name, TTL, class, type, value. 3412 isn\'t a round number: out of 3600 seconds, 188 are already over. So somebody asked for this name about three minutes ago.'],
      [';; Query time: 2 msec', 'The time', '2 ms: from the memory of a resolver nearby. A lookup all the way down the tree usually takes 50 to 300 ms.'],
      [';; SERVER: 198.51.100.53#53 (UDP)', 'Who answered', 'The address, the port and the transport. If a strange address stands here, your computer asks somebody you hadn\'t expected. 127.0.0.53 is the small helper on many Linux systems.']
    ], code = el('div', { class: 'cn-code cn-tap' }), out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    function pick(i) { [].forEach.call(code.children, function (b, k) { b.className = k === i ? 'on' : ''; b.setAttribute('aria-pressed', k === i); }); out.innerHTML = '<h4>' + L[i][1] + '</h4><p>' + L[i][2] + '</p>'; }
    L.forEach(function (l, i) { code.appendChild(el('button', { type: 'button', text: l[0], onclick: function () { pick(i); } })); }); box.appendChild(code); box.appendChild(out); pick(0);
  });

  // change the zone on the primary, with or without a new serial number
  KTLAB.custom('zone-copy', function (box) {
    var P = { n: 1, a: 80 }, S = { n: 1, a: 80 }, bump = true, run = true, log = [], out = el('div', { class: 'cn-air', 'aria-live': 'polite' }), num = function (n) { return '20270111' + (n < 10 ? '0' : '') + n; };
    var b1 = btn('Change www, load the zone', function () { P.a = P.a >= 89 ? 81 : P.a + 1; if (bump) P.n++; log = ['The primary loads the zone: www is now 203.0.113.' + P.a + ', serial number ' + num(P.n) + (bump ? '.' : ', <b>as before</b>.')]; ask('NOTIFY: there is something new.'); }, 'check');
    var b2 = btn('', function () { run = !run; if (run) { log = ['The secondary is running again.']; ask('It asks at once whether something is new.'); } else { log = ['The secondary is switched off. The primary goes on alone.']; draw(); } });
    var c = el('input', { type: 'checkbox', checked: 'checked', onchange: function () { bump = c.checked; } });
    function ask(why) { if (!run) log.push('The secondary is off and hears nothing.'); else { log.push(why); if (P.n > S.n) { log.push('The secondary compares: ' + num(P.n) + ' is more than ' + num(S.n) + '. It fetches the zone.'); S = { n: P.n, a: P.a }; } else log.push('The secondary compares: ' + num(P.n) + ' is not more than ' + num(S.n) + '. It fetches nothing.'); } draw(); }
    box.appendChild(el('label', { class: 'cn-lab' }, [c, el('span', { text: 'Raise the serial number' })])); box.appendChild(el('div', { class: 'kl-row' }, [b1, b2])); box.appendChild(out);
    function draw() { b2.textContent = run ? 'Switch the secondary off' : 'Switch the secondary on'; var same = P.a === S.a, card = function (t, z, on) { return '<div class="cn-way' + (on ? ' on' : '') + '"><b>' + t + '</b><div class="cn-chip2">serial ' + num(z.n) + '</div><div class="cn-chip2">www 203.0.113.' + z.a + '</div></div>'; };
      out.innerHTML = '<div class="cn-two">' + card('ns1, primary', P, 1) + card('ns2, secondary' + (run ? '' : ' (off)'), S, run) + '</div>' + (log.length ? '<div class="cn-steps">' + log.map(function (l, i) { return '<div class="cn-step"><b>' + (i + 1) + '</b><div><span>' + l + '</span></div></div>'; }).join('') + '</div>' : '') + '<div class="cn-verdict ' + (same ? 'ok' : 'bad') + '"><b>' + (same ? 'The same' : 'Different') + '</b><span>' + (same ? 'It doesn\'t matter which server a visitor asks.' : run ? 'Now it depends on chance: some visitors get the old address, some the new one.' : 'As long as it is off, nobody asks it. After switching it on, it catches up.') + '</span></div>'; }
    draw();
  });

  // seals from the root down
  var F = { root: ['plum', 'root'], ex: ['teal', '.example'], birch: ['persimmon', 'birch.example'] };
  KT3D.lab('trust-chain-3d', { set: 'layout', view: V, actors: Object.assign({
    root: R.at('t_sigbox', -4, 0.3, 'plum', 'root', ['The root', 'Every resolver has its public key built in.'], { s: 0.85 }), ex: post(-1.1, 0.3, 'teal', '.example', ['The TLD', 'Its key is vouched for by the root.']), birch: post(1.8, 0.3, 'persimmon', 'birch.example', ['The zone', 'Its key is vouched for by .example.']),
    k1: R.at('t_seal', -4, 2, 'plum', 'key, built in', ['The key of the root', 'The start of every check.'], { s: 1.3 }), k2: R.at('t_seal', -1.1, 2, 'teal', 'DS fits the key', ['DS and DNSKEY', 'The fingerprint in the zone above fits the key here.'], { s: 1.3, vis: 0 }), k3: R.at('t_seal', 1.8, 2, 'persimmon', 'DS fits the key', ['DS and DNSKEY', 'The fingerprint in .example fits the key of birch.example.'], { s: 1.3, vis: 0 }),
    ans: R.at('t_card', 4.1, 1.2, 'cream', 'www = 203.0.113.80', ['The answer', 'With a signature, RRSIG, by the key of birch.example.'], { s: 1.6, vis: 0 }), thief: R.at('t_cottage', 4.2, -0.5, 'dark', 'somebody on the way', null, { s: 0.7, vis: 0 })
  }, R.line({ r: [-4, 0.3], e: [-1.1, 0.3], b: [1.8, 0.3] }, [['r', 'e', 'teal'], ['e', 'b', 'persimmon']])), scenes: [
    { tab: 'All is well', start: ['The resolver has an answer', 'But is it genuine? It starts with the only key that it trusts from the beginning.'], steps: [
      { t: 'The root vouches for .example', p: 'The DS record in the root zone holds the fingerprint of the key of .example. It is signed by the root.', do: { root: { idle: 'glow' }, k2: { vis: 1, hop: 1 } } },
      { t: '.example vouches for birch', p: 'The same once more, one level lower.', do: { root: { idle: '' }, ex: { idle: 'glow' }, k3: { vis: 1, hop: 1 } } },
      { t: 'The answer is signed', p: 'The signature fits the key. No gap from the root to here: the resolver sets the flag ad.', do: { ex: { idle: '' }, ans: { vis: 1, idle: 'glow', tint: 'moss', tone: 'moss' } } }
    ] },
    { tab: 'A false answer', set: { k2: { vis: 1 }, k3: { vis: 1 }, thief: { vis: 1 } }, start: ['Somebody sends a false address', 'The keys of all levels are already checked.'], steps: [
      { t: 'It looks real', p: 'The address is wrong. But the thief doesn\'t have the private key, so the signature can\'t fit.', do: { ans: { vis: 1, tag: 'www = 192.0.2.66', tint: 'red', tone: 'red' }, thief: { idle: 'glow' } } },
      { t: 'Not passed on', p: 'The resolver throws the answer away.', do: { ans: { idle: 'shake' }, thief: { idle: '' } }, pop: ['red', 'Flow broken: SERVFAIL', 'Anna gets an error and not a false page. That is exactly how it should be.', 'close', 'Good'] }
    ] },
    { tab: 'Wrong fingerprint', set: { k2: { vis: 1 }, k3: { vis: 1 }, ans: { vis: 1 } }, start: ['Birch moves to a new provider', 'It makes a new key. Nobody thinks of the zone above.'], steps: [
      { t: 'A new key', p: 'The new provider signs everything afresh.', do: { birch: { tint: 'mustard', idle: 'bob' }, ans: { tint: 'mustard' } } },
      { t: 'The old fingerprint', p: 'In .example, the DS record of the old key still stands.', do: { birch: { idle: '' }, k3: { tag: 'DS of the old key', tone: 'red', tint: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: SERVFAIL', 'The address is right, but the chain has a gap. For everybody who checks, the domain has disappeared.', 'next', 'How do I do it right?'] },
      { t: 'The right order', p: 'Before the move, remove the DS and wait for its TTL. The zone then counts as unsigned and stays reachable. Afterwards, enter a new DS.', do: { k3: { tag: 'new DS', tone: 'mustard', tint: 'mustard', idle: '' } } }
    ] },
    { tab: 'Too late', set: { k2: { vis: 1 }, k3: { vis: 1 }, ans: { vis: 1, tag: 'valid until 9 Jan' } }, start: ['Every signature has a date', 'The server renews them by itself, usually days before.'], steps: [
      { t: 'The renewal stops', p: 'A full disk, a wrong right on a file: nobody notices anything, for the old signatures still count.', do: { birch: { idle: 'shake' } } },
      { t: '10 January', p: 'Now they have run out.', do: { birch: { idle: '' }, ans: { tone: 'red', tint: 'red', idle: 'shake', tag: 'expired' } }, pop: ['red', 'Flow broken: signature expired', 'From one minute to the next, the domain is gone for everybody who checks. So have the remaining time watched.', 'close', 'I see'] }
    ] }
  ] });

  // who learns what, with four kinds of DNS
  KTLAB.custom('who-sees', function (box) {
    var W = ['Owner of the Wi-Fi', 'Provider', 'Resolver'], K = [
      ['Normal DNS', [['the name you look up', 1], ['the address you visit', 1]], [['the name you look up', 1], ['the address you visit', 1]], [['the name you look up', 1], ['your address', 1]], 'An open postcard. Everybody on the way can read it, and change it.'],
      ['DoT', [['that you use encrypted DNS', 2], ['the address you visit', 1]], [['that you use encrypted DNS', 2], ['the address you visit', 1]], [['the name you look up', 1], ['your address', 1]], 'The question is hidden on the way. Port 853 shows that it is DNS, so it is easy to block.'],
      ['DoH', [['a connection to port 443', 2], ['the address you visit', 1]], [['a connection to port 443', 2], ['the address you visit', 1]], [['the name you look up', 1], ['your address', 1]], 'From outside, it looks like any website. The resolver still sees everything, so the choice of resolver counts.'],
      ['Oblivious DoH', [['a connection to the middleman', 2], ['the address you visit', 1]], [['a connection to the middleman', 2], ['the address you visit', 1]], [['the name you look up', 1], ['your address', 0]], 'The middleman knows who is asking, the resolver knows what is asked. Only if both worked together could they join the two.']
    ], out = el('div', { class: 'cn-air', 'aria-live': 'polite' });
    box.appendChild(seg(K.map(function (k) { return k[0]; }), function (i) { var k = K[i]; out.innerHTML = '<div class="cn-three">' + W.map(function (w, j) { return '<div class="cn-way"><b>' + w + '</b>' + k[j + 1].map(function (x) { return '<div class="cn-chip2" data-see="' + x[1] + '">' + ['doesn\'t see ', 'sees ', 'only sees '][x[1]] + x[0] + '</div>'; }).join('') + '</div>'; }).join('') + '</div><p class="hb-note">' + k[4] + '</p>'; })); box.appendChild(out);
  });

  KTINFO.sheet('dns-triage', { title: 'From the client to the source', sub: 'Stop at the first step where something is wrong.', c: 'teal', blocks: [
    { path: [
      ['What does the program get?', '`getent hosts NAME`', 'Different from dig: hosts file, or the memory of the system', 'persimmon'], ['What does the resolver say?', '`dig NAME`', 'Read the status first, then the TTL', 'mustard'], ['What does the source say?', '`dig @SERVER NAME`, each one', 'Different answers: serial number, transfer', 'teal'], ['Does the zone above point there?', '`dig NAME +trace`', 'Stops in the middle: wrong NS or old glue', 'lake'], ['Is it the signatures?', '`dig NAME +cd`', 'Works only with +cd: DNSSEC', 'plum']
    ] },
    { title: 'Signs', head: ['You see', 'Think of'], table: [['NXDOMAIN, although the name is in the zone', 'Not loaded, or a "no" in a memory'], ['name.birch.example.birch.example', 'The dot at the end is missing'], ['Sometimes old, sometimes new', 'One server lags behind'], ['SERVFAIL at every server', 'Syntax error, the zone was not loaded'], ['SERVFAIL only at some resolvers', 'DNSSEC'], ['Timeout', 'Wrong address, or a firewall without UDP and TCP 53'], ['REFUSED', 'The server isn\'t responsible for you or for the zone']] },
    { note: 'After the repair, think of the memories: `rndc flush` on your own resolver, or wait for the TTL.' }
  ] });
})();
