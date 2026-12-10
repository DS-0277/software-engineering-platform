/* Python course, Chapter 4 widgets: try/except flow, file modes, JSON mirror, regex tester */
(function () {
  'use strict';

  function codeLines(pre, lines, on, cls) {
    pre.innerHTML = lines.map(function (ln, k) {
      var c = on.indexOf(k + 1) !== -1 ? ' ' + (cls || 'on') : '';
      return '<span class="line' + c + '">' + esc(ln || ' ') + '</span>';
    }).join('');
  }

  /* ---- 4.1 which blocks run? try / except / else / finally ---- */
  reg('try-flow', function (host) {
    var lines = ['def parse_age(text):', '    try:', '        age = int(text)', '    except ValueError:', '        print("not a number")', '    else:', '        print("age is", age)', '    finally:', '        print("finished checking")'];
    var cases = {
      '"31"': { path: [2, 3, 6, 7, 8, 9], out: ['age is 31', 'finished checking'], note: 'int("31") works, so <b>except is skipped</b>, <b>else</b> runs, then <b>finally</b>.' },
      '"thirty"': { path: [2, 3, 4, 5, 8, 9], out: ['not a number', 'finished checking'], note: 'int("thirty") raises ValueError on line 3. Python jumps straight to the matching <b>except</b>, skips <b>else</b>, and still runs <b>finally</b>.' },
      'None': { path: [2, 3, 8, 9], out: ['finished checking', 'TypeError: int() argument must be ... not NoneType'], note: 'int(None) raises <b>TypeError</b>. No except matches it, so <b>finally</b> runs on the way out and then the error keeps going up to the caller.' }
    };
    var pre = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-out' });
    var note = el('div', { class: 'w-note', style: 'min-height:44px' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Call parse_age(' })]);
    Object.keys(cases).forEach(function (k) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: k, onclick: function () { play(k); } })); });
    row.appendChild(el('span', { class: 'w-note', text: ')' }));
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-split' }, [pre, el('div', null, [el('div', { class: 'w-note', text: 'Output:' }), out])]));
    host.appendChild(note);
    var run = 0;
    function play(k) {
      var my = ++run, c = cases[k], i = 0, shown = [];
      note.innerHTML = '';
      out.textContent = '';
      (function step() {
        if (my !== run) return;
        if (i >= c.path.length) {
          note.innerHTML = c.note;
          out.className = 'w-out' + (k === 'None' ? ' err' : '');
          out.textContent = c.out.join('\n');
          return;
        }
        shown.push(c.path[i]);
        codeLines(pre, lines, [c.path[i]]);
        var ln = c.path[i];
        if (ln === 5) out.textContent = 'not a number';
        if (ln === 7) out.textContent = 'age is 31';
        if (ln === 9) out.textContent = (out.textContent ? out.textContent + '\n' : '') + 'finished checking';
        i++;
        setTimeout(step, 600);
      })();
    }
    codeLines(pre, lines, []);
    note.textContent = 'Pick an argument and watch which lines run.';
  });

  /* ---- 4.2 file modes, run for real ---- */
  reg('file-modes', function (host) {
    var modes = { r: 'read', w: 'write (wipe first)', a: 'append', x: 'create new only' };
    var mode = 'a';
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Mode:' })]);
    var btns = {};
    Object.keys(modes).forEach(function (m) {
      btns[m] = el('button', { class: 'btn small', type: 'button', text: '"' + m + '"  ' + modes[m], onclick: function () { mode = m; go(); } });
      row.appendChild(btns[m]);
    });
    var code = el('pre', { class: 'w-code' });
    var before = el('div', { class: 'w-out', text: 'line one\nline two' });
    var after = el('div', { class: 'w-out' });
    host.appendChild(row);
    host.appendChild(code);
    host.appendChild(el('div', { class: 'w-split' }, [
      el('div', null, [el('div', { class: 'w-note', text: 'notes.txt before' }), before]),
      el('div', null, [el('div', { class: 'w-note', text: 'notes.txt after (real Python)' }), after])]));
    function go() {
      Object.keys(btns).forEach(function (m) { btns[m].className = 'btn small' + (m === mode ? ' primary' : ''); });
      var body = mode === 'r' ? '    print("read:", f.read().splitlines())' : '    f.write("NEW line\\n")';
      code.textContent = 'with open("notes.txt", "' + mode + '") as f:\n' + body;
      var src = 'with open("notes.txt", "w") as f:\n    f.write("line one\\nline two\\n")\n' +
        'try:\n    with open("notes.txt", "' + mode + '") as f:\n    ' + body + '\n' +
        'except Exception as e:\n    print(type(e).__name__ + ":", e)\n' +
        'print("--- file now ---")\nwith open("notes.txt") as f:\n    print(f.read(), end="")';
      after.className = 'w-out';
      after.textContent = 'Running…';
      pyRun(src).then(function (res) { after.textContent = pyText(res); });
    }
    go();
  });

  /* ---- 4.3 Python <-> JSON mirror ---- */
  reg('json-mirror', function (host) {
    var presets = {
      'a user': '{"name": "Ada", "age": 36, "admin": True, "boss": None, "tags": ["math", "code"]}',
      'tuple + int keys': '{1: "one", "point": (3, 4)}',
      'a set (fails)': '{"ids": {1, 2, 3}}',
      'nested': '{"city": "Oslo", "days": [{"t": 4.5, "rain": False}, {"t": 7, "rain": True}]}'
    };
    var ta = el('textarea', { class: 'w-input', rows: '3', style: 'width:100%;font-family:var(--mono)', spellcheck: 'false' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Try:' })]);
    Object.keys(presets).forEach(function (k) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: k, onclick: function () { ta.value = presets[k]; go(); } })); });
    var go1 = el('button', { class: 'btn small primary', type: 'button', text: 'Convert' });
    var json = el('div', { class: 'w-out' });
    var back = el('div', { class: 'w-out' });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-note', text: 'Python value:' }));
    host.appendChild(ta);
    host.appendChild(el('div', { class: 'w-row' }, [go1]));
    host.appendChild(el('div', { class: 'w-split' }, [
      el('div', null, [el('div', { class: 'w-note', text: 'json.dumps(value, indent=2)' }), json]),
      el('div', null, [el('div', { class: 'w-note', text: 'json.loads(...) gives back' }), back])]));
    function go() {
      var src = 'import json\nvalue = ' + ta.value + '\n' +
        'try:\n    text = json.dumps(value, indent=2)\nexcept TypeError as e:\n    print("TypeError:", e)\nelse:\n    print(text)\n    print("@@@")\n    again = json.loads(text)\n    print(repr(again))\n    print("same as before:", again == value)';
      json.textContent = back.textContent = 'Running…';
      pyRun(src).then(function (res) {
        var t = pyText(res).split('@@@\n');
        json.className = 'w-out' + (t.length < 2 ? ' err' : '');
        json.textContent = t[0];
        back.textContent = t[1] || '(nothing: it could not be converted)';
      });
    }
    go1.addEventListener('click', go);
    ta.value = presets['a user'];
    go();
  });

  /* ---- 4.5 live regex tester (real Python re) ---- */
  reg('regex-tester', function (host) {
    var presets = [
      ['digits', '\\d+', 'Order 66 shipped 3 boxes on day 214'],
      ['phone', '\\d{3}-\\d{4}', 'Call 555-0134 or 555-0199, not 5550000'],
      ['capital words', '\\b[A-Z]\\w*', 'Ada met Grace in London on Monday'],
      ['email', '(?P<user>[\\w.]+)@(?P<domain>[\\w.]+)', 'ada@example.org, bob.s@mail.co.uk'],
      ['dates', '(\\d{4})-(\\d{2})-(\\d{2})', 'from 2026-03-14 to 2026-12-31'],
      ['greedy', '<.*>', '<b>bold</b> and <i>it</i>'],
      ['lazy', '<.*?>', '<b>bold</b> and <i>it</i>']
    ];
    var pat = el('input', { class: 'w-input', style: 'width:100%;font-family:var(--mono)', spellcheck: 'false', 'aria-label': 'pattern' });
    var txt = el('input', { class: 'w-input', style: 'width:100%', spellcheck: 'false', 'aria-label': 'text' });
    var flagI = el('input', { type: 'checkbox' });
    var view = el('div', { class: 'w-out', style: 'white-space:pre-wrap;font-size:16px;line-height:1.9;background:#fff;color:var(--ink);border:1px solid var(--line)' });
    var info = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Try:' })]);
    presets.forEach(function (p) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: p[0], onclick: function () { pat.value = p[1]; txt.value = p[2]; go(); } })); });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-row', style: 'flex-wrap:nowrap' }, [el('b', { text: 'r"', style: 'font-family:var(--mono)' }), pat, el('b', { text: '"', style: 'font-family:var(--mono)' }), el('label', { style: 'white-space:nowrap' }, [flagI, ' re.I'])]));
    host.appendChild(el('div', { class: 'w-row' }, [txt]));
    host.appendChild(view);
    host.appendChild(info);
    var timer = 0, run = 0;
    function go() {
      var my = ++run;
      var src = 'import re, json\n' +
        'try:\n    rx = re.compile(' + pyStr(pat.value) + (flagI.checked ? ', re.I' : '') + ')\n' +
        '    ms = [{"s": m.start(), "e": m.end(), "g": m.group(), "groups": m.groups(), "named": m.groupdict()} for m in rx.finditer(' + pyStr(txt.value) + ')]\n' +
        '    print(json.dumps(ms))\nexcept re.error as e:\n    print("ERR", e)';
      pyRun(src).then(function (res) {
        if (my !== run) return;
        var t = pyText(res);
        view.innerHTML = '';
        if (/^ERR /.test(t)) { view.textContent = txt.value; info.className = 'w-out err'; info.textContent = 'Pattern error: ' + t.slice(4); return; }
        var ms;
        try { ms = JSON.parse(t); } catch (e) { info.textContent = t; return; }
        var s = txt.value, at = 0;
        ms.forEach(function (m, i) {
          view.appendChild(document.createTextNode(s.slice(at, m.s)));
          view.appendChild(el('mark', { style: 'background:' + (i % 2 ? '#c7f0dd' : '#fde68a') + ';border-radius:4px;padding:1px 2px', text: s.slice(m.s, m.e) || '∅' }));
          at = m.e;
        });
        view.appendChild(document.createTextNode(s.slice(at)));
        info.className = 'w-out';
        info.textContent = ms.length + ' match' + (ms.length === 1 ? '' : 'es') + (ms.length ? ':\n' : '') + ms.slice(0, 8).map(function (m) {
          var g = Object.keys(m.named).length ? '  ' + JSON.stringify(m.named) : m.groups.length ? '  groups ' + JSON.stringify(m.groups) : '';
          return '  ' + JSON.stringify(m.g) + ' at ' + m.s + g;
        }).join('\n');
      });
    }
    function soon() { clearTimeout(timer); timer = setTimeout(go, 350); }
    pat.addEventListener('input', soon);
    txt.addEventListener('input', soon);
    flagI.addEventListener('change', go);
    pat.value = presets[1][1]; txt.value = presets[1][2];
    go();
  });
})();
