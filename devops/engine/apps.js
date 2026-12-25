/*
 * apps.js: what runs inside the containers. Docker (docker.js) and Kubernetes (kube.js) share it.
 *
 *   OPS.src.*       the source files of Harbour Café (website, API, worker), as the learner sees them
 *   OPS.CATALOG     images that can be pulled: OPS.image({ ref, size, cmd, ... })
 *   OPS.start(w, spec) → proc    starts a program: { argv, env, read(path), dir, user, image, name, connect(host, port), mem, readonly, data }
 *     proc: { up, code, logs: [{ t, s }], port, bind, mem, cpu, http(req), signal(sig), tick() }
 *
 * The API and the worker are not run line by line: the simulation reads their source for the few things that
 * matter here (which port, which settings are required, do they listen for SIGTERM) and acts on them.
 */
(function () {
  'use strict';
  var OPS = window.OPS;
  var src = OPS.src = {};
  src.api = `const express = require('express');
const { connect } = require('./db');

const port = process.env.PORT || 3000;
const version = process.env.APP_VERSION || 'dev';
const db = connect(required('DATABASE_URL'));
const app = express();
app.use(express.json());

app.get('/healthz', (req, res) => res.send('ok'));
app.get('/readyz', async (req, res) => {
  const ok = await db.ping();
  res.status(ok ? 200 : 503).send(ok ? 'ready' : 'database not reachable');
});
app.get('/version', (req, res) => res.json({ version }));
app.get('/menu', async (req, res) => res.json(await db.menu()));
app.get('/orders', async (req, res) => res.json(await db.orders()));
app.post('/orders', async (req, res) => res.status(201).json(await db.addOrder(req.body)));

const server = app.listen(port, () => console.log('api listening on port ' + port));

// finish open requests before leaving
process.on('SIGTERM', () => {
  console.log('SIGTERM: finishing open requests');
  server.close(() => process.exit(0));
});

function required(name) {
  if (!process.env[name]) { console.error('missing setting: ' + name); process.exit(1); }
  return process.env[name];
}
`;
  src.db = `const { Pool } = require('pg');
exports.connect = (url) => {
  const pool = new Pool({ connectionString: url });
  const rows = (sql, args) => pool.query(sql, args).then((r) => r.rows);
  return {
    ping: () => rows('select 1').then(() => true, () => false),
    menu: () => rows('select name, price from menu'),
    orders: () => rows('select * from orders'),
    addOrder: (o) => rows('insert into orders(item) values($1) returning *', [o.item]).then((r) => r[0]),
  };
};
`;
  src.worker = `const { connect } = require('./db');
const db = connect(required('DATABASE_URL'));
let stop = false;
process.on('SIGTERM', () => { console.log('SIGTERM: finishing this order'); stop = true; });

(async () => {
  console.log('worker started');
  while (!stop) await brewNextOrder(db);
  process.exit(0);
})();
`;
  src.pkg = `{
  "name": "harbour-cafe-api",
  "version": "1.4.0",
  "private": true,
  "scripts": {
    "start": "node server.js",
    "test": "node --test",
    "lint": "eslint ."
  },
  "dependencies": {
    "express": "5.2.1",
    "pg": "8.18.0"
  },
  "devDependencies": {
    "eslint": "10.1.0"
  }
}
`;
  src.lock = '{\n  "name": "harbour-cafe-api",\n  "lockfileVersion": 3,\n  "packages": { "...": "one entry per package, with its exact version and checksum" }\n}\n';
  src.test = `const test = require('node:test');
const assert = require('node:assert');
const { total } = require('./price');

test('adds the prices of an order', () => {
  assert.equal(total([{ price: 3 }, { price: 4 }]), 7);
});
`;
  src.price = `exports.total = (items) => items.reduce((sum, i) => sum + i.price, 0);
`;
  src.html = `<!doctype html>
<title>Harbour Café</title>
<h1>Harbour Café</h1>
<p>Fresh coffee by the water.</p>
`;
  src.nginx = `server {
  listen 8080;
  root /usr/share/nginx/html;

  location /api/ {
    proxy_pass http://api:3000/;
  }
}
`;
  // the API folder of the café, ready to build
  OPS.apiFiles = function (more) { return Object.assign({ 'server.js': src.api, 'db.js': src.db, 'worker.js': src.worker, 'price.js': src.price, 'price.test.js': src.test, 'package.json': src.pkg, 'package-lock.json': src.lock }, more); };

  /* ------------------------------------------------------------- images */
  OPS.osRelease = function (os) { var m = /^(\w+) ?([\d.]*)/.exec(os), v = m[2], n = { Debian: 'Debian GNU/Linux', Alpine: 'Alpine Linux v' + v }[m[1]] || m[1]; return 'NAME="' + n.replace(/ v[\d.]+$/, '') + '"\nID=' + m[1].toLowerCase() + '\nVERSION_ID=' + (m[1] === 'Alpine' ? v + '.2' : '"' + v + '"') + '\nPRETTY_NAME="' + n + (m[1] === 'Alpine' ? '' : ' ' + v + ({ 13: ' (trixie)', 12: ' (bookworm)' }[v] || '')) + '"\n'; };
  var CAT = OPS.CATALOG = {};
  // split 'ghcr.io/harbour/api:1.4@sha256:..' into parts
  OPS.ref = function (s) {
    var m = /^(.*?)(?::([\w][\w.-]*))?(?:@(sha256:[0-9a-f]+))?$/.exec(s), name = m[1], p = name.split('/');
    var reg = p.length > 1 && /[.:]|^localhost$/.test(p[0]) ? p.shift() : 'docker.io';
    if (reg === 'docker.io' && p.length === 1) p.unshift('library');
    return { registry: reg, repo: p.join('/'), name: name, tag: m[2] || (m[3] ? '' : 'latest'), digest: m[3], full: reg + '/' + p.join('/') + ':' + (m[2] || 'latest'), short: (reg === 'docker.io' ? '' : reg + '/') + p.join('/').replace(/^library\//, '') + ':' + (m[2] || 'latest') };
  };
  OPS.image = function (o) {
    var r = OPS.ref(o.ref);
    var im = Object.assign({ size: 80, cmd: [], entry: [], env: {}, user: '', ports: [], dir: '/', files: {}, arch: ['linux/amd64', 'linux/arm64'], os: 'debian', shell: true, vulns: [0, 0, 0, 0] }, o);
    im.digest = o.digest || 'sha256:' + OPS.hex('img' + (o.same || r.full) + im.size, 64);
    im.id = o.id || OPS.hex('cfg' + im.digest, 64);
    im.layers = o.layers || [{ cmd: '# ' + im.os + ' base', size: im.size, id: OPS.hex('l' + im.digest, 64) }];
    im.created = o.created === undefined ? -86400 * 9 : o.created;
    if (o.ref) { CAT[r.full] = im; [].concat(o.also || []).forEach(function (t) { CAT[OPS.ref(t).full] = im; }); }
    return im;
  };
  var I = OPS.image;
  // vulns: [critical, high, medium, low]
  I({ ref: 'node:24', also: ['node:24-trixie', 'node:latest'], size: 1120, cmd: ['node'], env: { NODE_VERSION: '24.12.0' }, os: 'Debian 13', vulns: [4, 21, 60, 160], node: 1, build: 1 });
  I({ ref: 'node:24-slim', also: ['node:24-trixie-slim'], size: 226, cmd: ['node'], env: { NODE_VERSION: '24.12.0' }, os: 'Debian 13', vulns: [0, 3, 9, 41], node: 1 });
  I({ ref: 'node:24-alpine', size: 162, cmd: ['node'], env: { NODE_VERSION: '24.12.0' }, os: 'Alpine 3.23', vulns: [0, 0, 2, 3], node: 1, musl: 1 });
  I({ ref: 'node:18', size: 1090, cmd: ['node'], env: { NODE_VERSION: '18.20.8' }, os: 'Debian 12', vulns: [11, 48, 130, 220], node: 1, build: 1 });
  I({ ref: 'gcr.io/distroless/nodejs24-debian13', also: ['gcr.io/distroless/nodejs24-debian13:nonroot'], size: 141, entry: ['/nodejs/bin/node'], os: 'Debian 13 (distroless)', shell: false, vulns: [0, 0, 1, 8], node: 1, user: '65532' });
  I({ ref: 'debian:trixie-slim', size: 78, cmd: ['bash'], os: 'Debian 13', vulns: [0, 1, 4, 32] });
  I({ ref: 'ubuntu:26.04', also: ['ubuntu:latest'], size: 81, cmd: ['bash'], os: 'Ubuntu 26.04', vulns: [0, 0, 5, 18] });
  I({ ref: 'alpine:3.23', also: ['alpine:latest'], size: 8.4, cmd: ['/bin/sh'], os: 'Alpine 3.23', vulns: [0, 0, 0, 1], musl: 1 });
  I({ ref: 'busybox:1.37', also: ['busybox:latest'], size: 4.3, cmd: ['sh'], os: 'BusyBox' });
  I({ ref: 'golang:1.27', size: 890, cmd: ['bash'], os: 'Debian 13', build: 1, vulns: [3, 17, 50, 140], go: 1 });
  I({ ref: 'gcr.io/distroless/static-debian13', also: ['gcr.io/distroless/static-debian13:nonroot'], size: 2.1, os: 'Debian 13 (distroless)', shell: false, user: '65532' });
  I({ ref: 'nginx:1.31', also: ['nginx:latest'], size: 192, entry: ['/docker-entrypoint.sh'], cmd: ['nginx', '-g', 'daemon off;'], ports: ['80/tcp'], os: 'Debian 13', vulns: [0, 4, 11, 60], stop: 'SIGQUIT' });
  I({ ref: 'nginx:1.31-alpine', also: ['nginx:alpine'], size: 62, entry: ['/docker-entrypoint.sh'], cmd: ['nginx', '-g', 'daemon off;'], ports: ['80/tcp'], os: 'Alpine 3.23', vulns: [0, 0, 1, 2], stop: 'SIGQUIT' });
  I({ ref: 'nginxinc/nginx-unprivileged:1.31-alpine', size: 63, entry: ['/docker-entrypoint.sh'], cmd: ['nginx', '-g', 'daemon off;'], ports: ['8080/tcp'], os: 'Alpine 3.23', user: '101', stop: 'SIGQUIT', files: { '/etc/nginx/conf.d/default.conf': 'server {\n    listen 8080;\n    root /usr/share/nginx/html;\n}\n' } });
  I({ ref: 'postgres:18', also: ['postgres:latest', 'postgres:18.1'], size: 456, entry: ['docker-entrypoint.sh'], cmd: ['postgres'], ports: ['5432/tcp'], os: 'Debian 13', vulns: [0, 5, 14, 70], volumes: ['/var/lib/postgresql'], stop: 'SIGINT', env: { PG_MAJOR: '18' } });
  I({ ref: 'postgres:18-alpine', size: 280, entry: ['docker-entrypoint.sh'], cmd: ['postgres'], ports: ['5432/tcp'], os: 'Alpine 3.23', volumes: ['/var/lib/postgresql'], stop: 'SIGINT', env: { PG_MAJOR: '18' } });
  I({ ref: 'valkey/valkey:9', also: ['redis:8'], size: 128, entry: ['docker-entrypoint.sh'], cmd: ['valkey-server'], ports: ['6379/tcp'], os: 'Debian 13' });
  I({ ref: 'curlimages/curl:8.17.0', also: ['curlimages/curl'], size: 22, entry: ['curl'], cmd: ['--help'], user: '100', os: 'Alpine 3.23' });
  I({ ref: 'hello-world', size: 0.01, cmd: ['/hello'], os: 'scratch', shell: false });
  I({ ref: 'grafana/k6:1.5.0', size: 70, entry: ['k6'], os: 'Alpine 3.23', user: '12345' });
  I({ ref: 'registry.k8s.io/pause:3.10', size: 0.7, cmd: ['/pause'], os: 'scratch', shell: false });
  // Harbour Café's own images, already in its registry. props are what is special about a version.
  var API = { cmd: ['node', 'server.js'], dir: '/app', user: 'node', ports: ['3000/tcp'], os: 'Debian 13', node: 1, deps: 1 };
  function api(tag, more) { I(Object.assign({ ref: 'ghcr.io/harbour/api:' + tag, size: 231, files: files('/app/', OPS.apiFiles()), vulns: [0, 3, 9, 41] }, API, more, { env: Object.assign({ NODE_ENV: 'production', APP_VERSION: tag }, (more || {}).env) })); }
  function files(dir, m) { var o = {}; Object.keys(m).forEach(function (k) { o[dir + k] = m[k]; }); return o; }
  OPS.filesAt = files;
  ['1.3.0', '1.4.0', '1.4.1', '1.5.0', '2.0.0', '2.1.0'].forEach(function (t) { api(t); });
  api('1.6.0', { props: { fail: 0.35 } });             // answers one request in three with an error
  api('1.7.0', { props: { slowStart: 40 } });          // needs 40 seconds to warm up
  api('1.8.0', { props: { crash: 'TypeError: Cannot read properties of undefined (reading \'price\')\n    at total (/app/price.js:1:58)\n    at Object.<anonymous> (/app/server.js:21:3)' } });
  api('1.9.0', { props: { leak: 6 } });                // memory grows until the limit
  api('2.2.0', { props: { freeze: 60 } });             // stops answering after a minute
  api('2.3.0', { props: { latency: 900 } });
  I({ ref: 'ghcr.io/harbour/worker:1.4.0', also: ['ghcr.io/harbour/worker:1.5.0'], size: 231, cmd: ['node', 'worker.js'], dir: '/app', user: 'node', files: files('/app/', OPS.apiFiles()), node: 1, deps: 1, env: { NODE_ENV: 'production' }, os: 'Debian 13' });
  ['1.4.0', '1.5.0', '2.0.0'].forEach(function (t) { I({ ref: 'ghcr.io/harbour/web:' + t, size: 64, entry: ['/docker-entrypoint.sh'], cmd: ['nginx', '-g', 'daemon off;'], ports: ['8080/tcp'], user: '101', os: 'Alpine 3.23', stop: 'SIGQUIT', env: { APP_VERSION: t }, files: { '/usr/share/nginx/html/index.html': src.html.replace('</h1>', '</h1>\n<!-- version ' + t + ' -->'), '/etc/nginx/conf.d/default.conf': src.nginx }, web: 1 }); });

  /* ------------------------------------------------------------- programs */
  var MENU = [{ name: 'Flat white', price: 3.8 }, { name: 'Cinnamon bun', price: 3.2 }, { name: 'Harbour soup', price: 7.5 }];
  OPS.MENU = MENU;
  function Proc(w, s) { this.w = w; this.spec = s; this.up = true; this.code = null; this.logs = []; this.started = w.now; this.mem = 6; this.cpu = 1; this.ready = true; this.env = s.env || {}; this.reqs = 0; }
  Proc.prototype.log = function (t) { var me = this; String(t).split('\n').forEach(function (l) { me.logs.push({ t: me.w.now, s: l }); }); if (this.logs.length > 400) this.logs.splice(0, 100); };
  Proc.prototype.exit = function (c, why) { if (!this.up) return; this.up = false; this.code = c; this.why = why || ''; this.ended = this.w.now; };
  // SIGTERM: how long it takes to leave. null means it ignores the signal.
  Proc.prototype.signal = function (sig) {
    if (sig === 'SIGKILL') { this.exit(137, 'killed'); return; }
    if (this.onTerm) { this.onTerm(); return; }
    if (this.ignores) return;
    this.exit(sig === 'SIGINT' ? 130 : 143);
  };
  Proc.prototype.tick = function () {
    if (!this.up) return;
    if (this.leaving !== undefined && this.w.now >= this.leaving) { this.exit(0); return; }
    if (this.step) this.step();
    var max = this.spec.mem;
    if (this.up && max && this.mem > max) { this.exit(137, 'OOMKilled'); }
  };
  Proc.prototype.http = function (q) { return this.up && this.serve ? this.serve(q) : null; };
  Proc.prototype.listens = function (port, fromSelf) { return this.up && this.port === port && this.isReadyToListen() && (fromSelf || this.bind !== '127.0.0.1'); };
  Proc.prototype.isReadyToListen = function () { return !this.opensAt || this.w.now >= this.opensAt; };

  function dbUrl(u) { var m = /^postgres(?:ql)?:\/\/(?:([^:@/]*)(?::([^@]*))?@)?([^:/]+)(?::(\d+))?\/([^?]*)/.exec(u || ''); return m && { user: m[1], pass: m[2], host: m[3], port: +(m[4] || 5432), db: m[5] }; }
  OPS.dbUrl = dbUrl;
  function reach(p) {
    var u = dbUrl(p.env.DATABASE_URL); if (!u) return { why: 'DATABASE_URL is not a postgres:// address' };
    var t = p.spec.connect && p.spec.connect(u.host, u.port);
    if (!t || !t.proc) return { why: t && t.why === 'dns' ? 'getaddrinfo ENOTFOUND ' + u.host : t && t.why === 'timeout' ? 'connect ETIMEDOUT ' + u.host + ':' + u.port : 'connect ECONNREFUSED ' + u.host + ':' + u.port };
    if (t.proc.pass !== undefined && t.proc.pass !== u.pass) return { why: 'password authentication failed for user "' + (u.user || 'postgres') + '"' };
    return { db: t.proc };
  }

  function node(p, argv) {
    var s = p.spec, file = argv[1], src0, dir = s.dir || '/', props = (s.image && s.image.props) || {}, env = p.env;
    if (!file) { p.exit(0); return; }
    if (file === '-e' || file === '--version') { if (file === '--version') p.log('v' + (env.NODE_VERSION || '24.12.0')); p.exit(0); return; }
    if (file === '--watch') { p.watching = true; file = argv[2]; }
    var full = file[0] === '/' ? file : (dir === '/' ? '' : dir) + '/' + file; src0 = s.read(full);
    if (src0 === null) { p.log("node:internal/modules/cjs/loader:1423\n  throw err;\n  ^\n\nError: Cannot find module '" + full + "'\n  code: 'MODULE_NOT_FOUND'"); p.exit(1); return; }
    var need = /require\('(express|pg)'\)/.exec(src0) || (/require\('\.\/db'\)/.test(src0) ? [0, 'pg'] : null);
    if (need && !(s.image && s.image.deps) && s.read(dir + '/node_modules/.keep') === null) { p.log("Error: Cannot find module '" + need[1] + "'\nRequire stack:\n- " + full + "\n  code: 'MODULE_NOT_FOUND'"); p.exit(1); return; }
    if (props.crash) { p.log(props.crash); p.exit(1); return; }
    var miss = (src0.match(/required\('(\w+)'\)/g) || []).map(function (m) { return m.slice(10, -2); }).filter(function (k) { return !env[k]; })[0];
    if (miss) { p.log('missing setting: ' + miss); p.exit(1); return; }
    var term = /process\.on\('SIGTERM'/.test(src0) && !s.shellForm;
    p.mem = 58; p.cpu = 4;
    if (props.leak || +env.LEAK_MB) p.step = function () { p.mem += props.leak || +env.LEAK_MB; if (s.mem && p.mem > s.mem) p.log('<--- Last few GCs --->'); };
    if (s.pid1 !== false && !term) p.ignores = true;       // process 1 only gets a signal it asked for
    if (/\/worker\.js$/.test(full)) {
      p.log('worker started'); p.cpu = 60; p.mem = 74;
      if (term) p.onTerm = function () { p.log('SIGTERM: finishing this order'); p.leaving = p.w.now + 3; };
      var last = ''; p.step = function () { var r = reach(p); var t = r.db ? '' : r.why; if (t && t !== last) p.log('cannot read orders: ' + t); if (!t && last) p.log('orders are coming in again'); last = t; }; p.step();
      return;
    }
    var lm = /listen\(([^,)]*)(?:,\s*'([\d.]+)')?/.exec(src0); if (!lm) { p.exit(0); return; }
    p.port = +(env.PORT || (/\|\|\s*(\d+)/.exec((/port\s*=\s*([^;]*)/.exec(src0) || [0, ''])[1]) || [0, parseInt(lm[1], 10) || 3000])[1]);
    if (lm[2] === '127.0.0.1') p.bind = '127.0.0.1';
    if (p.port < 1024 && s.user && s.user !== 'root' && s.user !== '0' && s.lowPorts === false) { p.log('Error: listen EACCES: permission denied 0.0.0.0:' + p.port); p.exit(1); return; }
    var wait = props.slowStart || +env.START_SECONDS || 1, born = p.w.now, version = env.APP_VERSION || (/version\s*=\s*(?:process\.env\.APP_VERSION\s*\|\|\s*)?'([^']+)'/.exec(src0) || [0, 'dev'])[1];
    p.opensAt = born + wait; if (wait > 5) p.log('warming the menu cache, this takes ' + wait + ' s');
    var said = false, step0 = p.step; p.step = function () { if (step0) step0(); if (!said && p.isReadyToListen()) { said = true; p.log('api listening on port ' + p.port); } };
    if (term) p.onTerm = function () { p.log('SIGTERM: finishing open requests'); p.leaving = p.w.now + (+env.DRAIN_SECONDS || 1); };
    p.serve = function (q) {
      p.reqs++;
      if (props.freeze && p.w.now - born > props.freeze) return { error: 'Operation timed out after 5000 milliseconds with 0 bytes received', code: 28, timeout: true, wait: 5 };
      var path = q.path.replace(/\?.*$/, ''), J = { 'content-type': 'application/json' }, r;
      var ms = props.latency || +env.SLOW_MS || 12;
      function js(x, st) { return { status: st || 200, headers: Object.assign({}, J), body: JSON.stringify(x), ms: ms }; }
      if (path === '/healthz' || path === '/livez') return { status: 200, headers: {}, body: 'ok', ms: 1 };
      if (path === '/readyz') { r = reach(p); return r.db ? { status: 200, body: 'ready', headers: {}, ms: 3 } : { status: 503, body: 'database not reachable', headers: {}, ms: 3 }; }
      if (path === '/version') return js({ version: version });
      if (path === '/metrics') return { status: 200, headers: { 'content-type': 'text/plain' }, body: '# HELP http_requests_total Requests answered, by code\n# TYPE http_requests_total counter\nhttp_requests_total{code="200"} ' + p.reqs + '\nprocess_resident_memory_bytes ' + p.mem * 1048576, ms: 2 };
      if (props.fail && (p.reqs % 3 === 0)) { p.log('GET ' + path + ' 500 TypeError: item.price is not a number'); return js({ error: 'Internal Server Error' }, 500); }
      if (path === '/') return js({ service: 'Harbour Café API', version: version });
      if (path === '/whoami') return js({ pod: s.name, version: version });
      if (path === '/menu' || path === '/orders') {
        r = reach(p); if (!r.db) { p.log(q.method + ' ' + path + ' 500 ' + r.why); return js({ error: 'Internal Server Error' }, 500); }
        if (path === '/menu') return js(MENU);
        var rows = r.db.tables.orders = r.db.tables.orders || [];
        if (q.method === 'POST') { var it; try { it = JSON.parse(q.body).item; } catch (e) { it = null; } if (!it) return js({ error: 'send JSON like {"item":"Flat white"}' }, 400); var row = { id: rows.length + 1, item: it }; rows.push(row); return js(row, 201); }
        return js(rows);
      }
      return js({ error: 'Not Found' }, 404);
    };
  }
  function nginx(p) {
    var s = p.spec, conf = s.read('/etc/nginx/conf.d/default.conf') || (s.image && /unprivileged/.test(s.image.ref || '') ? 'server { listen 8080; root /usr/share/nginx/html; }' : 'server { listen 80; root /usr/share/nginx/html; }');
    var bad = /^\s*(?:listen|root|proxy_pass|return|server_name)[^;{}]*$/m.exec(conf);
    if (bad) { p.log('nginx: [emerg] directive "' + bad[0].trim().split(/\s+/)[0] + '" is not terminated by ";" in /etc/nginx/conf.d/default.conf:' + (conf.slice(0, bad.index + bad[0].length).split('\n').length)); p.exit(1); return; }
    p.port = +(/listen\s+(?:[\d.]+:)?(\d+)/.exec(conf) || [0, 80])[1];
    if (s.readonly && !(s.tmp || []).some(function (t) { return /^\/(var\/cache|var\/run|tmp|run)/.test(t); })) { p.log('nginx: [emerg] mkdir() "/var/cache/nginx/client_temp" failed (30: Read-only file system)'); p.exit(1); return; }
    if (p.port < 1024 && s.user && !/^(root|0)$/.test(s.user) && s.lowPorts === false) { p.log('nginx: [emerg] bind() to 0.0.0.0:' + p.port + ' failed (13: Permission denied)'); p.exit(1); return; }
    p.mem = 9; p.cpu = 1; p.log('/docker-entrypoint.sh: Configuration complete; ready for start up');
    p.onTerm = function () { p.leaving = p.w.now + 1; };
    var loc = [], re = /location\s+(=\s*)?([^\s{]+)\s*\{([^}]*)\}/g, m; while ((m = re.exec(conf))) loc.push({ exact: !!m[1], path: m[2], proxy: (/proxy_pass\s+([^;]+);/.exec(m[3]) || [])[1], ret: /return\s+(\d+)\s*([^;]*);/.exec(m[3]) });
    loc.sort(function (a, b) { return b.path.length - a.path.length; });
    p.serve = function (q) {
      p.reqs++;
      var l = loc.filter(function (x) { return x.exact ? q.path === x.path : q.path.indexOf(x.path) === 0; })[0], r;
      if (l && l.ret) return { status: +l.ret[1], headers: {}, body: l.ret[2].replace(/^["']|["']$/g, '') };
      if (l && l.proxy) {
        var u = /^http:\/\/([^:/]+)(?::(\d+))?(\/.*)?$/.exec(l.proxy), t = s.connect && s.connect(u[1], +(u[2] || 80));
        if (!t || !t.proc || !(r = t.proc.http({ host: u[1], port: +(u[2] || 80), path: u[3] ? u[3] + q.path.slice(l.path.length) : q.path, method: q.method, headers: q.headers, body: q.body })) || r.error) {
          p.log('[error] ' + (t && t.why === 'dns' ? u[1] + ' could not be resolved (3: Host not found)' : 'connect() failed (111: Connection refused) while connecting to upstream, upstream: "' + l.proxy + '"'));
          return { status: 502, headers: { server: 'nginx' }, body: '<h1>502 Bad Gateway</h1>' };
        }
        p.log(q.method + ' ' + q.path + ' ' + r.status); return r;
      }
      var root = (/root\s+([^;]+);/.exec(conf) || [0, '/usr/share/nginx/html'])[1], f = root + (/\/$/.test(q.path) ? q.path + 'index.html' : q.path), t2 = s.read(f);
      if (t2 === null && q.path === '/' && !(s.image && s.image.web)) t2 = '<h1>Welcome to nginx!</h1>\n';
      p.log(q.method + ' ' + q.path + ' ' + (t2 === null ? 404 : 200));
      return t2 === null ? { status: 404, headers: { server: 'nginx' }, body: '<h1>404 Not Found</h1>' } : { status: 200, headers: { server: 'nginx', 'content-type': 'text/html' }, body: t2, ms: 4 };
    };
  }
  function postgres(p) {
    var s = p.spec, e = p.env, store = s.data || { tables: {} };
    if (!store.ready && !e.POSTGRES_PASSWORD && e.POSTGRES_HOST_AUTH_METHOD !== 'trust') { p.log('Error: Database is uninitialized and superuser password is not specified.\n       You must specify POSTGRES_PASSWORD to a non-empty value for the\n       superuser. For example, "-e POSTGRES_PASSWORD=password" on "docker run".'); p.exit(1); return; }
    if (s.readonly) { p.log('initdb: error: could not create directory "/var/lib/postgresql/18/docker": Read-only file system'); p.exit(1); return; }
    if (!store.ready) { p.log('The files belonging to this database system will be owned by user "postgres".\ninitdb: creating configuration files ... ok'); store.ready = true; store.pass = e.POSTGRES_PASSWORD; }
    p.pass = store.pass; p.tables = store.tables; p.port = 5432; p.mem = 42; p.cpu = 3; p.opensAt = p.w.now + 2; p.isDb = true;
    p.log('LOG:  starting PostgreSQL 18.1 on aarch64-unknown-linux-gnu, 64-bit'); p.log('LOG:  listening on IPv4 address "0.0.0.0", port 5432');
    var said = false; p.step = function () { if (!said && p.isReadyToListen()) { said = true; p.log('LOG:  database system is ready to accept connections'); } };
    p.onTerm = function () { p.log('LOG:  received fast shutdown request\nLOG:  database system is shut down'); p.leaving = p.w.now + 1; };
  }
  // a very small SQL: tables are arrays of rows with a list of columns. Gives { tag, cols, rows }.
  OPS.sql = function (p, sql) {
    sql = sql.trim().replace(/;$/, '').trim(); var m, T = p.tables, bad = function (x) { OPS.fail('ERROR:  ' + x); };
    function split(s) { var o = [], d = 0, q = 0, c = ''; for (var i = 0; i < s.length; i++) { if (s[i] === "'") q ^= 1; if (!q && s[i] === '(') d++; if (!q && s[i] === ')') d--; if (s[i] === ',' && !d && !q) { o.push(c.trim()); c = ''; } else c += s[i]; } if (c.trim()) o.push(c.trim()); return o; }
    function tab(n) { n = n.replace(/"/g, ''); if (!T[n]) bad('relation "' + n + '" does not exist'); var t = T[n]; if (!t.cols) t.cols = t.length ? Object.keys(t[0]) : []; return t; }
    function val(s, r, t) { s = s.trim(); var f; if (/^'/.test(s)) return s.slice(1, -1).replace(/''/g, "'"); if (/^null$/i.test(s)) return null; if (/^(true|false)$/i.test(s)) return /^t/i.test(s); if (/^-?\d+(\.\d+)?$/.test(s)) return +s; if (/^now\(\)$/i.test(s)) return p.w.iso().slice(0, 19).replace('T', ' '); if ((f = /^coalesce\((.*)\)$/i.exec(s))) { var L = split(f[1]); for (var i = 0; i < L.length; i++) { var v = val(L[i], r, t); if (v !== null && v !== undefined) return v; } return null; } if (t.cols.indexOf(s) < 0) bad('column "' + s + '" does not exist'); return r[s] === undefined ? null : r[s]; }
    function where(s) { if (!s) return function () { return true; }; return function (r, t) { return s.split(/\s+and\s+/i).every(function (c) { var x; if ((x = /^(\w+)\s+is\s+(not\s+)?null$/i.exec(c.trim()))) return (val(x[1], r, t) === null) === !x[2]; x = /^(\w+)\s*(=|<>|!=|<=|>=|<|>)\s*(.+)$/.exec(c.trim()); if (!x) bad('syntax error at or near "' + c.trim().split(/\s/)[0] + '"'); var a = val(x[1], r, t), b = val(x[3], r, t); return { '=': a == b, '<>': a != b, '!=': a != b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[x[2]]; }); }; }
    if (/^(begin|commit|rollback|set |vacuum|analyze)/i.test(sql)) return { tag: sql.split(/\s/)[0].toUpperCase() };
    if ((m = /^create table (if not exists )?"?(\w+)"?\s*(?:\((.*)\))?$/is.exec(sql))) { if (T[m[2]]) { if (m[1]) return { tag: 'CREATE TABLE' }; bad('relation "' + m[2] + '" already exists'); } T[m[2]] = []; var S = split(m[3] || '').filter(function (c) { return !/^(primary|unique|foreign|constraint|check)\b/i.test(c); }); if (S.length) { T[m[2]].cols = S.map(function (c) { return c.split(/\s+/)[0]; }); T[m[2]].auto = S.filter(function (c) { return /serial|identity|primary key/i.test(c); }).map(function (c) { return c.split(/\s+/)[0]; }); T[m[2]].must = S.filter(function (c) { return /not null/i.test(c) && !/default|serial|identity/i.test(c); }).map(function (c) { return c.split(/\s+/)[0]; }); T[m[2]].def = {}; S.forEach(function (c) { var d = /\bdefault\s+(\S+)/i.exec(c); if (d) T[m[2]].def[c.split(/\s+/)[0]] = val(d[1], {}, { cols: [] }); }); } return { tag: 'CREATE TABLE' }; }
    if (/^create (unique )?index/i.test(sql)) return { tag: 'CREATE INDEX' };
    if ((m = /^drop table (?:if exists )?(\w+)/i.exec(sql))) { delete T[m[1]]; return { tag: 'DROP TABLE' }; }
    if ((m = /^alter table (\w+)\s+(.*)$/is.exec(sql))) { var A = tab(m[1]); split(m[2]).forEach(function (c) { var x; if ((x = /^add (?:column )?(if not exists )?(\w+)\s+(.*)$/is.exec(c))) { if (A.cols.indexOf(x[2]) >= 0) { if (x[1]) return; bad('column "' + x[2] + '" of relation "' + m[1] + '" already exists'); } var d = /\bdefault\s+(\S+)/i.exec(x[3]), v = d ? val(d[1], {}, A) : null; if (/not null/i.test(x[3]) && !d && A.length) bad('column "' + x[2] + '" of relation "' + m[1] + '" contains null values'); A.cols.push(x[2]); A.forEach(function (r) { r[x[2]] = v; }); if (d) (A.def = A.def || {})[x[2]] = v; if (/not null/i.test(x[3]) && !d) (A.must = A.must || []).push(x[2]); } else if ((x = /^drop (?:column )?(?:if exists )?(\w+)$/i.exec(c))) { if (A.cols.indexOf(x[1]) < 0) bad('column "' + x[1] + '" of relation "' + m[1] + '" does not exist'); A.cols.splice(A.cols.indexOf(x[1]), 1); A.must = (A.must || []).filter(function (k) { return k !== x[1]; }); A.forEach(function (r) { delete r[x[1]]; }); } else if ((x = /^rename (?:column )?(\w+) to (\w+)$/i.exec(c))) { if (A.cols.indexOf(x[1]) < 0) bad('column "' + x[1] + '" does not exist'); A.cols[A.cols.indexOf(x[1])] = x[2]; A.must = (A.must || []).map(function (k) { return k === x[1] ? x[2] : k; }); A.forEach(function (r) { r[x[2]] = r[x[1]]; delete r[x[1]]; }); } else if ((x = /^alter (?:column )?(\w+) (set|drop) not null$/i.exec(c))) { if (/set/i.test(x[2])) { if (A.some(function (r) { return r[x[1]] === null || r[x[1]] === undefined; })) bad('column "' + x[1] + '" of relation "' + m[1] + '" contains null values'); (A.must = A.must || []).push(x[1]); } else A.must = (A.must || []).filter(function (k) { return k !== x[1]; }); } else bad('syntax error at or near "' + c.split(/\s/)[0] + '"'); }); return { tag: 'ALTER TABLE' }; }
    if ((m = /^insert into (\w+)\s*(?:\(([^)]*)\))?\s*values\s*(.*)$/is.exec(sql))) { var free = !T[m[1]] || !T[m[1]].cols; T[m[1]] = T[m[1]] || []; var I = T[m[1]]; if (free) { I.cols = I.length ? Object.keys(I[0]) : ['id'].concat((m[2] || 'item').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x !== 'id'; })); I.auto = ['id']; } var cols = m[2] ? m[2].split(',').map(function (x) { return x.trim(); }) : I.cols.length > 1 && free ? I.cols.slice(1) : I.cols, rows = split(m[3]); cols.forEach(function (c) { if (I.cols.indexOf(c) < 0) bad('column "' + c + '" of relation "' + m[1] + '" does not exist'); }); rows.forEach(function (r) { var v = split(r.slice(1, -1)), o = {}; I.cols.forEach(function (c) { o[c] = (I.auto || []).indexOf(c) >= 0 ? I.reduce(function (n, y) { return Math.max(n, +y[c] || 0); }, 0) + 1 : (I.def || {})[c] === undefined ? null : I.def[c]; }); cols.forEach(function (c, i) { if (v[i] !== undefined && !/^default$/i.test(v[i])) o[c] = val(v[i], {}, I); }); (I.must || []).forEach(function (c) { if (o[c] === null) bad('null value in column "' + c + '" of relation "' + m[1] + '" violates not-null constraint'); }); I.push(o); }); p.writes = (p.writes || 0) + rows.length; return { tag: 'INSERT 0 ' + rows.length }; }
    if ((m = /^update (\w+)\s+set\s+(.*?)(?:\s+where\s+(.*))?$/is.exec(sql))) { var U = tab(m[1]), W = where(m[3]), n = 0; split(m[2]).forEach(function (s) { if (U.cols.indexOf(s.split('=')[0].trim()) < 0) bad('column "' + s.split('=')[0].trim() + '" of relation "' + m[1] + '" does not exist'); }); U.forEach(function (r) { if (!W(r, U)) return; n++; var o = {}; split(m[2]).forEach(function (s) { var i = s.indexOf('='); o[s.slice(0, i).trim()] = val(s.slice(i + 1), r, U); }); Object.assign(r, o); }); return { tag: 'UPDATE ' + n }; }
    if ((m = /^delete from (\w+)(?:\s+where\s+(.*))?$/is.exec(sql))) { var D = tab(m[1]), X = where(m[2]), c0 = D.length; for (var i = D.length - 1; i >= 0; i--) if (X(D[i], D)) D.splice(i, 1); return { tag: 'DELETE ' + (c0 - D.length) }; }
    if (/^select 1\b/i.test(sql)) return { cols: ['?column?'], rows: [{ '?column?': 1 }] };
    if ((m = /^select (.*?) from (\w+)(?:\s+where\s+(.*?))?(?:\s+order by\s+(\w+)(\s+desc)?)?(?:\s+limit\s+(\d+))?$/is.exec(sql))) { var S1 = tab(m[2]), R = S1.filter(function (r) { return where(m[3])(r, S1); }); if (/^count\(/i.test(m[1])) return { cols: ['count'], rows: [{ count: R.length }] }; if (m[4]) R = R.slice().sort(function (a, b) { return (a[m[4]] > b[m[4]] ? 1 : -1) * (m[5] ? -1 : 1); }); if (m[6]) R = R.slice(0, +m[6]); var C = [], G = []; split(m[1]).forEach(function (x) { if (x === '*') { S1.cols.forEach(function (c) { C.push(c); G.push(c); }); return; } var y = /^(.*?)(?:\s+as\s+(\w+))?$/i.exec(x); C.push(y[2] || (/^\w+$/.test(y[1]) ? y[1] : 'coalesce')); G.push(y[1]); if (/^\w+$/.test(y[1]) && S1.cols.indexOf(y[1]) < 0) bad('column "' + y[1] + '" does not exist'); }); return { cols: C, rows: R.map(function (r) { var o = {}; C.forEach(function (c, i) { o[c] = val(G[i], r, S1); }); return o; }) }; }
    bad('syntax error at or near "' + sql.split(/\s/)[0] + '"');
  };
  OPS.psql = function (p, sql) {
    if (/^\s*\\dt/.test(sql)) return Object.keys(p.tables).length ? OPS.table([['Name', 'Type']].concat(Object.keys(p.tables).map(function (t) { return [t, 'table']; }))) : 'Did not find any tables.\n';
    var d = /^\s*\\d\s+(\w+)/.exec(sql); if (d) { if (!p.tables[d[1]]) OPS.fail('Did not find any relation named "' + d[1] + '".'); return 'Table "public.' + d[1] + '"\n' + OPS.table([['Column', 'Nullable']].concat((p.tables[d[1]].cols || Object.keys(p.tables[d[1]][0] || {})).map(function (c) { return [c, (p.tables[d[1]].must || []).indexOf(c) >= 0 ? 'not null' : '']; }))); }
    return sql.replace(/--.*$/gm, '').split(';').filter(function (s) { return s.trim(); }).map(function (s) {
      var r = OPS.sql(p, s); if (!r.cols) return r.tag + '\n'; var W = r.cols.map(function (c) { return Math.max.apply(null, [c.length].concat(r.rows.map(function (x) { return String(x[c] === null ? '' : x[c]).length; }))); });
      return r.cols.map(function (c, i) { return ' ' + (c + ' '.repeat(99)).slice(0, W[i]) + ' '; }).join('|') + '\n' + W.map(function (n) { return '-'.repeat(n + 2); }).join('+') + '\n' + r.rows.map(function (x) { return r.cols.map(function (c, i) { var v = String(x[c] === null ? '' : x[c]); return ' ' + (typeof x[c] === 'number' ? (' '.repeat(99) + v).slice(-W[i]) : (v + ' '.repeat(99)).slice(0, W[i])) + ' '; }).join('|') + '\n'; }).join('') + '(' + r.rows.length + ' row' + (r.rows.length === 1 ? '' : 's') + ')\n';
    }).join('');
  };

  OPS.start = function (w, s) {
    var p = new Proc(w, s), a = s.argv.slice(), im = s.image || {};
    s.shellForm = false;
    if (/^\/?(?:usr\/bin\/|bin\/)?tini$/.test(a[0]) || a[0] === 'dumb-init') { a.shift(); if (a[0] === '--') a.shift(); s.pid1 = false; }
    if (/^(\/bin\/)?(sh|bash)$/.test(a[0]) && a[1] === '-c' && im.shell !== false) {
      var line = a[2].trim(), ex = /^exec\s+/.test(line), parts = line.replace(/^exec\s+/, '');
      if (/^(node|npm|nginx|postgres|valkey-server)\b/.test(parts) && !/&&|;/.test(parts)) { a = parts.split(/\s+/); s.shellForm = !ex; }
    }
    if (/entrypoint\.sh$/.test(a[0])) a.shift();
    if (s.initLog) p.log(s.initLog);
    if (a[0] === 'npm') { s.npm = true; s.shellForm = true; p.log('\n> harbour-cafe-api@1.4.0 start\n> node server.js\n'); a = ['node', 'server.js']; }
    var name = (a[0] || '').split('/').pop();
    if (!a.length) { p.exit(127); return p; }
    if (/^(sh|bash|sleep|cat|ls|echo|date|env|id|whoami|top)$/.test(name) && im.shell === false) { p.noexec = 'exec: "' + a[0] + '": executable file not found in $PATH'; p.exit(127); return p; }
    if (name === 'node') { if (!im.node) { p.noexec = 'exec: "node": executable file not found in $PATH'; p.exit(127); } else node(p, a); }
    else if (name === 'nginx') nginx(p);
    else if (name === 'postgres') postgres(p);
    else if (name === 'valkey-server' || name === 'redis-server') { p.port = 6379; p.log('* Ready to accept connections tcp'); p.onTerm = function () { p.log('* User requested shutdown...'); p.exit(0); }; }
    else if (name === 'sleep') { var till = w.now + (a[1] === 'infinity' ? 1e9 : parseFloat(a[1]) * ({ m: 60, h: 3600, d: 86400 }[a[1].slice(-1)] || 1)); p.mem = 1; p.cpu = 0; p.step = function () { if (w.now >= till) p.exit(0); }; p.ignores = s.pid1 !== false; }
    else if (name === 'pause') { p.mem = 1; p.cpu = 0; }
    else if (name === 'hello') { p.log('\nHello from Docker!\nThis message shows that your installation appears to be working correctly.\n'); p.exit(0); }
    else if (name === 'stress') { p.mem = +(/--vm-bytes[= ](\d+)/.exec(a.join(' ')) || [0, 200])[1]; p.cpu = 900; }
    else if (OPS.programs[name]) OPS.programs[name](p, a);
    else if (/^(sh|bash)$/.test(name) && a[1] !== '-c') { if (!s.tty) p.exit(0); else p.ignores = true; }
    else {
      // a short command: run it with the console's own shell, inside this container
      var line2 = /^(sh|bash)$/.test(name) ? a[2] : a.map(function (x) { return /[\s$'"|&;<>()]/.test(x) ? "'" + x.replace(/'/g, "'\\''") + "'" : x; }).join(' ');
      var un = /^\s*(?:until\s+|while\s+!\s*)([\s\S]*?)\s*;\s*do\s+([\s\S]*?);?\s*done\s*;?\s*$/.exec(line2);
      if (un) { var gap = +(/sleep (\d+)/.exec(un[2]) || [0, 1])[1], b2 = un[2].replace(/;?\s*sleep [\d.]+/, ''), t0 = w.now, poll = function () { var r = OPS.inside(w, s, un[1], p); if (r.out) p.log(r.out.replace(/\n$/, '')); if (!r.code) { p.exit(0); return; } if (b2.trim()) { r = OPS.inside(w, s, b2, p); if (r.out) p.log(r.out.replace(/\n$/, '')); } }; p.mem = 1; p.cpu = 0; p.step = function () { if (w.now - t0 >= gap) { t0 = w.now; poll(); } }; poll(); return p; }
      var tf = /^\s*(?:exec )?tail\s+(?=.*-\w*[fF])(?:-\S+\s+(?:\d+\s+)?)*(\/\S+)\s*$/.exec(line2);
      if (tf) { var seen = 0, follow = function () { var t = OPS.inside(w, s, 'cat ' + tf[1] + ' 2>/dev/null', p).out || '', L = t.split('\n').slice(0, -1); if (L.length < seen) seen = 0; if (L.length > seen) p.log(L.slice(seen).join('\n')); seen = L.length; }; if (!/-\w*F/.test(line2) && OPS.inside(w, s, 'cat ' + tf[1], p).code) { p.log('tail: can\'t open \'' + tf[1] + '\': No such file or directory'); p.exit(1); return p; } p.mem = 1; p.cpu = 0; p.ignores = s.pid1 !== false; p.step = follow; follow(); return p; }
      var lp = /while (?:true|:)\s*;\s*do([\s\S]*?);?\s*done/.exec(line2);
      if (lp) { var every = +(/sleep (\d+)/.exec(lp[1]) || [0, 5])[1], body = lp[1].replace(/;?\s*sleep [\d.]+/, ''), n0 = w.now; p.ignores = s.pid1 !== false; var go = function () { var r = OPS.inside(w, s, body, p); if (r.out) p.log(r.out.replace(/\n$/, '')); }; go(); p.step = function () { if (w.now > n0 && (w.now - n0) % every === 0) go(); }; return p; }
      var fin = / *(?:&&|;) *(exec )?(sleep (?:infinity|\d+[mhd]?))$/.exec(line2), r = OPS.inside(w, s, fin ? line2.slice(0, fin.index) : line2, p);
      if (r.out) p.log(r.out.replace(/\n$/, ''));
      if (r.code === 127 && !/^(sh|bash)$/.test(name)) { p.noexec = 'exec: "' + a[0] + '": executable file not found in $PATH'; p.logs = []; }
      if (fin && !r.code) { p.ignores = true; p.mem = 1; if (!/infinity/.test(fin[2])) { var t3 = w.now + parseFloat(fin[2].slice(6)); p.step = function () { if (w.now >= t3) p.exit(0); }; } }
      else { p.exit(r.code); }
    }
    return p;
  };
  OPS.programs = {};

  // runs a command line inside a container: its own files, names and addresses
  var OUTSIDE = /^(docker|kubectl|helm|tofu|git|ansible.*|argocd|kustomize|flux|k6|gh|jq|yq|trivy|cosign|syft|nano|vim|code)$/;
  OPS.inside = function (w, s, line, proc) {
    var im = s.image || {};
    if (im.shell === false && !/^\/?nodejs/.test(line)) return { code: 127, out: 'exec: "' + line.split(' ')[0] + '": executable file not found in $PATH\n', noshell: true };
    var box = Object.create(w), tick = w.tick;
    box.files = s.fs ? s.fs() : {}; if (s.image && s.image.os && !box.files['/etc/os-release']) box.files['/etc/os-release'] = OPS.osRelease(s.image.os); if (s.resolv) box.files['/etc/resolv.conf'] = s.resolv; box.cwd = s.dir || '/'; box.home = '/root'; box.env = Object.assign({ HOSTNAME: s.name, HOME: '/root', PWD: s.dir || '/', PATH: '/usr/local/bin:/usr/bin:/bin' }, s.env); box.history = []; box.box = s; box.proc = proc;
    box.tick = function () { }; box.isDir = function (p) { p = this.path(p); return (s.mountsAt || []).indexOf(p.replace(/(.)\/$/, '$1')) >= 0 || /^\/(tmp|etc|var|usr|app|proc|root|home)?$/.test(p) || OPS.World.prototype.isDir.call(this, p); };
    var wrote = box.write; box.write = function (p, t) { var f = this.path(p); if (s.canWrite) { var no = s.canWrite(f); if (no) OPS.fail('sh: can\'t create ' + p + ': ' + no); } this.files[f] = String(t); if (s.onWrite) s.onWrite(f, String(t)); };
    var own = { hostname: function (a, io) { io.out((s.hostname || s.name) + '\n'); }, uname: function (a, io) { io.out(OPS.uname(a, s.hostname || s.name, w) + '\n'); }, whoami: function (a, io) { io.out((/^\d+$/.test(s.user) ? 'I have no name!' : s.user || 'root') + '\n'); },
      id: function (a, io) { var u = { '': 0, root: 0, node: 1000 }[s.user || '']; u = u === undefined ? parseInt(s.user, 10) || 1000 : u; io.out('uid=' + u + (u ? '' : '(root)') + ' gid=' + u + (u ? '' : '(root)') + '\n'); },
      curl: function (a, io) { return im.node && !/curl/.test(im.ref || '') && !im.build ? (io.err('sh: curl: not found\n'), 127) : OPS.curl(a, io, box, s); },
      wget: function (a, io) { var u = a.filter(function (x) { return x[0] !== '-'; }).pop(); if (a.indexOf('-O') >= 0 && a[a.indexOf('-O') + 1] === u) u = a.filter(function (x) { return /[./]/.test(x) && x !== '-O-' && x !== '-qO-'; }).pop(); var said = '', code = OPS.curl(['-s', '-S', '-f', u], { out: io.out, err: function (x) { said += x; } }, box, s); if (!code) return 0;
        // busybox says the same things in its own words
        var host = String(u).replace(/^https?:\/\//, '').replace(/[/:].*$/, ''); io.err('wget: ' + (code === 6 ? "bad address '" + host + "'" : code === 28 ? 'download timed out' : code === 22 ? 'server returned error: HTTP/1.1 ' + (/(\d{3})\s*$/.exec(said) || [0, '500'])[1] : code === 7 ? "can't connect to remote host (" + host + '): Connection refused' : 'error getting response') + '\n'); return 1; },
      ps: function (a, io) { io.out('PID   USER     COMMAND\n    1 ' + ((s.user || 'root') + '         ').slice(0, 9) + (s.argv || []).join(' ') + '\n'); },
      nslookup: function (a, io) { var r = s.lookup ? s.lookup(a[0]) : null; if (!r) { io.out('Server:    ' + (s.dns || '127.0.0.11') + '\n\n** server can\'t find ' + a[0] + ': NXDOMAIN\n'); return 1; } io.out('Server:    ' + (s.dns || '127.0.0.11') + '\n\nName:      ' + r.name + '\n' + [].concat(r.ip).map(function (i) { return 'Address:   ' + i + '\n'; }).join('')); },
      nc: function (a, io) { var h = a.filter(function (x) { return x[0] !== '-'; }).slice(-2), t = s.connect && s.connect(h[0], +h[1]); if (t && t.proc) { io.out(h[0] + ' (' + h[1] + ') open\n'); return 0; } io.err('nc: ' + (t && t.why === 'dns' ? "bad address '" + h[0] + "'" : t && t.why === 'timeout' ? h[0] + ' (' + h[1] + '): Connection timed out' : h[0] + ' (' + h[1] + '): Connection refused') + '\n'); return 1; },
      pg_isready: function (a, io) { var ok = proc && proc.isDb && proc.isReadyToListen(); io.out('/var/run/postgresql:5432 - ' + (ok ? 'accepting connections' : 'no response') + '\n'); return ok ? 0 : 2; },
      psql: function (a, io) { var f = OPS.flags(a, { c: 'c', U: 'U', h: 'h', d: 'd' }, ['t', 'A']); var db = proc && proc.isDb ? proc : null; if (f.h || f._[0]) { var u = OPS.dbUrl(f._[0]) || { host: f.h, port: 5432 }, t = s.connect && s.connect(u.host, u.port); db = t && t.proc; } if (!db || !db.tables) OPS.fail('psql: error: connection to server failed: Connection refused', 2); var r = OPS.psql(db, f.c || io.in); if (f.t) r = r.split('\n').slice(2).filter(function (l) { return l && !/^\(\d+ rows?\)/.test(l); }).join('').trim(); io.out(r.replace(/\n?$/, '\n')); },
      pg_dump: function (a, io) {
        var f = OPS.flags(a, { U: 'U', h: 'h', d: 'd', f: 'f', F: 'F' }, ['clean', 'if-exists']), db = proc && proc.isDb ? proc : null; if (f.h) { var t = s.connect && s.connect(f.h, 5432); db = t && t.proc; }
        if (!db || !db.tables) OPS.fail('pg_dump: error: connection to server failed: Connection refused');
        var o = '-- PostgreSQL database dump\n\n'; Object.keys(db.tables).forEach(function (n) {
          var T = db.tables[n], C = T.cols || Object.keys(T[0] || {}); if (f.clean) o += 'DROP TABLE IF EXISTS ' + n + ';\n';
          o += 'CREATE TABLE ' + n + ' (' + C.map(function (c) { return c + ((T.auto || ['id']).indexOf(c) >= 0 ? ' serial' : typeof (T[0] || {})[c] === 'number' ? ' numeric' : ' text') + ((T.must || []).indexOf(c) >= 0 ? ' NOT NULL' : ''); }).join(', ') + ');\n';
          T.forEach(function (r) { o += 'INSERT INTO ' + n + ' (' + C.join(', ') + ') VALUES (' + C.map(function (c) { return r[c] === null || r[c] === undefined ? 'NULL' : typeof r[c] === 'number' ? r[c] : "'" + String(r[c]).replace(/'/g, "''") + "'"; }).join(', ') + ');\n'; });
        }); o += '\n-- PostgreSQL database dump complete\n'; if (f.f) box.write(f.f, o); else io.out(o);
      },
      node: function (a, io) { var c = a[a.indexOf('-e') + 1] || '', m = /fetch\('([^']+)'\)/.exec(c); if (a[0] === '--version') { io.out('v24.12.0\n'); return 0; } if (m) { var q = { code: 0 }; q.code = OPS.curl(['-s', '-f', m[1]], { out: function () { }, err: function () { } }, box, s); return q.code ? 1 : 0; } if (/\.js$/.test(a[0] || '')) { io.out('done\n'); } return 0; },
      kill: function (a, io) { if (proc && a.indexOf('1') >= 0) proc.signal(/KILL|9/.test(a[0]) ? 'SIGNOOP' : 'SIGTERM'); },
      tr: OPS.commands.tr, free: function (a, io) { io.out('              total   used\nMem:           ' + (s.mem || 7900) + '    ' + Math.round((proc || {}).mem || 5) + '  (Mi)\n'); } };
    Object.keys(own).forEach(function (k) { if (!own[k]) delete own[k]; });
    box.command = function (args, io) { var n = args[0].split('/').pop(); if (own[n]) { try { return own[n].call(box, args.slice(1), io, box) || 0; } catch (e) { if (e && e.ops) { io.err(e.ops); return e.code || 1; } throw e; } } if (OUTSIDE.test(n) || !OPS.commands[n]) { io.err('sh: ' + args[0] + ': not found\n'); return 127; } return OPS.World.prototype.command.call(box, args, io); };
    box.last = 0;
    return OPS.World.prototype.exec.call(box, line, box.env, null, { in: s.stdin });
  };
})();
