/* Python course, Chapter 8 widgets: token stream + 3D parse tree for the calculator capstone */
(function () {
  'use strict';

  var PY = [
    'import re, json, math, operator',
    'TOKEN = re.compile(r"(?P<NUM>\\d+(?:\\.\\d+)?)|(?P<NAME>[A-Za-z_]\\w*)|(?P<OP>\\*\\*|[-+*/%()])|(?P<SPACE>\\s+)|(?P<BAD>.)")',
    'OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "/": operator.truediv, "%": operator.mod, "**": operator.pow}',
    'ENV = {"x": 5.0, "y": 2.0, "pi": math.pi}',
    'def tokenize(t):',
    '    out = []',
    '    for m in TOKEN.finditer(t):',
    '        if m.lastgroup == "SPACE": continue',
    '        if m.lastgroup == "BAD": raise SyntaxError(f"unexpected {m.group()!r} at {m.start()}")',
    '        out.append([m.lastgroup, m.group()])',
    '    return out',
    'class P:',
    '    def __init__(s, toks): s.t, s.i = toks, 0',
    '    def peek(s): return s.t[s.i][1] if s.i < len(s.t) else None',
    '    def take(s, want=None):',
    '        if s.i >= len(s.t): raise SyntaxError("unexpected end of input")',
    '        k = s.t[s.i]',
    '        if want and k[1] != want: raise SyntaxError(f"expected {want!r}, got {k[1]!r}")',
    '        s.i += 1; return k',
    '    def expr(s):',
    '        n = s.term()',
    '        while s.peek() in ("+", "-"): n = {"op": s.take()[1], "kids": [n, s.term()]}',
    '        return n',
    '    def term(s):',
    '        n = s.factor()',
    '        while s.peek() in ("*", "/", "%"): n = {"op": s.take()[1], "kids": [n, s.factor()]}',
    '        return n',
    '    def factor(s):',
    '        if s.peek() == "-": s.take(); return {"op": "neg", "kids": [s.factor()]}',
    '        b = s.atom()',
    '        if s.peek() == "**": s.take(); return {"op": "**", "kids": [b, s.factor()]}',
    '        return b',
    '    def atom(s):',
    '        k, v = s.take()',
    '        if k in ("NUM", "NAME"): return {"op": v, "kids": [], "leaf": k}',
    '        if v == "(": n = s.expr(); s.take(")"); return n',
    '        raise SyntaxError(f"unexpected {v!r}")',
    'def ev(n):',
    '    if n.get("leaf") == "NUM": n["val"] = float(n["op"])',
    '    elif n.get("leaf"):',
    '        if n["op"] not in ENV: raise NameError(f"unknown name {n[\'op\']!r}")',
    '        n["val"] = ENV[n["op"]]',
    '    elif n["op"] == "neg": n["val"] = -ev(n["kids"][0])',
    '    else:',
    '        a, b = ev(n["kids"][0]), ev(n["kids"][1])',
    '        if n["op"] in "/%" and b == 0: raise ZeroDivisionError("division by zero")',
    '        n["val"] = OPS[n["op"]](a, b)',
    '    return n["val"]',
    'def go(text):',
    '    r = {"tokens": [], "tree": None, "error": None}',
    '    try:',
    '        r["tokens"] = tokenize(text)',
    '        p = P(r["tokens"]); tree = p.expr()',
    '        if p.i != len(r["tokens"]): raise SyntaxError(f"unexpected {r[\'tokens\'][p.i][1]!r}")',
    '        r["tree"] = tree',
    '        ev(tree)',
    '    except Exception as e:',
    '        r["error"] = f"{type(e).__name__}: {e}"',
    '    print(json.dumps(r))'
  ].join('\n');

  function fmt(v) {
    if (typeof v !== 'number') return '';
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    return String(+v.toFixed(4));
  }

  reg('calc-tree-3d', function (host) {
    var presets = ['1 + 2 * 3', '(1 + 2) * 3', '2 * (x + 3)', '2 ** 3 ** 2', '-x + y * 4 % 3', '8 - 3 - 1'];
    var input = el('input', { class: 'w-input', style: 'width:100%;font-family:var(--mono);font-size:16px', spellcheck: 'false', 'aria-label': 'expression', value: '2 * (x + 3)' });
    var evalBtn = el('button', { class: 'btn small primary', type: 'button', text: 'Evaluate step by step', style: 'white-space:nowrap' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Try:' })]);
    presets.forEach(function (p) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: p, onclick: function () { input.value = p; parse(); } })); });
    var chips = el('div', { class: 'w-row', style: 'min-height:34px;gap:6px' });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-row', style: 'flex-wrap:nowrap' }, [input, evalBtn]));
    host.appendChild(el('div', { class: 'w-note', text: 'Tokens (x = 5, y = 2):' }));
    host.appendChild(chips);
    var S = scene3d(host, { distance: 17, lookY: 0, rotX: 0.12, rotY: -0.2, height: 340, hint: 'Drag to turn · the root is the last thing worked out' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(out);
    if (!S) return;

    var colors = { NUM: '#c7f0dd', NAME: '#dbeafe', OP: '#fde68a' };
    var tree = null, nodes = [], run = 0, timer = 0;

    function layout(t) {
      nodes = [];
      var leaf = 0, depth = 0;
      (function walk(n, d) {
        depth = Math.max(depth, d);
        n.d = d;
        n.kids.forEach(function (k) { walk(k, d + 1); });
        if (!n.kids.length) n.x = leaf++;
        else n.x = n.kids.reduce(function (a, k) { return a + k.x; }, 0) / n.kids.length;
        nodes.push(n);                       // post-order: children before parents
      })(t, 0);
      var gap = 2.6, mid = (leaf - 1) / 2, top = depth * 2.2 / 2;
      nodes.forEach(function (n) { n.p = [(n.x - mid) * gap, top - n.d * 2.2, 0]; });
      S.setDistance(Math.max(10, leaf * 2.7, depth * 4 + 4));
    }

    function draw() {
      S.clear();
      if (!tree) return;
      layout(tree);
      nodes.forEach(function (n) {
        n.kids.forEach(function (k) { S.line([n.p, k.p], 0x8a91a8); });
        var col = n.leaf === 'NUM' ? 0x6bcf9f : n.leaf === 'NAME' ? 0x7aa7f0 : 0xf2b84b;
        n.m = S.sphere(n.leaf ? 0.5 : 0.62, col);
        n.m.position.set(n.p[0], n.p[1], n.p[2]);
        n.L = S.label(n.op === 'neg' ? '−' : n.op, [n.p[0], n.p[1], n.p[2] + 0.8]);
      });
    }

    function parse() {
      var my = ++run;
      out.className = 'w-out';
      out.textContent = 'Parsing with real Python...';
      pyRun(PY + '\ngo(' + pyStr(input.value) + ')').then(function (res) {
        if (my !== run) return;
        var r;
        try { r = JSON.parse(pyText(res)); } catch (e) { out.className = 'w-out err'; out.textContent = pyText(res); return; }
        chips.innerHTML = '';
        r.tokens.forEach(function (t) {
          chips.appendChild(el('span', { style: 'font-family:var(--mono);padding:3px 8px;border-radius:6px;background:' + colors[t[0]] + ';border:1px solid #0001', title: t[0], text: t[0] + ' ' + t[1] }));
        });
        tree = r.tree;
        draw();
        if (r.error) {
          out.className = 'w-out err';
          out.textContent = r.error + (tree ? '\n(The tree is fine; evaluating it failed.)' : '');
          evalBtn.disabled = !tree;
        } else {
          evalBtn.disabled = false;
          out.textContent = 'The tree shows the grouping. Press "Evaluate step by step" to work it out from the leaves up.';
        }
      });
    }

    evalBtn.addEventListener('click', function () {
      if (!tree) return;
      var my = ++run, i = 0, lines = [];
      draw();
      (function step() {
        if (my !== run) return;
        if (i >= nodes.length) {
          var v = tree.val;
          out.textContent = lines.join('\n') + (typeof v === 'number' ? '\n\nResult: ' + fmt(v) : '');
          return;
        }
        var n = nodes[i++];
        if (typeof n.val !== 'number') {
          n.m.material.color.setHex(0xc0352b);
          out.className = 'w-out err';
          out.textContent = lines.join('\n') + '\nStopped here: this part raises an error.';
          return;
        }
        n.m.material.color.setHex(0x0f7b55);
        var name = n.op === 'neg' ? '−' : n.op;
        if (n.leaf === 'NAME') { n.L.set(name + ' = ' + fmt(n.val)); lines.push(name + ' looks up ' + fmt(n.val)); }
        else if (n.leaf) n.L.set(name);
        else {
          n.L.set(name + ' → ' + fmt(n.val));
          lines.push(n.op === 'neg' ? '−' + fmt(n.kids[0].val) + ' = ' + fmt(n.val) : fmt(n.kids[0].val) + ' ' + n.op + ' ' + fmt(n.kids[1].val) + ' = ' + fmt(n.val));
        }
        S.tween(350, function (t) { n.m.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.45); });
        out.className = 'w-out';
        out.textContent = lines.join('\n') || 'Leaves are just values...';
        timer = setTimeout(step, n.leaf ? 350 : 800);
      })();
    });

    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(parse, 400); });
    parse();
  });
})();
