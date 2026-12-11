/* Interactive widgets, part J: chapter 10, forms, canvas, rendering, accessibility, security */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }
  function check(label, on, fn) {
    var box = el('input', { type: 'checkbox' });
    box.checked = on;
    box.addEventListener('change', function () { fn(box.checked); });
    return el('label', { class: 'w-chip', style: 'cursor:pointer' }, [box, document.createTextNode(' ' + label)]);
  }

  /* ---- 10.4 forms: toggle validation attributes and watch field.validity ---- */
  reg('validity-lab', function (host) {
    var attrs = { required: true, email: false, minlength: false, pattern: false };
    var field = el('input', { class: 'w-input', placeholder: 'type here', 'aria-label': 'test field', value: '' });
    var tag = el('pre', { class: 'w-code' });
    var table = el('div', { class: 'w-row', style: 'gap:6px' });
    var msg = el('div', { class: 'w-msg' });
    function apply() {
      field.required = attrs.required;
      field.type = attrs.email ? 'email' : 'text';
      if (attrs.minlength) field.minLength = 5; else field.removeAttribute('minlength');
      if (attrs.pattern) field.pattern = '[a-z@.]+'; else field.removeAttribute('pattern');
      draw();
    }
    function draw() {
      tag.textContent = '<input' + (attrs.email ? ' type="email"' : '') + (attrs.required ? ' required' : '') + (attrs.minlength ? ' minlength="5"' : '') + (attrs.pattern ? ' pattern="[a-z@.]+"' : '') + '>';
      var v = field.validity;
      table.innerHTML = '';
      ['valueMissing', 'typeMismatch', 'tooShort', 'patternMismatch', 'valid'].forEach(function (k) {
        var on = !!v[k], good = k === 'valid' ? on : !on;
        table.appendChild(el('span', { class: 'w-chip small', style: 'background:' + (good ? '#e4f6ee' : '#fde2df'), text: 'validity.' + k + ' = ' + on }));
      });
      var valid = field.checkValidity();
      msg.className = 'w-msg ' + (valid ? 'ok' : 'bad');
      msg.textContent = valid ? 'checkValidity() → true. The form would submit.' : 'checkValidity() → false. Browser message: "' + field.validationMessage + '"';
    }
    field.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [
      el('span', { class: 'w-label', text: 'Attributes:' }),
      check('required', true, function (x) { attrs.required = x; apply(); }),
      check('type="email"', false, function (x) { attrs.email = x; apply(); }),
      check('minlength="5"', false, function (x) { attrs.minlength = x; apply(); }),
      check('pattern', false, function (x) { attrs.pattern = x; apply(); })
    ]));
    host.appendChild(tag);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Value:' }), field]));
    host.appendChild(table);
    host.appendChild(msg);
    apply();
  });

  /* ---- 10.5 canvas: per-frame vs per-second movement at different frame rates ---- */
  reg('fps-compare', function (host) {
    var fps = 60, raf = 0, last = 0, acc = 0, a = 10, b = 10, sim = 0;
    var canvas = el('canvas', { width: '560', height: '130', style: 'width:100%;max-width:560px;background:#f6f7fc;border-radius:10px' });
    var ctx = canvas.getContext('2d');
    var label = el('span', { class: 'w-label' });
    var slider = el('input', { type: 'range', min: '0', max: '3', value: '1', 'aria-label': 'frame rate' });
    var rates = [30, 60, 120, 144];
    function reset() { a = 10; b = 10; sim = 0; }
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#c0352b'; ctx.beginPath(); ctx.arc(a, 38, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('x += 2 every frame', 10, 70);
      ctx.fillStyle = '#0f7b55'; ctx.beginPath(); ctx.arc(b, 100, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillText('x += 120 * dt', 10, 126);
      ctx.fillStyle = '#5b6280'; ctx.fillText('simulated time ' + sim.toFixed(1) + ' s', 420, 16);
    }
    function loop(now) {
      if (!canvas.isConnected) return;
      if (last) {
        acc += (now - last) / 1000;
        var dt = 1 / fps;
        while (acc >= dt) {
          acc -= dt; sim += dt;
          a += 2; b += 120 * dt;
          if (b > canvas.width - 14) reset();
        }
      }
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    }
    slider.addEventListener('input', function () { fps = rates[+slider.value]; label.textContent = fps + ' frames per second'; reset(); });
    label.textContent = '60 frames per second';
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Screen:' }), slider, label, resetBtn(reset)]));
    host.appendChild(canvas);
    host.appendChild(el('div', { class: 'w-note', text: 'At 60 fps both balls match. Change the frame rate: the red ball speeds up or slows down, the green one keeps the same speed because it moves by time.' }));
    raf = requestAnimationFrame(loop);
  });

  /* ---- 10.6 rendering: when do scripts download and run? ---- */
  reg('script-timeline', function (host) {
    var mode = 'plain';
    var modes = { plain: '<script src="app.js">', defer: '<script defer src="app.js">', async: '<script async src="app.js">' };
    var rows = el('div');
    var msg = el('div', { class: 'w-msg' });
    var bar = el('div', { class: 'w-row' });
    function seg(left, width, color, text) {
      return el('div', { style: 'position:absolute;top:3px;bottom:3px;border-radius:5px;font:12px var(--mono);color:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;left:' + left + '%;width:' + width + '%;background:' + color, text: text });
    }
    function lane(name, segs) {
      var track = el('div', { style: 'position:relative;height:30px;flex:1;background:#eef0f8;border-radius:6px' });
      segs.forEach(function (s) { track.appendChild(s); });
      return el('div', { class: 'w-row', style: 'gap:10px;margin:4px 0' }, [el('span', { class: 'w-label', style: 'min-width:110px', text: name }), track]);
    }
    function draw() {
      bar.querySelectorAll('button').forEach(function (b) { b.className = 'btn small' + (b.dataset.k === mode ? ' primary' : ''); });
      rows.innerHTML = '';
      var parse, dl, run, note;
      if (mode === 'plain') { parse = [seg(0, 20, '#8f87ff', 'parse'), seg(62, 38, '#8f87ff', 'parse rest')]; dl = [seg(20, 30, '#5aa9e6', 'download')]; run = [seg(50, 12, '#c98a00', 'run')]; note = 'Parsing STOPS while the script downloads and runs. The user sees nothing below the script until it finishes, and the script cannot see elements after it.'; }
      else if (mode === 'defer') { parse = [seg(0, 60, '#8f87ff', 'parse the whole page')]; dl = [seg(20, 30, '#5aa9e6', 'download')]; run = [seg(60, 12, '#c98a00', 'run')]; note = 'The download happens in parallel, and the script runs after parsing finishes, in document order. The whole DOM is ready. Best choice for app code.'; }
      else { parse = [seg(0, 50, '#8f87ff', 'parse'), seg(62, 10, '#8f87ff', 'rest')]; dl = [seg(20, 30, '#5aa9e6', 'download')]; run = [seg(50, 12, '#c98a00', 'run')]; note = 'Downloads in parallel, but runs the moment it arrives, pausing the parser, in no particular order. Fine for independent scripts like analytics.'; }
      rows.appendChild(lane('HTML parser', parse));
      rows.appendChild(lane('network', dl));
      rows.appendChild(lane('JavaScript', run));
      msg.textContent = note;
    }
    Object.keys(modes).forEach(function (k) { var b = btn(modes[k], function () { mode = k; draw(); }); b.dataset.k = k; bar.appendChild(b); });
    host.appendChild(bar);
    host.appendChild(rows);
    host.appendChild(msg);
    draw();
  });

  /* ---- 10.7 accessibility: what the accessibility tree sees ---- */
  reg('a11y-tree', function (host) {
    var samples = [
      { html: '<div class="btn" onclick="save()">Save</div>', role: 'generic', name: '(none)', focus: false, keys: false, verdict: 'A screen reader hears "Save", but not that it is a button. Tab skips it, and Enter does nothing.' },
      { html: '<button onclick="save()">Save</button>', role: 'button', name: 'Save', focus: true, keys: true, verdict: 'Everything for free: role, name, focus, Enter and Space.' },
      { html: '<button><svg>...</svg></button>', role: 'button', name: '(none)', focus: true, keys: true, verdict: 'An icon-only button has no name. A screen reader just says "button". Add aria-label="Close".' },
      { html: '<button aria-label="Close"><svg>...</svg></button>', role: 'button', name: 'Close', focus: true, keys: true, verdict: 'Now it is announced as "Close, button".' },
      { html: '<img src="chart.png">', role: 'img', name: '"chart.png" (the file name!)', focus: false, keys: false, verdict: 'Without alt, many screen readers read the file name. Add alt text that says what the image shows.' },
      { html: '<img src="chart.png" alt="Sales doubled in 2024">', role: 'img', name: 'Sales doubled in 2024', focus: false, keys: false, verdict: 'The meaning of the image is available to everyone.' },
      { html: '<input placeholder="Email">', role: 'textbox', name: 'Email (placeholder only)', focus: true, keys: true, verdict: 'Placeholders disappear as you type and are not reliable names. Use a <label>.' },
      { html: '<label for="e">Email</label> <input id="e">', role: 'textbox', name: 'Email', focus: true, keys: true, verdict: 'A real label: announced as "Email, edit text", and clicking the label focuses the field.' }
    ];
    var at = 0;
    var code = el('pre', { class: 'w-code' });
    var tree = el('div', { class: 'w-row', style: 'gap:6px' });
    var msg = el('div', { class: 'w-msg' });
    var list = el('div', { class: 'w-row' });
    function draw() {
      var s = samples[at];
      list.querySelectorAll('button').forEach(function (b, i) { b.className = 'btn small' + (i === at ? ' primary' : ''); });
      code.textContent = s.html;
      tree.innerHTML = '';
      [['role', s.role, s.role !== 'generic'], ['name', s.name, s.name.indexOf('(none)') === -1 && s.name.indexOf('file name') === -1 && s.name.indexOf('placeholder') === -1], ['focusable', String(s.focus), s.focus || s.role === 'img'], ['works with keys', String(s.keys), s.keys || s.role === 'img']].forEach(function (r) {
        tree.appendChild(el('span', { class: 'w-chip small', style: 'background:' + (r[2] ? '#e4f6ee' : '#fde2df'), text: r[0] + ': ' + r[1] }));
      });
      msg.className = 'w-msg ' + (at % 2 ? 'ok' : 'bad');
      msg.textContent = s.verdict;
    }
    samples.forEach(function (s, i) { list.appendChild(btn(String(i + 1), function () { at = i; draw(); })); });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Example:' }), list]));
    host.appendChild(code);
    host.appendChild(el('div', { class: 'w-label', text: 'What the accessibility tree (and a screen reader) gets:' }));
    host.appendChild(tree);
    host.appendChild(msg);
    draw();
  });

  /* ---- 10.7 accessibility: a contrast checker ---- */
  reg('contrast-checker', function (host) {
    var fg = el('input', { type: 'color', value: '#767676', 'aria-label': 'text color' });
    var bg = el('input', { type: 'color', value: '#ffffff', 'aria-label': 'background color' });
    var sample = el('div', { style: 'padding:14px 18px;border-radius:10px;border:1px solid #dfe3f7' }, [
      el('div', { style: 'font-size:16px', text: 'Normal text: the quick brown fox jumps over the lazy dog.' }),
      el('div', { style: 'font-size:24px;font-weight:700', text: 'Large bold text' })
    ]);
    var out = el('div', { class: 'w-row', style: 'gap:6px' });
    function lum(hex) {
      return [1, 3, 5].map(function (i) { var c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); })
        .reduce(function (s, c, i) { return s + c * [0.2126, 0.7152, 0.0722][i]; }, 0);
    }
    function draw() {
      sample.style.color = fg.value; sample.style.background = bg.value;
      var l1 = lum(fg.value), l2 = lum(bg.value), ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      out.innerHTML = '';
      out.appendChild(el('span', { class: 'w-chip', text: 'ratio ' + ratio.toFixed(2) + ' : 1' }));
      [['normal text AA (4.5)', 4.5], ['large text AA (3)', 3], ['normal text AAA (7)', 7]].forEach(function (r) {
        var ok = ratio >= r[1];
        out.appendChild(el('span', { class: 'w-chip small', style: 'background:' + (ok ? '#e4f6ee' : '#fde2df'), text: (ok ? '✓ ' : '✗ ') + r[0] }));
      });
    }
    fg.addEventListener('input', draw); bg.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [
      el('span', { class: 'w-label', text: 'Text:' }), fg, el('span', { class: 'w-label', text: 'Background:' }), bg,
      btn('light grey on white', function () { fg.value = '#aaaaaa'; bg.value = '#ffffff'; draw(); }),
      btn('this course', function () { fg.value = '#1d2233'; bg.value = '#ffffff'; draw(); })
    ]));
    host.appendChild(sample);
    host.appendChild(out);
    draw();
  });

  /* ---- 10.8 security: what innerHTML does with hostile text (nothing is executed here) ---- */
  reg('xss-sandbox', function (host) {
    var input = el('input', { class: 'w-input', value: '<img src=x onerror="steal(document.cookie)">', 'aria-label': 'user input' });
    var mode = 'innerHTML';
    var bar = el('div', { class: 'w-row' });
    var code = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-out' });
    var msg = el('div', { class: 'w-msg' });
    function esc(s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function describe(node, depth) {
      var pad = new Array(depth + 1).join('  '), lines = [];
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { if (n.textContent) lines.push(pad + 'text: ' + JSON.stringify(n.textContent)); }
        else if (n.nodeType === 1) {
          var attrs = [].map.call(n.attributes, function (a) { return a.name + '=' + JSON.stringify(a.value); }).join(' ');
          lines.push(pad + '<' + n.tagName.toLowerCase() + (attrs ? ' ' + attrs : '') + '>');
          lines = lines.concat(describe(n, depth + 1));
        }
      });
      return lines;
    }
    function draw() {
      bar.querySelectorAll('button').forEach(function (b) { b.className = 'btn small' + (b.dataset.k === mode ? ' primary' : ''); });
      var v = input.value;
      // parse in an inert document: nothing loads and no handler can run
      var doc = document.implementation.createHTMLDocument('');
      var p = doc.createElement('p');
      if (mode === 'innerHTML') { p.innerHTML = 'Hello, ' + v; code.textContent = 'p.innerHTML = "Hello, " + name;'; }
      else if (mode === 'textContent') { p.textContent = 'Hello, ' + v; code.textContent = 'p.textContent = "Hello, " + name;'; }
      else { p.innerHTML = 'Hello, ' + esc(v); code.textContent = 'p.innerHTML = "Hello, " + escapeHtml(name);'; }
      out.textContent = 'The DOM that gets built:\n<p>\n' + describe(p, 1).join('\n');
      var bad = p.querySelector('*') && [].some.call(p.querySelectorAll('*'), function (n) { return /^(script|img|iframe|svg|a|object)$/i.test(n.tagName) || [].some.call(n.attributes, function (a) { return /^on/i.test(a.name) || /javascript:/i.test(a.value); }); });
      msg.className = 'w-msg ' + (bad ? 'bad' : 'ok');
      msg.textContent = bad ? 'Real elements were created from the input. On a live page, the onerror handler would RUN as your page\'s code.' : 'Only text was created. The input shows up as harmless characters on screen.';
    }
    ['innerHTML', 'textContent', 'escaped'].forEach(function (k) { var b = btn(k === 'escaped' ? 'innerHTML + escapeHtml' : k, function () { mode = k; draw(); }); b.dataset.k = k; bar.appendChild(b); });
    input.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'name =' }), input]));
    host.appendChild(bar);
    host.appendChild(code);
    host.appendChild(out);
    host.appendChild(msg);
    host.appendChild(el('div', { class: 'w-note', text: 'This demo parses the text in a separate, inert document, so nothing is ever executed here.' }));
    draw();
  });
})();
