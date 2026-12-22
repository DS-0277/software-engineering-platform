// Chapter 4 · labs: an npm terminal, pip install workflow, "what ships?" in 3D, and the supply-chain workflow
(function () {
  var C = FW3D.C;
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  FWPICS.push({ lesson: 'deptree', file: 'ch04-dep-tree.jpg', title: 'Three packages, a whole tree',
    alt: 'A warm wooden workshop wall where a developer has hung three labelled crates: EXPRESS, ZOD and VITEST. From each crate, roots and branches grow down and sideways into many smaller labelled boxes (BODY-PARSER, DEBUG, BYTES, VITE, ESBUILD, ROLLUP). Two different boxes are both labelled DEBUG but in different colours, one marked v2 and one v4, hanging on different branches.',
    caption: 'You install three packages; each brings its own dependencies, and theirs bring more. Sometimes two parts of the tree need different versions of the same package, as with debug v2 and v4 here.' });

  /* --------------------------------------------------------------- npm terminal */
  var REG = {
    express: { v: '4.19.2', deps: { 'body-parser': '1.20.2', cookie: '0.6.0', debug: '2.6.9' } },
    'body-parser': { v: '1.20.2', deps: { debug: '2.6.9', bytes: '3.1.2' } },
    cookie: { v: '0.6.0', deps: {} }, bytes: { v: '3.1.2', deps: {} },
    debug: { v: '2.6.9', deps: { ms: '2.0.0' } }, ms: { v: '2.0.0', deps: {} },
    zod: { v: '3.23.8', deps: {} }, lodash: { v: '4.17.21', deps: {} },
    vitest: { v: '1.6.0', deps: { vite: '5.2.11', chai: '4.4.1', debug: '4.3.4' } },
    vite: { v: '5.2.11', deps: { esbuild: '0.20.2', rollup: '4.17.2' } }, esbuild: { v: '0.20.2', deps: {} }, rollup: { v: '4.17.2', deps: {} }, chai: { v: '4.4.1', deps: {} }
  };
  var VERS = { debug: { '2.6.9': { ms: '2.0.0' }, '4.3.4': { ms: '2.1.2' } }, ms: { '2.0.0': {}, '2.1.2': {} } };
  function depsOf(name, ver) { return (VERS[name] && VERS[name][ver]) || (REG[name] ? REG[name].deps : {}); }
  // lay out node_modules like npm: hoist the first version of each name to the top, nest conflicts
  function layout(pkg) {
    var top = {}, nested = {}, all = {};
    function place(name, ver, parentPath) {
      var here = name;
      if (!top[name]) top[name] = ver;
      else if (top[name] !== ver) { (nested[parentPath] = nested[parentPath] || {})[name] = ver; here = parentPath + '/node_modules/' + name; }
      if (all[name + '@' + ver]) return;
      all[name + '@' + ver] = 1;
      var d = depsOf(name, ver); Object.keys(d).forEach(function (k) { place(k, d[k], here); });
    }
    var direct = Object.assign({}, pkg.dependencies, pkg.devDependencies);
    Object.keys(direct).forEach(function (n) { place(n, REG[n].v, ''); });
    return { top: top, nested: nested, count: Object.keys(all).length };
  }
  function pj(s) { return JSON.stringify(s.pkg, null, 2); }
  FWTERM.labs.push({
    id: 'npm-basics', lesson: 'npm', kicker: 'Terminal lab · npm', title: 'Start a Node project',
    brief: 'An empty folder. Create package.json, add Express as a runtime dependency and Vitest as a dev dependency, add a test script and run it. The panel shows package.json and node_modules as they change.',
    window: 'zsh — ~/shop-api', prompt: '~/shop-api $', intro: ['Try: npm init -y'],
    init: function () { return { pkg: null, nm: null, lock: false, ran: false }; },
    commands: [
      { re: /^npm init( -y| --yes)?$/, help: 'npm init -y', run: function (s, m) { if (!m[1]) return 'This utility will walk you through creating a package.json file.\n(in this lab, use npm init -y to accept the defaults)'; s.pkg = { name: 'shop-api', version: '1.0.0', scripts: { test: 'echo "Error: no test specified" && exit 1' }, dependencies: {}, devDependencies: {} }; return 'Wrote to ~/shop-api/package.json:\n\n' + pj(s); } },
      { re: /^npm (?:install|i|add)( -D| --save-dev)? ([a-z@][\w./@-]*)$/, help: 'npm install <pkg>  |  npm install -D <pkg>', run: function (s, m) {
        if (!s.pkg) return { out: 'npm ERR! enoent Could not read package.json. Run npm init -y first.', err: true };
        var name = m[2].replace(/@[\d^~.]+$/, ''); if (!REG[name]) return { out: 'npm ERR! 404 Not Found - GET https://registry.npmjs.org/' + name + ' - Not found\n(is the name spelled right? typosquats live one letter away)', err: true };
        var dev = !!m[1], from = dev ? 'devDependencies' : 'dependencies', other = dev ? 'dependencies' : 'devDependencies';
        delete s.pkg[other][name]; s.pkg[from][name] = '^' + REG[name].v; s.lock = true; s.nm = layout(s.pkg);
        return '\nadded ' + s.nm.count + ' packages, and audited ' + (s.nm.count + 1) + ' packages in 2s\n\nfound 0 vulnerabilities'; } },
      { re: /^npm (?:uninstall|rm|remove) ([\w@./-]+)$/, help: 'npm uninstall <pkg>', run: function (s, m) { if (!s.pkg) return { out: 'npm ERR! no package.json', err: true }; delete s.pkg.dependencies[m[1]]; delete s.pkg.devDependencies[m[1]]; s.nm = layout(s.pkg); return '\nremoved packages, ' + s.nm.count + ' left'; } },
      { re: /^npm (?:install|i|ci)$/, help: 'npm install  |  npm ci', run: function (s) { if (!s.pkg) return { out: 'npm ERR! no package.json', err: true }; s.nm = layout(s.pkg); s.lock = true; return 'added ' + s.nm.count + ' packages in 1s'; } },
      { re: /^npm pkg set scripts\.(\w+)=["']?(.+?)["']?$/, help: 'npm pkg set scripts.test="vitest run"', run: function (s, m) { if (!s.pkg) return { out: 'npm ERR! no package.json', err: true }; s.pkg.scripts[m[1]] = m[2]; return ''; } },
      { re: /^npm (?:run )?(test|start|t)$|^npm run (\w+)$/, help: 'npm test  |  npm run <script>', run: function (s, m) {
        if (!s.pkg) return { out: 'npm ERR! no package.json', err: true };
        var name = m[1] === 't' ? 'test' : (m[1] || m[2]), cmd = s.pkg.scripts[name];
        if (!cmd) return { out: 'npm ERR! Missing script: "' + name + '"', err: true };
        var out = '\n> shop-api@1.0.0 ' + name + '\n> ' + cmd + '\n\n';
        if (/^vitest/.test(cmd)) { if (!s.pkg.devDependencies.vitest && !s.pkg.dependencies.vitest) return { out: out + 'sh: vitest: command not found', err: true }; s.ran = true; return out + ' ✓ src/cart.test.js (3 tests) 4ms\n\n Test Files  1 passed (1)\n      Tests  3 passed (3)'; }
        if (/exit 1/.test(cmd)) return { out: out + 'Error: no test specified', err: true };
        return out + '(ran)'; } },
      { re: /^npm ls( --all)?$/, help: 'npm ls --all', run: function (s) {
        if (!s.pkg) return { out: 'npm ERR! no package.json', err: true };
        var lines = ['shop-api@1.0.0'], direct = Object.assign({}, s.pkg.dependencies, s.pkg.devDependencies), keys = Object.keys(direct);
        function walk(name, ver, pre, last, depth, seen) { lines.push(pre + (last ? '└─ ' : '├─ ') + name + '@' + ver); if (depth > 3 || seen[name]) return; var d = depsOf(name, ver), k = Object.keys(d); k.forEach(function (c, i) { var s2 = Object.assign({}, seen); s2[name] = 1; walk(c, d[c], pre + (last ? '   ' : '│  '), i === k.length - 1, depth + 1, s2); }); }
        keys.forEach(function (k, i) { walk(k, REG[k].v, '', i === keys.length - 1, 0, {}); });
        return lines.join('\n'); } },
      { re: /^cat package\.json$/, help: 'cat package.json', run: function (s) { return s.pkg ? pj(s) : { out: 'cat: package.json: No such file or directory', err: true }; } },
      { re: /^ls( -a)?$/, help: 'ls', run: function (s) { return [s.pkg ? 'package.json' : '', s.lock ? 'package-lock.json' : '', s.nm ? 'node_modules/' : '', 'src/'].filter(Boolean).join('  '); } }
    ],
    missions: [
      { text: 'Create package.json', done: function (s) { return !!s.pkg; } },
      { text: 'Add express as a runtime dependency', done: function (s) { return !!(s.pkg && s.pkg.dependencies.express); } },
      { text: 'Add vitest as a dev dependency', done: function (s) { return !!(s.pkg && s.pkg.devDependencies.vitest); } },
      { text: 'Make the test script run "vitest run"', done: function (s) { return !!(s.pkg && /^vitest/.test(s.pkg.scripts.test)); } },
      { text: 'Run the tests', done: function (s) { return s.ran; } }
    ],
    solution: ['npm init -y', 'npm install express', 'npm install -D vitest', 'npm pkg set scripts.test="vitest run"', 'npm test', 'npm ls --all'],
    panel: function (s) {
      if (!s.pkg) return '<h5>Folder</h5><div class="files"><span>src/</span></div><h5>package.json</h5><div class="files"><span class="bad">not created yet</span></div>';
      var h = '<h5>package.json</h5><pre class="fw-json">' + esc(pj(s)) + '</pre>';
      if (s.nm) {
        h += '<h5>node_modules (' + s.nm.count + ' packages)</h5><div class="files">' + Object.keys(s.nm.top).sort().map(function (k) { var d = s.pkg.dependencies[k] ? 'stg' : s.pkg.devDependencies[k] ? 'new' : ''; return '<span class="' + d + '">' + k + '@' + s.nm.top[k] + (d === 'stg' ? ' · dependency' : d === 'new' ? ' · dev' : '') + '</span>'; }).join('');
        Object.keys(s.nm.nested).forEach(function (p) { Object.keys(s.nm.nested[p]).forEach(function (k) { h += '<span class="mod">' + p + '/node_modules/' + k + '@' + s.nm.nested[p][k] + ' · nested</span>'; }); });
        h += '</div>';
      }
      return h;
    }
  });

  /* --------------------------------------------------------------- pip install workflow */
  FWFLOW.labs.push({
    id: 'pip-flow', lesson: 'pypkg', kicker: 'Workflow · pip install', title: 'What pip does with "fastapi>=0.110"',
    brief: 'From the requirement you type to files in your virtual environment.',
    w: 900, h: 320,
    nodes: [
      { id: 'req', x: 20, y: 30, w: 170, h: 60, label: 'Requirement', sub: 'fastapi>=0.110', color: '#d9622b', shape: 'doc' },
      { id: 'pypi', x: 250, y: 30, w: 170, h: 60, label: 'PyPI index', sub: 'pypi.org/simple/fastapi', color: '#3f7fb3', shape: 'cloud' },
      { id: 'pick', x: 480, y: 30, w: 190, h: 60, label: 'Pick a file', sub: 'newest match + wheel tags', color: '#d99a12' },
      { id: 'resolve', x: 720, y: 30, w: 160, h: 60, label: 'Resolve deps', sub: 'pydantic, starlette…', color: '#7a4b78' },
      { id: 'wheel', x: 480, y: 200, w: 190, h: 60, label: 'Wheel (.whl)', sub: 'ready to unpack', color: '#5f8a2e' },
      { id: 'sdist', x: 720, y: 200, w: 160, h: 60, label: 'Source (.tar.gz)', sub: 'build: may need a compiler', color: '#c8372d', shape: 'doc' },
      { id: 'venv', x: 160, y: 200, w: 230, h: 60, label: '.venv/site-packages', sub: '+ console scripts in .venv/bin', color: '#17807a', shape: 'drum' }
    ],
    edges: [
      { from: 'req', to: 'pypi', label: 'ask' }, { from: 'pypi', to: 'pick', label: 'file list' }, { from: 'pick', to: 'resolve', label: 'metadata' },
      { from: 'pick', to: 'wheel', label: 'tags match' }, { from: 'pick', to: 'sdist', label: 'no wheel', dashed: true }, { from: 'sdist', to: 'wheel', label: 'build', dashed: true }, { from: 'wheel', to: 'venv', label: 'unpack' }
    ],
    steps: [
      { title: 'You ask for a requirement', text: '<code>pip install "fastapi>=0.110"</code> inside an activated venv. The specifier allows any version 0.110 or newer.', on: ['req'] },
      { title: 'pip reads the index', text: 'It fetches the list of files for the project from PyPI\'s simple index: every version, each with wheels for different platforms and a source archive.', on: ['req', 'pypi'], go: [['req', 'pypi'], ['pypi', 'pick']] },
      { title: 'It picks the newest compatible file', text: 'The newest version that matches, with a wheel whose tags fit your Python and platform, for example <code>py3-none-any</code> (pure Python) or <code>cp312-cp312-macosx_11_0_arm64</code>.', on: ['pick'] },
      { title: 'It resolves dependencies', text: 'fastapi\'s metadata requires pydantic and starlette with ranges. pip repeats the process for each, backtracking if two requirements clash.', on: ['pick', 'resolve'], go: [['pick', 'resolve']] },
      { title: 'No wheel? Build from source', text: 'If no wheel fits (new Python version, unusual platform), pip downloads the source archive and builds it. Packages with C extensions then need a compiler: the source of many confusing errors.', on: ['sdist', 'wheel'], go: [['pick', 'sdist'], ['sdist', 'wheel']], bad: ['sdist'] },
      { title: 'Unpack into the environment', text: 'Wheels are unpacked into <code>.venv/lib/python3.12/site-packages</code>; commands like <code>fastapi</code> go into <code>.venv/bin</code>. Nothing touches the system Python.', on: ['wheel', 'venv'], go: [['pick', 'wheel'], ['wheel', 'venv']] }
    ]
  });

  /* --------------------------------------------------------------- 3D: what ships? */
  FW3D.labs.push({
    id: 'what-ships', lesson: 'depkinds', kicker: '3D lab · runtime vs dev', title: 'What goes to production?',
    brief: 'An Express API is built in CI and deployed with only its runtime dependencies (npm ci --omit=dev). Follow which packages make it onto the production server, then see what happens when express is listed in the wrong place.',
    stats: ['Package', 'Now at', 'Result'],
    stations: [
      { id: 'pkg', name: 'package.json', sub: 'dependencies · devDependencies', color: C.mustard, model: 'book', x: -10, z: 0 },
      { id: 'ci', name: 'CI BUILD', sub: 'npm ci · test · build', color: C.lake, model: 'press', x: -4.5, z: 0 },
      { id: 'tools', name: 'DEV TOOLS', sub: 'vitest · eslint · typescript', color: C.plum, model: 'bench', x: -4.5, z: -5 },
      { id: 'filter', name: 'PROD INSTALL', sub: 'npm ci --omit=dev', color: C.teal, model: 'funnel', x: 1.5, z: 0 },
      { id: 'image', name: 'IMAGE', sub: 'dist/ + node_modules', color: C.walnut, model: 'crate', x: 6, z: 0 },
      { id: 'server', name: 'PRODUCTION', sub: 'node dist/server.js', color: C.persimmon, model: 'server', x: 10.5, z: 0 },
      { id: 'bin', name: 'LEFT BEHIND', sub: 'never shipped', color: C.sand, model: 'box', x: 1.5, z: 5 }
    ],
    tracks: [['pkg', 'ci'], ['ci', 'tools'], ['ci', 'filter'], ['filter', 'image'], ['image', 'server'], ['filter', 'bin']],
    code: [
      { f: 'package.json' },
      { id: 'd0', t: '"dependencies": {' }, { id: 'd1', t: '  "express": "^4.19.2", "zod": "^3.23.8"' }, { id: 'd2', t: '},' },
      { id: 'v0', t: '"devDependencies": {' }, { id: 'v1', t: '  "vitest": "^1.6.0", "eslint": "^9.3.0", "typescript": "^5.4.5"' }, { id: 'vx', t: '  "express": "^4.19.2"   <c>// in the wrong list</c>' }, { id: 'v2', t: '}' },
      { f: 'Dockerfile (final stage)' }, { id: 'k1', t: 'RUN npm ci --omit=dev' }, { id: 'k2', t: 'COPY --from=build /app/dist ./dist\nCMD ["node", "dist/server.js"]' }
    ],
    scenarios: [
      { key: 'right', label: 'Packages in the right lists', tone: 'ok', item: 'express · zod · vitest…', steps: [
        { at: 'pkg', pk: 'req', title: 'Two lists, one question', text: 'Runtime packages (imported by the server) are in <code>dependencies</code>; tools for building and testing are in <code>devDependencies</code>.', lines: ['d1', 'v1'] },
        { at: 'ci', pk: 'req', tag: 'all packages', title: 'CI installs everything', text: 'The build stage needs the tools: <code>npm ci</code> installs both lists, then runs tests and compiles TypeScript into <code>dist/</code>.' },
        { at: 'tools', pk: 'res', tag: 'tests ✓', title: 'Dev tools do their job', text: 'Vitest, ESLint and TypeScript run here and only here.' },
        { at: 'filter', pk: 'req', tag: 'omit=dev', title: 'The production install filters', text: 'The final image runs <code>npm ci --omit=dev</code>: only <code>dependencies</code> are installed.', lines: ['k1'] },
        { at: 'bin', pk: 'none', title: 'Tools stay behind', text: 'vitest, eslint and typescript (and their hundreds of transitive packages) never reach production: a smaller, faster, safer image.' },
        { at: 'image', pk: 'req', tag: 'express · zod', title: 'The image holds what runs', text: 'Compiled <code>dist/</code> plus express and zod with their dependencies.', lines: ['k2'] },
        { at: 'server', pk: 'res', tag: 'listening :8080', result: '200 MB image, server up', title: 'It starts', text: '<code>require(\'express\')</code> finds its package. Done.' }
      ] },
      { key: 'wrong', label: 'express in devDependencies', tone: 'bad', item: 'express', bad: ['vx'], steps: [
        { at: 'pkg', pk: 'warn', title: 'A package in the wrong list', text: 'Someone ran <code>npm install -D express</code>. It works on every laptop and in CI, because those install dev dependencies too.', lines: ['vx'] },
        { at: 'ci', pk: 'res', tag: 'tests ✓', title: 'CI is green', text: 'Tests pass: CI installed everything.' },
        { at: 'filter', pk: 'warn', tag: 'omit=dev', title: 'Production skips dev dependencies', text: 'The final stage installs only <code>dependencies</code>. express is in the other list.', lines: ['k1'] },
        { at: 'bin', pk: 'warn', title: 'express is left behind', text: 'It goes to the pile that never ships.' },
        { at: 'server', pk: 'stuck', title: 'The server starts…', text: 'Node runs <code>dist/server.js</code>, whose first line is <code>require(\'express\')</code>.', lines: ['k2'],
          pop: { kind: 'red', t: "Flow broken: Error: Cannot find module 'express'", p: 'express is imported by production code, so it must be a runtime dependency. Run npm install express (without -D) and redeploy. A checker like knip or eslint-plugin-import catches this in CI.', fix: 'right', fixStep: 0 } }
      ] },
      { key: 'bloat', label: 'Tools in dependencies', tone: 'warn', item: 'vitest · typescript', steps: [
        { at: 'pkg', pk: 'warn', title: 'Everything in one list', text: 'The project put vitest, eslint and typescript in <code>dependencies</code> "to be safe".' },
        { at: 'filter', pk: 'warn', tag: '+600 packages', title: 'Nothing gets filtered', text: '<code>--omit=dev</code> has nothing to omit.', lines: ['k1'] },
        { at: 'server', pk: 'warn', tag: '1.2 GB image', result: 'works, but heavy', title: 'It runs, slowly to deploy', text: 'The server works, but the image is six times bigger, deploys are slower, and every extra package is more attack surface.',
          pop: { kind: 'warn', t: 'Bloated: build tools shipped to production', p: 'Move tools to devDependencies so production installs skip them.', fix: 'right', fixStep: 0 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- supply chain workflow */
  FWFLOW.labs.push({
    id: 'supply-flow', lesson: 'supplychain', kicker: 'Workflow · supply-chain attack', title: 'Where each defence stops an attack',
    brief: 'An attacker steals a maintainer\'s token and publishes a malicious patch version. Follow it towards your servers and see which defence catches it.',
    w: 900, h: 330,
    nodes: [
      { id: 'att', x: 20, y: 30, w: 160, h: 60, label: 'Attacker', sub: 'stolen npm token', color: '#c8372d', shape: 'pill' },
      { id: 'reg', x: 230, y: 30, w: 170, h: 60, label: 'Registry', sub: 'logger@7.4.1 (bad)', color: '#3f7fb3', shape: 'cloud' },
      { id: 'prov', x: 450, y: 30, w: 190, h: 60, label: 'Provenance check', sub: 'no CI attestation!', color: '#7a4b78' },
      { id: 'lock', x: 690, y: 30, w: 190, h: 60, label: 'Your lockfile', sub: 'logger@7.4.0 + hash', color: '#5f8a2e', shape: 'doc' },
      { id: 'bot', x: 230, y: 200, w: 170, h: 60, label: 'Update PR', sub: 'bump to 7.4.1', color: '#d99a12' },
      { id: 'scan', x: 450, y: 200, w: 190, h: 60, label: 'Behaviour scan', sub: 'new install script + network', color: '#17807a' },
      { id: 'ci', x: 690, y: 200, w: 190, h: 60, label: 'CI install', sub: 'ignore-scripts', color: '#5a3f2a' }
    ],
    edges: [
      { from: 'att', to: 'reg', label: 'publish' }, { from: 'reg', to: 'prov', label: 'check' }, { from: 'reg', to: 'lock', label: 'npm install?', bend: -0.12 },
      { from: 'reg', to: 'bot', label: 'new version' }, { from: 'bot', to: 'scan' }, { from: 'scan', to: 'ci' }
    ],
    steps: [
      { title: 'A malicious version is published', text: 'With a stolen token, the attacker publishes <code>logger@7.4.1</code>. Its <code>postinstall</code> script sends environment variables to a remote server.', on: ['att', 'reg'], go: [['att', 'reg']], bad: ['att'] },
      { title: 'Defence 1: your lockfile', text: 'Existing projects have <code>logger@7.4.0</code> locked with an integrity hash. <code>npm ci</code> keeps installing 7.4.0, so nothing changes until someone updates.', on: ['reg', 'lock'], go: [['reg', 'lock']] },
      { title: 'Defence 2: provenance', text: 'Real releases of logger are built by GitHub Actions with provenance. 7.4.1 was published from a laptop without it: a strong warning sign that tooling (and the registry UI) can show.', on: ['reg', 'prov'], go: [['reg', 'prov']] },
      { title: 'An update PR arrives', text: 'Renovate or Dependabot opens "bump logger to 7.4.1". This is where many attacks get in.', on: ['reg', 'bot'], go: [['reg', 'bot']] },
      { title: 'Defence 3: behaviour scanning', text: 'A scanner such as Socket comments on the PR: "new install script", "network access added in a patch release". A reviewer stops the merge.', on: ['bot', 'scan'], go: [['bot', 'scan']] },
      { title: 'Defence 4: no install scripts', text: 'Even if merged, CI installs with <code>ignore-scripts</code>, so the <code>postinstall</code> never runs and secrets stay put. Layers of defence, not one perfect tool.', on: ['scan', 'ci'], go: [['scan', 'ci']] }
    ]
  });
})();
