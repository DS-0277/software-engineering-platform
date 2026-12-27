/*
 * cases.js: three small data sets from other places, for the lessons in which the learner explores something unfamiliar (Chapter 12 and the capstones).
 *
 *   CASES.bikes()     one row per ride: ride, date, weekday, hour, station, rider, minutes, temp
 *   CASES.library()   one row per loan: loan, date, month, branch, genre, reader, days
 *   CASES.cafe()      one row per receipt: receipt, date, month, hour, drink, cup, amount
 *   What is hidden:   bikes: members ride to work at 8 and 17, guests at weekends in the sun; Old Bridge has rides of 0 or 1 minute (a dock that gives the bike back at once).
 *                     library: children borrow twice as much in July and August; the branch Hillside keeps every loan at exactly 21 days since April (nobody books returns any more); 'travel' is borrowed before the holidays.
 *                     cafe: own cups jump from 1 March 2026, when they became 40 cents cheaper; in the hour from 14 to 15 nothing at all is sold in May (the till was switched off); the average falls because of the cups, not because fewer drinks are bought.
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
  root.CASES = { bikes: bikes, library: library, cafe: cafe };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.CASES;
})(typeof window !== 'undefined' ? window : globalThis);
