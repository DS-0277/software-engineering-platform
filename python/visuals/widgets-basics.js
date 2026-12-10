/* Python course, Chapter 1 widgets: names, types, numbers, slicing, formatting, truthiness, loops */
(function () {
  'use strict';

  /* generic "drag each chip into the right box" game (shared by later chapters) */
  window.pySorter = function sorter(host, cfg) {
    var pool = el('div', { class: 'pool' });
    var zonesBox = el('div', { class: 'zones' });
    var msg = el('div', { class: 'w-msg' });
    var right = 0, tries = 0, total = cfg.items.length;
    var zones = [];
    cfg.buckets.forEach(function (b) {
      var body = el('div', { class: 'zone-body' });
      var z = el('div', { class: 'zone' }, [el('div', { class: 'zone-title', html: b.title }), body]);
      z._body = body; z._id = b.id;
      zones.push(z); zonesBox.appendChild(z);
    });
    var chips = cfg.items.slice().sort(function () { return Math.random() - 0.5; }).map(function (it) {
      var c = el('span', { text: it.label });
      c._item = it;
      pool.appendChild(c);
      return c;
    });
    host.appendChild(el('p', { class: 'w-note', text: cfg.help || 'Drag each item into the right box (or click an item, then click a box).' }));
    host.appendChild(pool);
    host.appendChild(zonesBox);
    host.appendChild(msg);
    makeDnd(chips, zones, function (chip, zone) {
      if (chip.classList.contains('locked')) return;
      tries++;
      if (chip._item.bucket === zone._id) {
        right++;
        chip.classList.add('locked');
        zone._body.appendChild(chip);
        msg.className = 'w-msg ok';
        msg.textContent = chip._item.ok || 'Yes!';
        if (right === total) {
          msg.textContent = 'All sorted! ' + total + ' items in ' + tries + ' tries.';
          host.appendChild(el('div', { class: 'w-row' }, [resetBtn(function () { host.innerHTML = ''; sorter(host, cfg); })]));
        }
      } else {
        chip.classList.remove('shake'); void chip.offsetWidth; chip.classList.add('shake');
        msg.className = 'w-msg bad';
        msg.textContent = chip._item.why || 'Not that box. Try another one.';
      }
    });
  };

  /* ---- 1.2 names are tags tied to objects ---- */
  reg('name-tags', function (host) {
    var steps = [
      { line: 1, note: '<code>a = [1, 2]</code> makes a new list object in memory, and ties the name <b>a</b> to it.',
        objs: [{ id: 'L1', text: '[1, 2]' }], tags: { a: 'L1' } },
      { line: 2, note: '<code>b = a</code> copies nothing. It ties a second name, <b>b</b>, to the <b>same</b> object.',
        objs: [{ id: 'L1', text: '[1, 2]' }], tags: { a: 'L1', b: 'L1' } },
      { line: 3, note: '<code>b.append(3)</code> changes the object itself. Both names see the change, because there is only one list.',
        objs: [{ id: 'L1', text: '[1, 2, 3]', changed: true }], tags: { a: 'L1', b: 'L1' } },
      { line: 4, note: '<code>a = [9]</code> makes a brand new list and moves the tag <b>a</b> to it. <b>b</b> still points at the old list.',
        objs: [{ id: 'L1', text: '[1, 2, 3]' }, { id: 'L2', text: '[9]', isNew: true }], tags: { a: 'L2', b: 'L1' } },
      { line: 5, note: '<code>b = "hi"</code> moves <b>b</b> too. Now nothing points at <code>[1, 2, 3]</code>, so Python frees that memory (garbage collection).',
        objs: [{ id: 'L1', text: '[1, 2, 3]', gone: true }, { id: 'L2', text: '[9]' }, { id: 'S', text: '"hi"', isNew: true }], tags: { a: 'L2', b: 'S' } }
    ];
    stepper(host, {
      code: ['a = [1, 2]', 'b = a', 'b.append(3)', 'a = [9]', 'b = "hi"'],
      steps: steps,
      render: function (box, st) {
        var W = 360, H = 60 + st.objs.length * 70;
        var objY = {};
        var svg = '';
        st.objs.forEach(function (o, i) {
          var y = 30 + i * 70;
          objY[o.id] = y + 22;
          var stroke = o.gone ? '#b7bccd' : o.changed || o.isNew ? '#0f7b55' : '#4f46e5';
          var fill = o.gone ? '#f4f5fa' : o.changed || o.isNew ? '#e4f6ee' : '#fff';
          svg += '<rect x="190" y="' + y + '" width="150" height="44" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"' + (o.gone ? ' stroke-dasharray="6 5"' : '') + '/>';
          svg += '<text x="265" y="' + (y + 28) + '" text-anchor="middle" font-family="monospace" font-weight="700" font-size="17" fill="' + (o.gone ? '#a0a6bb' : '#1d2233') + '">' + esc(o.text) + '</text>';
          if (o.gone) svg += '<text x="265" y="' + (y + 62) + '" text-anchor="middle" font-size="12" fill="#8d95b8">no names left: freed</text>';
        });
        var names = Object.keys(st.tags);
        names.forEach(function (n, i) {
          var y = 40 + i * 70;
          svg += '<rect x="20" y="' + (y - 18) + '" width="60" height="36" rx="18" fill="#eceafd" stroke="#4f46e5" stroke-width="2"/>';
          svg += '<text x="50" y="' + (y + 6) + '" text-anchor="middle" font-family="monospace" font-weight="800" font-size="18" fill="#3d35c4">' + n + '</text>';
          svg += '<line x1="82" y1="' + y + '" x2="184" y2="' + objY[st.tags[n]] + '" stroke="#4f46e5" stroke-width="3" marker-end="url(#nt-ah)"/>';
        });
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:420px">' +
          '<defs><marker id="nt-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#4f46e5"/></marker></defs>' +
          '<text x="50" y="14" text-anchor="middle" font-size="12" fill="#8d95b8">names</text><text x="265" y="14" text-anchor="middle" font-size="12" fill="#8d95b8">objects in memory</text>' + svg + '</svg>';
      }
    });
  });

  /* ---- 1.2 types sorter ---- */
  reg('py-types-sorter', function (host) {
    pySorter(host, {
      help: 'Every value has a type. Drag each value into the box for its type.',
      buckets: [
        { id: 'int', title: 'int<br><small>whole number</small>' },
        { id: 'float', title: 'float<br><small>decimal</small>' },
        { id: 'str', title: 'str<br><small>text</small>' },
        { id: 'bool', title: 'bool<br><small>True / False</small>' },
        { id: 'none', title: 'NoneType<br><small>None</small>' }
      ],
      items: [
        { label: '42', bucket: 'int' },
        { label: '-7', bucket: 'int' },
        { label: '3.14', bucket: 'float' },
        { label: '2.0', bucket: 'float', why: 'The decimal point makes it a float, even though it is a whole number.' },
        { label: '1e3', bucket: 'float', why: '1e3 is scientific notation for 1000.0, a float.' },
        { label: '"42"', bucket: 'str', why: 'Quotes make it text, even if it looks like a number.' },
        { label: "'True'", bucket: 'str', why: 'In quotes it is just text.' },
        { label: 'True', bucket: 'bool' },
        { label: 'False', bucket: 'bool' },
        { label: 'None', bucket: 'none' },
        { label: '7 // 2', bucket: 'int', why: '// on two ints gives an int: 3.' },
        { label: '8 / 2', bucket: 'float', why: '/ always gives a float: 4.0.' }
      ]
    });
  });

  /* ---- 1.3 sharing sweets: // and % ---- */
  reg('divmod-sweets', function (host) {
    var a = 17, b = 5;
    var sa = el('input', { type: 'range', min: '0', max: '40', value: String(a), class: 'w-range' });
    var sb = el('input', { type: 'range', min: '1', max: '8', value: String(b), class: 'w-range' });
    var la = el('b'), lb = el('b');
    var pic = el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;margin:10px 0' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'sweets = ' }), la, sa]));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'children = ' }), lb, sb]));
    host.appendChild(pic);
    host.appendChild(out);
    function dot(color) { return '<span style="display:inline-block;width:16px;height:16px;border-radius:50%;margin:2px;background:' + color + '"></span>'; }
    function draw() {
      a = +sa.value; b = +sb.value;
      la.textContent = a; lb.textContent = b;
      var each = Math.floor(a / b), left = a % b;
      var html = '';
      for (var c = 0; c < b; c++) {
        var dots = '';
        for (var k = 0; k < each; k++) dots += dot('#4f46e5');
        html += '<div style="border:2px solid #c9cdf0;border-radius:10px;padding:6px 8px;min-width:60px;text-align:center"><div style="font-size:12px;color:#8d95b8">child ' + (c + 1) + '</div>' + (dots || '<small>none</small>') + '</div>';
      }
      var lefts = '';
      for (var j = 0; j < left; j++) lefts += dot('#c98a00');
      html += '<div style="border:2px dashed #c98a00;border-radius:10px;padding:6px 8px;text-align:center"><div style="font-size:12px;color:#9a6200">left over</div>' + (lefts || '<small>0</small>') + '</div>';
      pic.innerHTML = html;
      out.textContent = a + ' / ' + b + '  = ' + (a / b).toFixed(4).replace(/0+$/, '').replace(/\.$/, '.0') + '\n' +
        a + ' // ' + b + ' = ' + each + '     (each child gets)\n' +
        a + ' % ' + b + '  = ' + left + '     (left over)\n' +
        'divmod(' + a + ', ' + b + ') = (' + each + ', ' + left + ')';
    }
    sa.addEventListener('input', draw);
    sb.addEventListener('input', draw);
    draw();
  });

  /* ---- 1.4 slice lab (Python slicing rules, done in JS) ---- */
  function pySlice(n, start, stop, step) {
    // returns the list of indexes text[start:stop:step] would pick (start/stop may be null)
    if (step === 0) return null;
    function adj(v, def, lo, hi) {
      if (v === null) return def;
      if (v < 0) v += n;
      return Math.max(lo, Math.min(hi, v));
    }
    var out = [], i;
    if (step > 0) {
      var s = adj(start, 0, 0, n), e = adj(stop, n, 0, n);
      for (i = s; i < e; i += step) out.push(i);
    } else {
      var s2 = adj(start, n - 1, -1, n - 1), e2 = adj(stop, -1, -1, n - 1);
      if (stop !== null && stop < -n) e2 = -1;
      for (i = s2; i > e2; i += step) out.push(i);
    }
    return out;
  }
  window.pySlice = pySlice;
  reg('slice-lab', function (host) {
    var text = el('input', { class: 'w-input', value: 'Python rocks', 'aria-label': 'text', style: 'width:200px' });
    function field(v, label) { return el('input', { class: 'w-input', value: v, style: 'width:70px;text-align:center', placeholder: '', 'aria-label': label }); }
    var fs = field('0', 'start'), fe = field('6', 'stop'), fp = field('', 'step');
    var cells = el('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin:12px 0' });
    var out = el('div', { class: 'w-out' });
    var presets = [['0', '6', ''], ['7', '', ''], ['-5', '', ''], ['', '', '2'], ['', '', '-1'], ['2', '-2', '']];
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'text =' }), text]));
    host.appendChild(el('div', { class: 'w-row', style: 'font:600 18px var(--mono)' }, ['text[', fs, ':', fe, ':', fp, ']']));
    var pr = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Try:' })]);
    presets.forEach(function (p) {
      pr.appendChild(el('button', { class: 'btn small', type: 'button', text: '[' + p[0] + ':' + p[1] + (p[2] ? ':' + p[2] : '') + ']',
        onclick: function () { fs.value = p[0]; fe.value = p[1]; fp.value = p[2]; draw(); } }));
    });
    host.appendChild(pr);
    host.appendChild(cells);
    host.appendChild(out);
    function num(inp) { var v = inp.value.trim(); return v === '' ? null : (/^-?\d+$/.test(v) ? parseInt(v, 10) : NaN); }
    function draw() {
      var t = text.value, n = t.length;
      var s = num(fs), e = num(fe), p = num(fp);
      var step = p === null ? 1 : p;
      if ([s, e, p].some(function (x) { return x !== null && isNaN(x); })) { out.className = 'w-out err'; out.textContent = 'Use whole numbers (or leave a box empty).'; return; }
      var idx = pySlice(n, s, e, step);
      cells.innerHTML = '';
      for (var i = 0; i < n; i++) {
        var on = idx && idx.indexOf(i) !== -1;
        cells.appendChild(el('div', { class: 'w-cell' + (on ? ' on' : ''), style: 'flex-direction:column;height:56px' }, [
          el('span', { text: t[i] === ' ' ? '␣' : t[i] }), el('span', { class: 'idx', text: i + ' / ' + (i - n) })
        ]));
      }
      if (!idx) { out.className = 'w-out err'; out.textContent = 'ValueError: slice step cannot be zero'; return; }
      out.className = 'w-out';
      var expr = 'text[' + (s === null ? '' : s) + ':' + (e === null ? '' : e) + (p === null ? '' : ':' + p) + ']';
      out.textContent = expr + '  →  ' + JSON.stringify(idx.map(function (i) { return t[i]; }).join('')) + '\npicked indexes: ' + (idx.join(', ') || '(none)');
    }
    [text, fs, fe, fp].forEach(function (i) { i.addEventListener('input', draw); });
    draw();
  });

  /* ---- 1.5 format spec lab (runs real Python) ---- */
  reg('format-lab', function (host) {
    var val = el('input', { class: 'w-input', value: '1234.5678', style: 'width:150px', 'aria-label': 'value' });
    var spec = el('input', { class: 'w-input', value: ',.2f', style: 'width:110px', 'aria-label': 'format spec' });
    var out = el('div', { class: 'w-out', text: 'Press Format (or change a box).' });
    var code = el('div', { class: 'w-note' });
    var btn = el('button', { class: 'btn small primary', type: 'button', text: 'Format' });
    host.appendChild(el('p', { class: 'w-note', html: 'This runs <b>real Python</b>. The value box is Python code: a number like <code>42</code>, a string like <code>"hi"</code>, or an expression like <code>2 ** 0.5</code>.' }));
    host.appendChild(el('div', { class: 'w-row', style: 'font:600 18px var(--mono)' }, ['f"{', val, ':', spec, '}"', btn]));
    var pr = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Try:' })]);
    [['1234.5678', ',.2f'], ['0.4567', '.1%'], ['42', '08d'], ['"hi"', '*^10'], ['255', '#x'], ['255', '08b'], ['3.14159', '10.3f'], ['1e9', ',.0f'], ['-5', '+d']].forEach(function (p) {
      pr.appendChild(el('button', { class: 'btn small', type: 'button', text: p[0] + ' : ' + p[1], onclick: function () { val.value = p[0]; spec.value = p[1]; go(); } }));
    });
    host.appendChild(pr);
    host.appendChild(out);
    host.appendChild(code);
    var t = null;
    function go() {
      var src = 'value = ' + val.value + '\nprint(repr(f"{value:' + spec.value.replace(/[{}"\n]/g, '') + '}"))';
      out.className = 'w-out';
      out.textContent = 'Running Python…';
      pyRun(src).then(function (res) {
        out.className = 'w-out' + (res.error ? ' err' : '');
        out.textContent = res.error ? res.error.split('\n')[0] : pyText(res);
      });
    }
    btn.addEventListener('click', go);
    [val, spec].forEach(function (i) { i.addEventListener('input', function () { clearTimeout(t); t = setTimeout(go, 500); }); });
  });

  /* ---- 1.6 truthy / falsy ---- */
  reg('py-truthy-sorter', function (host) {
    pySorter(host, {
      help: 'In an if, every value counts as truthy or falsy. Falsy means "empty or zero". Sort these:',
      buckets: [
        { id: 't', title: 'Truthy<br><small>if runs</small>' },
        { id: 'f', title: 'Falsy<br><small>if is skipped</small>' }
      ],
      items: [
        { label: '0', bucket: 'f' },
        { label: '0.0', bucket: 'f' },
        { label: '""', bucket: 'f', why: 'An empty string is falsy.' },
        { label: '[]', bucket: 'f', why: 'An empty list is falsy.' },
        { label: '{}', bucket: 'f', why: 'An empty dict is falsy.' },
        { label: 'None', bucket: 'f' },
        { label: 'False', bucket: 'f' },
        { label: '"0"', bucket: 't', why: '"0" is a string with one character in it, so it is not empty: truthy!' },
        { label: '" "', bucket: 't', why: 'A space is still a character. Not empty, so truthy.' },
        { label: '[0]', bucket: 't', why: 'A list holding one item (even 0) is not empty: truthy.' },
        { label: '-1', bucket: 't', why: 'Only zero is falsy. Negative numbers are truthy.' },
        { label: '"False"', bucket: 't', why: 'This is text, not the bool False. Non-empty text is truthy.' }
      ]
    });
  });

  /* ---- 1.7 range lab ---- */
  reg('range-lab', function (host) {
    function sl(min, max, v) { return el('input', { type: 'range', min: String(min), max: String(max), value: String(v), class: 'w-range' }); }
    var s1 = sl(-10, 20, 0), s2 = sl(-10, 20, 10), s3 = sl(-5, 5, 2);
    var l1 = el('b'), l2 = el('b'), l3 = el('b');
    var code = el('div', { style: 'font:700 20px var(--mono);margin:8px 0' });
    var chips = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;min-height:42px' });
    var note = el('div', { class: 'w-note' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'start' }), s1, l1]));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'stop ' }), s2, l2]));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'step ' }), s3, l3]));
    host.appendChild(code);
    host.appendChild(chips);
    host.appendChild(note);
    function draw() {
      var a = +s1.value, b = +s2.value, c = +s3.value;
      l1.textContent = a; l2.textContent = b; l3.textContent = c;
      code.textContent = 'range(' + a + ', ' + b + ', ' + c + ')';
      chips.innerHTML = '';
      if (c === 0) { note.textContent = 'ValueError: range() arg 3 must not be zero'; return; }
      var nums = [];
      for (var i = a; c > 0 ? i < b : i > b; i += c) { nums.push(i); if (nums.length > 60) break; }
      nums.forEach(function (n, k) {
        var chip = el('div', { class: 'w-cell', text: String(n), style: 'opacity:0;transition:opacity .3s ' + (k * 0.04) + 's' });
        chips.appendChild(chip);
        requestAnimationFrame(function () { chip.style.opacity = '1'; });
      });
      note.innerHTML = nums.length
        ? nums.length + ' number' + (nums.length > 1 ? 's' : '') + '. It stops <b>before</b> ' + b + ' and never includes it.'
        : 'Empty! With step ' + c + ', you can never get from ' + a + ' toward ' + b + '. (Use a negative step to count down.)';
    }
    [s1, s2, s3].forEach(function (s) { s.addEventListener('input', draw); });
    draw();
  });

  /* ---- 1.7 accumulator stepper ---- */
  reg('loop-stepper', function (host) {
    var code = ['total = 0', 'for n in [4, 7, 2]:', '    total += n', 'print(total)'];
    var steps = [
      { line: 1, vars: { total: 0 }, out: '', note: 'Start the total at 0, <b>before</b> the loop.' },
      { line: 2, vars: { total: 0, n: 4 }, out: '', note: 'First round: <code>n</code> is the first item, 4.' },
      { line: 3, vars: { total: 4, n: 4 }, out: '', note: '<code>total += n</code>: 0 + 4 = 4.' },
      { line: 2, vars: { total: 4, n: 7 }, out: '', note: 'Back to the top. Second round: <code>n</code> is 7.' },
      { line: 3, vars: { total: 11, n: 7 }, out: '', note: '4 + 7 = 11.' },
      { line: 2, vars: { total: 11, n: 2 }, out: '', note: 'Third round: <code>n</code> is 2.' },
      { line: 3, vars: { total: 13, n: 2 }, out: '', note: '11 + 2 = 13.' },
      { line: 2, vars: { total: 13, n: 2 }, out: '', note: 'No items left, so the loop ends. (n keeps its last value.)' },
      { line: 4, vars: { total: 13, n: 2 }, out: '13', note: 'The indented block is over, so Python carries on and prints 13.' }
    ];
    stepper(host, {
      code: code, steps: steps,
      render: function (box, st) {
        var rows = Object.keys(st.vars).map(function (k) {
          return el('div', { class: 'w-row' }, [el('span', { class: 'w-tagname', text: k }), el('span', { text: '→' }), el('span', { class: 'w-obj', text: String(st.vars[k]) })]);
        });
        rows.forEach(function (r) { box.appendChild(r); });
        box.appendChild(el('div', { class: 'w-out', text: 'Output: ' + (st.out || '') }));
      }
    });
  });
})();
