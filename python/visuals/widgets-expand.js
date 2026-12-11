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
})();
