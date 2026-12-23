/*
 * Packs the Dart compiler for the browser into dart/vendor/ as plain scripts, so the course also
 * works from a double-clicked file.
 *
 *   git clone https://github.com/live-codes/browser-dart
 *   node tools/build-dart.js path/to/browser-dart
 *
 * The files are the Dart team's own DartPad toolchain (pub.dev/packages/dartpad), unmodified: they
 * are only stored as text. Everything the course adds happens in dart/dtengine.js.
 */
const fs = require('fs');
const path = require('path');
const from = process.argv[2];
if (!from) { console.log('Usage: node tools/build-dart.js path/to/browser-dart'); process.exit(1); }
const src = path.join(from, 'dist', 'dart'), out = path.join(__dirname, '..', 'dart', 'vendor');
const read = (f) => fs.readFileSync(path.join(src, f));
function pack(file, name, value) {
  fs.writeFileSync(path.join(out, file), '(window.DT_ASSETS = window.DT_ASSETS || {})[' + JSON.stringify(name) + '] = ' + JSON.stringify(value).replace(/<\/script/gi, '<\\/script') + ';\n');
  console.log(file.padEnd(28) + (fs.statSync(path.join(out, file)).size / 1048576).toFixed(1) + ' MB');
}
fs.mkdirSync(out, { recursive: true });
pack('dart-worker.js', 'worker', { mjs: read('worker.mjs').toString(), js: read('worker.js').toString() });
pack('dart-compiler.js', 'compiler', read('worker.wasm.gz').toString('base64'));
pack('dart-libraries.js', 'libraries', read('sdk.tar.gz').toString('base64'));
pack('dart-runtime.js', 'runtime', { loader: read('ddc_module_loader.js').toString(), sdk: read('dart_sdk.js.gz').toString('base64') });
