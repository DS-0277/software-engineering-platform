/* Chapter 7: Recursion and Divide and Conquer */
(function () {
  function letter(x, name, tint) { return ['envelope', { x: x, z: 2, s: 1.1, tint: tint, tag: name, info: ['A letter', 'Count it at once. No further question is needed.'] }]; }
  function crate(x, s, name) { return ['crate', { x: x, z: 0.1, s: s, tag: name, tone: 'plum', info: ['A crate', 'It holds letters and maybe more crates.'] }]; }
  KT3D.lab('crates-3d', { set: 'depot', view: { dist: 13.5 }, actors: { A: crate(-3.6, 1.7, 'crate A'), B: crate(0, 1.4, 'crate B'), C: crate(3.2, 1.1, 'crate C'), a: letter(-4.3, 'a', 'mustard'), e: letter(-3, 'e', 'mustard'), b: letter(-0.6, 'b', 'lake'), c: letter(0.7, 'c', 'lake'), d: letter(3.2, 'd', 'rose'), ab: ['link', { a: 'A', b: 'B', y: 1.4, tint: 'grey', vis: 0 }], bc: ['link', { a: 'B', b: 'C', y: 1.4, tint: 'grey', vis: 0 }], bot: ['bot', { x: -5.2, z: 2.4, s: 0.8, tag: '' }] }, scenes: [
    { tab: 'Count the letters', code: py`
def count_letters(crate):
    letters = 0
    for thing in crate:
        if isinstance(thing, list):
            letters += count_letters(thing)
        else:
            letters += 1
    return letters

print(count_letters(["a", ["b", "c", ["d"]], "e"]))
`, start: ['Crate A holds two letters and crate B', 'And crate B holds crate C. They stand side by side here, so that you can see them.'], steps: [
      { t: 'Open crate A', p: 'One letter: a. Then comes a crate. A cannot finish before it knows what is in B, so <b>A waits</b>.', line: [3, 5], do: { a: { y: 0.5, hop: 0.4 }, A: { tag: 'A: 1 + ?', idle: 'glow' }, ab: { vis: 1 }, bot: { x: -1.6 } } },
      { t: 'The same question for crate B', p: 'Two letters, b and c. Then crate C. Now B waits too.', line: [3, 5], do: { b: { y: 0.5, hop: 0.4 }, c: { y: 0.5, hop: 0.4 }, B: { tag: 'B: 2 + ?', idle: 'glow' }, bc: { vis: 1 }, bot: { x: 1.9 } } },
      { t: 'Crate C has no crate inside', p: 'One letter, and that is all. This is the <b>base case</b>: the answer is 1.', line: [7, 8], do: { d: { y: 0.5, hop: 0.4 }, C: { tag: 'C: 1', tone: 'green' }, bot: { x: 4.6 } } },
      { t: 'C answers B', p: 'Now B can finish: 2 + 1 = 3.', line: [5, 8], do: { bc: { tint: 'green', a: 'C', b: 'B' }, B: { tag: 'B: 2 + 1 = 3', tone: 'green', idle: '' }, bot: { x: 1.9 } } },
      { t: 'B answers A', p: 'A has 1 + 3, and its last letter e: 5.', line: [5, 7, 8], do: { ab: { tint: 'green', a: 'B', b: 'A' }, e: { y: 0.5, hop: 0.4 }, A: { tag: 'A: 1 + 3 + 1 = 5', tone: 'green', idle: '' }, bot: { x: -1.6, arm: [1.4, 1.4] } }, out: '5' }] },
    { tab: 'The same crate again', code: py`
def count_letters(crate):
    letters = 0
    for thing in crate:
        if isinstance(thing, list):
            letters += count_letters(crate)
        else:
            letters += 1
    return letters
`, steps: [{ t: 'A small typing mistake', p: 'The call gets <code>crate</code>, not <code>thing</code>. So A asks about A again.', line: [5], do: { A: { tag: 'A asks A', idle: 'shake', tone: 'red' }, bot: { arm: [0, 1.4], idle: 'shake' } } }, { t: 'It never gets smaller', p: 'About a thousand calls later, Python stops it.', line: [5], do: { A: { tag: 'A asks A asks A asks A' } }, out: 'RecursionError: maximum recursion depth exceeded', pop: ['red', 'RecursionError', 'Every call must get a <b>smaller</b> problem. Otherwise the base case is never reached.', 0, 'Count the right way'] }] }] });

  ALGO.player('call-stack-player', { tabs: [
    { tab: 'Factorial', code: py`
def factorial(n):
    if n == 0:
        return 1
    inner = factorial(n - 1)
    return n * inner
`, inputs: [['n', 'n', 4, { min: 0, max: 12 }]], call: 'factorial({n})', run: function (T, v) { var st = []; function V(r) { return [{ stack: st, label: 'call stack (top = running now)' }, r !== undefined ? { vars: { 'comes back': r } } : null]; }
      function f(n) { st.push('factorial(' + n + ')'); T.count('calls'); T.at([1, 2], 'A new note on the stack for n = ' + n + '.', V()); if (!n) { T.at(3, 'Base case. The answer 1 is known at once.', V(1)); st.pop(); return 1; } st[st.length - 1] = n + ' × ?'; T.at(4, 'This call has to wait. It needs factorial(' + (n - 1) + ') first.', V()); var r = f(n - 1); st[st.length - 1] = n + ' × ' + r + ' = ' + n * r; T.at(5, 'The inner call came back with ' + r + '. Now ' + n + ' × ' + r + ' = <b>' + n * r + '</b>.', V(n * r)); st.pop(); return n * r; }
      var a = f(v.n); T.at(5, 'The stack is empty again. The answer is ' + a + '.', V(a), { good: 1 }); T.done(a); } },
    { tab: 'Before and after', code: py`
def countdown(n, log):
    log.append(n)
    if n > 0:
        countdown(n - 1, log)
    log.append(-n)
    return log
`, inputs: [['n', 'n', 3, { min: 0, max: 10 }]], call: 'countdown({n}, [])', run: function (T, v) { var st = [], log = []; function V() { return [{ stack: st, label: 'call stack' }, { arr: log, idx: false, label: 'log' }]; } (function f(n) { st.push('n = ' + n); log.push(n); T.count('calls'); T.at([1, 2], '<b>Before</b> the inner call: write ' + n + '. This happens on the way down.', V()); if (n > 0) { T.at([3, 4], 'Call the next one and wait.', V()); f(n - 1); } log.push(-n || 0); T.at(5, '<b>After</b> the inner call: write ' + (-n || 0) + '. This happens on the way back.', V()); st.pop(); })(v.n); T.at(6, 'Down in one order, back in the reverse order.', V(), { good: 1 }); T.done(log); } },
    { tab: 'No base case', code: py`
def factorial(n):
    inner = factorial(n - 1)
    return n * inner
`, inputs: [['n', 'n', 3, { min: 0, max: 99 }]], run: function (T, v) { var st = []; for (var i = 0; i < 6; i++) { st.push('factorial(' + (v.n - i) + ')'); T.count('calls'); T.at(2, i < 5 ? 'Nothing stops it at 0. It goes on with ' + (v.n - i - 1) + '.' : 'And so on, below zero and further.', [{ stack: st, label: 'call stack' }]); } st = ['… 990 more …'].concat(st); T.at(2, '<b>RecursionError: maximum recursion depth exceeded.</b> The first call is still waiting at the very bottom.', [{ stack: st, bad: [6], label: 'call stack' }], { bad: 1 }); T.done(null); } }] });

  function fib(n, id) { return { v: n, id: id, kids: n < 2 ? [] : [fib(n - 1, id + 'L'), fib(n - 2, id + 'R')] }; }
  var all = [], edges = []; (function w(n) { all.push(n); n.kids.forEach(function (k) { edges.push(['e' + n.id + '-' + k.id, k.id]); w(k); }); })(fib(5, 'r'));
  function ids(k) { return all.filter(function (n) { return n.v === k; }).map(function (n) { return 'n' + n.id; }); }
  var LEFT = ['nr', 'nrL', 'nrLL', 'nrLLL', 'nrLLLL'], KEEP = ['r', 'rL', 'rLL', 'rLLL', 'rLLLL', 'rLLLR', 'rLLR', 'rLR', 'rR'], GONE = all.map(function (n) { return n.id; }).filter(function (i) { return KEEP.indexOf(i) < 0; });
  KT3D.lab('branching-tree-3d', { set: 'square', view: { dist: 15, y: 2 }, actors: TOWN.all(TOWN.tree(fib(5, 'r'), { w: 10.5, top: 5, dy: 1.05, z: 0, s: 0.95, tint: 'oak', info: ['One call of fib', 'The number is n. Its two children are n − 1 and n − 2.'] }), { bot: ['bot', { x: -5.2, z: 2.8, s: 0.8 }], card: ['t_card', { x: 3.6, z: 3, tint: 'plum', tag: '15 calls', tone: 'plum' }] }), scenes: [
    { tab: 'Plain fib', code: py`
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(5))
`, start: ['The tree of fib(5)', 'Each ball is one call. 5 asks 4 and 3, then 4 asks 3 and 2, and so on.'], steps: [
      { t: 'Down the left side first', p: 'These five calls wait at the same time. This is the <b>depth</b>, and it is all the memory needed.', line: [4], do: TOWN.each(LEFT, function (_, i) { return { tint: 'lake', idle: 'glow', wait: i * 0.15 }; }) },
      { t: 'fib(3) appears twice', p: 'The whole branch below it is done twice as well.', line: [4], do: TOWN.all(TOWN.each(LEFT, { tint: 'oak', idle: '' }), TOWN.each(ids(3), { tint: 'persimmon', idle: 'glow' })) },
      { t: 'fib(2) appears three times', p: 'And fib(1) even five times. The computer has already forgotten the answer each time.', line: [4], do: TOWN.all(TOWN.each(ids(3), { idle: '' }), TOWN.each(ids(2), { tint: 'mustard', idle: 'glow' }), TOWN.each(ids(1), { tint: 'teal' })) },
      { t: '15 calls for the answer 5', p: 'For fib(50) there would be about 40 billion balls in this tree.', line: [6], do: TOWN.all(TOWN.each(ids(2), { idle: '' }), { card: { tag: 'fib(50): 40 billion calls', tint: 'red', tone: 'red', idle: 'shake' }, bot: { arm: [1.4, 1.4] } }), out: '5' }] },
    { tab: 'With notes', code: py`
def fib(n, notes={0: 0, 1: 1}):
    if n not in notes:
        notes[n] = fib(n - 1) + fib(n - 2)
    return notes[n]
`, steps: [
      { t: 'The first time: compute and write down', p: 'On the way back, 2, 3, 4 and 5 are each written down once.', line: [2, 3], do: TOWN.all(TOWN.each(LEFT, { tint: 'green' }), { card: { tag: 'notes: 2, 3, 4, 5' } }) },
      { t: 'The second time: just read it', p: 'These branches are cut off, because their answer is already in the notes.', line: [4], do: TOWN.all(TOWN.each(GONE.map(function (i) { return 'n' + i; }), { vis: 0 }), TOWN.each(edges.filter(function (e) { return GONE.indexOf(e[1]) >= 0; }).map(function (e) { return e[0]; }), { vis: 0 }), TOWN.each(['nrR', 'nrLR'], { tint: 'gold', idle: 'glow' }), { card: { tag: '9 calls, not 15', tint: 'teal', tone: 'teal' } }) }] }] });

  ALGO.player('split-combine', { tabs: [
    { tab: 'Biggest number', code: py`
def biggest(a, lo, hi):
    if lo == hi:
        return a[lo]
    mid = (lo + hi) // 2
    left = biggest(a, lo, mid)
    right = biggest(a, mid + 1, hi)
    return max(left, right)
`, inputs: [['a', 'Numbers', '7 2 9 4 1 8 3 6', { len: 12 }]], call: 'biggest({a}, 0, len({a}) - 1)', run: function (T, v) { var a = v.a, notes = {}, eh = [];
      function build(l, h) { var m = l + h >> 1; return l === h ? { v: a[l], id: l + '_' + h } : { v: l + '…' + h, id: l + '_' + h, l: build(l, m), r: build(m + 1, h) }; } var t = build(0, a.length - 1);
      function V(id, ok) { var w = id && id.split('_').map(Number); return [{ arr: a, win: w || undefined }, { label: 'positions, and the answer that comes back below', tree: t, hot: ok ? [] : [id], ok: Object.keys(notes), notes: notes }]; }
      function f(l, h) { var id = l + '_' + h, m = l + h >> 1; T.count('calls'); if (l === h) { notes[id] = a[l]; T.at([2, 3], 'One number is its own maximum: ' + a[l] + '.', V(id)); return a[l]; } T.at(4, '<b>Divide</b>: ' + a.slice(l, m + 1).join(' ') + ' and ' + a.slice(m + 1, h + 1).join(' ') + '.', V(id)); var x = f(l, m), y = f(m + 1, h); notes[id] = Math.max(x, y); T.count('comparisons'); T.at(7, '<b>Combine</b>: the bigger of ' + x + ' and ' + y + ' is ' + notes[id] + '.', V(id)); return notes[id]; }
      var r = f(0, a.length - 1); T.at(7, 'The answer is ' + r + '. Each number was compared about once: O(n).', V('', 1), { good: 1 }); T.done(r); } },
    { tab: 'Largest sum of a stretch', code: py`
def best_sum(a, lo, hi):
    if lo == hi:
        return a[lo]
    mid = (lo + hi) // 2
    left = best_sum(a, lo, mid)
    right = best_sum(a, mid + 1, hi)
    go_left = max(sum(a[i:mid + 1]) for i in range(lo, mid + 1))
    go_right = max(sum(a[mid + 1:j + 1]) for j in range(mid + 1, hi + 1))
    return max(left, right, go_left + go_right)
`, inputs: [['a', 'Numbers', '3 -4 5 -1 2 -6 4 1', { len: 12 }]], call: 'best_sum({a}, 0, len({a}) - 1)', run: function (T, v) { var a = v.a; function sum(l, h) { return a.slice(l, h + 1).reduce(function (s, x) { return s + x; }, 0); } function S(b) { return { left: b[0], right: b[1], crossing: b[2] }; }
      function f(l, h) { if (l === h) { T.at([2, 3], 'Only ' + a[l] + '.', [{ arr: a, win: [l, h], hot: [l] }]); return [a[l], l, h]; } var m = l + h >> 1; T.at(4, '<b>Divide</b> ' + l + ' to ' + h + ' in the middle.', [{ arr: a, win: [l, h], at: { mid: m } }]); var L = f(l, m), R = f(m + 1, h), bl = -1e9, br = -1e9, x = m, y = m + 1, i; for (i = m; i >= l; i--) if (sum(i, m) > bl) { bl = sum(i, m); x = i; } for (i = m + 1; i <= h; i++) if (sum(m + 1, i) > br) { br = sum(m + 1, i); y = i; } T.count('steps in the middle', h - l + 1);
        var hot = []; for (i = x; i <= y; i++) hot.push(i); T.at([7, 8], 'From the middle outwards: ' + bl + ' to the left and ' + br + ' to the right, together ' + (bl + br) + '.', [{ arr: a, win: [l, h], hot: hot, at: { mid: m } }, { vars: S([L[0], R[0], bl + br]) }]); var c = [bl + br, x, y], b = [L, R, c].reduce(function (p, q) { return q[0] > p[0] ? q : p; }); T.at(9, '<b>Combine</b>: the best of ' + L[0] + ', ' + R[0] + ' and ' + c[0] + ' is ' + b[0] + '.', [{ arr: a, win: [l, h], ok: a.map(function (_, k) { return k >= b[1] && k <= b[2] ? k : -1; }) }, { vars: S([L[0], R[0], c[0]]) }]); return b; }
      var r = f(0, a.length - 1); T.at(9, 'The largest sum is ' + r[0] + '.', [{ arr: a, ok: a.map(function (_, k) { return k >= r[1] && k <= r[2] ? k : -1; }) }], { good: 1 }); T.done(r[0]); } }] });

  KTINFO.sheet('three-shapes', { title: 'Three shapes of recursion', sub: 'Compare the work on the levels. Who does the most?', c: 'plum', blocks: [
    { cards: [{ op: 'the top wins', title: 'T(n) = T(n/2) + n', code: '64\n32\n16\n8\n4 ...', res: 'Total: O(n). Example: quickselect on average', text: 'Each level costs half of the one above.' }, { op: 'all equal', title: 'T(n) = 2 T(n/2) + n', code: '64\n32 + 32\n16 + 16 + 16 + 16\n8 × 8\n...', res: 'Total: O(n log n). Example: merge sort', text: 'Every level costs n, and there are log n levels.' }, { op: 'the bottom wins', title: 'T(n) = 4 T(n/2) + n', code: '64\n4 × 32 = 128\n16 × 16 = 256\n64 × 8 = 512\n...', res: 'Total: O(n²). Example: school multiplication', text: 'The calls multiply faster than they shrink.', bad: 1 }] },
    { title: 'The most common ones', c: 'teal', head: ['One call does', 'Total', 'Where you meet it'], table: [['1 call with n/2, own work 1', '`O(log n)`', 'Binary search, fast power'], ['2 calls with n/2, own work 1', '`O(n)`', 'Walk over a tree'], ['2 calls with n/2, own work n', '`O(n log n)`', 'Merge sort'], ['1 call with n − 1, own work 1', '`O(n)`', 'Factorial, list of nodes'], ['1 call with n − 1, own work n', '`O(n²)`', 'Quicksort with bad luck'], ['2 calls with n − 1, own work 1', '`O(2ⁿ)`', 'Towers of Hanoi, all subsets']] },
    { title: 'Three questions', c: 'mustard', strip: [['How many calls?', 'Count the calls that really happen in one run, not the ones in the text.'], ['How much smaller?', 'Half, or only one less? This decides the depth.'], ['How much own work?', 'Loops, slices and copies inside the call count too.']] }, { note: 'Draw the first three levels. You nearly always see at once which shape it is.' }] });

  KTLAB.predict('convert-it', [
    { q: 'Which loop does the same?', code: 'def total(n):\n    if n == 0:\n        return 0\n    return n + total(n - 1)', options: ['t = 0\nwhile n > 0:\n    t += n\n    n -= 1\nreturn t', 't = 0\nwhile n > 0:\n    n -= 1\n    t += n\nreturn t', 'while n > 0:\n    n = n + (n - 1)\nreturn n'], answer: 0, why: 'Add first, then make n smaller. The second one forgets the first n.' },
    { q: 'Which loop does the same?', code: 'def find(node, value):\n    if node is None:\n        return False\n    if node.value == value:\n        return True\n    return find(node.next, value)', options: ['for node in value:\n    return True', 'while node is not None:\n    if node.value == value:\n        return True\n    node = node.next\nreturn False', 'while node.value != value:\n    node = node.next\nreturn True'], answer: 1, why: 'The recursive call is the last thing, so the loop only gives node a new value. The third one crashes when the value is missing.' },
    { q: 'What does this one need?', code: 'def leaves(tree):\n    if not tree.kids:\n        return 1\n    return sum(leaves(k) for k in tree.kids)', options: ['A simple while loop', 'A loop with its own stack', 'It cannot become a loop'], answer: 1, why: 'There are several calls. The other branches must wait somewhere, so you need a stack.' },
    { q: 'In which order must the two be pushed, so that "left" is done first?', code: 'stack = [root]\nwhile stack:\n    node = stack.pop()\n    visit(node)\n    # push left and right here', options: ['left first, then right', 'right first, then left', 'It does not matter'], answer: 1, why: 'A stack gives back the newest one first. So the one you want first is pushed last.' }]);

  KTLAB.clinic('find-base-case', [
    { code: 'def total(numbers):\n    return numbers[0] + total(numbers[1:])', line: 2, error: 'IndexError: list index out of range', options: [['if len(numbers) == 1: return 0', 'Then the last number is lost.'], ['if not numbers: return 0', ''], ['if numbers[0] == 0: return 0', 'It stops at a 0 in the middle, and still crashes without one.']], answer: 1, fixed: 'def total(numbers):\n    if not numbers:\n        return 0\n    return numbers[0] + total(numbers[1:])', why: 'The empty list is the smallest list. Its sum is 0, and it also covers the call with an empty list from outside.' },
    { code: 'def power(x, n):\n    if n == 1:\n        return x\n    return x * power(x, n - 1)', line: 2, error: 'power(5, 0): RecursionError', options: [['if n == 0: return 1', ''], ['if n == 0: return 0', 'Then every power becomes 0.'], ['if n < 1: return x', 'x to the power 0 is 1, not x.']], answer: 0, fixed: 'def power(x, n):\n    if n == 0:\n        return 1\n    return x * power(x, n - 1)', why: 'Choose the smallest case that somebody may ask for. n = 0 jumped over the old base case and went on for ever.' },
    { code: 'def ways(n):\n    if n == 0:\n        return 1\n    return ways(n - 1) + ways(n - 2)', line: 2, error: 'ways(1): RecursionError', options: [['if n < 0: return 1', 'It still goes past 0, and counts ways that do not exist.'], ['if n == 1: return 1', 'Then n = 2 asks for 0 and has no answer for it.'], ['if n <= 1: return 1', '']], answer: 2, fixed: 'def ways(n):\n    if n <= 1:\n        return 1\n    return ways(n - 1) + ways(n - 2)', why: 'The step goes back by 2, so it can jump over one base case. A step of size 2 needs two of them.' },
    { code: 'def halves(n):\n    if n == 0:\n        return 0\n    return 1 + halves(n / 2)', line: 4, error: 'halves(8): takes over 1000 calls, then RecursionError', options: [['if n < 1: return 0', ''], ['if n == 1: return 0', 'With 6 it goes 3, 1.5, 0.75 and misses 1.'], ['Raise the recursion limit', 'More calls do not make the numbers reach 0 in time.']], answer: 0, fixed: 'def halves(n):\n    if n < 1:\n        return 0\n    return 1 + halves(n / 2)', why: 'Halving with / nearly never hits 0 exactly. Use < for the base case, or whole numbers with //.' }]);
})();
