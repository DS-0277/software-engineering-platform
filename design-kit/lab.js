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
    var box = el('div', { class: 'dk-lab' });
    host.appendChild(box);
    var stage = el('div', { class: 'dk-lab-stage' });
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
    box.appendChild(row);
    var hud = el('div', { class: 'dk-hud' });
    box.appendChild(hud);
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

    /* ---------- 3D ---------- */
    function make3d() {
      var S = window.scene3d(stage, { height: opts.height || 380, distance: opts.distance || 20, rotX: 0.75, rotY: -0.25, sway: false, hint: 'Drag to turn · click a box to break or repair it' });
      if (!S) return null;
      var T = S.THREE;
      var xs = design.nodes.map(function (n) { return n.x + NW / 2; }), ys = design.nodes.map(function (n) { return n.y + NH / 2; });
      var cx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, cy = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
      var span = Math.max(300, Math.max.apply(null, xs) - Math.min.apply(null, xs), (Math.max.apply(null, ys) - Math.min.apply(null, ys)) * 1.6);
      var scale = 14 / span;
      function fitCam() {
        var w = S.wrap.clientWidth || stage.clientWidth;
        if (!w) return;
        var asp = w / (opts.height || 380);
        S.setDistance((opts.distance || 15) * Math.min(2.4, Math.max(1, 1.7 / asp)));
      }
      S.setDistance(opts.distance || 15);
      requestAnimationFrame(fitCam);
      setTimeout(fitCam, 300);
      window.addEventListener('resize', fitCam);
      var pos = {}, parts = {}, bars = {}, pickables = [];
      var floor = new T.Mesh(new T.PlaneGeometry(140, 100), new T.MeshStandardMaterial({ color: 0xeef0fb, roughness: 0.95 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.02;
      S.root.add(floor);

      function mesh(geo, color) { var m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: color, roughness: 0.5, metalness: 0.1 })); S.root.add(m); return m; }
      design.nodes.forEach(function (n) {
        var ty = DK.typeOf(n.type);
        var col = parseInt(ty.color.slice(1), 16);
        var p = new T.Vector3((n.x + NW / 2 - cx) * scale, 0, (n.y + NH / 2 - cy) * scale);
        pos[n.id] = p;
        var list = [];
        var inst = DK.SCALED[n.type] ? Math.max(1, Math.round((n.props && n.props.replicas) || 1)) : 1;
        for (var i = 0; i < inst; i++) {
          var off = (i - (inst - 1) / 2) * 0.75;
          var m;
          switch (ty.shape) {
            case 'rack': m = mesh(new T.BoxGeometry(0.6, 1.3, 0.7), col); m.position.set(p.x + off, 0.65, p.z); break;
            case 'cylinder': m = mesh(new T.CylinderGeometry(0.45, 0.45, 0.9, 24), col); m.position.set(p.x + off * 1.2, 0.45, p.z); break;
            case 'cube': m = mesh(new T.BoxGeometry(0.7, 0.7, 0.7), col); m.position.set(p.x + off, 0.35, p.z); break;
            case 'diamond': m = mesh(new T.OctahedronGeometry(0.55), col); m.position.set(p.x + off, 0.6, p.z); break;
            case 'tube': m = mesh(new T.CylinderGeometry(0.3, 0.3, 1.6, 20), col); m.rotation.z = Math.PI / 2; m.position.set(p.x + off, 0.32, p.z); break;
            case 'globe': m = mesh(new T.SphereGeometry(0.55, 20, 14), col); m.material.wireframe = false; m.material.transparent = true; m.material.opacity = 0.85; m.position.set(p.x + off, 0.6, p.z); break;
            case 'bucket': m = mesh(new T.CylinderGeometry(0.55, 0.4, 0.8, 24), col); m.position.set(p.x + off, 0.4, p.z); break;
            case 'person':
              m = mesh(new T.SphereGeometry(0.22, 16, 12), col); m.position.set(p.x + off, 1.0, p.z);
              var body = mesh(new T.CylinderGeometry(0.22, 0.32, 0.7, 16), col); body.position.set(p.x + off, 0.4, p.z);
              [-0.55, 0.55].forEach(function (dx) {
                var h2 = mesh(new T.SphereGeometry(0.16, 14, 10), col); h2.position.set(p.x + dx, 0.75, p.z - 0.3);
                var b2 = mesh(new T.CylinderGeometry(0.16, 0.24, 0.5, 14), col); b2.position.set(p.x + dx, 0.27, p.z - 0.3);
              });
              break;
            case 'screen': m = mesh(new T.BoxGeometry(1.2, 0.8, 0.1), col); m.position.set(p.x + off, 0.6, p.z); break;
            default: m = mesh(new T.BoxGeometry(1.1, 0.7, 0.8), col);
              m.position.set(p.x + off, 0.35, p.z);
          }
          m.userData = { id: n.id, idx: i, baseColor: col, baseY: m.position.y };
          list.push(m);
          pickables.push(m);
        }
        parts[n.id] = list;
        if (n.type !== 'client' && n.type !== 'person') {
          var back = mesh(new T.BoxGeometry(1, 0.08, 0.08), 0xd8dbee);
          back.position.set(p.x, 1.75, p.z);
          var bar = mesh(new T.BoxGeometry(1, 0.1, 0.1), 0x10b981);
          bar.position.set(p.x, 1.75, p.z);
          bars[n.id] = bar;
        }
        S.label(n.label || ty.label, [p.x, -0.05, p.z + 0.95], 'small');
      });
      var G = DK.graph(design);
      design.edges.forEach(function (e) {
        var a = pos[e.from], b = pos[e.to];
        if (!a || !b) return;
        var l = S.line([[a.x, 0.15, a.z], [b.x, 0.15, b.z]], e.mode === 'async' ? 0xbe185d : 0x8a91c8);
        if (e.mode === 'async') { l.material = new T.LineDashedMaterial({ color: 0xbe185d, dashSize: 0.25, gapSize: 0.18 }); l.computeLineDistances(); }
      });

      // packets
      var pGeo = new T.SphereGeometry(0.11, 10, 8);
      var okMat = new T.MeshBasicMaterial({ color: 0x22d3ee }), badMat = new T.MeshBasicMaterial({ color: 0xef4444 });
      var live = [];
      function launch(tr, delay) {
        var pts = tr.hops.map(function (h) { return pos[h.id]; }).filter(Boolean);
        if (!pts.length) return;
        var m = new T.Mesh(pGeo, okMat);
        m.visible = false;
        S.root.add(m);
        live.push({ m: m, pts: pts, t0: performance.now() + delay, leg: 380, ok: tr.ok });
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
          p.m.position.set(A.x + (B.x - A.x) * f, 0.35 + Math.sin(f * Math.PI) * 0.4, A.z + (B.z - A.z) * f);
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
        if (hit) toggle(hit.object.userData.id, hit.object.userData.idx);
      });

      return {
        look: function () {
          design.nodes.forEach(function (n) {
            var list = parts[n.id] || [];
            var k = killed[n.id] || 0;
            list.forEach(function (m, i) {
              var dead = down[n.id] || (DK.SCALED[n.type] && i >= list.length - k);
              m.material.color.setHex(dead ? 0x9ca3af : m.userData.baseColor);
              m.position.y = dead ? m.userData.baseY * 0.35 : m.userData.baseY;
              m.rotation.x = dead ? 0.35 : 0;
            });
            var bar = bars[n.id];
            if (bar) {
              var u = last && last.nodes[n.id] ? last.nodes[n.id].util : 0;
              if (n.type === 'cdn' || n.type === 'dns') u = 0;
              bar.scale.x = Math.max(0.02, u);
              bar.position.x = pos[n.id].x - 0.5 + 0.5 * Math.max(0.02, u);
              bar.material.color.setHex(u < 0.6 ? 0x10b981 : u < 0.85 ? 0xf59e0b : 0xef4444);
            }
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
        return el('div', { class: 'dk-stat' + (good == null ? '' : good ? ' ok' : ' bad') }, [el('b', { text: value }), el('span', { text: label })]);
      }
      hud.innerHTML = '';
      hud.appendChild(cell('handled per second', Math.round(ema.throughput) + ' req/s'));
      hud.appendChild(cell('typical wait (p50)', Math.round(ema.p50) + ' ms'));
      hud.appendChild(cell('slowest 1% (p99)', Math.round(ema.p99) + ' ms', tg.p99Max == null ? null : ema.p99 <= tg.p99Max));
      hud.appendChild(cell('requests failed', pctText(ema.errorRate), tg.errorMax == null ? (ema.errorRate > 0.01 ? false : null) : ema.errorRate <= tg.errorMax));
      hud.appendChild(cell('cost per month', '$' + Math.round(ema.cost).toLocaleString('en-US'), tg.costMax == null ? null : ema.cost <= tg.costMax));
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
