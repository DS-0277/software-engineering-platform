/*
 * Python course visuals kit (loaded after ../visuals/core.js).
 *   scene3d(host, opts)   a small Three.js stage you can drag to turn around
 *   pyRun(code)           run real Python (the course's runner) from a widget
 *   stepper(host, cfg)    a code listing with Back / Next buttons and a note
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------ 3D stage */
  window.scene3d = function (host, opts) {
    opts = opts || {};
    var THREE = window.THREE;
    var wrap = el('div', { class: 'w3d', style: opts.height ? 'height:' + opts.height + 'px' : null });
    host.appendChild(wrap);
    var renderer = null;
    try {
      if (!THREE) throw new Error('no Three.js');
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      wrap.className = 'w3d-fallback';
      wrap.textContent = '3D pictures need WebGL, which this browser has turned off. Everything else in the lesson still works.';
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wrap.appendChild(renderer.domElement);
    wrap.appendChild(el('div', { class: 'w3d-hint', text: opts.hint || 'Drag to turn it around' }));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(opts.fov || 40, 1, 0.1, 200);
    var dist = opts.distance || 16;
    var target = new THREE.Vector3(0, opts.lookY || 0, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc9cdf0, 0.95));
    var sun = new THREE.DirectionalLight(0xffffff, 0.75);
    sun.position.set(6, 12, 9);
    scene.add(sun);
    var root = new THREE.Group();
    scene.add(root);

    var rotY = opts.rotY != null ? opts.rotY : -0.45, rotX = opts.rotX != null ? opts.rotX : 0.32;
    var goalY = rotY, goalX = rotX, touched = false;
    function place() {
      camera.position.set(
        target.x + dist * Math.sin(rotY) * Math.cos(rotX),
        target.y + dist * Math.sin(rotX),
        target.z + dist * Math.cos(rotY) * Math.cos(rotX));
      camera.lookAt(target);
    }

    // drag to turn
    var drag = null;
    wrap.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, ry: goalY, rx: goalX }; touched = true; wrap.setPointerCapture(e.pointerId); });
    wrap.addEventListener('pointermove', function (e) {
      if (!drag) return;
      goalY = drag.ry - (e.clientX - drag.x) * 0.01;
      goalX = Math.max(-0.2, Math.min(1.3, drag.rx + (e.clientY - drag.y) * 0.008));
    });
    function endDrag() { drag = null; }
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);

    // labels: DOM text that follows a 3D point
    var labels = [];
    function label(text, pos, cls) {
      var node = el('div', { class: 'w3d-label' + (cls ? ' ' + cls : ''), text: text });
      wrap.appendChild(node);
      var L = { node: node, pos: pos.clone ? pos.clone() : new THREE.Vector3(pos[0], pos[1], pos[2]), follow: null,
        set: function (t) { node.textContent = t; return L; },
        remove: function () { node.remove(); labels.splice(labels.indexOf(L), 1); } };
      labels.push(L);
      return L;
    }
    var tmp = new THREE.Vector3();
    function placeLabels(w, h) {
      labels.forEach(function (L) {
        if (L.follow) { L.follow.getWorldPosition(tmp); tmp.add(L.offset || new THREE.Vector3()); }
        else { tmp.copy(L.pos); root.localToWorld(tmp); }
        tmp.project(camera);
        var vis = tmp.z < 1 && (!L.follow || L.follow.visible !== false);
        L.node.style.display = vis ? '' : 'none';
        L.node.style.left = ((tmp.x + 1) / 2 * w) + 'px';
        L.node.style.top = ((1 - tmp.y) / 2 * h) + 'px';
      });
    }

    // helpers to make things
    var MAT = {};
    function mat(color, opacity) {
      var key = color + ':' + (opacity || 1);
      if (!MAT[key]) MAT[key] = new THREE.MeshStandardMaterial({ color: color, roughness: 0.55, metalness: 0.05, transparent: opacity != null && opacity < 1, opacity: opacity == null ? 1 : opacity });
      return MAT[key];
    }
    function box(w, h, d, color, opacity) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), opacity != null && opacity < 1 ? mat(color, opacity).clone() : mat(color).clone());
      root.add(m);
      return m;
    }
    function sphere(r, color) {
      var m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat(color).clone());
      root.add(m);
      return m;
    }
    function line(points, color) {
      var g = new THREE.BufferGeometry().setFromPoints(points.map(function (p) { return p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2]); }));
      var l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: color || 0x4f46e5 }));
      root.add(l);
      return l;
    }
    function arrow(from, to, color) {
      var a = from.isVector3 ? from : new THREE.Vector3(from[0], from[1], from[2]);
      var b = to.isVector3 ? to : new THREE.Vector3(to[0], to[1], to[2]);
      var dir = b.clone().sub(a);
      var len = dir.length();
      var h = new THREE.ArrowHelper(dir.normalize(), a, len, color || 0x4f46e5, Math.min(0.5, len * 0.3), Math.min(0.3, len * 0.2));
      root.add(h);
      return h;
    }

    // tweens
    var tweens = [];
    function tween(ms, fn) {
      return new Promise(function (resolve) { tweens.push({ t0: performance.now(), ms: ms, fn: fn, done: resolve }); });
    }
    function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    function moveTo(obj, x, y, z, ms) {
      var from = obj.position.clone();
      return tween(ms || 500, function (t) { obj.position.set(from.x + (x - from.x) * t, from.y + (y - from.y) * t, from.z + (z - from.z) * t); });
    }

    var frameFns = [];
    var alive = true, raf = 0, w0 = 0, h0 = 0;
    function frame(now) {
      if (!alive) return;
      if (!wrap.isConnected) { dispose(); return; }
      var w = wrap.clientWidth, h = wrap.clientHeight;
      if (w !== w0 || h !== h0) { renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); w0 = w; h0 = h; }
      if (!touched && opts.sway !== false) goalY = (opts.rotY != null ? opts.rotY : -0.45) + Math.sin(now / 2600) * 0.18;
      rotY += (goalY - rotY) * 0.15;
      rotX += (goalX - rotX) * 0.15;
      place();
      for (var i = tweens.length - 1; i >= 0; i--) {
        var tw = tweens[i], t = Math.min(1, (now - tw.t0) / tw.ms);
        tw.fn(ease(t));
        if (t >= 1) { tweens.splice(i, 1); tw.done(); }
      }
      frameFns.forEach(function (fn) { fn(now); });
      renderer.render(scene, camera);
      placeLabels(w, h);
      raf = requestAnimationFrame(frame);
    }
    function dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); });
      try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* ignore */ }
    }
    raf = requestAnimationFrame(frame);

    return {
      THREE: THREE, scene: scene, root: root, camera: camera, wrap: wrap,
      box: box, sphere: sphere, line: line, arrow: arrow, label: label, mat: mat,
      tween: tween, moveTo: moveTo, onFrame: function (fn) { frameFns.push(fn); },
      setDistance: function (d) { var from = dist; tween(400, function (t) { dist = from + (d - from) * t; }); },
      setTarget: function (x, y, z) { target.set(x, y, z); },
      clear: function () {
        tweens.length = 0;
        while (root.children.length) root.remove(root.children[0]);
        labels.slice().forEach(function (L) { L.remove(); });
      },
      dispose: dispose
    };
  };

  /* ---------------------------------------------- run real Python code */
  window.pyRun = function (code) {
    if (!window.runCode) return Promise.resolve({ logs: [], error: 'Python is not available.' });
    return window.runCode(code, '');
  };
  window.pyText = function (res) {
    var t = (res.logs || []).map(function (l) { return l.text; }).join('\n');
    if (res.error) t += (t ? '\n' : '') + res.error.split('\n')[0];
    return t;
  };
  window.pyStr = function (s) { return JSON.stringify(String(s)); };   // a Python string literal

  /* ---------------------------------------------------- code stepper */
  // cfg.code: array of lines; cfg.steps: [{ line, note, state }] ; cfg.render(stateHost, step)
  window.stepper = function (host, cfg) {
    var i = 0;
    var code = el('pre', { class: 'w-code' });
    var note = el('div', { class: 'w-note', style: 'min-height:48px' });
    var stateHost = el('div');
    var back = el('button', { class: 'btn small', type: 'button', text: '← Back' });
    var next = el('button', { class: 'btn small primary', type: 'button', text: 'Next step →' });
    var count = el('span', { class: 'w-note' });
    host.appendChild(cfg.split === false ? el('div', null, [code, stateHost]) : el('div', { class: 'w-split' }, [code, stateHost]));
    host.appendChild(note);
    host.appendChild(el('div', { class: 'w-row' }, [back, next, count, resetBtn(function () { i = 0; show(); })]));
    function show() {
      var st = cfg.steps[i];
      code.innerHTML = cfg.code.map(function (ln, k) {
        var on = Array.isArray(st.line) ? st.line.indexOf(k + 1) !== -1 : st.line === k + 1;
        return '<span class="line' + (on ? ' on' : '') + '">' + esc(ln || ' ') + '</span>';
      }).join('');
      note.innerHTML = st.note;
      stateHost.innerHTML = '';
      cfg.render(stateHost, st, i);
      back.disabled = i === 0;
      next.disabled = i === cfg.steps.length - 1;
      count.textContent = 'Step ' + (i + 1) + ' of ' + cfg.steps.length;
    }
    back.addEventListener('click', function () { if (i > 0) { i--; show(); } });
    next.addEventListener('click', function () { if (i < cfg.steps.length - 1) { i++; show(); } });
    show();
  };
})();
