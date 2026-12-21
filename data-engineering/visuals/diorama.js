// Data Engineering · "Data diorama" 3D labs (the engine).
//
// A different pattern from the Cloud Computing labs. Instead of two sliders feeding a
// formula, each diorama runs a real miniature algorithm (a B-tree lookup, a hash join,
// MVCC snapshots, a partitioned log...) over a small real dataset laid out on a tabletop.
//   - Every block is a real page, row, task or message: click it to see what it holds.
//   - The run is a timeline: play it, step it, or scrub back and forth.
//   - Missions give the learner something to reach, and tick off when reached.
//   - Name tags float over every part, and a red "Flow broken" banner explains any
//     setting that breaks the data flow (the same rule as the Cloud labs).
//
// Files: this engine; visuals/kinds/*.js (one file per kind of scene: flow, log, btree...);
// visuals/catalog/chNN.js (one lab config per lesson, pushed to DIORAMA.labs).
//
// A kind is a function(cfg) returning { inputs, defaults, simulate(state), build(kit, state, world) }.
//   simulate(state) -> { steps:[{ at, marks:[[key,color]], place:[[key,anchor,dx,dy,dz]], text, stats }],
//                        stats:[[statKey,label,hint]], headline, plan, bars:[[label,value,class]] }
//   build() creates meshes and registers them by key in world.objs, with world.info[key] for the
//   inspector and world.tags for name tags. simulate() never touches three.js, so tests can run it.
// A lab config adds the lesson text: id, title, kicker, brief, missions [{id,text,test(s,r)}] and
// warn [[test(s,r), message(s,r)]]. tests/verify.js checks that every lab can show its red warning,
// can be healthy, and that every mission can be reached.
(function () {
  'use strict';
  const D = window.DIORAMA = window.DIORAMA || {};
  D.kinds = D.kinds || {};
  D.labs = D.labs || [];
  D.sql = D.sql || [];

  D.rng = function (seed) {
    return function () {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  D.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  D.table = (cols, rows) => '<table><tr>' + cols.map(c => '<th>' + D.esc(c) + '</th>').join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map(v => '<td>' + (v == null ? '<i>NULL</i>' : D.esc(v)) + '</td>').join('') + '</tr>').join('') + '</table>';

  // Builds the scenario for a lab: the kind's machinery plus the lesson's text and rules.
  D.make = function (cfg) {
    const kind = D.kinds[cfg.kind];
    if (!kind) throw new Error('Unknown diorama kind ' + cfg.kind);
    const k = kind(cfg);
    const scn = Object.assign({}, k, {
      id: cfg.id, title: cfg.title, kicker: cfg.kicker, brief: cfg.brief,
      missions: cfg.missions || [], warnRules: cfg.warn || [],
      inputs: cfg.inputs || k.inputs || [],
      defaults: Object.assign({}, k.defaults, cfg.defaults),
      probeTag: cfg.probeTag || k.probeTag || 'Reader',
      view: Object.assign({ theta: 0, phi: 1.08, r: 14.5, target: [0, 1.45, 0.9] }, k.view, cfg.view)
    });
    scn.evaluate = function (state) {
      const run = k.simulate(state);
      const hit = scn.warnRules.find(([test]) => test(state, run));
      run.warn = hit ? (typeof hit[1] === 'function' ? hit[1](state, run) : hit[1]) : null;
      return run;
    };
    return scn;
  };

  const COLORS = { visit: 0x17a398, hit: 0xf2b01e, scan: 0x9fb4c7, miss: 0xd9cbb6, bad: 0xd2412f, ok: 0x58b368, off: 0xcfc4b3, new: 0x6f8fd8 };
  D.COLORS = COLORS;

  D.mount = function (host, cfgOrScn, store) {
    const T = window.THREE;
    const scenario = cfgOrScn.evaluate ? cfgOrScn : D.make(cfgOrScn);
    const esc = D.esc;
    const key = 'diorama-' + scenario.id;
    let saved = null;
    try { saved = JSON.parse((store && store.draft ? store.draft(key) : localStorage.getItem(key)) || 'null'); } catch (e) { saved = null; }
    saved = saved || {};
    const state = Object.assign({}, scenario.defaults, saved.state || {});
    const done = new Set(saved.done || []);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function save() {
      const v = JSON.stringify({ state, done: [...done] });
      try { if (store && store.setDraft) store.setDraft(key, v); else localStorage.setItem(key, v); } catch (e) { /* private mode */ }
    }

    const root = document.createElement('div');
    root.className = 'dd-lab';
    root.innerHTML =
      '<div class="dd-head"><span class="dd-kicker">◆ Data diorama · ' + esc(scenario.kicker || 'Lab') + '</span>' +
      '<h3>' + esc(scenario.title) + '</h3><p>' + scenario.brief + '</p></div>' +
      '<ol class="dd-missions" aria-label="Missions"></ol>' +
      '<div class="dd-stage"><canvas role="img" aria-label="' + esc(scenario.title) + '"></canvas>' +
      '<div class="dd-tags" aria-hidden="true"></div>' +
      '<div class="dd-alert" hidden><b>⚠ Flow broken</b><span></span><button type="button" aria-label="Dismiss warning">×</button></div>' +
      '<aside class="dd-inspect" hidden aria-live="polite"><button type="button" aria-label="Close">×</button><div></div></aside>' +
      '<div class="dd-hint">Drag to orbit · Pinch or ⌘-scroll to zoom · Click any block to look inside</div></div>' +
      '<div class="dd-timeline"><button type="button" class="dd-prev" aria-label="Step back">◀</button>' +
      '<button type="button" class="dd-play"></button><button type="button" class="dd-next" aria-label="Step forward">▶</button>' +
      '<input type="range" min="0" value="0" aria-label="Timeline"><span class="dd-step" aria-live="polite"></span></div>' +
      '<div class="dd-controls"></div>' +
      '<div class="dd-readout"><div class="dd-stats"></div><div class="dd-side"><pre class="dd-plan"></pre><div class="dd-bars"></div></div></div>';
    host.append(root);
    const $ = q => root.querySelector(q);
    const canvas = $('canvas'), stage = $('.dd-stage'), tagLayer = $('.dd-tags');
    const alertBox = $('.dd-alert'), inspect = $('.dd-inspect'), slider = $('.dd-timeline input');

    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true }); }
    catch (e) { canvas.hidden = true; $('.dd-hint').textContent = '3D is not available in this browser. The timeline and readout below still work.'; }

    // ---- scene: a warm tabletop under soft daylight ----
    const scene = new T.Scene();
    scene.background = new T.Color(0xf4ecdf);
    scene.fog = new T.Fog(0xf4ecdf, 30, 70);
    const camera = new T.PerspectiveCamera(38, 2, 0.1, 120);
    scene.add(new T.HemisphereLight(0xfff8ee, 0xb9a585, 0.62));
    const sun = new T.DirectionalLight(0xffffff, 0.5);
    sun.position.set(6, 14, 9); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 40 });
    scene.add(sun);
    if (renderer) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    }
    const floor = new T.Mesh(new T.PlaneGeometry(220, 220), new T.MeshStandardMaterial({ color: 0xefe3cf, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const mat = new T.Mesh(new T.PlaneGeometry(19, 10.5), new T.MeshStandardMaterial({ color: 0xe6d6bc, roughness: 1 }));
    mat.rotation.x = -Math.PI / 2; mat.position.set(0, 0.01, 0.4); mat.receiveShadow = true; scene.add(mat);
    const grid = new T.GridHelper(19, 38, 0xd3bf9e, 0xdcc9ab); grid.scale.z = 10.5 / 19; grid.position.set(0, 0.015, 0.4); scene.add(grid);

    const probe = new T.Mesh(new T.SphereGeometry(0.17, 24, 16), new T.MeshStandardMaterial({ color: 0xff7a45, emissive: 0xff5a1f, emissiveIntensity: 0.7 }));
    probe.castShadow = true; scene.add(probe);
    const trailGeo = new T.BufferGeometry();
    const trail = new T.Line(trailGeo, new T.LineBasicMaterial({ color: 0xff7a45 }));
    scene.add(trail);

    let world = null, run = null, at = 0, playing = false, timer = 0;
    function reg(key, m, info) {
      m.castShadow = true; m.receiveShadow = true;
      m.userData.base = m.material.color.getHex(); m.userData.home = m.position.clone();
      world.group.add(m);
      if (key != null) { world.objs[key] = m; m.userData.key = key; if (info) world.info[key] = info; }
      return m;
    }
    const kit = {
      T, COLORS, V: (x, y, z) => new T.Vector3(x, y, z),
      box(key, w, h, d, color, x, y, z, info) {
        const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color, roughness: 0.55 }));
        m.position.set(x, y, z); return reg(key, m, info);
      },
      cyl(key, r, h, color, x, y, z, info) {
        const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 28), new T.MeshStandardMaterial({ color, roughness: 0.5 }));
        m.position.set(x, y, z); return reg(key, m, info);
      },
      ball(key, r, color, x, y, z, info) {
        const m = new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshStandardMaterial({ color, roughness: 0.4 }));
        m.position.set(x, y, z); return reg(key, m, info);
      },
      line(points, color, opacity) {
        const l = new T.Line(new T.BufferGeometry().setFromPoints(points.map(p => Array.isArray(p) ? new T.Vector3(p[0], p[1], p[2]) : p)),
          new T.LineBasicMaterial({ color, transparent: true, opacity: opacity == null ? 0.75 : opacity }));
        world.group.add(l); return l;
      },
      tag(key, text, kind, lift) { world.tags.push([key, text, kind, lift]); }
    };

    const tags = [];
    function rebuild() {
      if (world) { scene.remove(world.group); world.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      tags.length = 0; tagLayer.textContent = '';
      world = { group: new T.Group(), objs: {}, info: {}, tags: [] };
      scene.add(world.group);
      scenario.build(kit, state, world);
      if (scenario.autoFit) {
        // Frame the camera on what was built: the scene's width sets the distance.
        const box = new T.Box3().setFromObject(world.group), size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3());
        world.width = Math.max(8, size.x + 5.5, size.z * 1.4);
        world.height = size.y * 1.6 + 2.6; // room above for name tags and the warning banner
        if (orbit) { orbit.target.x = mid.x; orbit.target.y = Math.max(0.6, mid.y * 0.8); resize.done = false; resize(); }
      }
      world.tags.forEach(([k, text, kind, lift]) => {
        const obj = world.objs[k]; if (!obj) return;
        const el = document.createElement('span');
        el.className = 'dd-tag' + (kind ? ' dd-tag-' + kind : ''); el.textContent = text;
        tagLayer.append(el); tags.push({ obj, el, lift: lift == null ? 0.45 : lift });
      });
      const el = document.createElement('span'); el.className = 'dd-tag dd-tag-probe'; el.textContent = scenario.probeTag;
      tagLayer.append(el); tags.push({ obj: probe, el, lift: 0.35 });
      Object.values(world.objs).forEach(m => { m.userData.target = m.userData.home.clone(); });
    }

    const probeTarget = new T.Vector3(), probeHome = new T.Vector3(-9.5, 0.6, 4.8);
    probe.position.copy(probeHome);
    const tmp = new T.Vector3();
    function paint(i) {
      const objs = Object.values(world.objs);
      objs.forEach(m => { m.material.color.setHex(m.userData.base); if (m.material.emissive) m.material.emissive.setHex(0); m.userData.target.copy(m.userData.home); m.visible = !m.userData.hidden; });
      const pts = [];
      for (let j = 0; j <= i && j < run.steps.length; j++) {
        const s = run.steps[j];
        (s.place || []).forEach(([k, anchor, dx, dy, dz]) => {
          const o = world.objs[k]; if (!o) return;
          let p = null;
          if (typeof anchor === 'string') { const a = world.objs[anchor]; if (a) p = a.userData.target.clone(); }
          else p = new T.Vector3(anchor[0], anchor[1], anchor[2]);
          if (p) o.userData.target.copy(p).add(tmp.set(dx || 0, dy || 0, dz || 0));
        });
        (s.marks || []).forEach(([k, c]) => {
          const m = world.objs[k]; if (!m) return;
          if (c === 'hide') { m.visible = false; return; }
          if (c === 'show') { m.visible = true; return; }
          m.material.color.setHex(COLORS[c] != null ? COLORS[c] : c);
          if (j === i && m.material.emissive) m.material.emissive.setHex(0x2a1a00);
        });
        if (s.at && world.objs[s.at]) pts.push(world.objs[s.at].userData.target.clone().add(tmp.set(0, s.lift || 0.42, 0)));
      }
      trailGeo.setFromPoints(pts.length > 1 ? pts : [pts[0] || probeHome, pts[0] || probeHome]);
      probeTarget.copy(pts[pts.length - 1] || probeHome);
      if (reduced) objs.forEach(m => m.position.copy(m.userData.target));
    }

    function show(i) {
      at = Math.max(0, Math.min(i, run.steps.length - 1));
      slider.value = at; if (world) paint(at);
      const s = run.steps[at];
      $('.dd-step').innerHTML = '<b>Step ' + (at + 1) + ' of ' + run.steps.length + '</b> · ' + s.text;
      const st = s.stats || {};
      $('.dd-stats').innerHTML = run.stats.map(([k, label, hint]) =>
        '<div class="dd-stat' + (k === run.headline ? ' dd-main' : '') + '"><b>' + (st[k] != null ? st[k] : '–') + '</b><span>' + label + '</span>' + (hint ? '<small>' + hint + '</small>' : '') + '</div>').join('');
      if (at === run.steps.length - 1) finish();
    }
    function finish() {
      scenario.missions.forEach(m => { if (!done.has(m.id) && m.test(state, run)) { done.add(m.id); save(); } });
      drawMissions();
    }
    function setPlaying(p) {
      playing = p; clearInterval(timer);
      $('.dd-play').textContent = playing ? '❚❚ Pause' : (at >= run.steps.length - 1 ? '↻ Replay' : '▶ Run');
      if (playing) {
        if (at >= run.steps.length - 1) show(0);
        timer = setInterval(() => { show(at + 1); if (at >= run.steps.length - 1) setPlaying(false); }, scenario.speed || 720);
      }
    }
    $('.dd-play').onclick = () => setPlaying(!playing);
    $('.dd-prev').onclick = () => { setPlaying(false); show(at - 1); };
    $('.dd-next').onclick = () => { setPlaying(false); show(at + 1); };
    slider.oninput = () => { setPlaying(false); show(+slider.value); };

    // ---- red "Flow broken" banner ----
    let dismissed = null, okTimer = 0, wasBad = false;
    alertBox.querySelector('button').onclick = () => { dismissed = run.warn; alertBox.hidden = true; };
    function warn() {
      clearTimeout(okTimer);
      root.classList.toggle('dd-bad', !!run.warn);
      trail.material.color.setHex(run.warn ? COLORS.bad : 0xff7a45);
      if (run.warn) {
        alertBox.className = 'dd-alert'; alertBox.setAttribute('role', 'alert');
        alertBox.querySelector('b').textContent = '⚠ Flow broken';
        alertBox.querySelector('span').textContent = run.warn;
        alertBox.hidden = dismissed === run.warn; wasBad = true;
      } else {
        dismissed = null;
        if (wasBad) {
          alertBox.className = 'dd-alert dd-ok'; alertBox.setAttribute('role', 'status');
          alertBox.querySelector('b').textContent = '✓ Flow healthy again';
          alertBox.querySelector('span').textContent = '';
          alertBox.hidden = false; okTimer = setTimeout(() => { alertBox.hidden = true; }, 2600);
        } else alertBox.hidden = true;
        wasBad = false;
      }
    }
    function drawMissions() {
      $('.dd-missions').innerHTML = scenario.missions.map(m =>
        '<li class="' + (done.has(m.id) ? 'dd-done' : '') + '"><i>' + (done.has(m.id) ? '✓' : '') + '</i><span>' + m.text + '</span></li>').join('');
    }

    function update(changed) {
      const needs = scenario.rebuildOn ? scenario.rebuildOn.indexOf(changed) !== -1 : true;
      if (changed && needs) rebuild();
      run = scenario.evaluate(state);
      slider.max = run.steps.length - 1;
      $('.dd-plan').textContent = run.plan || '';
      $('.dd-plan').hidden = !run.plan;
      const bars = run.bars || [];
      const max = Math.max(1, ...bars.map(b => b[1]));
      $('.dd-bars').innerHTML = bars.map(([label, v, cls]) =>
        '<div class="dd-bar ' + (run.warn && cls === 'dd-bar-now' ? 'dd-bar-bad' : (cls || '')) + '"><span>' + label + '</span><i style="width:' + Math.max(3, v / max * 100) + '%"></i><b>' + v + '</b></div>').join('');
      warn(); save();
      if (reduced) { show(run.steps.length - 1); setPlaying(false); }
      else { show(0); setPlaying(true); }
    }

    // ---- inputs, drawn from the lab's input list ----
    const ctl = $('.dd-controls'), uid = Math.random().toString(36).slice(2, 7);
    function syncInputs() {
      ctl.querySelectorAll('.dd-input').forEach((box, i) => {
        const inp = scenario.inputs[i], val = state[inp.key];
        box.querySelectorAll('input[type=radio]').forEach(r => { r.checked = inp.options[+r.value][0] === val; });
        const r = box.querySelector('input[type=range],input[type=number]');
        if (r) { r.value = val; const o = box.querySelector('output'); if (o) o.textContent = inp.unit ? val + ' ' + inp.unit : val; }
        const c = box.querySelector('input[type=checkbox]'); if (c) c.checked = !!val;
      });
    }
    scenario.inputs.forEach(inp => {
      const box = document.createElement('div');
      box.className = 'dd-input dd-input-' + inp.type;
      if (inp.type === 'seg') {
        box.innerHTML = '<fieldset class="dd-seg"><legend>' + inp.label + '</legend>' + inp.options.map(([, l], i) =>
          '<label><input type="radio" name="dd-' + uid + '-' + inp.key + '" value="' + i + '"><span>' + l + '</span></label>').join('') + '</fieldset>';
        box.querySelectorAll('input').forEach(r => { r.onchange = () => { state[inp.key] = inp.options[+r.value][0]; update(inp.key); }; });
      } else if (inp.type === 'range') {
        box.innerHTML = '<label class="dd-range">' + inp.label + ' <output></output><input type="range" min="' + inp.min + '" max="' + inp.max + '" step="' + (inp.step || 1) + '"></label>';
        const r = box.querySelector('input'), out = box.querySelector('output');
        r.oninput = () => { state[inp.key] = +r.value; out.textContent = inp.unit ? r.value + ' ' + inp.unit : r.value; };
        r.onchange = () => update(inp.key);
      } else if (inp.type === 'toggle') {
        box.innerHTML = '<label class="dd-switch"><input type="checkbox"><span></span>' + inp.label + '</label>';
        const c = box.querySelector('input');
        c.onchange = () => { state[inp.key] = c.checked; update(inp.key); };
      } else if (inp.type === 'number') {
        box.innerHTML = '<label class="dd-num">' + inp.label + ' <input type="number" min="' + inp.min + '" max="' + inp.max + '"></label>';
        const n = box.querySelector('input');
        n.onchange = () => { state[inp.key] = Math.min(inp.max, Math.max(inp.min, Math.round(+n.value) || inp.min)); n.value = state[inp.key]; update(inp.key); };
      }
      ctl.append(box);
    });
    syncInputs();
    const reset = document.createElement('button');
    reset.type = 'button'; reset.className = 'dd-reset'; reset.textContent = 'Reset settings';
    reset.onclick = () => { Object.assign(state, scenario.defaults); syncInputs(); rebuild(); update(); };
    ctl.append(reset);

    // ---- inspector: click a block to see what it holds ----
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    function pickAt(ev) {
      const r = canvas.getBoundingClientRect();
      ptr.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const list = Object.values(world.objs).filter(o => o.visible && world.info[o.userData.key]);
      const hit = ray.intersectObjects(list, false)[0];
      if (!hit) { inspect.hidden = true; return; }
      inspect.querySelector('div').innerHTML = world.info[hit.object.userData.key](state, run);
      inspect.hidden = false;
    }
    inspect.querySelector('button').onclick = () => { inspect.hidden = true; };

    // ---- orbit camera ----
    const v0 = scenario.view;
    const orbit = { theta: v0.theta, phi: v0.phi, r: v0.r, target: new T.Vector3(v0.target[0], v0.target[1], v0.target[2]) };
    function placeCamera() {
      const { theta, phi, r, target } = orbit;
      camera.position.set(target.x + r * Math.sin(phi) * Math.sin(theta), target.y + r * Math.cos(phi), target.z + r * Math.sin(phi) * Math.cos(theta));
      camera.lookAt(target);
    }
    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      orbit.theta -= (e.clientX - drag.x) * 0.006;
      orbit.phi = Math.min(1.45, Math.max(0.35, orbit.phi - (e.clientY - drag.y) * 0.005));
      drag.x = e.clientX; drag.y = e.clientY;
    });
    canvas.addEventListener('pointerup', e => { if (drag && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) pickAt(e); drag = null; });
    canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); orbit.r = Math.min(40, Math.max(7, orbit.r * (1 + e.deltaY * 0.001))); }, { passive: false });

    let lastW = 0, lastH = 0;
    function resize() {
      if (!renderer) return;
      const w = stage.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return; // not on the page yet: the ResizeObserver calls again once it is
      lastW = w; lastH = h;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const hfov = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
      const fit = ((world && world.width) || scenario.width || 18) / 2 / Math.tan(hfov / 2) * 0.95;
      if (scenario.autoFit) {
        const fitH = (world && world.height || 0) / 2 / Math.tan(camera.fov * Math.PI / 360);
        if (!resize.done) orbit.r = Math.min(40, Math.max(7, fit, fitH));
      }
      else if (!resize.done || orbit.r < fit) orbit.r = Math.max(v0.r, fit);
      resize.done = true;
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(stage);

    const v = new T.Vector3();
    // The app may build the lab before attaching it, or move it between renders. While it is
    // off the page, check once a second; give up after a minute away (the lesson was left).
    let away = 0;
    function frame(t) {
      if (!root.isConnected) {
        if (++away < 60) setTimeout(() => requestAnimationFrame(frame), 1000);
        return;
      }
      away = 0;
      requestAnimationFrame(frame);
      if (!renderer) return;
      if (stage.clientWidth !== lastW || canvas.clientHeight !== lastH) resize(); // backup for a missed ResizeObserver call
      probe.position.lerp(probeTarget, reduced ? 1 : 0.16);
      probe.scale.setScalar(1 + Math.sin(t / 220) * 0.08);
      Object.values(world.objs).forEach(m => { if (m.userData.target) m.position.lerp(m.userData.target, 0.14); });
      placeCamera();
      renderer.render(scene, camera);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      tags.forEach(({ obj, el, lift }) => {
        obj.getWorldPosition(v); v.y += lift; v.project(camera);
        const off = !obj.visible || v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05;
        el.hidden = off;
        if (!off) el.style.transform = 'translate(' + ((v.x + 1) / 2 * w) + 'px,' + ((1 - v.y) / 2 * h) + 'px) translate(-50%,-100%)';
      });
    }

    rebuild(); resize(); drawMissions(); update(); requestAnimationFrame(frame);
    root.ddDebug = () => ({ r: orbit.r, target: orbit.target.toArray(), w: world.width, h: world.height, aspect: camera.aspect, fov: camera.fov });
    return { root, state };
  };
})();
