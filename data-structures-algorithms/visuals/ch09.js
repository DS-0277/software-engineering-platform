/* Chapter 9: Sorting */
(function () {
  var NUM = [['a', 'Numbers', '5 2 9 1 7 4', { min: 0, max: 99, len: 12 }]], PRE = [['Nearly sorted', { a: '1 2 4 3 5 6 8 7' }], ['Backwards', { a: '8 7 6 5 4 3 2 1' }], ['Sorted', { a: '1 2 3 4 5 6 7 8' }]];
  function upto(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  ALGO.player('sort-player', { inputs: NUM, presets: PRE, tabs: [
    { tab: 'Insertion', code: py`
def insertion_sort(a):
    for i in range(1, len(a)):
        x = a[i]
        j = i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a
`, call: 'insertion_sort({a})', run: function (T, v) { var a = v.a.slice(), n = a.length; T.count('comparisons', 0); T.count('moves', 0); T.at(2, 'The first number alone is already sorted (green).', [{ bars: a, ok: [0] }]);
      for (var i = 1; i < n; i++) { var x = a[i], j = i - 1; T.at([3, 4], 'Take ' + x + ' into the hand.', [{ bars: a, hot: [i], ok: upto(0, i - 1) }, { vars: { x: x } }]); while (j >= 0) { T.count('comparisons'); if (a[j] <= x) { T.at(5, a[j] + ' is not bigger than ' + x + '. Stop here.', [{ bars: a, look: [j], ok: upto(0, i).filter(function (k) { return k !== j; }) }, { vars: { x: x } }]); break; } a[j + 1] = a[j]; T.count('moves'); T.at([5, 6, 7], a[j] + ' is bigger, so it moves one place on.', [{ bars: a, look: [j + 1], hot: [j], ok: upto(0, i) }, { vars: { x: x } }]); j--; } a[j + 1] = x; T.at(8, x + ' goes to position ' + (j + 1) + '. The green part is sorted.', [{ bars: a, hot: [j + 1], ok: upto(0, i) }]); }
      T.at(9, 'Sorted.', [{ bars: a, ok: upto(0, n - 1) }], { good: 1 }); T.done(a); } },
    { tab: 'Selection', code: py`
def selection_sort(a):
    for i in range(len(a)):
        smallest = i
        for j in range(i + 1, len(a)):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a
`, call: 'selection_sort({a})', run: function (T, v) { var a = v.a.slice(), n = a.length; T.count('comparisons', 0); T.count('moves', 0); for (var i = 0; i < n; i++) { var m = i; T.at(3, 'Search the smallest from position ' + i + ' on.', [{ bars: a, ok: upto(0, i - 1), hot: [i], at: { smallest: m } }]); for (var j = i + 1; j < n; j++) { T.count('comparisons'); var s = a[j] < a[m]; if (s) m = j; T.at(s ? [4, 5, 6] : [4, 5], a[j] + (s ? ' is the smallest so far.' : ' is not smaller than ' + a[m] + '.'), [{ bars: a, ok: upto(0, i - 1), look: [j], hot: [m], at: { smallest: m } }]); } var t = a[i]; a[i] = a[m]; a[m] = t; if (m !== i) T.count('moves', 2); T.at(7, a[i] + ' goes to position ' + i + ' and stays there.', [{ bars: a, ok: upto(0, i) }]); } T.at(8, 'Sorted. Look at the comparisons: they are the same for every order.', [{ bars: a, ok: upto(0, n - 1) }], { good: 1 }); T.done(a); } },
    { tab: 'Bubble', code: py`
def bubble_sort(a):
    end = len(a) - 1
    swapped = True
    while swapped:
        swapped = False
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        end -= 1
    return a
`, call: 'bubble_sort({a})', run: function (T, v) { var a = v.a.slice(), n = a.length, end = n - 1, sw = true; T.count('comparisons', 0); T.count('moves', 0); while (sw) { sw = false; T.at([4, 5], 'A new round from the left.', [{ bars: a, ok: upto(end + 1, n - 1) }]); for (var i = 0; i < end; i++) { T.count('comparisons'); var g = a[i] > a[i + 1], t = a[i]; if (g) { a[i] = a[i + 1]; a[i + 1] = t; sw = true; T.count('moves', 2); } T.at(g ? [7, 8, 9] : 7, g ? a[i + 1] + ' is bigger than ' + a[i] + ', so they swap.' : a[i] + ' and ' + a[i + 1] + ' are in order.', [{ bars: a, hot: g ? [i, i + 1] : [], look: g ? [] : [i, i + 1], ok: upto(end + 1, n - 1) }]); } end--; } T.at(11, 'A round without a swap: sorted.', [{ bars: a, ok: upto(0, n - 1) }], { good: 1 }); T.done(a); } }] });

  /* two belts */
  var L = [3, 27, 38, 43], R = [9, 10, 82], order = [], pos = { l: 0, r: 0 }; while (pos.l < 4 || pos.r < 3) order.push(pos.r >= 3 || pos.l < 4 && L[pos.l] <= R[pos.r] ? ['l', pos.l++] : ['r', pos.r++]);
  var bx = function (i) { return -0.9 - i * 1.15; }, rx = function (i) { return 0.9 + i * 1.15; }, ox = function (k) { return -3.6 + k * 1.2; }, S = [], li = 0, ri = 0;
  var MB = { bl: ['t_plank', { x: -2.7, z: 0.2, y: 0.35, s: 1, sx: 5.2, sz: 1.1, tint: 'teal', tag: '' }], br: ['t_plank', { x: 2.1, z: 0.2, y: 0.35, s: 1, sx: 4, sz: 1.1, tint: 'rose' }], bo: ['t_plank', { x: 0, z: 2.6, y: 0.2, s: 1, sx: 9.4, sz: 1.1, tint: 'mustard' }], bot: ['bot', { x: 5.4, z: 1.2, s: 0.8 }], card: ['t_card', { x: 0, z: -0.9, y: 1.7, tint: 'plum', tag: 'compare the two fronts', tone: 'plum' }] };
  L.forEach(function (v, i) { MB['l' + i] = ['t_parcel', { x: bx(i), z: 0.2, y: 0.5, s: 0.85, tint: 'teal', tag: String(v) }]; }); R.forEach(function (v, i) { MB['r' + i] = ['t_parcel', { x: rx(i), z: 0.2, y: 0.5, s: 0.85, tint: 'rose', tag: String(v) }]; });
  order.forEach(function (o, k) { var d = {}, left = o[0] === 'l', a = L[li], b = R[ri], v = left ? a : b; d[o[0] + o[1]] = { x: ox(k), z: 2.6, y: 0.35, hop: 0.7 }; if (left) { li++; for (var i = li; i < 4; i++) d['l' + i] = { x: bx(i - li), wait: 0.4 }; } else { ri++; for (i = ri; i < 3; i++) d['r' + i] = { x: rx(i - ri), wait: 0.4 }; } d.bot = { arm: left ? [1.4, 0] : [0, 1.4] }; d.card = { tag: b === undefined ? 'only left is still there' : a === undefined ? 'only right is still there' : a + (left ? ' ≤ ' : ' > ') + b };
    S.push({ t: v + ' goes first', p: b === undefined || a === undefined ? 'The other belt is empty, so the rest just follows.' : 'The fronts are ' + a + ' and ' + b + '. The smaller one is <b>' + v + '</b>.', line: b === undefined || a === undefined ? [8] : left ? [2, 3, 4] : [2, 5, 6, 7], do: d }); });
  S[S.length - 1].p = 'All seven are sorted. Each parcel moved once: <b>O(n)</b>.'; S[S.length - 1].out = '[3, 9, 10, 27, 38, 43, 82]';
  KT3D.lab('merging-belts-3d', { set: 'depot', view: { dist: 13.5 }, actors: MB, scenes: [{ tab: 'Merge', code: py`
while i < len(left) and j < len(right):
    if left[i] <= right[j]:
        result.append(left[i])
        i += 1
    else:
        result.append(right[j])
        j += 1
return result + left[i:] + right[j:]
`, start: ['Two sorted belts', 'The smallest parcel of each belt is at the front, in the middle of the picture.'], steps: S }, { tab: 'A belt is not sorted', code: py`
merge([43, 3, 27, 38], [9, 10, 82])
`, set: { l0: { tag: '43' }, l1: { tag: '3' }, l2: { tag: '27' }, l3: { tag: '38' } }, steps: [{ t: '9 and 10 go first', p: 'They are smaller than the front parcel 43.', line: [1], do: { r0: { x: ox(0), z: 2.6, y: 0.35, hop: 0.7 }, r1: { x: ox(1), z: 2.6, y: 0.35, hop: 0.7, wait: 0.3 }, r2: { x: rx(0), wait: 0.5 }, card: { tag: '43 > 9, 43 > 10' } } }, { t: 'Then 43, and then 3', p: 'The 3 was hidden behind the 43. Merging looks only at the fronts.', line: [1], do: { l0: { x: ox(2), z: 2.6, y: 0.35, hop: 0.7 }, l1: { x: ox(3), z: 2.6, y: 0.35, hop: 0.7, wait: 0.4, tint: 'red', idle: 'shake' }, card: { tag: '43 ≤ 82, 3 ≤ 82' } }, out: '[9, 10, 43, 3, ...]', pop: ['red', 'The result is not sorted', 'Merging works only when <b>both</b> belts are sorted. That is why merge sort begins with rows of one parcel.', 0] }] }] });

  /* the pivot gate */
  var Q = [33, 10, 59, 26, 41, 8, 30], qx = function (i) { return -4.2 + i * 1.4; }, PG = TOWN.row('q', Q, { dx: 1.4, z: 0.4, s: 0.95, tint: 'mustard', info: ['A parcel', 'It is compared with the pivot once.'] });
  Object.assign(PG, { gate: ['t_hoop', { x: qx(0), z: 0.4, y: 0.02, s: 0.95, tint: 'lake' }], border: ['t_flag', { x: qx(0) - 0.7, z: 1.3, s: 0.8, tint: 'teal', tag: 'border', tone: 'teal' }], bot: ['bot', { x: 5.2, z: 2.6, s: 0.8 }], card: ['t_card', { x: 0, z: 2.8, tint: 'plum', tag: 'pivot = 30', tone: 'plum' }] }); PG.q6[1].tint = 'red';
  (function () { var at = Q.map(function (_, i) { return i; }), b = 0, st = [{ t: 'The last one is the pivot', p: '30 is the pivot. All others are compared with it.', line: [1], do: { q6: { y: 0.5, hop: 0.3 } } }];
    for (var i = 0; i < 6; i++) { var k = at[i], v = Q[k], d = { gate: { x: qx(i) } }, sm = v < 30; if (sm) { var o = at[b]; at[b] = k; at[i] = o; d['q' + k] = { x: qx(b), tint: 'teal', hop: o === k ? 0.3 : 1.1 }; if (o !== k) d['q' + o] = { x: qx(i), hop: 0.5 }; b++; d.border = { x: qx(b) - 0.7 }; } else d['q' + k] = { tint: 'persimmon' }; d.card = { tag: v + (sm ? ' < 30: to the left' : ' ≥ 30: stays') }; st.push({ t: v + (sm ? ' is smaller' : ' is not smaller'), p: sm ? 'It is swapped to the border, and the border moves one place on.' : 'Nothing moves.', line: sm ? [3, 4, 5, 6] : [3, 4], do: d }); }
    var o2 = at[b], d2 = { q6: { x: qx(b), y: 0, tint: 'green', hop: 1.2 }, card: { tag: '30 is at its final place', tint: 'teal', tone: 'teal' }, gate: { vis: 0 } }; d2['q' + o2] = { x: qx(6), hop: 0.5 }; st.push({ t: 'The pivot jumps to the border', p: 'Left of it everything is smaller, right of it everything is bigger. <b>30 never moves again.</b> Now both sides are sorted in the same way.', line: [7], do: d2 });
    var sorted = [8, 10, 26, 30, 33, 41, 59], W = sorted.map(function (v) { return 'q' + v; }), bad = {}; Q.forEach(function (_, i) { bad['q' + i] = { tag: String(sorted[i]), tint: 'mustard' }; }); bad.q6.tint = 'red'; bad.card = { tag: 'pivot = 59' };
    KT3D.lab('pivot-gate-3d', { set: 'depot', view: { dist: 13.5 }, actors: PG, scenes: [{ tab: 'One pass', code: py`
pivot = a[hi]
border = lo
for i in range(lo, hi):
    if a[i] < pivot:
        a[i], a[border] = a[border], a[i]
        border += 1
a[border], a[hi] = a[hi], a[border]
`, start: ['Seven parcels at the gate', 'Smaller ones will collect at the left of the flag.'], steps: st }, { tab: 'A bad pivot', code: py`
quicksort([8, 10, 26, 30, 33, 41, 59])   # always the last as pivot
`, set: bad, steps: [{ t: '59 is the pivot', p: 'Everybody is smaller. So the left side has six parcels and the right side none.', line: [1], do: TOWN.all(TOWN.each([0, 1, 2, 3, 4, 5].map(function (i) { return 'q' + i; }), { tint: 'teal' }), { q6: { tint: 'green' }, border: { x: qx(6) - 0.7 }, gate: { vis: 0 } }) }, { t: 'Then 41, then 33 …', p: 'Each pass finishes only one parcel.', line: [1], do: { q5: { tint: 'green' }, q4: { tint: 'green' }, card: { tag: '6 + 5 + 4 + 3 + 2 + 1', tint: 'red', tone: 'red' }, bot: { idle: 'shake' } }, pop: ['red', 'O(n²) on a sorted list', 'The most common input is the worst one. Choose the pivot at random.', 0] }] }] }); })();

  ALGO.player('narrow-it-down', { code: py`
def quickselect(a, k):
    lo, hi = 0, len(a) - 1
    while True:
        p = (lo + hi) // 2
        a[p], a[hi] = a[hi], a[p]
        border = lo
        for i in range(lo, hi):
            if a[i] < a[hi]:
                a[i], a[border] = a[border], a[i]
                border += 1
        a[border], a[hi] = a[hi], a[border]
        if border == k:
            return a[k]
        if k < border:
            hi = border - 1
        else:
            lo = border + 1
`, inputs: [['a', 'Numbers', '31 5 88 17 42 9 63 20 54', { min: 0, max: 99, len: 14 }], ['k', 'Position k (0 = smallest)', 4, { min: 0, max: 13 }]], presets: [['The smallest', { k: 0 }], ['Sorted already', { a: '1 2 3 4 5 6 7 8 9', k: 6 }]], call: 'quickselect({a}, {k})',
    run: function (T, v) { var a = v.a.slice(), k = v.k, lo = 0, hi = a.length - 1; if (k > hi) throw 'Position k must be smaller than the number of items.'; function out() { return a.map(function (_, i) { return i < lo || i > hi ? i : -1; }); } function sw(i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; }
      T.at(2, 'Which number would stand at position ' + k + ' after sorting?', [{ bars: a, at: { k: k } }]);
      for (;;) { var p = lo + hi >> 1, pv = a[p]; T.at([4, 5], 'Pivot: ' + pv + '. It moves to the end of the range.', [{ bars: a, hot: [p], dim: out(), at: { k: k } }]); sw(p, hi); var b = lo; for (var i = lo; i < hi; i++) { T.count('comparisons'); if (a[i] < pv) { sw(i, b); b++; } } sw(b, hi); T.at([7, 8, 9, 10, 11], 'Smaller ones left, the pivot ' + pv + ' at its final place ' + b + '.', [{ bars: a, ok: [b], look: upto(lo, b - 1), dim: out(), at: { k: k } }]);
        if (b === k) { T.at([12, 13], 'That is exactly position ' + k + '. The answer is <b>' + a[k] + '</b>. The rest is not sorted, and nobody cares.', [{ bars: a, ok: [k], at: { k: k } }], { good: 1 }); return T.done(a[k]); }
        if (k < b) { hi = b - 1; T.at([14, 15], k + ' < ' + b + ', so the answer is on the left. Forget everything else.', [{ bars: a, dim: out(), at: { k: k } }]); } else { lo = b + 1; T.at([16, 17], k + ' > ' + b + ', so the answer is on the right. Forget everything else.', [{ bars: a, dim: out(), at: { k: k } }]); } } } });

  /* the letter bins */
  var B = [42, 17, 25, 12, 47, 15, 41], dx = function (d) { return (d - 4) * 1.22; }, lx = function (i) { return -3.9 + i * 1.3; }, BIN = [1, 2, 4, 5, 7], bxi = function (d) { return (BIN.indexOf(d) - 2) * 2.1; }, LB = {};
  BIN.forEach(function (d) { LB['bin' + d] = ['t_bin', { x: bxi(d), z: -0.3, s: 1.05, tint: 'oak', tag: String(d), tone: 'gold', tagY: -0.55, info: ['Bin ' + d, 'All letters with this digit. The other bins stay empty, so they are not shown.'] }]; });
  B.forEach(function (v, i) { LB['e' + i] = ['envelope', { x: lx(i), z: 2.7, y: 0.15, s: 1.1, tint: ['persimmon', 'teal', 'mustard', 'rose', 'lake', 'moss', 'plum'][i], tag: String(v), info: ['A letter', 'The number is the house number.'] }]; }); LB.card = ['t_card', { x: 4.9, z: 1.7, tint: 'plum', tag: 'last digit first', tone: 'plum' }];
  function toBins(ids, f) { var n = {}, o = {}; ids.forEach(function (i, k) { var d = f(B[i]), c = n[d] = (n[d] || 0) + 1; o['e' + i] = { x: bxi(d) + (c - 1) * 0.12 - 0.1, z: -0.2 + (c - 1) * 0.42, y: 0.95 + (c - 1) * 0.05, hop: 1.1, wait: k * 0.09 }; }); return o; }
  function collect(ids) { var o = {}; ids.forEach(function (i, k) { o['e' + i] = { x: lx(k), z: 2.7, y: 0.15, hop: 0.9, wait: k * 0.09 }; }); return o; }
  function by(ids, f) { return ids.slice().sort(function (a, b) { return f(B[a]) - f(B[b]) || ids.indexOf(a) - ids.indexOf(b); }); } var one = function (v) { return v % 10; }, ten = function (v) { return v / 10 | 0; }, all = upto(0, 6), o1 = by(all, one), o2 = by(o1, ten), t1 = by(all, ten), t2 = by(t1, one), N2 = function (o) { return o.map(function (i) { return B[i]; }).join(' '); };
  KT3D.lab('letter-bins-3d', { set: 'depot', view: { dist: 13.8 }, actors: LB, scenes: [{ tab: 'Last digit first', code: py`
for place in (1, 10):
    bins = [[] for _ in range(10)]
    for x in a:
        bins[x // place % 10].append(x)
    a = [x for b in bins for x in b]
`, start: ['Seven house numbers', 'Nobody will compare two letters. Each one just goes into the bin with its digit.'], steps: [{ t: 'Round 1: the last digit', p: '42 and 12 go to bin 2. 17 and 47 go to bin 7.', line: [3, 4], do: toBins(all, one) }, { t: 'Empty the bins in order', p: 'Now they are sorted by the last digit: ' + N2(o1) + '.', line: [5], do: TOWN.all(collect(o1), { card: { tag: 'now the first digit' } }) }, { t: 'Round 2: the first digit', p: 'The order inside a bin stays: 12 lands before 15, and 15 before 17.', line: [3, 4], do: toBins(o1, ten) }, { t: 'Empty them again: sorted', p: N2(o2) + '. Two rounds, and not one comparison.', line: [5], do: TOWN.all(collect(o2), { card: { tag: 'sorted', tint: 'teal', tone: 'teal' } }), out: '[' + N2(o2).replace(/ /g, ', ') + ']' }] },
    { tab: 'First digit first', code: py`
for place in (10, 1):       # the wrong way round
    ...
`, set: { card: { tag: 'first digit first' } }, steps: [{ t: 'Round 1: the first digit', p: 'It looks good: ' + N2(t1) + '.', line: [1], do: collect(t1) }, { t: 'Round 2: the last digit', p: 'This round mixes everything again: ' + N2(t2) + '.', line: [1], do: TOWN.all(collect(t2), { card: { tint: 'red', tone: 'red', tag: 'not sorted' } }), out: '[' + N2(t2).replace(/ /g, ', ') + ']', pop: ['red', 'Not sorted', 'The <b>last</b> round decides most. So the most important digit must come last.', 0, 'Last digit first'] }] }] });

  KTINFO.sheet('sort-decisions', { title: 'A sort is a chain of questions', sub: 'Three items a, b, c. Six orders are possible.', c: 'lake', blocks: [
    { title: 'Every path is one possible run', c: 'lake', tree: ['a < b?', 'The first question', [['yes: b < c?', '', [['yes', 'a b c, after 2 questions'], ['no: a < c?', '', [['yes', 'a c b'], ['no', 'c a b']]]]], ['no: a < c?', '', [['yes', 'b a c, after 2 questions'], ['no: b < c?', '', [['yes', 'b c a'], ['no', 'c b a']]]]]]] },
    { n: 3, cards: [{ op: '3 items', title: '6 orders', text: '2 questions can tell apart only 4 cases.', res: 'At least 3 questions' }, { op: '10 items', title: '3,628,800 orders', text: '2²¹ is too small, 2²² is enough.', res: 'At least 22 questions' }, { op: 'n items', title: 'n! orders', text: 'q questions tell apart at most 2^q cases.', res: 'At least log₂(n!), about n log n' }] },
    { title: 'Stable or not?', c: 'moss', head: ['Sort', 'Stable?', 'Why'], table: [['Insertion', '✓ yes', 'Equal ones never jump over each other'], ['Merge', '✓ yes', 'In a tie, the left one goes first'], ['Counting, radix', '✓ yes', 'Bins keep the order'], ['Selection', '✕ no', 'A swap throws an item far away'], ['Quicksort', '✕ no', 'Swaps at the border jump over equal ones'], ['Heapsort', '✕ no', 'The heap mixes equal items']] }, { note: 'Merge sort is already as good as any sort that compares can be, apart from a constant factor.' }] });

  KTINFO.sheet('sorts-compared', { title: 'All sorts compared', sub: 'n items, k possible values, d digits', c: 'persimmon', blocks: [
    { c: 'persimmon', head: ['Sort', 'Average', 'Worst', 'Extra memory', 'Stable'], table: [['Insertion', '`n²`', '`n²`', '1', '✓ yes'], ['Selection', '`n²`', '`n²`', '1', '✕ no'], ['Merge', '`n log n`', '`n log n`', 'n', '✓ yes'], ['Quick', '`n log n`', '`n²`', 'log n', '✕ no'], ['Heap (Chapter 12)', '`n log n`', '`n log n`', '1', '✕ no'], ['Timsort, Powersort', '`n log n`', '`n log n`', 'n', '✓ yes'], ['Introsort', '`n log n`', '`n log n`', 'log n', '✕ no'], ['Counting', '`n + k`', '`n + k`', 'n + k', '✓ yes'], ['Radix', '`d × n`', '`d × n`', 'n', '✓ yes']] },
    { title: 'Who uses what?', c: 'teal', list: [['Python', 'Timsort since 2002, with the Powersort plan for merging since 3.11'], ['JavaScript', 'Must be stable since 2019. Chrome and Node.js use Timsort'], ['Java', 'Timsort for objects, a quicksort with two pivots for plain numbers'], ['C++ and .NET', 'Introsort: quicksort, then heapsort if it gets too deep, insertion sort at the end']] },
    { title: 'Which one do I take?', path: [['Is it normal data?', 'The sort of your language', 'With a key function'], ['Are the values whole numbers in a small range?', 'Counting sort', 'Ages, grades, letters'], ['Do you need only one rank, or the k smallest?', 'Quickselect or a heap'], ['Is the data bigger than the memory?', 'Merge sort with files'], ['Must it work in place and never be slow?', 'Heapsort']] }] });

  KTLAB.custom('sorting-race', function (box) {
    var SORTS = [['Insertion', function (a, s) { for (var i = 1; i < a.length; i++) for (var j = i; j > 0; j--) { s(j, j - 1); if (a[j - 1] <= a[j]) break; var t = a[j]; a[j] = a[j - 1]; a[j - 1] = t; } }],
      ['Selection', function (a, s) { for (var i = 0; i < a.length; i++) { var m = i; for (var j = i + 1; j < a.length; j++) { s(j, m); if (a[j] < a[m]) m = j; } var t = a[i]; a[i] = a[m]; a[m] = t; } }],
      ['Merge', function (a, s) { (function f(l, h) { if (h - l < 1) return; var m = l + h >> 1; f(l, m); f(m + 1, h); var o = [], i = l, j = m + 1; while (i <= m && j <= h) { s(i, j); o.push(a[i] <= a[j] ? a[i++] : a[j++]); } while (i <= m) o.push(a[i++]); while (j <= h) o.push(a[j++]); o.forEach(function (x, k) { a[l + k] = x; }); })(0, a.length - 1); }],
      ['Quick (last as pivot)', function (a, s) { (function f(l, h) { if (l >= h) return; var b = l, t; for (var i = l; i < h; i++) { s(i, h); if (a[i] < a[h]) { t = a[i]; a[i] = a[b]; a[b] = t; b++; } } t = a[b]; a[b] = a[h]; a[h] = t; f(l, b - 1); f(b + 1, h); })(0, a.length - 1); }]];
    var KIND = ['Random', 'Nearly sorted', 'Sorted', 'Backwards'], kind = 0, guess = -1, timer = 0, lanes, tick; box.classList.add('al');
    var seg = KTLAB.seg(KIND, function (i) { kind = i; start(); }); seg.set(0); var g = el('div', { class: 'kl-row' }), cv = SORTS.map(function () { return el('canvas', { width: 520, height: 120, style: 'width:100%;height:auto;display:block' }); }), lab = SORTS.map(function (s) { return el('div', { class: 'al-label', text: s[0] }); }), note = el('div', { class: 'kl-card', 'aria-live': 'polite' });
    var grid = el('div', { class: 'al-race' }, cv.map(function (c, i) { return el('div', { class: 'al-stage' }, [lab[i], c]); })), go = KTLAB.btn('Start', run, 'run');
    [seg, g, grid, el('div', { class: 'kl-row' }, [go, resetBtn(start)]), note].forEach(function (e) { box.appendChild(e); });
    function data() { var a = upto(1, 40), i; if (kind === 0) for (i = 39; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } if (kind === 1) [5, 17, 28].forEach(function (k) { var t = a[k]; a[k] = a[k + 1]; a[k + 1] = t; }); if (kind === 3) a.reverse(); return a; }
    function start() { clearTimeout(timer); timer = 0; tick = 0; guess = -1; var a = data(); lanes = SORTS.map(function (s) { var b = a.slice(), f = [[b.slice(), -1, -1]]; s[1](b, function (i, j) { f.push([b.slice(), i, j]); }); f.push([b.slice(), -1, -1]); return f; });
      g.innerHTML = ''; g.appendChild(el('b', { text: 'Who needs the fewest comparisons?' })); SORTS.forEach(function (s, i) { g.appendChild(KTLAB.btn(s[0].split(' ')[0], function () { if (timer) return; guess = i; [].forEach.call(g.querySelectorAll('button'), function (b, k) { b.setAttribute('aria-pressed', String(k === i)); b.classList.toggle('run', k === i); }); })); }); go.disabled = false; note.innerHTML = '<p>40 numbers. Each step of the race is one comparison for everybody. Make your guess, then press Start.</p>'; paint(); }
    function paint() { lanes.forEach(function (f, n) { var c = cv[n].getContext('2d'), k = Math.min(tick, f.length - 1), s = f[k], over = k === f.length - 1; c.clearRect(0, 0, 520, 120); s[0].forEach(function (v, i) { c.fillStyle = over ? '#4d6b2b' : i === s[1] || i === s[2] ? '#c9551f' : '#b39a72'; c.fillRect(i * 13 + 1, 118 - v * 2.8, 11, v * 2.8); }); lab[n].textContent = SORTS[n][0] + ': ' + Math.min(k, f.length - 2) + ' comparisons' + (over ? ', finished' : ''); }); }
    function run() { go.disabled = true; var max = Math.max.apply(null, lanes.map(function (f) { return f.length; })), step = Math.max(1, Math.round(max / 160)); (function loop() { if (!box.isConnected) return; tick += step; paint(); if (tick < max) timer = setTimeout(loop, 40); else end(); })(); }
    function end() { timer = 0; var c = lanes.map(function (f) { return f.length - 2; }), best = c.indexOf(Math.min.apply(null, c)); note.innerHTML = '<p><b>' + SORTS[best][0].split(' ')[0] + '</b> needed the fewest comparisons: ' + c[best] + '. ' + (guess < 0 ? '' : guess === best ? 'You guessed right. ' : 'You guessed ' + SORTS[guess][0].split(' ')[0] + '. ') + ['Merge sort and quicksort are far ahead of the simple ones.', 'Insertion sort wins, because each number moves only one place.', 'Insertion sort looks at each number once. Quicksort has the worst pivots here.', 'Insertion sort is as bad as it can be now, and so is this quicksort. Merge sort does not care about the order.'][kind] + '</p>'; }
    start();
  });
})();
