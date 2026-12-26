/* Chapter 26, Capstone projects: a tour of the five jobs in 3D, the plan of the small office, lines that can be cut, a shop whose parts can fail, four rings of defence, and the loop of the tool. */
(function () {
  'use strict';
  var R = window.RAILWAY, V = { dist: 12.4, pitch: 0.56, y: 0.95, z: 0.85 }, C = { teal: '#2f7f79', red: '#b5482f', mustard: '#c2932f', plum: '#75507b', moss: '#6f8a45', lake: '#3f7396', grey: '#a8977a', rose: '#a8566b', persimmon: '#b5613a' };
  var air = function () { return el('div', { class: 'cn-air', 'aria-live': 'polite' }); };
  var opts = function (L, f, on) { var b = el('div', { class: 'cn-opts' }); function go(i) { [].forEach.call(b.children, function (x, k) { x.setAttribute('aria-pressed', k === i); }); f(i); } L.forEach(function (t, i) { b.appendChild(el('button', { type: 'button', class: 'cn-opt', text: t, 'aria-pressed': i === (on || 0), onclick: function () { go(i); } })); }); b.go = go; return b; };
  var title = function (t) { return el('p', { style: 'margin:.9rem 0 .3rem', html: '<b>' + t + '</b>' }); };
  var slide = function (box, label, min, max, step, val, show, f) { var o = el('b', { text: show(val) }), i = el('input', { type: 'range', min: min, max: max, step: step, value: val, 'aria-label': label, style: 'width:100%;accent-color:' + C.persimmon }); i.addEventListener('input', function () { o.textContent = show(+i.value); f(+i.value); }); box.appendChild(el('label', { style: 'display:block;margin:.7rem 0' }, [el('span', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:.2rem 1rem' }, [el('span', { text: label }), o]), i])); return i; };
  var vals = function (L) { return '<div class="cn-vals" style="margin-top:.8rem">' + L.map(function (x) { return '<div><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('') + '</div>'; };
  var svg = function (w, h, label, body, max) { return '<svg viewBox="-4 0 ' + (w + 8) + ' ' + h + '" role="img" aria-label="' + label + '" style="width:100%;max-width:' + (max || '36rem') + ';display:block;margin:.5rem auto">' + body + '</svg>'; };
  var chip = function (x, y, w, h, t, c, on, small) { return '<rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="9" fill="' + (on ? c : '#ead9b5') + '" stroke="' + c + '" stroke-width="2"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="' + (small || 14) + '" font-weight="700" fill="' + (on ? '#fff7e6' : '#6b5438') + '">' + t + '</text>'; };
  var code = function (L) { return '<div class="cn-code" style="margin-top:.6rem">' + L.map(function (l) { return '<div>' + l + '</div>'; }).join('') + '</div>'; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var pre = function (s) { return '<pre class="cn-code" style="margin:.4rem 0 0;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(s) + '</pre>'; };
  var row = function (kids, gap) { return el('div', { style: 'display:flex;flex-wrap:wrap;gap:' + (gap || '8px') + ';margin:.6rem 0' }, kids); };
  var btn = function (t, f) { return el('button', { type: 'button', class: 'btn', text: t, onclick: function () { f(); } }); };
  var verdict = function (kind, b, t) { return '<p class="cn-verdict ' + kind + '" style="margin-top:.8rem"><b>' + b + '</b> ' + t + '</p>'; };


  /* ---------------------------------------------------------------- five jobs */
  KT3D.lab('capstone-tour-3d', { set: 'layout', view: V, actors: Object.assign({
    off: R.at('t_office', -3.8, 0.2, 'persimmon', 'office', ['Job 1: the small office', 'Two networks, one line to the outside.'], { s: 0.9 }), work: R.at('t_cottage', 0, -0.6, 'moss', 'workshop', ['Job 2: three sites', 'Office, workshop and harbour become one network.'], { s: 0.9, vis: 0 }), port: R.at('t_ship', 3.7, 0.1, 'lake', 'harbour', ['The harbour', 'It has a radio link and an internet line.'], { s: 0.9, vis: 0 }),
    shop: R.at('t_server', 3.4, 2.4, 'teal', 'shop', ['Job 3: the shop', 'Two servers, two providers.'], { s: 0.9, vis: 0 }), gate: R.at('t_gate', 0.2, 1.5, 'red', 'gate', ['Job 4: lock it down', 'Everything that isn\'t permitted is forbidden.'], { s: 0.9, vis: 0 }), box: R.at('t_crate', -2.6, 2.9, 'grey', 'unknown box', ['Nobody knows it', 'It stands behind the cupboard and listens.'], { s: 0.9, vis: 0 }), book: R.at('t_book', -0.6, 3.0, 'mustard', 'plan.yml', ['Job 5: your own tool', 'The plan says how it should be.'], { s: 1, vis: 0 }), w: R.at('t_wagon', -3.0, 1.5, 'persimmon', 'packet', ['A packet', 'It wants to get from Anna to somebody else.'], { vis: 0, s: 0.8 })
  }, R.line({ p1: [-3.2, 1.5], p2: [0.2, 1.5], p3: [3.0, 1.5] }, [['p1', 'p2', 'moss'], ['p2', 'p3', 'grey']])), scenes: [
    { tab: '1. Office', set: { track_p1_p2: { vis: 0 }, track_p2_p3: { vis: 0 } }, start: ['An empty office', 'Boxes on the floor, a plan on the wall.'], steps: [
      { t: 'Cables and VLANs', p: 'One switch, two networks: office and guests.', do: { off: { idle: 'glow' } } },
      { t: 'Out into the world', p: 'The router gives out addresses and translates them. The first page opens.', do: { track_p1_p2: { vis: 1 }, w: { vis: 1, x: -0.4 }, off: { idle: '' } } }
    ] },
    { tab: '2. Three sites', set: { work: { vis: 1 }, port: { vis: 1 }, w: { vis: 1 } }, start: ['Three sites', 'With lines of their own between them.'], steps: [
      { t: 'OSPF finds the way', p: 'From the office through the workshop to the harbour.', do: { w: { x: 2.6 } } },
      { t: 'The fibre breaks', p: 'An excavator, Tuesday, 10 o\'clock.', do: { w: { x: -0.6, idle: 'shake', tone: 'red' }, track_p2_p3: { tint: 'red' } }, pop: ['red', 'Flow broken: no way', 'The harbour is cut off.', 'next', 'Take the tunnel'] },
      { t: 'The tunnel takes over', p: 'Encrypted, over the internet, without anybody doing anything.', do: { track_p2_p3: { tint: 'teal' }, w: { x: 2.6, idle: '', tone: 'teal', tag: 'in the tunnel' } } }
    ] },
    { tab: '3. The shop', set: { shop: { vis: 1 }, w: { vis: 1, tag: 'customer' } }, start: ['The shop goes online', 'A name, a certificate, two of everything.'], steps: [
      { t: 'A customer comes', p: 'The name leads to the front door, the padlock is right.', do: { w: { x: 2.4 }, shop: { idle: 'glow' } } },
      { t: 'One server fails', p: 'The front door sends the visitors to the other one. Nobody notices.', do: { shop: { idle: '', tint: 'mustard', tag: 'shop, 1 of 2 runs' } } }
    ] },
    { tab: '4. Lock it down', set: { gate: { vis: 1 }, shop: { vis: 1, tag: 'accounts' }, box: { vis: 1 } }, start: ['Who may go where?', 'And who is that behind the cupboard?'], steps: [
      { t: 'The box tries it', p: 'It has found a free network socket.', do: { w: { vis: 1, x: -0.7, tint: 'grey', tag: 'from the box' }, box: { idle: 'shake' } }, pop: ['red', 'Flow broken, on purpose', 'The rule says: not from here. This time that is good news.', 'next', 'Find the box'] },
      { t: 'Found and switched off', p: 'MAC address, switch, port. Then shutdown, and new passwords.', do: { w: { vis: 0 }, box: { idle: '', tint: 'red', tag: 'quarantine' } } }
    ] },
    { tab: '5. Your tool', set: { work: { vis: 1 }, port: { vis: 1 }, book: { vis: 1 }, w: { vis: 1, tint: 'mustard', tag: 'nettool.py' } }, start: ['Everything stands', 'And you want to know every morning whether it still does.'], steps: [
      { t: 'Check', p: 'The tool goes from device to device and compares with the plan.', do: { w: { x: 2.6 }, book: { idle: 'glow' } } },
      { t: 'A difference', p: 'It reports it and shows the commands that would help.', do: { port: { tint: 'red', tag: 'harbour: VLAN 10?' } } },
      { t: 'Repaired', p: 'You have read them and said yes. Afterwards it checks once more.', do: { port: { tint: 'moss', tag: 'harbour: as planned' }, w: { x: -2.6 }, book: { idle: '' } } }
    ] }
  ] });

  /* ---------------------------------------------------------------- the plan of the office */
  KTINFO.sheet('new-office-plan', { title: 'Birch & Co., the new office', sub: 'The plan on the wall. Site number 20.', c: 'persimmon', blocks: [
    { title: 'Networks', head: ['VLAN', 'Network', 'Gateway'], table: [['10 OFFICE', '`10.20.10.0/24`', '`10.20.10.1`'], ['50 GUESTS', '`10.20.50.0/24`', '`10.20.50.1`']] },
    { note: 'In both networks, DHCP gives out the addresses from .100 on.' },
    { title: 'Ports of sw1', head: ['Port', 'Device', 'Kind', 'VLAN'], table: [['g0/1', 'Anna', 'access', '10'], ['g0/2', 'Ben', 'access', '10'], ['g0/3', 'Printer', 'access', '10'], ['g0/4', 'Access point', 'trunk', 'all'], ['g0/5 to g0/7', 'reserve', '', ''], ['g0/8', 'r1, port g0/0', 'trunk', 'all']] },
    { title: 'Fixed addresses', head: ['Device', 'Address'], table: [['r1, office', '`10.20.10.1`'], ['sw1, administration', '`10.20.10.2`'], ['Printer', '`10.20.10.30`'], ['r1, provider side', '`203.0.113.2/30`, the other end `.1`'], ['DNS server of the provider', '`192.0.2.53`']] },
    { title: 'Finished when', path: [['Anna', 'opens a page over the cable', 'http://www.example/', 'teal'], ['Cleo', 'does the same over Wi-Fi', 'Network Birch', 'lake'], ['A guest', 'gets out, but not to the printer', 'Network Birch-Guests', 'mustard'], ['You', 'have saved everything and handed over the plan', '`write`', 'persimmon']] }
  ] });

  /* ---------------------------------------------------------------- lines that can be cut */
  KTLAB.custom('sites-map', function (box) {
    var L = [{ id: 'f', n: 'Fibre, office to workshop', c: 1 }, { id: 'r', n: 'Radio, workshop to harbour', c: 1 }, { id: 't', n: 'Tunnel over the internet', c: 100 }], cut = {}, out = air();
    var P = { o: [80, 74], w: [250, 218], h: [420, 74] }, E = { f: ['o', 'w'], r: ['w', 'h'], t: ['o', 'h'] }, N = { o: 'Office', w: 'Workshop', h: 'Harbour' };
    function best(a, b) { var B = null; (function go(x, seen, c, via) { if (x === b) { if (!B || c < B.c) B = { c: c, via: via.slice() }; return; } L.forEach(function (l) { if (cut[l.id]) return; var e = E[l.id], y = e[0] === x ? e[1] : e[1] === x ? e[0] : null; if (!y || seen.indexOf(y) >= 0) return; go(y, seen.concat(y), c + l.c, via.concat(l.id)); }); })(a, [a], 0, []); return B; }
    function draw() {
      var b = best('o', 'h'), s = L.map(function (l) { var p = P[E[l.id][0]], q = P[E[l.id][1]], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, on = b && b.via.indexOf(l.id) >= 0, c = cut[l.id] ? C.red : on ? C.teal : C.grey; return '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + c + '" stroke-width="' + (on ? 8 : 4) + '"' + (cut[l.id] || l.id === 't' ? ' stroke-dasharray="10 8"' : '') + '/>' + chip(mx, my, 84, 26, cut[l.id] ? 'cut' : 'cost ' + l.c, c, on || cut[l.id]); }).join('');
      s += Object.keys(P).map(function (k) { return chip(P[k][0], P[k][1], 104, 40, N[k], C.persimmon, true, 15); }).join('');
      var pairs = [['o', 'w'], ['o', 'h'], ['w', 'h']].map(function (x) { var y = best(x[0], x[1]); return [y ? String(y.c) : 'none', N[x[0]] + ' to ' + N[x[1]].toLowerCase()]; });
      out.innerHTML = svg(500, 256, 'Three sites and their lines', s) + vals(pairs) + (b ? verdict(b.via[0] === 't' ? 'mid' : 'good', b.via[0] === 't' ? 'Over the tunnel.' : 'Over the workshop.', b.via[0] === 't' ? 'More expensive, but it works. OSPF has found this way by itself.' : 'Cost 2 is less than 100. The tunnel waits.') : verdict('bad', 'Cut off.', 'With two lines gone, one site is always alone. For that, you would need a third way.'));
    }
    box.appendChild(row(L.map(function (l) { var b = el('button', { type: 'button', class: 'cn-opt', 'aria-pressed': false, text: 'Cut: ' + l.n, onclick: function () { cut[l.id] = !cut[l.id]; b.setAttribute('aria-pressed', !!cut[l.id]); draw(); } }); return b; }))); box.appendChild(out); draw();
  });

  /* ---------------------------------------------------------------- the parts of the shop */
  KTLAB.custom('shop-parts', function (box) {
    var V2 = [[['Provider A'], ['Front door'], ['App 1'], ['DNS server 1']], [['Provider A', 'Provider B'], ['Front door 1', 'Front door 2'], ['App 1', 'App 2'], ['DNS server 1', 'DNS server 2']]], G = ['The way', 'The front door', 'The shop', 'The name'], v = 0, off = {}, out = air();
    function draw() {
      out.textContent = ''; var all = true; V2[v].forEach(function (g, i) {
        var live = g.filter(function (x) { return !off[x]; }).length; if (!live) all = false;
        out.appendChild(el('div', { style: 'padding:.6rem .7rem;margin:.5rem 0;border-radius:14px;background:#e6d2a8;border-left:7px solid ' + (live ? C.moss : C.red) }, [el('b', { text: G[i] + (live ? '' : ': nobody left') }), row(g.map(function (x) { return el('button', { type: 'button', class: 'cn-opt', 'aria-pressed': !!off[x], text: x + (off[x] ? ' (failed)' : ''), onclick: function () { off[x] = !off[x]; draw(); } }); }))]));
      });
      var n = Object.keys(off).filter(function (k) { return off[k]; }).length; out.appendChild(el('div', { html: all ? verdict('good', 'The shop is open.', n ? 'Something has failed, and no customer notices.' : 'Now tap on a part.') : verdict('bad', 'The shop is closed.', v ? 'Both parts of one group are gone. That is rare, unless they share something: a power socket, a building, a mistake in the settings.' : 'This part existed only once. That is what is called a single point of failure.') }));
    }
    box.appendChild(opts(['Simple version', 'Finished version'], function (i) { v = i; off = {}; draw(); })); box.appendChild(out); draw();
  });

  /* ---------------------------------------------------------------- four rings */
  KTLAB.custom('four-rings', function (box) {
    var A = [
      ['A visitor with a cable', 0, 'Ring 1 stops it: the socket asks who you are (802.1X). No answer, so only the guests\' network.'], ['Somebody in the guests\' Wi-Fi', 1, 'Ring 2 stops it: a network of its own, and a rule at the router. From there, no way leads to the accounts.'],
      ['A camera that was taken over', 2, 'It is already inside, in its own zone. Ring 3 stops it: cameras may only answer, never begin.'], ['Ben\'s laptop, with malware', 3, 'It may even open the web page of the accounts. Now ring 4 has to hold: SSH only from Anna, with a key, and a log that somebody reads.']
    ], G = [['1 Socket', C.moss], ['2 Zone', C.lake], ['3 Rule', C.mustard], ['4 Login', C.persimmon]], out = air();
    function draw(i) {
      var a = A[i], R4 = [120, 95, 70, 45], s = R4.map(function (r, k) { return '<circle cx="150" cy="132" r="' + r + '" fill="' + (k % 2 ? '#e3cd9f' : '#ead9b5') + '" stroke="' + (k === a[1] ? C.red : G[k][1]) + '" stroke-width="' + (k === a[1] ? 9 : 4) + '"/>'; }).join('') + '<text x="150" y="137" text-anchor="middle" font-size="14" font-weight="700" fill="#5b442c">Accounts</text>';
      s += G.map(function (g, k) { return chip(370, 45 + k * 58, 130, 36, g[0], k === a[1] ? C.red : g[1], k === a[1], 15) + (k === a[1] ? '' : ''); }).join('') + '<line x1="' + (150 + R4[a[1]] + 5) + '" y1="' + (45 + a[1] * 58) + '" x2="300" y2="' + (45 + a[1] * 58) + '" stroke="' + C.red + '" stroke-width="4" stroke-dasharray="7 6"/>';
      out.innerHTML = svg(450, 264, 'Four rings around the accounts, ring ' + (a[1] + 1) + ' stops the attack', s) + verdict('good', 'Ring ' + (a[1] + 1) + '.', a[2]);
    }
    box.appendChild(opts(A.map(function (a) { return a[0]; }), draw)); box.appendChild(out); draw(0);
  });

  /* ---------------------------------------------------------------- plan, check, repair */
  KTLAB.custom('tool-loop', function (box) {
    var PL = [['Gi0/2', 'Lena', 10], ['Gi0/3', 'Till 1', 40], ['Gi0/4', 'Printer', 10]], real, out = el('div', {}), say = air(), VL = [10, 40, 1];
    function reset() { real = PL.map(function (p) { return p.slice(); }); }
    function diff() { return PL.map(function (p, i) { var r = real[i], L = []; if (r[2] !== p[2]) L.push(p[0] + ': VLAN is ' + r[2] + ', should be ' + p[2]); return L; }).reduce(function (a, b) { return a.concat(b); }, []); }
    function term(cmd, L) { say.innerHTML = code(['<b>$ python3 nettool.py ' + cmd + '</b>'].concat(L.map(esc))); }
    function draw() {
      out.innerHTML = '<div style="overflow-x:auto"><table class="cn-table" style="width:100%"><thead><tr><th>Port</th><th>Plan</th><th>Switch</th></tr></thead><tbody></tbody></table></div>'; var tb = out.querySelector('tbody');
      PL.forEach(function (p, i) { tb.appendChild(el('tr', {}, [el('td', { text: p[0] + ', ' + p[1] }), el('td', { text: 'VLAN ' + p[2] }), el('td', {}, [el('button', { type: 'button', class: 'cn-opt', 'aria-label': 'Change the VLAN of ' + p[0], text: 'VLAN ' + real[i][2], style: real[i][2] === p[2] ? '' : 'border-color:' + C.red + ';color:' + C.red, onclick: function () { real[i][2] = VL[(VL.indexOf(real[i][2]) + 1) % 3]; draw(); say.innerHTML = '<p>Somebody has changed ' + p[0] + ' at the switch. Now run <code>check</code>.</p>'; } })])])); });
    }
    reset(); real[1][2] = 10; draw(); say.innerHTML = '<p>Tap on a VLAN in the column "Switch" to change it. Then let the tool look.</p>';
    box.appendChild(out); box.appendChild(row([
      btn('check', function () { var d = diff(); term('check', d.length ? d.concat(d.length + ' difference(s)') : ['sw1: as planned', '0 difference(s)']); }),
      btn('fix', function () { var L = []; PL.forEach(function (p, i) { if (real[i][2] !== p[2]) L.push('> interface ' + p[0], '> switchport access vlan ' + p[2]); }); term('fix', L.length ? L.concat('Nothing was sent.') : ['Nothing to do']); }),
      btn('fix --go', function () { var n = diff().length; reset(); draw(); term('fix --go', n ? ['repaired: ' + n, 'checked again: 0 difference(s)'] : ['Nothing to do']); })
    ])); box.appendChild(say);
  });
})();
