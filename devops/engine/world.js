/*
 * world.js: the pretend computer behind every console in the DevOps course.
 *
 *   var w = new OPS.World({ files: { 'app/server.js': '...' }, cwd: '~/cafe' });
 *   w.run('ls -la | grep app')  → { code, out }        runs a command line and answers at once
 *   w.tick(10)                                         ten seconds pass (containers start, probes fire...)
 *
 * It has files, a small shell (pipes, && || ;, > >> <, quotes, $VAR, $(...), here-documents) and a clock.
 * Every other tool registers its commands here: OPS.command('docker', function (args, io, w) { ...; return exit code; }).
 *   io.in: text from the pipe, io.out(text), io.err(text), io.env
 * A tool can also react to time: OPS.onTick(fn(w, seconds)) and add to new worlds: OPS.onNew(fn(w, opts)).
 */
(function () {
  'use strict';
  var OPS = window.OPS = window.OPS || {};
  var CMDS = OPS.commands = {}, TICKS = [], NEWS = [];
  OPS.command = function (names, fn, help) { [].concat(names).forEach(function (n) { CMDS[n] = fn; fn.help = help; }); };
  OPS.onTick = function (fn) { TICKS.push(fn); };
  OPS.onNew = function (fn) { NEWS.push(fn); };
  OPS.START = Date.UTC(2026, 11, 28, 9, 0, 0);

  function World(o) {
    o = o || {};
    this.files = {};
    this.now = 0;
    this.home = '/home/learner';
    this.cwd = /^\//.test(o.cwd || '') ? o.cwd : this.home + (o.cwd ? '/' + o.cwd : '');
    this.env = Object.assign({ HOME: this.home, USER: 'learner', PATH: '/usr/local/bin:/usr/bin:/bin', PWD: this.cwd }, o.env);
    this.history = [];
    this.log = [];          // every command line that ran: { line, code, out }
    this.last = 0;
    this.seq = 0;
    this.opts = o;
    var w = this;
    Object.keys(o.files || {}).forEach(function (p) { w.write(p, o.files[p]); });
    NEWS.forEach(function (f) { f(w, o); }); if (this.settleFor) { this.tick(this.settleFor); this.settleFor = 0; if (this.visits) this.visits = { ok: 0, bad: 0, list: [] }; }
  }
  var P = World.prototype;
  OPS.World = World;

  /* files: only files are stored, a folder exists when something is in it (or was made with mkdir) */
  P.path = function (p) {
    p = String(p || '.');
    if (p === '~' || p.slice(0, 2) === '~/') p = this.home + p.slice(1);
    if (p[0] !== '/') p = this.cwd + '/' + p;
    var out = [];
    p.split('/').forEach(function (s) { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); });
    return '/' + out.join('/');
  };
  P.write = function (p, text) { this.files[this.path(p)] = String(text); this.fileStamp = (this.fileStamp || 0) + 1; };
  P.read = function (p) { var f = this.files[this.path(p)]; return f === undefined || f === null ? null : f; };
  P.isDir = function (p) {
    p = this.path(p);
    if (p === '/' || p === this.home || p === this.cwd || p === '/tmp') return true;
    for (var k in this.files) if (k.indexOf(p + '/') === 0) return true;
    return false;
  };
  P.list = function (p) {
    p = this.path(p); if (p !== '/') p += '/';
    var out = {};
    for (var k in this.files) if (k.indexOf(p) === 0) { var rest = k.slice(p.length), i = rest.indexOf('/'); out[i < 0 ? rest : rest.slice(0, i)] = i >= 0; }
    return Object.keys(out).filter(Boolean).sort().map(function (n) { return { name: n, dir: out[n] }; });
  };
  P.tree = function (p) { p = this.path(p); if (p !== '/') p += '/'; return Object.keys(this.files).filter(function (k) { return k.indexOf(p) === 0 && !/\/\.keep$/.test(k); }).sort(); };
  P.rel = function (p) { var c = this.cwd + '/'; return p.indexOf(c) === 0 ? p.slice(c.length) : p.indexOf(this.home + '/') === 0 ? '~/' + p.slice(this.home.length + 1) : p; };
  P.remove = function (p) { p = this.path(p); var n = 0; for (var k in this.files) if (k === p || k.indexOf(p + '/') === 0) { delete this.files[k]; n++; } return n; };

  /* time */
  P.tick = function (s) {
    var w = this;
    for (var i = 0; i < s; i++) { w.now++; TICKS.forEach(function (f) { f(w, 1); }); }
  };
  P.date = function (sec) { return new Date(OPS.START + (sec === undefined ? this.now : sec) * 1000); };
  P.iso = function (sec) { return this.date(sec).toISOString().replace(/\.\d+Z/, 'Z'); };
  OPS.hash = function (s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
  OPS.hex = function (s, n) { var o = ''; for (var i = 0; o.length < n; i++) o += ('0000000' + OPS.hash(s + '#' + i).toString(16)).slice(-8); return o.slice(0, n); };
  var ALNUM = 'bcdfghjklmnpqrstvwxz2456789';
  OPS.word = function (s, n) { var o = ''; for (var i = 0; i < n; i++) o += ALNUM[OPS.hash(s + '~' + i) % ALNUM.length]; return o; };
  P.id = function (tag) { return OPS.hash((tag || '') + ':' + (++this.seq)); };
  P.rand = function () { return OPS.hash('r' + (++this.seq)) / 4294967296; };

  /* tables like the real tools print them */
  OPS.table = function (rows, gap) {
    var w = [];
    rows.forEach(function (r) { r.forEach(function (c, i) { w[i] = Math.max(w[i] || 0, String(c).length); }); });
    return rows.map(function (r) { return r.map(function (c, i) { return i === r.length - 1 ? String(c) : String(c) + ' '.repeat(w[i] - String(c).length + (gap || 3)); }).join('').replace(/\s+$/, ''); }).join('\n') + '\n';
  };
  OPS.age = function (s) {
    s = Math.max(0, Math.round(s));
    if (s < 120) return s + 's';
    if (s < 600) return Math.floor(s / 60) + 'm' + (s % 60 ? s % 60 + 's' : '');
    if (s < 7200) return Math.floor(s / 60) + 'm';
    if (s < 172800) return Math.floor(s / 3600) + 'h';
    return Math.floor(s / 86400) + 'd';
  };
  // options: flags(args, { f: 'file', o: 'output' }, ['w', 'watch']) → { _: [plain], file, output, watch: true }; the third list needs no value
  OPS.flags = function (args, short, bools) {
    var f = { _: [] }, i;
    function put(k, v) { if (f[k] === undefined) f[k] = v; else f[k] = [].concat(f[k], v); }
    for (i = 0; i < args.length; i++) {
      var a = args[i], m;
      if (a === '--') { f.rest = args.slice(i + 1); break; }
      if ((m = /^--([^=]+)(?:=([\s\S]*))?$/.exec(a))) {
        if (m[2] !== undefined) put(m[1], m[2]);
        else if (bools && bools.indexOf(m[1]) >= 0) f[m[1]] = true;
        else if (i + 1 < args.length) put(m[1], args[++i]); else f[m[1]] = true;
      } else if (/^-[^-\d]/.test(a)) {
        var c = a.slice(1), long;
        for (var j = 0; j < c.length; j++) {
          long = (short || {})[c[j]] || c[j];
          if (bools && bools.indexOf(long) >= 0) { f[long] = true; continue; }
          var v = c.slice(j + 1).replace(/^=/, '');
          if (!v && i + 1 < args.length) v = args[++i];
          put(long, v); break;
        }
      } else f._.push(a);
    }
    return f;
  };
  OPS.list = function (v) { return v === undefined || v === true ? [] : [].concat(v); };

  /* ---------------------------------------------------------------- shell */
  function Err(m) { this.message = m; }
  function lex(src) {
    var t = [], i = 0, cur = null, here = [];
    function push() { if (cur) { t.push(cur); cur = null; } }
    function add(s, q) { cur = cur || { w: [] }; cur.w.push({ s: s, q: q }); }
    function inTest() { for (var n = t.length - 1; n >= 0 && !t[n].op; n--) { var s = t[n].w[0].s; if (s === ']]') return false; if (s === '[[') return true; } return false; }
    while (i < src.length) {
      var c = src[i];
      if (c === '\\' && src[i + 1] === '\n') { i += 2; continue; }
      if (c === '\n') {
        push(); i++;
        here.forEach(function (h) {
          var end = src.slice(i).search(new RegExp('^' + (h.dash ? '\\t*' : '') + h.word.replace(/[^\w]/g, '\\$&') + '$', 'm'));
          if (end < 0) end = src.length - i;
          h.text = src.slice(i, i + end); if (h.dash) h.text = h.text.replace(/^\t+/gm, '');
          i += end; var nl = src.indexOf('\n', i); i = nl < 0 ? src.length : nl + 1;
        });
        here = []; t.push({ op: ';' }); continue;
      }
      if (/\s/.test(c)) { push(); i++; continue; }
      if (c === '#' && !cur) { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === "'") { var e = src.indexOf("'", i + 1); if (e < 0) throw new Err('unexpected end of line: a \' is still open'); add(src.slice(i + 1, e), 1); i = e + 1; continue; }
      if (c === '"') {
        var b = ''; i++;
        while (i < src.length && src[i] !== '"') { if (src[i] === '\\' && /["\\$`]/.test(src[i + 1])) { b += src[i + 1] === '$' ? '\u0001' : src[i + 1]; i += 2; } else if (src[i] === '$' && src[i + 1] === '(') { var k = close(src, i + 1); b += src.slice(i, k + 1); i = k + 1; } else b += src[i++]; }
        if (i >= src.length) throw new Err('unexpected end of line: a " is still open');
        add(b, 2); i++; continue;
      }
      if (c === '\\') { add(src[i + 1] || '', 1); i += 2; continue; }
      if (c === '$' && src[i + 1] === '(') { var k2 = close(src, i + 1); add(src.slice(i, k2 + 1), 0); i = k2 + 1; continue; }
      var m = /^(?:&&|\|\||2>&1|2>\/dev\/null|1?>&2|&>|>>|<<-?|[|;<>&])/.exec(src.slice(i));
      if (m && /^(&&|\|\||[<>])$/.test(m[0]) && inTest()) { push(); t.push({ w: [{ s: m[0], q: 1 }] }); i += m[0].length; continue; }
      if (m && !(/^\d/.test(m[0]) && cur)) {
        push(); i += m[0].length;
        if (m[0].slice(0, 2) === '<<') {
          var h = /^\s*(['"]?)([\w.-]+)\1/.exec(src.slice(i)); if (!h) throw new Err('syntax error near <<');
          i += h[0].length; var ho = { op: '<<', word: h[2], raw: !!h[1], dash: m[0] === '<<-', text: '' }; here.push(ho); t.push(ho);
        } else t.push({ op: m[0] === '1>&2' ? '>&2' : m[0] });
        continue;
      }
      var s = ''; while (i < src.length && !/[\s'"\\|;<>&]/.test(src[i]) && !(src[i] === '$' && src[i + 1] === '(')) s += src[i++];
      add(s, 0);
    }
    push();
    return t;
  }
  function close(s, i) { var d = 0; for (; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')' && !--d) return i; } throw new Err('unexpected end of line: a ( is still open'); }

  function sum(s, env) { s = s.replace(/\$?\{?([A-Za-z_]\w*)\}?/g, function (_, k) { return +env[k] || 0; }); if (!/^[\d\s+*\/%()<>=!&|?:.-]*$/.test(s)) throw new Err('syntax error in $(( ))'); return String(Math.trunc(Number(Function('return (' + s + ')')()))); }
  function cutOff(v, op, pat) { var r = '(' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, op.length === 2 ? '.*' : '.*?').replace(/\?/g, '.') + ')'; if (op[0] === '#') return v.replace(new RegExp('^' + r), ''); var m = new RegExp('^(' + (op.length === 2 ? '.*?' : '.*') + ')' + r + '$').exec(v); return m ? m[1] : v; }
  P.expand = function (s, env) {
    var w = this;
    return s.replace(/\$\(\(((?:[^()]|\([^()]*\))*)\)\)|\$\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)|\$\{(#?)(\w+|@)((?::-|:=|:\?|:\+|##?|%%?|\/\/?|:|-)[^}]*)?\}|\$(\w+|[?@#])/g, function (_, calc, cmd, len, a, op, b) {
      if (calc !== undefined) return sum(calc, env);
      if (cmd !== undefined) { var r = w.exec(cmd, Object.assign({}, env), null, { pipefail: false }); w.subCode = r.code; return r.out.replace(/\n+$/, ''); }
      var k = a || b, v = k === '?' ? w.last : env[k], m; if (len) return String(v || '').length;
      if (op && (m = /^(:-|:=|:\?|:\+|-)([\s\S]*)$/.exec(op))) { if (m[1] === ':+') return v ? w.expand(m[2], env) : ''; if (v !== undefined && v !== '') return v; if (m[1] === ':?') { var x = new Exit(1); x.text = 'bash: ' + k + ': ' + (w.expand(m[2], env) || 'parameter null or not set') + '\n'; throw x; } var d = w.expand(m[2], env); if (m[1] === ':=') env[k] = d; return d; }
      if (v === undefined) { if (w.nounset && !/^[@#]$/.test(k)) { var u = new Exit(1); u.text = 'bash: ' + k + ': unbound variable\n'; throw u; } v = ''; } v = String(v);
      if (!op) return v; if (/^[#%]/.test(op)) { m = /^(##?|%%?)([\s\S]*)$/.exec(op); return cutOff(v, m[1], w.expand(m[2], env)); } if (op[0] === '/') { m = /^(\/\/?)([^\/]*)\/?([\s\S]*)$/.exec(op); return m[1] === '//' ? v.split(m[2]).join(m[3]) : v.replace(m[2], function () { return m[3]; }); } m = op.slice(1).split(':'); return v.substr(+m[0] || 0, m[1] === undefined ? undefined : +m[1]);
    }).replace(/\u0001/g, '$');
  };
  P.words = function (tok, env) {
    var w = this, text = '', quoted = false, split = [];
    tok.w.forEach(function (p) {
      if (p.q === 1) { text += p.s; quoted = true; }
      else if (p.q === 2) { text += w.expand(p.s, env); quoted = true; }
      else { var x = w.expand(p.s, env); if (!text && x[0] === '~') x = w.home + x.slice(1); text += x; if (/\$/.test(p.s) && /\s/.test(x)) split = 1; }
    });
    if (split === 1 && !quoted && !/^[A-Za-z_]\w*=/.test(tok.w[0].s)) return text.trim().split(/\s+/);
    if (!quoted && /[*?]/.test(text) && !/^-|=/.test(text)) {
      var dir = text.indexOf('/') >= 0 ? text.slice(0, text.lastIndexOf('/')) : '.', pat = text.slice(text.lastIndexOf('/') + 1);
      var re = new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
      var hit = w.list(dir).filter(function (f) { return re.test(f.name) && (f.name[0] !== '.' || pat[0] === '.'); }).map(function (f) { return (dir === '.' ? '' : dir + '/') + f.name; });
      if (hit.length) return hit;
    }
    return [text];
  };

  // Reading a script: lists of pipelines, with if, for, while, { } and functions inside.
  function parse(t) {
    var i = 0;
    function key(x) { return x && x.w && x.w.length === 1 && !x.w[0].q ? x.w[0].s : ''; }
    function skip() { while (t[i] && t[i].op === ';') i++; }
    function need(k) { skip(); if (key(t[i]) !== k) throw new Err('syntax error: `' + k + "' is missing"); i++; }
    function part() {
      var k = key(t[i]), n;
      if (k === 'if') { i++; n = { k: 'if', arms: [], other: null }; for (;;) { var c = list(['then']); need('then'); n.arms.push([c, list(['elif', 'else', 'fi'])]); if (key(t[i]) === 'elif') { i++; continue; } if (key(t[i]) === 'else') { i++; n.other = list(['fi']); } need('fi'); break; } }
      else if (k === 'while' || k === 'until') { i++; n = { k: 'while', not: k === 'until', cond: list(['do']) }; need('do'); n.body = list(['done']); need('done'); }
      else if (k === 'for') { i++; n = { k: 'for', name: key(t[i++]), words: [] }; if (key(t[i]) === 'in') { i++; while (t[i] && t[i].w) n.words.push(t[i++]); } need('do'); n.body = list(['done']); need('done'); }
      else if (k === '{') { i++; n = { k: 'group', body: list(['}']) }; need('}'); }
      else if (/^[\w-]+\(\)$/.test(k)) { i++; skip(); if (key(t[i]) !== '{') throw new Err('syntax error: a function needs { }'); n = { k: 'fn', name: k.slice(0, -2), body: part() }; return n; }
      else if (/^(then|do|done|fi|elif|else|\})$/.test(k)) throw new Err('syntax error near unexpected token `' + k + "'");
      else n = { k: 'cmd' };
      n.t = []; while (t[i] && (t[i].w || /[<>]/.test(t[i].op))) n.t.push(t[i++]); return n;
    }
    function list(end) {
      var L = [], join = ';';
      for (;;) {
        skip(); if (!t[i]) { if (end) throw new Err('syntax error: unexpected end of file, `' + end[end.length - 1] + "' is missing"); return L; }
        if (end && end.indexOf(key(t[i])) >= 0) return L;
        if (!t[i].w && !/[<>]/.test(t[i].op)) throw new Err('syntax error near unexpected token `' + t[i].op + "'");
        var p = { pipe: [], join: join, neg: false }; if (key(t[i]) === '!') { p.neg = true; i++; }
        p.pipe.push(part()); while (t[i] && t[i].op === '|') { i++; skip(); p.pipe.push(part()); }
        L.push(p); var o = t[i] && t[i].op; join = o === '&&' || o === '||' ? o : ';'; p.next = join; if (o === '&') p.bg = true; if (o) { i++; if (join !== ';') skip(); }
      }
    }
    return list(null);
  }
  function Exit(c) { this.exit = c; }

  // runs a whole script text; out is what the screen shows. set -e, -u, -x and pipefail count inside one text.
  P.exec = function (src, env, sink, S) {
    var w = this, out = '', code = 0, tree, oldU = w.nounset; env = env || w.env; S = S || {}; w.nounset = S.u;
    function say(s) { out += s; if (sink) sink(s); }
    try { tree = parse(lex(src)); } catch (e) { w.nounset = oldU; if (!(e instanceof Err)) throw e; say('bash: ' + e.message + '\n'); w.last = 2; return { code: 2, out: out }; }
    function list(L, cx, soft) {
      L.forEach(function (l) {
        if ((l.join === '&&' && code) || (l.join === '||' && !code)) return;
        var safe = soft || l.neg || l.next !== ';', input = cx.in, piped = cx.piped, worst = 0;
        l.pipe.forEach(function (p, n) {
          var last = n === l.pipe.length - 1, buf = '', c2 = { in: input, h: n ? { v: input } : cx.h, piped: piped, bg: l.bg, tty: last && cx.tty, err: cx.err, out: last ? cx.out : function (s) { buf += s; } };
          part(p, c2, safe || !last); if (code) worst = code; input = buf; piped = true;
        });
        if (S.pipefail && worst) code = worst; if (l.neg) code = code ? 0 : 1; w.last = code;
        if (code && S.e && !safe) throw new Exit(code);
      });
    }
    function part(p, cx, soft) {
      var args = [], file = null, append = false, buf = '', both = false, quiet = false, toErr = false, i, r;
      if (p.k === 'fn') { (w.fns = w.fns || {})[p.name] = p.body; code = 0; return; }
      for (i = 0; i < p.t.length; i++) {
        var x = p.t[i];
        if (x.op === '>' || x.op === '>>' || x.op === '&>') { append = x.op === '>>'; file = w.words(p.t[++i] || { w: [{ s: '', q: 1 }] }, env)[0]; if (x.op === '&>') both = true; }
        else if (x.op === '<') { r = w.words(p.t[++i], env)[0]; cx.in = r === '/dev/null' ? '' : w.read(r); cx.h = { v: cx.in }; if (cx.in === null) { cx.err('bash: ' + r + ': No such file or directory\n'); code = 1; return; } cx.piped = true; }
        else if (x.op === '<<') { cx.in = x.raw ? x.text : w.expand(x.text, env); cx.h = { v: cx.in }; cx.piped = true; }
        else if (x.op === '2>&1') both = true; else if (x.op === '2>/dev/null') quiet = true; else if (x.op === '>&2') toErr = true;
        else if (x.w) args = args.concat(w.words(x, env));
      }
      var o0 = cx.out, e0 = cx.err, o = file === null ? o0 : function (s) { buf += s; }, er = quiet ? function () {} : both ? o : e0; if (toErr) o = e0;
      var c3 = { in: cx.in, h: cx.h, piped: cx.piped, bg: cx.bg, tty: cx.tty && file === null, out: o, err: er };
      if (p.k === 'cmd') simple(args, c3, soft); else block(p, c3, soft);
      if (file !== null && file !== '/dev/null') { if (w.isDir(file) && w.read(file) === null) { e0('bash: ' + file + ': Is a directory\n'); code = 1; } else w.write(file, (append ? w.read(file) || '' : '') + buf); }
    }
    function block(p, cx, soft) {
      var i;
      if (p.k === 'group') return list(p.body, cx, soft);
      if (p.k === 'if') { for (i = 0; i < p.arms.length; i++) { code = 0; list(p.arms[i][0], cx, true); if (!code) return list(p.arms[i][1], cx, soft); } code = 0; if (p.other) list(p.other, cx, soft); return; }
      if (p.k === 'for') { var ws = [].concat.apply([], p.words.map(function (x) { return w.words(x, env); })); code = 0; ws.some(function (v) { env[p.name] = v; try { list(p.body, cx, soft); } catch (e) { if (e.brk) return e.brk === 'break'; throw e; } }); return; }
      var last = 0; for (i = 0; i < 500; i++) { code = 0; list(p.cond, cx, true); if (!!code !== p.not) break; try { list(p.body, cx, soft); last = code; } catch (e) { if (!e.brk) throw e; if (e.brk === 'break') break; } } code = last;
    }
    function simple(args, cx, soft) {
      var local = env, a = args[0], eq;
      while (args.length && /^[A-Za-z_]\w*=/.test(args[0])) { eq = args[0].indexOf('='); if (local === env) local = Object.assign({}, env); local[args[0].slice(0, eq)] = args[0].slice(eq + 1); args.shift(); if (!args.length) { Object.assign(env, local); code = /\$\(/.test(src) && w.subCode || 0; w.subCode = 0; return; } }
      if (!args.length) { code = 0; return; } a = args[0]; if (S.x) cx.err('+ ' + args.join(' ') + '\n');
      if (a === 'set') { args.slice(1).forEach(function (f, n) { var on = f[0] === '-'; if (/^[-+]\w*o$/.test(f) && args[n + 2] === 'pipefail') S.pipefail = on; if (/^[-+][a-z]+$/.test(f)) { if (/e/.test(f)) S.e = on; if (/u/.test(f)) w.nounset = S.u = on; if (/x/.test(f)) S.x = on; } }); code = 0; return; }
      if (a === 'exit') throw new Exit(args[1] === undefined ? w.last || 0 : +args[1] || 0); if (a === 'return') throw { ret: +args[1] || 0 }; if (a === 'break' || a === 'continue') throw { brk: a };
      if (a === 'export' || a === 'local' || a === 'readonly' || a === 'declare') { args.slice(1).forEach(function (x) { var i = x.indexOf('='); if (i > 0) env[x.slice(0, i)] = x.slice(i + 1); }); code = 0; return; }
      if (a === 'unset') { args.slice(1).forEach(function (x) { delete env[x]; }); code = 0; return; }
      if (a === 'read') { var v = args.filter(function (x, i) { return i && x[0] !== '-'; }), nl = cx.h.v.indexOf('\n'), ln = nl < 0 ? cx.h.v : cx.h.v.slice(0, nl); if (!cx.h.v) { code = 1; return; } cx.h.v = nl < 0 ? '' : cx.h.v.slice(nl + 1); var ws = ln.trim().split(/\s+/); v.forEach(function (k, i) { env[k] = v.length === 1 ? ln : i === v.length - 1 ? ws.slice(i).join(' ') : ws[i] || ''; }); code = 0; return; }
      if (a === 'time') { var t0 = w.now; args.shift(); if (args.length) simple(args, cx, soft); var el = w.now - t0 || 0.04; cx.err('\nreal    ' + Math.floor(el / 60) + 'm' + (el % 60).toFixed(3) + 's\n'); return; }
      if (a === 'source' || a === '.') { var t = w.read(args[1]); if (t === null) { cx.err('bash: ' + args[1] + ': No such file or directory\n'); code = 1; return; } list(parse(lex(t)), cx, soft); return; }
      if (w.fns && w.fns[a] && !cx.noFn) { var keep = {}; ['1', '2', '3', '4', '5', '@', '#'].forEach(function (k, n) { keep[k] = env[k]; if (n < 5) env[k] = args[n + 1]; }); env['@'] = args.slice(1).join(' '); env['#'] = String(args.length - 1); try { part(w.fns[a], cx, soft); } catch (e) { if (e.ret === undefined) throw e; code = e.ret; } Object.assign(env, keep); return; }
      code = w.command(args, { in: cx.in, piped: cx.piped, env: local, tty: cx.tty, bg: cx.bg, out: cx.out, err: cx.err });
    }
    try { list(tree, { in: S.in || '', h: { v: S.in || '' }, piped: !!S.in, tty: true, out: say, err: say }, false); } catch (e) { if (e && e.exit !== undefined) { code = e.exit; if (e.text) say(e.text); } else if (e instanceof Err) { say('bash: ' + e.message + '\n'); code = 2; } else if (!(e && (e.brk || e.ret !== undefined))) { w.nounset = oldU; throw e; } }
    w.nounset = oldU; w.last = code; return { code: code, out: out };
  };
  P.command = function (args, io) {
    var name = args[0].replace(/^.*\/(?=(?:bash|sh)$)/, ''), fn = CMDS[name];
    if (/^\.\/|\.sh$/.test(name) && this.read(name) !== null) { fn = CMDS.bash; args = ['bash'].concat(args); }
    if (!fn) { io.err('bash: ' + args[0] + ': command not found\n'); return 127; }
    var code;
    try { code = fn.call(this, args.slice(1), io, this); }
    catch (e) { if (e && e.ops) { io.err(e.ops); return e.code || 1; } throw e; }
    return code || 0;
  };
  OPS.fail = function (text, code) { throw { ops: text.replace(/\n?$/, '\n'), code: code || 1 }; };

  // what the learner types
  P.run = function (line, sink) {
    if (line.trim()) this.history.push(line);
    var before = this.now, r = this.exec(line, this.env, sink);
    if (line.trim()) this.log.push({ line: line, code: r.code, out: r.out, at: before });
    if (this.now === before) this.tick(1);
    return r;
  };
  P.prompt = function () { var c = this.cwd; return (c === this.home ? '~' : c.indexOf(this.home + '/') === 0 ? '~' + c.slice(this.home.length) : c) + ' $ '; };

  /* ---------------------------------------------------------------- everyday commands */
  var C = OPS.command;
  C('pwd', function (a, io, w) { io.out(w.cwd + '\n'); });
  C('cd', function (a, io, w) { var p = a[0] || '~'; if (!w.isDir(p)) OPS.fail('bash: cd: ' + p + ': No such file or directory'); w.cwd = w.path(p); w.env.PWD = w.cwd; });
  C('clear', function (a, io) { io.out('\f'); });
  C('true', function () { return 0; }); C('false', function () { return 1; });
  C('exit', function (a) { return +a[0] || 0; });
  C('echo', function (a, io) { var n = a[0] === '-n', e = a[0] === '-e'; var s = a.slice(n || e ? 1 : 0).join(' '); if (e) s = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t'); io.out(s + (n ? '' : '\n')); });
  C('printf', function (a, io) { var k = 1; io.out(a[0].replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/%[sd]/g, function () { return a[k++] || ''; })); });
  C('date', function (a, io, w) { io.out(a[0] && a[0][0] === '+' ? a[0].slice(1).replace(/%F/, w.iso().slice(0, 10)).replace(/%T/, w.iso().slice(11, 19)).replace(/%s/, Math.floor(w.date() / 1000)).replace(/%Y%m%d/, w.iso().slice(0, 10).replace(/-/g, '')) + '\n' : w.date().toUTCString().replace(',', '') + '\n'); });
  C('sleep', function (a, io, w) { w.tick(Math.min(3600, Math.round(parseFloat(a[0]) * ({ m: 60, h: 3600 }[a[0].slice(-1)] || 1)) || 1)); });
  C('history', function (a, io, w) { io.out(w.history.map(function (h, i) { return ('    ' + (i + 1)).slice(-5) + '  ' + h; }).join('\n') + '\n'); });
  C('whoami', function (a, io) { io.out('learner\n'); });
  OPS.uname = function (a, host, w) { var m = w && /amd64/.test(w.opts.arch || '') ? 'x86_64' : 'aarch64', f = a.join(''); return /a/.test(f) ? 'Linux ' + host + ' 6.8.0-64-generic #67-Ubuntu SMP ' + m + ' GNU/Linux' : /r/.test(f) ? '6.8.0-64-generic' : /m/.test(f) ? m : 'Linux'; };
  C('uname', function (a, io, w) { io.out(OPS.uname(a, 'laptop', w) + '\n'); });
  C('hostname', function (a, io) { io.out('laptop\n'); });
  C('env', function (a, io) { io.out(Object.keys(io.env).sort().map(function (k) { return k + '=' + io.env[k]; }).join('\n') + '\n'); });
  C('export', function (a, io, w) { a.forEach(function (x) { var i = x.indexOf('='); if (i > 0) w.env[x.slice(0, i)] = x.slice(i + 1); }); });
  C('unset', function (a, io, w) { a.forEach(function (x) { delete w.env[x]; }); });
  C(['which', 'command'], function (a, io) { var n = a[a.length - 1], ok = CMDS[n]; if (ok) io.out('/usr/local/bin/' + n + '\n'); return ok ? 0 : 1; });
  C(['bash', 'sh'], function (a, io, w) {
    var i = 0, x = false; while (/^-/.test(a[i] || '')) { if (a[i] === '-c') { var r0 = w.exec(a[i + 1], io.env); io.out(r0.out); return r0.code; } if (/x/.test(a[i])) x = true; i++; }
    var text = a[i] ? w.read(a[i]) : io.in; if (text === null) OPS.fail('bash: ' + a[i] + ': No such file or directory', 127);
    var env = Object.assign({}, io.env), S = { x: x, e: a.slice(0, i).some(function (f) { return /^-\w*e/.test(f); }) }; a.slice(i).forEach(function (v, k) { env[k] = v; }); env['@'] = a.slice(i + 1).join(' '); env['#'] = String(Math.max(0, a.length - i - 1));
    var r = w.exec(text, env, null, S); io.out(r.out); return r.code;
  });
  function text(a, io, w, cmd) {
    if (!a.length || a[0] === '-') return io.in;
    return a.map(function (p) { var t = w.read(p); if (t === null) OPS.fail(cmd + ': ' + p + ': ' + (w.isDir(p) ? 'Is a directory' : 'No such file or directory')); return t; }).join('');
  }
  C(['cat', 'less', 'more'], function (a, io, w) {
    var num = a[0] === '-n'; if (num) a = a.slice(1);
    var t = text(a, io, w, 'cat'); if (num) t = t.replace(/\n$/, '').split('\n').map(function (l, i) { return ('     ' + (i + 1)).slice(-6) + '  ' + l; }).join('\n');
    io.out(t && !/\n$/.test(t) ? t + '\n' : t);
  });
  C('tee', function (a, io, w) { var ap = a[0] === '-a'; if (ap) a = a.slice(1); a.forEach(function (p) { w.write(p, (ap ? w.read(p) || '' : '') + io.in); }); io.out(io.in); });
  function mode(w, p, x) { var m = (w.modes || {})[p] || (x.dir || /\.sh$/.test(x.name) ? '755' : '644'); return (x.dir ? 'd' : '-') + m.split('').map(function (d) { return (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-'); }).join(''); }
  C(['ls', 'll'], function (a, io, w) {
    var f = OPS.flags(a, {}, ['l', 'a', 'A', 'R', '1', 'h', 't']), many = f._.length > 1;
    (f._.length ? f._ : ['.']).forEach(function (p, n) {
      var one = w.read(p);
      if (one !== null) { io.out(p + '\n'); return; }
      if (!w.isDir(p)) OPS.fail("ls: cannot access '" + p + "': No such file or directory", 2);
      var L = w.list(p).filter(function (x) { return (f.a || f.A || x.name[0] !== '.') && x.name !== '.keep'; });
      if (many) io.out((n ? '\n' : '') + p + ':\n');
      if (!L.length) return;
      if (f.l) io.out(OPS.table(L.map(function (x) { return [mode(w, w.path(p) + '/' + x.name, x), 'learner', String(x.dir ? 4096 : w.read(w.path(p) + '/' + x.name).length), x.name + (x.dir ? '/' : '')]; }), 1));
      else io.out(L.map(function (x) { return x.name + (x.dir ? '/' : ''); }).join(io.tty ? '  ' : '\n') + '\n');
    });
  });
  C('tree', function (a, io, w) {
    var p = a.filter(function (x) { return x[0] !== '-'; })[0] || '.';
    io.out(p + '\n');
    (function go(d, pre) { var L = w.list(d).filter(function (x) { return x.name !== '.keep' && x.name !== '.git'; }); L.forEach(function (x, i) { var end = i === L.length - 1; io.out(pre + (end ? '└── ' : '├── ') + x.name + '\n'); if (x.dir) go(d + '/' + x.name, pre + (end ? '    ' : '│   ')); }); })(p, '');
  });
  // tar: an archive is kept as a readable list of its files
  C('tar', function (a, io, w) {
    var f = a[0].replace(/^-/, ''), dir = '', names = [], arc = '', i; for (i = 1; i < a.length; i++) { if (a[i] === '-C') dir = a[++i]; else if (!arc && /f/.test(f)) arc = a[i]; else if (a[i][0] !== '-') names.push(a[i]); }
    var base = dir ? w.path(dir) : w.path('.'); if (dir && !w.isDir(dir)) OPS.fail('tar: ' + dir + ': Cannot open: No such file or directory', 2);
    if (/c/.test(f)) {
      var o = {}; names.forEach(function (n) { var p = n === '.' ? base : OPS.World.prototype.path.call({ home: w.home, cwd: base }, n), hit = 0; Object.keys(w.files).forEach(function (k) { if (k === p || k.indexOf(p.replace(/\/$/, '') + '/') === 0) { hit++; if (k !== w.path(arc)) o[k.slice(base.replace(/\/$/, '').length + 1)] = w.files[k]; } }); if (!hit && n !== '.') OPS.fail('tar: ' + n + ': Cannot stat: No such file or directory', 2); });
      w.write(arc, '#tar\n' + JSON.stringify(o)); if (/v/.test(f)) io.out(Object.keys(o).join('\n') + '\n'); return 0;
    }
    var t = w.read(arc); if (t === null) OPS.fail('tar: ' + arc + ': Cannot open: No such file or directory', 2); if (!/^#tar\n/.test(t)) OPS.fail('tar: This does not look like a tar archive', 2);
    var m = JSON.parse(t.slice(5)); Object.keys(m).forEach(function (k) { if (/x/.test(f)) w.write(base.replace(/\/$/, '') + '/' + k, m[k]); if (/t|v/.test(f)) io.out(k + '\n'); });
  });
  C('mkdir', function (a, io, w) { a.filter(function (x) { return x[0] !== '-'; }).forEach(function (p) { if (!w.isDir(p)) w.write(p + '/.keep', ''); }); });
  C('touch', function (a, io, w) { a.forEach(function (p) { if (w.read(p) === null) w.write(p, ''); }); });
  C('chmod', function () { return 0; });
  C('rm', function (a, io, w) { var f = OPS.flags(a, {}, ['r', 'f', 'R']); f._.forEach(function (p) { if (w.read(p) === null && w.isDir(p) && !f.r && !f.R) OPS.fail("rm: cannot remove '" + p + "': Is a directory"); if (!w.remove(p) && !f.f) OPS.fail("rm: cannot remove '" + p + "': No such file or directory"); }); });
  function move(cp) {
    return function (a, io, w) {
      a = a.filter(function (x) { return x[0] !== '-'; }); var to = a.pop();
      a.forEach(function (from) {
        var dst = w.isDir(to) ? to + '/' + from.replace(/\/$/, '').split('/').pop() : to, F = w.path(from);
        if (w.read(from) !== null) { w.write(dst, w.read(from)); }
        else if (w.isDir(from)) Object.keys(w.files).forEach(function (k) { if (k.indexOf(F + '/') === 0) w.write(w.path(dst) + k.slice(F.length), w.files[k]); });
        else OPS.fail((cp ? 'cp' : 'mv') + ": cannot stat '" + from + "': No such file or directory");
        if (!cp) w.remove(from);
      });
    };
  }
  C('cp', move(true)); C('mv', move(false));
  C(['grep', 'egrep'], function (a, io, w) {
    var f = OPS.flags(a, { A: 'after', B: 'before', C: 'context', e: 'pat' }, ['i', 'v', 'n', 'c', 'q', 'E', 'F', 'r', 'R', 'o', 'w', 'l', 'P', 'h']), pat = f.pat || f._.shift(), re;
    if (pat === undefined) OPS.fail('usage: grep [options] pattern [file...]', 2);
    if (f.F) pat = pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); else if (!f.E && !f.P) pat = OPS.bre(pat);
    if (f.w) pat = '\\b(?:' + pat + ')\\b';
    try { re = new RegExp(pat, f.i ? 'i' : ''); } catch (e) { OPS.fail('grep: that pattern is not valid', 2); }
    var src = [], files = f._; if (f.r || f.R) { files = []; (f._.length ? f._ : ['.']).forEach(function (d) { if (w.read(d) !== null) files.push(d); w.tree(d).forEach(function (p) { files.push(w.rel(p)); }); }); }
    if (files.length) files.forEach(function (p) { var t = w.read(p); if (t === null) { io.err('grep: ' + p + ': ' + (w.isDir(p) ? 'Is a directory' : 'No such file or directory') + '\n'); return; } src.push([p, t]); }); else src.push(['', io.in]);
    var any = false, tag = (files.length > 1 || f.r || f.R) && !f.h;
    src.forEach(function (s) {
      var L = s[1].replace(/\n$/, '').split('\n'), n = 0, show = {};
      if (!s[1]) L = [];
      L.forEach(function (l, i) { if (re.test(l) !== !!f.v) { any = true; n++; show[i] = 1; var A = +(f.after || f.context || 0), B = +(f.before || f.context || 0); for (var k = 1; k <= A; k++) if (i + k < L.length) show[i + k] = show[i + k] || 2; for (k = 1; k <= B; k++) if (i - k >= 0) show[i - k] = show[i - k] || 2; } });
      if (f.q) return;
      if (f.l) { if (n) io.out(s[0] + '\n'); return; }
      if (f.c) { io.out((tag ? s[0] + ':' : '') + n + '\n'); return; }
      Object.keys(show).map(Number).sort(function (x, y) { return x - y; }).forEach(function (i) {
        var pre = (tag ? s[0] + ':' : '') + (f.n ? (i + 1) + (show[i] === 1 ? ':' : '-') : '');
        if (f.o) { var g = new RegExp(pat, 'g' + (f.i ? 'i' : '')); (L[i].match(g) || []).forEach(function (m) { io.out(pre + m + '\n'); }); } else io.out(pre + L[i] + '\n');
      });
    });
    return any ? 0 : 1;
  });
  function lines(t) { return t ? t.replace(/\n$/, '').split('\n') : []; }
  C('head', function (a, io, w) { var f = OPS.flags(a.map(function (x) { return /^-\d+$/.test(x) ? '-n' + x.slice(1) : x; }), {}, []); io.out(lines(text(f._, io, w, 'head')).slice(0, +(f.n || 10)).map(function (l) { return l + '\n'; }).join('')); });
  C('tail', function (a, io, w) { var f = OPS.flags(a.map(function (x) { return /^-\d+$/.test(x) ? '-n' + x.slice(1) : x; }), {}, ['f']); var L = lines(text(f._, io, w, 'tail')); io.out((/^\+/.test(f.n) ? L.slice(+f.n - 1) : L.slice(-(+(f.n || 10)))).map(function (l) { return l + '\n'; }).join('')); });
  C('wc', function (a, io, w) { var f = OPS.flags(a, {}, ['l', 'w', 'c']), t = text(f._, io, w, 'wc'), v = [t.split('\n').length - 1, (t.match(/\S+/g) || []).length, t.length]; io.out((f.l ? v[0] : f.w ? v[1] : f.c ? v[2] : v.join(' ')) + (f._[0] ? ' ' + f._[0] : '') + '\n'); });
  C('sort', function (a, io, w) { var f = OPS.flags(a, {}, ['r', 'n', 'u', 'h']), L = lines(text(f._, io, w, 'sort')), key = function (l) { return f.k ? l.trim().split(/\s+/)[parseInt(f.k, 10) - 1] || '' : l; }; L.sort(function (x, y) { return f.n || /n/.test(f.k || '') ? parseFloat(key(x)) - parseFloat(key(y)) || (x < y ? -1 : 1) : key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0; }); if (f.r) L.reverse(); if (f.u) L = L.filter(function (l, i) { return l !== L[i - 1]; }); io.out(L.map(function (l) { return l + '\n'; }).join('')); });
  C('basename', function (a, io) { var b = String(a[0] || '').replace(/\/+$/, '').replace(/^.*\//, ''); if (a[1] && b !== a[1] && b.slice(-a[1].length) === a[1]) b = b.slice(0, -a[1].length); io.out(b + '\n'); });
  C('dirname', function (a, io) { var p = String(a[0] || '').replace(/\/+$/, ''); io.out((p.indexOf('/') < 0 ? '.' : p.replace(/\/[^/]*$/, '') || '/') + '\n'); });
  C('uniq', function (a, io) { var out = [], L = lines(io.in); L.forEach(function (l) { var t = out[out.length - 1]; if (t && t[1] === l) t[0]++; else out.push([1, l]); }); io.out(out.map(function (t) { return (a[0] === '-c' ? ('      ' + t[0]).slice(-7) + ' ' : '') + t[1] + '\n'; }).join('')); });
  C('cut', function (a, io, w) { var f = OPS.flags(a, { d: 'd', f: 'f' }, []), ks = String(f.f || 1).split(',').map(Number); io.out(lines(text(f._, io, w, 'cut')).map(function (l) { var p = l.split(f.d || '\t'); return ks.map(function (k) { return p[k - 1] || ''; }).join(f.d || '\t') + '\n'; }).join('')); });
  C('awk', function (a, io, w) { var F = null; if (a[0] === '-F') { F = a[1]; a = a.slice(2); } var m = /^\s*(?:\/(.*)\/\s*)?\{\s*print\s+(.*?)\s*\}\s*$/.exec(a[0]); if (!m) OPS.fail("awk: this console only knows awk '{print $1, $2}' and awk '/text/ {print $1}'"); var re = m[1] && new RegExp(m[1]); io.out(lines(text(a.slice(1), io, w, 'awk')).filter(function (l) { return !re || re.test(l); }).map(function (l) { var p = l.trim().split(F || /\s+/); return m[2].split(/\s*,\s*/).map(function (e) { return e.replace(/\$NF/g, p[p.length - 1]).replace(/\$(\d+)/g, function (_, n) { return n === '0' ? l : p[n - 1] || ''; }).replace(/"/g, ''); }).join(' ') + '\n'; }).join('')); });
  // a basic regular expression (grep, sed) as JavaScript writes it
  OPS.bre = function (p) { return p.replace(/\\\|/g, '\u0003').replace(/\\([()+?{}])/g, '\u0002$1').replace(/([()+?{}|])/g, function (m, c, i, s) { return s[i - 1] === '\u0002' ? c : '\\' + c; }).replace(/\u0002/g, '').replace(/\u0003/g, '|'); };
  C('sed', function (a, io, w) {
    var f = OPS.flags(a, {}, ['i', 'E', 'n', 'r']), src = f.e || f._.shift(), jobs = [], re = function (x) { x = x.replace(/\\([/|#,])/g, '$1'); return f.E || f.r ? x : OPS.bre(x); };
    (/;/.test(src) && !/^(?:\/[^\/]+\/|\d+)?s(.)((?:\\.|(?!\1).)*)\1((?:\\.|(?!\1).)*)\1[gI]*$/.test(src) ? src.split(/;\s*(?=\/|\d|\$|s[^\w\s])/) : [src]).forEach(function (s) { var m; s = s.trim(); if (!s) return; if ((m = /^(?:\/((?:\\.|[^/])+)\/|(\d+))?s(.)((?:\\.|(?!\3).)*)\3((?:\\.|(?!\3).)*)\3([gI]*)$/.exec(s))) jobs.push({ at: m[1] && new RegExp(re(m[1])), no: m[2], re: new RegExp(re(m[4]), m[6].toLowerCase()), to: m[5].replace(/\$/g, '$$$$').replace(/(\\)?&/g, function (x, e) { return e ? '&' : '$$&'; }).replace(/\\([/|#])/g, '$1').replace(/\\n/g, '\n').replace(/\\(\d)/g, '$$$1') }); else if ((m = /^(\d+)(?:,(\d+|\$))?([pd])$/.exec(s))) jobs.push({ a: +m[1], b: m[2] === '$' ? 1e9 : +(m[2] || m[1]), op: m[3] }); else if ((m = /^\/((?:\\.|[^/])+)\/([pd])$/.exec(s))) jobs.push({ at: new RegExp(re(m[1])), op: m[2] }); else if ((m = /^(?:\/((?:\\.|[^/])+)\/|(\d+|\$))?([aic])\s*\\?\s?([\s\S]*)$/.exec(s))) jobs.push({ at: m[1] && new RegExp(re(m[1])), no: m[2], op: m[3], txt: m[4].replace(/\\n/g, '\n') }); else if ((m = /^\/((?:\\.|[^/])+)\/,\/((?:\\.|[^/])+)\/([pd])$/.exec(s))) jobs.push({ at: new RegExp(re(m[1])), till: new RegExp(re(m[2])), op: m[3] }); else OPS.fail("sed: this console knows sed 's/old/new/g', sed '/text/d' and sed -n '3,5p'"); });
    var go = function (t) {
      var nl = /\n$/.test(t), L = t.replace(/\n$/, '').split('\n'), o = [];
      L.forEach(function (l, i) { var keep = !f.n, after = []; for (var j = 0; j < jobs.length; j++) { var x = jobs[j], hit = x.till ? (x.on ? (x.till.test(l) && (x.on = false), true) : x.at.test(l) ? (x.on = true) : false) : x.a ? i + 1 >= x.a && i + 1 <= x.b : (!x.at || x.at.test(l)) && (!x.no || (x.no === '$' ? i === L.length - 1 : +x.no === i + 1)); if (!hit) continue; if (x.op === 'a') { after.push(x.txt); continue; } if (x.op === 'i') { o.push(x.txt); continue; } if (x.op === 'c') { l = x.txt; continue; } if (x.op === 'd') { keep = false; break; } if (x.op === 'p') { o.push(l); continue; } l = l.replace(x.re, x.to); } if (keep) o.push(l); o.push.apply(o, after); });
      return o.join('\n') + (nl && o.length ? '\n' : '');
    };
    if (f.i) f._.forEach(function (p) { w.write(p, go(text([p], io, w, 'sed'))); }); else io.out(go(text(f._, io, w, 'sed')));
  });
  C('base64', function (a, io, w) { var d = /^(-d|--decode|-D)$/.test(a[0]), rest = a.filter(function (x) { return x[0] !== '-'; }), t = text(rest, io, w, 'base64'); if (d) { try { io.out(new TextDecoder().decode(Uint8Array.from(atob(t.trim()), function (c) { return c.charCodeAt(0); }))); } catch (e) { OPS.fail('base64: invalid input'); } } else io.out(OPS.b64(t) + '\n'); });
  OPS.b64 = function (t) { var u = new TextEncoder().encode(t), s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
  OPS.unb64 = function (t) { try { return new TextDecoder().decode(Uint8Array.from(atob(t), function (c) { return c.charCodeAt(0); })); } catch (e) { return ''; } };
  C('diff', function (a, io, w) {
    a = a.filter(function (x) { return x[0] !== '-'; }); var x = text([a[0]], io, w, 'diff'), y = text([a[1]], io, w, 'diff'); if (x === y) return 0;
    io.out('--- ' + a[0] + '\n+++ ' + a[1] + '\n' + OPS.diff(x, y)); return 1;
  });
  // lines with + and -, unchanged lines around them
  OPS.diff = function (x, y, ctx) {
    var A = lines(x), B = lines(y), n = A.length, m = B.length, T = [], i, j; ctx = ctx === undefined ? 3 : ctx;
    for (i = n; i >= 0; i--) { T[i] = []; for (j = m; j >= 0; j--) T[i][j] = i === n || j === m ? 0 : A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]); }
    var out = []; i = j = 0;
    while (i < n || j < m) { if (i < n && j < m && A[i] === B[j]) { out.push(' ' + A[i]); i++; j++; } else if (i < n && (j === m || T[i + 1][j] >= T[i][j + 1])) out.push('-' + A[i++]); else out.push('+' + B[j++]); }
    var keep = {}; out.forEach(function (l, k) { if (l[0] !== ' ') for (var z = k - ctx; z <= k + ctx; z++) keep[z] = 1; });
    var res = '', gap = false; out.forEach(function (l, k) { if (keep[k]) { res += l + '\n'; gap = false; } else if (!gap) { if (res) res += '@@\n'; gap = true; } }); return res.replace(/@@\n$/, '');
  };
  // a useful part of jq: .a.b, .a[], .[0], ["x"], | , select(.a == "b"), length, keys, map(...), {a, b: .c}, "text \(.x)", -r, -c
  function jq(src, val) {
    src = src.trim(); var parts = splitTop(src, '|');
    if (parts.length > 1) return parts.reduce(function (vs, p) { return [].concat.apply([], vs.map(function (v) { return jq(p, v); })); }, [val]);
    var comma = splitTop(src, ','); if (comma.length > 1) return [].concat.apply([], comma.map(function (p) { return jq(p, val); }));
    var m;
    if (src === '.' || src === '') return [val];
    if ((m = /^select\((.*)\)$/s.exec(src))) return cond(m[1], val) ? [val] : [];
    if ((m = /^map\((.*)\)$/s.exec(src))) return [[].concat.apply([], (val || []).map(function (v) { return jq(m[1], v); }))];
    if ((m = /^sort_by\((.*)\)$/.exec(src))) return [val.slice().sort(function (a, b) { a = jq(m[1], a)[0]; b = jq(m[1], b)[0]; return a < b ? -1 : a > b ? 1 : 0; })];
    if (src === 'length') return [val == null ? 0 : typeof val === 'object' ? Object.keys(val).length : String(val).length];
    if (src === 'keys') return [Object.keys(val).sort()];
    if (src === 'add') return [val.reduce(function (a, b) { return a + b; })];
    if (src === '@base64d') return [OPS.unb64(val)];
    if (src === 'type') return [val === null ? 'null' : Array.isArray(val) ? 'array' : typeof val];
    if ((m = /^\[(.*)\]$/s.exec(src))) return [jq(m[1], val)];
    if ((m = /^\{(.*)\}$/s.exec(src))) { var o = {}; splitTop(m[1], ',').forEach(function (kv) { var k = /^\s*"?([\w-]+)"?\s*:([\s\S]*)$/.exec(kv); if (k) o[k[1]] = jq(k[2], val)[0]; else o[kv.trim()] = val[kv.trim()] === undefined ? null : val[kv.trim()]; }); return [o]; }
    if ((m = /^"([\s\S]*)"$/.exec(src))) return [m[1].replace(/\\\(([^)]*)\)/g, function (_, e) { var v = jq(e, val)[0]; return typeof v === 'object' ? JSON.stringify(v) : v; }).replace(/\\n/g, '\n').replace(/\\t/g, '\t')];
    if (/^-?\d+(\.\d+)?$/.test(src)) return [+src]; if (src === 'true' || src === 'false' || src === 'null') return [JSON.parse(src)];
    if (src[0] !== '.') OPS.fail('jq: error: this console does not know ' + src, 3);
    var vs = [val], re = /\.?(?:"([^"]+)"|([A-Za-z_][\w-]*))|\.?\[(?:"([^"]+)"|(-?\d+)|)\]|(\?)/y, i = 0;
    if (src[0] === '.' && src[1] === '[') i = 1;
    while (i < src.length) {
      re.lastIndex = i; m = re.exec(src); if (!m) OPS.fail('jq: error: syntax error near ' + src.slice(i), 3); i = re.lastIndex; if (m[5]) continue;
      var key = m[1] || m[2] || m[3];
      vs = [].concat.apply([], vs.map(function (v) {
        if (key !== undefined) { if (v === null || v === undefined) return [null]; if (typeof v !== 'object' || Array.isArray(v)) OPS.fail('jq: error (at <stdin>:0): Cannot index ' + (Array.isArray(v) ? 'array' : typeof v) + ' with "' + key + '"', 5); return [v[key] === undefined ? null : v[key]]; }
        if (m[4] !== undefined) return [v == null ? null : v[m[4] < 0 ? v.length + +m[4] : m[4]] === undefined ? null : v[m[4] < 0 ? v.length + +m[4] : m[4]]];
        if (v === null || typeof v !== 'object') OPS.fail('jq: error (at <stdin>:0): Cannot iterate over ' + (v === null ? 'null' : typeof v), 5);
        return Array.isArray(v) ? v : Object.keys(v).map(function (k) { return v[k]; });
      }));
    }
    return vs;
  }
  function splitTop(s, ch) { var out = [], d = 0, q = false, cur = ''; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === '"' && s[i - 1] !== '\\') q = !q; if (!q) { if ('([{'.indexOf(c) >= 0) d++; if (')]}'.indexOf(c) >= 0) d--; if (c === ch && !d) { out.push(cur); cur = ''; continue; } } cur += c; } out.push(cur); return out; }
  function cond(s, v) {
    var or = s.split(/\s+or\s+/); if (or.length > 1) return or.some(function (x) { return cond(x, v); });
    var and = s.split(/\s+and\s+/); if (and.length > 1) return and.every(function (x) { return cond(x, v); });
    var t = /^(.*)\|\s*(test|contains|startswith|endswith)\("(.*)"\)$/.exec(s.trim()); if (t) { var x = String(jq(t[1], v)[0]); return t[2] === 'test' ? new RegExp(t[3]).test(x) : t[2] === 'contains' ? x.indexOf(t[3]) >= 0 : t[2] === 'startswith' ? x.indexOf(t[3]) === 0 : x.slice(-t[3].length) === t[3]; }
    var m = /^(.*?)\s*(==|!=|>=|<=|>|<)\s*(.*)$/.exec(s); if (!m) { var r = jq(s, v)[0]; return r !== null && r !== false && r !== undefined; }
    var a = jq(m[1], v)[0], b = jq(m[3], v)[0]; return m[2] === '==' ? a === b : m[2] === '!=' ? a !== b : m[2] === '>' ? a > b : m[2] === '<' ? a < b : m[2] === '>=' ? a >= b : a <= b;
  }
  OPS.jq = jq;
  C(['jq', 'yq'], function (a, io, w) {
    var f = OPS.flags(a, {}, ['r', 'c', 'raw-output', 'e', 's']), q = f._.shift(), t = text(f._, io, w, 'jq'), vals; if (q === undefined) OPS.fail('Usage: jq [options] <filter> [file]', 2);
    if (!t.trim()) return 0;
    try { vals = [JSON.parse(t)]; } catch (e) {
      try { vals = t.trim().split('\n').map(function (l) { return JSON.parse(l); }); } catch (e2) { try { if (f._.some(function (x) { return /ya?ml$/.test(x); }) || !/^\s*[[{]/.test(t)) vals = OPS.yamlAll(t); else throw e2; } catch (e3) { OPS.fail('jq: parse error: ' + e.message, 2); } }
    }
    if (f.s) vals = [vals];
    vals.forEach(function (v) { jq(q, v).forEach(function (r) { io.out(((f.r || f['raw-output']) && typeof r === 'string' ? r : JSON.stringify(r, null, f.c ? 0 : 2)) + '\n'); }); });
  });
  OPS.yamlAll = function (t) { return window.jsyaml.loadAll(t).filter(function (d) { return d != null; }); };
  OPS.yaml = function (o) { return window.jsyaml.dump(o, { lineWidth: -1, noRefs: true, quotingType: '"' }); };
  C('seq', function (a, io) { var from = a.length > 1 ? +a[0] : 1, to = +a[a.length - 1], o = ''; for (var i = from; i <= to; i++) o += i + '\n'; io.out(o); });
  C('xargs', function (a, io, w) { return w.command(a.filter(function (x) { return x !== '-n1' && x !== '-r'; }).concat(io.in.trim().split(/\s+/).filter(Boolean)), io); });
  C('tr', function (a, io) { var d = a[0] === '-d'; io.out(d ? io.in.split(a[1] === '\\n' ? '\n' : a[1]).join('') : io.in.split(a[0] === '\\n' ? '\n' : a[0]).join(a[1] === '\\n' ? '\n' : a[1])); });
  C(['test', '[', '[['], function (a, io, w) {
    if (/^\]\]?$/.test(a[a.length - 1])) a.pop();
    function one(a) {
      if (a[0] === '!') return !one(a.slice(1)); var f = w.path(a[1] || ''), x = +a[0], y = +a[2];
      if (/^-(eq|ne|gt|lt|ge|le)$/.test(a[1])) return { '-eq': x === y, '-ne': x !== y, '-gt': x > y, '-lt': x < y, '-ge': x >= y, '-le': x <= y }[a[1]];
      if (a.length === 2 || a.length === 1 && /^-\w$/.test(a[0])) switch (a[0]) { case '-f': return w.read(a[1]) !== null; case '-d': return w.isDir(a[1]); case '-e': case '-r': case '-w': return w.read(a[1]) !== null || w.isDir(a[1]); case '-s': return !!w.read(a[1]); case '-x': return w.read(a[1]) !== null && ((w.modes || {})[f] ? /[1357]/.test(w.modes[f]) : /\.sh$/.test(f)); case '-n': return !!a[1]; case '-z': return !a[1]; }
      if (a.length < 3) return !!a[0]; if (a[1] === '=~') return new RegExp(a[2]).test(a[0]); var same = a[0] === a[2] || (/\*/.test(a[2]) && new RegExp('^' + a[2].replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(a[0])); return a[1] === '!=' ? !same : same;
    }
    var ors = [[[]]]; a.forEach(function (x) { if (x === '||' || x === '-o') ors.push([[]]); else if (x === '&&' || x === '-a') ors[ors.length - 1].push([]); else { var L = ors[ors.length - 1]; L[L.length - 1].push(x); } });
    return ors.some(function (A) { return A.every(one); }) ? 0 : 1;
  });
  C(['nano', 'vim', 'vi', 'code'], function (a, io) { io.out('Edit files in the tabs above the terminal. They save as you type.\n'); });
  C('sha256sum', function (a, io, w) { a.forEach(function (p) { io.out(OPS.hex(text([p], io, w, 'sha256sum'), 64) + '  ' + p + '\n'); }); });
  C('help', function (a, io) { io.out('Commands in this console:\n  ' + Object.keys(CMDS).sort().join('  ').replace(/(.{70,84}) {2}/g, '$1\n  ') + '\n'); });

  /* ---------------------------------------------------------------- the network: who answers a web request?
     OPS.route(fn(w, req) → res | null)   req: { host, port, path, method, headers, body, from }   res: { status, body, headers, ms } or { error, code } */
  var ROUTES = [];
  OPS.route = function (fn) { ROUTES.push(fn); };
  P.http = function (req) {
    req.path = req.path || '/'; req.headers = req.headers || {}; req.method = req.method || 'GET';
    for (var i = 0; i < ROUTES.length; i++) { var r = ROUTES[i](this, req); if (r) return r; }
    if (/^(localhost|127\.|\d+\.\d+\.\d+\.\d+)/.test(req.host)) return { error: 'Failed to connect to ' + req.host + ' port ' + req.port + ' after 0 ms: Could not connect to server', code: 7 };
    return { error: 'Could not resolve host: ' + req.host, code: 6 };
  };
  var STATUS = OPS.STATUS = { 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' };
  OPS.curl = function (a, io, w, from) {
    var f = OPS.flags(a, { X: 'request', H: 'header', o: 'output', d: 'data', w: 'write-out', m: 'max-time' }, ['s', 'S', 'f', 'i', 'I', 'v', 'k', 'L', 'silent', 'fail', 'insecure']), url = f._[0];
    if (!url) { io.err("curl: try 'curl http://localhost:8080/'\n"); return 2; }
    var m = /^(?:(https?):\/\/)?([^/:?]+)(?::(\d+))?(\/?.*)$/.exec(url), res, hops = 0, H = {};
    OPS.list(f.header).forEach(function (h) { var i = h.indexOf(':'); H[h.slice(0, i).trim().toLowerCase()] = h.slice(i + 1).trim(); });
    OPS.list(f.resolve).forEach(function (r) { var p = r.split(':'); if (p[0] === m[2]) { H.host = H.host || p[0]; m[2] = p[2]; m[3] = m[3] || p[1]; } });
    for (;;) {
      res = w.http({ host: m[2], port: +(m[3] || (m[1] === 'https' ? 443 : 80)), tls: m[1] === 'https', path: m[4] && m[4][0] === '/' ? m[4] : '/' + (m[4] || ''), method: f.request || (f.data ? 'POST' : f.I ? 'HEAD' : 'GET'), headers: Object.assign({ host: m[2] }, H), body: OPS.list(f.data).join('&'), from: from, insecure: !!(f.k || f.insecure) });
      var loc = res.headers && res.headers.location; if (!loc || !f.L || hops++ > 5) break;
      var n = /^(https?):\/\/([^/:]+)(?::(\d+))?(.*)$/.exec(loc); m = n || [0, m[1], m[2], m[3], loc]; delete H.host;
    }
    if (res.wait) w.tick(res.wait);
    if (res.error) { if (!f.s && !f.silent || f.S) io.err('curl: (' + (res.code || 7) + ') ' + res.error + '\n'); if (f['write-out']) io.out(String(f['write-out']).replace(/%\{http_code\}/g, '000').replace(/\\n/g, '\n')); return res.code || 7; }
    var head = 'HTTP/1.1 ' + res.status + ' ' + (STATUS[res.status] || '') + '\n' + Object.keys(res.headers || {}).map(function (k) { return k + ': ' + res.headers[k] + '\n'; }).join('');
    if (f.i || f.I) io.out(head + '\n'); if (f.v) io.err('* Connected to ' + m[2] + '\n> ' + (f.request || 'GET') + ' ' + m[4] + '\n< ' + head.replace(/\n(?=.)/g, '\n< '));
    if ((f.f || f.fail) && res.status >= 400) { io.err('curl: (22) The requested URL returned error: ' + res.status + '\n'); return 22; }
    var b = String(res.body == null ? '' : res.body);
    if (f.output) { if (f.output !== '/dev/null') w.write(f.output, b); } else if (!f.I && b) io.out(/\n$/.test(b) ? b : b + '\n');
    if (f['write-out']) io.out(String(f['write-out']).replace(/%\{http_code\}/g, res.status).replace(/%\{time_total\}/g, ((res.ms || 8) / 1000).toFixed(3)).replace(/\\n/g, '\n'));
    return 0;
  };
  C('curl', function (a, io, w) { return OPS.curl(a, io, w, 'laptop'); });
})();
