/* Chapter 15: Shortest Paths and Networks */
(function () {
  function hh(o) { return Object.assign({ set: 'townmap', view: { dist: 13.6, pitch: 0.62, y: 0.6 } }, o); }
  function signs(P, R, unit) { var o = {}; R.forEach(function (r) { var a = P[r[0]], b = P[r[1]]; o['w' + r[0] + '-' + r[1]] = ['t_cube', { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, y: 0.1, s: 0.14, tint: 'oak', tag: r[2] + (unit || ''), tone: 'gold' }]; }); return o; }

  /* Dijkstra */
  var P = { Post: [-4.4, 1.2], Ben: [-1.7, 3], Ann: [-1.2, -0.9], Cleo: [2.3, 3], Dan: [2.7, 0] }, R = [['Post', 'Ann', 4], ['Post', 'Ben', 1], ['Ben', 'Ann', 2], ['Ben', 'Cleo', 5], ['Ann', 'Dan', 1], ['Cleo', 'Dan', 3]];
  var A = TOWN.all(TOWN.map(P, R.map(function (r) { return r.slice(0, 2); }), { tint: 'cream', s: 0.85, info: ['A place', 'The number is the best time known so far.'] }), signs(P, R)); Object.keys(P).forEach(function (k) { A[k][1].tag = k + ': ' + (k === 'Post' ? 0 : '∞'); }); A.van = ['t_van', { x: -4.4, z: 2.4, s: 0.65, tint: 'persimmon' }]; A.heap = ['t_plank', { x: 0.6, z: 4.3, sx: 6, tint: 'oak', tag: 'open: Post 0', tone: 'plum', info: ['The open places', 'A heap. The smallest time comes out first.'] }];
  function fin(k, t, upd, open, o) { var r = {}; r[k] = { tint: 'moss', tag: k + ': ' + t + ' ✓', tone: 'green', idle: '' }; Object.keys(upd).forEach(function (n) { r[n] = { tag: n + ': ' + upd[n], tint: 'mustard', idle: 'bob' }; }); r.van = { x: P[k][0], z: P[k][1] + 1.1, hop: 0.4 }; r.heap = { tag: 'open: ' + open }; return Object.assign(r, o); }
  function g(t) { return { tint: t }; }
  KT3D.lab('postal-van-3d', hh({ actors: A, scenes: [{ tab: 'Dijkstra', code: py`
time, place = heapq.heappop(heap)
for near, minutes in graph[place].items():
    new = time + minutes
    if new < best.get(near, inf):
        best[near] = new
        heapq.heappush(heap, (new, near))
`, start: ['All places are far away', 'Only the post office has the time 0. The gold numbers are the minutes of each road.'], steps: [{ t: 'Post is finished', p: 'From here: Ben in 1, Ann in 4.', line: [1, 2, 3, 4, 5, 6], do: fin('Post', 0, { Ben: 1, Ann: 4 }, 'Ben 1, Ann 4', { 'Post-Ben': g('gold'), 'Post-Ann': g('gold') }) }, { t: 'Ben is the smallest', p: 'Ann over Ben: 1 + 2 = <b>3</b>. That is better than 4! Cleo: 1 + 5 = 6.', line: [1, 2, 3, 4, 5, 6], do: fin('Ben', 1, { Ann: 3, Cleo: 6 }, 'Ann 3, Ann 4, Cleo 6', { 'Post-Ann': g('oak'), 'Ben-Ann': g('gold'), 'Ben-Cleo': g('gold') }) }, { t: 'Ann is the smallest', p: 'Dan: 3 + 1 = 4.', line: [1, 2, 3, 4, 5, 6], do: fin('Ann', 3, { Dan: 4 }, 'Ann 4, Dan 4, Cleo 6', { 'Ann-Dan': g('gold') }) }, { t: 'An old entry', p: '"Ann 4" comes out. But Ann is finished with 3, so skip it.', line: [1], do: { heap: { tag: 'open: Dan 4, Cleo 6' }, Ann: { idle: 'nod' } } }, { t: 'Dan is the smallest', p: 'Cleo over Dan: 4 + 3 = 7. That is not better than 6. Nothing changes.', line: [1, 2, 3, 4], do: fin('Dan', 4, {}, 'Cleo 6', { Ann: { idle: '' }, Cleo: { idle: '' } }) }, { t: 'Cleo is finished', p: 'The gold roads are the shortest ways to all places.', line: [1], do: fin('Cleo', 6, {}, 'empty'), out: "{'Post': 0, 'Ann': 3, 'Ben': 1, 'Cleo': 6, 'Dan': 4}" }] },
    { tab: 'Always the shortest next road', code: py`
place = min(graph[place], key=graph[place].get)     # only the next road
`, set: { heap: { tag: 'goal: Cleo' } }, steps: [{ t: 'From Post: Ben, 1 minute', p: 'The shortest next road.', line: [1], do: fin('Ben', 1, {}, 'goal: Cleo', { heap: { tag: 'goal: Cleo' }, 'Post-Ben': g('gold') }) }, { t: 'From Ben: Ann, 2 minutes', p: 'Again the shortest next road. Then Dan, then Cleo: 1 + 2 + 1 + 3 = <b>7</b>.', line: [1], do: Object.assign(fin('Cleo', 7, {}, '', { heap: { tag: 'goal: Cleo' } }), { Cleo: { tint: 'red', idle: 'shake', tag: 'Cleo: 7', tone: 'red' }, 'Ben-Ann': g('red'), 'Ann-Dan': g('red'), 'Cleo-Dan': g('red') }), pop: ['red', '7 instead of 6', 'Short roads do not make a short way. Compare the <b>whole time from the start</b>.', 0, 'Dijkstra'] }] }] }));

  /* Bellman-Ford */
  var BE = ['AC', 'BA', 'CB', 'SA', 'SB'];
  ALGO.player('relax-the-edges', { inputs: [['w', 'Costs of A→C, B→A, C→B, S→A, S→B', '2 -3 4 4 5', { few: 5, len: 5, min: -9, max: 20, noshuffle: true }]], presets: [['All positive', { w: '2 1 4 4 5' }], ['A negative circle', { w: '2 -3 0 4 5' }]], call: 'bellman_ford("SABC", [(e[0], e[1], w) for e, w in zip(["AC", "BA", "CB", "SA", "SB"], {w})], "S")', code: py`
def bellman_ford(nodes, edges, start):
    cost = {n: float("inf") for n in nodes}
    cost[start] = 0
    for _ in range(len(nodes) - 1):
        changed = False
        for a, b, w in edges:
            if cost[a] + w < cost[b]:
                cost[b] = cost[a] + w
                changed = True
        if not changed:
            break
    for a, b, w in edges:
        if cost[a] + w < cost[b]:
            return None
    return cost
`, run: function (T, v) { var c = { S: 0, A: Infinity, B: Infinity, C: Infinity }, G = { n: { S: [4, 50], A: [45, 8], B: [45, 92], C: [94, 50] }, e: BE.map(function (e, i) { return [e[0], e[1], v.w[i]]; }), dir: true, ratio: 0.42 }; function V(i, o) { return [Object.assign({ graph: G, notes: Object.assign({}, c), eh: i === null ? [] : [BE[i][0] + '-' + BE[i][1]] }, o)]; } function S(x) { return x === Infinity ? '∞' : x; }
      T.at([2, 3], 'Only the start S has the cost 0.', V(null, { hot: ['S'] })); for (var r = 1; r < 4; r++) { var ch = false; T.count('rounds'); for (var i = 0; i < 5; i++) { var a = BE[i][0], b = BE[i][1], w = v.w[i], n = c[a] + w; T.count('edges'); if (n < c[b]) { T.at([7, 8, 9], 'Round ' + r + ', ' + a + ' → ' + b + ': ' + S(c[a]) + ' + (' + w + ') = ' + n + ' is better than ' + S(c[b]) + '.', (c[b] = n, V(i, { hot: [b] }))); ch = true; } else T.at(7, 'Round ' + r + ', ' + a + ' → ' + b + ': ' + (c[a] === Infinity ? a + ' is not reached yet.' : S(n) + ' is not better than ' + S(c[b]) + '.'), V(i)); } if (!ch) { T.at([10, 11], 'Nothing changed in this round. We can stop.', V(null)); break; } }
      for (i = 0; i < 5; i++) if (c[BE[i][0]] + v.w[i] < c[BE[i][1]]) { T.at([12, 13, 14], 'It still gets better at ' + BE[i][0] + ' → ' + BE[i][1] + '. So there is a negative circle, and no cheapest way.', V(i, { bad: ['A', 'B', 'C'] }), { bad: 1 }); return T.done(null); } T.at(15, 'All costs are final.', V(null, { ok: ['S', 'A', 'B', 'C'] }), { good: 1 }); T.done(c); } });

  /* Floyd-Warshall */
  ALGO.player('distance-table-stepper', { inputs: [['w', 'Roads A-B, B-C, C-D, A-D', '3 2 1 7', { few: 4, len: 4, min: 1, max: 30, noshuffle: true }]], presets: [['A long road B-C', { w: '3 20 1 7' }], ['All the same', { w: '5 5 5 5' }]], prep: py`
def table(w):
    i = float("inf"); a, b, c, d = w
    return [[0, a, i, d], [a, 0, b, i], [i, b, 0, c], [d, i, c, 0]]
`, call: 'all_distances(table({w}))', code: py`
def all_distances(table):
    d = [row[:] for row in table]
    n = len(d)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d
`, run: function (T, v) { var I = Infinity, w = v.w, N = ['A', 'B', 'C', 'D'], d = [[0, w[0], I, w[3]], [w[0], 0, w[1], I], [I, w[1], 0, w[2]], [w[3], I, w[2], 0]], G = { n: { A: [8, 10], B: [92, 10], C: [92, 90], D: [8, 90] }, e: [['A', 'B', w[0]], ['B', 'C', w[1]], ['C', 'D', w[2]], ['A', 'D', w[3]]], ratio: 0.3 }; function S(x) { return x === I ? '∞' : x; } function V(k, o, gr) { return [Object.assign({ graph: G }, k >= 0 ? { hot: [N[k]] } : {}, gr), Object.assign({ grid: d.map(function (r) { return r.map(S); }), rows: N, cols: N }, o)]; }
      T.count('improved', 0); T.at([2, 3], 'Only the direct roads are known. ∞ means: no way yet.', V(-1)); for (var k = 0; k < 4; k++) { var row = [0, 1, 2, 3].map(function (x) { return [k, x]; }), col = [0, 1, 2, 3].map(function (x) { return [x, k]; }); T.at(4, 'Now ' + N[k] + ' is allowed as a stop. The blue row and column are the ways to and from ' + N[k] + '.', V(k, { look: row.concat(col) })); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { T.count('looks'); if (d[i][k] + d[k][j] < d[i][j]) { var old = S(d[i][j]); d[i][j] = d[i][k] + d[k][j]; T.count('improved'); T.at([7, 8], N[i] + ' to ' + N[j] + ' over ' + N[k] + ': ' + d[i][k] + ' + ' + d[k][j] + ' = ' + d[i][j] + ', better than ' + old + '.', V(k, { hot: [[i, j]], look: [[i, k], [k, j]] })); } } }
      T.at(9, 'All stops were allowed. These are the shortest distances.', V(-1, { ok: d.reduce(function (a, r, i) { return a.concat(r.map(function (_, j) { return [i, j]; })); }, []) }), { good: 1 }); T.done(d); } });

  /* A* on tiles */
  var RW = 5, CO = 9, WALL = { '2,4': 1, '3,4': 1 }, start = [2, 2], goal = [2, 7], TL = {}; function tx(c) { return (c - 4) * 1.15; } function tz(r) { return (r - 2) * 1.15 + 0.9; }
  for (var r = 0; r < RW; r++) for (var c = 0; c < CO; c++) { if (WALL[r + ',' + c]) TL['w' + r + c] = ['hedge', { x: tx(c), z: tz(r), s: 0.85, info: ['A hedge', 'No way through.'] }]; TL['t' + r + '_' + c] = ['t_tile', { x: tx(c), z: tz(r), y: 0.02, tint: 'cream', tag: '' }]; }
  TL.van = ['t_van', { x: tx(2), z: tz(2), y: 0.12, s: 0.5, tint: 'persimmon', ry: 1.57 }]; TL.goal = ['t_flag', { x: tx(7), z: tz(2), y: 0.1, s: 0.8, tint: 'red', tag: 'goal' }]; TL.card = ['t_card', { x: 4.5, z: 4.3, tint: 'plum', tag: 'looked at: 0', tone: 'plum' }];
  function search(h) { var best = {}, open = [], done = [], from = {}; best[start] = 0; open.push([h(start), 0, start]); while (open.length) { open.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2][0] - b[2][0] || a[2][1] - b[2][1]; }); var x = open.shift(), k = String(x[2]); if (done.some(function (d) { return String(d[0]) === k; })) continue; done.push([x[2], x[1]]); if (k === String(goal)) break; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var p = [x[2][0] + d[0], x[2][1] + d[1]]; if (p[0] < 0 || p[1] < 0 || p[0] >= RW || p[1] >= CO || WALL[p]) return; if (best[p] === undefined || x[1] + 1 < best[p]) { best[p] = x[1] + 1; from[p] = x[2]; open.push([x[1] + 1 + h(p), x[1] + 1, p]); } }); } var way = [], n = goal; while (n) { way.unshift(n); n = from[n]; } return { done: done, way: way }; }
  function rest(p) { return Math.abs(p[0] - goal[0]) + Math.abs(p[1] - goal[1]); }
  function show(S, h, words) { var steps = [], n = S.done.length, cut = [1, Math.round(n / 3), Math.round(2 * n / 3), n], last = 0; cut.forEach(function (m, i) { var d = {}; S.done.slice(last, m).forEach(function (x, j) { d['t' + x[0][0] + '_' + x[0][1]] = { tint: h ? 'teal' : 'lake', tag: h ? x[1] + '+' + rest(x[0]) : String(x[1]), wait: j / 14 }; }); last = m; d.card = { tag: 'looked at: ' + m }; steps.push({ t: words[i][0], p: words[i][1], line: h ? [1, 2] : [1], do: d }); }); var w = {}; S.way.forEach(function (p) { w['t' + p[0] + '_' + p[1]] = { tint: 'gold' }; }); w.van = { x: tx(7), z: tz(2) + 0.2, hop: 0.6 }; steps.push({ t: 'The way', p: words[4], do: w, out: (S.way.length - 1) + ' steps, ' + n + ' fields looked at' }); return steps; }
  var D0 = search(function () { return 0; }), D1 = search(rest);
  KT3D.lab('guided-van-3d', hh({ view: { dist: 13.6, pitch: 0.75, y: 0.4 }, actors: TL, scenes: [{ tab: 'Dijkstra', code: py`
f = g          # only the cost so far
`, start: ['From the van to the flag', 'The hedge is in the way. The number on a field is its distance from the van.'], steps: show(D0, false, [['The start', 'Take the field with the smallest number.'], ['In all directions', 'It also looks to the west, away from the flag.'], ['Around the hedge', 'Still like a ring that grows on all sides.'], ['There', 'Nearly every field was looked at.'], 'A shortest way, but much looking for it.']) },
    { tab: 'A*', code: py`
h = abs(row - goal_row) + abs(col - goal_col)      # an estimate of the rest
f = g + h
`, steps: show(D1, true, [['The start', 'Two numbers: 0 steps so far, plus 5 estimated.'], ['Towards the flag', 'Fields in the right direction have a smaller sum.'], ['Along the hedge', 'The estimate did not know about the hedge. So some detours are tried.'], ['There', 'Fewer fields than Dijkstra needed.'], 'The same length as before. The estimate was never too big, so the way is surely a shortest one.']) }] }));

  /* union-find */
  var U = { Ann: ['ann', -4.4, 1.6], Ben: ['ben', -2.6, 1.6], Cleo: ['cleo', -0.8, 1.6], Dan: ['postie', 1, 1.6], Eve: ['cleo', 2.8, 1.6], Finn: ['ben', 4.6, 1.6] }, UA = {}; Object.keys(U).forEach(function (k) { UA[k] = [U[k][0], { x: U[k][1], z: U[k][2], tag: k + ' ★', info: [k, 'A star means: the leader of a group.'] }]; }); ['Ben-Ann', 'Dan-Cleo', 'Cleo-Ann', 'Dan-Ann', 'Finn-Eve', 'Eve-Dan', 'Eve-Ann', 'Ben-Cleo', 'Dan-Eve', 'Cleo-Dan', 'Ann-Ben', 'Eve-Finn'].forEach(function (k) { var a = k.split('-'); UA[k] = ['link', { a: a[0], b: a[1], y: 1.1, tint: 'persimmon', vis: 0 }]; }); UA.card = ['t_card', { x: 0, z: 3.7, tint: 'plum', tag: '6 groups', tone: 'plum' }];
  function join(k, st) { var a = k.split('-'), o = {}; o[k] = { vis: 1 }; o[a[0]] = { tag: a[0] }; return Object.assign(o, st); } function at(n, x, z) { var o = {}; o[n] = { x: x, z: z, hop: 0.3 }; return o; }
  KT3D.lab('join-hands-3d', { set: 'square', view: { dist: 13.6, y: 1.1, pitch: 0.36 }, actors: UA, scenes: [{ tab: 'Join and ask', code: py`
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
# union: the leader of the small group points to the leader of the big one
`, start: ['Six people, six groups', 'Everybody is their own leader. An arrow will point towards the leader.'], steps: [{ t: 'Ann and Ben', p: 'Ben now points to Ann. One group less.', line: [6], do: join('Ben-Ann', { card: { tag: '5 groups' } }) }, { t: 'Cleo and Dan', p: 'Dan points to Cleo.', line: [6], do: join('Dan-Cleo', { card: { tag: '4 groups' } }) }, { t: 'Ben and Dan', p: 'Do not connect Ben and Dan! Go up to their <b>leaders</b>: Ann and Cleo. Cleo points to Ann.', line: [2, 3, 4, 6], do: join('Cleo-Ann', Object.assign(at('Cleo', -0.8, 0.4), at('Dan', 1, 1), { card: { tag: '3 groups' } })) }, { t: 'find(Dan)', p: 'Dan, Cleo, Ann. On the way Dan is turned and now points directly to Ann.', line: [2, 3, 4, 5], do: { 'Dan-Cleo': { vis: 0 }, 'Dan-Ann': { vis: 1, tint: 'gold' }, Dan: { idle: 'nod' }, card: { tag: 'leader: Ann' } } }, { t: 'Are Dan and Finn together?', p: 'The leader of Dan is Ann. The leader of Finn is Finn. So they are not.', do: { Dan: { idle: '' }, Ann: { idle: 'nod' }, Finn: { idle: 'nod' }, card: { tag: 'Ann or Finn: no' } }, out: 'False' }] },
    { tab: 'Without the tricks', code: py`
parent[find(a)] = find(b)      # always a joins b, without comparing sizes
`, set: Object.assign(at('Ann', -4.6, -0.6), at('Ben', -2.8, 0.1), at('Cleo', -1, 0.8), at('Dan', 0.8, 1.5), at('Eve', 2.6, 2.2), at('Finn', 4.4, 2.9), { card: { tag: 'one long chain' }, 'Ann-Ben': { vis: 1 }, 'Ben-Cleo': { vis: 1 }, 'Cleo-Dan': { vis: 1 }, 'Dan-Eve': { vis: 1 }, 'Eve-Finn': { vis: 1 }, Ann: { x: -4.6, z: -0.6, tag: 'Ann' }, Ben: { x: -2.8, z: 0.1, tag: 'Ben' }, Cleo: { x: -1, z: 0.8, tag: 'Cleo' }, Dan: { x: 0.8, z: 1.5, tag: 'Dan' }, Eve: { x: 2.6, z: 2.2, tag: 'Eve' } }), steps: [{ t: 'find(Ann)', p: 'Ann, Ben, Cleo, Dan, Eve, Finn: five steps for six people. With a million people it can be a million steps.', line: [1], do: { Ann: { idle: 'shake' }, 'Ann-Ben': { tint: 'red' }, 'Ben-Cleo': { tint: 'red' }, 'Cleo-Dan': { tint: 'red' }, 'Dan-Eve': { tint: 'red' }, 'Eve-Finn': { tint: 'red' }, card: { tag: '5 steps', tint: 'red', tone: 'red' } }, pop: ['red', 'A long chain', 'Let the <b>small</b> group join the big one, and make the ways shorter while you walk.', 0, 'With the tricks'] }] }] });

  /* Kruskal */
  var WP = { A: [-4.4, 0.8], B: [-0.6, -1.2], C: [-0.9, 2.2], D: [3.2, 0.1], E: [2.6, 3.4] }, WR = [['A', 'B', 4], ['A', 'C', 1], ['B', 'C', 2], ['B', 'D', 7], ['C', 'D', 3], ['D', 'E', 6], ['C', 'E', 5]], WA = TOWN.all(TOWN.map(WP, WR.map(function (r) { return r.slice(0, 2); }), { tint: 'cream', s: 0.85, link: 'line', info: ['A house', 'It needs a cable to the others.'] }), signs(WP, WR)); WR.forEach(function (r) { var k = r[0] + '-' + r[1]; WA[k][1].tint = 'grey'; WA[k][1].y = 0.3; WA[k + '+'] = ['road', { a: r[0], b: r[1], tint: 'gold', vis: 0 }]; }); WA.card = ['t_card', { x: -3.2, z: 3.6, tint: 'plum', tag: 'cost: 0', tone: 'plum' }];
  function lay(k, cost, tint) { var o = {}, a = k.split('-'); o[k + '+'] = { vis: 1 }; a.forEach(function (n) { o[n] = { tint: tint || 'teal' }; }); o.card = { tag: 'cost: ' + cost }; o['w' + k] = { tone: 'green' }; return o; }
  KT3D.lab('wiring-the-town-3d', hh({ actors: WA, scenes: [{ tab: 'Kruskal', code: py`
for price, a, b in sorted(cables):
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[ra] = rb
        net.append(a + b)
        total += price
`, start: ['Seven possible cables', 'Grey lines are possible. The gold numbers are the prices.'], steps: [{ t: '1: A-C', p: 'The cheapest of all.', line: [1, 2, 3, 4, 5, 6], do: lay('A-C', 1) }, { t: '2: B-C', p: 'B is new.', line: [1, 2, 3, 4, 5, 6], do: lay('B-C', 3) }, { t: '3: C-D', p: 'D is new.', line: [1, 2, 3, 4, 5, 6], do: lay('C-D', 6) }, { t: '4: A-B is skipped', p: 'A and B are already connected over C. The cable would only close a circle.', line: [1, 2, 3], do: { 'A-B': { tint: 'red' }, 'wA-B': { tone: 'red' } } }, { t: '5: C-E', p: 'E is new. Five houses, four cables: finished. The prices 6 and 7 are not needed.', line: [1, 2, 3, 4, 5, 6], do: lay('C-E', 11), out: "(11, ['AC', 'BC', 'CD', 'CE'])" }] },
    { tab: 'Without the check', code: py`
for price, a, b in sorted(cables)[:len(houses) - 1]:   # just the 4 cheapest
    net.append(a + b)
`, set: Object.assign({}, lay('A-C', 0), lay('B-C', 0), lay('C-D', 6)), steps: [{ t: 'The fourth cable: A-B', p: 'It is the next cheapest. Four cables are laid, and the money is gone.', line: [1, 2], do: Object.assign(lay('A-B', 10), { E: { tint: 'red', idle: 'shake' }, 'A-B+': { vis: 1, tint: 'red' }, 'wA-B': { tone: 'red' } }), pop: ['red', 'E has no connection', 'A, B and C are connected twice, and E is left out. Skip every cable that closes a circle.', 0, 'With the check'] }] }] }));

  /* max flow */
  var FP = { lake: [-4.6, 1], A: [-0.6, -0.9], B: [-0.6, 3], town: [4.2, 1] }, FL = { lake: ['t_water2', { x: -4.6, z: 1, s: 1.5, sz: 1.6, y: 0.06, tint: 'lake', tag: 'lake', info: ['The source', 'As much water as you like.'] }], A: ['t_node', { x: -0.6, z: -0.9, s: 1.1, tint: 'cream', tag: 'A' }], B: ['t_node', { x: -0.6, z: 3, s: 1.1, tint: 'cream', tag: 'B' }], town: ['t_house', { x: 4.2, z: 1, s: 1, tint: 'mustard', tag: 'town', info: ['The sink', 'All the water should arrive here.'] }], card: ['t_card', { x: 4.6, z: 3.8, tint: 'plum', tag: 'arrives: 0', tone: 'plum' }] }, CAP = { 'lake-A': 10, 'lake-B': 5, 'A-B': 4, 'A-town': 5, 'B-town': 8 };
  Object.keys(CAP).forEach(function (k) { var a = k.split('-'); FL[k] = ['road', { a: a[0], b: a[1], tint: 'grey' }]; FL['x' + k] = ['link', { a: a[0], b: a[1], y: 0.35, tint: 'oak' }]; var p = FP[a[0]], q = FP[a[1]]; FL['w' + k] = ['t_cube', { x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, y: 0.25, s: 0.14, tint: 'oak', tag: '0 / ' + CAP[k], tone: 'dark' }]; });
  function flow(m, sum) { var o = { card: { tag: 'arrives: ' + sum } }; Object.keys(m).forEach(function (k) { var full = m[k] === CAP[k]; o[k] = { tint: full ? 'persimmon' : 'lake' }; o['w' + k] = { tag: m[k] + ' / ' + CAP[k], tone: full ? 'red' : 'blue' }; }); return o; }
  function one(m, sum) { var o = { card: { tag: 'arrives: ' + sum } }; Object.keys(m).forEach(function (k) { o[k] = { tint: m[k] ? 'persimmon' : 'grey' }; o['w' + k] = { tag: m[k] + ' / 1', tone: m[k] ? 'red' : 'dark' }; }); return o; }
  KT3D.lab('pipes-3d', hh({ actors: FL, scenes: [{ tab: 'Fill the ways', code: py`
way = find_way_with_room(source, sink)
send = min(room[a][b] for a, b in way)
for a, b in way:
    room[a][b] -= send
    room[b][a] += send
total += send
`, start: ['Five pipes', '"0 / 10" means: 0 litres run, and 10 are possible.'], steps: [{ t: 'lake, A, town', p: 'The narrowest pipe allows <b>5</b>. A to town is full now (red).', line: [1, 2, 3, 4, 5, 6], do: flow({ 'lake-A': 5, 'A-town': 5 }, 5) }, { t: 'lake, B, town', p: 'Again <b>5</b>: the pipe from the lake to B is the limit.', line: [1, 2, 3, 4, 5, 6], do: flow({ 'lake-B': 5, 'B-town': 5 }, 10) }, { t: 'lake, A, B, town', p: 'There is still room for <b>3</b>: B to town has only 3 left.', line: [1, 2, 3, 4, 5, 6], do: flow({ 'lake-A': 8, 'A-B': 3, 'B-town': 8 }, 13) }, { t: 'No way left', p: 'Both pipes into the town are full: 5 + 8 = <b>13</b>. This is the minimum cut. More is impossible.', line: [1], do: { 'A-town': { idle: 'glow' }, 'B-town': { idle: 'glow' }, town: { idle: 'glow' } }, out: '13' }] },
    { tab: 'Taking back', code: py`
room[b][a] += send        # this line makes it possible
`, set: one({ 'lake-A': 0, 'lake-B': 0, 'A-B': 0, 'A-town': 0, 'B-town': 0 }, 0), start: ['Now every pipe carries 1 litre', 'Two litres are possible: one over A and one over B.'], steps: [{ t: 'A bad first choice', p: 'The first litre goes lake, A, B, town. Three pipes are full.', do: one({ 'lake-A': 1, 'A-B': 1, 'B-town': 1 }, 1) }, { t: 'Stuck?', p: 'The second litre comes to B. But B to town is full.', do: Object.assign(one({ 'lake-B': 1 }, 1), { B: { idle: 'shake', tint: 'red' } }) }, { t: 'Take one back', p: 'The way back from B to A has room for 1. So the first litre stays at A and goes straight to the town, and the second one takes its place at B.', line: [1], do: Object.assign(one({ 'A-B': 0, 'A-town': 1 }, 2), { B: { idle: '', tint: 'cream' }, 'wA-B': { tag: 'taken back', tone: 'gold' } }), out: '2' }] },
    { tab: 'Pairs', code: py`
pipes = {("source", worker): 1, (worker, job): 1, (job, "sink"): 1}
`, set: { lake: { tag: 'source' }, town: { tag: 'sink' }, A: { tag: 'Ann' }, B: { tag: 'paint the door' }, 'wlake-A': { tag: '1' }, 'wA-B': { tag: 'can do it' }, 'wB-town': { tag: '1' }, 'lake-B': { vis: 0 }, 'xlake-B': { vis: 0 }, 'wlake-B': { vis: 0 }, 'A-town': { vis: 0 }, 'xA-town': { vis: 0 }, 'wA-town': { vis: 0 }, card: { tag: 'pairs: 0' } }, steps: [{ t: 'One litre is one pair', p: 'Every worker gets at most 1 litre, and every job passes on at most 1. So the maximum flow is the biggest number of pairs.', line: [1], do: { 'lake-A': { tint: 'lake' }, 'A-B': { tint: 'lake' }, 'B-town': { tint: 'lake' }, card: { tag: 'pairs: 1' } } }] }] }));

  KTINFO.sheet('algorithm-map', { title: 'The map of graph algorithms', sub: 'V is the number of nodes, E the number of edges.', c: 'plum', blocks: [
    { title: 'What are you looking for?', path: [['The way with the fewest steps', 'BFS', '`O(V + E)`'], ['The cheapest way, no negative costs', 'Dijkstra', '`O((V + E) log V)`'], ['The cheapest way, and you can estimate the rest', 'A*', 'Like Dijkstra, but fewer looks'], ['The cheapest way with negative costs', 'Bellman-Ford', '`O(V · E)`, also finds negative circles'], ['All pairs in a small graph', 'Floyd-Warshall', '`O(V³)`']] },
    { title: 'Not a way, but something else', c: 'teal', path: [['A cheap net that connects all', 'Kruskal or Prim', '`O(E log V)`'], ['An order for tasks', 'Topological sort', '`O(V + E)`'], ['Groups that hang together', 'BFS, DFS or union-find', 'Union-find if new edges arrive'], ['Circles, bridges, strong parts', 'DFS', '`O(V + E)`'], ['The most that fits through, or pairs', 'Maximum flow', 'Edmonds-Karp']] },
    { title: 'What a way can cost', cards: [{ op: 'Sum', text: 'Minutes, kilometres, money.', code: 'new = value + w' }, { op: 'Maximum', text: 'The steepest step, the highest toll.', code: 'new = max(value, w)' }, { op: 'Product', text: 'Chances between 0 and 1. Take the biggest first.', code: 'new = value * p' }] },
    { title: 'How big can the graph be? (about one second in a fast language)', c: 'moss', list: [['Up to 400 nodes', 'Floyd-Warshall'], ['Up to some thousands of nodes and edges', 'Bellman-Ford'], ['Up to about a million edges', 'Dijkstra, Kruskal'], ['Several millions', 'BFS, DFS, topological sort']] }, { note: 'If extra rules exist, such as "at most 3 stops", make them part of the node: (place, stops left).' }] });

  KTLAB.predict('which-graph-method', [
    { q: 'Find the cheapest set of roads to clear of snow, so that every village can be reached.', options: ['Dijkstra from the biggest village', 'Minimum spanning tree', 'Topological sort'], answer: 1, why: 'A net that connects all, with the smallest sum. Not the shortest ways from one place.' },
    { q: 'A game figure on a map of 1000 × 1000 fields walks to a point that the player clicked.', options: ['A* with the city block distance', 'Floyd-Warshall', 'Bellman-Ford'], answer: 0, why: 'One start, one goal, and a good estimate. Floyd-Warshall would need a million nodes to the power of 3.' },
    { q: 'Every train ride counts as one change. Fewest changes from Bern to Oslo?', options: ['Dijkstra with kilometres', 'Kruskal', 'BFS'], answer: 2, why: 'All edges count the same.' },
    { q: 'Some rides give you money back. What is the cheapest trip?', options: ['Dijkstra', 'Bellman-Ford', 'BFS'], answer: 1, why: 'Money back is a negative cost. Dijkstra could finish a place too early.' },
    { q: '40 nurses, 40 shifts, and a list of who can work when. How many shifts can be filled?', options: ['Maximum flow with capacity 1 (matching)', 'Two colours', 'Union-find'], answer: 0, why: 'Pairs between two sides. Two colours only tells you that there are two sides.' },
    { q: 'Friend requests are accepted all day long. Again and again: are these two people connected?', options: ['A new DFS for each question', 'Union-find', 'Dijkstra'], answer: 1, why: 'Groups only grow, and there are many questions in between.' }]);
})();
