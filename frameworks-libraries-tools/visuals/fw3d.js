/*
 * Frameworks, Libraries & Tools · "workshop" 3D labs.
 *
 * A warm wooden tabletop where small labelled stations (gates, desks, gear benches, drums, shelves, phones...)
 * stand for the parts of a tool or framework. A parcel travels between them, step by step, for each scenario.
 * Every lab has at least one healthy scenario and one that breaks with a red "Flow broken" popup.
 *
 *   FW3D.labs                    every lab config, pushed by visuals/labs/*.js
 *   FW3D.mount(host, lab)        draw a lab into a page element (needs THREE)
 *   FW3D.validate(lab)           list of problems with a lab config (runs in Node too, for tests/verify-fw.js)
 *
 * Lab config:
 *   { id, lesson, after, kicker, title, brief,
 *     stations: [{ id, name, sub, color, model, x, z, s }],   x across (about -12..12), z toward the viewer (-6..6)
 *     tracks: [[fromId, toId], ...],                         wooden rails drawn between stations
 *     board: { x, z, w, d, label, sub },                     optional raised board under a group of stations
 *     code: [{ f: 'file.js' } | { id, t }],                  optional code panel; steps highlight lines by id
 *     stats: ['Item', 'Now at', 'Result'],                   labels of the strip above the scene
 *     scenarios: [{ key, label, tone: 'ok'|'warn'|'bad', item, bad: [lineIds],
 *        steps: [{ at, title, text, pk: 'req'|'res'|'warn'|'stuck'|'none', tag, result, lines, hide: [ids],
 *                  pop: { kind: 'red'|'warn', t, p, fix: scenarioKey, fixStep } }] }] }
 */
(function () {
  'use strict';
  var FW3D = window.FW3D = window.FW3D || {};
  window.FWPICS = window.FWPICS || [];
  FW3D.labs = FW3D.labs || [];
  var MODELS = ['laptop', 'gate', 'desk', 'gears', 'drum', 'shelf', 'crate', 'phone', 'monitor', 'server', 'book', 'robot',
    'plant', 'lock', 'box', 'cloud', 'terminal', 'press', 'scale', 'flag', 'stack', 'node', 'package', 'lamp', 'tower', 'funnel', 'bench', 'sign'];
  FW3D.MODELS = MODELS;
  FW3D.C = { persimmon: 0xd9622b, teal: 0x17807a, mustard: 0xd99a12, rose: 0xc4677a, lake: 0x3f7fb3, moss: 0x5f8a2e, plum: 0x7a4b78, red: 0xc8372d, walnut: 0x5a3f2a, oak: 0xb88c5a, sand: 0xa8957a };

  /* ---------------------------------------------------------------- validation */
  FW3D.validate = function (lab) {
    var errs = [];
    var ids = {};
    if (!lab.id) errs.push('lab without id');
    if (!lab.title || !lab.brief) errs.push(lab.id + ': needs a title and a brief');
    (lab.stations || []).forEach(function (s) {
      if (ids[s.id]) errs.push(lab.id + ': duplicate station ' + s.id);
      ids[s.id] = 1;
      if (MODELS.indexOf(s.model) === -1) errs.push(lab.id + ': station ' + s.id + ' has unknown model ' + s.model);
      if (typeof s.x !== 'number' || typeof s.z !== 'number') errs.push(lab.id + ': station ' + s.id + ' needs x and z');
      if (!s.name) errs.push(lab.id + ': station ' + s.id + ' needs a name tag');
    });
    (lab.tracks || []).forEach(function (t) { if (!ids[t[0]] || !ids[t[1]]) errs.push(lab.id + ': track to an unknown station ' + t.join('->')); });
    var lines = {};
    (lab.code || []).forEach(function (l) { if (l.id) lines[l.id] = 1; });
    var sc = lab.scenarios || [];
    if (!sc.length) errs.push(lab.id + ': no scenarios');
    var keys = {};
    sc.forEach(function (s) { keys[s.key] = 1; });
    var hasRed = false, hasOk = false;
    sc.forEach(function (s) {
      if (!s.steps || !s.steps.length) { errs.push(lab.id + '/' + s.key + ': no steps'); return; }
      if (s.tone === 'ok') hasOk = true;
      (s.bad || []).forEach(function (b) { if (!lines[b]) errs.push(lab.id + '/' + s.key + ': bad line ' + b + ' not in code'); });
      s.steps.forEach(function (st, i) {
        var where = lab.id + '/' + s.key + ' step ' + (i + 1);
        if (st.at !== 'none' && !ids[st.at]) errs.push(where + ': unknown station ' + st.at);
        if (!st.title || !st.text) errs.push(where + ': needs a title and text');
        (st.lines || []).forEach(function (l) { if (!lines[l]) errs.push(where + ': unknown code line ' + l); });
        (st.hide || []).forEach(function (h) { if (!ids[h]) errs.push(where + ': hides unknown station ' + h); });
        if (st.pop) {
          if (st.pop.kind === 'red') hasRed = true;
          if (!st.pop.t || !st.pop.p) errs.push(where + ': popup needs a title and text');
          if (st.pop.fix && !keys[st.pop.fix]) errs.push(where + ': fix points to unknown scenario ' + st.pop.fix);
          if (st.pop.fix && keys[st.pop.fix]) {
            var target = sc.filter(function (x) { return x.key === st.pop.fix; })[0];
            if ((st.pop.fixStep || 0) >= target.steps.length) errs.push(where + ': fixStep past the end of ' + st.pop.fix);
          }
        }
        var txt = st.title + st.text + (st.pop ? st.pop.t + st.pop.p : '');
        if (/\bNaN\b/.test(txt)) errs.push(where + ': text contains NaN');
      });
    });
    if (!hasRed) errs.push(lab.id + ': needs a scenario with a red "Flow broken" popup');
    if (!hasOk) errs.push(lab.id + ': needs a healthy (tone ok) scenario');
    return errs;
  };

  if (typeof window.THREE === 'undefined' || typeof document === 'undefined' || !document.createElement) { FW3D.mount = function () {}; return; }

  /* ---------------------------------------------------------------- 3D helpers */
  var THREE = window.THREE;
  var hex = function (n) { return '#' + n.toString(16).padStart(6, '0'); };
  function mat(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.78, metalness: 0.02 }, o || {})); }
  function add(parent, geo, c, x, y, z, o) {
    var m = new THREE.Mesh(geo, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  function box(p, w, h, d, c, x, y, z, o) { return add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z, o); }
  function cyl(p, r, h, c, x, y, z, seg, o) { return add(p, new THREE.CylinderGeometry(r, r, h, seg || 28), c, x, y, z, o); }
  function ball(p, r, c, x, y, z, o) { return add(p, new THREE.SphereGeometry(r, 22, 16), c, x, y, z, o); }
  var CREAM = 0xe9dcc6, OAT = 0xdcc6a2, DARK = 0x3b3430, WOOD = 0x9c7448;

  var BUILD = {
    laptop: function (g, c) {
      box(g, 2.0, 0.12, 1.4, DARK, 0, 0.06, 0.25);
      var scr = box(g, 2.0, 1.3, 0.08, DARK, 0, 0.75, -0.45); scr.rotation.x = -0.18;
      var gl = box(g, 1.8, 1.1, 0.02, c, 0, 0.76, -0.39, { emissive: new THREE.Color(c), emissiveIntensity: 0.3 }); gl.rotation.x = -0.18;
    },
    gate: function (g, c) {
      box(g, 0.25, 1.7, 0.25, c, 0, 0.85, 1.2); box(g, 0.25, 1.7, 0.25, c, 0, 0.85, -1.2); box(g, 0.3, 0.3, 2.7, c, 0, 1.75, 0);
      box(g, 0.12, 0.12, 1.1, 0xf1e4cf, 0, 1.45, 0.65).name = 'bar';
    },
    desk: function (g, c) {
      box(g, 2.0, 0.95, 1.2, c, 0, 0.48, 0.3); box(g, 2.2, 0.1, 1.4, OAT, 0, 1.0, 0.3);
      cyl(g, 0.32, 0.65, CREAM, 0, 1.35, -0.55); ball(g, 0.28, CREAM, 0, 1.92, -0.55); box(g, 0.36, 0.09, 0.02, DARK, 0, 1.96, -0.28);
    },
    gears: function (g, c) {
      box(g, 2.2, 0.85, 1.4, WOOD, 0, 0.43, 0); box(g, 2.35, 0.12, 1.55, c, 0, 0.9, 0);
      g.userData.spin = [gear(g, 0.48, -0.4, 1.6, 0xd99a12), gear(g, 0.34, 0.4, 1.95, 0x8a6a45)];
    },
    drum: function (g, c) {
      cyl(g, 0.95, 1.8, c, 0, 0.9, 0, 40);
      [0.35, 0.9, 1.45].forEach(function (y) { cyl(g, 0.97, 0.07, 0x0f5f5a, 0, y, 0, 40); });
    },
    shelf: function (g, c) {
      box(g, 2.2, 0.95, 1.6, WOOD, 0, 0.48, 0);
      for (var i = 0; i < 3; i++) for (var j = 0; j < 2; j++) box(g, 0.6, 0.48, 0.1, 0xeadbc2, -0.68 + i * 0.68, 1.3 + j * 0.54, -0.6);
      box(g, 2.1, 0.08, 0.32, c, 0, 1.02, -0.6);
      box(g, 0.12, 2.2, 0.12, 0x5a3f2a, 0.85, 1.1, 0.6); box(g, 1.2, 0.3, 0.06, c, 1.35, 1.95, 0.6);
    },
    crate: function (g, c) {
      box(g, 1.4, 1.1, 1.4, 0xc79a5c, 0, 0.55, 0); box(g, 1.45, 0.14, 1.45, c, 0, 1.0, 0); box(g, 1.45, 0.14, 1.45, c, 0, 0.18, 0);
    },
    phone: function (g, c) {
      var b = box(g, 1.05, 2.0, 0.14, DARK, 0, 1.15, 0); b.rotation.x = -0.12;
      var s = box(g, 0.9, 1.75, 0.02, c, 0, 1.16, 0.08, { emissive: new THREE.Color(c), emissiveIntensity: 0.25 }); s.rotation.x = -0.12;
      box(g, 1.2, 0.15, 0.8, WOOD, 0, 0.08, 0.1);
    },
    monitor: function (g, c) {
      box(g, 0.25, 0.9, 0.25, DARK, 0, 0.45, 0); box(g, 2.2, 1.35, 0.12, DARK, 0, 1.5, 0);
      box(g, 2.0, 1.15, 0.02, c, 0, 1.5, 0.07, { emissive: new THREE.Color(c), emissiveIntensity: 0.3 }); box(g, 0.9, 0.08, 0.6, DARK, 0, 0.04, 0);
    },
    server: function (g, c) {
      box(g, 1.3, 2.1, 1.1, 0x4a4038, 0, 1.05, 0);
      for (var i = 0; i < 4; i++) { box(g, 1.15, 0.36, 0.04, c, 0, 0.4 + i * 0.47, 0.56); ball(g, 0.05, 0x9be37a, 0.45, 0.4 + i * 0.47, 0.6, { emissive: new THREE.Color(0x9be37a), emissiveIntensity: 0.6 }); }
    },
    book: function (g, c) {
      box(g, 1.5, 0.25, 1.1, c, 0, 0.13, 0); box(g, 1.4, 0.2, 1.0, 0xf1e4cf, 0.03, 0.33, 0); box(g, 1.5, 0.08, 1.1, c, 0, 0.47, 0);
      box(g, 1.2, 0.22, 0.9, 0xc4677a, 0.1, 0.65, 0.05).rotation.y = 0.2;
    },
    robot: function (g, c) {
      box(g, 0.9, 1.0, 0.7, c, 0, 0.6, 0); box(g, 0.75, 0.6, 0.6, CREAM, 0, 1.45, 0);
      box(g, 0.5, 0.2, 0.02, DARK, 0, 1.5, 0.31); cyl(g, 0.04, 0.35, DARK, 0, 1.9, 0); ball(g, 0.09, 0xd9622b, 0, 2.1, 0);
    },
    plant: function (g, c) {
      cyl(g, 0.45, 0.6, 0xc79a5c, 0, 0.3, 0); for (var i = 0; i < 5; i++) { var l = ball(g, 0.35, 0x5f8a2e, Math.cos(i * 1.3) * 0.3, 0.9 + (i % 2) * 0.3, Math.sin(i * 1.3) * 0.3); l.scale.set(1, 1.4, 0.6); }
    },
    lock: function (g, c) {
      box(g, 1.0, 0.85, 0.5, 0xd9b25a, 0, 0.55, 0);
      var sh = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.09, 10, 24, Math.PI), mat(0x8d8d8d, { metalness: 0.5, roughness: 0.4 }));
      sh.position.set(0, 0.98, 0); sh.castShadow = true; g.add(sh); box(g, 0.14, 0.25, 0.04, c, 0, 0.55, 0.26);
    },
    box: function (g, c) { box(g, 1.3, 1.0, 1.3, c, 0, 0.5, 0); box(g, 1.35, 0.1, 0.25, 0xf1e4cf, 0, 1.02, 0); },
    cloud: function (g, c) {
      box(g, 0.2, 1.0, 0.2, WOOD, 0, 0.5, 0);
      [[-0.5, 1.4, 0.45], [0.1, 1.6, 0.6], [0.65, 1.4, 0.42], [0.1, 1.3, 0.5]].forEach(function (b) { ball(g, b[2], c, b[0], b[1], 0); });
    },
    terminal: function (g, c) {
      box(g, 2.0, 1.4, 0.2, 0x2b2219, 0, 0.95, 0); box(g, 1.85, 1.2, 0.02, 0x3a2c20, 0, 0.95, 0.11);
      for (var i = 0; i < 4; i++) box(g, 0.4 + (i * 0.37) % 1, 0.08, 0.02, i === 3 ? c : 0xe6d3b3, -0.55 + ((0.4 + (i * 0.37) % 1) / 2), 1.35 - i * 0.22, 0.13, { emissive: new THREE.Color(i === 3 ? c : 0xe6d3b3), emissiveIntensity: 0.3 });
      box(g, 0.9, 0.12, 0.6, 0x2b2219, 0, 0.06, 0.2);
    },
    press: function (g, c) {
      box(g, 2.2, 0.6, 1.4, WOOD, 0, 0.3, 0); box(g, 0.2, 1.8, 0.2, c, -0.9, 1.3, 0); box(g, 0.2, 1.8, 0.2, c, 0.9, 1.3, 0);
      box(g, 2.0, 0.25, 0.6, c, 0, 2.2, 0); box(g, 1.2, 0.3, 0.8, 0xd99a12, 0, 1.4, 0).name = 'ram';
    },
    scale: function (g, c) {
      cyl(g, 0.5, 0.2, WOOD, 0, 0.1, 0); cyl(g, 0.08, 1.5, c, 0, 0.9, 0); box(g, 2.2, 0.08, 0.1, c, 0, 1.65, 0);
      cyl(g, 0.4, 0.06, 0xd9b25a, -1.0, 1.25, 0); cyl(g, 0.4, 0.06, 0xd9b25a, 1.0, 1.25, 0);
    },
    flag: function (g, c) { cyl(g, 0.4, 0.15, WOOD, 0, 0.08, 0); cyl(g, 0.05, 2.0, 0x5a3f2a, 0, 1.0, 0); box(g, 0.9, 0.55, 0.04, c, 0.45, 1.7, 0); },
    stack: function (g, c) {
      var cols = [c, 0xd99a12, 0x3f7fb3, 0x5f8a2e];
      for (var i = 0; i < 4; i++) box(g, 1.9 - i * 0.2, 0.38, 1.4 - i * 0.12, cols[i], 0, 0.2 + i * 0.42, 0);
    },
    node: function (g, c) { cyl(g, 0.55, 0.25, WOOD, 0, 0.13, 0); ball(g, 0.5, c, 0, 0.75, 0); },
    package: function (g, c) {
      box(g, 1.2, 0.9, 1.2, 0xc79a5c, 0, 0.45, 0); box(g, 1.24, 0.92, 0.18, c, 0, 0.46, 0); box(g, 0.18, 0.92, 1.24, c, 0, 0.46, 0);
    },
    lamp: function (g, c) {
      cyl(g, 0.45, 0.15, WOOD, 0, 0.08, 0); cyl(g, 0.05, 1.4, 0x5a3f2a, 0, 0.8, 0);
      var sh = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.5, 24, 1, true), mat(c, { side: THREE.DoubleSide })); sh.position.set(0, 1.55, 0); g.add(sh);
      ball(g, 0.16, 0xffe2a0, 0, 1.4, 0, { emissive: new THREE.Color(0xffd27a), emissiveIntensity: 0.9 });
    },
    tower: function (g, c) { for (var i = 0; i < 5; i++) box(g, 0.9, 0.45, 0.9, i % 2 ? 0xe9dcc6 : c, 0, 0.23 + i * 0.47, 0); },
    funnel: function (g, c) {
      var f = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.25, 1.1, 24, 1, true), mat(c, { side: THREE.DoubleSide })); f.position.set(0, 1.6, 0); f.castShadow = true; g.add(f);
      cyl(g, 0.25, 0.6, c, 0, 0.75, 0); box(g, 1.3, 0.3, 1.3, WOOD, 0, 0.15, 0);
    },
    bench: function (g, c) {
      box(g, 2.3, 0.85, 1.3, WOOD, 0, 0.43, 0); box(g, 2.45, 0.12, 1.45, c, 0, 0.9, 0);
      box(g, 0.5, 0.3, 0.4, 0xd9b25a, -0.6, 1.1, 0); box(g, 0.35, 0.5, 0.35, 0x3f7fb3, 0.1, 1.2, -0.1); cyl(g, 0.18, 0.5, 0xc4677a, 0.7, 1.2, 0.1);
    },
    sign: function (g, c) { box(g, 0.14, 1.9, 0.14, 0x5a3f2a, 0, 0.95, 0); box(g, 1.5, 0.5, 0.08, c, 0.2, 1.65, 0); box(g, 1.2, 0.4, 0.08, 0xa8957a, -0.1, 1.1, 0).rotation.y = 0.4; }
  };
  function gear(g, r, x, y, col) {
    var gr = new THREE.Group(); gr.position.set(x, y, -0.1);
    var disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.18, 24), mat(col, { metalness: 0.25, roughness: 0.5 })); disc.rotation.x = Math.PI / 2; disc.castShadow = true; gr.add(disc);
    for (var i = 0; i < 8; i++) { var t = new THREE.Mesh(new THREE.BoxGeometry(0.16, r * 0.45, 0.18), mat(col, { metalness: 0.25, roughness: 0.5 })); var a = i / 8 * Math.PI * 2; t.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); t.rotation.z = a + Math.PI / 2; gr.add(t); }
    g.add(gr); return gr;
  }

  /* ---------------------------------------------------------------- mount */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  FW3D.mount = function (host, lab) {
    var root = el('div', 'fw-lab');
    host.appendChild(root);
    var head = el('div', 'fw-head');
    head.appendChild(el('div', 'fw-kicker', lab.kicker || '3D lab'));
    head.appendChild(el('h3', '', lab.title));
    head.appendChild(el('p', '', lab.brief));
    root.appendChild(head);

    var scenBar = el('div', 'fw-scen'); scenBar.appendChild(el('span', '', 'Scenario')); root.appendChild(scenBar);
    var labels = lab.stats || ['Item', 'Now at', 'Result'];
    var stats = el('div', 'fw-stats');
    var statEls = labels.map(function (l) { var d = el('div'); d.appendChild(el('b', '', l)); var o = el('output', '', '-'); d.appendChild(o); stats.appendChild(d); return o; });
    root.appendChild(stats);

    var body = el('div', 'fw-body' + (lab.code ? '' : ' no-code'));
    var stage = el('div', 'fw-stage'); body.appendChild(stage);
    var pop = el('div', 'fw-pop', '<div class="t"><i>!</i><span></span></div><p></p><button type="button">Show the fix</button>');
    stage.appendChild(pop);
    stage.appendChild(el('div', 'fw-hint', 'Drag to rotate · scroll to zoom'));
    var side = el('div', 'fw-side');
    var stepBox = el('div', 'fw-step', '<span class="num"></span><h4></h4><p></p>');
    side.appendChild(stepBox);
    var nav = el('div', 'fw-nav', '<button type="button" data-a="back">Back</button><button type="button" class="primary" data-a="next">Next</button><button type="button" data-a="play">Play</button><span class="count"></span>');
    side.appendChild(nav);
    var codeEl = null, lineEls = {};
    if (lab.code) {
      codeEl = el('div', 'fw-code'); side.appendChild(codeEl);
      lab.code.forEach(function (l) {
        var d = el('div');
        if (l.f) { d.className = 'f'; d.textContent = l.f; }
        else { d.className = 'l'; d.innerHTML = l.t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/&lt;c>/g, '<span class="c">').replace(/&lt;\/c>/g, '</span>'); lineEls[l.id] = d; }
        codeEl.appendChild(d);
      });
    }
    body.appendChild(side);
    root.appendChild(body);
    root.appendChild(el('div', 'fw-legend', '<span><i style="background:#2b2219"></i>Moving item</span><span><i style="background:#5f8a2e"></i>Healthy result</span><span><i style="background:#d99a12"></i>Handled problem</span><span><i style="background:#c8372d"></i>Flow broken</span>'));

    // ---- scene
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { stage.appendChild(el('div', 'fw-nogl', 'This 3D scene needs WebGL, which this browser has turned off. The steps on the right still explain each stage.')); renderer = null; }
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 300);
    var stations = {}, tags = {}, gears = [];
    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
      stage.insertBefore(renderer.domElement, stage.firstChild);
    }
    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x7a5a38, 0.7));
    var sun = new THREE.DirectionalLight(0xffe2b8, 0.6); sun.position.set(-8, 16, 10); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 60 }); scene.add(sun);

    var xs = lab.stations.map(function (s) { return s.x; }), zs = lab.stations.map(function (s) { return s.z; });
    var minX = Math.min.apply(null, xs) - 2.2, maxX = Math.max.apply(null, xs) + 2.2, minZ = Math.min.apply(null, zs) - 2.2, maxZ = Math.max.apply(null, zs) + 2.2;
    var cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, W = maxX - minX, D = maxZ - minZ;
    box(scene, W + 8, 0.6, D + 7, 0xb88c5a, cx, -0.3, cz);
    for (var zz = minZ - 3; zz <= maxZ + 3; zz += 1.5) { var strip = box(scene, W + 8, 0.01, 0.03, 0x8a6a45, cx, 0.005, zz); strip.material.transparent = true; strip.material.opacity = 0.35; }
    if (lab.board) {
      var b = lab.board;
      box(scene, b.w, 0.25, b.d, 0xd6bf98, b.x, 0.12, b.z); box(scene, b.w + 0.4, 0.18, b.d + 0.4, 0x5a3f2a, b.x, 0.04, b.z);
    }
    var lift = lab.board ? 0.25 : 0;
    (lab.tracks || []).forEach(function (t) {
      var a = lab.stations.filter(function (s) { return s.id === t[0]; })[0], c = lab.stations.filter(function (s) { return s.id === t[1]; })[0];
      var len = Math.hypot(c.x - a.x, c.z - a.z), m = box(scene, len, 0.05, 0.35, 0xbfa27a, (a.x + c.x) / 2, lift + 0.03, (a.z + c.z) / 2);
      m.rotation.y = -Math.atan2(c.z - a.z, c.x - a.x); m.material.transparent = true; m.material.opacity = 0.75;
    });
    lab.stations.forEach(function (s, i) {
      var g = new THREE.Group(); g.position.set(s.x, lift, s.z); scene.add(g);
      BUILD[s.model](g, s.color);
      if (s.s) g.scale.setScalar(s.s);
      if (g.userData.spin) gears = gears.concat(g.userData.spin);
      var top = new THREE.Box3().setFromObject(g).max.y;
      stations[s.id] = { g: g, s: s, glow: 0, target: 0, base: s.s || 1, anchor: new THREE.Vector3(s.x, top + 0.55 + (i % 2) * 0.9, s.z) };
      var t = el('div', 'fw-tag', '<span class="n"></span><span class="s"></span>');
      t.querySelector('.n').textContent = s.name; t.querySelector('.n').style.background = hex(s.color);
      t.querySelector('.s').textContent = s.sub || '';
      stage.appendChild(t); tags[s.id] = t;
    });
    var packet = new THREE.Group(); scene.add(packet);
    var pMesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.55), mat(0x2b2219, { emissive: new THREE.Color(0x2b2219), emissiveIntensity: 0.25 }));
    pMesh.castShadow = true; packet.add(pMesh);
    packet.add(new THREE.Mesh(new THREE.BoxGeometry(0.77, 0.1, 0.57), mat(0xf0a35a, { emissive: new THREE.Color(0xf0a35a), emissiveIntensity: 0.4 })));
    packet.visible = false;
    var pTag = el('div', 'fw-tag packet', '<span class="n"></span>'); stage.appendChild(pTag);

    // ---- camera
    var target = new THREE.Vector3(cx, 0.4, cz + 0.6), theta = 0, phi = 0.66, radius = 30, userR = null;
    function placeCam() { var r = userR || radius; camera.position.set(target.x + r * Math.sin(phi) * Math.sin(theta), target.y + r * Math.cos(phi), target.z + r * Math.sin(phi) * Math.cos(theta)); camera.lookAt(target); }
    function resize() {
      if (!renderer) return;
      var w = stage.clientWidth || 600, h = stage.clientHeight || 420;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      var vf = camera.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
      radius = Math.max((W / 2 + 0.6) / Math.tan(hf / 2), (D / 2 + 1.4) / Math.tan(vf / 2)) * 1.12;
    }
    var drag = null;
    stage.addEventListener('pointerdown', function (e) { if (e.target.closest('.fw-pop')) return; drag = { x: e.clientX, y: e.clientY, t: theta, p: phi }; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; theta = drag.t - (e.clientX - drag.x) * 0.006; phi = Math.max(0.3, Math.min(1.35, drag.p - (e.clientY - drag.y) * 0.005)); });
    window.addEventListener('pointerup', function () { drag = null; });
    stage.addEventListener('wheel', function (e) { e.preventDefault(); userR = Math.max(radius * 0.5, Math.min(radius * 1.8, (userR || radius) + e.deltaY * 0.02)); }, { passive: false });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);

    // ---- scenarios
    var KEY = 'fw3d.' + lab.id, seen = {};
    try { seen = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { seen = {}; }
    var toneCol = { ok: '#5f8a2e', warn: '#d99a12', bad: '#c8372d' };
    var btns = {};
    lab.scenarios.forEach(function (s) {
      var bt = el('button', '', '<span class="dot" style="background:' + toneCol[s.tone || 'ok'] + '"></span>');
      bt.type = 'button'; bt.appendChild(document.createTextNode(s.label));
      bt.addEventListener('click', function () { load(s.key, 0); });
      scenBar.appendChild(bt); btns[s.key] = bt;
    });
    var cur = lab.scenarios[0], idx = 0, playing = false, timer = null, tween = null, hangStart = 0;
    function posFor(at, pk) {
      var st = stations[at]; if (!st) return null;
      var off = pk === 'res' || pk === 'warn' ? -1.0 : 1.0;
      if (lab.packetOnTop) return new THREE.Vector3(st.s.x, st.anchor.y - 0.6, st.s.z);
      return new THREE.Vector3(st.s.x, lift + 0.6, st.s.z + off);
    }
    function look(pk, tag) {
      var col = pk === 'res' ? 0x5f8a2e : pk === 'warn' ? 0xd99a12 : pk === 'stuck' ? 0xc8372d : 0x2b2219;
      pMesh.material.color.setHex(col); pMesh.material.emissive.setHex(col);
      pMesh.scale.set(1, pk === 'res' || pk === 'warn' ? 0.5 : 1, 1);
      pTag.querySelector('.n').textContent = tag || ''; pTag.querySelector('.n').style.background = hex(col);
    }
    function stopPlay() { playing = false; clearInterval(timer); nav.querySelector('[data-a=play]').textContent = 'Play'; }
    function load(key, step) {
      cur = lab.scenarios.filter(function (s) { return s.key === key; })[0]; stopPlay();
      Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('on', k === key); btns[k].classList.toggle('seen', !!seen[k]); });
      Object.keys(lineEls).forEach(function (k) { lineEls[k].classList.remove('bad'); });
      (cur.bad || []).forEach(function (id) { lineEls[id].classList.add('bad'); });
      packet.visible = false; tween = null; go(step || 0);
    }
    function go(i) {
      var steps = cur.steps; idx = Math.max(0, Math.min(steps.length - 1, i)); var st = steps[idx];
      stepBox.querySelector('.num').textContent = idx + 1; stepBox.querySelector('h4').textContent = st.title; stepBox.querySelector('p').innerHTML = st.text;
      nav.querySelector('.count').textContent = 'Step ' + (idx + 1) + ' of ' + steps.length;
      nav.querySelector('[data-a=back]').disabled = idx === 0;
      nav.querySelector('[data-a=next]').disabled = idx === steps.length - 1 || !!st.hang;
      Object.keys(lineEls).forEach(function (k) { lineEls[k].classList.remove('hot'); });
      (st.lines || []).forEach(function (id) { lineEls[id].classList.add('hot'); });
      if (codeEl && st.lines && st.lines[0]) { var le = lineEls[st.lines[0]]; codeEl.scrollTop = Math.max(0, le.offsetTop - codeEl.offsetTop - 30); }
      var s0 = stations[st.at];
      statEls[0].textContent = cur.item || '-';
      if (statEls[1]) statEls[1].textContent = s0 ? s0.s.name.charAt(0) + s0.s.name.slice(1).toLowerCase() + (st.sub || s0.s.sub ? ' · ' + (st.sub || s0.s.sub) : '') : '-';
      if (statEls[2]) { statEls[2].textContent = st.result || (st.hang ? 'none (waiting…)' : 'waiting'); statEls[2].style.color = st.result ? (st.pk === 'res' ? '#3f6d1a' : st.pk === 'stuck' ? '#b02a20' : '#9a6a00') : ''; }
      hangStart = st.hang ? performance.now() : 0;
      lab.stations.forEach(function (s) {
        var hidden = (st.hide || []).indexOf(s.id) !== -1 || (cur.hide || []).indexOf(s.id) !== -1;
        stations[s.id].g.visible = !hidden; tags[s.id].classList.toggle('dim', hidden);
        stations[s.id].target = s.id === st.at ? 1 : 0;
        tags[s.id].classList.toggle('on', s.id === st.at); tags[s.id].style.zIndex = s.id === st.at ? 5 : 1;
      });
      if (st.pk && st.pk !== 'none' && s0) {
        look(st.pk, st.tag || cur.item); var p = posFor(st.at, st.pk);
        if (!packet.visible) { packet.visible = true; packet.position.copy(p); tween = null; }
        else tween = { from: packet.position.clone(), to: p, t0: performance.now(), dur: 850 };
      } else packet.visible = false;
      if (st.pop) {
        pop.className = 'fw-pop show' + (st.pop.kind === 'warn' ? ' warn' : '');
        pop.querySelector('.t span').textContent = st.pop.t; pop.querySelector('p').textContent = st.pop.p;
        var fb = pop.querySelector('button'); fb.style.display = st.pop.fix ? '' : 'none';
        fb.onclick = function () { pop.className = 'fw-pop'; load(st.pop.fix, st.pop.fixStep || 0); };
        if (st.pop.kind === 'red') stopPlay();
      } else pop.className = 'fw-pop';
      if (idx === steps.length - 1) {
        seen[cur.key] = 1; btns[cur.key].classList.add('seen');
        try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) { /* private mode */ }
        stopPlay();
      }
    }
    nav.querySelector('[data-a=back]').addEventListener('click', function () { stopPlay(); go(idx - 1); });
    nav.querySelector('[data-a=next]').addEventListener('click', function () { stopPlay(); go(idx + 1); });
    nav.querySelector('[data-a=play]').addEventListener('click', function () {
      if (playing) { stopPlay(); return; }
      var steps = cur.steps; if (idx >= steps.length - 1 || steps[idx].hang) go(0);
      playing = true; this.textContent = 'Pause';
      timer = setInterval(function () { var s = cur.steps; if (idx >= s.length - 1 || s[idx].hang || (s[idx].pop && s[idx].pop.kind === 'red')) { stopPlay(); return; } go(idx + 1); }, 2600);
    });

    // ---- render loop (only while on screen)
    var v = new THREE.Vector3(), visible = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(stage);
    function project(p, e, show) {
      v.copy(p).project(camera); var w = stage.clientWidth, h = stage.clientHeight;
      e.style.left = ((v.x + 1) / 2 * w) + 'px'; e.style.top = ((1 - v.y) / 2 * h) + 'px'; e.style.display = show && v.z < 1 ? '' : 'none';
    }
    /* The parcel's label moves below the name tag of its station when the two would cover each other. */
    function clearOf(tag) {
      if (!tag || tag.style.display === 'none' || pTag.style.display === 'none') return;
      var a = tag.getBoundingClientRect(), b = pTag.getBoundingClientRect(), gap = a.bottom + 4 - b.top;
      if (gap > 0 && b.bottom > a.top && b.right > a.left && b.left < a.right) pTag.style.top = (parseFloat(pTag.style.top) + gap) + 'px';
    }
    function frame(now) {
      if (!root.isConnected) return;
      requestAnimationFrame(frame);
      if (!renderer || !visible) return;
      placeCam();
      if (tween) {
        var k = Math.min(1, (now - tween.t0) / tween.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        packet.position.lerpVectors(tween.from, tween.to, e); packet.position.y += Math.sin(Math.PI * e) * 1.1; if (k >= 1) tween = null;
      }
      var st = cur.steps[idx];
      if (st.hang) { packet.position.y = lift + 0.6 + Math.abs(Math.sin(now / 260)) * 0.12; pMesh.rotation.y = Math.sin(now / 150) * 0.12; }
      else pMesh.rotation.y += 0.01;
      Object.keys(stations).forEach(function (id) {
        var s = stations[id]; s.glow += (s.target - s.glow) * 0.12; var sc = s.base * (1 + s.glow * 0.06); s.g.scale.set(sc, sc, sc);
        s.g.traverse(function (o) { if (o.isMesh && o.material.emissive && !o.userData.keep) { if (o.userData.em == null) o.userData.em = o.material.emissiveIntensity; o.material.emissive.setHex(s.glow > 0.02 ? s.s.color : o.material.emissive.getHex()); o.material.emissiveIntensity = Math.max(o.userData.em, s.glow * 0.18); } });
      });
      gears.forEach(function (gr, i) { gr.rotation.z += 0.012 * (i % 2 ? -1.4 : 1); });
      renderer.render(scene, camera);
      Object.keys(stations).forEach(function (id) { project(stations[id].anchor, tags[id], true); });
      if (packet.visible) { project(new THREE.Vector3().copy(packet.position).setY(packet.position.y + 0.9), pTag, true); clearOf(tags[st.at]); } else pTag.style.display = 'none';
    }
    resize(); load(lab.scenarios[0].key, 0); requestAnimationFrame(frame);
    root.__fw = { go: go, load: load };
    return root;
  };
})();
