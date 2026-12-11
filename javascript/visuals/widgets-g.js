/* Interactive widgets, part G: new lessons in chapters 3 to 7 */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- 3.7 text: graphemes, code points, UTF-16 units and UTF-8 bytes ---- */
  reg('code-units', function (host) {
    var input = el('input', { class: 'w-input', value: 'héllo😀🇯🇵', 'aria-label': 'text' });
    var out = el('div');
    var row = el('div', { class: 'w-row' });
    ['abc', 'é vs é', '😀', '👨‍👩‍👧', '🇯🇵', 'naïve café', '日本語'].forEach(function (s) { row.appendChild(btn(s, function () { input.value = s; draw(); })); });
    function cellRow(label, items, color) {
      var r = el('div', { class: 'w-row', style: 'gap:3px;align-items:stretch' }, [el('span', { class: 'w-label', style: 'min-width:150px', text: label + ' (' + items.length + ')' })]);
      items.forEach(function (it) { r.appendChild(el('span', { class: 'w-cell', text: it, style: 'padding:0 6px;font-size:13px;min-width:28px;background:' + color })); });
      return r;
    }
    function draw() {
      var s = input.value;
      var graphemes = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s), function (x) { return x.segment; }) : Array.from(s);
      var points = Array.from(s).map(function (c) { return 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); });
      var units = []; for (var i = 0; i < s.length; i++) units.push(s.charCodeAt(i).toString(16).padStart(4, '0'));
      var bytes = Array.from(new TextEncoder().encode(s), function (b) { return b.toString(16).padStart(2, '0'); });
      out.innerHTML = '';
      out.appendChild(cellRow('What you see', graphemes, '#e4f6ee'));
      out.appendChild(cellRow('Code points', points, '#e9e7ff'));
      out.appendChild(cellRow('UTF-16 units (.length)', units, '#fdf1dc'));
      out.appendChild(cellRow('UTF-8 bytes', bytes, '#f1f2f7'));
    }
    input.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Text:' }), input]));
    host.appendChild(row);
    host.appendChild(out);
    draw();
  });

  /* ---- 4.7 engine: tokens and the AST of an expression ---- */
  reg('ast-explorer', function (host) {
    var input = el('input', { class: 'w-input', value: 'total = price * 2 + tax', style: 'min-width:280px', 'aria-label': 'expression' });
    var toks = el('div', { class: 'w-row', style: 'gap:4px' });
    var tree = el('div', { class: 'w-out', style: 'white-space:pre' });
    var row = el('div', { class: 'w-row' });
    ['total = price * 2 + tax', '(a + b) * c', '1 + 2 * 3 - 4', 'x = y = 3'].forEach(function (s) { row.appendChild(btn(s, function () { input.value = s; draw(); })); });
    function draw() {
      var tokens = input.value.match(/\d+(\.\d+)?|[A-Za-z_]\w*|[-+*\/()=]/g) || [];
      toks.innerHTML = '';
      tokens.forEach(function (t) {
        var kind = /^\d/.test(t) ? 'number' : /^\w/.test(t) ? 'name' : 'symbol';
        toks.appendChild(el('span', { class: 'w-cell', style: 'padding:0 8px;height:auto;flex-direction:column;display:flex;font-size:14px', html: esc(t) + '<span class="idx">' + kind + '</span>' }));
      });
      var pos = 0;
      function primary() {
        var t = tokens[pos++];
        if (t === '(') { var e = assign(); if (tokens[pos] !== ')') throw new Error('missing )'); pos++; return e; }
        if (t == null) throw new Error('unexpected end');
        if (/^\d/.test(t)) return { type: 'NumericLiteral', value: Number(t) };
        if (/^\w/.test(t)) return { type: 'Identifier', name: t };
        throw new Error('unexpected ' + t);
      }
      function binary(next, ops) { return function () { var l = next(); while (ops.indexOf(tokens[pos]) !== -1) { var op = tokens[pos++]; l = { type: 'BinaryExpression', operator: op, left: l, right: next() }; } return l; }; }
      var mul = binary(primary, ['*', '/']);
      var add = binary(mul, ['+', '-']);
      function assign() { var l = add(); if (tokens[pos] === '=') { pos++; return { type: 'AssignmentExpression', left: l, right: assign() }; } return l; }
      function draw2(n, pre, last) {
        var lab = n.type + (n.operator ? ' (' + n.operator + ')' : '') + (n.name ? ': ' + n.name : '') + (n.value != null ? ': ' + n.value : '');
        var line = pre + (pre ? (last ? '└─ ' : '├─ ') : '') + lab + '\n';
        var kids = [n.left, n.right].filter(Boolean);
        kids.forEach(function (k, i) { line += draw2(k, pre + (pre ? (last ? '   ' : '│  ') : ' '), i === kids.length - 1); });
        return line;
      }
      try {
        var ast = assign();
        if (pos < tokens.length) throw new Error('unexpected ' + tokens[pos]);
        tree.textContent = draw2(ast, '', true);
      } catch (e) { tree.textContent = 'SyntaxError: ' + e.message + '\n(This is exactly how a parser reports errors.)'; }
    }
    input.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Code:' }), input]));
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-label', text: '1. Tokens' }));
    host.appendChild(toks);
    host.appendChild(el('div', { class: 'w-label', text: '2. Abstract syntax tree' }));
    host.appendChild(tree);
    draw();
  });

  /* ---- 6.5 debounce vs throttle on the same burst of events ---- */
  reg('debounce-timeline', function (host) {
    var W = 600, MS = 3000, wait = 400;
    var events = [];
    var lanes = el('div', { style: 'position:relative;height:150px;border:1px solid #e6e9f8;border-radius:10px;background:#fff;margin:8px 0;overflow:hidden;touch-action:none;cursor:pointer' });
    var slider = el('input', { type: 'range', class: 'w-range', min: '100', max: '800', step: '50', value: String(wait), 'aria-label': 'wait in ms' });
    var lab = el('b', { text: wait + ' ms' });
    var info = el('div', { class: 'w-note' });
    function x(t) { return t / MS * 100 + '%'; }
    function draw() {
      lanes.innerHTML = '';
      [['events', 8], ['debounce', 58], ['throttle', 108]].forEach(function (L) { lanes.appendChild(el('div', { text: L[0], style: 'position:absolute;left:6px;top:' + (L[1] - 2) + 'px;font:700 12px var(--mono);color:#7d86ad' })); });
      events.forEach(function (t) { lanes.appendChild(el('div', { style: 'position:absolute;top:28px;width:3px;height:18px;background:#9aa3c7;left:' + x(t) })); });
      // debounce: fire at t+wait when no event in (t, t+wait)
      var deb = events.filter(function (t, i) { return !(events[i + 1] != null && events[i + 1] - t < wait); }).map(function (t) { return t + wait; });
      // throttle (leading): fire when t - last >= wait
      var thr = [], last = -Infinity;
      events.forEach(function (t) { if (t - last >= wait) { thr.push(t); last = t; } });
      deb.forEach(function (t) { if (t <= MS) lanes.appendChild(el('div', { style: 'position:absolute;top:76px;width:12px;height:12px;border-radius:50%;background:#0f7b55;transform:translateX(-6px);left:' + x(t) })); });
      thr.forEach(function (t) { lanes.appendChild(el('div', { style: 'position:absolute;top:126px;width:12px;height:12px;border-radius:50%;background:#4f46e5;transform:translateX(-6px);left:' + x(t) })); });
      info.textContent = events.length + ' events → debounce runs ' + deb.length + ' time' + (deb.length === 1 ? '' : 's') + ' (after a ' + wait + ' ms pause), throttle runs ' + thr.length + ' time' + (thr.length === 1 ? '' : 's') + ' (at most once per ' + wait + ' ms).';
    }
    lanes.addEventListener('pointerdown', function (e) {
      var r = lanes.getBoundingClientRect();
      events.push(Math.round((e.clientX - r.left) / r.width * MS));
      events.sort(function (a, b) { return a - b; });
      draw();
    });
    slider.addEventListener('input', function () { wait = +slider.value; lab.textContent = wait + ' ms'; draw(); });
    host.appendChild(el('p', { class: 'w-note', text: 'Click (or tap) on the timeline to add events, like key presses. The timeline is 3 seconds wide.' }));
    host.appendChild(el('div', { class: 'w-row' }, [
      btn('typing burst', function () { events = [100, 220, 330, 420, 560, 1500, 1600, 1720, 2600]; draw(); }, true),
      btn('steady scrolling', function () { events = []; for (var t = 50; t < MS; t += 120) events.push(t); draw(); }),
      resetBtn(function () { events = []; draw(); }, 'Clear'),
      el('span', { class: 'w-label', text: 'wait:' }), slider, lab]));
    host.appendChild(lanes);
    host.appendChild(info);
    events = [100, 220, 330, 420, 560, 1500, 1600, 1720, 2600];
    draw();
  });

  /* ---- 6.6 streams: chunks arrive, lines come out ---- */
  reg('stream-chunks', function (host) {
    var chunks = ['INFO sta', 'rted\nWARN lo', 'w disk\nERR', 'OR boom\nINFO ok'];
    var i = 0, buffer = '', lines = [];
    var inBox = el('div', { class: 'w-out', style: 'min-height:60px' });
    var bufBox = el('div', { class: 'w-out', style: 'min-height:30px' });
    var outBox = el('div', { class: 'w-out', style: 'min-height:90px' });
    var next = btn('Next chunk arrives →', null, true);
    function show(note) {
      inBox.textContent = chunks.map(function (c, k) { return (k < i ? '✓ ' : k === i ? '→ ' : '  ') + JSON.stringify(c); }).join('\n');
      bufBox.textContent = 'buffer = ' + JSON.stringify(buffer) + (note ? '   ' + note : '');
      outBox.textContent = lines.length ? lines.map(function (l) { return 'yield ' + JSON.stringify(l); }).join('\n') : '(no complete lines yet)';
    }
    next.addEventListener('click', function () {
      if (i < chunks.length) {
        buffer += chunks[i++];
        var parts = buffer.split('\n');
        buffer = parts.pop();
        lines = lines.concat(parts);
        show(parts.length ? '(' + parts.length + ' complete line' + (parts.length > 1 ? 's' : '') + ' found; the rest waits)' : '(no newline yet: keep waiting)');
      } else if (buffer) {
        lines.push(buffer); buffer = '';
        show('(stream ended: flush the last partial line)');
        next.disabled = true;
      }
    });
    host.appendChild(el('div', { class: 'w-row' }, [next, resetBtn(function () { i = 0; buffer = ''; lines = []; next.disabled = false; show(); })]));
    host.appendChild(el('div', { class: 'w-label', text: 'Chunks from the network' }));
    host.appendChild(inBox);
    host.appendChild(el('div', { class: 'w-label', text: 'Carry-over buffer' }));
    host.appendChild(bufBox);
    host.appendChild(el('div', { class: 'w-label', text: 'Lines the async generator yields' }));
    host.appendChild(outBox);
    show();
  });

  /* ---- 7.7 binary: flip bits and see the number ---- */
  reg('bit-flipper', function (host) {
    var bits = [0, 0, 1, 0, 1, 0, 1, 0];
    var row = el('div', { class: 'w-row', style: 'gap:4px' });
    var out = el('div', { class: 'w-out' });
    var mask = [0, 0, 0, 0, 1, 1, 1, 1];
    var cells = bits.map(function (b, i) {
      var c = el('button', { type: 'button', class: 'w-cell', style: 'flex-direction:column;display:flex;height:auto;padding:6px 10px;cursor:pointer;font-size:18px', 'aria-label': 'bit ' + (7 - i) });
      c.addEventListener('click', function () { bits[i] ^= 1; draw(); });
      row.appendChild(c);
      return c;
    });
    function val(arr) { return arr.reduce(function (n, b) { return n * 2 + b; }, 0); }
    function bin(n) { return (n >>> 0).toString(2).padStart(8, '0').slice(-8); }
    function draw() {
      cells.forEach(function (c, i) { c.className = 'w-cell' + (bits[i] ? ' on' : ''); c.innerHTML = bits[i] + '<span class="idx">' + Math.pow(2, 7 - i) + '</span>'; });
      var n = val(bits), m = val(mask);
      out.textContent =
        'n          = ' + bin(n) + '  = ' + n + '   (hex 0x' + n.toString(16).padStart(2, '0') + ')\n' +
        'mask       = ' + bin(m) + '  = ' + m + '\n' +
        'n & mask   = ' + bin(n & m) + '  = ' + (n & m) + '   keeps only the bits in the mask\n' +
        'n | mask   = ' + bin(n | m) + '  = ' + (n | m) + '   turns the mask bits on\n' +
        'n ^ mask   = ' + bin(n ^ m) + '  = ' + (n ^ m) + '   flips the mask bits\n' +
        'n << 1     = ' + bin(n << 1) + '  = ' + ((n << 1) & 255) + '   (within one byte) doubles\n' +
        'n >> 1     = ' + bin(n >> 1) + '  = ' + (n >> 1) + '   halves (rounding down)';
    }
    host.appendChild(el('p', { class: 'w-note', text: 'Click the bits to flip them. Each bit is worth the number underneath. The mask is 00001111.' }));
    host.appendChild(row);
    host.appendChild(out);
    draw();
  });

  /* ---- pictures ---- */
  var B = D.box, A = D.arrow, T = D.text, S = D.svg;
  dg('compose-vs-inherit', function () {
    return S(640, 270,
      T(150, 24, 'Inheritance: is-a', 't') +
      B(70, 40, 160, 50, 'Animal', 'soft', 'eat()') + A(150, 92, 90, 140) + A(150, 92, 220, 140) +
      B(20, 145, 140, 50, 'Dog', 'gray', 'bark()') + B(170, 145, 140, 50, 'Cat', 'gray', 'meow()') +
      T(160, 230, 'A RobotDog fits nowhere', 's') +
      T(480, 24, 'Composition: has-a', 't') +
      B(400, 40, 160, 60, 'RobotDog', 'green', '{ ...barks, ...charges }') + A(450, 102, 410, 150) + A(510, 102, 560, 150) +
      B(340, 155, 140, 50, 'canBark', 'yellow') + B(500, 155, 130, 50, 'canCharge', 'yellow') +
      T(480, 230, 'pick exactly the abilities you need', 's'));
  });
  dg('solid', function () {
    var rows = [['S', 'Single responsibility', 'one reason to change'], ['O', 'Open / closed', 'extend by adding, not editing'], ['L', 'Liskov substitution', 'children work wherever parents do'], ['I', 'Interface segregation', 'small, focused interfaces'], ['D', 'Dependency inversion', 'depend on behavior, inject parts']];
    return S(640, 300, rows.map(function (r, i) {
      return B(20, 10 + i * 57, 60, 48, r[0], i % 2 ? 'soft' : 'yellow') + B(90, 10 + i * 57, 240, 48, r[1], 'gray') + T(480, 40 + i * 57, r[2], 's');
    }).join(''));
  });
})();
