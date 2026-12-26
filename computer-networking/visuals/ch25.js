/* Chapter 25, Troubleshooting: the method on one page, searching in halves, tools and their questions, choosing the first tool, reading mtr, causes of slowness, a diary of faults, the ring buffer, a board of evidence, question and receipt in 3D, a good report and a card for the night. */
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

  /* ---------------------------------------------------------------- the method */
  KTINFO.sheet('method-sheet', { title: 'From the call to the diary', sub: 'Seven steps. Nobody who hurries skips one twice.', c: 'teal', blocks: [
    { title: 'Understand', path: [['1. Ask', 'Who, what, since when, what was changed?', 'One person or all? One program or everything?', 'lake'], ['2. See it yourself', 'Repeat the fault, from the place of the person affected', 'Without that you can\'t prove anything later', 'teal']] },
    { title: 'Find', path: [['3. Suspect', 'One guess that can be tested', 'The most frequent first: cable, address, name, filter', 'mustard'], ['4. Test', 'Halve the way, one test at a time', 'Does the guess fall? Back to 3. That is progress, too', 'persimmon']] },
    { title: 'Repair', path: [['5. Change one thing', 'With a way back', 'If it doesn\'t help: take it back', 'red'], ['6. Prove', 'The test from step 2 works now', 'And everything else still does', 'moss'], ['7. Write it down', 'Cause, repair, and how to prevent it', 'In half a year, you will be glad of it', 'plum']] },
    { note: 'Exams such as CCNA and Network+ ask for these steps in exactly this order. The words may differ, the order doesn\'t.' }
  ] });

  /* ---------------------------------------------------------------- in halves */
  KTLAB.custom('halve-it', function (box) {
    var N = 16, bad, known, tests, out = air(), won;
    function start() { bad = 1 + Math.floor(Math.random() * N); known = {}; tests = 0; won = 0; draw(); }
    function range() { var lo = 0, hi = N + 1; Object.keys(known).forEach(function (k) { k = +k; if (known[k]) lo = Math.max(lo, k); else hi = Math.min(hi, k); }); return [lo, hi]; }
    function tap(i) { if (won || known[i] !== undefined) return; known[i] = i < bad; tests++; var r = range(); if (r[1] - r[0] === 1) won = 1; draw(); }
    function draw() { var r = range(), g = '', left = r[1] - r[0] - 1 + (r[1] <= N ? 1 : 0);
      out.innerHTML = '<div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px">' + Array.apply(null, { length: N }).map(function (_, k) { var i = k + 1, st = known[i], inn = i > r[0] && i <= r[1], c = st === true ? C.moss : st === false ? C.red : inn ? '#f0dfba' : '#d9c9a4'; return '<button type="button" data-i="' + i + '" aria-label="Test station ' + i + '" style="font:inherit;font-weight:700;border:0;border-radius:10px;padding:12px 0;cursor:pointer;background:' + c + ';color:' + (st === undefined ? (inn ? '#4a3a28' : '#857250') : '#fff7e6') + '">' + (st === undefined ? i : st ? '✓' : '✗') + '</button>'; }).join('') + '</div>' +
        (won ? verdict(tests <= 5 ? 'ok' : 'nf', 'Station ' + r[1] + ', found with ' + tests + ' tests.', tests <= 5 ? 'Always the middle of what is left: that\'s 4 tests, now and then 5.' : 'Walking from the front, you would have needed ' + bad + '. In halves, 4 or 5 are always enough.') : verdict('nf', tests ? 'Still ' + (r[1] <= N ? r[1] - r[0] : N - r[0]) + ' suspects.' : 'Sixteen suspects.', tests ? '✓ means: packets still arrive here. ✗ means: not any more. The fault is at the first ✗.' : 'Tap on a station to ask it. Where do you begin?'));
      [].forEach.call(out.querySelectorAll('[data-i]'), function (b) { b.onclick = function () { tap(+b.dataset.i); }; }); }
    box.appendChild(out); box.appendChild(row([btn('New fault', start)])); start();
  });

  /* ---------------------------------------------------------------- tools */
  KTINFO.sheet('tool-questions', { title: 'One question, one tool', sub: 'From the cable to the page.', c: 'lake', blocks: [
    { head: ['Question', 'Tool', 'A good sign'], table: [['Is the cable alive?', '`ip link`, `show interfaces status`', '`LOWER_UP`, connected'], ['Do I have an address and a gateway?', '`ip addr`, `ip route`', 'An address from the plan, a `default` line'], ['Does the neighbour answer?', '`ip neigh`', '`REACHABLE`'], ['Is the way there and back open?', '`ping`', '0% loss, as quick as always'], ['Where does it stop, where does it lose?', '`mtr`, `traceroute`', 'No loss in the last line'], ['Does the name lead to the right address?', '`dig`', '`NOERROR` and the address you expect'], ['Does the port open?', '`nc -vz`', '`succeeded`'], ['Who is listening here?', '`ss -tlnp`', '`LISTEN` on the port, not only on 127.0.0.1'], ['What does the page say, how fast?', '`curl -v`, `curl -w`', '200, and a quick first byte'], ['How much fits through?', '`iperf3`', 'Near the speed of the line, Retr small'], ['What is really on the wire?', '`tcpdump`, Wireshark', 'Question, and an answer to it']] },
    { note: 'On Windows: `ipconfig`, `tracert`, `pathping` instead of mtr, `nslookup`, `Test-NetConnection HOST -Port 443` instead of nc.' }
  ] });

  /* ---------------------------------------------------------------- first tool */
  KTLAB.custom('right-tool', function (box) {
    var T = ['ip link', 'ping', 'dig', 'nc -vz', 'curl -w', 'mtr'], P = [
      { q: '"I just get: could not resolve host."', on: 2, a: ['UP, all fine. That doesn\'t help.', 'ping needs the name as well: the same message.', 'SERVFAIL from 10.1.0.53. So the name server has a problem. That\'s where to go on.', 'nc doesn\'t find the name either.', 'time_total 0.01, error 6: could not resolve host. You knew that.', 'Failed to resolve host.'] },
      { q: '"The laptop says: no network cable."', on: 0, a: ['NO-CARRIER. No signal at all: plug, cable, port, in this order.', 'Network is unreachable. True, but why?', 'No answer. Without a cable, nobody answers.', 'Network is unreachable.', 'Error 7.', 'Network is unreachable.'] },
      { q: '"The mail server pings, but no mail gets out."', on: 3, a: ['UP. The server even answers pings.', '0% loss. You knew that already.', 'The name is right.', 'port 25: timed out, port 587: succeeded. Port 25 is blocked. Many providers do that.', 'curl speaks to web servers. Not the first choice here.', 'The way is fine.'] },
      { q: '"The page opens, but only after 6 seconds."', on: 4, a: ['UP.', '11 ms. The way is quick.', '3 ms. The name is quick.', 'succeeded, at once. The port is quick.', 'connect 0.011, first byte 6.02. The program is thinking. The network isn\'t.', 'No loss, 11 ms.'] },
      { q: '"Video calls stutter in the afternoon."', on: 5, a: ['UP.', '4% loss. But where?', 'The name is right.', 'succeeded. Says nothing about quality.', 'First byte 0.05. Fine, for one short page.', '4% from hop 3 up to the end. That\'s behind your router: the provider\'s line.'] },
      { q: '"Nothing works in room 12, everything in room 11."', on: 0, a: ['NO-CARRIER on every computer in the room. So it is what they share: the switch in the room, or its cable.', 'Network is unreachable.', 'No answer.', 'Network is unreachable.', 'Error 7.', 'Network is unreachable.'] }], k = 0, pick = -1, qs, tools = row([]), out = air();
    function draw() { tools.innerHTML = ''; T.forEach(function (t, i) { var b = btn(t, function () { pick = i; draw(); }); b.setAttribute('aria-pressed', pick === i); tools.appendChild(b); }); var p = P[k]; out.innerHTML = pick < 0 ? verdict('nf', 'Which tool first?', 'Think of the question behind the complaint.') : verdict(pick === p.on ? 'ok' : 'nf', '$ ' + T[pick], p.a[pick] + (pick === p.on ? '' : ' Try another one.')); }
    qs = opts(P.map(function (p) { return p.q; }), function (i) { k = i; pick = -1; draw(); }, 0); box.appendChild(qs); box.appendChild(title('Your first tool')); box.appendChild(tools); box.appendChild(out); draw();
  });

  /* ---------------------------------------------------------------- reading mtr */
  KTLAB.custom('mtr-reader', function (box) {
    var R4 = [
      { n: 'Report 1', L: [['10.1.0.1', 0, 0.3], ['100.64.0.1', 0, 8], ['198.51.100.9', 65, 9], ['198.51.100.33', 0, 12], ['203.0.113.80', 0, 13]], q: 0, w: ['No problem at all.', 'Hop 3 rarely answers mtr itself, but it passes on everything: hops 4 and 5 have no loss.'] },
      { n: 'Report 2', L: [['10.1.0.1', 0, 0.3], ['100.64.0.1', 0, 8], ['198.51.100.9', 7, 9], ['198.51.100.33', 6, 12], ['203.0.113.80', 8, 13]], q: 2, w: ['Real loss from hop 3 on.', 'It begins there and stays up to the end. The cause lies between hop 2 and hop 3.'] },
      { n: 'Report 3', L: [['10.1.0.1', 0, 0.3], ['100.64.0.1', 0, 8], ['198.51.100.9', 0, 9], ['198.51.100.33', 0, 148], ['203.0.113.80', 0, 149]], q: 3, w: ['No loss, but a long step at hop 4.', '139 ms in one step: that\'s an ocean, or a detour. If it is new, ask why. If it was always like that, it\'s geography.'] },
      { n: 'Report 4', L: [['10.1.0.1', 0, 0.3], ['100.64.0.1', 0, 8], ['198.51.100.9', 0, 9], ['???', 100, 0], ['???', 100, 0]], q: 3, w: ['The way ends behind hop 3. Perhaps.', 'Either nobody passes on packets there, or a firewall swallows the test. Ask the port with nc before you call somebody.'] }], k = 0, pick = -1, btns = row([]), out = air();
    function draw() { var r = R4[k]; out.innerHTML = '<div style="display:grid;gap:5px;margin-top:.8rem">' + r.L.map(function (l, i) { return '<div style="display:grid;grid-template-columns:22px minmax(0,1.3fr) minmax(0,1fr) 62px;gap:8px;align-items:center;background:' + (pick >= 0 && r.q === i && k ? '#f0c9b0' : '#f6ead2') + ';border-radius:9px;padding:7px 10px"><b>' + (i + 1) + '</b><span style="overflow-wrap:anywhere">' + l[0] + '</span><span style="position:relative;height:18px;border-radius:6px;background:#e2d2ab;overflow:hidden"><i style="position:absolute;inset:0 auto 0 0;width:' + l[1] + '%;background:' + C.red + '"></i><i style="position:absolute;left:7px;top:0;font-style:normal;font-size:12.5px;font-weight:700;line-height:18px;color:' + (l[1] > 25 ? '#fff7e6' : '#4a3a28') + '">' + l[1] + '%</i></span><span style="text-align:right">' + (l[1] === 100 ? '' : l[2] + ' ms') + '</span></div>'; }).join('') + '</div>' + (pick < 0 ? verdict('nf', 'Loss and time, hop by hop.', 'Where is the problem? Read from the bottom up.') : verdict(pick === k ? 'ok' : 'bad', r.w[0], r.w[1])); }
    var W = ['No problem', 'Loss from hop 3 on', 'A long step', 'The way ends']; function bs() { btns.innerHTML = ''; W.forEach(function (w, i) { var b = btn(w, function () { pick = i; bs(); draw(); }); b.setAttribute('aria-pressed', pick === i); btns.appendChild(b); }); }
    box.appendChild(opts(R4.map(function (r) { return r.n; }), function (i) { k = i; pick = -1; bs(); draw(); }, 0)); box.appendChild(out); box.appendChild(btns); bs(); draw();
  });

  /* ---------------------------------------------------------------- slow */
  KTLAB.custom('slow-causes', function (box) {
    var rtt = 12, loss = 0, win = 1024, line = 100, srv = 0.05, out = air();
    function draw() { var w = win * 8 / 1000 / (rtt / 1000), l = loss ? 1.22 * 1460 * 8 / 1e6 / (rtt / 1000) / Math.sqrt(loss / 100) : 1e9, v = Math.min(w, l, line * 0.95), why = v === l ? 'loss' : v === w ? 'window' : 'line', page = 3 * rtt / 1000 + srv + 2 * 8 / v;
      var S = { loss: ['bad', 'Loss holds it back.', 'iperf3: many repetitions (Retr), the speed jumps up and down. mtr: loss up to the end.'], window: ['nf', 'Window and distance hold it back.', win + ' KB per ' + rtt + ' ms. iperf3: constant speed, Retr 0. Several connections at once are faster together.'], line: ['ok', 'The line itself is the limit.', 'iperf3: just below ' + line + ' Mbit/s. That\'s how it should be. During the test, the ping climbs.'] }[why];
      if (srv > 1 && srv > page / 2) S = ['bad', 'The server is thinking.', 'ping and connection are quick, only the first byte is late. No network engineer can repair that.'];
      out.innerHTML = vals([[v < 10 ? v.toFixed(1) : Math.round(v), 'Mbit/s for one connection'], [page < 10 ? page.toFixed(2) + ' s' : Math.round(page) + ' s', 'for a page with 2 MB'], [rtt + ' ms', 'ping shows'], [(3 * rtt / 1000 + srv).toFixed(2) + ' s', 'to the first byte']]) + verdict(S[0], S[1], S[2]); }
    var F = function (v) { return v; };
    slide(box, 'Round trip', 1, 300, 1, rtt, function (v) { return v + ' ms'; }, function (v) { rtt = v; draw(); }); slide(box, 'Loss', 0, 5, 0.1, loss, function (v) { return v.toFixed(1) + '%'; }, function (v) { loss = v; draw(); }); slide(box, 'Largest window', 0, 6, 1, 4, function (v) { return 64 * Math.pow(2, v) + ' KB'; }, function (v) { win = 64 * Math.pow(2, v); draw(); }); slide(box, 'Speed of the line', 0, 3, 1, 1, function (v) { return [10, 100, 1000, 10000][v] + ' Mbit/s'; }, function (v) { line = [10, 100, 1000, 10000][v]; draw(); }); slide(box, 'The server thinks for', 0, 6, 0.05, srv, function (v) { return v.toFixed(2) + ' s'; }, function (v) { srv = v; draw(); }); box.appendChild(out); draw();
  });

  /* ---------------------------------------------------------------- diary */
  KTLAB.custom('fault-diary', function (box) {
    var E = [['Backup to the branch', [[2, 4], [14, 15]], C.lake], ['Microwave in the kitchen', [[8.8, 9.1], [12, 13], [15.5, 15.8]], C.mustard], ['Lift is moving', [[7.5, 7.8], [8.2, 8.5], [9.4, 9.6], [11.8, 12.2], [13, 13.3], [16.7, 17.2]], C.teal], ['Conference with 60 guests', [[10, 12.5]], C.plum]], P = [
      ['"Wi-Fi drops out in the coffee corner."', [[8.9, 9.05], [12.1, 12.4], [12.6, 12.9], [15.55, 15.75]], 1, 'An old microwave sends at 2.45 GHz, in the middle of the 2.4 GHz band. Use 5 or 6 GHz there.'], ['"The branch is slow at two."', [[14, 15]], 0, 'The nightly backup is all right. Somebody has set up a second one for the afternoon.'], ['"New devices get no address."', [[10.6, 12.6]], 3, 'The DHCP range has 50 addresses. With 60 guests it is empty.'], ['"The scanner on floor 2 loses its link."', [[7.55, 7.7], [8.3, 8.45], [9.45, 9.55], [11.9, 12.1], [13.05, 13.2], [16.8, 17.1]], 2, 'The cable hangs in the lift shaft and gets pulled along. That happens more often than you would think.']], k = 0, pick = -1, out = air(), bs = row([]);
    function draw() { var X = function (h) { return 10 + (h - 0) * 340 / 24; }, g = ''; for (var h = 0; h <= 24; h += 6) g += '<line x1="' + X(h) + '" x2="' + X(h) + '" y1="4" y2="212" stroke="#cdb98d" stroke-width="1"/><text x="' + X(h) + '" y="230" text-anchor="' + (h === 0 ? 'start' : h === 24 ? 'end' : 'middle') + '" font-size="13" fill="#6b5438">' + h + ':00</text>';
      var bar = function (y, L, c, t) { return '<text x="10" y="' + (y - 4) + '" font-size="13" font-weight="700" fill="#4a3a28">' + t + '</text><rect x="10" y="' + y + '" width="340" height="16" rx="5" fill="#dcc391"/>' + L.map(function (x) { return '<rect x="' + X(x[0]) + '" y="' + y + '" width="' + Math.max(3, X(x[1]) - X(x[0])) + '" height="16" rx="2" fill="' + c + '"/>'; }).join(''); };
      g += bar(18, P[k][1], C.red, 'The fault'); E.forEach(function (e, i) { g += bar(62 + i * 40, e[1], e[2], e[0]); });
      out.innerHTML = svg(360, 236, 'A day with the times of the fault and of four events', g, '38rem') + (pick < 0 ? verdict('nf', 'What always happens at the same time?', 'Compare the red marks with the rows below them.') : pick === P[k][2] ? verdict('ok', E[pick][0] + '.', P[k][3]) : verdict('bad', 'Not this one.', 'The fault also comes when "' + E[pick][0] + '" isn\'t happening, or the other way round.'));
      bs.innerHTML = ''; E.forEach(function (e, i) { var b = btn(e[0], function () { pick = i; draw(); }); b.setAttribute('aria-pressed', pick === i); bs.appendChild(b); }); }
    box.appendChild(opts(P.map(function (p) { return p[0]; }), function (i) { k = i; pick = -1; draw(); }, 0)); box.appendChild(out); box.appendChild(bs); draw();
  });

  /* ---------------------------------------------------------------- ring */
  KTLAB.custom('capture-ring', function (box) {
    var sz = 100, n = 20, mb = 20, cut = 0, call = 4, out = air();
    function draw() { var rate = mb / 8 * (cut ? 0.12 : 1), sec = sz * n / rate, h = sec / 3600, ok = h >= call, a = 0, g = ''; for (var i = 0; i < n; i++) { var x = 180 + 82 * Math.cos((i / n) * 6.283 - 1.57), y = 100 + 82 * Math.sin((i / n) * 6.283 - 1.57), age = ((n - i) % n) * sec / n / 3600, hit = call >= age && call < age + h / n; g += '<circle cx="' + x + '" cy="' + y + '" r="' + Math.max(3.5, Math.min(12, 230 / n)) + '" fill="' + (i === 0 ? C.persimmon : hit ? C.red : C.teal) + '"/>'; }
      out.innerHTML = svg(360, 200, 'A ring of ' + n + ' files', g + '<text x="180" y="96" text-anchor="middle" font-size="20" font-weight="700" fill="#4a3a28">' + (h >= 48 ? Math.round(h / 24) + ' days' : h >= 1 ? h.toFixed(1) + ' h' : Math.round(h * 60) + ' min') + '</text><text x="180" y="116" text-anchor="middle" font-size="13" fill="#6b5438">back in time</text>', '26rem') + pre('sudo tcpdump -i eth0 -w trap.pcap -C ' + sz + ' -W ' + n + (cut ? ' -s 128' : '')) + verdict(ok ? 'ok' : 'bad', ok ? 'The fault is still in the ring.' : 'Too late: overwritten.', (ok ? 'It sits in the red file. ' : 'More files, larger files, or less per packet. ') + 'Space on the disk: ' + (sz * n >= 1000 ? (sz * n / 1000).toFixed(1) + ' GB' : sz * n + ' MB') + '. Orange is the file being written right now.'); }
    slide(box, 'Files (-W)', 5, 60, 1, n, function (v) { return v; }, function (v) { n = v; draw(); }); slide(box, 'Size of a file (-C)', 20, 500, 20, sz, function (v) { return v + ' MB'; }, function (v) { sz = v; draw(); }); slide(box, 'Traffic on the line, on average', 1, 200, 1, mb, function (v) { return v + ' Mbit/s'; }, function (v) { mb = v; draw(); }); slide(box, 'Somebody calls you after', 0, 72, 1, call, function (v) { return v + ' hours'; }, function (v) { call = v; draw(); }); box.appendChild(opts(['Whole packets', 'Only the first 128 bytes'], function (i) { cut = i; draw(); }, 0)); box.appendChild(out); draw();
  });

  /* ---------------------------------------------------------------- evidence */
  KTLAB.custom('evidence-board', function (box) {
    var W = ['Network', 'Server program', 'Name server', 'Laptop'], P = [
      { q: 'Case 1: the order list', e: ['SYN to SYN-ACK: 11 ms', 'ACK for the question: after 11 ms', 'First byte of the answer: after 4.3 s'], on: 1, w: 'The question arrived at once, the answer took its time. The program was thinking, or waiting for a database.' },
      { q: 'Case 2: every first click', e: ['Every first visit takes 5.0 s longer, the second is quick', 'In the capture: two DNS questions, 5 s apart, to two servers', 'The connection itself: 9 ms'], on: 2, w: 'The first name server doesn\'t answer. After 5 seconds the laptop asks the second one, and then remembers the answer.' },
      { q: 'Case 3: the film', e: ['Retransmissions: 3% of all packets', 'mtr: 3% loss from hop 4 up to the end', 'The server in its own network: quick'], on: 0, w: 'Loss up to the end, and the server is quick close by. This time, it really is the network.' },
      { q: 'Case 4: only Ben', e: ['Anna at the desk next to him: all quick', 'Ben with Anna\'s cable: still slow', 'Ben: 98% processor, an update is running'], on: 3, w: 'Same network, same server, same cable. What is left is Ben\'s laptop.' }], k = 0, pick = -1, out = air(), bs = row([]);
    function draw() { var p = P[k]; out.innerHTML = '<div class="cn-three" style="margin-top:.8rem">' + p.e.map(function (e, i) { return '<div style="background:#fbf0da;border-radius:6px;padding:12px;border-top:5px solid ' + [C.lake, C.mustard, C.plum][i] + '">' + e + '</div>'; }).join('') + '</div>' + (pick < 0 ? verdict('nf', 'Whom do you suspect?', 'Each clue rules somebody out.') : pick === p.on ? verdict('ok', W[pick] + '.', p.w) : verdict('bad', 'The evidence doesn\'t fit.', 'Read the clues again. One of them clears the ' + W[pick].toLowerCase() + '.'));
      bs.innerHTML = ''; W.forEach(function (w, i) { var b = btn(w, function () { pick = i; draw(); }); b.setAttribute('aria-pressed', pick === i); bs.appendChild(b); }); }
    box.appendChild(opts(P.map(function (p) { return p.q; }), function (i) { k = i; pick = -1; draw(); }, 0)); box.appendChild(out); box.appendChild(bs); draw();
  });

  /* ---------------------------------------------------------------- question and receipt */
  KT3D.lab('receipt-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: R.at('t_laptop', -3.8, 1.5, 'persimmon', 'Anna', ['Anna\'s laptop', 'She only sees one thing: it takes 4 seconds.'], { s: 1 }), srv: R.at('t_server', 3.6, 1.0, 'teal', 'server', ['The server', 'Its operating system sends the receipt, its program the answer.'], { s: 1 }), sig: R.at('t_sigbox', 0, 0.2, 'mustard', 'router', ['A station on the way', 'It passes on what comes along.'], { s: 0.8 }),
    clk: R.at('t_drum', 0.5, 3.0, 'plum', 'clock: 0 ms', ['The clock of the capture', 'It shows the time since the question.'], { s: 0.8 }), q: R.at('t_wagon', -3.0, 1.6, 'persimmon', 'question', ['GET /list', 'The question for the order list.'], { vis: 0, s: 0.9 }), a: R.at('t_letter', 3.0, 2.2, 'moss', 'ACK: it has arrived', ['The receipt', 'Sent by the operating system at once, without asking the program.'], { vis: 0, s: 1.2 }), r: R.at('t_wagon', 3.0, 1.6, 'teal', 'answer', ['The answer', 'Comes from the program.'], { vis: 0, s: 0.9 })
  }, R.line({ l1: [-3.4, 1.6], l2: [3.3, 1.6] }, [['l1', 'l2', 'grey']])), scenes: [
    { tab: 'The server thinks', start: ['Anna opens the order list', 'It takes 4.3 seconds. "The network!"'], steps: [
      { t: 'The question travels', p: '6 milliseconds to the server.', do: { q: { vis: 1, x: 2.7 }, clk: { tag: 'clock: 6 ms' } } },
      { t: 'The receipt comes back at once', p: 'ACK. The network has done its work, there and back, in 12 milliseconds.', do: { q: { vis: 0 }, a: { vis: 1, x: -2.9 }, clk: { tag: 'clock: 12 ms' } } },
      { t: 'Silence', p: 'Nothing is on the rails. The program is searching in its database.', do: { srv: { idle: 'shake' }, clk: { tag: 'clock: 4,300 ms', tone: 'red' } }, pop: ['red', 'Flow broken: nobody answers', 'The rails are empty. So it can\'t be the rails.', 'next', 'And then?'] },
      { t: 'The answer', p: '6 milliseconds back. Of 4.3 seconds, the network needed 0.012.', do: { srv: { idle: '' }, r: { vis: 1, x: -2.0 }, a: { vis: 0 }, clk: { tag: 'clock: 4,306 ms' } } }
    ] },
    { tab: 'The question is lost', start: ['The same page, the same waiting', 'But this time the capture looks different.'], steps: [
      { t: 'The question travels', p: 'It gets as far as the router.', do: { q: { vis: 1, x: 0 }, clk: { tag: 'clock: 3 ms' } } },
      { t: 'It never arrives', p: 'No receipt.', do: { q: { idle: 'shake', tone: 'red', tag: 'lost' }, sig: { tint: 'red' } }, pop: ['red', 'Flow broken: no receipt', 'Without an ACK, TCP waits and then sends it again.', 'next', 'Once more'] },
      { t: 'A repetition', p: 'After 200 ms, then after 400, then 800. In the capture: [TCP Retransmission].', do: { q: { x: -2.6, idle: '', tone: 'mustard', tag: 'question, 4th time' }, clk: { tag: 'clock: 3,000 ms' }, sig: { tint: 'mustard' } } },
      { t: 'Now with a receipt', p: 'This time the waiting really was the fault of the network.', do: { q: { x: 2.7 }, a: { vis: 1, x: -2.9 }, clk: { tag: 'clock: 3,012 ms' } } }
    ] },
    { tab: 'Somebody hangs up', set: { q: { tag: 'long download', x: 0, vis: 1 } }, start: ['A long report', 'It breaks off after 60 seconds. Always.'], steps: [
      { t: 'The connection stands', p: 'Packets go to and fro, everything is quick.', do: { q: { x: 1.4 }, clk: { tag: 'clock: 12 ms' } } },
      { t: 'After exactly 60 seconds', p: 'A FIN comes. In the capture you see from whom: from the server\'s address.', do: { a: { vis: 1, x: -2.9, tag: 'FIN: goodbye', tone: 'red' }, q: { vis: 0 }, clk: { tag: 'clock: 60,000 ms', tone: 'red' } }, pop: ['red', 'Flow broken: hung up', 'Round numbers don\'t come from cables. They come from settings.', 'next', 'So, where?'] },
      { t: 'Ask the one who sent it', p: 'A proxy waits 60 seconds at most. Raise its limit, or make the report quicker.', do: { srv: { idle: 'glow' }, a: { vis: 0 } } }
    ] }
  ] });

  /* ---------------------------------------------------------------- a report */
  KTINFO.sheet('good-report', { title: 'A report that helps', sub: 'Six lines. Each of them saves a question.', c: 'mustard', blocks: [
    { path: [['What', 'What exactly doesn\'t work, and what does', '"/list takes 4.3 s, / takes 14 ms"', 'persimmon'], ['When', 'Since when, how often, with time zone', '"Since Monday, 11 January, 8:00 UTC, every time"', 'mustard'], ['Who', 'One, some, everybody. And from where', '"All 11 people in the office, and Lena at the harbour"', 'teal'], ['Measured', 'From where to where, with numbers', '"10.1.0.100 to 10.4.0.80, ACK after 12 ms, first byte after 4.3 s"', 'lake'], ['Ruled out', 'What you have tested already', '"Loss, distance, new switch: all fine"', 'plum'], ['Next step', 'What you would like, and what you can offer', '"Please look at the query. I can capture in front of the database"', 'moss']] },
    { title: 'And what doesn\'t belong in it', head: ['Better not', 'Better'], table: [['"It\'s urgent!!!"', '"11 people can\'t take any orders"'], ['"Your server is broken"', '"The answer comes after 4.3 s"'], ['A photo of the screen', 'The text, and the capture as a file'], ['"It\'s not the network."', '"The network needs 12 ms of it"']] },
    { note: 'Passwords, keys and the data of customers don\'t belong into a report. A capture may contain all three: cut it down before you send it.' }
  ] });

  /* ---------------------------------------------------------------- the card */
  KTINFO.sheet('oncall-card', { title: 'It is 3 am', sub: 'Breathe. Then from the top to the bottom.', c: 'red', blocks: [
    { title: 'The first five minutes', path: [['Who is affected?', 'One, a room, a site, everybody', 'Look at what they have in common', 'lake'], ['What was changed?', 'Change log, `show archive`, `git log`', 'If something was: take it back first, think later', 'persimmon'], ['What do the machines say?', 'Monitoring, `show logging`', 'The first message counts, not the last', 'mustard']] },
    { title: 'Station by station', head: ['Look', 'Command', 'Frequent faults'], table: [['Light, link', '`show interfaces status`', 'Cable, port shut down, err-disabled'], ['VLAN, trunk', '`show vlan brief`, `show interfaces trunk`', 'Wrong VLAN, missing on the trunk'], ['Address', '`ip addr`, `ip route`', 'DHCP, relay, wrong gateway'], ['Way', '`show ip route`, `mtr`', 'No neighbour, no way back'], ['Filter, NAT', '`show ip access-lists`, `show ip nat translations`', 'Order of the lines, network forgotten'], ['Name', '`dig`', 'Old address, server silent'], ['Port, program', '`nc -vz`, `ss -tln`, `curl -v`', 'Not started, only on 127.0.0.1'], ['Certificate', '`openssl s_client`', 'Expired, wrong name, chain missing']] },
    { note: 'Stuck for 30 minutes? Call somebody. That isn\'t a weakness, it is in every good on-call plan.' }
  ] });
})();
