/*
 * STUDIO: small helpers for the 3D labs of this course.
 *
 *   STUDIO.at('t_board', x, z, 'teal', 'tag', ['Title', 'Text'], { s: 0.9 })    one labelled thing
 *   STUDIO.row, STUDIO.set, STUDIO.mix     several actors alike, one change for several actors, joining groups (two changes of the same actor are put together)
 *   STUDIO.doors                    where the six doors of the room "phases" stand: { analysis: -5.55, ... }
 *   STUDIO.X, STUDIO.F, STUDIO.C, STUDIO.view   the same as a list, places in the front row (z 1.5 to 2.5), the colours of the doors, and a camera that shows all six
 *   STUDIO.talk(name, spec)         BENCH.talk, with the best answer taken from the points (2)
 *   STUDIO.bench(name, cases)       BENCH.judge from short rows: [question, [[text, why], ...], number of the right one, more]
 */
(function () {
  'use strict';
  function names(p, n) { var L = []; for (var i = 0; i < n; i++) L.push(p + i); return L; }
  function each(L, fn) { var o = {}; L.forEach(function (n, i) { o[n] = fn(i, n); }); return o; }
  function at(part, x, z, tint, tag, info, more) { return [part, Object.assign({ x: x, z: z, tint: tint || null, tag: tag || '', tone: tint && tint !== 'cream' ? tint : 'dark' }, info ? { info: info } : {}, more)]; }
  function row(p, n, x, z, step, part, fn) { return each(names(p, n), function (i) { return [part, Object.assign({ x: x + i * step, z: z }, fn ? fn(i) : {})]; }); }
  function set(L, st, fn) { if (typeof L === 'string') { L = names(L, st); st = fn; } return each(L, function (i, n) { return typeof st === 'function' ? st(i, n) : Object.assign({}, st); }); }
  function mix() { var o = {}; [].forEach.call(arguments, function (a) { Object.keys(a || {}).forEach(function (k) { var v = a[k]; o[k] = o[k] && v && typeof v === 'object' && !Array.isArray(v) && !Array.isArray(o[k]) ? Object.assign({}, o[k], v) : v; }); }); return o; }
  function talk(name, spec) { spec.cases.forEach(function (c) { c.turns.forEach(function (t) { t.best = t.options.findIndex(function (o) { return o[2] === 2; }); }); }); window.BENCH.talk(name, spec); }
  function bench(name, cases, end) { window.BENCH.judge(name, { items: cases.map(function (c) { return Object.assign({ q: c[0], options: c[1], answer: c[2] }, c[3]); }), end: end }); }
  window.STUDIO = { talk: talk, bench: bench, at: at, row: row, set: set, mix: mix, names: names, doors: { analysis: -5.55, design: -3.25, implementation: -0.95, testing: 1.35, deployment: 3.65, maintenance: 5.95 }, X: [-5.55, -3.25, -0.95, 1.35, 3.65, 5.95], F: [-4.9, -2.9, -0.85, 1.2, 3.2, 5.15], C: ['lake', 'plum', 'persimmon', 'mustard', 'teal', 'moss'], view: { dist: 14, pitch: 0.36, y: 0.95, z: 0.5 } };
})();
