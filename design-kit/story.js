/*
 * DK.story(host, cfg): a step-by-step isometric scene player, shared by both design courses.
 *
 *   cfg.nodes  { id: { label, sub, kind, x, z, color, scale } }
 *              kind: 'hex' (a service, default), 'db', 'crowd', 'lb', 'queue', 'cloud', 'cache', 'box'
 *              x, z: position on the floor grid (about -8..8)
 *   cfg.links  [[from, to, 'async'?], ...] thin lines on the floor between nodes
 *   cfg.stats  [{ id, label, icon }] tiles shown above the scene
 *   cfg.steps  [{ title, tag, html,
 *                 show: [ids] (default: all nodes), links: [indexes into cfg.links] (default: links between shown nodes),
 *                 state: { id: 'down' | 'hot' | 'new' | 'dim' },
 *                 stats: { id: value or [value, 'bad'|'ok'|'warn'] },
 *                 flows: [{ path: [ids], kind: 'req'|'fail'|'evt', rate: dots per second, reply: true }] }]
 *   cfg.layout 'screen' to give x (left to right) and z (top to bottom) as seen on screen
 *   cfg.height scene height in px (default 360)
 *
 * A request dot (orange) travels along the path; with reply: true a response dot (green) comes back.
 * kind 'fail' turns red and pops at the last node. kind 'evt' (pink) is a one-way event.
 */
(function (root) {
  'use strict';
  var DK = root.DK = root.DK || {};

  var KIND_COLOR = { hex: 0xf2b77e, lb: 0xe9a66a, db: 0xc4b5fd, crowd: 0xd8c9ab, queue: 0xf9a8d4, cloud: 0xbfdbfe, cache: 0xfcd34d, box: 0xd6d3d1 };
  var DOT = { req: 0xf59e0b, res: 0x22c55e, fail: 0xef4444, evt: 0xec4899 };

  DK.story = function (host, cfg) {
    var steps = cfg.steps || [];
    var cur = 0, paused = false, reframe = null;
    var box = el('div', { class: 'dk-story' });
    host.appendChild(box);

    // stats strip
    var statsRow = el('div', { class: 'dk-st-stats' });
    var statEls = {};
    (cfg.stats || []).forEach(function (s) {
      var v = el('b', { text: '–' });
      var t = el('div', { class: 'dk-st-stat' }, [el('small', { text: (s.icon ? s.icon + ' ' : '') + s.label }), v]);
      statEls[s.id] = { tile: t, val: v };
      statsRow.appendChild(t);
    });
    if ((cfg.stats || []).length) box.appendChild(statsRow);

    // the stage
    var stage = el('div', { class: 'dk-st-stage' });
    box.appendChild(stage);
    var S = window.scene3d ? window.scene3d(stage, { height: cfg.height || 360, distance: 60, fov: 13, rotX: 0.62, rotY: 0.785, sway: false, hint: 'Drag to turn' }) : null;

    // legend + controls
    var replay = el('button', { type: 'button', class: 'dk-st-btn', title: 'Replay this step', 'aria-label': 'Replay this step', text: '↻' });
    var pause = el('button', { type: 'button', class: 'dk-st-btn', title: 'Pause', 'aria-label': 'Pause the animation', text: '❚❚' });
    var full = el('button', { type: 'button', class: 'dk-st-btn', title: 'Full screen', 'aria-label': 'Full screen', text: '⤢' });
    var legend = el('div', { class: 'dk-st-legend' }, [
      el('span', { html: '<i style="background:#f59e0b"></i>request' }),
      el('span', { html: '<i style="background:#22c55e"></i>response' }),
      el('span', { html: '<i style="background:#ef4444"></i>failed' }),
      el('span', { html: '<i style="background:#ec4899"></i>event' }),
      el('span', { class: 'dk-st-ctl' }, [replay, pause, full])
    ]);
    box.appendChild(legend);

    // stepper
    var dots = el('div', { class: 'dk-st-dots' });
    var dotName = el('div', { class: 'dk-st-dotname' });
    var countEl = el('span');
    box.appendChild(el('div', { class: 'dk-st-steps' }, [el('div', { class: 'dk-st-head' }, [el('b', { text: 'In this scene' }), countEl]), dots, dotName]));
    var stepTag = el('span', { class: 'dk-st-tag' });
    var stepNo = el('span', { class: 'dk-st-no' });
    var stepTitle = el('h4');
    var stepText = el('div', { class: 'dk-st-text' });
    box.appendChild(el('div', { class: 'dk-st-card' }, [el('div', { class: 'dk-st-cardhead' }, [stepNo, stepTag]), stepTitle, stepText]));
    var back = el('button', { type: 'button', class: 'btn small', text: '← Back' });
    var next = el('button', { type: 'button', class: 'btn small primary dk-st-next' });
    box.appendChild(el('div', { class: 'dk-st-nav' }, [back, next]));
    var dotBtns = steps.map(function (s, i) {
      var b = el('button', { type: 'button', class: 'dk-st-dot', text: String(i + 1), 'aria-label': 'Step ' + (i + 1) + ': ' + s.title, onclick: function () { go(i); } });
      dots.appendChild(b);
      return b;
    });

    /* ---------- build the scene ---------- */
    var objs = {}, linkObjs = [], movers = [], T = S && S.THREE;
    // layout 'screen': x runs left to right and z top to bottom on the screen, instead of along the floor grid
    if (cfg.layout === 'screen') Object.keys(cfg.nodes).forEach(function (id) {
      var n = cfg.nodes[id], u = n.x, v = n.z * 1.5;
      n.x = (u + v) / Math.SQRT2; n.z = (v - u) / Math.SQRT2;
    });
    var nodes = cfg.nodes || {};
    function P(id) { var n = nodes[id]; return new T.Vector3(n.x, 0, n.z); }
    function topOf(id) { var n = nodes[id]; var k = n.kind || 'hex'; return k === 'crowd' ? 0.9 : k === 'db' ? 1.5 : k === 'queue' ? 0.8 : 1.25; }
    function mat(color) { return new T.MeshStandardMaterial({ color: color, roughness: 0.75, metalness: 0, flatShading: true }); }
    if (S) {
      S.scene.children.forEach(function (l) {
        if (l.isHemisphereLight) l.intensity = 0.7;
        if (l.isDirectionalLight) { l.intensity = 0.95; l.position.set(-6, 12, 4); }
      });
      var floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ color: 0xf4efe4, roughness: 1 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.02; S.root.add(floor);
      var grid = new T.GridHelper(40, 40, 0xe2d9c6, 0xebe4d6); grid.position.y = -0.01; S.root.add(grid);
      Object.keys(nodes).forEach(function (id) {
        var n = nodes[id], k = n.kind || 'hex', col = n.color != null ? n.color : KIND_COLOR[k], g = new T.Group(), sc = n.scale || 1;
        var body;
        if (k === 'db') {
          body = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 1.2, 28), mat(col)); body.position.y = 0.6; g.add(body);
          [0.35, 0.8].forEach(function (y) { var r = new T.Mesh(new T.TorusGeometry(0.8, 0.03, 6, 28), mat(0x8b7fd6)); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
        } else if (k === 'crowd') {
          body = new T.Mesh(new T.BoxGeometry(2.4, 0.18, 2.4), mat(col)); body.position.y = 0.09; g.add(body);
          var pc = [0x60a5fa, 0xf472b6, 0x34d399, 0xfbbf24, 0xa78bfa, 0xf87171];
          for (var i = 0; i < 12; i++) {
            var px = -0.8 + (i % 4) * 0.53, pz = -0.7 + Math.floor(i / 4) * 0.7, c = pc[i % pc.length];
            var b2 = new T.Mesh(new T.CylinderGeometry(0.13, 0.15, 0.42, 10), mat(c)); b2.position.set(px, 0.4, pz); g.add(b2);
            var hd = new T.Mesh(new T.SphereGeometry(0.12, 12, 10), mat(0xf5d0b0)); hd.position.set(px, 0.72, pz); g.add(hd);
          }
        } else if (k === 'queue') {
          for (var q = 0; q < 4; q++) { var seg = new T.Mesh(new T.BoxGeometry(0.42, 0.5, 0.7), mat(col)); seg.position.set(-0.75 + q * 0.5, 0.25, 0); g.add(seg); }
          body = g.children[0];
        } else if (k === 'cloud') {
          [[0, 0.5, 0, 0.6], [0.55, 0.42, 0.1, 0.45], [-0.55, 0.42, -0.1, 0.45]].forEach(function (s) { var m = new T.Mesh(new T.SphereGeometry(s[3], 16, 12), mat(col)); m.position.set(s[0], s[1], s[2]); g.add(m); });
          body = g.children[0];
        } else if (k === 'box' || k === 'cache') {
          body = new T.Mesh(new T.BoxGeometry(1.3, 0.9, 1.3), mat(col)); body.position.y = 0.45; g.add(body);
        } else {
          var r = k === 'lb' ? 0.75 : 1.05, h = k === 'lb' ? 0.75 : 1.15;
          body = new T.Mesh(new T.CylinderGeometry(r, r, h, 6), mat(col)); body.position.y = h / 2; body.rotation.y = Math.PI / 6; g.add(body);
          var lid = new T.Mesh(new T.CylinderGeometry(r * 0.98, r, 0.06, 6), mat(0xfff7ed)); lid.position.y = h + 0.03; lid.rotation.y = Math.PI / 6; g.add(lid);
        }
        g.children.slice().forEach(function (c) {
          if (!c.isMesh || (k === 'crowd' && c !== body)) return;
          var ln = new T.LineSegments(new T.EdgesGeometry(c.geometry, 30), new T.LineBasicMaterial({ color: 0x4a3f2c, transparent: true, opacity: 0.55 }));
          ln.position.copy(c.position); ln.rotation.copy(c.rotation); ln.userData.edge = true; g.add(ln);
        });
        g.scale.set(sc, sc, sc);
        g.position.set(n.x, 0, n.z);
        S.root.add(g);
        var lab = S.label(n.label + (n.sub ? '' : ''), [n.x, topOf(id) * sc + 0.55, n.z], 'dk-st-label');
        if (n.sub) lab.node.innerHTML = '<b>' + esc(n.label) + '</b><small>' + esc(n.sub) + '</small>';
        var badge = S.label('', [n.x, topOf(id) * sc + 1.25, n.z], 'dk-st-badge');
        badge.node.style.visibility = 'hidden';
        objs[id] = { g: g, body: body, lab: lab, badge: badge, base: col, scale: 1, goal: 1 };
      });
      (cfg.links || []).forEach(function (L) {
        var a = P(L[0]), b = P(L[1]);
        var geo = new T.BufferGeometry().setFromPoints([new T.Vector3(a.x, 0.03, a.z), new T.Vector3(b.x, 0.03, b.z)]);
        var m = L[2] === 'async' ? new T.LineDashedMaterial({ color: 0xc084fc, dashSize: 0.3, gapSize: 0.2 }) : new T.LineBasicMaterial({ color: 0xb8a98c });
        var line = new T.Line(geo, m);
        if (L[2] === 'async') line.computeLineDistances();
        S.root.add(line);
        linkObjs.push(line);
      });
      // fit the camera to the nodes and the stage width
      // the camera follows the nodes shown in each step: it aims at their middle and moves back just far enough
      // to see all of them with room for labels (the view looks along the x = z diagonal)
      var RX = 0.62, RY = 0.785, TAN = Math.tan(6.5 * Math.PI / 180), MARGIN = 0.9;
      var bk = [Math.sin(RY) * Math.cos(RX), Math.sin(RX), Math.cos(RY) * Math.cos(RX)];   // from target towards the camera
      var rt = [Math.cos(RY), 0, -Math.sin(RY)];                                             // screen right
      var up = [bk[1] * rt[2] - bk[2] * rt[1], bk[2] * rt[0] - bk[0] * rt[2], bk[0] * rt[1] - bk[1] * rt[0]];
      var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
      var frame = function (ids) {
        var us = [], vs = [];
        ids.forEach(function (id) { var n = nodes[id]; us.push((n.x - n.z) / Math.SQRT2); vs.push((n.x + n.z) / Math.SQRT2); });
        var uc = (Math.min.apply(null, us) + Math.max.apply(null, us)) / 2, vc = (Math.min.apply(null, vs) + Math.max.apply(null, vs)) / 2;
        var tg = [(uc + vc) / Math.SQRT2, 0.9, (vc - uc) / Math.SQRT2], pts = [];
        ids.forEach(function (id) {
          var n = nodes[id], r = 1.3 * (n.scale || 1);
          [[-r, 0, 0], [r, 0, 0], [0, 0, -r], [0, 0, r], [0, 2.6 * (n.scale || 1), 0]].forEach(function (o) { pts.push([n.x + o[0] - tg[0], o[1] - tg[1], n.z + o[2] - tg[2]]); });
        });
        pts.push([4.5 * rt[0], 0, 4.5 * rt[2]], [-4.5 * rt[0], 0, -4.5 * rt[2]]);   // never closer than about 9 units across
        return { tg: tg, pts: pts };
      };
      var all = frame(Object.keys(nodes)), view = all, goalT = all.tg.slice(), curT = all.tg.slice();
      S.setTarget(curT[0], curT[1], curT[2]);
      var fit = function () {
        var w = S.wrap.clientWidth || 700, hh = cfg.height || 360;
        if (w < 520) {   // phones: a stage shaped like the whole scene
          var ux = 0, uy = 0; all.pts.forEach(function (p) { ux = Math.max(ux, Math.abs(dot(p, rt))); uy = Math.max(uy, Math.abs(dot(p, up))); });
          hh = Math.round(Math.max(260, Math.min(420, w * uy / ux * 1.1))); S.wrap.style.height = hh + 'px';
        }
        var asp = w / hh, d = 5;
        view.pts.forEach(function (p) {
          var zc = dot(p, bk);
          d = Math.max(d, zc + Math.abs(dot(p, rt)) / (MARGIN * TAN * asp), zc + Math.abs(dot(p, up)) / (MARGIN * TAN));
        });
        S.setDistance(d * (cfg.zoom || 1));
      };
      reframe = function (ids) { view = frame(ids.filter(function (id) { return nodes[id]; })); goalT = view.tg; fit(); };
      S.onFrame(function () {
        var moved = false;
        for (var k = 0; k < 3; k++) { var dlt = goalT[k] - curT[k]; if (Math.abs(dlt) > 0.002) { curT[k] += dlt * 0.12; moved = true; } }
        if (moved) S.setTarget(curT[0], curT[1], curT[2]);
      });
      requestAnimationFrame(fit); setTimeout(fit, 250); window.addEventListener('resize', fit);
    }

    /* ---------- moving dots ---------- */
    var flows = [], last = 0, acc = [];
    function spawn(f, kind, path) {
      if (movers.length > 90) return;
      var m = new T.Mesh(new T.SphereGeometry(0.16, 12, 10), new T.MeshStandardMaterial({ color: DOT[kind], emissive: DOT[kind], emissiveIntensity: 0.35 }));
      S.root.add(m);
      var pts = path.map(function (id) { var p = P(id); return new T.Vector3(p.x, 0.45, p.z); });
      movers.push({ m: m, pts: pts, t: 0, kind: kind, f: f, path: path });
    }
    if (S) S.onFrame(function (now) {
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      Object.keys(objs).forEach(function (id) {
        var o = objs[id];
        o.scale += (o.goal - o.scale) * 0.18;
        var s = Math.max(0.001, o.scale) * (nodes[id].scale || 1);
        o.g.scale.set(s, s, s);
        o.g.visible = o.scale > 0.02;
        var vis = o.goal > 0.5 && o.scale > 0.6;
        o.lab.node.style.visibility = vis ? 'visible' : 'hidden';
        if (o.hot) o.g.position.y = Math.abs(Math.sin(now / 140)) * 0.12; else o.g.position.y = 0;
      });
      if (paused) return;
      flows.forEach(function (f, i) {
        acc[i] = (acc[i] || 0) + dt * (f.rate || 1.2);
        while (acc[i] >= 1) { acc[i] -= 1; spawn(f, f.kind === 'fail' ? 'req' : f.kind || 'req', f.path); }
      });
      for (var k = movers.length - 1; k >= 0; k--) {
        var mv = movers[k], segs = mv.pts.length - 1;
        mv.t += dt * 1.6 / 1;
        var seg = Math.floor(mv.t), u = mv.t - seg;
        if (seg >= segs) {
          S.root.remove(mv.m); mv.m.geometry.dispose(); mv.m.material.dispose(); movers.splice(k, 1);
          if (mv.f.reply && mv.kind === 'req' && mv.f.kind !== 'fail') spawn(mv.f, 'res', mv.path.slice().reverse());
          continue;
        }
        if (mv.f.kind === 'fail' && seg === segs - 1 && u > 0.6 && mv.kind === 'req') { mv.kind = 'fail'; mv.m.material.color.setHex(DOT.fail); mv.m.material.emissive.setHex(DOT.fail); }
        var a = mv.pts[seg], b = mv.pts[seg + 1];
        mv.m.position.set(a.x + (b.x - a.x) * u, 0.45 + Math.sin(u * Math.PI) * 0.35, a.z + (b.z - a.z) * u);
        if (mv.kind === 'fail' && u > 0.85) mv.m.scale.setScalar(1 + (u - 0.85) * 8);
      }
    });

    /* ---------- show a step ---------- */
    function setStat(id, v) {
      var s = statEls[id]; if (!s) return;
      var tone = null; if (Array.isArray(v)) { tone = v[1]; v = v[0]; }
      s.val.textContent = v;
      s.tile.className = 'dk-st-stat' + (tone ? ' ' + tone : '');
    }
    function go(i) {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      var st = steps[cur];
      var show = st.show || Object.keys(nodes);
      if (reframe) reframe(show);
      if (S) {
        Object.keys(objs).forEach(function (id) {
          var o = objs[id], on = show.indexOf(id) !== -1, state = (st.state || {})[id];
          o.goal = on ? 1 : 0;
          o.hot = state === 'hot';
          var col = state === 'down' ? 0x9ca3af : state === 'hot' ? 0xf87171 : state === 'new' ? 0x86efac : state === 'dim' ? 0xe7e5e4 : o.base;
          o.g.traverse(function (c) { if (c.isMesh && !c.userData.edge && c !== o.g && (c === o.body || (nodes[id].kind || 'hex') !== 'crowd')) { if (c.userData.keep == null) c.userData.keep = c.material.color.getHex(); c.material.color.setHex(c.userData.keep === o.base || state ? (c.userData.keep === 0xfff7ed || c.userData.keep === 0x8b7fd6 ? c.userData.keep : col) : c.userData.keep); } });
          var badge = state === 'down' ? '✕ down' : state === 'new' ? 'new' : state === 'hot' ? 'overloaded' : '';
          o.badge.node.textContent = badge;
          o.badge.node.className = 'w3d-label dk-st-badge ' + (state || '');
          o.badge.node.style.visibility = badge && on ? 'visible' : 'hidden';
        });
        (cfg.links || []).forEach(function (L, k) {
          var on = st.links ? st.links.indexOf(k) !== -1 : (show.indexOf(L[0]) !== -1 && show.indexOf(L[1]) !== -1);
          linkObjs[k].visible = on;
        });
        movers.forEach(function (mv) { S.root.remove(mv.m); }); movers.length = 0; acc = [];
        flows = (st.flows || []).filter(function (f) { return f.path.every(function (id) { return nodes[id]; }); });
      }
      Object.keys(statEls).forEach(function (id) { setStat(id, st.stats && st.stats[id] != null ? st.stats[id] : '–'); });
      dotBtns.forEach(function (b, k) { b.classList.toggle('on', k === cur); b.classList.toggle('done', k < cur); });
      dotName.textContent = st.title;
      countEl.textContent = 'Step ' + (cur + 1) + ' of ' + steps.length;
      stepNo.textContent = 'STEP ' + (cur + 1) + ' / ' + steps.length;
      stepTag.textContent = st.tag || '';
      stepTag.style.display = st.tag ? '' : 'none';
      stepTitle.textContent = st.title;
      stepText.innerHTML = st.html || '';
      back.disabled = cur === 0;
      next.disabled = cur === steps.length - 1;
      next.textContent = cur === steps.length - 1 ? 'Done ✓' : 'Next: ' + steps[cur + 1].title + ' →';
    }
    back.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    replay.addEventListener('click', function () { go(cur); });
    pause.addEventListener('click', function () { paused = !paused; pause.textContent = paused ? '▶' : '❚❚'; pause.setAttribute('aria-label', paused ? 'Play the animation' : 'Pause the animation'); });
    full.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box.requestFullscreen) box.requestFullscreen();
    });
    if (!S) stage.appendChild(el('p', { class: 'w-note', text: '(3D is not available in this browser; the steps and numbers still work.)' }));
    go(0);
    return { go: go, get step() { return cur; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
