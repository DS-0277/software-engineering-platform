// Frameworks, Libraries & Tools · Chapter 5 · Modules, transpilers and bundlers
window.LESSONS.push({
  id: 'modules',
  title: 'Modules: ES modules, CommonJS and how imports are resolved',
  summary: 'import vs require, named and default exports, how Node and bundlers turn a specifier into a file (relative paths, node_modules, package.json exports), and the errors that come from mixing module systems.',
  sections: [
    { heading: 'The problem', html: `<p>You copy an example and get <code>SyntaxError: Cannot use import statement outside a module</code>. You fix it and get <code>ReferenceError: require is not defined in ES module scope</code>. Another package works in Node but not in the browser. JavaScript has two module systems and several places that resolve imports, and every framework sits on top of them.</p>` },
    { heading: 'How it works', html: `<ul><li><b>ES modules (ESM)</b>, the standard: <code>import { total } from './cart.js'</code>, <code>export function total() {}</code>, <code>export default</code>. Imports are static (known before running), which enables tree shaking.</li><li><b>CommonJS (CJS)</b>, Node's original system: <code>const { total } = require('./cart')</code>, <code>module.exports = …</code>. require is a function call at run time.</li><li>Node decides per file: <code>.mjs</code> is ESM, <code>.cjs</code> is CJS, and <code>.js</code> follows <code>"type"</code> in the nearest package.json (<code>"module"</code> or the default <code>"commonjs"</code>).</li><li>A <b>specifier</b> is the string in the import. Relative (<code>./cart.js</code>) means a file next to this one; bare (<code>react</code>) means a package, found by walking up <code>node_modules</code> folders; the package's <code>exports</code> field (or <code>main</code>) says which file to load.</li></ul><p>Step through the resolution of one import in the workflow below.</p>` },
    { heading: 'Under the hood', html: `<p>ESM loads in three phases: <b>parse</b> every module to find imports, <b>link</b> exports to imports as live bindings, then <b>evaluate</b> in dependency order. That is why <code>import</code> must be at the top level and why a circular import can see a variable before it is initialised (a TDZ error). CJS runs each file top to bottom when first required and caches <code>module.exports</code>.</p><p>Browsers support ESM natively (<code>&lt;script type="module"&gt;</code>) but only with URLs, not bare names; <b>import maps</b> or a bundler map <code>react</code> to a real file. TypeScript adds <code>moduleResolution</code> settings (<code>bundler</code>, <code>node16</code>), and path aliases like <code>@/components</code> come from <code>tsconfig</code> <code>paths</code> plus matching bundler config. Python's <code>import</code> uses <code>sys.path</code>; Java uses packages on the classpath; Swift and Kotlin import modules built by their build tools. The idea of "a name resolved to code through search rules" is the same.</p>` },
    { heading: 'Worked example', html: `<pre><code>// package.json of a library: different files for different importers
{
  "name": "tiny-money",
  "type": "module",
  "exports": {
    ".": { "import": "./dist/index.js", "require": "./dist/index.cjs", "types": "./dist/index.d.ts" },
    "./format": "./dist/format.js"
  }
}

// your code (ESM)
import { add } from 'tiny-money';          // → dist/index.js
import { format } from 'tiny-money/format'; // → dist/format.js
import internal from 'tiny-money/dist/x.js'; // ✗ not exported: ERR_PACKAGE_PATH_NOT_EXPORTED</code></pre>` },
    { heading: 'In real tools', html: `<p>Modern frameworks are ESM-first: Vite, Next.js, Nuxt, SvelteKit, Astro. Older Node backends and tools are CJS. Libraries often ship both ("dual packages"). TypeScript's <code>"module": "NodeNext"</code> follows Node's rules exactly; <code>"moduleResolution": "bundler"</code> matches what Vite and webpack allow (no file extensions needed). Deno and Bun accept URLs and npm specifiers directly.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Missing <code>.js</code> extensions in relative imports in Node ESM.</li><li>Mixing <code>require</code> and <code>import</code> in one file.</li><li>Default vs named confusion: <code>import express from 'express'</code> works, <code>import { express }</code> does not.</li><li>Deep imports into a package's internal files.</li><li>Circular imports between modules that use each other at load time.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use ESM for new code; set <code>"type": "module"</code>.</li><li>Prefer named exports: better auto-imports and tree shaking.</li><li>Import packages only through their public entry points.</li><li>Keep path aliases in one place and mirror them in tsconfig and the bundler.</li><li>Break circular dependencies by moving shared code into a third module.</li></ol>` }
  ],
  recap: [
    'ESM: static import/export; CJS: require and module.exports.',
    'Node picks the system per file using the extension and "type".',
    'Relative specifiers are files; bare specifiers are packages found in node_modules.',
    'package.json "exports" controls which files a package exposes.',
    'ESM parses, links and then evaluates, enabling tree shaking.'
  ],
  exercises: [
    {
      id: 'modules-resolve', title: 'Resolve a relative import',
      instructions: '<p>Write <code>resolve(fromFile, spec, files)</code> for relative specifiers. <code>fromFile</code> is like <code>"src/pages/cart.js"</code>, <code>files</code> an array of existing paths. Join the importing file\'s folder with the specifier (handle <code>./</code> and <code>../</code>), then try in order: the exact path, path + <code>.js</code>, path + <code>.ts</code>, path + <code>/index.js</code>, path + <code>/index.ts</code>. Return the first that exists, or <code>null</code>.</p>',
      starter: `function resolve(fromFile, spec, files) {

}

console.log(resolve('src/pages/cart.js', '../lib/money', ['src/lib/money.ts', 'src/pages/cart.js']));`,
      solution: `function resolve(fromFile, spec, files) {
  const parts = fromFile.split('/').slice(0, -1);
  for (const p of spec.split('/')) {
    if (p === '.' || p === '') continue;
    if (p === '..') parts.pop(); else parts.push(p);
  }
  const base = parts.join('/');
  for (const c of [base, base + '.js', base + '.ts', base + '/index.js', base + '/index.ts']) if (files.includes(c)) return c;
  return null;
}

console.log(resolve('src/pages/cart.js', '../lib/money', ['src/lib/money.ts', 'src/pages/cart.js']));`,
      tests: `
        test('ts extension', () => assertEqual(resolve('src/pages/cart.js', '../lib/money', ['src/lib/money.ts']), 'src/lib/money.ts'));
        test('exact', () => assertEqual(resolve('src/a.js', './b.js', ['src/b.js']), 'src/b.js'));
        test('index', () => assertEqual(resolve('src/a.js', './ui', ['src/ui/index.js']), 'src/ui/index.js'));
        test('js before ts', () => assertEqual(resolve('a.js', './m', ['m.ts', 'm.js']), 'm.js'));
        test('missing', () => assertEqual(resolve('src/a.js', './zz', ['src/a.js']), null));
      `,
      hint: 'Build the folder path first, then try each candidate.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'modules-err', title: 'Cannot use import statement',
      instructions: '<p>Running <code>node server.js</code> gives <code>SyntaxError: Cannot use import statement outside a module</code>. package.json has no <code>"type"</code> field. The fix that keeps import syntax?</p>',
      options: [
        { text: 'Add "type": "module" to package.json (or rename the file to server.mjs).', why: 'Correct: .js files are CommonJS by default.' },
        { text: 'Install the "import" package.', why: 'There is no such fix.' },
        { text: 'Use a newer browser.', why: 'This is Node.' }
      ],
      answer: 0, hint: 'How does Node decide a .js file\'s module system?'
    }
  ],
  quiz: [
    { q: 'Which is ESM syntax?', options: ['import { a } from "./a.js"', 'const a = require("./a")', 'include a'], answer: 0, explain: 'require is CommonJS.' },
    { q: 'A .js file with no "type" in package.json is treated by Node as:', options: ['CommonJS', 'ESM', 'TypeScript'], answer: 0, explain: 'The default is commonjs.' },
    { q: 'A bare specifier like "react" is found by:', options: ['Walking up node_modules folders', 'Looking next to the file', 'Downloading from npm'], answer: 0, explain: 'Then package.json exports picks the file.' },
    { q: 'Why can bundlers tree-shake ESM but not easily CJS?', options: ['ESM imports and exports are static', 'CJS is older', 'ESM is smaller'], answer: 0, explain: 'Known before running.' },
    { q: 'ERR_PACKAGE_PATH_NOT_EXPORTED means:', options: ['You imported a path the package does not expose in "exports"', 'npm is offline', 'The file is empty'], answer: 0, explain: 'Use the public entry point.' }
  ],
  project: {
    id: 'modules-project', title: 'Publish a dual-format library', kind: 'decision',
    instructions: '<p>Your small date library must work for ESM apps, old CommonJS Node services and TypeScript users. Design its package layout and build.</p>',
    prompts: [{ label: 'package.json fields and output files.', rows: 5 }, { label: 'How you test that every kind of consumer works.', rows: 3 }],
    checklist: ['ESM source with "type": "module".', '"exports" with import, require and types conditions.', 'A build step producing both formats (tsup, tsdown or Rollup).', 'No deep imports needed by users.', 'Tests importing the package both ways (e.g. publint, are-the-types-wrong).'],
    model: '<p>Write ESM TypeScript. Build with tsup to <code>dist/index.js</code> (ESM), <code>dist/index.cjs</code> (CJS) and <code>.d.ts</code> files. package.json: <code>"type": "module"</code>, <code>"exports": { ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js", "require": "./dist/index.cjs" } }</code>, <code>"files": ["dist"]</code>, <code>"sideEffects": false</code>. CI runs publint and arethetypeswrong, plus two tiny fixture projects (one <code>require</code>, one <code>import</code>) that install the packed tarball.</p>',
    hint: 'One source, two outputs, one exports map.'
  }
});

window.LESSONS.push({
  id: 'transpilers',
  title: 'Transpilers: Babel, TypeScript, SWC and esbuild',
  summary: 'Turning the code you write (TypeScript, JSX, new syntax) into code that runtimes understand: what transpilers do, targets and browserslist, polyfills vs syntax transforms, and why tools moved from Babel to Rust and Go.',
  sections: [
    { heading: 'The problem', html: `<p>You write TypeScript with JSX and the newest JavaScript syntax. Browsers do not understand TypeScript or JSX at all, and an older Safari on a customer's iPad does not understand some newer syntax. Something must translate your code before it runs, without you writing it twice.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>transpiler</b> (source-to-source compiler) parses code into a syntax tree, transforms the tree, and prints new code.</li><li>Typical transforms: remove TypeScript types, turn JSX into function calls (<code>&lt;Button /&gt;</code> becomes <code>jsx(Button, {})</code>), and rewrite new syntax (<code>a?.b</code>, <code>class</code> fields) for older <b>targets</b>.</li><li>The <b>target</b> comes from a setting such as <code>target: "es2020"</code> or a <b>browserslist</b> query (<code>"&gt; 0.5%, last 2 versions, not dead"</code>). Only features unsupported by the targets get rewritten.</li><li><b>Polyfills</b> are different: they add missing <i>functions</i> at run time (<code>Array.prototype.at</code>, <code>structuredClone</code>), where syntax transforms change <i>code shape</i>.</li></ul><p>Pick a snippet and a target in the widget to see the output.</p>` },
    { heading: 'Under the hood', html: `<p><b>Babel</b> (JavaScript) made this mainstream with a plugin per transform; <code>@babel/preset-env</code> reads browserslist and enables only the plugins needed. <b>TypeScript's tsc</b> both type-checks and emits JavaScript. Modern tools split those jobs: <b>esbuild</b> (Go) and <b>SWC</b> (Rust) strip types and transform syntax 20 to 100 times faster than Babel, but do <i>not</i> type-check; you run <code>tsc --noEmit</code> separately (Chapter 6). That split is why a Vite app can run with type errors until CI checks. Node 22+ can even run TypeScript directly by stripping types (<code>--experimental-strip-types</code>), as long as you only use "erasable" syntax.</p><p>Transpiling has costs: each lowered feature adds code (async/await lowered to ES5 becomes a state machine), so modern targets mean smaller, faster bundles.</p>` },
    { heading: 'Worked example', html: `<pre><code>// in (TypeScript + JSX)
type Props = { name?: string };
export const Hi = ({ name }: Props) =&gt; &lt;p&gt;Hi {name ?? 'friend'}&lt;/p&gt;;

// out (esbuild, target es2019, automatic JSX runtime)
import { jsx } from "react/jsx-runtime";
export const Hi = ({ name }) =&gt; /* @__PURE__ */ jsx("p", {
  children: ["Hi ", name != null ? name : "friend"]
});</code></pre><p>The type is gone, JSX became a call, and <code>??</code> (ES2020) was lowered because the target is ES2019.</p>` },
    { heading: 'In real tools', html: `<p>Vite uses esbuild in development and for TypeScript; Next.js uses SWC; Parcel and Rspack use SWC; React Native uses Babel (Metro) and Hermes; Angular uses its own compiler plus esbuild. Kotlin and Swift have real compilers, but the idea of a <b>target</b> remains: <code>minSdk</code> on Android and the iOS deployment target decide which APIs you may use, and desugaring (Android's D8) backports some Java APIs to old devices, much like polyfills.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Assuming esbuild/SWC type-check: they do not.</li><li>Targeting ES5 "to be safe", doubling bundle size for no real users.</li><li>Expecting syntax transforms to add missing functions (that needs polyfills).</li><li>Different targets in tsconfig and the bundler.</li><li>Using TypeScript features that are not erasable (enums, namespaces) where only type stripping is available.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Set one browserslist or target, based on your real users' analytics.</li><li>Let fast transpilers emit code; let <code>tsc --noEmit</code> check types in CI and the editor.</li><li>Add polyfills only for features you use and targets lack.</li><li>Prefer erasable TypeScript syntax (<code>erasableSyntaxOnly</code>).</li><li>Review the target yearly as old browsers fade.</li></ol>` }
  ],
  recap: [
    'Transpilers parse, transform and print code.',
    'They strip types, compile JSX and lower syntax for older targets.',
    'Polyfills add missing functions; transforms change syntax.',
    'esbuild and SWC are fast but do not type-check.',
    'Targets (browserslist, minSdk, deployment target) decide what to lower.'
  ],
  exercises: [
    {
      id: 'transpile-targets', title: 'Which features must be lowered?',
      instructions: '<p>Write <code>needsTransform(support, targets)</code>. <code>support</code> maps a feature to the first version supporting it per browser, e.g. <code>{ optionalChaining: { chrome: 80, safari: 13.1 } }</code>. <code>targets</code> is like <code>{ chrome: 79, safari: 14 }</code>. Return the sorted list of features that at least one target does not support (target version lower than required, or browser missing from the feature\'s table).</p>',
      starter: `function needsTransform(support, targets) {

}

const S = { optionalChaining: { chrome: 80, safari: 13.1 }, classFields: { chrome: 72, safari: 14 } };
console.log(needsTransform(S, { chrome: 79, safari: 14 }));`,
      solution: `function needsTransform(support, targets) {
  return Object.keys(support).filter((f) =>
    Object.keys(targets).some((b) => support[f][b] === undefined || targets[b] < support[f][b])
  ).sort();
}

const S = { optionalChaining: { chrome: 80, safari: 13.1 }, classFields: { chrome: 72, safari: 14 } };
console.log(needsTransform(S, { chrome: 79, safari: 14 }));`,
      tests: `
        const S = { optionalChaining: { chrome: 80, safari: 13.1 }, classFields: { chrome: 72, safari: 14 }, topLevelAwait: { chrome: 89, safari: 15 } };
        test('old chrome', () => assertEqual(needsTransform(S, { chrome: 79, safari: 14 }), ['optionalChaining', 'topLevelAwait']));
        test('modern', () => assertEqual(needsTransform(S, { chrome: 120, safari: 17 }), []));
        test('unknown browser', () => assertEqual(needsTransform({ x: { chrome: 1 } }, { firefox: 100 }), ['x']));
      `,
      hint: 'A feature needs work if any target is too old.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'transpile-sort', title: 'Transform or polyfill?',
      instructions: '<p>Your target lacks each of these. Does a syntax transform or a polyfill fix it?</p>',
      buckets: ['Syntax transform', 'Polyfill'],
      items: [
        { text: 'a?.b?.c', bucket: 'Syntax transform', why: 'New syntax: rewrite the code.' },
        { text: 'Array.prototype.at()', bucket: 'Polyfill', why: 'A missing function.' },
        { text: 'class Cart { #items = [] }', bucket: 'Syntax transform', why: 'Private fields are syntax.' },
        { text: 'structuredClone(obj)', bucket: 'Polyfill', why: 'A missing global function.' },
        { text: 'x ??= 5', bucket: 'Syntax transform', why: 'An operator.' },
        { text: 'Object.groupBy(items, fn)', bucket: 'Polyfill', why: 'A missing static method.' }
      ],
      hint: 'Can old code even parse it? Then it is a function you can add.'
    }
  ],
  quiz: [
    { q: 'What does esbuild NOT do with TypeScript?', options: ['Strip types', 'Type-check', 'Compile JSX'], answer: 1, explain: 'Run tsc --noEmit for that.' },
    { q: 'browserslist decides:', options: ['Which features to lower for your targets', 'Which tests to run', 'Your package manager'], answer: 0, explain: 'Shared by Babel, autoprefixer and others.' },
    { q: 'A polyfill:', options: ['Adds a missing function at run time', 'Rewrites syntax', 'Minifies code'], answer: 0, explain: 'Syntax needs a transform.' },
    { q: 'Why not always target ES5?', options: ['Lowering adds lots of code and slows apps', 'ES5 is illegal', 'Browsers reject it'], answer: 0, explain: 'Bigger bundles for few users.' },
    { q: 'Android\'s minSdk is similar to:', options: ['A transpile target', 'A lockfile', 'A linter'], answer: 0, explain: 'It sets which APIs you may use.' }
  ],
  project: {
    id: 'transpile-project', title: 'Set the browser target', kind: 'decision',
    instructions: '<p>Analytics: 96% of users on browsers from the last two years, 3% on iOS 15 Safari, 1% older. The app targets ES5 today. Recommend a target and migration.</p>',
    prompts: [{ label: 'Target and reasoning.', rows: 4 }, { label: 'How you roll it out safely.', rows: 3 }],
    checklist: ['Uses real analytics.', 'Picks a modern target that still covers iOS 15 if needed.', 'Separates polyfills from syntax.', 'Measures bundle size before and after.', 'Monitors errors after release.'],
    model: '<p>Target <code>defaults and supports es6-module, safari >= 15</code> (about ES2020). It keeps iOS 15 users, drops the 1% tail (they get a simple "update your browser" page). Remove the blanket core-js import; add only the 2 polyfills we use. Measure: bundle drops from 410 KB to around 300 KB. Roll out behind a canary at 10% while watching error tracking for syntax errors by user agent.</p>',
    hint: 'Analytics, then target, then measure.'
  }
});

window.LESSONS.push({
  id: 'bundlers',
  title: 'Bundlers: Vite, webpack, Rollup, esbuild and the module graph',
  summary: 'What a bundler does from entry file to dist folder: the module graph, loaders and plugins, tree shaking, code splitting into chunks, and assets like CSS and images.',
  sections: [
    { heading: 'The problem', html: `<p>A real app has hundreds of source modules and thousands of modules from node_modules, plus CSS, images and fonts. Sending each as a separate file is slow, bare imports like <code>react</code> do not work in browsers, and you want only the code users actually need. A bundler turns that pile into a few optimised files.</p>` },
    { heading: 'How it works', html: `<ol><li>Start at the <b>entry</b> (<code>src/main.tsx</code>).</li><li>Follow every import to build the <b>module graph</b>, resolving specifiers (Lesson 5.1).</li><li>Run each file through <b>loaders / plugins</b>: TypeScript and JSX via a transpiler, CSS, images to URLs, <code>.vue</code> or <code>.svelte</code> files via their compilers.</li><li><b>Tree shaking</b>: drop exports nobody imports.</li><li><b>Code splitting</b>: each dynamic <code>import()</code> becomes its own <b>chunk</b>, loaded on demand; shared code goes into common chunks.</li><li>Write the <b>output</b>: JS and CSS files with content hashes in their names, an HTML file referencing them, and source maps.</li></ol><p>Walk through a Vite build in the 3D lab, and see the classic error when a Node-only library sneaks into a browser bundle.</p>` },
    { heading: 'Under the hood', html: `<p>Tree shaking works because ESM imports are static: the bundler marks which exports are used and removes the rest, unless a module has <b>side effects</b> (code that runs on import, such as a polyfill or CSS). The <code>"sideEffects": false</code> field in a package.json promises there are none. Scope hoisting puts modules into one function scope where possible, removing per-module wrappers.</p><p>Bundlers differ in philosophy: <b>webpack</b> (very configurable, loader-based, still common), <b>Rollup</b> (clean ESM output, used for libraries and by Vite for production), <b>esbuild</b> (extremely fast), <b>Vite</b> (development server on native ESM plus Rollup, moving to the Rust-based Rolldown), <b>Turbopack</b> (Next.js), <b>Rspack</b> (webpack-compatible in Rust), <b>Metro</b> (React Native). Mobile has equivalents: Android's R8 shrinks and removes unused code, much like tree shaking plus minification.</p>` },
    { heading: 'Worked example', html: `<pre><code>// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': '/src' } },
  build: { sourcemap: true, target: 'es2020' }
});

// src/routes.tsx: split the heavy admin page into its own chunk
const Admin = lazy(() =&gt; import('./pages/Admin'));

$ npx vite build
dist/index.html                  0.46 kB
dist/assets/index-4f1c2ab9.css   8.10 kB │ gzip:  2.31 kB
dist/assets/Admin-9be03d1e.js   41.88 kB │ gzip: 12.70 kB
dist/assets/index-7c12f0aa.js  142.35 kB │ gzip: 45.92 kB</code></pre>` },
    { heading: 'In real tools', html: `<p>Frameworks hide the bundler behind their CLI: <code>next build</code> (Turbopack or webpack), <code>nuxi build</code> (Vite), <code>ng build</code> (esbuild), SvelteKit (Vite). You still meet the bundler when adding a plugin, an alias, environment variables, or when debugging a "module not found" or a huge chunk. Library authors use Rollup, tsup or tsdown.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Importing a whole library for one function (<code>import _ from 'lodash'</code>).</li><li>Bundling Node-only packages (<code>fs</code>, <code>crypto</code> of Node) into browser code.</li><li>Marking a package side-effect free when it is not, so CSS or polyfills disappear.</li><li>One giant chunk instead of splitting by route.</li><li>Copying webpack configs from 2017 into a Vite project.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Let the framework own the bundler config; change only what you must.</li><li>Split by route and lazy-load heavy, rarely used features.</li><li>Use named imports from ESM libraries.</li><li>Look at a bundle visualiser before every big release.</li><li>Keep server-only code out of client modules (frameworks offer <code>server-only</code> markers).</li></ol>` }
  ],
  recap: [
    'Entry → module graph → transforms → tree shaking → chunks → dist.',
    'Plugins and loaders handle TypeScript, JSX, CSS, images and framework files.',
    'Tree shaking needs static ESM and no hidden side effects.',
    'Dynamic import() creates separately loaded chunks.',
    'Vite, webpack, Rollup, esbuild, Turbopack: same job, different trade-offs.'
  ],
  exercises: [
    {
      id: 'bundle-order', title: 'Order modules like a bundler',
      instructions: '<p>Write <code>bundleOrder(graph, entry)</code>. <code>graph</code> maps each module to the modules it imports, in import order. Return the order in which modules are evaluated: a module comes after everything it imports (depth-first, post-order), each module once. If there is a cycle, skip a module that is already being visited.</p>',
      starter: `function bundleOrder(graph, entry) {

}

const G = { main: ['app', 'styles'], app: ['api', 'utils'], api: ['utils'], utils: [], styles: [] };
console.log(bundleOrder(G, 'main'));`,
      solution: `function bundleOrder(graph, entry) {
  const order = [], state = {};
  const visit = (m) => {
    if (state[m]) return;
    state[m] = 'visiting';
    for (const d of graph[m] || []) visit(d);
    state[m] = 'done';
    order.push(m);
  };
  visit(entry);
  return order;
}

const G = { main: ['app', 'styles'], app: ['api', 'utils'], api: ['utils'], utils: [], styles: [] };
console.log(bundleOrder(G, 'main'));`,
      tests: `
        const G = { main: ['app', 'styles'], app: ['api', 'utils'], api: ['utils'], utils: [], styles: [] };
        test('post-order', () => assertEqual(bundleOrder(G, 'main'), ['utils', 'api', 'app', 'styles', 'main']));
        test('cycle', () => assertEqual(bundleOrder({ a: ['b'], b: ['a'] }, 'a'), ['b', 'a']));
        test('unreachable skipped', () => assertEqual(bundleOrder({ a: [], z: [] }, 'a'), ['a']));
      `,
      hint: 'Visit dependencies first, then push the module.'
    },
    {
      id: 'bundle-shake', title: 'Tree-shake exports',
      instructions: '<p>Write <code>shake(modules)</code>. Each module is <code>{ exports: [names], imports: { moduleName: [names] }, sideEffects: bool }</code>. Return an object mapping each module to the sorted list of its exports that some other module imports. Modules with <code>sideEffects: true</code> keep all exports.</p>',
      starter: `function shake(modules) {

}

console.log(shake({
  main: { exports: [], imports: { utils: ['sum'] }, sideEffects: false },
  utils: { exports: ['sum', 'mean', 'max'], imports: {}, sideEffects: false }
}));`,
      solution: `function shake(modules) {
  const used = {};
  for (const m of Object.keys(modules)) used[m] = new Set();
  for (const m of Object.keys(modules))
    for (const [dep, names] of Object.entries(modules[m].imports))
      names.forEach((n) => used[dep] && used[dep].add(n));
  const out = {};
  for (const m of Object.keys(modules)) {
    const mod = modules[m];
    out[m] = (mod.sideEffects ? mod.exports : mod.exports.filter((e) => used[m].has(e))).slice().sort();
  }
  return out;
}

console.log(shake({
  main: { exports: [], imports: { utils: ['sum'] }, sideEffects: false },
  utils: { exports: ['sum', 'mean', 'max'], imports: {}, sideEffects: false }
}));`,
      tests: `
        test('drops unused', () => assertEqual(shake({ main: { exports: [], imports: { utils: ['sum'] }, sideEffects: false }, utils: { exports: ['sum', 'mean', 'max'], imports: {}, sideEffects: false } }), { main: [], utils: ['sum'] }));
        test('side effects keep all', () => assertEqual(shake({ main: { exports: [], imports: {}, sideEffects: false }, poly: { exports: ['b', 'a'], imports: {}, sideEffects: true } }), { main: [], poly: ['a', 'b'] }));
        test('two importers', () => assertEqual(shake({ a: { exports: [], imports: { u: ['x'] }, sideEffects: false }, b: { exports: [], imports: { u: ['y'] }, sideEffects: false }, u: { exports: ['x', 'y', 'z'], imports: {}, sideEffects: false } }).u, ['x', 'y']));
      `,
      hint: 'First collect used names per module, then filter.'
    }
  ],
  quiz: [
    { q: 'The module graph starts from:', options: ['The entry file', 'node_modules', 'index.html only'], answer: 0, explain: 'Then follows every import.' },
    { q: 'What creates a separate chunk?', options: ['A dynamic import()', 'A comment', 'A CSS class'], answer: 0, explain: 'Loaded on demand.' },
    { q: '"sideEffects": false tells the bundler:', options: ['Unused modules of this package can be dropped safely', 'The package has no bugs', 'Skip minification'], answer: 0, explain: 'Be honest about it.' },
    { q: 'Vite uses for production builds:', options: ['Rollup (moving to Rolldown)', 'Babel only', 'tsc'], answer: 0, explain: 'esbuild powers dev transforms.' },
    { q: 'Android\'s equivalent of tree shaking and minifying is:', options: ['R8', 'Gradle wrapper', 'adb'], answer: 0, explain: 'Shrinks unused code.' }
  ],
  project: {
    id: 'bundle-project', title: 'Make the first page load fast', kind: 'decision',
    instructions: '<p>A dashboard\'s main bundle is 1.1 MB. It includes a chart library, a rich-text editor (used on one page), moment.js and the whole icon set. Plan the bundler changes.</p>',
    prompts: [{ label: 'Changes, biggest win first.', rows: 5 }, { label: 'How you measure and keep it fast.', rows: 3 }],
    checklist: ['Lazy-loads the editor page.', 'Imports icons individually.', 'Replaces or trims moment.', 'Checks the chart library for tree-shakable imports.', 'Adds a bundle budget in CI.'],
    model: '<p>1) <code>lazy(() => import(\'./pages/Editor\'))</code>: the editor (~350 KB) leaves the main chunk. 2) Icons: switch <code>import * as Icons</code> to per-icon imports. 3) moment → dayjs. 4) Chart library: import only used modules (or lazy-load the analytics tab). Measure with rollup-plugin-visualizer and Lighthouse. Add size-limit in CI at 300 KB gzip for the entry chunk.</p>',
    hint: 'Split, import less, replace heavy libraries, enforce a budget.'
  }
});

window.LESSONS.push({
  id: 'devserver',
  title: 'Dev servers and hot module replacement',
  summary: 'Why saving a file updates the browser in milliseconds: file watching, on-demand transforms, native ESM in development, HMR boundaries, React Fast Refresh, proxies and environment variables.',
  sections: [
    { heading: 'The problem', html: `<p>In 2015, saving a file in a big app meant waiting 20 seconds for a rebuild and losing your place in the UI: the form you were filling was gone after the page reloaded. Modern dev servers update the changed module in place in under a second and keep the app's state. Understanding how helps you fix it when it stops working.</p>` },
    { heading: 'How it works', html: `<ul><li>The dev server (<code>npm run dev</code>) serves your app on <code>localhost:5173</code> and <b>watches</b> files.</li><li>Vite serves source files as <b>native ES modules</b>: the browser requests <code>/src/App.tsx</code>, the server transforms just that file on demand and sends it back. Dependencies are pre-bundled once with esbuild.</li><li>When you save, the server works out which modules changed and sends a message over a <b>WebSocket</b>.</li><li><b>HMR (hot module replacement)</b>: the browser fetches the new version of the module and swaps it in. It walks up the importers until it finds a module that <b>accepts</b> updates (a <b>boundary</b>). React Fast Refresh makes every component file a boundary that keeps state.</li><li>If no boundary accepts the change, it falls back to a <b>full reload</b>.</li></ul><p>Step through one save in the workflow below.</p>` },
    { heading: 'Under the hood', html: `<p>Bundling-based dev servers (webpack-dev-server) rebuild affected chunks in memory; unbundled ones (Vite) only re-transform one file, so speed does not depend on app size. HMR APIs (<code>import.meta.hot.accept()</code>) let a module say how to replace itself. CSS updates are easy: swap the stylesheet. State survives only when a component's identity is stable; changing hook order or exports that are not components forces a reload. Backend equivalents: <code>node --watch</code>, nodemon, <code>uvicorn --reload</code>, Spring DevTools, Flutter's hot reload (injects new code into the running Dart VM) and SwiftUI/Compose previews.</p><p>Dev servers also <b>proxy</b> API calls (<code>/api</code> → <code>localhost:8000</code>) to avoid CORS problems in development, and expose only safely prefixed environment variables (<code>VITE_</code>) to client code.</p>` },
    { heading: 'Worked example', html: `<pre><code>// vite.config.ts
export default defineConfig({
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8000' }   // the FastAPI backend
  }
});

// a module that handles its own hot updates
if (import.meta.hot) {
  import.meta.hot.accept((newModule) =&gt; {
    chart.update(newModule.config);   // keep the chart, swap the config
  });
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Vite (Vue, React, Svelte, Solid), Next.js and Nuxt dev servers, Angular's <code>ng serve</code>, webpack-dev-server, Metro for React Native (Fast Refresh on device), Flutter hot reload and hot restart, Android Studio's Live Edit for Compose, Xcode previews for SwiftUI. Backends: nodemon, <code>tsx watch</code>, <code>uvicorn --reload</code>, Django runserver, Spring Boot DevTools.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Exporting non-components from a component file, breaking Fast Refresh.</li><li>Opening the built <code>dist/index.html</code> instead of the dev server URL.</li><li>Calling the backend's full URL from the frontend and hitting CORS instead of using the proxy.</li><li>Expecting dev behaviour (unminified, extra warnings) to match production.</li><li>Ignoring the terminal where the dev server prints the real error.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One component per file, exporting only components.</li><li>Use the dev proxy for APIs.</li><li>Keep the dev server terminal visible.</li><li>Test the production build locally (<code>vite preview</code>) before release.</li><li>Restart the server after changing its config or environment files.</li></ol>` }
  ],
  recap: [
    'Dev servers watch files, transform on demand and push updates over a WebSocket.',
    'HMR swaps changed modules and keeps state at accepting boundaries.',
    'No boundary means a full page reload.',
    'Proxies avoid CORS in development.',
    'Mobile and backend have hot reload too.'
  ],
  exercises: [
    {
      id: 'hmr-boundary', title: 'Find the HMR boundaries',
      instructions: '<p>Write <code>hmrUpdate(importers, accepts, changed)</code>. <code>importers</code> maps each module to the modules that import it; <code>accepts</code> is the list of modules that accept hot updates. Starting at <code>changed</code>, if it accepts, it is a boundary; otherwise walk to each importer and repeat. If any path reaches a module with no importers that does not accept, return <code>"full reload"</code>. Otherwise return the sorted list of boundaries.</p>',
      starter: `function hmrUpdate(importers, accepts, changed) {

}

const I = { 'Button.tsx': ['Cart.tsx', 'Header.tsx'], 'Cart.tsx': ['App.tsx'], 'Header.tsx': ['App.tsx'], 'App.tsx': ['main.tsx'], 'main.tsx': [] };
console.log(hmrUpdate(I, ['Cart.tsx', 'Header.tsx'], 'Button.tsx'));`,
      solution: `function hmrUpdate(importers, accepts, changed) {
  const boundaries = new Set(), seen = new Set();
  let reload = false;
  const walk = (m) => {
    if (seen.has(m)) return;
    seen.add(m);
    if (accepts.includes(m)) { boundaries.add(m); return; }
    const up = importers[m] || [];
    if (!up.length) { reload = true; return; }
    up.forEach(walk);
  };
  walk(changed);
  return reload ? 'full reload' : [...boundaries].sort();
}

const I = { 'Button.tsx': ['Cart.tsx', 'Header.tsx'], 'Cart.tsx': ['App.tsx'], 'Header.tsx': ['App.tsx'], 'App.tsx': ['main.tsx'], 'main.tsx': [] };
console.log(hmrUpdate(I, ['Cart.tsx', 'Header.tsx'], 'Button.tsx'));`,
      tests: `
        const I = { 'Button.tsx': ['Cart.tsx', 'Header.tsx'], 'Cart.tsx': ['App.tsx'], 'Header.tsx': ['App.tsx'], 'App.tsx': ['main.tsx'], 'main.tsx': [], 'config.ts': ['App.tsx'] };
        test('two boundaries', () => assertEqual(hmrUpdate(I, ['Cart.tsx', 'Header.tsx'], 'Button.tsx'), ['Cart.tsx', 'Header.tsx']));
        test('self accepts', () => assertEqual(hmrUpdate(I, ['Button.tsx'], 'Button.tsx'), ['Button.tsx']));
        test('full reload', () => assertEqual(hmrUpdate(I, ['Cart.tsx'], 'config.ts'), 'full reload'));
      `,
      hint: 'Walk up importers; stop at accepting modules; a root without acceptance means reload.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'dev-cors', title: 'CORS in development',
      instructions: '<p>Your React app on <code>localhost:5173</code> calls <code>fetch("http://localhost:8000/api/cart")</code> and the browser blocks it with a CORS error. Simplest development fix?</p>',
      options: [
        { text: 'Call fetch("/api/cart") and add a dev-server proxy for /api to localhost:8000.', why: 'Correct: same origin for the browser.' },
        { text: 'Disable web security in your browser.', why: 'Unsafe and does not fix teammates\' setups.' },
        { text: 'Move the backend into the frontend folder.', why: 'Folders do not change origins.' }
      ],
      answer: 0, hint: 'Make the browser see one origin.'
    }
  ],
  quiz: [
    { q: 'How does Vite\'s dev server stay fast in big apps?', options: ['It transforms only requested files on demand, served as native ESM', 'It skips TypeScript', 'It caches the internet'], answer: 0, explain: 'Speed does not depend on app size.' },
    { q: 'An HMR boundary is:', options: ['A module that accepts hot updates', 'The edge of the screen', 'A Git branch'], answer: 0, explain: 'Updates stop there.' },
    { q: 'When does HMR fall back to a full reload?', options: ['No module on the path accepts the update', 'Always', 'Never'], answer: 0, explain: 'The update reached the root.' },
    { q: 'Flutter\'s equivalent feature is:', options: ['Hot reload', 'Tree shaking', 'Lockfiles'], answer: 0, explain: 'Injects code into the running VM.' },
    { q: 'Why test with vite preview before release?', options: ['Production builds can behave differently from dev', 'It is faster', 'It deploys'], answer: 0, explain: 'Minified, bundled, real env.' }
  ],
  project: {
    id: 'dev-project', title: 'A smooth local setup for a full-stack app', kind: 'decision',
    instructions: '<p>A team runs a Vite React frontend and a FastAPI backend. Developers start them in different ways, fight CORS and lose form state on every save. Design the local development setup.</p>',
    prompts: [{ label: 'Commands, ports and proxy.', rows: 4 }, { label: 'Hot reload on both sides and env handling.', rows: 4 }],
    checklist: ['One command starts both (e.g. a root script or Procfile).', 'Vite proxy for /api.', 'uvicorn --reload for the backend.', 'Fast Refresh friendly component files.', '.env.example for both apps.'],
    model: '<p>Root <code>package.json</code> script <code>dev</code> runs <code>concurrently "pnpm --filter web dev" "uv run uvicorn api.main:app --reload --port 8000"</code>. Vite proxies <code>/api</code> to 8000, so the frontend uses relative URLs everywhere (same as production behind one domain). Components one per file for Fast Refresh. <code>.env.example</code> in each app; only <code>VITE_*</code> reach the browser. README: "pnpm dev, open localhost:5173".</p>',
    hint: 'One command, one origin, reload on both sides.'
  }
});

window.LESSONS.push({
  id: 'prodbuild',
  title: 'Production builds: minification, hashing, source maps and budgets',
  summary: 'What changes between dev and production: minification, dead-code removal, environment flags, content-hashed file names for caching, compression, source maps for debugging, and performance budgets.',
  sections: [
    { heading: 'The problem', html: `<p>Your app works perfectly in development. In production, users still get yesterday's JavaScript because of caching, error reports show <code>a.b is not a function at index-7c12.js:1:48213</code>, and the first page takes six seconds on a phone. Production builds exist to fix exactly these problems.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Mode</b>: <code>NODE_ENV=production</code> or <code>import.meta.env.PROD</code> lets libraries drop development-only checks and warnings (React's production build is several times smaller and faster).</li><li><b>Minification</b> removes whitespace and comments, shortens local names and simplifies code (Terser, esbuild, SWC).</li><li><b>Content hashing</b>: <code>index-7c12f0aa.js</code>. The name changes only when the content changes, so files can be cached "forever" (<code>Cache-Control: max-age=31536000, immutable</code>) while <code>index.html</code> is never cached long.</li><li><b>Compression</b>: servers or CDNs send gzip or Brotli versions, often 70–80% smaller.</li><li><b>Source maps</b> (<code>.map</code> files) map minified code back to your source for debuggers and error trackers.</li><li><b>Budgets</b>: limits on bundle size or metrics that fail the build when exceeded.</li></ul><p>Toggle each optimisation in the widget to see its effect on size.</p>` },
    { heading: 'Under the hood', html: `<p>Dead-code elimination works with constant flags: <code>if (process.env.NODE_ENV !== 'production') { warn(…) }</code> becomes <code>if (false) {…}</code> after replacement, and the minifier deletes it. Source maps store, for each position in the output, the original file, line and column, encoded compactly (VLQ). You can upload maps privately to Sentry and not serve them publicly. Hashes come from the file's bytes, so changing one module changes its chunk's hash and the hashes of chunks that import it, but not unrelated ones: users re-download only what changed.</p><p>Mobile has the same ideas: Android release builds run R8 (shrinking, obfuscation) and produce mapping files to de-obfuscate crash reports; iOS release builds strip symbols and upload dSYM files to crash reporters.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ vite build
dist/assets/index-7c12f0aa.js   142.35 kB │ gzip: 45.92 kB │ map: 610 kB

# nginx: cache hashed assets forever, never the HTML
location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
location = /index.html { add_header Cache-Control "no-cache"; }

# package.json: fail CI if the entry chunk grows
"size-limit": [{ "path": "dist/assets/index-*.js", "limit": "50 kB" }]</code></pre>` },
    { heading: 'In real tools', html: `<p>Every framework has a production command: <code>vite build</code>, <code>next build</code>, <code>ng build</code>, <code>nuxi build</code>, <code>flutter build</code>, <code>./gradlew assembleRelease</code>, Xcode Archive. Error trackers: Sentry, Bugsnag, Firebase Crashlytics (with source maps, mapping.txt and dSYMs). Budgets: size-limit, bundlesize, Lighthouse CI, Angular's built-in <code>budgets</code> in angular.json.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Deploying a development build (huge and slow).</li><li>Caching <code>index.html</code> for a year, so users never see new versions.</li><li>Publishing source maps publicly when the source is private, or not generating them at all.</li><li>No size budget, so the bundle grows 5% per month unnoticed.</li><li>Relying on minification to hide secrets: minified code is still readable.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Build in CI with production mode and the same command every time.</li><li>Hash asset names and cache them immutably; keep HTML uncached.</li><li>Upload source maps to your error tracker.</li><li>Set budgets for size and Core Web Vitals.</li><li>Test the production build locally before deploying.</li></ol>` }
  ],
  recap: [
    'Production mode drops development checks and warnings.',
    'Minify, compress and remove dead code.',
    'Content hashes enable long-term caching without stale files.',
    'Source maps make minified errors readable; upload them privately.',
    'Budgets stop slow growth.'
  ],
  exercises: [
    {
      id: 'prod-hash', title: 'Content-hashed file names',
      instructions: '<p>Write <code>hash8(text)</code>, a djb2 hash: start with <code>h = 5381</code>; for each character, <code>h = (h * 33) ^ charCode</code>, kept as an unsigned 32-bit number with <code>&gt;&gt;&gt; 0</code>; return it as 8 lowercase hex digits (pad with zeros). Then write <code>hashedName(file, content)</code> that turns <code>"index.js"</code> into <code>"index-&lt;hash&gt;.js"</code>.</p>',
      starter: `function hash8(text) {

}
function hashedName(file, content) {

}

console.log(hashedName('index.js', 'console.log(1)'));`,
      solution: `function hash8(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}
function hashedName(file, content) {
  const dot = file.lastIndexOf('.');
  return file.slice(0, dot) + '-' + hash8(content) + file.slice(dot);
}

console.log(hashedName('index.js', 'console.log(1)'));`,
      tests: `
        test('empty', () => assertEqual(hash8(''), '00001505'));
        test('stable', () => assertEqual(hash8('abc'), hash8('abc')));
        test('changes', () => assertEqual(hash8('abc') === hash8('abd'), false));
        test('name', () => assertEqual(/^index-[0-9a-f]{8}\\.js$/.test(hashedName('index.js', 'x')), true));
        test('keeps dots', () => assertEqual(hashedName('app.min.css', '') , 'app.min-00001505.css'));
      `,
      hint: '>>> 0 keeps the number unsigned; toString(16) and padStart do the rest.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'prod-stale', title: 'Users see the old app',
      instructions: '<p>After a deploy, some users keep running last week\'s JavaScript for days. Assets are hashed. What is the most likely cause?</p>',
      options: [
        { text: 'index.html is cached for a long time, so it still points to old hashed files.', why: 'Correct: HTML must not be cached long.' },
        { text: 'Hashes are too short.', why: 'Eight hex digits are plenty.' },
        { text: 'Minification removed the new code.', why: 'It would be broken, not old.' }
      ],
      answer: 0, hint: 'Which file is not hashed?'
    }
  ],
  quiz: [
    { q: 'Why hash file names?', options: ['Cache them forever; a new name appears only when content changes', 'Security', 'Smaller files'], answer: 0, explain: 'Immutable caching.' },
    { q: 'What makes development-only code disappear in production?', options: ['Replacing NODE_ENV with a constant, then dead-code elimination', 'Gzip', 'Source maps'], answer: 0, explain: 'if (false) is removed.' },
    { q: 'Source maps are for:', options: ['Mapping minified code back to source', 'Routing', 'Images'], answer: 0, explain: 'Debugging and error tracking.' },
    { q: 'Android\'s equivalent of a source map is:', options: ['The R8 mapping file', 'AndroidManifest.xml', 'gradle.properties'], answer: 0, explain: 'De-obfuscates stack traces.' },
    { q: 'A performance budget:', options: ['Fails the build when size or metrics exceed limits', 'Is a cloud bill', 'A test framework'], answer: 0, explain: 'Stops slow growth.' }
  ],
  project: {
    id: 'prod-project', title: 'A production checklist', kind: 'decision',
    instructions: '<p>Write the production build and release checklist for a React app served from a CDN, with error tracking.</p>',
    prompts: [{ label: 'Build settings.', rows: 4 }, { label: 'Caching, source maps and monitoring.', rows: 4 }],
    checklist: ['Production mode build in CI.', 'Hashed assets, immutable caching, no-cache HTML.', 'Brotli/gzip at the CDN.', 'Source maps uploaded to the error tracker, not public.', 'Size budget and Lighthouse CI.'],
    model: '<p>CI: <code>pnpm build</code> with <code>NODE_ENV=production</code> and a fixed target. Output: hashed JS/CSS in <code>/assets</code>. CDN: Brotli on, <code>/assets/*</code> cached one year immutable, <code>index.html</code> no-cache. Source maps generated, uploaded to Sentry with the release version, then deleted from the deploy folder. size-limit at 50 kB gzip for the entry chunk; Lighthouse CI with LCP under 2.5 s on mobile. After deploy: watch Sentry for new errors for 30 minutes.</p>',
    hint: 'Build, cache, map, measure.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which line is CommonJS?', options: ['const x = require("x")', 'import x from "x"', 'export default x'], answer: 0, explain: 'require and module.exports.' },
  { q: 'esbuild and SWC are fast transpilers. What must you still run for TypeScript?', options: ['tsc --noEmit to type-check', 'Babel', 'Nothing'], answer: 0, explain: 'They only strip types.' },
  { q: 'What does tree shaking remove?', options: ['Exports nobody imports', 'Comments only', 'Tests'], answer: 0, explain: 'Requires static ESM.' },
  { q: 'Hot module replacement falls back to a full reload when:', options: ['No module on the import path accepts the update', 'You save twice', 'CSS changes'], answer: 0, explain: 'No boundary.' },
  { q: 'Why is index.html served with no-cache while assets are cached for a year?', options: ['HTML points to the current hashed asset names', 'HTML is larger', 'Browsers require it'], answer: 0, explain: 'New deploy, new names.' }
);
