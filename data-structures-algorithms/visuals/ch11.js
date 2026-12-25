/* Chapter 11: Balanced Trees */
(function () {
  function b(v, l, r) { return { v: v, id: v, l: l, r: r }; }
  var GOOD = b(40, b(20, b(10), b(30)), b(60, b(50), b(70))), KEYS = [10, 20, 30, 40, 50, 60, 70];
  function treeOrder(order, chain) { var A = TOWN.tree(GOOD, { w: 9.6, top: 4.3, dy: 1.3, z: 0, s: 1.2, tint: 'moss', info: ['A key', 'It never moves again in a plain search tree.'] }); return A; }
  var T1 = treeOrder(), CH = {}; KEYS.forEach(function (k, i) { CH['n' + k] = { x: -4 + i * 1.32, y: 4.9 - i * 0.7 }; });
  var CE = { 'e40-20': { a: 'n10', b: 'n20' }, 'e20-10': { a: 'n20', b: 'n30' }, 'e20-30': { a: 'n30', b: 'n40' }, 'e40-60': { a: 'n40', b: 'n50' }, 'e60-50': { a: 'n50', b: 'n60' }, 'e60-70': { a: 'n60', b: 'n70' } }, hide = {};
  KEYS.forEach(function (k) { hide['n' + k] = { vis: 0 }; }); Object.keys(CE).forEach(function (e) { hide[e] = { vis: 0 }; });
  function grow(list, edges, note) { return list.map(function (k, i) { var d = {}; d['n' + k] = { vis: 1, hop: 0.8, idle: 'glow' }; if (i) { d['n' + list[i - 1]] = { idle: '' }; d[edges[i - 1]] = { vis: 1, wait: 0.4 }; } d.card = { tag: note[i][2] }; return { t: 'Add ' + k, p: note[i][1], line: [1, 2], do: d }; }); }
  T1.bot = ['bot', { x: -4.9, z: 2.8, s: 0.8 }]; T1.card = ['t_card', { x: 3.6, z: 3, tint: 'plum', tag: 'height 0', tone: 'plum' }];
  var gs = grow([40, 20, 60, 10, 30, 50, 70], ['e40-20', 'e40-60', 'e20-10', 'e20-30', 'e60-50', 'e60-70'], [['', 'The first key is the root.', 'height 0'], ['', 'Smaller: to the left.', 'height 1'], ['', 'Bigger: to the right.', 'height 1'], ['', 'Left, left.', 'height 2'], ['', 'Left, right.', 'height 2'], ['', 'Right, left.', 'height 2'], ['', 'Seven keys, height 2. No search needs more than 3 comparisons.', 'height 2']]);
  var bs = grow(KEYS, Object.keys(CE), KEYS.map(function (k, i) { return ['', i ? 'Bigger than ' + KEYS.slice(0, i).slice(-1) + ', so again to the right.' : 'The first key is the root.', 'height ' + i]; })); bs[6].do.bot = { idle: 'shake' }; bs[6].do.card = { tag: 'height 6', tint: 'red', tone: 'red' }; bs[6].pop = ['red', 'A leaning tree', 'Seven comparisons for the key 70. With a million sorted keys it would be a million.', 0, 'Another order'];
  var rs = [{ t: 'Lift the middle', p: 'Take 40 as the new top. This is what <b>rotations</b> do, one small turn at a time.', line: [1], do: KEYS.reduce(function (o, k) { o['n' + k] = { x: T1['n' + k][1].x, y: T1['n' + k][1].y, tint: 'teal' }; return o; }, { 'e40-20': { a: 'n40', b: 'n20' }, 'e20-10': { a: 'n20', b: 'n10' }, 'e20-30': { a: 'n20', b: 'n30' }, 'e40-60': { a: 'n40', b: 'n60' }, 'e60-50': { a: 'n60', b: 'n50' }, 'e60-70': { a: 'n60', b: 'n70' }, card: { tag: 'height 2 again', tint: 'teal', tone: 'teal' } }) }];
  KT3D.lab('leaning-tree-3d', { set: 'square', view: { dist: 14, y: 2 }, actors: T1, scenes: [{ tab: 'A lucky order', code: py`
for key in [40, 20, 60, 10, 30, 50, 70]:
    tree.add(key)
`, start: ['Seven keys are coming', 'The middle one comes first.'], set: hide, steps: gs }, { tab: 'Sorted order', code: py`
for key in [10, 20, 30, 40, 50, 60, 70]:
    tree.add(key)
`, set: TOWN.all(Object.keys(CH).reduce(function (o, k) { o[k] = Object.assign({ vis: 0, tint: 'persimmon' }, CH[k]); return o; }, {}), Object.keys(CE).reduce(function (o, k) { o[k] = Object.assign({ vis: 0 }, CE[k]); return o; }, {})), steps: bs }, { tab: 'Repair it', code: py`
tree.balance()
`, set: TOWN.all(Object.keys(CH).reduce(function (o, k) { o[k] = Object.assign({ tint: 'persimmon' }, CH[k]); return o; }, {}), CE, { card: { tag: 'height 6' } }), steps: rs }] });

  /* AVL lab */
  KTLAB.custom('rotate-it-back', function (box) {
    var root, count, msg, sick; box.classList.add('al'); var st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card', 'aria-live': 'polite' }), inp = el('input', { type: 'text', inputmode: 'numeric', class: 'num', value: '10', 'aria-label': 'Key' }), acts = el('div', { class: 'kl-row' });
    var form = el('form', { class: 'al-form' }, [el('label', {}, [el('span', { text: 'New key' }), inp]), el('button', { type: 'submit', class: 'btn small run', text: 'Add' }), KTLAB.btn('Left left', function () { load([30, 20, 10]); }, 'al-preset'), KTLAB.btn('Left right', function () { load([30, 10, 20]); }, 'al-preset'), KTLAB.btn('Right left', function () { load([20, 10, 40, 50, 30, 35]); }, 'al-preset'), resetBtn(function () { load([]); })]);
    form.addEventListener('submit', function (e) { e.preventDefault(); var k = +inp.value; if (!/^\d{1,3}$/.test(inp.value.trim())) { msg = 'Type a number from 0 to 999.'; return draw(); } if (sick) { msg = 'First repair the tree with a turn.'; return draw(); } if (size(root) >= 15) { msg = '15 keys are enough for this picture.'; return draw(); } root = add(root, k); check(k); draw(); });
    [form, st, acts, note].forEach(function (e) { box.appendChild(e); });
    function size(n) { return n ? 1 + size(n.l) + size(n.r) : 0; } function h(n) { return n ? 1 + Math.max(h(n.l), h(n.r)) : -1; } function add(n, k) { if (!n) return { v: k, id: k, l: null, r: null }; if (k < n.v) n.l = add(n.l, k); else if (k > n.v) n.r = add(n.r, k); return n; }
    function low(n) { if (!n) return null; return low(n.l) || low(n.r) || (Math.abs(h(n.l) - h(n.r)) > 1 ? n : null); }
    function check(k) { sick = low(root); msg = sick ? 'Node <b>' + sick.v + '</b> leans: left height ' + h(sick.l) + ', right height ' + h(sick.r) + '. Which turn repairs it? If the heavy grandchild is on the inner side, you need two turns.' : (k !== undefined ? k + ' is in. ' : '') + 'Every node keeps the AVL rule.'; }
    function turn(n, right) { var c = right ? n.l : n.r; if (right) { n.l = c.r; c.r = n; } else { n.r = c.l; c.l = n; } root = (function put(m) { if (!m) return m; if (m === n) return c; if (m.v > n.v) m.l = put(m.l); else m.r = put(m.r); return m; })(root); }
    function act(kind) { var L = h(sick.l) > h(sick.r), c = L ? sick.l : sick.r, inner = L ? h(c.r) > h(c.l) : h(c.l) > h(c.r), name = sick.v; if (kind === 'child') { if (inner) { turn(c, !L); count++; sick = low(root); msg = 'Good. Now the heavy side is on the outside. One more turn, at ' + name + '.'; } else msg = 'The child is fine: its heavy side is already on the outside. Turn ' + name + ' itself.'; }
      else if ((kind === 'right') !== L) msg = 'That would make the heavy side even deeper. Lift the <b>higher</b> side.'; else { if (inner) { msg = 'One turn here only moves the heavy part to the other side. Look at the grandchild: first turn the child ' + c.v + '.'; } else { turn(sick, L); count++; check(); msg = 'Repaired. ' + msg; } } draw(); }
    function load(ks) { root = null; count = 0; ks.forEach(function (k) { root = add(root, k); }); check(); if (!ks.length) msg = 'Add keys one by one. Try 10, 20, 30.'; draw(); }
    function draw() { var notes = {}; (function f(n) { if (!n) return; var d = h(n.l) - h(n.r); notes[n.id] = d > 0 ? '+' + d : String(d).replace('-', '−'); f(n.l); f(n.r); })(root); st.innerHTML = ''; st.appendChild(ALGO.draw({ tree: root, notes: notes, bad: sick ? [sick.id] : [], label: 'Below each node: left height minus right height. Turns so far: ' + count }, Math.max(280, st.clientWidth - 28))); note.innerHTML = '<p>' + msg + '</p>'; acts.innerHTML = '';
      if (sick) { var L = h(sick.l) > h(sick.r), c = L ? sick.l : sick.r; acts.appendChild(KTLAB.btn('Turn ' + sick.v + ' to the right', function () { act('right'); })); acts.appendChild(KTLAB.btn('Turn ' + sick.v + ' to the left', function () { act('left'); })); acts.appendChild(KTLAB.btn('First turn its child ' + c.v, function () { act('child'); })); } }
    load([30, 20]); msg = 'Add 10 and watch what happens. Or choose an example.'; draw();
  });

  /* colours */
  KTLAB.custom('colour-checker', function (box) {
    var SH = [['Tree 1', b(20, b(10, b(5), b(15)), b(30))], ['Tree 2', b(40, b(20, b(10), b(30)), b(60, b(50, b(45)), b(70)))], ['Tree 3', b(1, null, b(2, null, b(3)))]], cur = 0, red = {}; box.classList.add('al');
    var seg = KTLAB.seg(SH.map(function (s) { return s[0]; }), function (i) { cur = i; red = {}; draw(); }), st = el('div', { class: 'al-stage' }), list = el('ol', { class: 'kl-goals' }), note = el('div', { class: 'kl-card', 'aria-live': 'polite' }); seg.set(0); [seg, st, el('div', { class: 'kl-two' }, [list, note]), el('div', { class: 'kl-row' }, [resetBtn(function () { red = {}; draw(); })])].forEach(function (e) { box.appendChild(e); });
    function draw() {
      var root = SH[cur][1], paths = [], rr = []; (function f(n, k, p) { if (!n) { paths.push(k); return; } if (red[n.id] && p && red[p.id]) rr.push(p.v + ' and ' + n.v); f(n.l, k + (red[n.id] ? 0 : 1), n); f(n.r, k + (red[n.id] ? 0 : 1), n); })(root, 0, null);
      var same = paths.every(function (x) { return x === paths[0]; }), ok = [!red[root.id], !rr.length, same], w = Math.max(280, st.clientWidth - 28); (function c(n) { if (n) { n.c = red[n.id] ? 'rb-red' : 'rb-black'; c(n.l); c(n.r); } })(root); st.innerHTML = ''; st.appendChild(ALGO.draw({ tree: root, label: 'Click a node, or use Tab and Enter, to change its colour' }, w));
      [].forEach.call(st.querySelectorAll('rect'), function (r) { var t = r.nextSibling, id = +t.textContent; r.setAttribute('tabindex', '0'); r.setAttribute('role', 'button'); r.setAttribute('aria-label', id + (red[id] ? ', red' : ', black')); function flip() { red[id] = !red[id]; draw(); } r.onclick = t.onclick = flip; r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }; });
      list.innerHTML = ''; ['The root is black', 'No red node has a red child', 'Every way down has the same number of black nodes'].forEach(function (t, i) { list.appendChild(el('li', { class: ok[i] ? 'done' : '', text: t })); }); var good = ok[0] && ok[1] && ok[2];
      note.innerHTML = '<p>' + (cur === 2 ? 'Black nodes on the ways down: ' + paths.join(', ') + '. <b>You cannot repair this one with colours.</b> It leans too much, and the rules notice it: only a rotation helps.' : good ? '<b>A valid red-black tree.</b> Every way passes ' + paths[0] + ' black nodes.' : (rr.length ? 'Red under red: ' + rr.join('; ') + '. ' : '') + (same ? '' : 'Black nodes on the ways down, from left to right: ' + paths.join(', ') + '. They must all be equal.') + (ok[0] ? '' : ' The root is red.')) + '</p>'; }
    draw();
  });

  /* B-tree cabinet */
  function drawer(x, y, z, keys, tint, w) { return ['t_bar', { x: x, y: y, z: z, sx: w || 2.1, sy: 0.75, sz: 0.9, tint: tint, tag: keys, tagY: 0.12, info: ['One node, one page', 'All these keys come from the disk with a single read.'] }]; }
  var BT = { r: drawer(0, 3, -0.2, '40 | 80', 'mustard', 2.6), a: drawer(-3.6, 1.5, 0.4, '10 | 20 | 30', 'oak', 3.6), b: drawer(0, 1.5, 0.4, '50 | 60 | 70', 'oak', 3.6), c: drawer(3.6, 1.5, 0.4, '90 | 95', 'oak', 3.6), d: drawer(5.2, 1.5, 0.4, '', 'oak', 1), ra: ['line', { a: 'r', b: 'a', y: 0.35, tint: 'oak' }], rb: ['line', { a: 'r', b: 'b', y: 0.35, tint: 'oak' }], rc: ['line', { a: 'r', b: 'c', y: 0.35, tint: 'oak' }], rd: ['line', { a: 'r', b: 'd', y: 0.35, tint: 'oak', vis: 0 }], bot: ['bot', { x: -5, z: 3, s: 0.8 }], card: ['t_card', { x: 0, z: 3, tint: 'plum', tag: 'reads: 0', tone: 'plum' }], nu: ['t_parcel', { x: -2.6, z: 3, s: 0.65, tint: 'persimmon', tag: '65', tone: 'red', vis: 0 }] }; BT.d[1].vis = 0;
  KT3D.lab('wide-cabinet-3d', { set: 'depot', view: { dist: 13.8, y: 1.6 }, actors: BT, scenes: [{ tab: 'Find 60', code: py`
i = bisect_left(node.keys, key)
if i < len(node.keys) and node.keys[i] == key:
    return True
node = read_page(node.children[i])
`, start: ['A small B-tree', 'Each block is a node with many keys. Real nodes hold hundreds.'], steps: [{ t: 'Read the root', p: '60 lies between 40 and 80, so take the <b>middle</b> child. One look inside the page costs nearly nothing.', line: [1, 4], do: { r: { idle: 'glow' }, card: { tag: 'reads: 1' }, rb: { tint: 'gold' } } }, { t: 'Read the child', p: 'And there is 60. Two reads for all these keys.', line: [1, 2, 3], do: { r: { idle: '' }, b: { idle: 'glow', tint: 'teal' }, card: { tag: 'reads: 2', tint: 'teal', tone: 'teal' } }, out: 'True' }] },
    { tab: 'Add 65', code: py`
node.keys.insert(i, key)
if len(node.keys) > 3:
    middle, right = split(node)
    parent.keys.insert(i, middle)
    parent.children.insert(i + 1, right)
`, set: { card: { tag: 'at most 3 keys' }, nu: { vis: 1 } }, steps: [{ t: '65 goes to a leaf', p: 'New keys always go to a leaf. This one now holds four keys: too many.', line: [1, 2], do: { nu: { x: 0, y: 1.8, z: 1, vis: 0, hop: 0.6 }, b: { tag: '50 | 60 | 65 | 70', tint: 'red', idle: 'shake' } } }, { t: 'Split it', p: 'The leaf becomes two. The middle key 65 will go up.', line: [3], do: { b: { x: -1.25, tag: '50 | 60', tint: 'teal', idle: '', sx: 2.4 }, d: { vis: 1, x: 1.45, tag: '70', tint: 'teal', sx: 1.9 }, a: { x: -4.1, sx: 3 }, c: { x: 4.1, sx: 2.6 } } }, { t: 'The middle key moves up', p: 'The root has three keys and four children now. All leaves are still on the same level.', line: [4, 5], do: { r: { tag: '40 | 65 | 80', sx: 3.4 }, rd: { vis: 1 }, card: { tag: 'still 2 levels', tint: 'teal', tone: 'teal' } } }] },
    { tab: 'A binary tree on a disk', code: py`
node = read_page(node.left)     # one key per page
`, set: { a: { vis: 0 }, b: { vis: 0 }, c: { vis: 0 }, ra: { vis: 0 }, rb: { vis: 0 }, rc: { vis: 0 }, r: { tag: '40', sx: 1 } }, steps: [{ t: 'One key in each page', p: 'A page has room for hundreds of keys, but only one is used.', line: [1], do: { r: { tint: 'red' } } }, { t: '30 reads for a billion keys', p: 'On a hard disk with 10 milliseconds for each read, that is 300 milliseconds for one search.', line: [1], do: { card: { tag: 'reads: 30', tint: 'red', tone: 'red', idle: 'shake' } }, pop: ['red', 'Far too many slow reads', 'Put as many keys into a node as fit into one page. Then 4 levels are enough.', 0, 'Back to the B-tree'] }] }] });

  /* skip list */
  var SK = [[10, 1], [20, 1], [30, 3], [45, 1], [50, 2], [60, 1]], sx = function (i) { return -3.4 + i * 1.5; }, SL = {}; SK.forEach(function (k, i) { for (var l = 0; l < k[1]; l++) SL['s' + k[0] + '_' + l] = ['t_block', { x: sx(i), y: 0.15 + l * 1.15, z: 0, s: 0.8, tint: ['oak', 'mustard', 'plum'][l], tag: l === 0 ? String(k[0]) : '', tagY: l === 0 ? -0.75 : undefined, info: ['Key ' + k[0] + ', lane ' + (l + 1), 'It links to the next stop on this lane.'] }]; });
  for (var l = 0; l < 3; l++) SL['h_' + l] = ['t_block', { x: -5.2, y: 0.15 + l * 1.15, z: 0, s: 0.8, tint: 'dark', tag: 'lane ' + (l + 1), tagY: 0.05 }]; [['h', 's30', 2], ['h', 's30', 1], ['s30', 's50', 1], ['h', 's10', 0], ['s10', 's20', 0], ['s20', 's30', 0], ['s30', 's45', 0], ['s45', 's50', 0], ['s50', 's60', 0]].forEach(function (e) { SL['l' + e[0] + e[1] + e[2]] = ['link', { a: e[0] + '_' + e[2], b: e[1] + '_' + e[2], y: 0.4, tint: 'grey' }]; });
  SL.bot = ['bot', { x: -5.2, z: 1.7, s: 0.7 }]; SL.card = ['t_card', { x: 2, z: 3, tint: 'plum', tag: 'looking for 45', tone: 'plum' }]; function G(k) { var o = {}; o[k] = { tint: 'gold' }; return o; }
  KT3D.lab('express-lanes-3d', { set: 'depot', view: { dist: 13.8, y: 1.5 }, actors: SL, scenes: [{ tab: 'Express lanes', code: py`
for lane in range(top, -1, -1):
    while node.next[lane] and node.next[lane].key < key:
        node = node.next[lane]
`, start: ['Six keys, three lanes', 'Each lane above stops at fewer keys.'], steps: [{ t: 'Top lane: jump to 30', p: '30 is less than 45. One hop passes 10 and 20.', line: [1, 2, 3], do: TOWN.all(G('lhs302'), { s30_2: { idle: 'glow' }, bot: { x: sx(2), hop: 1.1 }, card: { tag: '1 hop' } }) }, { t: 'Down one lane', p: 'The next stop on lane 2 is 50. Too far, so go down again.', line: [1, 2], do: { s30_2: { idle: '' }, s30_1: { idle: 'glow' }, ls30s501: { tint: 'red' } } }, { t: 'Bottom lane: 45', p: 'The next one is 45. Found with 2 hops, not 4. In a list with a million keys it would be about 40, not half a million.', line: [1, 2], do: TOWN.all(G('ls30s450'), { s30_1: { idle: '' }, s45_0: { idle: 'glow', tint: 'teal' }, bot: { x: sx(3) }, card: { tag: '2 hops', tint: 'teal', tone: 'teal' } }) }] },
    { tab: 'Only one lane', code: py`
while node.next and node.next.key < key:
    node = node.next
`, set: Object.keys(SL).filter(function (k) { return /_[12]$/.test(k) || /[12]$/.test(k) && k[0] === 'l'; }).reduce(function (o, k) { o[k] = { vis: 0 }; return o; }, {}), steps: [10, 20, 30, 45].map(function (k, i) { return { t: 'Hop ' + (i + 1) + ': ' + k, p: i < 3 ? k + ' is less than 45, so go on.' : 'Found after 4 hops. Every key is a stop.', line: [1, 2], do: { bot: { x: sx(i), hop: 0.4 }, card: { tag: (i + 1) + (i ? ' hops' : ' hop') } } }; }) },
    { tab: 'Throw the coin', code: py`
height = 1
while coin.random() < 0.5:
    height += 1
`, set: { card: { tag: 'add 60' }, s60_0: { vis: 0 }, ls50s600: { vis: 0 } }, steps: [{ t: '60 goes into the bottom lane', p: 'Every key has lane 1.', line: [1], do: { s60_0: { vis: 1, hop: 0.8 }, ls50s600: { vis: 1 } } }, { t: 'Tails', p: 'So it stays at one lane. With heads it would get lane 2, and could throw again. Nobody else has to move.', line: [2], do: { card: { tag: 'coin: tails', idle: 'spin' }, bot: { x: sx(5) - 0.2, z: 1.9 } } }] }] });

  KTINFO.sheet('ordered-compared', { title: 'Ordered structures compared', sub: 'n keys. All of them can give the keys in sorted order.', c: 'moss', blocks: [
    { c: 'moss', head: ['Structure', 'Find', 'Add or remove', 'Best for'], table: [['Sorted array', '`O(log n)`', '`O(n)`', 'Keys that rarely change'], ['Plain search tree', '`O(log n)` to `O(n)`', '`O(log n)` to `O(n)`', 'Learning'], ['AVL tree', '`O(log n)`', '`O(log n)`', 'Many searches'], ['Red-black tree', '`O(log n)`', '`O(log n)`', 'Many changes, in memory'], ['B-tree, B+ tree', '`O(log n)`, few reads', '`O(log n)`', 'Disks and databases'], ['Skip list', '`O(log n)` on average', '`O(log n)` on average', 'Simple code, many threads'], ['Hash table (no order)', '`O(1)` on average', '`O(1)` on average', 'Only "is it there?"']] },
    { title: 'Which one do I need?', path: [['Do you need the order, ranges or the nearest key?', 'If not: hash table'], ['Do the keys change?', 'If not: sorted array', 'With binary search'], ['Is the data on a disk?', 'B+ tree', 'Your database has one'], ['Is it in memory and changes a lot?', 'Balanced tree or skip list', 'Take the one from your language']] },
    { title: 'What your language has', c: 'lake', list: [['Python', '`bisect` with a list; the package `sortedcontainers`'], ['JavaScript', 'Nothing built in: a sorted array, or a package'], ['Java', '`TreeMap` and `TreeSet` (red-black)'], ['C++', '`std::map` and `std::set` (usually red-black)'], ['Rust', '`BTreeMap` and `BTreeSet`']] }, { note: 'For up to about a hundred thousand keys, a plain sorted list in Python is often quick enough. Measure first.' }] });
})();
