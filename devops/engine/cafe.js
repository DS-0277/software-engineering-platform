/*
 * cafe.js: Harbour Café as a starting point for the consoles, so that lessons need not repeat it.
 *   CAFE.repo({ 'file': 'text' or null }, more)   the git option of a world: the café's code with one first commit
 *   CAFE.wf(text)                                  { '.github/workflows/ci.yml': text }
 */
(function () {
  'use strict';
  var C = window.CAFE = {}, dep = { express: '^5.1.0' }, dev = { eslint: '^9.30.0', vite: '^8.0.0' };
  C.app = {
    'package.json': JSON.stringify({ name: 'harbour-cafe', version: '1.4.0', private: true, scripts: { lint: 'eslint .', test: 'node --test', build: 'vite build', start: 'node src/server.js' }, dependencies: dep, devDependencies: dev }, null, 2) + '\n',
    'package-lock.json': JSON.stringify({ name: 'harbour-cafe', lockfileVersion: 3, packages: { '': { dependencies: dep, devDependencies: dev } } }, null, 2) + '\n',
    'src/price.js': "// the total of an order, with ten percent off from five pieces on\nfunction total(price, count) {\n  const sum = price * count;\n  return count >= 5 ? sum * 0.9 : sum;\n}\n\nmodule.exports = { total };\n",
    'test/price.test.js': "// #secs 12\nconst test = require('node:test');\nconst assert = require('node:assert');\nconst { total } = require('../src/price');\n\ntest('two buns cost twice as much', () => {\n  assert.equal(total(3, 2), 6);\n});\n\ntest('five pieces are ten percent cheaper', () => {\n  assert.equal(total(10, 5), 45);\n});\n",
    'index.html': '<!doctype html>\n<title>Harbour Cafe</title>\n<h1>Harbour Cafe</h1>\n',
    '.gitignore': 'node_modules/\ndist/\n'
  };
  C.files = function (more) { var f = Object.assign({}, C.app, more); Object.keys(f).forEach(function (k) { if (f[k] === null) delete f[k]; }); return f; };
  // the café's API (server.js, worker.js, db.js, ...), for everything with containers
  C.api = function (more) { return OPS.apiFiles(more); };
  C.repo = function (more, o) { return Object.assign({ user: 'maya', log: [['Start the café', C.files(more)]] }, o); };
  C.wf = function (t, name) { var o = {}; o['.github/workflows/' + (name || 'ci.yml')] = t; return o; };
  // the usual first half of a job
  C.setup = '      - uses: actions/checkout@v6\n      - uses: actions/setup-node@v6\n        with:\n          node-version: 24\n          cache: npm\n      - run: npm ci\n';
  // objects for a cluster. CAFE.db: the database with its service; CAFE.k(name, image, { replicas, port, svc, env, ns, pod, spec })
  C.k = function (n, img, o) {
    o = o || {}; var port = o.port || (/web/.test(n) ? 8080 : 3000), c = Object.assign({ name: n, image: img, ports: [{ containerPort: port }] }, o.env ? { env: Object.keys(o.env).map(function (k) { return { name: k, value: o.env[k] }; }) } : {}, o.box), m = Object.assign({ name: n, labels: { app: n } }, o.ns ? { namespace: o.ns } : {});
    var d = { apiVersion: 'apps/v1', kind: 'Deployment', metadata: m, spec: Object.assign({ replicas: o.replicas || 1, selector: { matchLabels: { app: n } }, template: { metadata: { labels: Object.assign({ app: n }, o.labels) }, spec: Object.assign({ containers: [c] }, o.pod) } }, o.spec) };
    return JSON.stringify(d) + '\n---\n' + JSON.stringify({ apiVersion: 'v1', kind: 'Service', metadata: m, spec: Object.assign({ selector: { app: n }, ports: [{ port: o.svc || 80, targetPort: port }] }, o.type ? { type: o.type } : {}) }) + '\n';
  };
  C.dbUrl = 'postgres://postgres:sesame@db/postgres';
  C.db = C.k('db', 'postgres:18', { port: 5432, svc: 5432, env: { POSTGRES_PASSWORD: 'sesame' } });
  // a door to the outside, and guests who keep asking for the menu
  C.guests = function (rps, path) { return { dns: { 'cafe.example': '203.0.113.10' }, visitors: { url: 'http://cafe.example' + (path || '/menu'), rps: rps || 20 } }; };
  C.kapi = function (v, o) { o = o || {}; return C.k('api', 'ghcr.io/harbour/api:' + (v || '1.5.0'), Object.assign({}, o, { env: Object.assign({ DATABASE_URL: C.dbUrl }, o.env) })); };
})();
