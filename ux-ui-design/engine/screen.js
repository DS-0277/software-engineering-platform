/*
 * screen.js: the drawing engine of the UX/UI Design course. A screen is a few lines of text; the engine lays it out like a design tool with automatic layout, measures it and draws it as SVG.
 * It runs in the page and in Node, and gives the same numbers in both: letters have fixed widths here, and the browser is told to draw them exactly that wide.
 *
 *   s frame w=360 pad=16 gap=12                    one node a line, children two spaces further in:   id type "text" name=value ...      (id "-" for a node nobody needs to name)
 *     title text "Next sailing" size=22 weight=700
 *     buy button "Buy ticket" kind=main w=fill
 *   component btn frame ...                        a component (not drawn by itself);   b1 use of=btn label="Buy"   a copy, with the text of its node "label" changed. variant=danger takes the component "btn:danger" if there is one
 *   var accent #17695f dark:#7cc7b8                a variable with modes;               fill=$accent
 *
 * types: frame, text, button (kind main second quiet danger tag), field (value, hint, error), check (kind box radio switch, on), img (kind, alt), icon (name), line, use
 * layout: dir col | row | free (children use x and y), gap, pad (12, or "8 16": above and below, then the sides), align start center end, justify start center end between, w and h: number | fill | hug, cols (equal columns), wrap=yes
 * look: fill, color, border, radius, shadow (1 to 3), size, weight, lh (line height), font sans serif mono, talign, opacity, hide=yes, to=name of a screen
 *
 *   SCREEN.parse(text) -> doc    SCREEN.layout(doc, { width, mode }) -> { screens, by }    SCREEN.svg(text or doc, { width, mode, sel, marks, show: [ids of screens] }) -> svg    SCREEN.issues(laid) -> [{ id, kind, bad, say }]    SCREEN.contrast(a, b)
 */
(function (root) {
  'use strict';
  var C = { paper: '#f6ecd8', card: '#fdf6e6', sand: '#e8d9ba', edge: '#cdb78f', ink: '#2e241b', soft: '#6a5642', faint: '#b9a688', teal: '#17695f', mint: '#d3e4d6', persimmon: '#b04a1c', peach: '#f3d5bd', mustard: '#c9971f', butter: '#f3e2ae', lake: '#2f6791', sky: '#cfe0ea', rose: '#a34a61', blush: '#f0d3d5', moss: '#4d6b2b', plum: '#5c3559', red: '#a5321f', night: '#1f1a16', dusk: '#33291f', cream: '#fff8ea' };
  var ENUM = { dir: ['col', 'row', 'free'], align: ['start', 'center', 'end'], justify: ['start', 'center', 'end', 'between'], weight: [400, 500, 600, 700], font: ['sans', 'serif', 'mono'], talign: ['left', 'center', 'right'], wrap: ['no', 'yes'], hide: ['no', 'yes'], shadow: [0, 1, 2, 3] };
  var KIND = { button: ['main', 'second', 'quiet', 'danger', 'tag'], check: ['box', 'radio', 'switch'], img: ['ferry', 'harbour', 'island', 'map', 'person', 'cafe', 'plain'] };
  var TYPES = ['frame', 'text', 'button', 'field', 'check', 'img', 'icon', 'line', 'use'];

  /* ---------------------------------------------------------------- reading */
  function value(v) { return /^-?\d+(\.\d+)?$/.test(v) ? +v : v; }
  function words(l) { var out = [], m, re = /([\w:.-]+)=("(?:[^"\\]|\\.)*"|\S+)|"((?:[^"\\]|\\.)*)"|(\S+)/g; while ((m = re.exec(l))) { if (m[1]) out.push([m[1], m[2][0] === '"' ? m[2].slice(1, -1).replace(/\\n/g, '\n').replace(/\\(.)/g, '$1') : value(m[2])]); else if (m[3] !== undefined) out.push({ t: m[3].replace(/\\n/g, '\n').replace(/\\(.)/g, '$1') }); else out.push(m[4]); } return out; }
  function node(l, doc) {
    var W = words(l), n = { p: {}, kids: [] }, i = 2; n.id = W[0]; n.type = W[1]; if (TYPES.indexOf(n.type) < 0) throw Error('no type "' + n.type + '" in: ' + l.trim());
    if (n.id === '-') n.id = '_' + (doc.count = (doc.count || 0) + 1); for (; i < W.length; i++) { if (Array.isArray(W[i])) n.p[W[i][0]] = W[i][1]; else if (W[i].t !== undefined) n.text = W[i].t; else throw Error('"' + W[i] + '" in: ' + l.trim()); }
    return n;
  }
  function parse(text) {
    var doc = { screens: [], comps: {}, vars: {}, by: {} }, stack = [];
    String(text).split('\n').forEach(function (l) {
      if (!l.trim() || /^\s*#/.test(l)) return; var ind = /^ */.exec(l)[0].length, m;
      if ((m = /^var (\w+) (\S+)(.*)$/.exec(l))) { var v = { base: m[2] }; m[3].trim().split(/\s+/).forEach(function (x) { if (x) v[x.slice(0, x.indexOf(':'))] = x.slice(x.indexOf(':') + 1); }); doc.vars[m[1]] = v; return; }
      var comp = /^component /.test(l), n = node(comp ? l.replace(/^component /, '') : l, doc); while (stack.length && stack[stack.length - 1][0] >= ind) stack.pop();
      if (doc.by[n.id]) throw Error('two nodes called ' + n.id); doc.by[n.id] = n;
      if (!stack.length) { if (comp) { doc.comps[n.id] = n; n.comp = true; } else doc.screens.push(n); } else { var up = stack[stack.length - 1][1]; up.kids.push(n); n.up = up; }
      stack.push([ind, n]);
    });
    return doc;
  }

  /* ---------------------------------------------------------------- letters */
  var WID = {}; 'ijl|.,:;\'!'.split('').forEach(function (c) { WID[c] = .25; }); 'ftr()[]-/ "'.split('').forEach(function (c) { WID[c] = .33; }); 'mw'.split('').forEach(function (c) { WID[c] = .8; }); 'MW%@'.split('').forEach(function (c) { WID[c] = .88; }); 'ckszvxyJ'.split('').forEach(function (c) { WID[c] = .5; }); 'I'.split('').forEach(function (c) { WID[c] = .29; }); WID[' '] = .28;
  function wide(t, size, weight, font) { var s = 0, f = font === 'mono'; for (var i = 0; i < t.length; i++) { var c = t[i], code = t.charCodeAt(i); s += f ? .6 : WID[c] !== undefined ? WID[c] : code >= 0x1780 && code <= 0x17ff ? .55 : code > 0x3000 ? 1 : c >= 'A' && c <= 'Z' ? .67 : .555; } return s * size * (f ? 1 : font === 'serif' ? .95 : 1) * (weight >= 600 ? 1.055 : 1); }
  function lines(t, size, weight, font, max) { var out = []; String(t).split('\n').forEach(function (par) { var cur = ''; par.split(' ').forEach(function (w) { var next = cur ? cur + ' ' + w : w; if (cur && wide(next, size, weight, font) > max + .5) { out.push(cur); cur = w; } else cur = next; }); out.push(cur); }); return out; }

  /* ---------------------------------------------------------------- layout */
  function layout(doc, o) {
    o = o || {}; var by = {}, mode = o.mode || 'base';
    function v(x) { if (typeof x === 'string' && x[0] === '$') { var q = doc.vars[x.slice(1)]; if (!q) return undefined; return value(String(q[mode] !== undefined ? q[mode] : q.base)); } return x; }
    function copy(n, pre, over, up) { var c = { id: pre ? pre + '/' + n.id : n.id, src: n, type: n.type, text: n.text, p: {}, kids: [], up: up }; Object.keys(n.p).forEach(function (k) { c.raw = c.raw || {}; c.raw[k] = n.p[k]; c.p[k] = v(n.p[k]); });
      if (over && over[n.id] !== undefined) c.text = String(over[n.id]);
      if (n.type === 'use') { var name = n.p.of, d = doc.comps[n.p.variant ? name + ':' + n.p.variant : name] || doc.comps[name]; if (!d) throw Error('no component ' + name); var e = copy(d, c.id, n.p, up); e.id = c.id; e.src = n; e.of = d.id; ['w', 'h', 'x', 'y', 'hide', 'to'].forEach(function (k) { if (n.p[k] !== undefined) e.p[k] = v(n.p[k]); }); by[e.id] = e; return e; }
      n.kids.forEach(function (k) { if (v(k.p.hide) !== 'yes') c.kids.push(copy(k, pre, over, c)); }); by[c.id] = c; return c; }
    var S = doc.screens.filter(function (s) { return s.p.hide !== 'yes'; }).map(function (s) { var c = copy(s, '', null, null); if (o.width) c.p.w = o.width; place(c, 0, 0, +c.p.w || 360, +c.p.h || null); return c; });
    return { screens: S, by: by, mode: mode, doc: doc, v: v };
  }
  function pads(n) { var p = n.p.pad === undefined ? 0 : n.p.pad, a = String(p).split(' ').map(Number); return a.length > 1 ? [a[0], a[1]] : [a[0], a[0]]; }
  function sizeOf(n, max) {     // natural size of a leaf, at most max wide
    var p = n.p, s = p.size || (n.type === 'button' ? (p.kind === 'tag' ? 13 : 16) : n.type === 'text' ? 16 : 15), w = p.weight || (n.type === 'button' ? 600 : 400), pd;
    if (n.type === 'text') { var lh = p.lh || (s >= 24 ? 1.2 : 1.45), L = lines(n.text || '', s, w, p.font, typeof p.w === 'number' ? p.w : max); n.lines = L; n.fs = s; n.fw = w; n.lhp = Math.round(s * lh * 10) / 10; return [Math.min(Math.max.apply(null, L.map(function (x) { return wide(x, s, w, p.font); })), 1e5), L.length * n.lhp]; }
    if (n.type === 'button') { pd = p.pad !== undefined ? pads(n)[1] : p.kind === 'tag' ? 9 : p.kind === 'quiet' ? 10 : 18; n.fs = s; n.fw = w; var iw = p.icon ? (n.text ? s + 10 : 24) : 0; n.gs = n.text ? s + 2 : 24; if (p.icon && !n.text && pd === 18) pd = 10; var bw = typeof p.w === 'number' ? p.w - pd * 2 - iw : max - pd * 2 - iw, B = lines(n.text || '', s, w, p.font, Math.max(bw, 10)); n.lines = B; n.lhp = Math.round(s * 1.3 * 10) / 10; n.pd = pd; n.iw = iw; return [Math.max.apply(null, B.map(function (x) { return wide(x, s, w, p.font); })) + pd * 2 + iw, p.h === undefined || p.h === 'hug' ? Math.max(p.kind === 'tag' ? 24 : 44, B.length * n.lhp + 10) : p.h]; }
    if (n.type === 'field') { n.fs = s; var m = p.error || p.hint, inner = typeof p.w === 'number' ? p.w : max; n.top = n.text ? lines(n.text, 14, 600, 'sans', inner) : []; n.msg = m ? lines(m, 13, 400, 'sans', inner) : []; n.bh = p.h || 44; return [240, n.top.length * 20 + n.bh + (n.msg.length ? 4 + n.msg.length * 18 : 0)]; }
    if (n.type === 'check') { n.fs = s; var k = p.kind === 'switch' ? 48 : 30; n.lines = lines(n.text || '', s, 400, 'sans', (typeof p.w === 'number' ? p.w : max) - k); n.lhp = Math.round(s * 1.4 * 10) / 10; return [Math.max.apply(null, n.lines.map(function (x) { return wide(x, s, 400); })) + k, p.h && p.h !== 'hug' ? p.h : Math.max(28, n.lines.length * n.lhp + 4)]; }
    if (n.type === 'img') return [p.w === undefined || p.w === 'fill' || p.w === 'hug' ? 120 : p.w, typeof p.h === 'number' ? p.h : 90];
    if (n.type === 'icon') return [p.size || 24, p.size || 24];
    return [40, p.h || 1];      // line
  }
  function wmode(n) { var w = n.p.w; if (typeof w === 'number') return 'num'; if (w === 'fill' || w === 'hug') return w; return n.type === 'frame' && !(n.up && n.up.p.dir === 'row') || n.type === 'field' || n.type === 'line' || n.type === 'img' && w === undefined && !(n.up && n.up.p.dir === 'row') ? 'fill' : 'hug'; }
  function natural(n, max) {    // width a node would like to have
    if (typeof n.p.w === 'number') return n.p.w; if (n.type !== 'frame') return Math.min(sizeOf(n, max)[0], Math.max(max, 1)); if (typeof n.p.minw === 'number' && n.p.wrap) return max; var p = pads(n), inner = max - p[1] * 2, g = n.p.gap || 0, K = n.kids; if (!K.length) return Math.min(max, p[1] * 2 || 40); if (n.p.cols) return max;
    if (n.p.dir === 'row') return Math.min(max, K.reduce(function (a, k) { return a + natural(k, inner); }, 0) + g * (K.length - 1) + p[1] * 2); if (n.p.dir === 'free') return Math.max.apply(null, K.map(function (k) { return (k.p.x || 0) + natural(k, inner); })) + p[1] * 2; return Math.max.apply(null, K.map(function (k) { return natural(k, inner); })) + p[1] * 2;
  }
  function place(n, x, y, w, h) {
    n.x = x; n.y = y; n.w = w; if (n.type !== 'frame') { var z = sizeOf(n, w); n.h = h && n.type !== 'text' ? h : z[1]; return; }
    var p = pads(n), g = n.p.gap || 0, inner = w - p[1] * 2, K = n.kids, dir = n.p.dir || 'col', al = n.p.align || 'start', ju = n.p.justify || 'start', used = 0, fixed = typeof n.p.h === 'number' ? n.p.h : h;
    function cw(k, room) { var m = wmode(k); return m === 'num' ? k.p.w : m === 'fill' ? room : natural(k, room); }
    if (n.p.cols || (dir === 'row' && n.p.wrap === 'yes')) {
      var cols = n.p.cols ? Math.max(1, n.p.minw ? Math.min(n.p.cols, Math.floor((inner + g) / (n.p.minw + g))) : n.p.cols) : 0, cx = 0, cy = 0, rowH = 0, col = 0, row = []; if (cols) var cell = (inner - g * (cols - 1)) / cols;
      K.forEach(function (k) { var kw = cols ? cell : cw(k, inner); if (cols ? col === cols : cx && cx + kw > inner + .5) { cx = 0; col = 0; cy += rowH + g; rowH = 0; row = []; } place(k, x + p[1] + cx, y + p[0] + cy, kw); row.push(k); cx += kw + g; col++; rowH = Math.max(rowH, k.h); if (cols) row.forEach(function (q) { if (q.type === 'frame') q.h = Math.max(q.h, rowH); }); }); n.h = Math.max(fixed || 0, K.length ? cy + rowH + p[0] * 2 : p[0] * 2); if (fixed) n.h = fixed; return;
    }
    if (dir === 'free') { K.forEach(function (k) { place(k, x + p[1] + (k.p.x || 0), y + p[0] + (k.p.y || 0), cw(k, inner - (k.p.x || 0)), typeof k.p.h === 'number' ? k.p.h : undefined); used = Math.max(used, k.y + k.h - y - p[0]); }); n.h = fixed || used + p[0] * 2; return; }
    if (dir === 'row') {
      var fills = K.filter(function (k) { return wmode(k) === 'fill'; }), rest = inner - g * Math.max(0, K.length - 1), W = K.map(function (k) { return wmode(k) === 'fill' ? 0 : cw(k, inner); }), sum = W.reduce(function (a, b) { return a + b; }, 0);
      if (sum > rest && !fills.length) { var soft = K.map(function (k, i) { return typeof k.p.w === 'number' || k.type !== 'text' && k.type !== 'frame' ? 0 : W[i]; }), ss = soft.reduce(function (a, b) { return a + b; }, 0); if (ss) { var cut = sum - rest; W = W.map(function (a, i) { return Math.max(24, a - cut * soft[i] / ss); }); sum = W.reduce(function (a, b) { return a + b; }, 0); } }
      var share = fills.length ? Math.max(0, (rest - sum) / fills.length) : 0; K.forEach(function (k, i) { place(k, 0, 0, wmode(k) === 'fill' ? share : W[i], typeof k.p.h === 'number' ? k.p.h : undefined); }); used = K.reduce(function (a, k) { return a + k.w; }, 0) + g * Math.max(0, K.length - 1); var hh = K.length ? Math.max.apply(null, K.map(function (k) { return k.h; })) : 0; n.h = fixed || hh + p[0] * 2; var free = inner - used, at = ju === 'center' ? free / 2 : ju === 'end' ? free : 0, gg = ju === 'between' && K.length > 1 ? g + Math.max(0, free) / (K.length - 1) : g;
      K.forEach(function (k) { var kh = k.p.h === 'fill' ? n.h - p[0] * 2 : undefined, q = al === 'center' ? (n.h - p[0] * 2 - k.h) / 2 : al === 'end' ? n.h - p[0] * 2 - k.h : 0; place(k, x + p[1] + at, y + p[0] + (kh ? 0 : q), k.w, kh || (typeof k.p.h === 'number' ? k.p.h : undefined)); at += k.w + gg; }); return;
    }
    K.forEach(function (k) { place(k, 0, 0, k.type === 'text' && k.p.w === undefined && k.p.talign && k.p.talign !== 'left' ? inner : cw(k, inner), typeof k.p.h === 'number' ? k.p.h : undefined); }); used = K.reduce(function (a, k) { return a + (k.p.h === 'fill' ? 0 : k.h); }, 0) + g * Math.max(0, K.length - 1); n.h = fixed || used + p[0] * 2; var left = n.h - p[0] * 2 - used, F = K.filter(function (k) { return k.p.h === 'fill'; }), ky = ju === 'center' ? left / 2 : ju === 'end' ? left : 0, gy = ju === 'between' && K.length > 1 ? g + Math.max(0, left) / (K.length - 1) : g; if (F.length) { ky = 0; gy = g; }
    K.forEach(function (k) { var kh = k.p.h === 'fill' ? Math.max(0, left / F.length) : typeof k.p.h === 'number' ? k.p.h : undefined, q = al === 'center' ? (inner - k.w) / 2 : al === 'end' ? inner - k.w : 0; place(k, x + p[1] + q, y + p[0] + ky, k.w, kh); ky += (kh || k.h) + gy; });
  }

  /* ---------------------------------------------------------------- colour */
  function rgb(c) { c = C[c] || c; var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c || ''); if (!m) { var d = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c || ''); return d ? [+d[1], +d[2], +d[3]] : null; } var h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function lum(c) { var v = c.map(function (x) { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
  function contrast(a, b) { var x = rgb(a), y = rgb(b); if (!x || !y) return NaN; x = lum(x); y = lum(y); return Math.floor((Math.max(x, y) + .05) / (Math.min(x, y) + .05) * 100) / 100; }
  function under(n) { for (var u = n.up; u; u = u.up) { if (u.p.fill && u.p.fill !== 'none') return u.p.fill; if (u.p.photo) return null; } return 'paper'; }
  function look(n, sheet) {    // the two colours that matter for reading a node: [ink, ground]
    var p = n.p, g = under(n), k = p.kind || 'main', ink, dark = g && rgb(g) && lum(rgb(g)) < .18;
    if (n.type === 'button') { var F = { main: ['cream', 'teal'], second: ['ink', 'sand'], danger: ['cream', 'red'], tag: ['ink', 'sand'], quiet: [dark ? 'mint' : 'teal', g] }[k] || ['cream', 'teal']; return [p.color || F[0], p.fill && p.fill !== 'none' ? p.fill : p.fill === 'none' ? g : F[1]]; }
    ink = p.color || (dark ? 'cream' : 'ink'); return [ink, g];
  }

  /* ---------------------------------------------------------------- checks */
  function walk(n, f) { f(n); n.kids.forEach(function (k) { walk(k, f); }); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function name(n) { return n.id[0] === '_' ? n.type + (n.text ? ' "' + n.text.slice(0, 22) + '"' : '') : n.id; }
  function issues(L, o) {
    o = o || {}; var out = []; function add(n, kind, bad, say) { out.push({ id: n.id, kind: kind, bad: bad, say: '<b>' + esc(name(n)) + '</b>: ' + say }); }
    L.screens.forEach(function (S) {
      walk(S, function (n) {
        var p = n.p, t = n.type;
        if ((t === 'text' || t === 'button') && n.text && p.off !== 'yes') { var c = look(n), k = contrast(c[0], c[1]), big = n.fs >= 24 || (n.fs >= 18.5 && n.fw >= 700), need = big ? 3 : 4.5; if (c[1] === null) add(n, 'contrast', false, 'lies on a picture, so its contrast has to be checked by eye'); else if (k < need) add(n, 'contrast', true, 'contrast ' + k + ', needs ' + need); }
        if (t === 'button' || t === 'check') { var a = Math.min(n.w, n.h); if (a < 24) add(n, 'target', true, r1(n.w) + ' by ' + r1(n.h) + ', smaller than 24'); else if (a < 43.5 && p.kind !== 'tag') add(n, 'target', false, r1(n.h) + ' high. 44 or more is comfortable for a thumb'); }
        if (t === 'text' && n.fs < 12) add(n, 'small', true, 'letters of ' + n.fs + ' are hard to read'); if (t === 'text' && n.lines.some(function (l) { return l.length > 80; })) add(n, 'long', false, 'lines of more than 80 letters tire the eye');
        if ((t === 'img' && !p.alt && p.alt !== '') || (t === 'button' && !n.text && !p.name)) add(n, 'name', true, 'has no name for people who can\'t see it');
        if (t === 'frame') { [['gap', p.gap]].concat(String(p.pad === undefined ? '' : p.pad).split(' ').map(function (x) { return ['pad', x]; })).forEach(function (z) { if (z[1] && +z[1] % 4) add(n, 'space', false, z[0] + ' ' + z[1] + ' is no step of 4'); }); }
        n.kids.forEach(function (k) { if (k.x < n.x - .6 || k.x + k.w > n.x + n.w + .6 || k.y < n.y - .6 || k.y + k.h > n.y + n.h + .6) add(k, 'outside', true, 'sticks out of ' + name(n)); });
        if (n.lines && t !== 'check' && Math.max.apply(null, n.lines.map(function (l) { return wide(l, n.fs, n.fw, p.font); })) > n.w - (n.pd || 0) * 1.2 + 1) add(n, 'outside', true, 'its words don\'t fit');
        if (t === 'button' && p.kind !== 'tag' && n.lines.length * n.lhp > n.h + 1) add(n, 'outside', true, 'its words don\'t fit');
        for (var i = 0; i < n.kids.length; i++) for (var j = i + 1; j < n.kids.length; j++) { var A = n.kids[i], B = n.kids[j]; if (A.p.over || B.p.over) continue; if (Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x) > 1 && Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y) > 1) add(B, 'overlap', true, 'lies on top of ' + name(A)); }
      });
    });
    return out;
  }

  /* ---------------------------------------------------------------- drawing */
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function col(c) { return C[c] || c; }
  var FONT = { sans: 'system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif', serif: 'Georgia,Iowan Old Style,Times New Roman,serif', mono: 'ui-monospace,Menlo,Consolas,monospace' };
  var ICON = { back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', menu: 'M4 7h16M4 12h16M4 17h16', search: 'M10.5 5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M15 15l5 5', user: 'M12 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M5 20c1-4 4-5 7-5s6 1 7 5', ticket: 'M4 7h16v3.5a1.6 1.6 0 0 0 0 3V17H4v-3.500a1.6 1.6 0 0 0 0-3zM14 7.500v9', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.500l3 2', warn: 'M12 4l9 16H3zM12 10v4M12 17v.5', info: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 11v5M12 8v.5', ferry: 'M3 15h18l-2.5 5h-13zM6 15v-4h12v4M9 11V7h6v4', heart: 'M12 19.500C4 14 4 9 7 7c2-1.3 4 0 5 2 1-2 3-3.3 5-2 3 2 3 7-5 12.5', pin: 'M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11M12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4', bell: 'M6 17h12l-1.5-2v-4a4.5 4.5 0 0 0-9 0v4zM10.5 20h3', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 4v3M12 17v3M4 12h3M17 12h3M6.5 6.500l2 2M15.5 15.500l2 2M17.5 6.500l-2 2M8.5 15.500l-2 2', trash: 'M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13', wheel: 'M10 4.500h.5M10 7v6h5l3 5M10 10h4M8 11a5 5 0 1 0 6 7', share: 'M12 15V4M8 8l4-4 4 4M6 12v8h12v-8', star: 'M12 4l2.4 5.2 5.6.6-4.2 3.8 1.2 5.600L12 16.4 7 19.200l1.2-5.600L4 9.800l5.6-.6z', swap: 'M7 5v13M4 15l3 3 3-3M17 19V6M14 9l3-3 3 3', down: 'M6 9l6 6 6-6', up: 'M6 15l6-6 6 6', cal: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4', help: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M9.8 10a2.2 2.2 0 1 1 3 2c-.6.3-.8.7-.8 1.500M12 16.500v.5', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', phone: 'M8 3h8v18H8zM11 18.500h2', dots: 'M6 12h.1M12 12h.1M18 12h.1' };
  function pic(k, x, y, w, h, id) {
    var s = '', H = h, W = w; function R(a, b, c, d, f, r) { return '<rect x="' + r1(x + a * W) + '" y="' + r1(y + b * H) + '" width="' + r1(c * W) + '" height="' + r1(d * H) + '" rx="' + (r || 0) + '" fill="' + f + '"/>'; } function P(L, f) { return '<path d="M' + L.map(function (q) { return r1(x + q[0] * W) + ' ' + r1(y + q[1] * H); }).join('L') + 'z" fill="' + f + '"/>'; } function O(a, b, r, f) { return '<circle cx="' + r1(x + a * W) + '" cy="' + r1(y + b * H) + '" r="' + r1(r * Math.min(W, H)) + '" fill="' + f + '"/>'; }
    if (k === 'plain') return R(0, 0, 1, 1, '#d9c7a2') + '<path d="M' + x + ' ' + y + 'L' + (x + w) + ' ' + (y + h) + 'M' + (x + w) + ' ' + y + 'L' + x + ' ' + (y + h) + '" stroke="#b9a273" stroke-width="1.5"/>';
    if (k === 'person') return R(0, 0, 1, 1, '#e6c7a0') + O(.5, .4, .2, '#8a5a3c') + P([[.18, 1], [.3, .7], [.5, .62], [.7, .7], [.82, 1]], '#17695f');
    if (k === 'map') return R(0, 0, 1, 1, '#a9cbd0') + P([[0, 0], [.34, 0], [.26, .34], [.1, .6], [0, .66]], '#d8cf9c') + O(.58, .32, .13, '#d8cf9c') + O(.78, .68, .17, '#cdd3a0') + O(.4, .76, .1, '#d8cf9c') + '<path d="M' + r1(x + .25 * W) + ' ' + r1(y + .3 * H) + 'L' + r1(x + .56 * W) + ' ' + r1(y + .34 * H) + 'L' + r1(x + .76 * W) + ' ' + r1(y + .64 * H) + 'L' + r1(x + .42 * W) + ' ' + r1(y + .74 * H) + '" fill="none" stroke="#b04a1c" stroke-width="2" stroke-dasharray="5 4"/>';
    if (k === 'cafe') return R(0, 0, 1, 1, '#efd2a6') + R(.12, .3, .76, .7, '#c9835a') + P([[.06, .34], [.16, .14], [.84, .14], [.94, .34]], '#17695f') + R(.2, .5, .26, .3, '#f7e6c2') + R(.56, .46, .22, .54, '#6b4430');
    s = R(0, 0, 1, 1, '#f3d9ae') + O(.78, .24, .12, '#e8a24a') + R(0, .62, 1, .38, '#5f9aa3'); if (k === 'island') return s + P([[.1, .64], [.3, .3], [.44, .44], [.58, .24], [.9, .64]], '#7d9152') + P([[.06, .635], [.94, .635], [.8, .72], [.2, .72]], '#e6cf9a');
    if (k === 'harbour') return s + R(0, .44, .3, .2, '#b8694a') + R(.05, .32, .14, .16, '#d99a5a') + R(.72, .3, .05, .34, '#f0e4c8') + P([[.7, .3], [.745, .2], [.79, .3]], '#a5321f') + R(0, .62, .5, .05, '#7a5637');
    return s + P([[.14, .6], [.86, .6], [.76, .8], [.24, .8]], '#17695f') + R(.26, .44, .48, .17, '#fbeed0') + R(.38, .3, .24, .15, '#f0dcb2') + R(.55, .16, .07, .16, '#b04a1c') + [.31, .41, .51, .61].map(function (a) { return R(a, .49, .055, .06, '#2f6791'); }).join('') + R(0, .8, 1, .03, '#7fb3b6');
  }
  function word(t, x, y, n, fill, w, anchor) { if (!t) return ''; var len = wide(t, n.fs2 || n.fs, n.fw2 || n.fw, n.p.font); if (anchor === 'middle') x -= len / 2; else if (anchor === 'end') x -= len; return '<text x="' + r1(x) + '" y="' + r1(y) + '" textLength="' + r1(Math.max(len, 1)) + '" lengthAdjust="spacingAndGlyphs" fill="' + col(fill) + '" font-size="' + (n.fs2 || n.fs) + '" font-weight="' + (n.fw2 || n.fw || 400) + '" font-family="' + (FONT[n.p.font] || FONT.sans) + '"' + (n.p.strike ? ' text-decoration="line-through"' : n.p.under ? ' text-decoration="underline"' : '') + '>' + esc(t) + '</text>'; }
  function draw(n, o) {
    var p = n.p, s = '', x = n.x, y = n.y, w = n.w, h = n.h, sh = p.shadow ? ' filter="url(#uxs' + p.shadow + ')"' : ''; function rect(f, b, r, bw) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(0, w)) + '" height="' + r1(Math.max(0, h)) + '" rx="' + Math.min(r || 0, h / 2) + '" fill="' + (f && f !== 'none' ? col(f) : 'none') + '"' + (b ? ' stroke="' + col(b) + '" stroke-width="' + (bw || 1.5) + '"' : '') + sh + '/>'; }
    if (n.type === 'frame') { if (p.fill || p.border) s += rect(p.fill, p.border, p.radius); if (p.photo) s += '<g clip-path="inset(0 round ' + (p.radius || 0) + 'px)">' + pic(p.photo, x, y, w, h) + '</g>'; n.kids.forEach(function (k) { s += draw(k, o); }); }
    else if (n.type === 'text') { var c = look(n)[0], ta = p.talign, ax = ta === 'center' ? x + w / 2 : ta === 'right' ? x + w : x; n.lines.forEach(function (l, i) { s += word(l, ax, y + i * n.lhp + n.lhp / 2 + n.fs * .35, n, c, w, ta === 'center' ? 'middle' : ta === 'right' ? 'end' : ''); }); }
    else if (n.type === 'button') { var q = look(n); s += rect(p.kind === 'quiet' && !p.fill || p.fill === 'none' ? 'none' : q[1], p.border || (p.focus ? 'ink' : ''), p.radius === undefined ? (p.kind === 'tag' ? 12 : 10) : p.radius); if (p.focus) s += '<rect x="' + r1(x - 4) + '" y="' + r1(y - 4) + '" width="' + r1(w + 8) + '" height="' + r1(h + 8) + '" rx="13" fill="none" stroke="' + col('lake') + '" stroke-width="3"/>'; var tw = n.lines ? Math.max.apply(null, n.lines.map(function (l) { return wide(l, n.fs, n.fw, p.font); })) : 0, mid = x + w / 2 + n.iw / 2; if (p.talign === 'left') mid = x + n.pd + n.iw + tw / 2; if (p.icon) s += glyph(p.icon, mid - tw / 2 - n.iw, y + h / 2 - n.gs / 2, n.gs, q[0]); n.lines.forEach(function (l, i) { s += word(l, p.talign === 'left' ? mid - tw / 2 : mid, y + h / 2 + (i - (n.lines.length - 1) / 2) * n.lhp + n.fs * .35, n, q[0], w, p.talign === 'left' ? '' : 'middle'); }); }
    else if (n.type === 'field') { var g = under(n), dk = g && lum(rgb(g)) < .18, tx = dk ? 'cream' : 'ink', yy = y; n.fs2 = 14; n.fw2 = 600; n.top.forEach(function (l) { s += word(l, x, yy + 14, n, p.color || tx, w); yy += 20; }); s += '<rect x="' + r1(x) + '" y="' + r1(yy) + '" width="' + r1(w) + '" height="' + n.bh + '" rx="' + (p.radius === undefined ? 9 : p.radius) + '" fill="' + col(p.fill || (dk ? 'dusk' : 'cream')) + '" stroke="' + col(p.error ? 'red' : p.border || 'soft') + '" stroke-width="' + (p.error || p.focus ? 2.5 : 1.5) + '"/>'; n.fs2 = n.fs; n.fw2 = 400; var val = String(p.value !== undefined ? p.value : p.ghost || ''); while (val && wide(val, n.fs, 400) > w - 22 - (p.icon ? 26 : 0)) val = val.slice(0, -1); s += word(val, x + 11, yy + n.bh / 2 + n.fs * .35, n, p.value !== undefined ? tx : 'faint', w); if (p.icon) s += glyph(p.icon, x + w - 30, yy + n.bh / 2 - 9, 18, 'soft'); yy += n.bh + 4; n.fs2 = 13; n.msg.forEach(function (l) { s += word(l, x, yy + 13, n, p.error ? (dk ? 'peach' : 'red') : dk ? 'sand' : 'soft', w); yy += 18; }); n.fs2 = n.fw2 = 0; }
    else if (n.type === 'check') { var on = p.on === 'yes', k = p.kind || 'box', top = y + n.lhp / 2 + 2; if (k === 'switch') s += '<rect x="' + r1(x) + '" y="' + r1(top - 11) + '" width="38" height="22" rx="11" fill="' + col(on ? 'teal' : 'faint') + '"/><circle cx="' + r1(x + (on ? 27 : 11)) + '" cy="' + r1(top) + '" r="8" fill="' + C.cream + '"/>'; else if (k === 'radio') s += '<circle cx="' + r1(x + 10) + '" cy="' + r1(top) + '" r="9" fill="' + C.cream + '" stroke="' + col(on ? 'teal' : 'soft') + '" stroke-width="2"/>' + (on ? '<circle cx="' + r1(x + 10) + '" cy="' + r1(top) + '" r="4.5" fill="' + C.teal + '"/>' : ''); else s += '<rect x="' + r1(x + 1) + '" y="' + r1(top - 9) + '" width="18" height="18" rx="4" fill="' + col(on ? 'teal' : 'cream') + '" stroke="' + col(on ? 'teal' : 'soft') + '" stroke-width="2"/>' + (on ? glyph('check', x + 2, top - 8, 16, 'cream') : ''); n.fw = 400; n.lines.forEach(function (l, i) { s += word(l, x + (k === 'switch' ? 48 : 30), top + i * n.lhp + n.fs * .35, n, look(n)[0], w); }); }
    else if (n.type === 'img') s += '<svg x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" style="border-radius:' + (p.radius || 0) + 'px">' + pic(p.kind || 'plain', 0, 0, w, h) + '</svg>';
    else if (n.type === 'icon') s += glyph(p.name || 'info', x, y, w, look(n)[0]); else s += '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="' + col(p.color || 'edge') + '"/>';
    if (p.blur) s = '<g filter="url(#uxblur)">' + s + '</g>'; if (p.opacity !== undefined) s = '<g opacity="' + p.opacity + '">' + s + '</g>'; var m = (o.marks || {})[n.id]; if (m) s += '<rect x="' + r1(x - 3) + '" y="' + r1(y - 3) + '" width="' + r1(w + 6) + '" height="' + r1(h + 6) + '" rx="6" fill="' + (m === 'bad' ? 'rgba(165,50,31,.12)' : 'rgba(77,107,43,.12)') + '" stroke="' + col(m === 'bad' ? 'red' : 'moss') + '" stroke-width="3"/>'; if (o.sel === n.id) s += '<rect x="' + r1(x - 2) + '" y="' + r1(y - 2) + '" width="' + r1(w + 4) + '" height="' + r1(h + 4) + '" fill="none" stroke="#b04a1c" stroke-width="2.5" stroke-dasharray="6 3"/>';
    return '<g data-id="' + esc(n.id) + '">' + (o.hit && n.type !== 'frame' || p.fill === undefined ? '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(w, 1)) + '" height="' + r1(Math.max(h, 1)) + '" fill="transparent"/>' : '') + s + '</g>';
  }
  function glyph(k, x, y, s, c) { return '<svg x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(s) + '" height="' + r1(s) + '" viewBox="0 0 24 24"><path d="' + (ICON[k] || ICON.info) + '" fill="none" stroke="' + col(c) + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  var DEFS = '<defs>' + [1, 2, 3].map(function (i) { return '<filter id="uxs' + i + '" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="' + [0, 1, 4, 9][i] + '" stdDeviation="' + [0, 1.5, 5, 11][i] + '" flood-color="#5a3b25" flood-opacity="' + [0, .3, .3, .36][i] + '"/></filter>'; }).join('') + '<filter id="uxblur"><feGaussianBlur stdDeviation="4"/></filter></defs>';
  /* how other people see it: simulations */
  var EYES = { normal: ['As it is', ''], blur: ['Without glasses', 'blur(2.6px)'], cloudy: ['Cloudy eyes', 'blur(1.300px) contrast(.55) brightness(1.15)'], sun: ['In bright sun', 'contrast(.42) brightness(1.4)'], red: ['Red weakness', 'url(#uxprot)'], green: ['Green weakness', 'url(#uxdeut)'], blue: ['Blue weakness', 'url(#uxtrit)'], gray: ['Only grey', 'grayscale(1)'] };
  var EYEDEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + [['uxprot', '.152 1.053 -.205 0 0 .115 .786 .099 0 0 -.004 -.048 1.052 0 0'], ['uxdeut', '.367 .861 -.228 0 0 .280 .673 .047 0 0 -.012 .043 .969 0 0'], ['uxtrit', '1.256 -.077 -.179 0 0 -.078 .931 .148 0 0 .005 .691 .304 0 0']].map(function (f) { return '<filter id="' + f[0] + '" color-interpolation-filters="linearRGB"><feColorMatrix values="' + f[1] + ' 0 0 0 1 0"/></filter>'; }).join('') + '</svg>';
  function svg(src, o) {
    o = o || {}; var doc = typeof src === 'string' ? parse(src) : src, L = o.laid || layout(doc, o), S = L.screens.filter(function (s) { return !o.show || o.show.indexOf(s.id) >= 0; }), gap = 28, x = 8, H = 0, out = ''; S.forEach(function (s) { H = Math.max(H, s.h); if (s.p.radius === undefined) s.p.radius = 14; });
    S.forEach(function (s) { out += '<g transform="translate(' + x + ' ' + (S.length > 1 && !o.bare ? 30 : 8) + ')">' + (S.length > 1 && !o.bare ? '<text x="4" y="-9" font-size="13" font-weight="600" fill="#5a4833" font-family="' + FONT.sans + '">' + esc(s.p.title || s.id) + '</text>' : '') + (s.p.fill ? '' : '<rect width="' + r1(s.w) + '" height="' + r1(s.h) + '" rx="' + (s.p.radius || 14) + '" fill="' + C.paper + '"/>') + draw(s, o) + '<rect x="-1" y="-1" width="' + r1(s.w + 2) + '" height="' + r1(s.h + 2) + '" rx="' + (s.p.radius === undefined ? 14 : s.p.radius + 1) + '" fill="none" stroke="#6b4b33" stroke-width="2"/></g>'; s.ox = x; s.oy = S.length > 1 && !o.bare ? 30 : 8; x += s.w + gap; });
    var W = Math.max(40, x - gap + 8), HH = H + (S.length > 1 && !o.bare ? 40 : 18); return '<svg class="ux-svg" viewBox="0 0 ' + r1(W) + ' ' + r1(HH) + '" width="' + r1(W) + '" style="max-width:100%;height:auto;display:block;margin:0 auto" role="img" aria-label="' + esc(o.alt || 'A drawn screen: ' + S.map(function (s) { var T = []; walk(s, function (n) { if (n.text) T.push(n.text); }); return T.join('. '); }).join('. ').slice(0, 300)) + '">' + DEFS + out + '</svg>';
  }
  var api = root.SCREEN = { parse: parse, node: node, words: words, layout: layout, svg: svg, issues: issues, contrast: contrast, look: look, rgb: rgb, lum: lum, walk: walk, wide: wide, COLORS: C, ENUM: ENUM, KIND: KIND, ICONS: Object.keys(ICON), glyph: glyph, EYES: EYES, EYEDEFS: EYEDEFS, value: value, esc: esc, wmode: wmode };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
