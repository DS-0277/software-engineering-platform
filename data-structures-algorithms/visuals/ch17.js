/* Chapter 17: Backtracking and Games */
(function () {
  function hh(o) { return Object.assign({ set: 'townmap', view: { dist: 13.6, pitch: 0.75, y: 0.4 } }, o); }
  /* the maze */
  var MZ = ['...#....', '.#.#.##.', '.#...#..', '.###.#.#', '...#.#..'], A = {}; function x(c) { return (c - 3.5) * 1.15; } function z(r) { return (r - 2) * 1.15 + 0.9; } function id(r, c) { return 't' + r + c; }
  MZ.forEach(function (row, r) { row.split('').forEach(function (ch, c) { A[id(r, c)] = ch === '#' ? ['hedge', { x: x(c), z: z(r), info: ['A hedge', 'No way through.'] }] : ['t_tile', { x: x(c), z: z(r), y: 0.02, tint: 'cream' }]; }); });
  A.goal = ['t_flag', { x: x(7), z: z(4), y: 0.1, s: 0.8, tint: 'red', tag: 'goal' }]; A.bot = ['bot', { x: x(0), z: z(0), y: 0.1, s: 0.5, info: ['The clerk', 'Tries right, down, left, up, always in this order.'] }]; A.card = ['t_card', { x: -5.7, z: 3.4, tint: 'plum', tag: 'way: 1 field', tone: 'plum' }];
  function walk(cells, tint, n, o) { var d = {}; cells.forEach(function (p, i) { d[id(p[0], p[1])] = { tint: tint, wait: i * 0.08 }; }); if (n) d.card = { tag: 'way: ' + n + ' fields' }; return Object.assign(d, o); } function botAt(r, c, o) { return { bot: Object.assign({ x: x(c), z: z(r), hop: 0.5 }, o) }; }
  var W1 = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3], [2, 4]], W2 = [[3, 4], [4, 4]], W3 = [[1, 4], [0, 4], [0, 5], [0, 6], [0, 7]], W4 = [[1, 7], [2, 7], [2, 6], [3, 6], [4, 6], [4, 7]];
  KT3D.lab('hedge-maze-3d', hh({ actors: A, scenes: [{ tab: 'Backtracking', code: py`
way.append((y, x))        # choose
used.add((y, x))
if walk(y, x):            # explore
    return True
way.pop()                 # take back
`, set: { t00: { tint: 'mustard' } }, start: ['At the entrance', 'At each field: try right, then down, then left, then up.'], steps: [{ t: 'Walk', p: 'Right, right, then down, and on to the crossing in the middle. So far there was no real choice.', line: [1, 2, 3], do: Object.assign(walk(W1, 'mustard', 7), botAt(2, 4)) }, { t: 'Down first', p: '"Down" comes before "up" in the list. So the clerk tries it.', line: [1, 2, 3], do: Object.assign(walk(W2, 'mustard', 9), botAt(4, 4)) }, { t: 'A dead end', p: 'Hedges on all sides. Take the two fields back, and return to the crossing.', line: [5], do: Object.assign(walk(W2, 'grey', 7), botAt(2, 4)) }, { t: 'Now up', p: 'The next choice at the crossing.', line: [1, 2, 3], do: Object.assign(walk(W3, 'mustard', 12), botAt(0, 7)) }, { t: 'The goal', p: 'Every call returns True, so nothing is taken back any more. The yellow fields are the way.', line: [3, 4], do: Object.assign(walk(W4, 'mustard', 18), botAt(4, 7, { z: z(4) + 0.3 }), { goal: { idle: 'bob' } }), out: '18 fields' }] },
    { tab: 'Without step 5', code: py`
way.append((y, x))
used.add((y, x))
if walk(y, x):
    return True           # and no way.pop()
`, set: walk(W1.concat(W3, W4), 'mustard', 20, botAt(4, 7, { z: z(4) + 0.3 })), steps: [{ t: 'Look at the way', p: 'The two fields of the dead end are still in the list. The way jumps from the bottom back to the crossing.', do: walk(W2, 'red', 20, { t34: { tint: 'red', idle: 'shake' }, t44: { tint: 'red', idle: 'shake' } }), pop: ['red', 'This is not a way', 'Every choice that you make must be <b>taken back</b> when it leads nowhere.', 0, 'With step 5'] }] }] }));

  /* choice trees */
  function treePlayer(T, build, code) { var all = [], root = build(all), seen = {}, out = []; function V(n) { var path = []; for (var m = n; m; m = m.up) path.push(m.id); return [{ tree: root, hot: [n.id], look: path.slice(1), ok: all.filter(function (a) { return a.done; }).map(function (a) { return a.id; }).filter(function (i) { return i !== n.id && path.indexOf(i) < 0; }), dim: all.filter(function (a) { return !seen[a.id]; }).map(function (a) { return a.id; }), eh: path.slice(0, -1).map(function (p, i) { return path[i + 1] + '-' + p; }) }, { arr: out, idx: false, small: 1, label: 'found: ' + out.length }]; } return { root: root, seen: seen, out: out, V: V }; }
  function node(all, v, up) { var n = { v: v || '·', id: all.length, kids: [] }; Object.defineProperty(n, 'up', { value: up, enumerable: false }); all.push(n); if (up) up.kids.push(n); return n; }
  var LT = [['s', 'Letters', 'ABC', { kind: 'text', max: 3, need: 1 }]]; function differ(s) { if (new Set(s).size < s.length) throw 'Letters: use different letters.'; }
  ALGO.player('choice-tree-player', { inputs: LT, tabs: [{ tab: 'Subsets', call: '["".join(s) for s in subsets({s})]', code: py`
def subsets(items):
    out, chosen = [], []
    def go(i):
        if i == len(items):
            out.append(chosen[:])
            return
        chosen.append(items[i])
        go(i + 1)
        chosen.pop()
        go(i + 1)
    go(0)
    return out
`, run: function (T, v) { var s = v.s; differ(s); var P = treePlayer(T, function (all) { function mk(up, i, ch) { var n = node(all, ch, up); n.i = i; if (i < s.length) { mk(n, i + 1, ch + s[i]); mk(n, i + 1, ch); } return n; } return mk(null, 0, ''); }); T.count('calls', 0); (function go(n) { P.seen[n.id] = 1; T.count('calls'); if (n.i === s.length) { var ch = n.v === '·' ? '' : n.v; P.out.push(ch); n.done = 1; T.at([4, 5, 6], 'All letters are decided: ' + (ch || 'the empty set') + '.', P.V(n)); return; } T.at(3, 'What about ' + s[n.i] + '? First with it, then without it.', P.V(n)); T.at([7, 8], 'With ' + s[n.i] + '.', P.V(n)); go(n.kids[0]); T.at([9, 10], 'Back again. Take ' + s[n.i] + ' away. Now without it.', P.V(n)); go(n.kids[1]); })(P.root); T.at(12, P.out.length + ' subsets: 2 choices for each of ' + s.length + ' letters.', P.V(P.root), { good: 1 }); T.done(P.out); } },
    { tab: 'Combinations', inputs: [LT[0], ['k', 'How many', 2, { min: 1, max: 3 }]], call: '["".join(s) for s in combinations({s}, {k})]', code: py`
def combinations(items, k):
    out, chosen = [], []
    def go(start):
        if len(chosen) == k:
            out.append(chosen[:])
            return
        for i in range(start, len(items)):
            chosen.append(items[i])
            go(i + 1)
            chosen.pop()
    go(0)
    return out
`, run: function (T, v) { var s = v.s, k = v.k; differ(s); var P = treePlayer(T, function (all) { function mk(up, st, ch) { var n = node(all, ch, up); if (ch.length < k) for (var i = st; i < s.length; i++) mk(n, i + 1, ch + s[i]); return n; } return mk(null, 0, ''); }); T.count('calls', 0); (function go(n) { P.seen[n.id] = 1; T.count('calls'); if (n.v !== '·' && n.v.length === k) { P.out.push(n.v); n.done = 1; T.at([4, 5, 6], n.v + ' has ' + k + (k === 1 ? ' letter' : ' letters') + '. Store it.', P.V(n)); return; } if (!n.kids.length) T.at(7, 'No later letter is left. Go back.', P.V(n)); n.kids.forEach(function (c) { T.at([7, 8, 9], 'Add ' + c.v[c.v.length - 1] + '. Only letters after it may follow.', P.V(n)); go(c); T.at(10, 'Take ' + c.v[c.v.length - 1] + ' back.', P.V(n)); }); })(P.root); T.at(12, P.out.length + ' found. No pair appears twice, because we only look forward.', P.V(P.root), { good: 1 }); T.done(P.out); } },
    { tab: 'Permutations', call: '["".join(s) for s in permutations({s})]', code: py`
def permutations(items):
    out, chosen = [], []
    def go():
        if len(chosen) == len(items):
            out.append(chosen[:])
            return
        for x in items:
            if x not in chosen:
                chosen.append(x)
                go()
                chosen.pop()
    go()
    return out
`, run: function (T, v) { var s = v.s; differ(s); var P = treePlayer(T, function (all) { function mk(up, ch) { var n = node(all, ch, up); s.split('').forEach(function (c) { if (ch.indexOf(c) < 0) mk(n, ch + c); }); return n; } return mk(null, ''); }); T.count('calls', 0); (function go(n) { P.seen[n.id] = 1; T.count('calls'); if (n.v.length === s.length && n.v !== '·') { P.out.push(n.v); n.done = 1; T.at([4, 5, 6], n.v + ': all letters are used. Store it.', P.V(n)); return; } n.kids.forEach(function (c) { T.at([7, 8, 9, 10], c.v[c.v.length - 1] + ' is still free. Put it next.', P.V(n)); go(c); T.at(11, 'Take ' + c.v[c.v.length - 1] + ' back.', P.V(n)); }); })(P.root); T.at(13, P.out.length + ' orders.', P.V(P.root), { good: 1 }); T.done(P.out); } }] });

  /* pruning */
  function sums(prune) { return { tab: prune ? 'With scissors' : 'Without', call: 'target_sums({a}, {t})', code: prune ? py`
def target_sums(numbers, target):
    numbers, out, chosen = sorted(numbers), [], []
    def go(start, rest):
        if rest == 0:
            out.append(chosen[:])
        for i in range(start, len(numbers)):
            if numbers[i] > rest:
                break
            chosen.append(numbers[i])
            go(i + 1, rest - numbers[i])
            chosen.pop()
    go(0, target)
    return out
` : py`
def target_sums(numbers, target):
    numbers, out, chosen = sorted(numbers), [], []
    def go(start, rest):
        if rest == 0:
            out.append(chosen[:])
        for i in range(start, len(numbers)):
            chosen.append(numbers[i])
            go(i + 1, rest - numbers[i])
            chosen.pop()
    go(0, target)
    return out
`, run: function (T, v) { var a = v.a.slice().sort(function (p, q) { return p - q; }), all = [], out = [], ch = [], L = prune ? 9 : 7, bad = []; if (a[0] < 1) throw 'Numbers: use numbers above 0.'; var root = node(all, String(v.t), null); function V(n, hot) { return [{ arr: a, idx: false, small: 1, label: 'numbers, sorted' }, { tree: root, hot: n ? [n.id] : [], ok: all.filter(function (m) { return m.done; }).map(function (m) { return m.id; }), bad: bad.slice(), label: 'each node: how much is still missing' }]; } T.count('calls', 0);
      (function go(n, st, rest) { T.count('calls'); if (rest === 0) { out.push(ch.slice()); n.done = 1; T.at([4, 5], 'Nothing is missing: ' + ch.join(' + ') + ' = ' + v.t + '.', V(n), { good: 1 }); } else T.at(3, ch.length ? 'With ' + ch.join(' + ') + ' there is ' + (rest > 0 ? rest + ' missing.' : -rest + ' too much. But this program goes on.') : 'We need ' + v.t + '.', V(n)); for (var i = st; i < a.length; i++) { if (prune && a[i] > rest) { if (rest > 0) { var x = node(all, '✕', n); bad.push(x.id); T.at([7, 8], a[i] + ' is more than ' + rest + '. Cut it, and all bigger numbers too.', V(n)); } break; } ch.push(a[i]); var c = node(all, String(rest - a[i]).replace('-', '−'), n); go(c, i + 1, rest - a[i]); ch.pop(); } })(root, 0, v.t);
      T.at(prune ? 13 : 11, out.length + (out.length === 1 ? ' solution. ' : ' solutions. ') + 'Compare the number of calls with the other tab.', V(null), { good: 1 }); T.done(out); } }; }
  var PR = sums(true), NP = sums(false);
  ALGO.player('cut-the-branches', { inputs: [['a', 'Numbers', '8 5 4 3', { min: 1, max: 40, len: 5, distinct: true }], ['t', 'Target', 7, { min: 1, max: 60 }]], presets: [['Five numbers', { a: '2 3 5 7 9', t: '10' }], ['No solution', { a: '6 7 8 9', t: '5' }]], tabs: [PR, NP] });

  /* queens */
  var Q = {}; function qx(c) { return (c - 1.5) * 1.35; } function qz(r) { return (r - 1.5) * 1.35 + 0.9; } for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) Q['f' + r + c] = ['t_tile', { x: qx(c), z: qz(r), y: 0.02, s: 1.25, tint: (r + c) % 2 ? 'oak' : 'cream', info: ['Row ' + r + ', column ' + c, 'r − c = ' + (r - c) + ', r + c = ' + (r + c)] }];
  for (r = 0; r < 4; r++) Q['q' + r] = ['t_queen', { x: -5 + r * 0.05, z: qz(r), s: 1, tint: ['persimmon', 'teal', 'plum', 'lake'][r], tag: 'row ' + r, tone: 'dark', info: ['The queen of row ' + r, 'It only chooses its column.'] }]; Q.card = ['t_card', { x: 5, z: 3.2, tint: 'plum', tag: 'place: []', tone: 'plum' }];
  function put(r, c, place) { var o = {}; o['q' + r] = { x: qx(c), z: qz(r), y: 0.12, hop: 0.8, idle: '', tag: '' }; o.card = { tag: 'place: [' + place + ']' }; return o; } function off(rs, place) { var o = {}; rs.forEach(function (r) { o['q' + r] = { x: -5, z: qz(r), y: 0, hop: 0.8, tag: 'row ' + r, idle: '' }; }); o.card = { tag: 'place: [' + place + ']' }; return o; } function red(r, on) { var o = {}; for (var c = 0; c < 4; c++) o['f' + r + c] = { tint: on ? 'red' : (r + c) % 2 ? 'oak' : 'cream' }; return o; }
  KT3D.lab('queens-board-3d', hh({ view: { dist: 13, pitch: 0.78, y: 0.4 }, actors: Q, scenes: [{ tab: 'Four queens', code: py`
for c in range(n):
    if c in cols or r - c in down or r + c in up:
        continue                    # somebody sees this field
    place.append(c)                 # and into the three sets
    row(r + 1)
    place.pop()                     # and out of the three sets
`, start: ['An empty 4 × 4 board', 'One queen for each row. Each one chooses a column.'], steps: [{ t: 'Row 0: column 0', p: 'Nobody is there yet, so the first column is fine.', line: [1, 4, 5], do: put(0, 0, '0') }, { t: 'Row 1: column 2', p: 'Column 0 is taken, and column 1 is on a diagonal.', line: [1, 2, 3, 4, 5], do: put(1, 2, '0, 2') }, { t: 'Row 2: nothing is free', p: 'Every field is seen by one of the two queens.', line: [1, 2, 3], do: red(2, 1) }, { t: 'Take row 1 back, try column 3', p: 'Then row 2 can use column 1.', line: [6, 1, 4, 5], do: Object.assign(red(2, 0), put(1, 3, ''), put(2, 1, '0, 3, 1')) }, { t: 'Row 3: nothing is free', p: 'All fields in the last row are seen.', line: [1, 2, 3], do: red(3, 1) }, { t: 'All the way back', p: 'With column 0 in the first row nothing works. Take all three back.', line: [6], do: Object.assign(red(3, 0), off([0, 1, 2], '')) }, { t: 'Row 0: column 1', p: 'And now everything falls into place: 3, 0, 2.', line: [1, 4, 5], do: Object.assign(put(0, 1, ''), put(1, 3, ''), put(2, 0, ''), put(3, 2, '1, 3, 0, 2')), out: '[1, 3, 0, 2]' }] },
    { tab: 'The diagonals', code: py`
r - c      # the same on every diagonal that goes down to the right
r + c      # the same on every diagonal that goes up to the right
`, set: { q0: { vis: 0 }, q1: { vis: 0 }, q2: { vis: 0 }, q3: { vis: 0 }, card: { vis: 0 } }, steps: [{ t: 'r − c', p: 'Look at the 0: it runs from the top left to the bottom right.', line: [1], do: TOWN.all.apply(null, [0, 1, 2, 3].map(function (r) { return TOWN.each([0, 1, 2, 3].map(function (c) { return 'f' + r + c; }), function (_, c) { return { tag: String(r - c).replace('-', '−'), tint: r === c ? 'teal' : 'cream' }; }); })) }, { t: 'r + c', p: 'Look at the 3: it runs from the bottom left to the top right.', line: [2], do: TOWN.all.apply(null, [0, 1, 2, 3].map(function (r) { return TOWN.each([0, 1, 2, 3].map(function (c) { return 'f' + r + c; }), function (_, c) { return { tag: String(r + c), tint: r + c === 3 ? 'persimmon' : 'cream' }; }); })) }] }] }));

  KTINFO.sheet('work-saved', { title: 'Work saved', sub: 'The numbers come from the examples of this chapter.', c: 'persimmon', blocks: [
    { title: 'Which numbers add up to 20? (12 numbers)', bars: [['All subsets', 4096, '4096 calls', 'red'], ['Cut what is too big', 67, '67 calls', 'moss']], unit: ' calls' },
    { title: 'Pack the van with the best value (12 parcels)', bars: [['With and without each parcel', 3588, '3588 calls', 'red'], ['With a bound', 9, '9 calls', 'moss']], unit: ' calls' },
    { title: 'Is there a subset with this sum? (26 numbers)', bars: [['All subsets', 67108864, '67 million sums', 'red'], ['Meet in the middle', 16384, '16 thousand sums', 'moss']], unit: ' sums' },
    { title: 'Four kinds of scissors', cards: [{ op: 'Too much', text: 'The limit is passed, and it can only grow.', code: 'if x > rest: break' }, { op: 'The same again', text: 'An equal item on the same level.', code: 'if a[i] == a[i - 1]: continue' }, { op: 'Fewest first', text: 'Choose the place with the fewest possibilities.', code: 'min(empty, key=choices)' }, { op: 'Not better', text: 'Even the most hopeful end is not better than what you have.', code: 'if bound(node) <= best: return' }] },
    { title: 'How far can you go? (about one second)', c: 'lake', head: ['Method', 'Steps', 'n up to about'], table: [['All orders', '`n!`', '10'], ['All subsets', '`2ⁿ`', '20 to 25'], ['Meet in the middle', '`2^(n/2)`', '40'], ['With good scissors', 'depends on the data', 'often much more']] }, { note: 'Scissors never change the answer. If your answer changes, you cut too much.' }] });

  /* noughts and crosses */
  KTLAB.custom('noughts-and-crosses', function (box) {
    var LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], b, over, show = true, easy = false, looked = 0, memo = {}; box.classList.add('al');
    var g = el('div', { class: 'ox' }), note = el('div', { class: 'kl-card', 'aria-live': 'polite' }), vals = el('button', { type: 'button', class: 'btn small', onclick: function () { show = !show; draw(); } }), lev = KTLAB.seg(['O plays perfectly', 'O plays at random'], function (i) { easy = !!i; start(); }); lev.set(0);
    [lev, g, note, el('div', { class: 'kl-row' }, [vals, KTLAB.btn('New game', start), KTLAB.btn('O begins', function () { start(); reply(); draw(); })])].forEach(function (e) { box.appendChild(e); });
    function line(s) { return LN.filter(function (l) { return s[l[0]] !== '.' && s[l[0]] === s[l[1]] && s[l[1]] === s[l[2]]; })[0]; }
    function score(s, t) { looked++; var k = s + t; if (memo[k] !== undefined) return memo[k]; var w = line(s), r; if (w) r = s[w[0]] === 'X' ? 1 : -1; else if (s.indexOf('.') < 0) r = 0; else { r = t === 'X' ? -2 : 2; for (var i = 0; i < 9; i++) if (s[i] === '.') { var v = score(set(s, i, t), t === 'X' ? 'O' : 'X'); r = t === 'X' ? Math.max(r, v) : Math.min(r, v); } } return (memo[k] = r); }
    function set(s, i, t) { return s.slice(0, i) + t + s.slice(i + 1); } function free() { return b.split('').map(function (c, i) { return c === '.' ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function start() { b = '.........'; over = ''; note.dataset.t = ''; msg('Your turn. Choose a field.'); draw(); } function msg(t) { note.innerHTML = '<p>' + t + '</p>'; }
    function check() { var w = line(b); if (w) { over = b[w[0]]; msg(over === 'X' ? '<b>You win.</b> A perfect O would not have allowed this. Now try the other level.' : '<b>O wins.</b> Look at the numbers before your move: a −1 means that O can win from there, whatever you do.'); } else if (b.indexOf('.') < 0) { over = '-'; msg('<b>A draw.</b> Against a perfect player, nothing better is possible.'); } return over; }
    function reply() { var f = free(), i; if (easy) i = f[Math.floor(Math.random() * f.length)]; else { var best = 9; f.forEach(function (k) { var v = score(set(b, k, 'O'), 'X') * 10; if (line(set(b, k, 'O'))) v -= 1; if (v < best * 10 || best === 9) { if (best === 9 || v < best) { best = v; i = k; } } }); } b = set(b, i, 'O'); if (!check()) msg('O took field ' + i + '. ' + (easy ? 'At random.' : 'The value for you is now ' + sign(score(b, 'X')) + '.') + ' Your turn.'); }
    function sign(v) { return v > 0 ? '+1' : v < 0 ? '−1' : '0'; }
    function draw() { g.innerHTML = ''; vals.textContent = show ? 'Hide the numbers' : 'Show the numbers'; var w = line(b) || []; for (var i = 0; i < 9; i++) (function (i) { var v = b[i] === '.' && !over && show ? score(set(b, i, 'X'), 'O') : null, e = el('button', { type: 'button', class: (b[i] === 'X' ? 'x' : b[i] === 'O' ? 'o' : '') + (w.indexOf(i) >= 0 ? ' line' : ''), 'aria-label': 'Field ' + i + ', ' + (b[i] === '.' ? 'free' + (v === null ? '' : ', worth ' + sign(v)) : b[i]), onclick: function () { b = set(b, i, 'X'); if (!check()) reply(); draw(); } }, v === null ? [document.createTextNode(b[i] === '.' ? ' ' : b[i])] : [el('small', { class: v > 0 ? 'w' : v < 0 ? 'l' : '', text: sign(v) })]); e.disabled = b[i] !== '.' || !!over; g.appendChild(e); })(i); }
    start();
  });

  KTLAB.sort('subsets-or-permutations', { bins: ['Subsets: 2ⁿ', 'Combinations: k of n', 'Permutations: n!', 'One choice per place'], items: [['Which toppings go on the pizza?', 0, 'Each topping: yes or no.'], ['In which order do I visit 8 friends?', 2, 'Every friend once, and the order counts.'], ['Choose 5 of 30 players', 1, 'A fixed number, and the order does not matter.'], ['All codes for a lock with 4 wheels', 3, '10 choices for each wheel, so 10 · 10 · 10 · 10.'], ['Which parcels go into the van?', 0, 'In or out, as long as the weight allows it.'], ['Seat 6 guests on 6 chairs', 2, '6! = 720 orders.'], ['Pick 2 people for the kitchen', 1, 'Ann and Ben is the same as Ben and Ann.'], ['All words that a phone number can mean', 3, '3 or 4 letters for each digit.']] });
})();
