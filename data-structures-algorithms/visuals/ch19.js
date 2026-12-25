/* Chapter 19: Bits, Numbers and Chance */
(function () {
  function form(fields, text, go, more) { var f = el('form', { class: 'al-form' }, fields.map(function (x) { return el('label', {}, [el('span', { text: x[0] }), x[1]]); }).concat([el('button', { type: 'submit', class: 'btn small run', text: text })], more || [])); f.addEventListener('submit', function (e) { e.preventDefault(); go(); }); return f; }
  function num(v, label, max) { return el('input', { type: 'text', inputmode: 'numeric', maxlength: String(max || 3), value: String(v), 'aria-label': label }); }
  function paint(st, views) { st.innerHTML = ''; views.forEach(function (v) { st.appendChild(ALGO.draw(v, st.clientWidth || 600)); }); }

  KTLAB.custom('switchboard', function (box) {
    box.classList.add('al'); var x = 13, was = null, text = 'Click the switches. Then press a trick.', row = el('div', { class: 'bit-row' }), st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card' }), pos = num(2, 'Position', 1);
    function bits(n) { return ('0000000' + n.toString(2)).slice(-8).split('').map(Number); } function p() { var n = parseInt(pos.value, 10); return n >= 0 && n < 8 ? n : 0; }
    function trick(name, f, why) { return KTLAB.btn(name, function () { var a = x, o = f(x); was = [a, o[1]]; x = o[2] & 255; text = '<code>' + esc(name).replace(/\bi\b/g, p()) + '</code>: ' + why(a, x); draw(); }); }
    box.appendChild(row); box.appendChild(form([['Position i', pos]], 'Set i', function () { pos.value = p(); draw(); }, [
      trick('x | 1 << i', function (x) { return ['1 << i', 1 << p(), x | 1 << p()]; }, function (a, b) { return a === b ? 'the switch was already on. Nothing changes.' : 'switch ' + p() + ' is now on.'; }),
      trick('x & ~(1 << i)', function (x) { return ['~(1 << i)', ~(1 << p()) & 255, x & ~(1 << p())]; }, function (a, b) { return a === b ? 'the switch was already off. Nothing changes.' : 'switch ' + p() + ' is now off.'; }),
      trick('x ^ 1 << i', function (x) { return ['1 << i', 1 << p(), x ^ 1 << p()]; }, function () { return 'switch ' + p() + ' is flipped. Press again to get the old number back.'; }),
      trick('x & (x - 1)', function (x) { return ['x − 1', x ? x - 1 : 255, x & x - 1]; }, function (a, b) { return !a ? 'nothing was on.' : 'the lowest lamp goes out. ' + (b ? '' : 'Nothing is left, so ' + a + ' was a power of two.'); }),
      trick('x & -x', function (x) { return ['−x', -x & 255, x & -x]; }, function (a, b) { return !a ? 'nothing was on.' : 'only the lowest lamp stays: ' + b + '.'; }),
      trick('x << 1', function (x) { return ['', null, x << 1]; }, function (a, b) { return a > 127 ? 'the left lamp falls off our board with 8 places. Python would go on with 9.' : 'all lamps move left: ' + a + ' · 2 = ' + b + '.'; }),
      trick('x >> 1', function (x) { return ['', null, x >> 1]; }, function (a, b) { return 'all lamps move right: ' + a + ' // 2 = ' + b + '.'; }), resetBtn(function () { x = 13; was = null; text = 'Click the switches. Then press a trick.'; draw(); })]));
    box.appendChild(st); box.appendChild(note);
    function draw() {
      row.innerHTML = ''; bits(x).forEach(function (b, k) { var i = 7 - k; row.appendChild(el('button', { type: 'button', class: b ? 'on' : '', 'aria-pressed': String(!!b), 'aria-label': 'Switch ' + i, onclick: function () { x ^= 1 << i; was = null; text = 'Switch ' + i + ' is worth ' + (1 << i) + '.'; draw(); } }, [el('b', { text: b }), el('small', { text: String(1 << i) })])); });
      var H = ['7', '6', '5', '4', '3', '2', '1', '0'], V = []; if (was && was[1] != null) V = [{ arr: bits(was[0]), heads: H, label: 'before: ' + was[0], small: 1 }, { arr: bits(was[1]), heads: H, label: 'the mask: ' + was[1], small: 1 }];
      V.push({ arr: bits(x), heads: H, label: 'x = ' + x + ', ' + bits(x).reduce(function (s, b) { return s + b; }, 0) + ' on', ok: bits(x).map(function (b, i) { return b ? i : -1; }), small: 1 }); paint(st, V); note.innerHTML = '<p>' + text + '</p>';
    }
    draw(); setTimeout(draw, 0);
  });

  /* the sieve */
  var A = {}; function X(n) { return ((n - 1) % 8 - 3.5) * 1.25; } function Z(n) { return (Math.floor((n - 1) / 8) - 1.5) * 1.25 + 1.1; }
  for (var n = 1; n <= 32; n++) A['t' + n] = ['t_tile', { x: X(n), z: Z(n), y: 0.02, s: 1.08, tint: n === 1 ? 'grey' : 'cream', tag: String(n), info: ['The number ' + n, 'If a prime crosses it out, it is not a prime.'] }];
  A.bot = ['bot', { x: X(1) - 1.2, z: Z(1), s: 0.5, info: ['The clerk', 'Turns over every multiple.'] }];
  function mult(p, from, tint) { var d = {}, i = 0; for (var m = from; m <= 32; m += p) d['t' + m] = { tint: tint, y: 0.02, tag: '', wait: i++ * 0.12, hop: 0.3 }; return d; } function prime(p) { var d = {}; d['t' + p] = { tint: 'gold', idle: 'pulse' }; d.bot = { x: X(p), z: Z(p) + 0.35, y: 0.1, hop: 0.4 }; return d; } function calm(p, d) { d['t' + p] = Object.assign({ tint: 'gold', idle: '' }, d['t' + p]); return d; }
  var REST = [7, 11, 13, 17, 19, 23, 29, 31], R = {}; REST.forEach(function (p, i) { R['t' + p] = { tint: 'gold', wait: i * 0.1 }; });
  KT3D.lab('sieve-tiles-3d', { set: 'townmap', view: { dist: 13.6, pitch: 0.75, y: 0.4 }, actors: A, scenes: [{ tab: 'The sieve', code: py`
while p * p <= n:
    if prime[p]:
        for m in range(p * p, n + 1, p):
            prime[m] = False
    p += 1
`, start: ['The numbers 1 to 32', '1 is not a prime. We begin with 2.'], steps: [{ t: '2 is a prime', p: 'Nobody crossed it out.', line: [2], do: prime(2) }, { t: 'Cross out its multiples', p: '4, 6, 8 and so on. 15 tiles are gone.', line: [3, 4], do: calm(2, mult(2, 4, 'lake')) }, { t: '3 is a prime', p: 'Start at 9, because 6 is already gone. 9, 15, 21, 27 are new.', line: [2, 3, 4], do: Object.assign(mult(3, 9, 'teal'), prime(3)) }, { t: '4 is already gone', p: 'Its multiples are multiples of 2. Skip it.', line: [2, 5], do: calm(3, { bot: { x: X(4), z: Z(4) + 0.35, hop: 0.3 }, t4: { idle: 'shake' } }) }, { t: '5 is a prime', p: 'Start at 25. That is the only new one.', line: [2, 3, 4], do: Object.assign(mult(5, 25, 'moss'), prime(5), { t4: { idle: '' } }) }, { t: 'Stop at 6', p: '6 · 6 = 36 is more than 32. All that is left is prime.', line: [1], do: calm(5, Object.assign(R, { bot: { x: X(6), z: Z(6) + 0.35, hop: 0.3 } })), out: '2 3 5 7 11 13 17 19 23 29 31' }] },
    { tab: 'Forget the squares', code: py`
while p * p <= n:
    if prime[p]:
        for m in range(p, n + 1, p):        # starts at p itself
            prime[m] = False
    p += 1
`, steps: [{ t: '2 crosses out itself', p: 'The loop starts at p, and p is also a multiple of p.', line: [3, 4], do: Object.assign(mult(2, 2, 'red'), { bot: { x: X(2), z: Z(2) + 0.35, y: 0.1, hop: 0.4 } }), pop: ['red', 'The primes are gone', 'Start at <b>p · p</b>, or at least at 2 · p. The number p itself must stay.', 0, 'Start at p · p'] }] }] });

  KTLAB.custom('clock-arithmetic', function (box) {
    box.classList.add('al'); var a = num(7, 'a', 4), b = num(8, 'b', 4), m = num(12, 'Clock size', 2), op = 0, st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card' }), seg = KTLAB.seg(['a + b', 'a · b', 'a to the power b'], function (i) { op = i; draw(); }); seg.set(0);
    box.appendChild(seg); box.appendChild(form([['a', a], ['b', b], ['Places on the clock', m]], 'Calculate', draw, [KTLAB.btn('Weekdays', function () { a.value = 2; b.value = 100; m.value = 7; op = 0; seg.set(0); draw(); }), KTLAB.btn('A big power', function () { a.value = 3; b.value = 200; m.value = 10; op = 2; seg.set(2); draw(); })])); box.appendChild(st); box.appendChild(note);
    function clamp(i, lo, hi) { var v = parseInt(i.value, 10); if (isNaN(v)) v = lo; v = Math.min(hi, Math.max(lo, v)); i.value = v; return v; }
    function clock(M, hot, look) { var n = {}, e = []; for (var i = 0; i < M; i++) { n[i] = [50 + 44 * Math.sin(i / M * 2 * Math.PI), 50 - 44 * Math.cos(i / M * 2 * Math.PI)]; e.push([String(i), String((i + 1) % M)]); } return { graph: { n: n, e: e, ratio: 0.62 }, ok: [String(hot)], look: look.map(String).filter(function (x) { return x !== String(hot); }), label: 'the clock with ' + M + ' places' }; }
    function draw() {
      var A = clamp(a, 0, 9999), B = clamp(b, 0, 9999), M = clamp(m, 3, 12), r, V, t, i;
      if (op === 0) { r = (A + B) % M; V = [clock(M, r, [A % M])]; t = 'Start at ' + A % M + ' (blue) and go ' + B % M + ' further. ' + (B >= M ? 'The ' + Math.floor(B / M) + ' full rounds change nothing. ' : '') + 'You land on <b>' + r + '</b>. Check: ' + A + ' + ' + B + ' = ' + (A + B) + ', and ' + (A + B) + ' % ' + M + ' = ' + r + '.'; }
      else if (op === 1) { r = A * B % M; V = [clock(M, r, [A % M, B % M])]; t = 'Take the remainders first: ' + A % M + ' · ' + B % M + ' = ' + (A % M) * (B % M) + ', and that is <b>' + r + '</b> on the clock. The long way gives the same: ' + A + ' · ' + B + ' = ' + A * B + ', and ' + A * B + ' % ' + M + ' = ' + r + '.'; }
      else { var S = [], s = A % M, x = B, exp = 1, used = []; r = 1 % M; do { S.push([exp, s, x & 1 ? 'yes' : 'no']); if (x & 1) { r = r * s % M; used.push(S.length - 1); } s = s * s % M; exp *= 2; x >>= 1; } while (x);
        V = [clock(M, r, []), { grid: S.map(function (q) { return ['a^' + q[0], q[1], q[2]]; }), rows: S.map(function () { return ''; }), cols: ['power', 'on the clock', 'needed?'], ok: used.map(function (i) { return [i, 1]; }), label: 'squares' }]; t = B ? B + ' in bits is <code>' + B.toString(2) + '</code>. Multiply only the green squares: <b>' + r + '</b>. That took ' + (S.length - 1) + (S.length === 2 ? ' square' : ' squares') + ' instead of ' + Math.max(0, B - 1) + ' multiplications.' : 'Everything to the power 0 is 1.'; }
      paint(st, V); note.innerHTML = '<p>' + t + '</p>';
    }
    draw(); setTimeout(draw, 0);
  });

  KTINFO.sheet('which-count', { title: 'Which count is it?', sub: 'You choose k things out of n. Ask two questions.', c: 'mustard', blocks: [
    { table: [['The order matters', 'n · (n − 1) · …  `math.perm(n, k)`', 'n to the power k  `n ** k`'], ['The order does not matter', 'n over k  `math.comb(n, k)`', '`math.comb(n + k - 1, k)`']], head: ['', 'Each thing once', 'Again and again'] },
    { n: 2, cards: [{ op: '5 · 4 · 3 = 60', title: 'Medals', text: '3 medals for 5 runners. Gold for Ann is not the same as silver for Ann.', res: 'Order, each once' }, { op: '5 · 5 · 5 = 125', title: 'A code', text: '3 letters, 5 to choose from. AAB is allowed.', res: 'Order, again and again' }, { op: '60 / 6 = 10', title: 'A team', text: '3 of 5 people. Every team was counted 3! = 6 times.', res: 'No order, each once' }, { op: '35', title: 'Ice cream', text: '3 balls, 5 flavours. Twice lemon is fine.', res: 'No order, again and again' }] },
    { title: 'Three helpers', list: [['And', 'Multiply. 3 shirts and 4 trousers: 12 outfits.'], ['Or', 'Add. 3 buses or 2 trains: 5 ways.'], ['At least one', 'Count all, and subtract the cases with none.']] },
    { title: 'How quickly it grows for n = 10', bars: [['Teams of 3', 120, 'comb(10, 3)'], ['Medals', 720, 'perm(10, 3)'], ['Codes with 3 places', 1000, '10 ** 3'], ['Subsets', 1024, '2 ** 10']] }, { note: 'All orders of 10 things: 3,628,800. This bar would be 3,500 times longer.' }] });

  KTLAB.custom('fair-shuffle', function (box) {
    box.classList.add('al'); var ORD = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'], M = [['Fisher and Yates', function (c) { for (var i = 2; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = c[i]; c[i] = c[j]; c[j] = t; } }, py`
for i in range(len(a) - 1, 0, -1):
    j = randint(0, i)
    a[i], a[j] = a[j], a[i]
`], ['Swap with any card', function (c) { for (var i = 0; i < 3; i++) { var j = Math.floor(Math.random() * 3), t = c[i]; c[i] = c[j]; c[j] = t; } }, py`
for i in range(len(a)):
    j = randint(0, len(a) - 1)
    a[i], a[j] = a[j], a[i]
`], ['Never itself', function (c) { for (var i = 2; i > 0; i--) { var j = Math.floor(Math.random() * i), t = c[i]; c[i] = c[j]; c[j] = t; } }, py`
for i in range(len(a) - 1, 0, -1):
    j = randint(0, i - 1)
    a[i], a[j] = a[j], a[i]
`]], k = 0, C, total, code = el('div'), st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card' }), seg = KTLAB.seg(M.map(function (m) { return m[0]; }), function (i) { k = i; start(); }); seg.set(0);
    function go(n) { return function () { for (var i = 0; i < n && total < 1e6; i++) { var c = ['A', 'B', 'C']; M[k][1](c); C[c.join('')]++; total++; } draw(); }; }
    [seg, code, el('div', { class: 'kl-row' }, [KTLAB.btn('Shuffle once', go(1)), KTLAB.btn('600 times', go(600), 'run'), KTLAB.btn('60,000 times', go(60000)), resetBtn(function () { start(); })]), st, note].forEach(function (e) { box.appendChild(e); });
    function start() { C = {}; ORD.forEach(function (o) { C[o] = 0; }); total = 0; code.innerHTML = ''; code.appendChild(KTLAB.code(M[k][2])); draw(); }
    function draw() { var v = ORD.map(function (o) { return C[o]; }), avg = total / 6, far = v.map(function (x, i) { return total >= 600 && Math.abs(x - avg) > Math.max(avg * 0.1, 4 * Math.sqrt(avg)) ? i : -1; }).filter(function (i) { return i >= 0; });
      paint(st, [{ bars: v, heads: ORD, bad: far, label: total + (total === 1 ? ' shuffle' : ' shuffles') + ' of A, B, C' }]);
      note.innerHTML = '<p>' + (!total ? 'Three cards have six orders. Shuffle, and see how often each one comes.' : total < 600 ? 'Too few to say anything. Shuffle more often.' : far.length ? '<b>Not fair.</b> ' + far.map(function (i) { return ORD[i]; }).join(', ') + (far.length === 1 ? ' is' : ' are') + ' far away from ' + Math.round(avg) + '. ' + (k === 1 ? 'There are 27 equal cases for 6 orders: some orders get 5 of them, others only 4.' : 'A card can never stay at its place, so only two orders are possible.') : k ? 'It looks almost fair. Shuffle more often to see the truth.' : '<b>Fair.</b> All bars are near ' + Math.round(avg) + '.') + '</p>'; }
    start(); setTimeout(draw, 0);
  });

  KTLAB.sort('which-trick-fits', { bins: ['xor', 'gcd or remainder', 'Sieve', 'Counting formula', 'Halving (powers)'], items: [['Every number appears twice, only one does not. Find it without extra memory.', 0, 'Pairs cancel out.'], ['How many teams of 5 can be made from 30 people?', 3, '<code>math.comb(30, 5)</code>. Nobody lists them.'], ['How many primes are there below one million?', 2, 'Cross out all multiples once.'], ['Two lamps blink every 12 and every 18 seconds. When do they blink together?', 1, 'The least common multiple: 12 · 18 / gcd = 36.'], ['The last three digits of 7 to the power of a billion', 4, 'Square and halve, always modulo 1000.'], ['Which bits differ between two numbers?', 0, 'xor is on exactly where they differ.'], ['Is the sum of this run divisible by 9?', 1, 'Compare the remainders of prefix sums.'], ['In how many orders can 8 books stand?', 3, '8! = 40,320.'], ['For each number up to 100,000: its smallest prime divisor', 2, 'The sieve can write down who crossed out the number.']] });
})();
