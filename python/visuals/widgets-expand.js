/* Python course, expansion widgets (new lessons in chapters 1-7) */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- 1.8 match: try each case in order ---- */
  reg('match-stepper', function (host) {
    var cases = [
      { src: 'case ["quit"]:', test: function (w) { return w.length === 1 && w[0] === 'quit' ? {} : (w.length !== 1 ? 'needs exactly 1 word, got ' + w.length : 'the word is not "quit"'); }, body: '"Bye!"' },
      { src: 'case ["go", direction]:', test: function (w) { return w.length === 2 && w[0] === 'go' ? { direction: w[1] } : (w.length !== 2 ? 'needs exactly 2 words, got ' + w.length : 'the first word is not "go"'); }, body: 'f"You walk {direction}."' },
      { src: 'case ["take", *items] if items:', test: function (w) { if (w[0] !== 'take' || !w.length) return 'the first word is not "take"'; if (w.length < 2) return 'the shape fits (items = []), but the guard "if items" is False'; return { items: w.slice(1) }; }, body: '"You take " + " and ".join(items)' },
      { src: 'case ["take"]:', test: function (w) { return w.length === 1 && w[0] === 'take' ? {} : 'needs exactly ["take"]'; }, body: '"Take what?"' },
      { src: 'case _:', test: function () { return {}; }, body: 'f"I don\'t understand ..."' }
    ];
    var inputs = ['go north', 'take lamp key', 'take', 'quit', 'dance wildly'];
    var words, at, found;
    var pick = el('div', { class: 'w-row' });
    var list = el('div', { style: 'font:14px/1.5 var(--mono);margin:8px 0' });
    var msg = el('div', { class: 'w-msg' });
    var input = inputs[0];
    function reset() { words = input.split(' '); at = -1; found = null; draw(); }
    function next() { if (found || at >= cases.length - 1) return; at++; var r = cases[at].test(words); if (typeof r !== 'string') found = r; draw(); }
    function draw() {
      pick.innerHTML = '';
      pick.appendChild(el('span', { class: 'w-label', text: 'command =' }));
      inputs.forEach(function (s) { pick.appendChild(el('span', { class: 'w-chip' + (s === input ? ' on' : ''), text: '"' + s + '"', onclick: function () { input = s; reset(); } })); });
      list.innerHTML = '';
      list.appendChild(el('div', { text: 'match ' + JSON.stringify(words).replace(/,/g, ', ') + ':' }));
      cases.forEach(function (c, k) {
        var state = k < at || (k === at && !found) ? 'no' : k === at && found ? 'yes' : 'wait';
        var bg = state === 'yes' ? '#e4f6ee' : state === 'no' ? '#fde2df' : '#fff';
        var mark = state === 'yes' ? ' ✓' : state === 'no' ? ' ✗' : '';
        list.appendChild(el('div', { style: 'margin:3px 0 3px 18px;padding:3px 8px;border-radius:6px;border:1px solid #d7dbf0;background:' + bg + (state === 'wait' && found ? ';opacity:.45' : ''), text: c.src + mark }));
      });
      if (at < 0) { msg.className = 'w-msg'; msg.textContent = 'Press "Try the next case". Python checks the cases from top to bottom.'; return; }
      var r = cases[at].test(words);
      if (found) {
        var caps = Object.keys(found).map(function (k) { return k + ' = ' + JSON.stringify(found[k]); });
        msg.className = 'w-msg ok';
        msg.textContent = 'Case ' + (at + 1) + ' matches' + (caps.length ? ', capturing ' + caps.join(', ') : '') + '. It runs and returns ' + cases[at].body + '. The cases below are never tried.';
      } else {
        msg.className = 'w-msg bad';
        msg.textContent = 'Case ' + (at + 1) + ' does not match: ' + r + '.';
      }
    }
    host.appendChild(pick);
    host.appendChild(list);
    host.appendChild(el('div', { class: 'w-row' }, [btn('Try the next case ▶', next, true), resetBtn(reset)]));
    host.appendChild(msg);
    reset();
  });

  /* ---- 1.9 read a traceback from the bottom up ---- */
  reg('traceback-reader', function (host) {
    var lines = [
      { t: 'Traceback (most recent call last):', n: 'The header. "Most recent call last" means the newest call is at the bottom.' },
      { t: '  File "main.py", line 8, in <module>', n: 'The outermost frame: the top level of your file (<module>), line 8, started everything.' },
      { t: '    print(report([]))', n: 'The code on that line. report was called with an empty list. This is the real mistake!' },
      { t: '  File "main.py", line 5, in report', n: 'report, on line 5, called average.' },
      { t: '    return f"Average: {average(scores):.1f}"', n: 'The code on line 5.' },
      { t: '  File "main.py", line 2, in average', n: 'The innermost frame: where the error was raised, inside average, line 2.' },
      { t: '    return sum(numbers) / len(numbers)', n: 'The exact code. len(numbers) is 0, so this divides by zero.' },
      { t: 'ZeroDivisionError: division by zero', n: 'Start here. The error type, then the message. Now read upwards to see how the program got there.' }
    ];
    var order = [7, 6, 5, 4, 3, 2, 1, 0], at = -1;
    var box = el('pre', { class: 'w-code', style: 'cursor:pointer' });
    var msg = el('div', { class: 'w-msg' });
    function draw(sel) {
      box.innerHTML = '';
      lines.forEach(function (l, k) {
        var on = k === sel;
        box.appendChild(el('span', { class: 'line' + (on ? ' on' : ''), style: k === 7 ? 'color:#ff9b8f' : '', text: l.t, onclick: function () { at = order.indexOf(k); draw(k); } }));
      });
      msg.className = 'w-msg';
      msg.textContent = sel === undefined ? 'Click any line, or press "Read bottom-up".' : lines[sel].n;
    }
    host.appendChild(el('div', { class: 'w-row' }, [btn('Read bottom-up ▶', function () { at = Math.min(at + 1, order.length - 1); draw(order[at]); }, true), resetBtn(function () { at = -1; draw(); })]));
    host.appendChild(box);
    host.appendChild(msg);
    draw();
  });

  /* ---- 2.8 click any value to get the path to it ---- */
  reg('nested-path', function (host) {
    var data = { name: 'Byte Books', orders: [
      { id: 1, customer: 'Ada', items: [{ title: 'Python 101', price: 20 }, { title: 'SQL', price: 15 }] },
      { id: 2, customer: 'Linus', items: [{ title: 'C', price: 30 }] }
    ] };
    var tree = el('div', { style: 'font:14px/1.6 var(--mono);background:#1e2235;color:#e7e9f5;border-radius:10px;padding:10px 14px;overflow:auto' });
    var out = el('div', { class: 'w-out' });
    function py(v) { return typeof v === 'string' ? '"' + v + '"' : String(v); }
    function render(v, path, depth, keyText, last) {
      var pad = depth * 18;
      var key = keyText ? el('span', { style: 'color:#9aa3c7', text: keyText }) : null;
      if (v !== null && typeof v === 'object') {
        var isArr = Array.isArray(v);
        var head = el('div', { style: 'padding-left:' + pad + 'px;cursor:pointer', onclick: function () { pick(path, v); } }, [key, document.createTextNode(isArr ? '[' : '{')]);
        tree.appendChild(head);
        var keys = isArr ? v.map(function (_, i) { return i; }) : Object.keys(v);
        keys.forEach(function (k, i) {
          render(v[k], path.concat([k]), depth + 1, isArr ? '' : '"' + k + '": ', i === keys.length - 1);
        });
        tree.appendChild(el('div', { style: 'padding-left:' + pad + 'px', text: (isArr ? ']' : '}') + (last ? '' : ',') }));
      } else {
        var val = el('span', { style: 'color:#ffd27a;cursor:pointer;border-bottom:1px dashed #ffd27a', text: py(v), onclick: function () { pick(path, v); } });
        tree.appendChild(el('div', { style: 'padding-left:' + pad + 'px' }, [key, val, document.createTextNode(last ? '' : ',')]));
      }
    }
    function pick(path, v) {
      var expr = 'shop' + path.map(function (k) { return typeof k === 'number' ? '[' + k + ']' : '["' + k + '"]'; }).join('');
      var steps = path.map(function (k, i) {
        return (typeof k === 'number' ? 'position ' + k + ' of the list' : 'key "' + k + '"');
      });
      out.textContent = expr + '\n→ ' + (typeof v === 'object' ? (Array.isArray(v) ? 'a list of ' + v.length : 'a dict with keys ' + Object.keys(v).join(', ')) : py(v)) +
        (steps.length ? '\n\nSteps: ' + steps.join(', then ') + '.' : '');
    }
    render(data, [], 0, '', true);
    out.textContent = 'Click any value (or a { or [) to see the expression that reaches it.';
    host.appendChild(tree);
    host.appendChild(out);
  });

  /* ---- 3.6 lru_cache, slot by slot ---- */
  reg('lru-lab', function (host) {
    var MAX = 3, cache = [], hits = 0, misses = 0;
    var slots = el('div', { class: 'w-row', style: 'gap:8px;margin:10px 0' });
    var out = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    function call(n) {
      var i = cache.indexOf(n), line;
      if (i >= 0) { hits++; cache.splice(i, 1); cache.push(n); line = 'square(' + n + ')  →  ' + n * n + '   HIT: answered from the cache, and ' + n + ' becomes the most recently used.'; }
      else {
        misses++;
        var ev = cache.length >= MAX ? cache.shift() : null;
        cache.push(n);
        line = 'square(' + n + ')  →  ' + n * n + '   MISS: the function body runs.' + (ev !== null ? ' The cache is full, so the least recently used entry, ' + ev + ', is evicted.' : '');
      }
      draw(line, n);
    }
    function draw(line, last) {
      slots.innerHTML = '';
      slots.appendChild(el('span', { class: 'w-label', text: 'least recent →' }));
      for (var k = 0; k < MAX; k++) {
        var n = cache[k];
        slots.appendChild(el('div', { class: 'w-cell' + (n === last ? ' on' : n === undefined ? ' dim' : ''), style: 'min-width:70px;height:46px', html: n === undefined ? 'empty' : n + ' → ' + n * n + '<span class="idx">slot ' + (k + 1) + '</span>' }));
      }
      slots.appendChild(el('span', { class: 'w-label', text: '← most recent' }));
      out.textContent = '@lru_cache(maxsize=' + MAX + ')\n' + (line || 'Call square(n) with different numbers.') + '\ncache_info(): hits=' + hits + ', misses=' + misses + ', currsize=' + cache.length;
    }
    [1, 2, 3, 4, 5].forEach(function (n) { row.appendChild(btn('square(' + n + ')', function () { call(n); })); });
    row.appendChild(resetBtn(function () { cache = []; hits = misses = 0; draw(); }));
    host.appendChild(row);
    host.appendChild(slots);
    host.appendChild(out);
    draw();
  });

  /* ---- 3.7 build a pipeline from small pure steps ---- */
  reg('pipe-builder', function (host) {
    var data = ['  Banana', 'apple ', '', 'cherry', 'apple', '  fig', 'Banana'];
    var steps = [
      { name: 'strip', code: '[s.strip() for s in xs]', fn: function (xs) { return xs.map(function (s) { return s.trim(); }); } },
      { name: 'drop_blank', code: '[s for s in xs if s]', fn: function (xs) { return xs.filter(Boolean); } },
      { name: 'lower', code: '[s.lower() for s in xs]', fn: function (xs) { return xs.map(function (s) { return s.toLowerCase(); }); } },
      { name: 'unique', code: 'list(dict.fromkeys(xs))', fn: function (xs) { return xs.filter(function (s, i) { return xs.indexOf(s) === i; }); } },
      { name: 'sort', code: 'sorted(xs)', fn: function (xs) { return xs.slice().sort(); } }
    ];
    var on = [true, true, true, true, true];
    var chips = el('div', { class: 'w-row' });
    var flow = el('div', { style: 'font:13.5px/1.6 var(--mono);margin-top:8px' });
    function py(xs) { return '[' + xs.map(function (s) { return "'" + s + "'"; }).join(', ') + ']'; }
    function draw() {
      chips.innerHTML = '';
      chips.appendChild(el('span', { class: 'w-label', text: 'Steps (click to switch off/on):' }));
      steps.forEach(function (st, i) { chips.appendChild(el('span', { class: 'w-chip' + (on[i] ? ' on' : ''), text: st.name, onclick: function () { on[i] = !on[i]; draw(); } })); });
      flow.innerHTML = '';
      var xs = data;
      flow.appendChild(el('div', { style: 'padding:4px 8px;background:#eef0fb;border-radius:6px', text: 'input:  ' + py(xs) }));
      steps.forEach(function (st, i) {
        if (!on[i]) return;
        xs = st.fn(xs);
        flow.appendChild(el('div', { style: 'color:#6b7299;padding-left:14px', text: '↓ ' + st.name + ':  ' + st.code }));
        flow.appendChild(el('div', { style: 'padding:4px 8px;background:#eef0fb;border-radius:6px', text: py(xs) }));
      });
      flow.appendChild(el('div', { class: 'w-msg ok', style: 'margin-top:6px', text: 'Each step is a small pure function: it returns a new list and never changes its input. Switch steps off to see what each one contributes.' }));
    }
    host.appendChild(chips);
    host.appendChild(flow);
    draw();
  });

  /* ---- 4.7 logging levels, handlers and thresholds ---- */
  reg('log-levels', function (host) {
    var LV = ['DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL'];
    var COL = ['#8d95b8', '#155e75', '#c98a00', '#c0352b', '#7a1d16'];
    var msgs = [[0, 'cart has 3 items'], [1, 'order A17 placed'], [0, 'tax computed: 7.90'], [2, 'stock low for "pen"'], [3, 'payment failed: card declined'], [1, 'email sent'], [4, 'database unreachable']];
    var screenLv = 1, fileLv = 0;
    var ctl = el('div');
    var cols = el('div', { style: 'display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:8px' });
    function sel(label, val, set) {
      var r = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', style: 'min-width:150px', text: label })]);
      LV.forEach(function (l, i) { r.appendChild(el('span', { class: 'w-chip' + (i === val ? ' on' : ''), text: l, onclick: function () { set(i); draw(); } })); });
      return r;
    }
    function box(title, list) {
      return el('div', { style: 'border:1px solid #d7dbf0;border-radius:8px;padding:8px;background:#fafbff;font:12.5px/1.5 var(--mono)' }, [el('div', { class: 'w-label', style: 'font-family:var(--sans)', text: title })].concat(list.map(function (m) {
        return el('div', { style: 'color:' + COL[m[0]], text: LV[m[0]] + ' ' + m[1] });
      })));
    }
    function draw() {
      ctl.innerHTML = '';
      ctl.appendChild(sel('screen handler level:', screenLv, function (i) { screenLv = i; }));
      ctl.appendChild(sel('file handler level:', fileLv, function (i) { fileLv = i; }));
      cols.innerHTML = '';
      cols.appendChild(box('your code logs (logger level DEBUG)', msgs));
      cols.appendChild(box('StreamHandler → screen', msgs.filter(function (m) { return m[0] >= screenLv; })));
      cols.appendChild(box('FileHandler → app.log', msgs.filter(function (m) { return m[0] >= fileLv; })));
    }
    host.appendChild(ctl);
    host.appendChild(cols);
    draw();
  });

  /* ---- 5.8 command pattern: done and undone stacks ---- */
  reg('undo-stacks', function (host) {
    var words = ['Hello', 'brave', 'new', 'world', 'again'];
    var doc = [], done = [], undone = [], k = 0;
    var docBox = el('div', { class: 'w-out', style: 'font-size:16px' });
    var stacks = el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0' });
    var msg = el('div', { class: 'w-msg' });
    function col(title, list, color) {
      var c = el('div', { style: 'border:1px solid #d7dbf0;border-radius:8px;padding:8px;min-height:120px;display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:4px;background:#fafbff' });
      list.forEach(function (w, i) { c.appendChild(el('div', { style: 'padding:3px 8px;border-radius:6px;color:#fff;font:13px var(--mono);background:' + color + (i === list.length - 1 ? ';outline:2px solid #c98a00' : ''), text: 'Insert("' + w + '")' })); });
      return el('div', null, [el('div', { class: 'w-label', text: title + ' (top is last)' }), c]);
    }
    function draw(text) {
      docBox.textContent = 'doc: ' + (doc.join(' ') || '(empty)');
      stacks.innerHTML = '';
      stacks.appendChild(col('history: done', done, '#4f46e5'));
      stacks.appendChild(col('redo stack: undone', undone, '#8d95b8'));
      msg.textContent = text || 'Each command knows how to do and undo itself.';
    }
    host.appendChild(el('div', { class: 'w-row' }, [
      btn('run(Insert)', function () { if (k >= words.length) k = 0; var w = words[k++]; doc.push(w); done.push(w); var cleared = undone.length; undone = []; draw('run: do() the command, push it on history' + (cleared ? ', and clear the redo stack (a new action makes old redos meaningless).' : '.')); }, true),
      btn('undo()', function () { if (!done.length) return draw('Nothing to undo.'); var w = done.pop(); doc.pop(); undone.push(w); draw('undo: pop from history, call its undo(), push it on the redo stack.'); }),
      btn('redo()', function () { if (!undone.length) return draw('Nothing to redo.'); var w = undone.pop(); doc.push(w); done.push(w); draw('redo: pop from the redo stack, call do() again, push it back on history.'); }),
      resetBtn(function () { doc = []; done = []; undone = []; k = 0; draw(); })
    ]));
    host.appendChild(docBox);
    host.appendChild(stacks);
    host.appendChild(msg);
    draw();
  });

  /* ---- 6.6 groupby only groups neighbours ---- */
  reg('groupby-viz', function (host) {
    var data = ['cat', 'cow', 'dog', 'cobra', 'duck', 'ant', 'crow', 'deer'];
    var sorted = false;
    var COLORS = { a: '#0f7b55', c: '#4f46e5', d: '#c98a00' };
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:10px 0;align-items:flex-end' });
    var out = el('div', { class: 'w-out' });
    var tog = btn('sorted first: off', function () { sorted = !sorted; tog.textContent = 'sorted first: ' + (sorted ? 'on' : 'off'); draw(); }, true);
    function draw() {
      var xs = sorted ? data.slice().sort() : data.slice();
      var groups = [];
      xs.forEach(function (w) { var k = w[0]; if (groups.length && groups[groups.length - 1].k === k) groups[groups.length - 1].items.push(w); else groups.push({ k: k, items: [w] }); });
      row.innerHTML = '';
      groups.forEach(function (g) {
        var box = el('div', { style: 'border:2px solid ' + COLORS[g.k] + ';border-radius:10px;padding:4px;display:flex;gap:4px;background:#fff' });
        g.items.forEach(function (w) { box.appendChild(el('span', { class: 'w-chip small', style: 'background:' + COLORS[g.k] + ';color:#fff;border-color:transparent', text: w })); });
        row.appendChild(el('div', { style: 'text-align:center' }, [box, el('div', { class: 'w-label', text: "key '" + g.k + "'" })]));
      });
      var keys = groups.map(function (g) { return g.k; });
      var dup = keys.some(function (k, i) { return keys.indexOf(k) !== i; });
      out.textContent = 'groupby(' + (sorted ? 'sorted(animals)' : 'animals') + ', key=lambda a: a[0])\n→ ' + groups.length + ' groups: ' + keys.join(', ') +
        (dup ? '\nThe same key appears in several groups, because groupby only joins NEIGHBOURS. Sort by the same key first.' : '\nOne group per key: sorting put equal keys next to each other.');
    }
    host.appendChild(el('div', { class: 'w-row' }, [tog]));
    host.appendChild(row);
    host.appendChild(out);
    draw();
  });

  /* ---- 6.7 one moment, many local times ---- */
  reg('tz-slider', function (host) {
    var cities = [['San Francisco', -7], ['São Paulo', -3], ['London', 1], ['Berlin', 2], ['Mumbai', 5.5], ['Tokyo', 9], ['Sydney', 10]];
    var slider = el('input', { type: 'range', min: '0', max: '47', value: '28', class: 'w-range', style: 'flex:1' });
    var label = el('b');
    var rows = el('div', { style: 'margin-top:8px' });
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    function fmt(h) { var m = Math.round((h % 1) * 60); return String(Math.floor(h)).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
    function draw() {
      var utc = +slider.value / 2;    // Tuesday, in UTC hours
      label.textContent = 'Tue ' + fmt(utc) + ' UTC';
      rows.innerHTML = '';
      cities.forEach(function (c) {
        var t = utc + c[1], day = 1;
        if (t < 0) { t += 24; day = 0; } else if (t >= 24) { t -= 24; day = 2; }
        var work = day < 5 && t >= 8 && t < 18;
        var bar = el('div', { style: 'position:relative;height:14px;background:#eef0fb;border-radius:7px;flex:1' }, [
          el('div', { style: 'position:absolute;top:0;bottom:0;left:' + (8 / 24 * 100) + '%;width:' + (10 / 24 * 100) + '%;background:#d6f0e4;border-radius:7px' }),
          el('div', { style: 'position:absolute;top:-3px;width:4px;height:20px;border-radius:2px;background:' + (work ? '#0f7b55' : '#c0352b') + ';left:calc(' + (t / 24 * 100) + '% - 2px)' })
        ]);
        rows.appendChild(el('div', { class: 'w-row', style: 'gap:10px;margin:5px 0' }, [
          el('span', { style: 'min-width:120px', text: c[0] }),
          el('code', { style: 'min-width:170px', text: DAYS[day] + ' ' + fmt(t) + ' (UTC' + (c[1] >= 0 ? '+' : '') + c[1] + ')' }),
          bar
        ]));
      });
    }
    slider.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'One moment:' }), slider, label]));
    host.appendChild(rows);
    host.appendChild(el('div', { class: 'w-note', text: 'Green band: 08:00 to 18:00. The marker is green when it is working hours there. Notice some cities are already on Wednesday or still on Monday. (Offsets are the ones in use in June.)' }));
    draw();
  });

  /* ---- 7.8 which versions does a specifier allow? ---- */
  reg('version-spec', function (host) {
    var versions = ['2.28.0', '2.29.0', '2.30.0', '2.31.0', '2.31.1', '2.32.0', '2.32.3', '3.0.0', '3.1.0'];
    var specs = ['>=2.30', '>=2.30,<3', '~=2.31', '~=2.31.0', '==2.31.1', '>=2.30,<3,!=2.32.3'];
    var spec = specs[1];
    var chips = el('div', { class: 'w-row' });
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:10px 0' });
    var out = el('div', { class: 'w-msg' });
    function V(t) { var p = t.split('.').map(Number); while (p.length < 4) p.push(0); return p; }
    function cmp(a, b) { for (var i = 0; i < 4; i++) { if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; } return 0; }
    function ok(v, s) {
      return s.split(',').every(function (c) {
        var m = /^(==|!=|>=|<=|~=|>|<)(.+)$/.exec(c), t = m[2], r = cmp(V(v), V(t));
        if (m[1] === '~=') { var p = t.split('.').map(Number); p.pop(); p[p.length - 1]++; return r >= 0 && cmp(V(v), V(p.join('.'))) < 0; }
        return { '==': r === 0, '!=': r !== 0, '>=': r >= 0, '<=': r <= 0, '>': r > 0, '<': r < 0 }[m[1]];
      });
    }
    function draw() {
      chips.innerHTML = '';
      chips.appendChild(el('span', { class: 'w-label', text: 'requests' }));
      specs.forEach(function (s) { chips.appendChild(el('span', { class: 'w-chip' + (s === spec ? ' on' : ''), text: s, onclick: function () { spec = s; draw(); } })); });
      row.innerHTML = '';
      var allowed = versions.filter(function (v) { return ok(v, spec); });
      var best = allowed[allowed.length - 1];
      versions.forEach(function (v) {
        var good = allowed.indexOf(v) >= 0;
        row.appendChild(el('div', { class: 'w-cell' + (v === best ? ' on' : good ? ' ok' : ' dim'), style: 'min-width:64px;font-size:13px', text: v }));
      });
      out.textContent = allowed.length ? allowed.length + ' versions on PyPI fit "requests' + spec + '". pip installs the newest one: ' + best + '.' : 'No version fits: pip would stop with "No matching distribution found".';
    }
    host.appendChild(chips);
    host.appendChild(row);
    host.appendChild(out);
    draw();
  });

  /* ---- Ch6 sorting, heapq and bisect: how bisect_left finds its spot ---- */
  reg('bisect-steps', function (host) {
    var xs = [10, 20, 20, 20, 30, 40, 55, 60, 72, 80, 91];
    var target = el('input', { class: 'w-input', value: '20', style: 'min-width:70px;max-width:90px', 'aria-label': 'x' });
    var cells = el('div', { class: 'w-row', style: 'gap:4px;margin:8px 0' });
    var msg = el('div', { class: 'w-out' });
    var lo, hi, mid, done, steps;
    function reset() { lo = 0; hi = xs.length; mid = -1; done = false; steps = 0; draw('bisect_left(xs, ' + (+target.value) + '): lo = 0, hi = len(xs) = ' + hi + '. Press Step.'); }
    function draw(text) {
      cells.innerHTML = '';
      xs.forEach(function (v, i) {
        var cls = 'w-cell' + (i === mid && !done ? ' on' : '') + (done ? (i === lo ? ' on' : ' dim') : (i < lo || i >= hi ? ' dim' : ''));
        var st = '';
        cells.appendChild(el('span', { class: cls, style: st }, [document.createTextNode(String(v)), el('span', { class: 'idx', text: String(i) })]));
      });
      msg.textContent = text;
    }
    function step() {
      if (done) return;
      var t = +target.value;
      if (lo >= hi) {
        done = true;
        draw('lo == hi == ' + lo + ': bisect_left returns ' + lo + ' after ' + steps + ' steps. ' + (xs[lo] === t ? 'xs[' + lo + '] == ' + t + ', so ' + t + ' is in the list (this is its first position).' : t + ' is not in the list; insort would put it at index ' + lo + '.'));
        return;
      }
      steps++;
      mid = (lo + hi) >> 1;
      if (xs[mid] < t) { var m = mid; lo = mid + 1; draw('Step ' + steps + ': mid = ' + m + ', xs[mid] = ' + xs[m] + ' < ' + t + ', so the spot is to the right: lo = mid + 1 = ' + lo + '.'); }
      else { var m2 = mid; hi = mid; draw('Step ' + steps + ': mid = ' + m2 + ', xs[mid] = ' + xs[m2] + ' >= ' + t + ', so the spot is here or to the left: hi = mid = ' + hi + '.'); }
    }
    target.addEventListener('input', reset);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'x =' }), target, btn('Step', step, true), resetBtn(reset)]));
    host.appendChild(cells);
    host.appendChild(msg);
    reset();
  });

  /* ---- Ch6 sorting, heapq and bisect: a heap is a tree stored in a list ---- */
  reg('heap-lab', function (host) {
    var heap = [], log = [];
    var svgBox = el('div');
    var arr = el('div', { class: 'w-row', style: 'gap:4px;margin:8px 0' });
    var out = el('div', { class: 'w-out' });
    var vals = [5, 3, 8, 1, 9, 2, 7, 4, 6], vi = 0;
    function draw(hi) {
      hi = hi || [];
      var W = 520, H = 210, pos = [];
      heap.forEach(function (v, i) {
        var depth = Math.floor(Math.log2(i + 1)), first = Math.pow(2, depth) - 1, k = i - first, slots = Math.pow(2, depth);
        pos.push([W * (k + 0.5) / slots, 28 + depth * 55]);
      });
      var g = '';
      heap.forEach(function (v, i) { if (i) { var p = pos[(i - 1) >> 1]; g += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + pos[i][0] + '" y2="' + pos[i][1] + '" stroke="#9aa3c7" stroke-width="2"/>'; } });
      heap.forEach(function (v, i) {
        var on = hi.indexOf(i) >= 0;
        g += '<circle cx="' + pos[i][0] + '" cy="' + pos[i][1] + '" r="18" fill="' + (on ? '#c98a00' : i === 0 ? '#0f7b55' : '#4f46e5') + '"/><text x="' + pos[i][0] + '" y="' + (pos[i][1] + 5) + '" text-anchor="middle" fill="#fff" font-weight="700" font-size="15">' + v + '</text>';
      });
      svgBox.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;display:block;margin:auto">' + g + '</svg>';
      arr.innerHTML = '';
      arr.appendChild(el('span', { class: 'w-label', text: 'heap list:' }));
      heap.forEach(function (v, i) { arr.appendChild(el('div', { class: 'w-cell' + (hi.indexOf(i) >= 0 ? ' on' : ''), html: v + '<span class="idx">' + i + '</span>' })); });
      out.textContent = log.join('\n') || 'Push some values. The smallest is always at index 0 (green).';
    }
    function push() {
      if (heap.length >= 15) return;
      var x = vals[vi++ % vals.length] + 10 * Math.floor(vi / vals.length);
      heap.push(x);
      var i = heap.length - 1, swaps = 0, path = [i];
      while (i > 0 && heap[(i - 1) >> 1] > heap[i]) { var p = (i - 1) >> 1; var t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; swaps++; path.push(i); }
      log = ['heappush(' + x + '): append at index ' + (heap.length - 1) + ', then sift up with ' + swaps + ' swap' + (swaps === 1 ? '' : 's') + ' (parent of i is (i - 1) // 2).'];
      draw(path);
    }
    function pop() {
      if (!heap.length) { log = ['IndexError: index out of range (the heap is empty)']; return draw(); }
      var top = heap[0], last = heap.pop(), swaps = 0, path = [0];
      if (heap.length) {
        heap[0] = last;
        var i = 0;
        for (;;) {
          var l = 2 * i + 1, r = l + 1, m = i;
          if (l < heap.length && heap[l] < heap[m]) m = l;
          if (r < heap.length && heap[r] < heap[m]) m = r;
          if (m === i) break;
          var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; swaps++; path.push(i);
        }
      }
      log = ['heappop() → ' + top + ': the last item (' + last + ') moves to the root, then sifts down with ' + swaps + ' swap' + (swaps === 1 ? '' : 's') + ' (children of i are 2i + 1 and 2i + 2).'];
      draw(path);
    }
    host.appendChild(el('div', { class: 'w-row' }, [btn('heappush', push, true), btn('heappop', pop), resetBtn(function () { heap = []; log = []; vi = 0; draw(); })]));
    host.appendChild(svgBox);
    host.appendChild(arr);
    host.appendChild(out);
    draw();
  });
})();
