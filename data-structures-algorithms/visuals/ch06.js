/* Chapter 6: Hash Tables */
(function () {
  var X = function (i) { return (i - 3.5) * 1.2; }, WALL = TOWN.wall('c', 8, { dx: 1.2, z: -0.4, y: 0.5, s: 1.1, info: ['One box', 'An array of eight boxes. The hash decides which one a parcel gets.'] });
  function pc(name, tint, o) { return ['t_parcel', Object.assign({ x: -5, z: 2.6, s: 0.75, tint: tint, tag: name }, o)]; }
  function into(i, o) { return Object.assign({ x: X(i), z: -0.3, y: 0.6, s: 0.6, hop: 0.9 }, o); }
  var MOUTH = { x: -1.6, z: 2.2, y: 0.9, hop: 0.6 };
  KT3D.lab('sorting-office-3d', { set: 'depot', view: { dist: 15 }, actors: TOWN.all(WALL, {
    m: ['machine', { x: -1.6, z: 1.6, s: 0.85, info: ['The hash machine', 'The same key always gives the same number.'] }], card: ['t_card', { x: 1.8, z: 2.7, tint: 'teal', tag: 'key → number → box', tone: 'teal' }], bot: ['bot', { x: 4.8, z: 2, s: 0.85 }],
    a: pc('Ann', 'persimmon', { x: -5.2, z: 1.6 }), b: pc('Ben', 'lake', { x: -4.3, z: 2.8 }), d: pc('Dora', 'moss', { x: -5.4, z: 3.2 }) }), scenes: [
    { tab: 'Store', code: py`
boxes[tiny_hash("Ann") % 8] = ann
boxes[tiny_hash("Ben") % 8] = ben
boxes[tiny_hash("Dora") % 8] = dora
`, start: ['Three parcels with names', 'The boxes have numbers, but the parcels have names. The machine turns a name into a number.'], steps: [
      { t: 'Ann goes into the machine', p: 'The machine makes a big number: 65,985. Then 65,985 % 8 = <b>1</b>.', line: [1], do: { a: MOUTH, m: { idle: 'shake' }, card: { tag: 'Ann → 65985 → box 1' } } },
      { t: 'Straight to box 1', p: 'No looking around. The number says where.', line: [1], do: { a: into(1), m: { idle: '' } } },
      { t: 'Ben', p: '66,683 % 8 = <b>3</b>.', line: [2], do: { b: into(3), card: { tag: 'Ben → 66683 → box 3' } } }, { t: 'Dora', p: '2,136,122 % 8 = <b>2</b>. The parcels are not in the order of the alphabet, and that is fine.', line: [3], do: { d: into(2), card: { tag: 'Dora → 2136122 → box 2' } } }] },
    { tab: 'Find', code: py`
print(boxes[tiny_hash("Ben") % 8])
`, set: { a: into(1, { hop: 0 }), b: into(3, { hop: 0 }), d: into(2, { hop: 0 }) }, steps: [
      { t: 'Ask the machine again', p: 'Same name, same number: 66,683 % 8 = 3.', line: [1], do: { m: { idle: 'shake' }, card: { tag: 'Ben → 66683 → box 3' } } }, { t: 'Look in one box only', p: 'Seven boxes were never opened. With a million boxes it is still <b>one step</b>.', line: [1], do: { m: { idle: '' }, bot: { x: X(3) + 1, z: 1.4, arm: [1.4, 0] }, b: { z: 1, y: 0.4, s: 0.85, hop: 0.6 } }, out: "Ben's parcel" }] },
    { tab: 'A broken machine', code: py`
def bad_hash(key):
    return random.randrange(1000)
`, set: { a: into(1, { hop: 0 }), b: into(3, { hop: 0 }), d: into(2, { hop: 0 }) }, steps: [
      { t: 'It gives a new number each time', p: 'When Ben was stored, it said 3. Now it says 6.', line: [2], do: { m: { idle: 'shake', tint: 'red' }, card: { tag: 'Ben → 414 → box 6', tint: 'red', tone: 'red' } } }, { t: 'Box 6 is empty', p: 'Ben\'s parcel is still in box 3, but nobody will ever look there.', line: [2], do: { bot: { x: X(6) - 1, z: 1.4, arm: [0, 1.4], idle: 'shake' } }, out: 'KeyError: Ben', pop: ['red', 'The parcel is lost', 'A hash function must always give the same number for the same key.', 0, 'Use the good machine'] }] }] });

  KT3D.lab('two-parcels-3d', { set: 'depot', view: { dist: 15 }, actors: TOWN.all(WALL, {
    b: pc('Ben', 'lake'), c: pc('Cleo', 'rose', { x: -3.6, z: 3 }), h: pc('Hal', 'mustard', { x: -5.2, z: 1.2 }), bot: ['bot', { x: 4.8, z: 2, s: 0.85 }], card: ['t_card', { x: 1.4, z: 2.8, tint: 'teal', tag: 'Ben → box 3', tone: 'teal' }], ring: ['t_hoop', { x: X(3), z: 1, s: 0.75, tint: 'persimmon', vis: 0 }] }), scenes: [
    { tab: 'Chaining', code: py`
chain = boxes[box_number(key)]
chain.append((key, value))
`, start: ['Ben gets box 3', 'Two more parcels are waiting.'], steps: [
      { t: 'Ben is stored', p: 'Box 3 was empty.', line: [1, 2], do: { b: into(3, { z: 0.35, s: 0.55, y: 0.3 }) } }, { t: 'Cleo gets box 3 too', p: 'A <b>collision</b>. With chaining the box holds a small list, so Cleo joins it.', line: [1, 2], do: { card: { tag: 'Cleo → box 3', idle: 'glow' }, c: into(3, { z: 0.95, s: 0.55, y: 0.3, wait: 0.2 }) }, },
      { t: 'And Hal', p: 'The chain is now three long.', line: [1, 2], do: { card: { tag: 'Hal → box 3' }, h: into(3, { z: 1.55, s: 0.55, y: 0.3 }) } }, { t: 'Find Cleo', p: 'Go to box 3, then compare the names: Ben? No. Cleo? <b>Yes</b>.', line: [1], do: { card: { tag: 'find Cleo: 2 looks', idle: '' }, c: { y: 1.3, hop: 0.3 }, bot: { x: X(3) + 1.6, z: 1.8, arm: [1.4, 0] } }, out: "Cleo's parcel" }] },
    { tab: 'Next free box', code: py`
i = box_number(key)
while boxes[i] is not None:
    i = (i + 1) % 8
boxes[i] = (key, value)
`, steps: [
      { t: 'Ben is stored', p: 'Box 3 was empty.', line: [1, 4], do: { b: into(3) } }, { t: 'Cleo: box 3 is taken', p: 'Go one box further.', line: [2, 3], do: { card: { tag: 'Cleo → 3 is taken → 4' }, ring: { vis: 1 }, c: { x: X(3) - 0.2, z: 2 } } }, { t: 'Box 4 is free', p: 'Cleo lives in box 4 now, although the number was 3.', line: [4], do: { ring: { x: X(4) }, c: into(4) } },
      { t: 'Hal: 3, 4, then 5', p: 'Full boxes grow into a group, and the walks get longer.', line: [2, 3, 4], do: { card: { tag: 'Hal → 3, 4 taken → 5' }, ring: { x: X(5) }, h: into(5) } }, { t: 'Look for Ida, also box 3', p: '3, 4 and 5 hold other names. Box 6 is empty, so Ida is <b>not here</b>.', line: [2, 3], do: { card: { tag: 'Ida → 3, 4, 5, 6: empty' }, ring: { x: X(6), tint: 'teal' }, bot: { x: X(6) + 1, z: 2, arm: [1.4, 0] } }, out: 'not found' }] },
    { tab: 'Just put it in', code: py`
boxes[box_number(key)] = value
`, steps: [{ t: 'Ben is stored', p: 'Box 3 was empty.', line: [1], do: { b: into(3) } }, { t: 'Cleo pushes Ben out', p: 'Nobody checked whether box 3 was taken.', line: [1], do: { card: { tag: 'Cleo → box 3' }, b: { x: X(3) + 0.6, z: 2.6, y: 0, idle: 'shake', hop: 0.5 }, c: into(3) }, pop: ['red', 'Ben\'s parcel is gone', 'Every hash table needs an answer to collisions: a chain, or the next free box.', 0] }] }] });

  ALGO.player('fill-it-up', { inputs: [['ks', 'Keys (whole numbers)', '5 13 21 2 10 7 15 1 9 23', { min: 0, max: 99, len: 16, distinct: 1 }], ['mode', 'When it fills up', 'grow above 2/3', { pick: ['grow above 2/3', 'never grow'] }]], presets: [['Never grow', { mode: 'never grow' }], ['Grow in time', { mode: 'grow above 2/3' }], ['Evenly spread', { ks: '0 1 2 3 4 5 6 7' }]],
    run: function (T, v) {
      var size = 8, b = Array(size).fill(null), n = 0, grow = v.mode[0] === 'g';
      function avg() { var s = 0; if (n >= size) return '∞'; for (var i = 0; i < size; i++) { var j = i; s++; while (b[j] !== null) { j = (j + 1) % size; s++; } } return (s / size).toFixed(1); }
      function V(o) { return [Object.assign({ arr: b.map(function (x) { return x === null ? '' : x; }), label: 'boxes (box number = key % ' + size + ')' }, o), { vars: { keys: n, boxes: size, load: (n / size).toFixed(2), 'looks for a missing key': avg() } }]; }
      T.at([], 'Eight empty boxes. A key goes to box <b>key % 8</b>, or to the next free one.', V());
      for (var q = 0; q < v.ks.length; q++) { var k = v.ks[q], i = k % size, path = []; if (n >= size) { T.at([], 'The table is completely full. ' + k + ' has no place, and a search for a missing key would <b>never stop</b>.', V(), { bad: 1 }); return T.done(null); }
        while (b[i] !== null) { path.push(i); i = (i + 1) % size; } b[i] = k; n++; T.count('looks', path.length + 1);
        T.at([], k + ' % ' + size + ' = ' + k % size + '. ' + (path.length ? 'Taken, so it goes ' + path.length + (path.length > 1 ? ' boxes' : ' box') + ' further, to box ' + i + '.' : 'Free at once.'), V({ hot: [i], look: path }));
        if (grow && 3 * n > 2 * size) { var old = b.filter(function (x) { return x !== null; }); T.at([], 'The load is ' + (n / size).toFixed(2) + ', above 2/3. Time to move.', V({ look: b.map(function (_, j) { return j; }) })); size *= 2; b = Array(size).fill(null); old.forEach(function (x) { var j = x % size; while (b[j] !== null) j = (j + 1) % size; b[j] = x; T.count('moved'); }); T.at([], 'Twice as many boxes, and <b>every key is placed again</b> with % ' + size + '. The groups are broken up.', V({ ok: b.map(function (x, j) { return x === null ? -1 : j; }) }), { good: 1 }); }
      }
      T.at([], 'All keys are in. Look at "looks for a missing key" and compare both settings.', V(), { good: 1 }); T.done(null);
    } });

  KTLAB.custom('probe-stepper', function (box) {
    var S = 8, G = '✝', b, tomb = true, log; box.classList.add('al');
    var st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card' }), inp = el('input', { type: 'text', inputmode: 'numeric', class: 'num', value: '19', 'aria-label': 'Key' }), out = el('pre', { class: 'kl-out' });
    var how = KTLAB.seg(['Leave a tombstone', 'Just empty the box'], function (i) { tomb = !i; start(); }); how.set(0);
    var form = el('form', { class: 'al-form' }, [el('label', {}, [el('span', { text: 'Key' }), inp]), KTLAB.btn('Add', function () { act('add'); }), KTLAB.btn('Find', function () { act('find'); }), KTLAB.btn('Remove', function () { act('remove'); }), resetBtn(start)]);
    form.addEventListener('submit', function (e) { e.preventDefault(); act('find'); });
    [how, form, st, el('div', { class: 'kl-two' }, [note, out])].forEach(function (e) { box.appendChild(e); });
    function start() { b = Array(S).fill(null); [3, 11, 19, 4].forEach(function (k) { var i = k % S; while (b[i] !== null) i = (i + 1) % S; b[i] = k; }); log = []; draw([], -1, 'The keys 3, 11 and 19 all want box 3, and 4 wants box 4. Now <b>remove 11</b>, and then <b>find 19</b>. Do it with and without the tombstone.'); }
    function draw(path, end, text, bad) { st.innerHTML = ''; st.appendChild(ALGO.draw({ arr: b.map(function (x) { return x === null ? '' : x; }), look: path, hot: bad ? [] : [end], bad: bad ? [end] : [], label: 'boxes (key % 8)' }, 500)); note.innerHTML = '<p>' + text + '</p>'; out.textContent = log.join('\n') || ' '; }
    function act(what) {
      var k = Number(inp.value); if (!/^\d+$/.test(inp.value.trim()) || k > 999) { note.innerHTML = '<p>Type a whole number from 0 to 999.</p>'; return; }
      var i = k % S, path = [], grave = -1, n = 0; while (b[i] !== null && b[i] !== k && n++ < S) { if (b[i] === G && grave < 0) grave = i; path.push(i); i = (i + 1) % S; }
      var found = b[i] === k, really = b.indexOf(k) >= 0, looks = path.concat(i).slice(0, S).join(', ');
      if (what === 'add') { if (found) { log.push('add ' + k + ': already there'); return draw(path, i, k + ' is already in box ' + i + '.'); } var to = grave >= 0 ? grave : i; if (b[to] !== null && b[to] !== G) { log.push('add ' + k + ': full'); return draw(path, i, 'The table is full. A real one would have grown long ago.', 1); } b[to] = k; log.push('add ' + k + ': box ' + to); return draw(path, to, 'Looked at boxes ' + looks + '. ' + k + ' goes to box ' + to + (grave >= 0 ? ', in the place of a tombstone.' : '.') + (really ? ' But it was already further on, so now it is there <b>twice</b>.' : ''), really); }
      if (!found) { log.push(what + ' ' + k + ': not found'); return draw(path, i, 'Looked at boxes ' + looks + '. Box ' + i + ' is empty, so the search stops: not found.' + (really ? ' <b>But ' + k + ' is still in box ' + b.indexOf(k) + '!</b> The empty box cut it off.' : ''), really); }
      if (what === 'remove') { b[i] = tomb ? G : null; log.push('remove ' + k + ': box ' + i); return draw(path, i, k + ' is gone. ' + (tomb ? 'The tombstone ✝ says: something stood here, go on searching.' : 'The box is empty now. Try to find a key that stood behind it.')); }
      log.push('find ' + k + ': box ' + i); draw(path, i, 'Looked at boxes ' + looks + '. Found in box ' + i + (path.length ? '. Tombstones on the way do not stop the search.' : ' at once.'));
    }
    start();
  });

  KTINFO.sheet('hashing-patterns', { title: 'Four patterns with a hash table', sub: 'What is the key, and what is the value?', c: 'teal', blocks: [
    { n: 2, cards: [{ op: 'seen', title: 'Was it here before?', code: 'seen = set()\nif x in seen:\n    ...\nseen.add(x)', res: 'Key: the item. No value.' }, { op: 'count', title: 'How often?', code: 'counts = Counter(items)', res: 'Key: the item. Value: a number.' }, { op: 'partner', title: 'Where is the one I need?', code: 'if target - x in where:\n    ...\nwhere[x] = i', res: 'Key: the item. Value: its position.' }, { op: 'group', title: 'What belongs together?', code: 'groups[key(x)].append(x)', res: 'Key: what the group shares. Value: a list.' }] },
    { title: 'What is the group key?', c: 'plum', table: [['Anagrams', 'The sorted letters'], ['Words with the same length', '`len(word)`'], ['Points on the same line through 0', 'The shortened fraction y / x'], ['Files with the same content', 'The hash of the content']], head: ['Group', 'Key'] },
    { title: 'Before and after', c: 'persimmon', pair: [{ title: 'Two loops: O(n²)', rows: [['for x in a:\n    for y in a:\n        if x + y == t:', 'Every pair', 1]] }, { title: 'One loop: O(n)', rows: [['for x in a:\n    if t - x in seen:', 'One look-up for each item']] }] }, { note: 'Look first, then add. So no item becomes its own partner.' }] });

  KTLAB.custom('break-the-hash', function (box) {
    var H = [['Sum of the letters', function (w) { return w.split('').reduce(function (s, c) { return s + c.charCodeAt(0); }, 0); }], ['Times 31', function (w) { return w.split('').reduce(function (s, c) { return (s * 31 + c.charCodeAt(0)) >>> 0; }, 0); }], ['Times 31 with a secret start', null]], which = 0, secret, words; box.classList.add('al');
    var st = el('div', { class: 'al-stage' }), note = el('div', { class: 'kl-card' }), inp = el('input', { type: 'text', maxlength: '8', value: 'tea', 'aria-label': 'Key' }), seg = KTLAB.seg(H.map(function (h) { return h[0]; }), function (i) { which = i; start(); }); seg.set(0);
    var form = el('form', { class: 'al-form' }, [el('label', {}, [el('span', { text: 'Your key' }), inp]), el('button', { type: 'submit', class: 'btn small run', text: 'Put it in' }), KTLAB.btn('Use an attack list', function () { words = (which ? ['Aa', 'BB'].reduce(function (l, a) { return l.concat(['Aa', 'BB'].reduce(function (m, b) { return m.concat([a + b + 'Aa', a + b + 'BB']); }, [])); }, []) : ['tea', 'eat', 'ate', 'eta', 'aet', 'tae', 'sfa', 'dub']).slice(); draw(); }), KTLAB.btn('Normal words', function () { words = ['tea', 'pen', 'map', 'cup', 'hat', 'bell', 'jam', 'key']; draw(); }), resetBtn(start)]);
    form.addEventListener('submit', function (e) { e.preventDefault(); var w = inp.value.trim(); if (w && words.indexOf(w) < 0 && words.length < 20) words.push(w); draw(); });
    [seg, form, st, note].forEach(function (e) { box.appendChild(e); });
    function h(w) { if (which < 2) return H[which][1](w); var x = secret; for (var i = 0; i < w.length; i++) { x = Math.imul(x ^ w.charCodeAt(i), 0x5bd1e995 ^ secret); x ^= x >>> 15; } return x >>> 0; }
    function start() { secret = (Math.random() * 1e9 | 0) || 7; words = []; draw(); }
    function draw() { var bins = {}, i, worst = 0; for (i = 0; i < 8; i++) bins['box ' + i] = []; words.forEach(function (w) { bins['box ' + h(w) % 8].push(w); }); Object.keys(bins).forEach(function (k) { worst = Math.max(worst, bins[k].length); }); st.innerHTML = ''; st.appendChild(ALGO.draw({ bins: bins, bad: worst > 3 ? Object.keys(bins).filter(function (k) { return bins[k].length === worst; }) : [], label: words.length + ' keys in 8 boxes' }, 500));
      note.innerHTML = '<p>' + (!words.length ? 'Choose a hash function and put keys in. Goal: <b>at least 5 keys in one box</b>.' : worst >= 5 ? '<b>Broken.</b> One box holds ' + worst + ' keys. Finding a key means walking through the whole chain. With 100,000 such keys, the server would be busy for a very long time.' : 'The fullest box holds ' + worst + '. ' + (which === 0 ? 'Tip: words with the same letters have the same sum.' : which === 1 ? 'Tip: "Aa" and "BB" have the same hash. So do all texts built from these two pieces.' : 'The secret changes every time you reset. The attack list does not work any more, because nobody can know which keys collide.')) + '</p>'; }
    start();
  });

  KTLAB.sort('hash-patterns', { bins: ['item → seen (a set)', 'item → how often', 'item → position', 'shared key → list'], items: [['Is any number in the list twice?', 0, 'You only need to know whether it was there.'], ['Which word is the most common?', 1, 'Count, then take the biggest count.'], ['Which two numbers add up to 100? Return their places.', 2, 'Look up the missing partner and get its position.'], ['Put all anagrams together', 3, 'The sorted letters are the shared key.'], ['Can one text be written with the letters of the other?', 1, 'Every letter must be there often enough.'], ['Are two equal items at most 5 apart?', 2, 'Compare with the last position.'], ['Which of these user names are already taken?', 0, 'Yes or no is enough.'], ['Show all towns for each postcode', 3, 'The postcode is the shared key.']] });
})();
