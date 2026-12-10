/*
 * Packs Pyodide (CPython compiled to WebAssembly) into plain .js files so the
 * Python course runs offline straight from the folder (file://), where a
 * browser will not let a page fetch() a .wasm or .zip file.
 *
 *   npm pack pyodide@0.29.5 && tar xzf pyodide-0.29.5.tgz
 *   node tools/build-pyodide.js package
 *
 * Writes python/vendor/pyodide/py-*.js. Each file adds one entry to
 * window.PY_ASSETS: text files as strings, binary files as base64.
 */
const fs = require('fs');
const path = require('path');

const src = process.argv[2];
if (!src) { console.error('usage: node tools/build-pyodide.js <unpacked pyodide npm package dir>'); process.exit(1); }
const out = path.join(__dirname, '..', 'python', 'vendor', 'pyodide');
fs.mkdirSync(out, { recursive: true });
const version = JSON.parse(fs.readFileSync(path.join(src, 'package.json'), 'utf8')).version;

const files = [
  ['pyodide.js', 'py-loader.js', 'text'],
  ['pyodide.asm.js', 'py-asm.js', 'text'],
  ['pyodide-lock.json', 'py-lock.js', 'text'],
  ['pyodide.asm.wasm', 'py-wasm.js', 'base64'],
  ['python_stdlib.zip', 'py-stdlib.js', 'base64']
];
for (const [name, target, kind] of files) {
  const buf = fs.readFileSync(path.join(src, name));
  const value = kind === 'text' ? JSON.stringify(buf.toString('utf8')) : JSON.stringify(buf.toString('base64'));
  const body = '/* Pyodide ' + version + ' (MPL-2.0): ' + name + ', packed by tools/build-pyodide.js. Do not edit. */\n' +
    '(window.PY_ASSETS = window.PY_ASSETS || {})[' + JSON.stringify(name) + '] = { kind: ' + JSON.stringify(kind) + ', data: ' + value.replace(/<\/script/gi, '<\\/script') + ' };\n';
  fs.writeFileSync(path.join(out, target), body);
  console.log(target.padEnd(14), (body.length / 1e6).toFixed(2) + ' MB');
}
fs.writeFileSync(path.join(out, 'VERSION'), version + '\n');
