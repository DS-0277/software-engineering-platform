/*
 * node.js: npm and node for the pretend computer. `node --test` really runs the test files (plain JavaScript,
 * node:test and node:assert), so changing the code changes the result. "await" is stripped: everything answers at once.
 *   // #secs 30   as a line in a test file says how long that file takes on the clock
 */
(function () {
  'use strict';
  var OPS = window.OPS, fail = OPS.fail;
  function show(v) { return typeof v === 'string' ? "'" + v + "'" : v === undefined ? 'undefined' : typeof v === 'function' ? '[Function]' : JSON.stringify(v); }
  function Assert(m, a, b, op) { this.message = m; this.actual = a; this.expected = b; this.name = 'AssertionError'; }
  var assert = function (v, m) { if (!v) throw new Assert(m || 'The expression evaluated to a falsy value', v, true); };
  assert.ok = assert;
  assert.equal = assert.strictEqual = function (a, b, m) { if (!Object.is(a, b) && a !== b) throw new Assert(m || 'Expected values to be strictly equal:\n\n' + show(a) + ' !== ' + show(b), a, b); };
  assert.notEqual = assert.notStrictEqual = function (a, b, m) { if (a === b) throw new Assert(m || 'Expected "actual" to be strictly unequal to: ' + show(b), a, b); };
  assert.deepEqual = assert.deepStrictEqual = function (a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Assert(m || 'Expected values to be strictly deep-equal:\n+ ' + show(a) + '\n- ' + show(b), a, b); };
  assert.throws = function (f, x) { try { f(); } catch (e) { if (x instanceof RegExp && !x.test(e.message)) throw new Assert('The input did not match the regular expression ' + x + '. Input:\n\n' + show(e.message), e.message, x); return; } throw new Assert('Missing expected exception.', undefined, x); };
  assert.match = function (s, re) { if (!re.test(s)) throw new Assert('The input did not match the regular expression ' + re + '. Input:\n\n' + show(s), s, re); };
  assert.rejects = assert.throws; assert.strict = assert;
  function sync(src) { return src.replace(/\basync\s*(?=\(|\bfunction|\w+\s*=>|\w+\s*\()/g, '').replace(/\bawait\s+/g, ''); }
  function now(v) { return { then: function (f) { var r = f ? f(v) : v; return r && r.then ? r : now(r); }, catch: function () { return now(v); }, rows: (v || {}).rows }; }
  // load a module from the files of the world
  function loader(w, env, out, hooks) {
    var cache = {}, dir0 = w.cwd;
    var con = { log: function () { out([].map.call(arguments, function (x) { return typeof x === 'string' ? x : show(x); }).join(' ')); } }; con.error = con.warn = con.info = con.log;
    var proc = { env: env, argv: ['node'].concat(hooks.argv || []), exit: function (c) { throw { exit: c || 0 }; }, on: function () { }, cwd: function () { return w.cwd; }, version: 'v' + ver(w) };
    function builtin(n) {
      n = n.replace(/^node:/, ''); if (n === 'test') return hooks.test; if (n === 'assert' || n === 'assert/strict') return assert;
      if (n === 'fs') return { readFileSync: function (p) { var t = w.read(p); if (t === null) throw new Error("ENOENT: no such file or directory, open '" + p + "'"); return t; }, existsSync: function (p) { return w.read(p) !== null; }, writeFileSync: function (p, t) { w.write(p, t); } };
      if (n === 'path') return { join: function () { return [].join.call(arguments, '/').replace(/\/\.\//g, '/'); } }; if (n === 'os') return { hostname: function () { return 'runner'; } };
      if (n === 'pg') return { Pool: function (o) { var u = OPS.dbUrl && OPS.dbUrl(o.connectionString) || {}, db = hooks.db && hooks.db(u.host, +u.port || 5432); this.query = function (sql, args) { if (!db) throw new Error('connect ECONNREFUSED ' + (u.host || '127.0.0.1') + ':' + (u.port || 5432)); return hooks.sql(db, sql, args || []); }; this.end = function () { }; } };
      return null;
    }
    function req(from, n) {
      var b = builtin(n); if (b) return b;
      if (!/^\.|^\//.test(n)) { if (!w.isDir(dir0 + '/node_modules')) throw new Error("Cannot find module '" + n + "'\nRequire stack:\n- " + from); return function () { return {}; }; }
      var base = w.path(n[0] === '/' ? n : from.replace(/\/[^/]*$/, '') + '/' + n), p = [base, base + '.js', base + '.json', base + '/index.js'].filter(function (x) { return w.files[x] !== undefined; })[0];
      if (!p) throw new Error("Cannot find module '" + n + "'\nRequire stack:\n- " + from); return run(p);
    }
    function run(p) { if (cache[p]) return cache[p].exports; var m = cache[p] = { exports: {} }; if (/\.json$/.test(p)) return (m.exports = JSON.parse(w.files[p])); var f; try { f = new Function('require', 'module', 'exports', 'process', 'console', 'fetch', 'setTimeout', '__dirname', '"use strict";' + sync(w.files[p].replace(/^#!.*/, ''))); } catch (e) { throw new SyntaxError(e.message + ' (' + w.rel(p) + ')'); } f(function (n) { return req(p, n); }, m, m.exports, proc, con, function (u, o) { return hooks.fetch(u, o || {}); }, function (g) { g(); }, p.replace(/\/[^/]*$/, '')); return m.exports; }
    return run;
  }
  function ver(w) { return (w.node || '24.12.0'); }
  function hooksFor(w) {
    return { test: null, db: function (h, p) { return w.dbAt ? w.dbAt(h, p) : null; }, sql: function (db, sql, args) { var i = 0; sql = sql.replace(/\$(\d+)/g, function (_, n) { i = args[n - 1]; return typeof i === 'number' ? i : "'" + String(i).replace(/'/g, "''") + "'"; }); var r = db.query ? db.query(sql) : { rows: [] }; if (r.error) throw new Error(r.error); return r; },
      fetch: function (u, o) { var m = /^https?:\/\/([^/:]+)(?::(\d+))?(\/.*)?$/.exec(u), r = w.http({ host: m[1], port: +m[2] || 80, path: m[3] || '/', method: o.method || 'GET', headers: o.headers || {}, body: o.body }); if (!r || !r.status) throw new Error('fetch failed'); return { status: r.status, ok: r.status < 400, text: function () { return r.body; }, json: function () { return JSON.parse(r.body); } }; } };
  }
  // run test files → { pass, fail, text, secs }
  OPS.runTests = function (w, files, env) {
    var out = '', pass = 0, bad = 0, secs = 0, fails = '', H = hooksFor(w);
    files.forEach(function (f) {
      var src = w.files[f], s = /\/\/\s*#secs\s+(\d+)/.exec(src), logs = [], seen = 0; secs += s ? +s[1] : 1; var before = [];
      var t = function (name, o, fn) { if (typeof o === 'function') { fn = o; o = {}; } if (o && o.skip) { out += '﹣ ' + name + ' # SKIP\n'; return; } seen++; var ms = 1 + OPS.hash(f + name) % 9, flaky = /\/\/\s*#flaky/.test(src) && OPS.hash(f + name + w.now + (w.attempt || 0)) % 3 === 0; try { before.forEach(function (b) { b(); }); var r = fn && fn({ after: function () { }, mock: {} }); if (flaky) throw new Error('Timeout: the page did not answer in 5000ms'); pass++; out += '✔ ' + name + ' (' + ms + 'ms)\n'; } catch (e) { bad++; out += '✖ ' + name + ' (' + ms + 'ms)\n'; fails += '\ntest at ' + w.rel(f) + '\n✖ ' + name + ' (' + ms + 'ms)\n  ' + (e.name === 'AssertionError' ? 'AssertionError [ERR_ASSERTION]: ' : (e.name || 'Error') + ': ') + String(e.message).replace(/\n/g, '\n  ') + '\n'; } };
      t.test = t; t.it = t; t.describe = function (n, fn) { out += '▶ ' + n + '\n'; fn(); }; t.beforeEach = function (fn) { before.push(fn); }; t.before = function (fn) { fn(); }; t.after = t.afterEach = function () { }; t.skip = function (n) { out += '﹣ ' + n + ' # SKIP\n'; }; H.test = t;
      try { loader(w, env, function (l) { out += l + '\n'; }, H)(f); } catch (e) { if (e && e.exit !== undefined) { if (!e.exit) return; e = new Error('process exited with code ' + e.exit); } bad++; out += '✖ ' + w.rel(f) + '\n'; fails += '\ntest at ' + w.rel(f) + '\n✖ ' + w.rel(f) + '\n  ' + (e.name || 'Error') + ': ' + e.message + '\n'; }
    });
    return { pass: pass, fail: bad, secs: secs, text: out + 'ℹ tests ' + (pass + bad) + '\nℹ pass ' + pass + '\nℹ fail ' + bad + '\nℹ duration_ms ' + secs * 1000 + '\n' + (fails ? '\n✖ failing tests:\n' + fails : '') };
  };
  function spend(w, s) { if (w.spend) w.spend(s); else w.tick(Math.min(s, 5)); }
  OPS.spend = spend;
  OPS.command('node', function (a, io, w) {
    if (a[0] === '--version' || a[0] === '-v') return void io.out('v' + ver(w) + '\n');
    if (a[0] === '--test') { var sh = (a.join(' ').match(/--test-shard=(\d+)\/(\d+)/) || []), pat = a.filter(function (x) { return x[0] !== '-'; }), F = pat.length ? [] : w.tree('.').filter(function (f) { return /\.test\.js$/.test(f) && !/node_modules/.test(f); }); pat.forEach(function (p) { if (w.read(p) !== null) F.push(w.path(p)); else w.tree(p).forEach(function (f) { if (/\.test\.js$/.test(f)) F.push(f); }); }); if (pat.length && !F.length) { io.out('Could not find \'' + pat[0] + '\'\n'); return 1; } if (sh[1]) F = F.filter(function (f, i) { return i % +sh[2] === sh[1] - 1; }); var r = OPS.runTests(w, F, Object.assign({}, io.env || w.env)); spend(w, r.secs); w.lastTests = r; io.out(r.text); return r.fail ? 1 : 0; }
    if (a[0] === '-e' || a[0] === '-p') { var p = w.cwd + '/[eval]'; w.files[p] = a[0] === '-p' ? 'console.log(' + a[1] + ')' : a[1]; try { loader(w, Object.assign({}, io.env || w.env), function (l) { io.out(l + '\n'); }, hooksFor(w))(p); } catch (e) { if (e.exit !== undefined) return e.exit; io.err('[eval]:1\n' + (e.name || 'Error') + ': ' + e.message + '\n'); return 1; } finally { delete w.files[p]; } return 0; }
    var f = a.filter(function (x) { return x[0] !== '-'; })[0]; if (!f) return void io.err('(This console has no Node prompt. Use node -e "..." or node file.js)\n'); if (w.read(f) === null) { io.err('node:internal/modules/cjs/loader:1433\n  throw err;\n  ^\n\nError: Cannot find module \'' + w.path(f) + '\'\n'); return 1; }
    var HK = hooksFor(w); HK.argv = [w.path(f)].concat(a.slice(a.indexOf(f) + 1)); try { loader(w, Object.assign({}, io.env || w.env), function (l) { io.out(l + '\n'); }, HK)(w.path(f)); } catch (e) { if (e.exit !== undefined) return e.exit; io.err((e.name || 'Error') + ': ' + e.message + '\n'); return 1; }
  });
  function pkg(w) { var t = w.read('package.json'); if (t === null) fail('npm error code ENOENT\nnpm error syscall open\nnpm error path ' + w.path('package.json') + '\nnpm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open \'' + w.path('package.json') + '\'', 254); try { return JSON.parse(t); } catch (e) { fail('npm error code EJSONPARSE\nnpm error path ' + w.path('package.json') + '\nnpm error JSON.parse ' + e.message); } }
  function lint(w) { var bad = []; w.tree('.').forEach(function (f) { if (!/\.js$/.test(f) || /node_modules|dist\//.test(f)) return; var s = w.files[f], L = s.split('\n'); try { new Function(sync(s.replace(/^#!.*/, ''))); } catch (e) { bad.push([f, 1, 1, 'Parsing error: ' + e.message, '']); return; } L.forEach(function (l, i) { var m = /^\s*(?:const|let|var)\s+(?:(\w+)|\{([^}]+)\})\s*=/.exec(l); if (m) (m[1] ? [m[1]] : m[2].split(',')).forEach(function (n) { n = n.trim().split(':').pop().trim(); if ((s.match(new RegExp('\\b' + n + '\\b', 'g')) || []).length < 2) bad.push([f, i + 1, l.indexOf(n) + 1, "'" + n + "' is assigned a value but never used", 'no-unused-vars']); }); if (/^\s*debugger/.test(l)) bad.push([f, i + 1, 1, "Unexpected 'debugger' statement", 'no-debugger']); if (/[^=!]==[^=]|!=[^=]/.test(l.replace(/'[^']*'|"[^"]*"|`[^`]*`/g, ''))) bad.push([f, i + 1, l.search(/[=!]=/) + 1, "Expected '===' and instead saw '=='", 'eqeqeq']); }); }); return bad; }
  OPS.command('eslint', function (a, io, w) { need(w); spend(w, 6); var b = lint(w), last; if (!b.length) return 0; b.forEach(function (x) { if (x[0] !== last) io.out((last ? '\n' : '\n') + x[0] + '\n'); last = x[0]; io.out('  ' + x[1] + ':' + x[2] + '  error  ' + x[3] + '  ' + x[4] + '\n'); }); io.out('\n✖ ' + b.length + ' problem' + (b.length > 1 ? 's' : '') + ' (' + b.length + ' errors, 0 warnings)\n\n'); return 1; });
  function need(w) { if (!w.isDir('node_modules')) fail('sh: 1: eslint: not found\nnpm error Lifecycle script `lint` failed with error:\nnpm error code 127', 127); }
  OPS.command(['npm', 'npx'], function (a, io, w) {
    var c = a[0], p, s, k, n, cached; if (c === '--version' || c === '-v') return void io.out('11.7.0\n');
    if (/^(ci|install|i|add)$/.test(c)) {
      p = pkg(w); var add = a.slice(1).filter(function (x) { return x[0] !== '-'; }); if (c === 'ci' && w.read('package-lock.json') === null) fail('npm error code EUSAGE\nnpm error\nnpm error The `npm ci` command can only install with an existing package-lock.json or\nnpm error npm-shrinkwrap.json with lockfileVersion >= 1.');
      var lk = null; try { lk = JSON.parse(w.read('package-lock.json')); } catch (e) { lk = null; } if (c === 'ci' && lk && lk.packages && lk.packages['']) { var miss = Object.keys(Object.assign({}, p.dependencies, p.devDependencies)).filter(function (d) { var L = Object.assign({}, lk.packages[''].dependencies, lk.packages[''].devDependencies); return L[d] !== ((p.dependencies || {})[d] || (p.devDependencies || {})[d]); }); if (miss.length) fail('npm error code EUSAGE\nnpm error\nnpm error `npm ci` can only install packages when your package.json and package-lock.json are in sync. Please update your lock file with `npm install` before continuing.\nnpm error\nnpm error Missing: ' + miss[0] + '@' + ((p.dependencies || {})[miss[0]] || (p.devDependencies || {})[miss[0]]) + ' from lock file'); }
      add.forEach(function (x) { var i = x.lastIndexOf('@'), nm = i > 0 ? x.slice(0, i) : x, v = i > 0 ? x.slice(i + 1) : '1.0.0', f = a.indexOf('-D') >= 0 || a.indexOf('--save-dev') >= 0 ? 'devDependencies' : 'dependencies'; p[f] = p[f] || {}; p[f][nm] = '^' + v; }); if (add.length) w.write('package.json', JSON.stringify(p, null, 2) + '\n'); if (c !== 'ci' && (add.length || w.read('package-lock.json') === null || (lk && lk.packages && lk.packages['']))) w.write('package-lock.json', JSON.stringify({ name: p.name, lockfileVersion: 3, packages: { '': { dependencies: p.dependencies || {}, devDependencies: p.devDependencies || {} } } }, null, 2) + '\n');
      cached = w.read('~/.npm/_cacache') !== null; s = cached ? 6 : 28; w.files[w.path('node_modules/.package-lock.json')] = '{}'; w.files[w.path('~/.npm/_cacache')] = 'packages'; spend(w, s); var V = OPS.audit ? OPS.audit(w, p) : []; io.out('\nadded 312 packages, and audited 313 packages in ' + s + 's\n\n' + (V.length ? V.length + ' ' + V[0].sev + ' severity vulnerabilit' + (V.length > 1 ? 'ies' : 'y') + '\n\nTo address all issues, run:\n  npm audit fix\n' : 'found 0 vulnerabilities\n')); return 0;
    }
    if (c === 'audit') { p = pkg(w); n = OPS.audit ? OPS.audit(w, p) : []; if (!n.length) return void io.out('found 0 vulnerabilities\n'); if (a[1] === 'fix') { n.forEach(function (x) { ['dependencies', 'devDependencies'].forEach(function (g) { if (p[g] && p[g][x.name]) p[g][x.name] = x.fixed; }); }); w.write('package.json', JSON.stringify(p, null, 2) + '\n'); return void io.out('\nchanged ' + n.length + ' packages\n\nfound 0 vulnerabilities\n'); } io.out('# npm audit report\n\n' + n.map(function (x) { return x.name + '  <' + x.fixed + '\nSeverity: ' + x.sev + '\n' + x.title + '\nfix available via `npm audit fix`\nnode_modules/' + x.name + '\n\n'; }).join('') + n.length + ' ' + n[0].sev + ' severity vulnerabilit' + (n.length > 1 ? 'ies' : 'y') + '\n'); var lv = (a.join(' ').match(/--audit-level[= ](\w+)/) || [])[1], O = ['low', 'moderate', 'high', 'critical']; return !lv || n.some(function (x) { return O.indexOf(x.sev) >= O.indexOf(lv); }) ? 1 : 0; }
    if (c === 'run' || c === 'test' || c === 't' || c === 'start' || c === 'run-script') {
      p = pkg(w); n = /^run/.test(c) ? a[1] : c === 't' ? 'test' : c; if (!n) return void io.out('Scripts available:\n' + Object.keys(p.scripts || {}).map(function (x) { return '  ' + x + '\n    ' + p.scripts[x] + '\n'; }).join('')); s = (p.scripts || {})[n]; if (!s) fail('npm error Missing script: "' + n + '"\nnpm error\nnpm error To see a list of scripts, run:\nnpm error   npm run'); var i = a.indexOf('--'), ex = i > 0 ? ' ' + a.slice(i + 1).join(' ') : ''; if (a.indexOf('--silent') < 0) io.out('\n> ' + p.name + '@' + p.version + ' ' + n + '\n> ' + s + ex + '\n\n'); k = w.exec(s + ex, Object.assign({}, io.env || w.env)); io.out(k.out); return k.code;
    }
    if (c === 'version') { p = pkg(w); if (!a[1]) return void io.out(p.version + '\n'); var q = p.version.split('.').map(Number); p.version = a[1] === 'major' ? q[0] + 1 + '.0.0' : a[1] === 'minor' ? q[0] + '.' + (q[1] + 1) + '.0' : a[1] === 'patch' ? q[0] + '.' + q[1] + '.' + (q[2] + 1) : a[1]; w.write('package.json', JSON.stringify(p, null, 2) + '\n'); return void io.out('v' + p.version + '\n'); }
    if (c === 'pkg') { p = pkg(w); return void io.out(JSON.stringify(p[a[2]]) + '\n'); } if (OPS.commands[c] && c !== 'npm') return OPS.commands[c](a.slice(1), io, w);
    fail('npm error Unknown command: "' + c + '" (this console knows ci, install, run, test, audit and version)');
  });
  // the "build" program of the café's website: joins the files into dist/
  OPS.command(['vite', 'esbuild'], function (a, io, w) { if (!w.isDir('node_modules')) fail('sh: 1: vite: not found', 127); spend(w, 18); var n = 0; w.tree('src').concat(w.read('index.html') !== null ? [w.path('index.html')] : []).forEach(function (f) { w.write('dist/' + f.split('/').pop(), w.files[f]); n++; }); w.write('dist/assets/index-' + OPS.hex(w.tree('src').map(function (f) { return w.files[f]; }).join(), 8) + '.js', '/* bundled */'); io.out('vite v8.0.3 building for production...\n✓ ' + (n + 41) + ' modules transformed.\ndist/index.html                 0.46 kB\n✓ built in 17.62s\n'); });
})();
