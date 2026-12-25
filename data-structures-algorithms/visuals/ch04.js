/* Chapter 4: Linked Lists */
(function () {
  var W = function (i) { return -3.1 + i * 2.15; }, TI = ['persimmon', 'teal', 'mustard', 'rose', 'lake', 'plum'];
  var wagonInfo = ['A wagon is a node', 'It carries one value and knows only the wagon behind it.'];
  function wagon(i, v, o) { return ['t_coach', Object.assign({ x: W(i), z: 0.2, s: 0.62, tint: TI[i], tag: v, info: wagonInfo }, o)]; }
  function link(a, b, o) { return ['link', Object.assign({ a: a, b: b, y: 1.45, tint: 'plum' }, o)]; }
  var V = { dist: 15, y: 1.1 };
  KT3D.lab('parcel-train-3d', { set: 'square', view: V, actors: TOWN.all(TOWN.rails(0.2), { head: ['t_loco', { x: -5.2, z: 0.2, s: 0.62, ry: Math.PI, tint: 'red', tag: 'head', tone: 'red', info: ['The head', 'The only thing the program remembers. Lose it, and the whole train is gone.'] }], a: wagon(0, 'tea'), b: wagon(1, 'pen'), c: wagon(2, 'map'), d: wagon(3, 'key'), x: wagon(4, 'cup', { x: -4.6, z: 3, tint: 'gold' }), l0: link('head', 'a'), l1: link('a', 'b'), l2: link('b', 'c'), l3: link('c', 'd'), lx: link('x', 'a', { vis: 0, tint: 'gold' }), bot: ['bot', { x: -5.2, z: 2.4, s: 0.7, info: ['The conductor', 'Can only follow links, from one wagon to the next.'] }] }), scenes: [
    { tab: 'Walk to wagon 3', code: py`
node = head
for _ in range(3):
    node = node.next
print(node.value)
`, start: ['Four wagons', 'Each wagon has a link to the next one. There is no list of all wagons anywhere.'], steps: [
      { t: 'Start at the head', p: 'The first wagon is all we know: "tea".', line: [1], do: { bot: { x: W(0), z: 2 } }, out: 'at tea' }, { t: 'Follow the link', p: 'Its link leads to "pen". One step.', line: [2, 3], do: { bot: { x: W(1) }, l1: { tint: 'persimmon' } }, out: 'at pen' }, { t: 'Again', p: 'And to "map". Two steps.', line: [2, 3], do: { bot: { x: W(2) }, l2: { tint: 'persimmon' } }, out: 'at map' },
      { t: 'Arrived', p: 'Wagon 3 is "key". Three steps, because nobody can calculate where it stands. For wagon 1,000 it would be 1,000 steps: <b>O(n)</b>.', line: [4], do: { bot: { x: W(3), arm: [0, 1.4] }, l3: { tint: 'persimmon' }, d: { idle: 'glow' } }, out: 'key' }] },
    { tab: 'Add in front', code: py`
new = Node("cup")
new.next = head
head = new
`, set: { bot: { x: 4.4, z: 3 } }, steps: [
      { t: 'A new wagon', p: 'It stands beside the track. It can be anywhere.', line: [1], do: { x: { idle: 'bob' } } }, { t: 'It links to the first wagon', p: 'The new wagon now knows "tea", and through it the whole train.', line: [2], do: { x: { idle: '' }, lx: { vis: 1 } } },
      { t: 'The head moves', p: 'The engine now links to "cup". Two links, and nobody else moved: <b>O(1)</b>.', line: [3], do: { l0: { b: 'x', tint: 'gold' }, x: { idle: 'glow' } } }] },
    { tab: 'Lose the head', code: py`
head = None
`, steps: [{ t: 'The head is gone', p: 'The wagons are still there, but no program can reach them. Python will clear them away.', line: [1], do: { head: { vis: 0 }, l0: { vis: 0 }, a: { tint: 'grey' }, b: { tint: 'grey' }, c: { tint: 'grey' }, d: { tint: 'grey' }, bot: { idle: 'shake' } }, pop: ['red', 'Nobody knows the train', 'Keep the head, and walk with a second name such as <code>node</code>.', 0, 'Walk again'] }] }] });

  KTLAB.custom('relink-lab', function (box) {
    var S = ['x.next = c', 'b.next = x', 'b.next = c'], done, st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card' }), row = el('div', { class: 'kl-row' }), log = el('pre', { class: 'kl-out' });
    [st, el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px' }, [el('b', { text: 'Write the next line:' }), row, log]), note]), el('div', { class: 'kl-row' }, [resetBtn(start)])].forEach(function (e) { box.appendChild(e); });
    function start() { done = []; show(); }
    function show() {
      var L = { a: 'b', b: 'c', c: null, x: null }; done.forEach(function (i) { if (i === 0) L.x = 'c'; if (i === 1) L.b = 'x'; if (i === 2) L.b = 'c'; if (i === 3) L.x = L.b; });
      var out = [], n = 'a', loop = false; while (n && out.length < 6) { if (out.indexOf(n) >= 0) { loop = true; break; } out.push(n); n = L[n]; }
      var lost = ['a', 'b', 'c', 'x'].filter(function (k) { return out.indexOf(k) < 0; }), good = out.join('') === 'abxc';
      st.innerHTML = ''; st.appendChild(ALGO.draw({ list: out.map(function (k) { return k.toUpperCase(); }), end: loop ? 'back to ' + n.toUpperCase() : 'None', label: 'What you reach from the head', ok: good ? [0, 1, 2, 3] : [], hot: [out.indexOf('x')] }, 500));
      if (lost.length) st.appendChild(ALGO.draw({ arr: lost.map(function (k) { return k.toUpperCase(); }), idx: false, bad: done.length && lost.indexOf('c') >= 0 ? [lost.indexOf('c')] : [], label: 'Not reachable' }, 500));
      row.innerHTML = ''; [[0, 'x.next = b.next', 3], [1, 'b.next = x', 1]].forEach(function (b) { row.appendChild(KTLAB.btn(b[1], function () { done.push(b[2]); show(); })); });
      if (good) row.innerHTML = '';
      log.textContent = done.map(function (i) { return i === 3 ? 'x.next = b.next' : S[i]; }).join('\n') || ' ';
      note.innerHTML = '<p>' + (good ? '<b>Right.</b> First the new node takes over the way to C, then B lets go of it. Try the other order too.' : lost.indexOf('c') >= 0 ? '<b>C is lost.</b> B no longer links to it, and X does not know it' + (L.x === 'x' ? '. X even links to itself, so a walk would never end' : ' yet. If you now write x.next = b.next, X links to itself') + '. Start again with the other order.' : done.length ? 'Good. X knows C now. Nobody links to X yet, so finish the job.' : 'The list is A, B, C. X must come between B and C. You have two lines. Which one is first?') + '</p>';
    }
    start();
  });

  var D = {}; ['A', 'B', 'C', 'D'].forEach(function (k, i) { D[k.toLowerCase()] = wagon(i, k, { x: -3.9 + i * 2.6, info: ['A wagon with two links', 'It knows the wagon before it and the wagon after it.'] }); });
  Object.assign(D, TOWN.rails(0.2)); [['a', 'b'], ['b', 'c'], ['c', 'd']].forEach(function (p) { D['n' + p[0]] = link(p[0], p[1], { y: 1.6, tint: 'teal' }); D['p' + p[1]] = link(p[1], p[0], { y: 0.75, tint: 'persimmon' }); });
  KT3D.lab('double-train-3d', { set: 'square', view: V, actors: Object.assign(D, { bot: ['bot', { x: 1.2, z: 2.6, s: 0.75 }], key: ['t_card', { x: -3.4, z: 3, tint: 'cream', tag: 'green = next, orange = prev', tone: 'dark' }] }), scenes: [
    { tab: 'Remove C', code: py`
def remove(node):
    node.prev.next = node.next
    node.next.prev = node.prev
`, start: ['We hold wagon C', 'We did not walk here from the engine. Somebody gave us this node.'], steps: [
      { t: 'B links past C', p: 'C knows its left neighbour, so no search is needed. B\'s next is now D.', line: [2], do: { nb: { b: 'd', tint: 'gold' }, bot: { arm: [1.3, 0] } } }, { t: 'D links back past C', p: 'D\'s prev is now B.', line: [3], do: { pd: { b: 'b', tint: 'gold' }, bot: { arm: [0, 1.3] } } },
      { t: 'C is out', p: 'Nobody links to C any more. Two links changed, wherever C stood: <b>O(1)</b>.', line: [2, 3], do: { c: { z: 3.4, x: 3.6, hop: 1 }, nc: { vis: 0 }, pc: { vis: 0 }, bot: { x: -0.6 } } }] },
    { tab: 'Forget one link', code: py`
def remove(node):
    node.prev.next = node.next
    # and the way back?
`, steps: [{ t: 'Only one link changes', p: 'Walking forward looks fine: A, B, D.', line: [2], do: { nb: { b: 'd', tint: 'gold' } }, out: 'forward:  A B D' }, { t: 'Now walk backwards', p: 'D still links back to C.', line: [3], do: { pd: { tint: 'red' }, c: { idle: 'shake' }, bot: { x: 3.6 } }, out: 'backward: D C B A', pop: ['red', 'Two different lists', 'Forward and backward no longer agree. Such a mistake shows up much later. Always change both sides.', 0] }] }] });

  ALGO.player('reversal-stepper', { code: py`
def reverse(head):
    before, node = None, head
    while node is not None:
        after = node.next
        node.next = before
        before, node = node, after
    return before
`, inputs: [['v', 'Values', '1 2 3 4', { len: 8 }]], presets: [['One node', { v: '7' }], ['Six nodes', { v: '5 1 4 2 8 3' }]],
    run: function (T, v) {
      var a = v.v, n = a.length; function V(i, note) { return [{ list: a.slice(0, i).reverse(), label: 'before: already turned round', ok: a.slice(0, i).map(function (_, k) { return k; }) }, { list: a.slice(i), label: 'node: still to do', hot: [0], at: i < n ? { node: 0 } : {} }]; }
      T.at(2, 'before is empty, and node is the head.', V(0));
      for (var i = 0; i < n; i++) {
        T.at(4, 'Save the way: after = ' + (i + 1 < n ? a[i + 1] : 'None') + '.', V(i).concat([{ vars: { after: i + 1 < n ? a[i + 1] : 'None' } }])); T.count('arrows turned');
        T.at([5, 6], 'Turn the arrow: ' + a[i] + ' now links to ' + (i ? a[i - 1] : 'None') + '. Then all names move one place on.', V(i + 1).concat([{ vars: { before: a[i], node: i + 1 < n ? a[i + 1] : 'None' } }]));
      }
      T.at(7, 'node is None, so we are done. before is the new head.', [{ list: a.slice().reverse(), ok: a.map(function (_, k) { return k; }), at: { head: 0 } }], { good: 1 }); T.done(a.slice().reverse());
    } });

  var P = { A: [-5, 0.6], B: [-3, 0.6], C: [-1, 0.6], D: [0.8, -1], E: [3.2, -1], F: [4.6, 0.6], G: [3.2, 2.3], H: [0.8, 2.3] }, K = 'ABCDEFGH', N = {};
  K.split('').forEach(function (k, i) { N[k] = ['t_node', { x: P[k][0], z: P[k][1], s: 1.25, tint: i < 2 ? 'cream' : 'oak', tag: k, tagY: -0.2, info: ['Node ' + k, i < 2 ? 'On the way to the loop.' : 'Part of the loop.'] }]; if (i < 7) N['l' + k] = link(k, K[i + 1], { y: 0.12, tint: 'dark' }); }); N.lH = link('H', 'C', { y: 0.12, tint: 'red' });
  var order = 'ABCDEFGH', next = function (i) { return i === 7 ? 2 : i + 1; }, at = function (i, d) { return { x: P[order[i]][0] + d, z: P[order[i]][1], hop: 0.4 }; }, steps = [], s = 0, f = 0;
  for (var q = 1; ; q++) { s = next(s); f = next(next(f)); steps.push({ t: 'Step ' + q + ': slow ' + order[s] + ', fast ' + order[f], p: s === f ? 'They meet at ' + order[s] + '. In a list without a loop this can never happen.' : 'Slow takes one step, fast takes two.' + (f < s ? ' The fast one has already gone round.' : ''), line: s === f ? [2, 3, 4] : [1, 2], do: { slow: at(s, -0.25), fast: at(f, 0.25) }, pop: s === f ? ['green', 'There is a loop', 'The distance shrank by one in every step, until it was zero.'] : undefined }); if (s === f) break; }
  var steps2 = [{ t: 'Slow goes back to the head', p: 'Fast stays where they met. From now on both take one step at a time.', line: [1], do: { slow: at(0, -0.25) } }], a = 0, b = s; while (a !== b) { a = next(a); b = next(b); steps2.push({ t: 'Both: ' + order[a] + ' and ' + order[b], p: a === b ? 'They meet at <b>C</b>, exactly where the loop begins.' : 'One step each.', line: a === b ? [2, 5] : [2, 3, 4], do: Object.assign({ slow: at(a, -0.25), fast: at(b, 0.25) }, a === b ? { C: { tint: 'gold', idle: 'glow' } } : {}) }); }
  var meet = { fast: at(s, 0.25), slow: at(s, -0.25) };
  KT3D.lab('two-trains-3d', { set: 'square', view: { dist: 15, pitch: 0.62, y: 0.6 }, actors: Object.assign(N, { slow: ['t_loco', { x: P.A[0] - 0.25, z: P.A[1], y: 0.25, s: 0.36, tint: 'teal', tag: 'slow', tone: 'teal' }], fast: ['t_loco', { x: P.A[0] + 0.25, z: P.A[1], y: 0.25, s: 0.36, tint: 'red', tag: 'fast', tone: 'red' }] }), scenes: [
    { tab: 'Is there a loop?', code: py`
while fast is not None and fast.next is not None:
    slow, fast = slow.next, fast.next.next
    if slow is fast:
        return True
return False
`, start: ['A track with a mistake', 'H links back to C. A normal walk would never end.'], steps: steps }, { tab: 'Where does it begin?', set: meet, code: py`
slow = head
while slow is not fast:
    slow = slow.next
    fast = fast.next
return slow
`, start: ['They have just met', 'Now find the node where the loop begins.'], steps: steps2 }] });

  KTINFO.sheet('array-vs-list', { title: 'Array or linked list?', sub: 'What each one is good at.', c: 'teal', blocks: [
    { n: 2, cards: [{ op: 'array', title: 'Side by side', text: 'Item i is found by calculation. Neighbours load together.', res: 'Python list, JavaScript array' }, { op: 'linked list', title: 'Hand in hand', text: 'Each node links to the next. Nodes can lie anywhere.', res: 'Inside deque, OrderedDict, LRU caches' }] },
    { head: ['Operation', 'Array', 'Linked list'], table: [['Read item i', '✓ `O(1)`', '✕ `O(n)`'], ['Add at the end', '✓ `O(1)` amortized', '`O(1)` if you keep the tail'], ['Add at the front', '✕ `O(n)`', '✓ `O(1)`'], ['Remove a node you hold', '✕ `O(n)`', '✓ `O(1)` when doubly linked'], ['Search a value', '`O(n)`', '`O(n)`'], ['Search in sorted data', '✓ `O(log n)`', '✕ `O(n)`'], ['Memory for each item', 'one place', 'one place and one or two links'], ['Walking through everything', '✓ quick, the cache helps', '✕ slow, jumps around']] },
    { path: [['Do you need item number i?', 'Array'], ['Do you hold a node and move or remove it often?', 'Doubly linked list'], ['Do you add and remove only at the two ends?', 'Deque', 'Chapter 5'], ['Not sure?', 'Array', 'Measure before you change it']] }] });

  KTLAB.clinic('fix-links', [
    { code: 'def insert_after(node, new):\n    node.next = new\n    new.next = node.next', line: 3, error: 'The program walks through the list for ever.', options: [['Swap the two lines', ''], ['Return node at the end', 'The walk would still go round for ever.'], ['Use a doubly linked list', 'The same mistake would be possible there.']], answer: 0, fixed: 'def insert_after(node, new):\n    new.next = node.next\n    node.next = new', why: 'After the first line node.next was already the new node, so it linked to itself.' },
    { code: 'def remove(head, value):\n    node = head\n    while node.next.value != value:\n        node = node.next\n    node.next = node.next.next\n    return head', line: 3, error: "AttributeError: 'NoneType' object has no attribute 'value'", options: [['Start at head.next', 'It would still fall off the end when the value is missing.'], ['Also check that node.next is not None', ''], ['Remove the return', 'Then the caller gets nothing at all.']], answer: 1, fixed: 'def remove(head, value):\n    node = head\n    while node.next and node.next.value != value:\n        node = node.next\n    if node.next:\n        node.next = node.next.next\n    return head', why: 'When the value is not in the list, node.next is None at the end. (The head itself still needs a dummy node.)' },
    { code: 'def reverse(head):\n    before, node = None, head\n    while node:\n        node.next = before\n        before = node\n        node = node.next\n    return before', line: [4, 6], error: 'Input 1 -> 2 -> 3, output: 1', options: [['Return node', 'node is None at the end.'], ['Start with before = head', 'Then the first node links to itself.'], ['Save node.next before turning the arrow', '']], answer: 2, fixed: 'def reverse(head):\n    before, node = None, head\n    while node:\n        after = node.next\n        node.next = before\n        before = node\n        node = after\n    return before', why: 'node.next was changed first and then used as the way forward. It led backwards.' },
    { code: 'def print_all(head):\n    while head.next is not None:\n        print(head.value)\n        head = head.next', line: 2, error: 'Input 1 -> 2 -> 3, printed: 1 2', options: [['Loop while head is not None', ''], ['Print head.next.value', 'Then the first value is missing.'], ['Print once more after the loop', 'That crashes for an empty list.']], answer: 0, fixed: 'def print_all(head):\n    while head is not None:\n        print(head.value)\n        head = head.next', why: 'The last node has no next, so the loop stopped one node too early. An empty list works now too.' }]);
})();
