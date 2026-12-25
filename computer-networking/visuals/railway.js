/*
 * RAILWAY: small helpers for the 3D labs of this course, where the network is a wooden model railway.
 * Cables are tracks, frames are wagons, packets are crates, and messages are letters.
 *
 *   RAILWAY.each(['a', 'b'], function (name, i) { return ['t_crate', {...}]; })   several actors alike
 *   RAILWAY.line({ a: [-4, 1], b: [2, 1] }, [['a', 'b']], tint)                   hidden points and the tracks between them
 *   RAILWAY.train('w', { x: -4, z: 1, frame: 'mustard', packet: 'teal', letter: 'cream', vis: 0 })
 *                                                                                 the actors w, wP and wL: wagon, crate, letter
 *   RAILWAY.go('w', { x: 2 }, more)                                               moves all three together; more = extra changes per actor
 *   RAILWAY.at('t_yard', x, z, 'teal', 'switch', ['Title', 'Text'], { s: 0.9 })     one labelled thing
 *   RAILWAY.all(['a', 'b'], { vis: 1 })                                           the same change for several actors
 */
(function () {
  'use strict';
  function each(names, fn) { var o = {}; names.forEach(function (n, i) { o[n] = fn(n, i); }); return o; }
  function line(points, tracks, tint) {
    var o = {};
    Object.keys(points).forEach(function (n) { o[n] = ['t_card', { x: points[n][0], z: points[n][1], vis: 0 }]; });
    tracks.forEach(function (t) { o['track_' + t[0] + '_' + t[1]] = ['rails', { a: t[0], b: t[1], tint: t[2] || tint || null }]; });
    return o;
  }
  // how high each layer rides, at size 1
  var RIDE = { '': 0, P: 0.76, L: 1.34 };
  function train(name, p) {
    var s = p.s || 1, o = {}, base = { x: p.x, z: p.z, ry: p.ry || 0, s: s, vis: p.vis === undefined ? 1 : p.vis };
    o[name] = ['t_wagon', Object.assign({}, base, { y: 0.02, tint: p.frame || 'mustard', info: p.frameInfo || ['The frame', 'The wagon. It carries the packet over one link only, then a new wagon takes over.'] })];
    o[name + 'P'] = ['t_crate', Object.assign({}, base, { y: 0.02 + RIDE.P * s, tint: p.packet || 'teal', info: p.packetInfo || ['The packet', 'The crate. Its label holds the address of the sender and of the final destination.'] })];
    o[name + 'L'] = ['t_letter', Object.assign({}, base, { y: 0.02 + RIDE.L * s, tint: p.letter || 'cream', info: p.letterInfo || ['The message', 'What the program really wanted to send.'] })];
    return o;
  }
  function go(name, to, more) {
    var o = {};
    ['', 'P', 'L'].forEach(function (k) { o[name + k] = Object.assign({}, to, more && more[k || 'W']); });
    return o;
  }
  function at(part, x, z, tint, tag, info, more) { return [part, Object.assign({ x: x, z: z, tint: tint || null, tag: tag || '', tone: tint && tint !== 'cream' ? tint : 'dark' }, info ? { info: info } : {}, more)]; }
  function all(names, st) { return each(names, function (n, i) { return typeof st === 'function' ? st(n, i) : Object.assign({}, st); }); }
  window.RAILWAY = { at: at, all: all, each: each, line: line, train: train, go: go, RIDE: RIDE };
})();
