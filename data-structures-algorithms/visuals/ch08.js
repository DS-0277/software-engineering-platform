/* Chapter 8: Searching */
(function () {
  var N = [4, 12, 25, 31, 48, 52, 70, 88], X = function (i) { return (i - 3.5) * 1.2; }, COL = ['persimmon', 'teal', 'mustard', 'rose', 'lake', 'moss', 'plum', 'clay'];
  function shut(a, b) { var o = {}; for (var i = a; i <= b; i++) { o['p' + i] = { vis: 0.25, y: 0.6 }; } return o; }
  function look(i, o) { var r = {}; r['p' + i] = Object.assign({ z: 0.9, y: 0.5, s: 0.85, hop: 0.5 }, o); r.ring = { x: X(i), vis: 1 }; r.bot = { x: X(i) + (i > 6 ? -1 : 1), z: 2.2, arm: [0, 1.4] }; return r; }
  function back(i) { var r = {}; r['p' + i] = { z: -0.3, y: 0.6, s: 0.6 }; return r; }
  var lohi = function (l, h) { return { lo: { x: X(l) - 0.35 }, hi: { x: X(h) + 0.35 } }; };
  KT3D.lab('long-shelf-3d', { set: 'depot', view: { dist: 15 }, actors: TOWN.all(TOWN.wall('c', 8, { dx: 1.2, z: -0.4, y: 0.5, s: 1.1 }), TOWN.row('p', N, { dx: 1.2, z: -0.3, y: 0.6, s: 0.6, tint: function (v, i) { return COL[i]; } }), { ring: ['t_hoop', { x: X(0), z: 1, s: 0.75, tint: 'persimmon', vis: 0 }], bot: ['bot', { x: -5.4, z: 2.4, s: 0.85 }], n: ['t_card', { x: 0.8, z: 3, tint: 'plum', tag: 'looking for 70', tone: 'plum' }], lo: ['t_flag', { x: X(0) - 0.35, z: 1.6, s: 0.8, tint: 'teal', tag: 'lo', tone: 'teal', vis: 0 }], hi: ['t_flag', { x: X(7) + 0.35, z: 1.6, s: 0.8, tint: 'rose', tag: 'hi', tone: 'red', vis: 0 }] }), scenes: [
    { tab: 'By halves', code: py`
while lo <= hi:
    mid = (lo + hi) // 2
    if numbers[mid] == target:
        return mid
    if numbers[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
`, set: { lo: { vis: 1 }, hi: { vis: 1 } }, start: ['A sorted shelf', 'The target can be anywhere between lo and hi.'], steps: [
      { t: 'Open the middle', p: 'mid = (0 + 7) // 2 = <b>3</b>. There lies 31.', line: [2, 3], do: look(3) }, { t: '31 is too small', p: 'So 4, 12 and 25 are too small as well. Four places are gone with <b>one</b> look.', line: [5, 6], do: TOWN.all(back(3), shut(0, 3), lohi(4, 7)) },
      { t: 'The middle of the rest', p: 'mid = (4 + 7) // 2 = <b>5</b>. There lies 52.', line: [2, 3], do: look(5) }, { t: '52 is too small', p: 'Two places are left.', line: [5, 6], do: TOWN.all(back(5), shut(4, 5), lohi(6, 7)) },
      { t: 'Found', p: 'mid = 6, and there is 70. <b>Three looks</b> for eight parcels. For a million it would be twenty.', line: [2, 3, 4], do: TOWN.all(look(6), { n: { tag: 'found in 3 looks', tint: 'teal', tone: 'teal' } }), out: '6' }] },
    { tab: 'One by one', code: py`
for i, x in enumerate(numbers):
    if x == target:
        return i
`, steps: [0, 1, 2, 3, 4, 5, 6].map(function (i) { return { t: i === 6 ? 'Found, after 7 looks' : N[i] + ' is not it', p: i === 6 ? 'With a million parcels it could be a million looks.' : 'Next parcel.', line: i === 6 ? [2, 3] : [1, 2], do: TOWN.all(i ? back(i - 1) : {}, look(i), { n: { tag: 'looks: ' + (i + 1) } }) }; }) },
    { tab: 'Not sorted', code: py`
numbers = [48, 12, 70, 31, 4, 88, 25, 52]
binary_search(numbers, 70)
`, set: [48, 12, 70, 31, 4, 88, 25, 52].reduce(function (o, v, i) { o['p' + i] = { tag: String(v) }; return o; }, { lo: { vis: 1 }, hi: { vis: 1 } }), steps: [{ t: 'The middle is 31', p: 'Too small, says the program, and it throws away the left half.', line: [2], do: TOWN.all(look(3), shut(0, 2), lohi(4, 7)) }, { t: '70 was on the left', p: 'It was in box 2, and nobody looks there any more.', line: [2], do: TOWN.all(back(3), { p2: { vis: 1, tint: 'red', idle: 'shake' }, bot: { arm: [0, 0] } }), out: '-1', pop: ['red', 'A wrong answer, without an error', 'Binary search trusts the order. Sort first, or use linear search.', 0, 'Back to the sorted shelf'] }] }] });

  function run(yes, hiStart) { return function (T, v) { var a = v.a, lo = 0, hi = a.length; function V(m) { return [{ arr: a, at: { lo: lo, hi: hi }, look: m === undefined ? [] : [m], ok: a.map(function (x, i) { return i >= hi ? i : -1; }), dim: a.map(function (x, i) { return i < lo ? i : -1; }) }]; }
    T.at(2, 'Nothing is known yet. The border can be anywhere, even after the end.', V()); while (lo < hi) { var m = lo + hi >> 1; T.count('looks'); T.at([3, 4], 'Look at position ' + m + ': ' + a[m] + '.', V(m)); if (yes(a[m], v.x)) { hi = m; T.at([5, 6], a[m] + ': <b>yes</b>. So everything to the right is yes too. The border is here or further left.', V()); } else { lo = m + 1; T.at([7, 8], a[m] + ': <b>no</b>. So everything up to here is no. The border is further right.', V()); } }
    T.at(9, 'lo and hi meet at <b>' + lo + '</b>. ' + (lo === a.length ? 'That is after the end: no item says yes.' : 'The first yes is ' + a[lo] + '.'), V(), { good: 1 }); T.done(lo); }; }
  function src(name, op) { return 'def ' + name + '(numbers, x):\n    lo, hi = 0, len(numbers)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if numbers[mid] ' + op + ' x:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo'; }
  var BI = [['a', 'Sorted numbers', '2 4 7 7 7 9 12 15', { sorted: 1 }], ['x', 'x', 7]];
  ALGO.player('boundary-finder', { inputs: BI, presets: [['x is missing', { x: 8 }], ['Bigger than all', { x: 99 }], ['All the same', { a: '5 5 5 5 5 5', x: 5 }]], tabs: [{ tab: 'First ≥ x', code: src('first_at_least', '>='), call: 'first_at_least({a}, {x})', run: run(function (a, x) { return a >= x; }) }, { tab: 'First > x', code: src('first_above', '>'), call: 'first_above({a}, {x})', run: run(function (a, x) { return a > x; }) }] });

  ALGO.player('which-half', { inputs: [['a', 'Rotated numbers', '15 18 20 2 5 7 9 12', { distinct: 1, noshuffle: 1 }], ['t', 'Look for', 7]], presets: [['On the left side', { t: 18 }], ['Not there', { t: 10 }], ['Not rotated', { a: '1 3 5 7 9', t: 9 }]], tabs: [{ tab: 'Search', code: py`
def search_rotated(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[lo] <= a[mid]:
            if a[lo] <= target < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if a[mid] < target <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
`, call: 'search_rotated({a}, {t})', run: function (T, v) { var a = v.a, t = v.t, lo = 0, hi = a.length - 1; if (a.filter(function (x, i) { return a[(i + 1) % a.length] < x; }).length > 1) throw 'That is not a rotated sorted list. Cut a sorted list once and swap the parts, such as 6 7 9 1 2 4.';
      function R(l, h) { var r = []; for (var i = l; i <= h; i++) r.push(i); return r; } function V(m, ok) { return [{ bars: a, at: { lo: lo, mid: m, hi: hi }, ok: ok || [], hot: [m], dim: a.map(function (_, i) { return i < lo || i > hi ? i : -1; }) }]; }
      while (lo <= hi) { var m = lo + hi >> 1; T.count('looks'); if (a[m] === t) { T.at([4, 5, 6], 'Position ' + m + ' holds ' + t + '. Found.', V(m), { good: 1 }); return T.done(m); }
        if (a[lo] <= a[m]) { var i1 = a[lo] <= t && t < a[m]; T.at([7, 8, i1 ? 9 : 11], 'The <b>left</b> half (green) is sorted: ' + a[lo] + ' to ' + a[m] + '. ' + t + (i1 ? ' fits in there, so go left.' : ' does not fit in there, so go right.'), V(m, R(lo, m))); if (i1) hi = m - 1; else lo = m + 1; }
        else { var i2 = a[m] < t && t <= a[hi]; T.at([12, 13, i2 ? 14 : 16], 'The <b>right</b> half (green) is sorted: ' + a[m] + ' to ' + a[hi] + '. ' + t + (i2 ? ' fits in there, so go right.' : ' does not fit in there, so go left.'), V(m, R(m, hi))); if (i2) lo = m + 1; else hi = m - 1; } }
      T.at(17, 'No place is left. ' + t + ' is not in the list.', [{ bars: a }]); T.done(-1); } },
    { tab: 'Find a peak', inputs: [['a', 'Any numbers', '1 3 8 6 2 7 5', { min: 0 }]], presets: [['Rising', { a: '1 2 3 4 5' }], ['Falling', { a: '5 4 3 2 1' }]], code: py`
def find_peak(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo
`, call: 'find_peak({a})', run: function (T, v) { var a = v.a, lo = 0, hi = a.length - 1; while (lo < hi) { var m = lo + hi >> 1, up = a[m] < a[m + 1]; T.count('looks'); T.at(up ? [4, 5, 6] : [4, 5, 8], a[m] + ' and its right neighbour ' + a[m + 1] + '. ' + (up ? 'Uphill to the right, so a peak must be there.' : 'Not uphill, so a peak is here or to the left.'), [{ bars: a, at: { lo: lo, mid: m, hi: hi }, hot: [m, m + 1], dim: a.map(function (_, i) { return i < lo || i > hi ? i : -1; }) }]); if (up) lo = m + 1; else hi = m; } T.at(9, a[lo] + ' at position ' + lo + ' is a peak. There may be others, but one was enough.', [{ bars: a, ok: [lo] }], { good: 1 }); T.done(lo); } }] });

  var W = [7, 2, 5, 10, 8, 3, 6, 4];
  function load(size) { var o = {}, t = 0, x = 0, free = size; W.forEach(function (w, i) { if (w > free) { t++; x = 0; free = size; } free -= w; var f = 0.5 + w * 0.045; o['w' + i] = { x: t > 3 ? 5.4 : -4.1 + (t % 2) * 5.2 + x, z: t < 2 ? 0.2 : 2.7, y: 0.75, s: f, hop: 0.6, wait: i * 0.07, vis: 1, tint: t > 2 ? 'red' : COL[t] }; x += f * 0.98; }); return [o, t + 1]; }
  function vanStep(size, lo, hi, line) { var l = load(size), ok = l[1] <= 3; return { t: 'Try size ' + size, p: 'Load in order, and start a new trip when a parcel does not fit. That makes <b>' + l[1] + ' trips</b>. ' + (ok ? 'It works, so ' + size + ' may be the answer, or something smaller.' : 'Too many. The van must be bigger than ' + size + '.'), line: line, do: TOWN.all(l[0], TOWN.each([0, 1, 2, 3].map(function (i) { return 'v' + i; }), function (_, i) { return { vis: i < l[1] ? 1 : 0, tint: i > 2 ? 'red' : 'cream', tag: 'trip ' + (i + 1) }; }), { card: { tag: ok ? size + ': yes' : size + ': no', tint: ok ? 'teal' : 'red', tone: ok ? 'teal' : 'red' }, range: { tag: 'answer from ' + lo + ' to ' + hi } }) }; }
  var A = TOWN.row('w', W, { dx: 1.05, z: 1.4, s: 0.6, tint: 'mustard' }); W.forEach(function (w, i) { A['w' + i][1].s = 0.5 + w * 0.045; A['w' + i][1].info = ['A parcel', 'Its number is its weight. The order may not be changed.']; });
  [0, 1, 2, 3].forEach(function (i) { A['v' + i] = ['t_plank', { x: -2.9 + (i % 2) * 5.2, z: i < 2 ? 0.2 : 2.7, y: 0.45, s: 1.1, sx: 1.1, sz: 1.9, tint: 'cream', tag: 'trip ' + (i + 1), tagY: -0.35, vis: 0, info: ['One trip', 'Everything on this board goes in one van.'] }]; });
  Object.assign(A, { card: ['t_card', { x: -0.3, z: -0.9, y: 1.6, tint: 'plum', tag: 'which size?', tone: 'plum' }], range: ['t_marker', { x: 5.3, z: 1.3, s: 0.8, tint: 'gold', tag: 'answer from 10 to 45', tone: 'gold' }] });
  var st = [], lo = 10, hi = 45, SZ = 0; while (lo < hi) { var m = lo + hi >> 1, okk = load(m)[1] <= 3, L = okk ? lo : m + 1, H = okk ? m : hi; st.push(vanStep(m, L, H, okk ? [2, 3, 4] : [2, 3, 5, 6])); lo = L; hi = H; } SZ = lo;
  var fin = vanStep(SZ, SZ, SZ, [7]); fin.t = 'The answer is ' + SZ; fin.p = 'The range has only one size left. ' + st.length + ' tries were enough for 36 possible sizes.'; fin.out = String(SZ); st.push(fin);
  KT3D.lab('right-van-3d', { set: 'depot', view: { dist: 12.8 }, actors: A, scenes: [{ tab: 'Halve the range', code: py`
while lo < hi:
    mid = (lo + hi) // 2
    if trips(parcels, mid) <= 3:
        hi = mid
    else:
        lo = mid + 1
print(lo)
`, start: ['Eight parcels, at most three trips', 'The biggest parcel weighs 10, all together weigh 45. So the answer lies between 10 and 45.'], steps: st }, { tab: 'Just guess', code: py`
size = sum(parcels) // 3
`, steps: [Object.assign(vanStep(15, 16, 45, [1]), { t: 'All weights divided by three', p: '45 / 3 = 15 sounds clever. But parcels cannot be cut, and the order is fixed. The parcels need more trips than that.', pop: ['red', 'Four trips, not three', 'An average is only a lower limit. Check a size before you trust it.', 0, 'Search the right size'] })] }] });

  KTLAB.sort('search-patterns', { bins: ['Linear search', 'Find a border', 'Which half is in order?', 'Search the answer'], items: [['How many log lines fall between 9:00 and 10:00? The log is sorted by time.', 1, 'Two borders, and the difference.'], ['Is "Ann" in an unsorted list that you see once?', 0, 'Nothing is sorted, so look at each one.'], ['The smallest internet speed with which the film never stops', 3, 'If one speed is enough, every higher one is too.'], ['The smallest number in a sorted list that was cut and swapped', 2, 'The part with the cut is the one that is not in order.'], ['The first commit in which the test fails', 1, 'Good, good, bad, bad. Git calls this bisect.'], ['The biggest distance at which 5 trees still fit on the street', 3, 'Guess a distance and plant the trees.'], ['One peak in a long line of hills', 2, 'Uphill there must be a peak.'], ['The longest name in a guest book', 0, 'Every name could be the longest.']] });
})();
