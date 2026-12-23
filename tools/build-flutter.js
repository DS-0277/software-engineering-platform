/*
 * Packs the Flutter toolchain for the browser into frameworks-libraries-tools/flutter/vendor/ as plain
 * scripts, so Chapter 25 also works without internet and from a double-clicked file.
 *
 *   1. Install Flutter (stable) and download the package "dartpad" from pub.dev.
 *   2. In that package:  dart run dartpad setup flutter --flutter-root <flutter> --no-use-cdn -o <sdk>
 *   3. In any project that depends on the packages in EXTRA below:  flutter pub get
 *   4. node tools/build-flutter.js <sdk> <flutter> [pub cache, default ~/.pub-cache]
 *
 * The files are the Dart and Flutter teams' own DartPad toolchain and the packages' own source. Left out: source
 * that is already compiled into the framework file, tests and examples. Everything the course adds happens in
 * flutter/flengine.js.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');
const [sdk, flutter, cache = path.join(os.homedir(), '.pub-cache')] = process.argv.slice(2);
if (!sdk || !flutter) { console.log('Usage: node tools/build-flutter.js <dartpad flutter sdk> <flutter> [pub cache]'); process.exit(1); }
const out = path.join(__dirname, '..', 'frameworks-libraries-tools', 'flutter', 'vendor');
const EXTRA = ['flutter_riverpod', 'riverpod', 'state_notifier', 'flutter_bloc', 'bloc', 'provider', 'nested', 'go_router', 'logging', 'http', 'http_parser', 'typed_data', 'uuid', 'fixnum', 'crypto'];

const gz = (buf) => zlib.gzipSync(buf, { level: 9 }).toString('base64');
const read = (f) => fs.readFileSync(path.join(sdk, f));
function pack(file, name, value) {
  fs.writeFileSync(path.join(out, file), '(window.FL_ASSETS = window.FL_ASSETS || {})[' + JSON.stringify(name) + '] = ' + JSON.stringify(value).replace(/<\/script/gi, '<\\/script') + ';\n');
  console.log(file.padEnd(20) + (fs.statSync(path.join(out, file)).size / 1048576).toFixed(1) + ' MB');
}

// the compiler's file system: Flutter's libraries in compiled form, and the packages the lessons use
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'build-flutter-'));
const tree = path.join(work, 'tree'), hosted = 'pub-cache/hosted/pub.dev';
fs.mkdirSync(tree);
execFileSync('tar', ['xf', path.resolve(sdk, 'sdk.tar'), '-C', tree], { stdio: ['ignore', 'ignore', 'ignore'] });
const from = path.join(cache, 'hosted', 'pub.dev'), all = fs.readdirSync(from), picked = [];
EXTRA.forEach((p) => {
  const dir = all.filter((d) => new RegExp('^' + p + '-\\d').test(d)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).pop();
  if (!dir) throw new Error('Not in the pub cache: ' + p);
  picked.push(dir);
  fs.cpSync(path.join(from, dir), path.join(tree, hosted, dir), { recursive: true });
});
const compiled = ['sdk/packages/flutter', 'sdk/packages/flutter_localizations', 'sdk/packages/flutter_driver', 'sdk/packages/fuchsia_remote_debug_protocol']
  .concat(fs.readdirSync(path.join(tree, hosted)).filter((d) => /^(material_ui|cupertino_ui)-/.test(d)).map((d) => hosted + '/' + d));
const skip = compiled.map((d) => '--exclude=' + d + '/lib/*').concat(['--exclude=sdk/bin/cache/pkg/sky_engine/lib/*', '--exclude=sdk/bin/cache/dart-sdk/lib/html/*'])
  .concat(fs.readdirSync(path.join(tree, hosted)).flatMap((d) => ['extension', 'example', 'test', 'doc', 'tool', 'benchmark', 'CHANGELOG.md', 'README.md'].map((x) => '--exclude=' + hosted + '/' + d + '/' + x)));
execFileSync('tar', ['cf', path.join(work, 'sdk.tar'), '--sort=name', '--mtime=2026-01-01', '--owner=0', '--group=0'].concat(skip, ['-C', tree], fs.readdirSync(tree)));

fs.mkdirSync(out, { recursive: true });
const fonts = path.join(flutter, 'bin', 'cache', 'artifacts', 'material_fonts');
const font = (f) => gz(fs.readFileSync(path.join(fonts, f)));
pack('fl-worker.js', 'worker', { js: read('worker.js').toString(), version: JSON.parse(read('version.json')), packages: picked });
pack('fl-compiler.js', 'compiler', gz(read('worker.wasm')));
pack('fl-libraries.js', 'libraries', gz(fs.readFileSync(path.join(work, 'sdk.tar'))));
pack('fl-runtime.js', 'runtime', { sandbox: read('sandbox.js').toString(), loader: gz(read('sandbox_runtime.js')), sdk: gz(read('dart_sdk.js')) });
pack('fl-framework.js', 'framework', gz(read('flutter_web.js')));
pack('fl-canvas.js', 'canvas', {
  js: read('canvaskit/chromium/canvaskit.js').toString(), wasm: gz(read('canvaskit/chromium/canvaskit.wasm')),
  files: {
    'fonts/MaterialIcons-Regular.otf': gz(read('assets/fonts/MaterialIcons-Regular.otf')),
    'packages/cupertino_icons/assets/CupertinoIcons.ttf': gz(read('assets/packages/cupertino_icons/assets/CupertinoIcons.ttf')),
    'shaders/ink_sparkle.frag': gz(read('assets/shaders/ink_sparkle.frag')), 'shaders/stretch_effect.frag': gz(read('assets/shaders/stretch_effect.frag')),
    'packages/material_ui/shaders/ink_sparkle.frag': gz(read('assets/packages/material_ui/shaders/ink_sparkle.frag')),
    'fonts/Roboto-Regular.ttf': font('Roboto-Regular.ttf'), 'fonts/Roboto-Medium.ttf': font('Roboto-Medium.ttf'), 'fonts/Roboto-Bold.ttf': font('Roboto-Bold.ttf')
  }
});
console.log('Packages: ' + picked.join(', ') + '\nWork folder (can be deleted): ' + work);
