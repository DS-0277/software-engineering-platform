/*
 * kotlin-host.js: the Kotlin compiler and program runner for the tests (Node 22 or
 * newer). verify-kotlin.js starts a few of these as child processes, so an endless
 * loop in a program can be stopped. It uses the same files as the browser.
 *
 * Messages in:  { id, code, tests, inputs }   out: { id, res }
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');

const dir = path.join(__dirname, '..', 'kotlin');
function asset(file) {
  const ctx = { self: {} };
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'vendor', file), 'utf8'), ctx);
  return Object.values(ctx.self.KT_ASSETS)[0];
}
vm.runInThisContext(fs.readFileSync(path.join(dir, 'ktengine.js'), 'utf8'), { filename: 'ktengine.js' });

let host = null;
const on = {};
function init(base64) {
  const answer = JSON.parse(host.call('init', base64, ''));
  if (answer.error) throw new Error(answer.error);
}
const install = (name) => init(zlib.gunzipSync(Buffer.from(asset(`kotlin-lib-${name}.js`), 'base64')).toString('base64'));
function library(name, wanted) {
  if (Boolean(on[name]) === wanted) return;
  if (wanted) install(name); else init(globalThis.__ktSwitchOff(name));
  on[name] = wanted;
}
async function start() {
  const meta = asset('kotlin-meta.js');
  const parts = [];
  for (let i = 1; i <= meta.parts; i++) parts.push(Buffer.from(asset(`kotlin-compiler-${i}.js`), 'base64'));
  const wasm = globalThis.__ktInstall(zlib.gunzipSync(Buffer.concat(parts)), meta.libOffset);
  let src = asset('kotlin-loader.js');
  src = src.slice(0, src.indexOf('// Appended by the build'))
    .replace('GraalVM.run(load_cmd_args(),config)', "GraalVM.run([],Object.assign(config,{wasm_path:'compiler.wasm'}))");
  // the loader picks its Node path here, so hand it the bytes when it reads the file
  const fakeFs = Object.assign({}, fs, { readFileSync: () => wasm, readFile: (p, o, cb) => (cb || o)(null, wasm), promises: { readFile: async () => wasm } });
  const req = (name) => (/^(node:)?fs$/.test(name) ? fakeFs : /^(node:)?fs\/promises$/.test(name) ? fakeFs.promises : require(name));
  vm.runInThisContext('(function (require) {' + src + '\n})', { filename: 'kotlin-loader.js' })(req);
  while (!globalThis.kotlinCompilerHost) await new Promise((r) => setTimeout(r, 20));
  host = globalThis.kotlinCompilerHost;
  install('stdlib');
}

function run(m) {
  const p = globalThis.__ktPrepare(m.code, m.tests || '', m);
  library('coroutines', p.coroutines);
  library('test', p.kotlinTest);
  const answer = JSON.parse(host.call('compile', p.source, ''));
  const info = globalThis.__ktExplain(answer, p);
  if (info.error) return { logs: [], results: [], error: info.error, warnings: info.warnings, ranTests: false };
  const res = globalThis.__ktRun(answer.files, { tests: Boolean(m.tests), inputs: m.inputs || [], source: p.code });
  res.warnings = info.warnings;
  return res;
}

if (process.send) {
  const ready = start();
  process.on('message', async (m) => {
    try { await ready; process.send({ id: m.id, res: run(m) }); }
    catch (e) { process.send({ id: m.id, res: { logs: [], results: [], error: 'HOST: ' + (e.stack || e), ranTests: false } }); }
  });
} else module.exports = { start, run };
