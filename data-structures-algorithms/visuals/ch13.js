/* Chapter 13: Tries and Text Search */
(function () {
  function upto(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  /* signposts */
  function n(id, v, kids, vis) { return { id: id, v: v, kids: kids || [], st: vis ? {} : { vis: 0 } }; }
  var T = TOWN.tree(n('R', 'start', [n('c', 'c', [n('ca', 'a', [n('car', 'r', [n('card', 'd')]), n('cat', 't')])]), n('d', 'd', [n('do', 'o', [n('dog', 'g')])])], 1), { part: 't_node', w: 6.4, top: 4.3, dy: 1.05, z: 0, s: 0.95, tint: 'cream', lift: 0.05, info: ['One letter', 'The way from the start to here is the beginning of a word.'] });
  Object.keys(T).forEach(function (k) { if (k[0] === 'e') T[k][1].vis = 0; });
  T.bot = ['bot', { x: -4.9, z: 2.8, s: 0.85 }]; T.sign = ['signpost', { x: 4.9, z: 1.9, s: 1, info: ['A signpost', 'At each post you choose the next letter.'] }]; T.card = ['t_card', { x: 0.4, z: 3.1, tint: 'plum', tag: 'nodes: 0', tone: 'plum' }];
  var UP = { c: 'R', ca: 'c', car: 'ca', card: 'car', cat: 'ca', d: 'R', do: 'd', dog: 'do' };
  function grow(ids, old, end, count) { var o = {}; ids.forEach(function (i, k) { o['n' + i] = { vis: 1, tint: i === end ? 'moss' : 'mustard', wait: k * 0.2, tone: i === end ? 'green' : 'dark' }; o['e' + UP[i] + '-' + i] = { vis: 1, tint: 'oak', wait: k * 0.2 }; }); old.forEach(function (i) { o['n' + i] = { idle: 'glow' }; o['e' + UP[i] + '-' + i] = { tint: 'gold' }; }); if (count) o.card = { tag: 'nodes: ' + count }; return o; }
  function calm(ids) { var o = {}; ids.forEach(function (i) { o['n' + i] = { idle: '' }; if (UP[i]) o['e' + UP[i] + '-' + i] = { tint: 'oak' }; }); return o; }
  var full = Object.assign(grow(['c', 'ca', 'car', 'card', 'cat', 'd', 'do', 'dog'], [], '', 8)); ['card', 'car', 'cat', 'dog'].forEach(function (i) { full['n' + i] = { vis: 1, tint: 'moss', tone: 'green' }; }); Object.keys(full).forEach(function (k) { delete full[k].wait; });
  KT3D.lab('signposts-3d', { set: 'square', view: { dist: 14, y: 1.8 }, actors: T, scenes: [{ tab: 'Add words', code: py`
for letter in word:
    node = node.setdefault(letter, {})
node["end"] = True
`, start: ['An empty trie', 'Only the start is there. Green will mean: a word ends here.'], steps: [{ t: 'Add "car"', p: 'Nothing is there yet, so three new posts are built. The last one gets the mark.', line: [1, 2, 3], do: grow(['c', 'ca', 'car'], [], 'car', 3) }, { t: 'Add "card"', p: 'The way c, a, r is already there. Only <b>one</b> new post.', line: [1, 2, 3], do: grow(['card'], ['c', 'ca', 'car'], 'card', 4) }, { t: 'Add "cat"', p: 'c and a are shared. Then the way divides.', line: [1, 2, 3], do: Object.assign(calm(['car']), grow(['cat'], ['c', 'ca'], 'cat', 5)) }, { t: 'Add "dog"', p: 'A new way from the start. Four words with 13 letters need only 8 posts.', line: [1, 2, 3], do: Object.assign(calm(['c', 'ca']), grow(['d', 'do', 'dog'], [], 'dog', 8)) }] },
    { tab: 'What starts with "ca"?', code: py`
for letter in beginning:
    if letter not in node:
        return None
    node = node[letter]
`, set: full, steps: [{ t: 'Go to c', p: 'From the start, take the way c.', line: [1, 4], do: grow([], ['c']) }, { t: 'Go to a', p: 'Two steps, however many words there are.', line: [1, 4], do: grow([], ['ca']) }, { t: 'Everything below fits', p: 'car, card and cat. The dog was never looked at.', do: { ncar: { idle: 'bob' }, ncard: { idle: 'bob' }, ncat: { idle: 'bob' }, card: { tag: 'car, card, cat' } }, out: "['car', 'card', 'cat']" }] },
    { tab: 'No mark', code: py`
def has(self, word):
    return self._walk(word) is not None     # forgot the end mark
`, set: full, steps: [{ t: 'Is "ca" a word?', p: 'The way exists, so this code says yes.', line: [2], do: Object.assign(grow([], ['c']), { nca: { tint: 'red', idle: 'shake' }, 'ec-ca': { tint: 'gold' }, card: { tag: 'True', tint: 'red', tone: 'red' } }), out: 'True', pop: ['red', '"ca" is only a beginning', 'Nobody added it. A word needs the mark: check <b>"end" in node</b> too.', 0, 'See the marks'] }] }] });

  /* type and watch */
  var WORDS = { tea: 90, team: 40, ten: 75, tent: 20, train: 60, tram: 65, top: 55, cat: 80, car: 95, card: 35, care: 50, cake: 70 };
  KTLAB.custom('type-and-watch', function (box) {
    box.classList.add('al'); var typed = 'te', st = el('div', { class: 'al-stage' }), list = el('ol', { class: 'kl-goals' }), note = el('div', { class: 'kl-card', 'aria-live': 'polite' }), inp = el('input', { type: 'text', value: typed, autocomplete: 'off', spellcheck: 'false', maxlength: '8', 'aria-label': 'Type a beginning' });
    var form = el('form', { class: 'al-form' }, [el('label', {}, [el('span', { text: 'Search' }), inp])].concat(['t', 'tea', 'tr', 'ca', 'x'].map(function (w) { return KTLAB.btn(w, function () { inp.value = w; draw(); }, 'al-preset'); }))); form.addEventListener('submit', function (e) { e.preventDefault(); }); inp.addEventListener('input', function () { draw(); });
    [form, st, el('div', { class: 'kl-two' }, [note, list])].forEach(function (e) { box.appendChild(e); });
    function draw() {
      typed = inp.value.trim().toLowerCase(); var first = typed[0] === 'c' ? 'c' : 't', root = { id: '', v: '·', kids: [] }, map = { '': root }, hot = [], ok = [], posts = 0;
      Object.keys(WORDS).filter(function (w) { return w[0] === first; }).forEach(function (w) { for (var i = 1; i <= w.length; i++) { var p = w.slice(0, i); if (!map[p]) { map[p] = { id: p, v: p[i - 1], kids: [] }; map[p.slice(0, -1)].kids.push(map[p]); } } map[w].v = w[w.length - 1] + ' ' + WORDS[w]; });
      for (var i = 0; i <= typed.length; i++) { posts = i; if (!(typed.slice(0, i) in map)) break; hot.push(typed.slice(0, i)); } var there = typed in map;
      if (there) Object.keys(map).forEach(function (p) { if (p.length > typed.length && p.indexOf(typed) === 0) ok.push(p); });
      st.innerHTML = ''; st.appendChild(ALGO.draw({ tree: root, hot: hot, ok: ok, label: 'Words with ' + first + '. A number means: a word ends here, and this is how often it is looked for.' }, Math.max(280, st.clientWidth - 28)));
      var fit = Object.keys(WORDS).filter(function (w) { return w.indexOf(typed) === 0; }).sort(function (a, b) { return WORDS[b] - WORDS[a] || (a < b ? -1 : 1); }).slice(0, 3);
      list.innerHTML = ''; fit.forEach(function (w) { list.appendChild(el('li', { class: 'done', text: w + ' (' + WORDS[w] + ')' })); });
      note.innerHTML = '<p>' + (!typed ? 'Nothing typed: the most popular words of all.' : there ? '<b>' + typed.length + (typed.length === 1 ? ' step' : ' steps') + '</b> down the trie. ' + (ok.length ? 'The green part below holds every word that fits. The best three are shown.' : 'Nothing below. The word itself is the only answer.') : 'There is no way for this. The walk stops after ' + (posts - 1) + ' of ' + typed.length + ' letters, and there is nothing to suggest.') + '</p>';
    }
    draw();
  });

  /* search players */
  var TX = [['text', 'Text', 'abababcab', { kind: 'text', len: 18, need: 1 }], ['pattern', 'Pattern', 'ababc', { kind: 'text', len: 8, need: 1 }]], few = 'comparisons';
  function line(t, p, s, o) { var row = []; for (var i = 0; i < t.length; i++) row.push(i >= s && i < s + p.length ? p[i - s] : ' '); return { grid: [t.split(''), row], rows: ['text', 'pattern'], small: t.length > 12, hot: (o.i !== undefined ? [[0, s + o.i], [1, s + o.i]] : []), ok: upto(0, (o.good || 0) - 1).map(function (j) { return [1, s + j]; }), bad: o.bad !== undefined ? [[0, s + o.bad], [1, s + o.bad]] : [] }; }
  ALGO.player('slide-the-pattern', { inputs: TX, presets: [['The bad case', { text: 'aaaaaaaaab', pattern: 'aaab' }], ['Normal words', { text: 'the cat sat', pattern: 'sat' }]], call: 'find({text}, {pattern})', code: py`
def find(text, pattern):
    for start in range(len(text) - len(pattern) + 1):
        i = 0
        while i < len(pattern) and text[start + i] == pattern[i]:
            i += 1
        if i == len(pattern):
            return start
    return -1
`, run: function (T, v) { var t = v.text, p = v.pattern; T.count(few, 0); for (var s = 0; s <= t.length - p.length; s++) { T.at([2, 3], 'Put the pattern at position ' + s + '.', [line(t, p, s, {})]); for (var i = 0; i < p.length; i++) { T.count(few); if (t[s + i] !== p[i]) { T.at(4, '"' + t[s + i] + '" is not "' + p[i] + '". Move one place and start again.', [line(t, p, s, { good: i, bad: i })], { bad: 1 }); break; } T.at([4, 5], '"' + p[i] + '" fits.', [line(t, p, s, { good: i, i: i })]); } if (i === p.length) { T.at([6, 7], 'All letters fit: found at position ' + s + '.', [line(t, p, s, { good: i })], { good: 1 }); return T.done(s); } } T.at(8, 'The pattern is not in the text.', [{ arr: t.split(''), small: 1 }]); T.done(-1); } });

  ALGO.player('failure-table-stepper', { presets: [['Many a', { text: 'aaaaaaab', pattern: 'aaab' }], ['No repeat', { text: 'xyxyz', pattern: 'xyz' }]], tabs: [{ tab: '1. The table', inputs: [TX[1]], call: 'failure_table({pattern})', code: py`
def failure_table(pattern):
    table, k = [0] * len(pattern), 0
    for i in range(1, len(pattern)):
        while k and pattern[i] != pattern[k]:
            k = table[k - 1]
        if pattern[i] == pattern[k]:
            k += 1
        table[i] = k
    return table
`, run: function (T, v) { var p = v.pattern, tab = p.split('').map(function () { return 0; }), k = 0; function V(i, o) { return [{ arr: p.split(''), label: 'pattern', at: { i: i, k: k }, hot: [i], look: [k], ok: [] }, Object.assign({ arr: tab, label: 'table', dim: upto(i, p.length - 1) }, o)]; } if (p.length === 1) T.at([2, 9], 'One letter has no real beginning. The table is [0].', V(0, {})); for (var i = 1; i < p.length; i++) { T.at(3, 'i = ' + i + ': the letter "' + p[i] + '". So far ' + k + ' letters fit.', V(i)); while (k && p[i] !== p[k]) { T.count(few); T.at([4, 5], '"' + p[i] + '" is not "' + p[k] + '". Try the shorter one: table[' + (k - 1) + '] = ' + tab[k - 1] + '.', V(i, { look: [k - 1], dim: [] })); k = tab[k - 1]; } T.count(few); if (p[i] === p[k]) { k++; T.at([6, 7], 'Equal. The first ' + k + ' and the last ' + k + ' letters are the same: "' + p.slice(0, k) + '".', [{ arr: p.split(''), label: 'pattern', ok: upto(0, k - 1), hot: upto(i - k + 1, i).filter(function (x) { return x >= k; }) }, { arr: tab, label: 'table', dim: upto(i, p.length - 1) }]); } tab[i] = k; T.at(8, 'table[' + i + '] = ' + k + '.', [{ arr: p.split(''), label: 'pattern', at: { i: i } }, { arr: tab, label: 'table', hot: [i], dim: upto(i + 1, p.length - 1) }]); } T.at(9, 'The table is ready.', [{ arr: p.split(''), label: 'pattern' }, { arr: tab, label: 'table', ok: upto(0, p.length - 1) }], { good: 1 }); T.done(tab); } },
    { tab: '2. The search', inputs: TX, call: 'kmp({text}, {pattern})', prep: py`
def failure_table(pattern):
    return [max([k for k in range(i + 1) if pattern[:k] == pattern[i + 1 - k:i + 1]] or [0]) for i in range(len(pattern))]
`, code: py`
def kmp(text, pattern):
    table, k = failure_table(pattern), 0
    for i, letter in enumerate(text):
        while k and letter != pattern[k]:
            k = table[k - 1]
        if letter == pattern[k]:
            k += 1
        if k == len(pattern):
            return i - k + 1
    return -1
`, run: function (T, v) { var t = v.text, p = v.pattern, tab = [0], k = 0, i; for (i = 1; i < p.length; i++) { while (k && p[i] !== p[k]) k = tab[k - 1]; if (p[i] === p[k]) k++; tab[i] = k; } k = 0; T.count(few, 0); function V(s, o) { var g = line(t, p, s, o); if (s + p.length > t.length) g.grid = g.grid.map(function (r, j) { return j ? r : r; }); return [g, { arr: tab, label: 'table', heads: p.split(''), look: o.t !== undefined ? [o.t] : [], small: 1 }]; }
      for (i = 0; i < t.length; i++) { while (k && t[i] !== p[k]) { T.count(few); T.at(4, '"' + t[i] + '" is not "' + p[k] + '". But ' + k + ' letters did fit, and I know which.', V(i - k, { good: k, bad: k }), { bad: 1 }); T.at(5, 'The table says: ' + tab[k - 1] + ' of them can stay. The pattern slides, the text pointer stays at ' + i + '.', V(i - tab[k - 1], { good: tab[k - 1], i: tab[k - 1], t: k - 1 })); k = tab[k - 1]; } T.count(few); if (t[i] === p[k]) { k++; T.at([6, 7], '"' + t[i] + '" fits. Now ' + k + (k === 1 ? ' letter matches.' : ' letters match.'), V(i - k + 1, { good: k })); } else T.at(3, '"' + t[i] + '" is not "' + p[0] + '", and nothing matched before. Next letter.', V(i, { bad: 0 })); if (k === p.length) { T.at([8, 9], 'The whole pattern fits: found at position ' + (i - k + 1) + '.', V(i - k + 1, { good: k }), { good: 1 }); return T.done(i - k + 1); } }
      T.at(10, 'The end of the text. Not found.', [{ arr: t.split(''), small: 1 }]); T.done(-1); } }] });

  /* sliding stamp */
  var D = [3, 1, 4, 1, 5, 9, 2], S = TOWN.all(TOWN.row('d', D, { part: 't_block', dx: 1.35, z: 0.2, s: 1.15, tint: 'mustard', info: ['One letter of the text', 'Here the letters are digits. Then the sums are easy to follow.'] }), { bot: ['bot', { x: -5, z: 3, s: 0.8 }], arm: ['t_stamp', { x: -2.7, y: 1.5, z: 0.2, s: 3, tint: 'persimmon', tag: '314', tone: 'dark', info: ['The stamp', 'It shows one number for the whole window.'] }], want: ['t_card', { x: 4.4, z: 2.8, tint: 'plum', tag: 'wanted: 159', tone: 'plum' }], sum: ['t_card', { x: 0, z: 2.8, tint: 'lake', tag: '3 letters, 1 number', tone: 'blue' }] });
  function win(i, o) { var r = {}; D.forEach(function (_, j) { r['d' + j] = { tint: j >= i && j < i + 3 ? 'teal' : 'mustard', y: 0, idle: '' }; }); r.arm = { x: (i - 2) * 1.35, tag: D.slice(i, i + 3).join(''), y: 1.5, ry: 0 }; return Object.assign(r, o); } S.arm[1].x = -2.7;
  function sum(t) { return { tag: t }; }
  KT3D.lab('sliding-stamp-3d', { set: 'depot', view: { dist: 13.5, y: 1.2 }, actors: S, scenes: [{ tab: 'Roll', code: py`
have = have - old * 100      # the first digit leaves
have = have * 10             # everything moves one place
have = have + new            # the new digit comes in
if have == want:             # compare two numbers
    check_the_letters()
`, set: win(0), start: ['The first window: 314', 'We look for 159. The first number must be computed in full.'], steps: [{ t: 'The 3 leaves', p: '314 − 3 · 100 = <b>14</b>', line: [1], do: { d0: { tint: 'grey' }, arm: { tag: '14' }, sum: sum('314 − 300 = 14') } }, { t: 'Move and add', p: '14 · 10 = 140, and 140 + 1 = <b>141</b>. Not 159.', line: [2, 3, 4], do: win(1, { sum: sum('14 · 10 + 1 = 141') }) }, { t: 'Again: 415', p: '141 − 100 = 41, and 41 · 10 + 5 = <b>415</b>. Not 159.', line: [1, 2, 3, 4], do: win(2, { sum: sum('(141 − 100) · 10 + 5') }) }, { t: 'Again: 159', p: '415 − 400 = 15, and 15 · 10 + 9 = <b>159</b>. The numbers are equal!', line: [1, 2, 3, 4], do: win(3, { sum: sum('(415 − 400) · 10 + 9'), want: { idle: 'glow' } }) }, { t: 'Now check the letters', p: '1, 5, 9. They are really equal. Found at position 3.', line: [5], do: { d3: { y: 0.4, idle: 'glow' }, d4: { y: 0.4, idle: 'glow' }, d5: { y: 0.4, idle: 'glow' }, arm: { y: 1.9 }, sum: { tag: 'found at 3', tint: 'moss', tone: 'green' } }, out: '3' }] },
    { tab: 'Two texts, one number', code: py`
MOD = 5
if have % MOD == want % MOD:
    return start             # without checking the letters
`, set: win(0, { want: { tag: 'wanted: 159' }, sum: { tag: '3 letters, 1 number' } }), steps: [{ t: 'Keep only remainders', p: 'With long texts the numbers become huge, so only the remainder is stored. With 5 as MOD, 159 becomes <b>4</b>.', line: [1], do: { want: { tag: '159 % 5 = 4' } } }, { t: 'The first window', p: '314 gives <b>4</b> too. The program says "found" at position 0.', line: [2, 3], do: { sum: { tag: '314 % 5 = 4', tint: 'red', tone: 'red' }, arm: { idle: 'shake' } }, out: '0', pop: ['red', '314 is not 159', 'Equal remainders do not mean equal texts. Use a big prime number, and <b>check the letters</b>.', 0, 'See the check'] }] }] });

  KTINFO.sheet('text-to-suffix-array', { title: 'From a text to a suffix array', sub: 'The text is "banana". Its six endings are sorted, and only their positions are kept.', c: 'teal', blocks: [
    { cols: [{ title: '1. All suffixes', c: 'plum', head: ['Start', 'Suffix'], table: [['0', '`banana`'], ['1', '`anana`'], ['2', '`nana`'], ['3', '`ana`'], ['4', '`na`'], ['5', '`a`']] }, { title: '2. Sorted', c: 'teal', head: ['Start', 'Suffix', 'Same as above'], table: [['5', '`a`', '0 letters'], ['3', '`ana`', '1: `a`'], ['1', '`anana`', '3: `ana`'], ['0', '`banana`', '0'], ['4', '`na`', '0'], ['2', '`nana`', '2: `na`']] }] },
    { title: '3. Keep only the numbers', code: 'suffix_array = [5, 3, 1, 0, 4, 2]' },
    { title: 'Find "ana"', flow: [['Binary search', 'The first suffix that is not smaller than "ana". It is number 1 in the list: position 3.'], ['Walk down', 'The next one, "anana", starts with "ana" too: position 1.'], ['Stop', '"banana" does not. So the answer is 1 and 3.']] },
    { title: 'What else is in it?', cards: [{ op: 'Longest repeat', text: 'The biggest number in the last column. Here 3: "ana" appears twice.' }, { op: 'How often?', text: 'Two binary searches give the first and the last fitting suffix. The rest is a subtraction.' }, { op: 'Different pieces', text: 'All pieces of the text minus the repeated ones: 21 − 6 = 15 for "banana".' }] }, { note: 'The work is done once. After that, each search in a text with a million letters needs about 20 looks.' }] });

  KTLAB.sort('which-search', { bins: ['Trie', 'Failure table (KMP)', 'Rolling hash', 'Suffix array', 'Just use find'], items: [['Show all products that begin with "sho"', 0, 'A question about beginnings.'], ['Is the word "invoice" in this one email?', 4, 'Once, in a short normal text. Nothing pays off here.'], ['Thousands of searches in a book that never changes', 3, 'Prepare the text once.'], ['Find a signal in a data stream that you cannot read twice', 1, 'The pointer in the text never goes back.'], ['Find copied passages of 50 letters in two essays', 2, 'Put the hashes of all windows into a set.'], ['Check the moves in a word game: can "stre" still become a word?', 0, 'Is there a way for these letters?'], ['Find the longest piece that repeats in a DNA text', 3, 'Neighbours in the sorted suffixes have the longest common beginnings.'], ['Look for "aaaaab" in a long file full of the letter a', 1, 'The simple way would read the same letters again and again.']] });
})();
