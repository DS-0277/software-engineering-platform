/* Chapter 16: Greedy Algorithms */
(function () {
  function upto(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  /* coins */
  var CI = [['coins', 'Coins (with 1)', '4 3 1', { len: 6, min: 1, max: 50, distinct: true, noshuffle: true }], ['amount', 'Amount', 6, { min: 1, max: 60 }]];
  function one(v) { if (v.coins.indexOf(1) < 0) throw 'Add the coin 1, so that every amount can be paid.'; }
  ALGO.player('greedy-or-not', { inputs: CI, presets: [['Euro cents', { coins: '50 20 10 5 2 1', amount: '38' }], ['A trap: 15 and 25', { coins: '25 15 1', amount: '30' }]], tabs: [{ tab: 'Greedy', call: 'pay({amount}, {coins})', code: py`
def pay(amount, coins):
    used = []
    for coin in sorted(coins, reverse=True):
        while amount >= coin:
            amount -= coin
            used.append(coin)
    return used
`, run: function (T, v) { one(v); var left = v.amount, used = [], cs = v.coins.slice().sort(function (a, b) { return b - a; }); T.count('coins', 0); function V(i) { return [{ arr: cs, idx: false, hot: i === undefined ? [] : [i], dim: i === undefined ? [] : upto(0, i - 1), label: 'coins, biggest first' }, { arr: used, idx: false, label: 'paid with', ok: upto(0, used.length - 1) }, { vars: { 'still to pay': left } }]; } cs.forEach(function (c, i) { T.at(3, 'The next coin is ' + c + '. Still to pay: ' + left + '.', V(i)); while (left >= c) { left -= c; used.push(c); T.count('coins'); T.at([4, 5, 6], c + ' fits. Now ' + left + ' is left.', V(i)); } }); T.at(7, 'Greedy needs <b>' + used.length + '</b> coins. Now look at the other tab.', V(), { good: 1 }); T.done(used); } },
    { tab: 'The real best', call: 'best(amount={amount}, coins={coins})', code: py`
def best(amount, coins):
    need = [0]
    for a in range(1, amount + 1):
        need.append(1 + min(need[a - c] for c in coins if c <= a))
    return need[amount]
`, run: function (T, v) { one(v); var need = [0], from = [0], cs = v.coins.slice().sort(function (a, b) { return b - a; }); function V(hot, look, win) { var lo = Math.max(0, need.length - 16); return [{ arr: need.slice(lo), heads: upto(lo, need.length - 1), hot: hot.map(function (x) { return x - lo; }), look: look.map(function (x) { return x - lo; }), label: 'fewest coins for each amount' + (lo ? ' (the last 16)' : '') }]; } T.at(2, 'Amount 0 needs 0 coins.', V([0], [])); for (var a = 1; a <= v.amount; a++) { var b = null; cs.forEach(function (c) { if (c <= a && (b === null || need[a - c] < need[a - b])) b = c; }); need.push(1 + need[a - b]); from.push(b); T.count('amounts'); T.at([3, 4], 'Amount ' + a + ': the last coin is ' + b + ', and before it ' + (a - b) + ' needs ' + need[a - b] + '. Together ' + need[a] + '.', V([a], a - b >= Math.max(0, need.length - 16) ? [a - b] : [])); }
      var used = [], x = v.amount, gr = 0, y = v.amount; while (x) { used.push(from[x]); x -= from[x]; } cs.forEach(function (c) { gr += Math.floor(y / c); y %= c; }); T.at(5, 'The best is <b>' + need[v.amount] + '</b> coins: ' + used.join(' + ') + '. ' + (gr > need[v.amount] ? 'Greedy needed ' + gr + '. For these coins it is wrong!' : 'Greedy needed the same number.'), [{ arr: used, idx: false, ok: upto(0, used.length - 1), label: 'the best way to pay ' + v.amount }], gr > need[v.amount] ? { bad: 1 } : { good: 1 }); T.done(need[v.amount]); } }] });

  /* the proof */
  KTINFO.sheet('swap-and-compare', { title: 'Swap and compare', sub: 'Why "the shortest job first" gives the smallest total waiting time.', c: 'moss', blocks: [
    { title: 'Any order in which a longer job stands before a shorter one', flow: [['Before', 'Others wait the same as later'], ['Job a: 5 minutes', 'It stands in front'], ['Job b: 1 minute', 'It waits 5 minutes for a'], ['Behind', 'They wait for a and b: 6 minutes']] },
    { title: 'Swap the two neighbours', c: 'teal', flow: [['Before', 'Nothing changes'], ['Job b: 1 minute', 'It waits <b>5 less</b>'], ['Job a: 5 minutes', 'It waits <b>1 more</b>'], ['Behind', 'Still 6 minutes. Nothing changes']] },
    { title: 'What follows?', path: [['The sum got smaller by 5 − 1 = 4', 'This order was not the best'], ['It works for every such pair', 'A best order has no such pair'], ['Only one kind of order has no such pair', 'Sorted: the shortest first']] },
    { title: 'Three ways to a reason', cards: [{ op: 'Exchange', text: 'Swap another choice for the greedy one. Nothing gets worse.', res: 'Queues, intervals, Huffman' }, { op: 'Stay ahead', text: 'After each step, greedy is at least as far as anybody else.', res: 'Most meetings, jumps' }, { op: 'A limit', text: 'Nobody can be better than this number, and greedy reaches it.', res: 'Halls, the task machine' }] },
    { title: 'And one way that is no reason', pair: [{ title: 'Not enough', c: 'red', text: '"It worked for my three examples."', rows: [] }, { title: 'A good start', c: 'moss', text: 'Compare with a slow, sure method on thousands of small random inputs. Then look for the reason.', rows: [] }] }, { note: 'One counterexample beats a thousand examples.' }] });

  /* meeting hall */
  var ME = { A: [8, 17, 'plum'], B: [9, 12, 'teal'], C: [11, 13, 'persimmon'], D: [12, 15, 'mustard'], E: [15, 17, 'lake'] }, H = {}; function mx(t) { return (t - 12.5) * 1.15; }
  Object.keys(ME).forEach(function (k, i) { var m = ME[k]; H[k] = ['t_plank', { x: mx((m[0] + m[1]) / 2), y: 0.05, z: -1.3 + i * 0.78, sx: (m[1] - m[0]) * 1.15 - 0.12, sy: 2.2, tint: m[2], tag: k + ': ' + m[0] + ' to ' + m[1], info: ['Meeting ' + k, 'From ' + m[0] + ' to ' + m[1] + ' o\'clock.'] }]; });
  H.hall = ['t_plank', { x: 0, y: 0, z: 3.55, sx: 10.4, sz: 1.6, tint: 'dark', tag: 'the hall: free', tagY: -0.75, tone: 'plum', info: ['The hall', 'One meeting at a time.'] }]; H.bot = ['bot', { x: -5.7, z: 1.4, s: 0.7 }];
  function yes(k, n) { var o = {}; o[k] = { z: 3.55, y: 0.18, hop: 0.7 }; o.hall = { tag: 'the hall: ' + n + (n === 1 ? ' meeting' : ' meetings') }; return o; } function no(k, o) { o = o || {}; o[k] = { tint: 'grey', y: 0 }; return o; }
  KT3D.lab('meeting-hall-3d', { set: 'depot', view: { dist: 13.6, y: 0.6, pitch: 0.55 }, actors: H, scenes: [{ tab: 'Ends first', code: py`
for start, end in sorted(requests, key=lambda r: r[1]):
    if start >= free_from:
        chosen.append((start, end))
        free_from = end
`, start: ['Five requests, one hall', 'Left is the morning, right is the evening. Order by end: B, C, D, A, E.'], steps: [{ t: 'B ends at 12', p: 'Nobody ends earlier. Take it.', line: [1, 2, 3, 4], do: yes('B', 1) }, { t: 'C starts at 11', p: 'The hall is free only from 12. No.', line: [1, 2], do: no('C') }, { t: 'D starts at 12', p: 'That fits exactly.', line: [2, 3, 4], do: yes('D', 2) }, { t: 'A starts at 8', p: 'No.', line: [1, 2], do: no('A') }, { t: 'E starts at 15', p: 'It fits. <b>Three</b> meetings, and more is not possible.', line: [2, 3, 4], do: yes('E', 3), out: '[(9, 12), (12, 15), (15, 17)]' }] },
    { tab: 'Starts first', code: py`
sorted(requests, key=lambda r: r[0])
`, steps: [{ t: 'A starts at 8', p: 'It comes first, and takes the hall for the whole day.', line: [1], do: Object.assign(yes('A', 1), no('B'), no('C'), no('D'), no('E'), { A: { z: 3.55, y: 0.18, hop: 0.7, tint: 'red', idle: 'shake' } }), pop: ['red', 'Only one meeting', 'Starting early says nothing about how long it takes.', 0, 'Ends first'] }] },
    { tab: 'Shortest first', code: py`
sorted(requests, key=lambda r: r[1] - r[0])
`, steps: [{ t: 'C takes only 2 hours', p: 'It is one of the shortest, so take it.', line: [1], do: yes('C', 1) }, { t: 'E takes 2 hours too', p: 'It fits.', line: [1], do: yes('E', 2) }, { t: 'B and D are blocked', p: 'C stands across the border at 12 o\'clock and costs two meetings.', line: [1], do: Object.assign(no('B'), no('D'), no('A'), { C: { tint: 'red', idle: 'shake' } }), pop: ['red', 'Two instead of three', 'A short meeting can stand in the way of two others.', 0, 'Ends first'] }] }] });

  /* Huffman */
  var L = { p: [3, -4.2, 'persimmon'], e: [2, -1.6, 'teal'], r: [1, 1, 'mustard'], s: [1, 3.6, 'lake'] }, F = { p: [-2.6, 2.75], e: [-0.6, 1.6], r: [1.2, 0.45], s: [3.4, 0.45], n2: [2.3, 1.6], n4: [0.85, 2.75], n7: [-0.8, 3.9] }, HA = {};
  Object.keys(L).forEach(function (k) { HA[k] = ['t_node', { x: L[k][1], y: 0.45, z: 0.4, s: 1.05, tint: L[k][2], tag: k + ': ' + L[k][0], info: ['The letter ' + k, 'It appears ' + L[k][0] + ' times in "peppers".'] }]; });
  [['n2', '2'], ['n4', '4'], ['n7', '7']].forEach(function (n) { HA[n[0]] = ['t_node', { x: F[n[0]][0], y: F[n[0]][1], z: 0.4, s: 1.05, tint: 'cream', tag: n[1], vis: 0, info: ['A join', 'Its number is the sum of both.'] }]; });
  [['n2', 'r', 0], ['n2', 's', 1], ['n4', 'e', 0], ['n4', 'n2', 1], ['n7', 'p', 0], ['n7', 'n4', 1]].forEach(function (e) { HA[e[0] + e[1]] = ['line', { a: e[0], b: e[1], y: 0.05, tint: e[2] ? 'plum' : 'moss', vis: 0 }]; var a = F[e[0]], b = F[e[1]]; HA['b' + e[0] + e[1]] = ['t_cube', { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 + 0.05, z: 0.45, s: 0.1, tint: 'oak', tag: String(e[2]), tone: e[2] ? 'plum' : 'green', vis: 0 }]; });
  HA.heap = ['t_plank', { x: 0, z: 3.2, sx: 6, tint: 'oak', tag: 'heap: r1  s1  e2  p3', tone: 'plum', info: ['The heap', 'It gives the two smallest.'] }]; HA.bot = ['bot', { x: -5, z: 2.7, s: 0.75 }];
  function joinN(n, a, b, moves, heap) { var o = {}; o[n] = { vis: 1 }; o[n + a] = { vis: 1 }; o[n + b] = { vis: 1 }; moves.forEach(function (k) { o[k] = { x: F[k][0], y: F[k][1], hop: 0.4 }; }); o.heap = { tag: 'heap: ' + heap }; return o; }
  var done = {}; Object.keys(HA).forEach(function (k) { if (/^(n\d|bn|n\d\w)/.test(k)) done[k] = { vis: 1 }; }); ['p', 'e', 'r', 's'].forEach(function (k) { done[k] = { x: F[k][0], y: F[k][1] }; }); done.heap = { tag: 'peppers' };
  KT3D.lab('code-tree-3d', { set: 'depot', view: { dist: 13.6, y: 1.7 }, actors: HA, scenes: [{ tab: 'Build', code: py`
while len(heap) > 1:
    a, b = heappop(heap), heappop(heap)
    heappush(heap, (a.count + b.count, (a, b)))
`, start: ['The word "peppers"', 'p appears 3 times, e 2 times, r and s once.'], steps: [{ t: 'Join r and s', p: 'The two smallest: 1 + 1 = <b>2</b>.', line: [2, 3], do: joinN('n2', 'r', 's', ['r', 's'], 'e2  rs2  p3') }, { t: 'Join e and rs', p: 'Now the smallest are 2 and 2. Together <b>4</b>.', line: [2, 3], do: joinN('n4', 'e', 'n2', ['e'], 'p3  ers4') }, { t: 'Join p and the rest', p: '3 + 4 = <b>7</b>: all letters of the word. One tree is left.', line: [1, 2, 3], do: joinN('n7', 'p', 'n4', ['p'], 'pers7') }] },
    { tab: 'Read the codes', code: py`
def walk(node, code):
    if isinstance(node, str):
        codes[node] = code
    else:
        walk(node[0], code + "0")
        walk(node[1], code + "1")
`, set: done, steps: [{ t: 'Left is 0, right is 1', p: 'p is one step to the left: its code is <b>0</b>.', line: [2, 3, 5], do: { p: { tag: 'p = 0', idle: 'glow' }, n7p: { tint: 'gold' } } }, { t: 'e', p: 'Right, then left: <b>10</b>.', line: [2, 3, 5, 6], do: { p: { idle: '' }, e: { tag: 'e = 10', idle: 'glow' }, n7n4: { tint: 'gold' }, n4e: { tint: 'gold' } } }, { t: 'r and s', p: 'The rare letters are deepest: <b>110</b> and <b>111</b>.', line: [2, 3, 5, 6], do: { e: { idle: '' }, r: { tag: 'r = 110', idle: 'glow' }, s: { tag: 's = 111', idle: 'glow' }, n4n2: { tint: 'gold' }, n2r: { tint: 'gold' }, n2s: { tint: 'gold' } } }, { t: 'The whole word', p: '3 · 1 + 2 · 2 + 1 · 3 + 1 · 3 = <b>13</b> bits. With 8 bits for each letter it would be 56.', do: { heap: { tag: '0 10 0 0 10 110 111' } }, out: '0100010110111' }] },
    { tab: 'A bad code', code: py`
codes = {"p": "0", "e": "1", "r": "01", "s": "10"}      # shorter still?
`, set: Object.assign({}, done, { p: { x: F.p[0], y: F.p[1], tag: 'p = 0' }, e: { x: F.e[0], y: F.e[1], tag: 'e = 1' }, r: { x: F.r[0], y: F.r[1], tag: 'r = 01' }, s: { x: F.s[0], y: F.s[1], tag: 's = 10' }, heap: { tag: '01' } }), steps: [{ t: 'Read the bits 01', p: 'Is it "r"? Or "p" and then "e"? Nobody can tell.', line: [1], do: { r: { tint: 'red', idle: 'shake' }, p: { tint: 'red', idle: 'shake' }, heap: { tag: '01 = r or pe?' } }, pop: ['red', 'Two ways to read it', 'The code of p is the beginning of the code of r. Letters may stand only at the <b>leaves</b>.', 1, 'The right codes'] }] }] });

  KTLAB.predict('find-the-counterexample', [
    { q: 'Rule: "To get the most meetings, take the shortest one first." Which requests destroy the rule?', options: ['9-12, 11-13, 12-15', '9-10, 10-11, 11-12', '9-12, 13-14, 15-17'], answer: 0, why: 'The shortest, 11-13, blocks the two others. The best answer is 2, the rule gives 1.' },
    { q: 'Rule: "Pay with the biggest coin that fits." Which coins and amount destroy it?', options: ['Coins 1, 5, 10. Amount 18', 'Coins 1, 6, 10. Amount 12', 'Coins 1, 2, 4. Amount 7'], answer: 1, why: 'Greedy: 10 + 1 + 1. Better: 6 + 6.' },
    { q: 'Rule: "Fill the bag with the most valuable things first." The bag holds 5 kg.', options: ['5 kg for 10 €, 3 kg for 7 €, 2 kg for 6 €', '5 kg for 20 €, 3 kg for 7 €, 2 kg for 6 €', '1 kg for 9 €, 2 kg for 8 €, 2 kg for 7 €'], answer: 0, why: 'The rule takes the 10 € thing, and the bag is full. The two others fit too, and are worth 13 €.' },
    { q: 'Rule: "Always go to the nearest place that you have not visited" for the shortest tour. You start at 0 on a line.', options: ['Places at 1, 2 and 3', 'Places at 5, 6 and 7', 'Places at 1, −2 and 5'], answer: 2, why: 'The rule goes to 1, then to −2, then to 5: 1 + 3 + 7 = 11. The best way is −2 first, then 1 and 5: 2 + 3 + 4 = 9.' },
    { q: 'Rule: "Two people per boat: put the two lightest together." Limit 5 kg.', options: ['Weights 1, 1, 4, 4', 'Weights 2, 2, 2, 2', 'Weights 5, 5'], answer: 0, why: 'The rule: 1 + 1, then 4 alone, 4 alone: three boats. Better: 1 + 4 and 1 + 4.' }]);
})();
