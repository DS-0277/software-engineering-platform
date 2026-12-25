/* Chapter 1: Thinking in Algorithms */
(function () {
  var S = ['31', '08', '77', '42', '15', '60', '23', '96'], T = TOWN;
  var actors = T.all(T.wall('c', 8, { dx: 1.25, z: 0, y: 0.45, s: 1.15 }), T.row('p', S, { dx: 1.25, z: 0.1, y: 0.55, s: 0.62, tint: function (v, i) { return ['persimmon', 'teal', 'mustard', 'rose', 'lake', 'moss', 'plum', 'clay'][i]; }, info: ['A parcel', 'Its number is on the tag. That is what we search for.'] }), {
    postie: ['bot', { x: -6, z: 2, info: ['The clerk', 'Looks into one box at a time. Every look is one step.'] }],
    book: ['t_book', { x: 0, y: 0, z: 2.6, s: 1.4, tint: 'plum', tag: 'the book: number → box', vis: 0, tone: 'plum', info: ['A dictionary', 'It turns the parcel number into the box, so nobody has to search.'] }], ring: ['t_hoop', { x: -4.375, z: 1.05, s: 0.8, tint: 'persimmon', vis: 0 }]
  });
  var X = function (i) { return (i - 3.5) * 1.25; };
  function look(i) { return { t: 'Box ' + i, p: i === 6 ? 'Number 23. Found it, after <b>7 steps</b>.' : 'Number ' + S[i] + '. Not the one we want, so on to the next box.', line: i === 6 ? [2, 3, 4] : [2, 3], ms: 650, do: T.all({ postie: { x: X(i), arm: [0.4, 1.4] }, ring: { x: X(i), vis: 1, tint: i === 6 ? 'green' : 'persimmon' } }, T.each(['p' + i], i === 6 ? { z: 1.1, y: 0.7, s: 0.8, hop: 0.4 } : { idle: '' })), out: 'step ' + (i + 1) + ': ' + S[i] }; }
  KT3D.lab('two-ways-3d', { set: 'depot', view: { dist: 15.5, y: 1.2 }, actors: actors, scenes: [
    { tab: 'Search every box', code: py`
def find(boxes, wanted):
    for box in boxes:
        if box.number == wanted:
            return box
`, start: ['Find parcel 23', 'Eight parcels lie in eight boxes, in no special order. The clerk starts at box 0.'], steps: [0, 1, 2, 3, 4, 5, 6].map(look).concat([{ t: 'What if it were missing?', p: 'Then all eight boxes would be opened before we knew. With a million boxes, that is a million steps.', line: [1], do: {}, pop: ['amber', 'Slow for big shelves', 'The number of steps grows with the number of boxes.', 1, 'Show another way'] }]) },
    { tab: 'Ask the book', code: py`
book = {31: 0, 8: 1, 77: 2, 42: 3,
        15: 4, 60: 5, 23: 6, 96: 7}

box = boxes[book[23]]
`, set: { postie: { x: 0, z: 3.4 }, book: { vis: 1 } }, start: ['The same parcels, plus a book', 'Someone wrote down which number lies in which box. That is a different data structure.'], steps: [
      { t: 'Look in the book', p: 'The book gives the box for number 23 at once. One step.', line: [4], do: { book: { idle: 'glow', tag: '23 → box 6' }, postie: { arm: [1.2, 1.2] } }, out: 'step 1: the book says box 6' },
      { t: 'Go straight to box 6', p: 'No other box is opened. Two steps, and it stays two steps with a million boxes.', line: [4], do: { postie: { x: X(6), z: 2.2, arm: [0.4, 1.4] }, ring: { vis: 1, x: X(6), tint: 'green' }, p6: { z: 1.1, y: 0.7, s: 0.8, hop: 0.4 }, book: { idle: '' } }, out: 'step 2: found 23' },
      { t: 'Nothing is free', p: 'The book takes space, and someone has to write in it for every new parcel. You will meet this trade again and again: a little more memory for a lot less time.', line: [1, 2], do: { book: { idle: 'bob' } } }] }
  ] });

  KTINFO.sheet('python-page', { title: 'The Python you need', sub: 'If you can read all of this, you are ready.', c: 'teal', blocks: [
    { n: 3, cards: [
      { op: 'list', title: 'Things in order', code: 'a = [5, 3, 8]\na[0]      # 5\na[-1]     # 8\na[1:3]    # [3, 8]\na.append(9)\na.pop()   # 9' },
      { op: 'dict', title: 'Look up by key', code: 'd = {"tea": 3}\nd["jam"] = 4\nd.get("egg", 0)  # 0\n"tea" in d       # True' },
      { op: 'set', title: 'Seen it or not', code: 's = {1, 2}\ns.add(2)\nlen(s)     # 2\n2 in s     # True' }] },
    { n: 2, cards: [
      { op: 'loops', title: 'Going over things', code: 'for x in a: ...\nfor i, x in enumerate(a): ...\nfor i in range(len(a)): ...\nwhile low <= high: ...' },
      { op: 'functions', title: 'Input and answer', code: 'def area(w, h=1):\n    return w * h\n\nlo, hi = min(a), max(a)\na[0], a[1] = a[1], a[0]' }] },
    { title: 'Tools we use after building our own', head: ['Tool', 'What it is', 'You build it in'], table: [['`collections.deque`', 'A queue that is quick at both ends', 'Chapter 5'], ['`collections.Counter`', 'Counts things', 'Chapter 6'], ['`bisect`', 'Binary search in a sorted list', 'Chapter 8'], ['`heapq`', 'Always hands out the smallest', 'Chapter 12'], ['`functools.cache`', 'Remembers answers of a function', 'Chapter 18']] },
    { note: 'JavaScript readers: 21 core lessons also show the same structure in JavaScript.' }] });

  ALGO.player('step-counter', {
    code: py`
def contains(items, wanted):
    for item in items:
        if item == wanted:
            return True
    return False
`, inputs: [['items', 'List', '4 8 15 16 23 42'], ['w', 'Look for', 23]], call: 'contains({items}, {w})',
    presets: [['Best case', { items: '4 8 15 16 23 42', w: 4 }], ['Worst case', { items: '4 8 15 16 23 42', w: 42 }], ['Missing', { items: '4 8 15 16 23 42', w: 99 }]],
    run: function (T, v) {
      var a = v.items, dim = [];
      T.at(1, 'We look for <b>' + v.w + '</b> in a list with n = ' + a.length + ' items.', [{ arr: a }]);
      for (var i = 0; i < a.length; i++) {
        T.count('comparisons'); var hit = a[i] === v.w;
        T.at([2, 3], 'Is ' + a[i] + ' equal to ' + v.w + '? ' + (hit ? 'Yes.' : 'No.'), [{ arr: a, hot: [i], dim: dim, at: { item: i } }]);
        if (hit) { T.at(4, 'Found after ' + (i + 1) + ' of ' + a.length + ' possible steps.' + (i === 0 ? ' That is the best case.' : i === a.length - 1 ? ' That is the worst case.' : ''), [{ arr: a, ok: [i], dim: dim }], { good: 1 }); return T.done(true); }
        dim.push(i);
      }
      T.at(5, 'All ' + a.length + ' items were compared. Only now do we know that it is missing. That is the worst case too.', [{ arr: a, dim: dim }]); T.done(false);
    } });

  KTLAB.custom('plan-builder', function (box) {
    var right = ['If the list is empty, answer None', 'Remember the first item as the best so far', 'Go over the other items, one by one', 'If an item is smaller, it becomes the best', 'After the last item, answer the best'], order = [3, 0, 4, 2, 1], picked = [];
    var tray = el('div', { class: 'kl-row' }), plan = el('ol', { class: 'kl-card', style: 'margin:0;padding-left:34px;min-height:150px;display:grid;gap:4px;align-content:start' }), note = el('div', { class: 'kl-card' }), tests = el('div', { style: 'display:grid;gap:8px' });
    box.appendChild(el('p', { html: '<b>Problem:</b> find the smallest number in a list. Click the steps in the right order.', style: 'margin:0' }));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:10px' }, [tray, el('div', { class: 'kl-row' }, [KTLAB.btn('Take the last step back', function () { picked.pop(); show(); }), resetBtn(function () { picked = []; show(); })])]), el('div', { style: 'display:grid;gap:10px' }, [plan, note, tests])]));
    var cases = [['an empty list', [], 0, 'There is no first item to remember, so the plan crashes. Ask about the empty list first.'], ['[7]', [7], 1, 'Nothing was remembered, so there is no answer.'], ['[4, 2, 9]', [4, 2, 9], 3, 'The 2 is never chosen, so the answer stays 4.'], ['[-1, -5]', [-1, -5], 2, 'Only the first item was seen.']];
    function show() {
      tray.innerHTML = ''; plan.innerHTML = ''; tests.innerHTML = '';
      order.forEach(function (i) { if (picked.indexOf(i) < 0) tray.appendChild(el('button', { type: 'button', class: 'kl-pick', text: right[i], onclick: function () { picked.push(i); show(); } })); });
      picked.forEach(function (i) { plan.appendChild(el('li', { text: right[i] })); });
      var ok = picked.every(function (x, i) { return x === i; });
      note.innerHTML = '<p>' + (!picked.length ? 'What has to happen before anything else? Think of the strangest input.' : !ok ? 'Read your plan from the top as if you were a computer. One step comes too early.' : picked.length < 5 ? 'Good so far. What comes next?' : 'A complete plan. Here is what it does with strange inputs:') + '</p>';
      if (picked.length === 5) cases.forEach(function (c) { var good = ok || c[1].length > 1 && picked.indexOf(0) > picked.indexOf(1) && picked.slice().filter(function (x) { return x; }).every(function (x, i) { return x === i + 1; }); tests.appendChild(el('div', { class: 'kl-out' + (good ? '' : ' bad'), text: (good ? '✓ ' : '✕ ') + c[0] + (good ? ' → ' + (c[1].length ? Math.min.apply(null, c[1]) : 'None') : ': ' + c[3]) })); });
    }
    show();
  });

  function inv(bug) {
    return function (T, v) {
      var a = v.items, best = bug ? 0 : a[0];
      T.at(2, bug ? 'This version starts with best = 0. Looks harmless?' : 'We have seen one item, and best is that item.', [{ arr: a, look: bug ? [] : [0], win: [0, 0] }, { vars: { best: best, 'biggest seen so far': a[0] } }], { bad: bug && best !== a[0] });
      for (var i = 1; i < a.length; i++) {
        T.count('rounds'); var before = best; if (a[i] > best) best = a[i];
        var real = Math.max.apply(null, a.slice(0, i + 1)), ok = real === best;
        T.at(a[i] > before ? [3, 4, 5] : [3, 4], (a[i] > before ? a[i] + ' is bigger, so it becomes best.' : a[i] + ' is not bigger than ' + before + '. best stays.') + ' ' + (ok ? 'The invariant holds: best is the biggest of the first ' + (i + 1) + ' items.' : '<b>The invariant is broken:</b> best is ' + best + ', but the biggest item seen is ' + real + '.'), [{ arr: a, win: [0, i], hot: [i], look: a.indexOf(best) >= 0 ? [a.indexOf(best)] : [] }, { vars: { best: best, 'biggest seen so far': real } }], { bad: !ok });
      }
      var end = Math.max.apply(null, a); T.at(6, best === end ? 'All items were seen, and best is the biggest of them. Correct.' : 'The answer is ' + best + ', which is not even in the list. The start was wrong: with only negative numbers, 0 wins.', [{ arr: a, ok: a.indexOf(best) >= 0 ? [a.indexOf(best)] : [] }, { vars: { answer: best } }], best === end ? { good: 1 } : { bad: 1 }); T.done(best);
    };
  }
  var code = function (s) { return 'def biggest(items):\n    best = ' + s + '\n    for item in items' + (s === '0' ? '' : '[1:]') + ':\n        if item > best:\n            best = item\n    return best'; };
  ALGO.player('invariant-checker', { inputs: [['items', 'List', '-4 -9 -2 -7']], presets: [['With positive numbers', { items: '4 9 2 7' }], ['Only negative numbers', { items: '-4 -9 -2 -7' }]], tabs: [
    { tab: 'Starts with items[0]', code: code('items[0]'), run: inv(false), call: 'biggest({items})' }, { tab: 'Starts with 0', code: code('0'), run: inv(true), call: 'biggest({items})' }] });
})();
