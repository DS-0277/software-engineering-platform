/*
 * KTINFO: the infographics of the Kotlin and Dart courses, written as data.
 *
 *   KTINFO.sheet('name', { title, sub, c: 'plum', pic: 'hero-picture', blocks: [ ... ] });
 *
 * Everything is ordinary text in boxes that grow with their content, so words never
 * overlap or leave their box (tests/verify-kotlin-visuals.js measures this at many widths).
 * In any text, `x` becomes code. Pictures come from visuals/pics (rendered in Blender).
 *
 * Blocks: { cards: [{ op, title, text, code, res, bad, pic, c }], cols }   { pair: [{ title, text, rows: [[code, note, bad]], c }] }
 *   { path: [[question, answer, note, c]] }   { strip: [[title, text]], bad }   { table: [[...]], head: [...] }
 *   { flow: [[title, text, pic]] }   { list: [[term, text]] }   { bars: [[label, value, note, c]], unit }
 *   { tree: [label, note, [children]] }   { code, marks: [[line, note]] }   { note: 'takeaway' }   { cols: [block, block] }
 * Most take a title.
 */
(function () {
  'use strict';
  var BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/]*$/, '');
  var C = { plum: '#5c3559', teal: '#146b66', moss: '#4d6b2b', mustard: '#8f6207', rose: '#a34a61', lake: '#2f6791', red: '#a83422', persimmon: '#b04a1c', walnut: '#5a3b25' };
  var ORDER = ['teal', 'plum', 'persimmon', 'lake', 'moss', 'rose', 'mustard', 'walnut'];
  var SHEETS = {};
  function t(s) { return String(s == null ? '' : s).replace(/`([^`]+)`/g, function (_, c) { return '<code>' + esc(c) + '</code>'; }).replace(/<(?!\/?(?:b|i|em|strong|code|br|small|sub|sup|a|ul|li|ol|p|span|kbd|h4|svg|path|div)\b)/g, '&lt;'); }   // List<Int> in a text is a type, not a tag
  function kc(code) { return window.highlightCode(code, (window.COURSE || {}).lang); }
  function col(c, i) { return ' style="--c:' + (C[c] || C[ORDER[i % ORDER.length]]) + '"'; }
  function img(p, cls) { return '<img class="' + (cls || '') + '" src="' + (window.KT_PICS || BASE + 'pics/') + p + '.jpg" alt="" loading="lazy">'; }
  function head(b) { return b.title ? '<h4>' + t(b.title) + '</h4>' : ''; }

  function block(b) {
    if (b.cols && b.cols.map) return '<div class="ki-cols"' + (b.split ? ' style="--split:' + b.split + '"' : '') + '>' + b.cols.map(block).join('') + '</div>';
    if (b.cards) return '<section class="ki-block">' + head(b) + '<div class="ki-cards n' + (b.n || Math.min(3, b.cards.length)) + '">' + b.cards.map(function (x, i) {
      return '<article class="ki-card"' + col(x.c, i) + '>' + (x.pic ? '<div class="pic">' + img(x.pic) + '</div>' : '') + (x.op ? '<div class="op">' + esc(x.op) + '</div>' : '') +
        '<div class="bd">' + (x.title ? '<h5>' + t(x.title) + '</h5>' : '') + (x.text ? '<p>' + t(x.text) + '</p>' : '') + (x.code ? '<pre>' + kc(x.code) + '</pre>' : '') +
        (x.res ? '<div class="res' + (x.bad ? ' bad' : '') + '">' + t(x.res) + '</div>' : '') + '</div></article>';
    }).join('') + '</div></section>';
    if (b.pair) return '<section class="ki-block">' + head(b) + '<div class="ki-pair">' + b.pair.map(function (x, i) {
      return '<article class="ki-type"' + col(x.c, i) + '><h5>' + t(x.title) + '</h5>' + (x.text ? '<p>' + t(x.text) + '</p>' : '') + (x.rows || []).map(function (r) {
        return '<div class="row' + (r[2] ? ' bad' : '') + '"><pre>' + kc(r[0]) + '</pre>' + (r[1] ? '<span>' + t(r[1]) + '</span>' : '') + '</div>';
      }).join('') + '</article>';
    }).join('') + '</div></section>';
    if (b.path) return '<section class="ki-block ki-panel"' + col(b.c || 'moss') + '>' + head(b) + '<ol class="ki-path">' + b.path.map(function (r, i) {
      return '<li' + col(r[3], i) + '><div class="q">' + t(r[0]) + '</div><div class="ar" aria-hidden="true"></div><div class="a"><b>' + t(r[1]) + '</b>' + (r[2] ? '<small>' + t(r[2]) + '</small>' : '') + '</div></li>';
    }).join('') + '</ol></section>';
    if (b.strip) return '<section class="ki-block ki-panel' + (b.bad ? ' bad' : '') + '"' + col(b.c || (b.bad ? 'red' : 'lake')) + '>' + head(b) + '<ol class="ki-strip">' + b.strip.map(function (r, i) {
      return '<li><i>' + (i + 1) + '</i><div><b>' + t(r[0]) + '</b><p>' + t(r[1]) + '</p></div></li>';
    }).join('') + '</ol></section>';
    if (b.flow) return '<section class="ki-block ki-panel"' + col(b.c || 'plum') + '>' + head(b) + '<ol class="ki-flow">' + b.flow.map(function (r, i) {
      return '<li' + col(r[3], i) + '>' + (r[2] ? img(r[2]) : '') + '<b>' + t(r[0]) + '</b><p>' + t(r[1]) + '</p></li>';
    }).join('') + '</ol></section>';
    if (b.table) return '<section class="ki-block ki-panel"' + col(b.c || 'teal') + '>' + head(b) + '<div class="ki-scroll"><table>' + (b.head ? '<tr>' + b.head.map(function (h) { return '<th>' + t(h) + '</th>'; }).join('') + '</tr>' : '') +
      b.table.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + t(x).replace(/^✓/, '<span class="ok">✓</span>').replace(/^✕/, '<span class="no">✕</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div></section>';
    if (b.list) return '<section class="ki-block ki-panel"' + col(b.c || 'mustard') + '>' + head(b) + '<dl class="ki-list">' + b.list.map(function (r) { return '<div><dt>' + t(r[0]) + '</dt><dd>' + t(r[1]) + '</dd></div>'; }).join('') + '</dl></section>';
    if (b.bars) { var max = Math.max.apply(null, b.bars.map(function (r) { return r[1]; })); return '<section class="ki-block ki-panel"' + col(b.c || 'lake') + '>' + head(b) + '<div class="ki-bars">' + b.bars.map(function (r, i) {
      return '<div' + col(r[3], i) + '><span class="l">' + t(r[0]) + '</span><span class="tr"><span style="width:' + Math.max(2, r[1] / max * 100) + '%"></span></span><b>' + r[1] + (b.unit || '') + '</b>' + (r[2] ? '<small>' + t(r[2]) + '</small>' : '') + '</div>';
    }).join('') + '</div></section>'; }
    if (b.tree) return '<section class="ki-block ki-panel"' + col(b.c || 'teal') + '>' + head(b) + (function node(n, i) {
      return '<ul class="ki-tree"><li><div' + col(n[3], i) + '><b>' + t(n[0]) + '</b>' + (n[1] ? '<span>' + t(n[1]) + '</span>' : '') + '</div>' + (n[2] || []).map(function (x, j) { return node(x, j + i + 1); }).join('') + '</li></ul>';
    })(b.tree, 0) + '</section>';
    if (b.code) { var marks = b.marks || []; return '<section class="ki-block ki-panel"' + col(b.c || 'walnut') + '>' + head(b) + '<div class="ki-anat"><pre>' + kc(b.code).split('\n').map(function (l, i) {
      var m = marks.map(function (x, n) { return x[0] === i + 1 ? n + 1 : 0; }).filter(Boolean);
      return '<span class="ln' + (m.length ? ' on' : '') + '">' + (l || ' ') + m.map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</span>';
    }).join('') + '</pre>' + (marks.length ? '<ol>' + marks.map(function (m) { return '<li>' + t(m[1]) + '</li>'; }).join('') + '</ol>' : '') + '</div></section>'; }
    if (b.pic) return '<figure class="ki-hero">' + img(b.pic) + (b.cap ? '<figcaption>' + t(b.cap) + '</figcaption>' : '') + '</figure>';
    if (b.note) return '<p class="ki-note"' + col(b.c || 'plum') + '>' + t(b.note) + '</p>';
    throw new Error('unknown infographic block: ' + Object.keys(b));
  }
  function html(s) {
    return '<div class="ki"' + col(s.c || 'plum') + '><header><h3>' + t(s.title) + '</h3>' + (s.sub ? '<p>' + t(s.sub) + '</p>' : '') + '</header>' + (s.pic ? '<figure class="ki-hero">' + img(s.pic) + '</figure>' : '') + s.blocks.map(block).join('') + '</div>';
  }
  window.KTINFO = {
    sheet: function (name, spec) { SHEETS[name] = spec; window.reg(name, function (host) { host.classList.add('ki-host'); host.innerHTML = html(spec); }); },
    html: html, sheets: SHEETS
  };
})();
