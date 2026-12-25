/* Chapter 12: Heaps and Priority Queues */
(function () {
  function upto(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  /* the heap as a standing tree: fixed places, parcels move between them */
  var PX = [0, -2.6, 2.6, -3.9, -1.3, 1.3, 3.9, -4.6], PY = [3.9, 2.55, 2.55, 1.2, 1.2, 1.2, 1.2, 0], H = {}, first = [2, 4, 3, 9, 5, 7];
  function P(i, o) { return Object.assign({ x: PX[i], y: PY[i] + 0.1, z: 0 }, o); }
  upto(0, 6).forEach(function (i) { H['p' + i] = ['t_node', { x: PX[i], y: PY[i], z: 0, s: 1.05, tint: 'cream', tag: '[' + i + ']', tagY: -0.45, tone: 'cream', info: ['Place ' + i + ' of the list', i ? 'Its parent is place ' + ((i - 1) >> 1) + '.' : 'The top. The smallest is always here.'] }]; if (i) H['l' + i] = ['line', { a: 'p' + ((i - 1) >> 1), b: 'p' + i, y: 0.05, tint: 'oak' }]; });
  first.forEach(function (v, i) { H['v' + v] = ['t_parcel', P(i, { s: 0.72, tint: ['persimmon', 'teal', 'mustard', 'plum', 'lake', 'moss'][i], tag: String(v), info: ['A parcel', 'A small number means very urgent.'] })]; });
  H.v1 = ['t_parcel', { x: 4.6, y: 0, z: 2.6, s: 0.72, tint: 'red', tag: '1', tone: 'red', info: ['A very urgent parcel', 'It wants to the top.'] }]; H.bot = ['bot', { x: -4.9, z: 2.8, s: 0.8 }]; H.card = ['t_card', { x: 0.6, z: 3, tint: 'plum', tag: '[2, 4, 3, 9, 5, 7]', tone: 'plum' }];
  function C(t) { return { tag: t }; } var full = { v1: P(0, { s: 0.72 }), v2: P(2), v3: P(6), v4: P(1), v9: P(3), v5: P(4), v7: P(5), card: C('[1, 4, 2, 9, 5, 7, 3]') };
  KT3D.lab('urgent-parcels-3d', { set: 'depot', view: { dist: 13.8, y: 1.7 }, actors: H, scenes: [{ tab: 'Push 1', code: py`
self.a.append(x)
i = len(self.a) - 1
while i > 0 and self.a[i] < self.a[(i - 1) // 2]:
    p = (i - 1) // 2
    self.a[i], self.a[p] = self.a[p], self.a[i]
    i = p
`, start: ['A heap with six parcels', 'Every parent is at most as big as its children. Place 6 is free.'], steps: [{ t: 'Take the next free place', p: 'So the tree stays full. But 1 stands below 3 now, and that breaks the rule.', line: [1, 2], do: { v1: P(6, { hop: 1 }), card: C('[2, 4, 3, 9, 5, 7, 1]') } }, { t: '1 < 3: climb', p: 'The parent of place 6 is (6 − 1) // 2 = <b>2</b>. They swap.', line: [3, 4, 5, 6], do: { v1: P(2, { hop: 0.5 }), v3: P(6), card: C('[2, 4, 1, 9, 5, 7, 3]') } }, { t: '1 < 2: climb again', p: 'Now 1 is at the top. Two swaps, because the tree has only two levels below the top.', line: [3, 4, 5, 6], do: { v1: P(0, { hop: 0.5 }), v2: P(2), card: C('[1, 4, 2, 9, 5, 7, 3]') } }] },
    { tab: 'Pop', code: py`
a[0], a[-1] = a[-1], a[0]
smallest = a.pop()
while True:
    child = smaller_child(i)
    if a[i] <= a[child]:
        return smallest
    a[i], a[child] = a[child], a[i]
    i = child
`, set: full, steps: [{ t: 'The smallest leaves', p: 'The top is free. The <b>last</b> parcel, 3, takes its place, so the tree has no gap.', line: [1, 2], do: { v1: { x: 4.6, y: 0, z: 2.6, hop: 1 }, v3: P(0, { hop: 1, wait: 0.3 }), card: C('[3, 4, 2, 9, 5, 7]') }, out: '1' }, { t: 'The smaller child is 2', p: 'The children are 4 and 2. Only the smaller one may go up, otherwise 4 would stand above 2.', line: [4], do: { v2: { idle: 'glow' } } }, { t: '3 sinks one step', p: '7 below it is bigger. So everything is right again.', line: [5, 6, 7, 8], do: { v2: P(0, { idle: '' }), v3: P(2), card: C('[2, 4, 3, 9, 5, 7]') } }] },
    { tab: 'The wrong child', code: py`
a[i], a[2 * i + 1] = a[2 * i + 1], a[i]     # always the left child
`, set: TOWN.all(full, { v1: { x: 4.6, y: 0, z: 2.6 }, v3: P(0), card: C('[3, 4, 2, 9, 5, 7]') }), steps: [{ t: '3 swaps with the left child', p: 'But 4 is bigger than 3, and it now stands above 2.', line: [1], do: { v3: P(1), v4: P(0, { tint: 'red', idle: 'shake' }), card: C('[4, 3, 2, 9, 5, 7]') }, pop: ['red', 'The heap rule is broken', 'The top must be the smallest. Always swap with the <b>smaller</b> child.', 0, 'Do it right'] }] }] });

  function views(a, end, o) { o = o || {}; return [{ tree: a.slice(0, end), hot: o.hot, look: o.look, ok: o.ok, label: 'as a tree' }, { arr: a, hot: o.hot, look: o.look, ok: (o.ok || []).concat(upto(end, a.length - 1)), label: 'as a list' }]; }
  function sinker(T, a, max, lines) { return function (i, end) { var better = function (x, y) { return max ? x > y : x < y; }; for (;;) { var c = 2 * i + 1; if (c >= end) { T.at(lines[0], a[i] + ' has no child here. It stays.', views(a, end, { hot: [i] })); return; } var both = c + 1 < end; if (both && better(a[c + 1], a[c])) c++; T.count('comparisons', both ? 2 : 1); if (!better(a[c], a[i])) { T.at(lines[1], a[i] + ' is not ' + (max ? 'smaller' : 'bigger') + ' than ' + a[c] + '. It stays.', views(a, end, { hot: [i], look: [c] })); return; } T.at(lines[2], (both ? 'The ' + (max ? 'bigger' : 'smaller') + ' child is ' : 'The only child is ') + a[c] + '. Swap with ' + a[i] + '.', views(a, end, { hot: [i], look: [c] })); var t = a[i]; a[i] = a[c]; a[c] = t; T.count('swaps'); i = c; } }; }
  var IN = [['a', 'Numbers', '9 4 7 1 8 2 6 3', { min: 0, max: 99, len: 15 }]];
  ALGO.player('heapify-stepper', { inputs: IN, presets: [['Falling', { a: '10 9 8 7 6 5 4 3 2 1' }], ['Rising', { a: '1 2 3 4 5 6 7' }]], tabs: [{ tab: 'Heapify', code: py`
def heapify(a):
    for start in range(len(a) // 2 - 1, -1, -1):
        i = start
        while (child := 2 * i + 1) < len(a):
            if child + 1 < len(a) and a[child + 1] < a[child]:
                child += 1
            if a[i] <= a[child]:
                break
            a[i], a[child] = a[child], a[i]
            i = child
    return a
`, call: 'heapify({a})', run: function (T, v) { var a = v.a.slice(), n = a.length, s = sinker(T, a, false, [4, [7, 8], [5, 6, 9, 10]]); T.count('swaps', 0); T.at(1, 'The green ones are leaves. Each one alone is already a heap.', views(a, n, { ok: upto(n >> 1, n - 1) })); for (var i = (n >> 1) - 1; i >= 0; i--) { T.at([2, 3], 'Place ' + i + ': let ' + a[i] + ' sink.', views(a, n, { hot: [i] })); s(i, n); } T.at(11, 'A heap. The smallest is at the top. Compare the swaps with the other tab.', views(a, n, { ok: [0] }), { good: 1 }); T.done(a); } },
    { tab: 'Push one by one', code: py`
def push_all(numbers):
    a = []
    for x in numbers:
        a.append(x)
        i = len(a) - 1
        while i > 0 and a[i] < a[(i - 1) // 2]:
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p
    return a
`, call: 'push_all({a})', run: function (T, v) { var a = []; T.count('swaps', 0); v.a.forEach(function (x) { a.push(x); var i = a.length - 1; T.at([3, 4, 5], x + ' takes the last place.', views(a, a.length, { hot: [i] })); while (i) { var p = (i - 1) >> 1; T.count('comparisons'); if (a[i] >= a[p]) { T.at(6, 'Its parent ' + a[p] + ' is not bigger. Stop.', views(a, a.length, { hot: [i], look: [p] })); break; } T.at([6, 7, 8, 9], 'Its parent ' + a[p] + ' is bigger. Climb.', views(a, a.length, { hot: [i], look: [p] })); var t = a[i]; a[i] = a[p]; a[p] = t; T.count('swaps'); i = p; } }); T.at(10, 'A heap too, perhaps a different one. Both are right.', views(a, a.length, { ok: [0] }), { good: 1 }); T.done(a); } }] });

  ALGO.player('heap-and-array', { inputs: IN, presets: [['Sorted already', { a: '1 2 3 4 5 6 7' }], ['Equal ones', { a: '3 1 3 2 3 1' }]], code: py`
def heapsort(a):
    def sink(i, end):
        while (child := 2 * i + 1) < end:
            if child + 1 < end and a[child + 1] > a[child]:
                child += 1
            if a[i] >= a[child]:
                return
            a[i], a[child] = a[child], a[i]
            i = child
    for i in range(len(a) // 2 - 1, -1, -1):
        sink(i, len(a))
    for end in range(len(a) - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sink(0, end)
    return a
`, call: 'heapsort({a})', run: function (T, v) { var a = v.a.slice(), n = a.length, s = sinker(T, a, true, [3, [6, 7], [4, 5, 8, 9]]); T.count('swaps', 0); T.at(10, 'First build a max-heap: the biggest will be at the top.', views(a, n)); for (var i = (n >> 1) - 1; i >= 0; i--) s(i, n); for (var e = n - 1; e > 0; e--) { T.at([12, 13], 'The biggest is ' + a[0] + '. Swap it with the last one, ' + a[e] + '. Then it is finished.', views(a, e + 1, { hot: [0, e] })); var t = a[0]; a[0] = a[e]; a[e] = t; T.count('swaps'); s(0, e); } T.at(15, 'Sorted, in the same list, without extra memory.', [{ arr: a, ok: upto(0, n - 1), label: 'as a list' }], { good: 1 }); T.done(a); } });

  /* the podium */
  var R = [42, 17, 88, 5, 63, 91], pod = [[-2.1, 0.9], [0, 0.55], [2.1, 0.75]], A = { d: ['belt', { x: 0, z: 40 }], bot: ['bot', { x: 5, z: 1.6, s: 0.8 }], card: ['t_card', { x: -4.4, z: 0.2, y: 0.4, tint: 'plum', tag: 'the guard: nobody', tone: 'plum' }] }; delete A.d;
  pod.forEach(function (p, i) { A['s' + i] = ['t_podium', { x: p[0], z: 0, s: 1.35, sy: p[1], tint: ['mustard', 'gold', 'clay'][i], info: ['A place on the podium', 'There are only three.'] }]; });
  R.forEach(function (v, i) { A['r' + v] = ['t_ball', { x: -4.2 + i * 1.5, z: 3, y: 0, s: 1.35, tint: ['persimmon', 'teal', 'plum', 'rose', 'lake', 'moss'][i], tag: String(v), info: ['A runner', 'The number is the score.'] }]; });
  function on(i, o) { return Object.assign({ x: pod[i][0], z: 0, y: pod[i][1] * 1.35, hop: 1 }, o); } function gone(o) { return Object.assign({ x: 6.2, z: 3.6, y: 0, vis: 0, hop: 0.6 }, o); }
  KT3D.lab('podium-3d', { set: 'depot', view: { dist: 13.5 }, actors: A, scenes: [{ tab: 'Top 3', code: py`
for x in numbers:
    if len(podium) < k:
        heapq.heappush(podium, x)
    elif x > podium[0]:
        heapq.heapreplace(podium, x)
`, start: ['Six runners, three places', 'The podium is a min-heap: its top is the weakest of the best.'], steps: [{ t: 'The first three', p: 'There is still room, so 42, 17 and 88 may all stay. The weakest is <b>17</b>.', line: [2, 3], do: { r42: on(0), r17: on(1, { wait: 0.2, idle: 'glow' }), r88: on(2, { wait: 0.4 }), card: C('the guard: 17') } }, { t: '5 comes', p: '5 is not better than 17. One comparison, and it goes home.', line: [4], do: { r5: gone() } }, { t: '63 comes', p: '63 beats 17. So 17 leaves and 63 takes the place. The weakest is now <b>42</b>.', line: [4, 5], do: { r17: gone({ idle: '' }), r63: on(1, { wait: 0.3 }), r42: { idle: 'glow' }, card: C('the guard: 42') } }, { t: '91 comes', p: '91 beats 42. The podium: 63, 88, 91.', line: [4, 5], do: { r42: gone({ idle: '' }), r91: on(0, { wait: 0.3 }), r63: { idle: 'glow' }, card: C('the guard: 63') }, out: '[91, 88, 63]' }] },
    { tab: 'The wrong guard', code: py`
elif x > max(podium):          # compare with the best?
    ...
`, set: { r42: on(0, { hop: 0 }), r17: on(1, { hop: 0 }), r88: on(2, { hop: 0 }), r5: { vis: 0 }, card: C('the guard: 88') }, steps: [{ t: '63 comes', p: '63 does not beat 88, so it is sent away. But 17 is still standing there.', line: [1], do: { r63: gone(), r17: { tint: 'red', idle: 'shake' } }, pop: ['red', '63 should be on the podium', 'Compare with the <b>weakest</b> of the best. That is the top of a min-heap.', 0, 'The right guard'] }] }] });

  ALGO.player('balance-heaps', { code: py`
class RunningMedian:
    def __init__(self):
        self.low, self.high = [], []
    def add(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))
    def median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
`, inputs: [['a', 'Numbers, in the order they arrive', '5 15 1 3 8 20', { len: 11, min: -99, max: 99 }]], presets: [['Rising', { a: '1 2 3 4 5 6' }], ['Falling', { a: '6 5 4 3 2 1' }]], call: '[(m.add(x), m.median())[1] for m in [RunningMedian()] for x in {a}]',
    run: function (T, v) { var lo = [], hi = [], out = [], D = function (x, y) { return y - x; }, Up = function (x, y) { return x - y; }; function heap(l, f) { return l.slice().sort(f); } function V(h1, h2) { lo.sort(D); hi.sort(Up); return [{ tree: lo, half: 1, label: 'low: small half, biggest on top', hot: h1 ? [0] : [] }, { tree: hi, half: 1, label: 'high: big half, smallest on top', hot: h2 ? [0] : [] }, { arr: out, idx: false, small: 1, label: 'medians so far' }]; }
      T.at(3, 'Two empty heaps.', V()); v.a.forEach(function (x) { lo.push(x); T.at(5, x + ' first goes into the low half.', V()); lo.sort(D); var m = lo.shift(); hi.push(m); T.at(6, 'The biggest of the low half, ' + m + ', goes over to the high half.', V(0, 0)); if (hi.length > lo.length) { hi.sort(Up); m = hi.shift(); lo.push(m); T.at([7, 8], 'The high half has too many now. Its smallest, ' + m + ', comes back.', V(1, 0)); } lo.sort(D); hi.sort(Up); var odd = lo.length > hi.length, md = odd ? lo[0] : (lo[0] + hi[0]) / 2; out.push(md); T.at(odd ? [10, 11] : 12, odd ? 'The low half has one more, so its top is the median: <b>' + md + '</b>.' : 'Both have the same size. The median is (' + lo[0] + ' + ' + hi[0] + ') / 2 = <b>' + md + '</b>.', V(1, !odd), { good: 1 }); }); T.done(out); } });

  KTLAB.sort('heap-patterns', { bins: ['One heap', 'A heap of size k', 'Two heaps', 'No heap'], items: [['The 20 best scores of a million players', 1, 'A min-heap with 20 items. Its top is the guard.'], ['Always treat the most urgent patient next', 0, 'Push new ones, pop the most urgent.'], ['The median after each new number', 2, 'The small half and the big half, back to back.'], ['Is 17 in the collection?', 3, 'A set answers this at once. A heap must be searched.'], ['Join 50 sorted log files into one', 1, 'One front line for each file, so 50 items.'], ['The biggest number of a list, once', 3, '<code>max()</code> is enough.'], ['Always work on the shortest job that has arrived', 0, 'Jobs come in, the shortest goes out.'], ['The k-th biggest number so far in a stream', 1, 'It is the top of a min-heap with k items.']] });
})();
