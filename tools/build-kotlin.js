/*
 * Packs the real Kotlin compiler (K2, built to WebAssembly) and its libraries into
 * plain .js files so the Kotlin course runs offline straight from the folder
 * (file://), where a page cannot fetch() files.
 *
 *   git clone https://github.com/live-codes/browser-kotlin      (the compiler image)
 *   download the .klib files listed in LIBS from repo1.maven.org into one folder
 *   node tools/build-kotlin.js <browser-kotlin/packages/kotlin-wasm> <klib folder>
 *
 * Writes kotlin/vendor/: kotlin-compiler-N.js (gzip parts as base64), kotlin-loader.js,
 * kotlin-lib-<name>.js, and the licence files. The compiler's bytes are not changed.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const [pkg, klibs] = process.argv.slice(2);
if (!pkg || !klibs) { console.error('usage: node tools/build-kotlin.js <kotlin-wasm package dir> <klib dir>'); process.exit(1); }
const out = path.join(__dirname, '..', 'kotlin', 'vendor');
fs.mkdirSync(out, { recursive: true });
const assets = path.join(pkg, 'assets');
const manifest = JSON.parse(fs.readFileSync(path.join(assets, 'kotlin-assets.json'), 'utf8'));

// the folder each library is unpacked into (see __ktInstall in kotlin/ktengine.js)
const UP = '../'.repeat(14);
const LIBS = {
  coroutines: [['kotlinx-coroutines-core-wasm-js-1.11.0.klib', UP + 'b/'], ['atomicfu-wasm-js-0.33.0.klib', UP + 'c/']],
  test: [['kotlin-test-wasm-js-2.5.0.klib', UP + 'd/']]
};

/* the archive format the compiler reads: count, then name, size, bytes */
function readArchive(buf) {
  let p = 4;
  const files = [];
  for (let n = buf.readInt32BE(0); n > 0; n--) {
    const len = buf.readUInt16BE(p); const name = buf.toString('utf8', p + 2, p + 2 + len); p += 2 + len;
    const size = buf.readInt32BE(p); files.push([name, buf.subarray(p + 4, p + 4 + size)]); p += 4 + size;
  }
  return files;
}
function writeArchive(files) {
  const head = Buffer.alloc(4); head.writeInt32BE(files.length);
  const bufs = [head];
  files.forEach(([name, data]) => {
    const n = Buffer.from(name), a = Buffer.alloc(2), b = Buffer.alloc(4);
    a.writeUInt16BE(n.length); b.writeInt32BE(data.length);
    bufs.push(a, n, b, data);
  });
  return Buffer.concat(bufs);
}
/* a .klib is a zip file */
function readZip(buf) {
  let end = buf.length - 22;
  while (buf.readUInt32LE(end) !== 0x06054b50) end--;
  let p = buf.readUInt32LE(end + 16);
  const files = [];
  for (let n = buf.readUInt16LE(end + 10); n > 0; n--) {
    const method = buf.readUInt16LE(p + 10), packed = buf.readUInt32LE(p + 20), nameLen = buf.readUInt16LE(p + 28);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen), at = buf.readUInt32LE(p + 42);
    const start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28);
    const raw = buf.subarray(start, start + packed);
    if (!name.endsWith('/')) files.push([name, method ? zlib.inflateRawSync(raw) : raw]);
    p += 46 + nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return files;
}

function write(name, key, value) {
  fs.writeFileSync(path.join(out, name), `(self.KT_ASSETS = self.KT_ASSETS || {})[${JSON.stringify(key)}] = ${value};\n`);
  console.log(name, Math.round(fs.statSync(path.join(out, name)).size / 1e5) / 10 + ' MB');
}
const pack = (files) => JSON.stringify(zlib.gzipSync(writeArchive(files), { level: 9 }).toString('base64'));

const gz = Buffer.concat(manifest.compiler.parts.map((f) => fs.readFileSync(path.join(assets, f))));
const wasm = zlib.gunzipSync(gz);
const libOffset = wasm.indexOf('lib/stdlib');
if (libOffset < 0 || wasm.indexOf('lib/stdlib', libOffset + 1) >= 0) throw new Error('the compiler image has a new shape: check __ktInstall');
const PARTS = 5, size = Math.ceil(gz.length / PARTS / 3) * 3;
for (let i = 0; i < PARTS; i++) write(`kotlin-compiler-${i + 1}.js`, 'compiler' + (i + 1), JSON.stringify(gz.subarray(i * size, (i + 1) * size).toString('base64')));

const start = 'GraalVM.run(load_cmd_args(),config)';
let loader = fs.readFileSync(path.join(assets, 'kotlin-compiler-image.js'), 'utf8');
if (!loader.includes(start)) throw new Error('the compiler loader has a new shape');
write('kotlin-loader.js', 'loader', JSON.stringify(loader).replace(/<\/script/gi, '<\\/script'));
write('kotlin-meta.js', 'meta', JSON.stringify({ version: '2.5.0', build: JSON.parse(fs.readFileSync(path.join(pkg, 'toolchain.lock.json'), 'utf8')).compiler.version, parts: PARTS, libOffset, libs: Object.keys(LIBS) }));

const std = readArchive(zlib.gunzipSync(fs.readFileSync(path.join(assets, manifest.stdlib.file))));
write('kotlin-lib-stdlib.js', 'lib-stdlib', pack(std.map(([n, b]) => ['../../../../a/' + n, b])));
Object.keys(LIBS).forEach((name) => {
  const files = [];
  LIBS[name].forEach(([file, dir]) => readZip(fs.readFileSync(path.join(klibs, file))).forEach(([n, b]) => files.push([dir + n, b])));
  write(`kotlin-lib-${name}.js`, 'lib-' + name, pack(files));
});

const lic = path.join(out, 'licenses');
fs.mkdirSync(lic, { recursive: true });
fs.copyFileSync(path.join(pkg, 'LICENSE'), path.join(lic, 'kotlin-wasm-LICENSE.txt'));
fs.copyFileSync(path.join(pkg, 'NOTICE'), path.join(lic, 'kotlin-wasm-NOTICE.txt'));
fs.copyFileSync(path.join(pkg, 'THIRD-PARTY-NOTICES.md'), path.join(lic, 'THIRD-PARTY-NOTICES.md'));
fs.readdirSync(path.join(pkg, 'licenses')).filter((f) => f.startsWith('GraalVM')).forEach((f) => fs.copyFileSync(path.join(pkg, 'licenses', f), path.join(lic, f)));
