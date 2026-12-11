/* Interactive widgets, part I: chapter 9, patterns, performance and clean code */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- 9.2 the three families of patterns ---- */
  var B = D.box, T = D.text, S = D.svg;
  dg('pattern-families', function () {
    var cols = [
      ['Creational', 'how objects are made', ['Factory', 'Builder', 'Singleton'], 'yellow'],
      ['Structural', 'how objects fit together', ['Adapter', 'Decorator', 'Facade', 'Proxy'], 'soft'],
      ['Behavioral', 'how objects talk', ['Observer', 'Strategy', 'Command', 'State'], 'green']];
    return S(660, 330, cols.map(function (c, i) {
      var x = 15 + i * 215;
      return B(x, 10, 200, 62, c[0], c[3], c[1]) + c[2].map(function (p, j) { return B(x + 25, 90 + j * 56, 150, 44, p, 'gray'); }).join('');
    }).join(''));
  });

  /* ---- 9.3 a finite state machine you can drive ---- */
  reg('fsm-explorer', function (host) {
    var table = {
      idle: { FETCH: 'loading' },
      loading: { OK: 'success', FAIL: 'error', CANCEL: 'idle' },
      success: { FETCH: 'loading' },
      error: { RETRY: 'loading' }
    };
    var pos = { idle: [20, 108], loading: [260, 108], success: [500, 20], error: [500, 196] };
    var state = 'idle', last = null, log = [];
    var pic = el('div');
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    function svg() {
      var t = '';
      var edges = [['idle', 'loading', 'FETCH'], ['loading', 'success', 'OK'], ['loading', 'error', 'FAIL'], ['success', 'loading', 'FETCH'], ['error', 'loading', 'RETRY'], ['loading', 'idle', 'CANCEL']];
      function centre(k) { return [pos[k][0] + 55, pos[k][1] + 22]; }
      edges.forEach(function (e) {
        var a = centre(e[0]), b = centre(e[1]);
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len;
        var px = -uy * 9, py = ux * 9;                      // shift each direction to its own side
        var x1 = a[0] + ux * 62 + px, y1 = a[1] + uy * 30 + py, x2 = b[0] - ux * 62 + px, y2 = b[1] - uy * 30 + py;
        var on = last && last.from === e[0] && last.ev === e[2];
        t += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (on ? '#0f7b55' : '#9aa3c7') + '" stroke-width="' + (on ? 4 : 2) + '" marker-end="url(#ah)"/>';
        t += '<text class="s" x="' + ((x1 + x2) / 2 + px * 2.2) + '" y="' + ((y1 + y2) / 2 + py * 2.2 + 5) + '">' + e[2] + '</text>';
      });
      Object.keys(pos).forEach(function (k) {
        t += B(pos[k][0], pos[k][1], 110, 44, k, k === state ? 'green' : 'gray');
      });
      return S(640, 260, t);
    }
    function draw() {
      pic.innerHTML = svg();
      row.innerHTML = '';
      row.appendChild(el('span', { class: 'w-label', text: 'Send:' }));
      ['FETCH', 'OK', 'FAIL', 'RETRY', 'CANCEL'].forEach(function (ev) {
        var allowed = !!table[state][ev];
        row.appendChild(btn(ev, function () { send(ev); }, allowed));
      });
      row.appendChild(resetBtn(function () { state = 'idle'; last = null; log = []; draw(); }));
      out.textContent = log.length ? log.slice(-5).join('\n') : 'state = "idle". Highlighted buttons are events this state accepts. Try a grey one too.';
    }
    function send(ev) {
      var next = table[state][ev];
      if (next) { log.push(state + ' --' + ev + '--> ' + next); last = { from: state, ev: ev }; state = next; }
      else { log.push(state + ' --' + ev + '--> (ignored: no such transition, so no double request or impossible state)'); last = null; }
      draw();
    }
    host.appendChild(pic);
    host.appendChild(row);
    host.appendChild(out);
    draw();
  });

  /* ---- 9.4 layout thrashing: interleaved reads and writes ---- */
  reg('layout-thrash', function (host) {
    var mode = 'mixed';
    var b1 = btn('read, write, read, write...', function () { mode = 'mixed'; draw(); }, true);
    var b2 = btn('all reads, then all writes', function () { mode = 'batched'; draw(); });
    var lanes = el('div');
    var msg = el('div', { class: 'w-msg' });
    var code = el('pre', { class: 'w-code' });
    function chip(text, bg) { return el('span', { class: 'w-cell', style: 'min-width:0;padding:0 8px;font-size:12px;height:30px;background:' + bg, text: text }); }
    function draw() {
      b1.className = 'btn small' + (mode === 'mixed' ? ' primary' : '');
      b2.className = 'btn small' + (mode === 'batched' ? ' primary' : '');
      var n = 5, row = el('div', { class: 'w-row', style: 'gap:4px' }), layouts = 0;
      if (mode === 'mixed') {
        for (var i = 0; i < n; i++) {
          if (i > 0) { row.appendChild(chip('LAYOUT', '#fde2df')); layouts++; }
          row.appendChild(chip('read ' + (i + 1), '#e9e7ff'));
          row.appendChild(chip('write ' + (i + 1), '#fdf1dc'));
        }
        code.textContent = 'for (const box of boxes) {\n  const h = box.offsetHeight;        // read: needs fresh layout\n  box.style.height = h * 2 + "px";   // write: makes layout stale\n}';
      } else {
        for (var j = 0; j < n; j++) row.appendChild(chip('read ' + (j + 1), '#e9e7ff'));
        for (var k = 0; k < n; k++) row.appendChild(chip('write ' + (k + 1), '#fdf1dc'));
        code.textContent = 'const heights = boxes.map((box) => box.offsetHeight);   // all reads\nboxes.forEach((box, i) => { box.style.height = heights[i] * 2 + "px"; });   // all writes';
      }
      row.appendChild(chip('LAYOUT (once, before paint)', '#e4f6ee'));
      layouts++;
      lanes.innerHTML = '';
      lanes.appendChild(row);
      msg.className = 'w-msg ' + (mode === 'mixed' ? 'bad' : 'ok');
      msg.textContent = mode === 'mixed'
        ? layouts + ' layouts for 5 boxes. Each read after a write forces the browser to recalculate the whole layout right now. With 500 boxes, that is 500 layouts.'
        : '1 layout. The reads all see the same, already-calculated layout; the writes are applied together before the next paint.';
    }
    host.appendChild(el('div', { class: 'w-row' }, [b1, b2]));
    host.appendChild(code);
    host.appendChild(lanes);
    host.appendChild(msg);
    draw();
  });

  /* ---- 9.5 refactoring in small, tested steps ---- */
  reg('refactor-steps', function (host) {
    var steps = [
      { title: 'Start: it works, but it is hard to read', code: 'function p(u) {\n  if (u) {\n    if (u.a > 17) {\n      return u.n + " can vote";\n    } else {\n      return u.n + " is too young";\n    }\n  } else {\n    return "no user";\n  }\n}' },
      { title: 'Step 1: rename (behavior unchanged)', code: 'function describeVoter(user) {\n  if (user) {\n    if (user.age > 17) {\n      return user.name + " can vote";\n    } else {\n      return user.name + " is too young";\n    }\n  } else {\n    return "no user";\n  }\n}' },
      { title: 'Step 2: guard clause for the special case', code: 'function describeVoter(user) {\n  if (!user) return "no user";\n  if (user.age > 17) {\n    return user.name + " can vote";\n  } else {\n    return user.name + " is too young";\n  }\n}' },
      { title: 'Step 3: name the magic number', code: 'const VOTING_AGE = 18;\n\nfunction describeVoter(user) {\n  if (!user) return "no user";\n  if (user.age >= VOTING_AGE) {\n    return user.name + " can vote";\n  } else {\n    return user.name + " is too young";\n  }\n}' },
      { title: 'Step 4: extract a small, reusable question', code: 'const VOTING_AGE = 18;\nconst canVote = (user) => user.age >= VOTING_AGE;\n\nfunction describeVoter(user) {\n  if (!user) return "no user";\n  return user.name + (canVote(user) ? " can vote" : " is too young");\n}' }
    ];
    var cases = [[{ n: 'Ada', a: 36 }, 'Ada can vote'], [{ n: 'Tim', a: 12 }, 'Tim is too young'], [{ n: 'Eve', a: 18 }, 'Eve can vote'], [null, 'no user']];
    var at = 0;
    var title = el('div', { class: 'w-label', style: 'font-weight:700' });
    var code = el('pre', { class: 'w-code' });
    var tests = el('div', { class: 'w-row', style: 'gap:6px' });
    function run(src, input) {
      var fnName = at === 0 ? 'p' : 'describeVoter';
      var arg = input && at > 0 ? { name: input.n, age: input.a } : input && { n: input.n, a: input.a };
      try { return new Function(src + '\nreturn ' + fnName + ';')()(arg); } catch (e) { return 'error'; }
    }
    function draw() {
      var st = steps[at];
      title.textContent = st.title + '  (' + (at + 1) + '/' + steps.length + ')';
      code.textContent = st.code;
      tests.innerHTML = '';
      tests.appendChild(el('span', { class: 'w-label', text: 'Tests:' }));
      cases.forEach(function (c) {
        var got = run(st.code, c[0]), ok = got === c[1];
        tests.appendChild(el('span', { class: 'w-chip small', style: 'background:' + (ok ? '#e4f6ee' : '#fde2df'), text: (ok ? '✓ ' : '✗ ') + JSON.stringify(got) }));
      });
    }
    host.appendChild(el('div', { class: 'w-row' }, [
      btn('◀ Back', function () { if (at > 0) { at--; draw(); } }),
      btn('Next step ▶', function () { if (at < steps.length - 1) { at++; draw(); } }, true)
    ]));
    host.appendChild(title);
    host.appendChild(code);
    host.appendChild(tests);
    host.appendChild(el('div', { class: 'w-note', text: 'Every step is small, and the same four tests pass after each one. That is what makes a refactor safe.' }));
    draw();
  });
})();
