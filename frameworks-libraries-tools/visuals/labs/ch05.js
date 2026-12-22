// Chapter 5 · labs: import resolution, the bundler workshop in 3D, and hot module replacement
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'bundlers', file: 'ch05-bundler.jpg', title: 'The bundler as a workshop line',
    alt: 'A warm wooden workshop production line. On the left, a pile of many small labelled blocks (.tsx, .css, .png, react, lodash) is fed into a machine labelled TRANSFORM. Next, a sorting table labelled TREE SHAKING where a robot drops unused blocks into a bin. Then a packing station labelled CHUNKS packing blocks into three boxes: main.js, admin.js and style.css. At the end, a shelf labelled DIST holds the three boxes with hash stickers.',
    caption: 'Hundreds of source files go in; a bundler transforms them, throws away code nobody uses, packs the rest into a few chunks, and writes them to dist with hashed names.' });

  /* --------------------------------------------------------------- import resolution */
  FWFLOW.labs.push({
    id: 'resolve-flow', lesson: 'modules', kicker: 'Workflow · resolving an import', title: 'Where does "import { add } from \'tiny-money\'" go?',
    brief: 'The steps Node (and bundlers, with small differences) take to turn a bare specifier into a file.',
    w: 900, h: 320,
    nodes: [
      { id: 'src', x: 20, y: 30, w: 190, h: 60, label: 'src/cart.js', sub: "import … 'tiny-money'", color: '#d9622b', shape: 'doc' },
      { id: 'kind', x: 260, y: 30, w: 170, h: 60, label: 'Relative or bare?', sub: 'no ./ → a package', color: '#d99a12', shape: 'pill' },
      { id: 'nm1', x: 480, y: 30, w: 190, h: 60, label: 'src/node_modules', sub: 'not here', color: '#a8957a' },
      { id: 'nm2', x: 700, y: 30, w: 180, h: 60, label: './node_modules', sub: 'tiny-money/ found', color: '#5f8a2e' },
      { id: 'pkg', x: 700, y: 190, w: 180, h: 64, label: 'package.json', sub: '"exports" → "."', color: '#3f7fb3', shape: 'doc' },
      { id: 'cond', x: 450, y: 190, w: 200, h: 64, label: 'Pick a condition', sub: 'import → dist/index.js', color: '#7a4b78' },
      { id: 'file', x: 200, y: 190, w: 200, h: 64, label: 'dist/index.js', sub: 'parsed as ESM', color: '#17807a', shape: 'drum' }
    ],
    edges: [
      { from: 'src', to: 'kind' }, { from: 'kind', to: 'nm1', label: 'look up' }, { from: 'nm1', to: 'nm2', label: 'parent folder' },
      { from: 'nm2', to: 'pkg', label: 'read' }, { from: 'pkg', to: 'cond' }, { from: 'cond', to: 'file', label: 'load' }
    ],
    steps: [
      { title: 'Read the specifier', text: "<code>'tiny-money'</code> does not start with <code>./</code>, <code>../</code> or <code>/</code>, so it is a <b>bare specifier</b>: a package name.", on: ['src', 'kind'], go: [['src', 'kind']] },
      { title: 'Walk up node_modules folders', text: 'Node looks in <code>src/node_modules/tiny-money</code>, then <code>./node_modules/tiny-money</code>, and so on up to the root. It stops at the first one found.', on: ['nm1', 'nm2'], go: [['kind', 'nm1'], ['nm1', 'nm2']] },
      { title: 'Read the package\'s manifest', text: 'Inside <code>node_modules/tiny-money/package.json</code>, the <code>"exports"</code> field lists what the package exposes. Anything not listed cannot be imported.', on: ['nm2', 'pkg'], go: [['nm2', 'pkg']] },
      { title: 'Choose a condition', text: 'Because the importer uses <code>import</code>, the <code>"import"</code> condition wins over <code>"require"</code>. Bundlers also understand <code>"browser"</code> and <code>"development"</code> conditions.', on: ['pkg', 'cond'], go: [['pkg', 'cond']] },
      { title: 'Load the file', text: 'Node loads <code>dist/index.js</code> as ESM (the package says <code>"type": "module"</code>) and links <code>add</code> to your import.', on: ['cond', 'file'], go: [['cond', 'file']] }
    ]
  });

  /* --------------------------------------------------------------- 3D: the bundler line */
  FW3D.labs.push({
    id: 'bundler-line', lesson: 'bundlers', kicker: '3D lab · vite build', title: 'Inside a production build',
    brief: 'A small React shop goes through Vite\'s production build: module graph, transforms, tree shaking, chunks and the dist folder. Then a Node-only package slips into the browser bundle.',
    stats: ['Module', 'Now at', 'Result'],
    stations: [
      { id: 'entry', name: 'ENTRY', sub: 'src/main.tsx', color: C.persimmon, model: 'flag', x: -11, z: 0 },
      { id: 'graph', name: 'MODULE GRAPH', sub: 'follow every import', color: C.lake, model: 'node', x: -6.5, z: 0 },
      { id: 'plug', name: 'PLUGINS', sub: 'TS · JSX · CSS · images', color: C.plum, model: 'press', x: -2, z: 0 },
      { id: 'shake', name: 'TREE SHAKING', sub: 'drop unused exports', color: C.teal, model: 'funnel', x: 2.5, z: 0 },
      { id: 'bin', name: 'UNUSED', sub: 'never shipped', color: C.sand, model: 'box', x: 2.5, z: 5 },
      { id: 'chunks', name: 'CHUNKS', sub: 'index · Admin (lazy)', color: C.mustard, model: 'crate', x: 7, z: 0 },
      { id: 'dist', name: 'dist/', sub: 'hashed files', color: C.moss, model: 'shelf', x: 11, z: 0 },
      { id: 'browser', name: 'BROWSER', sub: 'loads index-7c12.js', color: C.walnut, model: 'laptop', x: 11, z: -5 }
    ],
    tracks: [['entry', 'graph'], ['graph', 'plug'], ['plug', 'shake'], ['shake', 'bin'], ['shake', 'chunks'], ['chunks', 'dist'], ['dist', 'browser']],
    code: [
      { f: 'src/main.tsx' }, { id: 'm1', t: "import { createRoot } from 'react-dom/client';\nimport { App } from './App';\nimport './styles.css';" },
      { f: 'src/App.tsx' }, { id: 'a1', t: "import { formatPrice } from './money';   <c>// money.ts also exports parseMoney</c>" }, { id: 'a2', t: "const Admin = lazy(() => import('./pages/Admin'));  <c>// its own chunk</c>" },
      { f: 'src/api.ts' }, { id: 'b1', t: "import fs from 'node:fs';                <c>// Node-only!</c>\nexport const loadPrices = () => JSON.parse(fs.readFileSync('prices.json'));" },
      { id: 'b2', t: "export const loadPrices = () => fetch('/api/prices').then(r => r.json());" }
    ],
    scenarios: [
      { key: 'build', label: 'A clean build', tone: 'ok', item: 'src/main.tsx', steps: [
        { at: 'entry', pk: 'req', title: 'Start at the entry', text: '<code>vite build</code> starts from <code>index.html</code>, which loads <code>src/main.tsx</code>.', lines: ['m1'] },
        { at: 'graph', pk: 'req', tag: '214 modules', title: 'Build the module graph', text: 'Every import is resolved and followed: your files, react-dom, CSS. 214 modules in total.', lines: ['m1', 'a1', 'b2'] },
        { at: 'plug', pk: 'req', tag: 'TS → JS', title: 'Transform each file', text: 'The React plugin compiles JSX; esbuild strips TypeScript types; CSS is collected; images become URLs.' },
        { at: 'shake', pk: 'req', title: 'Shake out unused code', text: '<code>App</code> imports only <code>formatPrice</code>. <code>parseMoney</code> is never imported anywhere.', lines: ['a1'] },
        { at: 'bin', pk: 'none', tag: 'parseMoney', title: 'Unused exports are dropped', text: 'It never reaches users. Same for unused parts of ESM libraries.' },
        { at: 'chunks', pk: 'req', tag: '2 JS chunks', title: 'Split into chunks', text: 'The dynamic <code>import(\'./pages/Admin\')</code> becomes its own chunk, downloaded only when someone opens the admin page.', lines: ['a2'] },
        { at: 'dist', pk: 'res', tag: 'index-7c12f0aa.js', title: 'Write hashed files', text: 'Minified JS and CSS with content hashes, plus <code>index.html</code> pointing at them.' },
        { at: 'browser', pk: 'res', tag: '46 kB gzip', result: '2 chunks, 46 kB gzip', title: 'The browser loads a small entry', text: 'Users download the main chunk now and the Admin chunk only when needed.' }
      ] },
      { key: 'nodeonly', label: 'Node-only code in the browser', tone: 'bad', item: 'src/api.ts', bad: ['b1'], steps: [
        { at: 'graph', pk: 'warn', title: 'A Node module joins the graph', text: 'Someone wrote a helper that reads prices with <code>fs</code>, Node\'s file system module, and imported it from a component.', lines: ['b1'] },
        { at: 'plug', pk: 'warn', tag: 'externalized', title: 'The bundler warns', text: 'Vite prints: <i>Module "node:fs" has been externalized for browser compatibility</i>. Easy to miss in the build log.' },
        { at: 'dist', pk: 'warn', title: 'The build still finishes', text: 'Files are written; the problem only appears at run time.' },
        { at: 'browser', pk: 'stuck', title: 'The browser runs the code', text: 'Browsers have no file system access, so the stub throws as soon as <code>loadPrices</code> runs.', lines: ['b1'],
          pop: { kind: 'red', t: 'Flow broken: Error: Module "node:fs" has been externalized for browser compatibility', p: 'Browser bundles cannot use Node modules (fs, path, crypto from Node). Fetch the data from an API instead, or move this code to the server side of your framework.', fix: 'build', fixStep: 0 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- HMR workflow */
  FWFLOW.labs.push({
    id: 'hmr-flow', lesson: 'devserver', kicker: 'Workflow · hot module replacement', title: 'You press save on Button.tsx',
    brief: 'What happens in the next 50 milliseconds between your editor, the dev server and the browser, and why your half-filled form survives.',
    w: 900, h: 320,
    nodes: [
      { id: 'ed', x: 20, y: 30, w: 160, h: 60, label: 'Editor', sub: 'save Button.tsx', color: '#d9622b' },
      { id: 'watch', x: 230, y: 30, w: 170, h: 60, label: 'File watcher', sub: 'change detected', color: '#d99a12', shape: 'pill' },
      { id: 'srv', x: 450, y: 30, w: 190, h: 60, label: 'Dev server', sub: 'find importers · boundary', color: '#3f7fb3' },
      { id: 'ws', x: 690, y: 30, w: 190, h: 60, label: 'WebSocket', sub: '{ type: "update" }', color: '#7a4b78', shape: 'cloud' },
      { id: 'br', x: 690, y: 200, w: 190, h: 64, label: 'Browser', sub: 'GET Button.tsx?t=171…', color: '#5a3f2a' },
      { id: 'tr', x: 450, y: 200, w: 190, h: 64, label: 'Transform', sub: 'just this one file', color: '#5f8a2e' },
      { id: 'ui', x: 200, y: 200, w: 200, h: 64, label: 'Fast Refresh', sub: 'swap component, keep state', color: '#17807a', shape: 'pill' }
    ],
    edges: [
      { from: 'ed', to: 'watch' }, { from: 'watch', to: 'srv' }, { from: 'srv', to: 'ws', label: 'push' }, { from: 'ws', to: 'br', label: 'message' },
      { from: 'br', to: 'tr', label: 'request new module' }, { from: 'tr', to: 'ui', label: 'module code' }
    ],
    steps: [
      { title: 'Save', text: 'You change the button colour and press save.', on: ['ed'] },
      { title: 'The watcher notices', text: 'The dev server watches the project folder (with OS file events) and sees <code>Button.tsx</code> changed.', on: ['ed', 'watch'], go: [['ed', 'watch']] },
      { title: 'Find the boundary', text: 'It looks up who imports Button. With React Fast Refresh, <code>Button.tsx</code> itself accepts updates, so it is the boundary: no need to reload the page.', on: ['watch', 'srv'], go: [['watch', 'srv']] },
      { title: 'Tell the browser', text: 'A small message goes over the WebSocket: "Button.tsx updated at time t".', on: ['srv', 'ws', 'br'], go: [['srv', 'ws'], ['ws', 'br']] },
      { title: 'Fetch only that module', text: 'The browser requests <code>/src/Button.tsx?t=…</code>. The server transforms just this file (TS and JSX) and returns ES module code.', on: ['br', 'tr'], go: [['br', 'tr']] },
      { title: 'Swap it in, keep state', text: 'Fast Refresh replaces the Button component and re-renders where it is used. State in <code>useState</code> survives: your half-filled checkout form is still there.', on: ['tr', 'ui'], go: [['tr', 'ui']] }
    ]
  });
})();
