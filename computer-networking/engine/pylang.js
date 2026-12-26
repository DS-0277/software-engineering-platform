/*
 * pylang.js: a small Python for the simulated computers. A program is translated to JavaScript generators, so every call can wait
 * for the network without stopping the page, and many programs can run on many computers at the same time.
 *
 *   NET.py.compile(source)      a function (P, G) that gives the running program; throws NET.py.Syntax for a syntax error
 * pytypes.js has the types, operators and built-in functions, pynet.js the modules (socket, threading, asyncio ...).
 */
(function () {
  'use strict';
  const PY = window.NET.py = {};
  class F { constructor(v) { this.v = v; } } PY.F = F; // a float; an int is a JavaScript number, or a BigInt beyond 2 to the 53
  const fit = PY.fit = (b) => (b >= -9007199254740991n && b <= 9007199254740991n ? Number(b) : b);

  /* ================================================= words */
  const KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
  const OPS = ['**=', '//=', '>>=', '<<=', '...', '->', ':=', '**', '//', '>>', '<<', '<=', '>=', '==', '!=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '@='];
  class PySyntax extends Error { constructor(m, line, kind) { super(m); this.line = line; this.kind = kind || 'SyntaxError'; } }
  PY.Syntax = PySyntax;
  function lex(src, line0) {
    const T = [], ind = [0], open = [], N = src.length; let i = 0, line = line0 || 1, start = true; const bad = (m, k) => { throw new PySyntax(m, line, k); };
    while (i < N) {
      if (start && !open.length) {
        let c = 0; while (src[i] === ' ' || src[i] === '\t') { c += src[i] === '\t' ? 8 - c % 8 : 1; i++; }
        if (i >= N) break; if (src[i] === '#') while (i < N && src[i] !== '\n') i++; if (src[i] === '\n') { i++; line++; continue; } if (i >= N) break;
        if (c > ind[ind.length - 1]) { ind.push(c); T.push({ k: 'indent', line }); } else { while (c < ind[ind.length - 1]) { ind.pop(); T.push({ k: 'dedent', line }); } if (c !== ind[ind.length - 1]) bad('unindent does not match any outer indentation level', 'IndentationError'); }
        start = false;
      }
      const c = src[i]; if (c === '\n') { i++; if (!open.length) { T.push({ k: 'nl', line }); start = true; } line++; continue; }
      if (c === ' ' || c === '\t' || c === '\r' || c === '\f') { i++; continue; } if (c === '#') { while (i < N && src[i] !== '\n') i++; continue; } if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
      const ls = line; let m = /^([rRbBfFuU]{0,2})("""|'''|"|')/.exec(src.slice(i, i + 5));
      if (m) {
        const q = m[2], long = q.length === 3; let j = i + m[0].length, raw = '';
        for (; ;) {
          if (j >= N || (!long && src[j] === '\n')) { line = ls; bad(long ? 'unterminated triple-quoted string literal (detected at line ' + (ls + raw.split('\n').length - 1) + ')' : 'unterminated ' + (/f/i.test(m[1]) ? 'f-' : '') + 'string literal (detected at line ' + ls + ')'); }
          if (src[j] === '\\') { raw += src[j] + (src[j + 1] || ''); if (src[j + 1] === '\n') line++; j += 2; continue; } if (src.startsWith(q, j)) break; if (src[j] === '\n') line++; raw += src[j++];
        }
        i = j + q.length; T.push({ k: 'str', line: ls, pre: m[1].toLowerCase(), raw }); continue;
      }
      if ((m = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+)/.exec(src.slice(i, i + 80)))) { T.push({ k: 'num', v: fit(BigInt(m[0].replace(/_/g, ''))), line }); i += m[0].length; continue; }
      if ((m = /^(\d[\d_]*\.?[\d_]*(?:[eE][+-]?\d+)?|\.\d[\d_]*(?:[eE][+-]?\d+)?)/.exec(src.slice(i, i + 80)))) {
        const s = m[0].replace(/_/g, ''); if (/^0\d+$/.test(s) && /[1-9]/.test(s)) bad('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers'); if (/[A-Za-z_]/.test(src[i + m[0].length] || '')) bad('invalid decimal literal');
        T.push({ k: 'num', v: /[.eE]/.test(s) ? new F(+s) : fit(BigInt(s)), line }); i += m[0].length; continue;
      }
      if ((m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(src.slice(i, i + 200)))) { T.push({ k: KW.has(m[0]) ? 'kw' : 'name', v: m[0], line }); i += m[0].length; continue; }
      const op = OPS.find((o) => src.startsWith(o, i)) || c; if (!/^[-+*/%@&|^~<>()[\]{},:.;=!]/.test(op)) bad(c.charCodeAt(0) > 127 ? "invalid character '" + c + "' (U+" + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0') + ')' : 'invalid syntax');
      if ('([{'.includes(op)) open.push([op, line]); else if (')]}'.includes(op)) { const o = open.pop(); if (!o) bad("unmatched '" + op + "'"); if ('([{'.indexOf(o[0]) !== ')]}'.indexOf(op)) bad("closing parenthesis '" + op + "' does not match opening parenthesis '" + o[0] + "'"); }
      T.push({ k: 'op', v: op, line }); i += op.length;
    }
    if (open.length) { line = open[open.length - 1][1]; bad("'" + open[open.length - 1][0] + "' was never closed"); }
    if (T.length && T[T.length - 1].k !== 'nl') T.push({ k: 'nl', line }); while (ind.length > 1) { ind.pop(); T.push({ k: 'dedent', line }); } T.push({ k: 'end', line }); return T;
  }
  const ESC = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', f: '\f', v: '\v', '\n': '' };
  const unesc = (raw, bytes, line) => raw.replace(/\\(x[\da-fA-F]{2}|u[\da-fA-F]{4}|U[\da-fA-F]{8}|[0-7]{1,3}|[\s\S])/g, (m, e) => {
    if (/^x../.test(e)) return String.fromCharCode(parseInt(e.slice(1), 16)); if (e === 'x') throw new PySyntax(bytes ? '(value error) invalid \\x escape at position 0' : "(unicode error) 'unicodeescape' codec can't decode bytes in position 0-1: truncated \\xXX escape", line);
    if (/^[uU]./.test(e)) return bytes ? m : String.fromCodePoint(parseInt(e.slice(1), 16)); if (/^[0-7]+$/.test(e)) return String.fromCharCode(parseInt(e, 8)); return e in ESC ? ESC[e] : m;
  });

  /* ================================================= sentences */
  const COMMA = 'invalid syntax. Perhaps you forgot a comma?';
  function parse(src, line0, exprOnly) {
    const T = lex(src, line0); let p = 0;
    const tk = () => T[p], is = (v) => (T[p].k === 'op' || T[p].k === 'kw') && T[p].v === v, eat = (v) => (is(v) ? T[p++] : null), bad = (m, l, k) => { throw new PySyntax(m || 'invalid syntax', l || T[p].line, k); }, need = (v, m) => eat(v) || bad(m || (v === ':' ? "expected ':'" : 'invalid syntax')), name = () => (T[p].k === 'name' ? T[p++].v : bad());
    function block(t, l) { need(':'); if (T[p].k !== 'nl') return simple(); p++; if (T[p].k !== 'indent') bad('expected an indented block after ' + t + ' on line ' + l, T[p].line, 'IndentationError'); p++; const o = []; while (T[p].k !== 'dedent') o.push(...stmt()); p++; return o; }
    const orElse = () => { const l = tk().line; return eat('else') ? block("'else' statement", l) : []; };
    function stmt() {
      const t = tk(), l = t.line; if (t.k === 'indent') bad('unexpected indent', l, 'IndentationError'); if (t.k === 'nl') { p++; return []; }
      if (t.k === 'kw') switch (t.v) {
        case 'if': case 'elif': { if (t.v === 'elif') bad(); p++; const c = named(), n = { k: 'if', l, c, b: block("'if' statement", l), e: [] }; let cur = n; while (is('elif')) { const l2 = tk().line; p++; const c2 = named(), n2 = { k: 'if', l: l2, c: c2, b: block("'elif' statement", l2), e: [] }; cur.e = [n2]; cur = n2; } cur.e = orElse(); return [n]; }
        case 'while': { p++; const c = named(), b = block("'while' statement", l); return [{ k: 'while', l, c, b, e: orElse() }]; }
        case 'for': return [forS(l)]; case 'with': return [withS(l)]; case 'def': return [def(l, [])]; case 'class': return [cls(l, [])];
        case 'try': {
          p++; const b = block("'try' statement", l), h = []; let f = [];
          while (is('except')) { const l2 = tk().line; p++; let ty = null, as = null; if (!is(':')) { ty = test(); if (is(',')) { const L = [ty]; while (eat(',')) L.push(test()); ty = { k: 'tuple', l: l2, a: L }; } if (eat('as')) as = name(); } h.push({ ty, as, l: l2, b: block("'except' statement", l2) }); }
          const e = h.length ? orElse() : [], lf = tk().line; if (eat('finally')) f = block("'finally' statement", lf); else if (!h.length) bad("expected 'except' or 'finally' block"); return [{ k: 'try', l, b, h, e, f }];
        }
        case 'async': { p++; const s = is('def') ? def(l, []) : is('for') ? forS(l) : is('with') ? withS(l) : bad(); s.async = true; return [s]; }
      }
      if (is('@')) { const d = []; while (eat('@')) { d.push(named()); if (T[p].k !== 'nl') bad(); p++; } const as = eat('async'), s = is('def') ? def(tk().line, d) : is('class') ? cls(tk().line, d) : bad(); if (as) s.async = true; return [s]; }
      if (t.k === 'name' && t.v === 'match' && isMatch()) return [matchS(l)]; return simple();
    }
    const isMatch = () => { let j = p + 1; while (T[j].k !== 'nl' && T[j].k !== 'end') j++; return j > p + 2 && T[j].k === 'nl' && T[j - 1].v === ':' && T[j + 1].k === 'indent' && T[j + 2].k === 'name' && T[j + 2].v === 'case'; };
    function matchS(l) { p++; const v = exprs(true), c = []; need(':'); p += 2; while (T[p].k !== 'dedent') { const l2 = tk().line; if (name() !== 'case') bad(); let m = pat(); if (is(',')) { const L = [m]; while (eat(',')) { if (is(':') || is('if')) break; L.push(pat()); } m = { t: 'seq', a: L }; } c.push({ l: l2, p: m, g: eat('if') ? named() : null, b: block("'case' statement", l2) }); } p++; return { k: 'match', l, v, c }; }
    function pat() { if (eat('*')) return { t: 'star', n: name() }; const L = [pat1()]; while (eat('|')) L.push(pat1()); const m = L.length > 1 ? { t: 'or', a: L } : L[0]; return eat('as') ? { t: 'as', p: m, n: name() } : m; }
    function pat1() {
      const t = tk(), many = (end) => { const L = []; while (!is(end)) { L.push(pat()); if (!eat(',')) break; } need(end); return L; }; if (eat('[')) return { t: 'seq', a: many(']') }; if (eat('(')) { const L = many(')'); return L.length === 1 && T[p - 2].v !== ',' ? L[0] : { t: 'seq', a: L }; }
      if (eat('{')) { const a = []; let rest = null; while (!is('}')) { if (eat('**')) rest = name(); else { const k = bin(1); need(':'); a.push([k, pat()]); } if (!eat(',')) break; } need('}'); return { t: 'map', a, rest }; }
      if (t.k === 'name' && T[p + 1].v !== '.' && T[p + 1].v !== '(') { p++; return t.v === '_' ? { t: 'any' } : { t: 'cap', n: t.v }; }
      if (t.k === 'name') { let c = { k: 'name', l: t.line, n: name() }; while (eat('.')) c = { k: 'attr', l: t.line, o: c, n: name() }; if (!eat('(')) return { t: 'val', v: c }; const a = [], kw = []; while (!is(')')) { if (T[p].k === 'name' && T[p + 1].v === '=') { const n = name(); p++; kw.push([n, pat()]); } else a.push(pat()); if (!eat(',')) break; } need(')'); return { t: 'cls', c, a, kw }; }
      return { t: 'val', v: bin(1) };
    }
    function forS(l) { p++; const t = target(); need('in'); const it = exprs(), b = block("'for' statement", l); return { k: 'for', l, t, it, b, e: orElse() }; }
    function withS(l) {
      p++; let par = false; if (is('(')) { let d = 0, q = p; do { if (T[q].k === 'op') { if ('([{'.includes(T[q].v)) d++; else if (')]}'.includes(T[q].v)) d--; } q++; } while (d); par = T[q].k === 'op' && T[q].v === ':'; } if (par) p++;
      const items = []; do { if (par && is(')')) break; const e = test(); let t = null; if (eat('as')) { t = primary(); aim(t); } items.push([e, t]); } while (eat(',')); if (par) need(')'); return { k: 'with', l, items, b: block("'with' statement", l) };
    }
    function def(l, deco) { p++; const n = name(); need('('); const a = params(')'); need(')'); if (eat('->')) test(); return { k: 'def', l, n, a, deco, b: block('function definition', l) }; }
    function cls(l, deco) { p++; const n = name(), a = eat('(') ? args() : { a: [], kw: [] }; return { k: 'class', l, n, a, deco, b: block('class definition', l) }; }
    function params(end) {
      const o = []; let star = false, dflt = false;
      while (!is(end)) {
        if (eat('**')) o.push({ n: name(), t: '**' }); else if (eat('*')) { star = true; o.push(is(',') ? { t: '*' } : { n: name(), t: '*' }); } else if (!eat('/')) { const x = { n: name(), t: star ? 'k' : 'p' }; if (o.some((y) => y.n === x.n)) bad("duplicate argument '" + x.n + "' in function definition"); if (end === ')' && eat(':')) test(); if (eat('=')) { x.d = test(); dflt = true; } else if (dflt && !star) bad('parameter without a default follows parameter with a default'); o.push(x); }
        if (end === ')' && eat(':')) test(); if (!eat(',')) break;
      } return o;
    }
    function simple() { const o = []; do { if (T[p].k === 'nl') break; o.push(small()); } while (eat(';')); if (T[p].k !== 'nl') bad(is('=') ? "invalid syntax. Maybe you meant '==' or ':=' instead of '='?" : 'invalid syntax'); p++; return o; }
    function small() {
      const t = tk(), l = t.line; if (t.k === 'kw') switch (t.v) {
        case 'pass': p++; return { k: 'pass', l }; case 'break': case 'continue': p++; return { k: t.v, l }; case 'return': p++; return { k: 'return', l, v: T[p].k === 'nl' || is(';') ? null : exprs(true) };
        case 'raise': { p++; if (T[p].k === 'nl' || is(';')) return { k: 'raise', l }; const v = test(); return { k: 'raise', l, v, from: eat('from') ? test() : null }; }
        case 'global': case 'nonlocal': { p++; const n = [name()]; while (eat(',')) n.push(name()); return { k: t.v, l, n }; }
        case 'del': { p++; const a = []; do a.push(primary()); while (eat(',')); return { k: 'del', l, a }; } case 'assert': { p++; const c = test(); return { k: 'assert', l, c, m: eat(',') ? test() : null }; }
        case 'import': { p++; const a = []; do { let n = name(); while (eat('.')) n += '.' + name(); a.push([n, eat('as') ? name() : null]); } while (eat(',')); return { k: 'import', l, a }; }
        case 'from': { p++; let n = name(); while (eat('.')) n += '.' + name(); need('import'); if (eat('*')) return { k: 'from', l, n, a: '*' }; const a = [], par = eat('('); do { if (par && is(')')) break; a.push([name(), eat('as') ? name() : null]); } while (eat(',')); if (par) need(')'); return { k: 'from', l, n, a }; }
      }
      if (t.k === 'name' && t.v === 'print' && T[p + 1].k === 'str') bad("Missing parentheses in call to 'print'. Did you mean print(...)?");
      const e = exprs(true); if (T[p].k === 'op') {
        const o = T[p].v; if (o === ':') { p++; test(); aim(e); return { k: 'assign', l, t: [e], v: eat('=') ? exprs(true) : null, ann: true }; }
        if (/^(\*\*|\/\/|>>|<<|[-+*/%&|^@])=$/.test(o)) { p++; aim(e); return { k: 'aug', l, t: e, op: o.slice(0, -1), v: exprs(true) }; }
        if (o === '=') { const L = [e]; while (eat('=')) L.push(exprs(true)); const v = L.pop(); L.forEach(aim); return { k: 'assign', l, t: L, v }; }
      } return { k: 'expr', l, v: e };
    }
    function aim(e) { if (/^(name|attr|sub)$/.test(e.k)) return; if (e.k === 'tuple' || e.k === 'list') return e.a.forEach(aim); if (e.k === 'star') return aim(e.v); if (e.k === 'const') bad('cannot assign to ' + { true: 'True', false: 'False', null: 'None' }[String(e.v)], e.l); bad('cannot assign to ' + ({ call: 'function call', num: 'literal', str: 'literal', cmp: 'comparison', fstr: 'f-string expression', dict: 'dict literal' }[e.k] || 'expression') + " here. Maybe you meant '==' instead of '='?", e.l); }
    function target() { const l = tk().line, L = []; let c = false; do { if (is('in')) break; L.push(eat('*') ? { k: 'star', v: primary() } : primary()); } while (eat(',') && (c = true)); const e = c ? { k: 'tuple', l, a: L } : L[0]; if (!e) bad(); aim(e); return e; }
    const item = (star) => (star && eat('*') ? { k: 'star', v: or_() } : named());
    function exprs(star) { const l = tk().line, e = item(star); if (!is(',')) return e; const L = [e]; while (eat(',')) { if (T[p].k === 'nl' || is('=') || is(')') || is(':') || is(';') || is(']')) break; L.push(item(star)); } return { k: 'tuple', l, a: L }; }
    function named() { if (T[p].k === 'name' && T[p + 1].k === 'op' && T[p + 1].v === ':=') { const l = tk().line, n = T[p].v; p += 2; return { k: 'walrus', l, n, v: test() }; } return test(); }
    function test() {
      const l = tk().line; if (eat('lambda')) { const a = params(':'); need(':'); return { k: 'lambda', l, a, v: test() }; } if (eat('yield')) return eat('from') ? { k: 'yfrom', l, v: test() } : { k: 'yield', l, v: T[p].k === 'nl' || is(')') ? null : exprs() };
      const a = or_(); if (eat('if')) { const c = or_(); need('else', "expected 'else' after 'if' expression"); return { k: 'ifx', l, c, a, b: test() }; } return a;
    }
    function or_() { let a = and_(); while (is('or')) { const l = T[p++].line; a = { k: 'or', l, a, b: and_() }; } return a; }
    function and_() { let a = not_(); while (is('and')) { const l = T[p++].line; a = { k: 'and', l, a, b: not_() }; } return a; }
    function not_() { const l = tk().line; return eat('not') ? { k: 'not', l, a: not_() } : cmp(); }
    function cmp() { const l = tk().line, a = bin(0), r = []; for (; ;) { let o = null; if (T[p].k === 'op' && /^(<|>|==|>=|<=|!=)$/.test(T[p].v)) o = T[p++].v; else if (eat('in')) o = 'in'; else if (is('not') && T[p + 1].v === 'in') { p += 2; o = 'not in'; } else if (eat('is')) o = eat('not') ? 'is not' : 'is'; if (!o) return r.length ? { k: 'cmp', l, a, r } : a; r.push([o, bin(0)]); } }
    const LV = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '//', '%', '@']];
    function bin(n) { if (n === LV.length) return unary(); let a = bin(n + 1); while (T[p].k === 'op' && LV[n].includes(T[p].v)) { const l = tk().line, o = T[p++].v; a = { k: 'bin', l, o, a, b: bin(n + 1) }; } return a; }
    function unary() { const l = tk().line; for (const o of ['-', '+', '~']) if (eat(o)) return { k: 'un', l, o, a: unary() }; const a = eat('await') ? { k: 'await', l, v: primary() } : primary(); return eat('**') ? { k: 'bin', l, o: '**', a, b: unary() } : a; }
    function args() {
      const o = { a: [], kw: [] }; while (!is(')')) {
        const l = tk().line; if (eat('**')) o.kw.push([null, test()]); else if (eat('*')) o.a.push({ k: 'star', v: test() }); else if (T[p].k === 'name' && T[p + 1].k === 'op' && T[p + 1].v === '=') { const n = name(); p++; o.kw.push([n, test()]); }
        else { const e = named(); if (is('for')) o.a.push(comp({ k: 'gen', l, v: e })); else { if (o.kw.some((x) => x[0])) bad('positional argument follows keyword argument'); o.a.push(e); } } if (!eat(',')) break;
      } need(')', COMMA); return o;
    }
    function comp(n) { n.f = []; while (is('for') || is('async')) { eat('async'); p++; const t = target(); need('in'); const it = or_(), c = []; while (eat('if')) c.push(or_()); n.f.push({ t, it, c }); } return n; }
    function sub1() { let a = null, b = null, s = null; if (!is(':')) a = named(); if (!eat(':')) return a; if (!is(':') && !is(']') && !is(',')) b = test(); if (eat(':') && !is(']') && !is(',')) s = test(); return { k: 'slice', a, b, s }; }
    function primary() {
      let e = atom(); for (; ;) {
        const l = tk().line; if (eat('.')) e = { k: 'attr', l, o: e, n: T[p].k === 'name' ? T[p++].v : bad() }; else if (eat('(')) { const a = args(); e = { k: 'call', l: e.l || l, f: e, a: a.a, kw: a.kw }; }
        else if (eat('[')) { let x = sub1(); if (is(',')) { const L = [x]; while (eat(',')) { if (is(']')) break; L.push(sub1()); } x = { k: 'tuple', l, a: L }; } need(']', COMMA); e = { k: 'sub', l, o: e, i: x }; } else return e;
      }
    }
    // the rest of a list, after its first element
    const rest = (e, end) => { const L = [e]; while (eat(',')) { if (is(end)) break; L.push(item(true)); } need(end, COMMA); return L; };
    function atom() {
      const t = tk(), l = t.line; if (t.k === 'num') { p++; return { k: 'num', l, v: t.v }; } if (t.k === 'name') { p++; return { k: 'name', l, n: t.v }; } if (t.k === 'str') return strs(l);
      if (eat('None') || eat('...')) return { k: 'const', l, v: null }; if (eat('True')) return { k: 'const', l, v: true }; if (eat('False')) return { k: 'const', l, v: false }; if (is('lambda')) return test();
      if (eat('(')) { if (eat(')')) return { k: 'tuple', l, a: [] }; if (is('yield')) { const y = test(); need(')'); return y; } const e = item(true); if (is('for')) { const c = comp({ k: 'gen', l, v: e }); need(')'); return c; } if (is(',')) return { k: 'tuple', l, a: rest(e, ')') }; need(')', COMMA); return e; }
      if (eat('[')) { if (eat(']')) return { k: 'list', l, a: [] }; const e = item(true); if (is('for')) { const c = comp({ k: 'lc', l, v: e }); need(']'); return c; } return { k: 'list', l, a: rest(e, ']') }; }
      if (eat('{')) {
        const L = [], pair = () => { if (eat('**')) return L.push([null, or_()]); const k = test(); need(':', "':' expected after dictionary key"); L.push([k, test()]); }, more = () => { while (eat(',')) { if (is('}')) break; pair(); } need('}', COMMA); return { k: 'dict', l, a: L }; };
        if (eat('}')) return { k: 'dict', l, a: L }; if (is('**')) { pair(); return more(); } const e = named(); if (eat(':')) { const v = test(); if (is('for')) { const c = comp({ k: 'dc', l, v: e, w: v }); need('}'); return c; } L.push([e, v]); return more(); }
        if (is('for')) { const c = comp({ k: 'sc', l, v: e }); need('}'); return c; } return { k: 'set', l, a: rest(e, '}') };
      } bad();
    }
    function strs(l) {
      const parts = []; let b = null; while (T[p].k === 'str') { const t = T[p++], isB = t.pre.includes('b'); if (b !== null && b !== isB) bad('cannot mix bytes and nonbytes literals', l); b = isB; if (isB && /[^\x00-\x7f]/.test(t.raw)) bad('bytes can only contain ASCII literal characters', l); const un = (s) => (t.pre.includes('r') ? s : unesc(s, isB, l)); if (t.pre.includes('f')) parts.push(...fstr(t.raw, un, l)); else parts.push(un(t.raw)); }
      return parts.every((x) => typeof x === 'string') ? { k: b ? 'bytes' : 'str', l, v: parts.join('') } : { k: 'fstr', l, p: parts };
    }
    function fstr(raw, un, l) {
      const o = [], N = raw.length; let i = 0, s = ''; while (i < N) {
        const c = raw[i]; if ((c === '{' || c === '}') && raw[i + 1] === c) { s += c; i += 2; continue; } if (c === '}') bad("f-string: single '}' is not allowed", l); if (c !== '{') { const n = c === '\\' && i + 1 < N ? 2 : 1; s += raw.substr(i, n); i += n; continue; }
        if (s) { o.push(un(s)); s = ''; } let d = 0, j = i + 1, q = null; for (; j < N; j++) { const x = raw[j]; if (q) { if (x === q) q = null; continue; } if (x === '"' || x === "'") q = x; else if ('([{'.includes(x)) d++; else if (d && ')]}'.includes(x)) d--; else if (!d && (x === '}' || x === ':' || (x === '!' && raw[j + 1] !== '='))) break; } if (j >= N) bad("f-string: expecting '}'", l);
        let code = raw.slice(i + 1, j), conv = null, spec = null, pre = ''; if (/[^=!<>]=\s*$/.test(code)) { pre = code; code = code.replace(/=\s*$/, ''); } if (!code.trim()) bad("f-string: valid expression required before '}'", l); if (raw[j] === '!') { conv = raw[j + 1]; j += 2; }
        if (raw[j] === ':') { let d2 = 0, k = j + 1; for (; k < N; k++) { if (raw[k] === '{') d2++; else if (raw[k] === '}' && !d2--) break; } spec = fstr(raw.slice(j + 1, k), un, l); j = k; } if (raw[j] !== '}') bad("f-string: expecting '}'", l);
        if (pre) o.push(pre); o.push({ e: parse('(' + code.trim() + ')', l, true), conv: conv || (pre && !spec ? 'r' : ''), spec }); i = j + 1;
      } if (s) o.push(un(s)); return o;
    }
    if (exprOnly) { const e = named(); if (T[p].k !== 'nl') bad('f-string: invalid syntax'); return e; } const out = []; while (T[p].k !== 'end') out.push(...stmt()); return out;
  }

  /* ================================================= translation */
  const q = (s) => JSON.stringify(s).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'), V = (n) => 'v_' + n.replace(/[^\w]/gu, (c) => '$' + c.codePointAt(0).toString(16));
  const isNode = (e) => e && typeof e === 'object' && !(e instanceof F);
  const patNames = (m, add) => { if (m.n && m.n !== '_') add(m.n); if (m.rest) add(m.rest); if (m.p) patNames(m.p, add); (m.a || []).concat(m.kw || []).forEach((x) => patNames(Array.isArray(x) ? x[1] : x, add)); };
  function names(body, add) { // the names that a function assigns, not looking into inner functions
    const T = (t) => { if (!t) return; if (t.k === 'name') add(t.n); else if (t.k === 'tuple' || t.k === 'list') t.a.forEach(T); else if (t.k === 'star') T(t.v); else X(t); };
    const X = (e) => { if (!isNode(e)) return; if (Array.isArray(e)) return e.forEach(X); if (e.k === 'walrus') add(e.n); if (e.k === 'lambda') return; if (e.f && Array.isArray(e.f) && /^(gen|lc|sc|dc)$/.test(e.k)) return X(e.f[0].it); for (const k in e) X(e[k]); };
    const S = (s) => {
      if (s.k === 'assign') { s.t.forEach(T); X(s.v); } else if (s.k === 'aug') { T(s.t); X(s.v); } else if (s.k === 'for') { T(s.t); X(s.it); s.b.forEach(S); s.e.forEach(S); } else if (s.k === 'while' || s.k === 'if') { X(s.c); s.b.forEach(S); s.e.forEach(S); } else if (s.k === 'with') { s.items.forEach(([e, t]) => { X(e); T(t); }); s.b.forEach(S); }
      else if (s.k === 'try') { s.b.forEach(S); s.h.forEach((h) => { if (h.as) add(h.as); h.b.forEach(S); }); s.e.forEach(S); s.f.forEach(S); } else if (s.k === 'def' || s.k === 'class') add(s.n); else if (s.k === 'import') s.a.forEach(([n, a]) => add(a || n.split('.')[0])); else if (s.k === 'from') { if (s.a !== '*') s.a.forEach(([n, a]) => add(a || n)); } else if (s.k === 'expr' || s.k === 'return') X(s.v); else if (s.k === 'del') s.a.forEach(T); else if (s.k === 'match') { X(s.v); s.c.forEach((c) => { patNames(c.p, add); X(c.g); c.b.forEach(S); }); }
    }; body.forEach(S);
  }
  const hasYield = (e) => (Array.isArray(e) ? e.some(hasYield) : isNode(e) && (e.k === 'yield' || e.k === 'yfrom' || (!/^(def|class|lambda)$/.test(e.k) && Object.keys(e).some((k) => hasYield(e[k])))));
  function translate(ast) {
    let uid = 0, inExc = null, loops = []; const id = (x) => x + (++uid);
    // a scope: { up, kind: 'mod' | 'fn' | 'cls', loc, glob, tmp: helper variables, self }
    const scope = (up, kind, self) => ({ up, kind, loc: new Set(), glob: new Set(), tmp: [], self });
    const find = (S, n) => { if (S.glob.has(n)) return 'g'; if (S.loc.has(n)) return { mod: 'g', cls: 'c', fn: 'l' }[S.kind]; for (let s = S.up; s; s = s.up) if (s.kind === 'fn' && s.loc.has(n)) return 'l'; return 'g'; };
    const get = (S, n) => { const w = find(S, n); return w === 'l' ? '(' + V(n) + '===undefined?P.unbound(' + q(n) + '):' + V(n) + ')' : w === 'c' ? 'P.cget(C,G,' + q(n) + ')' : 'P.gget(G,' + q(n) + ')'; }, set = (S, n, v) => { const w = find(S, n); return (w === 'l' ? V(n) : (w === 'c' ? 'C' : 'G') + '[' + q(n) + ']') + '=' + v; };
    const Y = (s) => '(yield* ' + s + ')', tmp = (S) => { const x = id('x'); S.tmp.push(x); return x; };
    const list = (S, a) => '[' + a.map((e) => (e.k === 'star' ? '...' + Y('P.list(' + E(S, e.v) + ')') : E(S, e))).join(',') + ']';
    const kws = (S, kw) => (!kw.length ? '0' : kw.some((k) => k[0] === null) ? 'P.kws([' + kw.map(([n, e]) => '[' + (n === null ? 'null' : q(n)) + ',' + E(S, e) + ']').join(',') + '])' : '{' + kw.map(([n, e]) => q(n) + ':' + E(S, e)).join(',') + '}'), sl = (S, i) => [i.a, i.b, i.s].map((x) => (x ? E(S, x) : 'null')).join(',');
    function E(S, e) {
      switch (e.k) {
        case 'num': return e.v instanceof F ? 'new P.F(' + e.v.v + ')' : typeof e.v === 'bigint' ? e.v + 'n' : String(e.v); case 'str': return q(e.v); case 'bytes': return 'new P.Bytes(' + q(e.v) + ')'; case 'const': return String(e.v); case 'name': return get(S, e.n);
        case 'fstr': return '(""+' + e.p.map((x) => (typeof x === 'string' ? q(x) : 'P.fmt(' + E(S, x.e) + ',' + q(x.conv) + ',' + (x.spec && x.spec.length ? E(S, { k: 'fstr', p: x.spec }) : '""') + ')')).join('+') + ')';
        case 'tuple': return 'new P.Tuple(' + list(S, e.a) + ')'; case 'list': return list(S, e.a); case 'set': return 'P.mkset(' + list(S, e.a) + ')'; case 'dict': return 'P.mkdict([' + e.a.map(([k, v]) => '[' + (k ? E(S, k) : 'P.SPREAD') + ',' + E(S, v) + ']').join(',') + '])';
        case 'bin': return (e.o === '+' ? 'P.add(' : 'P.bin(' + q(e.o) + ',') + E(S, e.a) + ',' + E(S, e.b) + ')'; case 'un': return 'P.un(' + q(e.o) + ',' + E(S, e.a) + ')'; case 'not': return '!P.t(' + E(S, e.a) + ')';
        case 'and': case 'or': { const x = tmp(S), a = E(S, e.a), b = E(S, e.b); return '(P.t(' + x + '=' + a + ')?' + (e.k === 'and' ? b + ':' + x : x + ':' + b) + ')'; }
        case 'cmp': { let left = E(S, e.a); return '(' + e.r.map(([op, b], i) => { const y = i < e.r.length - 1 ? tmp(S) : null, o = 'P.cmp(' + q(op) + ',' + left + ',' + (y ? y + '=' : '') + E(S, b) + ')'; left = y; return o; }).join('&&') + ')'; }
        case 'ifx': return '(P.t(' + E(S, e.c) + ')?' + E(S, e.a) + ':' + E(S, e.b) + ')'; case 'attr': return 'P.attr(' + E(S, e.o) + ',' + q(e.n) + ')'; case 'sub': return e.i.k === 'slice' ? 'P.slice(' + E(S, e.o) + ',' + sl(S, e.i) + ')' : 'P.item(' + E(S, e.o) + ',' + E(S, e.i) + ')'; case 'slice': return 'new P.Slice(' + sl(S, e) + ')';
        case 'call': if (e.f.k === 'name' && e.f.n === 'super' && !e.a.length) return 'P.superOf(K$,' + (S.self ? V(S.self) : 'null') + ')'; return Y((e.f.k === 'attr' ? 'P.callm(' + E(S, e.f.o) + ',' + q(e.f.n) : 'P.call(' + E(S, e.f)) + ',' + list(S, e.a) + ',' + kws(S, e.kw) + ')');
        case 'await': return Y('P.await(' + E(S, e.v) + ')'); case 'yield': return '(yield new P.Yield(' + (e.v ? E(S, e.v) : 'null') + '))'; case 'yfrom': return Y('P.yfrom(' + E(S, e.v) + ')'); case 'walrus': return '(' + set(S, e.n, E(S, e.v)) + ')'; case 'lambda': return fn(S, '<lambda>', e.a, [{ k: 'return', l: e.l, v: e.v }], {});
        case 'gen': case 'lc': case 'sc': case 'dc': {
          const s = scope(S, 'fn', S.self), tn = (t) => { if (t.k === 'name') s.loc.add(t.n); else if (t.a) t.a.forEach(tn); else if (t.k === 'star') tn(t.v); }; e.f.forEach((f) => tn(f.t)); const first = E(S, e.f[0].it), r = id('r'); let body = e.k === 'gen' ? 'yield new P.Yield(' + E(s, e.v) + ');' : r + (e.k === 'lc' ? '.push(' : e.k === 'sc' ? '.add(' : '.set(') + E(s, e.v) + (e.k === 'dc' ? ',' + E(s, e.w) : '') + ');';
          for (let i = e.f.length - 1; i >= 0; i--) { const f = e.f[i]; if (f.c.length) body = 'if(' + f.c.map((c) => 'P.t(' + E(s, c) + ')').join('&&') + '){' + body + '}'; body = loop(s, i ? E(s, f.it) : 'I$', f.t, body); }
          const g = e.k === 'gen', code = '(function*(I$){let ' + [...s.loc].map(V).concat(s.tmp, 'L=0').join(',') + ';' + (g ? '' : 'const ' + r + '=' + { lc: '[]', sc: 'new P.PSet()', dc: 'new P.Dict()' }[e.k] + ';') + body + (g ? '' : 'return ' + r + ';') + '})(' + first + ')'; return g ? 'new P.Gen(' + code + ',"<genexpr>")' : Y(code);
        }
        case 'star': throw new PySyntax("can't use starred expression here", e.l);
      } throw new PySyntax('invalid syntax', e.l);
    }
    function loop(S, it, t, body, lab) { const a = id('i'), r = id('n'); return 'const ' + a + '=' + Y('P.iter(' + it + ')') + ';' + (lab ? lab + ':' : '') + 'for(;;){if(++P.k>5000)yield P.tick();const ' + r + '=' + a + '.n?' + a + '.n():yield* ' + a + '.g();if(' + r + '===P.END)break;' + A(S, t, r) + body + '}'; }
    function A(S, t, v) {
      if (t.k === 'name') return set(S, t.n, v) + ';'; if (t.k === 'attr') return 'P.setattr(' + E(S, t.o) + ',' + q(t.n) + ',' + v + ');'; if (t.k === 'sub') return t.i.k === 'slice' ? 'P.setslice(' + E(S, t.o) + ',' + sl(S, t.i) + ',' + v + ');' : 'P.setitem(' + E(S, t.o) + ',' + E(S, t.i) + ',' + v + ');';
      const u = id('u'); return 'const ' + u + '=P.unpack(' + Y('P.many(' + v + ')') + ',' + t.a.length + ',' + t.a.findIndex((x) => x.k === 'star') + ');' + t.a.map((x, i) => A(S, x.k === 'star' ? x.v : x, u + '[' + i + ']')).join('');
    }
    function fn(S, n, a, body, o) {
      const s = scope(S, 'fn', a.length && a[0].t === 'p' ? a[0].n : null), non = new Set(), keep = [inExc, loops]; inExc = null; loops = [];
      const g = (x) => { if (x.k === 'global') x.n.forEach((y) => s.glob.add(y)); if (x.k === 'nonlocal') x.n.forEach((y) => { let u = S; while (u && !(u.kind === 'fn' && u.loc.has(y))) u = u.up; if (!u) throw new PySyntax("no binding for nonlocal '" + y + "' found", x.l); non.add(y); }); if (x.k === 'def' || x.k === 'class') return; ['b', 'e', 'f'].forEach((k) => { if (Array.isArray(x[k])) x[k].forEach(g); }); if (x.h) x.h.forEach((h) => h.b.forEach(g)); if (x.k === 'match') x.c.forEach((c) => c.b.forEach(g)); }; body.forEach(g);
      a.forEach((x) => x.n && s.loc.add(x.n)); names(body, (x) => { if (!s.glob.has(x) && !non.has(x)) s.loc.add(x); }); const ps = a.filter((x) => x.n).map((x) => x.n), code = B(s, body); [inExc, loops] = keep;
      return 'new P.Fn(' + q(n) + ',' + q(a.map((x) => [x.n || '', x.t])) + ',[' + a.map((x) => (x.d ? E(S, x.d) : 'undefined')).join(',') + '],function*(' + ps.map(V).join(',') + '){let ' + [...s.loc].filter((x) => !ps.includes(x)).map(V).concat(s.tmp, 'L=0').join(',') + ';try{' + code + '}catch(e){throw P.tb(e,' + q(n) + ',L)}return null;},' + ((hasYield(body) ? 1 : 0) + (o.async ? 2 : 0)) + ',' + (body[0] && body[0].k === 'expr' && body[0].v.k === 'str' ? q(body[0].v.v) : 'null') + ')';
    }
    const B = (S, b) => b.map((s) => 'L=' + s.l + ';' + St(S, s)).join('\n'), deco = (S, s, o) => s.deco.slice().reverse().reduce((x, d) => Y('P.call(' + E(S, d) + ',[' + x + '],0)'), o);
    function St(S, s) {
      switch (s.k) {
        case 'match': {
          const m = id('m'), w = id('M'), pt = (x) => { switch (x.t) { case 'val': return '{t:"val",v:' + E(S, x.v) + '}'; case 'cls': return '{t:"cls",c:' + E(S, x.c) + ',a:[' + x.a.map(pt).join(',') + '],kw:[' + x.kw.map(([n, y]) => '[' + q(n) + ',' + pt(y) + ']').join(',') + ']}'; case 'map': return '{t:"map",a:[' + x.a.map(([k, y]) => '[' + E(S, k) + ',' + pt(y) + ']').join(',') + '],rest:' + q(x.rest) + '}'; case 'as': return '{t:"as",n:' + q(x.n) + ',p:' + pt(x.p) + '}'; case 'or': case 'seq': return '{t:' + q(x.t) + ',a:[' + x.a.map(pt).join(',') + ']}'; } return JSON.stringify(x); };
          return w + ':{const ' + m + '=' + E(S, s.v) + ';' + s.c.map((c) => { const b = id('b'), ns = new Set(); patNames(c.p, (n) => ns.add(n)); return '{L=' + c.l + ';const ' + b + '={};if(P.pat(' + m + ',' + pt(c.p) + ',' + b + ')){' + [...ns].map((n) => set(S, n, b + '[' + q(n) + ']') + ';').join('') + (c.g ? 'if(P.t(' + E(S, c.g) + ')){' : '{') + B(S, c.b) + 'break ' + w + ';}}}'; }).join('') + '}';
        }
        case 'pass': case 'global': case 'nonlocal': return ''; case 'expr': return E(S, s.v) + ';'; case 'return': if (S.kind !== 'fn') throw new PySyntax("'return' outside function", s.l); return 'return ' + (s.v ? E(S, s.v) : 'null') + ';';
        case 'assign': { const n = s.ann && S.kind === 'cls' ? 'P.ann(C,' + q(s.t[0].n) + ');' : ''; if (!s.v) return n; const v = id('v'); return n + '{const ' + v + '=' + E(S, s.v) + ';' + s.t.map((t) => A(S, t, v)).join('') + '}'; }
        case 'aug': { const op = 'P.aug(' + q(s.op) + ','; if (s.t.k === 'name') return set(S, s.t.n, op + get(S, s.t.n) + ',' + E(S, s.v) + ')') + ';'; const o = id('o'), i = id('j'); return '{const ' + o + '=' + E(S, s.t.o) + ',' + i + '=' + (s.t.k === 'attr' ? q(s.t.n) : E(S, s.t.i)) + ';' + (s.t.k === 'attr' ? 'P.setattr(' : 'P.setitem(') + o + ',' + i + ',' + op + (s.t.k === 'attr' ? 'P.attr(' : 'P.item(') + o + ',' + i + '),' + E(S, s.v) + '));}'; }
        case 'if': return 'if(P.t(' + E(S, s.c) + ')){' + B(S, s.b) + '}' + (s.e.length ? 'else{' + B(S, s.e) + '}' : '');
        case 'while': case 'for': { const l = id('W'), f = id('f'), h = E(S, s.k === 'for' ? s.it : s.c); loops.push([l, f]); const b = B(S, s.b); loops.pop(); return '{let ' + f + '=true;' + (s.k === 'for' ? loop(S, h, s.t, b, l) : l + ':for(;;){if(++P.k>5000)yield P.tick();L=' + s.l + ';if(!P.t(' + h + '))break;' + b + '}') + (s.e.length ? 'if(' + f + '){' + B(S, s.e) + '}' : '') + '}'; }
        case 'break': case 'continue': { const w = loops[loops.length - 1]; if (!w) throw new PySyntax(s.k === 'break' ? "'break' outside loop" : "'continue' not properly in loop", s.l); return s.k === 'break' ? w[1] + '=false;break ' + w[0] + ';' : 'continue ' + w[0] + ';'; }
        case 'raise': return !s.v ? (inExc ? 'throw ' + inExc + ';' : 'throw P.err("RuntimeError","No active exception to reraise");') : 'throw P.raise(' + Y('P.exc(' + E(S, s.v) + ')') + ',' + (s.from ? E(S, s.from) : 'undefined') + ',' + (inExc || 'null') + ');';
        case 'try': {
          const e = id('e'), ok = id('k'), was = inExc; let o = '{let ' + ok + '=false;' + (s.h.length ? 'try{' : '') + B(S, s.b) + '\n' + ok + '=true;';
          if (s.h.length) { o += '}catch(' + e + 'x){const ' + e + '=P.caught(' + e + 'x);'; inExc = e; s.h.forEach((h, i) => { o += (i ? 'else ' : '') + (h.ty ? 'if(P.match(' + e + ',' + E(S, h.ty) + '))' : 'if(1)') + '{' + (h.as ? set(S, h.as, e + '.o') + ';' : '') + B(S, h.b) + '}'; }); inExc = was; o += (s.h.some((h) => !h.ty) ? '' : 'else throw ' + e + ';') + '}'; }
          o += (s.e.length ? 'if(' + ok + '){' + B(S, s.e) + '}' : '') + '}'; return s.f.length ? 'try' + o + 'finally{' + B(S, s.f) + '}' : o;
        }
        case 'with': { let o = B(S, s.b); const as = s.async ? ',1' : ''; for (let i = s.items.length - 1; i >= 0; i--) { const [e, t] = s.items[i], m = id('m'), v = id('v'), x = id('e'), ok = id('k'); o = '{const ' + m + '=' + E(S, e) + ',' + v + '=' + Y('P.enter(' + m + as + ')') + ';let ' + ok + '=true;try{' + (t ? A(S, t, v) : '') + o + '}catch(' + x + '){' + ok + '=false;const y=P.caught(' + x + ');if(!' + Y('P.exit(' + m + ',y' + as + ')') + ')throw y;}finally{if(' + ok + ')' + Y('P.exit(' + m + ',null' + as + ')') + ';}}'; } return o; }
        case 'def': return set(S, s.n, deco(S, s, fn(S, s.n, s.a, s.b, s))) + ';';
        case 'class': { const c = scope(S, 'cls'), was = loops; loops = []; names(s.b, (x) => c.loc.add(x)); const body = B(c, s.b); loops = was; return set(S, s.n, deco(S, s, Y('(function*(){let K$=null,L=0' + c.tmp.map((x) => ',' + x).join('') + ';const C=Object.create(null);try{' + body + '}catch(e){throw P.tb(e,' + q(s.n) + ',L)}return K$=' + Y('P.mkclass(' + q(s.n) + ',' + list(S, s.a.a) + ',C,' + kws(S, s.a.kw) + ')') + ';})()'))) + ';'; }
        case 'import': return s.a.map(([n, a]) => set(S, a || n.split('.')[0], 'P.import(' + q(n) + ',' + (a ? 1 : 0) + ')') + ';').join('');
        case 'from': { const m = id('m'); return '{const ' + m + '=P.import(' + q(s.n) + ',1);' + (s.a === '*' ? 'Object.assign(G,' + m + '.d);' : s.a.map(([n, a]) => set(S, a || n, 'P.from(' + m + ',' + q(n) + ')') + ';').join('')) + '}'; }
        case 'del': return s.a.map((t) => (t.k === 'name' ? (find(S, t.n) === 'l' ? V(t.n) + '=undefined;' : 'P.gdel(' + (find(S, t.n) === 'c' ? 'C' : 'G') + ',' + q(t.n) + ');') : t.k === 'attr' ? 'P.delattr(' + E(S, t.o) + ',' + q(t.n) + ');' : t.i.k === 'slice' ? 'P.setslice(' + E(S, t.o) + ',' + sl(S, t.i) + ',[]);' : 'P.delitem(' + E(S, t.o) + ',' + E(S, t.i) + ');')).join('');
        case 'assert': return 'if(!P.t(' + E(S, s.c) + '))throw P.err("AssertionError",' + (s.m ? 'P.str(' + E(S, s.m) + ')' : '""') + ');';
      } throw new PySyntax('invalid syntax', s.l);
    }
    const M = scope(null, 'mod'), code = B(M, ast); return 'return function*(P,G){let K$=null,L=0' + M.tmp.map((x) => ',' + x).join('') + ';try{' + code + '}catch(e){throw P.tb(e,"<module>",L)}}';
  }
  PY.js = (src) => translate(parse(src.replace(/\r\n?/g, '\n'))); PY.compile = (src) => new Function(PY.js(src))();
})();
