/*
 * Packs React Native for Web, Expo Router and the libraries the React Native chapter uses into one text string,
 * frameworks-libraries-tools/reactnative/vendor/rn-src.js (window.RN_SRC), so its phones work offline and from file://.
 *
 *   In an empty folder:  npm i --legacy-peer-deps expo@58 esbuild react-native-web zustand @tanstack/react-query react-hook-form
 *                        and the versions that Expo lists in expo/bundledNativeModules.json for: react react-dom react-native expo-router
 *                        react-native-reanimated react-native-worklets react-native-gesture-handler react-native-screens
 *                        react-native-safe-area-context @shopify/flash-list react-native-svg expo-constants expo-linking
 *   node tools/build-reactnative.js <that folder>
 */
const fs = require('fs');
const path = require('path');

const from = path.resolve(process.argv[2] || '');
const mods = path.join(from, 'node_modules');
if (!process.argv[2] || !fs.existsSync(mods)) { console.error('usage: node tools/build-reactnative.js <folder with node_modules>'); process.exit(1); }
const esbuild = require(path.join(mods, 'esbuild'));
const out = path.join(__dirname, '..', 'frameworks-libraries-tools', 'reactnative', 'vendor');
const LIBS = ['react', 'react-dom', 'react-native-web', 'expo-router', 'expo', 'react-native-safe-area-context', 'react-native-screens', 'react-native-reanimated', 'react-native-worklets',
  'react-native-gesture-handler', '@shopify/flash-list', 'react-native-svg', 'zustand', '@tanstack/react-query', 'react-hook-form'];

const web = {
  name: 'web-only',
  setup(b) {
    // parts that only exist on a real phone
    b.onResolve({ filter: /codegenNativeComponent|codegenNativeCommands|TurboModule|NativeSvg\w*Module|^react-native\/|^@react-native\/assets-registry/ }, (a) => ({ path: a.path, namespace: 'nothing' }));
    b.onLoad({ filter: /.*/, namespace: 'nothing' }, () => ({ contents: 'module.exports = () => null; module.exports.default = module.exports; module.exports.getAssetByID = () => null; module.exports.get = () => null; module.exports.getEnforcing = () => new Proxy({}, { get: () => () => {} });' }));
    // the notch and the home bar of the drawn phone
    b.onLoad({ filter: /NativeSafeAreaProvider\.web\.js$/ }, (a) => ({
      contents: fs.readFileSync(a.path, 'utf8').replace('return `${getSupportedEnv()}(safe-area-inset-${side})`;', "return ((window.__INSETS || {})[side] || 0) + 'px';"), loader: 'js', resolveDir: path.dirname(a.path)
    }));
    b.onLoad({ filter: /expo-router\/build\/SafeAreaProvider\.js$/ }, (a) => ({ contents: fs.readFileSync(a.path, 'utf8').replace("process.env.EXPO_OS === 'web' ? WebSafeAreaProvider :", ''), loader: 'js', resolveDir: path.dirname(a.path) }));
    // softer standard colours than white, like the rest of the course
    b.onLoad({ filter: /native\/theming\/DefaultTheme\.js$/ }, (a) => ({ contents: fs.readFileSync(a.path, 'utf8').replace('rgb(242, 242, 242)', 'rgb(243, 235, 222)').replace('rgb(255, 255, 255)', 'rgb(250, 244, 234)').replace('rgb(0, 122, 255)', 'rgb(168, 69, 32)'), loader: 'js', resolveDir: path.dirname(a.path) }));
  }
};
esbuild.build({
  entryPoints: [path.join(__dirname, 'reactnative', 'entry.js')], nodePaths: [mods], bundle: true, minify: true, write: false, format: 'iife', plugins: [web], jsx: 'automatic', legalComments: 'none',
  alias: { 'react-native': path.join(mods, 'react-native-web') }, mainFields: ['browser', 'module', 'main'], conditions: ['browser', 'import', 'default'], loader: { '.js': 'jsx', '.png': 'dataurl', '.ttf': 'empty' },
  resolveExtensions: ['.web.tsx', '.web.ts', '.web.jsx', '.web.mjs', '.web.js', '.tsx', '.ts', '.jsx', '.mjs', '.js', '.json'],
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.EXPO_OS': '"web"', __DEV__: 'false', global: 'globalThis', 'process.env.EXPO_BASE_URL': '""', 'process.env.JEST_WORKER_ID': 'undefined' }
}).then((r) => {
  const ver = (n) => JSON.parse(fs.readFileSync(path.join(mods, n, 'package.json'), 'utf8')).version;
  const text = r.outputFiles[0].text;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'rn-src.js'), '/* React Native for Web, Expo Router and friends, packed by tools/build-reactnative.js. Do not edit. Versions and licences: README.md */\nwindow.RN_SRC = ' +
    JSON.stringify(text).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--') + ';\n');
  const seen = {}, texts = [];
  LIBS.forEach((n) => {
    const f = fs.readdirSync(path.join(mods, n)).find((x) => /^licen[sc]e/i.test(x));
    const t = f ? fs.readFileSync(path.join(mods, n, f), 'utf8').trim() : 'MIT License (stated in its package.json; the package has no licence file)';
    if (seen[t]) seen[t].push(n); else { seen[t] = [n]; texts.push(t); }
  });
  fs.writeFileSync(path.join(out, 'LICENSES.txt'), texts.map((t) => '=== ' + seen[t].join(', ') + ' ===\n\n' + t).join('\n\n\n') + '\n');
  fs.writeFileSync(path.join(out, 'README.md'), '# Vendored for the React Native chapter\n\n`rn-src.js` holds these libraries as one text string. Each phone in the chapter runs in a sandboxed frame that cannot load files, so `../rnengine.js` pastes the text into the frame.\n\n| Library | Version |\n| --- | --- |\n' +
    LIBS.map((n) => '| ' + n + ' | ' + ver(n) + ' |').join('\n') + '\n\nLicences: `LICENSES.txt`. To rebuild, see the top of `tools/build-reactnative.js`.\n');
  console.log('rn-src.js ' + (text.length / 1e6).toFixed(2) + ' MB, ' + (require('zlib').gzipSync(text).length / 1e3).toFixed(0) + ' KB compressed');
}, (e) => { console.error(e.message); process.exit(1); });
