/* Interactive widgets, part A: basics and data */
(function () {

  /* generic "drag each chip into the right box" game */
  function sorter(host, cfg) {
    var pool = el('div', { class: 'pool' });
    var zonesBox = el('div', { class: 'zones' });
    var msg = el('div', { class: 'w-msg' });
    var score = { right: 0, tries: 0, total: cfg.items.length };
    var zones = [], zoneById = {};
    cfg.buckets.forEach(function (b) {
      var body = el('div', { class: 'zone-body' });
      var z = el('div', { class: 'zone' }, [el('div', { class: 'zone-title', html: b.title }), body]);
      z._body = body; z._id = b.id;
      zones.push(z); zoneById[b.id] = z; zonesBox.appendChild(z);
    });
    var chips = cfg.items.map(function (it) {
      var c = el('span', { text: it.label });
      c._item = it;
      pool.appendChild(c);
      return c;
    });
    host.appendChild(el('p', { class: 'w-note', text: cfg.help || 'Drag each item into the right box (or click an item, then click a box).' }));
    host.appendChild(pool);
    host.appendChild(zonesBox);
    host.appendChild(msg);
    var again = resetBtn(function () { host.innerHTML = ''; sorter(host, cfg); });
    makeDnd(chips, zones, function (chip, zone) {
      if (chip.classList.contains('locked')) return;
      score.tries++;
      if (chip._item.bucket === zone._id) {
        score.right++;
        chip.classList.add('locked');
        zone._body.appendChild(chip);
        msg.className = 'w-msg ok';
        msg.textContent = chip._item.ok || 'Yes!';
        if (score.right === score.total) {
          msg.className = 'w-msg ok';
          msg.textContent = 'All sorted! ' + score.total + ' items in ' + score.tries + ' tries.';
          host.appendChild(el('div', { class: 'w-row' }, [again]));
        }
      } else {
        chip.classList.remove('shake'); void chip.offsetWidth; chip.classList.add('shake');
        msg.className = 'w-msg bad';
        msg.textContent = chip._item.why || 'Not that box. Try another one.';
      }
    });
  }

  /* ---- data types ---- */
  reg('types-sorter', function (host) {
    sorter(host, {
      help: 'Every value has a type. Drag each value into the box for its type.',
      buckets: [
        { id: 'string', title: 'String<br><small>(text)</small>' },
        { id: 'number', title: 'Number' },
        { id: 'boolean', title: 'Boolean<br><small>(true / false)</small>' },
        { id: 'empty', title: 'Empty<br><small>(null / undefined)</small>' }
      ],
      items: [
        { label: '"hello"', bucket: 'string' },
        { label: '42', bucket: 'number' },
        { label: 'true', bucket: 'boolean' },
        { label: '"42"', bucket: 'string', why: 'Quotes make it text, even though it looks like a number.' },
        { label: '3.14', bucket: 'number', why: 'JavaScript has one kind of number, with or without decimals.' },
        { label: 'false', bucket: 'boolean' },
        { label: 'null', bucket: 'empty', why: 'null means "nothing on purpose". It sits in the Empty box.' },
        { label: 'undefined', bucket: 'empty' },
        { label: '"true"', bucket: 'string', why: 'Quotes again! "true" in quotes is just text.' },
        { label: '-7', bucket: 'number' }
      ]
    });
  });

  /* ---- truthy / falsy ---- */
  reg('truthy-sorter', function (host) {
    sorter(host, {
      help: 'In an if(), every value counts as "true-ish" (truthy) or "false-ish" (falsy). Only 6 values are falsy. Which are they?',
      buckets: [
        { id: 'truthy', title: 'Truthy<br><small>if() runs</small>' },
        { id: 'falsy', title: 'Falsy<br><small>if() is skipped</small>' }
      ],
      items: [
        { label: '0', bucket: 'falsy', why: 'Zero is one of the falsy values.' },
        { label: '""', bucket: 'falsy', why: 'An empty string is falsy.' },
        { label: '"0"', bucket: 'truthy', why: 'Surprise! A string with any character in it is truthy, even "0".' },
        { label: '"false"', bucket: 'truthy', why: 'It is text with letters in it, so it is truthy.' },
        { label: '[]', bucket: 'truthy', why: 'An empty array is still an object, so it is truthy.' },
        { label: '{}', bucket: 'truthy', why: 'An empty object is truthy too.' },
        { label: 'null', bucket: 'falsy' },
        { label: 'undefined', bucket: 'falsy' },
        { label: 'NaN', bucket: 'falsy', why: 'NaN ("not a number") is falsy.' },
        { label: '"hello"', bucket: 'truthy' },
        { label: '-1', bucket: 'truthy', why: 'Any number except 0 is truthy, even negative ones.' },
        { label: 'false', bucket: 'falsy' }
      ]
    });
  });

  /* ---- who is "this"? ---- */
  reg('this-matcher', function (host) {
    sorter(host, {
      help: 'Each call below runs a method that uses this. Drag each answer to the call where this has that value.',
      buckets: [
        { id: 'obj', title: '<code>user.greet()</code>' },
        { id: 'undef', title: '<code>const f = user.greet;<br>f()</code>' },
        { id: 'newobj', title: '<code>new Person("Ada")</code>' },
        { id: 'outer', title: 'an <b>arrow function</b> inside a method' }
      ],
      items: [
        { label: 'the user object', bucket: 'obj', why: 'The object before the dot is who is calling.' },
        { label: 'undefined (lost it!)', bucket: 'undef', why: 'No object before the dot, so this is lost.' },
        { label: 'a brand-new object', bucket: 'newobj', why: 'new creates a fresh object and makes this point at it.' },
        { label: 'this of the outer method', bucket: 'outer', why: 'Arrow functions have no this of their own. They borrow it.' }
      ]
    });
  });

  /* ---- string.slice(start, end) ---- */
  reg('string-slice', function (host) {
    var input = el('input', { class: 'w-input', value: 'JavaScript', maxlength: '24', 'aria-label': 'text' });
    var a = el('input', { type: 'range', class: 'w-range', min: '0', max: '10', value: '0', 'aria-label': 'start' });
    var b = el('input', { type: 'range', class: 'w-range', min: '0', max: '10', value: '4', 'aria-label': 'end' });
    var cells = el('div', { class: 'cells' });
    var code = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-msg ok' });
    function draw() {
      var s = input.value;
      a.max = b.max = s.length;
      var start = +a.value, end = +b.value;
      cells.innerHTML = '';
      for (var i = 0; i < s.length; i++) {
        var inRange = i >= start && i < end;
        cells.appendChild(el('div', { class: 'cell' + (inRange ? ' hit' : '') }, [
          el('div', { class: 'v', text: s[i] === ' ' ? '␣' : s[i] }),
          el('div', { class: 'i', text: String(i) })
        ]));
      }
      code.textContent = 'text.slice(' + start + ', ' + end + ')';
      out.textContent = 'Result: "' + (start < end ? s.slice(start, end) : '') + '"';
    }
    [input, a, b].forEach(function (n) { n.addEventListener('input', draw); });
    host.appendChild(el('p', { class: 'w-note', text: 'Type some text, then move the two sliders. slice(start, end) keeps the letters from start up to (but NOT including) end.' }));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Text:' }), input]));
    host.appendChild(cells);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'start' }), a]));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'end' }), b]));
    host.appendChild(code); host.appendChild(out);
    draw();
  });

  /* ---- function machine ---- */
  reg('function-machine', function (host) {
    var fns = {
      double: { code: 'function double(n) { return n * 2; }', f: function (n) { return n * 2; } },
      square: { code: 'function square(n) { return n * n; }', f: function (n) { return n * n; } },
      addFive: { code: 'function addFive(n) { return n + 5; }', f: function (n) { return n + 5; } }
    };
    var current = 'double';
    var slider = el('input', { type: 'range', class: 'w-range', min: '-5', max: '12', value: '3', 'aria-label': 'input' });
    var code = el('pre', { class: 'w-code' });
    var picture = el('div', { class: 'w-row center', style: 'gap:14px;font:700 22px var(--mono)' });
    var btns = el('div', { class: 'w-row' });
    Object.keys(fns).forEach(function (k) {
      var bt = el('button', { class: 'pill-btn', type: 'button', text: k, onclick: function () { current = k; draw(); } });
      bt._k = k; btns.appendChild(bt);
    });
    function draw() {
      var n = +slider.value, r = fns[current].f(n);
      Array.prototype.forEach.call(btns.children, function (bt) { bt.classList.toggle('active', bt._k === current); });
      code.textContent = fns[current].code + '\n\n' + current + '(' + n + ')   // ' + r;
      picture.innerHTML = '<span style="background:#fff4dc;padding:10px 16px;border-radius:10px;border:3px solid #c98a00">' + n + '</span>' +
        '<span>→</span><span style="background:var(--accent-soft);padding:10px 16px;border-radius:10px;border:3px solid var(--accent)">' + current + '</span>' +
        '<span>→</span><span style="background:var(--ok-soft);padding:10px 16px;border-radius:10px;border:3px solid var(--ok)">' + r + '</span>';
    }
    slider.addEventListener('input', draw);
    host.appendChild(el('p', { class: 'w-note', text: 'A function is a machine: something goes in, something comes out. Pick a machine and slide the input.' }));
    host.appendChild(btns);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'input' }), slider]));
    host.appendChild(picture); host.appendChild(code);
    draw();
  });

  /* ---- loop stepper ---- */
  reg('loop-stepper', function (host) {
    var limit = el('input', { type: 'range', class: 'w-range', min: '1', max: '6', value: '3', 'aria-label': 'how many times' });
    var code = el('pre', { class: 'w-code' });
    var vars = el('div', { class: 'w-row', style: 'font:700 18px var(--mono)' });
    var logBox = el('div', { class: 'panel log', style: 'min-height:60px' });
    var msg = el('div', { class: 'w-msg' });
    var state;
    function reset() {
      state = { phase: 'init', i: null, out: [] };
      draw();
    }
    function lines() {
      var n = +limit.value;
      return ['for (let i = 0; i < ' + n + '; i++) {', '  console.log("Hello " + i);', '}', 'console.log("Done");'];
    }
    function draw() {
      var n = +limit.value, L = lines(), on = -1, note = '';
      switch (state.phase) {
        case 'init': on = 0; note = 'Press Next step. First, i is set to 0.'; break;
        case 'check': on = 0; note = 'Check: is ' + state.i + ' < ' + n + '? ' + (state.i < n ? 'Yes, run the body.' : 'No, leave the loop.'); break;
        case 'body': on = 1; note = 'Run the body with i = ' + state.i + '.'; break;
        case 'inc': on = 0; note = 'Add 1 to i (i++).'; break;
        case 'after': on = 3; note = 'The loop is finished. The code after it runs.'; break;
        case 'end': on = -1; note = 'Finished! Change the slider or press Start again.'; break;
      }
      code.innerHTML = L.map(function (t, k) { return '<span class="line' + (k === on ? ' on' : '') + '">' + esc(t) + '</span>'; }).join('');
      vars.innerHTML = '<span>i = ' + (state.i === null ? '?' : state.i) + '</span>';
      logBox.innerHTML = '<h4>Console</h4>' + state.out.map(function (o) { return '<span class="item">' + esc(o) + '</span>'; }).join('');
      msg.textContent = note;
    }
    function next() {
      var n = +limit.value;
      if (state.phase === 'init') { state.i = 0; state.phase = 'check'; }
      else if (state.phase === 'check') { state.phase = state.i < n ? 'body' : 'after'; }
      else if (state.phase === 'body') { state.out.push('Hello ' + state.i); state.phase = 'inc'; }
      else if (state.phase === 'inc') { state.i++; state.phase = 'check'; }
      else if (state.phase === 'after') { state.out.push('Done'); state.phase = 'end'; }
      draw();
    }
    limit.addEventListener('input', reset);
    host.appendChild(el('p', { class: 'w-note', text: 'Walk through a loop one tiny step at a time. Use the slider to choose how many times it repeats.' }));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'repeat' }), limit]));
    host.appendChild(code);
    host.appendChild(vars);
    host.appendChild(el('div', { class: 'w-row' }, [
      el('button', { class: 'btn small primary', type: 'button', text: 'Next step ▶', onclick: next }), resetBtn(reset)
    ]));
    host.appendChild(msg); host.appendChild(logBox);
    reset();
  });

  /* ---- array lab ---- */
  reg('array-lab', function (host) {
    var arr = ['🍎', '🍌', '🍇'];
    var next = ['🍓', '🍋', '🍑', '🥝', '🍒', '🍍'], ni = 0;
    var cells = el('div', { class: 'cells' });
    var code = el('pre', { class: 'w-code' });
    var msg = el('div', { class: 'w-msg ok' });
    function draw(mark, text, ret) {
      cells.innerHTML = '';
      if (!arr.length) cells.appendChild(el('div', { class: 'w-note', text: '(empty array: [])' }));
      arr.forEach(function (v, i) {
        cells.appendChild(el('div', { class: 'cell' + (mark && mark.i === i ? ' ' + mark.kind : '') }, [
          el('div', { class: 'v', text: v }), el('div', { class: 'i', text: String(i) })
        ]));
      });
      code.textContent = text || 'const fruits = [' + arr.map(function (x) { return '"' + x + '"'; }).join(', ') + '];';
      msg.textContent = ret || ('length: ' + arr.length);
    }
    function nextItem() { var x = next[ni % next.length]; ni++; return x; }
    var ops = [
      ['push(item)', 'adds to the END', function () { var x = nextItem(); arr.push(x); draw({ i: arr.length - 1, kind: 'new' }, 'fruits.push("' + x + '")', 'new length: ' + arr.length); }],
      ['pop()', 'removes from the END', function () { var x = arr.pop(); draw(null, 'fruits.pop()', 'returned: ' + (x === undefined ? 'undefined' : x)); }],
      ['unshift(item)', 'adds to the FRONT', function () { var x = nextItem(); arr.unshift(x); draw({ i: 0, kind: 'new' }, 'fruits.unshift("' + x + '")', 'new length: ' + arr.length); }],
      ['shift()', 'removes from the FRONT', function () { var x = arr.shift(); draw(null, 'fruits.shift()', 'returned: ' + (x === undefined ? 'undefined' : x)); }]
    ];
    host.appendChild(el('p', { class: 'w-note', text: 'An array is a numbered row of boxes. The numbers start at 0. Press the buttons to change it.' }));
    host.appendChild(cells);
    host.appendChild(el('div', { class: 'w-row' }, ops.map(function (o) {
      return el('button', { class: 'btn small', type: 'button', title: o[1], text: o[0], onclick: o[2] });
    }).concat([resetBtn(function () { arr = ['🍎', '🍌', '🍇']; draw(); })])));
    host.appendChild(code); host.appendChild(msg);
    draw();
  });

  /* ---- map / filter / reduce pipeline ---- */
  reg('pipeline', function (host) {
    var input = [1, 2, 3, 4, 5, 6];
    var recipes = {
      map: { name: 'map', rules: {
        'n * 2': function (n) { return n * 2; },
        'n + 10': function (n) { return n + 10; },
        'n * n': function (n) { return n * n; } } },
      filter: { name: 'filter', rules: {
        'n % 2 === 0': function (n) { return n % 2 === 0; },
        'n > 3': function (n) { return n > 3; },
        'n !== 4': function (n) { return n !== 4; } } },
      reduce: { name: 'reduce', rules: {
        'sum + n': function (s, n) { return s + n; },
        'sum * n': function (s, n) { return s * n; },
        'Math.max(sum, n)': function (s, n) { return Math.max(s, n); } } }
    };
    var method = 'map', rule = 'n * 2';
    var tabs = el('div', { class: 'w-row' }), rules = el('div', { class: 'w-row' });
    var before = el('div', { class: 'cells' }), after = el('div', { class: 'cells' });
    var code = el('pre', { class: 'w-code' });
    function cell(v, cls) { return el('div', { class: 'cell ' + (cls || '') }, [el('div', { class: 'v', text: String(v) })]); }
    function draw() {
      tabs.innerHTML = ''; rules.innerHTML = '';
      Object.keys(recipes).forEach(function (m) {
        tabs.appendChild(el('button', { class: 'pill-btn' + (m === method ? ' active' : ''), type: 'button', text: m, onclick: function () { method = m; rule = Object.keys(recipes[m].rules)[0]; draw(); } }));
      });
      Object.keys(recipes[method].rules).forEach(function (r) {
        rules.appendChild(el('button', { class: 'pill-btn' + (r === rule ? ' active' : ''), type: 'button', text: r, onclick: function () { rule = r; draw(); } }));
      });
      var f = recipes[method].rules[rule];
      before.innerHTML = ''; after.innerHTML = '';
      var line;
      if (method === 'map') {
        input.forEach(function (n) { before.appendChild(cell(n)); after.appendChild(cell(f(n), 'new')); });
        line = 'numbers.map(n => ' + rule + ')';
      } else if (method === 'filter') {
        input.forEach(function (n) { before.appendChild(cell(n, f(n) ? 'hit' : 'dim')); if (f(n)) after.appendChild(cell(n, 'new')); });
        line = 'numbers.filter(n => ' + rule + ')';
      } else {
        var start = rule.indexOf('*') > -1 ? 1 : 0;
        var total = input.reduce(f, start);
        input.forEach(function (n) { before.appendChild(cell(n)); });
        after.appendChild(cell(total, 'new'));
        line = 'numbers.reduce((sum, n) => ' + rule + ', ' + start + ')';
      }
      code.textContent = 'const numbers = [1, 2, 3, 4, 5, 6];\n' + line;
    }
    host.appendChild(el('p', { class: 'w-note', text: 'Pick a method, then pick a rule. See the list go in and the new result come out. The original list never changes.' }));
    host.appendChild(tabs); host.appendChild(rules);
    host.appendChild(el('div', { class: 'w-label', text: 'before' })); host.appendChild(before);
    host.appendChild(el('div', { class: 'w-label', text: 'after' })); host.appendChild(after);
    host.appendChild(code);
    draw();
  });

  /* ---- sort() surprise ---- */
  reg('sort-compare', function (host) {
    var data = [10, 9, 1, 100, 25];
    var mode = 'default';
    var cells = el('div', { class: 'cells' }), code = el('pre', { class: 'w-code' }), msg = el('div', { class: 'w-msg' });
    var modes = el('div', { class: 'w-row' });
    function draw() {
      var copy = data.slice();
      var line;
      if (mode === 'default') { copy.sort(); line = 'numbers.sort()'; msg.className = 'w-msg bad'; msg.textContent = 'Oops! Without help, sort() compares them as TEXT, so "10" comes before "9".'; }
      else if (mode === 'asc') { copy.sort(function (a, b) { return a - b; }); line = 'numbers.sort((a, b) => a - b)'; msg.className = 'w-msg ok'; msg.textContent = 'Correct. a - b puts the smaller number first.'; }
      else { copy.sort(function (a, b) { return b - a; }); line = 'numbers.sort((a, b) => b - a)'; msg.className = 'w-msg ok'; msg.textContent = 'b - a flips it: biggest first.'; }
      modes.innerHTML = '';
      [['default', 'sort()'], ['asc', 'smallest first'], ['desc', 'biggest first']].forEach(function (m) {
        modes.appendChild(el('button', { class: 'pill-btn' + (mode === m[0] ? ' active' : ''), type: 'button', text: m[1], onclick: function () { mode = m[0]; draw(); } }));
      });
      cells.innerHTML = '';
      copy.forEach(function (n) { cells.appendChild(el('div', { class: 'cell' }, [el('div', { class: 'v', text: String(n) })])); });
      code.textContent = 'const numbers = [10, 9, 1, 100, 25];\n' + line;
    }
    host.appendChild(el('p', { class: 'w-note', text: 'Try the three ways to sort the same list.' }));
    host.appendChild(modes); host.appendChild(cells); host.appendChild(code); host.appendChild(msg);
    draw();
  });

})();
