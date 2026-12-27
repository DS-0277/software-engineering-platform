/*
 * KT3D: the 3D labs of the Kotlin and Dart courses. A course can bring rooms and parts of its own:
 * KT3D_FROM = { name: folder of that set } and KT3D_MORE = [more files with parts].
 *
 * The rooms are modelled and lit in Blender (tools/kotlin-3d/), the moving parts are
 * Blender models too, and three.js moves them. A lab is a description, not a program:
 *
 *   KT3D.lab('name', {
 *     set: 'workshop',                          // workshop, post, study, garden, town, cafe
 *     view: { yaw, pitch, dist, x, y, z },      // optional camera
 *     actors: { box: ['t_parcel', { x: 0, z: 1, tint: 'teal', tag: 'name', info: ['Title', 'Text'] }] },
 *     scenes: [{ tab: 'val', code: kt`...`, set: { box: {...} }, steps: [
 *       { t: 'Title', p: 'What happens', line: [2], do: { box: { x: 3, hop: 1 } }, out: 'printed', pop: ['red', 'Title', 'Text', 1] }
 *     ] }]
 *   });
 *
 * The button of a pop opens another scene (its number), goes one step on ('next') or only closes it ('close').
 *
 * Actor state: x y z rx ry rz s sx sy sz tint tag tone vis, idle: bob|spin|shake|nod|glow, hop (arc height
 * of a move), wait (0..1, start later). Special actors: 'bot' (arm: [left, right], look, eye), 'glass' (a jar),
 * 'link' (a: actor, b: actor), 'road' and 'line' (a, b: a flat path or a thin line between two actors, no arrow), 'rails' (a, b: a railway line, wagons stand on it at y 0), 'beam'. A part t_x with a part x_kit brings it along untinted. t_clear... lets light through. Every step's state is the sum of the steps before it, so any step can
 * be shown at any time.
 */
(function () {
  'use strict';
  // List<Int> in a text is a type, not a tag
  function safe(s) { return String(s).replace(/<(?!\/?(?:b|i|em|strong|code|br|small|sub|sup|a|ul|li|ol|p|span|kbd|h4|svg|path|div)\b)/g, '&lt;'); }
  var BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/]*$/, '');
  var LABS = {};
  var TINT = { persimmon: 0xd9622b, teal: 0x17807a, mustard: 0xd99a12, rose: 0xc4677a, lake: 0x3f7fb3, moss: 0x5f8a2e, plum: 0x7a4b78, clay: 0xb8653f, cream: 0xf2e2c4, grey: 0x9c8f80, dark: 0x4a3d34, red: 0xc23b22, green: 0x5f9a3c, gold: 0xe8b53a, oak: 0xc99a60 };
  var CSS_TINT = { persimmon: '#b94e1d', teal: '#146b66', mustard: '#8f6207', rose: '#a34a61', lake: '#2f6791', moss: '#48691f', plum: '#5c3559', clay: '#95492a', cream: '#6b5a45', grey: '#6b6258', dark: '#33281f', red: '#a83422', green: '#48691f', gold: '#8f6207', oak: '#7d5324' };
  var DEF = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, sx: 1, sy: 1, sz: 1, vis: 1, tint: null, tag: '', tone: 'dark', idle: '', arm: [0, 0], look: 0, eye: 'gold', op: 0.26, a: null, b: null, tagY: null };
  var NUM = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'sx', 'sy', 'sz', 'vis', 'look', 'op'];
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var scripts = {};
  function script(name) {
    return scripts[name] || (scripts[name] = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.async = false;   // parts run in the order asked for, so a course's own can replace shared ones
      s.src = ((window.KT3D_FROM || {})[name] || BASE + 'sets/') + name + '.js'; s.onload = ok; s.onerror = function () { scripts[name] = null; no(new Error('missing ' + name)); };
      document.head.appendChild(s);
    }));
  }
  function buf(b64) { var b = atob(b64), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  var geoCache = {};
  function propGeo(name) {
    if (geoCache[name]) return geoCache[name];
    var d = window.KT_PROPS[name];
    if (!d) throw new Error('unknown 3D part: ' + name);
    var g = new THREE.BufferGeometry(), c = new Uint8Array(buf(d.c)), f = new Float32Array(c.length);
    for (var i = 0; i < c.length; i++) f[i] = lin(c[i]);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf(d.p)), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf(d.n)), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(f, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf(d.i)), 1));
    g.computeBoundingBox();
    return (geoCache[name] = g);
  }

  function lab(name, spec) {
    LABS[name] = spec;
    window.reg(name, function (host) { mount(host, spec, name); });
  }

  /* what every actor looks like after step n of a scene */
  function statesOf(spec, scene) {
    var now = {}, list = [];
    Object.keys(spec.actors).forEach(function (k) { now[k] = Object.assign({}, DEF, spec.actors[k][1], (scene.set || {})[k]); });
    list.push(now);
    scene.steps.forEach(function (st) {
      var next = {};
      Object.keys(now).forEach(function (k) {
        var add = (st.do || {})[k];
        next[k] = Object.assign({}, now[k], { hop: 0, wait: 0, idle: now[k].idle }, add);
      });
      Object.keys(st.do || {}).forEach(function (k) { if (!spec.actors[k]) throw new Error('3D lab step moves an unknown actor: ' + k); });
      list.push(next);
      now = next;
    });
    return list;
  }

  function mount(host, spec, labName) {
    var scenes = spec.scenes, sc = 0, step = 0, k = 1, playing = false, waitUntil = 0, states = statesOf(spec, scenes[0]), popOff = false;
    host.classList.add('kt3d');
    var tabs = el('div', { class: 'k3-tabs', role: 'group', 'aria-label': 'Scene' }), tabBtns = scenes.map(function (s, i) {
      var b = el('button', { type: 'button', text: s.tab, onclick: function () { open(i); } });
      tabs.appendChild(b); return b;
    });
    if (scenes.length < 2) tabs.hidden = true;
    var canvas = el('canvas', { 'aria-label': '3D scene. The steps beside it say the same in words.', role: 'img', tabindex: '0' });
    var tagLayer = el('div', { class: 'k3-tags' }), pop = el('div', { class: 'k3-pop', role: 'status' }), card = el('div', { class: 'k3-card' }), loading = el('div', { class: 'k3-load', text: 'Opening the room…' });
    pop.hidden = card.hidden = true;
    var stage = el('div', { class: 'k3-stage' }, [canvas, tagLayer, pop, card, loading]);
    var code = el('pre', { class: 'k3-code' }), num = el('div', { class: 'k3-num' }), title = el('h4'), text = el('p'), out = el('pre', { class: 'k3-out' });
    var side = el('div', { class: 'k3-side' }, [code, el('div', { class: 'k3-step', 'aria-live': 'polite' }, [num, title, text]), out]);
    var back = el('button', { class: 'btn small', type: 'button', text: '← Back', onclick: function () { play(false); go(step - 1); } });
    var next = el('button', { class: 'btn small run', type: 'button', text: 'Next →', onclick: function () { play(false); go(step + 1); } });
    var auto = el('button', { class: 'btn small', type: 'button', text: 'Play', onclick: function () { if (!playing && step >= scenes[sc].steps.length) go(0); play(!playing); } });
    var dots = el('div', { class: 'k3-dots' });
    var hint = el('span', { class: 'k3-hint', text: 'Drag to look around. Click a thing to learn what it is.' });
    host.appendChild(el('div', { class: 'k3-wrap' }, [tabs, el('div', { class: 'k3-grid' }, [stage, side]), el('div', { class: 'k3-bar' }, [back, next, auto, dots, hint])]));

    function play(on) { playing = on; auto.textContent = on ? 'Pause' : 'Play'; if (on) waitUntil = 0; }
    function open(i) {
      sc = i; states = statesOf(spec, scenes[i]); step = 0; k = 1; popOff = false; play(false);
      tabBtns.forEach(function (b, n) { b.setAttribute('aria-pressed', String(n === i)); });
      var html = window.highlightCode(scenes[i].code || '', scenes[i].lang || (window.COURSE || {}).lang).split('\n');
      code.innerHTML = html.map(function (l) { return '<span class="ln">' + (l || ' ') + '</span>'; }).join('');
      code.hidden = !scenes[i].code;
      dots.innerHTML = '';
      scenes[i].steps.forEach(function (s, n) { dots.appendChild(el('button', { type: 'button', 'aria-label': 'Step ' + (n + 1) + ': ' + s.t, onclick: function () { play(false); go(n + 1); } })); });
      if (spec.camera) aim(scenes[i].view || spec.view);
      words(); dirty = true;
    }
    function go(n) {
      n = Math.max(0, Math.min(scenes[sc].steps.length, n));
      k = n === step + 1 && !calm ? 0 : 1;
      step = n; popOff = false; words(); dirty = true;
    }
    function words() {
      var s = scenes[sc], st = s.steps[step - 1], hot = st && st.line || [];
      num.textContent = step ? 'Step ' + step + ' of ' + s.steps.length : 'Before you start';
      title.textContent = st ? st.t : s.start && s.start[0] || 'Press Next';
      text.innerHTML = safe(st ? st.p : s.start && s.start[1] || spec.intro || 'Go through the steps one at a time, or press Play.');
      [].forEach.call(code.children, function (e, i) { e.classList.toggle('on', hot.indexOf(i + 1) >= 0); });
      var lit = code.querySelector('.on');
      if (lit) code.scrollTop = Math.max(0, lit.offsetTop - code.clientHeight / 2);
      var printed = s.steps.slice(0, step).map(function (x) { return x.out; }).filter(function (x) { return x != null; }).join('\n');
      out.textContent = printed; out.hidden = !s.steps.some(function (x) { return x.out != null; });
      if (!printed) out.textContent = ' ';
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle('done', i < step - 1); d.classList.toggle('on', i === step - 1); });
      back.disabled = step === 0; next.disabled = step >= s.steps.length;
      showPop();
    }
    function showPop() {
      var st = scenes[sc].steps[step - 1], p = st && st.pop;
      pop.hidden = !p || popOff || k < 0.75;
      if (pop.hidden || pop._p === p) return;
      pop._p = p; pop.className = 'k3-pop ' + p[0]; pop.innerHTML = '';
      pop.appendChild(el('b', { text: p[1] })); pop.appendChild(el('span', { html: safe(p[2]) }));
      pop.appendChild(el('button', { type: 'button', class: 'x', 'aria-label': 'Close', text: '✕', onclick: function () { popOff = true; pop.hidden = true; } }));
      if (p[3] !== undefined) pop.appendChild(el('button', { type: 'button', class: 'fix', text: p[4] || 'Show the fix', onclick: function () { if (p[3] === 'close') { popOff = true; pop.hidden = true; return; } if (p[3] === 'next') { go(step + 1); return; } open(p[3]); play(true); go(1); } }));
    }

    /* ---- three.js ---- */
    var dirty = true, R, S, C, actors = {}, hits = [], tags = {}, orbit, want;
    var VIEW = Object.assign({ yaw: 0.06, pitch: 0.42, dist: 14.5, x: 0, y: 1.35, z: 0.2 }, spec.view);
    function aim(v) { want = Object.assign({}, VIEW, v); }
    spec.camera = true;
    aim(scenes[0].view); orbit = Object.assign({}, want);
    if (!calm) { orbit.dist += 6; orbit.yaw -= 0.4; }

    function start() {
      try { R = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true }); }
      catch (e) { loading.textContent = 'This browser has no 3D graphics here. The steps still explain everything.'; stage.classList.add('flat'); return; }
      R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
      S = new THREE.Scene(); S.background = new THREE.Color(0xd9c4a0); S.fog = new THREE.Fog(0xd9c4a0, 22, 40);
      C = new THREE.PerspectiveCamera(32, 1.6, 0.1, 90);
      // a course's own parts come after the shared ones, because they may replace some
      script('props').then(function () { return Promise.all([spec.set].concat(window.KT3D_MORE || []).map(script)); }).then(build).catch(function (e) { loading.textContent = 'The 3D room could not load. The steps still explain everything.'; if (window.console) console.warn('KT3D ' + labName + ': ' + e.message); });
    }
    function build() {
      var set = window.KT_SETS[spec.set];
      Object.keys(set).forEach(function (n) {
        var d = set[n], g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf(d.p)), 3));
        g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf(d.u)), 2, true));
        g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf(d.i)), 1));
        var tx = new THREE.TextureLoader().load(d.img, function () { dirty = true; });
        tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
        S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, side: n === 'props' ? THREE.DoubleSide : THREE.FrontSide })));
      });
      S.add(new THREE.HemisphereLight(0xfff0d8, 0xb98a5c, 0.72));
      var sun = new THREE.DirectionalLight(0xffdfb4, 0.95);
      sun.position.set(-9, 10, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 30 });
      sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; S.add(sun);
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.ShadowMaterial({ color: 0x3a2010, opacity: 0.32 }));
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0.045, 0.5); ground.receiveShadow = true; S.add(ground);
      Object.keys(spec.actors).forEach(function (key) {
        var a = spec.actors[key], o = make(a[0]);
        o.key = key; o.info = a[1].info; S.add(o.root); actors[key] = o;
        o.root.traverse(function (m) { if (m.isMesh) { m.userData.key = key; hits.push(m); } });
      });
      loading.remove(); host.dataset.ready = '1'; dirty = true;
      loop();
    }
    function mesh(name, opts) {
      var glow = /^(t_bulb|t_light|bot_eyes)$/.test(name);
      var m = new THREE.Mesh(propGeo(name), glow ? new THREE.MeshBasicMaterial({ color: 0xffd98a }) : new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }, /^t_clear/.test(name) ? { transparent: true, opacity: 0.42, roughness: 0.15, depthWrite: false } : null, opts)));
      m.castShadow = !glow; m.receiveShadow = !glow;
      return m;
    }
    function make(kind) {
      var root = new THREE.Group(), o = { root: root, kind: kind, top: 1 };
      if (kind === 'bot') {
        o.head = new THREE.Group(); o.eyes = mesh('bot_eyes'); o.head.add(mesh('bot_head'), o.eyes); o.head.position.y = 1.62;
        o.armL = mesh('bot_arm'); o.armR = mesh('bot_arm'); o.armL.position.set(-0.42, 1.3, 0); o.armR.position.set(0.42, 1.3, 0);
        root.add(mesh('bot_body'), o.head, o.armL, o.armR); o.top = 2.75;
      } else if (kind === 'glass') {
        o.body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.95, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe3dc, transparent: true, opacity: 0.26, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
        o.body.position.y = 0.57; root.add(mesh('jar_base'), o.body); o.top = 1.3;
      } else if (kind === 'link') {
        o.line = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 10), new THREE.MeshStandardMaterial({ color: 0x5c3559, roughness: 0.5 }));
        o.tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 16), o.line.material); o.line.castShadow = o.tip.castShadow = true; root.add(o.line, o.tip);
      } else if (kind === 'road' || kind === 'line') {
        o.line = new THREE.Mesh(kind === 'road' ? new THREE.BoxGeometry(0.3, 1, 0.05) : new THREE.CylinderGeometry(0.03, 0.03, 1, 10), new THREE.MeshStandardMaterial({ color: 0xb48a58, roughness: 0.8 }));
        o.line.castShadow = kind === 'line'; o.line.receiveShadow = true; root.add(o.line); o.top = 0.1;
      } else if (kind === 'rails') {      // a railway line between two actors: two rails, and as many sleepers as fit
        o.rail = [-1, 1].map(function (e) { var m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 1), new THREE.MeshStandardMaterial({ color: 0x9c968d, roughness: 0.4, metalness: 0.3 })); m.position.set(e * 0.3, 0.12, 0); m.castShadow = true; root.add(m); return m; });
        o.beds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.88, 0.07, 0.15), new THREE.MeshStandardMaterial({ color: 0x5a3b25, roughness: 0.8 }), 80); o.beds.receiveShadow = true; o.beds.frustumCulled = false; root.add(o.beds); o.top = 0.2;
      } else if (kind === 'beam') {
        o.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.9, 1, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false })); o.beam.position.y = -0.5; root.add(o.beam);
      } else {
        o.body = mesh(kind); root.add(o.body); o.top = propGeo(kind).boundingBox.max.y;
        var kit = kind.replace(/^t_/, '') + '_kit';     // the parts of a painted thing that keep their own colours
        if (kind === 'clock' && !Object.keys(spec.actors).some(function (n) { return spec.actors[n][0] === 'hand'; })) {
          o.hour = mesh('hand'); o.minute = mesh('hand'); o.hour.scale.set(1.5, 0.62, 1); o.minute.scale.set(1.1, 0.95, 1);
          o.hour.position.set(0, 0.62, 0.12); o.minute.position.set(0, 0.62, 0.15); root.add(o.hour, o.minute);
        }
        if (window.KT_PROPS[kit]) { root.add(mesh(kit)); o.top = Math.max(o.top, propGeo(kit).boundingBox.max.y); }
      }
      o.tinted = /^t_|^(ribbon|mug|shard_l|shard_r|house|envelope|paper)$/.test(kind) ? o.body : null;
      return o;
    }
    // a clock shows what its tag says: '8:59' as a time of day, '5 s' with the long hand, anything else as ten past ten
    function hands(tag) {
      var m = /^(\d+):(\d+)/.exec(tag), n = /^([\d.]+) s$/.exec(tag), min = m ? m[1] * 60 + +m[2] : n ? 0 : 610;
      return [min / 720 * 2 * Math.PI, n ? n[1] / 60 * 2 * Math.PI : min / 60 * 2 * Math.PI];
    }
    var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, mix = function (a, b, q) { return a + (b - a) * q; };
    var colA = null, colB = null;
    function pose(now) {
      colA = colA || new THREE.Color(); colB = colB || new THREE.Color();
      var A = states[Math.max(0, step - 1)], B = states[step], live = {};
      Object.keys(actors).forEach(function (key) {
        var o = actors[key], a = A[key], b = B[key], w = b.wait || 0, q = ease((k - w) / (1 - w)), v = {};
        NUM.forEach(function (n) { v[n] = mix(a[n], b[n], q); });
        var moving = q > 0 && q < 1, shown = v.vis > 0.02, i = b.idle;
        o.root.visible = shown;
        live[key] = v;
        var y = v.y + 0.045 + (b.hop ? Math.sin(Math.PI * q) * b.hop : 0), wob = calm ? 0 : 1;
        if (i === 'bob') y += 0.05 * Math.sin(now * 2.2 + v.x) * wob;
        o.root.position.set(v.x, y, v.z);
        o.root.rotation.set(v.rx, v.ry + (i === 'spin' ? now * 1.1 * wob : 0), v.rz + (i === 'turn' ? now * 1.6 * wob : 0) + (i === 'shake' ? 0.06 * Math.sin(now * 26) * wob : 0));
        var z = v.s * (shown ? ease(v.vis) : 0.001);
        o.root.scale.set(Math.max(0.001, z * v.sx), Math.max(0.001, z * v.sy), Math.max(0.001, z * v.sz));
        if (o.tinted) {
          colA.setHex(tint(a.tint, 0xffffff)).convertSRGBToLinear(); colB.setHex(tint(b.tint, 0xffffff)).convertSRGBToLinear(); colA.lerp(colB, q);
          o.tinted.material.color.copy(colA);
          if (o.tinted.material.emissive) o.tinted.material.emissive.copy(colA).multiplyScalar(i === 'glow' ? 0.35 + 0.2 * Math.sin(now * 5) * wob : 0);
        }
        if (o.hour) { var h0 = hands(a.tag), h1 = hands(b.tag); o.hour.rotation.z = -mix(h0[0], h1[0], q); o.minute.rotation.z = -mix(h0[1], h1[1], q); }
        if (o.kind === 'glass') o.body.material.opacity = v.op;
        if (o.kind === 'bot') {
          var walk = moving && Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 0.3 ? Math.sin(Math.PI * q) : 0, s = Math.sin(now * 11);
          o.root.position.y += 0.06 * Math.abs(s) * walk; 
          o.armL.rotation.x = -mix(a.arm[0], b.arm[0], q) + 0.5 * s * walk; o.armR.rotation.x = -mix(a.arm[1], b.arm[1], q) - 0.5 * s * walk;
          if (walk) o.root.rotation.y = v.ry + Math.sign(b.x - a.x) * 0.6 * walk;
          o.head.rotation.y = v.look + 0.08 * Math.sin(now * 1.3 + v.x) * wob; o.head.rotation.x = i === 'nod' ? 0.12 * Math.sin(now * 5) * wob : 0;
          o.eyes.material.color.setHex(tint(b.eye, 0xffd98a)); var blink = (now + v.x) % 3.4 < 0.12; o.eyes.scale.y = blink ? 0.12 : 1; o.eyes.position.y = blink ? 0.33 : 0;
        } else if (/^(ann|ben|cleo|postie|guard)$/.test(o.kind) && moving && Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 0.3) o.root.position.y += 0.07 * Math.abs(Math.sin(now * 10));
        o.now = v; o.b = q > 0.5 ? b : a;
      });
      Object.keys(actors).forEach(function (key) {
        var o = actors[key]; if (o.kind !== 'road' && o.kind !== 'line') return;
        var from = actors[o.b.a], to = actors[o.b.b], ok = from && to && o.root.visible && from.root.visible && to.root.visible;
        o.root.visible = !!ok; if (!ok) return;
        var p = from.root.position.clone(), e = to.root.position.clone(), flat = o.kind === 'road', h = o.now.y;
        if (flat) { p.y = 0.06 + h; e.y = 0.06 + h; } else { p.y += h; e.y += h; }
        var d = e.clone().sub(p), len = d.length() || 0.01; d.normalize();
        o.root.position.copy(p).lerp(e, 0.5); o.root.scale.setScalar(1); o.root.rotation.set(0, 0, 0);
        if (flat) { o.line.rotation.order = 'YXZ'; o.line.rotation.set(Math.PI / 2, Math.atan2(d.x, d.z), 0); } else o.line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        o.line.scale.set(o.now.sx, len, 1);
        o.line.material.color.setHex(tint(o.b.tint, 0xb48a58)).convertSRGBToLinear();
      });
      Object.keys(actors).forEach(function (key) {
        var o = actors[key]; if (o.kind !== 'rails') return;
        var from = actors[o.b.a], to = actors[o.b.b]; o.root.visible = !!(from && to && o.root.visible); if (!o.root.visible) return;
        var p = from.root.position, e = to.root.position, dx = e.x - p.x, dz = e.z - p.z, len = Math.hypot(dx, dz) || 0.01, n = Math.min(80, Math.floor(len / 0.34));
        o.root.position.set((p.x + e.x) / 2, 0.01 + o.now.y, (p.z + e.z) / 2); o.root.rotation.set(0, Math.atan2(dx, dz), 0); o.root.scale.setScalar(1);
        o.rail.forEach(function (m) { m.scale.z = len; m.material.color.setHex(tint(o.b.tint, 0x9c968d)).convertSRGBToLinear(); });
        if (o.len !== len) { o.len = len; o.beds.count = n; for (var i = 0; i < n; i++) o.beds.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, 0.04, (i - (n - 1) / 2) * len / n)); o.beds.instanceMatrix.needsUpdate = true; }
      });
      Object.keys(actors).forEach(function (key) {
        var o = actors[key]; if (o.kind !== 'link') return;
        var from = actors[o.b.a], to = actors[o.b.b], ok = from && to && o.root.visible && from.root.visible && to.root.visible;
        o.root.visible = !!ok; if (!ok) return;
        var p = new THREE.Vector3(), e = new THREE.Vector3(); p.copy(from.root.position); e.copy(to.root.position);
        p.y += (o.b.y || 0) || from.top * from.now.s * 0.5; e.y += to.top * to.now.s * 0.5;
        var d = e.clone().sub(p), len = d.length(); d.normalize(); p.addScaledVector(d, 0.45); e.addScaledVector(d, -0.55); len = Math.max(0.1, len - 1);
        o.root.position.set(0, 0, 0); o.root.rotation.set(0, 0, 0); o.root.scale.setScalar(1);
        var up = new THREE.Vector3(0, 1, 0); o.line.position.copy(p).lerp(e, 0.5); o.line.scale.set(1, len, 1); o.line.quaternion.setFromUnitVectors(up, d); o.tip.position.copy(e); o.tip.quaternion.copy(o.line.quaternion);
        o.line.material.color.setHex(tint(o.b.tint, 0x5c3559)).convertSRGBToLinear();
      });
    }
    function tint(n, d) { return n == null ? d : typeof n === 'number' ? n : TINT[n] !== undefined ? TINT[n] : d; }
    var vec = null;
    function labels() {
      vec = vec || new THREE.Vector3();
      var W = stage.clientWidth, H = stage.clientHeight, boxes = [];
      Object.keys(actors).forEach(function (key) {
        var o = actors[key], b = o.b, e = tags[key], txt = o.root.visible && o.now.vis > 0.5 ? b.tag : '';
        if (!txt) { if (e) e.style.display = 'none'; return; }
        if (!e) { e = tags[key] = el('div', { class: 'k3-tag' }); tagLayer.appendChild(e); }
        if (e._t !== txt || e._c !== b.tone) { e._t = txt; e._c = b.tone; e.textContent = txt; e.style.setProperty('--c', CSS_TINT[b.tone] || CSS_TINT.dark); e.style.display = ''; e._w = 0; }
        e.style.display = '';
        if (!e._w || e._W !== W) { e._w = e.offsetWidth; e._h = e.offsetHeight; e._W = W; }
        vec.copy(o.root.position); vec.y += (b.tagY != null ? b.tagY : o.top * o.now.s * o.now.sy) + 0.12; vec.project(C);
        boxes.push({ e: e, x: (vec.x * 0.5 + 0.5) * W, y: (-vec.y * 0.5 + 0.5) * H - 4, w: e._w, h: e._h, off: vec.z > 1 || Math.abs(vec.x) > 1.15 });
      });
      // name tags never cover each other: lower ones stay, higher ones move up
      boxes.sort(function (p, q) { return q.y - p.y; });
      var placed = [];
      boxes.forEach(function (b) {
        if (b.off) { b.e.style.display = 'none'; return; }
        b.x = Math.max(b.w / 2 + 4, Math.min(W - b.w / 2 - 4, b.x)); b.y = Math.max(b.h + 4, Math.min(H - 4, b.y));
        for (var turn = 0; turn < 12; turn++) {
          var hit = placed.filter(function (p) { return Math.abs(p.x - b.x) < (p.w + b.w) / 2 + 4 && b.y > p.y - p.h - 3 && b.y - b.h < p.y + 3; })[0];
          if (!hit) break;
          var up = hit.y - hit.h - 4;
          if (up - b.h < 4) { b.x = hit.x + (b.x >= hit.x ? 1 : -1) * ((hit.w + b.w) / 2 + 6); if (b.x + b.w / 2 > W || b.x - b.w / 2 < 0) { b.hide = true; break; } } else b.y = up;
        }
        if (b.hide) { b.e.style.display = 'none'; return; }
        placed.push(b);
        b.e.style.transform = 'translate(' + Math.round(b.x - b.w / 2) + 'px,' + Math.round(b.y - b.h) + 'px)';
      });
    }
    function camera(q) {
      Object.keys(want).forEach(function (n) { orbit[n] = mix(orbit[n], want[n], q); });
      var a = stage.clientWidth / Math.max(1, stage.clientHeight), d = orbit.dist * Math.max(1, 1.65 / a), c = Math.cos(orbit.pitch);
      S.fog.near = d + 9; S.fog.far = d + 30;
      C.position.set(orbit.x + d * Math.sin(orbit.yaw) * c, orbit.y + d * Math.sin(orbit.pitch), orbit.z + d * Math.cos(orbit.yaw) * c); C.lookAt(orbit.x, orbit.y, orbit.z); C.updateMatrixWorld();
    }
    var last = 0, W0 = 0, H0 = 0, seen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; dirty = true; }).observe(stage);
    function draw(now, dt) {
      var W = stage.clientWidth, H = stage.clientHeight;
      if (W !== W0 || H !== H0) { W0 = W; H0 = H; R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(W, H, false); C.aspect = W / Math.max(1, H); C.updateProjectionMatrix(); }
      camera(dt ? Math.min(1, dt * 4) : 1); pose(now); R.render(S, C); labels();
    }
    function loop(ms) {
      if (!host.isConnected) { R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); return; }
      requestAnimationFrame(loop);
      ms = ms || 0; var dt = Math.min(0.1, (ms - last) / 1000 || 0); last = ms;
      if (!seen) return;
      if (k < 1) { k = Math.min(1, k + dt / ((scenes[sc].steps[step - 1] || {}).ms || 1100) * 1000); if (k >= 0.75) showPop(); if (k === 1) waitUntil = ms + 1400 + text.textContent.length * 42; }
      else if (playing) { if (!waitUntil) waitUntil = ms; if (ms >= waitUntil) { if (step < scenes[sc].steps.length) go(step + 1); else play(false); } }
      draw(ms / 1000, dt);
    }
    /* for tests and pictures: jump to a scene and step, no animation */
    host.kt3d = { show: function (s, n) { open(s); go(n); k = 1; orbit = Object.assign({}, want); showPop(); if (R && host.dataset.ready) draw(1, 0); }, scenes: scenes, play: play };

    var ptr = {}, moved = 0, pinch = 0;
    canvas.addEventListener('pointerdown', function (e) { ptr[e.pointerId] = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      var p = ptr[e.pointerId]; if (!p) return;
      var dx = e.clientX - p[0], dy = e.clientY - p[1], ids = Object.keys(ptr); ptr[e.pointerId] = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) want.dist = Math.max(5, Math.min(22, want.dist * pinch / d)); pinch = d; return; }
      want.yaw = Math.max(-0.75, Math.min(0.85, want.yaw - dx * 0.005)); want.pitch = Math.max(0.1, Math.min(1.1, want.pitch + dy * 0.004));
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function (e) { delete ptr[e.pointerId]; pinch = 0; if (n === 'pointerup' && moved < 6 && R) pick(e); }); });
    canvas.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); want.dist = Math.max(5, Math.min(22, want.dist * (1 + e.deltaY * 0.002))); }, { passive: false });
    canvas.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { play(false); go(step + 1); } else if (e.key === 'ArrowLeft') { play(false); go(step - 1); } });
    function pick(e) {
      var r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), C);
      var h = ray.intersectObjects(hits, false).filter(function (x) { return x.object.visible && x.object.parent.visible && actors[x.object.userData.key].info; })[0];
      card.hidden = !h; if (!h) return;
      var i = actors[h.object.userData.key].info; card.innerHTML = '';
      card.appendChild(el('b', { text: i[0] })); card.appendChild(el('span', { html: safe(i[1]) })); card.appendChild(el('button', { type: 'button', class: 'x', 'aria-label': 'Close', text: '✕', onclick: function () { card.hidden = true; } }));
    }
    open(0);
    // the room is large, so it loads when the lab comes near the screen
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '500px' }); io.observe(stage); } else start();
  }

  window.KT3D = { load: script, lab: lab, labs: LABS, statesOf: statesOf };
})();
