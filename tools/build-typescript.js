/*
 * Packs the TypeScript compiler and its built-in type files (lib.*.d.ts) into
 * plain .js files so the TypeScript course runs offline straight from the
 * folder (file://), where a page cannot fetch() files or start a Worker from
 * a file. The compiler is the last JavaScript-based TypeScript (6.0): the
 * native TypeScript 7 compiler cannot run in a browser, and both check the
 * same language.
 *
 *   npm pack typescript@6.0.3 && tar xzf typescript-6.0.3.tgz
 *   node tools/build-typescript.js package
 *
 * Writes typescript/vendor/ts-compiler.js (window.TS_ASSETS.compiler: the source of
 * typescript.js as a string) and typescript/vendor/ts-libs.js (window.TS_ASSETS.libs:
 * { 'lib.es5.d.ts': '...', ... }, only the files the course's settings need).
 */
const fs = require('fs');
const path = require('path');

const src = process.argv[2];
if (!src) { console.error('usage: node tools/build-typescript.js <unpacked typescript npm package dir>'); process.exit(1); }
const out = path.join(__dirname, '..', 'typescript', 'vendor');
fs.mkdirSync(out, { recursive: true });
const version = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8')).version;
const libDir = path.join(src, 'lib');

// the course's "lib" setting (keep in step with LIBS in typescript/tsengine.js)
const ROOTS = ['lib.es2024.d.ts', 'lib.esnext.disposable.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts', 'lib.dom.asynciterable.d.ts'];
const libs = {};
(function add(list) {
  list.forEach((name) => {
    if (libs[name]) return;
    const text = fs.readFileSync(path.join(libDir, name), 'utf8');
    libs[name] = text;
    const refs = [];
    text.replace(/\/\/\/\s*<reference\s+lib="([^"]+)"/g, (m, lib) => { refs.push('lib.' + lib.toLowerCase() + '.d.ts'); return m; });
    add(refs);
  });
})(ROOTS);

const safe = (s) => JSON.stringify(s).replace(/<\/script/gi, '<\\/script');
const head = (what) => '/* TypeScript ' + version + ' (Apache-2.0, see LICENSE-typescript.txt): ' + what + ', packed by tools/build-typescript.js. Do not edit. */\n';
const compiler = head('typescript.js') + '(window.TS_ASSETS = window.TS_ASSETS || {}).compiler = ' + safe(fs.readFileSync(path.join(libDir, 'typescript.js'), 'utf8')) + ';\n';
const libFile = head(Object.keys(libs).length + ' lib.*.d.ts files') + '(window.TS_ASSETS = window.TS_ASSETS || {}).libs = ' + safe(libs).replace(/","/g, '",\n"') + ';\n';
fs.writeFileSync(path.join(out, 'ts-compiler.js'), compiler);
fs.writeFileSync(path.join(out, 'ts-libs.js'), libFile);
fs.copyFileSync(path.join(src, 'LICENSE.txt'), path.join(out, 'LICENSE-typescript.txt'));
fs.writeFileSync(path.join(out, 'VERSION'), version + '\n');
console.log('ts-compiler.js', (compiler.length / 1e6).toFixed(2) + ' MB');
console.log('ts-libs.js    ', (libFile.length / 1e6).toFixed(2) + ' MB,', Object.keys(libs).length, 'files');
