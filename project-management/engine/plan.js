/*
 * plan.js: the schedule engine of the Project Management course. It works in working days; day 0 is the first working day.
 *
 *   text of a plan:   start 2027-03-01          the first day
 *                     off 2027-03-26, 2027-04-05   holidays
 *                     person Mina 100 | 60      how much of a day somebody has (percent) and what a day costs
 *                     deadline 2027-05-14
 *                     A | Dig the ground | 5 | | Mina | 800          id, name, days (0 = milestone), links, people, other cost
 *                     B | Lay the pipes | 3 | A, C SS+2 | Tom 50%    links: id, then FS, SS, FF or SF, then + or - days
 *   P = PLAN.parse(text)   R = PLAN.solve(P)   R.t.A = { es, ef, ls, lf, tf, ff, critical }   (ef and lf are the first moment after the last day)
 */
(function (root) {
  'use strict';
  var DAY = 864e5;
  function ms(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso).trim()), t = m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; if (!m || new Date(t).toISOString().slice(0, 10) !== m[0]) throw Error('This is not a date: ' + iso + '. Write it as 2027-03-15.'); return t; }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function links(text) {
    return String(text || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) {
      var m = /^([A-Za-z]\w*)(?:\s*(FS|SS|FF|SF))?(?:\s*([+-])\s*(\d+))?$/.exec(x); if (!m) throw Error('This link can\'t be read: ' + x + '. Examples: A, or A SS+2.');
      return { from: m[1], type: m[2] || 'FS', lag: m[4] ? (m[3] === '-' ? -1 : 1) * +m[4] : 0 };
    });
  }
  function people(text) { return String(text || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { var m = /^(.*?)(?:\s+(\d+)%)?$/.exec(x); return { name: m[1], part: m[2] ? +m[2] : 100 }; }); }
  function linkText(L) { return L.map(function (l) { return l.from + (l.type === 'FS' && !l.lag ? '' : ' ' + l.type) + (l.lag ? (l.lag > 0 ? '+' : '-') + Math.abs(l.lag) : ''); }).join(', '); }
  function peopleText(W) { return W.map(function (w) { return w.name + (w.part === 100 ? '' : ' ' + w.part + '%'); }).join(', '); }
  function days(x) { if (String(x).trim() === '' || !isFinite(+x) || +x < 0 || +x > 400 || +x !== Math.round(+x)) throw Error('Days must be a whole number from 0 to 400.'); return +x; }
  function parse(text) {
    var P = { start: '2027-03-01', off: [], people: {}, deadline: null, tasks: [] };
    String(text).split('\n').forEach(function (l) {
      l = l.trim(); if (!l || l[0] === '#') return; var m;
      if ((m = /^start (\S+)$/.exec(l))) { ms(m[1]); P.start = m[1]; return; }
      if ((m = /^deadline (\S+)$/.exec(l))) { ms(m[1]); P.deadline = m[1]; return; }
      if ((m = /^off (.+)$/.exec(l))) { m[1].split(',').forEach(function (d) { d = d.trim(); ms(d); P.off.push(d); }); return; }
      if ((m = /^person (\S+)(?: (\d+))?(?: \| (\d+))?$/.exec(l))) { P.people[m[1]] = { has: m[2] === undefined ? 100 : +m[2], rate: +(m[3] || 0) }; return; }
      var c = l.split('|').map(function (x) { return x.trim(); }); if (c.length < 3) throw Error('plan text: ' + l);
      P.tasks.push({ id: c[0], name: c[1], days: days(c[2]), links: links(c[3]), who: people(c[4]), cost: +(c[5] || 0), min: null, done: 0 });
    });
    return P;
  }
  function find(P, id) { var t = P.tasks.find(function (x) { return x.id === id; }); if (!t) throw Error('There is no task ' + id + '.'); return t; }
  /* the calendar: working day n <-> date */
  function calendar(P) {
    var list = [], off = {}, t = ms(P.start); P.off.forEach(function (d) { off[d] = 1; });
    function fill(n) { while (list.length <= n) { var w = new Date(t).getUTCDay(), d = iso(t); if (w && w !== 6 && !off[d]) list.push(d); t += DAY; } }
    return { date: function (n) { if (n < 0) return iso(ms(P.start) + Math.round(n) * DAY); fill(n); return list[n]; }, day: function (d) { ms(d); var i = 0; fill(0); while (list[i] < d) fill(++i); return i; } };
  }
  function order(P) {
    var seen = {}, out = [], at = {};
    P.tasks.forEach(function (t) { if (at[t.id]) throw Error('Two tasks are called ' + t.id + '.'); at[t.id] = t; });
    function go(t, path) { if (seen[t.id] === 2) return; if (seen[t.id] === 1) throw Error('These tasks wait for each other in a circle: ' + path.concat(t.id).join(' > ') + '.'); seen[t.id] = 1; t.links.forEach(function (l) { if (!at[l.from]) throw Error(t.id + ' waits for ' + l.from + ', but there is no such task.'); go(at[l.from], path.concat(t.id)); }); seen[t.id] = 2; out.push(t); }
    P.tasks.forEach(function (t) { go(t, []); }); return out;
  }
  /* o.days: other durations by id (for simulations), o.fast: only the end, o.push: { id: earliest start } */
  function solve(P, o) {
    o = o || {}; var O = o.order || order(P), T = {}, end = 0, cal = o.fast ? null : calendar(P), D = o.days || {}, push = o.push || {};
    O.forEach(function (t) {
      var d = D[t.id] === undefined ? t.days : D[t.id], es = Math.max(0, push[t.id] || 0); if (t.min && cal) es = Math.max(es, cal.day(t.min));
      t.links.forEach(function (l) { var p = T[l.from], x = l.type === 'FS' ? p.ef : l.type === 'SS' ? p.es : l.type === 'FF' ? p.ef - d : p.es - d; es = Math.max(es, x + l.lag); });
      T[t.id] = { id: t.id, d: d, es: es, ef: es + d }; end = Math.max(end, es + d);
    });
    if (o.fast) return end;
    O.forEach(function (t) { T[t.id].lf = end; T[t.id].ff = end - T[t.id].ef; });
    O.slice().reverse().forEach(function (t) {
      var a = T[t.id]; a.ls = a.lf - a.d;
      t.links.forEach(function (l) {
        var p = T[l.from], late = l.type === 'FS' ? a.ls - l.lag : l.type === 'SS' ? a.ls - l.lag + p.d : l.type === 'FF' ? a.lf - l.lag : a.lf - l.lag + p.d, gap = l.type === 'FS' ? a.es - p.ef : l.type === 'SS' ? a.es - p.es : l.type === 'FF' ? a.ef - p.ef : a.ef - p.es;
        p.lf = Math.min(p.lf, late); p.ff = Math.min(p.ff, gap - l.lag);
      });
    });
    O.forEach(function (t) { var a = T[t.id]; a.tf = a.lf - a.ef; a.ls = a.lf - a.d; a.critical = a.tf <= 0; a.start = cal.date(a.es); a.finish = a.d ? cal.date(a.ef - 1) : cal.date(Math.max(0, a.ef - 1)); });
    var R = { t: T, end: end, cal: cal, finish: end ? cal.date(end - 1) : P.start, critical: P.tasks.filter(function (t) { return T[t.id].critical; }).map(function (t) { return t.id; }) };
    R.load = load(P, R); R.cost = P.tasks.reduce(function (a, t) { return a + t.cost + t.who.reduce(function (b, w) { return b + t.days * w.part / 100 * ((P.people[w.name] || {}).rate || 0); }, 0); }, 0);
    if (P.deadline) { R.late = R.finish > P.deadline; R.spare = R.late ? -(end - cal.day(P.deadline) - 1) : cal.day(P.deadline) + (cal.date(cal.day(P.deadline)) === P.deadline ? 1 : 0) - end; }
    return R;
  }
  function load(P, R) {
    var W = {}; P.tasks.forEach(function (t) { t.who.forEach(function (w) { var a = W[w.name] = W[w.name] || { name: w.name, has: P.people[w.name] ? P.people[w.name].has : 100, days: [], over: [] }; for (var i = R.t[t.id].es; i < R.t[t.id].ef; i++) a.days[i] = (a.days[i] || 0) + w.part; }); });
    Object.keys(W).forEach(function (k) { var a = W[k]; for (var i = 0; i < R.end; i++) { a.days[i] = a.days[i] || 0; if (a.days[i] > a.has) a.over.push(i); } }); return W;
  }
  /* levelling: tasks are placed one by one, the most urgent first, and wait until their people are free */
  function level(P) {
    var R = solve(P), O = order(P), used = {}, T = {}, left = O.slice(), push = {};
    while (left.length) {
      var ready = left.filter(function (t) { return t.links.every(function (l) { return T[l.from]; }); }).sort(function (a, b) { return R.t[a.id].ls - R.t[b.id].ls || R.t[a.id].tf - R.t[b.id].tf || P.tasks.indexOf(a) - P.tasks.indexOf(b); }), t = ready[0], es = t.min ? R.cal.day(t.min) : 0;
      t.links.forEach(function (l) { var p = T[l.from], x = l.type === 'FS' ? p.ef : l.type === 'SS' ? p.es : l.type === 'FF' ? p.ef - t.days : p.es - t.days; es = Math.max(es, x + l.lag); });
      t.who.forEach(function (w) { if (w.part > (P.people[w.name] ? P.people[w.name].has : 100)) throw Error(w.name + ' doesn\'t have ' + w.part + '% of a day for ' + t.id + '.'); });
      var free = function (s) { return t.who.every(function (w) { var has = P.people[w.name] ? P.people[w.name].has : 100, u = used[w.name] || []; for (var i = s; i < s + t.days; i++) if ((u[i] || 0) + w.part > has) return false; return true; }); };
      while (!free(es)) es++;
      t.who.forEach(function (w) { var u = used[w.name] = used[w.name] || []; for (var i = es; i < es + t.days; i++) u[i] = (u[i] || 0) + w.part; });
      T[t.id] = { es: es, ef: es + t.days }; push[t.id] = es; left.splice(left.indexOf(t), 1);
    }
    return push;
  }
  /* a random generator with a seed, so that everybody sees the same thousand projects */
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function tri(r, a, m, b) { if (b <= a) return a; var u = r(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); }
  /* ranges: { id: [best, likely, worst] } */
  function simulate(P, ranges, n, seed) {
    var O = order(P), r = rng(seed || 7), ends = [], hit = {}; n = n || 5000; P.tasks.forEach(function (t) { hit[t.id] = 0; });
    for (var i = 0; i < n; i++) { var D = {}; P.tasks.forEach(function (t) { var g = ranges[t.id]; D[t.id] = g ? tri(r, g[0], g[1], g[2]) : t.days; }); ends.push(solve(P, { days: D, fast: true, order: O })); if (i < 1000) critical(O, D, hit); }
    ends.sort(function (a, b) { return a - b; });
    return { ends: ends, p: function (q) { return ends[Math.min(n - 1, Math.max(0, Math.ceil(q * n) - 1))]; }, by: function (d) { var k = 0; while (k < n && ends[k] <= d + 1e-9) k++; return k / n; }, mean: ends.reduce(function (a, b) { return a + b; }, 0) / n, critical: hit, runs: Math.min(n, 1000) };
  }
  // how often each task lies on the longest path (only for plans with plain FS links)
  function critical(O, D, hit) { var E = {}, by = {}, last = null; O.forEach(function (t) { var s = 0, b = null; t.links.forEach(function (l) { var x = E[l.from] + l.lag; if (b === null || x > s) { s = x; b = l.from; } }); E[t.id] = s + D[t.id]; by[t.id] = b; if (last === null || E[t.id] > E[last]) last = t.id; }); while (last) { hit[last]++; last = by[last]; } }
  /* how many weeks until n items are finished, drawing past weeks at random */
  function weeks(past, items, n, seed) { if (!past.some(function (x) { return x > 0; })) throw Error('No past week finished anything.'); var r = rng(seed || 11), out = []; for (var i = 0; i < (n || 5000); i++) { var left = items, w = 0; while (left > 0 && w < 1000) { left -= past[Math.floor(r() * past.length)]; w++; } out.push(w); } out.sort(function (a, b) { return a - b; }); return out; }
  var api = { parse: parse, solve: solve, order: order, find: find, links: links, people: people, linkText: linkText, peopleText: peopleText, days: days, calendar: calendar, level: level, simulate: simulate, weeks: weeks, rng: rng, tri: tri, ms: ms, iso: iso };
  root.PLAN = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
