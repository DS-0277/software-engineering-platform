window.LESSONS.push({
  id: 'node-npm',
  title: 'Node.js & npm',
  summary: 'Run JavaScript outside the browser with Node.js, organize code with modules, and manage packages with npm: package.json, scripts, semantic versions and lockfiles.',
  sections: [
    {
      heading: 'JavaScript outside the browser',
      html: `
        <p><b>Node.js</b> takes the same V8 engine that runs JavaScript in Chrome and puts it on your computer or a server. The language is the same; what changes are the built-in tools around it:</p>
        <table class="tbl">
          <tr><th>Browser has</th><th>Node.js has instead</th></tr>
          <tr><td><code>window</code>, <code>document</code>, the DOM</td><td><code>globalThis</code>, <code>process</code> (arguments, environment variables, exit)</td></tr>
          <tr><td><code>localStorage</code></td><td>the file system: <code>node:fs</code></td></tr>
          <tr><td><code>fetch</code></td><td><code>fetch</code> too, plus <code>node:http</code> to build servers</td></tr>
          <tr><td>sandboxed, safe</td><td>full access to your computer</td></tr>
        </table>
        <p>You run a file with <code>node app.js</code>, or start an interactive prompt (the REPL) with just <code>node</code>. Node is also what powers most JavaScript tools: npm, test runners, bundlers, linters.</p>`,
      examples: [
        {
          caption: 'A small Node.js script (run it with: node count-lines.js notes.txt):',
          noRun: true,
          code: `import { readFile } from "node:fs/promises";

const file = process.argv[2];             // the first argument after the script name
if (!file) {
  console.error("usage: node count-lines.js <file>");
  process.exit(1);
}
const text = await readFile(file, "utf8"); // top-level await works in ES modules
console.log(file, "has", text.split("\\n").length, "lines");`
        }
      ]
    },
    {
      heading: 'Modules: ES modules and CommonJS',
      html: `
        <p>Node supports two module systems. You will meet both:</p>
        <ul>
          <li><b>ES modules</b> (the standard, same as the browser): <code>import</code> / <code>export</code>. Used for files ending in <code>.mjs</code>, or all <code>.js</code> files when package.json has <code>"type": "module"</code>.</li>
          <li><b>CommonJS</b> (Node's original system): <code>const x = require("./x")</code> and <code>module.exports = ...</code>. Still common in older code and many tutorials.</li>
        </ul>
        <p>Built-in modules are imported with the <code>node:</code> prefix (<code>node:fs</code>, <code>node:path</code>, <code>node:http</code>). Packages from npm are imported by name (<code>import express from "express"</code>).</p>`,
      examples: [
        {
          caption: 'The same module in both styles:',
          noRun: true,
          code: `// ES module: math.js
export function add(a, b) { return a + b; }
// main.js
import { add } from "./math.js";

// CommonJS: math.cjs
module.exports = { add: (a, b) => a + b };
// main.cjs
const { add } = require("./math.cjs");`
        }
      ]
    },
    {
      heading: 'npm and package.json',
      html: `
        <p><b>npm</b> is Node's package manager and the world's largest library of open-source code. A project describes itself in <b>package.json</b>:</p>`,
      examples: [
        {
          noRun: true,
          code: `{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "test": "vitest run",
    "lint": "eslint ."
  },
  "dependencies": {
    "date-fns": "^3.6.0"
  },
  "devDependencies": {
    "vitest": "^2.1.0",
    "eslint": "^9.0.0"
  }
}`
        }
      ],
      tip: 'npm init -y creates a package.json. npm install date-fns adds a dependency; npm install -D vitest adds a tool you only need while developing. npm run test (or npm test) runs a script.'
    },
    {
      heading: 'Versions, ranges and lockfiles',
      html: `
        <p>Packages use <b>semantic versioning</b>: <code>MAJOR.MINOR.PATCH</code>, like <code>3.6.2</code>.</p>
        <ul>
          <li><b>PATCH</b> (3.6.<b>2</b>): bug fixes only.</li>
          <li><b>MINOR</b> (3.<b>6</b>.0): new features, nothing breaks.</li>
          <li><b>MAJOR</b> (<b>3</b>.0.0): breaking changes; read the upgrade notes.</li>
        </ul>
        <p>package.json usually holds a <b>range</b>, not one version:</p>
        <table class="tbl">
          <tr><th>Range</th><th>Means</th><th>Allows</th></tr>
          <tr><td><code>3.6.0</code></td><td>exactly</td><td>3.6.0 only</td></tr>
          <tr><td><code>~3.6.0</code></td><td>patch updates</td><td>3.6.x, not 3.7.0</td></tr>
          <tr><td><code>^3.6.0</code></td><td>minor and patch updates (the default)</td><td>3.x.x from 3.6.0, not 4.0.0</td></tr>
        </table>
        <p>The <b>lockfile</b> (<code>package-lock.json</code>) records the exact version of every package that was installed, including dependencies of dependencies. Commit it, so everyone (and your CI server) installs the same thing; use <code>npm ci</code> to install exactly what it says.</p>
        <p>The <code>node_modules</code> folder holds the installed code. Never commit it; it can always be rebuilt from package.json and the lockfile.</p>`
    },
    {
      heading: 'Using packages wisely',
      html: `
        <ul>
          <li>Every dependency is code you trust completely. Check how popular and maintained it is, and whether you really need it (the platform may already do it: <code>fetch</code>, <code>Intl</code>, <code>structuredClone</code>).</li>
          <li>Run <code>npm audit</code> for known security problems, and update regularly (<code>npm outdated</code> lists what is behind).</li>
          <li><code>npx some-tool</code> runs a package's command without installing it globally.</li>
        </ul>`
    }
  ],
  exercises: [
    {
      id: 'npm-parse',
      title: 'Parse a version',
      instructions: `<p>Write <code>parseVersion(text)</code> that turns <code>"3.6.2"</code> into <code>{ major: 3, minor: 6, patch: 2 }</code> (numbers). It should accept an optional leading <code>v</code> (<code>"v1.0.0"</code>) and throw an <code>Error</code> for anything that is not three whole numbers.</p>`,
      starter: `function parseVersion(text) {

}`,
      hint: 'const m = /^v?(\\d+)\\.(\\d+)\\.(\\d+)$/.exec(text); if (!m) throw new Error("bad version: " + text); return { major: +m[1], minor: +m[2], patch: +m[3] };',
      solution: `function parseVersion(text) {
  const m = /^v?(\\d+)\\.(\\d+)\\.(\\d+)$/.exec(text);
  if (!m) throw new Error("bad version: " + text);
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]) };
}`,
      tests: `
        test('parses', () => assertEqual(parseVersion('3.6.2'), { major: 3, minor: 6, patch: 2 }));
        test('leading v and big numbers', () => assertEqual(parseVersion('v10.20.300'), { major: 10, minor: 20, patch: 300 }));
        test('rejects bad input', () => { assertThrows(() => parseVersion('3.6')); assertThrows(() => parseVersion('a.b.c')); assertThrows(() => parseVersion('1.2.3.4')); });
      `
    },
    {
      id: 'npm-compare',
      title: 'Compare versions',
      instructions: `<p>Write <code>compareVersions(a, b)</code> for strings like <code>"1.10.0"</code>: return a negative number if <code>a</code> is older, positive if newer, 0 if equal. Compare major, then minor, then patch, <b>as numbers</b> (so 1.10.0 is newer than 1.9.0). Then it works with <code>sort</code>.</p>`,
      starter: `function compareVersions(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}`,
      hint: 'const pa = a.split(".").map(Number), pb = b.split(".").map(Number); for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i]; return 0;',
      solution: `function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}`,
      tests: `
        test('numbers, not text', () => assert(compareVersions('1.10.0', '1.9.0') > 0, '1.10.0 is newer than 1.9.0'));
        test('equal', () => assertEqual(compareVersions('2.0.1', '2.0.1'), 0));
        test('sorts', () => assertEqual(['1.10.0', '1.2.3', '0.9.9', '1.2.10'].sort(compareVersions), ['0.9.9', '1.2.3', '1.2.10', '1.10.0']));
      `
    },
    {
      id: 'npm-satisfies',
      title: 'Does a version fit the range?',
      instructions: `<p>Write <code>satisfies(version, range)</code> supporting three kinds of range:</p>
        <ul>
          <li><code>"1.2.3"</code>: exactly that version.</li>
          <li><code>"~1.2.3"</code>: same major and minor, patch at least 3.</li>
          <li><code>"^1.2.3"</code>: same major, and at least 1.2.3. (Ignore the special rules for 0.x versions.)</li>
        </ul>`,
      starter: `function satisfies(version, range) {

}`,
      hint: 'Split both into numbers. For ^: v[0] === r[0] and the version is not older than the range base (compare minor, then patch). For ~: v[0] === r[0] && v[1] === r[1] && v[2] >= r[2].',
      solution: `function satisfies(version, range) {
  const v = version.split(".").map(Number);
  const op = range[0] === "^" || range[0] === "~" ? range[0] : "";
  const r = range.slice(op.length).split(".").map(Number);
  const notOlder = v[1] > r[1] || (v[1] === r[1] && v[2] >= r[2]);
  if (op === "^") return v[0] === r[0] && notOlder;
  if (op === "~") return v[0] === r[0] && v[1] === r[1] && v[2] >= r[2];
  return v[0] === r[0] && v[1] === r[1] && v[2] === r[2];
}`,
      tests: `
        test('exact', () => { assertEqual(satisfies('1.2.3', '1.2.3'), true); assertEqual(satisfies('1.2.4', '1.2.3'), false); });
        test('tilde', () => { assertEqual(satisfies('1.2.9', '~1.2.3'), true); assertEqual(satisfies('1.3.0', '~1.2.3'), false); assertEqual(satisfies('1.2.2', '~1.2.3'), false); });
        test('caret', () => { assertEqual(satisfies('1.9.0', '^1.2.3'), true); assertEqual(satisfies('1.2.3', '^1.2.3'), true); assertEqual(satisfies('2.0.0', '^1.2.3'), false); assertEqual(satisfies('1.1.9', '^1.2.3'), false); assertEqual(satisfies('1.2.2', '^1.2.3'), false); });
      `
    }
  ],
  mistakes: [
    'Committing node_modules, or not committing the lockfile.',
    'Mixing import and require in the same file without knowing which system it uses.',
    'Comparing versions as strings ("1.10.0" < "1.9.0" is true as text).',
    'Installing a large package for something the platform already does.'
  ],
  recap: [
    'Node.js runs JavaScript outside the browser, with process and node: modules instead of window and the DOM.',
    'ES modules (import/export) are the standard; CommonJS (require) is the older Node style.',
    'package.json lists scripts and dependencies; npm install adds, npm run runs.',
    'Semantic versions are MAJOR.MINOR.PATCH; ^ allows minor updates, ~ patch only; the lockfile pins exact versions.'
  ],
  project: {
    id: 'npm-project',
    title: 'Project: Install order',
    instructions: `<p>A package manager must install dependencies <b>before</b> the packages that need them. Write <code>installOrder(packages)</code> where <code>packages</code> maps each name to the names it depends on:</p>
      <pre>{ app: ["express", "lodash"], express: ["body-parser"], "body-parser": [], lodash: [] }</pre>
      <ul>
        <li>Return an array with every package after all of its dependencies. Visit packages and their dependencies in the order they are listed (depth-first), so the answer above is <code>["body-parser", "express", "lodash", "app"]</code>.</li>
        <li>If there is a cycle, throw an <code>Error</code> whose message starts with <code>"cycle:"</code>.</li>
      </ul>`,
    starter: `function installOrder(packages) {

}`,
    hint: 'This is a topological sort by DFS. Keep a Set of done packages and a Set of packages "in progress". visit(name): if done return; if in progress throw cycle; mark in progress; visit each dependency; mark done and push name.',
    solution: `function installOrder(packages) {
  const order = [];
  const done = new Set();
  const visiting = new Set();
  function visit(name) {
    if (done.has(name)) return;
    if (visiting.has(name)) throw new Error("cycle: " + [...visiting, name].join(" -> "));
    visiting.add(name);
    for (const dep of packages[name] || []) visit(dep);
    visiting.delete(name);
    done.add(name);
    order.push(name);
  }
  for (const name of Object.keys(packages)) visit(name);
  return order;
}`,
    tests: `
      test('dependencies first', () => assertEqual(installOrder({ app: ['express', 'lodash'], express: ['body-parser'], 'body-parser': [], lodash: [] }), ['body-parser', 'express', 'lodash', 'app']));
      test('shared dependency installed once', () => assertEqual(installOrder({ a: ['c'], b: ['c'], c: [] }), ['c', 'a', 'b']));
      test('cycle', () => { let msg = ''; try { installOrder({ a: ['b'], b: ['c'], c: ['a'] }); } catch (e) { msg = e.message; } assert(msg.startsWith('cycle:'), 'Expected a cycle error, got: ' + msg); });
      test('every package appears after its dependencies', () => { const pkgs = { web: ['ui', 'api'], ui: ['utils'], api: ['utils', 'db'], db: [], utils: [] }; const order = installOrder(pkgs); assertEqual(order.length, 5); for (const [name, deps] of Object.entries(pkgs)) for (const d of deps) assert(order.indexOf(d) < order.indexOf(name), d + ' must come before ' + name); });
    `,
    stretch: ['Group the result into "waves" of packages that could be installed in parallel.']
  },
  quiz: [
    { q: 'What does Node.js have that the browser does not?', options: ['The DOM', 'File system access and process', 'localStorage', 'window'], answer: 1, explain: 'Node can read files and run servers.' },
    { q: 'Which range allows 3.7.0 but not 4.0.0?', options: ['3.6.0', '~3.6.0', '^3.6.0', '3.x.x only'], answer: 2, explain: 'Caret allows minor and patch updates.' },
    { q: 'Why commit package-lock.json?', options: ['It is required by Git', 'So everyone installs exactly the same versions', 'It makes installs slower', 'It holds your code'], answer: 1, explain: 'Reproducible installs.' },
    { q: 'A MAJOR version bump means...', options: ['Only bug fixes', 'New features, nothing breaks', 'Breaking changes', 'Nothing'], answer: 2, explain: 'Read the upgrade notes.' }
  ]
});
