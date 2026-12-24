/*
 * Builds the real Compose Multiplatform apps of the Kotlin Multiplatform chapter (Frameworks course, Chapter 27).
 *
 *   node tools/build-kmp.js <empty work folder> [--check]      needs Java 21 and Gradle 8.14 or newer on the PATH, and the internet the first time
 *
 * 1. copies tools/kmp/ (the Gradle project) into the work folder and writes every version of every app in
 *    frameworks-libraries-tools/kmp/compose/apps.js as a Kotlin package of its own (v.first_0000 and so on)
 * 2. compiles them for the iPhone, for the JVM and for the browser: one mistake in any version stops the build
 * 3. packs the browser build into frameworks-libraries-tools/kmp/compose/vendor/ as JavaScript files, so it also runs from file://
 *    (--check: stops after compiling for the iPhone and the JVM, and packs nothing)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

const work = path.resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('usage: node tools/build-kmp.js <work folder> [--check]'); process.exit(1); }
const root = path.join(__dirname, '..'), course = path.join(root, 'frameworks-libraries-tools');
const W = { LESSONS: [] };
const ctx = vm.createContext({ window: W });
['lessons/00-fw-kit.js', 'kmp/compose/apps.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(course, f), 'utf8'), ctx, { filename: f }));

fs.cpSync(path.join(__dirname, 'kmp'), work, { recursive: true });
const src = path.join(work, 'shared/src/commonMain/kotlin/v');
fs.rmSync(src, { recursive: true, force: true });
const all = [];
W.KMPAPPS.forEach((app) => W.KMPAPP.versions(app).forEach((picks) => {
  const key = W.KMPAPP.key(app, picks), dir = path.join(src, key);
  fs.mkdirSync(dir, { recursive: true });
  all.push(key);
  const head = 'package v.' + key + '\n\n' + app.imports.map((i) => 'import ' + i).join('\n') + '\n\n';
  const expects = [];
  app.files.forEach((f) => {
    let code = W.KMPAPP.fill(app, f.code, picks);
    if (/^@Composable expect fun/m.test(code)) { // both phones in one program: the declaration picks one while it runs
      code = code.replace(/^@Composable expect fun (\w+)\((.*)\)$/gm, (m, name, args) => {
        expects.push(name);
        const names = args.match(/\w+(?=\s*:)/g).join(', ');
        return `@Composable fun ${name}(${args}) { if (host.ios) ${name}Ios(${names}) else ${name}Android(${names}) }`;
      });
    }
    const side = /^iosMain/.test(f.name) ? 'Ios' : /^androidMain/.test(f.name) ? 'Android' : '';
    if (side) code = code.replace(/\bactual fun (\w+)/g, (m, name) => 'fun ' + name + side);
    fs.writeFileSync(path.join(dir, f.name.replace(/^\w+Main\//, '').replace(/\//g, '_')), head + code);
  });
  if (app.hidden) fs.writeFileSync(path.join(dir, 'Hidden.kt'), head + app.hidden + '\n');
}));
fs.writeFileSync(path.join(src, 'All.kt'), 'package v\n\nimport androidx.compose.runtime.Composable\n\n@Composable\nfun App(version: String) {\n    when (version) {\n' + all.map((k) => `        "${k}" -> v.${k}.App()`).join('\n') + '\n    }\n}\n');
console.log(all.length + ' versions of ' + W.KMPAPPS.length + ' apps');

function gradle(...tasks) {
  const r = spawnSync('gradle', ['--console=plain', ...tasks], { cwd: work, encoding: 'utf8', maxBuffer: 1 << 28 });
  const text = r.stdout + r.stderr;
  if (r.status) { console.error((text.match(/^e: .*/gm) || [text.slice(-3000)]).slice(0, 40).join('\n')); process.exit(1); }
  console.log(tasks.join(' ') + ': ' + (/BUILD SUCCESSFUL in (.*)/.exec(text) || [])[1]);
}
if (process.argv.includes('--check')) { gradle(':shared:compileKotlinIosArm64', ':shared:compileKotlinJvm'); process.exit(0); }
gradle(':shared:compileKotlinIosArm64', ':shared:compileKotlinJvm', ':shared:wasmJsBrowserDistribution');

const dist = path.join(work, 'shared/build/dist/wasmJs/productionExecutable'), out = path.join(course, 'kmp/compose/vendor');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const files = [];
(function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (!/\.(map|txt|html)$/.test(e.name)) files.push(p); }); })(dist);
const packed = {};
files.forEach((p) => { // the small ones (pictures, texts, the loader) go into one file
  const name = path.relative(dist, p).split(path.sep).join('/'), data = zlib.gzipSync(fs.readFileSync(p), { level: 9 });
  const file = /\.wasm$/.test(name) ? (data.length > 2.5e6 ? 'skiko.js' : 'apps.js') : 'rest.js';
  packed[file] = (packed[file] || '') + '(self.KMP_FILES=self.KMP_FILES||{})[' + JSON.stringify(name) + ']="' + data.toString('base64') + '";\n';
});
Object.keys(packed).forEach((file) => { fs.writeFileSync(path.join(out, file), packed[file]); console.log(file, (packed[file].length / 1024).toFixed(0) + ' KB'); });
// the key of every version inside, so that tests/verify-kmp.js notices apps.js that was changed without a new build
fs.writeFileSync(path.join(out, 'list.js'), '(self.KMP_FILES=self.KMP_FILES||{}).list=' + JSON.stringify(Object.keys(packed)) + ';\nself.KMP_BUILT=' + JSON.stringify(W.KMPAPP.stamp()) + ';\n');
