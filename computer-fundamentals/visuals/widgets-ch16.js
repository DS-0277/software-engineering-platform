/*
 * Computer Fundamentals course, chapter 16 widgets (Security fundamentals).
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
  function input(value, label, extra) { return el('input', { type: 'text', value: value, 'aria-label': label, style: 'flex:1;min-width:220px;font:14px var(--mono);padding:8px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' + (extra || '') }); }
  function toyHash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  var INK = '#3b2a1a', SOFT = '#7c5a33', OK = '#3f9a8f', BAD = '#c0583a';

  /* -------------------------------------------------- 16.1 defence in depth, in 3D */
  reg('defence-layers-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 13, lookY: 0.8, height: 340, rotX: 0.55, rotY: -0.35, hint: 'Drag to turn. Switch layers off and launch attacks.' });
    var ctr = row(), lay = row(), stats = el('div'), out = el('div');
    host.insertBefore(lay, host.firstChild); host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    var LAYERS = [
      { name: 'Firewall', col: C.persimmon, r: 4.6, stops: ['scan'] },
      { name: 'Updates', col: C.mustard, r: 3.7, stops: ['exploit'] },
      { name: 'MFA', col: C.teal, r: 2.8, stops: ['stolen'] },
      { name: 'Least privilege', col: C.plum, r: 1.9, stops: ['malware'] }
    ];
    var ATTACKS = [['Port scan', 'scan', C.rose], ['Old bug exploit', 'exploit', C.lake], ['Stolen password', 'stolen', C.sky], ['Malware download', 'malware', C.moss]];
    var on = [true, true, true, true], rings = [], log = [], busy = false, breaches = 0, blocked = 0;
    if (S) {
      var floor = S.box(11, 0.1, 11, C.oak); floor.position.set(0, -0.05, 0);
      var core = S.box(1, 1, 1, C.walnut); core.position.set(0, 0.5, 0);
      S.label('Your data', [0, 1.35, 0], 'cf-lab');
      LAYERS.forEach(function (L, i) {
        var T = S.THREE, m = new T.Mesh(new T.CylinderGeometry(L.r, L.r, 0.9 - i * 0.08, 40, 1, true), S.mat(L.col).clone());
        m.material.side = T.DoubleSide; m.material.transparent = true; m.material.opacity = 0.42; m.position.y = 0.45;
        S.root.add(m); rings.push(m);
        var la = -2.2 + i * 0.55; S.label(L.name, [Math.cos(la) * L.r, 1.15, Math.sin(la) * L.r], 'cf-lab');
      });
    }
    var lb = LAYERS.map(function (L, i) {
      var b = btn(L.name + ': on', function () { on[i] = !on[i]; if (rings[i]) { rings[i].visible = on[i]; } paint(); });
      lay.appendChild(b); return b;
    });
    function stopper(kind) { for (var i = 0; i < LAYERS.length; i++) if (on[i] && LAYERS[i].stops.indexOf(kind) >= 0) return i; return -1; }
    ATTACKS.forEach(function (a, k) {
      ctr.appendChild(btn(a[0], function () { launch(a, k); }, k === 0));
    });
    function launch(a, k) {
      var s = stopper(a[1]), ang = k * Math.PI / 2 + 0.6, R = 5.4;
      var msg = s >= 0 ? a[0] + ' stopped by ' + LAYERS[s].name : a[0] + ' reached your data!';
      if (s >= 0) blocked++; else breaches++;
      log.unshift(msg); log = log.slice(0, 4);
      if (!S || busy) { paint(); return; }
      busy = true;
      var b = S.sphere(0.26, a[2]), endR = s >= 0 ? LAYERS[s].r + 0.3 : 0.7;
      b.position.set(Math.cos(ang) * R, 0.6, Math.sin(ang) * R);
      S.moveTo(b, Math.cos(ang) * endR, 0.6, Math.sin(ang) * endR, 900).then(function () {
        if (s < 0) { core.material.color.setHex(C.rose); setTimeout(function () { core.material.color.setHex(C.walnut); }, 700); }
        return S.moveTo(b, Math.cos(ang) * endR, s >= 0 ? 0.1 : 1.4, Math.sin(ang) * endR, 300);
      }).then(function () { S.root.remove(b); busy = false; });
      paint();
    }
    function paint() {
      lb.forEach(function (b, i) { b.textContent = LAYERS[i].name + (on[i] ? ': on' : ': off'); b.classList.toggle('primary', on[i]); });
      var n = on.filter(Boolean).length;
      SD.stats(stats, [['Layers on', n + ' of 4', n === 4 ? 'ok' : n >= 2 ? 'warn' : 'bad'], ['Blocked', blocked, 'ok'], ['Breaches', breaches, breaches ? 'bad' : 'ok']]);
      CFV.card(out, { title: 'Defence in depth', color: '#8a5a9a', html: '<small>Each layer stops a different kind of attack. Turn one off and only that kind of attack gets through; the others are still stopped.</small>', rows: log.length ? log.map(function (l, i) { return [i === 0 ? 'Latest' : 'Earlier', esc(l)]; }) : [['Log', 'Launch an attack above.']] });
    }
    paint();
  });

  /* -------------------------------------------------- 16.1 risk = likelihood x impact */
  reg('risk-matrix', function (host) {
    var THREATS = [
      ['Phishing email steals a password', 4, 4], ['Laptop stolen from a car', 2, 4], ['Ransomware', 2, 5],
      ['Spilled coffee on laptop', 3, 2], ['Website defaced', 1, 2], ['Insider leaks customer list', 1, 5]
    ];
    var sel = 0, data = THREATS.map(function (x) { return [x[1], x[2]]; });
    var pick = row(), pic = el('div'), note = el('div', { class: 'ww-panel' });
    var pb = THREATS.map(function (x, i) { var b = btn(x[0], function () { sel = i; sync(); paint(); }); pick.appendChild(b); return b; });
    host.appendChild(pick);
    var sl1 = el('div'), sl2 = el('div'); host.appendChild(sl1); host.appendChild(sl2); host.appendChild(pic); host.appendChild(note);
    function sync() {
      sl1.innerHTML = ''; sl2.innerHTML = '';
      SD.slider(sl1, { label: 'Likelihood (1 rare to 5 almost certain)', min: 1, max: 5, value: data[sel][0] }, function (v) { data[sel][0] = v; paint(); });
      SD.slider(sl2, { label: 'Impact (1 minor to 5 severe)', min: 1, max: 5, value: data[sel][1] }, function (v) { data[sel][1] = v; paint(); });
    }
    function tone(r) { return r >= 15 ? '#c0583a' : r >= 8 ? '#d9a53b' : '#6f8f3e'; }
    function paint() {
      pb.forEach(function (b, i) { b.classList.toggle('primary', i === sel); });
      var s = svgOpen(640, 300, 'Risk matrix'), x0 = 80, y0 = 20, c = 50;
      for (var L = 1; L <= 5; L++) for (var I = 1; I <= 5; I++) {
        s += rect(x0 + (L - 1) * c, y0 + (5 - I) * c, c - 4, c - 4, tone(L * I), ' opacity="0.28"');
      }
      s += t(x0 + 125, 290, 'Likelihood →', 'font:700 11.5px var(--sans);fill:' + SOFT, 'middle');
      s += '<text transform="translate(40 150) rotate(-90)" text-anchor="middle" style="font:700 11.5px var(--sans);fill:' + SOFT + '">Impact →</text>';
      data.forEach(function (d, i) {
        var cx = x0 + (d[0] - 1) * c + 23 + (i % 3 - 1) * 9, cy = y0 + (5 - d[1]) * c + 23 + (Math.floor(i / 3) - 0.5) * 12;
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (i === sel ? 11 : 8) + '" fill="' + tone(d[0] * d[1]) + '" stroke="' + INK + '" stroke-width="' + (i === sel ? 2.5 : 1) + '"/>' + t(cx, cy + 4, i + 1, 'font:700 10px var(--sans);fill:#fbf0dc', 'middle');
      });
      var ranked = data.map(function (d, i) { return [i, d[0] * d[1]]; }).sort(function (a, b) { return b[1] - a[1] || a[0] - b[0]; });
      ranked.forEach(function (r, k) {
        var y = 32 + k * 40;
        s += rect(360, y - 16, 270, 32, tone(r[1]), ' opacity="0.85"') + t(370, y + 4, (r[0] + 1) + '. ' + THREATS[r[0]][0], 'font:600 11px var(--sans);fill:#fbf0dc') + t(620, y + 4, r[1], 'font:700 12px var(--sans);fill:#fbf0dc', 'end');
      });
      pic.innerHTML = s + '</svg>';
      var d = data[sel], r = d[0] * d[1];
      note.textContent = THREATS[sel][0] + ': risk ' + d[0] + ' × ' + d[1] + ' = ' + r + '. ' + (r >= 15 ? 'High: deal with this first.' : r >= 8 ? 'Medium: plan a fix.' : 'Low: accept it or fix it cheaply.') + ' Lowering either number (training lowers likelihood, backups lower impact) lowers the risk.';
    }
    sync(); paint();
  });

  /* -------------------------------------------------- 16.2 password strength */
  reg('password-meter', function (host) {
    var COMMON = ['password', '123456', '12345678', 'qwerty', 'letmein', 'dragon', 'monkey', 'football', 'iloveyou', 'admin', 'welcome', 'sunshine', 'princess', 'abc123', 'password1'];
    var inp = input('Sunshine1!', 'Password to test'), r1 = row(), ex = row(), out = el('div'), stats = el('div');
    r1.appendChild(inp); host.appendChild(r1);
    ['Sunshine1!', 'Tr0ub4dor&3', 'correct horse battery staple', 'k7#Qm2!vXp9z'].forEach(function (p) { ex.appendChild(btn(p, function () { inp.value = p; paint(); })); });
    host.appendChild(ex);
    var rate = 1e10;
    SD.tabs(host, ['Online guessing (10 per second)', 'Stolen fast hashes (10 billion per second)'], function (i) { rate = i ? 1e10 : 10; paint(); }, 1);
    host.appendChild(stats); host.appendChild(out);
    inp.addEventListener('input', paint);
    function human(sec) {
      if (sec < 1) return 'instantly';
      var u = [['years', 31557600], ['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]];
      for (var i = 0; i < u.length; i++) if (sec >= u[i][1]) {
        var v = sec / u[i][1];
        if (u[i][0] === 'years' && v > 1.4e10) return 'longer than the universe';
        if (u[i][0] === 'years' && v > 1e6) return Math.round(v / 1e6).toLocaleString('en-GB') + ' million years';
        var n = Math.round(v); return n + ' ' + (n === 1 ? u[i][0].slice(0, -1) : u[i][0]);
      }
      return 'instantly';
    }
    function paint() {
      var p = inp.value, pool = 0;
      if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/[0-9]/.test(p)) pool += 10; if (/[^a-zA-Z0-9]/.test(p)) pool += 33;
      var bits = p.length ? Math.round(p.length * Math.log2(Math.max(pool, 1))) : 0;
      var base = p.toLowerCase().replace(/[^a-z]/g, ''), common = COMMON.some(function (c) { return base.indexOf(c.replace(/[^a-z]/g, '')) === 0 && c.replace(/[^a-z]/g, '').length >= 5; });
      var words = /^[a-z]+( [a-z]+){2,}$/i.test(p.trim()) ? p.trim().split(' ').length : 0;
      if (words) bits = words * 11;
      var eff = common ? Math.min(bits, 20) : bits, secs = Math.pow(2, eff) / 2 / rate;
      var lvl = eff < 40 ? 'bad' : eff < 60 ? 'warn' : 'ok';
      SD.stats(stats, [['Length', p.length], ['Character pool', pool], ['Strength', eff + ' bits', lvl], ['Time to crack', human(secs), lvl]]);
      var tips = [];
      if (common) tips.push('Starts with a very common word: attackers try those first with simple changes like a capital and "1!".');
      if (p.length < 12 && !words) tips.push('Short: every extra character multiplies the work.');
      if (words) tips.push('Counted as ' + words + ' random words from a 2,048-word list (11 bits each), because attackers guess whole words, not letters. Easy to remember; use 6 or more words where a stolen hash is possible.');
      if (!tips.length) tips.push('Long and unpredictable. Store it in a password manager and use it on one site only.');
      CFV.card(out, { title: 'Why', color: lvl === 'ok' ? '#3f9a8f' : lvl === 'warn' ? '#d9a53b' : '#c0583a', html: '<small>' + tips.map(esc).join('<br>') + '</small>', rows: [['Guesses needed', '2<sup>' + eff + '</sup> ≈ ' + Math.pow(2, eff).toExponential(1)], ['Attack speed', rate === 10 ? '10 guesses per second (site locks you out)' : '10,000,000,000 per second (offline, fast hash)']] });
    }
  });

  /* -------------------------------------------------- 16.2 how passwords are stored */
  reg('hash-salt-demo', function (host) {
    var USERS = [['ana', 'tea4ever'], ['ben', 'password1'], ['cho', 'password1'], ['dev', 'X9#kq!m2Lz']];
    var SALTS = ['a91f', '3c07', 'e5d2', '7b48'], mode = 2, out = el('div'), note = el('div', { class: 'ww-panel' }), ctr = row(), breached = false;
    var bb = btn('Database stolen: try a guess list', function () { breached = !breached; paint(); }, true);
    ctr.appendChild(bb);
    SD.tabs(host, ['Plain text', 'Hashed', 'Salted and hashed'], function (i) { mode = i; paint(); }, 2);
    host.appendChild(ctr); host.appendChild(out); host.appendChild(note);
    var GUESSES = ['123456', 'password', 'password1', 'tea4ever', 'qwerty'];
    function stored(i) { var u = USERS[i]; return mode === 0 ? u[1] : mode === 1 ? toyHash(u[1]) : SALTS[i] + ':' + toyHash(SALTS[i] + u[1]); }
    function paint() {
      bb.textContent = breached ? 'Hide the attack' : 'Database stolen: try a guess list';
      var s = svgOpen(640, 60 + USERS.length * 38, 'Password table');
      s += t(20, 24, 'user', 'font:700 11.5px var(--sans);fill:' + SOFT) + t(110, 24, 'stored in the database', 'font:700 11.5px var(--sans);fill:' + SOFT) + (breached ? t(470, 24, 'attacker\'s result', 'font:700 11.5px var(--sans);fill:' + SOFT) : '');
      var cracked = 0, work = 0;
      USERS.forEach(function (u, i) {
        var y = 40 + i * 38, st = stored(i), found = null;
        if (breached) {
          if (mode === 0) found = u[1];
          else GUESSES.forEach(function (g) { if (found) return; if ((mode === 1 ? toyHash(g) : SALTS[i] + ':' + toyHash(SALTS[i] + g)) === st) found = g; });
          work += mode === 2 ? GUESSES.length : (i === 0 ? GUESSES.length : 0);
        }
        if (found) cracked++;
        var same = mode === 1 && USERS.some(function (v, j) { return j !== i && v[1] === u[1]; });
        s += rect(12, y - 2, 616, 32, i % 2 ? '#f1e2c8' : '#efdcbf');
        s += t(20, y + 18, u[0], 'font:700 12px var(--mono);fill:' + INK) + t(110, y + 18, st, 'font:600 12px var(--mono);fill:' + (same ? BAD : INK));
        if (same) s += t(330, y + 18, 'same as another user!', 'font:700 10.5px var(--sans);fill:' + BAD);
        if (breached) s += rect(462, y + 2, 156, 24, found ? BAD : OK) + t(540, y + 18, found ? 'cracked: ' + found : 'not in guess list', 'font:700 10.5px var(--sans);fill:#fbf0dc', 'middle');
      });
      out.innerHTML = s + '</svg>';
      note.textContent = [
        'Plain text: anyone who steals or even glances at the database has every password at once. Never do this.',
        'A hash is one-way, but the same password always gives the same hash. Ben and Cho share one, and the attacker hashes a guess list once to crack everyone.',
        'Each user gets a random salt, so identical passwords look different and every guess must be hashed again for each user. Real systems also use deliberately slow hashes (bcrypt, Argon2).'
      ][mode] + (breached ? ' Cracked ' + cracked + ' of ' + USERS.length + '. A long, unique password survives either way.' : '');
    }
  });

  /* -------------------------------------------------- 16.3 Caesar cipher and frequency */
  reg('caesar-wheel', function (host) {
    var shift = 3, inp = input('MEET ME AT THE OLD OAK TREE AT SEVEN', 'Message to encrypt'), r1 = row(), pic = el('div'), note = el('div', { class: 'ww-panel' });
    r1.appendChild(inp); host.appendChild(r1);
    SD.slider(host, { label: 'Key (shift)', min: 0, max: 25, value: shift }, function (v) { shift = v; paint(); });
    host.appendChild(pic); host.appendChild(note);
    inp.addEventListener('input', paint);
    function enc(s, k) { return s.toUpperCase().replace(/[A-Z]/g, function (ch) { return String.fromCharCode((ch.charCodeAt(0) - 65 + k) % 26 + 65); }); }
    function paint() {
      var plain = inp.value.toUpperCase().slice(0, 60), ct = enc(plain, shift), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      var s = svgOpen(640, 330, 'Caesar cipher');
      for (var i = 0; i < 26; i++) {
        var x = 14 + i * 23.8;
        s += rect(x, 12, 21, 22, '#4f86b8') + t(x + 10.5, 28, A[i], 'font:700 11px var(--mono);fill:#fbf0dc', 'middle');
        s += rect(x, 40, 21, 22, '#d9703c') + t(x + 10.5, 56, A[(i + shift) % 26], 'font:700 11px var(--mono);fill:#fbf0dc', 'middle');
      }
      s += t(14, 84, 'Plain:  ' + plain, 'font:600 12px var(--mono);fill:' + INK) + t(14, 104, 'Cipher: ' + ct, 'font:700 12px var(--mono);fill:#d9703c');
      var counts = {}, max = 1; ct.replace(/[A-Z]/g, function (c) { counts[c] = (counts[c] || 0) + 1; max = Math.max(max, counts[c]); });
      s += t(14, 130, 'Letter counts in the ciphertext (E is the most common letter in English)', 'font:700 11px var(--sans);fill:' + SOFT);
      for (var j = 0; j < 26; j++) {
        var h = (counts[A[j]] || 0) / max * 70, x2 = 14 + j * 23.8;
        s += rect(x2 + 2, 210 - h, 17, Math.max(h, 1), counts[A[j]] === max ? '#c96f8a' : '#b08a5a') + t(x2 + 10.5, 224, A[j], 'font:600 10px var(--mono);fill:' + INK, 'middle');
      }
      s += t(14, 252, 'Brute force: try every key', 'font:700 11px var(--sans);fill:' + SOFT);
      [1, 2, 3, 4].forEach(function (k, n) {
        var key = (26 - (shift - 2 + k + 26) % 26) % 26, guess = enc(ct, key).slice(0, 34), right = key === (26 - shift) % 26;
        s += t(14, 272 + n * 16, 'undo ' + ((26 - key) % 26) + ': ' + guess, 'font:600 11px var(--mono);fill:' + (right ? OK : SOFT));
      });
      pic.innerHTML = s + '</svg>';
      note.textContent = 'With only 25 possible keys, an attacker just tries them all (the green line is the real one), or counts letters: the most common cipher letter is probably E. Modern ciphers like AES have 2^128 or more keys and no such patterns.';
    }
    paint();
  });

  /* -------------------------------------------------- 16.3 symmetric vs public-key, in 3D */
  reg('keys-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 13.5, lookY: 0.6, height: 330, rotX: 0.55, rotY: -0.2, hint: 'Drag to turn. Step through sending a locked box.' });
    var mode = 0, step = 0, stats = el('div'), out = el('div'), ctr = row(), box, lid;
    var P = { alice: [-4.5, 0, 0], bob: [4.5, 0, 0], eve: [0, 0, -2.6] };
    var STEPS = [
      [ // symmetric
        ['Alice and Bob must first share one secret key, in person or another safe way.', 'alice'],
        ['Alice locks the box with the shared key and sends it.', 'mid'],
        ['Eve grabs it on the way, but has no key. She sees only scrambled bytes.', 'eve'],
        ['Bob opens it with the same key. Fast, but how do you share the key with a website you have never met?', 'bob']
      ],
      [ // public key
        ['Bob publishes an open padlock (his public key). Anyone may have one. Only Bob has the key that opens it (private key).', 'bob'],
        ['Alice snaps Bob\'s padlock shut on the box. Now even Alice cannot open it.', 'alice'],
        ['Eve grabs it, but a padlock does not open the lock. Still scrambled.', 'eve'],
        ['Bob opens it with his private key. HTTPS uses this to agree a fresh shared key, then switches to fast symmetric encryption.', 'bob']
      ]
    ];
    function build() {
      if (!S) return;
      S.clear();
      var floor = S.box(13, 0.1, 7, C.oak); floor.position.set(0, -0.05, -0.4);
      [['alice', 'Alice', C.rose], ['bob', 'Bob', C.teal], ['eve', 'Eve (snooping)', C.plum]].forEach(function (p) {
        var b = CFV.cyl(S, 0.45, 1.4, p[2]); b.position.set(P[p[0]][0], 0.7, P[p[0]][2]);
        var h = S.sphere(0.38, p[2]); h.position.set(P[p[0]][0], 1.75, P[p[0]][2]);
        S.label(p[1], [P[p[0]][0], 2.45, P[p[0]][2]], 'cf-lab');
      });
      S.line([[-4, 0.2, 0], [4, 0.2, 0]], C.walnut);
      box = S.box(0.9, 0.6, 0.6, C.mustard); lid = S.box(0.35, 0.35, 0.12, mode ? C.teal : C.persimmon);
      if (mode) { var pk = S.box(0.35, 0.35, 0.12, C.teal); pk.position.set(4.5, 0.2, 1.4); S.label('public padlocks', [4.5, -0.2, 2.1], 'cf-lab'); }
      place(true);
    }
    function spot() {
      var w = STEPS[mode][step][1];
      return w === 'mid' ? [0, 0.6, 0] : w === 'eve' ? [0, 0.6, -1.4] : w === 'bob' ? [3.6, 0.6, 0] : [-3.6, 0.6, 0];
    }
    function place(now) {
      if (!S || !box) return;
      var p = spot(), locked = mode === 0 ? step >= 1 : step >= 1, open = step === 3;
      lid.visible = locked && !open;
      if (now) { box.position.set(p[0], p[1], p[2]); lid.position.set(p[0], p[1] + 0.15, p[2] + 0.36); }
      else { S.moveTo(box, p[0], p[1], p[2], 600); S.moveTo(lid, p[0], p[1] + 0.15, p[2] + 0.36, 600); }
      box.material.color.setHex(open ? C.moss : C.mustard);
    }
    ctr.appendChild(btn('Back', function () { if (step > 0) { step--; place(); paint(); } }));
    ctr.appendChild(btn('Next', function () { if (step < 3) { step++; place(); paint(); } }, true));
    SD.tabs(host, ['Symmetric (one shared key)', 'Public key (padlock and key)'], function (i) { mode = i; step = 0; build(); paint(); }, 0);
    host.appendChild(ctr); host.appendChild(stats); host.appendChild(out);
    function paint() {
      SD.stats(stats, [['Step', (step + 1) + ' of 4'], ['Keys', mode ? 'public + private' : '1 shared'], ['Eve can read it', 'no', 'ok']]);
      CFV.card(out, { title: mode ? 'Public-key encryption' : 'Symmetric encryption', color: mode ? '#3f9a8f' : '#d9703c', html: '<small>' + esc(STEPS[mode][step][0]) + '</small>', rows: [['Example', mode ? 'RSA, elliptic curves (HTTPS handshake, signatures)' : 'AES (disk encryption, HTTPS data, Wi-Fi)']] });
    }
  });

  /* -------------------------------------------------- 16.4 a worm spreading, in 3D */
  reg('worm-spread-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 16.5, lookY: 0, height: 340, rotX: 0.85, rotY: -0.3, hint: 'Drag to turn. Change how many machines are patched, then release the worm.' });
    var N = 8, patched = 60, state = [], meshes = [], timer = null, tick = 0, stats = el('div'), note = el('div', { class: 'ww-panel' }), ctr = row();
    var rng;
    function reset() {
      if (timer) { clearInterval(timer); timer = null; }
      rng = DK.rng(patched + 7); state = []; tick = 0;
      for (var i = 0; i < N * N; i++) state.push(rng.next() * 100 < patched ? 'p' : 'v');
      var mid = Math.floor(N / 2) * N + Math.floor(N / 2); state[mid] = 'i';
      build(); paint();
    }
    function col(s) { return s === 'p' ? C.teal : s === 'i' ? C.rose : C.mustard; }
    function build() {
      if (!S) return;
      S.clear(); meshes = [];
      var floor = S.box(N * 1.3 + 0.6, 0.1, N * 1.3 + 0.6, C.oak); floor.position.set(0, -0.05, 0);
      for (var i = 0; i < N * N; i++) {
        var x = (i % N - (N - 1) / 2) * 1.3, z = (Math.floor(i / N) - (N - 1) / 2) * 1.3;
        var m = S.box(0.8, 0.5, 0.8, col(state[i])); m.position.set(x, 0.25, z); meshes.push(m);
      }
    }
    function stepOnce() {
      var next = state.slice(), changed = false;
      for (var i = 0; i < N * N; i++) if (state[i] === 'i') {
        var r = Math.floor(i / N), c = i % N;
        [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (q) {
          if (q[0] < 0 || q[1] < 0 || q[0] >= N || q[1] >= N) return;
          var j = q[0] * N + q[1]; if (state[j] === 'v') { next[j] = 'i'; changed = true; }
        });
      }
      state = next; tick++;
      meshes.forEach(function (m, i) { m.material.color.setHex(col(state[i])); m.position.y = state[i] === 'i' ? 0.4 : 0.25; });
      paint();
      return changed;
    }
    ctr.appendChild(btn('Release the worm', function () {
      if (timer) return;
      timer = setInterval(function () { if (!stepOnce()) { clearInterval(timer); timer = null; paint(); } }, 450);
    }, true));
    ctr.appendChild(btn('Reset', reset));
    host.insertBefore(ctr, host.firstChild);
    SD.slider(host, { label: 'Machines patched', min: 0, max: 95, step: 5, value: patched, fmt: function (v) { return v + '%'; } }, function (v) { patched = v; reset(); });
    host.appendChild(stats); host.appendChild(note);
    function paint() {
      var inf = state.filter(function (s) { return s === 'i'; }).length, pat = state.filter(function (s) { return s === 'p'; }).length;
      SD.stats(stats, [['Infected', inf + ' of ' + N * N, inf > N * N / 3 ? 'bad' : inf > 5 ? 'warn' : 'ok'], ['Patched (safe)', pat, 'ok'], ['Rounds', tick]]);
      note.innerHTML = '<b style="color:#c96f8a">Pink</b> = infected, <b style="color:#b8892c">yellow</b> = unpatched, <b style="color:#3f9a8f">teal</b> = patched. A worm needs no clicks: it jumps to any unpatched neighbour. ' + (timer ? 'Spreading…' : tick ? (inf > N * N / 3 ? 'Most unpatched machines fell. This is how WannaCry spread in 2017, through a bug patched two months earlier.' : 'Patched machines formed walls the worm could not cross.') : 'Release the worm, then try again with more machines patched.');
    }
    reset();
  });

  /* -------------------------------------------------- 16.4 ransomware vs backups */
  reg('ransomware-sim', function (host) {
    var opts = { usb: true, drawer: false, cloud: false, versions: false }, hit = false, restored = false;
    var ctr = row(), act = row(), pic = el('div'), out = el('div');
    var LBL = { usb: 'USB drive always plugged in', drawer: 'Monthly copy on a drive in a drawer', cloud: 'Cloud sync', versions: 'Cloud keeps 30 days of versions' };
    var ob = Object.keys(LBL).map(function (k) { var b = btn(LBL[k], function () { opts[k] = !opts[k]; if (k === 'versions' && opts.versions) opts.cloud = true; if (k === 'cloud' && !opts.cloud) opts.versions = false; hit = false; restored = false; paint(); }); b.dataset.k = k; ctr.appendChild(b); return b; });
    act.appendChild(btn('Ransomware strikes', function () { hit = true; restored = false; paint(); }, true));
    act.appendChild(btn('Try to restore', function () { if (hit) { restored = true; paint(); } }));
    host.appendChild(ctr); host.appendChild(act); host.appendChild(pic); host.appendChild(out);
    function survivors() {
      var s = [];
      if (opts.usb && !hit) s.push('usb');
      if (opts.drawer) s.push('drawer');
      if (opts.cloud && (!hit || opts.versions)) s.push('cloud');
      return s;
    }
    function paint() {
      ob.forEach(function (b) { b.classList.toggle('primary', opts[b.dataset.k]); });
      var s = svgOpen(640, 210, 'Ransomware and backups');
      var sv = survivors(), ok = sv.length > 0;
      var places = [['Laptop', true, true], ['USB drive', opts.usb, true], ['Drawer drive', opts.drawer, false], ['Cloud', opts.cloud, !opts.versions]];
      places.forEach(function (p, i) {
        var x = 14 + i * 156;
        s += rect(x, 14, 146, 150, p[1] ? '#efdcbf' : '#ead9bd', p[1] ? '' : ' opacity="0.45"') + t(x + 73, 34, p[0], 'font:700 12px var(--sans);fill:' + INK, 'middle');
        if (!p[1]) { s += t(x + 73, 95, 'not used', 'font:600 11px var(--sans);fill:' + SOFT, 'middle'); return; }
        var enc = hit && p[2] && !(i === 0 && restored && ok);
        for (var f = 0; f < 6; f++) {
          var fx = x + 12 + (f % 3) * 44, fy = 48 + Math.floor(f / 3) * 52;
          s += rect(fx, fy, 36, 42, enc ? '#c0583a' : ['#4f86b8', '#d9a53b', '#6f8f3e', '#c96f8a', '#8a5a9a', '#3f9a8f'][f]) + t(fx + 18, fy + 27, enc ? '🔒' : '📄', 'font:16px var(--sans)', 'middle');
        }
        if (i === 3 && opts.versions && hit) s += t(x + 73, 158, 'old versions safe', 'font:700 10.5px var(--sans);fill:' + OK, 'middle');
      });
      s += t(320, 196, !hit ? 'Choose your backups, then let ransomware strike.' : restored ? (ok ? 'Laptop wiped and restored from: ' + sv.map(function (k) { return { usb: 'USB', drawer: 'drawer drive', cloud: 'cloud versions' }[k]; }).join(', ') : 'Nothing to restore from. Files are gone unless you pay (and paying often fails).') : 'Files encrypted. A ransom note asks for payment.', 'font:700 12px var(--sans);fill:' + (hit && !ok && restored ? BAD : INK), 'middle');
      pic.innerHTML = s + '</svg>';
      CFV.card(out, { title: 'What survived', color: ok ? '#3f9a8f' : '#c0583a', html: '<small>Anything the infected laptop can write to can be encrypted too: a plugged-in drive and plain cloud sync both get hit. A disconnected copy or versioned cloud backup survives.</small>', rows: [['Surviving backups', hit ? (sv.length ? sv.join(', ') : 'none') : '(not attacked yet)'], ['3-2-1 rule', (opts.drawer || opts.versions) && (opts.usb || opts.cloud) ? 'roughly met' : 'not met']] });
    }
    paint();
  });

  /* -------------------------------------------------- 16.5 reading a URL */
  reg('url-inspector', function (host) {
    var EX = ['https://www.paypal.com/signin', 'https://paypal.com.secure-login.net/verify', 'https://paypa1.com/', 'https://login.microsoftonline.com/', 'https://microsoft-support-team.help/fix', 'https://www.amazon.co.uk/orders', 'https://amazon.co.uk.order-check.com/'];
    var KNOWN = ['paypal.com', 'microsoftonline.com', 'microsoft.com', 'amazon.co.uk', 'google.com', 'apple.com'];
    var inp = input(EX[1], 'Web address'), r1 = row(), ex = row(), pic = el('div'), out = el('div');
    r1.appendChild(inp); host.appendChild(r1);
    EX.forEach(function (u) { ex.appendChild(btn(u.replace('https://', '').slice(0, 30), function () { inp.value = u; paint(); })); });
    host.appendChild(ex); host.appendChild(pic); host.appendChild(out);
    inp.addEventListener('input', paint);
    function parse(u) {
      var m = u.match(/^([a-z]+:\/\/)?([^\/:?#]*)(.*)$/i) || ['', '', u, ''];
      var hostn = (m[2] || '').toLowerCase(), parts = hostn.split('.');
      var two = parts.slice(-2).join('.'), n = ['co.uk', 'com.au', 'co.jp'].indexOf(two) >= 0 ? 3 : 2;
      return { scheme: m[1] || '', sub: parts.slice(0, -n).join('.'), dom: parts.slice(-n).join('.'), rest: m[3] || '' };
    }
    function near(d) {
      var plain = d.replace(/1/g, 'l').replace(/0/g, 'o').replace(/rn/g, 'm');
      for (var i = 0; i < KNOWN.length; i++) if (plain === KNOWN[i] && d !== KNOWN[i]) return KNOWN[i];
      for (var j = 0; j < KNOWN.length; j++) { var b = KNOWN[j].split('.')[0]; if (d !== KNOWN[j] && d.indexOf(b) >= 0) return KNOWN[j]; }
      return null;
    }
    function paint() {
      var p = parse(inp.value.trim()), known = KNOWN.indexOf(p.dom) >= 0, look = near(p.dom), subBrand = KNOWN.filter(function (k) { return p.sub.indexOf(k.split('.')[0]) >= 0; })[0];
      var segs = [[p.scheme, '#8b8378', 'scheme'], [p.sub ? p.sub + '.' : '', '#b08a5a', 'sub-name'], [p.dom, known ? OK : BAD, 'OWNER'], [p.rest, '#8b8378', 'path']];
      var s = svgOpen(640, 120, 'URL parts'), x = 14;
      segs.forEach(function (sg) {
        if (!sg[0]) return;
        var w = Math.max(30, sg[0].length * 8.2 + 12);
        s += rect(x, 20, w, 34, sg[1]) + t(x + w / 2, 42, sg[0], 'font:700 12.5px var(--mono);fill:#fbf0dc', 'middle');
        s += t(x + 2, 72, sg[2], 'font:700 10.5px var(--sans);fill:' + (sg[2] === 'OWNER' ? sg[1] : SOFT));
        x += w + 4;
      });
      s += t(14, 104, 'Read from the right: the last part before the path decides the owner.', 'font:600 11px var(--sans);fill:' + SOFT);
      pic.innerHTML = s + '</svg>';
      var verdict = known ? 'Belongs to ' + p.dom + '.' : look ? 'Look-alike of ' + look + '. Do not log in here.' : subBrand ? 'Uses a brand name as a sub-name, but is really ' + p.dom + '.' : 'Unknown site: ' + p.dom + '. Fine if you expected it; do not enter passwords from a link.';
      CFV.card(out, { title: known ? '✓ Real domain' : '⚠ Be careful', color: known ? OK : BAD, html: '<small>' + esc(verdict) + '</small>', rows: [['Registered domain', esc(p.dom || '(none)')], ['Sub-names', esc(p.sub || '(none)')], ['Safest habit', 'Type the address yourself or use a bookmark']] });
    }
    paint();
  });

  /* -------------------------------------------------- 16.6 injection: SQL and XSS */
  reg('injection-lab', function (host) {
    var kind = 0, safe = false, inp = input('', 'Input'), r1 = row(), ex = row(), out = el('div'), note = el('div', { class: 'ww-panel' });
    var EX = [["alice", "' OR '1'='1", "x'; DROP TABLE users; --"], ['Great article!', '<b>bold?</b>', '<img src=x onerror=steal()>']];
    var sb = btn('Fix: off', function () { safe = !safe; paint(); });
    r1.appendChild(inp); r1.appendChild(sb);
    SD.tabs(host, ['SQL injection (login box)', 'XSS (comment box)'], function (i) { kind = i; inp.value = EX[i][1]; fill(); paint(); }, 0);
    host.appendChild(r1); host.appendChild(ex); host.appendChild(out); host.appendChild(note);
    inp.addEventListener('input', paint);
    function fill() { ex.innerHTML = ''; EX[kind].forEach(function (v) { ex.appendChild(btn(v, function () { inp.value = v; paint(); })); }); }
    function escH(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function paint() {
      sb.textContent = safe ? (kind ? 'Fix: escaping on' : 'Fix: parameterised query on') : 'Fix: off';
      sb.classList.toggle('primary', safe);
      var v = inp.value, html;
      if (kind === 0) {
        var q = safe ? "SELECT * FROM users WHERE name = ?\n  -- parameter 1: " + JSON.stringify(v) : "SELECT * FROM users WHERE name = '" + v + "'";
        var bad = !safe && /'/.test(v), drop = bad && /drop/i.test(v), all = bad && /or\s*'?1'?\s*=\s*'?1/i.test(v);
        html = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + panel('Query the server runs', pre(q), bad ? BAD : OK) + panel('Result', pre(drop ? 'users table DELETED' : all ? 'Returned ALL 1,204 users (logged in as the first: admin)' : safe && /'/.test(v) ? 'No user named ' + v + '. Login refused.' : v === 'alice' ? '1 row: alice' : 'No such user.'), bad ? BAD : OK) + '</div>';
        note.textContent = safe ? 'The input is sent separately from the SQL, so quotes in it are just characters in a name. They can never change the query.' : bad ? 'The quote in the input ended the string early, and the rest was read as SQL. Data became code.' : 'Try one of the inputs with a quote in it.';
      } else {
        var shown = safe ? escH(v) : v, danger = !safe && /<\s*(script|img|svg|iframe)|on\w+\s*=/i.test(v);
        html = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + panel('HTML the server sends', pre('<p class="comment">' + shown + '</p>'), danger ? BAD : OK) + panel('What visitors\' browsers do', '<div style="margin-top:6px;padding:10px;background:#efdcbf;border-radius:8px;font:13px var(--sans);color:' + INK + '">' + (danger ? '<span style="color:' + BAD + ';font-weight:700">⚠ Runs the attacker\'s code: steal() sends every reader\'s session to the attacker.</span>' : safe ? esc(v) : v.replace(/<(?!\/?b>)[^>]*>/g, '')) + '</div>', danger ? BAD : OK) + '</div>';
        note.textContent = safe ? 'Escaping turned < into &lt;, so the browser shows the characters instead of treating them as tags. Nothing runs.' : danger ? 'The comment was pasted into the page as HTML, so its tags and event handlers run for every visitor.' : 'Plain text is harmless. Try the image tag.';
      }
      out.innerHTML = html;
    }
  });

  /* -------------------------------------------------- 16.6 a firewall, rule by rule */
  reg('firewall-sim', function (host) {
    var RULES = [
      { on: true, action: 'allow', port: 443, from: '*', text: 'allow HTTPS (443) from anywhere' },
      { on: true, action: 'allow', port: 22, from: 'lan', text: 'allow SSH (22) from the home network' },
      { on: false, action: 'allow', port: '*', from: '*', text: 'allow EVERYTHING ("just for testing")' },
      { on: true, action: 'deny', port: '*', from: '*', text: 'deny everything else' }
    ];
    var PKTS = [[443, 'internet', 'Web visitor'], [22, 'lan', 'Your laptop (SSH)'], [22, 'internet', 'Bot guessing SSH passwords'], [3389, 'internet', 'Remote desktop scan'], [5432, 'internet', 'Database probe']];
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    var rb = RULES.map(function (r, i) { var b = btn((i + 1) + '. ' + r.text, function () { r.on = !r.on; paint(); }); ctr.appendChild(b); return b; });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function decide(p) {
      for (var i = 0; i < RULES.length; i++) { var r = RULES[i]; if (!r.on) continue; if ((r.port === '*' || r.port === p[0]) && (r.from === '*' || r.from === p[1])) return [r.action, i]; }
      return ['deny', -1];
    }
    function paint() {
      rb.forEach(function (b, i) { b.classList.toggle('primary', RULES[i].on); });
      var s = svgOpen(640, 60 + PKTS.length * 40, 'Firewall'), bad = 0;
      s += rect(300, 14, 26, 30 + PKTS.length * 40, '#6b4a33') + t(313, 10 + 0, '', '');
      s += t(150, 30, 'Incoming', 'font:700 11.5px var(--sans);fill:' + SOFT, 'middle') + t(480, 30, 'Your computer', 'font:700 11.5px var(--sans);fill:' + SOFT, 'middle');
      PKTS.forEach(function (p, i) {
        var d = decide(p), y = 54 + i * 40, allow = d[0] === 'allow', want = p[2] === 'Web visitor' || p[2].indexOf('Your laptop') === 0;
        if (allow !== want) bad++;
        s += rect(14, y - 14, 270, 28, p[1] === 'lan' ? '#4f86b8' : '#d9703c') + t(22, y + 4, p[2] + ' → port ' + p[0], 'font:700 11px var(--sans);fill:#fbf0dc');
        s += '<line x1="284" y1="' + y + '" x2="' + (allow ? 400 : 300) + '" y2="' + y + '" stroke="' + (allow ? OK : BAD) + '" stroke-width="3"/>';
        s += rect(allow ? 400 : 334, y - 11, allow ? 200 : 210, 22, '#f6ead6') + t(allow ? 408 : 342, y + 4, (allow ? 'allowed' : 'blocked') + (d[1] >= 0 ? ' by rule ' + (d[1] + 1) : ' (default)') + (allow !== want ? '  ✗' : '  ✓'), 'font:700 11px var(--sans);fill:' + (allow !== want ? BAD : allow ? OK : SOFT));
      });
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Wrong decisions', bad, bad ? 'bad' : 'ok'], ['Rules on', RULES.filter(function (r) { return r.on; }).length]]);
      note.textContent = 'Rules are checked top to bottom and the first match wins. ' + (RULES[2].on ? 'Rule 3 matches everything, so the deny rule below it never runs: bots reach SSH, remote desktop and the database.' : bad ? 'Something you need is blocked or something you don\'t is open. Check the order.' : 'Deny by default, allow only what you need: only the web visitor and your own laptop get in.');
    }
    paint();
  });
})();
