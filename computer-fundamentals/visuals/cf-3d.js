/*
 * Computer Fundamentals course: small helpers shared by the course's widgets.
 *   CFV.C                 the course palette (warm base, colourful accents) as numbers for Three.js
 *   CFV.hex(n)            a palette number as a CSS colour
 *   CFV.cyl(S, r, h, col) a cylinder added to a scene3d stage
 *   CFV.edges(S, w, h, d, col, opacity)   a wireframe box (for cases and outlines)
 *   CFV.fade(obj, opacity) set the opacity of a mesh or group
 *   CFV.picker(S, list, onPick)   click a mesh in the scene to pick it; list: [{ mesh or group, id }]
 *   CFV.card(node, o)     fill a node with a titled info card: { title, color, rows: [[label, value]], html }
 */
(function () {
  'use strict';
  var CFV = window.CFV = {};
  CFV.C = {
    persimmon: 0xd9703c, teal: 0x3f9a8f, rose: 0xc96f8a, mustard: 0xd9a53b, lake: 0x4f86b8, moss: 0x6f8f3e,
    plum: 0x8a5a9a, walnut: 0x6b4a33, oak: 0xc9a06b, linen: 0xe8dcc6, board: 0x4c6b5a, slate: 0x8b8378, brass: 0xb08a5a, sky: 0x7fb0d6
  };
  CFV.hex = function (n) { return '#' + ('00000' + n.toString(16)).slice(-6); };
  CFV.cyl = function (S, r, h, col, seg) {
    var T = S.THREE, m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 28), S.mat(col).clone());
    S.root.add(m);
    return m;
  };
  CFV.edges = function (S, w, h, d, col, opacity) {
    var T = S.THREE, g = new T.EdgesGeometry(new T.BoxGeometry(w, h, d));
    var l = new T.LineSegments(g, new T.LineBasicMaterial({ color: col, transparent: true, opacity: opacity == null ? 1 : opacity }));
    S.root.add(l);
    return l;
  };
  CFV.fade = function (obj, opacity) {
    obj.traverse(function (o) {
      if (!o.material) return;
      o.material.transparent = opacity < 1;
      o.material.opacity = opacity;
      o.material.depthWrite = opacity >= 1;
      o.material.needsUpdate = true;
    });
  };
  CFV.picker = function (S, list, onPick) {
    var T = S.THREE, ray = new T.Raycaster(), v = new T.Vector2(), down = null;
    S.wrap.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    S.wrap.addEventListener('pointerup', function (e) {
      if (!down || Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 6) { down = null; return; }
      down = null;
      var r = S.wrap.getBoundingClientRect();
      v.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v, S.camera);
      var objs = list.map(function (it) { return it.obj; });
      var hits = ray.intersectObjects(objs, true);
      if (!hits.length) return;
      var hit = hits[0].object;
      for (var i = 0; i < list.length; i++) {
        var found = false;
        list[i].obj.traverse(function (o) { if (o === hit) found = true; });
        if (found) { onPick(list[i].id); return; }
      }
    });
  };
  CFV.card = function (node, o) {
    var rows = (o.rows || []).map(function (r) { return '<div class="cf-row" style="grid-template-columns:150px 1fr"><small style="color:#7c5a33">' + esc(r[0]) + '</small><span>' + r[1] + '</span></div>'; }).join('');
    node.innerHTML = '<div class="cf-card" style="--cfc:' + (o.color || '#c8611f') + '"><b>' + esc(o.title) + '</b>' + (o.html || '') + rows + '</div>';
  };
})();
