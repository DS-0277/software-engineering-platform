/* Chapter 11: OSPF. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var num = function (a) { return a.split('.').reduce(function (n, x) { return n * 256 + (+x); }, 0); };

  var box = function (n, x, z, t) { return R.at('t_sigbox', x, z, t, n, ['Router ' + n, 'It only describes its own links. The rest it learns from the notes of the others.'], { s: 0.72 }); };
  KT3D.lab('every-box-draws-3d', { set: 'layout', view: V, actors: Object.assign({
    r1: box('R1', -3.9, 0.9, 'teal'), r2: box('R2', -0.9, -0.7, 'mustard'), r3: box('R3', -0.7, 2.9, 'plum'), r4: box('R4', 2.3, 0.9, 'lake'), net: R.at('t_cottage', 4.4, 2.5, 'persimmon', 'workshop', ['The workshop network', 'It is connected to R4.'], { s: 0.8 }),
    n1: R.at('t_letter', -2.7, 0, 'cream', 'hello', null, { vis: 0, s: 1.1 }), n2: R.at('t_letter', -2.5, 2.4, 'cream', '', null, { vis: 0, s: 1.1 }), n3: R.at('t_letter', 1, 0, 'cream', '', null, { vis: 0, s: 1.1 }), n4: R.at('t_letter', 1, 2.4, 'cream', '', null, { vis: 0, s: 1.1 }),
    map: R.at('t_board', -3.9, 3.1, 'oak', 'the map', ['The link-state database', 'All notes together. The same on every router.'], { vis: 0, s: 0.95 })
  }, R.line({ p1: [-3.9, 0.9], p2: [-0.9, -0.7], p3: [-0.7, 2.9], p4: [2.3, 0.9], p5: [4.4, 2.5] }, [['p1', 'p2'], ['p1', 'p3'], ['p2', 'p4'], ['p3', 'p4'], ['p4', 'p5', 'persimmon']])), scenes: [
    { tab: 'A map is made', start: ['Four routers are switched on', 'None of them knows who else is there.'], steps: [
      { t: 'Hello', p: 'Every 10 seconds on every line: I\'m here, my name is ... Whoever answers is a neighbour.', do: { n1: { vis: 1, tag: 'hello', tone: 'teal' }, n2: { vis: 1, tag: 'hello', tone: 'teal' }, n3: { vis: 1, tag: 'hello', tone: 'lake' }, n4: { vis: 1, tag: 'hello', tone: 'lake' } } },
      { t: 'R4 writes a note', p: '"I am R4, connected to R2, to R3 and to the workshop." This is an LSA.', do: { n1: { vis: 0 }, n2: { vis: 0 }, n3: { tag: 'note of R4', tone: 'persimmon' }, n4: { tag: 'note of R4', tone: 'persimmon' }, r4: { idle: 'glow' } } },
      { t: 'Passed on to everybody', p: 'R2 and R3 pass it on without changing anything. All the others do the same with their notes.', do: { r4: { idle: '' }, n3: { vis: 0 }, n4: { vis: 0 }, n1: { vis: 1, tag: 'note of R4', tone: 'persimmon' }, n2: { vis: 1, tag: 'note of R4', tone: 'persimmon' } } },
      { t: 'The map', p: 'Now each router has all four notes and draws the map from them. It is the same everywhere.', do: { n1: { vis: 0 }, n2: { vis: 0 }, map: { vis: 1, idle: 'glow' } } },
      { t: 'The shortest ways', p: 'R1 puts itself in the middle and looks for the cheapest way to each network. To the workshop, it goes over R2.', do: { map: { idle: '' }, r1: { idle: 'glow' }, track_p1_p2: { tint: 'moss' }, track_p2_p4: { tint: 'moss' }, track_p4_p5: { tint: 'moss' } } }
    ] },
    { tab: 'A line breaks', set: { map: { vis: 1 }, track_p1_p2: { tint: 'moss' }, track_p2_p4: { tint: 'moss' }, track_p4_p5: { tint: 'moss' } }, start: ['Everything works', 'R1 reaches the workshop over R2.'], steps: [
      { t: 'The line between R2 and R4 breaks', p: 'Both ends notice it at once.', do: { track_p2_p4: { vis: 0 }, r2: { idle: 'shake' }, r4: { idle: 'shake' } }, pop: ['red', 'Flow broken: R2 to R4', 'For a moment, packets to the workshop get lost at R2.', 'next', 'What happens now?'] },
      { t: 'New notes', p: 'R2 and R4 write new notes: this line is gone. They flood them to everybody.', do: { r2: { idle: '' }, r4: { idle: '' }, n1: { vis: 1, tag: 'new note of R2', tone: 'mustard' }, n4: { vis: 1, tag: 'new note of R4', tone: 'lake' } } },
      { t: 'Work it out again', p: 'Each router changes its map and looks for the ways again. After less than a second, everything runs over R3.', do: { n1: { vis: 0 }, n4: { vis: 0 }, map: { idle: 'glow', tag: 'the new map' }, track_p1_p2: { tint: null }, track_p1_p3: { tint: 'moss' }, track_p3_p4: { tint: 'moss' } } }
    ] }
  ] });

  KTLAB.custom('ospf-who', function (box) {
    var IF = [['g0/0', '192.168.1.1', 'office'], ['g0/1', '10.0.12.1', 'to R2'], ['g0/2', '10.1.13.1', 'to R3'], ['g0/3', '203.0.113.2', 'provider']], P = [['10.0.0.0', '0.0.255.255', 'The first two numbers have to be 10.0.'], ['10.0.0.0', '0.255.255.255', 'Only the first number has to be 10.'], ['10.0.12.1', '0.0.0.0', 'Everything has to match: exactly one interface.'], ['192.168.1.0', '0.0.0.255', 'The first three numbers have to match.'], ['0.0.0.0', '255.255.255.255', 'Nothing has to match: all interfaces. Convenient, but the provider\'s line takes part too!']], on = 0, quiet = true;
    var out = el('div', { 'aria-live': 'polite' }), chk = el('input', { type: 'checkbox', checked: 'checked', onchange: function () { quiet = chk.checked; draw(); } }), seg = KTLAB.seg(P.map(function (p) { return p[0] + ' ' + p[1]; }), function (i) { on = i; draw(); });
    box.appendChild(seg); box.appendChild(el('label', { class: 'cn-lab' }, [chk, el('span', { text: 'passive-interface g0/0' })])); box.appendChild(out);
    function draw() {
      if (!out) return; var p = P[on], h = '<div class="cn-key"><code>network ' + p[0] + ' ' + p[1] + ' area 0</code><span>' + p[2] + '</span></div><div class="cn-ifs">';
      IF.forEach(function (f) { var a = num(f[1]), n = num(p[0]), w = p[1].split('.'), ok = f[1].split('.').every(function (x, i) { return ((+x) | (+w[i])) === ((+p[0].split('.')[i]) | (+w[i])); }), q = ok && quiet && f[0] === 'g0/0'; h += '<div class="cn-plan-r ' + (ok ? 'on' : '') + '"><b>' + f[0] + '</b><code>' + f[1] + '</code><span>' + f[2] + '</span><em>' + (!ok ? 'doesn\'t take part' : q ? 'network announced, no hellos' : 'announced, looks for neighbours') + '</em></div>'; });
      out.innerHTML = h + '</div>';
    }
    seg.set(0); draw();
  });

  HARBOUR.steps('ospf-states', { tabs: [
    { tab: 'All goes well', intro: 'R1 and R2 have been connected with a cable.', cols: ['R1', 'R2'], steps: [
      ['R1', 'R2', 'Hello, I\'m 1.1.1.1', 'R2 now has R1 at Init: heard, but not yet mentioned.'], ['R2', 'R1', 'Hello, I\'m 2.2.2.2, I hear 1.1.1.1', 'R1 finds its own name in it: 2-Way.'], ['R1', 'R2', 'Hello, I hear 2.2.2.2', 'Now both are at 2-Way.'], ['R1', 'R2', 'Who begins? I\'m 1.1.1.1', 'ExStart. The higher name leads: R2.'], ['R2', 'R1', 'I have these notes: ...', 'Exchange. Only the headings, not the whole notes.'], ['R1', 'R2', 'Please send me the note of 3.3.3.3', 'Loading. Each asks for what it lacks.'], ['R2', 'R1', 'Here it is', 'Full. Both maps are the same.']] },
    { tab: 'One-sided', intro: 'Something throws away what R1 sends, for example a wrong filter.', cols: ['R1', 'R2'], steps: [
      ['R1', 'R2', 'Hello, I\'m 1.1.1.1', 'This one never arrives.', 'bad'], ['R2', 'R1', 'Hello, I\'m 2.2.2.2, I hear nobody', 'R1 hears R2, but isn\'t mentioned. It stays at Init.', 'bad'], ['R2', 'R1', 'Hello, I\'m 2.2.2.2, I hear nobody', 'Init for ever means: the other side doesn\'t hear me.', 'bad']] },
    { tab: 'Different MTU', intro: 'R1 has an MTU of 1400, R2 of 1500.', cols: ['R1', 'R2'], steps: [
      ['R1', 'R2', 'Hello', 'Small packets get through.'], ['R2', 'R1', 'Hello, I hear you', '2-Way.'], ['R2', 'R1', 'My lists. My MTU: 1500', 'R1 compares: larger than mine. It ignores the packet.', 'bad'], ['R2', 'R1', 'My lists. My MTU: 1500', 'Again and again. Both stay at ExStart, then start from the beginning.', 'bad']] }
  ] });

  KTLAB.custom('cost-map', function (box) {
    var N = { R1: [36, 100], R2: [120, 34], R3: [120, 166], R4: [226, 34], R5: [310, 100] }, L = [['R1', 'R2', 10], ['R1', 'R3', 10], ['R2', 'R4', 10], ['R2', 'R3', 5], ['R3', 'R5', 30], ['R4', 'R5', 10]], cut = {}, on = 0;
    var pic = el('div', { class: 'cn-costs' }), out = el('div', { 'aria-live': 'polite' }), lab = el('b'), sl = el('input', { type: 'range', min: 1, max: 60, value: 10, 'aria-label': 'Cost', oninput: function () { L[on][2] = +sl.value; draw(); } }), btn = el('button', { type: 'button', class: 'btn small', text: 'Cut this line', onclick: function () { cut[on] = !cut[on]; draw(); } });
    var seg = KTLAB.seg(L.map(function (l) { return l[0] + ' to ' + l[1]; }), function (i) { on = i; sl.value = L[i][2]; draw(); });
    box.appendChild(pic); box.appendChild(seg); box.appendChild(el('div', { class: 'cn-range' }, [el('label', { class: 'cn-lab' }, [el('span', { text: 'Cost' }), lab]), sl, btn])); box.appendChild(out);
    function spf() {
      var D = { R1: 0 }, P = { R1: [] }, done = {}, order = [];
      for (;;) { var c = null; Object.keys(D).forEach(function (n) { if (!done[n] && (c === null || D[n] < D[c])) c = n; }); if (c === null) break; done[c] = 1; order.push(c); L.forEach(function (l, i) { if (cut[i]) return; var o = l[0] === c ? l[1] : l[1] === c ? l[0] : null; if (!o || done[o]) return; if (D[o] === undefined || D[c] + l[2] < D[o]) { D[o] = D[c] + l[2]; P[o] = P[c].concat(i); } }); }
      return { D: D, P: P, order: order };
    }
    function draw() {
      if (!lab) return; lab.textContent = L[on][2]; btn.textContent = cut[on] ? 'Repair this line' : 'Cut this line'; var s = spf(), way = s.P.R5 || [], h = '<svg viewBox="0 0 346 200" role="img" aria-label="Five routers with the cost of each line">';
      L.forEach(function (l, i) { var a = N[l[0]], b = N[l[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], hot = way.includes(i); h += '<g data-i="' + i + '"><path d="M' + a + ' L' + b + '" stroke="' + (cut[i] ? '#c4553a' : hot ? '#5d7c37' : '#b89c6a') + '" stroke-width="' + (hot ? 7 : 4) + '"' + (cut[i] ? ' stroke-dasharray="3 9"' : '') + ' stroke-linecap="round"/><path d="M' + a + ' L' + b + '" stroke="transparent" stroke-width="22"/><rect x="' + (m[0] - 15) + '" y="' + (m[1] - 11) + '" width="30" height="22" rx="8" fill="' + (i === on ? '#e9b949' : '#fbf0da') + '" stroke="#a97a45" stroke-width="1.5"/><text x="' + m[0] + '" y="' + (m[1] + 5) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#3a2f25">' + (cut[i] ? 'x' : l[2]) + '</text></g>'; });
      Object.keys(N).forEach(function (n) { h += '<circle cx="' + N[n][0] + '" cy="' + N[n][1] + '" r="21" fill="' + (n === 'R1' ? '#1f6f78' : n === 'R5' ? '#a8492d' : '#7a5a33') + '"/><text x="' + N[n][0] + '" y="' + (N[n][1] + 5) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#fbf0da">' + n + '</text>'; });
      pic.innerHTML = h + '</svg>'; pic.querySelectorAll('g[data-i]').forEach(function (g) { g.style.cursor = 'pointer'; g.addEventListener('click', function () { on = +g.getAttribute('data-i'); seg.set(on); sl.value = L[on][2]; draw(); }); });
      var at = 'R1', names = ['R1']; way.forEach(function (i) { at = L[i][0] === at ? L[i][1] : L[i][0]; names.push(at); });
      out.innerHTML = s.D.R5 === undefined ? '<p class="hb-note bad"><b>No way left from R1 to R5.</b> Repair a line.</p>' : '<p class="hb-note"><b>' + names.join(', ') + '</b>: ' + way.map(function (i) { return L[i][2]; }).join(' + ') + ' = <b>' + s.D.R5 + '</b>. R1 has worked out the routers in this order: ' + s.order.map(function (n) { return n + ' (' + s.D[n] + ')'; }).join(', ') + '.</p>';
    }
    seg.set(0); draw();
  });

  KTINFO.sheet('ospf-triage', { title: 'Why no neighbour?', sub: 'From the sign to the setting.', c: 'plum', blocks: [
    { title: 'What does the state say?', head: ['State', 'Look at'], table: [['Neighbour missing', 'Interface down or passive, wrong area, wrong network line, mask, timers, password'], ['Init', 'The other side doesn\'t hear me: a filter, or a cable that only works in one direction'], ['2-Way', 'Normal between two routers that are neither DR nor BDR'], ['ExStart, Exchange', 'The MTU is different'], ['Full, but no routes', 'Network types differ, or the network line is missing'], ['Full, then Down, again and again', 'Twins with the same router ID, or lost hellos']] },
    { title: 'Three commands', path: [
      ['Who is there?', '`show ip ospf neighbor`', 'State, name, address', 'teal'], ['Who takes part?', '`show ip ospf interface brief`', 'Area, cost, number of neighbours', 'mustard'], ['What are the details?', '`show ip ospf interface g0/0`', 'Timers, network type, passive', 'persimmon']
    ] },
    { note: 'The process number and the hostname may differ. The router ID has to.' }
  ] });
})();
