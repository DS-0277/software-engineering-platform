/* Chapter 5: Stacks and Queues */
(function () {
  var tr = function (v, c, o) { return ['t_tower', Object.assign({ x: 0, z: 0.4, s: 1.5, sy: 1.9, tint: c, tag: v, tagY: 0.1, info: ['A tray', 'Only the top one can be taken.'] }, o)]; }, Y = function (i) { return 0.42 + i * 0.36; }, away = { x: 4.6, z: 0.6, hop: 1.3 };
  KT3D.lab('tray-tower-3d', { set: 'depot', view: { dist: 13.5, y: 1.3 }, actors: { base: ['bench', { x: 0, z: 0.4, sy: 0.4, sx: 0.8, info: ['The counter', 'Trays stand here, one on top of the other.'] }], bot: ['bot', { x: -2.6, z: 1.4, s: 0.9, ry: 0.4 }], r: tr('red', 'red', { x: -5, z: 2.8, y: 0 }), g: tr('green', 'moss', { x: -5, z: 2.8, y: 0.36 }), b: tr('blue', 'lake', { x: -5, z: 2.8, y: 0.72 }), top: ['t_card', { x: 2.6, z: 2.6, tint: 'plum', tag: 'top: nothing', tone: 'plum' }] }, scenes: [
    { tab: 'Push and pop', code: py`
trays.push("red")
trays.push("green")
trays.push("blue")
print(trays.pop())
print(trays.peek())
print(trays.pop())
`, start: ['An empty counter', 'Three trays are waiting at the side.'], steps: [
      { t: 'Push red', p: 'It is the first one, so it lies at the bottom.', line: [1], do: { r: { x: 0, z: 0.4, y: Y(0), hop: 1 }, top: { tag: 'top: red' }, bot: { arm: [0, 1.4] } } }, { t: 'Push green', p: 'On top of red.', line: [2], do: { g: { x: 0, z: 0.4, y: Y(1), hop: 1 }, top: { tag: 'top: green' } } }, { t: 'Push blue', p: 'Now red cannot be reached any more.', line: [3], do: { b: { x: 0, z: 0.4, y: Y(2), hop: 1 }, top: { tag: 'top: blue' } } },
      { t: 'Pop', p: 'Blue came last, so blue leaves first.', line: [4], do: { b: Object.assign({ y: 0 }, away), top: { tag: 'top: green' } }, out: 'blue' }, { t: 'Peek', p: 'Only look. Nothing moves.', line: [5], do: { g: { idle: 'glow' }, bot: { look: 0.6 } }, out: 'green' }, { t: 'Pop again', p: 'Green leaves. Red would be next. Each step cost the same, however high the tower is.', line: [6], do: { g: Object.assign({ y: 0.36, idle: '' }, away), top: { tag: 'top: red' } }, out: 'green' }] },
    { tab: 'Pop too often', code: py`
trays = Stack()
trays.push("red")
trays.pop()
trays.pop()
`, set: { r: { x: 0, z: 0.4, y: Y(0) }, top: { tag: 'top: red' } }, steps: [{ t: 'The only tray leaves', p: 'The tower is empty now.', line: [3], do: { r: Object.assign({ y: 0 }, away), top: { tag: 'top: nothing' } } }, { t: 'Pop on an empty stack', p: 'There is nothing to take.', line: [4], do: { bot: { arm: [0, 1.4], idle: 'shake' }, top: { tint: 'red', tone: 'red' } }, out: 'IndexError: the stack is empty', pop: ['red', 'The stack is empty', 'Ask <code>is_empty()</code> before you pop, or decide what the answer should be.', 0] }] }] });

  ALGO.player('expression-stepper', { code: py`
def to_postfix(tokens):
    out, waiting = [], []
    for t in tokens:
        if t.isdigit():
            out.append(t)
        elif t == "(":
            waiting.append(t)
        elif t == ")":
            while waiting[-1] != "(":
                out.append(waiting.pop())
            waiting.pop()
        else:
            while waiting and strong(waiting[-1]) >= strong(t):
                out.append(waiting.pop())
            waiting.append(t)
    return out + waiting[::-1]
`, inputs: [['e', 'Expression', '2 + 3 * 4', { kind: 'text', max: 26, need: 1 }]], presets: [['With brackets', { e: '(2 + 3) * 4' }], ['Same strength', { e: '9 - 4 - 3' }], ['Nested', { e: '2 * (8 - (1 + 2))' }]],
    run: function (T, v) {
      var tk = v.e.match(/\d+|[-+*\/()]/g) || [], st = { '+': 1, '-': 1, '*': 2, '/': 2, '(': 0 }, out = [], w = [], depth = 0, num = false;
      if (v.e.replace(/[\d+\-*\/() ]/g, '')) throw 'Use only whole numbers, + - * / and brackets.';
      tk.forEach(function (t) { if (t === '(') { if (num) throw 'An operator is missing before a bracket.'; depth++; } else if (t === ')') { if (!num || --depth < 0) throw 'The brackets do not match.'; } else if (/\d/.test(t)) { if (num) throw 'An operator is missing between two numbers.'; num = true; } else { if (!num) throw 'A number is missing beside ' + t + '.'; num = false; } });
      if (!num || depth) throw depth ? 'A bracket is not closed.' : 'Something is missing at the end.';
      function V(i) { return [{ arr: tk, hot: i < tk.length ? [i] : [], dim: tk.map(function (_, k) { return k; }).filter(function (k) { return k < i; }), idx: false, label: 'input' }, { arr: out, idx: false, label: 'output (postfix)' }, { stack: w, half: 1, label: 'waiting operators' }]; }
      T.at(2, 'Read the expression from left to right.', V(-1));
      tk.forEach(function (t, i) {
        if (/\d/.test(t)) { out.push(t); T.at([4, 5], 'A number goes straight to the output.', V(i)); }
        else if (t === '(') { w.push(t); T.at([6, 7], 'An opening bracket waits. Nothing below it may leave before it is closed.', V(i)); }
        else if (t === ')') { while (w[w.length - 1] !== '(') { out.push(w.pop()); T.at([8, 9, 10], 'The bracket closes, so ' + out[out.length - 1] + ' may leave.', V(i)); } w.pop(); T.at(11, 'The opening bracket disappears.', V(i)); }
        else { while (w.length && st[w[w.length - 1]] >= st[t]) { out.push(w.pop()); T.at([13, 14], out[out.length - 1] + ' is at least as strong as ' + t + ', so it leaves first.', V(i)); } w.push(t); T.at(15, t + ' has to wait for its second number.', V(i)); }
      });
      while (w.length) out.push(w.pop());
      var s = []; out.forEach(function (t) { if (/\d/.test(t)) s.push(+t); else { var b = s.pop(), a = s.pop(); s.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : a / b); } });
      T.at(16, 'Everything that still waits leaves, from the top. Postfix: <b>' + out.join(' ') + '</b>. ' + (isFinite(s[0]) ? 'Its value is ' + Math.round(s[0] * 1000) / 1000 + '.' : 'It divides by zero, so there is no value.'), V(tk.length), { good: 1 }); T.done(out);
    } });

  var RP = function (i, r) { var a = -Math.PI / 2 + i * Math.PI / 4; return { x: Math.cos(a) * (r || 1.5), z: 0.5 + Math.sin(a) * (r || 1.5) }; }, COL = ['persimmon', 'teal', 'mustard', 'rose', 'lake', 'moss', 'plum', 'clay'];
  function ring() { var o = { table: ['round_counter', { x: 0, z: 0.5, s: 1.1, info: ['The ring buffer', 'Eight places in a circle. They are a normal array, and % joins its ends.'] }], front: ['t_marker', Object.assign({ y: 1.75, s: 0.75, tint: 'red', tag: 'front', tone: 'red' }, RP(5))], bot: ['bot', { x: -4.8, z: 2, s: 0.85 }], n: ['t_card', { x: 4.6, z: 2.4, tint: 'plum', tag: 'front 5, count 3', tone: 'plum' }] }; for (var i = 0; i < 8; i++) o['s' + i] = ['t_plate', Object.assign({ y: 0.55, s: 0.5, tint: 'cream', tag: String(i), tone: 'cream', tagY: 0.16 }, RP(i, 2.35), { vis: 1 })]; 'ABCDEF'.split('').forEach(function (k, j) { o[k] = ['t_parcel', Object.assign({ y: 0.78, s: 0.6, tint: COL[j], tag: k, vis: 1 }, j < 3 ? RP(5 + j) : { x: -4.2 + j * 0.0, z: 3.2, y: 0, s: 0.6, vis: j === 3 ? 1 : 0 })]; }); return o; }
  function put(k, i) { var o = {}; o[k] = Object.assign({ y: 0.78, vis: 1, hop: 0.9 }, RP(i)); return o; }
  function out(k) { var o = {}; o[k] = { x: 4.6, z: 0.4, y: 0, hop: 1, vis: 0.6 }; return o; }
  KT3D.lab('round-counter-3d', { set: 'depot', view: { dist: 13.5, pitch: 0.7, y: 0.6 }, actors: ring(), scenes: [{ tab: 'Serve and add', code: py`
place = (front + count) % 8     # next free place
boxes[place] = value
count += 1

value = boxes[front]            # serve the oldest
front = (front + 1) % 8
count -= 1
`, start: ['Eight places in a circle', 'A, B and C wait at places 5, 6 and 7. The front is at 5.'], steps: [
    { t: 'D arrives', p: 'The next free place is (5 + 3) % 8 = <b>0</b>. After 7 comes 0.', line: [1, 2, 3], do: Object.assign(put('D', 0), { n: { tag: 'front 5, count 4' }, E: { vis: 1 } }) }, { t: 'Serve the oldest', p: 'A leaves. Nobody else moves. Only the front goes one place on.', line: [5, 6, 7], do: Object.assign(out('A'), { front: RP(6), n: { tag: 'front 6, count 3' } }) },
    { t: 'E arrives', p: '(6 + 3) % 8 = 1.', line: [1, 2, 3], do: Object.assign(put('E', 1), { n: { tag: 'front 6, count 4' }, F: { vis: 1 } }) }, { t: 'Serve B', p: 'The front moves to 7.', line: [5, 6, 7], do: Object.assign(out('B'), { front: RP(7), n: { tag: 'front 7, count 3' } }) }, { t: 'Serve C', p: 'From 7 the front goes round the corner: (7 + 1) % 8 = <b>0</b>.', line: [5, 6, 7], do: Object.assign(out('C'), { front: RP(0), n: { tag: 'front 0, count 2' } }) }] },
    { tab: 'With a normal list', code: py`
line = ["A", "B", "C"]
line.pop(0)
`, set: { front: { vis: 0 }, D: { vis: 0 }, n: { tag: 'line.pop(0)' }, A: { x: -2, z: 3, y: 0 }, B: { x: -0.7, z: 3, y: 0 }, C: { x: 0.6, z: 3, y: 0 } }, steps: [{ t: 'Everybody moves', p: 'A leaves, and B and C both move up. With 100,000 waiting, 99,999 of them move for every single customer.', line: [2], do: { A: { x: -4, vis: 0, hop: 1 }, B: { x: -2, wait: 0.3 }, C: { x: -0.7, wait: 0.5 } }, pop: ['red', 'O(n) for every customer', 'A long line gets slower and slower. Use a ring buffer or a deque.', 0, 'Back to the ring'] }] }] });

  KTINFO.sheet('stack-queue-deque', { title: 'Stack, queue or deque?', sub: 'Who leaves first?', c: 'persimmon', blocks: [
    { n: 3, cards: [{ op: 'stack', title: 'The newest leaves first', code: 's = []\ns.append(x)\ns.pop()', res: 'Undo, brackets, function calls, depth-first' }, { op: 'queue', title: 'The oldest leaves first', code: 'q = deque()\nq.append(x)\nq.popleft()', res: 'Printers, orders, breadth-first' }, { op: 'deque', title: 'Both ends are open', code: 'd = deque()\nd.appendleft(x)\nd.pop()', res: 'Window maximum, last k items' }] },
    { path: [['Is the newest one the next?', 'Stack'], ['Is the one that waited longest the next?', 'Queue'], ['Do old ones and weak ones leave at different ends?', 'Deque'], ['Is the most important one the next?', 'Priority queue', 'Chapter 12']] },
    { head: ['Operation', 'list', 'deque'], table: [['Add at the end', '✓ `O(1)`', '✓ `O(1)`'], ['Add at the front', '✕ `O(n)`', '✓ `O(1)`'], ['Remove at the front', '✕ `O(n)`', '✓ `O(1)`'], ['Read position i in the middle', '✓ `O(1)`', '✕ `O(n)`']] }] });

  ALGO.player('skyline-stepper', { code: py`
def largest_rectangle(heights):
    best = 0
    stack = []
    for i, h in enumerate(heights + [0]):
        while stack and heights[stack[-1]] >= h:
            height = heights[stack.pop()]
            left = stack[-1] + 1 if stack else 0
            best = max(best, height * (i - left))
        stack.append(i)
    return best
`, inputs: [['h', 'Heights', '2 1 5 6 2 3', { min: 0, max: 60, len: 12 }]], presets: [['Rising', { h: '1 2 3 4 5' }], ['Falling', { h: '5 4 3 2 1' }], ['A valley', { h: '4 4 1 5 5' }]], call: 'largest_rectangle({h})',
    run: function (T, v) {
      var a = v.h, st = [], best = 0, B = null; function V(i, o) { return [Object.assign({ bars: a, look: st.slice() }, o), { arr: st.map(function (x) { return a[x]; }), heads: st.slice(), label: 'stack: heights that still wait (position below)' }, { vars: { best: best } }]; }
      T.at([2, 3], 'No house has been seen yet.', V(-1));
      for (var i = 0; i <= a.length; i++) { var h = i < a.length ? a[i] : 0;
        while (st.length && a[st[st.length - 1]] >= h) { var H = a[st.pop()], l = st.length ? st[st.length - 1] + 1 : 0, area = H * (i - l); T.count('pops'); if (area > best) { best = area; B = [l, i - 1]; }
          T.at([5, 6, 7, 8], (i < a.length ? 'House ' + i + ' is not higher' : 'The end closes everything') + '. The rectangle of height ' + H + ' reaches from ' + l + ' to ' + (i - 1) + ': area ' + H + ' × ' + (i - l) + ' = <b>' + area + '</b>.', V(i, { win: [l, i - 1], hot: i < a.length ? [i] : [] })); }
        if (i < a.length) { st.push(i); T.count('pushes'); T.at(9, 'House ' + i + ' (height ' + h + ') waits. The heights on the stack rise.', V(i, { hot: [i] })); } }
      T.at(10, 'The largest rectangle has the area ' + best + '.', [{ bars: a, win: B || undefined }], { good: 1 }); T.done(best);
    } });

  ALGO.player('window-queue', { code: py`
def window_max(numbers, k):
    result = []
    candidates = deque()
    for i, x in enumerate(numbers):
        while candidates and numbers[candidates[-1]] <= x:
            candidates.pop()
        candidates.append(i)
        if candidates[0] <= i - k:
            candidates.popleft()
        if i >= k - 1:
            result.append(numbers[candidates[0]])
    return result
`, inputs: [['a', 'Numbers', '1 3 -1 -3 5 3 6 7'], ['k', 'Window size', 3, { min: 1, max: 12 }]], presets: [['Falling numbers', { a: '9 7 6 4 3', k: 3 }], ['Rising numbers', { a: '1 2 3 4 5', k: 3 }]], call: 'window_max({a}, {k})',
    run: function (T, v) {
      var a = v.a, k = v.k, c = [], r = []; if (k > a.length) throw 'The window is bigger than the list.';
      function V(i, o) { return [Object.assign({ arr: a, win: [Math.max(0, i - k + 1), i], look: c.slice() }, o), { arr: c.map(function (x) { return a[x]; }), heads: c.slice(), label: 'candidates, front to back (position below)', ok: c.length ? [0] : [] }, { arr: r, idx: false, small: 1, label: 'result' }]; }
      a.forEach(function (x, i) {
        while (c.length && a[c[c.length - 1]] <= x) { var o = c.pop(); T.count('thrown out'); T.at([5, 6], a[o] + ' is not bigger than ' + x + ' and leaves the window sooner. It has no chance any more.', V(i, { hot: [i], bad: [o] })); }
        c.push(i); T.count('joined'); T.at(7, x + ' joins at the back.', V(i, { hot: [i] }));
        if (c[0] <= i - k) { var p = c.shift(); T.at([8, 9], a[p] + ' has left the window, so it leaves at the front.', V(i, { bad: [p] })); }
        if (i >= k - 1) { r.push(a[c[0]]); T.at([10, 11], 'The window is complete. The biggest is at the front: <b>' + a[c[0]] + '</b>.', V(i, { ok: [c[0]] })); }
      }); T.at(12, 'Every number joined once and left at most once: O(n), whatever k is.', V(a.length - 1), { good: 1 }); T.done(r);
    } });

  KTLAB.sort('waiting-patterns', { bins: ['Stack', 'Queue', 'Monotonic stack', 'Deque'], items: [['Are all brackets closed in the right order?', 0, 'The last one opened is closed first.'], ['The next bigger number for every number', 2, 'Numbers wait until a bigger one comes.'], ['Print jobs in the order they came', 1, 'The oldest one is next.'], ['The biggest value in each window of 100', 3, 'Weak ones leave at the back, old ones at the front.'], ['Undo the last change', 0, 'The newest change goes first.'], ['Largest rectangle under a skyline', 2, 'Houses wait until a lower one comes.'], ['Show the last 5 pages, forget older ones', 3, '<code>deque(maxlen=5)</code>: add at one end, the oldest falls out at the other.'], ['Customers at one counter', 1, 'First come, first served.']] });
})();
