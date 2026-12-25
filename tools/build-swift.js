/*
 * Packs the Swift compiler for the browser into swift/vendor/ as plain scripts, so the course also works
 * from a double-clicked file, and compiles the course's own modules (swift/support/) with it.
 *
 *   npm pack @live-codes/swift-wasm@0.1.0 && tar xzf live-codes-swift-wasm-0.1.0.tgz
 *   npm install @bjorn3/browser_wasi_shim@0.4.2 esbuild
 *   node tools/build-swift.js path/to/package path/to/node_modules
 *
 * What changes on the way: debug information is cut off the compiler, and files that the course never
 * needs (C++, Foundation's parts, other modules, documentation) are left out of the library archive.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const [from, modules] = process.argv.slice(2);
if (!modules) { console.log('Usage: node tools/build-swift.js path/to/package path/to/node_modules'); process.exit(1); }
const course = path.join(__dirname, '..', 'swift'), out = path.join(course, 'vendor');
require(path.join(course, 'swengine.js'));

function strip(wasm) {                         // drop names and debug sections
  const keep = [wasm.subarray(0, 8)];
  const leb = (i) => { let r = 0, s = 0, b; do { b = wasm[i++]; r += (b & 127) * 2 ** s; s += 7; } while (b & 128); return [r, i]; };
  for (let i = 8; i < wasm.length;) {
    const type = wasm[i], [size, at] = leb(i + 1);
    if (type !== 0) keep.push(wasm.subarray(i, at + size));
    i = at + size;
  }
  return Buffer.concat(keep);
}
function readTar(tar) {
  const files = []; let long = null;
  const str = (a, n) => { let e = a; while (e < a + n && tar[e]) e++; return tar.toString('utf8', a, e); };
  for (let at = 0; at + 512 <= tar.length && tar[at];) {
    const size = parseInt(str(at + 124, 12), 8) || 0, type = String.fromCharCode(tar[at + 156]), body = tar.subarray(at + 512, at + 512 + size), pre = str(at + 345, 155);
    if (type === 'L') long = body.toString().replace(/\0+$/, '');
    else if (type === 'x' || type === 'g') { const m = /\d+ path=(.*)\n/.exec(body.toString()); if (m) long = m[1]; }
    else { if (type === '0' || type === '\0') files.push([(long || (pre ? pre + '/' : '') + str(at, 100)).replace(/^\.\//, ''), body]); long = null; }
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return files;
}
function writeTar(files) {
  const parts = [];
  const head = (name, size, type) => {
    const h = Buffer.alloc(512);
    h.write(name.slice(0, 100), 0); h.write('0000644\0', 100); h.write('0000000\0', 108); h.write('0000000\0', 116); h.write(size.toString(8).padStart(11, '0') + '\0', 124); h.write('00000000000\0', 136);
    h.write('        ', 148); h.write(type, 156); h.write('ustar\0' + '00', 257);
    h.write(h.reduce((a, b) => a + b, 0).toString(8).padStart(6, '0') + '\0 ', 148);
    return h;
  };
  const body = (b) => { parts.push(b, Buffer.alloc((512 - b.length % 512) % 512)); };
  files.forEach(([name, data]) => {
    if (Buffer.byteLength(name) > 100) { const n = Buffer.from(name + '\0'); parts.push(head('././@LongLink', n.length, 'L')); body(n); }
    parts.push(head(name, data.length, '0')); body(Buffer.from(data));
  });
  parts.push(Buffer.alloc(1024));
  return Buffer.concat(parts);
}
const MODULES = 'Core|Swift|_Concurrency|_StringProcessing|_RegexParser|RegexBuilder|Synchronization|Observation|SwiftOnoneSupport|WASILibc|_Builtin_float';
const need = new RegExp('^(swift/lib/swift_static/(wasi/((' + MODULES + ')\\.swiftmodule/[^/]+\\.swiftmodule$|libswift(' + MODULES + ')\\.a$|wasm32/|[^/]*\\.modulemap$|static-)|shims/|clang/(include/[^/]+$|lib/)|[^/]+$)|wasi-sysroot/(include/wasm32-wasip1/(?!c\\+\\+)|include/(?!c\\+\\+|libxml2|wasm32)|lib/wasm32-wasip1/(?!libxml2|libc-printscan|libsetjmp)))');

const t0 = Date.now(), say = (m) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6) + ' s  ' + m);
const read = (f) => zlib.gunzipSync(fs.readFileSync(path.join(from, 'toolchain', f)));
const frontend = strip(read('swift-frontend.wasm.gz')), linker = strip(read('wasm-ld.wasm.gz'));
let library = readTar(read('swift-sysroot-core.tar.gz'));
const before = library.length; library = library.filter(([n]) => need.test(n));
say(`library: ${library.length} of ${before} files, ${(library.reduce((s, f) => s + f[1].length, 0) / 1048576).toFixed(1)} MB`);

const esbuild = require(path.resolve(modules, 'esbuild'));
const shim = esbuild.buildSync({ stdin: { contents: 'export * from "@bjorn3/browser_wasi_shim"', resolveDir: path.dirname(path.resolve(modules)) }, bundle: true, minify: true, format: 'iife', globalName: 'S', write: false }).outputFiles[0].text;
const S = (0, eval)('(function(){' + shim + ';return S})()');
const compiler = globalThis.__swCompiler(S, { frontend: new WebAssembly.Module(frontend), linker: new WebAssembly.Module(linker), sysroot: writeTar(library) });
// the course's modules, compiled once; the module cache that this fills is kept too
const extra = [];
for (const name of ['CourseKit', 'Foundation', 'Testing']) {
  compiler.put('/src/' + name + '.swift', fs.readFileSync(path.join(course, 'support', name + '.swift'), 'utf8'));
  compiler.dir('/tmp');
  const flags = ['-parse-as-library', '-emit-module-path', '/out/' + name + '.swiftmodule', '-Osize'];
  compiler.dir('/out');
  const r = compiler.frontend({ files: ['/src/' + name + '.swift'], extra: flags, name, out: '/out/' + name + '.o' });
  if (r.code) { console.log(r.text.slice(0, 6000), r.trap || ''); process.exit(1); }
  if (r.text) console.log(r.text.slice(0, 1500));
  for (const f of ['.swiftmodule', '.o']) { compiler.put('/sysroot/course/' + name + f, compiler.get('/out/' + name + f)); extra.push(['course/' + name + f, compiler.get('/out/' + name + f)]); }
  say(name + ' compiled');
}
// fill the cache with what the other modules bring in
compiler.put('/src/all.swift', 'import RegexBuilder\nimport Synchronization\nimport Observation\nimport WASILibc\nprint(1)\n');
const all = compiler.frontend({ files: ['/src/all.swift'], name: 'all', out: '/out/all.o' });
if (all.code) { console.log(all.text); process.exit(1); }
(function walk(d, p) { d.contents.forEach((v, k) => { if (v.contents) walk(v, p + k + '/'); else if (/\.pcm$/.test(k)) extra.push([p + k, v.data]); }); })(compiler.dir('/cache'), 'cache/');
library = library.concat(extra);
say('cache: ' + extra.slice(6).map((e) => e[0].split('/').pop() + ' ' + (e[1].length / 1024 | 0) + 'k').join(', '));

fs.readdirSync(out).filter((f) => f.endsWith('.js')).forEach((f) => fs.unlinkSync(path.join(out, f)));
function pack(name, data, size) {
  const b64 = zlib.gzipSync(data, { level: 9 }).toString('base64'), n = Math.ceil(b64.length / size), each = Math.ceil(b64.length / n / 4) * 4;
  for (let i = 0; i < n; i++) {
    const f = 'swift-' + name + '-' + (i + 1) + '.js';
    fs.writeFileSync(path.join(out, f), '(window.SW_ASSETS = window.SW_ASSETS || {})["' + name + '-' + (i + 1) + '"] = "' + b64.slice(i * each, (i + 1) * each) + '";\n');
    say(f.padEnd(26) + (fs.statSync(path.join(out, f)).size / 1048576).toFixed(1) + ' MB');
  }
}
pack('compiler', frontend, 9e6); pack('linker', linker, 9e6); pack('libraries', writeTar(library), 1e7);
fs.writeFileSync(path.join(out, 'swift-wasi.js'), '(window.SW_ASSETS = window.SW_ASSETS || {}).wasi = ' + JSON.stringify(shim).replace(/<\/script/gi, '<\\/script') + ';\n');
