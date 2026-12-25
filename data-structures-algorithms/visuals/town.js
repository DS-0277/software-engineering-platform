/*
 * TOWN: little builders for the 3D scenes of Parcel Town. Each one returns actors for KT3D.lab.
 *
 *   TOWN.row('p', [5, 3, 8], { part, x, dx, y, z, s, tint, tag })      p0, p1, p2 in a row, centred on x
 *   TOWN.wall('c', 6, { x, dx, z, y, first })                          pigeonholes c0.. with their numbers in front
 *   TOWN.tree({ v, l, r } or { v, kids }, { part, w, top, dy, z, y })  a standing tree: actors 'n'+id, lines 'e'+parent+'-'+child
 *   TOWN.map({ A: [x, z] }, [['A', 'B', 4]], { part, tint })           houses 'A' and roads 'A-B' (a weight becomes a small sign 'wA-B')
 *   TOWN.rails(z)                                                      a railway line across the room
 *   TOWN.all(actors, actors, ...)                                      joins them
 *   TOWN.each(names, state)                                            the same change for several actors, for a step's `do`
 */
(function () {
  'use strict';
  function all() { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); }
  function each(names, state) { var o = {}; names.forEach(function (n, i) { o[n] = typeof state === 'function' ? state(n, i) : Object.assign({}, state); }); return o; }
  function xs(n, o) { var dx = o.dx || 1.1, x = o.x || 0; return function (i) { return x + (i - (n - 1) / 2) * dx; }; }
  function row(p, values, o) {
    o = o || {}; var X = xs(values.length, o), out = {};
    values.forEach(function (v, i) {
      out[p + i] = [o.part || 't_parcel', Object.assign({ x: X(i), y: o.y || 0, z: o.z || 0, s: o.s || 1, tint: typeof o.tint === 'function' ? o.tint(v, i) : o.tint || 'mustard', tag: o.tag ? String(o.tag(v, i)) : String(v), tone: o.tone || 'dark', vis: o.vis === undefined ? 1 : o.vis }, o.state, o.info ? { info: o.info } : {})];
    });
    return out;
  }
  function wall(p, n, o) {
    o = o || {}; var X = xs(n, Object.assign({ dx: 1 }, o)), out = {};
    for (var i = 0; i < n; i++) {
      out[p + i] = ['cubby', { x: X(i), y: o.y || 0, z: o.z || 0, s: o.s || 1, info: o.info || ['One box in memory', 'Boxes sit side by side and all have the same size. The number is the index.'] }];
      out[p + i + '_n'] = ['t_plate', { x: X(i), y: o.y || 0, z: (o.z || 0) + 0.08, s: o.s || 1, tint: 'cream', tag: String((o.first || 0) + i), tone: o.tone || 'cream', tagY: o.tagY !== undefined ? o.tagY : -0.42 }];
    }
    return out;
  }
  function tree(root, o) {
    o = o || {}; var nodes = [], slot = 0, out = {}, links = [];
    (function place(n, d) {
      var me = { n: n, id: n.id !== undefined ? n.id : n.v, d: d }, ks;
      if (n.kids) { ks = n.kids.map(function (k) { return place(k, d + 1); }); me.x = ks.length ? (ks[0].x + ks[ks.length - 1].x) / 2 : slot++; ks.forEach(function (k) { links.push([me, k]); }); }
      else { var a = n.l && place(n.l, d + 1); me.x = slot++; var b = n.r && place(n.r, d + 1); if (a) links.push([me, a]); if (b) links.push([me, b]); }
      nodes.push(me); return me;
    })(root, 0);
    var w = o.w || 10, step = slot > 1 ? w / (slot - 1) : 0;
    nodes.forEach(function (n) { out['n' + n.id] = [o.part || 't_ball', Object.assign({ x: (o.x || 0) + (slot > 1 ? -w / 2 + n.x * step : 0), y: (o.top || 4.2) - n.d * (o.dy || 1.15), z: o.z || -0.5, s: o.s || 1, tint: o.tint || 'cream', tag: String(n.n.v), info: o.info }, n.n.st)]; });
    links.forEach(function (l) { out['e' + l[0].id + '-' + l[1].id] = ['line', { a: 'n' + l[0].id, b: 'n' + l[1].id, y: o.lift !== undefined ? o.lift : 0.2, tint: 'oak' }]; });
    return out;
  }
  function map(places, roads, o) {
    o = o || {}; var out = {};
    Object.keys(places).forEach(function (k, i) { var p = places[k]; out[k] = [o.part || 't_house', { x: p[0], z: p[1], y: p[2] || 0, s: o.s || 0.9, tint: o.tint || 'cream', tag: (o.names || {})[k] || k, info: o.info }]; });
    roads.forEach(function (r) {
      var k = r[0] + '-' + r[1], a = places[r[0]], b = places[r[1]]; out[k] = [o.link || 'road', { a: r[0], b: r[1], tint: 'oak' }];
      if (r[2] !== undefined) out['w' + k] = ['t_cube', { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, s: 0.16, tint: 'oak', tag: String(r[2]), tone: 'gold' }];
    });
    return out;
  }
  function rails(z) { var o = {}; [-5, -3, -1, 1, 3, 5].forEach(function (x, i) { o['rail' + i] = ['track', { x: x, z: z }]; }); return o; }
  window.TOWN = { rails: rails, row: row, wall: wall, tree: tree, map: map, all: all, each: each };
})();
