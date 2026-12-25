/* Chapter 18: Dynamic Programming */
(function () {
  function hh(o) { return Object.assign({ set: 'townmap', view: { dist: 13.6, pitch: 0.62, y: 0.6 } }, o); }
  /* the tree of calls for ways(5) */
  var ALL = [], TINT = { 5: 'red', 4: 'persimmon', 3: 'mustard', 2: 'teal', 1: 'cream', 0: 'cream' };
  function call(v, id) { var n = { v: v, id: id }; ALL.push(n); if (v > 1) { n.l = call(v - 1, id + 'l'); n.r = call(v - 2, id + 'r'); } return n; }
  var ROOT = call(5, 'x'), CT = TOWN.tree(ROOT, { w: 10.4, top: 4.7, dy: 1.05, z: 0, s: 1.05, tint: 'oak', info: ['One call', 'The number is the n in ways(n).'] });
  function idsOf(v) { return ALL.filter(function (n) { return n.v === v; }).map(function (n) { return n.id; }); }
  function paint(v, o) { return TOWN.each(idsOf(v).map(function (i) { return 'n' + i; }), Object.assign({ tint: TINT[v] }, o)); }
  function gone(id) { var o = {}; Object.keys(CT).forEach(function (k) { var m = /^n(\w+)$/.exec(k), e = /^e(\w+)-(\w+)$/.exec(k); if (m && m[1].indexOf(id) === 0 && m[1] !== id || e && e[2].indexOf(id) === 0 && e[2] !== id) o[k] = { vis: 0 }; }); return o; }
  var COL = TOWN.all(paint(5), paint(4), paint(3), paint(2), paint(1), paint(0));
  KT3D.lab('folding-tree-3d', { set: 'square', view: { dist: 13.6, y: 2.5, pitch: 0.12 }, actors: TOWN.all(CT, { sign: ['t_card', { x: -5, z: 2.6, tint: 'plum', tag: 'calls: 15', tone: 'plum' }], book: ['t_book', { x: 4.7, z: 2.6, s: 1.4, tint: 'teal', tag: 'the notes', tone: 'teal', vis: 0, info: ['The notes', 'A dictionary: question to answer.'] }] }), scenes: [
    { tab: 'Without notes', code: py`
def ways(n):
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)
`, start: ['The calls of ways(5)', 'Every ball is one call. It hangs under the call that asked for it.'], steps: [{ t: 'The question 3', p: 'ways(3) is worked out two times, with everything below it.', line: [4], do: paint(3, { idle: 'pulse' }) }, { t: 'The question 2', p: 'ways(2) even three times.', line: [4], do: TOWN.all(paint(3, { idle: '' }), paint(2, { idle: 'pulse' })) }, { t: '15 calls for one small number', p: 'For ways(30) there are 2.7 million calls, but only 31 different questions.', line: [1], do: TOWN.all(COL, paint(2, { idle: '' })), pop: ['red', 'The same work again and again', 'Each step more makes the tree about <b>1.6 times</b> bigger. ways(100) would take thousands of years.', 1, 'Switch on the notes'] }] },
    { tab: 'With notes', code: py`
def ways(n):
    if n <= 1:
        return 1
    if n not in notes:
        notes[n] = ways(n - 1) + ways(n - 2)
    return notes[n]
`, set: TOWN.all(COL, { book: { vis: 1 } }), start: ['The same question, now with a notebook', 'Every answer is written down once.'], steps: [{ t: 'Down the left side', p: 'ways(2) is worked out for the first time: 2. Write it down.', line: [5], do: { nxlll: { idle: 'pulse', tag: '2 → 2' }, book: { tag: '2 → 2' } } }, { t: 'The next question is 3', p: 'It needs 2 and 1, and gets 3. Write it down.', line: [5], do: { nxlll: { idle: '' }, nxll: { idle: 'pulse', tag: '3 → 3' }, book: { tag: '2 and 3 known' } } }, { t: 'The other 2 folds up', p: 'ways(4) also needs ways(2). It is in the notes. Nothing below it is needed.', line: [4, 6], do: TOWN.all(gone('xlr'), { nxll: { idle: '' }, nxlr: { tag: '2: known', idle: 'pulse' }, sign: { tag: 'calls: 13' } }) }, { t: 'The other 3 folds up too', p: 'A whole branch disappears.', line: [4, 6], do: TOWN.all(gone('xr'), { nxlr: { idle: '' }, nxr: { tag: '3: known', idle: 'pulse' }, sign: { tag: 'calls: 9' }, book: { tag: '2, 3, 4 known' } }) }, { t: 'A thin tree', p: 'Now ways(100) needs only 199 calls. O(2ⁿ) became O(n).', line: [6], do: { nxr: { idle: '' }, nx: { tag: '5 → 8' }, book: { tag: '5 → 8' } }, out: 'ways(5) = 8' }] }] });

  /* tables */
  ALGO.player('table-filler', { inputs: [['n', 'Steps', 7, { min: 2, max: 12 }]], tabs: [{ tab: 'The whole table', call: 'ways({n})', code: py`
def ways(n):
    table = [1, 1] + [0] * (n - 1)
    for i in range(2, n + 1):
        table[i] = table[i - 1] + table[i - 2]
    return table[n]
`, run: function (T, v) { var n = v.n, t = [1, 1]; while (t.length <= n) t.push(0); T.count('boxes filled', 2); T.at(2, 'The two smallest answers are known: 1 and 1.', [{ arr: t.slice(), label: 'table', ok: [0, 1] }]); for (var i = 2; i <= n; i++) { t[i] = t[i - 1] + t[i - 2]; T.count('boxes filled'); T.at([3, 4], 'Box ' + i + ' = ' + t[i - 1] + ' + ' + t[i - 2] + ' = ' + t[i] + '.', [{ arr: t.slice(), label: 'table', hot: [i], look: [i - 1, i - 2], at: { i: i } }]); } T.at(5, 'The last box is the answer: ' + t[n] + ' ways.', [{ arr: t.slice(), label: 'table', ok: [n] }], { good: 1 }); T.done(t[n]); } },
    { tab: 'Only two numbers', call: 'ways_small({n})', code: py`
def ways_small(n):
    before, now = 1, 1
    for _ in range(n - 1):
        before, now = now, before + now
    return now
`, run: function (T, v) { var a = 1, b = 1, c; T.count('rounds', 0); T.at(2, 'Keep only the last two numbers.', [{ vars: { before: a, now: b } }]); for (var i = 0; i < v.n - 1; i++) { c = a + b; T.count('rounds'); T.at([3, 4], 'New number: ' + a + ' + ' + b + ' = ' + c + '. Then both move on.', [{ vars: { before: b, now: c } }]); a = b; b = c; } T.at(5, 'The same answer, ' + b + ', with two variables instead of ' + (v.n + 1) + ' boxes.', [{ vars: { before: a, now: b } }], { good: 1 }); T.done(b); } },
    { tab: 'Expensive stairs', inputs: [['cost', 'Cost of each step', '10 15 20 5 10', { need: 2, len: 9, min: 0, max: 99 }]], call: 'cheapest({cost})', code: py`
def cheapest(cost):
    table = [0, 0]
    for i in range(2, len(cost) + 1):
        one = table[i - 1] + cost[i - 1]
        two = table[i - 2] + cost[i - 2]
        table.append(min(one, two))
    return table[-1]
`, run: function (T, v) { var c = v.cost, t = [0, 0]; function V(h) { return [{ arr: c, label: 'cost of each step', look: h ? [h - 1, h - 2] : [] }, { arr: t.slice(), label: 'cheapest way to stand here', hot: h ? [h] : [] }]; } T.at(2, 'You may start on step 0 or 1 for nothing.', V()); for (var i = 2; i <= c.length; i++) { var a = t[i - 1] + c[i - 1], b = t[i - 2] + c[i - 2]; t.push(Math.min(a, b)); T.at([4, 5, 6], 'From one step below: ' + a + '. From two below: ' + b + '. Take ' + t[i] + '.', V(i)); } T.at(7, 'Past the last step for ' + t[c.length] + '.', V(c.length), { good: 1 }); T.done(t[c.length]); } }] });

  ALGO.player('coin-change-stepper', { inputs: [['coins', 'Coins', '4 3 1', { need: 1, len: 4, min: 1, max: 20, distinct: 1 }], ['amount', 'Amount', 6, { min: 1, max: 14 }]], presets: [['Greedy fails here', { coins: '4 3 1', amount: '6' }], ['Not always possible', { coins: '5 2', amount: '8' }], ['No way', { coins: '6 4', amount: '9' }]], tabs: [{ tab: 'Fewest coins', call: 'fewest_coins({coins}, {amount})', code: py`
def fewest_coins(coins, amount):
    INF = float("inf")
    need = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and need[a - c] + 1 < need[a]:
                need[a] = need[a - c] + 1
    return need[amount] if need[amount] < INF else -1
`, run: function (T, v) { var n = [0], i; for (i = 0; i < v.amount; i++) n.push(Infinity); function V(o) { return [Object.assign({ arr: n.slice(), label: 'need: fewest coins for each amount' }, o)]; } T.count('looks', 0); T.at(3, 'Nothing to pay: 0 coins. Everything else is not known yet.', V({ ok: [0] })); for (var a = 1; a <= v.amount; a++) v.coins.forEach(function (c) { if (c > a) return; T.count('looks'); var old = n[a], x = n[a - c] + 1, b = x < old; if (b) n[a] = x; T.at(b ? [6, 7] : 6, 'Last coin ' + c + ': amount ' + (a - c) + ' needs ' + (n[a - c] === Infinity ? '∞' : n[a - c]) + ', plus 1. ' + (b ? 'Better.' : 'Not better.'), V({ hot: [a], look: [a - c], at: { a: a } })); }); var r = n[v.amount] === Infinity ? -1 : n[v.amount]; T.at(8, r < 0 ? 'This amount cannot be paid.' : r + (r === 1 ? ' coin is' : ' coins are') + ' enough for ' + v.amount + '.', V(r < 0 ? { bad: [v.amount] } : { ok: [v.amount] }), r < 0 ? { bad: 1 } : { good: 1 }); T.done(r); } },
    { tab: 'How many ways', call: 'count_ways({coins}, {amount})', code: py`
def count_ways(coins, amount):
    ways = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            ways[a] += ways[a - c]
    return ways[amount]
`, run: function (T, v) { var w = [1], i; for (i = 0; i < v.amount; i++) w.push(0); function V(o) { return [Object.assign({ arr: w.slice(), label: 'ways for each amount' }, o)]; } T.count('additions', 0); T.at(2, 'There is one way to pay nothing.', V({ ok: [0] })); v.coins.forEach(function (c) { T.at(3, 'Now the coin ' + c + ' joins.', V()); for (var a = c; a <= v.amount; a++) { w[a] += w[a - c]; T.count('additions'); T.at(5, 'Amount ' + a + ': add the ' + w[a - c] + (w[a - c] === 1 ? ' way' : ' ways') + ' of amount ' + (a - c) + '.', V({ hot: [a], look: [a - c] })); } }); T.at(6, w[v.amount] + ' different ways. The order of the coins does not count.', V({ ok: [v.amount] }), { good: 1 }); T.done(w[v.amount]); } }] });

  /* grid */
  var G = {}, R = 4, C = 6, WALL = { '1,2': 1, '2,4': 1 }; function gx(c) { return (c - (C - 1) / 2) * 1.35; } function gz(r) { return (r - 1.5) * 1.25 + 1.1; }
  var W = [], K = [[1, 3, 1, 2, 9, 1], [1, 9, 0, 1, 2, 1], [4, 2, 1, 8, 0, 2], [9, 1, 3, 1, 1, 1]], B = [];
  for (var r = 0; r < R; r++) { W.push([]); for (var c = 0; c < C; c++) { var w = WALL[r + ',' + c] ? 0 : r + c === 0 ? 1 : (r ? W[r - 1][c] : 0) + (c ? W[r][c - 1] : 0); W[r].push(w); G['g' + r + c] = WALL[r + ',' + c] ? ['hedge', { x: gx(c), z: gz(r), s: 1.05, info: ['A hedge', 'Nobody can walk here: 0 ways.'] }] : ['t_tile', { x: gx(c), z: gz(r), y: 0.02, s: 1.15, tint: 'cream', tag: '', info: ['One tile', 'Its number is the answer for the way up to here.'] }]; } }
  K.forEach(function (row, r) { B.push([]); row.forEach(function (x, c) { B[r].push(WALL[r + ',' + c] ? 999 : r + c === 0 ? x : x + Math.min(r ? B[r - 1][c] : 999, c ? B[r][c - 1] : 999)); }); });
  G.bot = ['bot', { x: gx(0) - 1.35, z: gz(0), s: 0.5, info: ['The robot', 'It can go right and down only.'] }]; G.goal = ['t_flag', { x: gx(C - 1) + 1, z: gz(R - 1), s: 0.9, tint: 'red', tag: 'goal' }];
  function lit(list, table, tint, o) { var d = {}; list.forEach(function (p, i) { if (!WALL[p[0] + ',' + p[1]]) d['g' + p[0] + p[1]] = { tag: String(table[p[0]][p[1]]), tint: tint, wait: i * 0.12 }; }); return Object.assign(d, o); }
  function rowOf(r) { var l = []; for (var c = 0; c < C; c++) l.push([r, c]); return l; } var cost0 = {}; K.forEach(function (row, r) { row.forEach(function (x, c) { if (!WALL[r + ',' + c]) cost0['g' + r + c] = { tag: String(x), tint: 'cream' }; }); });
  var way = [], rr = R - 1, cc = C - 1; while (rr || cc) { way.push([rr, cc]); if (!rr || cc && B[rr][cc - 1] < B[rr - 1][cc]) cc--; else rr--; } way.push([0, 0]);
  KT3D.lab('tiles-light-up-3d', hh({ view: { dist: 13.4, pitch: 0.75, y: 0.4 }, actors: G, scenes: [{ tab: 'How many ways?', code: py`
for r in range(rows):
    for c in range(cols):
        if wall(r, c):
            ways[r][c] = 0
        else:
            ways[r][c] = above + left
`, start: ['Right and down only', 'In how many ways can the robot reach the flag?'], steps: [{ t: 'The first tile', p: 'One way to be here: just stand there.', line: [6], do: lit([[0, 0]], W, 'mustard', { bot: { x: gx(0), y: 0.1, hop: 0.4 } }) }, { t: 'The first row', p: 'Nothing is above. Every tile copies the one to its left.', line: [6], do: lit(rowOf(0).slice(1), W, 'mustard') }, { t: 'The second row', p: 'Above plus left: 1 + 1 = 2. The hedge counts as 0, so the tile after it gets only what comes from above.', line: [3, 4, 6], do: lit(rowOf(1), W, 'teal') }, { t: 'The third row', p: 'The same rule for every tile. Each one lights up when the two before it are ready.', line: [6], do: lit(rowOf(2), W, 'lake') }, { t: 'The last row', p: 'The tile at the flag holds the answer.', line: [6], do: lit(rowOf(3), W, 'moss', { goal: { idle: 'bob' } }), out: W[R - 1][C - 1] + ' ways, with only 24 tiles' }] },
    { tab: 'The cheapest way', code: py`
for r in range(rows):
    for c in range(cols):
        best[r][c] = cost[r][c] + min(above, left)
`, set: TOWN.all(cost0, { bot: { x: gx(0), y: 0.1 } }), start: ['Now every tile has a price', 'The number is what you pay to step on it.'], steps: [{ t: 'First and second row', p: 'Its own price plus the cheaper neighbour, above or left.', line: [3], do: lit(rowOf(0).concat(rowOf(1)), B, 'mustard') }, { t: 'The rest', p: 'Every tile now shows the lowest total up to here.', line: [3], do: lit(rowOf(2).concat(rowOf(3)), B, 'teal') }, { t: 'The way back', p: 'Start at the flag. Always go to the cheaper neighbour. That is the best way.', line: [3], do: lit(way, B, 'moss', { bot: { x: gx(C - 1), z: gz(R - 1) + 0.2, hop: 1 }, goal: { idle: 'bob' } }), out: 'lowest total: ' + B[R - 1][C - 1] }] }] }));

  /* knapsack */
  var P = {}, PK = [['map', 1, 6, 'teal'], ['lamp', 2, 10, 'mustard'], ['radio', 3, 12, 'rose']]; function kx(k) { return (k - 2.5) * 1.5; }
  PK.forEach(function (p, i) { P['p' + i] = ['t_parcel', { x: -4.4 + i * 1.7, z: -0.6, s: 0.75 + p[1] * 0.12, tint: p[3], tag: p[1] + ' kg, ' + p[2] + ' €', info: [p[0], 'You can take it once, or leave it.'] }]; });
  for (var k = 0; k < 6; k++) P['b' + k] = ['t_tile', { x: kx(k), z: 1.9, s: 1.25, tint: 'cream', tag: '0', info: ['Room for ' + k + ' kg', 'The number is the best value that fits.'] }], P['k' + k] = ['t_plate', { x: kx(k), z: 3.1, tint: 'cream', tag: k + ' kg', tone: 'cream', tagY: -0.2 }];
  P.van = ['t_van', { x: 3.4, z: -0.7, s: 1.1, tint: 'persimmon', tag: 'carries 5 kg' }];
  function boxes(v, hot, tint, o) { var d = {}; v.forEach(function (x, i) { d['b' + i] = { tag: String(x), tint: hot.indexOf(i) >= 0 ? tint : 'cream', wait: hot.indexOf(i) >= 0 ? (5 - i) * 0.15 : 0 }; }); return Object.assign(d, o); }
  function at(i, o) { return Object.assign({ z: -0.6 + 0.5, idle: 'pulse' }, o); } var REST = { z: -0.6, idle: '' };
  KT3D.lab('packing-van-3d', hh({ view: { dist: 13.6, pitch: 0.55, y: 0.7 }, actors: P, scenes: [{ tab: 'Each parcel once', code: py`
best = [0] * (limit + 1)
for weight, value in parcels:
    for k in range(limit, weight - 1, -1):
        best[k] = max(best[k], value + best[k - weight])
`, start: ['A row of boxes', 'Box k answers: what is the best value if the van could carry only k kilos?'], steps: [{ t: 'The map, 1 kg', p: 'With room for 1 kg or more we take it: 6 everywhere from 1 kg.', line: [2, 3, 4], do: boxes([0, 6, 6, 6, 6, 6], [1, 2, 3, 4, 5], 'teal', { p0: at(0) }) }, { t: 'The lamp, 2 kg', p: 'At 2 kg: 10 is better than 6. From 3 kg on both fit: 10 + 6 = 16.', line: [4], do: boxes([0, 6, 10, 16, 16, 16], [2, 3, 4, 5], 'mustard', { p0: REST, p1: at(1) }) }, { t: 'The radio, 3 kg', p: 'At 5 kg: 12 + the best for 2 kg, which is 10. Together 22, better than 16.', line: [4], do: boxes([0, 6, 10, 16, 18, 22], [4, 5], 'rose', { p1: REST, p2: at(2), b2: { tint: 'gold' } }) }, { t: 'Load the van', p: 'Lamp and radio. The map stays here, although it has the best value per kilo!', line: [4], do: { p2: { x: 3.9, y: 1.5, z: 0.3, idle: '', hop: 1, s: 0.7 }, p1: { x: 2.7, y: 1.5, z: 0.3, hop: 1, s: 0.7 }, van: { tag: '5 kg, 22 €' }, b5: { idle: 'pulse' } }, out: 'best value: 22' }] },
    { tab: 'From left to right', code: py`
best = [0] * (limit + 1)
for weight, value in parcels:
    for k in range(weight, limit + 1):          # the wrong direction
        best[k] = max(best[k], value + best[k - weight])
`, steps: [{ t: 'The map again', p: 'Box 1 gets 6. Fine.', line: [3, 4], do: boxes([0, 6, 0, 0, 0, 0], [1], 'teal', { p0: at(0) }) }, { t: 'Box 2', p: 'It looks at box 1, but this box already has the map in it: 6 + 6 = 12.', line: [4], do: boxes([0, 6, 12, 0, 0, 0], [2], 'red') }, { t: 'And so on', p: 'The van now carries five maps. We have only one.', line: [4], do: boxes([0, 6, 12, 18, 24, 30], [2, 3, 4, 5], 'red', { p0: { idle: 'shake' } }), pop: ['red', 'The map was packed five times', 'From left to right a box already contains <b>this</b> parcel. That is right only if you have as many as you like.', 0, 'From right to left'] }] }] }));

  /* piles */
  var NUM = [['a', 'Cards', '3 1 8 2 5 9 4', { need: 1, len: 10, min: 0, max: 99 }]];
  ALGO.player('patience-piles', { inputs: NUM, presets: [['Going up', { a: '1 2 3 4 5' }], ['Going down', { a: '9 7 5 3 1' }]], tabs: [{ tab: 'Piles', call: 'lis({a})', code: py`
def lis(a):
    tops = []
    for x in a:
        i = bisect.bisect_left(tops, x)
        if i == len(tops):
            tops.append(x)
        else:
            tops[i] = x
    return len(tops)
`, run: function (T, v) { var tops = [], piles = []; function V(n, i) { var b = {}; piles.forEach(function (p, j) { b['pile ' + (j + 1)] = p.slice(); }); return [{ arr: v.a, label: 'cards', hot: n >= 0 ? [n] : [], dim: v.a.map(function (_, j) { return j; }).filter(function (j) { return j < n; }) }, { bins: b, hot: i >= 0 ? ['pile ' + (i + 1)] : [] }, { arr: tops.slice(), label: 'tops', hot: i >= 0 ? [i] : [] }]; } T.at(2, 'No pile yet.', V(-1, -1)); v.a.forEach(function (x, n) { var i = 0; while (i < tops.length && tops[i] < x) i++; var neu = i === tops.length; tops[i] = x; if (neu) piles.push([x]); else piles[i].push(x); T.at(neu ? [5, 6] : [7, 8], neu ? (n ? 'Every top is smaller than ' + x + '. Start a new pile.' : 'The first card starts the first pile.') : 'Pile ' + (i + 1) + ' is the first one whose top is not smaller. Lay ' + x + ' on it.', V(n, i)); }); T.at(9, tops.length + (tops.length === 1 ? ' pile' : ' piles') + ': that is the length of the longest rising row.', V(-1, -1), { good: 1 }); T.done(tops.length); } },
    { tab: 'The simple way', call: 'lis_simple({a})', code: py`
def lis_simple(a):
    length = []
    for i, x in enumerate(a):
        best = 0
        for j in range(i):
            if a[j] < x:
                best = max(best, length[j])
        length.append(best + 1)
    return max(length)
`, run: function (T, v) { var a = v.a, L = []; T.count('looks', 0); a.forEach(function (x, i) { var from = [], b = 0; for (var j = 0; j < i; j++) { T.count('looks'); if (a[j] < x) { from.push(j); b = Math.max(b, L[j]); } } L.push(b + 1); T.at([5, 6, 7, 8], from.length ? 'Smaller numbers before ' + x + ' end rows up to length ' + b + '. Plus one: ' + (b + 1) + '.' : 'No smaller number before ' + x + '. The row starts here: 1.', [{ arr: a, label: 'numbers', hot: [i], look: from }, { arr: L.slice(), label: 'longest row that ends here', hot: [i], look: from }]); }); var m = Math.max.apply(null, L); T.at(9, 'The biggest one counts: ' + m + '. It took ' + a.length * (a.length - 1) / 2 + ' looks.', [{ arr: a, label: 'numbers' }, { arr: L, label: 'longest row that ends here', ok: [L.indexOf(m)] }], { good: 1 }); T.done(m); } }] });

  /* edit distance */
  var TW = [['a', 'From', 'kitten', { kind: 'text', max: 8, need: 1 }], ['b', 'To', 'sitting', { kind: 'text', max: 8, need: 1 }]];
  function table(v) { var a = v.a, b = v.b, d = [], i, j; for (i = 0; i <= a.length; i++) { d.push([]); for (j = 0; j <= b.length; j++) d[i].push(i && j ? '' : i + j); } return d; }
  function GV(v, d, o) { return [Object.assign({ grid: d.map(function (r) { return r.slice(); }), rows: ['–'].concat(v.a.split('')), cols: ['–'].concat(v.b.split('')) }, o)]; }
  var EDIT = py`
def edit_distance(a, b):
    d = [[i + j for j in range(len(b) + 1)] for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                d[i][j] = d[i - 1][j - 1]
            else:
                d[i][j] = 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
    return d[-1][-1]
`;
  ALGO.player('edit-distance-grid', { inputs: TW, presets: [['One letter', { a: 'cat', b: 'cut' }], ['Two weekdays', { a: 'sunday', b: 'saturday' }], ['Nothing in common', { a: 'abc', b: 'xyz' }]], tabs: [{ tab: 'Fill the table', call: 'edit_distance({a}, {b})', code: EDIT, run: function (T, v) { var a = v.a, b = v.b, d = table(v); T.count('boxes', 0); T.at(2, 'First row: from nothing you put letters in. First column: you take letters out.', GV(v, d)); for (var i = 1; i <= a.length; i++) for (var j = 1; j <= b.length; j++) { var same = a[i - 1] === b[j - 1]; d[i][j] = same ? d[i - 1][j - 1] : 1 + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]); T.count('boxes'); T.at(same ? [5, 6] : [7, 8], same ? 'Both end with ' + a[i - 1] + '. Copy the box above left: ' + d[i][j] + '.' : a[i - 1] + ' and ' + b[j - 1] + ' differ. 1 + the smallest of the three neighbours: ' + d[i][j] + '.', GV(v, d, { hot: [[i, j]], look: same ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1], [i - 1, j - 1]] })); } T.at(9, 'The last box: ' + d[a.length][b.length] + ' changes.', GV(v, d, { ok: [[a.length, b.length]] }), { good: 1 }); T.done(d[a.length][b.length]); } },
    { tab: 'The way back', call: 'edit_steps({a}, {b})', code: py`
def edit_steps(a, b):
    d, steps = fill(a, b), []
    i, j = len(a), len(b)
    while i or j:
        if i and j and a[i - 1] == b[j - 1]:
            i, j = i - 1, j - 1
        elif i and j and d[i][j] == d[i - 1][j - 1] + 1:
            steps.append(a[i - 1] + " to " + b[j - 1])
            i, j = i - 1, j - 1
        elif i and d[i][j] == d[i - 1][j] + 1:
            steps.append("out " + a[i - 1])
            i -= 1
        else:
            steps.append("in " + b[j - 1])
            j -= 1
    return steps[::-1]
`, prep: py`
def fill(a, b):
    d = [[i + j for j in range(len(b) + 1)] for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            d[i][j] = d[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
    return d
`, run: function (T, v) { var a = v.a, b = v.b, d = table(v), i, j, S = [], way = []; for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] : 1 + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]); i = a.length; j = b.length; function V() { return GV(v, d, { hot: [[i, j]], ok: way.slice() }).concat([{ arr: S.slice().reverse(), label: 'changes', idx: false, small: 1 }]); } T.at([2, 3], 'The table is full. Start in the last box.', V()); while (i || j) { way.push([i, j]); if (i && j && a[i - 1] === b[j - 1]) { var x = a[i - 1]; i--; j--; T.at([5, 6], 'The letter ' + x + ' stays. Go up and left.', V()); } else if (i && j && d[i][j] === d[i - 1][j - 1] + 1) { S.push(a[i - 1] + ' to ' + b[j - 1]); i--; j--; T.at([7, 8, 9], 'Swap: ' + S[S.length - 1] + '. Go up and left.', V()); } else if (i && d[i][j] === d[i - 1][j] + 1) { S.push('out ' + a[i - 1]); i--; T.at([10, 11, 12], 'Take ' + a[i] + ' out. Go up.', V()); } else { S.push('in ' + b[j - 1]); j--; T.at([13, 14, 15], 'Put ' + b[j] + ' in. Go left.', V()); } } S.reverse(); T.at(16, S.length ? 'Read from left to right: ' + S.join(', ') + '.' : 'The words are equal. Nothing to change.', V().slice(0, 1), { good: 1 }); T.done(S); } },
    { tab: 'What they share', inputs: [['a', 'First', 'ABCBDAB', { kind: 'text', max: 8, need: 1 }], ['b', 'Second', 'BDCABA', { kind: 'text', max: 8, need: 1 }]], call: 'common_length({a}, {b})', code: py`
def common_length(a, b):
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                d[i][j] = d[i - 1][j - 1] + 1
            else:
                d[i][j] = max(d[i - 1][j], d[i][j - 1])
    return d[-1][-1]
`, run: function (T, v) { var a = v.a, b = v.b, d = table(v), i, j; d = d.map(function (r) { return r.map(function (x) { return x === '' ? '' : 0; }); }); T.count('boxes', 0); T.at(2, 'With nothing you share nothing: 0.', GV(v, d)); for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) { var same = a[i - 1] === b[j - 1]; d[i][j] = same ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); T.count('boxes'); T.at(same ? [5, 6] : [7, 8], same ? 'Both have ' + a[i - 1] + '. One more than above left: ' + d[i][j] + '.' : 'Different letters. Copy the bigger neighbour: ' + d[i][j] + '.', GV(v, d, { hot: [[i, j]], look: same ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]] })); } T.at(9, 'They share ' + d[a.length][b.length] + ' letters in the same order.', GV(v, d, { ok: [[a.length, b.length]] }), { good: 1 }); T.done(d[a.length][b.length]); } }] });

  KTINFO.sheet('five-questions', { title: 'Five questions, then the code', sub: 'The lamps in a row: 2, 7, 9, 3, 1. Never switch on two neighbours. What is the greatest total?', c: 'plum', blocks: [
    { path: [['1. State: what describes a small question?', 'The first `i` lamps', 'One number is enough, so the table is a row.'], ['2. Meaning: what does the box say?', '`best[i]` is the greatest total from the first `i` lamps', 'Say it as a full sentence.'], ['3. Step: what was the last choice?', 'Lamp off: `best[i − 1]`. Lamp on: `lamp + best[i − 2]`', 'Take the bigger one.'], ['4. Start: what is known at once?', '`best[0] = 0`', 'No lamps, no light.'], ['5. Answer and order', '`best[5]`, filled from left to right', 'Everything a box needs stands to its left.']] },
    { title: 'The table', head: ['Lamps used', '0', '1', '2', '3', '4', '5'], table: [['This lamp', '', '2', '7', '9', '3', '1'], ['Off', '', '0', '2', '7', '11', '11'], ['On', '', '2', '7', '11', '10', '12'], ['`best`', '0', '2', '7', '11', '11', '12']] },
    { cards: [{ title: 'How many?', text: 'Add the results of all choices.', code: 'a + b' }, { title: 'The best?', text: 'Take the biggest or smallest result.', code: 'max(a, b)' }, { title: 'Is it possible?', text: 'One working choice is enough.', code: 'a or b' }] },
    { note: 'If you cannot say what a box means, do not write code yet.' }] });

  KTINFO.sheet('state-shapes', { title: 'What can a state be?', sub: 'The state is what you must know about a small question. Its shape gives the shape of the table.', c: 'teal', blocks: [
    { cards: [{ op: 'i', title: 'A position', text: 'The first i things. The table is a row.', res: 'Stairs, lamps, coin change' }, { op: 'i, j', title: 'Two positions', text: 'A place on a grid, or the beginnings of two texts.', res: 'Robot on tiles, edit distance' }, { op: 'i, room', title: 'A position and a rest', text: 'What is decided, and how much is left.', res: 'Knapsack, money, time' }, { op: '[i … j]', title: 'A piece', text: 'Fill short pieces first, then longer ones.', res: 'Cutting boards, mirror texts' }, { op: 'node', title: 'A branch of a tree', text: 'Children first. Often two answers for each node.', res: 'Lamps in a tree, longest way' }, { op: '{set}, i', title: 'A set and a place', text: 'What was used, as bits of a number, and where you are.', res: 'Travelling salesman, giving out jobs' }] },
    { title: 'How many boxes for n = 15?', bars: [['Position', 15, 'O(n)'], ['Two positions', 225, 'O(n²)'], ['Piece', 120, 'about half of n²'], ['Set and place', 491520, 'O(2ⁿ · n)']] },
    { title: 'Which one fits?', head: ['The text says', 'Try this state'], table: [['"the first …", "up to day …"', 'a position'], ['"turn one text into the other"', 'two positions'], ['"at most 50 kg", "with 3 moves left"', 'a position and a rest'], ['"in which order do you cut or join?"', 'a piece'], ['"visit all", with at most 20 places', 'a set and a place']] },
    { note: 'Boxes × work per box = time. Check it before you write the code.' }] });

  KTLAB.predict('name-the-state', [
    { q: 'You climb a stair with 1 or 2 steps. In how many ways?', options: ['ways[i]: the number of ways to reach step i', 'ways[i]: the number of single steps before i', 'ways[i][j]: the ways from step i to step j'], answer: 0, why: 'One position is enough. The last move came from i − 1 or i − 2.' },
    { q: 'A thief can carry 20 kg. Each thing can be taken once.', options: ['best[i]: the best value with thing i', 'best[i][k]: the best value of the first i things with k kilos of room', 'best[k][k]: two bags'], answer: 1, why: 'You must know how much room is left. The number of the thing alone is not enough.' },
    { q: 'How many letters must change to turn "form" into "from"?', options: ['d[i]: changes in the first i letters', 'd[letter]: how often it changes', 'd[i][j]: changes from the first i letters of one to the first j letters of the other'], answer: 2, why: 'The two texts move at different speeds, so each needs its own number.' },
    { q: 'The longest rising row in a list.', options: ['length[i]: the longest rising row that ends with number i', 'length[i]: the longest rising row somewhere in the first i numbers', 'length[i]: how many numbers are smaller than i'], answer: 0, why: 'You must know the last number of the row. Otherwise you cannot tell if the next one fits.' },
    { q: 'A stick must be cut at five places. Each cut costs the length of the piece.', options: ['cost[i]: the cost of cut i', 'cost[i][j]: the lowest cost to finish the piece between place i and place j', 'cost[set]: the cost of a set of cuts'], answer: 1, why: 'The first cut splits the piece into two smaller pieces of the same kind.' },
    { q: 'A postman visits 12 villages, each once.', options: ['best[i]: the best way with i villages', 'best[i][j]: the way from i to j', 'best[visited set][here]: the shortest way so far'], answer: 2, why: 'You must know which villages are done, but not in which order.' }]);
})();
