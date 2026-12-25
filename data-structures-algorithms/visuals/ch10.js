/* Chapter 10: Trees */
(function () {
  function K(v, id, kids) { return { v: v, id: id, kids: kids || [] }; }
  var W = K('Oak', 'o', [K('North', 'n', [K('Owl', 'ow'), K('Nest', 'ne', [K('Egg', 'eg')])]), K('South', 's', [K('Swing', 'sw'), K('Lamp', 'la'), K('Kite', 'ki')]), K('West', 'w')]);
  var oak = TOWN.tree(W, { w: 9.6, top: 4.6, dy: 1.3, z: 0, s: 1.15, tint: 'oak', info: ['A node', 'It holds a value and links to its children.'] }), OFF = { tint: 'oak', idle: '' };
  function off(l) { return TOWN.each(l, OFF); } function on(l, c) { return TOWN.each(l, { tint: c, idle: 'glow' }); }
  KT3D.lab('town-oak-3d', { set: 'square', view: { dist: 14, y: 1.9 }, actors: TOWN.all(oak, { bot: ['bot', { x: -4.9, z: 2.8, s: 0.8 }], card: ['t_card', { x: 3.4, z: 3, tint: 'plum', tag: '10 nodes', tone: 'plum' }], up: ['link', { a: 'now', b: 'nsw', y: 0.2, tint: 'red', vis: 0 }] }), scenes: [
    { tab: 'The words', code: py`
oak = ("Oak", [
    ("North", [("Owl", []), ("Nest", [("Egg", [])])]),
    ("South", [("Swing", []), ("Lamp", []), ("Kite", [])]),
    ("West", []),
])
`, start: ['A tree that hangs upside down', 'Ten nodes. In computer science the root is at the top.'], steps: [
      { t: 'The root', p: '"Oak" is the only node without a parent. Every way starts here.', line: [1], do: TOWN.all(on(['no'], 'persimmon'), { card: { tag: 'root: Oak' } }) }, { t: 'Parent and children', p: '"South" is the parent of "Swing", "Lamp" and "Kite". They are its children.', line: [3], do: TOWN.all(off(['no']), on(['ns'], 'plum'), on(['nsw', 'nla', 'nki'], 'lake'), { card: { tag: 'one parent, three children' } }) },
      { t: 'Leaves', p: 'Nodes without children: Owl, Egg, Swing, Lamp, Kite and West.', line: [2, 3, 4], do: TOWN.all(off(['ns']), on(['now', 'neg', 'nsw', 'nla', 'nki', 'nw'], 'green'), { card: { tag: '6 leaves', tint: 'moss', tone: 'green' } }) }, { t: 'Depth and height', p: 'From the oak to the egg are 3 steps. So the egg has depth 3, and the whole tree has height 3.', line: [2], do: TOWN.all(off(['now', 'nsw', 'nla', 'nki', 'nw']), on(['no', 'nn', 'nne', 'neg'], 'mustard'), { card: { tag: 'height 3', tint: 'mustard', tone: 'gold' } }) },
      { t: 'A subtree', p: '"North" with everything below it is a tree again. That is why recursion fits so well.', line: [2], do: TOWN.all(off(['no']), on(['nn', 'now', 'nne', 'neg'], 'teal'), { card: { tag: 'subtree of North', tint: 'teal', tone: 'teal' } }) }] },
    { tab: 'Not a tree', code: py`
owl.children.append(swing)     # Swing already hangs on South
`, steps: [{ t: 'Swing gets a second parent', p: 'Now two ways lead to "Swing": over North and over South.', line: [1], do: TOWN.all(on(['nsw', 'ns', 'now'], 'red'), { up: { vis: 1 }, card: { tag: 'two parents', tint: 'red', tone: 'red' } }), pop: ['red', 'This is a graph, not a tree', 'In a tree each node has <b>one</b> parent. A walk over this one would count Swing twice.', 0] }] }] });

  /* trees typed as a level list: A B C - D means A has B and C, B has no left child but D on the right */
  function tree(a, num) { var n = a.length; if (n > 15) throw 'At most 15 places, please.'; a.forEach(function (x, i) { if (x !== '-' && i && (a[(i - 1) >> 1] === '-')) throw x + ' has no parent. Its parent place is empty (-).'; if (num && x !== '-' && !/^-?\d+$/.test(x)) throw 'Only whole numbers, and - for an empty place.'; if (x.length > 4) throw 'Short names, please: at most 4 letters.'; }); if (a[0] === '-') throw 'The root cannot be empty.'; return (function f(i) { return i < n && a[i] !== '-' ? { v: num ? +a[i] : a[i], id: i, l: f(2 * i + 1), r: f(2 * i + 2) } : null; })(0); }
  var PREP = 'class Node:\n    def __init__(self, value, left=None, right=None):\n        self.value = self.key = value; self.left = left; self.right = right\ndef T(a, i=0):\n    return Node(a[i], T(a, 2 * i + 1), T(a, 2 * i + 2)) if i < len(a) and a[i] != "-" else None\ndef N(a):\n    return T([x if x == "-" else int(x) for x in a])\n';
  var TI = [['t', 'Tree, level by level (- = empty)', 'F B G A D - I', { kind: 'words', len: 15 }]], TP = [['Seven nodes', { t: 'A B C D E F G' }], ['A chain', { t: 'A B - C' }], ['Search tree', { t: '50 30 70 20 40 60 80' }]];
  function trav(tab, when) { var name = tab.toLowerCase(), body = ['    out.append(node.value)', '    ' + name + '(node.left, out)', '    ' + name + '(node.right, out)'], L = when === 0 ? body : when === 1 ? [body[1], body[0], body[2]] : [body[1], body[2], body[0]];
    return { tab: tab, code: 'def ' + name + '(node, out):\n    if node is None:\n        return out\n' + L.join('\n') + '\n    return out', call: name + '(T({t}), [])', run: function (T, v) { var root = tree(v.t), out = [], st = [], seen = []; function V(n) { return [{ tree: root, hot: n ? [n.id] : [], ok: seen }, { arr: out, idx: false, label: 'visited' }, { stack: st, label: 'call stack', half: 1 }]; }
      (function f(n) { st.push(n.v); T.at(1, 'Arrive at ' + n.v + '.', V(n)); function visit() { out.push(n.v); seen.push(n.id); T.count('visits'); T.at(4 + when, '<b>Visit ' + n.v + '</b>, ' + ['before its subtrees.', 'after the left side and before the right side.', 'after both sides.'][when], V(n)); } if (!when) visit(); if (n.l) f(n.l); else T.at([2, 3], 'Nothing on the left of ' + n.v + '.', V(n)); if (when === 1) visit(); if (n.r) f(n.r); else T.at([2, 3], 'Nothing on the right of ' + n.v + '.', V(n)); if (when === 2) visit(); st.pop(); })(root);
      T.at(7, tab + ': <b>' + out.join(' ') + '</b>.', V(null), { good: 1 }); T.done(out); } }; }
  ALGO.player('traversal-player', { prep: PREP, inputs: TI, presets: TP, tabs: [trav('Preorder', 0), trav('Inorder', 1), trav('Postorder', 2)] });

  /* lanterns, level by level */
  function b(v, l, r) { return { v: v, id: v, l: l, r: r }; }
  var LT = b(1, b(2, b(4), b(5)), b(3, b(6), b(7))), lan = TOWN.tree(LT, { part: 't_lantern', w: 9.2, top: 3.7, dy: 1.35, z: 0, s: 1.7, lift: 0.7, tint: 'grey', info: ['A lantern', 'It lights up when it comes out of the queue.'] }), qx = function (i) { return -2.6 + i * 1.15; };
  for (var i = 1; i <= 7; i++) lan['q' + i] = ['t_parcel', { x: qx(i - 1), z: 3, s: 0.62, tint: 'lake', tag: String(i), vis: 0 }];
  lan.board = ['t_card', { x: -4.4, z: 3, tint: 'lake', tag: 'the queue', tone: 'blue' }]; lan.bot = ['bot', { x: 4.9, z: 2.6, s: 0.8 }];
  var stp = [], q = [1], kid = { 1: [2, 3], 2: [4, 5], 3: [6, 7] }; while (q.length) { var n = q.shift(), d = {}; d['n' + n] = { tint: 'gold', idle: 'glow' }; d['q' + n] = { x: -3.6, y: 1, vis: 0, hop: 0.6 }; (kid[n] || []).forEach(function (k) { q.push(k); }); q.forEach(function (k, j) { d['q' + k] = { x: qx(j), vis: 1, wait: 0.3 }; }); stp.push({ t: 'Lantern ' + n, p: (n === 1 ? 'The root is alone in the queue. ' : n === 2 || n === 4 ? 'The level above is finished. ' : '') + (kid[n] ? 'It lights up, and its children ' + kid[n].join(' and ') + ' go to the <b>back</b> of the queue.' : 'It has no children, so nothing joins the queue.'), line: kid[n] ? [2, 3, 4, 5, 6] : [2, 3], do: d, out: n === 7 ? '1 2 3 4 5 6 7' : undefined }); }
  var dfs = [1, 3, 7, 6, 2, 5, 4].map(function (n, i) { var d = {}; d['n' + n] = { tint: 'persimmon', idle: 'glow' }; return { t: 'Lantern ' + n, p: i < 1 ? 'The root again.' : i < 3 ? 'Straight down the right side.' : 'Only now comes the rest.', line: [2, 3], do: d, out: i === 6 ? '1 3 7 6 2 5 4' : undefined }; });
  dfs[2].pop = ['red', 'Not level by level', 'A stack takes the <b>newest</b> node, so it runs down one branch. Use <code>popleft()</code> on a deque.', 0, 'Back to the queue'];
  KT3D.lab('lanterns-3d', { set: 'square', view: { dist: 13.5, y: 1.8 }, actors: lan, scenes: [{ tab: 'With a queue', code: py`
while queue:
    node = queue.popleft()
    print(node.value)
    for child in (node.left, node.right):
        if child:
            queue.append(child)
`, start: ['Seven dark lanterns', 'Only the root waits in the queue.'], set: { q1: { vis: 1 } }, steps: stp }, { tab: 'With a stack', code: py`
while stack:
    node = stack.pop()
    print(node.value)
    stack.extend(children(node))
`, set: { board: { tag: 'a stack' } }, steps: dfs }] });

  /* values travel up */
  var VI = [['t', 'Tree, level by level (- = empty)', '1 2 3 4 5 - 6 - - 7', { kind: 'words', len: 15 }]];
  function up(tab, code, call, fn, start, end, lines) { return { tab: tab, code: code, call: call, run: function (T, v) { var root = tree(v.t, 1), notes = {}, best = { v: start === null ? root.v : start }, done = []; function V(n) { return [{ tree: root, hot: n ? [n.id] : [], ok: done, notes: notes }, start === undefined ? null : { vars: { best: best.v } }]; }
      T.at(1, 'Every node waits for the answers of its children. Leaves can answer first.', V()); var r = (function f(n) { if (!n) return fn.empty; var a = f(n.l), c = f(n.r), o = fn(n.v, a, c, best); notes[n.id] = o[0]; done.push(n.id); T.count('nodes'); T.at(lines, 'Node ' + n.v + ' hears <b>' + a + '</b> from the left and <b>' + c + '</b> from the right. ' + o[1], V(n)); return o[0]; })(root);
      T.at(lines, end(r, best.v), V(), { good: 1 }); T.done(start === undefined ? r : best.v); } }; }
  function H(v, a, c) { return [1 + Math.max(a, c), 'It reports 1 + ' + Math.max(a, c) + ' = ' + (1 + Math.max(a, c)) + '.']; } H.empty = -1;
  function D(v, a, c, best) { var w = a + c + 2, m = w > best.v; best.v = Math.max(best.v, w); return [1 + Math.max(a, c), 'The way through it has ' + w + ' steps' + (m ? ', the longest so far' : '') + '. It reports its height ' + (1 + Math.max(a, c)) + '.']; } D.empty = -1;
  function P(v, a, c, best) { a = Math.max(0, a); c = Math.max(0, c); var w = v + a + c, m = w > best.v; best.v = Math.max(best.v, w); return [v + Math.max(a, c), 'Through it: ' + v + ' + ' + a + ' + ' + c + ' = ' + w + (m ? ', the best so far' : '') + '. It can offer one arm to its parent: ' + (v + Math.max(a, c)) + '.']; } P.empty = 0;
  ALGO.player('values-up', { prep: PREP, inputs: VI, presets: [['Longest way avoids the root', { t: '1 2 - 3 4 - - 5 - - 6' }], ['Negative numbers', { t: '-10 9 20 - - 15 7' }]], tabs: [
    up('Height', py`
def height(node):
    if node is None:
        return -1
    left = height(node.left)
    right = height(node.right)
    return 1 + max(left, right)
`, 'height(N({t}))', H, undefined, function (r) { return 'The height of the tree is ' + r + '.'; }, [4, 5, 6]),
    up('Diameter', py`
def diameter(root):
    best = 0
    def height(node):
        nonlocal best
        if node is None:
            return -1
        left, right = height(node.left), height(node.right)
        best = max(best, left + right + 2)
        return 1 + max(left, right)
    height(root)
    return best
`, 'diameter(N({t}))', D, 0, function (r, x) { return 'The longest way has ' + x + ' steps.'; }, [7, 8, 9]),
    up('Best path sum', py`
def best_path(root):
    best = root.value
    def arm(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, arm(node.left))
        right = max(0, arm(node.right))
        best = max(best, node.value + left + right)
        return node.value + max(left, right)
    arm(root)
    return best
`, 'best_path(N({t}))', P, null, function (r, x) { return 'The best path has the sum ' + x + '. An arm with a negative sum was not used.'; }, [7, 8, 9, 10])] });

  /* search tree */
  var ST = b(50, b(30, b(20), b(40)), b(70, b(60), b(80))), bst = TOWN.tree(ST, { w: 9.6, top: 4.3, dy: 1.3, z: 0, s: 1.2, tint: 'oak', info: ['A key', 'Smaller keys hang on its left, bigger ones on its right.'] }), xs = function (k) { return bst['n' + k][1].x; }, ys = function (k) { return bst['n' + k][1].y; };
  bst.neu = ['t_parcel', { x: 0, y: 5.2, z: 1.4, s: 0.7, tint: 'persimmon', tag: '45', tone: 'red', info: ['A new key', 'It looks for its place.'] }]; bst.li = ['line', { a: 'n40', b: 'neu', y: 0.2, tint: 'oak', vis: 0 }]; bst.bot = ['bot', { x: -4.9, z: 2.8, s: 0.8 }]; bst.card = ['t_card', { x: 3.4, z: 3, tint: 'plum', tag: 'add 45', tone: 'plum' }];
  function at(k, tag, side) { var o = { neu: { x: xs(k) + side * 0.65, y: ys(k) + 0.15, z: 0.9, hop: 0.4 }, card: { tag: tag } }; o['n' + k] = { idle: 'glow', tint: 'lake' }; return o; }
  KT3D.lab('left-right-3d', { set: 'square', view: { dist: 14, y: 2 }, actors: bst, scenes: [
    { tab: 'Add 45', code: py`
if key < node.key:
    node.left = put(node.left)
elif key > node.key:
    node.right = put(node.right)
`, start: ['Where does 45 belong?', 'It starts at the root and asks its way down.'], steps: [{ t: '45 < 50', p: 'Smaller, so go <b>left</b>. The whole right half is out of the game.', line: [1, 2], do: at(50, '45 < 50: left', -1) }, { t: '45 > 30', p: 'Bigger, so go <b>right</b>.', line: [3, 4], do: at(30, '45 > 30: right', 1) }, { t: '45 > 40', p: 'Right again. There is nothing there: a free place.', line: [3, 4], do: at(40, '45 > 40: right', 1) },
      { t: '45 has its place', p: 'Three comparisons for eight keys. In a bushy tree with a million keys it would be about twenty.', line: [4], do: { neu: { x: xs(40) + 0.6, y: ys(40) - 1.15, z: 0, hop: 0.2 }, li: { vis: 1 }, card: { tag: '3 comparisons', tint: 'teal', tone: 'teal' }, n40: { idle: '' }, n30: { idle: '' }, n50: { idle: '' } } }] },
    { tab: 'Sorted order', code: py`
def walk(node):
    if node:
        walk(node.left)
        print(node.key)
        walk(node.right)
`, set: { neu: { vis: 0 }, card: { tag: 'inorder' } }, steps: [20, 30, 40, 50, 60, 70, 80].map(function (k, i) { var o = {}; o['n' + k] = { tint: 'green', idle: 'glow' }; return { t: 'Print ' + k, p: ['As far left as possible.', 'The left side of 30 is done, so now 30 itself.', 'The right side of 30.', 'Everything left of the root is done.', 'Now the right side, again as far left as possible.', 'Then 70.', 'Sorted, and nobody ever sorted.'][i], line: [4], do: o, out: i === 6 ? '20 30 40 50 60 70 80' : undefined }; }) },
    { tab: 'Keys in sorted order', code: py`
for key in [20, 30, 40, 50, 60, 70, 80]:
    tree.add(key)
`, set: { neu: { vis: 0 }, card: { tag: '7 sorted keys' } }, steps: [{ t: 'Each key is bigger than all before', p: 'So each one goes to the right of the last one.', line: [1, 2], do: TOWN.all([20, 30, 40, 50, 60, 70, 80].reduce(function (o, k, i) { o['n' + k] = { x: -4.2 + i * 1.3, y: 4.8 - i * 0.68, tint: 'persimmon', wait: i * 0.08 }; return o; }, {}), { 'e50-30': { a: 'n20', b: 'n30' }, 'e30-20': { a: 'n30', b: 'n40' }, 'e30-40': { a: 'n40', b: 'n50' }, 'e50-70': { a: 'n50', b: 'n60' }, 'e70-60': { a: 'n60', b: 'n70' } }) }, { t: 'A tree with height 6', p: 'Looking for 80 passes all seven keys.', line: [2], do: { bot: { idle: 'shake' }, card: { tag: 'height 6, not 2', tint: 'red', tone: 'red' } }, pop: ['red', 'The tree is a linked list now', 'Each step costs O(n). Chapter 11 shows trees that keep themselves bushy.', 0] }] }] });

  /* delete stepper */
  ALGO.player('delete-stepper', { prep: 'class Node:\n    def __init__(self, key):\n        self.key = key; self.left = self.right = None\ndef B(ks):\n    root = None\n    def add(n, k):\n        if n is None: return Node(k)\n        if k < n.key: n.left = add(n.left, k)\n        elif k > n.key: n.right = add(n.right, k)\n        return n\n    for k in ks: root = add(root, k)\n    return root\ndef pre(n): return [n.key] + pre(n.left) + pre(n.right) if n else []\n', code: py`
def delete(node, key):
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    elif node.left is None:
        return node.right
    elif node.right is None:
        return node.left
    else:
        after = node.right
        while after.left:
            after = after.left
        node.key = after.key
        node.right = delete(node.right, after.key)
    return node
`, inputs: [['k', 'Keys, in the order they are added', '50 30 70 20 40 60 80 65', { distinct: 1, len: 14, min: 0, max: 999 }], ['x', 'Delete', 50]], presets: [['A leaf', { x: 20 }], ['One child', { x: 60 }], ['Two children', { x: 50 }], ['Not there', { x: 55 }]], call: 'pre(delete(B({k}), {x}))',
    run: function (T, v) { var root = null, id = 0; v.k.forEach(function (k) { root = (function add(n) { if (!n) return { v: k, id: ++id, l: null, r: null }; if (k < n.v) n.l = add(n.l); else if (k > n.v) n.r = add(n.r); return n; })(root); }); function V(hot, o) { return [Object.assign({ tree: root, hot: hot }, o)]; }
      function del(n, k) { if (!n) { T.at([2, 3], k + ' is not in the tree. Nothing changes.', V([])); return null; } T.count('comparisons'); if (k < n.v) { T.at([4, 5], k + ' < ' + n.v + ': go left.', V([n.id])); n.l = del(n.l, k); return n; } if (k > n.v) { T.at([6, 7], k + ' > ' + n.v + ': go right.', V([n.id])); n.r = del(n.r, k); return n; }
        if (!n.l) { T.at([8, 9], n.r ? '<b>One child.</b> The right child ' + n.r.v + ' moves up.' : '<b>No child.</b> Just take it away.', V([], { bad: [n.id], look: n.r ? [n.r.id] : [] })); return n.r; } if (!n.r) { T.at([10, 11], '<b>One child.</b> The left child ' + n.l.v + ' moves up.', V([], { bad: [n.id], look: [n.l.id] })); return n.l; }
        T.at(12, '<b>Two children.</b> We need the next bigger key.', V([], { bad: [n.id] })); var a = n.r; T.at(13, 'One step to the right: ' + a.v + '.', V([a.id], { bad: [n.id] })); while (a.l) { a = a.l; T.at([14, 15], 'Then left as far as possible: ' + a.v + '.', V([a.id], { bad: [n.id] })); } n.v = a.v; T.at(16, 'Copy ' + a.v + ' into the node. Now it is there twice.', V([a.id], { ok: [n.id] })); T.at(17, 'Delete the lower ' + a.v + '. It has no left child, so that is easy.', V([a.id], { ok: [n.id] })); n.r = del(n.r, a.v); return n; }
      T.at(1, 'Delete ' + v.x + '. First search for it.', V([])); root = del(root, v.x); T.at(18, 'Done. The order is still correct: smaller left, bigger right.', V([]), { good: 1 }); T.done((function p(n) { return n ? [n.v].concat(p(n.l), p(n.r)) : []; })(root)); } });

  ALGO.player('rebuild-tree', { prep: 'class Node:\n    def __init__(self, value):\n        self.value = value; self.left = self.right = None\ndef post(n): return post(n.left) + post(n.right) + [n.value] if n else []\n', code: py`
def rebuild(pre, ino):
    place = {value: i for i, value in enumerate(ino)}
    values = iter(pre)
    def build(lo, hi):
        if lo == hi:
            return None
        node = Node(next(values))
        mid = place[node.value]
        node.left = build(lo, mid)
        node.right = build(mid + 1, hi)
        return node
    return build(0, len(ino))
`, inputs: [['p', 'Preorder', 'F B A D G I', { kind: 'words', len: 12 }], ['q', 'Inorder', 'A B D F G I', { kind: 'words', len: 12 }]], presets: [['A chain', { p: 'A B C D', q: 'D C B A' }], ['Seven nodes', { p: 'A B D E C F G', q: 'D B E A F C G' }], ['They do not fit', { p: 'A B C', q: 'C A B' }, 'refused']], call: 'post(rebuild({p}, {q}))',
    run: function (T, v) { var P = v.p, Q = v.q, k = 0, root = null; if (P.slice().sort().join() !== Q.slice().sort().join()) throw 'Both lists must hold the same names.'; if (P.some(function (x, i) { return P.indexOf(x) !== i; })) throw 'All names must be different.'; if (P.some(function (x) { return x.length > 4; })) throw 'Short names, please.';
      (function chk(lo, hi) { if (lo === hi) return; var m = Q.indexOf(P[k++]); if (m < lo || m >= hi) throw 'No tree has these two lists. ' + P[k - 1] + ' would be on the wrong side.'; chk(lo, m); chk(m + 1, hi); })(0, Q.length); k = 0;
      function V(lo, hi, mid) { return [{ arr: P, hot: [k - 1], dim: P.map(function (_, i) { return i < k - 1 ? i : -1; }), label: 'preorder: the next one is a root' }, { arr: Q, win: [lo, hi - 1], hot: [mid], label: 'inorder: left part, root, right part' }, root ? { tree: root, hot: [P[k - 1]] } : null]; }
      (function build(lo, hi, set) { if (lo === hi) return; var x = P[k++], m = Q.indexOf(x), n = { v: x, id: x, l: null, r: null }; set(n); T.count('nodes'); var L = Q.slice(lo, m).join(' '), R = Q.slice(m + 1, hi).join(' '); T.at([7, 8], '<b>' + x + '</b> is the next root. ' + (L ? 'Left of it: ' + L + '. ' : 'Nothing is left of it. ') + (R ? 'Right of it: ' + R + '.' : 'Nothing is right of it.'), V(lo, hi, m)); build(lo, m, function (c) { n.l = c; }); build(m + 1, hi, function (c) { n.r = c; }); })(0, Q.length, function (n) { root = n; });
      T.at(12, 'Every name has its place. Only this one tree fits both lists.', [{ tree: root }], { good: 1 }); T.done((function p(n) { return n ? p(n.l).concat(p(n.r), [n.v]) : []; })(root)); } });

  KTLAB.sort('which-traversal', { bins: ['Preorder', 'Inorder', 'Postorder', 'Level by level'], items: [['Show a menu with all its submenus, indented', 0, 'The parent is shown before its children.'], ['All keys of a search tree, sorted', 1, 'Smaller ones, the node, bigger ones.'], ['The size of every folder with everything in it', 2, 'The parent needs the answers of its children.'], ['The nearest leaf', 3, 'The first leaf that you meet is the nearest.'], ['Copy a tree, parents first', 0, 'Make the node, then its children.'], ['Delete a folder with its content', 2, 'The content goes first.'], ['The average of each level', 3, 'A queue holds one level at a time.'], ['The third smallest key', 1, 'Walk in sorted order and stop at the third.']] });
})();
