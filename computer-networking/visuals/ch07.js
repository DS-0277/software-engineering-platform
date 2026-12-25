/* Chapter 7: IPv4 addresses and subnets. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 }, ip = function () { return window.NET && NET.ip; };
  var num = function (a) { var p = a.split('.'); return ((+p[0]) * 16777216 + (+p[1]) * 65536 + (+p[2]) * 256 + (+p[3])); }, txt = function (n) { return [16777216, 65536, 256, 1].map(function (d) { return Math.floor(n / d) % 256; }).join('.'); };
  var size = function (l) { return Math.pow(2, 32 - l); }, net = function (n, l) { return Math.floor(n / size(l)) * size(l); }, mask = function (l) { return txt(4294967296 - size(l)); }, use = function (l) { return l > 30 ? size(l) : size(l) - 2; }, big = function (n) { return n.toLocaleString('en-US'); };
  var okIp = function (s) { return /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(s) && s.split('.').every(function (x) { return +x < 256; }); };
  var range = function (label, min, max, v, f) { var x = el('input', { type: 'range', min: min, max: max, value: v, 'aria-label': label, oninput: function () { f(+x.value); } }); return x; };

  KTLAB.custom('mask-slider', function (box) {
    var a = '192.168.10.77', l = 24, other = ['192.168.10.12', '192.168.10.100', '192.168.10.200', '192.168.11.5', '192.168.200.1', '10.0.0.8'];
    var bits = el('div', { class: 'cn-32', 'aria-hidden': 'true' }), out = el('div', { class: 'cn-vals ip', 'aria-live': 'polite' }), who = el('div', { class: 'cn-who' }), lab = el('b'), sl = range('Prefix length', 8, 30, l, function (v) { l = v; draw(); });
    var seg = KTLAB.seg(['192.168.10.77', '10.1.200.3', '172.16.33.40'], function (i) { a = ['192.168.10.77', '10.1.200.3', '172.16.33.40'][i]; other = [['192.168.10.12', '192.168.10.100', '192.168.10.200', '192.168.11.5', '192.168.200.1', '10.0.0.8'], ['10.1.200.9', '10.1.200.130', '10.1.210.4', '10.1.3.3', '10.200.0.1', '11.0.0.1'], ['172.16.33.60', '172.16.33.200', '172.16.40.1', '172.16.90.9', '172.20.0.5', '192.168.1.1']][i]; draw(); });
    box.appendChild(seg); box.appendChild(el('div', { class: 'cn-range' }, [el('label', { class: 'cn-lab' }, [el('span', { text: 'Prefix' }), lab]), sl])); box.appendChild(bits); box.appendChild(out); box.appendChild(el('p', { class: 'hb-intro', text: 'Who lives in the same network?' })); box.appendChild(who); seg.set(0);
    function draw() {
      if (!lab) return; lab.textContent = '/' + l; sl.value = l; bits.innerHTML = ''; var n = num(a), b = n.toString(2).padStart(32, '0'), p = a.split('.');
      p.forEach(function (o, k) { var by = el('div', {}, [el('small', { text: o })]), r = el('span'); for (var i = 0; i < 8; i++) r.appendChild(el('i', { class: k * 8 + i < l ? 'n' : 'h', text: b[k * 8 + i] })); by.appendChild(r); bits.appendChild(by); });
      out.innerHTML = '<div><small>Mask</small><b>' + mask(l) + '</b></div><div><small>Network</small><b>' + txt(net(n, l)) + '/' + l + '</b></div><div><small>First to last</small><b>' + txt(net(n, l) + 1) + '</b><span>to ' + txt(net(n, l) + size(l) - 2) + '</span></div><div><small>Broadcast</small><b>' + txt(net(n, l) + size(l) - 1) + '</b></div><div><small>Room for</small><b>' + big(use(l)) + '</b><span>devices</span></div>';
      who.innerHTML = ''; other.forEach(function (x) { var y = net(num(x), l) === net(n, l); who.appendChild(el('span', { class: y ? 'in' : 'out', text: x + (y ? ': near' : ': far') })); });
    }
    draw();
  });

  var W = { x: -2.7, z: 2.75, vis: 0 };
  var base = function () { return Object.assign({ anna: R.at('t_laptop', -4, 2.1, 'persimmon', 'Anna, .10.10', ['Anna\'s laptop', '192.168.10.10/24, gateway 192.168.10.1'], { s: 0.9 }), ben: R.at('t_laptop', -4, -0.4, 'plum', 'Ben, .10.20', ['Ben\'s computer', '192.168.10.20/24'], { s: 0.85 }), yard: R.at('t_yard', -1.6, 0.6, 'cream', 'switch', null, { s: 0.85 }), box: R.at('t_sigbox', 1.1, 0.6, 'teal', 'router, .10.1', ['The router', 'It has one address in each network: 192.168.10.1 and 10.0.0.1'], { s: 0.9 }), srv: R.at('t_server', 4, 0.7, 'lake', 'server, 10.0.0.80', ['The server', 'It lives in another network.']), card: R.at('t_card', 0.9, 3.2, 'cream', 'To: ?', null, { vis: 0, s: 0.9 }) }, R.line({ a: [-4, 2.1], b: [-4, -0.4], s: [-1.6, 0.6], r: [1.1, 0.6], v: [4, 0.7] }, [['a', 's'], ['b', 's'], ['s', 'r', 'teal'], ['r', 'v', 'lake']]), R.train('w', W)); };
  KT3D.lab('near-far-3d', { set: 'layout', view: V, actors: base(), scenes: [
    { tab: 'Near', start: ['Anna to Ben', 'Both live in 192.168.10.0/24.'], steps: [
      { t: 'Compare', p: 'Anna lays her mask over both addresses: 192.168.10 and 192.168.10. The same: near.', do: { anna: { idle: 'glow' }, card: { vis: 1, tag: 'near: straight to Ben', tone: 'moss' } } },
      { t: 'One wagon, straight to Ben', p: 'Target IP: Ben. Target MAC: Ben.', do: Object.assign({ anna: { idle: '' } }, R.go('w', { x: -1.6, z: 2.1 }, { W: { vis: 1 }, P: { vis: 1 }, L: { vis: 1, tag: 'MAC: Ben' } })) },
      { t: 'There', p: 'The switch leads the wagon to Ben. The router hasn\'t noticed anything.', do: Object.assign({ ben: { idle: 'glow' } }, R.go('w', { x: -2.9, z: 0.9 })) }
    ] },
    { tab: 'Far', start: ['Anna to the server', 'The server has the address 10.0.0.80.'], steps: [
      { t: 'Compare', p: '192.168.10 and 10.0.0: not the same. So the wagon has to go to the gateway.', do: { anna: { idle: 'glow' }, card: { vis: 1, tag: 'far: to the gateway', tone: 'mustard' } } },
      { t: 'The first piece', p: 'In the wagon lies the letter for the server. But the sign on the wagon says: router.', do: Object.assign({ anna: { idle: '' } }, R.go('w', { x: -0.2, z: 2 }, { W: { vis: 1 }, P: { vis: 1 }, L: { vis: 1, tag: 'MAC: router' } })) },
      { t: 'A new wagon', p: 'The router takes the letter out, reads the target IP, lowers the TTL to 63 and puts the letter on a new wagon.', do: Object.assign({ box: { idle: 'glow' } }, R.go('w', { x: 1.9, z: 2 }, { W: { tint: 'lake' }, L: { tag: 'MAC: server' } })) },
      { t: 'There', p: 'The IP addresses in the letter are the same as at the start.', do: Object.assign({ box: { idle: '' }, srv: { idle: 'glow' } }, R.go('w', { x: 3.1, z: 2 })) }
    ] },
    { tab: 'No gateway', start: ['The gateway is missing', 'Anna has only an address and a mask.'], steps: [
      { t: 'Compare', p: 'The server is far. So: to the gateway. But which one?', do: { anna: { idle: 'shake', tag: 'gateway: none', tone: 'red' }, card: { vis: 1, tag: 'far: to ... ?', tone: 'red' } }, pop: ['red', 'Flow broken: network is unreachable', 'The packet never leaves the laptop. Ben can still be reached, because he is near.', 0, 'Enter 192.168.10.1'] }
    ] },
    { tab: 'Wrong mask', start: ['A mask that is too short', 'Anna has 255.0.0.0 with the address 10.0.5.10. The server has 10.0.0.80.'], set: { anna: { tag: 'Anna, 10.0.5.10/8' }, box: { tag: 'router, 10.0.5.1' } }, steps: [
      { t: 'Compare', p: 'With /8, only the first number counts: 10 and 10. Anna thinks the server is near.', do: { card: { vis: 1, tag: 'near? really?', tone: 'mustard' } } },
      { t: 'She calls into her own network', p: '"Who has 10.0.0.80?" The question reaches everybody here, but it doesn\'t pass the router.', do: { yard: { idle: 'glow' }, ben: { idle: 'shake' }, box: { idle: 'shake' } }, pop: ['red', 'Flow broken: nobody answers', 'She doesn\'t even try the gateway. With the right mask /24, the server would be far, and the packet would go to the router.', 0, 'Correct the mask'] }
    ] }
  ] });

  KTLAB.custom('subnet-bench', function (box) {
    var a = '172.16.45.77', l = 27, inp = el('input', { type: 'text', value: a, spellcheck: 'false', 'aria-label': 'Address', class: 'cn-inp', oninput: function () { if (okIp(inp.value.trim())) { a = inp.value.trim(); draw(); } else out.innerHTML = '<p class="hb-note bad">Four numbers from 0 to 255 with dots between them.</p>'; } }), lab = el('b'), sl = range('Prefix length', 1, 30, l, function (v) { l = v; draw(); }), out = el('div', { 'aria-live': 'polite' });
    box.appendChild(el('div', { class: 'cn-range' }, [el('label', { class: 'cn-lab' }, [el('span', { text: 'Address' }), inp]), el('label', { class: 'cn-lab' }, [el('span', { text: 'Prefix' }), lab]), sl])); box.appendChild(out);
    box.appendChild(el('div', { class: 'kl-row' }, [['172.16.45.77', 27], ['10.20.45.200', 20], ['192.168.7.130', 26], ['10.77.3.3', 11]].map(function (x) { return el('button', { type: 'button', class: 'btn small', text: x[0] + '/' + x[1], onclick: function () { a = inp.value = x[0]; l = x[1]; draw(); } }); })));
    function draw() {
      lab.textContent = '/' + l; sl.value = l; var k = Math.floor((l - 1) / 8), p = a.split('.').map(Number), m = +mask(l).split('.')[k], bs = 256 - m, at = Math.floor(p[k] / bs) * bs, N = net(num(a), l), B = N + size(l) - 1, names = ['first', 'second', 'third', 'fourth'], many = 256 / bs, h = '';
      var step = function (n, t, x) { return '<div class="cn-step"><b>' + n + '</b><div><strong>' + t + '</strong><span>' + x + '</span></div></div>'; };
      h += step(1, 'The mask is ' + mask(l), 'The interesting byte is the ' + names[k] + ' one: <b>' + m + '</b>.'); h += step(2, 'Block size ' + bs, '256 minus ' + m + ' is ' + bs + '. So there are ' + many + (many === 1 ? ' block' : ' blocks') + ' in this byte.');
      h += step(3, p[k] + ' lies in the block from ' + at + ' to ' + (at + bs - 1), 'So the network is <b>' + txt(N) + '/' + l + '</b>.'); h += step(4, 'The next block begins at ' + (at + bs > 255 ? '256' : at + bs), 'One address before it is the broadcast address: <b>' + txt(B) + '</b>.');
      var bar = ''; if (many <= 32) for (var i = 0; i < many; i++) bar += '<i class="' + (i * bs === at ? 'on' : '') + '">' + (many <= 16 ? i * bs : '') + '</i>'; else bar = '<i class="on" style="flex:none;width:100%">' + at + ' to ' + (at + bs - 1) + ', one of ' + many + ' blocks</i>';
      out.innerHTML = '<div class="cn-steps">' + h + '</div><div class="cn-blocks' + (many === 16 ? ' many' : '') + '">' + bar + '</div><div class="cn-vals"><div><small>Usable</small><b>' + txt(N + 1) + '</b><span>to ' + txt(B - 1) + '</span></div><div><small>Room for</small><b>' + big(use(l)) + '</b><span>devices, ' + (32 - l) + ' host bits</span></div></div>';
    }
    draw();
  });

  KTLAB.custom('vlsm-plan', function (box) {
    var N = [['Guests', 50, '#8f6207'], ['Office', 100, '#1f6f78'], ['Cameras', 10, '#74508c'], ['Workshop', 20, '#a8492d'], ['Link', 2, '#4d6b2f']], pre = [26, 25, 26, 26, 26], mode = 0, out = el('div', { 'aria-live': 'polite' }), rows = el('div', { class: 'cn-need' }), seg = KTLAB.seg(['As they were asked for', 'Largest first'], function (i) { mode = i; draw(); });
    box.appendChild(rows); box.appendChild(seg); box.appendChild(out); seg.set(0);
    N.forEach(function (n, i) { var s = el('select', { 'aria-label': 'Size for ' + n[0], onchange: function () { pre[i] = +s.value; draw(); } }, [24, 25, 26, 27, 28, 29, 30].map(function (l) { return el('option', { value: l, text: '/' + l + ', ' + use(l) + ' usable' }); })); s.value = pre[i]; rows.appendChild(el('label', {}, [el('i', { style: 'background:' + n[2] }), el('span', { text: n[0] + ': ' + n[1] }), s])); });
    function plan() { var L = N.map(function (n, i) { return i; }); if (mode) L.sort(function (a, b) { return pre[a] - pre[b]; }); var at = 0, P = []; L.forEach(function (i) { var z = size(pre[i]); at = Math.ceil(at / z) * z; P.push([i, at, z]); at += z; }); return P; }
    function draw() {
      if (!out) return; var P = plan(), small = N.filter(function (n, i) { return use(pre[i]) < n[1]; }), over = P.filter(function (p) { return p[1] + p[2] > 256; }), end = 0, h = '<div class="cn-space">', list = '';
      P.forEach(function (p) { if (p[1] >= 256) return; if (p[1] > end) h += '<i class="gap" style="width:' + (p[1] - end) / 2.56 + '%"></i>'; h += '<i style="width:' + Math.min(p[2], 256 - p[1]) / 2.56 + '%;background:' + N[p[0]][2] + '"></i>'; end = Math.min(256, p[1] + p[2]); }); h += '</div><div class="cn-scale"><span>.0</span><span>.64</span><span>.128</span><span>.192</span><span>.255</span></div>';
      P.forEach(function (p) { var n = N[p[0]], bad = p[1] + p[2] > 256 || use(pre[p[0]]) < n[1]; list += '<div class="' + (bad ? 'bad' : '') + '"><i style="background:' + n[2] + '"></i><b>' + n[0] + '</b><code>' + (p[1] + p[2] > 256 ? 'no room left' : '10.10.0.' + p[1] + '/' + pre[p[0]]) + '</code><span>' + (use(pre[p[0]]) < n[1] ? 'too small for ' + n[1] : (use(pre[p[0]]) - n[1]) + ' left') + '</span></div>'; });
      var win = !small.length && !over.length; out.innerHTML = h + '<div class="cn-plan-l">' + list + '</div><p class="hb-note' + (win ? '' : ' bad') + '">' + (win ? '<b>Everything fits.</b> ' + (256 - end) + ' addresses at the end are still free.' : small.length ? small[0][0] + ' needs a larger network.' : mode ? 'It is still too much for 256 addresses. Which network is larger than it has to be?' : 'Something falls off the end. Look at the hatched gaps: a large block can\'t begin just anywhere. Choose smaller sizes, and then try the other order.') + '</p>'; box._test = { win: win };
    }
    draw();
  });

  KTINFO.sheet('address-map', { title: 'The IPv4 address map', sub: 'What the first numbers tell you.', c: 'mustard', blocks: [
    { title: 'Inside your own walls', cards: [
      { op: 'Private', title: '10.0.0.0/8', text: '16.7 million addresses. Large companies and clouds.', c: 'teal' }, { op: 'Private', title: '172.16.0.0/12', text: 'From 172.16 to 172.31. Docker likes to use it.', c: 'teal' }, { op: 'Private', title: '192.168.0.0/16', text: 'Homes and small offices.', c: 'teal' }
    ] },
    { title: 'With a job of their own', cards: [
      { op: 'Loopback', title: '127.0.0.0/8', text: 'This computer itself. Never seen on a cable.', c: 'plum' }, { op: 'Link-local', title: '169.254.0.0/16', text: 'Nobody gave me an address, so I made one up.', c: 'persimmon' }, { op: 'Shared', title: '100.64.0.0/10', text: 'Between a provider and its customers. The provider translates.', c: 'mustard' },
      { op: 'Multicast', title: '224.0.0.0/4', text: 'One sender, a group of receivers. From 224 to 239.', c: 'lake' }, { op: 'Examples', title: '192.0.2.0/24', text: 'Also 198.51.100.0/24 and 203.0.113.0/24. For manuals and courses.', c: 'moss' }, { op: 'Default', title: '0.0.0.0', text: 'In a route: everything. In a program: listen on all my addresses.', c: 'walnut' }
    ] },
    { note: 'Everything else below 224 is public: unique in the whole world, and given out by five regional registries.' }
  ] });

  KTLAB.custom('subnet-drill', function (box) {
    var lv = 0, clock = 0, Q = null, right = 0, done = 0, row = 0, best = 0, left = 0, timer = 0, head = el('div', { class: 'cn-vals' }), body = el('div'), seg = KTLAB.seg(['Easy: last number', 'Hard: any place', 'With names of masks'], function (i) { lv = i; next(); });
    var rnd = function (n) { return Math.floor(Math.random() * n); }, one = function (L) { return L[rnd(L.length)]; };
    function wrongs(ans, pool) { var o = [ans]; pool = pool.filter(function (x, i) { return x !== ans && pool.indexOf(x) === i; }); while (o.length < 4 && pool.length) o.push(pool.splice(rnd(pool.length), 1)[0]); return o.sort(function () { return Math.random() - 0.5; }); }
    function make() {
      var l = lv === 1 ? 9 + rnd(22) : 25 + rnd(6), a = one([10 * 16777216 + rnd(16777216), 172 * 16777216 + (16 + rnd(16)) * 65536 + rnd(65536), 192 * 16777216 + 168 * 65536 + rnd(65536)]), N = net(a, l), z = size(l), B = N + z - 1; if (a === N) a++; if (a === B) a--; var k = Math.floor((l - 1) / 8), m = +mask(l).split('.')[k], bs = 256 - m, by = txt(a).split('.')[k], at = Math.floor(by / bs) * bs, names = ['first', 'second', 'third', 'fourth'], shown = lv === 2 ? ' with the mask ' + mask(l) : '/' + l;
      var how = 'The mask is ' + mask(l) + ', so the block size is ' + bs + ' in the ' + names[k] + ' number. ' + by + ' lies in the block from ' + at + ' to ' + (at + bs - 1) + '. '; var kind = rnd(lv === 2 ? 5 : 6);
      if (kind === 0) return { q: 'What is the network address of ' + txt(a) + shown + '?', a: txt(N), o: wrongs(txt(N), [txt(N + z), txt(Math.max(0, N - z)), txt(net(a, Math.max(8, l - 1))), txt(net(a, l + 1)), txt(N + 1), txt(net(a, 24))]), w: how + 'Everything behind it is 0: ' + txt(N) + '.' };
      if (kind === 1) return { q: 'What is the broadcast address of ' + txt(a) + shown + '?', a: txt(B), o: wrongs(txt(B), [txt(B + z), txt(B - 1), txt(B + 1), txt(net(a, 24) + 255), txt(N + z / 2 - 1)]), w: how + 'The next block begins at ' + txt(B + 1) + '. One before it is ' + txt(B) + '.' };
      if (kind === 2) return { q: 'Which is the last usable address in the network of ' + txt(a) + shown + '?', a: txt(B - 1), o: wrongs(txt(B - 1), [txt(B), txt(B + 1), txt(B - 2), txt(N + 1), txt(B + z - 1)]), w: how + 'Broadcast is ' + txt(B) + ', and one before it is ' + txt(B - 1) + '.' };
      if (kind === 3) { var L = lv === 1 ? 16 + rnd(15) : l; return { q: 'How many devices fit into a network' + (lv === 2 ? ' with the mask ' + mask(L) : ' with /' + L) + '?', a: big(use(L)), o: wrongs(big(use(L)), [big(size(L)), big(use(L - 1)), big(use(Math.min(30, L + 1))), big(size(L) - 1), String(L), big(size(L - 1))]), w: (32 - L) + ' host bits are ' + big(size(L)) + ' addresses. Minus the network address and the broadcast address: ' + big(use(L)) + '.' }; }
      if (kind === 4) { var need = 3 + rnd(lv === 1 ? 2000 : 122), F = 30; while (use(F) < need) F--; var f = function (x) { return lv === 2 ? mask(x) : '/' + x; }; return { q: 'What is the smallest network with room for ' + need + ' devices?', a: f(F), o: wrongs(f(F), [f(F - 1), f(F + 1), f(F - 2), f(Math.min(30, F + 2))]), w: f(F) + ' has ' + big(use(F)) + ' usable addresses. ' + (F < 30 ? 'The next smaller one has only ' + big(use(F + 1)) + '.' : '') }; }
      return { q: 'Which mask is the same as /' + l + '?', a: mask(l), o: wrongs(mask(l), [mask(l - 1), mask(l + 1), mask(Math.max(8, l - 2)), mask(Math.min(30, l + 2)), mask(Math.max(8, l - 3))]), w: '/' + l + ' has ' + (l - k * 8) + ' ones in the ' + names[k] + ' byte, and that is ' + m + '.' };
    }
    function stats() { head.innerHTML = '<div><small>Right</small><b>' + right + ' of ' + done + '</b></div><div><small>In a row</small><b>' + row + '</b><span>best: ' + best + '</span></div><div><small>Clock</small><b>' + (clock ? left + ' s' : 'off') + '</b><span>' + (clock ? 'for this question' : 'take your time') + '</span></div>'; }
    function answer(x) { clearInterval(timer); timer = 0; done++; var ok = x === Q.a; if (ok) { right++; row++; best = Math.max(best, row); } else row = 0; [].forEach.call(body.querySelectorAll('.cn-opt'), function (b) { b.disabled = true; if (b.textContent === Q.a) b.classList.add('good'); else if (b.textContent === x) b.classList.add('bad'); }); body.appendChild(el('p', { class: 'hb-note' + (ok ? '' : ' bad'), 'aria-live': 'polite' }, [el('b', { text: ok ? 'Right. ' : x ? 'Not quite. ' : 'Time is up. ' }), document.createTextNode(Q.w)])); var b = el('button', { type: 'button', class: 'btn small run', text: 'Next question', onclick: next }); body.appendChild(el('div', { class: 'kl-row' }, [b])); if (x) b.focus({ preventScroll: true }); stats(); }
    function next() { if (!body) return; clearInterval(timer); timer = 0; Q = make(); body.innerHTML = ''; body.appendChild(el('p', { class: 'cn-q', text: Q.q })); body.appendChild(el('div', { class: 'cn-opts' }, Q.o.map(function (o) { return el('button', { type: 'button', class: 'cn-opt', text: o, onclick: function () { answer(o); } }); }))); if (clock) { left = lv === 1 ? 45 : 30; timer = setInterval(function () { if (!box.isConnected) return clearInterval(timer); left--; stats(); if (left <= 0) answer(''); }, 1000); } stats(); }
    var ck = el('button', { type: 'button', class: 'btn small', text: 'Clock: off', 'aria-pressed': 'false', onclick: function () { clock = clock ? 0 : 1; ck.textContent = 'Clock: ' + (clock ? 'on' : 'off'); ck.setAttribute('aria-pressed', String(!!clock)); next(); } });
    box.appendChild(seg); box.appendChild(head); box.appendChild(body); box.appendChild(el('div', { class: 'kl-row' }, [ck])); seg.set(0); box._test = { make: make }; next();
  });
})();
