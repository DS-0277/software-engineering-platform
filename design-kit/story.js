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
 *   node extras: y (height above the floor), labelAt: 'right'; step extras: focus [ids] to frame, minSpan, badges { id: text }
 *   states also: change, check, work, pass, bad (see STATE)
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

  /* ---------- DK.iso: the isometric look, shared by DK.story and DK.lab ---------- */
  var STATE = {
    down:   { col: 0x9ca3af, badge: '✕ down' },
    hot:    { col: 0xf87171, badge: 'overloaded', bob: true },
    'new':  { col: 0x86efac, badge: 'new' },
    dim:    { col: 0xe7e5e4, badge: '' },
    change: { col: 0xfb923c, badge: 'must change', rise: 0.45, bob: true },
    check:  { col: 0xfde68a, badge: 'check it', rise: 0.2 },
    work:   { col: 0x86efac, badge: 'did work' },
    pass:   { col: 0xd6d3d1, badge: 'passed it on' },
    bad:    { col: 0xfca5a5, badge: 'bypassed' }
  };
  var KEEP = [0xfff7ed, 0x8b7fd6];   // lids and rings keep their colour
  DK.iso = {
    KIND_COLOR: KIND_COLOR, DOT: DOT, STATE: STATE,
    RX: 0.62, RY: 0.785, FOV: 13,
    mat: function (T, color) { return new T.MeshStandardMaterial({ color: color, roughness: 0.75, metalness: 0, flatShading: true }); },
    // lights, a cream floor and a faint grid
    setup: function (S, theme) {
      var T = S.THREE, vivid = theme === 'vivid';
      S.scene.children.forEach(function (l) {
        if (l.isHemisphereLight) l.intensity = vivid ? 0.8 : 0.7;
        if (l.isDirectionalLight) { l.intensity = vivid ? 1.05 : 0.95; l.position.set(-6, 12, 4); }
      });
      var floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ color: vivid ? 0xeef0fb : 0xf4efe4, roughness: 1 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.02; S.root.add(floor);
      var grid = vivid ? new T.GridHelper(40, 40, 0xd5daf5, 0xe1e5f8) : new T.GridHelper(40, 40, 0xe2d9c6, 0xebe4d6); grid.position.y = -0.01; S.root.add(grid);
    },
    // the bright palette used by theme 'vivid'
    VIVID: [0x818cf8, 0xf472b6, 0x2dd4bf, 0xfbbf24, 0xa78bfa, 0x4ade80, 0x38bdf8, 0xfb923c, 0xf87171],
    VIVID_KIND: { db: 0x8b5cf6, crowd: 0xe0e7ff, queue: 0xf472b6, cloud: 0x7dd3fc, cache: 0xfacc15, lb: 0x60a5fa, slab: 0xa5b4fc, chip: 0xfde047, box: 0x93c5fd, tower: 0x93c5fd },
    // one block: returns { g (a Group at the origin), body, top (height of its top) }
    node: function (T, kind, col, vivid) {
      var k = kind || 'hex', g = new T.Group(), body, top = 1.25, mat = function (c) { var m = DK.iso.mat(T, c); if (vivid && c !== 0xfff7ed && c !== 0xf5d0b0) { m.emissive = new T.Color(c); m.emissiveIntensity = 0.12; } return m; };
      if (col == null) col = KIND_COLOR[k] != null ? KIND_COLOR[k] : KIND_COLOR.box;
      if (k === 'db') {
        body = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 1.2, 28), mat(col)); body.position.y = 0.6; g.add(body);
        [0.35, 0.8].forEach(function (y) { var r = new T.Mesh(new T.TorusGeometry(0.8, 0.03, 6, 28), mat(0x8b7fd6)); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
        top = 1.5;
      } else if (k === 'crowd') {
        body = new T.Mesh(new T.BoxGeometry(2.4, 0.18, 2.4), mat(col)); body.position.y = 0.09; g.add(body);
        var pc = [0x60a5fa, 0xf472b6, 0x34d399, 0xfbbf24, 0xa78bfa, 0xf87171];
        for (var i = 0; i < 12; i++) {
          var px = -0.8 + (i % 4) * 0.53, pz = -0.7 + Math.floor(i / 4) * 0.7, c = pc[i % pc.length];
          var b2 = new T.Mesh(new T.CylinderGeometry(0.13, 0.15, 0.42, 10), mat(c)); b2.position.set(px, 0.4, pz); b2.userData.people = true; g.add(b2);
          var hd = new T.Mesh(new T.SphereGeometry(0.12, 12, 10), mat(0xf5d0b0)); hd.position.set(px, 0.72, pz); hd.userData.people = true; g.add(hd);
        }
        top = 0.9;
      } else if (k === 'queue') {
        for (var q = 0; q < 4; q++) { var seg = new T.Mesh(new T.BoxGeometry(0.42, 0.5, 0.7), mat(col)); seg.position.set(-0.75 + q * 0.5, 0.25, 0); g.add(seg); }
        body = g.children[0]; top = 0.8;
      } else if (k === 'cloud') {
        [[0, 0.5, 0, 0.6], [0.55, 0.42, 0.1, 0.45], [-0.55, 0.42, -0.1, 0.45]].forEach(function (s) { var m = new T.Mesh(new T.SphereGeometry(s[3], 16, 12), mat(col)); m.position.set(s[0], s[1], s[2]); g.add(m); });
        body = g.children[0];
      } else if (k === 'slab') {
        body = new T.Mesh(new T.BoxGeometry(3.6, 0.5, 2.4), mat(col)); body.position.y = 0.25; g.add(body); top = 0.5;
      } else if (k === 'chip') {
        body = new T.Mesh(new T.BoxGeometry(0.9, 0.12, 0.5), mat(col)); body.position.y = 0.06; g.add(body); top = 0.12;
      } else if (k === 'box' || k === 'cache') {
        body = new T.Mesh(new T.BoxGeometry(1.3, 0.9, 1.3), mat(col)); body.position.y = 0.45; g.add(body); top = 0.9;
      } else if (k === 'tower') {
        body = new T.Mesh(new T.BoxGeometry(1.6, 2.2, 1.6), mat(col)); body.position.y = 1.1; g.add(body); top = 2.2;
      } else {
        var r = k === 'lb' ? 0.75 : 1.05, h = k === 'lb' ? 0.75 : 1.15;
        body = new T.Mesh(new T.CylinderGeometry(r, r, h, 6), mat(col)); body.position.y = h / 2; body.rotation.y = Math.PI / 6; g.add(body);
        var lid = new T.Mesh(new T.CylinderGeometry(r * 0.98, r, 0.06, 6), mat(0xfff7ed)); lid.position.y = h + 0.03; lid.rotation.y = Math.PI / 6; g.add(lid);
        top = h + 0.1;
      }
      g.children.slice().forEach(function (c) {
        if (!c.isMesh || c.userData.people) return;
        var ln = new T.LineSegments(new T.EdgesGeometry(c.geometry, 30), new T.LineBasicMaterial({ color: vivid ? 0x312e81 : 0x4a3f2c, transparent: true, opacity: vivid ? 0.35 : 0.55 }));
        ln.position.copy(c.position); ln.rotation.copy(c.rotation); ln.userData.edge = true; g.add(ln);
      });
      if (vivid) {   // a soft shadow under the block
        var sh = new T.Mesh(new T.CircleGeometry(k === 'crowd' || k === 'slab' ? 1.9 : 1.25, 28), new T.MeshBasicMaterial({ color: 0x1e1b4b, transparent: true, opacity: 0.13, depthWrite: false }));
        sh.rotation.x = -Math.PI / 2; sh.position.y = 0.004; sh.userData.edge = true; g.add(sh);
      }
      g.userData.base = col; g.userData.vivid = !!vivid;
      return { g: g, body: body, top: top };
    },
    // recolour a block for a state ('down', 'hot', ...) or back to its own colour (null)
    paint: function (g, state) {
      // vivid blocks keep their own colour for good states; the ring and badge show the state
      var st = g.userData.vivid && ['new', 'pass', 'work', 'check'].indexOf(state) !== -1 ? null : STATE[state], base = g.userData.base;
      g.traverse(function (c) {
        if (!c.isMesh || c.userData.edge || c.userData.people) return;
        if (c.userData.keep == null) c.userData.keep = c.material.color.getHex();
        var own = c.userData.keep;
        c.material.color.setHex(KEEP.indexOf(own) !== -1 ? own : st ? st.col : own);
      });
    },
    // the camera distance at which every point [x, y, z] (relative to the target) is inside the view
    distance: function (pts, asp, margin) {
      var RX = DK.iso.RX, RY = DK.iso.RY, TAN = Math.tan(DK.iso.FOV / 2 * Math.PI / 180), m = margin || 0.9;
      var bk = [Math.sin(RY) * Math.cos(RX), Math.sin(RX), Math.cos(RY) * Math.cos(RX)];
      var rt = [Math.cos(RY), 0, -Math.sin(RY)];
      var up = [bk[1] * rt[2] - bk[2] * rt[1], bk[2] * rt[0] - bk[0] * rt[2], bk[0] * rt[1] - bk[1] * rt[0]];
      var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
      var d = 5, ux = 0, uy = 0;
      pts.forEach(function (p) {
        var zc = dot(p, bk), x = Math.abs(dot(p, rt)), y = Math.abs(dot(p, up));
        ux = Math.max(ux, x); uy = Math.max(uy, y);
        d = Math.max(d, zc + x / (m * TAN * asp), zc + y / (m * TAN));
      });
      return { d: d, shape: uy / Math.max(0.001, ux), right: rt };
    },
    // middle of a set of {x, y, z} places, measured the way the camera sees them
    centre: function (list) {
      var us = [], vs = [], ys = [];
      list.forEach(function (n) { us.push((n.x - n.z) / Math.SQRT2); vs.push((n.x + n.z) / Math.SQRT2); ys.push(n.y || 0); });
      var uc = (Math.min.apply(null, us) + Math.max.apply(null, us)) / 2, vc = (Math.min.apply(null, vs) + Math.max.apply(null, vs)) / 2;
      return [(uc + vc) / Math.SQRT2, 0.9 + (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2, (vc - uc) / Math.SQRT2];
    }
  };

  // the colour style of the 3D scenes: 'classic' (warm cream, Chapters 1-5) or 'vivid' (bright, Chapter 6 on).
  // A learner's choice is saved and used by every scene; without one, each scene uses the style it was made for.
  DK.theme = {
    KEY: 'designkit.theme.v1',
    get: function () { try { var t = localStorage.getItem(DK.theme.KEY); return t === 'vivid' || t === 'classic' ? t : null; } catch (e) { return null; } },
    set: function (t) { try { localStorage.setItem(DK.theme.KEY, t); } catch (e) { /* private mode */ } window.dispatchEvent(new CustomEvent('dk-theme', { detail: t })); },
    // a scene made for one style, shown in the other: soften its own colours towards cream
    soften: function (col) {
      var a = 0.45, c = 0xf4efe4, ch = function (sh) { return Math.round(((col >> sh) & 255) * (1 - a) + ((c >> sh) & 255) * a) << sh; };
      return ch(16) | ch(8) | ch(0);
    },
    button: function (vivid, onPick) {
      return el('button', { type: 'button', class: 'dk-st-btn dk-theme-btn', title: vivid ? 'Switch to the classic colours' : 'Switch to the vivid colours', 'aria-label': vivid ? 'Switch to the classic colours' : 'Switch to the vivid colours', text: '🎨', onclick: function () { DK.theme.set(vivid ? 'classic' : 'vivid'); if (onPick) onPick(); } });
    }
  };

  // DK.story keeps the scene's settings so it can rebuild itself, on the same step, when the colour style changes
  DK.story = function (host, cfg0) {
    var keep = JSON.stringify(cfg0), made = null;
    function build(start) {
      var cfg = JSON.parse(keep), own = cfg.theme === 'vivid' ? 'vivid' : 'classic', th = DK.theme.get() || own;
      cfg.theme = th;
      if (own === 'vivid' && th === 'classic') {
        Object.keys(cfg.nodes || {}).forEach(function (id) { if (cfg.nodes[id].color != null) cfg.nodes[id].color = DK.theme.soften(cfg.nodes[id].color); });
        Object.keys(cfg.zones || {}).forEach(function (id) { if (cfg.zones[id].color != null) cfg.zones[id].color = DK.theme.soften(cfg.zones[id].color); });
      }
      var old = made && made.box;
      made = storyOnce(host, cfg, start || 0);
      if (old && old.parentNode) { old.parentNode.insertBefore(made.box, old); old.parentNode.removeChild(old); }
    }
    function onTheme() {
      if (!made || !made.box.isConnected) { window.removeEventListener('dk-theme', onTheme); return; }
      build(made.step);
    }
    window.addEventListener('dk-theme', onTheme);
    build(0);
    return { go: function (i) { made.go(i); }, get step() { return made.step; } };
  };

  function storyOnce(host, cfg, start) {
    var steps = cfg.steps || [];
    var cur = 0, paused = false, reframe = null;
    var vivid = cfg.theme === 'vivid';
    var box = el('div', { class: 'dk-story' + (vivid ? ' vivid' : '') });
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
      el('span', { class: 'dk-st-ctl' }, [DK.theme.button(vivid), replay, pause, full])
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
    var objs = {}, linkObjs = [], movers = [], zoneObjs = {}, rings = [], T = S && S.THREE;
    // layout 'screen': x runs left to right and z top to bottom on the screen, instead of along the floor grid
    if (cfg.layout === 'screen') Object.keys(cfg.nodes).forEach(function (id) {
      var n = cfg.nodes[id], u = n.x, v = n.z * 1.5;
      n.x = (u + v) / Math.SQRT2; n.z = (v - u) / Math.SQRT2;
    });
    var nodes = cfg.nodes || {};
    function P(id) { var n = nodes[id]; return new T.Vector3(n.x, n.y || 0, n.z); }
    var tops = {};
    function topOf(id) { return tops[id] || 1.25; }
    function Y(id) { return nodes[id].y || 0; }
    function dotY(id) { var k = nodes[id].kind || 'hex'; return Y(id) + (k === 'slab' || k === 'chip' ? topOf(id) * (nodes[id].scale || 1) + 0.25 * Math.min(1, nodes[id].scale || 1) : 0.45 * Math.min(1, nodes[id].scale || 1)); }
    if (S) {
      DK.iso.setup(S, cfg.theme);
      // coloured zones on the floor (for example bounded contexts); x, z, w, d follow the node layout
      var zones = cfg.zones || {};
      Object.keys(zones).forEach(function (zid, zi) {
        var z = zones[zid], col = z.color != null ? z.color : DK.iso.VIVID[zi % DK.iso.VIVID.length];
        var w = z.w || 6, d = z.d || 4, grp = new T.Group();
        var plate = new T.Mesh(new T.BoxGeometry(w, 0.12, d * (cfg.layout === 'screen' ? 1.5 : 1)), new T.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.32, roughness: 0.9, depthWrite: false }));
        plate.position.y = 0.06; grp.add(plate);
        var rim = new T.LineSegments(new T.EdgesGeometry(plate.geometry), new T.LineBasicMaterial({ color: col }));
        rim.position.copy(plate.position); grp.add(rim);
        var cx = z.x || 0, cz = z.z || 0;
        if (cfg.layout === 'screen') { var u = cx, v = cz * 1.5; cx = (u + v) / Math.SQRT2; cz = (v - u) / Math.SQRT2; grp.rotation.y = Math.PI / 4; }
        grp.position.set(cx, 0, cz);
        S.root.add(grp);
        // the name sits on the far corner of the zone
        var corner = cfg.layout === 'screen' ? [cx + (-w / 2 * Math.cos(Math.PI / 4)) + (-(d * 1.5) / 2 * Math.sin(Math.PI / 4)), cz + (w / 2 * Math.sin(Math.PI / 4)) + (-(d * 1.5) / 2 * Math.cos(Math.PI / 4))] : [cx - w / 2, cz - d / 2];
        var zl = S.label(z.label, [corner[0], 0.2, corner[1]], 'dk-st-zone');
        zl.node.style.background = '#' + ('000000' + col.toString(16)).slice(-6);
        var D2 = d * (cfg.layout === 'screen' ? 1.5 : 1) / 2, rot = cfg.layout === 'screen' ? Math.PI / 4 : 0;
        var corners = [[-w / 2, -D2], [w / 2, -D2], [w / 2, D2], [-w / 2, D2]].map(function (c) { return [cx + c[0] * Math.cos(rot) + c[1] * Math.sin(rot), cz - c[0] * Math.sin(rot) + c[1] * Math.cos(rot)]; });
        zoneObjs[zid] = { g: grp, lab: zl, goal: 1, s: 1, corners: corners };
      });
      var nextCol = 0;
      Object.keys(nodes).forEach(function (id) {
        var n = nodes[id], sc = n.scale || 1;
        var col = n.color;
        if (col == null && vivid) col = n.zone && zones[n.zone] && zones[n.zone].color != null ? zones[n.zone].color : DK.iso.VIVID_KIND[n.kind] != null ? DK.iso.VIVID_KIND[n.kind] : DK.iso.VIVID[nextCol++ % DK.iso.VIVID.length];
        var made = DK.iso.node(T, n.kind, col, vivid), g = made.g;
        tops[id] = made.top;
        g.scale.set(sc, sc, sc);
        g.position.set(n.x, Y(id), n.z);
        S.root.add(g);
        var lab = S.label(n.label, [n.x, Y(id) + made.top * sc + 0.55, n.z], 'dk-st-label');
        if (n.sub) lab.node.innerHTML = '<b>' + esc(n.label) + '</b><small>' + esc(n.sub) + '</small>';
        lab.follow = g;
        if (n.labelAt === 'right') { lab.offset = new T.Vector3(Math.cos(DK.iso.RY) * 2.6 * sc, made.top * sc * 0.5, -Math.sin(DK.iso.RY) * 2.6 * sc); }
        else lab.offset = new T.Vector3(0, made.top * sc + 0.55, 0);
        var badge = S.label('', [n.x, Y(id) + made.top * sc + 1.25, n.z], 'dk-st-badge');
        badge.node.style.visibility = 'hidden'; badge.follow = g; badge.offset = n.labelAt === 'right' ? new T.Vector3(-lab.offset.x, lab.offset.y, -lab.offset.z) : new T.Vector3(0, made.top * sc + 1.25, 0);
        objs[id] = { g: g, body: made.body, lab: lab, badge: badge, base: g.userData.base, scale: 1, goal: 1, rise: 0, riseGoal: 0, hx: n.x, hz: n.z, tx: n.x, tz: n.z };
      });
      (cfg.links || []).forEach(function (L) {
        var a = P(L[0]), b = P(L[1]);
        var geo = new T.BufferGeometry().setFromPoints([new T.Vector3(a.x, Y(L[0]) + 0.03, a.z), new T.Vector3(b.x, Y(L[1]) + 0.03, b.z)]);
        var m = L[2] === 'async' ? new T.LineDashedMaterial({ color: vivid ? 0xd946ef : 0xc084fc, dashSize: 0.3, gapSize: 0.2 }) : new T.LineBasicMaterial({ color: vivid ? 0x8b93c9 : 0xb8a98c });
        var line = new T.Line(geo, m);
        if (L[2] === 'async') line.computeLineDistances();
        S.root.add(line);
        linkObjs.push(line);
      });
      // fit the camera to the nodes and the stage width
      // the camera follows the nodes shown in each step: it aims at their middle and moves back just far enough
      // to see all of them with room for labels
      var frame = function (ids, minSpan, zids) {
        var XZ = function (id) { var o = objs[id]; return o ? [o.tx, o.tz] : [nodes[id].x, nodes[id].z]; };
        var list = ids.map(function (id) { var q = XZ(id); return { x: q[0], y: Y(id), z: q[1] }; });
        var zc = [];   // corners of the zones shown, so a zone and its name stay in view
        (zids || []).forEach(function (zid) { if (zoneObjs[zid]) zoneObjs[zid].corners.forEach(function (c) { zc.push(c); list.push({ x: c[0], y: 0, z: c[1] }); }); });
        var tg = DK.iso.centre(list), pts = [], half = (minSpan || 9) / 2, rt = [Math.cos(DK.iso.RY), 0, -Math.sin(DK.iso.RY)];
        ids.forEach(function (id) {
          var n = nodes[id], q = XZ(id), sc = n.scale || 1, r = 1.3 * sc, w = (n.kind === 'slab' ? 1.9 : 1) * r, y0 = Y(id);
          [[-w, 0, 0], [w, 0, 0], [0, 0, -w], [0, 0, w], [0, topOf(id) * sc + 1.3 * Math.max(sc, 0.3), 0]].concat(n.labelAt === 'right' ? [[Math.cos(DK.iso.RY) * 4.6 * sc, 0, -Math.sin(DK.iso.RY) * 4.6 * sc], [-Math.cos(DK.iso.RY) * 4.2 * sc, 0, Math.sin(DK.iso.RY) * 4.2 * sc]] : []).forEach(function (o) { pts.push([q[0] + o[0] - tg[0], y0 + o[1] - tg[1], q[1] + o[2] - tg[2]]); });
        });
        zc.forEach(function (c) { pts.push([c[0] - tg[0], 0.6 - tg[1], c[1] - tg[2]]); });
        pts.push([half * rt[0], 0, half * rt[2]], [-half * rt[0], 0, -half * rt[2]]);
        return { tg: tg, pts: pts };
      };
      var all = frame(Object.keys(nodes), cfg.minSpan, Object.keys(zoneObjs)), view = all, goalT = all.tg.slice(), curT = all.tg.slice();
      S.setTarget(curT[0], curT[1], curT[2]);
      var fit = function () {
        var w = S.wrap.clientWidth || 700, hh = cfg.height || 360;
        if (w < 520) {   // phones: a stage shaped like the whole scene
          hh = Math.round(Math.max(260, Math.min(420, w * DK.iso.distance(all.pts, 1).shape * 1.1))); S.wrap.style.height = hh + 'px';
        }
        S.setDistance(DK.iso.distance(view.pts, w / hh).d * (cfg.zoom || 1));
      };
      reframe = function (ids, minSpan, zids) { view = frame(ids.filter(function (id) { return nodes[id]; }), minSpan || cfg.minSpan, zids); goalT = view.tg; fit(); };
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
      var m = new T.Mesh(new T.SphereGeometry(0.16, 12, 10), new T.MeshStandardMaterial({ color: DOT[kind], emissive: DOT[kind], emissiveIntensity: vivid ? 0.7 : 0.35 }));
      S.root.add(m);
      if (vivid) {   // a short glowing trail
        m.userData.trail = [0.6, 0.35].map(function (op) { var t = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), new T.MeshBasicMaterial({ color: DOT[kind], transparent: true, opacity: op })); S.root.add(t); return t; });
        m.userData.hist = [];
      }
      var pts = path.map(function (id) { var p = P(id); return new T.Vector3(p.x, dotY(id) + (objs[id] ? objs[id].rise : 0), p.z); });
      var ds = Math.min.apply(null, path.map(function (id) { return Math.min(1, nodes[id].scale || 1); }));
      m.scale.setScalar(ds);
      movers.push({ m: m, pts: pts, t: 0, kind: kind, f: f, path: path, ds: ds });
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
        o.rise += (o.riseGoal - o.rise) * 0.12;
        o.g.position.x += (o.tx - o.g.position.x) * 0.08; o.g.position.z += (o.tz - o.g.position.z) * 0.08;
        nodes[id].x = o.g.position.x; nodes[id].z = o.g.position.z;
        o.g.position.y = Y(id) + o.rise + (o.hot ? Math.abs(Math.sin(now / 140)) * 0.12 : vivid && nodes[id].kind !== 'crowd' && nodes[id].kind !== 'slab' ? Math.sin(now / 700 + id.length) * 0.04 : 0);
      });
      Object.keys(zoneObjs).forEach(function (zid) {
        var z = zoneObjs[zid]; z.s += (z.goal - z.s) * 0.15;
        z.g.scale.set(Math.max(0.001, z.s), 1, Math.max(0.001, z.s)); z.g.visible = z.s > 0.02;
        z.lab.node.style.visibility = z.goal > 0.5 && z.s > 0.6 ? 'visible' : 'hidden';
      });
      rings.forEach(function (r) {
        var o = objs[r.id], ph = ((now / 1300) + r.off) % 1;
        r.m.visible = o.goal > 0.5 && o.scale > 0.6;
        r.m.position.set(o.g.position.x, o.g.position.y + 0.05, o.g.position.z);
        r.m.scale.setScalar((0.8 + ph * 1.2) * (nodes[r.id].scale || 1)); r.m.material.opacity = 0.55 * (1 - ph);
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
          S.root.remove(mv.m); mv.m.geometry.dispose(); mv.m.material.dispose(); (mv.m.userData.trail || []).forEach(function (t) { S.root.remove(t); t.geometry.dispose(); t.material.dispose(); }); movers.splice(k, 1);
          if (mv.f.reply && mv.kind === 'req' && mv.f.kind !== 'fail') spawn(mv.f, 'res', mv.path.slice().reverse());
          continue;
        }
        if (mv.f.kind === 'fail' && seg === segs - 1 && u > 0.6 && mv.kind === 'req') { mv.kind = 'fail'; mv.m.material.color.setHex(DOT.fail); mv.m.material.emissive.setHex(DOT.fail); }
        var a = mv.pts[seg], b = mv.pts[seg + 1];
        mv.m.position.set(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * 0.35 * mv.ds, a.z + (b.z - a.z) * u);
        if (mv.kind === 'fail' && u > 0.85) mv.m.scale.setScalar(mv.ds * (1 + (u - 0.85) * 8));
        if (mv.m.userData.trail) {
          var hist = mv.m.userData.hist; hist.unshift(mv.m.position.clone()); if (hist.length > 8) hist.pop();
          mv.m.userData.trail.forEach(function (t, j) { var hp = hist[Math.min(hist.length - 1, 3 + j * 3)]; t.position.copy(hp); t.scale.setScalar(mv.ds * (0.9 - j * 0.25)); if (mv.kind === 'fail') t.material.color.setHex(DOT.fail); });
        }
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
      if (S) {
        Object.keys(objs).forEach(function (id) {
          var o = objs[id], on = show.indexOf(id) !== -1, state = (st.state || {})[id];
          o.goal = on ? 1 : 0;
          var at = st.at && st.at[id];
          if (at) { var ax = at[0], az = at[1]; if (cfg.layout === 'screen') { var au = ax, av = az * 1.5; ax = (au + av) / Math.SQRT2; az = (av - au) / Math.SQRT2; } o.tx = ax; o.tz = az; } else { o.tx = o.hx; o.tz = o.hz; }
          var SD = STATE[state] || {};
          o.hot = !!SD.bob;
          o.riseGoal = SD.rise || 0;
          DK.iso.paint(o.g, state);
          var badge = st.badges && st.badges[id] != null ? st.badges[id] : (SD.badge || '');
          o.badge.node.textContent = badge;
          o.badge.node.className = 'w3d-label dk-st-badge ' + (state || '');
          o.badge.node.style.visibility = badge && on ? 'visible' : 'hidden';
        });
        Object.keys(zoneObjs).forEach(function (zid) { zoneObjs[zid].goal = !st.zones || st.zones.indexOf(zid) !== -1 ? 1 : 0; });
        rings.forEach(function (r) { S.root.remove(r.m); }); rings = [];
        if (vivid) Object.keys(st.state || {}).forEach(function (id) {
          var sd = STATE[st.state[id]]; if (!sd || !objs[id] || st.state[id] === 'dim' || st.state[id] === 'pass') return;
          var m = new T.Mesh(new T.RingGeometry(1.05, 1.25, 40), new T.MeshBasicMaterial({ color: sd.col, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false }));
          m.rotation.x = -Math.PI / 2; S.root.add(m); rings.push({ m: m, id: id, off: Math.random() });
        });
        (cfg.links || []).forEach(function (L, k) {
          var on = st.links ? st.links.indexOf(k) !== -1 : (show.indexOf(L[0]) !== -1 && show.indexOf(L[1]) !== -1);
          linkObjs[k].visible = on;
        });
        if (reframe) reframe(st.focus || show, st.minSpan, st.focus ? [] : (st.zones || Object.keys(zoneObjs)));
        movers.forEach(function (mv) { S.root.remove(mv.m); (mv.m.userData.trail || []).forEach(function (t) { S.root.remove(t); }); }); movers.length = 0; acc = [];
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
    go(start);
    return { box: box, go: go, get step() { return cur; } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
