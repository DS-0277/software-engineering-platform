/* Chapter 20: Advanced Structures */
(function () {
  /* the crowded shelf */
  var SX = [-2.6, 0, 2.6], T = { map: 'teal', pen: 'mustard', cup: 'rose', key: 'lake' };
  function item(n) { return ['t_parcel', { x: -5.2, z: 3, s: 0.95, tint: T[n], tag: n, vis: 0, info: [n, 'A thing that somebody asked for.'] }]; }
  var S = { bench: ['t_plank', { x: 0, y: 0.35, z: 0.6, sx: 7.8, tint: 'oak', info: ['The shelf', 'Only three things fit.'] }], bot: ['bot', { x: -4.6, z: 1.6, s: 0.8, info: ['The clerk', 'Looks on the shelf first. If the thing is not there, the clerk walks to the cellar.'] }], ask: ['t_card', { x: 0, z: 3.2, tint: 'plum', tag: 'wish: map', tone: 'plum' }], bin: ['t_bin', { x: 5, z: 1.6, tint: 'persimmon', tag: 'out', info: ['Thrown out', 'If somebody wants it again, it must come from the cellar.'] }], old: ['t_plate', { x: SX[0], z: 1.7, tint: 'cream', tag: 'oldest', tone: 'cream' }], neu: ['t_plate', { x: SX[2], z: 1.7, tint: 'cream', tag: 'newest', tone: 'cream' }], map: item('map'), pen: item('pen'), cup: item('cup'), key: item('key') };
  function shelf(names, more, tags) { var o = {}; names.forEach(function (n, i) { o[n] = { x: SX[i + 3 - names.length], y: 0.5, z: 0.5, vis: 1, hop: 0.4 }; if (tags) o[n].tag = n + ': ' + tags[i] + '×'; }); return Object.assign(o, more); } function out(n) { return { x: 5, y: 0.9, z: 1.6, hop: 1.4, s: 0.6, idle: '' }; } function wish(n, r) { return { tag: 'wish: ' + n + (r ? ', ' + r : ''), tint: r === 'hit' ? 'moss' : 'plum', tone: r === 'hit' ? 'green' : 'plum' }; }
  KT3D.lab('crowded-shelf-3d', { set: 'depot', view: { dist: 14.4, y: 1.7 }, actors: S, scenes: [{ tab: 'LRU', code: py`
def get(self, key):
    if key not in self.data:
        return None
    self.data.move_to_end(key)
    return self.data[key]

def put(self, key, value):
    self.data[key] = value
    self.data.move_to_end(key)
    if len(self.data) > self.room:
        self.data.popitem(last=False)
`, start: ['An empty shelf with three places', 'The oldest thing stands on the left, the newest on the right.'], steps: [{ t: 'map, pen, cup', p: 'Three wishes, three walks to the cellar. Now the shelf is full.', line: [2, 3, 8, 9], do: shelf(['map', 'pen', 'cup'], { ask: wish('cup') }) }, { t: 'map again', p: 'It is there: a hit! It was just used, so it moves to the right end.', line: [4, 5], do: shelf(['pen', 'cup', 'map'], { ask: wish('map', 'hit') }) }, { t: 'key', p: 'Not there, and no place is free. Who was not used for the longest time? The pen, on the far left.', line: [10], do: { ask: wish('key'), pen: { idle: 'pulse' } } }, { t: 'The pen must go', p: 'Take the left one away, everybody moves up, and the key stands on the right.', line: [11], do: shelf(['cup', 'map', 'key'], { pen: out() }), out: 'cup, map, key' }] },
    { tab: 'LFU', code: py`
def make_room(self):
    shelf = self.shelves[self.smallest]     # the keys with the fewest uses
    old, _ = shelf.popitem(last=False)      # the oldest of them
    del self.value[old], self.uses[old]
`, set: shelf(['map', 'pen', 'cup'], { ask: { tag: 'who is used least?' }, old: { vis: 0 }, neu: { vis: 0 } }, [5, 1, 2]), start: ['Count the uses', 'The number says how often each thing was wanted.'], steps: [{ t: 'key', p: 'No place. Look for the smallest number: the pen was used only once.', line: [2], do: { ask: wish('key'), pen: { idle: 'pulse' } } }, { t: 'The pen goes', p: 'The key begins with 1.', line: [3, 4], do: Object.assign(shelf(['map', 'key', 'cup'], { pen: out() }, [5, 1, 2])) }, { t: 'A weakness', p: 'The map may have been popular last year. Its number still protects it. Real caches often mix both ideas.', line: [2], do: { map: { idle: 'pulse' } } }] },
    { tab: 'Always round', code: py`
while True:
    for thing in ("map", "pen", "cup", "key"):
        shelf.get(thing)                    # 4 things, 3 places
`, set: shelf(['map', 'pen', 'cup']), steps: [{ t: 'key', p: 'No place. The oldest is the map. Out!', line: [3], do: shelf(['pen', 'cup', 'key'], { map: out(), ask: wish('key') }) }, { t: 'And now: map', p: 'Exactly the one that just left. Now the pen must go, and the pen is wanted next.', line: [3], do: shelf(['cup', 'key', 'map'], { pen: out(), ask: wish('map'), map: { x: SX[2], y: 0.5, z: 0.5, s: 0.95, hop: 1, vis: 1 } }), pop: ['red', 'Not one single hit', 'LRU is bad when you walk <b>round and round</b> through more things than fit on the shelf.', 0, 'Back to normal wishes'] }] }] });

  /* segment tree */
  var A8 = ['a', 'Eight numbers', '5 3 8 1 9 2 7 4', { need: 8, len: 8, min: 0, max: 99, few: 1 }];
  function build(a) { var t = Array(8).fill(0).concat(a); for (var i = 7; i > 0; i--) t[i] = t[2 * i] + t[2 * i + 1]; return t; } function sv(t, a, o) { var m = {}; Object.keys(o || {}).forEach(function (k) { m[k] = o[k].map(function (i) { return i - 1; }); }); return [Object.assign({ tree: t.slice(1), label: 'each node holds the sum of its children' }, m), { arr: a, label: 'numbers', win: o && o.w }]; }
  var CLS = py`
class SegmentTree:
    def __init__(self, numbers):
        self.n = len(numbers)
        self.tree = [0] * self.n + list(numbers)
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]
`;
  ALGO.player('segment-tree-player', { tabs: [{ tab: 'Ask for a part', prep: CLS, inputs: [A8, ['s', 'From place', 1, { min: 0, max: 7 }], ['e', 'Up to (not included)', 7, { min: 1, max: 8 }]], call: 'total(SegmentTree({a}), {s}, {e})', code: py`
def total(self, start, end):
    result, lo, hi = 0, start + self.n, end + self.n
    while lo < hi:
        if lo % 2:
            result += self.tree[lo]
            lo += 1
        if hi % 2:
            hi -= 1
            result += self.tree[hi]
        lo, hi = lo // 2, hi // 2
    return result
`, run: function (T, v) { if (v.s >= v.e) throw 'The end must be bigger than the start.'; var t = build(v.a), r = 0, lo = v.s + 8, hi = v.e + 8, got = []; function V(l, h) { var x = sv(t, v.a, { look: l < h ? [l, h - 1].filter(function (i) { return got.indexOf(i) < 0; }) : [], ok: got.slice() }); x[1].win = [v.s, v.e - 1]; return x.concat([{ vars: { result: r } }]); } T.count('nodes added', 0); T.at(2, 'We want the numbers from place ' + v.s + ' to ' + (v.e - 1) + '. Begin at both ends of the lowest row.', V(lo, hi)); while (lo < hi) { if (lo % 2) { got.push(lo); r += t[lo]; T.count('nodes added'); T.at([4, 5, 6], 'The left end is a right child. Its parent would be too big. Take ' + t[lo] + ' and step right.', V(lo + 1, hi)); lo++; } if (hi % 2) { hi--; got.push(hi); r += t[hi]; T.count('nodes added'); T.at([7, 8, 9], 'Behind the right end there is half a pair. Take ' + t[hi] + '.', V(lo, hi)); } lo = lo >> 1; hi = hi >> 1; if (lo < hi) T.at(10, 'Both ends go one row up.', V(lo, hi)); } T.at(11, 'Together ' + r + '. Only ' + got.length + (got.length === 1 ? ' node' : ' nodes') + ' for ' + (v.e - v.s) + ' numbers.', V(1, 0), { good: 1 }); T.done(r); } },
    { tab: 'Change a number', prep: CLS, inputs: [A8, ['i', 'Place', 3, { min: 0, max: 7 }], ['x', 'New value', 11, { min: 0, max: 99 }]], call: 'change(SegmentTree({a}), {i}, {x})', code: py`
def change(self, i, value):
    i += self.n
    self.tree[i] = value
    while i > 1:
        i //= 2
        self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]
    return self.tree[1]
`, run: function (T, v) { var a = v.a.slice(), t = build(a), i = v.i + 8, way = [i]; T.count('nodes changed', 1); T.at(1, 'Number ' + a[v.i] + ' at place ' + v.i + ' becomes ' + v.x + '.', sv(t, a, { look: [i] })); t[i] = a[v.i] = v.x; T.at([2, 3], 'Change the lowest node.', sv(t, a, { hot: [i] })); while (i > 1) { i >>= 1; t[i] = t[2 * i] + t[2 * i + 1]; T.count('nodes changed'); T.at([5, 6], 'Its parent: ' + t[2 * i] + ' + ' + t[2 * i + 1] + ' = ' + t[i] + '.', sv(t, a, { hot: [i], ok: way.slice() })); way.push(i); } T.at(7, 'Done. Four of fifteen nodes changed, all on one way up. The total is ' + t[1] + '.', sv(t, a, { ok: way }), { good: 1 }); T.done(t[1]); } },
    { tab: 'Build it', inputs: [A8], call: 'build({a})', code: py`
def build(numbers):
    n = len(numbers)
    tree = [0] * n + list(numbers)
    for i in range(n - 1, 0, -1):
        tree[i] = tree[2 * i] + tree[2 * i + 1]
    return tree
`, run: function (T, v) { var t = Array(8).fill(0).concat(v.a), full = build(v.a); T.at([2, 3], 'The numbers are the second half of the list: the lowest row.', sv(t, v.a, { dim: [1, 2, 3, 4, 5, 6, 7] })); for (var i = 7; i > 0; i--) { t[i] = full[i]; var d = []; for (var j = 1; j < i; j++) d.push(j); T.at(5, 'Node ' + i + ': ' + t[2 * i] + ' + ' + t[2 * i + 1] + ' = ' + t[i] + '.', sv(t, v.a, { hot: [i], look: [2 * i, 2 * i + 1], dim: d })); } T.at(6, 'Only 7 additions for 8 numbers. Building is O(n).', sv(t, v.a, {}).concat([{ arr: t, label: 'the list in memory, place 0 is not used', small: 1 }]), { good: 1 }); T.done(t); } }] });

  /* Fenwick */
  KTLAB.custom('which-boxes-add-up', function (box) {
    box.classList.add('al'); var a, F, goal, pick, st = el('div', { class: 'fw-grid' }), wrap = el('div', { class: 'al-stage' }, [st]), note = el('div', { class: 'kl-card' }), n = 0;
    box.appendChild(el('div', { class: 'kl-row' }, [KTLAB.btn('New task', function () { task(); }, 'run'), KTLAB.btn('Show it with bits', function () { pick = []; for (var i = goal; i; i -= i & -i) pick.push(i); draw(1); }), resetBtn(function () { n = 0; task(); })])); box.appendChild(wrap); box.appendChild(note);
    function bin(i) { return ('000' + i.toString(2)).slice(-4); }
    function task() { a = n ? Array.from({ length: 8 }, function () { return 1 + Math.floor(Math.random() * 9); }) : [5, 3, 8, 1, 9, 2, 7, 4]; goal = [6, 7, 5, 3, 8, 4][n++ % 6]; F = [0]; for (var i = 1; i <= 8; i++) F.push(a.slice(i - (i & -i), i).reduce(function (s, x) { return s + x; }, 0)); pick = []; draw(); }
    function draw(shown) {
      st.innerHTML = ''; a.forEach(function (x, i) { st.appendChild(el('div', { class: 'fw-n' + (i < goal ? ' in' : ''), style: 'grid-row:1;grid-column:' + (i + 1) }, [el('b', { text: x }), el('small', { text: String(i + 1) })])); });
      for (var i = 1; i <= 8; i++) (function (i) { var low = i & -i, on = pick.indexOf(i) >= 0; st.appendChild(el('button', { type: 'button', class: 'fw-box' + (on ? ' on' : ''), 'aria-pressed': String(on), 'aria-label': 'Box ' + i, style: 'grid-row:' + ({ 1: 2, 2: 3, 4: 4, 8: 5 })[low] + ';grid-column:' + (i - low + 1) + ' / ' + (i + 1), onclick: function () { if (on) pick.splice(pick.indexOf(i), 1); else pick.push(i); draw(); } }, [el('b', { text: F[i] }), el('small', { text: '#' + i })])); })(i);
      var sum = pick.reduce(function (s, i) { return s + F[i]; }, 0), want = a.slice(0, goal).reduce(function (s, x) { return s + x; }, 0), cover = Array(9).fill(0); pick.forEach(function (i) { for (var j = i - (i & -i) + 1; j <= i; j++) cover[j]++; }); var twice = cover.some(function (c) { return c > 1; }), right = cover.every(function (c, i) { return c === (i > 0 && i <= goal ? 1 : 0); }), over = cover.some(function (c, i) { return c && i > goal; });
      var way = []; for (var g = goal; g; g -= g & -g) way.push('#' + g + ' = <code>' + bin(g) + '</code>');
      note.innerHTML = '<p>' + (!pick.length ? 'Goal: the sum of the first <b>' + goal + '</b> numbers. Click the boxes that cover them, each number exactly once.' : right ? '<b>' + (shown ? 'Like this: ' : 'Right! ') + pick.map(function (i) { return F[i]; }).join(' + ') + ' = ' + sum + '.</b> ' + way.join(', then ') + '. Each time the lowest 1 becomes 0.' : twice ? 'Some numbers are counted twice. Two of your boxes lie above each other.' : over ? 'One of your boxes reaches further than place ' + goal + '.' : 'Now you have ' + sum + ' of ' + want + '. Some numbers are still missing.') + '</p>';
    }
    task();
  });

  /* the stamp card */
  var C = {}; function fx(i) { return (i % 8 - 3.5) * 1.22; } function fz(i) { return 1.3 + Math.floor(i / 8) * 1.45; }
  for (var i = 0; i < 16; i++) C['f' + i] = ['t_tile', { x: fx(i), z: fz(i), y: 0.03, s: 1.05, tint: 'cream', tag: String(i), tone: 'cream', info: ['Field ' + i, 'It is empty or stamped. It does not know whose stamp it is.'] }];
  C.ann = ['ann', { x: -4, z: -0.6, s: 0.9, tag: 'Ann' }]; C.ben = ['ben', { x: -2.2, z: -0.6, s: 0.9, tag: 'Ben' }]; C.zoe = ['cleo', { x: 4.3, z: -0.6, s: 0.9, tag: 'Zoe', vis: 0 }]; C.dan = ['ben', { x: 4.3, z: -0.6, s: 0.9, tag: 'Dan', vis: 0 }]; C.key = ['stamp', { x: 1.2, z: -0.4, s: 1.4, tint: 'persimmon', tag: 'stamp', info: ['The stamp', 'Hash functions decide which three fields it hits.'] }];
  function st(list, tint, o) { var d = {}; list.forEach(function (f, i) { d['f' + f] = { tint: tint, idle: '', wait: i * 0.25, hop: 0.25 }; }); return Object.assign(d, o); } function look(list, o) { var d = {}; list.forEach(function (f, i) { d['f' + f] = { idle: 'pulse', wait: i * 0.2 }; }); return Object.assign(d, o); }
  KT3D.lab('stamp-card-3d', { set: 'townmap', view: { dist: 13.6, pitch: 0.62, y: 0.6 }, actors: C, scenes: [{ tab: 'Add and ask', code: py`
def add(self, name):
    for p in self.places(name):
        self.card |= 1 << p

def __contains__(self, name):
    return all(self.card >> p & 1
               for p in self.places(name))
`, start: ['A card with 16 fields', 'It is empty. No name is written down anywhere.'], steps: [{ t: 'Add Ann', p: 'Three hash functions give 1, 5 and 13. Stamp these fields.', line: [1, 2, 3], do: st([1, 5, 13], 'plum', { ann: { idle: 'pulse' } }) }, { t: 'Add Ben', p: '3, 5 and 10. Field 5 is stamped already. That does not matter.', line: [1, 2, 3], do: st([3, 5, 10], 'plum', { ann: { idle: '' }, ben: { idle: 'pulse' } }) }, { t: 'Was Zoe here?', p: 'The hashes of Zoe are 3, 7 and 12. Fields 7 and 12 are empty. So Zoe was never here. That is certain.', line: [5, 6, 7], do: look([3, 7, 12], { ben: { idle: '' }, zoe: { vis: 1 }, f7: { tint: 'moss', idle: 'pulse' }, f12: { tint: 'moss', idle: 'pulse' } }), out: '"Zoe" in card: False' }] },
    { tab: 'Was Dan here?', code: py`
def __contains__(self, name):
    return all(self.card >> p & 1
               for p in self.places(name))
`, set: Object.assign(st([1, 3, 5, 10, 13], 'plum'), { dan: { vis: 1 } }), steps: [{ t: 'Look at the fields of Dan', p: 'The hashes are 1, 3 and 10. All three are stamped.', line: [2, 3], do: look([1, 3, 10]) }, { t: 'The filter says yes', p: 'But field 1 is from Ann, and 3 and 10 are from Ben. Dan was never here.', line: [2], do: { f1: { tint: 'red' }, f3: { tint: 'red' }, f10: { tint: 'red' }, dan: { idle: 'shake' } }, out: '"Dan" in card: True', pop: ['red', 'A false alarm', 'A "yes" means only <b>probably</b>. With more fields for each name it happens less often. A "no" is always right.', 0, 'Back to the start'] }] }] });

  KTINFO.sheet('small-memory', { title: 'Small memory, close answers', sub: 'A stream of one billion clicks. Nobody can keep them all.', c: 'lake', blocks: [
    { n: 2, cards: [{ op: 'Bloom filter', title: 'Was it here before?', text: 'A card with stamps. "No" is certain, "yes" is probable.', res: 'About 10 bits for each thing' }, { op: 'Count-Min', title: 'How often was it here?', text: 'Several rows of counters. Take the smallest one.', res: 'Never too small, sometimes too big' }, { op: 'HyperLogLog', title: 'How many different ones?', text: 'Remember the longest row of zeros in the hashes.', res: '12 KB, about 1 percent wrong' }, { op: 'Reservoir', title: 'Show me 100 fair examples', text: 'Take number i with the chance 100 / i.', res: 'Exactly 100 things in memory' }] },
    { title: 'Memory for 100 million different visitors', unit: ' MB', bars: [['A set in Python', 9000, 'about 90 bytes for each name', 'red'], ['Bloom filter', 120, '10 bits for each name', 'teal'], ['HyperLogLog', 0.012, '12 KB', 'moss']] },
    { title: 'How HyperLogLog guesses', table: [['`1…`', 'every 2nd', 'about 2'], ['`001…`', 'every 8th', 'about 8'], ['`0000000001…`', 'every 1024th', 'about 1000']], head: ['Hash begins with', 'Chance', 'If this is the longest one'] },
    { title: 'Do not use a sketch for', bad: 1, strip: [['Money', 'Every cent must be right.'], ['Votes', 'Close is not good enough.'], ['Small data', 'A set or a Counter is exact and simple.']] }, { note: 'All of these can be joined: count on ten servers, then put the tables together.' }] });

  /* the fence */
  var P = { A: [-4.4, 1.6], B: [-2.6, 3.0], G: [-2.2, -0.3], C: [-1.2, 1.4], D: [0.2, 2.2], E: [1.6, 3.1], F: [2.4, 0.4], H: [4.4, 1.6] }, H = TOWN.map(P, [], { part: 't_house', s: 0.55, tint: 'cream', info: ['A house', 'It must be inside the fence, or on it.'] });
  ['AB', 'BG', 'BC', 'BD', 'BE', 'EF', 'EH', 'HF', 'FD', 'FC', 'FG', 'GB', 'GA'].forEach(function (k) { H['l' + k] = ['line', { a: k[0], b: k[1], y: 0.35, tint: 'persimmon', vis: 0 }]; }); H.bot = ['bot', { x: -5.3, z: 1.9, s: 0.55, info: ['The fence builder', 'Walks from left to right.'] }]; H.card = ['t_card', { x: -5, z: 3.7, tint: 'plum', tag: 'posts: none', tone: 'plum' }];
  function fence(on, off, posts, at, o) { var d = {}; on.forEach(function (k) { d['l' + k] = { vis: 1 }; }); off.forEach(function (k) { d['l' + k] = { vis: 0 }; }); d.card = { tag: 'posts: ' + posts }; if (at) d.bot = { x: P[at][0] - 0.1, z: P[at][1] + 0.5, hop: 0.4 }; return Object.assign(d, o); } var OK = { tint: 'moss' }, NO = { tint: 'grey', idle: '' };
  KT3D.lab('town-fence-3d', { set: 'townmap', view: { dist: 13.6, pitch: 0.72, y: 0.4 }, actors: H, scenes: [{ tab: 'The front half', code: py`
for p in points:                        # sorted from left to right
    while len(posts) > 1 and turn(posts[-2], posts[-1], p) <= 0:
        posts.pop()
    posts.append(p)
`, start: ['Eight houses', 'The fence shall go round all of them and be as short as possible.'], steps: [{ t: 'A, B, then G', p: 'From A to B to G is a left turn. Keep all three for now.', line: [4], do: fence(['AB', 'BG'], [], 'A B G', 'G', { A: OK, B: OK, G: OK }) }, { t: 'Then C', p: 'From B over G to C you would turn right. So G is no front post. Take it out.', line: [2, 3], do: fence(['BC'], ['BG'], 'A B C', 'C', { G: { tint: 'cream' }, C: OK }) }, { t: 'Then D', p: 'B, C, D: a right turn again. C bends inwards. Out!', line: [2, 3], do: fence(['BD'], ['BC'], 'A B D', 'D', { C: NO, D: OK }) }, { t: 'Then E', p: 'And D goes too. The rope lies tight between B and E.', line: [2, 3], do: fence(['BE'], ['BD'], 'A B E', 'E', { D: NO, E: OK }) }, { t: 'F comes and goes', p: 'F is added. But then H comes, and E, F, H is a right turn. F leaves.', line: [2, 3, 4], do: fence(['EH'], [], 'A B E H', 'H', { H: OK }), out: 'front half: A, B, E, H' }] },
    { tab: 'The back half', code: py`
return half(points) + half(points[::-1])
`, set: fence(['AB', 'BE', 'EH'], [], 'A B E H', 'H', { A: OK, B: OK, E: OK, H: OK, C: NO, D: NO }), start: ['Now from right to left', 'The same rule, the other direction.'], steps: [{ t: 'H, F', p: 'Then E, D and C come and go. Each of them bends inwards.', line: [1], do: fence(['HF', 'FC'], [], 'H F C', 'C', { F: OK }) }, { t: 'G', p: 'C leaves. The rope goes from F straight to G.', line: [1], do: fence(['FG'], ['FC'], 'H F G', 'G', { G: OK }) }, { t: 'Back at A', p: 'B comes for a moment and leaves again. The fence is closed.', line: [1], do: fence(['GA'], [], 'A B E H F G', 'A'), out: '6 posts, C and D are inside' }] }] });

  KTLAB.sort('which-structure-fits', { bins: ['LRU cache', 'Segment tree or Fenwick tree', 'Bloom filter', 'Count-Min or HyperLogLog', 'Sweep line'], items: [['The sum of sales between two days, while new sales come in', 1, 'Questions about parts, and changes in between.'], ['Keep the 100 pages that were read last', 0, 'What was not used for the longest time goes.'], ['Is this web address surely new, so that no look in the file is needed?', 2, 'A "no" is always right.'], ['About how many different visitors came today?', 3, 'HyperLogLog needs a few KB.'], ['At what time were the most guests in the house?', 4, '+1 when somebody comes, −1 when somebody goes.'], ['How many numbers before me are smaller?', 1, 'Count with a Fenwick tree over the values.'], ['About how often was each of a billion search words typed?', 3, 'Count-Min: take the smallest counter.'], ['Which rectangles on the map touch each other?', 4, 'Compare only those that the line touches now.'], ['Slow answers from another server that are asked again soon', 0, 'Keep the last ones on a shelf.']] });
})();
