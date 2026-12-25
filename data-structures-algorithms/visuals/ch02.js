/* Chapter 2: Big-O */
(function () {
  var NAMES = ['1', 'log n', 'n', 'n log n', 'n²', '2ⁿ'], TI = ['teal', 'lake', 'moss', 'mustard', 'persimmon', 'red'];
  function f(k, n) { return [1, Math.log2(n), n, n * Math.log2(n), n * n, Math.pow(2, n)][k]; }
  function nice(x) { return x < 1e6 ? Math.round(x).toLocaleString('en') : x < 1e9 ? Math.round(x / 1e6) + ' million' : x < 1e12 ? (x / 1e9).toFixed(1) + ' billion' : 'far too many'; }
  function heights(n) { return TOWN.each([0, 1, 2, 3, 4, 5].map(function (k) { return 'b' + k; }), function (_, k) { return { sy: Math.max(0.04, Math.min(4.3, f(k, n) / 16)), tag: 'O(' + NAMES[k] + '): ' + nice(f(k, n)) }; }); }
  var actors = { bot: ['bot', { x: -5.2, z: 2.6, s: 0.8, info: ['The town bot', 'It turns up the input size and reads the towers.'] }], sign: ['t_card', { x: 0, z: 3, s: 1, tint: 'plum', tag: 'n = 2 parcels', tone: 'plum', info: ['The input size', 'n is the number of parcels that every algorithm gets.'] }] };
  NAMES.forEach(function (n, k) { actors['b' + k] = ['t_bar', { x: (k - 2.5) * 1.75, z: 0.3, sx: 1.5, sz: 1.5, sy: 0.1, tint: TI[k], tone: TI[k], tag: 'O(' + n + ')', info: ['O(' + n + ')', ['The work never changes.', 'One more step each time n doubles.', 'Twice the input, twice the work.', 'A little more than linear.', 'Twice the input, four times the work.', 'One more item doubles the work.'][k]] }]; });
  KT3D.lab('growth-hills-3d', { set: 'square', view: { dist: 16, y: 1.9, pitch: 0.24 }, actors: actors, scenes: [{ tab: 'Grow', set: heights(2), start: ['Six algorithms, two parcels', 'Each tower shows how many steps one kind of algorithm needs. With two parcels they are all tiny.'], steps: [
    { t: 'n = 4', p: 'Four parcels. The towers begin to differ, but any of them would do.', do: Object.assign({ sign: { tag: 'n = 4 parcels' } }, heights(4)) },
    { t: 'n = 8', p: 'Twice as many parcels. Linear doubled. <b>Quadratic became four times as tall</b>, and 2ⁿ already leaves the picture.', do: Object.assign({ sign: { tag: 'n = 8 parcels' }, bot: { arm: [1.6, 1.6] } }, heights(8)) },
    { t: 'n = 16', p: 'The logarithm grew by one single step. The quadratic tower reaches the roof.', do: Object.assign({ sign: { tag: 'n = 16 parcels' } }, heights(16)) },
    { t: 'n = 32', p: 'Read the tags now, because the towers no longer fit. 2ⁿ needs billions of steps for 32 parcels.', do: Object.assign({ sign: { tag: 'n = 32 parcels' }, b5: { idle: 'shake' } }, heights(32), { b5: Object.assign({ idle: 'shake' }, heights(32).b5) }), pop: ['red', 'This one will not finish', 'Exponential work explodes. Ten more parcels would make it 1,000 times longer.'] },
    { t: 'n = 64', p: 'O(1) and O(log n) are still almost flat. That is why we work so hard to reach them.', do: Object.assign({ sign: { tag: 'n = 64 parcels' } }, heights(64), { b0: Object.assign({ idle: 'glow' }, heights(64).b0), b1: Object.assign({ idle: 'glow' }, heights(64).b1) }) }] }] });

  var p16 = {}; for (var i = 0; i < 16; i++) p16['p' + i] = ['t_parcel', { x: ((i % 8) - 3.5) * 1.2, z: i < 8 ? -0.6 : 0.9, s: 0.85, tint: 'mustard', tag: String(i + 1), info: ['Parcel ' + (i + 1), 'The parcels lie in order.'] }];
  function gone(a, b) { var o = {}; for (var i = a - 1; i < b; i++) o['p' + i] = { y: -0.2, z: 3.6, vis: 0, s: 0.4 }; return o; }
  KT3D.lab('halving-3d', { set: 'depot', view: { dist: 14.5 }, actors: Object.assign(p16, { bot: ['bot', { x: -6, z: 2.7, s: 0.85 }], n: ['t_card', { x: 0, z: 2.8, tint: 'teal', tag: '16 left, 0 questions', tone: 'teal' }] }), scenes: [{ tab: 'Find parcel 11', code: py`
low, high = 1, 16
while low < high:
    mid = (low + high) // 2
    if secret > mid:
        low = mid + 1
    else:
        high = mid
`, start: ['Which one is it?', 'The bot thinks of a parcel. You may ask: is the number bigger than ...? The secret is 11.'], steps: [
    { t: 'Bigger than 8?', p: 'Yes. So 1 to 8 can go, all at once. Half of the pile is gone with one question.', line: [3, 4, 5], do: Object.assign({ n: { tag: '8 left, 1 question' }, bot: { idle: 'nod' } }, gone(1, 8)) },
    { t: 'Bigger than 12?', p: 'No. 13 to 16 can go.', line: [3, 4, 6, 7], do: Object.assign({ n: { tag: '4 left, 2 questions' }, bot: { idle: '' } }, gone(13, 16)) },
    { t: 'Bigger than 10?', p: 'Yes. 9 and 10 can go.', line: [3, 4, 5], do: Object.assign({ n: { tag: '2 left, 3 questions' } }, gone(9, 10)) },
    { t: 'Bigger than 11?', p: 'No. Only 11 is left. <b>Four questions for 16 parcels</b>, so log 16 = 4.', line: [3, 4, 6, 7], do: Object.assign({ n: { tag: 'log 16 = 4' }, p10: { tint: 'green', idle: 'bob', s: 1.2, y: 0.3 } }, gone(12, 12)), pop: ['green', 'Found', 'With 32 parcels you would need just one more question.'] }] }] });

  var R = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'];
  KTLAB.predict('cost-reader', [
    { q: 'What is the Big-O?', code: 'def last(items):\n    return items[-1]', options: R, answer: 0, why: 'One read by position. The length of the list does not matter.' },
    { q: 'What is the Big-O?', code: 'def total(items):\n    result = 0\n    for x in items:\n        result += x\n    return result', options: R, answer: 2, why: 'One round for each item.' },
    { q: 'What is the Big-O?', code: 'def has_double(items):\n    for i, a in enumerate(items):\n        for b in items[i + 1:]:\n            if a == b:\n                return True\n    return False', options: R, answer: 4, why: 'All pairs: about n × n / 2 steps. The half is a constant, so it is dropped.' },
    { q: 'What is the Big-O?', code: 'def f(n):\n    steps = 0\n    while n > 1:\n        n //= 2\n        steps += 1\n    return steps', options: R, answer: 1, why: 'n is halved in every round. That is the sign of a logarithm.' },
    { q: 'What is the Big-O?', code: 'def f(items):\n    first = min(items)\n    last = max(items)\n    return last - first', options: R, answer: 2, why: 'Two hidden loops, one after the other: n + n steps, so O(n).' },
    { q: 'items is a list. What is the Big-O?', code: 'def f(items, wanted):\n    found = 0\n    for w in wanted:       # n of them\n        if w in items:     # n of them\n            found += 1\n    return found', options: R, answer: 4, why: '<code>in</code> on a list is a loop. A loop inside a loop. With a set it would be O(n).' },
    { q: 'What is the Big-O?', code: 'def f(items):\n    items.sort()\n    for x in items:\n        print(x)', options: R, answer: 3, why: 'Sorting costs O(n log n), the loop costs O(n). The bigger part wins.' },
    { q: 'What is the Big-O?', code: 'def f(items):\n    while items:\n        items.pop(0)', options: R, answer: 4, why: 'pop(0) moves every other item one place to the left. n rounds of up to n moves.' }]);

  KTINFO.sheet('space-map', { title: 'Time and space', sub: 'What do you pay, and what do you get for it?', c: 'plum', blocks: [
    { n: 3, cards: [{ op: 'O(1) space', title: 'A few variables', text: 'A counter, a best value, two positions.', code: 'best = items[0]\nleft, right = 0, 9', res: 'In place: the input itself is changed' }, { op: 'O(n) space', title: 'One entry for each item', text: 'A copy, a set of seen items, a dictionary of counts.', code: 'seen = set()\ncopy = items[:]', res: 'The most common price for speed' }, { op: 'O(n²) space', title: 'One cell for each pair', text: 'A table of distances between all places.', code: 'table = [[0] * n\n         for _ in range(n)]', res: 'With n = 10,000: 100 million cells', bad: 1 }] },
    { title: 'The trade: is there a double in the list?', head: ['Way', 'Time', 'Extra space'], table: [['Compare all pairs', '`O(n²)`', '`O(1)`'], ['Sort first, then compare neighbours', '`O(n log n)`', '`O(1)` to `O(n)`'], ['Remember what you saw in a set', '`O(n)`', '`O(n)`']] },
    { list: [['Slices copy', '`items[1:]` makes a new list. In a loop that adds up to `O(n²)`.'], ['Recursion waits', 'Each open call takes a place on the call stack. Depth n means `O(n)` space.'], ['The input is not counted', 'We count only what the algorithm needs in addition.']], title: 'Easy to forget' }] });

  KTINFO.sheet('which-bound', { title: 'Which bound is it?', sub: 'Four words that people mix up.', c: 'lake', blocks: [
    { n: 2, cards: [{ op: 'worst case', text: 'The unluckiest input of this size.', res: 'Search for something missing: n steps' }, { op: 'average case', text: 'The usual input.', res: 'Hash table lookup: `O(1)` on average' }, { op: 'best case', text: 'The luckiest input. Rarely useful.', res: 'Found at the first place: 1 step' }, { op: 'amortized', text: 'Many operations in a row, shared out equally.', res: '`append`: `O(1)` amortized' }] },
    { title: 'Twelve appends to a list that doubles its room', unit: '', bars: [['1st', 1], ['2nd', 2, 'moves 1'], ['3rd', 3, 'moves 2'], ['4th', 1], ['5th', 5, 'moves 4'], ['6th', 1], ['7th', 1], ['8th', 1], ['9th', 9, 'moves 8'], ['10th', 1], ['11th', 1], ['12th', 1]] },
    { note: 'Together 27 steps for 12 appends: about 2 each. The rare big ones are paid by the many small ones.' },
    { title: 'The three letters', head: ['Letter', 'Read it as', 'Example: find the biggest of n numbers'], table: [['`O`', 'at most like this', '`O(n)` is true. `O(n²)` is also true, but useless.'], ['`Ω`', 'at least like this', '`Ω(n)`: every number must be looked at once.'], ['`Θ`', 'exactly like this', '`Θ(n)`: both together.']] }] });

  KTLAB.custom('timing-bench', function (box) {
    var J = [['Is there a double?', ['compare all pairs', function (a) { for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) if (a[i] === a[j]) return 1; return 0; }], ['remember in a set', function (a) { var s = new Set(); for (var i = 0; i < a.length; i++) { if (s.has(a[i])) return 1; s.add(a[i]); } return 0; }]],
      ['Sort the list', ['insertion sort', function (x) { var a = x.slice(); for (var i = 1; i < a.length; i++) { var v = a[i], j = i; while (j && a[j - 1] > v) { a[j] = a[j - 1]; j--; } a[j] = v; } return a; }], ['merge sort', function m(x) { if (x.length < 2) return x; var h = x.length >> 1, l = m(x.slice(0, h)), r = m(x.slice(h)), o = [], i = 0, j = 0; while (i < l.length && j < r.length) o.push(l[i] <= r[j] ? l[i++] : r[j++]); return o.concat(l.slice(i), r.slice(j)); }]]];
    var job = 0, N = [4, 16, 64, 256, 1024, 4096], n = 2, body = el('div', { style: 'display:grid;gap:12px' }), hist = {};
    var a = KTLAB.seg(J.map(function (j) { return j[0]; }), function (i) { job = i; show(); }), b = KTLAB.seg(N.map(String), function (i) { n = i; show(); }, true);
    a.set(0); b.set(2); [a, el('b', { text: 'How many items?' }), b, body].forEach(function (e) { box.appendChild(e); });
    function clock(fn, d) { var best = Infinity; for (var r = 0; r < 3; r++) { var k = 0, t = performance.now(), e; do { fn(d); k++; e = performance.now() - t; } while (e < 3); best = Math.min(best, e / k); } return best * 1000; }
    function fmt(us) { return us < 10 ? us.toFixed(2) + ' µs' : us < 1000 ? us.toFixed(0) + ' µs' : (us / 1000).toFixed(1) + ' ms'; }
    function show() {
      body.innerHTML = ''; var d = [], s = 7; for (var i = 0; i < N[n]; i++) { d.push(job ? (s = s * 16807 % 2147483647) : i * 7); }
      var t = [1, 2].map(function (k) { return clock(J[job][k][1], d); }), max = Math.max(t[0], t[1]), w = t[0] < t[1] ? 0 : 1; hist[job + '-' + n] = w;
      [1, 2].forEach(function (k, i) { body.appendChild(el('div', { class: 'kl-card' }, [el('b', { text: J[job][k][0] + ': ' + fmt(t[i]) }), el('div', { style: 'height:16px;border-radius:8px;margin-top:6px;background:' + (i ? '#17807a' : '#d9622b') + ';width:' + Math.max(1, t[i] / max * 100) + '%' })])); });
      body.appendChild(el('div', { class: 'kl-card', html: '<p><b>' + J[job][w + 1][0] + '</b> wins with ' + N[n] + ' items, ' + (max / Math.min(t[0], t[1])).toFixed(1) + ' times as fast. ' + (n < 2 ? 'With very few items the simple one often wins, although its Big-O is worse.' : n > 3 ? 'With many items the growth decides, and nothing else.' : 'Try fewer and more items. Somewhere the winner changes.') + '</p><small>Measured just now, on your computer.</small>' }));
    }
    show();
  });
})();
