/*
 * Computer Fundamentals course, chapter 18 widgets (Capstones).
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
  var INK = '#3b2a1a', SOFT = '#7c5a33', OK = '#3f9a8f', BAD = '#c0583a';

  /* -------------------------------------------------- 18.1 build a computer for a person, in 3D */
  reg('pc-builder-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 11, lookY: 0.6, height: 320, rotX: 0.6, rotY: -0.4, hint: 'Drag to turn. Pick a person, then choose each part.' });
    var PARTS = {
      cpu: { label: 'CPU', opts: [['4 cores', 0, 1], ['8 cores', 150, 2], ['12+ cores', 400, 3]], col: C.persimmon },
      ram: { label: 'RAM', opts: [['8 GB', 0, 1], ['16 GB', 60, 2], ['32 GB', 160, 3]], col: C.plum },
      ssd: { label: 'SSD', opts: [['256 GB', 0, 1], ['512 GB', 50, 2], ['1 TB', 110, 3]], col: C.lake },
      gpu: { label: 'GPU', opts: [['Integrated', 0, 0], ['Mid-range', 300, 2], ['High-end', 700, 3]], col: C.mustard }
    };
    var PEOPLE = [
      ['Retired teacher', 600, { cpu: 1, ram: 1, ssd: 1, gpu: 0 }, 'Video calls, photos and email.'],
      ['CS student', 1300, { cpu: 2, ram: 3, ssd: 3, gpu: 2 }, 'Coding, Linux VMs, Docker, some games.'],
      ['Video editor', 2000, { cpu: 3, ram: 3, ssd: 3, gpu: 2 }, '4K editing and exports every day.'],
      ['Gamer', 1600, { cpu: 2, ram: 2, ssd: 2, gpu: 3 }, 'New games at high settings.']
    ];
    var BASE = 450, who = 0, pick = { cpu: 0, ram: 0, ssd: 0, gpu: 0 }, meshes = {}, prow = {}, stats = el('div'), out = el('div');
    if (S) {
      var floor = S.box(9, 0.1, 6, C.oak); floor.position.set(0, -0.05, 0);
      var board = S.box(6, 0.15, 4.2, C.board); board.position.set(0, 0.08, 0);
      S.label('Motherboard', [-2.4, 0.3, 2.3], 'cf-lab');
      var POS = { cpu: [-1.4, 0, -0.6], ram: [0.4, 0, -0.9], ssd: [-1.4, 0, 1.2], gpu: [1.2, 0, 1.1] };
      Object.keys(PARTS).forEach(function (k) {
        var m = S.box(1, 0.4, 1, PARTS[k].col); m.position.set(POS[k][0], 0.35, POS[k][2]); meshes[k] = m;
        S.label(PARTS[k].label, [POS[k][0], 1.2, POS[k][2]], 'cf-lab');
      });
    }
    var PT = el('div');
    SD.tabs(host, PEOPLE.map(function (p) { return p[0]; }), function (i) { who = i; paint(); }, 1);
    Object.keys(PARTS).forEach(function (k) {
      var r = row(); r.appendChild(el('b', { text: PARTS[k].label + ':', style: 'min-width:44px;align-self:center;font:700 12.5px var(--sans);color:#3b2a1a' }));
      prow[k] = PARTS[k].opts.map(function (o, i) { var b = btn(o[0] + (o[1] ? ' (+£' + o[1] + ')' : ''), function () { pick[k] = i; paint(); }); r.appendChild(b); return b; });
      PT.appendChild(r);
    });
    host.appendChild(PT); host.appendChild(stats); host.appendChild(out);
    function paint() {
      if (!prow.cpu) return;
      var p = PEOPLE[who], price = BASE, short = [], waste = [];
      Object.keys(PARTS).forEach(function (k) {
        prow[k].forEach(function (b, i) { b.classList.toggle('primary', i === pick[k]); });
        var o = PARTS[k].opts[pick[k]]; price += o[1];
        var need = p[2][k], have = o[2];
        if (have < need) short.push(PARTS[k].label); else if (have > need + 1 || (need === 0 && have >= 2)) waste.push(PARTS[k].label);
        if (meshes[k]) { var s = 0.7 + o[2] * 0.25; meshes[k].scale.set(s, 0.6 + o[2] * 0.5, s); meshes[k].position.y = (0.4 * (0.6 + o[2] * 0.5)) / 2 + 0.15; CFV.fade(meshes[k], k === 'gpu' && o[2] === 0 ? 0.3 : 1); }
      });
      var over = price > p[1];
      SD.stats(stats, [['Price', '£' + price + ' of £' + p[1], over ? 'bad' : 'ok'], ['Too weak', short.length ? short.join(', ') : 'nothing', short.length ? 'bad' : 'ok'], ['Overkill', waste.length ? waste.join(', ') : 'nothing', waste.length ? 'warn' : 'ok']]);
      var good = !over && !short.length;
      CFV.card(out, { title: good ? '✓ A good fit: ' + p[0] : 'Not quite right yet', color: good ? OK : '#d9a53b', html: '<small>' + esc(p[3]) + ' ' + (short.length ? 'Their heaviest tasks will be held back by the ' + short.join(' and ') + '.' : over ? 'Everything is strong enough, but it is over budget: trim the parts they do not need.' : waste.length ? 'It works, but money went on parts they will not use.' : 'Every part matches what they do, within budget.') + '</small>', rows: [['Bigger blocks', 'Stronger parts'], ['Faded GPU', 'Integrated graphics (inside the CPU)']] });
    }
    paint();
  });

  /* -------------------------------------------------- 18.2 a toy computer IDE */
  reg('toy-ide', function (host) {
    var CF = window.CFKIT;
    var EX = {
      'Add a list': 'loop   IN\n       JZ done\n       ADD total\n       STORE total\n       JUMP loop\ndone   LOAD total\n       OUT\n       HALT\ntotal  DAT 0',
      'Larger of two': '       IN\n       STORE a\n       IN\n       STORE b\n       SUB a\n       JNEG agt\n       LOAD b\n       OUT\n       HALT\nagt    LOAD a\n       OUT\n       HALT\na      DAT 0\nb      DAT 0',
      'Count down': '       IN\n       STORE n\nloop   LOAD n\n       OUT\n       SUB one\n       STORE n\n       JZ done\n       JUMP loop\ndone   HALT\nn      DAT 0\none    DAT 1'
    };
    var INS = { 'Add a list': '5, 7, 30, 0', 'Larger of two': '12, 30', 'Count down': '4' };
    var names = Object.keys(EX), m = null, err = '';
    var ta = el('textarea', { 'aria-label': 'Toy program', spellcheck: 'false', style: 'width:100%;min-height:180px;font:13px/1.5 var(--mono);padding:8px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#3a2c20;color:#f1dfc0;box-sizing:border-box' });
    var inp = el('input', { type: 'text', 'aria-label': 'Inputs', style: 'flex:1;min-width:160px;font:13px var(--mono);padding:7px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' });
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    ctr.appendChild(el('b', { text: 'Inputs:', style: 'align-self:center;font:700 12.5px var(--sans);color:#3b2a1a' })); ctr.appendChild(inp);
    ctr.appendChild(btn('Reset', reset)); ctr.appendChild(btn('Step', function () { if (!m) reset(); try { if (m && !m.halted) m.step(); } catch (e) { err = e.message; } paint(); }));
    ctr.appendChild(btn('Run', function () { reset(); try { if (m) m.run(500); } catch (e) { err = e.message; } paint(); }, true));
    SD.tabs(host, names, function (i) { ta.value = EX[names[i]]; inp.value = INS[names[i]]; reset(); }, 0);
    host.appendChild(ta); host.appendChild(ctr); host.appendChild(stats); host.appendChild(pic); host.appendChild(note);
    function reset() {
      err = ''; m = null;
      try { m = CF.machine(ta.value, { inputs: inp.value.split(/[\s,]+/).filter(Boolean).map(Number) }); } catch (e) { err = e.message; }
      paint();
    }
    function paint() {
      if (!m) { SD.stats(stats, [['Error', err || '?', 'bad']]); pic.innerHTML = ''; note.textContent = 'Fix the program and press Reset.'; return; }
      var used = 0; m.memory.forEach(function (v, i) { if (v) used = i + 1; });
      var cells = Math.max(20, Math.ceil(used / 10) * 10), s = svgOpen(640, 30 + Math.ceil(cells / 10) * 34, 'Memory');
      for (var i = 0; i < cells; i++) {
        var x = 14 + (i % 10) * 61.5, y = 12 + Math.floor(i / 10) * 34, cur = i === m.pc && !m.halted;
        s += rect(x, y, 57, 28, cur ? '#d9703c' : m.memory[i] ? '#efdcbf' : '#f1e6d2', cur ? '' : ' stroke="#dfc39a"') + t(x + 4, y + 11, ('0' + i).slice(-2), 'font:600 8.5px var(--mono);fill:' + (cur ? '#fbf0dc' : SOFT)) + t(x + 52, y + 21, ('00' + m.memory[i]).slice(-3), 'font:700 11.5px var(--mono);fill:' + (cur ? '#fbf0dc' : INK), 'end');
      }
      pic.innerHTML = s + '</svg>';
      var last = m.trace[m.trace.length - 1];
      SD.stats(stats, [['PC', ('0' + m.pc).slice(-2)], ['ACC', m.acc], ['Steps', m.steps], ['Output', m.outputs.join(', ') || '—', m.halted ? 'ok' : 'warn']]);
      note.textContent = err ? 'Error: ' + err : m.halted ? 'Halted after ' + m.steps + ' steps. The orange cell would be next; program and data share the same 100 cells.' : last ? 'Last: cell ' + ('0' + last.at).slice(-2) + ' ' + last.text + ' → ACC = ' + last.acc + '. The orange cell is the next instruction.' : 'Press Step to fetch, decode and execute one instruction, or Run to go to the end. Edit the program freely.';
    }
  });

  /* -------------------------------------------------- 18.3 set-up checklist vs threats */
  reg('setup-shield', function (host) {
    var STEPS = [
      ['updates', 'All updates installed', ['malware', 'worm']],
      ['standard', 'Daily standard account', ['malware']],
      ['encrypt', 'Disk encryption on', ['theft']],
      ['backup', 'Versioned backups', ['ransomware', 'failure']],
      ['pm', 'Password manager', ['phishing', 'reuse']],
      ['mfa', 'MFA on email', ['phishing', 'reuse']],
      ['find', 'Find my device', ['theft']],
      ['av', 'Antivirus and firewall on', ['malware', 'worm']]
    ];
    var THREATS = [['theft', 'Laptop stolen'], ['ransomware', 'Ransomware'], ['phishing', 'Phishing steals a password'], ['reuse', 'Password leaked from another site'], ['malware', 'Malware download'], ['worm', 'Network worm'], ['failure', 'SSD dies']];
    var on = {}, ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    var sb = STEPS.map(function (s) { var b = btn(s[1], function () { on[s[0]] = !on[s[0]]; paint(); }); ctr.appendChild(b); return b; });
    var r2 = row(); r2.appendChild(btn('Do everything', function () { STEPS.forEach(function (s) { on[s[0]] = true; }); paint(); })); r2.appendChild(btn('Start over', function () { on = {}; paint(); }));
    host.appendChild(ctr); host.appendChild(r2); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    function paint() {
      sb.forEach(function (b, i) { b.classList.toggle('primary', !!on[STEPS[i][0]]); });
      var s = svgOpen(640, 30 + THREATS.length * 34, 'Threats covered'), covered = 0;
      THREATS.forEach(function (th, i) {
        var by = STEPS.filter(function (st) { return on[st[0]] && st[2].indexOf(th[0]) >= 0; }), y = 14 + i * 34;
        if (by.length) covered++;
        s += rect(14, y, 220, 26, by.length ? OK : BAD) + t(24, y + 17, (by.length ? '✓ ' : '✗ ') + th[1], 'font:700 11.5px var(--sans);fill:#fbf0dc');
        s += t(246, y + 17, by.length ? 'covered by: ' + by.map(function (b) { return b[1]; }).join(', ') : 'not covered yet', 'font:600 11px var(--sans);fill:' + (by.length ? INK : SOFT));
      });
      pic.innerHTML = s + '</svg>';
      var n = STEPS.filter(function (st) { return on[st[0]]; }).length;
      SD.stats(stats, [['Steps done', n + ' of ' + STEPS.length], ['Threats covered', covered + ' of ' + THREATS.length, covered === THREATS.length ? 'ok' : covered >= 4 ? 'warn' : 'bad']]);
      note.textContent = covered === THREATS.length ? 'Every threat has at least one defence, and most have two: defence in depth (Chapter 16). Now write the handover note.' : 'Each set-up step guards against particular threats. Switch steps on until every threat is covered.';
    }
    paint();
  });

  /* -------------------------------------------------- 18.4 key press to web page, in 3D */
  reg('journey-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 17, lookY: 0.4, height: 360, rotX: 0.8, rotY: -0.2, hint: 'Drag to turn. Step through the whole journey.' });
    var ST = [
      ['Keyboard', [-7.5, 0, 2.4], C.rose, 0, 'You press Enter. The key matrix produces a scan code, sent over USB.', 'Ch 9'],
      ['CPU + OS', [-4.5, 0, 2.4], C.persimmon, 0.01, 'An interrupt; the driver reads the code and the OS passes "Enter" to the browser process.', 'Ch 4, 8, 10'],
      ['Browser', [-1.5, 0, 2.4], C.plum, 1, 'The browser checks its cache and cookies in RAM and on the SSD.', 'Ch 6, 7, 14'],
      ['DNS', [-1.5, 0, -2.2], C.lake, 20, 'The name becomes an IP address (often from a cache).', 'Ch 15'],
      ['Router', [1.5, 0, -2.2], C.mustard, 2, 'Packets leave through Wi-Fi and the router\'s NAT.', 'Ch 15'],
      ['Internet', [4.5, 0, -2.2], C.sky, 80, 'TCP and TLS handshakes, then the encrypted request crosses networks and cables.', 'Ch 15, 16'],
      ['Server', [7.5, 0, -2.2], C.teal, 60, 'A VM or container in a data centre builds the response.', 'Ch 13'],
      ['Browser', [-1.5, 0, 2.4], C.plum, 60, 'The response comes back; the browser parses HTML, CSS and JavaScript and lays out the page.', 'Ch 12, 14'],
      ['GPU', [1.5, 0, 2.4], C.moss, 8, 'The GPU composites the layers into a frame in VRAM.', 'Ch 5'],
      ['Screen', [4.5, 0, 2.4], C.walnut, 8, 'The display shows the frame at its next refresh. Done.', 'Ch 9']
    ];
    var step = 0, dot = null, stats = el('div'), out = el('div'), ctr = row(), timer = null;
    if (S) {
      var floor = S.box(18, 0.1, 7.6, C.oak); floor.position.set(0, -0.05, 0.1);
      var seen = {};
      ST.forEach(function (s, i) {
        var key = s[1].join(',');
        if (seen[key]) return; seen[key] = true;
        var b = s[0] === 'Server' || s[0] === 'DNS' ? CFV.cyl(S, 0.6, 1.2, s[2]) : S.box(1.6, 0.9, 1.2, s[2]);
        b.position.set(s[1][0], s[0] === 'Server' || s[0] === 'DNS' ? 0.6 : 0.45, s[1][2]);
        S.label(s[0], [s[1][0], 1.55, s[1][2]], 'cf-lab');
      });
      for (var i = 1; i < ST.length; i++) S.line([[ST[i - 1][1][0], 0.15, ST[i - 1][1][2]], [ST[i][1][0], 0.15, ST[i][1][2]]], C.walnut);
      dot = S.sphere(0.3, C.rose); dot.position.set(ST[0][1][0], 1.3, ST[0][1][2]);
    }
    function go(i) {
      step = Math.max(0, Math.min(ST.length - 1, i));
      if (dot) S.moveTo(dot, ST[step][1][0], 1.3, ST[step][1][2], 500);
      paint();
    }
    ctr.appendChild(btn('Back', function () { go(step - 1); }));
    ctr.appendChild(btn('Next', function () { go(step + 1); }, true));
    ctr.appendChild(btn('Play all', function () {
      if (timer) return; go(0);
      timer = setInterval(function () { if (step >= ST.length - 1 || !host.isConnected) { clearInterval(timer); timer = null; return; } go(step + 1); }, 1100);
    }));
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(out);
    function paint() {
      var ms = 0; for (var i = 0; i <= step; i++) ms += ST[i][3];
      SD.stats(stats, [['Step', (step + 1) + ' of ' + ST.length], ['Time so far', ms < 1 ? '< 1 ms' : Math.round(ms) + ' ms'], ['Chapters', ST[step][5]]]);
      CFV.card(out, { title: ST[step][0], color: CFV.hex(ST[step][2]), html: '<small>' + esc(ST[step][4]) + '</small>', rows: step === ST.length - 1 ? [['Total', 'About ' + Math.round(ms) + ' ms, most of it on the network']] : [] });
    }
    go(0);
  });
})();
