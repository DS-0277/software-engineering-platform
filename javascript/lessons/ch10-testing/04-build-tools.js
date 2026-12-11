window.LESSONS.push({
  id: 'build-tools',
  title: 'Build Tools, Linting & CI',
  summary: 'What bundlers like Vite do (resolving modules, transpiling, tree shaking, minifying, source maps), how linters and formatters keep code consistent, and how CI runs your checks on every push.',
  sections: [
    {
      heading: 'Why a build step?',
      html: `
        <p>Browsers can run modern JavaScript and ES modules directly, so small projects (like this course!) need no build at all. Bigger apps usually add a <b>build step</b> that turns the code you write into the files you ship:</p>
        <ul>
          <li><b>Bundling</b>: follow every <code>import</code> from the entry file and combine the modules into a few files, so the browser does not make hundreds of requests.</li>
          <li><b>Transpiling</b>: turn TypeScript, JSX or the very newest syntax into JavaScript that browsers understand.</li>
          <li><b>Tree shaking</b>: drop exports that nothing imports.</li>
          <li><b>Minifying</b>: remove spaces and comments and shorten names, so files download faster.</li>
          <li><b>Hashing file names</b> (<code>app.3f9a1c.js</code>) so browsers can cache them forever and still get new versions.</li>
        </ul>
        <p>Popular tools: <b>Vite</b> (fast dev server and builds; a common default today), <b>esbuild</b> and <b>Rollup</b> (which Vite uses inside), and the older <b>webpack</b>.</p>`
    },
    {
      heading: 'How a bundler works',
      html: `
        <p>A bundler builds a <b>module graph</b>: start at the entry file, read its imports, read <i>their</i> imports, and so on. Then it outputs every module in an order where dependencies come first, each wrapped so its variables stay private.</p>
        <p>The example below is a toy bundler in a few lines. Real bundlers do the same thing with real parsers, plus caching, code splitting and plugins.</p>`,
      examples: [
        {
          code: `// Three "files", written in CommonJS style to keep the toy simple
const files = {
  "./main.js": 'const { greet } = require("./greet.js"); module.exports = greet("Ada");',
  "./greet.js": 'const { upper } = require("./util.js"); exports.greet = (n) => "Hello, " + upper(n);',
  "./util.js": 'exports.upper = (s) => s.toUpperCase();'
};

function bundle(entry) {
  let out = "const modules = {\\n";
  for (const [path, code] of Object.entries(files)) {
    out += "  " + JSON.stringify(path) + ": function (require, module, exports) { " + code + " },\\n";
  }
  out += "};\\n" +
    "const cache = {};\\n" +
    "function load(path) {\\n" +
    "  if (cache[path]) return cache[path].exports;\\n" +
    "  const module = cache[path] = { exports: {} };\\n" +
    "  modules[path](load, module, module.exports);\\n" +
    "  return module.exports;\\n" +
    "}\\n" +
    "return load(" + JSON.stringify(entry) + ");";
  return out;
}

const code = bundle("./main.js");
console.log(code);
console.log("Running the bundle gives:", new Function(code)());`
        }
      ]
    },
    {
      heading: 'Source maps, environment variables and dev servers',
      html: `
        <ul>
          <li><b>Source maps</b> connect the minified output back to your original files, so errors and the debugger show your real code and line numbers.</li>
          <li><b>Environment variables</b>: build tools replace things like <code>import.meta.env.VITE_API_URL</code> with real values at build time, so the same code can point at a test server or the live one. Remember: anything put into front-end code is public, so never secrets.</li>
          <li><b>Dev servers</b> (<code>npm run dev</code>) rebuild instantly when you save and use <b>hot module replacement</b> to update the page without losing its state.</li>
        </ul>`
    },
    {
      heading: 'Linters and formatters',
      html: `
        <p>A <b>formatter</b> such as <b>Prettier</b> rewrites code into one consistent style (spaces, quotes, line breaks). Nobody argues about style in code review any more.</p>
        <p>A <b>linter</b> such as <b>ESLint</b> reads your code and warns about likely bugs and bad patterns: unused variables, <code>==</code> instead of <code>===</code>, a missing <code>await</code>, using a variable before it is defined. Many problems can be fixed automatically with <code>--fix</code>.</p>
        <p>Both run in your editor as you type, and again in CI so nothing slips through.</p>`,
      examples: [
        {
          caption: 'Code a linter would complain about:',
          noRun: true,
          code: `function total(items) {
  let unused = 0;              // no-unused-vars
  let sum = 0
  for (var i = 0; i < items.length; i++) {   // no-var
    if (items[i].qty == "0") continue;       // eqeqeq: use ===
    sum += items[i].price * items[i].qty
  }
  return sum
}`
        }
      ]
    },
    {
      heading: 'Continuous integration',
      html: `
        <p><b>Continuous integration</b> (CI) means a server runs your checks automatically on every push and pull request: install dependencies, lint, run the tests, build. If anything fails, the pull request shows a red cross and should not be merged.</p>
        <p>With GitHub Actions, a workflow file in <code>.github/workflows/</code> describes the steps. This very course has one that runs <code>node tests/verify.js</code> (which checks every exercise in every lesson) before the site is published.</p>`,
      examples: [
        {
          caption: '.github/workflows/ci.yml',
          noRun: true,
          code: `name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build`
        }
      ],
      tip: 'Make "it works on my machine" impossible: anything a reviewer would check by hand (formatting, lint, tests, build) should be a CI step.'
    }
  ],
  exercises: [
    {
      id: 'build-imports',
      title: 'Find the imports',
      instructions: `<p>A bundler starts by finding what each file imports. Write <code>findImports(code)</code> that returns the module paths from every <code>import ... from "PATH"</code> and every bare <code>import "PATH"</code>, in order. Both quote styles are allowed. (A real bundler uses a parser; a regular expression is fine here.)</p>`,
      starter: `function findImports(code) {
  return [];
}`,
      hint: 'Use a global regex with matchAll: /import\\s+(?:[^"\';]*?\\s+from\\s+)?["\']([^"\']+)["\']/g and collect match[1].',
      solution: `function findImports(code) {
  const re = /import\\s+(?:[^"';]*?\\s+from\\s+)?["']([^"']+)["']/g;
  return [...code.matchAll(re)].map((m) => m[1]);
}`,
      tests: `
        const src = 'import React from "react";\\nimport { a, b } from \\'./utils.js\\';\\nimport "./styles.css";\\nimport * as math from "./math.js";\\nconst x = 1;';
        test('finds all four', () => assertEqual(findImports(src), ['react', './utils.js', './styles.css', './math.js']));
        test('no imports', () => assertEqual(findImports('const a = 1;'), []));
      `
    },
    {
      id: 'build-treeshake',
      title: 'Tree shaking',
      instructions: `<p>Write <code>unusedExports(modules)</code>. <code>modules</code> maps a file name to <code>{ exports: [...names], imports: [{ from, names: [...] }] }</code>. Return an object mapping each file to the list of its exports that <b>no other module imports</b> (only files that have unused exports, keeping export order).</p>`,
      starter: `function unusedExports(modules) {

}`,
      hint: 'First collect a Set of "file:name" strings for every import. Then for each module, filter its exports to those whose "file:name" is not in the Set.',
      solution: `function unusedExports(modules) {
  const used = new Set();
  for (const mod of Object.values(modules)) {
    for (const imp of mod.imports) for (const name of imp.names) used.add(imp.from + ":" + name);
  }
  const result = {};
  for (const [file, mod] of Object.entries(modules)) {
    const unused = mod.exports.filter((name) => !used.has(file + ":" + name));
    if (unused.length) result[file] = unused;
  }
  return result;
}`,
      tests: `
        const mods = {
          'main.js': { exports: [], imports: [{ from: 'math.js', names: ['add'] }, { from: 'str.js', names: ['upper'] }] },
          'math.js': { exports: ['add', 'sub', 'mul'], imports: [] },
          'str.js': { exports: ['upper', 'lower'], imports: [{ from: 'math.js', names: ['mul'] }] }
        };
        test('finds dead exports', () => assertEqual(unusedExports(mods), { 'math.js': ['sub'], 'str.js': ['lower'] }));
        test('all used', () => assertEqual(unusedExports({ 'a.js': { exports: [], imports: [{ from: 'b.js', names: ['x'] }] }, 'b.js': { exports: ['x'], imports: [] } }), {}));
      `
    },
    {
      id: 'build-env',
      title: 'Replace environment variables',
      instructions: `<p>At build time, tools replace <code>import.meta.env.NAME</code> in the code with the value as a JSON string. Write <code>injectEnv(code, env)</code> that does this for every <code>import.meta.env.NAME</code> (NAME is letters, digits and underscores). If NAME is not in <code>env</code>, replace it with <code>undefined</code>.</p>`,
      starter: `function injectEnv(code, env) {
  return code;
}`,
      hint: 'code.replace(/import\\.meta\\.env\\.(\\w+)/g, (_, name) => name in env ? JSON.stringify(env[name]) : "undefined")',
      solution: `function injectEnv(code, env) {
  return code.replace(/import\\.meta\\.env\\.(\\w+)/g, (_, name) => (name in env ? JSON.stringify(env[name]) : "undefined"));
}`,
      tests: `
        test('replaces values', () => assertEqual(injectEnv('fetch(import.meta.env.API_URL + "/items")', { API_URL: 'https://api.example.com' }), 'fetch("https://api.example.com" + "/items")'));
        test('missing becomes undefined', () => assertEqual(injectEnv('const k = import.meta.env.MISSING;', {}), 'const k = undefined;'));
        test('several', () => assertEqual(injectEnv('[import.meta.env.A, import.meta.env.B_2]', { A: 1, B_2: true }), '[1, true]'));
      `
    }
  ],
  mistakes: [
    'Putting secrets in build-time environment variables for front-end code (they end up public).',
    'Shipping without source maps, then trying to debug minified one-line errors.',
    'Turning off lint rules instead of fixing what they found.',
    'Letting CI stay red, so nobody notices when a real failure appears.'
  ],
  recap: [
    'Bundlers follow imports into a module graph and output dependencies first.',
    'Builds also transpile, tree-shake unused exports, minify and hash file names.',
    'Source maps link built code to your originals; env variables are replaced at build time.',
    'Prettier formats, ESLint finds bugs, CI runs every check on every push.'
  ],
  project: {
    id: 'build-project',
    title: 'Project: A tiny bundler',
    instructions: `<p>Write <code>bundle(files, entry)</code>. <code>files</code> maps paths to CommonJS-style code that uses <code>require(path)</code>, <code>module.exports</code> and <code>exports</code>. Return a <b>string of JavaScript</b> that, when run with <code>new Function(code)()</code>, runs the entry module and returns its <code>module.exports</code>.</p>
      <ul>
        <li>Each module's code is wrapped in <code>function (require, module, exports) { ... }</code> so its variables stay private.</li>
        <li>Each module runs <b>at most once</b>; requiring it again returns the cached exports.</li>
        <li>Requiring a path that is not in <code>files</code> throws <code>Error("Cannot find module PATH")</code>.</li>
      </ul>
      <p>Look at the toy bundler in the lesson, then make it handle the missing-module case.</p>`,
    starter: `function bundle(files, entry) {

}`,
    hint: 'Build "const modules = { ... };" with JSON.stringify(path) keys and wrapped functions. In the load function, check if (!modules[path]) throw new Error("Cannot find module " + path); before running it.',
    solution: `function bundle(files, entry) {
  const wrapped = Object.entries(files)
    .map(([path, code]) => JSON.stringify(path) + ": function (require, module, exports) {\\n" + code + "\\n}")
    .join(",\\n");
  return [
    "const modules = {" + wrapped + "};",
    "const cache = {};",
    "function load(path) {",
    "  if (cache[path]) return cache[path].exports;",
    "  if (!modules[path]) throw new Error(\\"Cannot find module \\" + path);",
    "  const module = (cache[path] = { exports: {} });",
    "  modules[path](load, module, module.exports);",
    "  return module.exports;",
    "}",
    "return load(" + JSON.stringify(entry) + ");"
  ].join("\\n");
}`,
    tests: `
      test('runs the entry and its dependencies', () => { const code = bundle({ 'main.js': 'const m = require("math.js"); module.exports = m.add(2, 3);', 'math.js': 'exports.add = (a, b) => a + b;' }, 'main.js'); assertEqual(typeof code, 'string'); assertEqual(new Function(code)(), 5); });
      test('modules run once', () => { const code = bundle({ 'main.js': 'const a = require("count.js"); const b = require("count.js"); module.exports = [a.n, b.n, a === b];', 'count.js': 'globalThis.__runs = (globalThis.__runs || 0) + 1; exports.n = globalThis.__runs;' }, 'main.js'); globalThis.__runs = 0; assertEqual(new Function(code)(), [1, 1, true]); });
      test('variables stay private', () => { const code = bundle({ 'a.js': 'const secret = 1; module.exports = require("b.js");', 'b.js': 'const secret = 2; module.exports = secret;' }, 'a.js'); assertEqual(new Function(code)(), 2); });
      test('missing module', () => { const code = bundle({ 'main.js': 'require("nope.js");' }, 'main.js'); let msg = ''; try { new Function(code)(); } catch (e) { msg = e.message; } assertEqual(msg, 'Cannot find module nope.js'); });
    `,
    stretch: ['Only include modules that are reachable from the entry (use findImports-style scanning for require calls).']
  },
  quiz: [
    { q: 'What does a bundler do first?', options: ['Minifies everything', 'Follows imports from the entry to build a module graph', 'Uploads files', 'Runs tests'], answer: 1, explain: 'It needs to know what depends on what.' },
    { q: 'Tree shaking removes...', options: ['Comments', 'Exports that nothing imports', 'Tests', 'Old browsers'], answer: 1, explain: 'Dead code is not shipped.' },
    { q: 'What are source maps for?', options: ['Faster downloads', 'Debugging built code as your original source', 'Routing', 'SEO'], answer: 1, explain: 'They map minified code back to your files.' },
    { q: 'Which tool finds likely bugs like unused variables and == comparisons?', options: ['Prettier', 'ESLint', 'npm', 'Vite'], answer: 1, explain: 'A linter. Prettier only formats.' }
  ]
});
