/*
 * Computer Fundamentals course, chapter 12 widgets (Translators, compilers and interpreters).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function svgOpen(w, h, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + label + '">';
  }
  function row() { return el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }); }
  function input(value, label) { return el('input', { type: 'text', value: value, 'aria-label': label, style: 'flex:1;min-width:200px;font:14px var(--mono);padding:8px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' }); }
  function pre(text) { return '<pre style="margin:6px 0 0;background:#3a2c20;color:#f1dfc0;border-radius:10px;padding:10px 12px;font:12.5px/1.5 var(--mono);white-space:pre-wrap">' + esc(text) + '</pre>'; }

  /* shared: a small lexer and recursive-descent parser for + - * / ( ) with names and numbers */
  function lex(text) {
    var out = [], i = 0;
    while (i < text.length) {
      var c = text[i];
      if (c === ' ') { i++; continue; }
      var m = text.slice(i).match(/^(\d+(\.\d+)?|[A-Za-z_]\w*|[-+*\/()])/);
      if (!m) throw new Error('Lexer: unexpected character "' + c + '" at position ' + (i + 1));
      var t = m[0], type = /^\d/.test(t) ? 'num' : /^[A-Za-z_]/.test(t) ? 'name' : t === '(' || t === ')' ? 'paren' : 'op';
      out.push({ type: type, value: t }); i += t.length;
    }
    return out;
  }
  function parse(tokens) {
    var p = 0;
    function peek() { return tokens[p]; }
    function expr() { var n = term(); while (peek() && (peek().value === '+' || peek().value === '-')) { var op = tokens[p++].value; n = { op: op, left: n, right: term() }; } return n; }
    function term() { var n = factor(); while (peek() && (peek().value === '*' || peek().value === '/')) { var op = tokens[p++].value; n = { op: op, left: n, right: factor() }; } return n; }
    function factor() {
      var t = tokens[p++];
      if (!t) throw new Error('Parser: the expression ends too early');
      if (t.type === 'num') return { num: +t.value };
      if (t.type === 'name') return { name: t.value };
      if (t.value === '(') { var n = expr(); if (!peek() || peek().value !== ')') throw new Error('Parser: missing ")"'); p++; return n; }
      throw new Error('Parser: did not expect "' + t.value + '" here');
    }
    var tree = expr();
    if (p < tokens.length) throw new Error('Parser: did not expect "' + tokens[p].value + '" here');
    return tree;
  }
  var TOKCOL = { num: '#4f86b8', name: '#3f9a8f', op: '#d9703c', paren: '#8a5a9a' };

  /* -------------------------------------------------- 12.1 the ladder of languages, in 3D */
  reg('language-ladder-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 15, lookY: 2.2, height: 340, rotX: 0.3, rotY: -0.6, hint: 'Drag to turn. Click a step, or pick a program.' });
    var ctr = row(), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(out);
    var LV = [
      ['Machine code', C.walnut, 'The CPU runs these numbers directly.'],
      ['Assembly', C.plum, 'One line per machine instruction, with names.'],
      ['C (a systems language)', C.lake, 'Compiled ahead of time to machine code.'],
      ['Python (a high-level language)', C.teal, 'Run by an interpreter; the shortest to write.']
    ];
    var PROGS = {
      'Add two numbers': ['104 305 900 000 020 022', 'LOAD a\nADD b\nOUT\nHALT\na DAT 20\nb DAT 22', 'int a = 20, b = 22;\nprintf("%d\\n", a + b);', 'a, b = 20, 22\nprint(a + b)'],
      'Count down from 3': ['107 900 408 207 606 501 000 003 001', '      LOAD n\nloop  OUT\n      SUB one\n      STORE n\n      JZ done\n      JUMP loop\ndone  HALT\nn     DAT 3\none   DAT 1', 'for (int n = 3; n > 0; n--)\n    printf("%d\\n", n);', 'for n in range(3, 0, -1):\n    print(n)']
    };
    var prog = 'Add two numbers', sel = 3, blocks = [];
    if (S) {
      LV.forEach(function (l, i) {
        var b = S.box(6 - i * 0.9, 0.8, 3.6 - i * 0.5, l[1]); b.position.set(i * 0.5, 0.4 + i * 1.2, 0); blocks.push(b);
        S.label(l[0], [-(6 - i * 0.9) / 2 + i * 0.5 + 0.2, 0.95 + i * 1.2, 1.9 - i * 0.25], 'cf-lab');
      });
      CFV.picker(S, blocks.map(function (b, i) { return { obj: b, id: i }; }), function (i) { sel = i; paint(); });
    }
    function paint() {
      blocks.forEach(function (b, i) { CFV.fade(b, i === sel ? 1 : 0.45); });
      if (typeof pb !== 'undefined') { pb.forEach(function (x) { x[1].classList.toggle('primary', x[0] === prog); }); lb.forEach(function (b, i) { b.style.outline = i === sel ? '2px solid #c8611f' : ''; }); }
      var code = PROGS[prog][sel], lines = code.split('\n').length;
      CFV.card(out, { title: LV[sel][0] + ': ' + prog, color: CFV.hex(LV[sel][1]), html: '<small>' + esc(LV[sel][2]) + '</small>' + pre(code), rows: [['Lines you write', sel === 0 ? 'none: these are the numbers in memory' : lines]] });
    }
    var pb = Object.keys(PROGS).map(function (k) { var b = btn(k, function () { prog = k; paint(); }); ctr.appendChild(b); return [k, b]; });
    var lb = LV.map(function (l, i) { var b = btn(l[0].split(' (')[0], function () { sel = i; paint(); }); ctr.appendChild(b); return b; });
    paint();
  });

  /* -------------------------------------------------- 12.1 compiled vs interpreted vs JIT, as a race */
  reg('translate-race', function (host) {
    var work = 50, runs = 1;
    var sl = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    SD.slider(sl, { label: 'Work per run (million loop steps)', min: 1, max: 500, step: 1, value: work }, function (v) { work = v; paint(); });
    SD.slider(sl, { label: 'How many times the program is run', min: 1, max: 20, step: 1, value: runs }, function (v) { runs = v; paint(); });
    function paint() {
      // seconds: compile once 4 s; compiled 1 ns per step; interpreter 40 ns; JIT: 0.3 s warm-up at interpreter speed then 2 ns
      var M = work * 1e6;
      var comp = 4 + runs * M * 1e-9, interp = runs * M * 40e-9;
      var jitOne = Math.min(M, 0.3 / 40e-9) * 40e-9 + Math.max(0, M - 0.3 / 40e-9) * 2e-9, jit = runs * (jitOne + 0.05);
      var R = [['Compiled ahead of time (C)', comp, '#4f86b8', 4], ['Interpreted (plain bytecode)', interp, '#c96f8a', 0], ['JIT (Java, JavaScript)', jit, '#3f9a8f', 0]];
      var mx = Math.max(comp, interp, jit), s = svgOpen(640, 170, 'Total time race');
      R.forEach(function (r, i) {
        var y = 22 + i * 46, w = r[1] / mx * 350;
        s += '<text x="10" y="' + (y + 18) + '" style="font:700 11.5px var(--sans);fill:#3b2a1a">' + r[0] + '</text>';
        if (r[3]) { var cw = r[3] / mx * 350; s += '<rect x="200" y="' + (y + 4) + '" width="' + cw + '" height="22" rx="4" fill="#d9a53b"/>'; s += '<rect x="' + (200 + cw) + '" y="' + (y + 4) + '" width="' + Math.max(1, w - cw) + '" height="22" rx="4" fill="' + r[2] + '"/>'; }
        else s += '<rect x="200" y="' + (y + 4) + '" width="' + Math.max(1, w) + '" height="22" rx="4" fill="' + r[2] + '"/>';
        s += '<text x="' + (206 + w) + '" y="' + (y + 20) + '" style="font:700 11px var(--mono);fill:#3b2a1a">' + (r[1] < 10 ? r[1].toFixed(2) : r[1].toFixed(0)) + ' s</text>';
      });
      s += '<rect x="200" y="160" width="12" height="8" fill="#d9a53b"/><text x="216" y="168" style="font:600 10px var(--sans);fill:#7c5a33">yellow = the one-off compile step (4 s here)</text>';
      pic.innerHTML = s + '</svg>';
      var win = R.slice().sort(function (a, b) { return a[1] - b[1]; })[0][0];
      SD.stats(stats, [['Fastest overall', win.split(' (')[0]], ['Interpreted vs compiled', (interp / comp).toFixed(1) + '× the time']]);
      note.innerHTML = 'A made-up but typical model: compiling takes 4 seconds once; compiled code does a loop step in 1 ns, an interpreter in 40 ns, and a JIT interprets for the first 0.3 s, then runs at 2 ns. Small jobs favour starting at once; big or repeated jobs repay the compile step.';
    }
    paint();
  });

  /* -------------------------------------------------- 12.2 a two-pass assembler, step by step */
  reg('assembler-stepper', function (host) {
    var CFK = window.CFKIT;
    var SRC = '      LOAD n\nloop  OUT\n      SUB one\n      STORE n\n      JZ done\n      JUMP loop\ndone  HALT\nn     DAT 3\none   DAT 1';
    var lines = SRC.split('\n'), stage = 0, k = -1, table = {}, words = [], outputs = null;
    var ctr = row(), pic = el('div'), out = el('div');
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(out);
    var OPS = ['HALT', 'LOAD', 'STORE', 'ADD', 'SUB', 'JUMP', 'JZ', 'JNEG', 'IN', 'OUT'];
    function parts(l) { var p = l.trim().split(/\s+/); var lab = OPS.indexOf(p[0]) < 0 && p[0] !== 'DAT' ? p.shift() : null; return { lab: lab, op: p[0], arg: p[1] }; }
    function step() {
      outputs = null;
      if (stage === 0) { k++; var p = parts(lines[k]); if (p.lab) table[p.lab] = k; if (k === lines.length - 1) { stage = 1; k = -1; } }
      else if (stage === 1) {
        k++; var q = parts(lines[k]), w;
        if (q.op === 'DAT') w = +q.arg; else if (['HALT', 'IN', 'OUT'].indexOf(q.op) >= 0) w = OPS.indexOf(q.op) * 100; else w = OPS.indexOf(q.op) * 100 + (/^\d+$/.test(q.arg) ? +q.arg : table[q.arg]);
        words.push(w); if (k === lines.length - 1) stage = 2;
      }
      paint();
    }
    function reset() { stage = 0; k = -1; table = {}; words = []; outputs = null; paint(); }
    ctr.appendChild(btn('Step', step, true));
    ctr.appendChild(btn('Finish this pass', function () { var s = stage; while (stage === s && stage < 2) step(); }));
    ctr.appendChild(btn('Run on the toy computer', function () { if (stage < 2) { while (stage < 2) step(); } outputs = CFK.run(words).outputs; paint(); }));
    ctr.appendChild(btn('Reset', reset));
    function paint() {
      var s = svgOpen(640, 40 + lines.length * 28, 'Assembler passes');
      s += '<text x="20" y="22" style="font:700 11px var(--sans);fill:#7c5a33">ADDR   SOURCE</text><text x="330" y="22" style="font:700 11px var(--sans);fill:#7c5a33">MACHINE CODE</text>';
      lines.forEach(function (l, i) {
        var y = 32 + i * 28, on = i === k;
        s += '<rect x="12" y="' + y + '" width="300" height="24" rx="6" fill="' + (on ? (stage === 0 ? '#f0d0a8' : '#cfe3dc') : '#efe2ca') + '" stroke="' + (on ? '#c8611f' : '#dfc9a6') + '"/>';
        s += '<text x="20" y="' + (y + 16.5) + '" style="font:700 12px var(--mono);fill:#3b2a1a;white-space:pre">' + (i < 10 ? '0' : '') + i + '     ' + esc(l.trim().replace(/\s+/g, ' ')) + '</text>';
        if (words[i] != null) s += '<rect x="330" y="' + y + '" width="70" height="24" rx="6" fill="#3f9a8f"/><text x="365" y="' + (y + 16.5) + '" text-anchor="middle" style="font:700 12.5px var(--mono);fill:#fbf3e4">' + String(words[i]).padStart(3, '0') + '</text>';
      });
      var keys = Object.keys(table);
      s += '<text x="440" y="22" style="font:700 11px var(--sans);fill:#7c5a33">SYMBOL TABLE</text>';
      keys.forEach(function (key, i) { s += '<rect x="440" y="' + (32 + i * 28) + '" width="170" height="24" rx="6" fill="#e9d2ea" stroke="#b996bd"/><text x="452" y="' + (48.5 + i * 28) + '" style="font:700 12px var(--mono);fill:#4a2d52">' + esc(key) + ' → ' + table[key] + '</text>'; });
      pic.innerHTML = s + '</svg>';
      var msg = stage === 0 ? (k < 0 ? 'Pass 1 has not started. Press Step: the assembler walks the lines counting addresses and writes every label into the symbol table.' : 'Pass 1, line ' + k + ': ' + (parts(lines[k]).lab ? 'found the label "' + parts(lines[k]).lab + '", so it records address ' + k + '.' : 'no label here; just count the address.'))
        : stage === 1 ? (k < 0 ? 'Pass 1 is done: every label has an address. Pass 2 can now turn each line into a number, even jumps to labels further down.' : 'Pass 2, line ' + k + ': ' + esc(parts(lines[k]).op) + (parts(lines[k]).arg ? ' ' + esc(parts(lines[k]).arg) : '') + ' becomes ' + words[k] + '.')
        : 'Done: 9 numbers of machine code.' + (outputs ? ' The toy computer ran them and printed ' + outputs.join(', ') + '.' : ' Press "Run on the toy computer".');
      CFV.card(out, { title: stage === 0 ? 'Pass 1: build the symbol table' : stage === 1 ? 'Pass 2: emit machine code' : 'Assembled', color: stage === 0 ? '#d9703c' : '#3f9a8f', html: '<small>' + msg + '</small>' });
    }
    paint();
  });

  /* -------------------------------------------------- 12.3 tokens and the syntax tree */
  function treeSvg(tree, hi) {
    var nodes = [], edges = [], depth = 0, col = 0;
    (function lay(n, d) {
      depth = Math.max(depth, d);
      if (n.op) { var l = lay(n.left, d + 1), me = { n: n, d: d }; nodes.push(me); var r = lay(n.right, d + 1); me.x = (l.x + r.x) / 2; edges.push([me, l], [me, r]); return me; }
      var leaf = { n: n, d: d, x: col++ }; nodes.push(leaf); return leaf;
    })(tree, 0);
    var W = 640, H = 50 + depth * 62, sx = Math.min(80, (W - 60) / Math.max(1, col - 1 || 1));
    var off = (W - sx * (col - 1)) / 2;
    function X(n) { return off + n.x * sx; } function Y(n) { return 30 + n.d * 62; }
    var s = svgOpen(W, H, 'Abstract syntax tree');
    edges.forEach(function (e) { s += '<line x1="' + X(e[0]) + '" y1="' + Y(e[0]) + '" x2="' + X(e[1]) + '" y2="' + Y(e[1]) + '" stroke="#b39a74" stroke-width="2"/>'; });
    nodes.forEach(function (n) {
      var txt = n.n.op || (n.n.num != null ? String(n.n.num) : n.n.name), c = n.n.op ? '#d9703c' : n.n.num != null ? '#4f86b8' : '#3f9a8f';
      var w = Math.max(34, txt.length * 9 + 18);
      s += '<rect x="' + (X(n) - w / 2) + '" y="' + (Y(n) - 15) + '" width="' + w + '" height="30" rx="15" fill="' + c + '" stroke="' + (hi === n.n ? '#3b2a1a' : 'none') + '" stroke-width="3"/><text x="' + X(n) + '" y="' + (Y(n) + 5) + '" text-anchor="middle" style="font:700 13px var(--mono);fill:#fbf3e4">' + esc(txt) + '</text>';
    });
    return s + '</svg>';
  }
  reg('parse-tree', function (host) {
    var inp = input('total * 2 + tax - (a - b) / 4', 'Expression'), r1 = row(), toks = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0' }), pic = el('div'), out = el('div');
    r1.appendChild(inp); host.appendChild(r1);
    var ex = row(); ['price * 2 + tax', '(price + tax) * 2', '1 + 2 * 3 - 4', 'a - b - c', 'total = 2', 'price * + tax', '(1 + 2'].forEach(function (e) { ex.appendChild(btn(e, function () { inp.value = e; paint(); })); });
    host.appendChild(ex); host.appendChild(toks); host.appendChild(pic); host.appendChild(out);
    inp.addEventListener('input', paint);
    function paint() {
      var tokens;
      try { tokens = lex(inp.value); } catch (e) { toks.innerHTML = ''; pic.innerHTML = ''; CFV.card(out, { title: 'Lexer error', color: '#a0402a', html: '<small>' + esc(e.message) + '. The lexer cannot even split the text into tokens.</small>' }); return; }
      toks.innerHTML = tokens.map(function (t) { return '<span style="background:' + TOKCOL[t.type] + ';color:#fbf3e4;border-radius:8px;padding:3px 9px;font:700 12.5px var(--mono)">' + esc(t.value) + ' <small style="opacity:.8">' + t.type + '</small></span>'; }).join('');
      try {
        var tree = parse(tokens);
        pic.innerHTML = treeSvg(tree);
        CFV.card(out, { title: tokens.length + ' tokens, parsed into a tree', color: '#3f9a8f', html: '<small>Lower in the tree means worked out first. * and / sit below + and -, brackets override that, and a - b - c groups from the left as (a - b) - c.</small>' });
      } catch (e) { pic.innerHTML = ''; CFV.card(out, { title: 'Syntax error', color: '#a0402a', html: '<small>' + esc(e.message) + '. The tokens are fine, but they do not fit the grammar, so no tree can be built.</small>' }); }
    }
    paint();
  });

  /* -------------------------------------------------- 12.3 what the optimiser does */
  reg('optimiser', function (host) {
    var BASE = [
      ['function square(n) { return n * n }', 'call', 'inline'],
      ['const secondsPerDay = 60 * 60 * 24', 'fold'],
      ['const DEBUG = false', ''],
      ['for (let i = 0; i < items.length; i++) {', 'loop'],
      ['  const limit = Math.max(maxA, maxB)', 'hoist'],
      ['  total += square(items[i]) * 8', 'inner'],
      ['  if (DEBUG) log(i, total)', 'dead'],
      ['}', '']
    ];
    var on = { fold: false, dead: false, inline: false, hoist: false, reduce: false };
    var ctr = row(), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    var NAMES = { fold: 'Constant folding', dead: 'Dead code removal', inline: 'Inlining', hoist: 'Loop-invariant motion', reduce: 'Strength reduction' };
    var bs = {};
    Object.keys(NAMES).forEach(function (k) { bs[k] = btn(NAMES[k], function () { on[k] = !on[k]; paint(); }); ctr.appendChild(bs[k]); });
    ctr.appendChild(btn('All on (-O2)', function () { Object.keys(on).forEach(function (k) { on[k] = true; }); paint(); }, true));
    ctr.appendChild(btn('All off (-O0)', function () { Object.keys(on).forEach(function (k) { on[k] = false; }); paint(); }));
    function paint() {
      Object.keys(bs).forEach(function (k) { bs[k].classList.toggle('primary', on[k]); bs[k].textContent = (on[k] ? '✓ ' : '') + NAMES[k]; });
      var L = [], changed = [];
      L.push(on.inline ? ['// square() inlined: no call left', 1] : [BASE[0][0], 0]);
      L.push(on.fold ? ['const secondsPerDay = 86400', 1] : [BASE[1][0], 0]);
      if (!on.dead) L.push([BASE[2][0], 0]);
      if (on.hoist) L.push(['const limit = Math.max(maxA, maxB)   // moved out of the loop', 1]);
      L.push([BASE[3][0], 0]);
      if (!on.hoist) L.push([BASE[4][0], 0]);
      var body = on.inline ? 'items[i] * items[i]' : 'square(items[i])';
      L.push(['  total += ' + body + (on.reduce ? ' << 3' : ' * 8'), on.inline || on.reduce ? 1 : 0]);
      if (!on.dead) L.push([BASE[6][0], 0]);
      L.push(['}', 0]);
      // cost per loop step, in made-up cycles
      var cyc = 2 + (on.hoist ? 0 : 6) + (on.inline ? 1 : 6) + (on.reduce ? 1 : 3) + 1 + (on.dead ? 0 : 1);
      var s = svgOpen(640, 24 + L.length * 26, 'Code after optimisation');
      L.forEach(function (l, i) { s += '<text x="18" y="' + (28 + i * 26) + '" style="font:700 12.5px var(--mono);white-space:pre;fill:' + (l[1] ? '#2f7a6f' : '#3b2a1a') + '">' + esc(l[0]).replace(/ /g, '\u00a0') + '</text>'; });
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Cycles per loop step (rough)', cyc, cyc < 8 ? 'ok' : cyc > 15 ? 'bad' : 'warn'], ['Speed-up over -O0', (19 / cyc).toFixed(1) + '×'], ['Lines in the loop', L.length - L.findIndex(function (l) { return l[0].indexOf('for (') === 0; }) - 1]]);
      note.innerHTML = 'Green lines changed. Every change keeps the result exactly the same: that is the optimiser\'s one rule. The cycle counts are a rough illustration, not a measurement.';
    }
    paint();
  });

  /* -------------------------------------------------- 12.4 a stack virtual machine */
  reg('stack-vm', function (host) {
    var inp = input('price * 2 + tax', 'Expression'), r1 = row(), ctr = row(), pic = el('div'), out = el('div');
    var ENV = { price: 10, tax: 3, a: 7, b: 2, x: 5 };
    r1.appendChild(inp); host.appendChild(r1); host.appendChild(ctr); host.appendChild(pic); host.appendChild(out);
    var code = [], pc = 0, stack = [], err = null;
    function compile() {
      err = null; pc = 0; stack = [];
      try {
        var tree = parse(lex(inp.value));
        code = []; (function emit(n) { if (n.num != null) code.push(['PUSH', n.num]); else if (n.name) code.push(['LOAD', n.name]); else { emit(n.left); emit(n.right); code.push([{ '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV' }[n.op]]); } })(tree);
      } catch (e) { code = []; err = e.message; }
      paint();
    }
    function step() {
      if (pc >= code.length) return;
      var c = code[pc];
      if (c[0] === 'PUSH') stack.push(c[1]);
      else if (c[0] === 'LOAD') { if (!(c[1] in ENV)) { err = 'Unknown name "' + c[1] + '" (try price, tax, a, b or x)'; paint(); return; } stack.push(ENV[c[1]]); }
      else { var b = stack.pop(), a = stack.pop(); stack.push(c[0] === 'ADD' ? a + b : c[0] === 'SUB' ? a - b : c[0] === 'MUL' ? a * b : a / b); }
      pc++; paint();
    }
    ctr.appendChild(btn('Step', step, true));
    ctr.appendChild(btn('Run to the end', function () { var g = 0; while (pc < code.length && !err && g++ < 200) step(); }));
    ctr.appendChild(btn('Restart', function () { compile(); }));
    ['(a + b) * x', 'a - b - x', '1 + 2 * 3'].forEach(function (e) { ctr.appendChild(btn(e, function () { inp.value = e; compile(); })); });
    inp.addEventListener('input', compile);
    function paint() {
      var H = Math.max(80 + code.length * 28, 260), s = svgOpen(640, H, 'Stack machine');
      s += '<text x="20" y="24" style="font:700 11px var(--sans);fill:#7c5a33">BYTECODE</text><text x="400" y="24" style="font:700 11px var(--sans);fill:#7c5a33">STACK (top is up)</text>';
      code.forEach(function (c, i) {
        var y = 34 + i * 28, done = i < pc, now = i === pc;
        s += '<rect x="14" y="' + y + '" width="220" height="24" rx="6" fill="' + (done ? '#3f9a8f' : now ? '#f3dfbd' : '#efe2ca') + '" stroke="' + (now ? '#c8611f' : '#dcc7a4') + '" stroke-width="' + (now ? 2 : 1) + '"/><text x="24" y="' + (y + 16.5) + '" style="font:700 12.5px var(--mono);fill:' + (done ? '#fbf3e4' : '#3b2a1a') + '">' + (i < 10 ? '0' : '') + i + '  ' + esc(c.join(' ')) + '</text>';
      });
      s += '<line x1="380" y1="' + (H - 24) + '" x2="560" y2="' + (H - 24) + '" stroke="#8b7355" stroke-width="3"/>';
      stack.forEach(function (v, i) {
        var y = H - 30 - (i + 1) * 34, top = i === stack.length - 1;
        s += '<rect x="390" y="' + y + '" width="160" height="30" rx="8" fill="' + ['#d9703c', '#4f86b8', '#8a5a9a', '#d9a53b', '#6f8f3e'][i % 5] + '" stroke="' + (top ? '#3b2a1a' : 'none') + '" stroke-width="2"/><text x="470" y="' + (y + 20) + '" text-anchor="middle" style="font:700 14px var(--mono);fill:#fbf3e4">' + (Math.round(v * 1000) / 1000) + '</text>';
      });
      pic.innerHTML = s + '</svg>';
      if (err) CFV.card(out, { title: 'Error', color: '#a0402a', html: '<small>' + esc(err) + '</small>' });
      else if (pc >= code.length && code.length) CFV.card(out, { title: 'Result: ' + (Math.round(stack[0] * 1000) / 1000), color: '#3f9a8f', html: '<small>One value is left on the stack: the answer. Values: price 10, tax 3, a 7, b 2, x 5.</small>' });
      else { var c = code[pc]; CFV.card(out, { title: 'Next: ' + (c ? c.join(' ') : '-'), color: '#d9703c', html: '<small>' + (c ? (c[0] === 'PUSH' ? 'Push the number ' + c[1] + ' onto the stack.' : c[0] === 'LOAD' ? 'Look up ' + c[1] + ' and push its value.' : 'Pop the top two values, ' + c[0].toLowerCase() + ' them, and push the result.') : '') + '</small>' }); }
    }
    compile();
  });

  /* -------------------------------------------------- 12.5 JIT warm-up and deoptimisation */
  reg('jit-warmup', function (host) {
    var thresh = 1000, breakAt = 0;
    var sl = el('div'), ctr = row(), chart = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(ctr); host.appendChild(chart); host.appendChild(stats); host.appendChild(note);
    SD.slider(sl, { label: 'Calls before the JIT compiles (hot threshold)', min: 100, max: 3000, step: 100, value: thresh }, function (v) { thresh = v; paint(); });
    ctr.appendChild(btn('Call it once with a string at call 2,500', function () { breakAt = 2500; paint(); }, true));
    ctr.appendChild(btn('Keep the types the same', function () { breakAt = 0; paint(); }));
    function cost(i) {
      // microseconds per call: interpreter 1.0; compiling spike; optimised 0.05; after deopt: interpreter again, then a general version 0.12
      if (breakAt && i >= breakAt) { var j = i - breakAt; if (j < 1) return 6; if (j < thresh / 2) return 1.0; if (j < thresh / 2 + 20) return 2.5; return 0.12; }
      if (i < thresh) return 1.0; if (i < thresh + 20) return 2.5; return 0.05;
    }
    function paint() {
      var N = 5000, pts = [], total = 0, interpOnly = N * 1.0;
      for (var i = 0; i < N; i += 10) { pts.push([i, cost(i)]); }
      for (var k = 0; k < N; k++) total += cost(k);
      chart.innerHTML = SD.chart({ w: 640, h: 240, xmax: N, ymax: 3, xticks: [0, 1000, 2000, 3000, 4000, 5000], yticks: [0, 1, 2, 3], xlabel: 'call number', ylabel: 'microseconds per call', label: 'Time per call', series: [{ pts: [[0, 1], [N, 1]], color: '#c96f8a', dash: '6 5', width: 2 }, { pts: pts, color: '#3f9a8f', width: 3 }], marks: breakAt ? [{ x: breakAt, color: '#a0402a', label: 'a string arrives' }] : [] });
      SD.stats(stats, [['Total time with the JIT', (total / 1000).toFixed(2) + ' ms', 'ok'], ['Interpreter only', (interpOnly / 1000).toFixed(2) + ' ms'], ['Speed-up', (interpOnly / total).toFixed(1) + '×']]);
      note.innerHTML = breakAt ? 'At call 2,500 the function suddenly gets a string. The fast version assumed numbers, so the engine deoptimises: back to the interpreter, then later a more general (slower) compiled version. Keeping types steady avoids this.' : 'Teal: one function\'s time per call. It starts in the interpreter (1 µs), spikes briefly while the JIT compiles it, then runs at 0.05 µs. Dashed pink: an interpreter alone. The numbers are illustrative.';
    }
    paint();
  });

  /* -------------------------------------------------- 12.5 mark-and-sweep garbage collection, in 3D */
  reg('gc-heap-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 16, lookY: 0.5, height: 360, rotX: 0.5, rotY: -0.3, hint: 'Drag to turn. Allocate, drop a variable, then collect.' });
    var ctr = row(), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(note);
    var rng = DK.rng(7), objs = {}, nextId = 0, roots = { cart: null, user: null }, phase = 'idle', freedTotal = 0;
    var rootMesh = {}, links = [];
    function pos() { return [(rng.next() - 0.5) * 9, 0.4 + rng.next() * 0.6, (rng.next() - 0.3) * 6]; }
    function alloc(from) {
      var id = 'o' + (nextId++), p = pos();
      var o = { id: id, refs: [], p: p, mesh: null, marked: false };
      if (S) { o.mesh = S.sphere(0.42, 0xc9b08a); o.mesh.position.set(p[0], p[1], p[2]); }
      objs[id] = o;
      if (from) objs[from].refs.push(id);
      return id;
    }
    function relink() {
      if (!S) return;
      links.forEach(function (l) { S.root.remove(l); }); links = [];
      function seg(a, b, col) { var T = S.THREE, g = new T.BufferGeometry().setFromPoints([new T.Vector3(a[0], a[1], a[2]), new T.Vector3(b[0], b[1], b[2])]); var l = new T.Line(g, new T.LineBasicMaterial({ color: col })); S.root.add(l); links.push(l); }
      Object.keys(objs).forEach(function (id) { objs[id].refs.forEach(function (r) { if (objs[r]) seg(objs[id].p, objs[r].p, 0x8b6b4a); }); });
      Object.keys(roots).forEach(function (r) { if (roots[r] && objs[roots[r]]) seg(rootMesh[r].p, objs[roots[r]].p, r === 'cart' ? C.persimmon : C.lake); });
    }
    function colour() {
      Object.keys(objs).forEach(function (id) { var o = objs[id]; if (o.mesh) o.mesh.material.color.setHex(phase === 'marked' ? (o.marked ? C.moss : 0xb5482f) : 0xc9b08a); });
    }
    if (S) {
      var floor = S.box(12, 0.15, 9, 0xb09872); floor.position.set(0, -0.1, 0.5);
      [['cart', -5.5, C.persimmon], ['user', 5.5, C.lake]].forEach(function (r) { var b = S.box(1.3, 0.8, 1.3, r[2]); b.position.set(r[1], 0.4, -4); rootMesh[r[0]] = { p: [r[1], 0.8, -4] }; S.label('variable ' + r[0], [r[1] - 0.9, 1.3, -4], 'cf-lab'); });
    } else { rootMesh = { cart: { p: [0, 0, 0] }, user: { p: [0, 0, 0] } }; }
    // starting heap: cart -> a -> b, user -> c -> d, and an orphan pair
    roots.cart = alloc(); var a2 = alloc(roots.cart); alloc(a2);
    roots.user = alloc(); alloc(roots.user);
    var e = alloc(), f = alloc(e); objs[f].refs.push(e);
    function count() { return Object.keys(objs).length; }
    function paint(msg) {
      relink(); colour();
      SD.stats(stats, [['Objects on the heap', count()], ['Reachable from variables', reach().size, 'ok'], ['Garbage', count() - reach().size, count() - reach().size ? 'bad' : 'ok'], ['Freed so far', freedTotal]]);
      if (msg) note.innerHTML = msg;
    }
    function reach() { var seen = new Set(), st = Object.keys(roots).map(function (r) { return roots[r]; }).filter(Boolean); while (st.length) { var id = st.pop(); if (seen.has(id) || !objs[id]) continue; seen.add(id); objs[id].refs.forEach(function (r) { st.push(r); }); } return seen; }
    ctr.appendChild(btn('Allocate a linked object', function () { phase = 'idle'; var ids = Array.from(reach()); var from = roots.cart ? ids[Math.floor(rng.next() * ids.length)] : null; alloc(from || undefined); if (!roots.cart && !from) { } paint('A new object was created and linked from something the program can reach.'); }));
    ctr.appendChild(btn('Allocate a temporary', function () { phase = 'idle'; alloc(); paint('A temporary object: used for a moment, now nothing points to it. It is garbage already.'); }));
    ctr.appendChild(btn('Drop variable "cart"', function () { phase = 'idle'; roots.cart = null; paint('The variable cart no longer points at the shopping cart. Everything only reachable through it is now garbage, but it still uses memory until a collection.'); }));
    ctr.appendChild(btn('Mark', function () { var r = reach(); Object.keys(objs).forEach(function (id) { objs[id].marked = r.has(id); }); phase = 'marked'; paint('Mark: start from the variables and follow every arrow. Green objects are reachable. Red ones cannot be reached by any path, including the pair that point at each other.'); }, true));
    ctr.appendChild(btn('Sweep', function () {
      if (phase !== 'marked') { paint('Mark first, so the collector knows what is still in use.'); return; }
      var gone = 0; Object.keys(objs).forEach(function (id) { if (!objs[id].marked) { if (S && objs[id].mesh) S.root.remove(objs[id].mesh); delete objs[id]; gone++; } });
      Object.keys(objs).forEach(function (id) { objs[id].refs = objs[id].refs.filter(function (r) { return objs[r]; }); });
      freedTotal += gone; phase = 'idle'; paint('Sweep: ' + gone + ' unreachable object' + (gone === 1 ? '' : 's') + ' freed. Notice the two objects that pointed at each other: reference counting alone would never free them; tracing does.');
    }, true));
    paint('Brown balls are objects on the heap; arrows are references. Two variables (the boxes) are the roots. Press Mark, then Sweep.');
  });

  /* -------------------------------------------------- 12.6 linking object files */
  reg('linker-sim', function (host) {
    var FILES = [
      { id: 'main.o', defines: ['main'], needs: ['area', 'printf'], color: '#d9703c', on: true },
      { id: 'maths.o', defines: ['area', 'square'], needs: ['square'], color: '#3f9a8f', on: true },
      { id: 'libc', defines: ['printf', 'malloc'], needs: [], color: '#4f86b8', on: true, lib: true },
      { id: 'old_maths.o', defines: ['area'], needs: [], color: '#8a5a9a', on: false }
    ];
    var ctr = row(), pic = el('div'), out = el('div');
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(out);
    var bs = FILES.map(function (f) { var b = btn('', function () { f.on = !f.on; paint(); }); ctr.appendChild(b); return b; });
    function paint() {
      bs.forEach(function (b, i) { b.textContent = (FILES[i].on ? '✓ ' : '') + FILES[i].id; b.classList.toggle('primary', FILES[i].on); });
      var act = FILES.filter(function (f) { return f.on; }), defs = {}, dup = [], miss = [];
      act.forEach(function (f) { f.defines.forEach(function (d) { if (defs[d]) dup.push(d); defs[d] = f; }); });
      act.forEach(function (f) { f.needs.forEach(function (n) { if (!defs[n] && miss.indexOf(n) < 0) miss.push(n); }); });
      var s = svgOpen(640, 250, 'Linking object files'), X = {};
      FILES.forEach(function (f, i) {
        var x = 20 + i * 155; X[f.id] = x;
        s += '<g opacity="' + (f.on ? 1 : 0.3) + '"><rect x="' + x + '" y="20" width="140" height="' + (44 + (f.defines.length + f.needs.length) * 18) + '" rx="10" fill="#efe2ca" stroke="' + f.color + '" stroke-width="2.5"/><text x="' + (x + 70) + '" y="40" text-anchor="middle" style="font:800 12.5px var(--mono);fill:' + f.color + '">' + f.id + '</text>';
        f.defines.forEach(function (d, k) { s += '<text x="' + (x + 10) + '" y="' + (62 + k * 18) + '" style="font:700 11.5px var(--mono);fill:#2f6b3a">defines ' + d + '</text>'; });
        f.needs.forEach(function (n, k) { var bad = f.on && !defs[n]; s += '<text x="' + (x + 10) + '" y="' + (62 + (f.defines.length + k) * 18) + '" style="font:700 11.5px var(--mono);fill:' + (bad ? '#a0402a' : '#6b4423') + '">needs ' + n + (bad ? ' ✗' : ' ✓') + '</text>'; });
        s += '</g>';
      });
      var ok = !dup.length && !miss.length;
      s += '<rect x="170" y="170" width="300" height="56" rx="14" fill="' + (ok ? '#3f9a8f' : '#c96f8a') + '"/><text x="320" y="194" text-anchor="middle" style="font:800 14px var(--sans);fill:#fbf3e4">' + (ok ? 'app: linked' : 'link failed') + '</text><text x="320" y="214" text-anchor="middle" style="font:600 11.5px var(--mono);fill:#fbf3e4">' + (ok ? act.length + ' inputs joined, every name resolved' : (miss.length ? 'undefined: ' + miss.join(', ') : '') + (miss.length && dup.length ? '; ' : '') + (dup.length ? 'duplicate: ' + dup.join(', ') : '')) + '</text>';
      act.forEach(function (f) { s += '<line x1="' + (X[f.id] + 70) + '" y1="' + (20 + 44 + (f.defines.length + f.needs.length) * 18) + '" x2="320" y2="170" stroke="' + f.color + '" stroke-width="1.5" stroke-dasharray="4 4"/>'; });
      pic.innerHTML = s + '</svg>';
      var msg = ok ? 'Every name that some file needs is defined exactly once, so the linker can fill in every address and write the executable.' : miss.length ? 'The compiler was happy with each file, but at link time nobody provides ' + miss.join(', ') + ': "undefined reference to \'' + miss[0] + '\'". Fix it by adding the file or library that defines it, not by editing the code.' : 'Two files both define ' + dup.join(', ') + ', so the linker does not know which one to use: "multiple definition of \'' + dup[0] + '\'".';
      CFV.card(out, { title: ok ? 'Linked' : miss.length ? 'Link error: undefined reference' : 'Link error: multiple definition', color: ok ? '#3f9a8f' : '#a0402a', html: '<small>' + esc(msg) + '</small>' });
    }
    paint();
  });
})();
