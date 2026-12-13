/*
 * Software Architecture course, chapter 3 widgets (modularity and components).
 */
(function () {
  'use strict';
  var tabs = function (host, names, onPick, start) { return window.awTabs(host, names, onPick, start); };

  /* -------------------------------------------------- 3.1 modules as islands: how far a change ripples (step-by-step 3D) */
  reg('coupling-islands-3d', function (host) {
    var ALL = ['checkout', 'orders', 'catalogue', 'shipping', 'billing', 'reports'];
    DK.story(host, {
      height: 360, layout: 'screen',
      nodes: {
        checkout: { label: 'Checkout', x: -5, z: -2.3 }, orders: { label: 'Orders', x: 0, z: -3.2 }, catalogue: { label: 'Catalogue', x: 5, z: -2.3 },
        shipping: { label: 'Shipping', x: -5, z: 2.3 }, billing: { label: 'Billing', x: 0, z: 3.2 }, reports: { label: 'Reports', x: 5, z: 2.3 },
        table: { label: 'Shared orders table', kind: 'db', x: 0, z: 0 }
      },
      links: [['checkout', 'table'], ['orders', 'table'], ['shipping', 'table'], ['billing', 'table'], ['reports', 'table'], ['checkout', 'catalogue'], ['reports', 'billing'],
        ['checkout', 'orders'], ['shipping', 'orders'], ['billing', 'orders'], ['reports', 'orders']],
      stats: [{ id: 'cpl', label: 'Coupling', icon: '⛓' }, { id: 'chg', label: 'Modules that must change', icon: '✎' }, { id: 'chk', label: 'Modules to re-test', icon: '🔍' }],
      steps: [
        { title: 'Tangled: one shared table', tag: 'DESIGN A', show: ALL.concat('table'), links: [0, 1, 2, 3, 4, 5, 6],
          flows: [{ path: ['checkout', 'table'], rate: 0.8, reply: true }, { path: ['shipping', 'table'], rate: 0.8, reply: true }, { path: ['billing', 'table'], rate: 0.8, reply: true }, { path: ['reports', 'table'], rate: 0.6, reply: true }],
          stats: { cpl: ['common (shared data)', 'bad'], chg: '–', chk: '–' },
          html: '<p>Five modules read and write the same <b>orders table</b> directly. Each bridge is a dependency. This is <b>common coupling</b>: everyone depends on the shape of one piece of data.</p>' },
        { title: 'Rename a column', tag: 'CHANGE', show: ALL.concat('table'), links: [0, 1, 2, 3, 4, 5, 6],
          state: { table: 'change', checkout: 'change', orders: 'change', shipping: 'change', billing: 'change', reports: 'change' },
          stats: { cpl: ['common (shared data)', 'bad'], chg: ['6', 'bad'], chk: '6' },
          html: '<p>Someone renames one column. Every module that touches the table <b>must change</b> and be released together. A small change ripples across the whole system.</p>' },
        { title: 'Change the tax rules', tag: 'CHANGE', show: ALL.concat('table'), links: [0, 1, 2, 3, 4, 5, 6],
          state: { billing: 'change', reports: 'check' },
          stats: { cpl: ['common (shared data)', 'bad'], chg: ['1', 'ok'], chk: '1' },
          html: '<p>Not every change is a disaster: new tax rules only change <b>Billing</b>, and Reports (which reads Billing\'s totals) should be re-tested.</p>' },
        { title: 'Loosened: one owner, one interface', tag: 'DESIGN B', show: ALL, links: [5, 6, 7, 8, 9, 10], badges: { orders: 'owns the data' }, state: { orders: 'new' },
          flows: [{ path: ['checkout', 'orders'], rate: 0.8, reply: true }, { path: ['shipping', 'orders'], rate: 0.8, reply: true }, { path: ['billing', 'orders'], rate: 0.8, reply: true }, { path: ['reports', 'orders'], rate: 0.6, reply: true }],
          stats: { cpl: ['data (small interface)', 'ok'], chg: '–', chk: '–' },
          html: '<p>The orders data now lives <b>inside Orders</b>. The others call a small Orders interface and get exactly the fields they need: <b>data coupling</b>.</p>' },
        { title: 'Rename the column again', tag: 'CHANGE', show: ALL, links: [5, 6, 7, 8, 9, 10],
          state: { orders: 'change' },
          stats: { cpl: ['data (small interface)', 'ok'], chg: ['1', 'ok'], chk: '1' },
          html: '<p>The same rename now happens behind the Orders interface. <b>Only Orders changes.</b> The interface stays the same, so nobody else notices.</p>' },
        { title: 'Add a field to products', tag: 'CHANGE', show: ALL, links: [5, 6, 7, 8, 9, 10],
          state: { catalogue: 'change', checkout: 'check' },
          stats: { cpl: ['data (small interface)', 'ok'], chg: ['1', 'ok'], chk: '1' },
          html: '<p>Catalogue gets a new field. Checkout uses Catalogue, so it is worth a quick re-test, but it does not have to change. Loose coupling keeps ripples short.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 3.2 dependency graph: cycles and wrong-way arrows */
  reg('dep-graph', function (host) {
    var N = [
      ['ui', 'Web UI', 300, 40], ['reports', 'Reports', 540, 140], ['orders', 'Orders', 120, 140],
      ['billing', 'Billing', 330, 230], ['email', 'Email', 560, 320], ['money', 'Money', 140, 330]
    ];
    var START = [['ui', 'orders'], ['ui', 'reports'], ['orders', 'billing'], ['billing', 'orders'], ['orders', 'money'], ['billing', 'money'], ['money', 'reports'], ['reports', 'billing'], ['billing', 'email']];
    var edges;
    var pos = {}; N.forEach(function (n) { pos[n[0]] = n; });
    var svgHost = el('div');
    var info = el('div', { class: 'aw-panel' });
    host.appendChild(el('p', { class: 'w-note', text: 'Click an arrow to reverse it; click again to remove it; a third click brings it back. Numbers under each box are its instability I (0 = stable, 1 = unstable).' }));
    host.appendChild(svgHost);
    host.appendChild(info);
    host.appendChild(el('div', { class: 'w-row' }, [resetBtn(function () { reset(); })]));
    function reset() { edges = START.map(function (e) { return { a: e[0], b: e[1], st: 0 }; }); draw(); }
    function live() { return edges.filter(function (e) { return e.st !== 2; }).map(function (e) { return e.st === 1 ? [e.b, e.a] : [e.a, e.b]; }); }
    function analyse(L) {
      var fin = {}, fout = {};
      N.forEach(function (n) { fin[n[0]] = 0; fout[n[0]] = 0; });
      L.forEach(function (e) { fout[e[0]]++; fin[e[1]]++; });
      var I = {};
      N.forEach(function (n) { var o = fout[n[0]], i = fin[n[0]]; I[n[0]] = o + i ? o / (o + i) : 0; });
      // edges on a cycle: b reaches a
      function reach(from, to) {
        var seen = {}, st = [from];
        while (st.length) { var x = st.pop(); if (x === to) return true; if (seen[x]) continue; seen[x] = 1; L.forEach(function (e) { if (e[0] === x) st.push(e[1]); }); }
        return false;
      }
      var cyc = L.map(function (e) { return reach(e[1], e[0]); });
      var wrong = L.map(function (e) { return I[e[1]] > I[e[0]] + 1e-9; });
      return { I: I, cyc: cyc, wrong: wrong };
    }
    function draw() {
      var L = live(), A = analyse(L);
      var s = '<svg class="aw-svg" viewBox="0 0 700 390" role="img" aria-label="Module dependency graph">' +
        '<defs><marker id="dgA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker>' +
        '<marker id="dgA0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#64748b"/></marker>' +
        '<marker id="dgA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#dc2626"/></marker>' +
        '<marker id="dgA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#d97706"/></marker></defs>';
      var li = 0;
      edges.forEach(function (e, idx) {
        var from = e.st === 1 ? e.b : e.a, to = e.st === 1 ? e.a : e.b;
        var p = pos[from], q = pos[to];
        var x1 = p[2] + 60, y1 = p[3] + 24, x2 = q[2] + 60, y2 = q[3] + 24;
        var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
        // offset parallel arrows a little, and stop at the box edge
        var ox = -dy / len * 7, oy = dx / len * 7;
        var shrinkA = Math.min(Math.abs(60 / (dx / len || 1e-9)), Math.abs(24 / (dy / len || 1e-9))) + 4;
        var sx = x1 + dx / len * shrinkA + ox, sy = y1 + dy / len * shrinkA + oy, ex = x2 - dx / len * shrinkA + ox, ey = y2 - dy / len * shrinkA + oy;
        if (e.st === 2) {
          s += '<line data-i="' + idx + '" x1="' + sx + '" y1="' + sy + '" x2="' + ex + '" y2="' + ey + '" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="3 6"/>';
        } else {
          var k = li++;
          var col = A.cyc[k] ? '#dc2626' : A.wrong[k] ? '#d97706' : '#64748b', mk = A.cyc[k] ? 'dgA1' : A.wrong[k] ? 'dgA2' : 'dgA0';
          s += '<line x1="' + sx + '" y1="' + sy + '" x2="' + ex + '" y2="' + ey + '" stroke="' + col + '" stroke-width="3" marker-end="url(#' + mk + ')"/>';
        }
        s += '<line class="dg-hit" data-i="' + idx + '" x1="' + sx + '" y1="' + sy + '" x2="' + ex + '" y2="' + ey + '" stroke="transparent" stroke-width="16" style="cursor:pointer"><title>' + esc(pos[from][1] + ' → ' + pos[to][1]) + '</title></line>';
      });
      N.forEach(function (n) {
        s += '<rect x="' + n[2] + '" y="' + n[3] + '" width="120" height="48" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2.5"/>' +
          '<text x="' + (n[2] + 60) + '" y="' + (n[3] + 22) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2233">' + n[1] + '</text>' +
          '<text x="' + (n[2] + 60) + '" y="' + (n[3] + 40) + '" text-anchor="middle" font-size="12" fill="#61697f">I = ' + A.I[n[0]].toFixed(2) + '</text>';
      });
      s += '</svg>';
      svgHost.innerHTML = s;
      svgHost.querySelectorAll('.dg-hit').forEach(function (ln) {
        ln.addEventListener('click', function () { var e = edges[+ln.getAttribute('data-i')]; e.st = (e.st + 1) % 3; draw(); });
      });
      var nc = A.cyc.filter(Boolean).length, nw = A.wrong.filter(function (w, i) { return w && !A.cyc[i]; }).length;
      var reachUI = {}, st = ['ui'];
      while (st.length) { var x = st.pop(); if (reachUI[x]) continue; reachUI[x] = 1; L.forEach(function (e) { if (e[0] === x) st.push(e[1]); }); }
      var cut = N.filter(function (n) { return !reachUI[n[0]]; }).map(function (n) { return n[1]; });
      info.innerHTML = '<span class="aw-pill ' + (nc ? 'bad' : 'ok') + '">' + nc + ' arrows in cycles</span>' +
        '<span class="aw-pill ' + (nw ? 'warn' : 'ok') + '">' + nw + ' arrows toward a less stable module</span>' +
        (cut.length ? '<span class="aw-pill warn">Not reachable from the Web UI: ' + esc(cut.join(', ')) + '</span>' : '') +
        '<br>' + (nc === 0 && nw === 0 && !cut.length ? '<b>Clean.</b> No cycles, every arrow points toward stability, and the UI still reaches everything.' :
          nc ? 'Red arrows are part of a loop. Break each loop by removing or reversing one arrow in it.' :
            'Orange arrows go from a stable module to a more volatile one. Reverse or remove them if the feature allows it.');
    }
    reset();
  });

  /* -------------------------------------------------- 3.3 technical vs domain partitioning */
  reg('partition-compare', function (host) {
    var FEATS = [['cat', 'Catalogue', '#2563eb'], ['cart', 'Cart', '#7c3aed'], ['chk', 'Checkout', '#db2777'], ['ship', 'Shipping', '#059669']];
    var LAYERS = [['ui', 'Screens'], ['logic', 'Business rules'], ['data', 'Data access']];
    var CHANGES = [
      { name: 'Add gift wrapping at checkout', parts: [['chk', 'ui'], ['chk', 'logic'], ['chk', 'data']] },
      { name: 'New product filter', parts: [['cat', 'ui'], ['cat', 'logic']] },
      { name: 'Free shipping over $50', parts: [['ship', 'logic'], ['cart', 'ui']] },
      { name: 'Switch to a new database library', parts: [['cat', 'data'], ['cart', 'data'], ['chk', 'data'], ['ship', 'data']] }
    ];
    var view = 0, ch = 0;
    var top = el('div'), changeRow = el('div', { class: 'aw-tabs' }), pic = el('div'), info = el('div', { class: 'aw-panel' });
    host.appendChild(top); host.appendChild(el('p', { class: 'w-note', text: 'Pick a change request:' })); host.appendChild(changeRow); host.appendChild(pic); host.appendChild(info);
    function touched(f, l) { return CHANGES[ch].parts.some(function (p) { return p[0] === f && p[1] === l; }); }
    function draw() {
      changeRow.innerHTML = '';
      CHANGES.forEach(function (c, i) { changeRow.appendChild(el('button', { type: 'button', class: 'aw-tab' + (i === ch ? ' on' : ''), text: c.name, onclick: function () { ch = i; draw(); } })); });
      var groups = view === 0 ? LAYERS.map(function (l) { return { name: l[1], cells: FEATS.map(function (f) { return [f, l]; }) }; })
        : FEATS.map(function (f) { return { name: f[1], cells: LAYERS.map(function (l) { return [f, l]; }) }; });
      var W = 700, gw = (W - 20 - (groups.length - 1) * 14) / groups.length;
      var s = '<svg class="aw-svg" viewBox="0 0 ' + W + ' 300" role="img" aria-label="Components and the parts a change touches">';
      var hitGroups = 0;
      groups.forEach(function (g, gi) {
        var x = 10 + gi * (gw + 14);
        var any = g.cells.some(function (c) { return touched(c[0][0], c[1][0]); });
        if (any) hitGroups++;
        s += '<rect x="' + x + '" y="10" width="' + gw + '" height="280" rx="14" fill="' + (any ? '#fff1f2' : '#f8fafc') + '" stroke="' + (any ? '#e11d48' : '#cbd5e1') + '" stroke-width="' + (any ? 3 : 2) + '"/>';
        s += '<text x="' + (x + gw / 2) + '" y="38" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2233">' + g.name + '</text>';
        var ch2 = (240 - (g.cells.length - 1) * 8) / g.cells.length;
        g.cells.forEach(function (c, ci) {
          var y = 52 + ci * (ch2 + 8), hit = touched(c[0][0], c[1][0]);
          s += '<rect x="' + (x + 10) + '" y="' + y + '" width="' + (gw - 20) + '" height="' + ch2 + '" rx="8" fill="' + (hit ? c[0][2] : '#fff') + '" stroke="' + c[0][2] + '" stroke-width="2"/>';
          s += '<text x="' + (x + gw / 2) + '" y="' + (y + ch2 / 2 + 5) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="' + (hit ? '#fff' : '#1d2233') + '">' + (view === 0 ? c[0][1] : c[1][1]) + '</text>';
        });
      });
      s += '</svg>';
      pic.innerHTML = s;
      var other = (function () {
        var v2 = 1 - view, gs = v2 === 0 ? LAYERS : FEATS, n = 0;
        gs.forEach(function (g) { if (CHANGES[ch].parts.some(function (p) { return v2 === 0 ? p[1] === g[0] : p[0] === g[0]; })) n++; });
        return n;
      })();
      info.innerHTML = '<b>' + hitGroups + '</b> of ' + groups.length + ' components change (the ' + (view === 0 ? 'domain' : 'technical') + ' cut would touch <b>' + other + '</b>).<br>' +
        (ch === 3 ? '<span class="w-note">A purely technical change is where the technical cut wins: one Data access component instead of four. Most requests are business features, though.</span>' :
          '<span class="w-note">Business features cut across layers, so a domain cut usually keeps them inside one component and one team.</span>');
    }
    tabs(top, ['Technical partitioning', 'Domain partitioning'], function (i) { view = i; draw(); });
  });

  /* -------------------------------------------------- 3.4 Conway's law: teams reshape the architecture */
  reg('conway-anim', function (host) {
    var FEATS = [['Catalogue', '#2563eb'], ['Checkout', '#db2777'], ['Delivery', '#059669']];
    var LAYERS = ['UI', 'Logic', 'Data'];
    var ORGS = [
      { name: 'Teams by skill', teams: ['UI team', 'Back-end team', 'Database team'], group: function (f, l) { return l; },
        note: 'Three layer teams produce three layer components. A change to Checkout needs <b>all three teams</b> to coordinate and release together.', per: 3 },
      { name: 'Teams by product area', teams: ['Catalogue team', 'Checkout team', 'Delivery team'], group: function (f) { return f; },
        note: 'Each team owns one business area end to end, so the code regroups into three domain components. A change to Checkout needs <b>one team</b>.', per: 1 },
      { name: 'One big team', teams: ['Everyone (24 people)'], group: function () { return 0; },
        note: 'One team, one blob. Nothing forces boundaries, so everything can depend on everything: the path to a big ball of mud, and every change needs a 24-person conversation.', per: 1 }
    ];
    var top = el('div'), pic = el('div'), info = el('div', { class: 'aw-panel' });
    host.appendChild(top); host.appendChild(pic); host.appendChild(info);
    var W = 700, H = 330;
    var s = '<svg class="aw-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Teams and the architecture they produce">' +
      '<text x="95" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="#61697f">Teams</text>' +
      '<text x="455" y="22" text-anchor="middle" font-size="14" font-weight="700" fill="#61697f">Architecture that emerges</text>';
    s += '<g class="cw-teams"></g><g class="cw-boxes"></g>';
    FEATS.forEach(function (f, fi) {
      LAYERS.forEach(function (l, li) {
        s += '<g class="cw-blk" data-f="' + fi + '" data-l="' + li + '" style="transition: transform .9s cubic-bezier(.4,0,.2,1)">' +
          '<rect width="104" height="34" rx="7" fill="' + f[1] + '"/><text x="52" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">' + f[0] + ' ' + l + '</text></g>';
      });
    });
    s += '</svg>';
    pic.innerHTML = s;
    var svg = pic.querySelector('svg'), teamsG = svg.querySelector('.cw-teams'), boxesG = svg.querySelector('.cw-boxes');
    function show(i) {
      var O = ORGS[i], ng = O.teams.length;
      var th = (H - 50 - (ng - 1) * 12) / ng;
      var tHtml = '';
      O.teams.forEach(function (t, k) {
        var y = 36 + k * (th + 12);
        var col = i === 1 ? FEATS[k][1] : '#475569';
        tHtml += '<rect x="10" y="' + y + '" width="170" height="' + th + '" rx="12" fill="#fff" stroke="' + col + '" stroke-width="2.5"/>';
        tHtml += '<text x="95" y="' + (y + 24) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d2233">' + t + '</text>';
        for (var p = 0; p < (ng === 1 ? 12 : 4); p++) {
          var px = 35 + (p % 6) * 24, py = y + 44 + Math.floor(p / 6) * 26;
          if (py + 10 < y + th) tHtml += '<circle cx="' + px + '" cy="' + py + '" r="7" fill="' + col + '"/><rect x="' + (px - 7) + '" y="' + (py + 8) + '" width="14" height="10" rx="4" fill="' + col + '"/>';
        }
        tHtml += '<line x1="180" y1="' + (y + th / 2) + '" x2="226" y2="' + (y + th / 2) + '" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 4"/>';
      });
      teamsG.innerHTML = tHtml;
      var bh = th, bHtml = '';
      O.teams.forEach(function (t, k) {
        var y = 36 + k * (th + 12);
        bHtml += '<rect x="230" y="' + y + '" width="460" height="' + bh + '" rx="14" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>';
      });
      boxesG.innerHTML = bHtml;
      var slot = {};
      svg.querySelectorAll('.cw-blk').forEach(function (g) {
        var f = +g.getAttribute('data-f'), l = +g.getAttribute('data-l');
        var grp = O.group(f, l), k = slot[grp] = (slot[grp] || 0) + 1;
        var y0 = 36 + grp * (th + 12), x, y;
        if (ng === 1) { x = 245 + ((f * 3 + l) % 4) * 110; y = y0 + 40 + Math.floor((f * 3 + l) / 4) * 70; }
        else { x = 250 + (k - 1) * 146; y = y0 + th / 2 - 17; }
        g.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      info.innerHTML = O.note;
    }
    tabs(top, ORGS.map(function (o) { return o.name; }), show);
  });

  /* -------------------------------------------------- 3.5 split vs merge: gauges */
  reg('quantum-slider', function (host) {
    var n = 1, shared = false, sync = true;
    var out = el('b');
    var input = el('input', { type: 'range', min: 1, max: 8, step: 1, value: 1, class: 'dk-range', 'aria-label': 'Number of services' });
    host.appendChild(el('div', { class: 'aw-row' }, [el('span', { text: 'Split the booking system into' }), input, out]));
    var tShared = el('input', { type: 'checkbox' }), tSync = el('input', { type: 'checkbox', checked: true });
    host.appendChild(el('div', { class: 'w-row' }, [el('label', null, [tShared, document.createTextNode(' The services share one database')]), el('label', null, [tSync, document.createTextNode(' Each request calls the services synchronously in a chain')])]));
    var gauges = el('div'), note = el('p', { class: 'w-note' });
    host.appendChild(gauges); host.appendChild(note);
    function meter(label, val, txt, color) {
      return el('div', { class: 'aw-row' }, [el('span', { text: label }), el('div', { class: 'aw-meter' }, [el('i', { style: 'width:' + Math.round(Math.max(0.02, Math.min(1, val)) * 100) + '%;background:' + color })]), el('b', { text: txt })]);
    }
    function draw() {
      out.textContent = n + (n === 1 ? ' service' : ' services');
      var quanta = shared ? 1 : n;
      var hops = sync ? n - 1 : 0;
      var latency = 40 + hops * 18;
      var avail = Math.pow(0.999, sync ? n : 1) * (shared ? 0.9995 : 1);
      var workflows = shared || n === 1 ? 0 : n - 1;
      gauges.innerHTML = '';
      gauges.appendChild(meter('Independent releases', quanta / 8, quanta + (quanta === 1 ? ' quantum' : ' quanta'), '#4f46e5'));
      gauges.appendChild(meter('Request latency', latency / 200, latency + ' ms', latency > 100 ? '#dc2626' : '#059669'));
      gauges.appendChild(meter('Request availability', (avail - 0.99) / 0.01, (avail * 100).toFixed(2) + '%', avail < 0.996 ? '#dc2626' : '#059669'));
      gauges.appendChild(meter('Cross-service data workflows', workflows / 7, String(workflows), workflows > 3 ? '#d97706' : '#4f46e5'));
      gauges.appendChild(meter('Pipelines, dashboards, on-call', n / 8, n + ' of each', n > 4 ? '#d97706' : '#4f46e5'));
      note.innerHTML = n === 1 ? 'One service: simple and fast, but everything scales, fails and releases together.' :
        shared ? 'Separate code, one database: still <b>one quantum</b>. You pay for network calls and more pipelines, but still release together when the schema changes.' :
          sync ? 'Independent releases, but every request now waits on a chain of ' + n + ' services, so latency grows and availability multiplies down. Try asynchronous calls.' :
            'Independent releases and good availability, but data now crosses ' + workflows + ' service boundaries: consistency needs workflows and events instead of one transaction.';
    }
    input.addEventListener('input', function () { n = +input.value; draw(); });
    tShared.addEventListener('change', function () { shared = tShared.checked; draw(); });
    tSync.addEventListener('change', function () { sync = tSync.checked; draw(); });
    draw();
  });
})();
