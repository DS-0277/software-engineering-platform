/*
 * Computer Fundamentals course, chapter 15 widgets (Internet basics, kept light).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function svgOpen(w, h, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + label + '">';
  }
  function row() { return el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }); }
  function t(x, y, text, style, anchor) { return '<text x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' style="' + (style || 'font:600 11.5px var(--sans);fill:#3b2a1a') + '">' + esc(String(text)) + '</text>'; }
  function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + fill + '"' + (extra || '') + '/>'; }
  function pre(text) { return '<pre style="margin:6px 0 0;background:#3a2c20;color:#f1dfc0;border-radius:10px;padding:10px 12px;font:12px/1.5 var(--mono);white-space:pre-wrap">' + esc(text) + '</pre>'; }
  function panel(title, body, col) { return '<div style="flex:1;min-width:240px;background:#fbf0dc;border:1.5px solid #dfc39a;border-top:4px solid ' + col + ';border-radius:12px;padding:8px 10px"><b style="font:700 12.5px var(--sans);color:#3b2a1a">' + esc(title) + '</b>' + body + '</div>'; }
  var INK = '#3b2a1a', SOFT = '#7c5a33', WH = 'font:700 11.5px var(--sans);fill:#fbf0dc';

  /* -------------------------------------------------- 15.1 a packet's journey, in 3D */
  reg('internet-path-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 14, lookY: 0.6, height: 340, rotX: 0.5, rotY: -0.3, hint: 'Drag to turn. Send packets, or cut the undersea cable.' });
    var ctr = row(), stats = el('div'), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    var N = { home: [-7, 0, 1.5], isp: [-4, 0, 1.5], ixp: [-1, 0, 0], sea1: [3, 0, 2], sea2: [3, 0, -2], isp2: [6, 0, 0], server: [8.5, 0, 0] };
    var NAMES = { home: ['Your home', C.rose], isp: ['Your ISP', C.persimmon], ixp: ['Exchange point', C.plum], sea1: ['Undersea cable A', C.lake], sea2: ['Undersea cable B', C.sky], isp2: ['Far ISP', C.mustard], server: ['Server', C.teal] };
    var cut = false, sent = 0, busy = false, lines = {};
    if (S) {
      Object.keys(N).forEach(function (k) {
        var p = N[k], b = k.indexOf('sea') === 0 ? CFV.cyl(S, 0.45, 0.5, NAMES[k][1]) : S.box(1.3, 0.8, 1.3, NAMES[k][1]);
        b.position.set(p[0], 0.4, p[2]);
        S.label(NAMES[k][0], [p[0], 1.25, p[2]], 'cf-lab');
      });
      var floor = S.box(18, 0.1, 6.5, C.oak); floor.position.set(0.7, -0.05, 0);
      [['home', 'isp'], ['isp', 'ixp'], ['ixp', 'sea1'], ['ixp', 'sea2'], ['sea1', 'isp2'], ['sea2', 'isp2'], ['isp2', 'server']].forEach(function (e) {
        lines[e.join('-')] = S.line([[N[e[0]][0], 0.3, N[e[0]][2]], [N[e[1]][0], 0.3, N[e[1]][2]]], C.walnut);
      });
    }
    function route() { return ['home', 'isp', 'ixp', cut ? 'sea2' : (sent % 2 ? 'sea2' : 'sea1'), 'isp2', 'server']; }
    function go() {
      if (busy || !S) { sent += 6; paint(); return; }
      busy = true;
      var balls = [];
      for (var i = 0; i < 6; i++) {
        (function (i) {
          var r = route(); sent++;
          var b = S.sphere(0.22, [C.persimmon, C.teal, C.mustard, C.plum, C.rose, C.lake][i]);
          b.position.set(N.home[0], 0.9, N.home[2]); balls.push(b);
          var p = Promise.resolve();
          p = new Promise(function (res) { setTimeout(res, i * 180); });
          r.slice(1).forEach(function (k) { p = p.then(function () { return S.moveTo(b, N[k][0], 0.9, N[k][2], 380); }); });
          p.then(function () { S.root.remove(b); if (i === 5) { busy = false; } paint(); });
        })(i);
      }
      paint();
    }
    ctr.appendChild(btn('Send a photo (6 packets)', go, true));
    var cb = btn('Cut undersea cable A', function () { cut = !cut; if (lines['ixp-sea1']) CFV.fade(lines['ixp-sea1'], cut ? 0.12 : 1); if (lines['sea1-isp2']) CFV.fade(lines['sea1-isp2'], cut ? 0.12 : 1); paint(); });
    ctr.appendChild(cb);
    function paint() {
      cb.textContent = cut ? 'Repair undersea cable A' : 'Cut undersea cable A';
      cb.classList.toggle('primary', cut);
      SD.stats(stats, [['Packets sent', sent], ['Cable A', cut ? 'cut' : 'working', cut ? 'bad' : 'ok'], ['Delivered', cut ? 'yes, via cable B' : 'yes', 'ok']]);
      CFV.card(out, { title: 'A packet\'s journey', color: '#d9703c', html: '<small>' + (cut ? 'With cable A cut, routers simply send every packet the other way. Nobody has to tell the sender: that is packet switching.' : 'Packets of the same photo can take different routes and still arrive. The routers choose the next hop for each one.') + '</small>', rows: [['Route', route().map(function (k) { return NAMES[k][0]; }).join(' → ')]] });
    }
    paint();
  });

  /* -------------------------------------------------- 15.1 split into packets and put back together */
  reg('packet-split', function (host) {
    var msg = 'Hello from the other side of the world!', size = 8, phase = 0, lostSeq = -1, order = [];
    var inp = el('input', { type: 'text', value: msg, 'aria-label': 'Message', style: 'flex:1;min-width:220px;font:14px var(--mono);padding:8px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' });
    var r1 = row(), ctr = row(), pic = el('div'), note = el('div', { class: 'ww-panel' });
    r1.appendChild(inp); host.appendChild(r1);
    SD.slider(host, { label: 'Bytes per packet', min: 4, max: 16, value: size }, function (v) { size = v; phase = 0; paint(); });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(note);
    inp.addEventListener('input', function () { msg = inp.value.slice(0, 80); phase = 0; paint(); });
    function packets() { var p = []; for (var i = 0; i < msg.length; i += size) p.push(msg.slice(i, i + size)); return p; }
    ctr.appendChild(btn('1. Split', function () { phase = 0; paint(); }));
    ctr.appendChild(btn('2. Send over the internet', function () {
      var n = packets().length, rng = DK.rng(msg.length * 7 + size);
      order = []; for (var i = 0; i < n; i++) order.push(i);
      for (var j = n - 1; j > 0; j--) { var k = Math.floor(rng.next() * (j + 1)); var tmp = order[j]; order[j] = order[k]; order[k] = tmp; }
      lostSeq = n > 2 ? order[Math.floor(rng.next() * n)] : -1; phase = 1; paint();
    }, true));
    ctr.appendChild(btn('3. Ask again and reassemble', function () { if (phase >= 1) { phase = 2; paint(); } }));
    var COLS = ['#d9703c', '#3f9a8f', '#d9a53b', '#8a5a9a', '#4f86b8', '#c96f8a', '#6f8f3e'];
    function chip(x, y, i, data, ghost) {
      return '<g opacity="' + (ghost ? 0.35 : 1) + '">' + rect(x, y, 70, 38, COLS[i % COLS.length]) + t(x + 6, y + 14, '#' + i, 'font:700 10.5px var(--mono);fill:#fbf0dc') + t(x + 6, y + 30, data.length > 8 ? data.slice(0, 7) + '…' : data, 'font:600 10.5px var(--mono);fill:#fbf0dc') + '</g>';
    }
    function paint() {
      var P = packets(), per = 8, rows = Math.ceil(P.length / per);
      var s = svgOpen(640, 70 + rows * 48 * 2, 'Packets');
      s += t(10, 20, phase === 0 ? 'Split into ' + P.length + ' packets, each labelled with its number' : phase === 1 ? 'Arrival order at the other end' + (lostSeq >= 0 ? ' (packet #' + lostSeq + ' was lost)' : '') : 'Reassembled in order', 'font:700 12px var(--sans);fill:' + INK);
      var list = phase === 1 ? order : P.map(function (x, i) { return i; });
      list.forEach(function (i, k) { s += chip(10 + (k % per) * 78, 30 + Math.floor(k / per) * 48, i, P[i], phase === 1 && i === lostSeq); });
      var y2 = 40 + rows * 48;
      s += t(10, y2 + 4, 'Message at the other end', 'font:700 11.5px var(--sans);fill:' + SOFT);
      var shown = phase === 0 ? '' : phase === 1 ? P.map(function (x, i) { return i === lostSeq ? '▢'.repeat(x.length) : x; }).join('') : P.join('');
      s += rect(10, y2 + 12, 620, 32, phase === 2 ? '#cfe3d6' : '#efe0c6') + t(18, y2 + 33, shown || '(nothing yet)', 'font:600 12.5px var(--mono);fill:' + INK);
      pic.innerHTML = s + '</svg>';
      note.textContent = ['Every packet carries its sequence number, so the receiver can rebuild the message whatever order the packets arrive in.', 'Packets took different routes, so they arrived shuffled' + (lostSeq >= 0 ? ', and one never arrived. The receiver notices the gap in the numbers.' : '.'), 'The receiver asked for the missing packet again, then put everything in order. TCP does exactly this (Lesson 3).'][phase];
    }
    paint();
  });

  /* -------------------------------------------------- 15.2 a DNS lookup, step by step */
  reg('dns-lookup', function (host) {
    var name = 'www.example.com', step = 0, cachedAt = null, now = 0, ttl = 300;
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    var SV = [['Your laptop', '#c96f8a'], ['Resolver (1.1.1.1)', '#d9703c'], ['Root server', '#8a5a9a'], ['.com servers', '#4f86b8'], ['example.com NS', '#3f9a8f']];
    var STEPS = [
      [0, 1, 'Where is www.example.com?', 'Your laptop asks the resolver.'],
      [1, 2, 'Who handles .com?', 'The resolver starts at the root.'],
      [2, 1, 'Ask the .com servers', 'The root only knows who runs each top-level domain.'],
      [1, 3, 'Who handles example.com?', ''],
      [3, 1, 'Ask ns1.example.com', 'The .com servers point to example.com\'s own server.'],
      [1, 4, 'Address of www?', ''],
      [4, 1, '93.184.216.34 (TTL 300 s)', 'The authoritative answer, with a time to live.'],
      [1, 0, '93.184.216.34', 'The resolver caches it and answers. Four servers, about 80 ms.']
    ];
    var cached = false;
    ctr.appendChild(btn('Next step', function () { if (!cached && step < STEPS.length) { step++; if (step === STEPS.length) cachedAt = now; } paint(); }, true));
    ctr.appendChild(btn('Look it up again', function () { if (cachedAt !== null && now - cachedAt < ttl) { cached = true; } else { cached = false; step = 0; cachedAt = null; } paint(); }));
    ctr.appendChild(btn('Wait 5 minutes', function () { now += 300; cached = false; paint(); }));
    ctr.appendChild(btn('Reset', function () { step = 0; cachedAt = null; now = 0; cached = false; paint(); }));
    function paint() {
      var s = svgOpen(640, 120 + STEPS.length * 22, 'DNS lookup');
      SV.forEach(function (v, i) { var x = 12 + i * 126; s += rect(x, 10, 116, 34, v[1]) + t(x + 58, 31, v[0], 'font:700 10.5px var(--sans);fill:#fbf0dc', 'middle'); s += '<line x1="' + (x + 58) + '" y1="44" x2="' + (x + 58) + '" y2="' + (60 + STEPS.length * 22) + '" stroke="#b08a5a" stroke-dasharray="3 4"/>'; });
      if (cached) {
        s += '<line x1="70" y1="70" x2="190" y2="70" stroke="#d9703c" stroke-width="2.5"/><line x1="190" y1="90" x2="70" y2="90" stroke="#3f9a8f" stroke-width="2.5"/>';
        s += t(130, 64, 'www.example.com?', 'font:600 10.5px var(--mono);fill:' + INK, 'middle') + t(130, 104, 'from cache: 93.184.216.34', 'font:700 10.5px var(--mono);fill:#3f9a8f', 'middle');
      } else STEPS.forEach(function (st, i) {
        if (i >= step) return;
        var y = 64 + i * 22, x1 = 70 + st[0] * 126, x2 = 70 + st[1] * 126, col = x2 > x1 ? '#d9703c' : '#3f9a8f';
        s += '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + col + '" stroke-width="2.2" opacity="' + (i === step - 1 ? 1 : 0.6) + '"/><path d="M' + x2 + ' ' + y + ' l' + (x2 > x1 ? -8 : 8) + ' -4 v8z" fill="' + col + '"/>';
        s += t((x1 + x2) / 2, y - 4, st[2], 'font:600 10px var(--mono);fill:' + INK, 'middle');
      });
      pic.innerHTML = s + '</svg>';
      var age = cachedAt === null ? null : now - cachedAt;
      SD.stats(stats, [['Servers asked', cached ? 0 : Math.ceil(Math.min(step, 7) / 2)], ['Time', cached ? '≈ 1 ms' : step === STEPS.length ? '≈ 80 ms' : '…'], ['Cached answer', age === null ? 'none' : age < ttl ? 'fresh (' + (ttl - age) + ' s left)' : 'expired', age !== null && age < ttl ? 'ok' : 'warn']]);
      note.textContent = cached ? 'Answered from the resolver\'s cache: no servers asked at all. This is what happens for almost every lookup.' : step === 0 ? (cachedAt === null && now > 0 ? 'The cached answer expired, so the full lookup runs again.' : 'Press Next step to follow a lookup with nothing cached.') : (STEPS[step - 1][3] || 'Following the referral.');
    }
    paint();
  });

  /* -------------------------------------------------- 15.2 NAT in the home router */
  reg('nat-sim', function (host) {
    var DEV = [['Laptop', '192.168.1.23', '#4f86b8'], ['Phone', '192.168.1.31', '#c96f8a'], ['TV', '192.168.1.40', '#3f9a8f']];
    var SITES = ['news.example', 'video.example', 'shop.example'];
    var table = [], nextPort = 40001, last = null;
    var ctr = row(), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(note);
    DEV.forEach(function (d, i) { ctr.appendChild(btn(d[0] + ' → ' + SITES[i], function () { var p = 50000 + Math.floor(Math.random() * 9000); table.push({ dev: i, inPort: p, outPort: nextPort++, site: SITES[i] }); last = table[table.length - 1]; paint(); })); });
    ctr.appendChild(btn('Stranger tries to connect in', function () { last = 'stranger'; paint(); }));
    ctr.appendChild(btn('Reset', function () { table = []; nextPort = 40001; last = null; paint(); }));
    function paint() {
      var s = svgOpen(640, 210, 'NAT diagram');
      DEV.forEach(function (d, i) { var y = 20 + i * 60; s += rect(14, y, 150, 44, d[2]) + t(89, y + 18, d[0], WH, 'middle') + t(89, y + 34, d[1], 'font:600 10.5px var(--mono);fill:#fbf0dc', 'middle'); s += '<line x1="164" y1="' + (y + 22) + '" x2="250" y2="100" stroke="#b08a5a" stroke-width="2"/>'; });
      s += rect(250, 70, 150, 60, '#6b4a33') + t(325, 94, 'Router (NAT)', WH, 'middle') + t(325, 112, 'public 81.2.69.160', 'font:600 10.5px var(--mono);fill:#fbf0dc', 'middle');
      s += '<line x1="400" y1="100" x2="470" y2="100" stroke="#b08a5a" stroke-width="2"/>' + rect(470, 76, 156, 48, '#8a5a9a') + t(548, 105, 'The internet', WH, 'middle');
      if (last && last !== 'stranger') {
        var y = 20 + last.dev * 60 + 22;
        s += '<line x1="164" y1="' + y + '" x2="250" y2="100" stroke="#d9703c" stroke-width="3.5"/><line x1="400" y1="100" x2="470" y2="100" stroke="#d9703c" stroke-width="3.5"/>';
        s += t(325, 150, DEV[last.dev][1] + ':' + last.inPort + '  →  81.2.69.160:' + last.outPort, 'font:700 10.5px var(--mono);fill:#d9703c', 'middle');
      }
      if (last === 'stranger') s += '<line x1="470" y1="112" x2="400" y2="112" stroke="#c0583a" stroke-width="3" stroke-dasharray="5 4"/>' + t(325, 150, 'Unknown connection: no table entry, dropped', 'font:700 11px var(--sans);fill:#c0583a', 'middle');
      s += t(250, 180, 'NAT table: ' + (table.length ? table.length + ' entr' + (table.length > 1 ? 'ies' : 'y') : 'empty'), 'font:700 11px var(--sans);fill:' + SOFT);
      pic.innerHTML = s + '</svg>';
      var rows = table.slice(-4).map(function (e) { return 'outside port ' + e.outPort + '  ⇄  ' + DEV[e.dev][0] + ' ' + DEV[e.dev][1] + ':' + e.inPort + '   (' + e.site + ')'; }).join('\n');
      note.innerHTML = (last === 'stranger' ? '<b>Blocked.</b> Nothing inside asked for this connection, so the router has no idea where it should go. This is why home devices are not reachable from outside unless you set up port forwarding.' : 'Every device inside shares one public address. The router remembers which outside port belongs to which device, so replies find their way back.') + (rows ? pre(rows) : '');
    }
    paint();
  });

  /* -------------------------------------------------- 15.3 layers as envelopes, in 3D */
  reg('layers-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 8, lookY: 0.7, height: 320, rotX: 0.45, rotY: -0.55, hint: 'Drag to turn. Wrap the message layer by layer.' });
    var ctr = row(), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(out);
    var L = [
      ['HTTP request', C.mustard, 'Application', 'GET /teas HTTP/1.1  Host: shop.example', 'What the program wants to say.'],
      ['TCP segment', C.teal, 'Transport', 'from port 51544 to port 443, seq 1001, ack 3001', 'Which program, and the numbering that makes delivery reliable.'],
      ['IP packet', C.lake, 'Internet', 'from 81.2.69.160 to 93.184.216.34, TTL 64', 'Which computer, so routers can forward it.'],
      ['Wi-Fi frame', C.plum, 'Link', 'from laptop radio to router radio, checksum', 'Just the next physical hop: rewritten at every router.']
    ];
    var level = 0, boxes = [];
    if (S) L.forEach(function (l, i) {
      var w = 1.6 + i * 1.05, b = S.box(w, 0.7 + i * 0.35, w * 0.7, l[1]); b.position.set(0, 0.35 + i * 0.175, 0); boxes.push(b);
    });
    function paint() {
      boxes.forEach(function (b, i) { b.visible = i <= level; CFV.fade(b, i === 0 ? 1 : i === level ? 0.3 : i < level ? 0.5 : 0); });
      bb.forEach(function (b, i) { b.classList.toggle('primary', i === level); });
      var lines = L.slice(0, level + 1).reverse().map(function (l, k) { return '  '.repeat(k) + '[' + l[0] + ' header: ' + l[3] + ']'; }).join('\n');
      CFV.card(out, { title: L[level][2] + ' layer: ' + L[level][0], color: CFV.hex(L[level][1]), html: '<small>' + esc(L[level][4]) + '</small>' + pre(lines + '\n' + '  '.repeat(level + 1) + '…the page request itself…'), rows: [['Layers wrapped', level + 1 + ' of 4']] });
    }
    var bb = L.map(function (l, i) { var b = btn((i + 1) + '. ' + l[0], function () { level = i; paint(); }); ctr.appendChild(b); return b; });
    paint();
  });

  /* -------------------------------------------------- 15.3 bandwidth vs latency */
  reg('latency-bandwidth', function (host) {
    var mbps = 100, km = 1000;
    var sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    SD.slider(sl, { label: 'Bandwidth (Mbit/s)', min: 5, max: 1000, step: 5, value: mbps }, function (v) { mbps = v; paint(); });
    SD.slider(sl, { label: 'Distance to the server (km)', min: 50, max: 17000, step: 50, value: km, fmt: function (v) { return v.toLocaleString() + ' km'; } }, function (v) { km = v; paint(); });
    var JOBS = [['Web page (20 small files, ~12 round trips)', 2000, 12, '#4f86b8'], ['Online game move (1 round trip)', 1, 1, '#3f9a8f'], ['1 GB game download (3 round trips)', 1000000, 3, '#d9703c']];
    function paint() {
      var rtt = Math.max(2, km * 2 / 200 * 1.3);
      var s = svgOpen(640, 40 + JOBS.length * 50, 'Time split');
      var res = JOBS.map(function (j) { var tr = j[1] * 8000 / (mbps * 1e6) * 1000; return [j, j[2] * rtt, tr]; });
      res.forEach(function (r, i) {
        var y = 16 + i * 50, tot = r[1] + r[2], fr = r[1] / tot, W = 400;
        s += t(10, y + 12, r[0][0], 'font:700 11px var(--sans);fill:' + INK);
        s += rect(10, y + 18, Math.max(3, W * fr), 18, '#8a5a9a') + rect(10 + W * fr, y + 18, Math.max(3, W * (1 - fr)), 18, r[0][3]);
        s += t(420, y + 32, tot < 1000 ? Math.round(tot) + ' ms' : (tot / 1000).toFixed(1) + ' s', 'font:700 11.5px var(--mono);fill:' + INK);
        s += t(500, y + 32, Math.round(fr * 100) + '% waiting on latency', 'font:600 10.5px var(--sans);fill:#8a5a9a');
      });
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Round trip (rough)', Math.round(rtt) + ' ms', rtt > 150 ? 'warn' : 'ok'], ['Bandwidth', mbps + ' Mbit/s ≈ ' + (mbps / 8).toFixed(1) + ' MB/s']]);
      note.innerHTML = '<span style="color:#8a5a9a;font-weight:700">Purple</span> is time spent waiting for round trips (latency); the coloured part is time moving data (bandwidth). Small things like pages and game moves are mostly latency, so a server far away feels slow however fast your line is. Big downloads are mostly bandwidth.';
    }
    paint();
  });

  /* -------------------------------------------------- 15.4 an HTTP request explorer */
  reg('http-explorer', function (host) {
    var REQ = [
      ['Open a page', 'GET /teas HTTP/1.1\nHost: shop.example\nAccept: text/html', 'HTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nCache-Control: max-age=60\n\n<!DOCTYPE html><html>…tea list…</html>', 200],
      ['Mistyped address', 'GET /tease HTTP/1.1\nHost: shop.example', 'HTTP/1.1 404 Not Found\nContent-Type: text/html\n\n<h1>Sorry, no such page</h1>', 404],
      ['Old address', 'GET /shop.php HTTP/1.1\nHost: shop.example', 'HTTP/1.1 301 Moved Permanently\nLocation: https://shop.example/teas', 301],
      ['Log in (wrong password)', 'POST /login HTTP/1.1\nHost: shop.example\nContent-Type: application/x-www-form-urlencoded\n\nuser=ana&password=••••••', 'HTTP/1.1 401 Unauthorized\nContent-Type: application/json\n\n{"error":"Wrong name or password"}', 401],
      ['Place an order', 'POST /orders HTTP/1.1\nHost: shop.example\nCookie: session=8f3a91c2\nContent-Type: application/json\n\n{"item":"green-tea","qty":2}', 'HTTP/1.1 201 Created\nLocation: /orders/5521\nContent-Type: application/json\n\n{"id":5521,"total":"£9.80"}', 201],
      ['Server overloaded', 'GET /teas HTTP/1.1\nHost: shop.example', 'HTTP/1.1 503 Service Unavailable\nRetry-After: 30', 503]
    ];
    var pick = 0, box = el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }), out = el('div');
    var ctr = row(); host.appendChild(ctr); host.appendChild(box); host.appendChild(out);
    var bs = REQ.map(function (r, i) { var b = btn(r[0], function () { pick = i; paint(); }); ctr.appendChild(b); return b; });
    function fam(c) { return c < 300 ? ['Success', '#3f9a8f'] : c < 400 ? ['Redirect', '#4f86b8'] : c < 500 ? ['Client error: check what you sent', '#d9a53b'] : ['Server error: not your fault', '#c0583a']; }
    function paint() {
      var r = REQ[pick], f = fam(r[3]);
      bs.forEach(function (b, i) { b.classList.toggle('primary', i === pick); });
      box.innerHTML = panel('Request (browser → server)', pre(r[1]), '#d9703c') + panel('Response (server → browser)', pre(r[2]), f[1]);
      CFV.card(out, { title: r[3] + ' · ' + f[0], color: f[1], rows: [['Method', r[1].split(' ')[0]], ['Family', String(r[3])[0] + 'xx']] });
    }
    paint();
  });

  /* -------------------------------------------------- 15.4 what HTTPS hides, and certificate checks */
  reg('https-view', function (host) {
    var mode = 1, cert = 0, out = el('div'), out2 = el('div'), ctr = row();
    var CERTS = [
      ['Valid', 'shop.example', 'Let\'s Encrypt', 'in 62 days', true, 'Padlock shown. Connection encrypted to shop.example.'],
      ['Expired', 'shop.example', 'Let\'s Encrypt', '3 days ago', false, 'Full-page warning: "Your connection is not private". The owner forgot to renew.'],
      ['Wrong name', 'other-site.example', 'Let\'s Encrypt', 'in 40 days', false, 'Warning: the certificate is for a different site. Could be an attacker in the middle.'],
      ['Unknown signer', 'shop.example', 'Self-signed', 'in 300 days', false, 'Warning: no trusted authority vouches for it.']
    ];
    var cb = CERTS.map(function (c, i) { var b = btn('Certificate: ' + c[0], function () { cert = i; paint(); }); ctr.appendChild(b); return b; });
    SD.tabs(host, ['Plain HTTP on café Wi-Fi', 'HTTPS on café Wi-Fi'], function (i) { mode = i; paint(); }, 1);
    host.appendChild(out); host.appendChild(ctr); host.appendChild(out2);
    function paint() {
      var seen = mode === 0 ? 'POST http://shop.example/login\nCookie: session=8f3a91c2\n\nuser=ana&password=tea4ever' : 'TLS connection to shop.example (port 443)\n\n17 03 03 01 2a 9f 4c e1 0b 77 d3 5a c8 22 ...\n(encrypted: no path, no cookie, no password)';
      out.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + panel('What you send', pre('POST /login\nCookie: session=8f3a91c2\n\nuser=ana&password=tea4ever'), '#4f86b8') + panel('What a snooper on the Wi-Fi sees', pre(seen), mode === 0 ? '#c0583a' : '#3f9a8f') + '</div>';
      var c = CERTS[cert];
      cb.forEach(function (b, i) { b.classList.toggle('primary', i === cert); });
      if (mode === 0) { out2.innerHTML = '<div class="ww-panel">Plain HTTP has no certificate at all, so there is nothing to check. Browsers mark such pages "Not secure".</div>'; return; }
      var ok = '<span style="color:#3f9a8f;font-weight:700">✓</span> ', no = '<span style="color:#c0583a;font-weight:700">✗</span> ';
      CFV.card(out2, { title: c[4] ? '🔒 Connection is secure' : '⚠ Warning page', color: c[4] ? '#3f9a8f' : '#c0583a', html: '<small>' + esc(c[5]) + '</small>', rows: [['Issued to', (c[1] === 'shop.example' ? ok : no) + esc(c[1])], ['Signed by', (c[2] !== 'Self-signed' ? ok : no) + esc(c[2])], ['Expires', (c[3].indexOf('ago') < 0 ? ok : no) + esc(c[3])]] });
    }
  });

  /* -------------------------------------------------- 15.5 Wi-Fi around a house */
  reg('wifi-house', function (host) {
    var band = 1, pos = 0, mesh = false;
    var ROOMS = [['Hall', 0, 0], ['Lounge', 1, 0], ['Kitchen', 2, 0], ['Bedroom 1', 0, 1], ['Bedroom 2', 1, 1], ['Bathroom', 2, 1], ['Attic office', 1, 2]];
    var POS = [['Hall cupboard (floor 0)', 0, 0, 3], ['Lounge shelf (floor 0)', 1, 0, 0], ['Landing (floor 1)', 1, 1, 0]];
    var BANDS = [['2.4 GHz', 120, 1.0], ['5 GHz', 600, 1.7], ['6 GHz', 1200, 2.5]];
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    var pb = POS.map(function (p, i) { var b = btn('Router: ' + p[0], function () { pos = i; paint(); }); ctr.appendChild(b); return b; });
    var mb = btn('Add mesh node in attic', function () { mesh = !mesh; paint(); }); ctr.appendChild(mb);
    SD.tabs(host, BANDS.map(function (b) { return b[0]; }), function (i) { band = i; paint(); }, 1);
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function speed(room, ap, extraWalls) {
      var d = Math.abs(room[1] - ap[0]) + Math.abs(room[2] - ap[1]) * 1.6 + extraWalls;
      var b = BANDS[band];
      return Math.max(0, Math.round(b[1] * Math.pow(0.5, d * b[2])));
    }
    function paint() {
      pb.forEach(function (b, i) { b.classList.toggle('primary', i === pos); });
      mb.classList.toggle('primary', mesh); mb.textContent = mesh ? 'Remove mesh node' : 'Add mesh node in attic';
      var P = POS[pos], s = svgOpen(640, 300, 'House floor plan'), sp = [];
      var floors = [[2, 'Floor 2'], [1, 'Floor 1'], [0, 'Floor 0']];
      floors.forEach(function (f) { s += t(12, 40 + (2 - f[0]) * 90 + 42, f[1], 'font:700 11px var(--sans);fill:' + SOFT); });
      ROOMS.forEach(function (r) {
        var v = speed(r, [P[1], P[2]], P[3] * 0.25);
        if (mesh) v = Math.max(v, speed(r, [1, 2], 0) * 0.8 | 0);
        sp.push(v);
        var x = 90 + r[1] * 180, y = 20 + (2 - r[2]) * 90, col = v >= 200 ? '#3f9a8f' : v >= 50 ? '#6f8f3e' : v >= 10 ? '#d9a53b' : '#c0583a';
        s += rect(x, y, 170, 80, col) + t(x + 85, y + 34, r[0], WH, 'middle') + t(x + 85, y + 56, v + ' Mbit/s', 'font:700 12px var(--mono);fill:#fbf0dc', 'middle');
      });
      var rx = 90 + P[1] * 180 + 150, ry = 20 + (2 - P[2]) * 90 + 14;
      s += '<circle cx="' + rx + '" cy="' + ry + '" r="9" fill="#fbf0dc" stroke="#3b2a1a" stroke-width="2.5"/>' + t(rx, ry + 4, 'R', 'font:800 10px var(--sans);fill:' + INK, 'middle');
      if (mesh) s += '<circle cx="' + (90 + 180 + 150) + '" cy="34" r="9" fill="#fbf0dc" stroke="#8a5a9a" stroke-width="2.5"/>' + t(420, 38, 'M', 'font:800 10px var(--sans);fill:#8a5a9a', 'middle');
      pic.innerHTML = s + '</svg>';
      var weak = sp.filter(function (v) { return v < 10; }).length;
      SD.stats(stats, [['Best room', Math.max.apply(null, sp) + ' Mbit/s'], ['Attic office', sp[6] + ' Mbit/s', sp[6] >= 50 ? 'ok' : sp[6] >= 10 ? 'warn' : 'bad'], ['Rooms under 10 Mbit/s', weak, weak ? 'warn' : 'ok']]);
      note.innerHTML = 'A rough model: every wall and especially every floor cuts the signal, and higher bands lose more. ' + (band === 0 ? '2.4 GHz reaches everywhere but is slow.' : band === 2 ? '6 GHz is very fast nearby but fades quickly.' : '5 GHz is the usual balance.') + ' Moving the router to the middle of the house and adding a mesh node usually beats paying for a faster line.';
    }
  });
})();
