/* Interactive widgets, part B: how JavaScript works inside */
(function () {

  /* ---- generic "walk up the chain" lookup (scope, prototypes) ---- */
  function chain(host, cfg) {
    var boxes = el('div');
    var msg = el('div', { class: 'w-msg' });
    var btnRow = el('div', { class: 'w-row' });
    var timers = [];
    var nodes = cfg.levels.map(function (lv, i) {
      var vars = el('div', { class: 'vars', text: lv.vars });
      var n = el('div', { class: 'nest', style: 'margin:0' }, [el('div', { class: 'nm', text: lv.name }), vars]);
      boxes.appendChild(n);
      if (i < cfg.levels.length - 1) boxes.appendChild(el('div', { style: 'text-align:center;color:var(--muted);font-weight:700', text: '↑ not here? look in the parent' }));
      return n;
    });
    function clear() {
      timers.forEach(clearTimeout); timers = [];
      nodes.forEach(function (n) { n.classList.remove('found', 'tried'); });
    }
    cfg.lookups.forEach(function (lk) {
      btnRow.appendChild(el('button', { class: 'pill-btn', type: 'button', text: lk.label, onclick: function () {
        clear();
        msg.className = 'w-msg'; msg.textContent = 'Looking…';
        var foundAt = lk.found;
        var last = foundAt === -1 ? nodes.length - 1 : foundAt;
        for (var i = 0; i <= last; i++) (function (i) {
          timers.push(setTimeout(function () {
            if (i === foundAt) {
              nodes[i].classList.add('found');
              msg.className = 'w-msg ok'; msg.textContent = lk.result;
            } else {
              nodes[i].classList.add('tried');
              if (foundAt === -1 && i === last) { msg.className = 'w-msg bad'; msg.textContent = lk.result; }
            }
          }, i * 650));
        })(i);
      } }));
    });
    host.appendChild(el('p', { class: 'w-note', text: cfg.help }));
    if (cfg.code) host.appendChild(codeBox(cfg.code));
    host.appendChild(el('div', { class: 'w-label', text: cfg.pickLabel }));
    host.appendChild(btnRow); host.appendChild(boxes); host.appendChild(msg);
  }

  reg('scope-lookup', function (host) {
    chain(host, {
      help: 'When code uses a name, JavaScript looks in the closest box first, then keeps going outward. Pick a name to watch the search.',
      code: 'const site = "Learn JS";\nfunction outer() {\n  const level = 2;\n  function inner() {\n    const secret = 42;\n    // ...which name do we look up?\n  }\n}',
      pickLabel: 'Look up the name:',
      levels: [
        { name: 'inner()', vars: 'secret = 42' },
        { name: 'outer()', vars: 'level = 2' },
        { name: 'global', vars: 'site = "Learn JS"' }
      ],
      lookups: [
        { label: 'secret', found: 0, result: 'Found in inner() right away: 42' },
        { label: 'level', found: 1, result: 'Not in inner(), found in outer(): 2' },
        { label: 'site', found: 2, result: 'Searched inner() and outer(), found in global: "Learn JS"' },
        { label: 'oops', found: -1, result: 'Not found anywhere: ReferenceError: oops is not defined' }
      ]
    });
  });

  reg('proto-chain', function (host) {
    chain(host, {
      help: 'An object that cannot find a property asks its prototype (its "parent"), then that one\'s parent, and so on. Pick a property to look up on dog.',
      code: 'class Animal { eat() {} }\nclass Dog extends Animal { speak() {} }\nconst dog = new Dog();\ndog.name = "Rex";',
      pickLabel: 'Look up dog.…',
      levels: [
        { name: 'dog (the object itself)', vars: 'name: "Rex"' },
        { name: 'Dog.prototype', vars: 'speak()' },
        { name: 'Animal.prototype', vars: 'eat()' },
        { name: 'Object.prototype', vars: 'toString(), hasOwnProperty() ...' }
      ],
      lookups: [
        { label: 'name', found: 0, result: 'dog.name is on the object itself: "Rex"' },
        { label: 'speak', found: 1, result: 'Found on Dog.prototype, one step up.' },
        { label: 'eat', found: 2, result: 'Found on Animal.prototype, two steps up (inherited).' },
        { label: 'toString', found: 3, result: 'Found on Object.prototype. Every object inherits from it.' },
        { label: 'fly', found: -1, result: 'Reached the top and found nothing: undefined' }
      ]
    });
  });

  /* ---- closures: each counter keeps its own backpack ---- */
  reg('closure-counter', function (host) {
    var counters = [], listBox = el('div', { class: 'panels' }), msg = el('div', { class: 'w-msg' });
    var addBtn;
    function addCounter() {
      var id = counters.length + 1, count = 0;
      var val = el('span', { text: '0' });
      var card = el('div', { class: 'panel', style: 'text-align:center' }, [
        el('h4', { text: 'counter' + id }),
        el('div', { style: 'font-weight:700' }, ['🎒 count = ', val]),
        el('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: 'counter' + id + '()', onclick: function () {
          count++; val.textContent = String(count);
          msg.className = 'w-msg ok'; msg.textContent = 'counter' + id + '() returned ' + count + '. It remembered its own count.';
        } })
      ]);
      counters.push(card); listBox.appendChild(card);
      if (counters.length >= 3) addBtn.disabled = true;
    }
    addBtn = el('button', { class: 'btn small primary', type: 'button', text: 'const counter = makeCounter()', onclick: addCounter });
    host.appendChild(el('p', { class: 'w-note', text: 'A closure is a function that carries a "backpack" with the variables from where it was born. Make a few counters and call them.' }));
    host.appendChild(codeBox('function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}'));
    host.appendChild(el('div', { class: 'w-row' }, [addBtn, resetBtn(function () { counters = []; listBox.innerHTML = ''; msg.textContent = ''; addBtn.disabled = false; })]));
    host.appendChild(listBox); host.appendChild(msg);
    addCounter();
  });

  /* ---- event loop simulator ---- */
  var PRESETS = {
    'Timer vs normal code': {
      lines: ['console.log("A");', 'setTimeout(() => console.log("B"), 0);', 'console.log("C");'],
      ops: [{ t: 'log', v: 'A', line: 0 }, { t: 'timeout', ms: 0, line: 1, label: 'timer', ops: [{ t: 'log', v: 'B', line: 1 }] }, { t: 'log', v: 'C', line: 2 }]
    },
    'Promise vs timer': {
      lines: ['console.log("A");', 'setTimeout(() => console.log("B"), 0);', 'Promise.resolve().then(() => console.log("C"));', 'console.log("D");'],
      ops: [{ t: 'log', v: 'A', line: 0 }, { t: 'timeout', ms: 0, line: 1, label: 'timer', ops: [{ t: 'log', v: 'B', line: 1 }] },
        { t: 'then', line: 2, label: 'then', ops: [{ t: 'log', v: 'C', line: 2 }] }, { t: 'log', v: 'D', line: 3 }]
    }
  };

  reg('event-loop-sim', function (host) {
    var preset, S;
    var codeEl = el('pre', { class: 'w-code' });
    var panels = el('div', { class: 'panels' });
    var msg = el('div', { class: 'w-msg' });
    var pick = el('div', { class: 'w-row' });

    function load(name) {
      preset = PRESETS[name]; preset.name = name;
      S = { stack: [{ name: 'main script', ops: preset.ops, i: 0 }], web: [], micro: [], tasks: [], log: [], line: -1 };
      msg.className = 'w-msg'; msg.textContent = 'Press Next step. Watch where each piece of code waits.';
      draw();
    }
    function panel(cls, title, items) {
      return el('div', { class: 'panel ' + cls }, [el('h4', { text: title })].concat(
        items.map(function (t) { return el('span', { class: 'item', text: t }); })));
    }
    function draw() {
      pick.innerHTML = '';
      Object.keys(PRESETS).forEach(function (n) {
        pick.appendChild(el('button', { class: 'pill-btn' + (n === preset.name ? ' active' : ''), type: 'button', text: n, onclick: function () { load(n); } }));
      });
      codeEl.innerHTML = preset.lines.map(function (t, k) { return '<span class="line' + (k === S.line ? ' on' : '') + '">' + esc(t) + '</span>'; }).join('');
      panels.innerHTML = '';
      panels.appendChild(panel('stack', 'Call stack', S.stack.slice().reverse().map(function (f) { return f.name; })));
      panels.appendChild(panel('', 'Web APIs (timers)', S.web.map(function (w) { return w.label; })));
      panels.appendChild(panel('micro', 'Microtask queue', S.micro.map(function (m) { return m.label; })));
      panels.appendChild(panel('task', 'Task queue', S.tasks.map(function (m) { return m.label; })));
      panels.appendChild(panel('log', 'Console', S.log));
    }
    function say(t) { msg.className = 'w-msg'; msg.textContent = t; }
    function step() {
      if (S.stack.length) {
        var f = S.stack[S.stack.length - 1];
        if (f.i >= f.ops.length) { S.stack.pop(); say(f.name + ' is finished, so it leaves the call stack.'); draw(); return; }
        var op = f.ops[f.i++];
        S.line = op.line;
        if (op.t === 'log') { S.log.push(op.v); say('console.log prints ' + op.v + ' right now.'); }
        else if (op.t === 'timeout') { S.web.push(op); say('setTimeout hands the timer to the browser (Web APIs). The callback waits there.'); }
        else if (op.t === 'then') { S.micro.push(op); say('The promise is already done, so its callback goes to the microtask queue (the VIP line).'); }
      } else if (S.micro.length) {
        var m = S.micro.shift();
        S.stack.push({ name: m.label + ' callback', ops: m.ops, i: 0 });
        say('The stack is empty. Microtasks go FIRST: the callback moves onto the stack.');
      } else if (S.web.length) {
        var w = S.web.shift(); S.tasks.push(w);
        say('The timer finished. Its callback moves to the task queue to wait for its turn.');
      } else if (S.tasks.length) {
        var t = S.tasks.shift();
        S.stack.push({ name: t.label + ' callback', ops: t.ops, i: 0 });
        say('The stack and microtasks are empty, so the event loop takes the next task.');
      } else {
        msg.className = 'w-msg ok'; msg.textContent = 'Everything is finished. Final output order: ' + S.log.join(', ') + '.';
        return;
      }
      draw();
    }
    host.appendChild(el('p', { class: 'w-note', text: 'JavaScript does one thing at a time. Step through and watch the call stack and the waiting lines.' }));
    host.appendChild(pick); host.appendChild(codeEl);
    host.appendChild(el('div', { class: 'w-row' }, [
      el('button', { class: 'btn small primary', type: 'button', text: 'Next step ▶', onclick: step }),
      resetBtn(function () { load(preset.name); })
    ]));
    host.appendChild(msg); host.appendChild(panels);
    load('Timer vs normal code');
  });

  /* ---- promise states ---- */
  reg('promise-states', function (host) {
    var state = 'pending';
    var badge = el('div', { style: 'font:800 24px var(--sans);text-align:center;padding:16px;border-radius:14px;border:3px solid #c98a00;background:#fff4dc' });
    var log = el('div', { class: 'panel log', style: 'min-height:56px' });
    var msg = el('div', { class: 'w-msg' });
    var okBtn, badBtn, againBtn;
    function draw(extra) {
      var map = { pending: ['⏳ pending: waiting…', '#c98a00', '#fff4dc'], fulfilled: ['✅ fulfilled: got "data"', '#0f7b55', '#e4f6ee'], rejected: ['❌ rejected: Error "oops"', '#c0352b', '#fdeceb'] }[state];
      badge.textContent = map[0]; badge.style.borderColor = map[1]; badge.style.background = map[2];
      okBtn.disabled = badBtn.disabled = state !== 'pending';
      log.innerHTML = '<h4>Console</h4>' + (extra || []).map(function (t) { return '<span class="item">' + esc(t) + '</span>'; }).join('');
    }
    function settle(kind) {
      if (state !== 'pending') return;
      state = kind;
      if (kind === 'fulfilled') { draw(['.then runs: data']); msg.className = 'w-msg ok'; msg.textContent = 'Fulfilled! .then() handlers run. A settled promise never changes again.'; }
      else { draw(['.catch runs: oops']); msg.className = 'w-msg bad'; msg.textContent = 'Rejected! .catch() handlers run. A settled promise never changes again.'; }
    }
    okBtn = el('button', { class: 'btn small', type: 'button', text: 'resolve("data")', onclick: function () { settle('fulfilled'); } });
    badBtn = el('button', { class: 'btn small', type: 'button', text: 'reject(new Error("oops"))', onclick: function () { settle('rejected'); } });
    againBtn = resetBtn(function () { state = 'pending'; msg.textContent = ''; draw(); }, 'New promise');
    host.appendChild(el('p', { class: 'w-note', text: 'A promise starts as pending and settles exactly once. Settle it either way.' }));
    host.appendChild(codeBox('const promise = new Promise((resolve, reject) => { /* later... */ });\npromise\n  .then(value => console.log("then:", value))\n  .catch(error => console.log("catch:", error.message));'));
    host.appendChild(badge);
    host.appendChild(el('div', { class: 'w-row center' }, [okBtn, badBtn, againBtn]));
    host.appendChild(msg); host.appendChild(log);
    draw();
  });

  /* ---- await one by one vs all together ---- */
  reg('parallel-timeline', function (host) {
    var mode = 'seq', bDur = el('input', { type: 'range', class: 'w-range', min: '1', max: '4', value: '2', 'aria-label': 'length of task B' });
    var lanes = el('div'), code = el('pre', { class: 'w-code' }), msg = el('div', { class: 'w-msg ok' }), modes = el('div', { class: 'w-row' });
    function draw() {
      var d = [1, +bDur.value, 1], names = ['A', 'B', 'C'], starts, total;
      if (mode === 'seq') { starts = [0, d[0], d[0] + d[1]]; total = d[0] + d[1] + d[2]; }
      else { starts = [0, 0, 0]; total = Math.max.apply(null, d); }
      var scale = 100 / 6;
      lanes.innerHTML = '';
      names.forEach(function (n, i) {
        lanes.appendChild(el('div', { class: 'bar-row' }, [
          el('span', { class: 'nm', text: 'task ' + n }),
          el('div', { style: 'flex:1;position:relative;height:26px;background:#f1f2f7;border-radius:6px' }, [
            el('div', { class: 'bar', style: 'position:absolute;top:2px;left:' + starts[i] * scale + '%;width:' + d[i] * scale + '%', title: d[i] + 's' })
          ]),
          el('span', { class: 'num', text: d[i] + 's' })
        ]));
      });
      modes.innerHTML = '';
      [['seq', 'one after another'], ['par', 'all together']].forEach(function (m) {
        modes.appendChild(el('button', { class: 'pill-btn' + (mode === m[0] ? ' active' : ''), type: 'button', text: m[1], onclick: function () { mode = m[0]; draw(); } }));
      });
      code.textContent = mode === 'seq'
        ? 'await taskA();\nawait taskB();\nawait taskC();'
        : 'await Promise.all([taskA(), taskB(), taskC()]);';
      msg.textContent = 'Total time: ' + total + ' seconds' + (mode === 'par' ? ' (only as long as the slowest task)' : ' (all the times added up)');
    }
    bDur.addEventListener('input', draw);
    host.appendChild(el('p', { class: 'w-note', text: 'Three tasks that do not depend on each other. Compare running them one by one with running them together.' }));
    host.appendChild(modes);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'How long is task B?' }), bDur]));
    host.appendChild(lanes); host.appendChild(code); host.appendChild(msg);
    draw();
  });

  /* ---- event bubbling with REAL listeners ---- */
  reg('bubbling', function (host) {
    var logEl = el('div', { class: 'panel log', style: 'min-height:70px' });
    var msg = el('div', { class: 'w-msg' });
    var outer = el('div', { style: 'padding:14px;border:3px solid #4f46e5;border-radius:12px;background:#eceafd;cursor:pointer', 'data-name': 'outer' });
    var middle = el('div', { style: 'padding:14px;border:3px solid #0f7b55;border-radius:12px;background:#e4f6ee;cursor:pointer', 'data-name': 'middle' });
    var inner = el('div', { style: 'padding:14px;border:3px solid #c98a00;border-radius:12px;background:#fff4dc;cursor:pointer;text-align:center;font-weight:800', 'data-name': 'inner' });
    outer.appendChild(el('div', { class: 'nm', style: 'font-weight:800;margin-bottom:6px', text: 'outer' }));
    middle.appendChild(el('div', { style: 'font-weight:800;margin-bottom:6px', text: 'middle' }));
    inner.textContent = 'inner (click me!)';
    middle.appendChild(inner); outer.appendChild(middle);
    var capture = el('input', { type: 'checkbox', id: 'cap' + Math.random().toString(36).slice(2) });
    var stop = el('input', { type: 'checkbox', id: 'stp' + Math.random().toString(36).slice(2) });
    var order = [], listeners = [];
    function handler(name, phase) {
      return function (e) {
        order.push(name + (phase === 'capture' ? ' (capture)' : ''));
        var box = e.currentTarget;
        var n = order.length;
        setTimeout(function () { box.style.outline = '5px solid #e0245e'; setTimeout(function () { box.style.outline = ''; }, 450); }, n * 450 - 450);
        if (stop.checked && name === 'middle' && phase === 'bubble') e.stopPropagation();
      };
    }
    function wire() {
      listeners.forEach(function (l) { l[0].removeEventListener('click', l[1], l[2]); });
      listeners = [];
      [[outer, 'outer'], [middle, 'middle'], [inner, 'inner']].forEach(function (p) {
        var useCap = capture.checked && p[1] === 'outer';
        var fn = handler(p[1], useCap ? 'capture' : 'bubble');
        p[0].addEventListener('click', fn, useCap);
        listeners.push([p[0], fn, useCap]);
      });
    }
    // collect after the whole click finishes (capture on document, so stopPropagation cannot hide it)
    document.addEventListener('click', function done(e) {
      if (!host.isConnected) { document.removeEventListener('click', done, true); return; }
      if (!outer.contains(e.target)) return;
      setTimeout(function () {
        logEl.innerHTML = '<h4>Order the click was heard</h4>' + order.map(function (t, i) { return '<span class="item">' + (i + 1) + '. ' + esc(t) + '</span>'; }).join('');
        msg.className = 'w-msg ok';
        msg.textContent = order.length === 1 ? 'Only one box heard it.' : 'The click starts at the thing you clicked and then bubbles UP to its parents.';
        order = [];
      }, 0);
    }, true);
    capture.addEventListener('change', wire); wire();
    host.appendChild(el('p', { class: 'w-note', text: 'All three boxes have a click listener. Click any box and watch which ones react, and in what order.' }));
    host.appendChild(outer);
    host.appendChild(el('div', { class: 'w-row' }, [
      el('label', {}, [capture, ' outer listens in the capture phase (goes first, top-down)']),
    ]));
    host.appendChild(el('div', { class: 'w-row' }, [
      el('label', {}, [stop, ' middle calls event.stopPropagation()'])
    ]));
    host.appendChild(logEl); host.appendChild(msg);
  });

  /* ---- regex lab ---- */
  reg('regex-lab', function (host) {
    var pat = el('input', { class: 'w-input', value: '\\d+', 'aria-label': 'pattern', style: 'width:180px' });
    var flags = el('input', { class: 'w-input', value: 'g', 'aria-label': 'flags', style: 'width:60px' });
    var text = el('input', { class: 'w-input', value: 'Order 66 shipped on 2026-11-13 for $25', 'aria-label': 'text to search', style: 'width:100%;max-width:520px', maxlength: '120' });
    var shown = el('div', { class: 'w-code', style: 'white-space:pre-wrap;word-break:break-word;color:#e4e8f5' });
    var list = el('div', { class: 'w-note' });
    var presets = [['numbers', '\\d+'], ['words', '[A-Za-z]+'], ['date', '(\\d{4})-(\\d{2})-(\\d{2})'], ['capital words', '\\b[A-Z]\\w*'], ['money', '\\$\\d+']];
    function draw() {
      var re;
      try { re = new RegExp(pat.value, flags.value.replace(/[^dgimsuy]/g, '').replace(/g/g, '') + 'g'); }
      catch (e) { shown.textContent = text.value; list.textContent = 'This pattern is not valid yet: ' + e.message; return; }
      var s = text.value, out = '', last = 0, n = 0, rows = [];
      var all = Array.from(s.matchAll(re)).slice(0, 100);
      all.forEach(function (m) {
        out += esc(s.slice(last, m.index)) + '<mark class="mark' + (n % 2 ? ' alt' : '') + '" style="color:#1d2233">' + esc(m[0]) + '</mark>';
        last = m.index + m[0].length; n++;
        rows.push('"' + m[0] + '" at ' + m.index + (m.length > 1 ? '   groups: ' + m.slice(1).map(function (g) { return '"' + g + '"'; }).join(', ') : ''));
      });
      shown.innerHTML = out + esc(s.slice(last));
      list.textContent = n ? n + ' match' + (n === 1 ? '' : 'es') + ':  ' + rows.slice(0, 6).join('   |   ') : 'No matches. Try changing the pattern.';
    }
    [pat, flags, text].forEach(function (n) { n.addEventListener('input', draw); });
    host.appendChild(el('p', { class: 'w-note', text: 'Type a pattern and watch the matches light up. Or try one of the ready-made patterns.' }));
    host.appendChild(el('div', { class: 'w-row' }, presets.map(function (p) {
      return el('button', { class: 'pill-btn', type: 'button', text: p[0], onclick: function () { pat.value = p[1]; draw(); } });
    })));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: '/' }), pat, el('span', { class: 'w-label', text: '/' }), flags]));
    host.appendChild(el('div', { class: 'w-row' }, [text]));
    host.appendChild(shown); host.appendChild(list);
    draw();
  });

  /* ---- generator stepper (uses a real generator) ---- */
  reg('generator-stepper', function (host) {
    var lines = ['function* countdown() {', '  yield 3;', '  yield 2;', '  yield 1;', '  return "liftoff";', '}'];
    var lineOf = { 3: 1, 2: 2, 1: 3, liftoff: 4 };
    function* countdown() { yield 3; yield 2; yield 1; return 'liftoff'; }
    var it, code = el('pre', { class: 'w-code' }), out = el('div', { class: 'panel log', style: 'min-height:56px' }), msg = el('div', { class: 'w-msg' });
    var cur = -1;
    function draw(extra) {
      code.innerHTML = lines.map(function (t, k) { return '<span class="line' + (k === cur ? ' on' : '') + '">' + esc(t) + '</span>'; }).join('');
      out.innerHTML = '<h4>What next() gave back</h4>' + (extra || []).map(function (t) { return '<span class="item">' + esc(t) + '</span>'; }).join('');
    }
    var results = [];
    function reset() { it = countdown(); cur = -1; results = []; msg.className = 'w-msg'; msg.textContent = 'The generator has not started. Nothing has run yet.'; draw([]); }
    function next() {
      var r = it.next();
      results.push('{ value: ' + JSON.stringify(r.value) + ', done: ' + r.done + ' }');
      cur = r.value === undefined ? -1 : lineOf[r.value];
      msg.className = 'w-msg ok';
      msg.textContent = r.done
        ? (r.value === undefined ? 'It is finished. It only gives undefined from now on.' : 'return ends the generator: done is true.')
        : 'The function ran until yield, handed out ' + r.value + ', and then PAUSED right there.';
      draw(results);
    }
    host.appendChild(el('p', { class: 'w-note', text: 'A generator can pause in the middle and continue later. Each next() runs it until the next yield.' }));
    host.appendChild(code);
    host.appendChild(codeBox('const it = countdown();   // nothing runs yet'));
    host.appendChild(el('div', { class: 'w-row' }, [el('button', { class: 'btn small primary', type: 'button', text: 'it.next()', onclick: next }), resetBtn(reset)]));
    host.appendChild(msg); host.appendChild(out);
    reset();
  });

})();
