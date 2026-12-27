/*
 * SITE: small helpers for the 3D labs of this course. Work is a card or a stone on the way, a finished piece of work is a piece of the café.
 *
 *   SITE.at('t_board', x, z, 'teal', 'tag', ['Title', 'Text'], { s: 0.9 })    one labelled thing
 *   SITE.cafe(x, z, s, n)            the seven pieces of the café (pit, base, frame, wall, glass, roof, sign) at one place, the first n of them visible
 *   SITE.built(n)                    the change that shows the first n pieces
 *   SITE.talk(name, spec)           BENCH.talk, with the best answer taken from the points (2)
 *   SITE.row, SITE.set, SITE.mix     as in the greenhouse: several actors alike, one change for several actors, joining groups of actors (two changes of the same actor are put together)
 */
(function () {
  'use strict';
  var PIECES = ['cafe_pit', 'cafe_base', 'cafe_frame', 't_cafewall', 'cafe_glass', 'cafe_roof', 'cafe_sign'], K = ['pit', 'base', 'frame', 'wall', 'glass', 'roof', 'sign'];
  var INFO = [['The pit', 'The ground is dug out and flat.'], ['The foundation', 'Everything else stands on it.'], ['The frame', 'Oak posts and beams.'], ['The walls', 'They keep the wind out.'], ['Windows and door', 'Now the inside stays dry.'], ['The roof', 'With it, work inside can begin.'], ['The sign', 'The last piece before the opening.']];
  function names(p, n) { var L = []; for (var i = 0; i < n; i++) L.push(p + i); return L; }
  function each(L, fn) { var o = {}; L.forEach(function (n, i) { o[n] = fn(i, n); }); return o; }
  function at(part, x, z, tint, tag, info, more) { return [part, Object.assign({ x: x, z: z, tint: tint || null, tag: tag || '', tone: tint && tint !== 'cream' ? tint : 'dark' }, info ? { info: info } : {}, more)]; }
  function row(p, n, x, z, step, part, fn) { return each(names(p, n), function (i) { return [part, Object.assign({ x: x + i * step, z: z }, fn ? fn(i) : {})]; }); }
  function set(L, st, fn) { if (typeof L === 'string') { L = names(L, st); st = fn; } return each(L, function (i, n) { return typeof st === 'function' ? st(i, n) : Object.assign({}, st); }); }
  function mix() { var o = {}; [].forEach.call(arguments, function (a) { Object.keys(a || {}).forEach(function (k) { var v = a[k]; o[k] = o[k] && v && typeof v === 'object' && !Array.isArray(v) && !Array.isArray(o[k]) ? Object.assign({}, o[k], v) : v; }); }); return o; }
  function cafe(x, z, s, n, more) { return each(K, function (i) { return [PIECES[i], Object.assign({ x: x, z: z, s: s || 1, vis: i < n ? 1 : 0, info: INFO[i] }, i === 3 ? { tint: 'cream' } : {}, more)]; }); }
  function built(n, more) { return each(K, function (i) { return Object.assign({ vis: i < n ? 1 : 0 }, i === n - 1 ? { hop: 0.4 } : {}, more); }); }
  function talk(name, spec) { spec.cases.forEach(function (c) { c.turns.forEach(function (t) { t.best = t.options.findIndex(function (o) { return o[2] === 2; }); }); }); window.BENCH.talk(name, spec); }
  window.SITE = { talk: talk, at: at, row: row, set: set, mix: mix, names: names, cafe: cafe, built: built, pieces: K };
})();
