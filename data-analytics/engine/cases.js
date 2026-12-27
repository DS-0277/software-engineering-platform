/*
 * cases.js: three small data sets from other places, for the lessons in which the learner explores something unfamiliar (Chapter 12 and the capstones).
 *
 *   CASES.bikes()     one row per ride: ride, date, weekday, hour, station, rider, minutes, temp
 *   CASES.library()   one row per loan: loan, date, month, branch, genre, reader, days
 *   CASES.cafe()      one row per receipt: receipt, date, month, hour, drink, cup, amount
 *   CASES.events()    one row per event of the website in one week; CASES.warning()   one row per subscriber, with signs that somebody is about to leave
 *   CASES.sql('events', CASES.events())   the same rows as SQL that creates the table (for spec.setup of the SQL desk)
 *   What is hidden:   bikes: members ride to work at 8 and 17, guests at weekends in the sun; Old Bridge has rides of 0 or 1 minute (a dock that gives the bike back at once).
 *                     library: children borrow twice as much in July and August; the branch Hillside keeps every loan at exactly 21 days since April (nobody books returns any more); 'travel' is borrowed before the holidays.
 *                     cafe: own cups jump from 1 March 2026, when they became 40 cents cheaper; in the hour from 14 to 15 nothing at all is sold in May (the till was switched off); the average falls in March because of the cups, not because fewer drinks are bought.
 */
(function (root) {
  'use strict';
  var F = root.FERN || (typeof require !== 'undefined' ? require('./data.js') : null), MEMO = {};
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], iso = function (t) { return new Date(t).toISOString().slice(0, 10); };
  function once(k, f) { return function () { return MEMO[k] || (MEMO[k] = f()); }; }
  function pick(r, L, W) { var s = W.reduce(function (a, b) { return a + b; }, 0), x = r() * s, i = 0; while ((x -= W[i]) > 0 && i < L.length - 1) i++; return L[i]; }
  function bell(r) { return r() + r() + r() + r() + r() + r() - 3; }
  var bikes = once('bikes', function () {
    var r = F.rng(2024), L = [], n = 1, t0 = Date.parse('2026-05-04T00:00:00Z');
    for (var d = 0; d < 42; d++) {
      var t = t0 + d * 864e5, w = new Date(t).getUTCDay(), we = w % 6 === 0, temp = Math.round((17 + 5 * Math.sin(d / 5) + bell(r) * 3) * 10) / 10, m = Math.round(we ? 9 + r() * 5 : 24 + r() * 7), g = Math.max(1, Math.round((we ? 22 : 7) * (0.3 + temp / 22) * (0.8 + r() * 0.4)));
      for (var i = 0; i < m + g; i++) {
        var mem = i < m, h = mem ? (we ? Math.round(13 + bell(r) * 4) : r() < 0.52 ? Math.round(8 + bell(r)) : r() < 0.86 ? Math.round(17 + bell(r) * 1.2) : Math.round(12.5 + bell(r) * 3)) : Math.round(14 + bell(r) * 3), st = pick(r, ['Harbour', 'Market', 'Old Bridge', 'Park', 'Station'], mem ? [4, 4, 3, 1, 7] : [5, 3, 3, 6, 2]), min = Math.max(3, Math.round((mem ? 12 : 34) * Math.exp(bell(r) * (mem ? 0.45 : 0.6))));
        if (st === 'Old Bridge' && r() < 0.3) min = r() < 0.6 ? 0 : 1;
        L.push({ ride: n++, date: iso(t), weekday: WD[w], hour: Math.max(5, Math.min(22, h)), station: st, rider: mem ? 'member' : 'guest', minutes: min, temp: temp });
      }
    }
    return L;
  });
  var library = once('library', function () {
    var r = F.rng(77), L = [], n = 5001, B = ['Centre', 'Hillside', 'Riverside'], G = ['novel', 'crime', 'children', 'travel', 'garden', 'history'], M = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (var m = 0; m < 12; m++) {
      var y = m < 6 ? 2025 : 2026, mo = (m + 6) % 12, k = 95 + Math.round(r() * 12) + (mo === 6 || mo === 7 ? 34 : 0) + (mo === 5 ? 10 : 0);
      for (var i = 0; i < k; i++) {
        var b = pick(r, B, [5, 3, 3]), g = pick(r, G, [6, 5, mo === 6 || mo === 7 ? 12 : 5, mo === 5 || mo === 6 ? 6 : 2, mo >= 2 && mo <= 5 ? 4 : 2, 2]), day = 1 + Math.floor(r() * M[mo]), days = Math.max(1, Math.round(15 + bell(r) * 9)), hill = b === 'Hillside' && y === 2026 && mo >= 3;
        L.push({ loan: n++, date: y + '-' + ('0' + (mo + 1)).slice(-2) + '-' + ('0' + day).slice(-2), month: y + '-' + ('0' + (mo + 1)).slice(-2) + '-01', branch: b, genre: g, reader: g === 'children' ? 'child' : pick(r, ['adult', 'senior', 'student'], [5, 4, 2]), days: hill ? 21 : days });
      }
    }
    return L.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  });
  var cafe = once('cafe', function () {
    var r = F.rng(911), L = [], n = 1, P = { espresso: 2.4, cappuccino: 3.6, latte: 3.9, tea: 2.8, 'iced coffee': 4.2 }, t0 = Date.parse('2026-01-01T00:00:00Z'), end = Date.parse('2026-06-30T00:00:00Z');
    for (var t = t0; t <= end; t += 864e5) {
      var D = new Date(t), mo = D.getUTCMonth(), w = D.getUTCDay(); if (w === 0) continue; var k = Math.round((w === 6 ? 13 : 9) + r() * 4);
      for (var i = 0; i < k; i++) {
        var h = pick(r, [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], [9, 8, 6, 5, 7, 6, 5, 6, 5, 3]); if (mo === 4 && h === 14) continue;
        var dr = pick(r, Object.keys(P), [4, 7, 5, mo < 3 ? 5 : 2, mo > 3 ? 7 : 1]), own = r() < (mo < 2 ? 0.09 : 0.38), here = r() < 0.4, cup = here ? 'china' : own ? 'own' : 'paper';
        L.push({ receipt: n++, date: iso(t), month: iso(t).slice(0, 7) + '-01', hour: h, drink: dr, cup: cup, amount: Math.round((P[dr] - (cup === 'own' && mo >= 2 ? 0.4 : 0)) * 100) / 100 });
      }
    }
    return L;
  });
  // one row per event of the website of Fern & Field, 8 to 14 June 2026: event_id, visitor, at, event, page, device. A visit ends after 30 minutes of silence; on phones, many give up at the address form.
  var events = once('events', function () {
    var r = F.rng(615), L = [], WE = [9, 9, 10, 10, 11, 14, 14], PG = ['Monstera', 'Lavender', 'Glazed pot', 'Snake plant', 'Geranium', 'Plant food', 'Clay pot, large', 'Tomato plant'];
    for (var v = 1; v <= 420; v++) {
      var phone = r() < 0.62, visits = r() < 0.27 ? 2 : r() < 0.1 ? 3 : 1, basket = false;
      for (var i = 0; i < visits; i++) {
        var d = [0, 1, 2, 3, 4, 5, 6].map(function (x) { return x; })[pickAt(r, WE)], t = Date.parse('2026-06-08T00:00:00Z') + d * 864e5 + (7 + Math.floor(r() * 15)) * 36e5 + Math.floor(r() * 3600) * 1e3, add = function (e, p, gap) { t += Math.round(gap * 60) * 1e3; L.push({ v: 'v' + (1000 + v), t: t, e: e, p: p, d: phone ? 'phone' : 'computer' }); };
        add('view', 'home', 0); if (r() < 0.24 && !basket) continue; var n = 1 + Math.floor(r() * 4), pr; for (var k = 0; k < n; k++) { pr = pick(r, PG, [6, 5, 4, 4, 3, 3, 2, 2]); add('view', pr, 0.4 + r() * 4); } if (r() < 0.12) { t += (40 + r() * 200) * 6e4; add('view', 'home', 0); add('view', pr, 0.5 + r() * 3); }
        if (r() < (basket ? 0.8 : 0.34)) { basket = true; add('basket', pr, 0.3 + r() * 2); if (r() < 0.62) { add('checkout', 'address', 0.5 + r() * 2); if (r() < (phone ? 0.38 : 0.74)) { add('purchase', 'thanks', 1 + r() * 4); basket = false; break; } } }
      }
    }
    L.sort(function (a, b) { return a.t - b.t || (a.v < b.v ? -1 : 1); }); return L.map(function (x, i) { return { event_id: i + 1, visitor: x.v, at: new Date(x.t).toISOString().slice(0, 19).replace('T', ' '), event: x.e, page: x.p, device: x.d }; });
  });
  function pickAt(r, W) { return pick(r, W.map(function (_, i) { return i; }), W); }
  // 240 subscribers on 1 June 2026: days since the last visit to their account, boxes put on hold in the last half year, months as a subscriber, and whether they left in June
  var warning = once('warning', function () {
    var r = F.rng(4040), L = []; for (var i = 0; i < 240; i++) { var bad = r() < 0.14, days = Math.max(0, Math.round(bad ? 38 + bell(r) * 18 : 15 + bell(r) * 14)), hold = pick(r, [0, 1, 2, 3], bad ? [4, 4, 3, 2] : [14, 5, 1, 0.3]); L.push({ subscriber: 'S' + (201 + i), days_silent: days, on_hold: hold, months: 1 + Math.floor(r() * 24), left: bad ? 'yes' : 'no' }); } return L;
  });
  function sql(name, rows) { var c = Object.keys(rows[0]), q = function (v) { return typeof v === 'number' ? v : "'" + String(v).replace(/'/g, "''") + "'"; }, o = ['CREATE TABLE ' + name + ' (' + c.map(function (k) { return k + (typeof rows[0][k] === 'number' ? ' INTEGER' : ' TEXT'); }).join(', ') + ');']; for (var i = 0; i < rows.length; i += 400) o.push('INSERT INTO ' + name + ' VALUES ' + rows.slice(i, i + 400).map(function (r) { return '(' + c.map(function (k) { return q(r[k]); }).join(',') + ')'; }).join(',') + ';'); return o.join('\n'); }
  root.CASES = { bikes: bikes, library: library, cafe: cafe, events: events, warning: warning, sql: sql };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.CASES;
})(typeof window !== 'undefined' ? window : globalThis);
