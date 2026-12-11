/* Interactive widgets, part L: chapter 12, the new capstones */
(function () {
  'use strict';

  var INK = 0x4f46e5, OK = 0x0f7b55, BAD = 0xc0352b, GOLD = 0xc98a00, SOFT = 0xdfe3f7;
  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- capstone 4: one tick of the snake game, state in, state out ---- */
  reg('snake-sim', function (host) {
    var W = 8, H = 6;
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
    var foods = [[5, 2], [6, 4], [1, 4], [2, 1], [6, 1], [3, 3]];
    var g;
    function reset() { g = { snake: [[2, 2], [1, 2], [0, 2]], dir: 'right', food: foods[0], fi: 0, score: 0, over: false, last: 'A new game. The state is a plain object: snake (head first), direction, food, score.' }; draw(); }
    var board = el('div', { class: 'w-grid', style: 'grid-template-columns:repeat(' + W + ',34px);gap:3px;margin:8px 0' });
    var state = el('pre', { class: 'w-code' });
    var msg = el('div', { class: 'w-msg' });
    function turn(d) {
      if (g.over) return;
      if (d === OPP[g.dir]) { g.last = 'turn("' + d + '") ignored: a snake cannot reverse into itself.'; draw(); return; }
      g.dir = d; g.last = 'Direction is now "' + d + '". Nothing moves until the next step.'; draw();
    }
    function step() {
      if (g.over) return;
      var h = g.snake[0], v = DIRS[g.dir];
      var nh = [h[0] + v[0], h[1] + v[1]];
      var eats = nh[0] === g.food[0] && nh[1] === g.food[1];
      var body = eats ? g.snake : g.snake.slice(0, -1);
      if (nh[0] < 0 || nh[1] < 0 || nh[0] >= W || nh[1] >= H) { g.over = true; g.last = 'step(): the new head [' + nh + '] is off the board. Game over.'; draw(); return; }
      if (body.some(function (p) { return p[0] === nh[0] && p[1] === nh[1]; })) { g.over = true; g.last = 'step(): the new head hits the body. Game over.'; draw(); return; }
      g.snake = [nh].concat(body);
      if (eats) {
        g.score++;
        var fi = g.fi;
        do { fi = (fi + 1) % foods.length; } while (g.snake.some(function (p) { return p[0] === foods[fi][0] && p[1] === foods[fi][1]; }));
        g.fi = fi; g.food = foods[fi];
        g.last = 'step(): the head lands on food, so the tail stays (the snake grows) and new food is placed on a free cell.';
      } else g.last = 'step(): add a new head in the direction of travel, drop the last tail cell.';
      draw();
    }
    function draw() {
      board.innerHTML = '';
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var i = -1;
        g.snake.forEach(function (p, k) { if (p[0] === x && p[1] === y && i < 0) i = k; });
        var isFood = g.food[0] === x && g.food[1] === y;
        var style = 'min-width:34px;height:34px;font-size:12px;';
        if (i === 0) style += 'background:' + (g.over ? '#c0352b' : '#3a3f8f') + ';border-color:transparent;color:#fff';
        else if (i > 0) style += 'background:#8f87ff;border-color:transparent;color:#fff';
        else if (isFood) style += 'background:#fdf0cf;border-color:#c98a00';
        board.appendChild(el('div', { class: 'w-cell', style: style, text: i === 0 ? 'H' : i > 0 ? String(i) : isFood ? '●' : '' }));
      }
      state.textContent = '{\n  snake: ' + JSON.stringify(g.snake) + ',\n  direction: "' + g.dir + '",\n  food: ' + JSON.stringify(g.food) + ',\n  score: ' + g.score + ', over: ' + g.over + '\n}';
      msg.className = 'w-msg' + (g.over ? ' bad' : '');
      msg.textContent = g.last;
    }
    host.appendChild(el('div', { class: 'w-row' }, [
      btn('↑', function () { turn('up'); }), btn('↓', function () { turn('down'); }), btn('←', function () { turn('left'); }), btn('→', function () { turn('right'); }),
      btn('step() ▶', step, true), resetBtn(reset)
    ]));
    host.appendChild(board);
    host.appendChild(state);
    host.appendChild(msg);
    reset();
  });

  /* ---- capstone 5: debounced autosave, keystrokes vs saves ---- */
  reg('autosave-timeline', function (host) {
    var DELAY = 1000, SPAN = 6000;
    var keys = [], saves = [], t = 0, timer = null, pending = false;
    var track = el('div', { style: 'position:relative;height:96px;border:1px solid #d7dbf0;border-radius:8px;background:#fafbff;margin:8px 0;overflow:hidden' });
    var msg = el('div', { class: 'w-msg' });
    function at(ms) { return (16 + ms / SPAN * 82).toFixed(2) + '%'; }
    function width(ms) { return (ms / SPAN * 82).toFixed(2) + '%'; }
    function draw() {
      track.innerHTML = '';
      track.appendChild(el('div', { class: 'w-label', style: 'position:absolute;left:6px;top:26px', text: 'keystrokes' }));
      track.appendChild(el('div', { class: 'w-label', style: 'position:absolute;left:6px;top:68px', text: 'saves' }));
      keys.forEach(function (k) { track.appendChild(el('div', { style: 'position:absolute;top:26px;width:4px;height:18px;border-radius:2px;background:#4f46e5;left:' + at(k) })); });
      if (pending) track.appendChild(el('div', { style: 'position:absolute;top:30px;height:10px;background:rgba(201,138,0,.25);left:' + at(keys[keys.length - 1]) + ';width:' + width(DELAY) }));
      saves.forEach(function (s) { track.appendChild(el('div', { style: 'position:absolute;top:70px;width:14px;height:14px;border-radius:50%;background:#0f7b55;margin-left:-5px;left:' + at(s) })); });
      track.appendChild(el('div', { style: 'position:absolute;top:0;bottom:0;width:2px;background:#c0352b;left:' + at(t) }));
      msg.textContent = keys.length + (keys.length === 1 ? ' keystroke, ' : ' keystrokes, ') + saves.length + (saves.length === 1 ? ' save.' : ' saves.') + (pending ? ' A save is waiting: it fires 1 s after the last keystroke unless you type again.' : keys.length ? ' Without debounce there would have been ' + keys.length + ' saves.' : ' Type, pause, type again.');
    }
    function tick() {
      t += 100;
      if (pending && t - keys[keys.length - 1] >= DELAY) { pending = false; saves.push(t); }
      if (t >= SPAN) { clearInterval(timer); timer = null; }
      draw();
    }
    function type() {
      if (!timer && t < SPAN) timer = setInterval(tick, 100);
      if (t >= SPAN) return;
      keys.push(t); pending = true; draw();
    }
    function reset() { if (timer) clearInterval(timer); timer = null; keys = []; saves = []; t = 0; pending = false; draw(); }
    host.appendChild(el('div', { class: 'w-row' }, [btn('Type a key', type, true), btn('Type 5 quickly', function () { for (var i = 0; i < 5; i++) setTimeout(type, i * 120); }), resetBtn(reset)]));
    host.appendChild(track);
    host.appendChild(msg);
    host._cleanup = reset;
    draw();
  });

  /* ---- capstone 6: cells and their dependencies, in 3D ---- */
  reg('sheet-deps-3d', function (host) {
    var cells = {
      A1: { pos: [-4.5, -1.6, 0], input: '5' }, A2: { pos: [0, -1.6, 0.4], input: '7' }, A3: { pos: [4.5, -1.6, 0], input: '3' },
      B1: { pos: [-1.5, 1.2, 0], input: '=SUM(A1:A3)', deps: ['A1', 'A2', 'A3'] },
      C1: { pos: [-4, 4, 0], input: '=B1 * 2', deps: ['B1'] },
      C2: { pos: [3, 4, 0], input: '=B1 / A2', deps: ['B1', 'A2'] }
    };
    var cycle = false, selected = null, busy = false;
    var out = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    var cycBtn = btn('Make A1 = C1 (a cycle)', function () { cycle = !cycle; cycBtn.textContent = cycle ? 'Undo the cycle' : 'Make A1 = C1 (a cycle)'; selected = null; draw(); });
    host.appendChild(row);
    var S = scene3d(host, { distance: 16, lookY: 1.2, rotX: 0.2, hint: 'Drag to turn · arrows point from a cell to the cells that use it' });
    host.appendChild(out);
    if (!S) return;
    function value(name, seen) {
      var c = cells[name];
      var input = name === 'A1' && cycle ? '=C1' : c.input;
      if (input.charAt(0) !== '=') return Number(input);
      if (seen.indexOf(name) >= 0) return '#CYCLE!';
      seen = seen.concat([name]);
      var deps = name === 'A1' ? ['C1'] : c.deps;
      var vals = deps.map(function (d) { return value(d, seen); });
      if (vals.some(function (v) { return typeof v === 'string'; })) return '#CYCLE!';
      if (name === 'A1') return vals[0];
      if (name === 'B1') return vals[0] + vals[1] + vals[2];
      if (name === 'C1') return vals[0] * 2;
      return Math.round(vals[0] / vals[1] * 100) / 100;
    }
    function depsOf(n) { return n === 'A1' ? (cycle ? ['C1'] : []) : cells[n].deps || []; }
    function users(n) { return Object.keys(cells).filter(function (k) { return depsOf(k).indexOf(n) >= 0; }); }
    function affected(n) {
      var seen = [], stack = [n];
      while (stack.length) users(stack.pop()).forEach(function (u) { if (seen.indexOf(u) < 0) { seen.push(u); stack.push(u); } });
      return seen;
    }
    function draw() {
      S.clear();
      var hit = selected ? affected(selected) : [];
      Object.keys(cells).forEach(function (n) {
        var c = cells[n], v = value(n, []);
        var color = typeof v === 'string' ? BAD : n === selected ? GOLD : hit.indexOf(n) >= 0 ? OK : depsOf(n).length ? INK : 0x8f87ff;
        var b = S.box(1.9, 0.9, 1.1, color);
        b.position.set(c.pos[0], c.pos[1], c.pos[2]);
        S.label(n + ' = ' + v, [c.pos[0], c.pos[1] + 0.85, c.pos[2]], 'small');
        S.label(n === 'A1' && cycle ? '=C1' : c.input, [c.pos[0], c.pos[1] - 0.85, c.pos[2]], 'small');
      });
      Object.keys(cells).forEach(function (n) {
        depsOf(n).forEach(function (d) {
          var a = cells[d].pos, b = cells[n].pos;
          var A = new S.THREE.Vector3(a[0], a[1], a[2]), B = new S.THREE.Vector3(b[0], b[1], b[2]);
          var dir = B.clone().sub(A).normalize();
          S.arrow(A.clone().add(dir.clone().multiplyScalar(1.1)), B.clone().sub(dir.clone().multiplyScalar(1.1)), cycle && (n === 'A1' || d === 'A1') ? BAD : 0x7d86ad);
        });
      });
      row.innerHTML = '';
      row.appendChild(el('span', { class: 'w-label', text: 'Edit a cell:' }));
      Object.keys(cells).forEach(function (n) { row.appendChild(el('span', { class: 'w-chip' + (n === selected ? ' on' : ''), text: n, onclick: function () { selected = n; draw(); } })); });
      row.appendChild(cycBtn);
      if (cycle) out.textContent = 'A1 now uses C1, C1 uses B1, and B1 uses A1: a loop. Evaluating any of them would come back to a cell that is still being evaluated, so the engine reports #CYCLE! instead of recursing forever.';
      else if (selected) out.textContent = 'Changing ' + selected + (hit.length ? ' means recalculating ' + hit.join(', ') + ' (green), in dependency order. Every other cell keeps its value.' : ' affects no other cell: nothing uses it.');
      else out.textContent = 'Each formula depends on other cells, so the sheet is a graph. Pick a cell to see which cells must be recalculated when it changes.';
    }
    draw();
  });

  /* ---- interview prep: predict the output ---- */
  reg('predict-output', function (host) {
    var Q = [
      { topic: 'Event loop', code: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");',
        options: ['A B C D', 'A D C B', 'A D B C', 'A C D B'], answer: 1,
        why: 'Synchronous code runs first (A, D). Then every microtask (the promise callback, C). Only then the next macrotask (the timer, B).' },
      { topic: 'Closures in loops', code: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i));\n}',
        options: ['0 1 2', '3 3 3', '2 2 2', 'undefined x3'], answer: 1,
        why: 'var makes one shared i for the whole loop. By the time the timers run, the loop has finished and i is 3. With let, each iteration gets its own i and you see 0 1 2.' },
      { topic: 'this', code: 'const user = {\n  name: "Ada",\n  hi() { return this.name; }\n};\nconst hi = user.hi;\nconsole.log(hi());',
        options: ['"Ada"', 'undefined (or a TypeError in strict mode)', '"hi"', 'null'], answer: 1,
        why: 'this is decided by how a normal function is called. hi() has no object before the dot, so this is undefined in strict mode (modules and classes) and the global object otherwise.' },
      { topic: 'Coercion', code: 'console.log([] + {});\nconsole.log(1 + "2" - 1);\nconsole.log([] == false);',
        options: ['"[object Object]", 11, true', 'error', '"{}", "121", false', '0, 2, true'], answer: 0,
        why: '[] + {} turns both into strings: "" + "[object Object]". 1 + "2" is "12" (string join), then - 1 forces a number: 11. [] == false converts both sides to 0, so it is true.' },
      { topic: 'Hoisting', code: 'console.log(typeof f, typeof g);\nfunction f() {}\nvar g = function () {};',
        options: ['"function" "function"', '"function" "undefined"', '"undefined" "undefined"', 'ReferenceError'], answer: 1,
        why: 'A function declaration is hoisted with its body. var g is hoisted too, but only as undefined: the function is assigned when that line runs.' },
      { topic: 'Async and await', code: 'async function run() {\n  console.log(1);\n  await null;\n  console.log(3);\n}\nrun();\nconsole.log(2);',
        options: ['1 2 3', '1 3 2', '2 1 3', '3 2 1'], answer: 0,
        why: 'An async function runs synchronously until its first await. The rest of it continues later as a microtask, after the current synchronous code (2).' }
    ];
    var at = 0, chosen = null, score = 0, answered = {};
    var head = el('div', { class: 'w-row' });
    var code = el('pre', { class: 'w-code', style: 'margin:8px 0;white-space:pre' });
    var opts = el('div', { class: 'w-row', style: 'flex-wrap:wrap' });
    var msg = el('div', { class: 'w-msg' });
    function draw() {
      var q = Q[at];
      head.innerHTML = '';
      head.appendChild(el('span', { class: 'w-label', text: 'Question ' + (at + 1) + ' of ' + Q.length + ' · ' + q.topic }));
      head.appendChild(btn('◀', function () { if (at > 0) { at--; chosen = answered[at]; draw(); } }));
      head.appendChild(btn('Next ▶', function () { if (at < Q.length - 1) { at++; chosen = answered[at]; draw(); } }, true));
      head.appendChild(resetBtn(function () { at = 0; chosen = null; score = 0; answered = {}; draw(); }));
      code.textContent = q.code;
      opts.innerHTML = '';
      q.options.forEach(function (o, k) {
        var done = !(chosen === undefined || chosen === null);
        var st = !done ? '' : k === q.answer ? 'background:#0f7b55;border-color:#0f7b55;color:#fff' : k === chosen ? 'background:#c0352b;border-color:#c0352b;color:#fff' : 'opacity:.55';
        opts.appendChild(el('span', { class: 'w-chip', style: st, text: o, onclick: function () {
          if (answered[at] !== undefined) return;
          answered[at] = k; chosen = k; if (k === q.answer) score++; draw();
        } }));
      });
      if (chosen === undefined || chosen === null) { msg.className = 'w-msg'; msg.textContent = 'What does it print? Pick an answer.'; }
      else {
        msg.className = 'w-msg' + (chosen === q.answer ? ' ok' : ' bad');
        msg.textContent = (chosen === q.answer ? 'Right. ' : 'Not quite. ') + q.why + '  Score: ' + score + ' / ' + Object.keys(answered).length + '.';
      }
    }
    host.appendChild(head);
    host.appendChild(code);
    host.appendChild(opts);
    host.appendChild(msg);
    draw();
  });
})();
