/*
 * docker.js: a pretend Docker engine for the consoles. The Dockerfile parser is BuildKit's own (optools);
 * the build cache, layers, networks, volumes, health checks and restarts follow the real rules; sizes and
 * times are typical values. Compose files are read by compose.js.
 *
 *   w.docker = { images: { 'docker.io/library/api:1': image }, containers: [...], volumes: {}, networks: {}, registry: {} }
 *   new OPS.World({ pulled: ['node:24-slim'], docker: ['docker run -d --name db ...'] })   commands to run before the learner starts
 */
(function () {
  'use strict';
  var OPS = window.OPS, flags = OPS.flags, list = OPS.list, table = OPS.table, fail = OPS.fail;

  OPS.onNew(function (w, o) {
    var d = w.docker = { images: {}, containers: [], volumes: {}, networks: { bridge: { name: 'bridge', driver: 'bridge', subnet: '172.17', n: 0, dns: false, id: OPS.hex('bridge', 12) }, host: { name: 'host', driver: 'host', id: OPS.hex('host', 12) }, none: { name: 'none', driver: 'null', id: OPS.hex('none', 12) } }, cache: {}, registry: {}, logins: {}, builds: [], nets: 18 };
    w.registry = d.registry;
    (o.pulled || []).forEach(function (r) { var f = OPS.ref(r).full; if (!OPS.CATALOG[f]) throw new Error('no such image in the catalog: ' + r); d.images[f] = OPS.CATALOG[f]; });
  });

  function MB(n) { return n >= 1000 ? (n / 1000).toFixed(2).replace(/0$/, '') + 'GB' : n >= 100 ? Math.round(n) + 'MB' : n >= 0.95 ? (Math.round(n * 10) / 10) + 'MB' : n > 0 ? Math.max(1, Math.round(n * 1000)) + 'kB' : '0B'; }
  OPS.MB = MB;
  function findImage(w, ref) {
    var d = w.docker, f = OPS.ref(ref), k = f.full;
    if (d.images[k] && !f.digest) return d.images[k];
    for (var x in d.images) if ((f.digest && d.images[x].digest === f.digest) || (/^[0-9a-f]{6,64}$/.test(ref) && d.images[x].id.indexOf(ref) === 0)) return d.images[x];
    return null;
  }
  OPS.remoteImage = function (w, ref) {
    var f = OPS.ref(ref), all = [w.docker.registry, OPS.CATALOG], hit = null;
    all.forEach(function (R) { if (hit) return; if (f.digest) { for (var k in R) if (R[k].digest === f.digest && k.indexOf(f.full.replace(/:[^:/]*$/, '')) === 0) hit = R[k]; } else hit = R[f.full]; });
    return hit;
  };
  function pull(w, ref, io, quiet) {
    var f = OPS.ref(ref), im = OPS.remoteImage(w, ref), short = f.repo.replace(/^library\//, '');
    if (im && im.private && !w.docker.logins[f.registry]) im = null;
    if (!im) {
      var known = Object.keys(OPS.CATALOG).concat(Object.keys(w.docker.registry)).some(function (k) { return k.indexOf(f.registry + '/' + f.repo + ':') === 0; });
      if (known) fail('Error response from daemon: manifest for ' + short + ':' + (f.tag || f.digest) + ' not found: manifest unknown: manifest unknown');
      fail('Error response from daemon: ' + (f.registry === 'docker.io' ? 'pull access denied for ' + short + ", repository does not exist or may require 'docker login'" : 'error from registry: denied\ndenied'));
    }
    if (io) {
      if (!quiet) io.out((f.tag || f.digest) + ': Pulling from ' + f.repo + '\n' + im.layers.slice(0, 5).map(function (l) { return l.id.slice(0, 12) + ': Pull complete\n'; }).join(''));
      io.out('Digest: ' + im.digest + '\nStatus: Downloaded newer image for ' + (f.registry === 'docker.io' ? '' : f.registry + '/') + short + (f.digest ? '@' + f.digest : ':' + f.tag) + '\n');
    }
    w.docker.images[f.full] = im; w.tick(Math.max(1, Math.round(im.size / 60)));
    return im;
  }

  /* ---------------------------------------------------------------- build */
  function sub(s, env) { return String(s).replace(/\\\$/g, '\u0001').replace(/\$\{(\w+)(?::-([^}]*))?\}|\$(\w+)/g, function (_, a, d, b) { var v = env[a || b]; return v === undefined || v === '' ? d || '' : v; }).replace(/\u0001/g, '$'); }
  function join(dir, p) { return OPS.World.prototype.path.call({ home: '/root', cwd: dir === '/' ? '' : dir }, p); }
  function ignoreRules(t) { return (t || '').split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return l && l[0] !== '#'; }).map(function (l) { var no = l[0] === '!'; if (no) l = l.slice(1); l = l.replace(/^\.?\//, '').replace(/\/$/, ''); var re = l.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '\u0001').replace(/\*/g, '[^/]*').replace(/\u0001/g, '(?:.*/)?').replace(/\?/g, '[^/]'); return { no: no, re: new RegExp('^' + re + '(?:/|$)') }; }); }
  var BIG = { 'node_modules': 212, '.git': 88, 'video': 640, 'dump.sql': 310 };
  function weigh(path, text) { var m = /^#size (\d+)/.exec(text); return m ? +m[1] : /node_modules\/\.keep$/.test(path) ? BIG.node_modules : /\.git\/HEAD$/.test(path) ? BIG['.git'] : Math.max(0.001, String(text).length / 1e6); }

  function runStep(w, st, cmd, c, io) {
    // what a RUN line does to the files and how much it weighs
    var add = 0, secs = 1, out = '', aptFresh = st.apt, parts = cmd.replace(/\\\n/g, ' ').split(/\s*(?:&&|;|\n)\s*/).filter(function (x) { return x.trim(); }), lists = 0, dir = st.dir, bad = null, root = !st.user || st.user === 'root' || st.user === '0';
    function no(msg, code) { bad = { msg: msg, code: code || 1 }; }
    for (var i = 0; i < parts.length && !bad; i++) {
      var p = parts[i].trim().replace(/^(exec|sudo)\s+/, ''), m, has = function (f) { return st.files[join(dir, f)] !== undefined; };
      if ((m = /^cd\s+(\S+)/.exec(p))) { dir = join(dir, m[1]); continue; }
      if (/^npm (ci|install|i)\b/.test(p)) {
        if (!st.im.node) { no('/bin/sh: 1: npm: not found', 127); break; }
        if (!has('package.json')) { no('npm error code ENOENT\nnpm error syscall open\nnpm error path ' + dir + "/package.json\nnpm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '" + dir + "/package.json'", 254); break; }
        if (/^npm ci/.test(p) && !has('package-lock.json')) { no('npm error code EUSAGE\nnpm error\nnpm error The `npm ci` command can only install with an existing package-lock.json or\nnpm error npm-shrinkwrap.json with lockfileVersion >= 1.', 1); break; }
        if (!root && !st.owns[dir]) { no('npm error code EACCES\nnpm error syscall mkdir\nnpm error path ' + dir + "/node_modules\nnpm error errno -13\nnpm error Error: EACCES: permission denied, mkdir '" + dir + "/node_modules'", 243); break; }
        var prod = /--omit[= ]dev|--production/.test(p), cached = c.mounts.some(function (x) { return x.type === 'cache' && /npm/.test(x.target); });
        var key = join(dir, 'node_modules/.keep'), had = st.files[key] !== undefined;
        st.files[key] = prod ? 'prod' : 'all'; add += had && !prod ? 0 : prod ? 24 : 96; if (!cached && !/cache clean|--no-cache/.test(cmd)) add += prod ? 9 : 31;
        secs += cached && w.docker.cache['mount-npm'] ? 4 : prod ? 11 : 19; if (cached) w.docker.cache['mount-npm'] = 1; out += '\nadded ' + (prod ? 81 : 312) + ' packages, and audited ' + (prod ? 82 : 313) + ' packages in ' + (secs - 1) + 's\n\nfound 0 vulnerabilities\n'; st.deps = 1; continue;
      }
      if (/^npm cache clean/.test(p)) { continue; }
      if (/^npm prune --omit[= ]dev/.test(p)) { st.files[join(dir, 'node_modules/.keep')] = 'prod'; secs += 2; continue; }
      if (/^npm (run )?(test|lint|build)|^npx? /.test(p)) {
        if (!st.files[join(dir, 'node_modules/.keep')]) { no("sh: 1: " + (/lint/.test(p) ? 'eslint' : /build/.test(p) ? 'vite' : 'node') + ': not found', 127); break; }
        if (/build/.test(p)) { st.files[join(dir, 'dist/index.html')] = st.files[join(dir, 'index.html')] || OPS.src.html; st.files[join(dir, 'dist/app.js')] = 'console.log("menu")'; add += 1.4; secs += 9; out += '\n> build\nvite v8 building for production...\n✓ 42 modules transformed.\ndist/index.html  0.46 kB\ndist/app.js      142.10 kB\n'; } else secs += 5;
        continue;
      }
      if (/^apt(-get)? (-\S+ )*update/.test(p)) { if (st.im.shell === false || /Alpine|BusyBox/.test(st.im.os)) { no('/bin/sh: apt-get: not found', 127); break; } if (!root) { no('E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)', 100); break; } aptFresh = true; lists = 21; secs += 4; continue; }
      if (/^apt(-get)? .*install/.test(p)) {
        if (/Alpine|BusyBox/.test(st.im.os)) { no('/bin/sh: apt-get: not found', 127); break; }
        var pk = p.replace(/^.*?install/, '').split(/\s+/).filter(function (x) { return x && x[0] !== '-'; });
        if (!aptFresh) { no('E: Unable to locate package ' + pk[0], 100); break; }
        if (!/\s-(\w*y\w*)\b|--yes/.test(p)) { no('Do you want to continue? [Y/n] Abort.', 1); break; }
        pk.forEach(function (x) { add += { 'build-essential': 240, python3: 38, curl: 6, git: 62, tini: 0.1, 'ca-certificates': 0.6, vim: 40 }[x] || 5; st.tools[x] = 1; }); if (!/--no-install-recommends/.test(p)) add += 12; secs += 6; continue;
      }
      if (/^apk /.test(p)) { if (!/Alpine/.test(st.im.os)) { no('/bin/sh: 1: apk: not found', 127); break; } add += /build-base|python/.test(p) ? 180 : 3; p.split(/\s+/).slice(2).forEach(function (x) { st.tools[x] = 1; }); secs += 2; continue; }
      if (/^rm\s+-\w+\s+.*\/var\/lib\/apt\/lists/.test(p)) { lists = 0; continue; }
      if (/^go build/.test(p)) { if (!st.im.go) { no('/bin/sh: go: not found', 127); break; } m = /-o\s+(\S+)/.exec(p); st.files[join(dir, m ? m[1] : 'server')] = '#!binary go ' + (/CGO_ENABLED=0/.test(cmd) || st.env.CGO_ENABLED === '0' ? 'static' : 'dynamic'); add += 11; secs += 18; continue; }
      if (/^(CGO_ENABLED=0 |GOOS=\S+ |GOARCH=\S+ )+go build/.test(p)) { m = /-o\s+(\S+)/.exec(p); st.files[join(dir, m ? m[1] : 'server')] = '#!binary go static'; add += 11; secs += 18; continue; }
      if (/^go mod download/.test(p)) { if (!has('go.mod')) { no('go: no modules specified (see \'go help mod download\')', 1); break; } add += 64; secs += 8; continue; }
      if ((m = /^chown\s+(?:-R\s+)?(\S+)\s+(.+)/.exec(p))) { m[2].split(/\s+/).forEach(function (x) { st.owns[join(dir, x)] = 1; Object.keys(st.files).forEach(function (f) { if (f.indexOf(join(dir, x)) === 0) add += /node_modules/.test(f) ? 96 : weigh(f, st.files[f]); }); }); continue; }
      if ((m = /^mkdir\s+(?:-p\s+)?(.+)/.exec(p))) { if (!root && !st.owns[dir]) { no("mkdir: cannot create directory: Permission denied", 1); break; } m[1].split(/\s+/).forEach(function (x) { if (x[0] !== '-') st.files[join(dir, x) + '/.keep'] = ''; }); continue; }
      if (/^(adduser|useradd|addgroup|groupadd)\b/.test(p)) { m = p.trim().split(/\s+/).pop(); st.users[m] = 1; continue; }
      if (/^(chmod|corepack|ln|set|update-ca|ldconfig|usermod)\b/.test(p)) continue;
      if ((m = /^rm\s+(?:-\w+\s+)*(.+)/.exec(p))) { m[1].split(/\s+/).forEach(function (x) { var q = join(dir, x); Object.keys(st.files).forEach(function (f) { if (f === q || f.indexOf(q + '/') === 0) delete st.files[f]; }); }); continue; }
      var r = OPS.inside(w, { image: st.im, dir: dir, env: st.env, user: st.user, name: 'buildkit', fs: function () { return st.files; }, onWrite: function (f, t) { add += t.length / 1e6; } }, p);
      out += r.out; if (r.code) no(r.out.trim(), r.code);
    }
    return { add: add + lists, secs: secs, out: out, bad: bad };
  }

  function readBuild(w, a) {
    var f = flags(a, { t: 'tag', f: 'file' }, ['no-cache', 'pull', 'push', 'load', 'quiet', 'q', 'check']), ctx = f._[0];
    if (!ctx) fail('ERROR: docker: \'docker buildx build\' requires 1 argument\n\nUsage:  docker buildx build [OPTIONS] PATH | URL | -\n\nThe usual fix: add a dot at the end, for "this folder".');
    if (!w.isDir(ctx)) fail('ERROR: unable to prepare context: path "' + ctx + '" not found');
    var args = {}; list(f['build-arg']).forEach(function (x) { var i = x.indexOf('='); args[i < 0 ? x : x.slice(0, i)] = i < 0 ? w.env[x] : x.slice(i + 1); });
    return { ctx: ctx, file: f.file || ctx.replace(/\/?$/, '/') + 'Dockerfile', tags: list(f.tag), target: f.target, args: args, noCache: !!f['no-cache'], platforms: list(f.platform).join(',').split(',').filter(Boolean), push: !!f.push, secrets: list(f.secret), quiet: f.quiet || f.q, check: f.check, labels: list(f.label), sbom: f.sbom || /sbom/.test(list(f.attest).join()), provenance: f.provenance };
  }
  // b: see readBuild. Returns the image, or throws { ops: text }
  OPS.build = function (w, b, say) {
    var d = w.docker, text = w.read(b.file); say = say || function () { };
    if (text === null) fail('[+] Building 0.0s (1/1) FINISHED\n => ERROR [internal] load build definition from Dockerfile\nERROR: failed to solve: failed to read dockerfile: open ' + b.file.split('/').pop() + ': no such file or directory');
    var P = OPSTOOLS.call('dockerfile.parse', { text: text });
    if (P.error) fail('[+] Building 0.1s (1/1) FINISHED\n => [internal] load build definition from Dockerfile\nERROR: failed to solve: ' + P.error);
    var glob = {}; P.args.forEach(function (x) { glob[x.name] = b.args[x.name] !== undefined ? b.args[x.name] : x.value || ''; });
    var plat = b.platforms.length ? b.platforms : [w.opts.arch || 'linux/arm64'], S = {}, order = [], steps = [], total = 0.4, root = w.path(b.ctx), rules = ignoreRules(w.read(b.ctx.replace(/\/?$/, '/') + '.dockerignore'));
    P.stages.forEach(function (s, i) { S[s.name || String(i)] = s; S[String(i)] = s; s.i = i; });
    var want = b.target ? S[b.target] : P.stages[P.stages.length - 1]; if (!want) fail('ERROR: failed to solve: target stage "' + b.target + '" could not be found');
    // only the stages that the result needs
    (function need(s) { var bs = sub(s.base, glob); if (S[bs] && S[bs].i < s.i) need(S[bs]); s.commands.forEach(function (c) { if (c.name === 'COPY' && c.from && S[c.from] && S[c.from] !== s) need(S[c.from]); }); if (order.indexOf(s) < 0) order.push(s); })(want);
    order.sort(function (x, y) { return x.i - y.i; });
    var ctxFiles = {}, ctxSize = 0; w.tree(root).forEach(function (p) { var r = p.slice(root.length + 1), out = false; rules.forEach(function (u) { if (u.re.test(r)) out = !u.no; }); if (!out && r) { ctxFiles[r] = w.files[p]; ctxSize += weigh(p, w.files[p]); } });
    var log = [' => [internal] load build definition from ' + b.file.split('/').pop(), ' => [internal] load .dockerignore', ' => => transferring context: ' + MB(ctxSize)]; total += ctxSize / 90;
    var B = d.lastBuild = { steps: steps, contextMB: ctxSize, warnings: P.warnings || [] };
    order.forEach(function (s) {
      var bs = sub(s.base, glob), im, st, multi = order.length > 1, label = multi ? (s.name || 'stage-' + s.i) + ' ' : '', prev = S[bs] && S[bs].i < s.i ? S[bs].st : null;
      if (prev) { st = JSON.parse(JSON.stringify(prev, function (k, v) { return k === 'im' ? undefined : v; })); st.im = prev.im; }
      else {
        if (bs === 'scratch') im = OPS.image({ size: 0, os: 'scratch', shell: false, layers: [] }); else im = findImage(w, bs) || OPS.remoteImage(w, bs);
        if (!im) fail(log.join('\n') + '\n => ERROR [internal] load metadata for ' + OPS.ref(bs).full + '\nERROR: failed to solve: ' + bs + ': failed to resolve source metadata for ' + OPS.ref(bs).full + ': ' + (/\./.test(OPS.ref(bs).registry) && OPS.ref(bs).registry !== 'docker.io' ? 'denied' : OPS.ref(bs).full + ': not found'));
        plat.forEach(function (p) { if (bs !== 'scratch' && im.arch.indexOf(p) < 0) fail('ERROR: failed to solve: ' + bs + ': no match for platform in manifest: not found'); });
        st = { im: im, files: Object.assign({}, im.files), env: Object.assign({}, im.env), dir: im.dir || '/', user: im.user || '', cmd: (im.cmd || []).slice(), entry: (im.entry || []).slice(), ports: (im.ports || []).slice(), vols: (im.volumes || []).slice(), stop: im.stop, health: im.health, labels: Object.assign({}, im.labels), layers: im.layers.slice(), key: im.digest, owns: {}, tools: Object.assign({}, im.tools), users: {}, deps: im.deps, baseRef: bs, apt: false };
      }
      s.st = st; var n = 1, cnt = 1 + s.commands.filter(function (c) { return /^(RUN|COPY|ADD|WORKDIR)$/.test(c.name); }).length, shown = false, args = {}, cold = false;
      function head() { if (!shown) { shown = true; log.push(' => ' + (prev || !cold ? 'CACHED ' : '') + '[' + label + '1/' + cnt + '] FROM ' + (prev ? bs : OPS.ref(bs).full)); } }
      s.commands.forEach(function (c) {
        var env = Object.assign({}, args, st.env), t0 = 0, add = 0, vis = false, title = c.text.replace(/\s+/g, ' ');
        if (c.name === 'ARG') { (c.args || [c]).forEach(function (x) { var nm = x.name === 'ARG' ? (/^ARG (\w+)/.exec(c.text) || [])[1] : x.name, dv = (/^ARG \w+=(.*)$/.exec(c.text) || [])[1]; var v = b.args[nm] !== undefined ? b.args[nm] : dv !== undefined ? sub(dv.replace(/^"|"$/g, ''), env) : glob[nm]; if (v !== undefined) args[nm] = v; if (/^TARGETARCH$/.test(nm)) args[nm] = plat[0].split('/')[1]; }); return; }
        if (c.name === 'ENV') { c.env.forEach(function (e) { st.env[e[0]] = sub(String(e[1]).replace(/^"|"$/g, ''), env); }); st.key = OPS.hex(st.key + title + JSON.stringify(st.env), 16); st.layers.push({ cmd: sub(title, args), size: 0, id: OPS.hex(st.key, 64) }); return; }
        if (c.name === 'EXPOSE') { c.ports.forEach(function (p) { p = sub(p, env); st.ports.push(/\//.test(p) ? p : p + '/tcp'); }); return meta(); }
        if (c.name === 'USER') { st.user = sub(c.user, env); if (/^[a-z]/.test(st.user) && st.user.split(':')[0] !== 'root' && !st.users[st.user.split(':')[0]] && !(st.im.node && st.user.split(':')[0] === 'node') && !/^(nginx|postgres|nobody|www-data|nonroot)/.test(st.user)) st.badUser = st.user; else st.badUser = null; return meta(); }
        if (c.name === 'CMD' || c.name === 'ENTRYPOINT') { var av = c.shell ? ['/bin/sh', '-c', (c.argv || []).join(' ')] : c.argv || []; if (c.name === 'CMD') st.cmd = av; else { st.entry = av; st.cmd = []; } return meta(); }
        if (c.name === 'HEALTHCHECK') { st.health = c.test && c.test[0] !== 'NONE' ? { test: c.test, interval: c.interval || 30, retries: c.retries || 3, start: c.startPeriod || 0, timeout: c.timeout || 30 } : null; return meta(); }
        if (c.name === 'LABEL') { (c.labels || []).forEach(function (l) { st.labels[l[0].replace(/^"|"$/g, '')] = sub(String(l[1]).replace(/^"|"$/g, ''), env); }); return meta(); }
        if (c.name === 'VOLUME') { st.vols = st.vols.concat(c.volumes); return meta(); }
        if (c.name === 'STOPSIGNAL') { st.stop = c.signal; return meta(); }
        if (c.name === 'SHELL') return;
        function meta() { st.key = OPS.hex(st.key + title, 16); st.layers.push({ cmd: title, size: 0, id: OPS.hex(st.key, 64) }); }
        n++; var key, files = {}, mounts = (c.text.match(/--mount=\S+/g) || []).map(function (x) { var o = { type: 'bind' }; x.slice(8).split(',').forEach(function (kv) { var i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }); o.target = o.target || o.dst || ''; return o; });
        if (c.name === 'WORKDIR') { var nd = join(st.dir, sub(c.path, env)); key = title; }
        if (c.name === 'COPY' || c.name === 'ADD') {
          var source, base; if (c.from) { source = S[c.from] && S[c.from].st ? S[c.from].st.files : ((findImage(w, c.from) || OPS.remoteImage(w, c.from) || {}).files); if (!source) fail(done(log) + 'ERROR: failed to solve: ' + c.from + ': pull access denied, repository does not exist'); base = '/'; } else { source = ctxFiles; base = ''; }
          var srcs = c.src.map(function (x) { return sub(x, env); }), dst = sub(c.dst, env), many = srcs.length > 1 || srcs.some(function (x) { return /[*?]/.test(x); }), D = join(st.dir, dst), isDir = /\/$/.test(dst) || dst === '.' || many;
          if (many && !/\/$/.test(dst) && dst !== '.' && dst !== './') fail(done(log) + 'ERROR: failed to solve: dockerfile parse error on line ' + c.line + ': When using COPY with more than one source file, the destination must be a directory and end with a /');
          srcs.forEach(function (x) {
            x = base ? x.replace(/^\/?/, '/').replace(/\/\.?$/, '') : x.replace(/^\.?\//, '').replace(/^\.$/, '').replace(/\/$/, ''); var hits = 0, re = new RegExp('^' + x.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '(?:/|$)');
            Object.keys(source).forEach(function (p) { if (x === '' || re.test(p)) { hits++; var rel = x !== '' && (p === x || /[*?]/.test(x)) ? p.split('/').pop() : x === '' ? p : p.slice(x.length + 1); files[p === x && !isDir ? D : (D === '/' ? '' : D) + '/' + rel] = source[p]; } });
            if (!hits) { log.push(' => ERROR [' + label + n + '/' + cnt + '] ' + title); fail(done(log) + '------\n > [' + label + n + '/' + cnt + '] ' + title + ':\n------\nERROR: failed to solve: failed to compute cache key: failed to calculate checksum of ref: "/' + x.replace(/^\//, '') + '": not found'); }
          });
          key = title + OPS.hash(Object.keys(files).sort().map(function (k) { return k + '=' + files[k]; }).join('\n'));
        }
        if (c.name === 'RUN') { key = title + JSON.stringify(args); if (mounts.some(function (m) { return m.type === 'secret'; })) mounts.forEach(function (m) { if (m.type === 'secret' && m.required === 'true' && !b.secrets.some(function (s) { return s.indexOf('id=' + m.id) >= 0; })) fail(done(log) + 'ERROR: failed to solve: secret ' + m.id + ': not found'); }); }
        key = OPS.hex(st.key + key + plat.join(), 24); var hit = !b.noCache && d.cache[key], step = { stage: s.name, name: c.name, text: title, cached: !!hit };
        if (!hit) {
          cold = true; hit = { files: null, add: 0, secs: 0 };
          if (c.name === 'WORKDIR') hit.dir = nd;
          else if (c.name !== 'RUN') { hit.files = files; Object.keys(files).forEach(function (f) { add += /node_modules\/\.keep$/.test(f) ? (files[f] === 'prod' ? 24 : 96) : /^#!binary go/.test(files[f]) ? 11 : weigh(f, files[f]); }); hit.add = add; hit.secs = 0.1 + add / 200; hit.own = c.chown ? D : null; if (Object.keys(files).some(function (f) { return /node_modules\/\.keep$/.test(f); })) hit.deps = 1; }
          else {
            var before = Object.assign({}, st.files), envRun = Object.assign({}, st.env, args); mounts.forEach(function (m) { if (m.type === 'secret') { var sf = b.secrets.filter(function (x) { return x.indexOf('id=' + m.id) >= 0; })[0]; if (sf) { var v = (/src=([^,]+)/.exec(sf) || /source=([^,]+)/.exec(sf) || [])[1], e = (/env=([^,]+)/.exec(sf) || [])[1]; if (m.env) envRun[m.env] = v ? w.read(v) : w.env[e]; else st.files[m.target || '/run/secrets/' + m.id] = v ? w.read(v) : w.env[e]; } } });
            var keepEnv = st.env; st.env = envRun; if (st.badUser) fail(done(log) + 'ERROR: failed to solve: process "/bin/sh -c ' + c.cmd + '" did not complete successfully: unable to find user ' + st.badUser + ': no matching entries in passwd file');
            if (st.im.shell === false) fail(done(log) + ' => ERROR [' + label + n + '/' + cnt + '] ' + title + '\nERROR: failed to solve: process "/bin/sh -c ' + c.cmd + '" did not complete successfully: exec: "/bin/sh": stat /bin/sh: no such file or directory');
            var r = runStep(w, st, c.cmd || title.replace(/^RUN\s+(--\S+\s+)*/, ''), { mounts: mounts }, null); st.env = keepEnv; mounts.forEach(function (m) { if (m.type === 'secret') delete st.files[m.target || '/run/secrets/' + m.id]; });
            var emu = plat.some(function (p) { return p !== (w.opts.arch || 'linux/arm64'); }) && !/BUILDPLATFORM/.test(s.platform || s.text); if (emu) { r.secs *= 6; step.emulated = true; }
            if (r.bad) { log.push(' => ERROR [' + label + n + '/' + cnt + '] ' + title); d.lastBuild.error = true; w.tick(Math.round(total + r.secs)); fail(done(log) + '------\n > [' + label + n + '/' + cnt + '] ' + title + ':\n' + (r.out + r.bad.msg).trim().split('\n').map(function (l) { return '0.412 ' + l; }).join('\n') + '\n------\n' + b.file.split('/').pop() + ':' + c.line + '\nERROR: failed to solve: process "/bin/sh -c ' + (c.cmd || '').replace(/\s+/g, ' ') + '" did not complete successfully: exit code: ' + r.bad.code); }
            hit.files = {}; hit.gone = []; Object.keys(st.files).forEach(function (f) { if (st.files[f] !== before[f]) hit.files[f] = st.files[f]; }); Object.keys(before).forEach(function (f) { if (st.files[f] === undefined) hit.gone.push(f); });
            hit.add = r.add; hit.secs = r.secs; hit.apt = /apt-get.* update/.test(c.cmd) && !/lists/.test(c.cmd.replace(/.*update/, '')); hit.deps = st.deps; hit.owns = Object.assign({}, st.owns); hit.tools = Object.assign({}, st.tools); hit.users = Object.assign({}, st.users); hit.out = r.out;
            if (/(^|\s)(env|echo \$\w*(TOKEN|PASSWORD|SECRET))/.test(c.cmd)) hit.leak = 1;
          }
          d.cache[key] = hit;
        }
        head(); if (hit.dir) st.dir = hit.dir; if (hit.files) Object.assign(st.files, hit.files); (hit.gone || []).forEach(function (f) { delete st.files[f]; }); if (hit.own) st.owns[hit.own] = 1; if (hit.owns) Object.assign(st.owns, hit.owns); if (hit.tools) Object.assign(st.tools, hit.tools); if (hit.users) Object.assign(st.users, hit.users); if (hit.deps) st.deps = 1; if (hit.apt) st.apt = true;
        st.key = key; st.layers.push({ cmd: (c.name === 'RUN' ? 'RUN ' + (Object.keys(args).length ? '|' + Object.keys(args).length + ' ' + Object.keys(args).map(function (k) { return k + '=' + args[k]; }).join(' ') + ' ' : '') + '/bin/sh -c ' + title.replace(/^RUN\s+(--\S+\s+)*/, '') : title), size: hit.add, id: OPS.hex('layer' + key, 64) });
        step.size = hit.add; step.secs = step.cached ? 0 : hit.secs; steps.push(step); total += step.secs; log.push(' => ' + (step.cached ? 'CACHED ' : '') + '[' + label + n + '/' + cnt + '] ' + title + (step.cached ? '' : '   ' + hit.secs.toFixed(1) + 's'));
      });
      cold = true; head();
    });
    function done(l) { return '[+] Building ' + total.toFixed(1) + 's\n' + l.join('\n') + '\n'; }
    var st = want.st, deps = st.deps && Object.keys(st.files).some(function (f) { return /node_modules\/\.keep$/.test(f); });
    var im = OPS.image({ size: st.layers.reduce(function (a, l) { return a + l.size; }, 0), layers: st.layers, cmd: st.cmd, entry: st.entry, env: st.env, user: st.user, badUser: st.badUser, ports: st.ports.filter(function (p, i, a) { return a.indexOf(p) === i; }), dir: st.dir, files: st.files, arch: plat, os: st.im.os, shell: st.im.shell, node: st.im.node, build: st.im.build || !!st.tools.curl, props: st.im.props, owns: Object.assign({}, st.owns), tools: st.tools, deps: deps, volumes: st.vols, stop: st.stop, health: st.health, labels: Object.assign({}, st.labels, b.labels.reduce(function (o, l) { var i = l.indexOf('='); o[l.slice(0, i)] = l.slice(i + 1); return o; }, {})), vulns: vulns(st), base: st.baseRef, built: true, created: w.now, digest: 'sha256:' + OPS.hex('d' + st.key + JSON.stringify([st.cmd, st.entry, st.user, st.env, plat]), 64), sbom: !!b.sbom, provenance: !!b.provenance, web: st.im.web });
    im.dev = Object.keys(st.files).some(function (f) { return /node_modules\/\.keep$/.test(f) && st.files[f] !== 'prod'; });
    im.leaks = leaks(st, P, b); im.id = OPS.hex('id' + im.digest, 64);
    log.push(' => exporting to image', ' => => exporting layers'); b.tags.forEach(function (t) { log.push(' => => naming to ' + OPS.ref(t).full); if (b.platforms.length < 2 || !b.push) { var old = d.images[OPS.ref(t).full]; if (old && old.id !== im.id && old.built) { d.images['<none>:' + old.id.slice(0, 12)] = old; } d.images[OPS.ref(t).full] = im; } });
    if (!b.tags.length) d.images['<none>:' + im.id.slice(0, 12)] = im;
    B.secs = total; B.image = im; B.cached = steps.filter(function (s) { return s.cached; }).length; d.builds.push(B);
    var warn = (P.warnings || []).map(function (x) { return ' - ' + (x.rule || x.name || '') + ': ' + (x.msg || x.text || x) + (x.line ? ' (line ' + x.line + ')' : ''); }), lint = OPS.dockerLint(P, text); warn = warn.concat(lint.map(function (x) { return ' - ' + x; }));
    if (b.push) b.tags.forEach(function (t) { push(w, t, null, im); log.push(' => => pushing manifest for ' + OPS.ref(t).full + '@' + im.digest); });
    say(b.quiet ? 'sha256:' + im.id + '\n' : '[+] Building ' + total.toFixed(1) + 's (' + (steps.length + 5) + '/' + (steps.length + 5) + ') FINISHED\n' + log.join('\n') + '\n' + (warn.length ? '\n ' + warn.length + ' warning' + (warn.length > 1 ? 's' : '') + ' found (use docker --debug to expand):\n' + warn.join('\n') + '\n' : ''));
    w.tick(Math.max(1, Math.round(total))); return im;
  };
  function vulns(st) { var v = (st.im.vulns || [0, 0, 0, 0]).slice(), dev = Object.keys(st.files).some(function (f) { return /node_modules\/\.keep$/.test(f) && st.files[f] === 'all'; }); if (dev) { v[1] += 2; v[2] += 7; } if (st.tools['build-essential']) { v[1] += 4; v[2] += 20; } return v; }
  function leaks(st, P, b) { var out = []; Object.keys(st.files).forEach(function (f) { if (/(^|\/)(\.env|id_rsa|\.npmrc|credentials)$/.test(f)) out.push(f); }); st.layers.forEach(function (l) { if (/(TOKEN|PASSWORD|SECRET|API_KEY)=[^\s$]+/.test(l.cmd)) out.push('history: ' + l.cmd.slice(0, 80)); }); return out; }
  // the checks that BuildKit prints as warnings
  OPS.dockerLint = function (P, text) {
    var out = [], names = {}; P.stages.forEach(function (s) {
      if (s.name) { if (names[s.name]) out.push('DuplicateStageName: Duplicate stage name "' + s.name + '", stage names should be unique (line ' + s.line + ')'); names[s.name] = 1; }
      if (/\bas\b/.test(s.text) && /^FROM/.test(s.text)) out.push("FromAsCasing: 'as' and 'FROM' keywords' casing do not match (line " + s.line + ')');
      s.commands.forEach(function (c) {
        if ((c.name === 'CMD' || c.name === 'ENTRYPOINT') && c.shell) out.push('JSONArgsRecommended: JSON arguments recommended for ' + c.name + ' to prevent unintended behavior related to OS signals (line ' + c.line + ')');
        if ((c.name === 'ENV' || c.name === 'ARG') && /(TOKEN|PASSWORD|SECRET|API_KEY)\b/.test(c.text)) out.push('SecretsUsedInArgOrEnv: Do not use ARG or ENV instructions for sensitive data (' + c.name + ' "' + (/(\w*(?:TOKEN|PASSWORD|SECRET|API_KEY)\w*)/.exec(c.text) || [])[1] + '") (line ' + c.line + ')');
        if (c.name === 'WORKDIR' && !/^[/$]/.test(c.path)) out.push('WorkdirRelativePath: Relative workdir "' + c.path + '" can have unexpected results if the base image changes (line ' + c.line + ')');
      });
    }); return out;
  };
  function push(w, ref, io, im) {
    var d = w.docker, f = OPS.ref(ref); im = im || d.images[f.full];
    if (!im) fail('An image does not exist locally with the tag: ' + f.short.replace(/:[^:/]*$/, ''));
    if (/^docker\.io\/library\//.test(f.full)) fail((io ? 'The push refers to repository [' + f.full.replace(/:[^:]*$/, '') + ']\n' : '') + 'denied: requested access to the resource is denied');
    if (!d.logins[f.registry] && !/^localhost/.test(f.registry)) fail('The push refers to repository [' + f.full.replace(/:[^:]*$/, '') + ']\nunauthorized: authentication required');
    if (w.opts.immutable && d.registry[f.full] && d.registry[f.full].digest !== im.digest) fail('tag invalid: The image tag "' + f.tag + '" already exists and cannot be overwritten because the repository is immutable.');
    d.registry[f.full] = im;
    if (io) { io.out('The push refers to repository [' + f.full.replace(/:[^:]*$/, '') + ']\n' + im.layers.filter(function (l) { return l.size; }).slice(-5).map(function (l) { return l.id.slice(0, 12) + ': Pushed\n'; }).join('') + f.tag + ': digest: ' + im.digest + ' size: ' + (856 + im.layers.length * 157) + '\n'); w.tick(3); }
  }

  /* ---------------------------------------------------------------- containers */
  var ADJ = ['quiet', 'brave', 'sunny', 'gentle', 'nimble', 'clever', 'breezy', 'amber', 'salty', 'happy'], WHO = ['gull', 'otter', 'heron', 'puffin', 'seal', 'crab', 'tern', 'pilot', 'sailor', 'baker'];
  function find(w, q) { var hit = w.docker.containers.filter(function (c) { return c.name === q || (q.length >= 2 && c.id.indexOf(q) === 0); })[0]; if (!hit) fail('Error response from daemon: No such container: ' + q); return hit; }
  function named(w, n) { return w.docker.containers.filter(function (c) { return c.name === n; })[0]; }
  function lookupIn(w, c, name) {
    if (name === 'localhost' || name === '127.0.0.1' || name === c.name && c.nets.length && false) return { self: true };
    if (name === 'host.docker.internal') return { host: true };
    var ip = /^\d+\.\d+\.\d+\.\d+$/.test(name), nets = c.nets.filter(function (n) { return ip || w.docker.networks[n].dns !== false; });
    var t = w.docker.containers.filter(function (x) { return x.proc && x.proc.up && x.nets.some(function (n) { return nets.indexOf(n) >= 0 && (ip ? x.ips[n] === name : x.name === name || (x.alias[n] || []).indexOf(name) >= 0 || x.id.slice(0, 12) === name); }); });
    return t.length ? { all: t } : null;
  }
  function connect(w, c) {
    return function (host, port) {
      var r = lookupIn(w, c, host); if (!r) return { why: /^\d/.test(host) ? 'timeout' : 'dns' };
      if (r.self) return c.proc && c.proc.listens(port, true) ? { proc: c.proc } : { why: 'refused' };
      if (r.host) { var h = published(w, port); return h ? { proc: h } : { why: 'refused' }; }
      var ok = r.all.filter(function (x) { return x.proc.listens(port); }); return ok.length ? { proc: ok[w.seq++ % ok.length].proc } : { why: 'refused' };
    };
  }
  function published(w, port, ip) {
    var c = w.docker.containers.filter(function (x) { return x.proc && x.proc.up && (x.ports.some(function (p) { return p.host === port; }) || (x.nets[0] === 'host' && x.proc.port === port)); })[0]; if (!c) return null;
    if (c.nets[0] === 'host') return c.proc;
    var p = c.ports.filter(function (x) { return x.host === port; })[0]; return c.proc.listens(p.to) ? c.proc : { dead: true, http: function () { return { error: 'Recv failure: Connection reset by peer', code: 56 }; } };
  }
  OPS.route(function (w, q) {
    if (!w.docker || (q.from && q.from !== 'laptop')) { if (!q.from || !q.from.connect || q.from.kube) return null; var t = q.from.connect(q.host, q.port); if (!t) return null; if (t.proc) return t.proc.http(q) || { error: 'Empty reply from server', code: 52 }; return t.why === 'dns' ? { error: 'Could not resolve host: ' + q.host, code: 6 } : t.why === 'timeout' ? { error: 'Connection timed out after 5000 milliseconds', code: 28, wait: 5 } : { error: 'Failed to connect to ' + q.host + ' port ' + q.port + ' after 0 ms: Could not connect to server', code: 7 }; }
    if (!/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(q.host)) return null;
    var p = published(w, q.port); if (!p) return null; return p.http(q) || { error: 'Empty reply from server', code: 52 };
  });

  // create a container from parsed options
  function create(w, o, io) {
    var d = w.docker, im = findImage(w, o.image);
    if (o.name && named(w, o.name)) fail('docker: Error response from daemon: Conflict. The container name "/' + o.name + '" is already in use by container "' + named(w, o.name).id + '". You have to remove (or rename) that container to be able to reuse that name.', 125);
    if (!im || o.pull === 'always') { if (io && !im) io.err("Unable to find image '" + OPS.ref(o.image).short + "' locally\n"); im = pull(w, o.image, io && { out: io.err }, false); }
    var id = OPS.hex('c' + w.id('c'), 64), c = { id: id, name: o.name || ADJ[OPS.hash(id) % 10] + '_' + WHO[OPS.hash(id + 1) % 10], image: im, ref: o.image, env: Object.assign({}, im.env, o.env), user: o.user !== undefined ? o.user : im.user, dir: o.workdir || im.dir, restart: o.restart || 'no', mem: o.mem, cpus: o.cpus, ports: o.ports || [], mounts: [], nets: o.nets && o.nets.length ? o.nets : ['bridge'], alias: o.alias || {}, ips: {}, labels: Object.assign({}, im.labels, o.labels), readonly: !!o.readonly, tmpfs: o.tmpfs || [], capDrop: o.capDrop || [], capAdd: o.capAdd || [], secopt: o.secopt || [], privileged: !!o.privileged, files: Object.assign({}, im.files), created: w.now, state: 'created', restarts: 0, rm: o.rm, tty: o.tty, init: o.init, health: o.health === undefined ? im.health : o.health, stop: o.stop || im.stop || 'SIGTERM', grace: o.grace || 10, pidsLimit: o.pids };
    var argv = o.args && o.args.length ? o.args : im.cmd || []; c.entry = o.entry !== undefined ? (o.entry ? [].concat(o.entry) : []) : im.entry || []; if (o.entry !== undefined && !(o.args && o.args.length)) argv = []; c.argv = c.entry.concat(argv);
    c.nets.forEach(function (n) { if (!d.networks[n]) fail('docker: Error response from daemon: failed to set up container networking: network ' + n + ' not found', 125); });
    (o.mounts || []).forEach(function (m) {
      if (m.type === 'volume') { if (!m.source) m.source = OPS.hex('v' + w.id('v'), 64); if (!d.volumes[m.source]) d.volumes[m.source] = { name: m.source, files: {}, data: { tables: {} }, created: w.now, labels: o.volLabels || {} }; }
      else if (m.type === 'bind') { if (!w.isDir(m.source) && w.read(m.source) === null) { if (m.strict) fail('docker: Error response from daemon: invalid mount config for type "bind": bind source path does not exist: ' + m.source, 125); m.empty = true; } }
      c.mounts.push(m);
    });
    (im.volumes || []).forEach(function (v) { if (!c.mounts.some(function (m) { return m.target === v || v.indexOf(m.target + '/') === 0; }) && c.tmpfs.indexOf(v) < 0) { var n = OPS.hex('anon' + w.id('v'), 64); d.volumes[n] = { name: n, files: {}, data: { tables: {} }, created: w.now, anon: true }; c.mounts.push({ type: 'volume', source: n, target: v, anon: true }); } });
    c.ports.forEach(function (p) { if (!p.host) p.host = 32768 + (d.nextPort = (d.nextPort || 0) + 1); });
    d.containers.push(c); return c;
  }
  OPS.dockerCreate = create;
  // the files a container sees: image, then mounts on top
  function look(w, c) {
    return function () { var all = Object.assign({}, c.files); c.mounts.forEach(function (m) { if (m.type === 'tmpfs') return; Object.keys(all).forEach(function (f) { if (m.target !== f && f.indexOf(m.target + '/') === 0) delete all[f]; }); if (m.type === 'volume') { var V = w.docker.volumes[m.source]; Object.keys(V.files).forEach(function (f) { all[m.target + f] = V.files[f]; }); } else { if (w.read(m.source) !== null) all[m.target] = w.read(m.source); else { var P = w.path(m.source); w.tree(P).concat(Object.keys(w.files).filter(function (x) { return x.indexOf(P + '/') === 0 && /\/\.keep$/.test(x); })).forEach(function (f) { all[m.target + f.slice(P.length)] = w.files[f]; }); } } }); return all; };
  }
  function start(w, c, io) {
    var d = w.docker;
    c.ports.forEach(function (p) { d.containers.forEach(function (x) { if (x !== c && x.proc && x.proc.up && x.ports.some(function (y) { return y.host === p.host; })) { c.state = 'created'; fail('docker: Error response from daemon: failed to set up container networking: driver failed programming external connectivity on endpoint ' + c.name + ': Bind for 0.0.0.0:' + p.host + ' failed: port is already allocated', 125); } }); });
    if (c.image.badUser && c.user === c.image.badUser) fail('docker: Error response from daemon: unable to find user ' + c.user + ': no matching entries in passwd file', 125);
    var mine = w.opts.arch || 'linux/arm64'; if (c.image.arch.indexOf(mine) < 0) { if (io) io.err("WARNING: The requested image's platform (" + c.image.arch[0] + ") does not match the detected host platform (" + mine + (mine === 'linux/arm64' ? '/v8' : '') + ") and no specific platform was requested\n"); c.emulated = true; if (w.opts.noEmulation) { c.state = 'exited'; c.proc = OPS.start(w, { argv: ['true'], read: function () { return null; }, image: c.image }); c.proc.up = false; c.proc.code = 255; c.proc.log('exec ' + c.argv[0] + ': exec format error'); return c; } }
    c.nets.forEach(function (n) { var N = d.networks[n]; if (n === 'host' || n === 'none') return; if (!N.subnet) N.subnet = '172.' + d.nets++; N.n = (N.n || 1) + 1; c.ips[n] = N.subnet + '.0.' + N.n; });
    var fs = look(w, c), vol = c.mounts.filter(function (m) { return /postgresql|\/data/.test(m.target) && m.type === 'volume'; })[0], bind = c.mounts.filter(function (m) { return /postgresql/.test(m.target) && m.type === 'bind'; })[0], data = vol ? d.volumes[vol.source].data : null;
    if (/postgres/.test(c.image.ref || '') && c.mounts.some(function (m) { return m.target === '/var/lib/postgresql/data'; })) { c.proc = OPS.start(w, { argv: ['true'], read: function () { return null; }, image: c.image }); c.proc.log('Error: in 18+, these Docker images are configured to store database data in a\n       format which is compatible with "pg_ctlcluster". The suggested container configuration for 18+\n       is to place a single mount at /var/lib/postgresql.'); c.proc.code = 1; c.state = 'exited'; c.started = w.now; return c; }
    if (bind) { d.binds = d.binds || {}; data = d.binds[bind.source] = d.binds[bind.source] || { tables: {} }; }
    if (!data) data = c.data = c.data || { tables: {} };
    c.spec = { mountsAt: c.mounts.map(function (m) { return m.target; }).concat(c.tmpfs), argv: (c.init ? ['tini', '--'] : []).concat(c.argv), env: c.env, dir: c.dir, user: c.user, image: c.image, name: c.name, hostname: c.id.slice(0, 12), mem: c.mem, readonly: c.readonly, tmp: c.tmpfs, tty: c.tty, data: data, connect: connect(w, c), dns: '127.0.0.11', lookup: function (n) { var r = lookupIn(w, c, n); return r && r.all ? { name: n, ip: r.all.map(function (x) { return x.ips[c.nets.filter(function (z) { return x.nets.indexOf(z) >= 0; })[0]]; }) } : null; }, fs: fs, read: function (p) { var f = fs()[p]; return f === undefined ? null : f; }, lowPorts: c.capDrop.length ? false : true,
      canWrite: function (p) { var m = c.mounts.filter(function (x) { return p.indexOf(x.target) === 0; })[0]; if (m) return m.ro ? 'Read-only file system' : ''; if (c.tmpfs.some(function (t) { return p.indexOf(t) === 0; })) return ''; if (c.readonly) return 'Read-only file system'; if (c.user && c.user !== 'root' && c.user !== '0' && !/^\/(tmp|data|home)/.test(p) && !Object.keys(c.image.owns || {}).some(function (o) { return p === o || p.indexOf(o.replace(/\/$/, '') + '/') === 0; })) return 'Permission denied'; return ''; },
      onWrite: function (p, t) { var m = c.mounts.filter(function (x) { return p.indexOf(x.target) === 0; })[0]; if (m && m.type === 'volume') d.volumes[m.source].files[p.slice(m.target.length)] = t; else if (m && m.type === 'bind') w.write(m.source + p.slice(m.target.length), t); else c.files[p] = t; } };
    var old = c.logs || []; c.proc = OPS.start(w, c.spec); c.proc.logs = old.concat(c.proc.logs); c.logs = c.proc.logs; c.started = w.now; c.state = 'running'; c.hc = c.health ? { status: 'starting', fails: 0, at: w.now, log: [] } : null; c.stopped = false;
    if (c.proc.noexec) { c.state = 'created'; if (c.rm) remove(w, c); fail('docker: Error response from daemon: failed to create task for container: failed to create shim task: OCI runtime create failed: runc create failed: unable to start container process: error during container init: ' + c.proc.noexec, 127); }
    if (!c.proc.up) settle(w, c); return c;
  }
  OPS.dockerStart = start;
  function settle(w, c) {
    if (c.proc.up) return; c.exit = c.proc.code; c.oom = c.proc.why === 'OOMKilled'; c.finished = w.now; c.state = 'exited';
    var again = !c.stopped && (c.restart === 'always' || c.restart === 'unless-stopped' || (/^on-failure/.test(c.restart) && c.exit && (!/:/.test(c.restart) || c.restarts < +c.restart.split(':')[1])));
    if (again) { c.state = 'restarting'; c.back = w.now + Math.min(60, Math.pow(2, Math.min(6, c.restarts))); } else if (c.rm) remove(w, c);
  }
  function remove(w, c) { var d = w.docker; d.containers = d.containers.filter(function (x) { return x !== c; }); if (c.rm) c.mounts.forEach(function (m) { if (m.anon) delete d.volumes[m.source]; }); }
  function stop(w, c, grace) {
    if (!c.proc || !c.proc.up) { if (c.state === 'restarting') { c.state = 'exited'; c.stopped = true; } return 0; }
    c.stopped = true; c.proc.signal(c.stop); var t = 0; grace = grace === undefined ? c.grace : grace;
    while (c.proc.up && t < grace) { w.now++; t++; c.proc.tick(); }
    if (c.proc.up) c.proc.signal('SIGKILL'); settle(w, c); c.stopSecs = t; return t;
  }
  OPS.dockerStop = stop; OPS.dockerRemove = remove;
  OPS.onTick(function (w) {
    if (!w.docker) return;
    w.docker.containers.slice().forEach(function (c) {
      if (c.proc && c.proc.up) { c.proc.tick(); if (!c.proc.up) settle(w, c); }
      if (c.state === 'restarting' && w.now >= c.back) { c.restarts++; try { start(w, c); } catch (e) { c.state = 'exited'; } }
      if (c.hc && c.proc.up && w.now - c.hc.at >= c.health.interval) {
        c.hc.at = w.now; var t = c.health.test, cmd = t[0] === 'CMD-SHELL' ? t[1] : t.slice(1).map(function (x) { return /[\s'"()]/.test(x) ? "'" + x.replace(/'/g, "'\\''") + "'" : x; }).join(' '), r = OPS.inside(w, c.spec, cmd, c.proc);
        c.hc.log.push(r.out); if (!r.code) { c.hc.status = 'healthy'; c.hc.fails = 0; } else if (c.hc.status !== 'starting' || w.now - c.started >= (c.health.start || 0)) { c.hc.fails++; if (c.hc.fails >= c.health.retries) c.hc.status = 'unhealthy'; }
      }
    });
  });
  function statusOf(w, c) {
    if (c.state === 'running') return 'Up ' + long(w.now - c.started) + (c.hc ? ' (' + (c.hc.status === 'starting' ? 'health: starting' : c.hc.status) + ')' : '');
    if (c.state === 'restarting') return 'Restarting (' + c.exit + ') ' + long(w.now - c.finished) + ' ago';
    return c.state === 'created' ? 'Created' : 'Exited (' + c.exit + ') ' + long(w.now - c.finished) + ' ago';
  }
  function long(s) { return s < 1 ? 'Less than a second' : s < 60 ? s + ' second' + (s === 1 ? '' : 's') : s < 120 ? 'About a minute' : s < 3600 ? Math.floor(s / 60) + ' minutes' : s < 7200 ? 'About an hour' : s < 172800 ? Math.floor(s / 3600) + ' hours' : Math.floor(s / 86400) + ' days'; }
  OPS.long = long; OPS.dockerStatus = statusOf;
  function portText(c) { var pub = c.ports.map(function (p) { return (p.ip || '0.0.0.0') + ':' + p.host + '->' + p.to + '/tcp'; }); (c.image.ports || []).forEach(function (p) { if (!c.ports.some(function (x) { return x.to + '/tcp' === p; })) pub.push(p); }); return c.state === 'running' ? pub.join(', ') : ''; }
  OPS.psRows = function (w, all) { return w.docker.containers.slice().reverse().filter(function (c) { return all || c.state === 'running' || c.state === 'restarting'; }).map(function (c) { return { c: c, id: c.id.slice(0, 12), image: c.ref, cmd: '"' + c.argv.join(' ').slice(0, 18) + (c.argv.join(' ').length > 18 ? '…' : '') + '"', created: long(w.now - c.created) + ' ago', status: statusOf(w, c), ports: portText(c), name: c.name }; }); };

  /* ---------------------------------------------------------------- options */
  OPS.memMB = function (s) { var m = /^([\d.]+)\s*([bkmgt]?)(i?b?)?$/i.exec(String(s)); return m ? +m[1] * ({ b: 1e-6, k: 0.001, m: 1, g: 1024, t: 1048576, '': 1e-6 }[m[2].toLowerCase()]) : 0; };
  OPS.portSpec = function (p) { var m = /^(?:(\d+\.[\d.]+):)?(?:(\d+)?:)?(\d+)(?:\/tcp)?$/.exec(String(p)); if (!m) fail('docker: invalid containerPort: ' + p, 125); return { ip: m[1], host: m[2] ? +m[2] : 0, to: +m[3] }; };
  OPS.mountSpec = function (v, w) { var p = v.split(':'); if (p.length === 1) return { type: 'volume', source: '', target: p[0], anon: true }; var bind = /^[./~$]/.test(p[0]); if (bind && /^\.?\.?$|^\.\.?\/|^~/.test(p[0])) p[0] = w.path(p[0]); if (p[1][0] !== '/') fail('docker: Error response from daemon: invalid volume specification: \'' + v + '\': invalid mount config for type "volume": invalid mount path: \'' + p[1] + "' mount path must be absolute", 125); return { type: bind ? 'bind' : 'volume', source: p[0], target: p[1].replace(/\/$/, ''), ro: /ro/.test(p[2] || '') }; };
  var RUNS = { d: 'detach', p: 'publish', e: 'env', v: 'volume', i: 'interactive', t: 'tty', u: 'user', w: 'workdir', m: 'memory', l: 'label', P: 'publish-all', h: 'hostname' }, RB = ['detach', 'interactive', 'tty', 'rm', 'read-only', 'init', 'privileged', 'publish-all', 'no-healthcheck'];
  function runOpts(w, a) {
    // options stop at the image name
    var i = 0, opt = []; while (i < a.length && a[i][0] === '-') { var x = a[i], nm = x.replace(/^--?/, ''); opt.push(x); i++; if (/=/.test(x) && /^--/.test(x)) continue; var b = /^--/.test(x) ? RB.indexOf(nm) >= 0 : nm.split('').every(function (k) { return RB.indexOf(RUNS[k]) >= 0; }) || (nm.length > 1 && RB.indexOf(RUNS[nm[nm.length - 1]]) < 0 && RB.indexOf(RUNS[nm[0]]) < 0); if (!b) opt.push(a[i++]); }
    var f = flags(opt, RUNS, RB); if (!a[i]) fail("docker: 'docker run' requires at least 1 argument\n\nUsage:  docker run [OPTIONS] IMAGE [COMMAND] [ARG...]", 125);
    var env = {}; list(f['env-file']).forEach(function (p) { var t = w.read(p); if (t === null) fail('docker: open ' + p + ': no such file or directory', 125); t.split('\n').forEach(function (l) { var k = l.indexOf('='); if (k > 0 && l[0] !== '#') env[l.slice(0, k)] = l.slice(k + 1); }); }); list(f.env).forEach(function (e) { var k = e.indexOf('='); if (k < 0) { if (w.env[e] !== undefined) env[e] = w.env[e]; } else env[e.slice(0, k)] = e.slice(k + 1); });
    var mounts = list(f.volume).map(function (v) { return OPS.mountSpec(v, w); }).concat(list(f.mount).map(function (m) { var o = { type: 'volume' }; m.split(',').forEach(function (kv) { var z = kv.split('='); if (z[0] === 'src' || z[0] === 'source') o.source = z[1]; else if (/^(dst|destination|target)$/.test(z[0])) o.target = z[1]; else if (z[0] === 'readonly' || z[0] === 'ro') o.ro = true; else o[z[0]] = z[1]; }); if (o.type === 'bind') { o.strict = true; o.source = w.path(o.source); } return o; }));
    var al = {}; list(f.network || f.net).forEach(function (n) { al[n] = list(f['network-alias']); });
    var hc; if (f['no-healthcheck']) hc = null; else if (f['health-cmd']) hc = { test: ['CMD-SHELL', f['health-cmd']], interval: parseInt(f['health-interval'] || '30', 10), retries: +(f['health-retries'] || 3), start: parseInt(f['health-start-period'] || '0', 10) };
    var labels = {}; list(f.label).forEach(function (l) { var z = l.split('='); labels[z[0]] = z[1] || ''; });
    var ports = list(f.publish).map(OPS.portSpec);
    return { f: f, image: a[i], args: a.slice(i + 1), name: f.name, env: env, ports: ports, mounts: mounts, nets: list(f.network || f.net), alias: al, user: f.user, workdir: f.workdir, restart: f.restart, mem: f.memory ? OPS.memMB(f.memory) : 0, cpus: f.cpus, readonly: f['read-only'], tmpfs: list(f.tmpfs).map(function (t) { return t.split(':')[0]; }), capDrop: list(f['cap-drop']), capAdd: list(f['cap-add']), secopt: list(f['security-opt']), privileged: f.privileged, rm: f.rm, tty: !!f.tty, init: f.init, entry: f.entrypoint, health: hc, labels: labels, pids: f['pids-limit'], pull: f.pull, stop: f['stop-signal'], grace: f['stop-timeout'] ? +f['stop-timeout'] : undefined };
  }

  /* ---------------------------------------------------------------- the docker command */
  var D = {};
  D.build = function (a, io, w) { var b = readBuild(w, a); if (b.check) { var P = OPSTOOLS.call('dockerfile.parse', { text: w.read(b.file) || '' }); if (P.error) fail('ERROR: ' + P.error); var L = OPS.dockerLint(P); io.out(L.length ? 'WARNING: ' + L.join('\nWARNING: ') + '\n' : 'Check complete, no warnings found.\n'); return L.length ? 1 : 0; } OPS.build(w, b, io.out); };
  D.buildx = function (a, io, w) { var s = a.shift(); if (s === 'build') return D.build(a, io, w); if (s === 'ls') return void io.out('NAME/NODE    DRIVER/ENDPOINT   STATUS    PLATFORMS\ndefault*     docker            running   linux/amd64, linux/arm64\n'); if (s === 'imagetools') { var im = OPS.remoteImage(w, a[1]); if (!im) fail('ERROR: ' + a[1] + ': not found'); io.out('Name:      ' + OPS.ref(a[1]).full + '\nMediaType: application/vnd.oci.image.index.v1+json\nDigest:    ' + im.digest + '\n\nManifests:\n' + im.arch.map(function (p) { return '  Platform:  ' + p + '\n'; }).join('')); return 0; } if (s === 'create' || s === 'use') return 0; fail('docker: unknown command: docker buildx ' + s); };
  D.run = function (a, io, w) {
    var o = runOpts(w, a), c = create(w, o, io); start(w, c, io);
    if (o.f.detach) { io.out(c.id + '\n'); return 0; }
    if (c.proc.up && c.proc.port) { w.tick(4); io.out(c.proc.logs.map(function (l) { return l.s + '\n'; }).join('')); io.err('(This program keeps running, and it would hold your terminal. The console moved it to the background. With -d you get that from the start.)\n'); return 0; }
    if (c.proc.up && /^(sh|bash)$/.test(c.argv[c.argv.length - 1])) { io.err('(This console has no second prompt. Use: docker exec ' + c.name + ' sh -c "..." or docker run ... sh -c "...")\n'); return 0; }
    for (var i = 0; i < 90 && c.proc.up; i++) w.tick(1);
    io.out(c.proc.logs.map(function (l) { return l.s + '\n'; }).join('')); return c.proc.code || 0;
  };
  D.create = function (a, io, w) { io.out(create(w, runOpts(w, a), io).id + '\n'); };
  function each(a, w, fn, io) { if (!a.length) fail('docker: requires at least 1 argument'); var code = 0; a.forEach(function (q) { try { fn(find(w, q), q); } catch (e) { if (!e.ops) throw e; io.err(e.ops); code = 1; } }); return code; }
  D.start = function (a, io, w) { return each(a.filter(function (x) { return x[0] !== '-'; }), w, function (c, q) { if (!(c.proc && c.proc.up)) start(w, c, io); io.out(q + '\n'); }, io); };
  D.stop = function (a, io, w) { var f = flags(a, { t: 'time' }); return each(f._, w, function (c, q) { stop(w, c, f.time !== undefined ? +f.time : undefined); io.out(q + '\n'); }, io); };
  D.kill = function (a, io, w) { var f = flags(a, { s: 'signal' }); return each(f._, w, function (c, q) { if (!c.proc || !c.proc.up) fail('Error response from daemon: cannot kill container: ' + q + ': container ' + c.id + ' is not running'); c.proc.signal(f.signal && !/KILL/.test(f.signal) ? f.signal : 'SIGKILL'); c.stopped = !f.signal || /KILL/.test(f.signal); settle(w, c); io.out(q + '\n'); }, io); };
  D.restart = function (a, io, w) { var f = flags(a, { t: 'time' }); return each(f._, w, function (c, q) { stop(w, c, f.time !== undefined ? +f.time : undefined); start(w, c, io); io.out(q + '\n'); }, io); };
  D.rm = function (a, io, w) { var f = flags(a, {}, ['f', 'force', 'v']); return each(f._, w, function (c, q) { if (c.proc && c.proc.up && !f.f && !f.force) fail('Error response from daemon: cannot remove container "/' + c.name + '": container is running: stop the container before removing or force remove'); if (c.proc && c.proc.up) c.proc.signal('SIGKILL'); if (f.v) c.rm = true; remove(w, c); io.out(q + '\n'); }, io); };
  D.ps = function (a, io, w) {
    var f = flags(a, { f: 'filter' }, ['a', 'all', 'q', 'l', 'no-trunc', 's']), R = OPS.psRows(w, f.a || f.all); list(f.filter).forEach(function (x) { var z = x.split('='); R = R.filter(function (r) { return z[0] === 'name' ? r.name.indexOf(z[1]) >= 0 : z[0] === 'status' ? r.c.state === z[1] : z[0] === 'health' ? r.c.hc && r.c.hc.status === z[1] : z[0] === 'label' ? r.c.labels[z[1]] !== undefined : true; }); });
    if (f.q) return void io.out(R.map(function (r) { return r.id + '\n'; }).join(''));
    if (f.format) return void io.out((/^table /.test(f.format) ? '' : '') + R.map(function (r) { return f.format.replace(/^table /, '').replace(/\\t/g, '\t').replace(/\{\{\s*\.(\w+)\s*\}\}/g, function (_, k) { return { Names: r.name, Status: r.status, Image: r.image, Ports: r.ports, ID: r.id, State: r.c.state }[k] || ''; }) + '\n'; }).join(''));
    io.out(table([['CONTAINER ID', 'IMAGE', 'COMMAND', 'CREATED', 'STATUS', 'PORTS', 'NAMES']].concat(R.map(function (r) { return [r.id, r.image, r.cmd, r.created, r.status, r.ports, r.name]; }))));
  };
  D.logs = function (a, io, w) { var f = flags(a, { n: 'tail' }, ['f', 'follow', 't', 'timestamps']), c = find(w, f._[0] || ''), L = c.logs || []; if (f.tail && f.tail !== 'all') L = L.slice(-f.tail); io.out(L.map(function (l) { return (f.t || f.timestamps ? w.iso(l.t) + ' ' : '') + l.s + '\n'; }).join('')); };
  D.exec = function (a, io, w) {
    var i = 0, f = { e: {} }; while (a[i] && a[i][0] === '-') { if (/^-(e|-env)$/.test(a[i])) { var kv = a[++i].split('='); f.e[kv[0]] = kv[1]; } else if (/^(-u|--user|-w|--workdir)$/.test(a[i])) f[a[i].replace(/-/g, '')[0]] = a[++i]; i++; }
    var c = find(w, a[i] || ''), cmd = a.slice(i + 1); if (!c.proc || !c.proc.up) fail('Error response from daemon: container ' + c.id + ' is not running'); if (!cmd.length) fail("docker: 'docker exec' requires at least 2 arguments");
    if (/^(\/bin\/)?(sh|bash)$/.test(cmd[0]) && cmd.length === 1 && c.image.shell !== false) { io.err('(This console has no second prompt. Give the command at once, for example: docker exec ' + c.name + ' sh -c "ls -la")\n'); return 0; }
    var line = cmd[1] === '-c' && /sh$/.test(cmd[0]) ? cmd[2] : cmd.map(function (x) { return /[\s$'"|&;<>()*\\]/.test(x) ? "'" + x.replace(/'/g, "'\\''") + "'" : x; }).join(' ');
    var sp = Object.assign({}, c.spec, { stdin: io.in, env: Object.assign({}, c.env, f.e), user: f.u !== undefined ? f.u : c.user, dir: f.w || c.dir }), r = OPS.inside(w, sp, cmd[1] === '-c' && c.image.shell === false ? 'sh' : line, c.proc);
    if (r.noshell || r.code === 127 && !/sh$/.test(cmd[0])) { io.err('OCI runtime exec failed: exec failed: unable to start container process: exec: "' + cmd[0] + '": executable file not found in $PATH\n'); return 127; }
    io.out(r.out); if (!c.proc.up) settle(w, c); return r.code;
  };
  function gofmt(o, t) { return t.replace(/\{\{\s*index\s+(\.[\w.]+)\s+"?([\w.\/-]+)"?\s*\}\}/g, function (_, p, i) { var v = get(o, p) || {}; return v[i] === undefined ? '<no value>' : v[i]; }).replace(/\{\{\s*json\s+(\.[\w.]*)\s*\}\}/g, function (_, p) { return JSON.stringify(get(o, p)); }).replace(/\{\{\s*range\s+(\.[\w.]+)\s*\}\}(.*?)\{\{\s*end\s*\}\}/g, function (_, p, b) { var v = get(o, p) || []; return Object.keys(v).map(function (k) { return gofmt(v[k], b); }).join(''); }).replace(/\{\{\s*(\.[\w.]*)\s*\}\}/g, function (_, p) { var v = get(o, p); return v === undefined ? '<no value>' : v !== null && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.join(' ') + ']' : 'map[' + Object.keys(v).map(function (k) { return k + ':' + v[k]; }).join(' ') + ']') : v; }); }
  function get(o, p) { return p.split('.').filter(Boolean).reduce(function (x, k) { return x === undefined || x === null ? undefined : x[k]; }, o); }
  OPS.gofmt = gofmt;
  function insImage(im, w) { return { Id: 'sha256:' + im.id, RepoTags: [], RepoDigests: w && Object.keys(w.docker.registry).filter(function (k) { return w.docker.registry[k].digest === im.digest; }).map(function (k) { return k.replace(/:[^:\/]*$/, '') + '@' + im.digest; }).filter(function (x, i, A) { return A.indexOf(x) === i; }) || [im.digest], Architecture: (im.arch[0] || '').split('/')[1], Os: 'linux', Size: Math.round(im.size * 1e6), Config: { User: im.user, ExposedPorts: im.ports.reduce(function (o, p) { o[p] = {}; return o; }, {}), Env: Object.keys(im.env).map(function (k) { return k + '=' + im.env[k]; }), Cmd: im.cmd, Entrypoint: im.entry.length ? im.entry : null, WorkingDir: im.dir, StopSignal: im.stop, Labels: im.labels || {}, Healthcheck: im.health ? { Test: im.health.test } : undefined }, RootFS: { Type: 'layers', Layers: im.layers.filter(function (l) { return l.size; }).map(function (l) { return 'sha256:' + l.id; }) } }; }
  function hostPid(c) { return 2100 + OPS.hash(c.id) % 700 * 10; }
  function insCont(w, c) { return { Id: c.id, Name: '/' + c.name, Created: w.iso(c.created), Path: c.argv[0], Args: c.argv.slice(1), State: { Status: c.state, Running: c.state === 'running', Pid: c.state === 'running' ? hostPid(c) : 0, OOMKilled: !!c.oom, ExitCode: c.exit || 0, StartedAt: w.iso(c.started || 0), Health: c.hc ? { Status: c.hc.status, FailingStreak: c.hc.fails } : undefined }, Image: 'sha256:' + c.image.id, RestartCount: c.restarts, HostConfig: { Runtime: 'runc', RestartPolicy: { Name: c.restart }, Memory: Math.round((c.mem || 0) * 1048576), ReadonlyRootfs: c.readonly, CapDrop: c.capDrop, CapAdd: c.capAdd, Privileged: c.privileged, SecurityOpt: c.secopt }, Mounts: c.mounts.map(function (m) { return { Type: m.type, Source: m.source, Destination: m.target, RW: !m.ro }; }), Config: { User: c.user, Env: Object.keys(c.env).map(function (k) { return k + '=' + c.env[k]; }), Image: c.ref, Labels: c.labels }, NetworkSettings: { Networks: c.nets.reduce(function (o, n) { o[n] = { IPAddress: c.ips[n] || '', Aliases: [c.name] }; return o; }, {}) } }; }
  D.inspect = function (a, io, w) {
    var f = flags(a, { f: 'format' }), out = f._.map(function (q) { var c = w.docker.containers.filter(function (x) { return x.name === q || x.id.indexOf(q) === 0; })[0]; if (c) return insCont(w, c); var im = findImage(w, q); if (im) return insImage(im, w); if (w.docker.volumes[q]) return D.vol(w, q); if (w.docker.networks[q]) return D.net(w, q); fail('[]\nError: No such object: ' + q); });
    io.out(f.format ? out.map(function (o) { return gofmt(o, f.format) + '\n'; }).join('') : JSON.stringify(out, null, 4) + '\n');
  };
  D.images = function (a, io, w) {
    var f = flags(a, {}, ['a', 'q', 'digests']), d = w.docker, R = Object.keys(d.images).map(function (k) { return [k, d.images[k]]; }).sort(function (x, y) { return y[1].created - x[1].created; }); if (f._[0]) R = R.filter(function (r) { return r[0].indexOf(OPS.ref(f._[0]).full.replace(/:[^:/]*$/, '') + ':') === 0; }); if (f.q) return void io.out(R.map(function (r) { return r[1].id.slice(0, 12) + '\n'; }).join(''));
    io.out(table([f.digests ? ['REPOSITORY', 'TAG', 'DIGEST', 'IMAGE ID', 'CREATED', 'SIZE'] : ['REPOSITORY', 'TAG', 'IMAGE ID', 'CREATED', 'SIZE']].concat(R.map(function (r) { var n = /^<none>/.test(r[0]) ? ['<none>', '<none>'] : OPS.ref(r[0]).short.match(/^(.*):([^:]*)$/).slice(1); return [n[0], n[1]].concat(f.digests ? [r[1].digest] : [], [r[1].id.slice(0, 12), long(w.now - r[1].created) + ' ago', MB(r[1].size)]); }))));
  };
  D.image = function (a, io, w) { var s = a.shift(); if (s === 'ls') return D.images(a, io, w); if (s === 'rm') return D.rmi(a, io, w); if (s === 'inspect') return D.inspect(a, io, w); if (s === 'history') return D.history(a, io, w); if (s === 'build') return D.build(a, io, w); if (s === 'pull') return D.pull(a, io, w); if (s === 'push') return D.push(a, io, w); if (s === 'prune') { var n = 0, d = w.docker, every = /-\w*a|--all/.test(a.join(' ')); Object.keys(d.images).forEach(function (k) { if ((every || /^<none>/.test(k)) && !d.containers.some(function (c) { return c.image === d.images[k]; })) { n += d.images[k].size; delete d.images[k]; } }); io.out('Total reclaimed space: ' + MB(n) + '\n'); return 0; } fail('docker: unknown command: docker image ' + s); };
  D.rmi = function (a, io, w) { var f = flags(a, {}, ['f', 'force']); f._.forEach(function (q) { var im = findImage(w, q), d = w.docker; if (!im) fail('Error response from daemon: No such image: ' + OPS.ref(q).short); var u = d.containers.filter(function (c) { return c.image.id === im.id; })[0]; if (u && !(f.f && !u.proc.up)) fail('Error response from daemon: conflict: unable to remove repository reference "' + q + '" (must force) - container ' + u.id.slice(0, 12) + ' is using its referenced image ' + im.id.slice(0, 12)); Object.keys(d.images).forEach(function (k) { if (d.images[k] === im && (k === OPS.ref(q).full || /^[0-9a-f]+$/.test(q))) { delete d.images[k]; io.out('Untagged: ' + OPS.ref(k).short + '\n'); } }); }); };
  D.history = function (a, io, w) { var f = flags(a, {}, ['no-trunc', 'H']), im = findImage(w, f._[0] || ''); if (!im) fail('Error response from daemon: No such image: ' + f._[0]); io.out(table([['IMAGE', 'CREATED', 'CREATED BY', 'SIZE']].concat(im.layers.slice().reverse().map(function (l, i) { return [i ? '<missing>' : im.id.slice(0, 12), long(w.now - im.created) + ' ago', f['no-trunc'] || l.cmd.length < 58 ? l.cmd : l.cmd.slice(0, 56) + '…', MB(l.size)]; })))); };
  D.tag = function (a, io, w) { var im = findImage(w, a[0] || ''); if (!im) fail('Error response from daemon: No such image: ' + OPS.ref(a[0]).short); if (/[A-Z]/.test(a[1].replace(/:.*$/, ''))) fail('Error parsing reference: "' + a[1] + '" is not a valid repository/tag: invalid reference format: repository name must be lowercase'); w.docker.images[OPS.ref(a[1]).full] = im; };
  D.push = function (a, io, w) { push(w, a.filter(function (x) { return x[0] !== '-'; })[0] || '', io); };
  D.pull = function (a, io, w) { var f = flags(a, {}, ['q']); pull(w, f._[0] || '', io); io.out(OPS.ref(f._[0]).full + '\n'); };
  D.login = function (a, io, w) { var f = flags(a, { u: 'username', p: 'password' }, ['password-stdin']), r = f._[0] || 'docker.io'; if (!f.username || !(f.password || io.in.trim())) fail('Error: Cannot perform an interactive login from a non TTY device\n(Try: echo $TOKEN | docker login ' + r + ' -u learner --password-stdin)'); if (f.password) io.err('WARNING! Using --password via the CLI is insecure. Use --password-stdin.\n'); w.docker.logins[r] = f.username; io.out('Login Succeeded\n'); };
  D.logout = function (a, io, w) { delete w.docker.logins[a[0] || 'docker.io']; io.out('Removing login credentials for ' + (a[0] || 'docker.io') + '\n'); };
  D.vol = function (w, n) { var v = w.docker.volumes[n]; return { CreatedAt: w.iso(v.created), Driver: 'local', Labels: v.labels || null, Mountpoint: '/var/lib/docker/volumes/' + n + '/_data', Name: n, Scope: 'local' }; };
  D.net = function (w, n) { var N = w.docker.networks[n], cs = {}; w.docker.containers.forEach(function (c) { if (c.ips[n] && c.proc && c.proc.up) cs[c.id.slice(0, 12)] = { Name: c.name, IPv4Address: c.ips[n] + '/16' }; }); return { Name: n, Id: N.id, Driver: N.driver, Internal: !!N.internal, IPAM: { Config: [{ Subnet: (N.subnet || '172.17') + '.0.0/16' }] }, Containers: cs }; };
  D.volume = function (a, io, w) {
    var s = a.shift(), d = w.docker, f = flags(a, {}, ['f', 'force', 'a', 'all', 'q']);
    if (s === 'ls') return void io.out(table([['DRIVER', 'VOLUME NAME']].concat(Object.keys(d.volumes).map(function (n) { return ['local', n]; }))));
    if (s === 'create') { var n = f._[0] || OPS.hex('v' + w.id(), 64); d.volumes[n] = d.volumes[n] || { name: n, files: {}, data: { tables: {} }, created: w.now }; return void io.out(n + '\n'); }
    if (s === 'inspect') return void io.out(JSON.stringify(f._.map(function (v) { if (!d.volumes[v]) fail('[]\nError response from daemon: get ' + v + ': no such volume'); return D.vol(w, v); }), null, 4) + '\n');
    if (s === 'rm') return void f._.forEach(function (v) { if (!d.volumes[v]) fail('Error response from daemon: get ' + v + ': no such volume'); var c = d.containers.filter(function (x) { return x.mounts.some(function (m) { return m.source === v; }); })[0]; if (c) fail('Error response from daemon: remove ' + v + ': volume is in use - [' + c.id + ']'); delete d.volumes[v]; io.out(v + '\n'); });
    if (s === 'prune') { Object.keys(d.volumes).forEach(function (v) { if ((d.volumes[v].anon || f.a || f.all) && !d.containers.some(function (c) { return c.mounts.some(function (m) { return m.source === v; }); })) { delete d.volumes[v]; io.out('Deleted Volumes:\n' + v + '\n'); } }); return void io.out('Total reclaimed space: 0B\n'); } fail("docker: unknown command: docker volume " + s);
  };
  D.network = function (a, io, w) {
    var s = a.shift(), d = w.docker, f = flags(a, { d: 'driver' }, ['internal', 'f']), n = f._[0];
    if (s === 'ls') return void io.out(table([['NETWORK ID', 'NAME', 'DRIVER', 'SCOPE']].concat(Object.keys(d.networks).map(function (k) { return [d.networks[k].id, k, d.networks[k].driver, 'local']; }))));
    if (s === 'create') { if (!n) fail("docker: 'docker network create' requires 1 argument"); if (d.networks[n]) fail('Error response from daemon: network with name ' + n + ' already exists'); d.networks[n] = { name: n, driver: 'bridge', id: OPS.hex('n' + w.id(), 12), internal: !!f.internal }; return void io.out(OPS.hex('n' + n, 64) + '\n'); }
    if (s === 'inspect') { if (d.networks[n] && !d.networks[n].subnet) d.networks[n].subnet = '172.' + d.nets++; if (!d.networks[n]) fail('[]\nError response from daemon: network ' + n + ' not found'); return void io.out(JSON.stringify([D.net(w, n)], null, 4) + '\n'); }
    if (s === 'rm') return void f._.forEach(function (k) { if (!d.networks[k]) fail('Error response from daemon: network ' + k + ' not found'); if (d.containers.some(function (c) { return c.nets.indexOf(k) >= 0 && c.proc && c.proc.up; })) fail('Error response from daemon: error while removing network: network ' + k + ' has active endpoints'); delete d.networks[k]; io.out(k + '\n'); });
    if (s === 'connect' || s === 'disconnect') { var c = find(w, f._[1]), N = d.networks[n]; if (!N) fail('Error response from daemon: network ' + n + ' not found'); if (s === 'connect') { if (c.nets.indexOf(n) < 0) c.nets.push(n); if (!N.subnet) N.subnet = '172.' + d.nets++; N.n = (N.n || 1) + 1; c.ips[n] = N.subnet + '.0.' + N.n; c.alias[n] = list(f.alias); } else { c.nets = c.nets.filter(function (x) { return x !== n; }); delete c.ips[n]; } return 0; }
    if (s === 'prune') { Object.keys(d.networks).forEach(function (k) { if (!/^(bridge|host|none)$/.test(k) && !d.containers.some(function (c) { return c.nets.indexOf(k) >= 0; })) { delete d.networks[k]; io.out('Deleted Networks:\n' + k + '\n'); } }); return 0; } fail('docker: unknown command: docker network ' + s);
  };
  D.stats = function (a, io, w) { var R = OPS.psRows(w).map(function (r) { var c = r.c, m = c.proc.mem || 1; return [r.id, r.name, (c.proc.cpu / 10).toFixed(2) + '%', m.toFixed(1) + 'MiB / ' + (c.mem ? c.mem + 'MiB' : '7.65GiB'), ((m / (c.mem || 7833)) * 100).toFixed(2) + '%']; }); io.out(table([['CONTAINER ID', 'NAME', 'CPU %', 'MEM USAGE / LIMIT', 'MEM %']].concat(R))); };
  D.port = function (a, io, w) { io.out(find(w, a[0] || '').ports.map(function (p) { return p.to + '/tcp -> ' + (p.ip || '0.0.0.0') + ':' + p.host + '\n'; }).join('')); };
  D.top = function (a, io, w) { var c = find(w, a[0] || ''); io.out(table([['UID', 'PID', 'PPID', 'CMD'], [c.user || 'root', String(hostPid(c)), String(hostPid(c) - 21), c.argv.join(' ')]])); };
  D.cp = function (a, io, w) { var x = a[0], y = a[1], m = /^([\w.-]+):(.*)$/.exec(x), n = /^([\w.-]+):(.*)$/.exec(y); if (m) { var c = find(w, m[1]), t = look(w, c)()[m[2]]; if (t === undefined) fail('Error response from daemon: Could not find the file ' + m[2] + ' in container ' + m[1]); w.write(w.isDir(y) ? y + '/' + m[2].split('/').pop() : y, t); } else { var t2 = w.read(x); if (t2 === null) fail('lstat ' + x + ': no such file or directory'); find(w, n[1]).files[/\/$/.test(n[2]) ? n[2] + x.split('/').pop() : n[2]] = t2; } io.err('Successfully copied ' + 2.05 + 'kB\n'); };
  D.update = function (a, io, w) {
    var f = flags(a, { m: 'memory' }, []); if (!f._.length) fail("docker: 'docker update' requires at least 1 argument");
    f._.forEach(function (n) { var c = find(w, n); if (f.restart) c.restart = f.restart; if (f.memory) { c.mem = OPS.memMB(f.memory); if (c.spec) c.spec.mem = c.mem; } if (f.cpus) c.cpus = f.cpus; io.out(c.name + '\n'); });
  };
  D.diff = function (a, io, w) { var c = find(w, a[0] || ''); Object.keys(c.files).sort().forEach(function (p) { if (c.image.files[p] !== c.files[p]) io.out((c.image.files[p] === undefined ? 'A ' : 'C ') + p + '\n'); }); };
  D.rename = function (a, io, w) { find(w, a[0]).name = a[1]; };
  D.wait = function (a, io, w) { var c = find(w, a[0]); for (var i = 0; i < 300 && c.proc.up; i++) w.tick(1); io.out(c.proc.code + '\n'); };
  D['--version'] = D['-v'] = function (a, io) { io.out('Docker version 29.4.1, build 7f8a1c2\n'); };
  D.version = function (a, io) { io.out('Client: Docker Engine - Community\n Version:    29.4.1\n API version: 1.54\n Context:    default\n\nServer: Docker Engine - Community\n Engine:\n  Version:   29.4.1\n containerd:\n  Version:   v2.2.1\n runc:\n  Version:   1.4.0\n docker-init:\n  Version:   0.19.0\n'); };
  // the processes of the machine that runs Docker
  OPS.commands.ps = function (a, io, w) {
    var rows = [['PID', 'PPID', 'USER', 'COMMAND'], ['1', '0', 'root', '/sbin/init']];
    if (w.docker) { rows.push(['812', '1', 'root', '/usr/bin/containerd'], ['934', '1', 'root', '/usr/bin/dockerd -H fd://']);
      w.docker.containers.forEach(function (c) { if (c.state !== 'running') return; var p = hostPid(c); rows.push([String(p - 21), '1', 'root', '/usr/bin/containerd-shim-runc-v2 -namespace moby -id ' + c.id.slice(0, 12)], [String(p), String(p - 21), c.user || 'root', c.argv.join(' ')]); }); }
    rows.push(['1702', '1', 'learner', '-bash']); io.out(table(rows));
  };
  D.info = function (a, io, w) { io.out('Client: Docker Engine\n\nServer:\n Containers: ' + w.docker.containers.length + '\n Images: ' + Object.keys(w.docker.images).length + '\n Server Version: 29.4.1\n Storage Driver: overlayfs\n Cgroup Version: 2\n Runtimes: runc io.containerd.runc.v2\n Default Runtime: runc\n Architecture: ' + ((w.opts.arch || 'linux/arm64').split('/')[1] === 'arm64' ? 'aarch64' : 'x86_64') + '\n'); };
  D.container = function (a, io, w) { var s = a.shift(); if (s === 'ls') s = 'ps'; if (s === 'prune') { var n = 0; w.docker.containers.slice().forEach(function (c) { if (!c.proc || !c.proc.up && c.state !== 'restarting') { remove(w, c); n++; io.out(c.id + '\n'); } }); return 0; } if (!D[s]) fail('docker: unknown command: docker container ' + s); return D[s](a, io, w); };
  D.system = function (a, io, w) { var d = w.docker; if (a[0] === 'df') { var im = Object.keys(d.images), sz = 0, seen = {}, use = {}; im.forEach(function (k) { d.images[k].layers.forEach(function (l) { if (!seen[l.id]) { seen[l.id] = 1; sz += l.size; } }); }); d.containers.forEach(function (c) { use[c.image.id] = 1; }); return void io.out(table([['TYPE', 'TOTAL', 'ACTIVE', 'SIZE'], ['Images', im.length, Object.keys(use).length, MB(sz)], ['Containers', d.containers.length, OPS.psRows(w).length, '12kB'], ['Local Volumes', Object.keys(d.volumes).length, Object.keys(d.volumes).length, MB(Object.keys(d.volumes).length * 48)], ['Build Cache', Object.keys(d.cache).length, 0, MB(Object.keys(d.cache).reduce(function (s, k) { return s + (d.cache[k].add || 0); }, 0))]])); } if (a[0] === 'prune') { D.container(['prune'], { out: function () { } }, w); D.image(['prune'].concat(a.slice(1)), io, w); d.cache = {}; if (/--volumes/.test(a.join(' '))) Object.keys(d.volumes).forEach(function (v) { if (!d.containers.some(function (c) { return c.mounts.some(function (m) { return m.source === v; }); })) delete d.volumes[v]; }); return 0; } fail('docker: unknown command: docker system ' + a[0]); };
  D.builder = function (a, io, w) { if (a[0] === 'prune') { w.docker.cache = {}; io.out('Total: 0B\n'); } };
  D.compose = function (a, io, w) { return OPS.compose(a, io, w); };
  D.scout = function (a, io, w) { var im = findImage(w, a[a.length - 1]); if (!im) fail('image not found'); io.out('  Target   │  ' + a[a.length - 1] + '\n  Base     │  ' + (im.base || im.os) + '\n  Vulnerabilities  │  ' + ['C', 'H', 'M', 'L'].map(function (l, i) { return im.vulns[i] + l; }).join('  ') + '\n'); };
  OPS.command(['docker', 'podman'], function (a, io, w) {
    a = a.slice(); var c = a.shift();
    if (!c || c === '--help' || c === 'help') return void io.out('Usage:  docker [OPTIONS] COMMAND\n\nThis console knows: ' + Object.keys(D).filter(function (k) { return !/^(vol|net|-)/.test(k) || /^(volume|network)$/.test(k); }).join(', ') + '\n');
    if (!D[c] || /^(vol|net)$/.test(c)) fail("docker: unknown command: docker " + c + "\n\nRun 'docker --help' for more information");
    return D[c](a, io, w);
  });
  OPS.D = D;
  OPS.findImage = findImage;
})();
