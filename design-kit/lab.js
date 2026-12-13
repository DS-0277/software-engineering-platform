/*
 * design-kit/lab.js — a live "traffic lab": a design drawn in 3D (or 2D) with requests flowing through it,
 * run by the shared simulator (DK.simulate). Click a server, cache or database to break it and watch
 * what happens; click it again to bring it back.
 *
 *   var lab = DK.lab(host, {
 *     design: {...}, rps: 40, rpsMax: 200,       // traffic slider range (rpsMax: 0 hides the slider)
 *     height: 380, mode: '3d' | '2d',            // starts in 3D when WebGL is available
 *     targets: { p99Max: 300, errorMax: 0.01 },  // optional: colour the numbers green/red
 *     breakable: true,                           // click to break / repair
 *     hint: 'Click a server to break it'
 *   });
 *   lab.setDesign(d)  lab.setRps(n)  lab.stats()  lab.onStats(fn)
 */
(function () {
  'use strict';
  var DK = window.DK;
  var NW = 132, NH = 56;
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pctText(v) { return (v * 100 < 1 && v > 0 ? (v * 100).toFixed(2) : (v * 100).toFixed(1)) + '%'; }

  DK.lab = function (host, opts) {
    opts = opts || {};
    var design = DK.clone(opts.design);
    var rps = opts.rps == null ? 40 : opts.rps;
    var killed = {}, down = {};
    var mode = opts.mode || '3d';
    var box = el('div', { class: 'dk-lab dk-story' });
    host.appendChild(box);
    var hud = el('div', { class: 'dk-st-stats dk-lab-stats' });
    box.appendChild(hud);
    var stage = el('div', { class: 'dk-lab-stage dk-st-stage' });
    box.appendChild(stage);

    // controls
    var row = el('div', { class: 'w-row dk-lab-row' });
    var rpsLabel = el('span', { class: 'w-label' });
    if (opts.rpsMax !== 0) {
      var slider = el('input', { type: 'range', min: opts.rpsMin || 0, max: opts.rpsMax || 200, step: opts.rpsStep || 5, value: rps, 'aria-label': 'Traffic in requests per second', class: 'dk-range' });
      slider.addEventListener('input', function () { rps = +slider.value; rpsLabel.textContent = 'Traffic: ' + rps + ' requests/s'; });
      row.appendChild(rpsLabel);
      row.appendChild(slider);
    }
    rpsLabel.textContent = 'Traffic: ' + rps + ' requests/s';
    var viewBtn = el('button', { type: 'button', class: 'btn small', onclick: function () { mode = mode === '3d' ? '2d' : '3d'; build(); } });
    var fixBtn = el('button', { type: 'button', class: 'btn small', text: 'Repair everything', onclick: function () { killed = {}; down = {}; refreshLook(); } });
    if (opts.breakable !== false) row.appendChild(fixBtn);
    row.appendChild(viewBtn);
    var themeBtn = el('button', { type: 'button', class: 'btn small', onclick: function () { DK.theme.set(vivid() ? 'classic' : 'vivid'); } });
    if (DK.theme) row.appendChild(themeBtn);
    box.appendChild(row);
    // labs follow the learner's colour style (classic unless they picked vivid)
    function vivid() { return !!DK.theme && DK.theme.get() === 'vivid'; }
    function onTheme() {
      if (!box.isConnected) { window.removeEventListener('dk-theme', onTheme); return; }
      build();
    }
    window.addEventListener('dk-theme', onTheme);
    var note = el('div', { class: 'w-note', text: opts.hint || (opts.breakable === false ? '' : 'Click a server, cache or database to break it. Click it again to repair it.') });
    box.appendChild(note);

    var view = null, listeners = [], last = null, ema = null, tick = 0;

    function build() {
      if (view && view.dispose) view.dispose();
      stage.innerHTML = '';
      view = null;
      if (mode === '3d' && window.scene3d) view = make3d();
      if (!view) { mode = '2d'; view = make2d(); }
      viewBtn.textContent = mode === '3d' ? 'Show as a 2D diagram' : 'Show in 3D';
      box.classList.toggle('vivid', vivid());
      themeBtn.textContent = vivid() ? '🎨 Classic colours' : '🎨 Vivid colours';
      themeBtn.style.display = mode === '3d' ? '' : 'none';
      refreshLook();
    }

    function toggle(id, idx) {
      var n = DK.graph(design).byId[id];
      if (!n || opts.breakable === false) return;
      if (n.type === 'client' || n.type === 'person') return;
      if (DK.SCALED[n.type]) {
        var inst = Math.max(1, Math.round((n.props && n.props.replicas) || 1));
        var k = killed[id] || 0;
        if (idx != null) k = idx < inst - k ? k + 1 : k - 1;   // a live box was clicked -> break one; a broken one -> repair one
        else k = k >= inst ? 0 : k + 1;
        killed[id] = Math.max(0, Math.min(inst, k));
      } else {
        down[id] = !down[id];
      }
      refreshLook();
      step(true);
    }

    /* ---------- 2D ---------- */
    function make2d() {
      var cv = DK.canvas(stage, { design: design, readOnly: true, height: opts.height2d || Math.max(240, (opts.height || 380) - 60), onNodeClick: function (n) { toggle(n.id); } });
      return {
        look: function () {
          var stt = {};
          var res = last;
          design.nodes.forEach(function (n) {
            var inst = DK.SCALED[n.type] ? Math.max(1, Math.round((n.props && n.props.replicas) || 1)) : 1;
            var k = killed[n.id] || 0;
            var dead = down[n.id] || (DK.SCALED[n.type] && k >= inst);
            stt[n.id] = { down: dead, util: res && res.nodes[n.id] && n.type !== 'client' ? res.nodes[n.id].util : null,
              note: !dead && k ? (inst - k) + ' of ' + inst + ' working' : null };
          });
          cv.setStatus(stt);
        },
        packets: function () {},
        dispose: function () {}
      };
    }

    /* ---------- 3D (the isometric look shared with DK.story) ---------- */
    var ISO_KIND = { client: 'crowd', person: 'crowd', service: 'hex', worker: 'hex', module: 'hex', lb: 'lb', gateway: 'lb', db: 'db', replica: 'db',
      cache: 'cache', queue: 'queue', stream: 'queue', cdn: 'cloud', dns: 'cloud', webapp: 'box', external: 'tower', system: 'tower', objectstore: 'box', search: 'box', auth: 'box' };
    var ISO_COLOR = { replica: 0xddd6fe, webapp: 0xbfdbfe, module: 0xc4b5fd, external: 0xd6d3d1, system: 0x93c5fd, objectstore: 0xa7f3d0, search: 0xa7f3d0, auth: 0xe9d5ff, worker: 0xfdba74, gateway: 0xe9a66a };
    function make3d() {
      if (!DK.iso) return null;
      var S = window.scene3d(stage, { height: opts.height || 380, distance: 60, fov: DK.iso.FOV, rotX: DK.iso.RX, rotY: DK.iso.RY, sway: false, hint: 'Drag to turn · click a block to break or repair it' });
      if (!S) return null;
      var T = S.THREE;
      var viv = vivid();
      DK.iso.setup(S, viv ? 'vivid' : null);
      var xs = design.nodes.map(function (n) { return n.x + NW / 2; }), ys = design.nodes.map(function (n) { return n.y + NH / 2; });
      var cx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, cy = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
      var span = Math.max(420, Math.max.apply(null, xs) - Math.min.apply(null, xs), (Math.max.apply(null, ys) - Math.min.apply(null, ys)) * 1.4);
      var scale = 15 / span;
      var pos = {}, parts = {}, badges = {}, pickables = [], tops = {};
      design.nodes.forEach(function (n, ni) {
        var kind = ISO_KIND[n.type] || 'box', col = ISO_COLOR[n.type];
        if (viv) col = DK.iso.VIVID_KIND[kind] != null ? DK.iso.VIVID_KIND[kind] : DK.iso.VIVID[ni % DK.iso.VIVID.length];
        // the 2D canvas position, read as screen position: x across, y down
        var u = (n.x + NW / 2 - cx) * scale, v = (n.y + NH / 2 - cy) * scale * 1.5;
        var p = new T.Vector3((u + v) / Math.SQRT2, 0, (v - u) / Math.SQRT2);
        pos[n.id] = p;
        var inst = DK.SCALED[n.type] ? Math.max(1, Math.round((n.props && n.props.replicas) || 1)) : 1;
        var shown = Math.min(inst, 8), sc = shown === 1 ? 0.8 : shown <= 3 ? 0.55 : 0.42;
        if (kind === 'crowd') sc = 0.75;
        var list = [], top = 1;
        for (var i = 0; i < shown; i++) {
          var made = DK.iso.node(T, kind, col, viv), g = made.g;
          top = made.top * sc;
          // replicas stand in a row across the screen, in two rows when there are many
          var per = shown > 4 ? Math.ceil(shown / 2) : shown, row = Math.floor(i / per), colI = i % per;
          var off = (colI - (Math.min(per, shown - row * per) - 1) / 2) * 1.9 * sc, dep = shown > 4 ? (row - 0.5) * 1.9 * sc * 1.2 : 0;
          var ou = off, ov = dep;
          g.position.set(p.x + (ou + ov) / Math.SQRT2, 0, p.z + (ov - ou) / Math.SQRT2);
          g.scale.set(sc, sc, sc);
          g.userData.id = n.id; g.userData.idx = i;
          g.traverse(function (c) { if (c.isMesh) { c.userData.pick = g; pickables.push(c); } });
          S.root.add(g);
          list.push(g);
        }
        parts[n.id] = list;
        tops[n.id] = top;
        var lab = S.label(n.label || DK.typeOf(n.type).label, [p.x, top + 0.5 + (shown > 4 ? 0.4 : 0), p.z], 'dk-st-label');
        if (inst > 1) lab.node.innerHTML = '<b>' + esc(n.label || DK.typeOf(n.type).label) + '</b><small>' + inst + ' copies</small>';
        if (n.type !== 'client' && n.type !== 'person') {
          var bd = S.label('', [p.x, top + 1.25 + (shown > 4 ? 0.4 : 0), p.z], 'dk-st-badge');
          bd.node.style.visibility = 'hidden';
          badges[n.id] = bd;
        }
      });
      design.edges.forEach(function (e) {
        var a = pos[e.from], b = pos[e.to];
        if (!a || !b) return;
        var geo = new T.BufferGeometry().setFromPoints([new T.Vector3(a.x, 0.03, a.z), new T.Vector3(b.x, 0.03, b.z)]);
        var l = e.mode === 'async' ? new T.Line(geo, new T.LineDashedMaterial({ color: 0xc084fc, dashSize: 0.3, gapSize: 0.2 })) : new T.Line(geo, new T.LineBasicMaterial({ color: 0xb8a98c }));
        if (e.mode === 'async') l.computeLineDistances();
        S.root.add(l);
      });
      // frame the camera on everything
      var tg = DK.iso.centre(design.nodes.map(function (n) { return pos[n.id]; })), pts = [];
      design.nodes.forEach(function (n) {
        var p = pos[n.id], r = 1.6 + (parts[n.id].length > 1 ? parts[n.id].length * 0.35 : 0);
        [[-r, 0, 0], [r, 0, 0], [0, 0, -r], [0, 0, r], [0, tops[n.id] + 1.6, 0]].forEach(function (o) { pts.push([p.x + o[0] - tg[0], o[1] - tg[1], p.z + o[2] - tg[2]]); });
      });
      S.setTarget(tg[0], tg[1], tg[2]);
      function fitCam() {
        var w = S.wrap.clientWidth || stage.clientWidth || 700, hh = opts.height || 380;
        hh = Math.round(Math.max(w < 520 ? 240 : 280, Math.min(hh, w * DK.iso.distance(pts, 1).shape * 1.15))); S.wrap.style.height = hh + 'px';
        S.setDistance(DK.iso.distance(pts, w / hh).d);
      }
      requestAnimationFrame(fitCam);
      setTimeout(fitCam, 300);
      window.addEventListener('resize', fitCam);

      // packets: orange on the way, red when they fail
      var pGeo = new T.SphereGeometry(0.15, 12, 10);
      var okMat = new T.MeshStandardMaterial({ color: DK.iso.DOT.req, emissive: DK.iso.DOT.req, emissiveIntensity: 0.35 });
      var badMat = new T.MeshStandardMaterial({ color: DK.iso.DOT.fail, emissive: DK.iso.DOT.fail, emissiveIntensity: 0.35 });
      var live = [];
      function launch(tr, delay) {
        var ptsP = tr.hops.map(function (h) { return pos[h.id]; }).filter(Boolean);
        if (!ptsP.length) return;
        var m = new T.Mesh(pGeo, okMat);
        m.visible = false;
        S.root.add(m);
        live.push({ m: m, pts: ptsP, t0: performance.now() + delay, leg: 420, ok: tr.ok });
      }
      S.onFrame(function (now) {
        for (var i = live.length - 1; i >= 0; i--) {
          var p = live[i], el2 = now - p.t0;
          if (el2 < 0) continue;
          var total = (p.pts.length - 1) * p.leg + 300;
          if (el2 > total) { S.root.remove(p.m); live.splice(i, 1); continue; }
          p.m.visible = true;
          var k = Math.min(p.pts.length - 1, Math.floor(el2 / p.leg));
          var f = Math.min(1, (el2 - k * p.leg) / p.leg);
          var A = p.pts[k], B = p.pts[Math.min(p.pts.length - 1, k + 1)];
          p.m.position.set(A.x + (B.x - A.x) * f, 0.45 + Math.sin(f * Math.PI) * 0.35, A.z + (B.z - A.z) * f);
          if (!p.ok && k >= p.pts.length - 2 && f > 0.5) p.m.material = badMat;
        }
      });

      // click to break / repair
      var ray = new T.Raycaster(), down0 = null;
      S.wrap.addEventListener('pointerdown', function (e) { down0 = { x: e.clientX, y: e.clientY }; });
      S.wrap.addEventListener('pointerup', function (e) {
        if (!down0 || Math.abs(e.clientX - down0.x) + Math.abs(e.clientY - down0.y) > 6) { down0 = null; return; }
        down0 = null;
        var r = S.wrap.getBoundingClientRect();
        ray.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), S.camera);
        var hit = ray.intersectObjects(pickables)[0];
        if (hit) { var g = hit.object.userData.pick; toggle(g.userData.id, g.userData.idx); }
      });

      return {
        look: function () {
          design.nodes.forEach(function (n) {
            var list = parts[n.id] || [];
            var inst = DK.SCALED[n.type] ? Math.max(1, Math.round((n.props && n.props.replicas) || 1)) : 1;
            var k = killed[n.id] || 0, shownDead = Math.round(k * list.length / inst);
            list.forEach(function (g, i) {
              var dead = down[n.id] || (DK.SCALED[n.type] && i >= list.length - shownDead);
              DK.iso.paint(g, dead ? 'down' : null);
              g.rotation.z = dead ? 0.3 : 0;
              g.position.y = dead ? -0.15 : 0;
            });
            var bd = badges[n.id];
            if (!bd) return;
            var u = last && last.nodes[n.id] ? last.nodes[n.id].util : 0;
            if (n.type === 'cdn' || n.type === 'dns') u = 0;
            var allDead = down[n.id] || (DK.SCALED[n.type] && k >= inst);
            var txt = allDead ? '✕ down' : k ? (inst - k) + ' of ' + inst + ' up' : u > 0.005 ? Math.round(Math.min(1, u) * 100) + '% busy' : '';
            bd.node.textContent = txt;
            bd.node.className = 'w3d-label dk-st-badge ' + (allDead ? 'down' : k ? 'hot' : u < 0.6 ? 'work' : u < 0.85 ? 'check' : 'down');
            bd.node.style.visibility = txt ? 'visible' : 'hidden';
          });
        },
        packets: function (res) {
          var max = REDUCED ? 5 : 26;
          var list = res.traces.slice(0, max);
          list.forEach(function (tr, i) { launch(tr, (i / list.length) * 1000); });
        },
        dispose: function () { S.dispose(); }
      };
    }

    function refreshLook() { if (view) view.look(); }

    function step(quiet) {
      if (!box.isConnected && tick > 0) { clearInterval(timer); if (view && view.dispose) view.dispose(); return; }
      tick++;
      var res = DK.simulate(design, { rps: rps, seconds: 3, seed: tick, trace: 40, killed: killed, down: down });
      last = res;
      ema = ema ? {
        throughput: ema.throughput * 0.5 + res.throughput * 0.5, p99: ema.p99 * 0.5 + res.p99 * 0.5,
        p50: ema.p50 * 0.5 + res.p50 * 0.5, errorRate: ema.errorRate * 0.5 + res.errorRate * 0.5, cost: res.cost
      } : { throughput: res.throughput, p99: res.p99, p50: res.p50, errorRate: res.errorRate, cost: res.cost };
      if (rps === 0) ema = { throughput: 0, p99: 0, p50: 0, errorRate: 0, cost: res.cost };
      showHud();
      refreshLook();
      if (!quiet && view) view.packets(res);
      listeners.forEach(function (fn) { fn(ema, res); });
    }
    function showHud() {
      var tg = opts.targets || {};
      function cell(label, value, good) {
        return el('div', { class: 'dk-st-stat' + (good == null ? '' : good ? ' ok' : ' bad') }, [el('small', { text: label }), el('b', { text: value })]);
      }
      hud.innerHTML = '';
      hud.appendChild(cell('Handled per second', Math.round(ema.throughput) + ' req/s'));
      hud.appendChild(cell('Typical wait (p50)', Math.round(ema.p50) + ' ms'));
      hud.appendChild(cell('Slowest 1% (p99)', Math.round(ema.p99) + ' ms', tg.p99Max == null ? null : ema.p99 <= tg.p99Max));
      hud.appendChild(cell('Requests failed', pctText(ema.errorRate), tg.errorMax == null ? (ema.errorRate > 0.01 ? false : null) : ema.errorRate <= tg.errorMax));
      hud.appendChild(cell('Cost per month', '$' + Math.round(ema.cost).toLocaleString('en-US'), tg.costMax == null ? null : ema.cost <= tg.costMax));
    }
    build();
    step(true);
    var timer = setInterval(function () { step(false); }, 1000);

    return {
      setDesign: function (d) { design = DK.clone(d); killed = {}; down = {}; ema = null; build(); step(true); },
      setRps: function (n) { rps = n; if (slider) slider.value = n; rpsLabel.textContent = 'Traffic: ' + rps + ' requests/s'; },
      stats: function () { return ema; },
      onStats: function (fn) { listeners.push(fn); },
      breakNode: function (id) { toggle(id); }
    };
  };
})();
