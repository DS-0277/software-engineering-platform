/* Interactive widgets, part C: objects, the page, flows */
(function () {

  /* ---- class blueprint -> objects ---- */
  reg('class-blueprint', function (host) {
    var name = el('input', { class: 'w-input', value: 'Ada', maxlength: '12', 'aria-label': 'name', style: 'width:110px' });
    var age = el('input', { class: 'w-input', value: '36', type: 'number', min: '1', max: '120', 'aria-label': 'age', style: 'width:80px' });
    var box = el('div', { class: 'panels' }), msg = el('div', { class: 'w-msg' });
    var count = 0;
    function make() {
      if (count >= 5) { msg.className = 'w-msg bad'; msg.textContent = 'That is plenty! Press Start again to clear them.'; return; }
      count++;
      var n = name.value.trim() || 'Someone', a = +age.value || 1, id = count;
      var out = el('div', { class: 'w-note', style: 'min-height:22px' });
      box.appendChild(el('div', { class: 'panel' }, [
        el('h4', { text: 'person' + id }),
        el('div', { style: 'font:600 15px var(--mono)', html: 'name: "' + esc(n) + '"<br>age: ' + a }),
        el('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', text: 'person' + id + '.birthday()', onclick: function () {
          a++; this.parentNode.querySelector('div').innerHTML = 'name: "' + esc(n) + '"<br>age: ' + a;
          out.textContent = 'Happy birthday, ' + n + '! Now ' + a + '.';
        } }), out
      ]));
      msg.className = 'w-msg ok';
      msg.textContent = 'new Person("' + n + '", ' + a + ') built a new object from the blueprint.';
    }
    host.appendChild(el('p', { class: 'w-note', text: 'A class is a blueprint. Each new Person(...) builds a separate object with its own data, but the same abilities.' }));
    host.appendChild(codeBox('class Person {\n  constructor(name, age) {\n    this.name = name;\n    this.age = age;\n  }\n  birthday() { this.age++; }\n}'));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'name' }), name, el('span', { class: 'w-label', text: 'age' }), age,
      el('button', { class: 'btn small primary', type: 'button', text: 'new Person(…)', onclick: make }),
      resetBtn(function () { box.innerHTML = ''; count = 0; msg.textContent = ''; })]));
    host.appendChild(box); host.appendChild(msg);
  });

  /* ---- the DOM tree ---- */
  reg('dom-tree', function (host) {
    var uid = 0;
    function node(tag, text, kids, extra) { return { id: ++uid, tag: tag, text: text || '', kids: kids || [], sel: (extra && extra.sel) || tag, attrs: extra && extra.attrs || '' }; }
    var root;
    function build() {
      uid = 0;
      root = node('body', '', [
        node('h1', 'My page', [], { sel: 'h1' }),
        node('ul', '', [node('li', 'Apples', [], { sel: '#list li:nth-child(1)' }), node('li', 'Bread', [], { sel: '#list li:nth-child(2)' })], { sel: '#list', attrs: ' id="list"' }),
        node('p', 'Hello!', [], { sel: '.note', attrs: ' class="note"' })
      ]);
    }
    build();
    var selected = null;
    var treeEl = el('div', { style: 'font:600 15px var(--mono);line-height:1.9' });
    var pageEl = el('div', { style: 'border:2px solid var(--line);border-radius:10px;padding:10px 14px;background:#fff;min-height:120px' });
    var codeEl = el('pre', { class: 'w-code' }), msg = el('div', { class: 'w-msg' });
    function find(n, id, parent) { if (n.id === id) return { n: n, parent: parent }; for (var i = 0; i < n.kids.length; i++) { var r = find(n.kids[i], id, n); if (r) return r; } return null; }
    function drawTree(n, depth, into) {
      var row = el('div', { style: 'padding-left:' + depth * 22 + 'px' }, [
        el('button', { class: 'pill-btn' + (selected === n.id ? ' active' : ''), type: 'button', text: '<' + n.tag + '>' + (n.text ? ' ' + n.text : ''), onclick: function () { selected = n.id; draw(); } })
      ]);
      into.appendChild(row);
      n.kids.forEach(function (k) { drawTree(k, depth + 1, into); });
    }
    function drawPage(n, into) {
      var e;
      if (n.tag === 'body') e = into;
      else {
        e = document.createElement(n.tag);
        if (n.text) e.appendChild(document.createTextNode(n.text));
        if (n.id === selected) e.style.outline = '3px solid #e0245e';
        into.appendChild(e);
      }
      n.kids.forEach(function (k) { drawPage(k, e); });
    }
    function draw() {
      treeEl.innerHTML = ''; pageEl.innerHTML = '';
      drawTree(root, 0, treeEl); drawPage(root, pageEl);
      var f = selected && find(root, selected, null);
      if (f) {
        codeEl.textContent = 'const el = document.querySelector("' + f.n.sel + '");\nel.textContent = "Changed!";\nel.remove();';
      } else {
        codeEl.textContent = '// Click an element in the tree to select it.';
      }
    }
    function change() {
      var f = selected && find(root, selected, null);
      if (!f || f.n.tag === 'body') { msg.className = 'w-msg bad'; msg.textContent = 'Select an element first (not the body).'; return; }
      f.n.text = 'Changed!'; msg.className = 'w-msg ok'; msg.textContent = 'el.textContent changed the text. The page updates instantly.'; draw();
    }
    function removeIt() {
      var f = selected && find(root, selected, null);
      if (!f || !f.parent) { msg.className = 'w-msg bad'; msg.textContent = 'Select an element first (not the body).'; return; }
      f.parent.kids.splice(f.parent.kids.indexOf(f.n), 1); selected = null;
      msg.className = 'w-msg ok'; msg.textContent = 'el.remove() took it out of the tree, and off the page.'; draw();
    }
    function addLi() {
      var ul = root.kids.filter(function (k) { return k.tag === 'ul'; })[0];
      if (!ul) { msg.className = 'w-msg bad'; msg.textContent = 'The list is gone. Press Start again.'; return; }
      ul.kids.push(node('li', 'New item', [], { sel: '#list li:nth-child(' + (ul.kids.length + 1) + ')' }));
      msg.className = 'w-msg ok'; msg.textContent = 'document.createElement("li") + list.append(...) added a new branch.'; draw();
    }
    host.appendChild(el('p', { class: 'w-note', text: 'The DOM is the page as a tree of branches. Click a branch to select it, then change it. The page below is the real result.' }));
    host.appendChild(el('div', { class: 'panels' }, [
      el('div', { class: 'panel' }, [el('h4', { text: 'The tree' }), treeEl]),
      el('div', { class: 'panel' }, [el('h4', { text: 'The page' }), pageEl])
    ]));
    host.appendChild(el('div', { class: 'w-row' }, [
      el('button', { class: 'btn small', type: 'button', text: 'Change its text', onclick: change }),
      el('button', { class: 'btn small', type: 'button', text: 'Remove it', onclick: removeIt }),
      el('button', { class: 'btn small', type: 'button', text: 'Add a list item', onclick: addLi }),
      resetBtn(function () { build(); selected = null; msg.textContent = ''; draw(); })
    ]));
    host.appendChild(codeEl); host.appendChild(msg);
    draw();
  });

  /* ---- Big-O ---- */
  reg('big-o', function (host) {
    var n = el('input', { type: 'range', class: 'w-range', min: '1', max: '40', value: '8', 'aria-label': 'how many items' });
    var rows = el('div'), label = el('div', { class: 'w-label' });
    var kinds = [
      ['O(1)', 'grab by index', function () { return 1; }, '#0f7b55'],
      ['O(log n)', 'binary search', function (n) { return Math.max(1, Math.ceil(Math.log2(n + 1))); }, '#4f46e5'],
      ['O(n)', 'loop once', function (n) { return n; }, '#c98a00'],
      ['O(n²)', 'loop in a loop', function (n) { return n * n; }, '#c0352b']
    ];
    function draw() {
      var N = +n.value;
      label.textContent = 'With ' + N + ' items, the work is:';
      rows.innerHTML = '';
      var max = N * N;
      kinds.forEach(function (k) {
        var v = k[2](N);
        rows.appendChild(el('div', { class: 'bar-row' }, [
          el('span', { class: 'nm', style: 'width:100px', text: k[0] }),
          el('div', { style: 'flex:1;background:#f1f2f7;border-radius:6px;height:22px' }, [el('div', { class: 'bar', style: 'width:' + Math.max(0.5, v / max * 100) + '%;background:' + k[3] })]),
          el('span', { class: 'num', style: 'width:70px;text-align:right', text: v + ' steps' }),
        ]));
        rows.lastChild.title = k[1];
      });
    }
    n.addEventListener('input', draw);
    host.appendChild(el('p', { class: 'w-note', text: 'Slide to make the list bigger. See which kinds of work explode and which stay calm.' }));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'items' }), n]));
    host.appendChild(label); host.appendChild(rows);
    host.appendChild(el('p', { class: 'w-note', text: 'O(1): grab by index · O(log n): halve the search each time · O(n): loop once · O(n²): a loop inside a loop.' }));
    draw();
  });

  /* ---- try / catch / finally order ---- */
  reg('try-order', function (host) {
    var slots = [];
    var zonesBox = el('div', { class: 'zones' }), pool = el('div', { class: 'pool' }), msg = el('div', { class: 'w-msg' });
    host.appendChild(el('p', { class: 'w-note', text: 'This code throws an error. Drag the lines into the order they REALLY print. One line never runs.' }));
    host.appendChild(codeBox('try {\n  console.log("try: start");\n  throw new Error("boom");\n  console.log("try: end");\n} catch (error) {\n  console.log("catch");\n} finally {\n  console.log("finally");\n}\nconsole.log("after");'));
    var defs = [['try: start', 1], ['catch', 2], ['finally', 3], ['after', 4], ['try: end', 'never']];
    var zones = [];
    for (var i = 1; i <= 4; i++) {
      var z = el('div', { class: 'zone', style: 'min-height:56px' }, [el('div', { class: 'zone-title', text: 'prints ' + (i === 1 ? '1st' : i === 2 ? '2nd' : i === 3 ? '3rd' : '4th') })]);
      z._id = i; zones.push(z); zonesBox.appendChild(z);
    }
    var nz = el('div', { class: 'zone', style: 'min-height:56px;border-color:#e3a39e' }, [el('div', { class: 'zone-title', text: 'never runs' })]);
    nz._id = 'never'; zones.push(nz); zonesBox.appendChild(nz);
    var chips = defs.slice().sort(function () { return 0.5 - Math.random(); }).map(function (d) { var c = el('span', { text: d[0] }); c._want = d[1]; pool.appendChild(c); return c; });
    var done = 0;
    makeDnd(chips, zones, function (chip, zone) {
      if (chip.classList.contains('locked')) return;
      var occupied = zone.querySelector('.chip');
      if (chip._want === zone._id && !occupied) {
        chip.classList.add('locked'); zone.appendChild(chip); done++;
        msg.className = 'w-msg ok'; msg.textContent = 'Correct!';
        if (done === 5) msg.textContent = 'All right! After throw, the rest of try is skipped, catch runs, finally ALWAYS runs, and then the code continues.';
      } else {
        chip.classList.remove('shake'); void chip.offsetWidth; chip.classList.add('shake');
        msg.className = 'w-msg bad';
        msg.textContent = chip._want === 'never' ? 'Hint: this line comes after throw inside try. Is it ever reached?' : 'Not there. Follow the code from the top and remember where throw jumps to.';
      }
    });
    host.appendChild(pool); host.appendChild(zonesBox); host.appendChild(msg);
    host.appendChild(el('div', { class: 'w-row' }, [resetBtn(function () { host.innerHTML = ''; VIS.widgets['try-order'](host); })]));
  });

  /* ---- fetch round trip ---- */
  reg('fetch-flow', function (host) {
    var mode = 'ok', step = 0;
    var stage = el('div', { class: 'w-row center', style: 'gap:10px;align-items:stretch;flex-wrap:nowrap' });
    var msg = el('div', { class: 'w-msg' }), code = el('pre', { class: 'w-code' }), modes = el('div', { class: 'w-row' });
    var texts = {
      ok: ['Ready. Press Next to send a request.',
        'fetch(url) sends a REQUEST over the internet. Your code does not freeze: it gets a promise.',
        'The server finds the data.',
        'The server sends back a RESPONSE: status 200 and the data as text.',
        'await fetch finishes. response.ok is true. Then response.json() turns the text into an object.',
        'You have real data to use on your page!'],
      notfound: ['Ready. Press Next to send a request.',
        'fetch(url) sends a REQUEST over the internet.',
        'The server looks, but there is nothing at that address.',
        'The server answers: status 404 (not found).',
        'The promise still RESOLVES, because a response arrived! You must check response.ok yourself.',
        'response.ok is false, so throw an error and show a friendly message.'],
      offline: ['Ready. Press Next to send a request.',
        'fetch(url) tries to send a REQUEST…',
        'The network is down. Nothing reaches the server.',
        'No response ever comes back.',
        'THIS is when the promise REJECTS (network failure). catch runs.',
        'Show a message like "Check your connection".']
    };
    function pill(txt, where, cls) { return '<div style="flex:1;text-align:' + where + '"><span class="chip ' + (cls || '') + '" style="cursor:default;margin:0">' + esc(txt) + '</span></div>'; }
    function draw() {
      var mid = '';
      if (step === 1) mid = pill('→ GET /users', 'center');
      else if (step === 2) mid = pill(' ', 'center');
      else if (step === 3) mid = pill(mode === 'ok' ? '← 200 + data' : mode === 'notfound' ? '← 404' : '✕ nothing', 'center', mode === 'ok' ? 'locked' : '');
      else if (step >= 4) mid = pill(mode === 'ok' ? 'ok ✓ → .json()' : mode === 'notfound' ? 'ok ✗' : 'rejected', 'center', mode === 'ok' ? 'locked' : '');
      else mid = '<div style="flex:1"></div>';
      var srv = step === 2 ? 'background:#fff4dc' : '';
      stage.innerHTML = '<div class="panel" style="flex:0 1 110px;min-width:0;text-align:center"><h4>Your page</h4><div style="font-size:30px">💻</div></div>' + mid +
        '<div class="panel" style="flex:0 1 110px;min-width:0;text-align:center;' + srv + '"><h4>Server</h4><div style="font-size:30px">🗄️</div></div>';
      modes.innerHTML = '';
      [['ok', 'it works'], ['notfound', 'wrong address (404)'], ['offline', 'no internet']].forEach(function (m) {
        modes.appendChild(el('button', { class: 'pill-btn' + (mode === m[0] ? ' active' : ''), type: 'button', text: m[1], onclick: function () { mode = m[0]; step = 0; draw(); } }));
      });
      msg.className = 'w-msg' + (step === 5 ? ' ok' : ''); msg.textContent = texts[mode][step];
      code.textContent = 'try {\n  const response = await fetch("/users");\n  if (!response.ok) throw new Error("Status " + response.status);\n  const users = await response.json();\n} catch (error) {\n  // network failure or our own error\n}';
    }
    host.appendChild(el('p', { class: 'w-note', text: 'Follow one fetch from start to finish. Choose what goes wrong, if anything.' }));
    host.appendChild(modes); host.appendChild(stage);
    host.appendChild(el('div', { class: 'w-row center' }, [
      el('button', { class: 'btn small primary', type: 'button', text: 'Next ▶', onclick: function () { if (step < 5) step++; draw(); } }),
      resetBtn(function () { step = 0; draw(); })
    ]));
    host.appendChild(msg); host.appendChild(code);
    draw();
  });

  /* ---- observer / events ---- */
  reg('observer-demo', function (host) {
    var subs = { Ana: true, Ben: true, Cleo: false };
    var checks = el('div', { class: 'w-row' }), log = el('div', { class: 'panel log', style: 'min-height:60px' }), n = 0;
    function drawChecks() {
      checks.innerHTML = '';
      Object.keys(subs).forEach(function (k) {
        checks.appendChild(el('button', { class: 'pill-btn' + (subs[k] ? ' active' : ''), type: 'button', text: (subs[k] ? '✓ ' : '+ ') + k + (subs[k] ? ' (subscribed)' : ' (click to subscribe)'), onclick: function () { subs[k] = !subs[k]; drawChecks(); } }));
      });
    }
    function publish() {
      n++;
      var names = Object.keys(subs).filter(function (k) { return subs[k]; });
      var rows = names.length ? names.map(function (k) { return k + ' received: "News #' + n + '"'; }) : ['(nobody is subscribed, so nobody hears it)'];
      log.innerHTML = '<h4>publish("News #' + n + '")</h4>' + rows.map(function (t) { return '<span class="item">' + esc(t) + '</span>'; }).join('');
    }
    host.appendChild(el('p', { class: 'w-note', text: 'The Observer pattern: a publisher announces news, and everyone who subscribed gets it. Toggle who is subscribed, then publish.' }));
    host.appendChild(checks);
    host.appendChild(el('div', { class: 'w-row' }, [el('button', { class: 'btn small primary', type: 'button', text: 'newsletter.publish(…)', onclick: publish })]));
    host.appendChild(log);
    drawChecks();
  });

  /* ---- JSON tester ---- */
  reg('json-lab', function (host) {
    var ta = el('textarea', { class: 'w-input', rows: '4', style: 'width:100%;max-width:520px;box-sizing:border-box', 'aria-label': 'JSON text' });
    ta.value = '{"name": "Ada", "age": 36, "langs": ["JS", "Python"]}';
    var out = el('div', { class: 'w-msg' }), shown = el('pre', { class: 'w-code' });
    function draw() {
      try {
        var v = JSON.parse(ta.value);
        out.className = 'w-msg ok'; out.textContent = '✓ Valid JSON. JSON.parse gives you a real ' + (Array.isArray(v) ? 'array' : typeof v) + '.';
        shown.textContent = 'JSON.stringify(value, null, 2):\n' + JSON.stringify(v, null, 2);
      } catch (e) {
        out.className = 'w-msg bad'; out.textContent = '✕ ' + e.message;
        shown.textContent = 'JSON.parse would throw an error here.';
      }
    }
    ta.addEventListener('input', draw);
    host.appendChild(el('p', { class: 'w-note', text: 'JSON is strict. Edit the text below: remove a quote, add a trailing comma, or use single quotes, and see what happens.' }));
    host.appendChild(el('div', { class: 'w-row' }, [
      el('button', { class: 'pill-btn', type: 'button', text: "use single quotes", onclick: function () { ta.value = "{'name': 'Ada'}"; draw(); } }),
      el('button', { class: 'pill-btn', type: 'button', text: 'trailing comma', onclick: function () { ta.value = '{"a": 1,}'; draw(); } }),
      el('button', { class: 'pill-btn', type: 'button', text: 'reset', onclick: function () { ta.value = '{"name": "Ada", "age": 36, "langs": ["JS", "Python"]}'; draw(); } })
    ]));
    host.appendChild(ta); host.appendChild(out); host.appendChild(shown);
    draw();
  });

  /* ---- reference vs copy ---- */
  reg('reference-demo', function (host) {
    var copyMode = false, data, a, b;
    var scene = el('div'), code = el('pre', { class: 'w-code' }), msg = el('div', { class: 'w-msg' });
    function reset() { a = [1, 2, 3]; b = null; copyMode = false; msg.textContent = ''; draw(); }
    function arrBox(arr, name) {
      return '<div style="display:inline-block;margin:6px"><div class="cells">' + arr.map(function (v, i) { return '<div class="cell"><div class="v">' + v + '</div><div class="i">' + i + '</div></div>'; }).join('') + '</div><div class="w-label">' + name + '</div></div>';
    }
    function draw() {
      var html = '';
      if (b === null) {
        html = '<div class="w-row"><span class="chip locked" style="cursor:default">a</span><span>→</span>' + arrBox(a, 'array in memory') + '</div>';
        code.textContent = 'const a = [1, 2, 3];';
      } else if (b === a) {
        html = '<div class="w-row"><span class="chip locked" style="cursor:default">a</span><span class="chip locked" style="cursor:default">b</span><span>→</span>' + arrBox(a, 'ONE array, two names') + '</div>';
        code.textContent = 'const a = [1, 2, 3];\nconst b = a;        // b is NOT a copy\nb.push(4);\nconsole.log(a);     // [' + a.join(', ') + ']';
      } else {
        html = '<div class="w-row"><span class="chip locked" style="cursor:default">a</span><span>→</span>' + arrBox(a, 'array 1') + '</div><div class="w-row"><span class="chip locked" style="cursor:default">b</span><span>→</span>' + arrBox(b, 'array 2 (a real copy)') + '</div>';
        code.textContent = 'const a = [1, 2, 3];\nconst b = [...a];   // a real copy\nb.push(4);\nconsole.log(a);     // [' + a.join(', ') + ']';
      }
      scene.innerHTML = html;
    }
    function makeB(copy) { b = copy ? a.slice() : a; draw(); msg.className = 'w-msg'; msg.textContent = copy ? 'b is a separate copy.' : 'b is just another name for the same array.'; }
    function push() {
      if (b === null) { msg.className = 'w-msg bad'; msg.textContent = 'Create b first.'; return; }
      b.push(4); draw();
      msg.className = 'w-msg ' + (b === a ? 'bad' : 'ok');
      msg.textContent = b === a ? 'Look! a changed too, because they are the same array.' : 'a stayed the same. Copies are safe to change.';
    }
    host.appendChild(el('p', { class: 'w-note', text: 'Objects and arrays are shared, not copied, when you assign them. Try both ways.' }));
    host.appendChild(el('div', { class: 'w-row' }, [
      el('button', { class: 'btn small', type: 'button', text: 'const b = a', onclick: function () { makeB(false); } }),
      el('button', { class: 'btn small', type: 'button', text: 'const b = [...a]', onclick: function () { makeB(true); } }),
      el('button', { class: 'btn small primary', type: 'button', text: 'b.push(4)', onclick: push }),
      resetBtn(reset)
    ]));
    host.appendChild(scene); host.appendChild(code); host.appendChild(msg);
    reset();
  });

  /* ---- == vs === lab ---- */
  reg('compare-lab', function (host) {
    var vals = [['5', '5'], ['"5"', '"5"'], ['0', '0'], ['""', '""'], ['true', 'true'], ['1', '1'], ['null', 'null'], ['undefined', 'undefined']];
    function val(k) { return (new Function('return ' + vals[k][1]))(); }
    var sa = el('select', { class: 'w-input', 'aria-label': 'left value' }), sb = el('select', { class: 'w-input', 'aria-label': 'right value' });
    vals.forEach(function (v, i) { sa.appendChild(el('option', { value: i, text: v[0] })); sb.appendChild(el('option', { value: i, text: v[0] })); });
    sa.value = '0'; sb.value = '1';
    var res = el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:10px' });
    function draw() {
      var a = val(+sa.value), b = val(+sb.value);
      var la = vals[+sa.value][0], lb = vals[+sb.value][0];
      res.innerHTML = '';
      [['==', a == b, 'loose: converts types first'], ['===', a === b, 'strict: the type must match too']].forEach(function (r) {
        res.appendChild(el('div', { class: 'panel', style: 'text-align:center;border-color:' + (r[1] ? '#0f7b55' : '#c0352b') }, [
          el('h4', { text: la + ' ' + r[0] + ' ' + lb }),
          el('div', { style: 'font:800 26px var(--mono);color:' + (r[1] ? '#0f7b55' : '#c0352b'), text: String(r[1]) }),
          el('div', { class: 'w-note', text: r[2] })
        ]));
      });
    }
    sa.addEventListener('change', draw); sb.addEventListener('change', draw);
    host.appendChild(el('p', { class: 'w-note', text: 'Pick two values. See how == (loose) and === (strict) judge them. Try "5" and 5, or null and undefined.' }));
    host.appendChild(el('div', { class: 'w-row center' }, [sa, el('span', { class: 'w-label', text: 'compared with' }), sb]));
    host.appendChild(res);
    host.appendChild(el('p', { class: 'w-note', text: 'Rule of thumb: always use ===. It never surprises you.' }));
    draw();
  });

})();
