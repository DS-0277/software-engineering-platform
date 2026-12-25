/* Chapter 3: Arrays and Strings */
(function () {
  var COL = ['persimmon', 'teal', 'mustard', 'rose', 'lake', 'moss', 'plum', 'clay'], tint = function (v, i) { return COL[i % 8]; };
  var X = function (i) { return (i - 3.5) * 1.2; };

  KT3D.lab('pigeonholes-3d', { set: 'depot', view: { dist: 15 }, actors: TOWN.all(TOWN.wall('c', 8, { dx: 1.2, z: -0.4, y: 0.5, s: 1.1 }), TOWN.row('p', ['tea', 'pen', 'map', 'key', 'cup', 'bell', 'hat', 'jam'], { dx: 1.2, z: -0.3, y: 0.6, s: 0.6, tint: tint }), {
    bot: ['bot', { x: -5.6, z: 2.4, s: 0.85, info: ['The clerk', 'Knows where the wall starts and how wide a box is. Nothing more.'] }], start: ['t_flag', { x: X(0) - 0.6, z: 1.1, s: 0.9, tint: 'plum', tag: 'start = 1000', tone: 'plum', info: ['The start address', 'The place in memory where box 0 begins.'] }], ring: ['t_hoop', { x: X(0), z: 1, s: 0.75, tint: 'persimmon', vis: 0 }], calc: ['t_card', { x: 1.5, z: 2.7, tint: 'teal', tag: 'start + i × 8', tone: 'teal' }]
  }), scenes: [
    { tab: 'Read box 5', code: py`
items = ["tea", "pen", "map", "key",
         "cup", "bell", "hat", "jam"]
print(items[5])
`, start: ['Eight boxes, side by side', 'Every box is 8 bytes wide. The first one starts at address 1000.'], steps: [
      { t: 'Calculate, do not count', p: 'The address of box 5 is <b>1000 + 5 × 8 = 1040</b>. Nobody looked at boxes 0 to 4.', line: [3], do: { calc: { tag: '1000 + 5 × 8 = 1040', idle: 'glow' }, bot: { arm: [1.2, 0] } } },
      { t: 'Go straight there', p: 'One look, and the answer is "bell". With a million boxes it would be the same calculation.', line: [3], do: { calc: { idle: '' }, bot: { x: X(5) - 0.9, z: 2, arm: [0, 1.4] }, ring: { x: X(5), vis: 1 }, p5: { z: 1, y: 0.4, hop: 0.6, s: 0.85 } }, out: 'bell' },
      { t: 'Box 0 costs the same', p: '1000 + 0 × 8 = 1000. Counting starts at 0, because the index says how many boxes to skip.', line: [3], do: { calc: { tag: '1000 + 0 × 8 = 1000' }, bot: { x: X(0) + 1, z: 2 }, ring: { x: X(0) }, p5: { z: -0.3, y: 0.6, s: 0.6, hop: 0.4 }, p0: { z: 1, y: 0.4, hop: 0.6, s: 0.85 } } }] },
    { tab: 'Read box 8', code: py`
items = ["tea", "pen", "map", "key",
         "cup", "bell", "hat", "jam"]
print(items[8])
`, steps: [
      { t: 'There is no box 8', p: 'Eight boxes have the numbers 0 to 7. The calculation gives an address behind the wall.', line: [3], do: { calc: { tag: '1000 + 8 × 8 = 1064' }, bot: { x: 5.3, z: 1.8, arm: [0, 1.4] }, ring: { x: X(8) - 0.1, vis: 1, tint: 'red', idle: 'shake' } }, out: 'IndexError: list index out of range', pop: ['red', 'IndexError', 'Python checks the index first and stops. The last box is always <code>len(items) - 1</code>.', 0, 'Show a good one'] }] }] });

  var row = ['10', '20', '30', '40', '50'], XX = function (i) { return (i - 2.5) * 1.4; };
  function p(i, o) { var r = {}; r['p' + i] = Object.assign({ hop: 0.35 }, o); return r; }
  KT3D.lab('shuffle-3d', { set: 'depot', view: { dist: 14 }, actors: TOWN.all(TOWN.wall('c', 6, { dx: 1.4, z: -0.4, y: 0.45, s: 1.25 }), TOWN.row('p', row, { dx: 1.4, x: -0.7, z: -0.25, y: 0.55, s: 0.7, tint: tint }), { nu: ['t_parcel', { x: -5.8, z: 2.2, s: 0.75, tint: 'red', tag: '25', tone: 'red', info: ['The new parcel', 'It wants box 2.'] }], n: ['t_card', { x: 0, z: 2.8, tint: 'plum', tag: '0 moves', tone: 'plum' }] }), scenes: [
    { tab: 'Insert at 2', code: py`
def insert(items, i, value):
    items.append(None)
    for k in range(len(items) - 1, i, -1):
        items[k] = items[k - 1]
    items[i] = value
`, start: ['25 wants box 2', 'Boxes 0 to 4 are full. Box 5 is the spare one.'], steps: [
      { t: 'The last one moves first', p: '50 moves into the empty box 5. If 30 moved first, it would land on top of 40.', line: [3, 4], do: Object.assign({ n: { tag: '1 move' } }, p(4, { x: XX(5) })) },
      { t: 'Then its neighbour', p: '40 moves into box 4.', line: [3, 4], do: Object.assign({ n: { tag: '2 moves' } }, p(3, { x: XX(4) })) },
      { t: 'And 30', p: '30 moves into box 3. Now box 2 is free.', line: [3, 4], do: Object.assign({ n: { tag: '3 moves' } }, p(2, { x: XX(3) })) },
      { t: 'The new one fits in', p: 'Three moves for one insert. At the front it would have been five, at the end none. That is <b>O(n)</b>.', line: [5], do: { nu: { x: XX(2), z: -0.25, y: 0.55, s: 0.7, hop: 1.4 }, n: { tag: '3 moves, 1 insert' } } }] },
    { tab: 'Wrong direction', code: py`
for k in range(i, len(items) - 1):
    items[k + 1] = items[k]     # from the front
`, steps: [{ t: 'Start at the front', p: '30 is written into box 3, on top of 40.', line: [1, 2], do: Object.assign({ n: { tag: '1 move' } }, p(2, { x: XX(3), y: 0.75 }), p(3, { vis: 0, s: 0.2 })), pop: ['red', '40 is lost', 'Something was written over a value that had not moved yet. Always start at the end.', 0] }] },
    { tab: 'Delete box 1', code: py`
def delete(items, i):
    for k in range(i, len(items) - 1):
        items[k] = items[k + 1]
    items.pop()
`, set: { nu: { vis: 0 } }, steps: [
      { t: '20 leaves', p: 'Box 1 is empty, but an array may not have gaps.', line: [1], do: p(1, { z: 3.4, x: -5, y: 0, hop: 1.2, s: 0.6 }) },
      { t: 'Everybody closes up', p: '30, 40 and 50 move one box to the left. This time the one next to the gap goes first.', line: [2, 3], do: Object.assign({ n: { tag: '3 moves' } }, p(2, { x: XX(1) }), p(3, { x: XX(2), wait: 0.2 }), p(4, { x: XX(3), wait: 0.4 })) },
      { t: 'If the order does not matter', p: 'Then the last one could jump into the gap: one move instead of three.', line: [4], do: {} }] }] });

  ALGO.player('grow-player', { code: py`
def append(self, value):
    if self.length == len(self.boxes):
        self._grow()
    self.boxes[self.length] = value
    self.length += 1
`, inputs: [['n', 'How many appends', 9, { min: 1, max: 40 }], ['how', 'When it is full', 'double', { pick: ['double', 'four more', 'one and a half'] }]],
    run: function (T, v) {
      var boxes = [null], n = 0, moved = 0; T.at(1, 'An array with room for one item. Now we append ' + v.n + ' items.', [{ arr: [''], label: 'length 0, capacity 1' }]);
      for (var i = 1; i <= v.n; i++) {
        if (n === boxes.length) {
          var c = v.how === 'double' ? 2 * n : v.how === 'four more' ? n + 4 : Math.max(n + 1, Math.floor(n * 1.5)), nb = []; for (var j = 0; j < c; j++) nb.push(j < n ? boxes[j] : null);
          moved += n; T.count('moves', n); T.at([2, 3], 'Full. Take a new place with ' + c + ' boxes and move ' + n + (n === 1 ? ' item' : ' items') + ' there.', [{ arr: nb.map(function (x) { return x === null ? '' : x; }), look: nb.map(function (_, k) { return k; }).slice(0, n), small: c > 14, label: 'length ' + n + ', capacity ' + c }], { bad: n > 7 }); boxes = nb;
        }
        boxes[n++] = i; T.count('appends'); T.at([4, 5], 'Write ' + i + ' into the next free box.', [{ arr: boxes.map(function (x) { return x === null ? '' : x; }), hot: [n - 1], small: boxes.length > 14, label: 'length ' + n + ', capacity ' + boxes.length }]);
      }
      T.at(5, v.n + ' appends needed ' + moved + ' moves: ' + (moved / v.n).toFixed(1) + ' for each append. ' + (v.how === 'four more' ? 'Try more appends, and this number keeps growing.' : 'Try more appends: this number stays below ' + (v.how === 'double' ? 2 : 3) + '.'), [{ arr: boxes.map(function (x) { return x === null ? '' : x; }), ok: boxes.map(function (_, k) { return k; }).slice(0, n), small: boxes.length > 14, label: 'length ' + n + ', capacity ' + boxes.length }], { good: 1 });
    } });

  function walk(order, note, lines) { return function (T, v) { var g = []; for (var r = 0; r < v.r; r++) { g.push([]); for (var c = 0; c < v.c; c++) g[r].push(r * v.c + c + 1); } var seen = [], out = []; T.at(1, note, [{ grid: g }]); order(v.r, v.c).forEach(function (p) { T.count('cells'); out.push(g[p[0]][p[1]]); T.at(p[2] || lines, 'Row ' + p[0] + ', column ' + p[1] + (p[3] ? '. ' + p[3] : '.'), [{ grid: g, hot: [[p[0], p[1]]], ok: seen }, { arr: out, idx: false, small: true, label: 'visited' }]); seen = seen.concat([[p[0], p[1]]]); }); T.done(out); }; }
  ALGO.player('grid-walker', { inputs: [['r', 'Rows', 3, { min: 1, max: 6 }], ['c', 'Columns', 4, { min: 1, max: 8 }]], tabs: [
    { tab: 'Row by row', code: 'def rows(g):\n    out = []\n    for r in range(len(g)):\n        for c in range(len(g[0])):\n            out.append(g[r][c])\n    return out', run: walk(function (R, C) { var o = []; for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) o.push([r, c]); return o; }, 'The most common walk: the row outside, the column inside.', [3, 4, 5]), call: 'rows([[r * {c} + c + 1 for c in range({c})] for r in range({r})])' },
    { tab: 'Column by column', code: 'def columns(g):\n    out = []\n    for c in range(len(g[0])):\n        for r in range(len(g)):\n            out.append(g[r][c])\n    return out', run: walk(function (R, C) { var o = []; for (var c = 0; c < C; c++) for (var r = 0; r < R; r++) o.push([r, c]); return o; }, 'The two loops change places. Still g[r][c].', [3, 4, 5]), call: 'columns([[r * {c} + c + 1 for c in range({c})] for r in range({r})])' },
    { tab: 'Spiral', code: 'def spiral(g):\n    out = []\n    top, bottom = 0, len(g) - 1\n    left, right = 0, len(g[0]) - 1\n    while top <= bottom and left <= right:\n        out += g[top][left:right + 1]; top += 1\n        out += [g[r][right] for r in range(top, bottom + 1)]; right -= 1\n        if top <= bottom:\n            out += [g[bottom][c] for c in range(right, left - 1, -1)]; bottom -= 1\n        if left <= right:\n            out += [g[r][left] for r in range(bottom, top - 1, -1)]; left += 1\n    return out', call: 'spiral([[r * {c} + c + 1 for c in range({c})] for r in range({r})])',
      run: walk(function (R, C) { var o = [], t = 0, b = R - 1, l = 0, r = C - 1, i; while (t <= b && l <= r) { for (i = l; i <= r; i++) o.push([t, i, [6], 'Top side, going right']); t++; for (i = t; i <= b; i++) o.push([i, r, [7], 'Right side, going down']); r--; if (t <= b) { for (i = r; i >= l; i--) o.push([b, i, [8, 9], 'Bottom side, going left']); b--; } if (l <= r) { for (i = b; i >= t; i--) o.push([i, l, [10, 11], 'Left side, going up']); l++; } } return o; }, 'Four borders. After each side, that border moves inwards.') }] });

  KTINFO.sheet('string-costs', { title: 'The cost of string work', sub: 'n is the length of the text. Strings never change, so most "changes" are copies.', c: 'persimmon', blocks: [
    { head: ['You write', 'Cost', 'Why'], table: [['`text[5]`', '`O(1)`', 'Calculated, like in an array'], ['`len(text)`', '`O(1)`', 'The length is stored'], ['`text[2:9]`', '`O(k)`', 'Copies the k characters of the slice'], ['`text + "!"`', '`O(n)`', 'A new string, everything copied'], ['`text == other`', '`O(n)`', 'Compares until the first difference'], ['`"cat" in text`', '`O(n)` to `O(n × m)`', 'Chapter 13 shows how it works'], ['`"".join(pieces)`', '`O(n)`', 'Measures once, then copies once'], ['`sorted(text)`', '`O(n log n)`', 'Gives a list of letters']] },
    { pair: [{ title: 'Slow for long texts', c: 'red', rows: [['result = ""\nfor w in words:\n    result += w', 'Copies again and again', 1]] }, { title: 'Good', c: 'moss', rows: [['pieces = []\nfor w in words:\n    pieces.append(w)\nresult = "".join(pieces)', 'Every character is copied once']] }] },
    { n: 3, cards: [{ op: 'palindrome', text: 'Two positions from both ends.', res: '`O(n)` time, `O(1)` space' }, { op: 'anagram', text: 'Count the letters of both.', res: '`O(n)` time' }, { op: 'group anagrams', text: 'Sorted letters as a dictionary key.', res: '`listen` and `silent` both become `eilnst`' }] }] });

  ALGO.player('range-totals', { code: py`
def range_sum(numbers, a, b):
    total = [0]
    for x in numbers:
        total.append(total[-1] + x)
    return total[b + 1] - total[a]
`, inputs: [['a', 'Numbers', '3 1 4 1 5 9 2'], ['f', 'From position', 2, { min: 0, max: 15 }], ['t', 'To position', 4, { min: 0, max: 15 }]], presets: [['From the very start', { a: '3 1 4 1 5 9 2', f: 0, t: 3 }], ['One value', { a: '3 1 4 1 5 9 2', f: 5, t: 5 }]], call: 'range_sum({a}, {f}, {t})',
    run: function (T, v) {
      if (v.f > v.t || v.t >= v.a.length) throw 'The range must lie inside the list, and start before it ends.';
      var t = [0]; T.at(2, 'The running total starts with 0: nothing added yet.', [{ arr: v.a, label: 'numbers' }, { arr: t, label: 'total', hot: [0] }]);
      v.a.forEach(function (x, i) { t.push(t[i] + x); T.count('additions'); T.at([3, 4], t[i] + ' + ' + x + ' = ' + t[i + 1], [{ arr: v.a, label: 'numbers', hot: [i] }, { arr: t, label: 'total', look: [i], hot: [i + 1] }]); });
      var ans = t[v.t + 1] - t[v.f]; T.count('subtractions'); T.at(5, 'Everything up to position ' + v.t + ' is ' + t[v.t + 1] + '. Everything before position ' + v.f + ' is ' + t[v.f] + '. The rest is <b>' + t[v.t + 1] + ' - ' + t[v.f] + ' = ' + ans + '</b>. The next question needs only this one step.', [{ arr: v.a, label: 'numbers', win: [v.f, v.t] }, { arr: t, label: 'total', ok: [v.t + 1], bad: [v.f] }], { good: 1 }); T.done(ans);
    } });

  var H = [2, 5, 8, 11, 12, 15, 19], HX = function (i) { return (i - 3) * 1.65; };
  function step(l, r, last) { var s = H[l] + H[r], hit = s === 20; return { t: H[l] + ' + ' + H[r] + ' = ' + s, p: hit ? 'Found. Three steps instead of up to 21 pairs.' : s < 20 ? 'Too small. ' + H[l] + ' is too small even with the biggest partner that is left, so Ann leaves it for good and walks on.' : 'Too big. ' + H[r] + ' is too big even with the smallest partner that is left, so Ben walks back one house.', line: hit ? [3, 4, 5] : s < 20 ? [3, 6, 7] : [3, 8, 9], do: TOWN.all({ ann: { x: HX(l) }, ben: { x: HX(r) }, n: { tag: s + (hit ? ' = 20' : s < 20 ? ' is less than 20' : ' is more than 20'), tint: hit ? 'green' : 'plum', tone: hit ? 'green' : 'plum' } }, last !== undefined ? TOWN.each(['h' + last], { tint: 'grey', s: 0.75 }) : {}, hit ? TOWN.each(['h' + l, 'h' + r], { idle: 'glow', tint: 'gold' }) : {}) }; }
  KT3D.lab('two-walkers-3d', { set: 'square', view: { dist: 15.5, y: 1.3 }, actors: TOWN.all(TOWN.row('h', H, { part: 't_house', dx: 1.65, z: -0.7, s: 1.1, tint: function (v, i) { return ['cream', 'mustard', 'rose', 'teal', 'clay', 'lake', 'moss'][i]; } }), { ann: ['ann', { x: HX(0), z: 1.2, tag: 'left', tone: 'teal' }], ben: ['ben', { x: HX(6), z: 1.2, tag: 'right', tone: 'persimmon' }], n: ['t_card', { x: 0, z: 2.9, tint: 'plum', tag: 'looking for 20', tone: 'plum' }] }), scenes: [
    { tab: 'Sorted street', code: py`
left, right = 0, len(numbers) - 1
while left < right:
    s = numbers[left] + numbers[right]
    if s == target:
        return left, right
    if s < target:
        left += 1
    else:
        right -= 1
`, start: ['Two houses that add up to 20', 'Ann starts at the smallest number, Ben at the biggest.'], steps: [step(0, 6), step(0, 5, 6), step(1, 5, 0)] },
    { tab: 'Not sorted', code: py`
numbers = [8, 5, 19, 2, 12, 15, 11]
`, set: { h0: { tag: '8' }, h2: { tag: '19' }, h3: { tag: '2' }, h6: { tag: '11' } }, steps: [{ t: '8 + 11 = 19', p: 'Too small. Move left forward? The next number is 5, which is even smaller. Without order the walkers do not know where to go.', line: [1], do: { n: { tag: '19 is less than 20' }, ann: { idle: 'shake' } }, pop: ['red', 'This needs a sorted list', 'Sort first, for O(n log n). Or remember the numbers in a dictionary, for O(n).', 0, 'Back to the sorted street'] }] }] });

  ALGO.player('window-slider', { code: py`
def longest_unique(text):
    inside = set()
    left = best = 0
    for right, c in enumerate(text):
        while c in inside:
            inside.remove(text[left])
            left += 1
        inside.add(c)
        best = max(best, right - left + 1)
    return best
`, inputs: [['s', 'Text', 'pwwkew', { kind: 'text', max: 22, need: 1 }]], presets: [['No repeats', { s: 'parcel' }], ['All the same', { s: 'zzzz' }], ['A long one', { s: 'abcabcbbxyz' }]], call: 'longest_unique({s})',
    run: function (T, v) {
      var a = v.s.split(''), set = [], l = 0, best = 0, b = [0, -1]; function V(r, o) { return [Object.assign({ arr: a, win: [l, r], at: { left: l, right: r } }, o), { vars: { 'in the window': set.join(' ') || '(empty)', best: best } }]; }
      T.at([2, 3], 'The window is empty. Both sides start at 0.', [{ arr: a }]);
      a.forEach(function (c, r) {
        while (set.indexOf(c) >= 0) { T.count('left moves'); T.at([5, 6, 7], '"' + c + '" is already in the window. Take out "' + a[l] + '" on the left.', V(r, { bad: [l], hot: [r] })); set.splice(set.indexOf(a[l]), 1); l++; }
        set.push(c); T.count('right moves'); var len = r - l + 1, up = len > best; if (up) { best = len; b = [l, r]; }
        T.at([8, 9], '"' + c + '" comes in. The window has ' + len + (len === 1 ? ' letter' : ' letters') + (up ? ', the best so far.' : '. The best stays ' + best + '.'), V(r, { hot: [r] }));
      });
      T.at(10, 'The longest part without a repeat is "' + v.s.slice(b[0], b[1] + 1) + '": ' + best + '. Left and right together moved at most ' + 2 * a.length + ' times.', [{ arr: a, win: b }], { good: 1 }); T.done(best);
    } });

  ALGO.player('running-best', { code: py`
def best_row(days):
    here = best = days[0]
    for x in days[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best
`, inputs: [['d', 'Gains and losses', '-2 1 -3 4 -1 2 1 -5 4']], presets: [['Only losses', { d: '-3 -1 -2' }], ['Only gains', { d: '2 3 1' }], ['One big loss', { d: '6 -9 7' }]], call: 'best_row({d})',
    run: function (T, v) {
      var d = v.d, h = d[0], best = h, s = 0, b = [0, 0]; T.at(2, 'The first day alone is the best row we know: ' + h + '.', [{ arr: d, win: [0, 0] }, { vars: { here: h, best: best } }]);
      for (var i = 1; i < d.length; i++) { T.count('days'); var fresh = h < 0; if (fresh) { s = i; h = d[i]; } else h += d[i]; var up = h > best; if (up) { best = h; b = [s, i]; }
        T.at([4, 5], (fresh ? 'The row so far is worth less than 0, so leave it. <b>Start fresh</b> with ' + d[i] + '.' : 'The row so far helps. Go on: here = ' + h + '.') + (up ? ' That is a new best.' : ''), [{ arr: d, win: [s, i], hot: [i] }, { vars: { here: h, best: best } }]); }
      T.at(6, 'The best row has the sum ' + best + '.', [{ arr: d, win: b, ok: b[0] === b[1] ? [b[0]] : [] }, { vars: { best: best } }], { good: 1 }); T.done(best);
    } });

  KTLAB.sort('array-patterns', { bins: ['Two pointers', 'Sliding window', 'Prefix sums', 'Running best', 'Set or dictionary'], items: [
    ['Two numbers with sum 50 in a sorted list', 0, 'Sorted, and a pair. Start at both ends.'], ['Longest part with at most 3 different letters', 1, 'Longest row of neighbours with a rule.'], ['1,000 questions: sales from day a to day b?', 2, 'Prepare a running total, then subtract.'], ['The most profitable row of days', 3, 'Kadane: go on, or start fresh.'], ['Is any number in the list twice?', 4, 'Remember what you have seen.'], ['Is this word a palindrome?', 0, 'Compare from both ends to the middle.'], ['Best average of 7 days in a row', 1, 'A window of fixed size: one in, one out.'], ['How many parts have the sum 0? Numbers can be negative', 2, 'Running totals, counted in a dictionary.'], ['Two numbers with sum 50, list not sorted', 4, 'For each number, look up its partner.'], ['Shortest part of the text with all vowels', 1, 'Grow on the right until it is fine, then shrink on the left.']] });
})();
