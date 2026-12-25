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
})();
