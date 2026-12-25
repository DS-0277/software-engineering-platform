/* Chapter 14: Graphs */
(function () {
  function hh(o) { return Object.assign({ set: 'townmap', view: { dist: 13.6, pitch: 0.62, y: 0.6 } }, o); }
  /* the town of the chapter: Ann Ben Cleo Dan Eve Finn */
  var N = { Ann: [-4.4, 0.6], Ben: [-1.5, -1.3], Cleo: [-1.6, 2.4], Dan: [1.6, 0.1], Eve: [1.9, 3], Finn: [4.6, 0.6] }, R = [['Ann', 'Ben'], ['Ann', 'Cleo'], ['Ben', 'Dan'], ['Cleo', 'Dan'], ['Cleo', 'Eve'], ['Dan', 'Finn']], HI = ['A house', 'A node of the graph. The roads are the edges.'];
  function road(t) { return { tint: t }; }
  var M = TOWN.map(N, R, { tint: 'cream', info: HI, s: 0.85 });
  M.van = ['t_van', { x: -4.4, z: 1.9, s: 0.7, tint: 'persimmon', tag: 'post van' }]; M.card = ['t_card', { x: 4.7, z: 3.4, tint: 'plum', tag: '6 nodes, 6 edges', tone: 'plum' }];
  var arrows = { oa: ['link', { a: 'Ann', b: 'Ben', y: 0.35, tint: 'persimmon', vis: 0 }], ob: ['link', { a: 'Ben', b: 'Dan', y: 0.35, tint: 'persimmon', vis: 0 }], oc: ['link', { a: 'Dan', b: 'Cleo', y: 0.35, tint: 'persimmon', vis: 0 }], od: ['link', { a: 'Cleo', b: 'Ann', y: 0.35, tint: 'persimmon', vis: 0 }], oe: ['link', { a: 'Cleo', b: 'Eve', y: 0.35, tint: 'persimmon', vis: 0 }], of: ['link', { a: 'Dan', b: 'Finn', y: 0.35, tint: 'persimmon', vis: 0 }] }, W = {};
  [['Ann', 'Ben', 5], ['Ann', 'Cleo', 4], ['Ben', 'Dan', 6], ['Cleo', 'Dan', 3], ['Cleo', 'Eve', 2], ['Dan', 'Finn', 7]].forEach(function (r) { var a = N[r[0]], b = N[r[1]]; W['w' + r[0] + '-' + r[1]] = ['t_cube', { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, s: 0.16, tint: 'oak', tag: r[2] + ' min', tone: 'gold', vis: 0 }]; });
  KT3D.lab('town-map-3d', hh({ actors: TOWN.all(M, arrows, W), scenes: [{ tab: 'Nodes and edges', code: py`
town = {"Ann": ["Ben", "Cleo"], "Ben": ["Ann", "Dan"], ...}
`, start: ['Parcel Town as a graph', 'Six houses are the nodes, six roads are the edges.'], steps: [{ t: 'Neighbours of Cleo', p: 'Ann, Dan and Eve. So Cleo has <b>degree 3</b>.', do: { Cleo: { idle: 'glow', tint: 'mustard' }, 'Ann-Cleo': road('gold'), 'Cleo-Dan': road('gold'), 'Cleo-Eve': road('gold'), card: { tag: 'degree 3' } } }, { t: 'A path', p: 'Ann, Cleo, Dan, Finn: three edges.', do: { Cleo: { idle: '', tint: 'cream' }, 'Cleo-Eve': road('oak'), 'Dan-Finn': road('gold'), van: { x: 4.6, z: 1.8, hop: 0.4 }, card: { tag: 'length 3' } } }, { t: 'A cycle', p: 'Ann, Ben, Dan, Cleo and back to Ann. A tree has no such circle.', do: { 'Dan-Finn': road('oak'), 'Ann-Ben': road('red'), 'Ben-Dan': road('red'), 'Cleo-Dan': road('red'), 'Ann-Cleo': road('red'), card: { tag: 'a cycle' } } }] },
    { tab: 'One-way streets', code: py`
town = {"Ann": ["Ben"], "Ben": ["Dan"], "Dan": ["Cleo", "Finn"], ...}
`, set: TOWN.each(Object.keys(arrows), { vis: 1 }), steps: [{ t: 'Directed', p: 'Now each edge has a direction. From Ann you can drive to Ben, but not back the same way.', do: { oa: { tint: 'gold' }, card: { tag: 'directed' } } }, { t: 'From Finn you cannot leave', p: 'All arrows at Finn come in. Ann can reach Finn, but Finn can reach nobody.', do: { Finn: { tint: 'red', idle: 'shake' } }, pop: ['red', 'No way out', 'In a directed graph, "I can reach you" does not mean "you can reach me".', 0, 'Both directions'] }] },
    { tab: 'With minutes', code: py`
town = {"Ann": {"Ben": 5, "Cleo": 4}, "Ben": {"Ann": 5, "Dan": 6}, ...}
`, set: TOWN.each(Object.keys(W), { vis: 1 }), steps: [{ t: 'Weighted', p: 'Each road has a number. From Ann to Dan: over Ben it is 5 + 6 = <b>11</b> minutes.', do: { 'Ann-Ben': road('red'), 'Ben-Dan': road('red'), card: { tag: '11 minutes' } } }, { t: 'The other way', p: 'Over Cleo it is 4 + 3 = <b>7</b> minutes. Both ways have two edges, but they are not equally long.', do: { 'Ann-Cleo': road('gold'), 'Cleo-Dan': road('gold'), card: { tag: '7 minutes' } } }] }] }));

  KTINFO.sheet('three-ways-to-store', { title: 'Three ways to store the same town', sub: 'Four houses, A to D. The roads: A-B, B-C, C-A, C-D.', c: 'lake', blocks: [
    { title: 'The three forms', cards: [{ op: 'Edge list', text: 'Only the roads, one after the other.', code: '[("A", "B"),\n ("B", "C"),\n ("C", "A"),\n ("C", "D")]', res: 'Good for reading files and for sorting roads' }, { op: 'Matrix', text: 'A table with a box for each pair.', code: '   A B C D\nA  0 1 1 0\nB  1 0 1 0\nC  1 1 0 1\nD  0 0 1 0', res: 'Good for small or dense graphs' }, { op: 'Lists', text: 'The neighbours of each house.', code: '{"A": ["B", "C"],\n "B": ["A", "C"],\n "C": ["A", "B", "D"],\n "D": ["C"]}', res: 'The usual way' }] },
    { title: 'What does it cost?', c: 'teal', head: ['Question', 'Edge list', 'Matrix', 'Lists'], table: [['Space', '`O(E)`', '`O(V²)`', '`O(V + E)`'], ['Is there a road A-B?', '`O(E)`', '`O(1)`', '`O(degree)`, with sets `O(1)`'], ['All neighbours of A', '`O(E)`', '`O(V)`', '`O(degree)`'], ['Visit everything', '`O(V · E)`', '`O(V²)`', '`O(V + E)`']] },
    { title: 'A town with 10,000 houses and 30,000 roads', c: 'persimmon', bars: [['Edge list', 30, '30 thousand entries'], ['Lists', 70, '70 thousand entries'], ['Matrix', 100000, '100 million boxes, nearly all 0']], unit: ' thousand' },
    { title: 'Which one do I take?', path: [['Do I need the neighbours again and again?', 'Lists', 'Nearly always the right choice'], ['Is the graph small or dense, and do I ask "is there an edge?"', 'Matrix', 'Also for distances between all pairs'], ['Do I only walk once through all edges?', 'Edge list', 'For example to sort them by length'], ['Can I compute the neighbours?', 'Store nothing', 'Mazes, chess boards, puzzles']] }, { note: 'When you read "graph" in this course without another word, it means a dictionary with lists of neighbours.' }] });

  /* news: breadth first */
  function Q(t) { return { queue: { tag: t } }; } function heard(n, k, from) { var o = {}; o[n] = { tint: ['persimmon', 'mustard', 'teal', 'lake'][k], tag: n + ': ' + k, idle: 'glow' }; if (from) o[from + '-' + n] = road('gold'); return o; }
  function quiet(ns) { return TOWN.each(ns, { idle: '' }); }
  var NB = TOWN.map(N, R, { tint: 'cream', info: HI, s: 0.85 }); NB.queue = ['t_plank', { x: 0, z: 4.1, sx: 6, tint: 'oak', tag: 'queue: Ann', tone: 'plum', info: ['The queue', 'Who tells the neighbours next? The one who has waited longest.'] }];
  KT3D.lab('news-spreads-3d', hh({ actors: NB, scenes: [{ tab: 'With a queue', code: py`
node = queue.popleft()
for near in graph[node]:
    if near not in distance:
        distance[near] = distance[node] + 1
        queue.append(near)
`, set: heard('Ann', 0), start: ['Ann has news', 'The number behind a name is the minute in which the house hears it.'], steps: [{ t: 'Ann tells her neighbours', p: 'Ben and Cleo hear it in minute <b>1</b>, and go to the end of the queue.', line: [1, 2, 3, 4, 5], do: Object.assign(quiet(['Ann']), heard('Ben', 1, 'Ann'), heard('Cleo', 1, 'Ann'), Q('queue: Ben, Cleo')) }, { t: 'Ben tells Dan', p: 'Ann knows it already. Dan hears it in minute <b>2</b>.', line: [1, 2, 3, 4, 5], do: Object.assign(quiet(['Ben', 'Cleo']), heard('Dan', 2, 'Ben'), Q('queue: Cleo, Dan')) }, { t: 'Cleo tells Eve', p: 'Ann and Dan know it already. Eve hears it in minute <b>2</b>.', line: [1, 2, 3, 4, 5], do: Object.assign(quiet(['Dan']), heard('Eve', 2, 'Cleo'), Q('queue: Dan, Eve')) }, { t: 'Dan tells Finn', p: 'Minute <b>3</b>. Now everybody knows it.', line: [1, 2, 3, 4, 5], do: Object.assign(quiet(['Eve']), heard('Finn', 3, 'Dan'), Q('queue: Eve, Finn')) }, { t: 'The shortest path', p: 'Go back along the gold roads from Finn: Dan, Ben, Ann. Three roads, and there is no shorter way.', do: Object.assign(quiet(['Finn']), { 'Ann-Cleo': road('oak'), 'Cleo-Eve': road('oak') }, Q('queue: empty')), out: "['Ann', 'Ben', 'Dan', 'Finn']" }] },
    { tab: 'Without marks', code: py`
node = queue.popleft()
for near in graph[node]:
    queue.append(near)         # everybody, every time
`, set: heard('Ann', 0), steps: [{ t: 'Ann tells Ben and Cleo', p: 'So far, so good.', line: [1, 2, 3], do: Object.assign(heard('Ben', 1, 'Ann'), heard('Cleo', 1, 'Ann'), Q('queue: Ben, Cleo')) }, { t: 'Ben tells Ann again', p: 'Ann is in the queue a second time, and will tell Ben again, who tells Ann again.', line: [2, 3], do: Object.assign({ Ann: { tint: 'red', idle: 'shake' }, 'Ann-Ben': road('red') }, Q('queue: Cleo, Ann, Dan, ...')), pop: ['red', 'It never ends', 'The queue only grows. Remember who has heard the news: <b>if near not in distance</b>.', 0, 'With marks'] }] }] }));

  /* the explorer: depth first */
  var CV = { A: [-4.3, 1.2], B: [-1.4, -0.6], C: [-1.6, 3], D: [1.4, -1.5], E: [1.8, 1], F: [4.3, 2.8] }, CR = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['E', 'F']];
  var X = TOWN.map(CV, CR, { part: 't_node', tint: 'cream', s: 1.2, info: ['A cave', 'A node. The ways between the caves are edges.'] }); X.bot = ['bot', { x: -4.3, z: 1.9, s: 0.62, info: ['The explorer', 'Carries a long string.'] }]; X.str = ['t_plank', { x: 0, z: 4.3, sx: 5, tint: 'oak', tag: 'string: A', tone: 'plum', info: ['The string is a stack', 'It leads from the start to the explorer.'] }];
  function go(n, s, o) { var r = { bot: { x: CV[n][0], z: CV[n][1] + 0.7, hop: 0.4 }, str: { tag: 'string: ' + s } }; return Object.assign(r, o); } function sn(n, t, i) { var o = {}; o[n] = { tint: t || 'teal', idle: i || '' }; return o; }
  KT3D.lab('explorers-string-3d', hh({ actors: X, scenes: [{ tab: 'With a string', code: py`
def explore(graph, node, seen):
    seen.append(node)
    for near in graph[node]:
        if near not in seen:
            explore(graph, near, seen)
`, set: sn('A'), start: ['At the entrance', 'The explorer always takes the first way that is new.'], steps: [{ t: 'A to B', p: 'B comes first in the list of A.', line: [3, 4, 5], do: go('B', 'A, B', Object.assign(sn('B'), { 'A-B': road('gold') })) }, { t: 'B to D', p: 'A is known, so take D.', line: [3, 4, 5], do: go('D', 'A, B, D', Object.assign(sn('D'), { 'B-D': road('gold') })) }, { t: 'A dead end', p: 'D has only B. Follow the string back to B.', line: [3], do: go('B', 'A, B', { 'B-D': road('oak') }) }, { t: 'B to E', p: 'The next new way from B.', line: [3, 4, 5], do: go('E', 'A, B, E', Object.assign(sn('E'), { 'B-E': road('gold') })) }, { t: 'E to F', p: 'Deeper.', line: [3, 4, 5], do: go('F', 'A, B, E, F', Object.assign(sn('F'), { 'E-F': road('gold') })) }, { t: 'F to C', p: 'The string is at its longest now: 5 caves. And C is next to the entrance! DFS does not find the shortest way.', line: [3, 4, 5], do: go('C', 'A, B, E, F, C', Object.assign(sn('C'), { 'C-F': road('gold') })) }, { t: 'All the way back', p: 'C has only known neighbours, and so have F, E, B and A. The string is rolled up again.', do: go('A', 'A', { 'C-F': road('oak'), 'E-F': road('oak'), 'B-E': road('oak'), 'A-B': road('oak') }), out: "['A', 'B', 'D', 'E', 'F', 'C']" }] },
    { tab: 'Too deep', code: py`
cave = {i: [i + 1] for i in range(100_000)}
explore(cave, 0, [])          # a call inside a call inside a call
`, set: go('F', '0, 1, 2, 3, ... 998'), steps: [{ t: 'A very long cave', p: 'Each cave is one more function call that waits for the next one.', line: [2], do: { F: { tint: 'red', idle: 'shake' }, bot: { idle: 'shake' } }, pop: ['red', 'RecursionError', 'Python stops at about 1000 calls inside each other. Use <b>your own stack</b> for deep graphs.', 0, 'A small cave'] }] }] }));

  /* flood */
  ALGO.player('flood-the-map', { inputs: [['grid', 'Click a field: land or water', '##..# #...# ..#.. .##.# ....#', { kind: 'grid' }]], presets: [['One big island', { grid: '##### #...# #.#.# #...# #####' }], ['Only corners touch', { grid: '#.#.# .#.#. #.#.# .#.#. #.#.#' }]], call: 'count_islands({grid})', code: py`
def count_islands(grid):
    rows, cols = len(grid), len(grid[0])
    seen, islands = set(), 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "#" or (r, c) in seen:
                continue
            islands += 1
            seen.add((r, c))
            stack = [(r, c)]
            while stack:
                y, x = stack.pop()
                for p in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= p[0] < rows and 0 <= p[1] < cols and grid[p[0]][p[1]] == "#" and p not in seen:
                        seen.add(p)
                        stack.append(p)
    return islands
`, run: function (T, v) { var g = v.grid, R = g.length, C = g[0].length, no = {}, n = 0; function V(hot, look) { return [{ grid: g.map(function (row, r) { return row.map(function (x, c) { return no[r + ',' + c] || (x === '#' ? 'land' : ''); }); }), edit: 'grid', hot: hot || [], look: look || [], ok: Object.keys(no).map(function (k) { return k.split(',').map(Number); }) }]; } T.count('islands', 0); T.at([1, 2, 3], 'Look at one field after the other.', V());
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) { if (g[r][c] !== '#') continue; if (no[r + ',' + c]) continue; n++; T.count('islands'); no[r + ',' + c] = String(n); T.at([8, 9, 10], 'New land at row ' + r + ', column ' + c + '. This is island number ' + n + '.', V([[r, c]])); var st = [[r, c]]; while (st.length) { var p = st.pop(), add = []; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var y = p[0] + d[0], x = p[1] + d[1]; if (y >= 0 && x >= 0 && y < R && x < C && g[y][x] === '#' && !no[y + ',' + x]) { no[y + ',' + x] = String(n); st.push([y, x]); add.push([y, x]); } }); T.at([12, 13, 14, 15, 16], add.length ? 'The water runs from here to ' + add.length + (add.length === 1 ? ' more field.' : ' more fields.') : 'Nothing new around this field.', V([p], add)); } }
      T.at(17, n + (n === 1 ? ' island.' : ' islands.') + ' Fields that touch only at a corner do not hang together.', V(), { good: 1 }); T.done(n); } });

  /* click a graph in the lab */
  function clickable(svg, names, fn, say) { [].forEach.call(svg.querySelectorAll('rect.al-node'), function (r, i) { var t = r.nextSibling, n = names[i]; r.style.cursor = t.style.cursor = 'pointer'; r.setAttribute('tabindex', '0'); r.setAttribute('role', 'button'); r.setAttribute('aria-label', say(n)); r.onclick = t.onclick = function () { fn(n); }; r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(n); } }; }); }
  KTLAB.custom('colour-the-houses', function (box) {
    var T = [['Town 1', { A: [10, 20], B: [45, 5], C: [90, 25], D: [75, 90], E: [25, 90] }, [['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'E'], ['A', 'D']]], ['Town 2', { A: [8, 50], B: [35, 8], C: [35, 92], D: [65, 8], E: [65, 92], F: [92, 50] }, [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F'], ['B', 'E'], ['C', 'D']]], ['Town 3', { A: [50, 4], B: [92, 40], C: [76, 95], D: [24, 95], E: [8, 40] }, [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'A']]]];
    var cur = 0, col = {}; box.classList.add('al'); var seg = KTLAB.seg(T.map(function (t) { return t[0]; }), function (i) { cur = i; col = {}; draw(); }), st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card', 'aria-live': 'polite' }); seg.set(0);
    [seg, st, note, el('div', { class: 'kl-row' }, [KTLAB.btn('Colour the neighbours for me', auto), KTLAB.btn('Start again', function () { col = {}; draw(); })])].forEach(function (e) { box.appendChild(e); });
    var NEXT = { '': 'gc-blue', 'gc-blue': 'gc-orange', 'gc-orange': '' };
    function auto() { var t = T[cur], names = Object.keys(t[1]), changed = false; if (!names.some(function (n) { return col[n]; })) { col.A = 'gc-blue'; changed = true; } else t[2].slice().forEach(function (e) { [[0, 1], [1, 0]].forEach(function (k) { var a = e[k[0]], b = e[k[1]]; if (!changed && col[a] && !col[b]) { col[b] = NEXT[col[a]] || 'gc-blue'; if (col[a] === 'gc-orange') col[b] = 'gc-blue'; changed = true; } }); }); draw(); }
    function draw() { var t = T[cur], names = Object.keys(t[1]), bad = [], left = names.filter(function (n) { return !col[n]; }).length; t[2].forEach(function (e) { if (col[e[0]] && col[e[0]] === col[e[1]]) bad.push(e[0] + '-' + e[1]); }); st.innerHTML = ''; var d = ALGO.draw({ graph: { n: t[1], e: t[2], ratio: 0.5 }, colour: col, notes: names.reduce(function (o, n) { if (col[n]) o[n] = col[n].slice(3); return o; }, {}), eh: bad, label: 'Click a house: blue, orange, no colour' }, Math.max(280, st.clientWidth - 28)); st.appendChild(d);
      clickable(d, names, function (n) { col[n] = NEXT[col[n] || '']; draw(); }, function (n) { return 'House ' + n + ', ' + (col[n] ? col[n].slice(3) : 'no colour'); });
      note.innerHTML = '<p>' + (bad.length ? 'Same colour on both ends of the road ' + bad.map(function (b) { return '<b>' + b + '</b>'; }).join(' and ') + '.' + (cur === 2 ? ' This town is a circle with <b>5</b> houses. An odd circle can never be painted in two colours. Try as long as you like!' : ' Change one of them, and then follow the roads from there.') : left ? left + (left === 1 ? ' house is' : ' houses are') + ' still without a colour. Neighbours must be different.' : '<b>Done.</b> Every road goes from blue to orange. This graph is bipartite.') + '</p>'; }
    draw(); setTimeout(draw, 0);   // once more when the width is known
  });

  /* which road matters */
  KTLAB.custom('which-road-matters', function (box) {
    var P = { A: [6, 15], B: [6, 85], C: [30, 50], D: [55, 50], E: [80, 10], F: [96, 60], G: [72, 95] }, E = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'D'], ['D', 'G']], names = Object.keys(P), closed = null, foundE = {}, foundN = {}; box.classList.add('al');
    var st = el('div', { class: 'al-stage' }), roads = el('div', { class: 'kl-row' }), note = el('div', { class: 'kl-card', 'aria-live': 'polite' }), goals = el('ol', { class: 'kl-goals' });
    [st, roads, el('div', { class: 'kl-two' }, [note, goals]), el('div', { class: 'kl-row' }, [KTLAB.btn('Open everything', function () { closed = null; draw(); })])].forEach(function (e) { box.appendChild(e); });
    function parts() { var seen = {}, out = []; names.forEach(function (s) { if (seen[s] || s === closed) return; var g = [], k = [s]; seen[s] = 1; while (k.length) { var n = k.pop(); g.push(n); E.forEach(function (e) { if (e.join('-') === closed) return; [[0, 1], [1, 0]].forEach(function (d) { if (e[d[0]] === n && !seen[e[d[1]]] && e[d[1]] !== closed) { seen[e[d[1]]] = 1; k.push(e[d[1]]); } }); }); } out.push(g.sort()); }); return out; }
    function pick(x) { closed = closed === x ? null : x; draw(); }
    function draw() { var p = parts(), cut = closed && p.length > 1, isE = closed && closed.length > 1; if (cut) (isE ? foundE : foundN)[closed] = 1; var colour = {}; p.forEach(function (g, i) { g.forEach(function (n) { colour[n] = p.length > 1 ? ['gc-blue', 'gc-orange', 'gc-green'][i] : ''; }); }); st.innerHTML = '';
      var d = ALGO.draw({ graph: { n: P, e: E, ratio: 0.46 }, colour: colour, dim: closed && !isE ? [closed] : [], edim: E.map(function (e) { return e.join('-'); }).filter(function (k) { return k === closed || !isE && closed && k.indexOf(closed) >= 0; }), eok: Object.keys(foundE).filter(function (k) { return k !== closed; }), label: 'Click a house to close it. Use the buttons for the roads.' }, Math.max(280, st.clientWidth - 28)); st.appendChild(d); clickable(d, names, pick, function (n) { return 'House ' + n + (closed === n ? ', closed' : ''); });
      roads.innerHTML = ''; E.forEach(function (e) { var k = e.join('-'), b = KTLAB.btn(k, function () { pick(k); }, closed === k ? 'run' : ''); b.setAttribute('aria-pressed', String(closed === k)); roads.appendChild(b); });
      note.innerHTML = '<p>' + (!closed ? 'Everything is open, and everybody can reach everybody.' : cut ? '<b>Without ' + (isE ? 'the road ' : 'house ') + closed + '</b> the town falls apart: ' + p.map(function (g) { return g.join(' '); }).join(' | ') + '. So it is a ' + (isE ? '<b>bridge</b>.' : '<b>cut node</b>.') : 'Without ' + (isE ? 'the road ' : 'house ') + closed + ' the others can still reach each other. ' + (isE ? 'There is a way round.' : '')) + '</p>';
      goals.innerHTML = ''; [['Bridges found: ' + Object.keys(foundE).length + ' of 2', Object.keys(foundE).length === 2], ['Cut nodes found: ' + Object.keys(foundN).length + ' of 2', Object.keys(foundN).length === 2]].forEach(function (g) { goals.appendChild(el('li', { class: g[1] ? 'done' : '', text: g[0] })); }); }
    draw(); setTimeout(draw, 0);   // once more when the width is known
  });

  /* assembly line */
  var AP = { pack: [-4.4, 1], seal: [-1.4, -0.9], weigh: [-1.4, 2.6], label: [1.6, 0.9], send: [4.6, 0.9] }, AE = [['pack', 'seal'], ['pack', 'weigh'], ['seal', 'label'], ['weigh', 'label'], ['label', 'send']], waits = { pack: 0, seal: 1, weigh: 1, label: 2, send: 1 }, AS = {}, PT = { pack: 't_parcel', seal: 't_stamp', weigh: 'press', label: 'desk', send: 'belt' };
  Object.keys(AP).forEach(function (k) { AS[k] = ['table', { x: AP[k][0], z: AP[k][1], s: 0.95, tag: k + ': ' + waits[k], tagY: 0.55, tone: waits[k] ? 'dark' : 'green', info: ['Task: ' + k, 'The number shows how many other tasks must be finished first.'] }]; AS['m' + k] = ['t_marker', { x: AP[k][0] + 0.55, z: AP[k][1], y: 0, s: 0.8, tint: waits[k] ? 'red' : 'moss' }]; });
  AE.forEach(function (e) { AS[e.join('-')] = ['link', { a: e[0], b: e[1], y: 0.6, tint: 'oak' }]; }); AS.box = ['t_parcel', { x: -4.4, y: 0.85, z: 1, s: 0.55, tint: 'mustard' }]; AS.card = ['t_card', { x: 4.2, z: 3.3, tint: 'plum', tag: 'ready: pack', tone: 'plum' }]; AS.bot = ['bot', { x: -4.9, z: 3.2, s: 0.8 }];
  function done(k, open, ready) { var o = {}; o[k] = { tone: 'teal', tag: k + ' ✓', idle: '' }; o['m' + k] = { tint: 'teal' }; Object.keys(open).forEach(function (n) { o[n] = { tag: n + ': ' + open[n], tone: open[n] ? 'dark' : 'green', idle: open[n] ? '' : 'glow' }; o['m' + n] = { tint: open[n] ? 'red' : 'moss' }; o[k + '-' + n] = { tint: 'grey', vis: 0.35 }; }); o.box = { x: AP[k][0], z: AP[k][1], hop: 0.6 }; o.card = { tag: 'ready: ' + ready }; return o; }
  KT3D.lab('assembly-line-3d', { set: 'depot', view: { dist: 14, y: 0.6, pitch: 0.45 }, actors: AS, scenes: [{ tab: 'In order', code: py`
while ready:
    task = ready.popleft()
    order.append(task)
    for later in after[task]:
        waits[later] -= 1
        if waits[later] == 0:
            ready.append(later)
`, start: ['Five tasks', 'Only "pack" waits for nothing. "label" waits for two.'], steps: [{ t: 'pack', p: 'seal and weigh do not wait any more.', line: [2, 3, 4, 5, 6, 7], do: done('pack', { seal: 0, weigh: 0 }, 'seal, weigh') }, { t: 'seal', p: 'label waits for one more: weigh.', line: [2, 3, 4, 5], do: done('seal', { label: 1 }, 'weigh') }, { t: 'weigh', p: 'Now label is ready.', line: [2, 3, 4, 5, 6, 7], do: done('weigh', { label: 0 }, 'label') }, { t: 'label', p: 'And that frees the last one.', line: [2, 3, 4, 5, 6, 7], do: done('label', { send: 0 }, 'send') }, { t: 'send', p: 'All five are in the list. Each one came after everything it needed.', line: [2, 3], do: done('send', {}, 'nothing'), out: "['pack', 'seal', 'weigh', 'label', 'send']" }] },
    { tab: 'A circle', code: py`
before = [("pack", "seal"), ("seal", "label"), ("label", "pack"), ...]
`, set: { pack: { tag: 'pack: 1', tone: 'dark' }, mpack: { tint: 'red' }, card: { tag: 'ready: nothing' } }, steps: [{ t: 'pack waits for label', p: 'Somebody wants the label inside the parcel. But label waits for seal, and seal waits for pack.', line: [1], do: { pack: { idle: 'shake', tone: 'red' }, seal: { idle: 'shake', tone: 'red' }, label: { idle: 'shake', tone: 'red' }, 'pack-seal': { tint: 'red' }, 'seal-label': { tint: 'red' } }, pop: ['red', 'Nothing can start', 'pack, seal and label wait for each other. In a cycle there is no order at all.', 0, 'Without the circle'] }] }] });

  KTLAB.predict('model-it', [
    { q: 'A knight on a chess board. What is the smallest number of moves from a1 to h8?', options: ['Nodes: fields. Edges: knight moves. BFS.', 'Nodes: moves. Edges: fields. DFS.', 'Nodes: chess pieces. Topological sort.'], answer: 0, why: 'Every move counts the same, and you want the fewest. That is BFS.' },
    { q: 'A spreadsheet: C1 = A1 + B1, and D1 = C1 * 2. In which order must the cells be computed?', options: ['Nodes: cells. Edge: A1 → C1. Topological sort.', 'Nodes: numbers. BFS from the biggest.', 'Two colours: cells with and without a formula.'], answer: 0, why: 'A cell must wait for the cells that it uses. A circle of formulas is an error.' },
    { q: 'You have a list of who called whom. How many separate groups are there?', options: ['Nodes: calls. Shortest path.', 'Nodes: people. Count connected parts.', 'Nodes: people. Topological sort.'], answer: 1, why: 'Start a new search at each person who was not visited. Count the starts.' },
    { q: 'Exams share students. Can all exams take place in only two time slots?', options: ['Nodes: exams. Edge: a shared student. Two colours.', 'Nodes: students. Edge: an exam. BFS.', 'Nodes: time slots. Find bridges.'], answer: 0, why: 'Two exams with a shared student must not be at the same time. Two slots are two colours.' },
    { q: 'Two jugs hold 3 and 5 litres. You can fill, empty and pour. Can you measure 4 litres?', options: ['Nodes: the jugs. Edge: a pipe.', 'Nodes: litres from 1 to 5.', 'Nodes: pairs (litres in jug 1, litres in jug 2). Edges: one action.'], answer: 2, why: 'A node is a whole situation, such as (3, 1). BFS finds the fewest actions.' },
    { q: 'Which single cable cuts off a part of the computers when it breaks?', options: ['Nodes: cables. Two colours.', 'Nodes: computers. Edges: cables. Find bridges.', 'Nodes: computers. Shortest path between all.'], answer: 1, why: 'A bridge is an edge without a way round.' }]);
})();
