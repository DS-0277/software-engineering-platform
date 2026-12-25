/*
 * compose.js: docker compose for the pretend Docker engine: services, build, networks, volumes, health checks,
 * depends_on conditions, profiles, .env files, secrets, watch, up / down / ps / logs / exec / config.
 */
(function () {
  'use strict';
  var OPS = window.OPS, flags = OPS.flags, list = OPS.list, fail = OPS.fail;
  var TOP = ['services', 'networks', 'volumes', 'configs', 'secrets', 'name', 'version', 'include'];
  var KEYS = 'image build command entrypoint environment env_file ports expose volumes networks depends_on healthcheck restart deploy develop profiles container_name user working_dir read_only tmpfs cap_drop cap_add security_opt secrets configs labels init stop_grace_period stop_signal mem_limit cpus extra_hosts hostname logging platform pull_policy tty stdin_open privileged scale network_mode ulimits pids_limit extends'.split(' ');
  function near(k, all) { var best = null, d = 4; all.forEach(function (x) { var n = lev(k, x); if (n < d) { d = n; best = x; } }); return best; }
  function lev(a, b) { var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var l = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, l + (a[i - 1] === b[j - 1] ? 0 : 1)); l = t; } } return p[b.length]; }
  OPS.near = near;
  function secs(s) { if (s === undefined) return undefined; var m, n = 0, re = /([\d.]+)(ms|s|m|h)/g; while ((m = re.exec(String(s)))) n += m[1] * { ms: 0.001, s: 1, m: 60, h: 3600 }[m[2]]; return n; }
  OPS.secs = secs;

  function read(w, f) {
    var files = list(f.file); if (!files.length) { var one = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'].filter(function (x) { return w.read(x) !== null; })[0]; if (!one) fail('no configuration file provided: not found', 14); files = [one]; if (w.read('compose.override.yaml') !== null) files.push('compose.override.yaml'); }
    var env = {}, envFiles = list(f['env-file']); if (!envFiles.length && w.read('.env') !== null) envFiles = ['.env'];
    envFiles.forEach(function (p) { var t = w.read(p); if (t === null) fail("couldn't find env file: " + w.path(p), 14); Object.assign(env, dotenv(t)); }); Object.assign(env, w.env);
    var c = { services: {}, networks: {}, volumes: {}, secrets: {}, warnings: [] };
    files.forEach(function (p) {
      var t = w.read(p), y; if (t === null) fail('open ' + w.path(p) + ': no such file or directory', 14);
      try { y = window.jsyaml.load(t); } catch (e) { fail('yaml: line ' + (e.mark ? e.mark.line + 1 : '?') + ': ' + e.reason, 15); }
      Object.keys(y || {}).forEach(function (k) { if (TOP.indexOf(k) < 0 && !/^x-/.test(k)) fail('validating ' + w.path(p) + ": additional properties '" + k + "' not allowed" + (near(k, TOP) ? '\n(Did you mean ' + near(k, TOP) + '?)' : ''), 15); });
      y = subst(y || {}, env, c.warnings); if (y.version) c.warnings.push('the attribute `version` is obsolete, it will be ignored, please remove it to avoid potential confusion'); if (y.name) c.name = y.name;
      ['networks', 'volumes', 'secrets', 'configs'].forEach(function (k) { Object.assign(c[k] = c[k] || {}, y[k]); });
      Object.keys(y.services || {}).forEach(function (n) {
        var s = y.services[n] || {}; Object.keys(s).forEach(function (k) { if (KEYS.indexOf(k) < 0 && !/^x-/.test(k)) fail('validating ' + w.path(p) + ': services.' + n + " additional properties '" + k + "' not allowed" + (near(k, KEYS) ? '\n(Did you mean ' + near(k, KEYS) + '?)' : ''), 15); });
        c.services[n] = merge(c.services[n], s);
      });
    });
    c.name = f['project-name'] || c.name || w.cwd.split('/').pop().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'cafe';
    Object.keys(c.services).forEach(function (n) {
      var s = c.services[n]; if (!s.image && !s.build) fail('service "' + n + '" has neither an image nor a build context specified: invalid compose project', 15);
      if (s.depends_on && Array.isArray(s.depends_on)) s.depends_on = s.depends_on.reduce(function (o, d) { o[d] = { condition: 'service_started' }; return o; }, {});
      Object.keys(s.depends_on || {}).forEach(function (d) { if (!c.services[d]) fail('service "' + n + '" depends on undefined service "' + d + '": invalid compose project', 15); });
      nets(s).forEach(function (k) { if (k !== 'default' && c.networks[k] === undefined) fail('service "' + n + '" refers to undefined network ' + k + ': invalid compose project', 15); });
      list(s.volumes).forEach(function (v) { var m = vol(w, v); if (m.type === 'volume' && m.source && c.volumes[m.source] === undefined) fail('service "' + n + '" refers to undefined volume ' + m.source + ': invalid compose project', 15); });
      list(s.secrets).forEach(function (v) { var k = v.source || v; if (c.secrets[k] === undefined) fail('service "' + n + '" refers to undefined secret ' + k + ': invalid compose project', 15); });
    });
    return c;
  }
  function dotenv(t) { var o = {}; t.split('\n').forEach(function (l) { var i = l.indexOf('='); if (i > 0 && l.trim()[0] !== '#') o[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^(['"])(.*)\1$/, '$2'); }); return o; }
  function subst(v, env, warn) {
    if (typeof v === 'string') return v.replace(/\$\$/g, '\u0001').replace(/\$\{(\w+)(?:(:?[-?])([^}]*))?\}|\$(\w+)/g, function (_, a, op, d, b) { var k = a || b, x = env[k]; if (x !== undefined && x !== '') return x; if (op && op.indexOf('-') >= 0) return d; if (op) fail('error while interpolating: required variable ' + k + ' is missing a value: ' + d, 15); var m = 'The "' + k + '" variable is not set. Defaulting to a blank string.'; if (warn.indexOf(m) < 0) warn.push(m); return ''; }).replace(/\u0001/g, '$');
    if (Array.isArray(v)) return v.map(function (x) { return subst(x, env, warn); });
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { o[k] = subst(v[k], env, warn); }); return o; } return v;
  }
  function envOf(e) { if (Array.isArray(e)) return e.reduce(function (o, l) { var i = l.indexOf('='); o[i < 0 ? l : l.slice(0, i)] = i < 0 ? '' : l.slice(i + 1); return o; }, {}); return Object.assign({}, e); }
  function merge(a, b) { if (!a) return b; var o = Object.assign({}, a); Object.keys(b).forEach(function (k) { if (k === 'environment') o[k] = Object.assign(envOf(a[k]), envOf(b[k])); else if (k === 'ports' || k === 'volumes') o[k] = (a[k] || []).concat(b[k]); else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') o[k] = merge(a[k], b[k]); else o[k] = b[k]; }); return o; }
  function nets(s) { return !s.networks ? ['default'] : Array.isArray(s.networks) ? s.networks : Object.keys(s.networks); }
  function vol(w, v) { if (typeof v === 'object') return { type: v.type || 'volume', source: v.type === 'bind' ? w.path(v.source) : v.source, target: v.target, ro: v.read_only }; return OPS.mountSpec(String(v), w); }
  function argv(v) { return v === undefined ? undefined : Array.isArray(v) ? v.map(String) : (String(v).match(/"[^"]*"|'[^']*'|\S+/g) || []).map(function (x) { return x.replace(/^(["'])(.*)\1$/, '$2'); }); }
  function order(c, names) { var out = [], busy = {}; function go(n) { if (out.indexOf(n) >= 0) return; if (busy[n]) fail('dependency cycle detected: ' + Object.keys(busy).join(' -> ') + ' -> ' + n, 15); busy[n] = 1; Object.keys(c.services[n].depends_on || {}).forEach(go); delete busy[n]; out.push(n); } names.forEach(go); return out; }
  function mine(w, c, svc) { return w.docker.containers.filter(function (x) { return x.labels['com.docker.compose.project'] === c.name && (!svc || x.labels['com.docker.compose.service'] === svc); }); }

  OPS.compose = function (a, io, w) {
    var pre = [], i = 0; while (a[i] && a[i][0] === '-') { pre.push(a[i]); if (!/=/.test(a[i])) pre.push(a[++i]); i++; }
    var g = flags(pre, { f: 'file', p: 'project-name' }, []), cmd = a[i], rest = a.slice(i + 1), d = w.docker;
    if (!cmd) return void io.out('Usage:  docker compose [OPTIONS] COMMAND\n\nCommands: up, down, ps, logs, exec, run, build, pull, config, stop, start, restart, rm, watch, top\n');
    if (cmd === 'version') return void io.out('Docker Compose version v5.1.0\n');
    var c = read(w, g), prof = list(g.profile).concat((w.env.COMPOSE_PROFILES || '').split(',')); c.warnings.forEach(function (m) { io.err('WARN[0000] ' + m + '\n'); });
    function active(names) { return names.length ? names : Object.keys(c.services).filter(function (n) { var p = c.services[n].profiles; return !p || p.some(function (x) { return prof.indexOf(x) >= 0; }); }); }
    function chk(n) { if (!c.services[n]) fail('no such service: ' + n); return n; }
    var B = ['d', 'detach', 'build', 'v', 'volumes', 'wait', 'force-recreate', 'no-build', 'no-deps', 'a', 'all', 'q', 'quiet', 'services', 'f', 'follow', 'rm', 'T', 'remove-orphans', 'no-cache', 'images', 't', 'i', 's', 'up', 'environment'];
    function build(n, noCache) { var s = c.services[n], b = typeof s.build === 'string' ? { context: s.build } : s.build, args = b.args ? envOf(b.args) : {}; OPS.build(w, { ctx: b.context || '.', file: (b.context || '.').replace(/\/?$/, '/') + (b.dockerfile || 'Dockerfile'), tags: [s.image || c.name + '-' + n], target: b.target, args: args, platforms: [], secrets: [], labels: [], noCache: noCache, quiet: true }, function () { }); io.err(' ✔ ' + n + '  Built\n'); }
    function spec(n) {
      var s = c.services[n], env = {}, pj = c.name; list(s.env_file).forEach(function (p) { var q = p.path || p, t = w.read(q); if (t === null) { if (p.required === false) return; fail('env file ' + w.path(q) + ' not found: stat ' + w.path(q) + ': no such file or directory', 14); } Object.assign(env, dotenv(t)); }); Object.assign(env, envOf(s.environment)); Object.keys(env).forEach(function (k) { env[k] = String(env[k] === null ? w.env[k] || '' : env[k]); });
      var NN = nets(s), al = {}; NN.forEach(function (k) { al[pj + '_' + k] = [n].concat(((s.networks || {})[k] || {}).aliases || []); });
      var h = s.healthcheck, hc; if (h) { if (h.disable) hc = null; else { var t = h.test; hc = { test: typeof t === 'string' ? ['CMD-SHELL', t] : t, interval: secs(h.interval) || 30, retries: h.retries || 3, start: secs(h.start_period) || 0 }; } }
      var lim = ((s.deploy || {}).resources || {}).limits || {}, img = s.image || pj + '-' + n;
      var o = { name: s.container_name || pj + '-' + n + '-1', image: img, args: argv(s.command), entry: argv(s.entrypoint), env: env, ports: list(s.ports).map(function (p) { return typeof p === 'object' ? { host: +p.published || 0, to: p.target } : OPS.portSpec(p); }), mounts: list(s.volumes).map(function (v) { var m = vol(w, v); if (m.type === 'volume' && m.source) m.source = (c.volumes[m.source] || {}).external ? m.source : pj + '_' + m.source; return m; }), nets: s.network_mode ? [s.network_mode] : NN.map(function (k) { return pj + '_' + k; }), alias: al, user: s.user === undefined ? undefined : String(s.user), workdir: s.working_dir, restart: s.restart, mem: lim.memory ? OPS.memMB(lim.memory) : s.mem_limit ? OPS.memMB(s.mem_limit) : 0, readonly: s.read_only, tmpfs: list(s.tmpfs), capDrop: list(s.cap_drop), capAdd: list(s.cap_add), secopt: list(s.security_opt), init: s.init, privileged: s.privileged, health: hc, stop: s.stop_signal, grace: secs(s.stop_grace_period), labels: { 'com.docker.compose.project': pj, 'com.docker.compose.service': n } };
      list(s.secrets).forEach(function (v) { var k = v.source || v, S = c.secrets[k]; if (S.file) { o.mounts.push({ type: 'bind', source: w.path(S.file), target: '/run/secrets/' + (v.target || k), ro: true }); } });
      Object.keys(env).forEach(function (k) { if (/_FILE$/.test(k) && /^\/run\/secrets\//.test(env[k])) { var S = c.secrets[env[k].slice(13)]; if (S && S.file && w.read(S.file) !== null) env[k.slice(0, -5)] = w.read(S.file).trim(); } });
      return o;
    }
    function up(names, f) {
      var made = 0;
      Object.keys(c.networks).concat('default').forEach(function (k) { if (k === 'default' && !names.some(function (n) { return nets(c.services[n]).indexOf('default') >= 0 && !c.services[n].network_mode; })) return; var x = c.networks[k] || {}, nm = x.external ? k : c.name + '_' + k; if (!d.networks[nm]) { if (x.external) fail('network ' + k + ' declared as external, but could not be found'); d.networks[nm] = { name: nm, driver: 'bridge', id: OPS.hex('n' + w.id(), 12), internal: x.internal }; io.err(' ✔ Network ' + nm + '  Created\n'); } });
      Object.keys(c.volumes).forEach(function (k) { var nm = (c.volumes[k] || {}).external ? k : c.name + '_' + k; if (!d.volumes[nm]) { if ((c.volumes[k] || {}).external) fail('external volume "' + k + '" not found'); d.volumes[nm] = { name: nm, files: {}, data: { tables: {} }, created: w.now, labels: { 'com.docker.compose.project': c.name } }; io.err(' ✔ Volume ' + nm + '  Created\n'); } });
      names.forEach(function (n) {
        var s = c.services[n]; if (s.build && (f.build || !OPS.findImage(w, s.image || c.name + '-' + n))) build(n);
        Object.keys(s.depends_on || {}).forEach(function (dn) {
          var cond = s.depends_on[dn].condition, x = mine(w, c, dn)[0]; if (!x || f['no-deps']) return;
          if (cond === 'service_healthy') { if (!x.health) fail('dependency failed to start: container ' + x.name + ' has no healthcheck configured'); for (var t = 0; t < 180 && x.hc && x.hc.status === 'starting' && x.proc.up; t++) w.tick(1); if (!x.hc || x.hc.status !== 'healthy' || !x.proc.up) { io.err(' ✘ Container ' + x.name + '  Error\n'); fail('dependency failed to start: container ' + x.name + (x.proc.up ? ' is unhealthy' : ' exited (' + x.exit + ')')); } io.err(' ✔ Container ' + x.name + '  Healthy\n'); }
          if (cond === 'service_completed_successfully') { for (t = 0; t < 180 && x.proc.up; t++) w.tick(1); if (x.exit) fail('service "' + dn + '" didn\'t complete successfully: exit ' + x.exit); io.err(' ✔ Container ' + x.name + '  Exited\n'); }
        });
        var sp = spec(n), js = JSON.stringify(sp), idOf = function () { return (OPS.findImage(w, sp.image) || {}).id || ''; }, key = js + idOf(), old = mine(w, c, n)[0];
        if (old && old.key === key && !f['force-recreate']) { if (!old.proc || !old.proc.up) { OPS.dockerStart(w, old, null); io.err(' ✔ Container ' + old.name + '  Started\n'); } else io.err(' ✔ Container ' + old.name + '  Running\n'); return; }
        if (old) { OPS.dockerStop(w, old); OPS.dockerRemove(w, old); }
        var x = OPS.dockerCreate(w, sp, { out: function () { }, err: function () { } }); x.key = js + idOf(); x.svc = n; OPS.dockerStart(w, x, null); made++; io.err(' ✔ Container ' + x.name + '  ' + (old ? 'Recreated' : 'Started') + '\n'); w.tick(1);
      });
      if (f['remove-orphans']) mine(w, c).forEach(function (x) { if (!c.services[x.labels['com.docker.compose.service']]) { OPS.dockerStop(w, x); OPS.dockerRemove(w, x); } });
      if (f.wait) for (var t = 0; t < 180 && names.some(function (n) { var x = mine(w, c, n)[0]; return x.hc && x.hc.status === 'starting'; }); t++) w.tick(1);
    }
    var f = flags(rest, { f: 'f', n: 'tail', e: 'env' }, B), names = f._;
    if (cmd === 'config') { if (f.services) return void io.out(Object.keys(c.services).join('\n') + '\n'); if (f.q || f.quiet) return 0; var o = { name: c.name, services: c.services }; if (Object.keys(c.networks).length) o.networks = c.networks; if (Object.keys(c.volumes).length) o.volumes = c.volumes; return void io.out(OPS.yaml(o)); }
    if (cmd === 'build') { active(names.map(chk)).forEach(function (n) { if (c.services[n].build) build(n, f['no-cache']); }); return 0; }
    if (cmd === 'up' || cmd === 'create') { up(order(c, active(names.map(chk))), f); if (!f.d && !f.detach && !f.wait) { w.tick(6); mine(w, c).forEach(function (x) { x.logs.slice(-4).forEach(function (l) { io.out((x.labels['com.docker.compose.service'] + '-1      ').slice(0, 12) + '| ' + l.s + '\n'); }); }); io.err('(The services keep running in the background here. Add -d to get your prompt back in real life.)\n'); } return 0; }
    if (cmd === 'down') { mine(w, c).reverse().forEach(function (x) { OPS.dockerStop(w, x); OPS.dockerRemove(w, x); io.err(' ✔ Container ' + x.name + '  Removed\n'); }); Object.keys(d.networks).forEach(function (n) { if (n.indexOf(c.name + '_') === 0) { delete d.networks[n]; io.err(' ✔ Network ' + n + '  Removed\n'); } }); if (f.v || f.volumes) Object.keys(d.volumes).forEach(function (n) { if (n.indexOf(c.name + '_') === 0) { delete d.volumes[n]; io.err(' ✔ Volume ' + n + '  Removed\n'); } }); return 0; }
    if (cmd === 'ps') { var R = OPS.psRows(w, f.a || f.all).filter(function (r) { return r.c.labels['com.docker.compose.project'] === c.name; }); if (f.q) return void io.out(R.map(function (r) { return r.id + '\n'; }).join('')); return void io.out(OPS.table([['NAME', 'IMAGE', 'SERVICE', 'CREATED', 'STATUS', 'PORTS']].concat(R.reverse().map(function (r) { return [r.name, r.image, r.c.labels['com.docker.compose.service'], r.created, r.status, r.ports]; })))); }
    if (cmd === 'logs') { (names.length ? names.map(chk) : Object.keys(c.services)).forEach(function (n) { mine(w, c, n).forEach(function (x) { var L = x.logs || []; if (f.tail) L = L.slice(-f.tail); L.forEach(function (l) { io.out((n + '-1            ').slice(0, 10) + '| ' + l.s + '\n'); }); }); }); return 0; }
    if (cmd === 'exec' || cmd === 'run') {
      var k = 0, opt = []; while (rest[k] && rest[k][0] === '-') { opt.push(rest[k]); if (/^-(e|u|w|-env|-user)$/.test(rest[k])) opt.push(rest[++k]); k++; } var n = chk(rest[k]), args = rest.slice(k + 1);
      if (cmd === 'exec') { var x = mine(w, c, n)[0]; if (!x || !x.proc.up) fail('service "' + n + '" is not running'); return OPS.D.exec(opt.filter(function (z) { return z !== '-T'; }).concat(x.name, args), io, w); }
      up(order(c, [n]).slice(0, -1), {}); var sp = spec(n); if (c.services[n].build && !OPS.findImage(w, sp.image)) build(n); sp.name = c.name + '-' + n + '-run-' + OPS.hex(w.id(), 12); sp.ports = []; if (args.length) sp.args = args; sp.rm = opt.indexOf('--rm') >= 0; var y = OPS.dockerCreate(w, sp, { out: function () { }, err: function () { } }); OPS.dockerStart(w, y, io); for (var z = 0; z < 60 && y.proc.up; z++) w.tick(1); io.out(y.proc.logs.map(function (l) { return l.s + '\n'; }).join('')); return y.proc.code || 0;
    }
    if (cmd === 'stop' || cmd === 'start' || cmd === 'restart' || cmd === 'rm' || cmd === 'kill') { active(names.map(chk)).forEach(function (n) { mine(w, c, n).forEach(function (x) { if (cmd === 'stop' || cmd === 'restart') OPS.dockerStop(w, x); if (cmd === 'kill') x.proc.signal('SIGKILL'); if (cmd === 'start' || cmd === 'restart') OPS.dockerStart(w, x, io); if (cmd === 'rm') OPS.dockerRemove(w, x); io.err(' ✔ Container ' + x.name + '  ' + { stop: 'Stopped', start: 'Started', restart: 'Started', rm: 'Removed', kill: 'Killed' }[cmd] + '\n'); }); }); return 0; }
    if (cmd === 'pull') { active(names).forEach(function (n) { if (c.services[n].image) { OPS.D.pull([c.services[n].image], { out: function () { } }, w); io.err(' ✔ ' + n + ' Pulled\n'); } }); return 0; }
    if (cmd === 'watch') { var any = active(names).filter(function (n) { return (c.services[n].develop || {}).watch; }); if (!any.length) fail('none of the selected services is configured for watch, consider setting a \'develop\' section'); up(order(c, active(names)), {}); w.watching = { name: c.name, stamp: w.fileStamp, files: Object.assign({}, w.files), rules: any.map(function (n) { return { svc: n, rules: c.services[n].develop.watch }; }), log: [] }; w.watching.spec = c; io.out('Watch enabled\n(Change a file in the editor and look at the log: docker compose logs)\n'); return 0; }
    if (cmd === 'top') { mine(w, c).forEach(function (x) { io.out(x.name + '\n1  ' + x.argv.join(' ') + '\n\n'); }); return 0; }
    fail('unknown docker command: "compose ' + cmd + '"');
  };
  // compose watch: when a file changed, sync it or rebuild
  OPS.onTick(function (w) {
    var W = w.watching; if (!W || W.stamp === w.fileStamp) return; W.stamp = w.fileStamp;
    Object.keys(w.files).forEach(function (p) {
      if (w.files[p] === W.files[p]) return; W.files[p] = w.files[p];
      W.rules.forEach(function (r) { r.rules.forEach(function (u) {
        var base = w.path(u.path); if (p !== base && p.indexOf(base + '/') !== 0) return; if (list(u.ignore).some(function (g) { return p.indexOf(base + '/' + g.replace(/\/$/, '')) === 0; })) return;
        w.docker.containers.forEach(function (x) { if (x.svc !== r.svc || !x.proc) return; W.log.push({ action: u.action, file: w.rel(p), svc: r.svc });
          if (u.action === 'rebuild') { var out = { out: function () { }, err: function () { } }; try { OPS.compose(['up', '-d', '--build', r.svc], out, w); } catch (e) { if (!e.ops) throw e; } }
          else { x.files[(u.target.replace(/\/$/, '') + (p === base ? '' : p.slice(base.length)))] = w.files[p]; x.logs.push({ t: w.now, s: '⦿ Syncing service "' + r.svc + '" after 1 change was detected' }); if (u.action === 'sync+restart' || x.proc.watching) { OPS.dockerStop(w, x); OPS.dockerStart(w, x); } } });
      }); });
    });
  });
})();
