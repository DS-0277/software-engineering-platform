/*
 * Packs the official SQLite WebAssembly build into one plain .js file so the
 * SQL course runs offline straight from the folder (file://), where a page
 * cannot fetch() files.
 *
 *   npm pack @sqlite.org/sqlite-wasm@3.55.0-build1 && tar xzf sqlite.org-sqlite-wasm-3.55.0-build1.tgz
 *   node tools/build-sqlite.js package
 *
 * Writes sql/vendor/sqlite3.js:
 *   window.SQL_ASSETS.sqlite = { version, glue: '<sqlite3.js source>', wasm: '<base64 of gzipped sqlite3.wasm>' }
 * The glue is the package's ES module turned into a plain script that sets
 * globalThis.sqlite3InitModule. sqlrunner.js runs it in a Web Worker.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const src = process.argv[2];
if (!src) { console.error('usage: node tools/build-sqlite.js <unpacked @sqlite.org/sqlite-wasm package dir>'); process.exit(1); }
const dist = path.join(src, 'dist');
const version = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8')).version;
const glueFile = fs.readdirSync(dist).find((f) => /^sqlite3-bundler-friendly.*\.mjs$/.test(f));
if (!glueFile) throw new Error('sqlite3-bundler-friendly*.mjs not found in ' + dist);

let glue = fs.readFileSync(path.join(dist, glueFile), 'utf8');
glue = glue.replace(/import\.meta\.url/g, '"file:///sqlite3.js"');
const exportLine = /^export \{ (\w+) as \w+ \};?\s*$/m;
const m = glue.match(exportLine);
if (!m) throw new Error('could not find the export line');
glue = '(function () {\n' + glue.replace(exportLine, 'globalThis.sqlite3InitModule = ' + m[1] + ';') + '\n})();\n';

const wasm = zlib.gzipSync(fs.readFileSync(path.join(dist, 'sqlite3.wasm')), { level: 9 }).toString('base64');
const safe = (s) => JSON.stringify(s).replace(/<\/script/gi, '<\\/script');
const out = path.join(__dirname, '..', 'sql', 'vendor');
fs.mkdirSync(out, { recursive: true });
const text = '/* SQLite ' + version + ' for WebAssembly (public domain; see LICENSE-sqlite.md), packed by tools/build-sqlite.js. Do not edit. */\n' +
  '(window.SQL_ASSETS = window.SQL_ASSETS || {}).sqlite = {\n  version: ' + safe(version) + ',\n  glue: ' + safe(glue) + ',\n  wasm: ' + safe(wasm) + '\n};\n';
fs.writeFileSync(path.join(out, 'sqlite3.js'), text);
fs.copyFileSync(path.join(src, 'LICENSE.md'), path.join(out, 'LICENSE-sqlite.md'));
console.log('sql/vendor/sqlite3.js', (text.length / 1e6).toFixed(2) + ' MB, SQLite', version);
