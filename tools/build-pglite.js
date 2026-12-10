/*
 * Packs PGlite (PostgreSQL compiled to WebAssembly) into one plain .js file so
 * the SQL course's PostgreSQL mode runs offline from the folder (file://).
 *
 *   mkdir pg && cd pg && npm init -y && npm i esbuild @electric-sql/pglite@0.6.3
 *   node ../tools/build-pglite.js node_modules
 *
 * Writes sql/vendor/pglite.js:
 *   window.SQL_ASSETS.postgres = { version, lib: '<PGlite as a plain script>',
 *     wasm, initdb, data: '<base64 of the gzipped pglite.wasm, initdb.wasm, pglite.data>' }
 * The page only loads it when a learner switches to PostgreSQL.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const mods = process.argv[2];
if (!mods) { console.error('usage: node tools/build-pglite.js <node_modules dir with esbuild and @electric-sql/pglite>'); process.exit(1); }
const esbuild = require(path.resolve(mods, 'esbuild'));
const pkg = path.resolve(mods, '@electric-sql', 'pglite');
const dist = path.join(pkg, 'dist');
const version = JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8')).version;

const built = esbuild.buildSync({
  stdin: { contents: "export { PGlite } from '@electric-sql/pglite';", resolveDir: path.resolve(mods, '..'), loader: 'js' },
  bundle: true, format: 'iife', globalName: 'PGliteLib', platform: 'browser', minify: true, write: false,
  external: ['node:*', 'fs', 'fs/promises', 'path', 'crypto', 'zlib', 'url', 'ws'],
  define: { 'import.meta.url': '"file:///pglite/"' },
  logLevel: 'error'
});
const lib = built.outputFiles[0].text + '\nself.PGliteLib = PGliteLib;\n';
const gz = (f) => zlib.gzipSync(fs.readFileSync(path.join(dist, f)), { level: 9 }).toString('base64');
const safe = (s) => JSON.stringify(s).replace(/<\/script/gi, '<\\/script');
const out = path.join(__dirname, '..', 'sql', 'vendor');
fs.mkdirSync(out, { recursive: true });
const text = '/* PGlite ' + version + ' (PostgreSQL for WebAssembly; Apache-2.0 and the PostgreSQL License, see LICENSE-pglite.txt), packed by tools/build-pglite.js. Do not edit. */\n' +
  '(window.SQL_ASSETS = window.SQL_ASSETS || {}).postgres = {\n  version: ' + safe(version) + ',\n  lib: ' + safe(lib) +
  ',\n  wasm: ' + safe(gz('pglite.wasm')) + ',\n  initdb: ' + safe(gz('initdb.wasm')) + ',\n  data: ' + safe(gz('pglite.data')) + '\n};\n';
fs.writeFileSync(path.join(out, 'pglite.js'), text);
fs.copyFileSync(path.join(pkg, 'LICENSE'), path.join(out, 'LICENSE-pglite.txt'));
console.log('sql/vendor/pglite.js', (text.length / 1e6).toFixed(2) + ' MB, PGlite', version);
