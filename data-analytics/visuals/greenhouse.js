/*
 * GREENHOUSE: small helpers for the 3D labs of this course. Rows of data are plants in pots, groups are trays, filters are panes of coloured glass, bars are clipped hedges.
 *
 *   GREENHOUSE.at('t_tank', x, z, 'teal', 'database', ['Title', 'Text'], { s: 0.9 })     one labelled thing
 *   GREENHOUSE.each(['a', 'b'], function (name, i) { return ['t_pot', {...}]; })           several actors alike
 *   GREENHOUSE.row('p', 5, x, z, step, 't_pot', function (i) { return { tint: ... }; })    p0 ... p4 beside each other along x
 *   GREENHOUSE.grid('p', cols, rows, x, z, dx, dz, part, fn)                               p0 ... in rows, from the back
 *   GREENHOUSE.bars('b', [3, 5, 2], x, z, step, { tints, tags, k })                        hedges b0 ...; height = value * k
 *   GREENHOUSE.rise('b', [3, 5, 2], k, fn)                                                 the change that gives them new heights
 *   GREENHOUSE.set(['a', 'b'], { vis: 1 })  or  GREENHOUSE.set('p', 5, function (i) {...})  the same change for several actors
 */
(function () {
  'use strict';
  function each(names, fn) { var o = {}; names.forEach(function (n, i) { o[n] = fn(n, i); }); return o; }
  function names(p, n) { var L = []; for (var i = 0; i < n; i++) L.push(p + i); return L; }
  function at(part, x, z, tint, tag, info, more) { return [part, Object.assign({ x: x, z: z, tint: tint || null, tag: tag || '', tone: tint && tint !== 'cream' ? tint : 'dark' }, info ? { info: info } : {}, more)]; }
  function row(p, n, x, z, step, part, fn) { return each(names(p, n), function (k, i) { return [part, Object.assign({ x: x + i * step, z: z }, fn ? fn(i) : {})]; }); }
  function grid(p, cols, rows, x, z, dx, dz, part, fn) { return each(names(p, cols * rows), function (k, i) { return [part, Object.assign({ x: x + (i % cols) * dx, z: z + Math.floor(i / cols) * dz }, fn ? fn(i, i % cols, Math.floor(i / cols)) : {})]; }); }
  function bars(p, V, x, z, step, o) { o = o || {}; return each(names(p, V.length), function (k, i) { return ['t_hedge', { x: x + i * step, z: z, sy: Math.max(0.02, V[i] * (o.k || 1)), sx: o.w || 1, sz: o.w || 1, tint: (o.tints || [])[i] || o.tint || 'moss', tag: (o.tags || [])[i] || '', tone: (o.tones || [])[i] || 'dark', y: o.y || 0, vis: o.vis === undefined ? 1 : o.vis, info: (o.infos || [])[i] }]; }); }
  function rise(p, V, k, fn) { return each(names(p, V.length), function (n, i) { return Object.assign({ sy: Math.max(0.02, V[i] * (k || 1)) }, fn ? fn(i) : {}); }); }
  function set(L, st, fn) { if (typeof L === 'string') { L = names(L, st); st = fn; } return each(L, function (n, i) { return typeof st === 'function' ? st(i, n) : Object.assign({}, st); }); }
  window.GREENHOUSE = { at: at, each: each, row: row, grid: grid, bars: bars, rise: rise, set: set, names: names, mix: function () { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); } };
})();
