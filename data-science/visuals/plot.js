/*
 * plot.js: small charts and a little statistics for the labs of the Data Science course.
 *   PLOT({ x: [lo, hi], y: [lo, hi], w, h, xl, yl, xt: ticks or n, yt, fx, fy }, layers)  -> an <svg> as text. A layer is one of
 *     { dots: [[x, y], ..], c, r, o }   { line: [[x, y], ..], c, w, dash, close }   { area: [[x, y], ..], base, c, o }   { bars: [[x0, x1, y], ..], c, o, y0 }
 *     { v: x, c, t, dash, at }   { h: y, c, t, dash }   { text: [x, y, words], c, a }   { rect: [x0, x1, y0, y1], c, o }
 *   ST: seeded random numbers and the usual sums. ST.rng(seed) gives { u(), n(mean, sd), i(n), e(), b(p), pick(list), shuffle(list) }
 */
(function () {
  'use strict';
  var C = { teal: '#146b66', persimmon: '#b04a1c', mustard: '#a87a10', lake: '#2f6791', rose: '#a34a61', moss: '#4d6b2b', plum: '#5c3559', red: '#a83422', grey: '#a08a68', ink: '#3a2f25', pale: '#d9bf8d' };
  function col(c, d) { return C[c] || c || C[d || 'teal']; }
  function ticks(lo, hi, n) { var s = Math.pow(10, Math.floor(Math.log10((hi - lo) / n))), k = [1, 2, 5, 10].filter(function (m) { return (hi - lo) / (s * m) <= n; })[0] * s, o = []; for (var v = Math.ceil(lo / k - 1e-9) * k; v <= hi + 1e-9; v += k) o.push(Math.abs(v) < k / 1e6 ? 0 : +v.toPrecision(8)); return o; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  window.PLOT = function (o, L) {
    var w = o.w || 620, h = o.h || 300, l = o.yl || o.yt !== 0 ? 52 : 14, r = 14, t = o.top || 14, b = o.xt === 0 && !o.xl ? 12 : o.xl ? 46 : 28, X = function (v) { return l + (v - o.x[0]) / (o.x[1] - o.x[0]) * (w - l - r); }, Y = function (v) { return h - b - (v - o.y[0]) / (o.y[1] - o.y[0]) * (h - t - b); }, s = '';
    var fmt = function (v) { return Math.abs(v) >= 1000 ? v.toLocaleString('en-US') : String(v); }, tx = o.xt === 0 ? [] : Array.isArray(o.xt) ? o.xt : ticks(o.x[0], o.x[1], o.xt || 7), ty = o.yt === 0 ? [] : Array.isArray(o.yt) ? o.yt : ticks(o.y[0], o.y[1], o.yt || 5), F = 'font-size="13" fill="#5b4a37"';
    ty.forEach(function (v) { s += '<line x1="' + l + '" x2="' + (w - r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#e4d2ab"/><text x="' + (l - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end" ' + F + '>' + esc((o.fy || fmt)(v)) + '</text>'; });
    tx.forEach(function (v) { var half = String((o.fx || fmt)(v)).length * 3.7 + 1; s += '<text x="' + Math.min(X(v), w - half) + '" y="' + (h - b + 18) + '" text-anchor="middle" ' + F + '>' + esc((o.fx || fmt)(v)) + '</text>'; });
    s += '<line x1="' + l + '" x2="' + (w - r) + '" y1="' + (h - b) + '" y2="' + (h - b) + '" stroke="#b79c6c"/>';
    if (o.xl) s += '<text x="' + ((l + w - r) / 2) + '" y="' + (h - 8) + '" text-anchor="middle" ' + F + '>' + esc(o.xl) + '</text>';
    if (o.yl) s += '<text transform="translate(13 ' + ((t + h - b) / 2) + ') rotate(-90)" text-anchor="middle" ' + F + '>' + esc(o.yl) + '</text>';
    var id = 'p' + (window.PLOT.n = (window.PLOT.n || 0) + 1), P = function (q) { return q.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''); }, over = '';
    s += '<clipPath id="' + id + '"><rect x="' + l + '" y="0" width="' + (w - l - r) + '" height="' + (h - b + 1) + '"/></clipPath><g clip-path="url(#' + id + ')">';
    L.forEach(function (q) {
      if (!q) return; var c = col(q.c), op = q.o == null ? 1 : q.o, da = q.dash ? ' stroke-dasharray="6 5"' : '';
      if (q.rect) s += '<rect x="' + X(q.rect[0]) + '" y="' + Y(q.rect[3]) + '" width="' + (X(q.rect[1]) - X(q.rect[0])) + '" height="' + (Y(q.rect[2]) - Y(q.rect[3])) + '" fill="' + c + '" opacity="' + (q.o == null ? .18 : q.o) + '"/>';
      if (q.dots) q.dots.forEach(function (p) { s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (p[2] || q.r || 4) + '" fill="' + (p[3] ? col(p[3]) : c) + '" opacity="' + (q.o == null ? .75 : q.o) + '"/>'; });
      if (q.bars) q.bars.forEach(function (p) { var y0 = Y(q.y0 || 0), y1 = Y(p[2]); s += '<rect x="' + (X(p[0]) + .8).toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + Math.max(.6, X(p[1]) - X(p[0]) - 1.6).toFixed(1) + '" height="' + Math.abs(y0 - y1).toFixed(1) + '" rx="1.5" fill="' + (p[3] ? col(p[3]) : c) + '" opacity="' + op + '"/>'; });
      if (q.area && q.area.length) { var z = q.base || 0; s += '<path d="' + P(q.area) + 'L' + X(q.area[q.area.length - 1][0]) + ' ' + Y(z) + 'L' + X(q.area[0][0]) + ' ' + Y(z) + 'Z" fill="' + c + '" opacity="' + (q.o == null ? .35 : q.o) + '"/>'; }
      if (q.line && q.line.length) s += '<path d="' + P(q.line) + (q.close ? 'Z' : '') + '" fill="none" stroke="' + c + '" stroke-width="' + (q.w || 3) + '" opacity="' + op + '"' + da + ' stroke-linejoin="round"/>';
      if (q.v != null) { s += '<line x1="' + X(q.v) + '" x2="' + X(q.v) + '" y1="' + t + '" y2="' + (h - b) + '" stroke="' + c + '" stroke-width="' + (q.w || 2.5) + '"' + da + '/>'; if (q.t) { var right = X(q.v) > w * .72; over += '<text x="' + (X(q.v) + (right ? -6 : 6)) + '" y="' + (t + 12 + 17 * (q.at || 0)) + '" text-anchor="' + (right ? 'end' : 'start') + '" font-size="13" font-weight="700" fill="' + c + '" stroke="#f8efdc" stroke-width="4" paint-order="stroke">' + esc(q.t) + '</text>'; } }
      if (q.h != null) { s += '<line x1="' + l + '" x2="' + (w - r) + '" y1="' + Y(q.h) + '" y2="' + Y(q.h) + '" stroke="' + c + '" stroke-width="' + (q.w || 2.5) + '"' + da + '/>'; if (q.t) over += '<text x="' + (w - r - 4) + '" y="' + (Y(q.h) - 6) + '" text-anchor="end" font-size="13" font-weight="700" fill="' + c + '" stroke="#f8efdc" stroke-width="4" paint-order="stroke">' + esc(q.t) + '</text>'; }
      if (q.text) over += '<text x="' + X(q.text[0]) + '" y="' + Y(q.text[1]) + '" text-anchor="' + (q.a || 'middle') + '" font-size="13" font-weight="700" fill="' + c + '" stroke="#f8efdc" stroke-width="4" paint-order="stroke">' + esc(q.text[2]) + '</text>';
    });
    return '<div style="overflow-x:auto"><svg class="pl-svg" viewBox="0 0 ' + w + ' ' + h + '" style="display:block;width:100%;min-width:' + Math.min(w, o.min || 460) + 'px;max-width:' + (o.max || 760) + 'px;margin:0 auto" role="img" aria-label="' + esc(o.label || 'Chart') + '">' + s + '</g>' + over + '</svg></div>';
  };
  var ST = window.ST = {
    rng: function (seed) {
      var a = seed >>> 0, spare = null, g = {
        u: function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
        n: function (m, s) { m = m || 0; s = s == null ? 1 : s; if (spare !== null) { var q = spare; spare = null; return m + s * q; } var r = Math.sqrt(-2 * Math.log(1 - g.u())), k = 2 * Math.PI * g.u(); spare = r * Math.sin(k); return m + s * r * Math.cos(k); },
        i: function (n) { return Math.floor(g.u() * n); }, e: function () { return -Math.log(1 - g.u()); }, b: function (p) { return g.u() < p ? 1 : 0; }, pick: function (L) { return L[g.i(L.length)]; },
        shuffle: function (L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = g.i(i + 1), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
      }; return g;
    },
    seq: function (n, f) { var o = []; for (var i = 0; i < n; i++) o.push(f ? f(i) : i); return o; },
    sum: function (x) { return x.reduce(function (a, b) { return a + b; }, 0); }, mean: function (x) { return ST.sum(x) / x.length; },
    sd: function (x) { var m = ST.mean(x); return Math.sqrt(ST.sum(x.map(function (v) { return (v - m) * (v - m); })) / (x.length - 1)); },
    q: function (x, p) { var s = x.slice().sort(function (a, b) { return a - b; }), k = (s.length - 1) * p, i = Math.floor(k); return s[i] + (k - i) * ((s[i + 1] == null ? s[i] : s[i + 1]) - s[i]); },
    line: function (x, y) { var a = ST.mean(x), b = ST.mean(y), n = 0, d = 0, e = 0; x.forEach(function (v, i) { n += (v - a) * (y[i] - b); d += (v - a) * (v - a); e += (y[i] - b) * (y[i] - b); }); return { b: n / d, a: b - n / d * a, r: n / Math.sqrt(d * e), sxx: d }; },
    pdf: function (z) { return Math.exp(-z * z / 2) / 2.5066282746310002; },
    cdf: function (z) { var t = 1 / (1 + .2316419 * Math.abs(z)), p = ST.pdf(z) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; },
    inv: function (p) { var lo = -9, hi = 9; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (ST.cdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; },
    lgamma: function (x) { var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .001208650973866179, -.000005395239384953], y = x, t = x + 5.5; t -= (x + .5) * Math.log(t); var s = 1.000000000190015; c.forEach(function (v) { s += v / ++y; }); return -t + Math.log(2.5066282746310005 * s / x); },
    beta: function (x, a, b) { return x <= 0 || x >= 1 ? 0 : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + ST.lgamma(a + b) - ST.lgamma(a) - ST.lgamma(b)); },
    binom: function (k, n, p) { return p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(ST.lgamma(n + 1) - ST.lgamma(k + 1) - ST.lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p)); },
    hist: function (x, lo, hi, n) { var o = ST.seq(n, function (i) { return [lo + (hi - lo) * i / n, lo + (hi - lo) * (i + 1) / n, 0]; }); x.forEach(function (v) { var k = Math.floor((v - lo) / (hi - lo) * n); if (k >= 0 && k < n) o[k][2]++; }); return o; },
    curve: function (f, lo, hi, n) { return ST.seq((n || 120) + 1, function (i) { var x = lo + (hi - lo) * i / (n || 120); return [x, f(x)]; }); }, sig: function (z) { return 1 / (1 + Math.exp(-z)); }
  };
})();
