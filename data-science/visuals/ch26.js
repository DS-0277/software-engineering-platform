/* Chapter 26: text as data. */
(function () {
  'use strict';
  var G = GREENHOUSE, el = KTLAB.el || function (t, a, k) { var e = document.createElement(t); Object.keys(a || {}).forEach(function (n) { if (n === 'text') e.textContent = a[n]; else if (n === 'class') e.className = a[n]; else if (n.slice(0, 2) === 'on') e.addEventListener(n.slice(2), a[n]); else e.setAttribute(n, a[n]); }); (k || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return e; };
  // words into pots
  var W = ['the', 'fern', 'was', 'healthy', 'rotten', 'late', 'not'], T = ['mustard', 'teal', 'plum', 'moss', 'persimmon', 'lake', 'rose'], a = {}, X = function (i) { return -3.6 + i * 1.2; }, U = .42;
  W.forEach(function (w, i) {
    a['p' + i] = ['t_pot', { x: X(i), z: 1.35, s: .8, tint: T[i], tag: w, tagY: .1, info: ['The pot for "' + w + '"', 'One word, one column.'] }];
    a['h' + i] = ['t_block', { x: X(i), z: .1, sx: 1.15, sz: 1.2, sy: .06, tint: T[i], info: ['How much is in the pot?', 'The value in the column "' + w + '".'] }];
  });
  a.b = ['t_board', { x: 0, z: -3.7, s: 1, tag: 'a new review', tagY: 3.0 }];
  function fill(v, tag, o) { var r = { b: Object.assign({ tag: tag }, o || {}) }; W.forEach(function (w, i) { var n = v[w] || 0; r['h' + i] = { sy: Math.max(.06, 2 * U * n) }; r['p' + i] = { hop: n ? .4 : 0 }; }); return r; }
  KT3D.lab('words-into-pots-3d', {
    set: 'pottingshed', view: { dist: 9.2, pitch: .34, y: .8, z: .3 }, actors: a,
    scenes: [
      { tab: 'Counting', start: ['Seven words, seven pots', 'The vocabulary was learned from the training data. Now each review is counted.'], steps: [
        { t: 'The first review', p: '"The fern was healthy." One in each of four pots. The others stay empty.', do: fill({ the: 1, fern: 1, was: 1, healthy: 1 }, 'The fern was healthy') },
        { t: 'The second one', p: '"The fern was late, late, late!" Three in one pot. Punctuation and capital letters are gone.', do: fill({ the: 1, fern: 1, was: 1, late: 3 }, 'late, late, late!') },
        { t: 'An unknown word', p: '"The orchid was rotten." There is no pot for "orchid". The word is ignored.', do: fill({ the: 1, was: 1, rotten: 1 }, 'The orchid was rotten') },
        { t: 'The order is gone', p: '"Not late, the fern was healthy" and "Healthy? The fern was late, not ..." fill the same pots in the same way.', do: fill({ the: 1, fern: 1, was: 1, healthy: 1, late: 1, not: 1 }, 'which one was it?', { tone: 'red' }) }
      ] },
      { tab: 'Weighing', start: ['Not every word counts the same', '"The fern was rotten." Four words, but only one of them is news.'], steps: [
        { t: 'Counted', p: 'All four have the same height.', do: fill({ the: 1, fern: 1, was: 1, rotten: 1 }, 'The fern was rotten') },
        { t: 'How rare is the word?', p: 'In our 2,000 reviews, "the" is almost everywhere (weight 1.3), "was" is frequent (2.4), "fern" is rarer, and "rotten" is quite rare (4.6).', do: fill({ the: .65, was: 1.2, fern: 2.0, rotten: 2.3 }, 'count x rarity') },
        { t: 'Length 1', p: 'At the end, the row is scaled so that long and short reviews can be compared. "rotten" sticks out, "the" hardly counts.', do: fill({ the: .4, was: .74, fern: 1.24, rotten: 1.43 }, 'TF-IDF', { tone: 'green' }) }
      ] },
      { tab: 'A word too many removed', start: ['Tidying up', 'Somebody removes all "unimportant" words with a ready-made list.'], steps: [
        { t: 'The list works', p: 'The pots for "the" and "was" are cleared away.', do: G.mix({ p0: { vis: 0 }, h0: { vis: 0 }, p2: { vis: 0 }, h2: { vis: 0 }, b: { tag: 'stop_words="english"' } }) },
        { t: 'But "not" is on it, too', p: 'The review says "The fern was not healthy". What is left?', do: G.mix(fill({ fern: 1, healthy: 1 }, 'fern, healthy', { tone: 'red' }), { p0: { vis: 0 }, h0: { vis: 0 }, p2: { vis: 0 }, h2: { vis: 0 }, p6: { vis: 0 }, h6: { vis: 0 } }), pop: ['red', 'Flow broken: a complaint became praise', 'Without "not", the review reads "fern healthy". Look at the list before you use it, keep "not", and add word pairs such as "not healthy".', 0, 'Bring the pots back'] }
      ] }
    ]
  });
  // do you agree?
  var R = [['The box was late, but the fern is lovely.', 1, 0, 1, 1], ['Nice pot, a bit smaller than I thought.', 0, 1, 1, 1], ['My basil died within a week.', 1, 1, 1, 1], ['Thank you, everything perfect!', 0, 0, 0, 0], ['Could you offer smaller parcels next time?', 1, 0, 0, 0], ['The refund took weeks.', 1, 1, 1, 1], ['Not cheap, but worth it.', 0, 1, 0, 0], ['Five stars for the driver.', 0, 0, 0, 0]];
  function kappa(x, y) { var n = x.length, s = 0, p = ST.mean(x), q = ST.mean(y); x.forEach(function (v, i) { if (v === y[i]) s++; }); var c = p * q + (1 - p) * (1 - q); return c >= 1 ? 1 : (s / n - c) / (1 - c); }
  KTLAB.custom('do-you-agree', function (box) {
    var mine = [], rule = false, open = false, ask = el('div', { class: 'bn-paper' }), t = el('table'), row = el('div', { class: 'bn-row' }), say = el('div', { class: 'bn-say', 'aria-live': 'polite' }), res = el('div');
    var check = el('button', { type: 'button', class: 'btn small run', text: 'Compare', onclick: function () { open = true; show(); } }), again = el('button', { type: 'button', class: 'btn small', text: 'Again, with a clear rule', onclick: function () { rule = !rule; open = false; mine = []; show(); } });
    row.appendChild(check); row.appendChild(again);
    [ask, el('div', { style: 'overflow-x:auto' }, [t]), row, res, say].forEach(function (x) { box.appendChild(x); });
    function show() {
      ask.innerHTML = rule ? '<b>Version 2.</b> Tick "yes" if the text names something that is <b>broken, dead, late, missing or not as described</b>. Praise and complaint in one text: yes. Prices and wishes: no.' : '<b>Version 1.</b> Tick the complaints.';
      again.textContent = rule ? 'Back to version 1' : 'Again, with a clear rule'; t.innerHTML = ''; t.appendChild(el('tr', {}, ['yes?', 'review'].concat(open ? ['Ida', 'Milo'] : []).map(function (h) { return el('th', { text: h }); })));
      R.forEach(function (r, i) { var c = el('input', { type: 'checkbox', 'aria-label': r[0] }); c.checked = !!mine[i]; c.disabled = open; c.onchange = function () { mine[i] = c.checked ? 1 : 0; }; var k = rule ? 3 : 1, all = open && r[k] === r[k + 1] && r[k] === (mine[i] || 0); t.appendChild(el('tr', open && !all ? { style: 'background:#ecc7a8' } : {}, [el('td', {}, [c]), el('td', { style: 'text-align:left;white-space:normal', text: r[0] })].concat(open ? [r[k], r[k + 1]].map(function (x) { return el('td', { text: x ? 'yes' : 'no' }); }) : []))); });
      check.disabled = open; res.innerHTML = '';
      if (!open) { say.textContent = 'Decide for all eight, then compare with Ida and Milo.'; return; }
      var k = rule ? 3 : 1, me = R.map(function (r, i) { return mine[i] || 0; }), A = R.map(function (r) { return r[k]; }), B = R.map(function (r) { return r[k + 1]; });
      res.innerHTML = '<div class="bn-paper" style="margin-top:8px">Kappa: you and Ida <b>' + kappa(me, A).toFixed(2) + '</b>, you and Milo <b>' + kappa(me, B).toFixed(2) + '</b>, Ida and Milo <b>' + kappa(A, B).toFixed(2) + '</b></div>';
      say.innerHTML = rule ? 'With a rule for the border cases, Ida and Milo agree completely. Nobody has become cleverer, only the question has.' : 'Ida and Milo agree no more often than by chance. The coloured rows are the border cases: praise with a "but", wishes, prices. <b>Each of them needs a rule.</b>';
    }
    show();
  });
})();
