// Frameworks, Libraries & Tools · Chapter 4 · Package managers and dependencies
window.LESSONS.push({
  id: 'npm',
  title: 'npm, pnpm and Yarn: package.json and node_modules',
  summary: 'What npm actually does when you install, the parts of package.json, scripts and npx, and how pnpm and Yarn differ.',
  sections: [
    { heading: 'The problem', html: `<p>Every JavaScript project starts with <code>npm install</code>, and every developer has seen a <code>node_modules</code> folder with 800 packages and 300 MB in it after installing three. What is in <code>package.json</code>, what does install do, why does <code>npm run dev</code> work, and what is the difference between npm, pnpm and Yarn?</p>` },
    { heading: 'How it works', html: `<ul><li><code>package.json</code> is the project's manifest: <code>name</code>, <code>version</code>, <code>scripts</code>, <code>dependencies</code>, <code>devDependencies</code>, and settings like <code>"type": "module"</code> and <code>engines</code>.</li><li><code>npm install express</code> asks the registry for a version matching the range, downloads it and <b>all of its dependencies</b> (transitive dependencies), writes them into <code>node_modules</code>, adds <code>"express": "^4.19.2"</code> to package.json, and records exact versions in <code>package-lock.json</code>.</li><li><code>npm install</code> with no name installs everything package.json lists.</li><li><b>Scripts</b>: <code>npm run build</code> runs the <code>build</code> script with <code>node_modules/.bin</code> on PATH, so locally installed tools like <code>vite</code> or <code>vitest</code> work without a global install. <code>npm test</code> and <code>npm start</code> are shortcuts.</li><li><code>npx tool</code> runs a package's command once, downloading it if needed (<code>npx create-vite@latest</code>).</li></ul><p>Run it yourself in the terminal lab: create a project, add a runtime dependency and a dev tool, and run tests.</p>` },
    { heading: 'Under the hood', html: `<p>Install has three phases: <b>resolve</b> (work out one version for every package in the tree, preferring versions already in the lockfile), <b>fetch</b> (download tarballs into a global cache, checking each one's integrity hash), and <b>link</b> (lay out <code>node_modules</code> and run install scripts). npm and Yarn Classic <b>hoist</b> packages to the top of node_modules so they can be shared; when two versions are needed, one is nested deeper (Lesson 4.5).</p><p><b>pnpm</b> stores each version once on your disk in a content-addressed store and links it into projects, so installs are fast and use far less space; its node_modules is strict, so code cannot import packages it did not declare. <b>Yarn Berry</b> can skip node_modules entirely (Plug'n'Play). <b>Workspaces</b> (all three) manage several packages in one repo.</p>` },
    { heading: 'Worked example', html: `<pre><code>{
  "name": "shop-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch src/server.js",
    "test": "vitest run",
    "lint": "eslint ."
  },
  "dependencies": { "express": "^4.19.2", "zod": "^3.23.8" },
  "devDependencies": { "vitest": "^1.6.0", "eslint": "^9.3.0" },
  "engines": { "node": "&gt;=20" },
  "packageManager": "pnpm@9.1.0"
}</code></pre><p><code>packageManager</code> lets Corepack install exactly that pnpm version for everyone.</p>` },
    { heading: 'In real tools', html: `<p>npm ships with Node. pnpm is popular for speed and monorepos (Vue, Vite and Next.js repos use it). Yarn is common in older React projects. Bun includes its own very fast package manager. Deno can import npm packages directly. Lifecycle scripts: <code>pre</code>/<code>post</code> scripts run around a script (<code>prebuild</code>, <code>postinstall</code>).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Installing project tools globally (<code>npm i -g</code>) instead of as dev dependencies.</li><li>Committing <code>node_modules</code>.</li><li>Mixing package managers in one repo (both <code>package-lock.json</code> and <code>pnpm-lock.yaml</code>).</li><li>Deleting the lockfile to "fix" an install problem.</li><li>Importing a package that is only present because something else depends on it (a "phantom dependency"); pnpm catches this.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Declare every package you import, and nothing you do not.</li><li>Use scripts as the team's command menu (<code>dev</code>, <code>test</code>, <code>lint</code>, <code>build</code>).</li><li>Pin the package manager with <code>packageManager</code> and Corepack.</li><li>Commit the lockfile; use one package manager per repo.</li><li>Use <code>npx</code> or <code>pnpm dlx</code> for one-off generators.</li></ol>` }
  ],
  recap: [
    'package.json is the manifest; the lockfile records exact versions.',
    'install = resolve, fetch (with integrity checks), link.',
    'Scripts run with node_modules/.bin on PATH.',
    'pnpm saves space with a shared store and strict layout.',
    'Declare what you import; one package manager per repo.'
  ],
  exercises: [
    {
      id: 'npm-run', title: 'Which scripts does npm run?',
      instructions: '<p>When you run <code>npm run build</code>, npm runs <code>prebuild</code> (if it exists), then <code>build</code>, then <code>postbuild</code> (if it exists). Write <code>runOrder(scripts, name)</code> returning the list of script names that will run, or throws an <code>Error</code> with message <code>Missing script: "name"</code> if <code>name</code> itself is not defined.</p>',
      starter: `function runOrder(scripts, name) {

}

console.log(runOrder({ prebuild: 'rimraf dist', build: 'vite build' }, 'build'));`,
      solution: `function runOrder(scripts, name) {
  if (!(name in scripts)) throw new Error('Missing script: "' + name + '"');
  return ['pre' + name, name, 'post' + name].filter((n) => n in scripts);
}

console.log(runOrder({ prebuild: 'rimraf dist', build: 'vite build' }, 'build'));`,
      tests: `
        test('pre and main', () => assertEqual(runOrder({ prebuild: 'x', build: 'y' }, 'build'), ['prebuild', 'build']));
        test('all three', () => assertEqual(runOrder({ pretest: 'a', test: 'b', posttest: 'c' }, 'test'), ['pretest', 'test', 'posttest']));
        test('only main', () => assertEqual(runOrder({ dev: 'vite' }, 'dev'), ['dev']));
        test('missing', () => { let msg = ''; try { runOrder({}, 'start'); } catch (e) { msg = e.message; } assertEqual(msg, 'Missing script: "start"'); });
      `,
      hint: 'Build the three names and filter by what exists.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'npm-global', title: 'Global or local?',
      instructions: '<p>A README says "run <code>npm install -g vitest</code>, then <code>vitest</code>". A teammate has a different global version and their tests behave differently. Better approach?</p>',
      options: [
        { text: 'Install vitest as a devDependency and run it with an npm script (npm test).', why: 'Correct: the lockfile pins one version for everyone.' },
        { text: 'Everyone installs the same global version by hand.', why: 'Fragile and invisible to CI.' },
        { text: 'Copy vitest\'s code into the repo.', why: 'No.' }
      ],
      answer: 0, hint: 'node_modules/.bin is on PATH inside scripts.'
    }
  ],
  quiz: [
    { q: 'Why does npm run build find vite without a global install?', options: ['Scripts add node_modules/.bin to PATH', 'npm downloads it each time', 'vite is built into Node'], answer: 0, explain: 'Local tools just work in scripts.' },
    { q: 'What does npx create-vite@latest do?', options: ['Runs that package\'s command once', 'Adds it to dependencies', 'Publishes a package'], answer: 0, explain: 'One-off execution.' },
    { q: 'pnpm saves disk space by:', options: ['Compressing files', 'Storing each version once and linking it into projects', 'Skipping dependencies'], answer: 1, explain: 'A content-addressed store.' },
    { q: 'A phantom dependency is:', options: ['A package you import without declaring it', 'A deleted package', 'A dev dependency'], answer: 0, explain: 'It works by accident until the tree changes.' },
    { q: 'What does the packageManager field do?', options: ['Pins the package manager version via Corepack', 'Lists dependencies', 'Chooses a registry'], answer: 0, explain: 'Same pnpm or Yarn for everyone.' }
  ],
  project: {
    id: 'npm-project', title: 'Choose npm, pnpm or Yarn', kind: 'decision',
    instructions: '<p>A team is starting a monorepo with a Next.js app, a shared UI library and an Express API. Choose a package manager and explain the setup.</p>',
    prompts: [{ label: 'Your choice and reasons.', rows: 4 }, { label: 'Workspace layout and root scripts.', rows: 4 }],
    checklist: ['Names a choice with concrete reasons (speed, disk, strictness, workspaces).', 'Uses workspaces for the three packages.', 'Pins the package manager.', 'One lockfile at the root.', 'Root scripts for dev, test and build across packages.'],
    model: '<p>pnpm: fast installs, small disk use, strict node_modules that catch undeclared imports, first-class workspaces. Layout: <code>pnpm-workspace.yaml</code> with <code>apps/*</code> and <code>packages/*</code>; <code>apps/web</code>, <code>apps/api</code>, <code>packages/ui</code>. The app depends on <code>"@shop/ui": "workspace:*"</code>. Root package.json pins <code>"packageManager": "pnpm@9.x"</code> and has scripts <code>pnpm -r test</code>, <code>pnpm --filter web dev</code>. One <code>pnpm-lock.yaml</code> at the root; CI runs <code>pnpm install --frozen-lockfile</code>.</p>',
    hint: 'Workspaces and strictness matter in monorepos.'
  }
});

window.LESSONS.push({
  id: 'pypkg',
  title: 'Python packages: pip, PyPI, pyproject.toml and uv',
  summary: 'How pip finds and installs packages from PyPI, wheels vs source builds, requirements.txt vs pyproject.toml, and modern tools like uv and Poetry. Plus a quick tour of Maven, Gradle, SwiftPM and Cargo.',
  sections: [
    { heading: 'The problem', html: `<p>Python packaging has a reputation: <code>requirements.txt</code>, <code>setup.py</code>, <code>setup.cfg</code>, <code>pyproject.toml</code>, pip, pipenv, Poetry, conda, uv. Tutorials use different ones, and errors like "error: Microsoft Visual C++ 14.0 is required" or "externally-managed-environment" stop beginners cold. The landscape is now much simpler than it looks, once you know the pieces.</p>` },
    { heading: 'How it works', html: `<ul><li><b>PyPI</b> is the registry. <code>pip install requests</code> downloads from it into the <b>active environment</b> (use a venv, Lesson 2.4).</li><li>Packages come as <b>wheels</b> (<code>.whl</code>: ready-built, often per platform, installs in seconds) or <b>source distributions</b> (<code>.tar.gz</code>: must be built, may need a compiler).</li><li><b>pyproject.toml</b> is the modern standard manifest: <code>[project]</code> with <code>name</code>, <code>version</code>, <code>requires-python</code>, <code>dependencies</code>, and <code>[dependency-groups]</code> or tool-specific sections for dev dependencies.</li><li><b>requirements.txt</b> is a plain list for pip (<code>pip install -r requirements.txt</code>), often with exact pins.</li><li><b>uv</b> (very fast, from Astral) and <b>Poetry</b> manage the venv, dependencies and a lockfile together: <code>uv add fastapi</code>, <code>uv sync</code>, <code>uv run pytest</code>.</li></ul><p>Step through what happens during <code>pip install</code> in the workflow below.</p>` },
    { heading: 'Under the hood', html: `<p>pip reads the requirement, asks PyPI's index for the list of files for that project, picks the newest version that matches the specifiers and has a <b>compatible wheel</b> for your Python version and platform (tags like <code>cp312-cp312-macosx_11_0_arm64</code>), then resolves that package's own requirements the same way, backtracking if versions clash. Files are unpacked into the environment's <code>site-packages</code>; console scripts (like <code>pytest</code>) go into its <code>bin</code>. If no wheel matches, pip builds from source using the build backend declared in the package (setuptools, hatchling…), which is where compiler errors come from.</p><p>Other ecosystems share the same ideas: <b>Maven</b> and <b>Gradle</b> fetch JARs from Maven Central into a local cache (<code>~/.m2</code>, <code>~/.gradle</code>) and put them on the classpath; <b>Swift Package Manager</b> resolves Git-tagged packages into <code>Package.resolved</code>; <b>Cargo</b> uses crates.io and <code>Cargo.lock</code>; <b>Composer</b> serves PHP from Packagist.</p>` },
    { heading: 'Worked example', html: `<pre><code># pyproject.toml
[project]
name = "shop-api"
version = "0.1.0"
requires-python = "&gt;=3.12"
dependencies = ["fastapi&gt;=0.110", "sqlalchemy~=2.0"]

[dependency-groups]
dev = ["pytest&gt;=8", "ruff"]

$ uv add httpx            # updates pyproject.toml and uv.lock
$ uv sync                 # creates .venv and installs exactly the lock
$ uv run pytest           # runs inside the venv</code></pre>` },
    { heading: 'In real tools', html: `<p>pip + venv (always available), uv (fast all-in-one, increasingly the default), Poetry (popular lockfile-based workflow), PDM, Hatch, conda/mamba (also manages non-Python libraries, common in data science). <code>pipx</code> installs Python command-line tools in their own environments. Private indexes: Artifactory, AWS CodeArtifact, GitHub Packages.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>pip install</code> into the system Python ("externally-managed-environment" exists to stop this).</li><li>A <code>requirements.txt</code> with no versions at all, so each install differs.</li><li>Mixing conda and pip in one environment without care.</li><li>Different package names and import names (<code>pip install pillow</code>, <code>import PIL</code>; <code>scikit-learn</code> vs <code>sklearn</code>).</li><li>Pinning exact versions in a <i>library</i>'s dependencies, which makes it impossible to combine with others.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Always work in a venv (or let uv/Poetry manage it).</li><li>Declare dependencies in pyproject.toml; keep a lockfile for applications.</li><li>Libraries use ranges; applications lock exact versions.</li><li>Prefer packages that ship wheels for your platforms.</li><li>Use <code>python -m pip</code> when unsure which pip runs.</li></ol>` }
  ],
  recap: [
    'PyPI is the registry; pip installs into the active environment.',
    'Wheels are pre-built; source distributions need building.',
    'pyproject.toml is the standard manifest; uv and Poetry add lockfiles.',
    'Libraries use ranges; apps lock exact versions.',
    'Maven, Gradle, SwiftPM and Cargo follow the same pattern.'
  ],
  exercises: [
    {
      id: 'pypkg-req', title: 'Parse a requirement',
      instructions: '<p>Write <code>parseRequirement(text)</code> for strings like <code>"Requests >= 2.31, &lt;3"</code> or <code>"scikit_learn"</code>. Return <code>{ name, specs }</code>: <code>name</code> normalised like PyPI does (lowercase, every run of <code>-</code>, <code>_</code> or <code>.</code> becomes one <code>-</code>), and <code>specs</code> an array of <code>[operator, version]</code> pairs. Operators: <code>==, !=, &gt;=, &lt;=, ~=, &gt;, &lt;</code>. Ignore spaces.</p>',
      starter: `function parseRequirement(text) {

}

console.log(parseRequirement('Requests >= 2.31, <3'));`,
      solution: `function parseRequirement(text) {
  const t = text.replace(/\\s+/g, '');
  const m = t.match(/^([A-Za-z0-9._-]+)(.*)$/);
  const name = m[1].toLowerCase().replace(/[-_.]+/g, '-');
  const specs = m[2] ? m[2].split(',').filter(Boolean).map((s) => {
    const mm = s.match(/^(==|!=|>=|<=|~=|>|<)(.+)$/);
    return [mm[1], mm[2]];
  }) : [];
  return { name, specs };
}

console.log(parseRequirement('Requests >= 2.31, <3'));`,
      tests: `
        test('two specs', () => assertEqual(parseRequirement('Requests >= 2.31, <3'), { name: 'requests', specs: [['>=', '2.31'], ['<', '3']] }));
        test('normalise', () => assertEqual(parseRequirement('scikit_learn'), { name: 'scikit-learn', specs: [] }));
        test('compatible', () => assertEqual(parseRequirement('SQLAlchemy~=2.0'), { name: 'sqlalchemy', specs: [['~=', '2.0']] }));
        test('dots', () => assertEqual(parseRequirement('zope.interface==6.1'), { name: 'zope-interface', specs: [['==', '6.1']] }));
      `,
      hint: 'Remove spaces first; check two-character operators before one-character ones.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'pypkg-eco', title: 'Same idea, different ecosystem',
      instructions: '<p>Match each file to its role.</p>',
      buckets: ['Manifest (what you want)', 'Lockfile (what you got)'],
      items: [
        { text: 'pyproject.toml', bucket: 'Manifest (what you want)', why: 'Declares dependencies and ranges.' },
        { text: 'uv.lock', bucket: 'Lockfile (what you got)', why: 'Exact resolved versions.' },
        { text: 'build.gradle.kts', bucket: 'Manifest (what you want)', why: 'Gradle dependencies.' },
        { text: 'Package.resolved', bucket: 'Lockfile (what you got)', why: 'SwiftPM\'s exact versions.' },
        { text: 'Cargo.toml', bucket: 'Manifest (what you want)', why: 'Rust manifest.' },
        { text: 'composer.lock', bucket: 'Lockfile (what you got)', why: 'PHP exact versions.' }
      ],
      hint: 'Ranges in, exact versions out.'
    }
  ],
  quiz: [
    { q: 'A wheel is:', options: ['A pre-built package that installs without compiling', 'A source archive', 'A Python version'], answer: 0, explain: 'Platform tags say where it works.' },
    { q: 'Why might pip suddenly need a C compiler?', options: ['No wheel matched your platform, so it builds from source', 'pip is broken', 'PyPI is down'], answer: 0, explain: 'New Python versions often lack wheels at first.' },
    { q: 'uv sync does what?', options: ['Creates or updates the venv to match the lockfile exactly', 'Uploads to PyPI', 'Formats code'], answer: 0, explain: 'Reproducible environments.' },
    { q: 'Should a library pin exact versions of its dependencies?', options: ['Yes, always', 'No: use ranges so apps can combine libraries', 'Only on Windows'], answer: 1, explain: 'Apps lock; libraries stay flexible.' },
    { q: 'Where does Gradle cache downloaded JARs?', options: ['~/.gradle', 'node_modules', 'site-packages'], answer: 0, explain: 'Shared across projects.' }
  ],
  project: {
    id: 'pypkg-project', title: 'Modernise a Python repo', kind: 'decision',
    instructions: '<p>An API repo has an unpinned <code>requirements.txt</code>, a <code>setup.py</code>, and developers installing with sudo. Plan the move to modern packaging.</p>',
    prompts: [{ label: 'The new files and tools.', rows: 4 }, { label: 'Migration steps and CI changes.', rows: 4 }],
    checklist: ['pyproject.toml with [project] dependencies.', 'Dev dependencies in a group.', 'A lockfile via uv or Poetry.', 'venv per developer, no sudo.', 'CI installs from the lockfile.'],
    model: '<p>Create <code>pyproject.toml</code> (name, requires-python, dependencies with sensible ranges, a <code>dev</code> group with pytest and ruff); delete <code>setup.py</code>. Run <code>uv lock</code>, commit <code>uv.lock</code> and <code>.python-version</code>. Developers: install uv, <code>uv sync</code>, <code>uv run</code>. CI: <code>uv sync --frozen</code> then tests. Keep a generated <code>requirements.txt</code> (<code>uv export</code>) only if a deploy platform needs it.</p>',
    hint: 'Manifest, lockfile, venv, CI.'
  }
});

window.LESSONS.push({
  id: 'depkinds',
  title: 'Dependency kinds: runtime, dev, peer and optional (in every ecosystem)',
  summary: 'The general idea of dependency kinds: what your app needs to run vs what you need to build and test it, plus peer and optional dependencies, shown in npm, Python, Gradle, Maven, SwiftPM and Composer.',
  sections: [
    { heading: 'The problem', html: `<p>A Docker image for a small API weighs 1.2 GB because it contains the test runner, the linter and TypeScript. Another team's production deploy crashes with "Cannot find module 'express'" because it was listed as a dev dependency. Both mistakes come from not knowing which dependencies the running app actually needs.</p>` },
    { heading: 'How it works', html: `<p>Every ecosystem separates dependencies by <b>when they are needed</b>:</p><ul><li><b>Runtime (production) dependencies</b>: imported by code that runs in production. Express, FastAPI, React, Retrofit.</li><li><b>Development dependencies</b>: only needed to build, test, lint or type-check. Vitest, pytest, ESLint, Ruff, TypeScript, JUnit.</li><li><b>Peer dependencies</b>: a plugin or library says "I work with the host's copy of X; bring your own". A React component library lists <code>react</code> as a peer, so the app has exactly one React.</li><li><b>Optional dependencies</b>: used if available (a faster native module), skipped without failing.</li></ul><p>The 3D lab shows a production build that installs only runtime dependencies, and what breaks when a package is in the wrong list. The widget compares how six ecosystems write the same idea.</p>` },
    { heading: 'Under the hood', html: `<p>The split matters at install time. <code>npm ci --omit=dev</code> (or <code>NODE_ENV=production npm ci</code>) skips <code>devDependencies</code>; <code>uv sync --no-dev</code> skips the dev group; Gradle only packages <code>implementation</code>/<code>runtimeOnly</code> configurations into the app, never <code>testImplementation</code>; Maven's <code>&lt;scope&gt;test&lt;/scope&gt;</code> and <code>provided</code> work the same way; Composer has <code>require-dev</code> and <code>--no-dev</code>.</p><p>Bundled frontends are a special case: the bundler copies the code it needs into the output files, so at deploy time nothing is installed, and the dev/runtime split mainly documents intent. Libraries are another: when you <i>publish</i> a package, its <code>dependencies</code> are installed by every user, while its <code>devDependencies</code> never are, so misplacing them affects everyone downstream.</p>` },
    { heading: 'Worked example', html: `<table><tr><th>Ecosystem</th><th>Runtime</th><th>Dev / test</th></tr><tr><td>npm</td><td><code>dependencies</code></td><td><code>devDependencies</code> (<code>npm i -D</code>)</td></tr><tr><td>Python (pyproject)</td><td><code>[project] dependencies</code></td><td><code>[dependency-groups] dev</code> (<code>uv add --dev</code>)</td></tr><tr><td>Gradle</td><td><code>implementation</code>, <code>runtimeOnly</code></td><td><code>testImplementation</code>, <code>compileOnly</code></td></tr><tr><td>Maven</td><td>scope <code>compile</code> / <code>runtime</code></td><td>scope <code>test</code>, <code>provided</code></td></tr><tr><td>SwiftPM</td><td>target <code>dependencies</code></td><td><code>.testTarget</code> dependencies</td></tr><tr><td>Composer</td><td><code>require</code></td><td><code>require-dev</code></td></tr></table>` },
    { heading: 'In real tools', html: `<p>Linters catch mistakes: <code>eslint-plugin-import</code>'s <code>no-extraneous-dependencies</code>, <code>depcheck</code> and <code>knip</code> (unused or missing dependencies), <code>deptry</code> for Python. Docker multi-stage builds install everything in a build stage and copy only production dependencies into the final image. Android Gradle's <code>debugImplementation</code> adds tools like LeakCanary only to debug builds.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>A runtime package in dev dependencies: works on your laptop, crashes in production.</li><li>Test tools in runtime dependencies: bigger images, slower deploys, more attack surface.</li><li>A library listing React as a normal dependency, so apps end up with two Reacts ("Invalid hook call").</li><li><code>@types/*</code> packages in runtime dependencies of an app.</li><li>Assuming the split matters the same way for a bundled frontend.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Ask "does code running in production import it?" Yes: runtime. No: dev.</li><li>Install production builds with dev dependencies omitted.</li><li>Use peer dependencies for frameworks your library plugs into.</li><li>Run a dependency checker in CI.</li><li>Use multi-stage Docker builds.</li></ol>` }
  ],
  recap: [
    'Runtime dependencies run in production; dev dependencies build and test.',
    'Peer dependencies let the host app provide one shared copy.',
    'Every ecosystem has the split: devDependencies, dev groups, testImplementation, test scope, require-dev.',
    'Production installs skip dev dependencies.',
    'For published libraries, the split affects every user.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'depkinds-sort', title: 'Runtime, dev or peer?',
      instructions: '<p>For an Express API (and, for the last two items, a React component library), sort each package.</p>',
      buckets: ['Runtime', 'Dev', 'Peer'],
      items: [
        { text: 'express (API)', bucket: 'Runtime', why: 'The server imports it.' },
        { text: 'zod for request validation (API)', bucket: 'Runtime', why: 'Runs on every request.' },
        { text: 'vitest (API)', bucket: 'Dev', why: 'Only for tests.' },
        { text: 'typescript (API compiled before deploy)', bucket: 'Dev', why: 'Only at build time.' },
        { text: 'react (component library)', bucket: 'Peer', why: 'The app provides one React.' },
        { text: 'storybook (component library)', bucket: 'Dev', why: 'A development tool.' }
      ],
      hint: 'Is it imported by production code, or provided by the host?'
    },
    {
      id: 'depkinds-code', title: 'Find misplaced dependencies',
      instructions: '<p>Write <code>checkDeps(pkg, imports)</code>. <code>pkg</code> has <code>dependencies</code> and <code>devDependencies</code> objects; <code>imports</code> is <code>{ prod: [...], test: [...] }</code>, package names imported by production code and by tests. Return a sorted array of messages: <code>"missing: x"</code> (imported anywhere, declared nowhere), <code>"move to dependencies: x"</code> (imported by prod code but only in devDependencies), <code>"unused: x"</code> (declared but imported nowhere).</p>',
      starter: `function checkDeps(pkg, imports) {

}

console.log(checkDeps({ dependencies: { vitest: '1' }, devDependencies: { express: '4' } }, { prod: ['express'], test: ['vitest', 'supertest'] }));`,
      solution: `function checkDeps(pkg, imports) {
  const deps = pkg.dependencies || {}, dev = pkg.devDependencies || {};
  const out = [];
  const used = new Set([...imports.prod, ...imports.test]);
  for (const name of used) if (!(name in deps) && !(name in dev)) out.push('missing: ' + name);
  for (const name of imports.prod) if (!(name in deps) && name in dev) out.push('move to dependencies: ' + name);
  for (const name of [...Object.keys(deps), ...Object.keys(dev)]) if (!used.has(name)) out.push('unused: ' + name);
  return out.sort();
}

console.log(checkDeps({ dependencies: { vitest: '1' }, devDependencies: { express: '4' } }, { prod: ['express'], test: ['vitest', 'supertest'] }));`,
      tests: `
        test('mixed', () => assertEqual(checkDeps({ dependencies: { vitest: '1' }, devDependencies: { express: '4' } }, { prod: ['express'], test: ['vitest', 'supertest'] }), ['missing: supertest', 'move to dependencies: express']));
        test('unused', () => assertEqual(checkDeps({ dependencies: { lodash: '4', zod: '3' }, devDependencies: {} }, { prod: ['zod'], test: [] }), ['unused: lodash']));
        test('clean', () => assertEqual(checkDeps({ dependencies: { express: '4' }, devDependencies: { vitest: '1' } }, { prod: ['express'], test: ['vitest'] }), []));
      `,
      hint: 'Three loops, one per kind of message, then sort.'
    }
  ],
  quiz: [
    { q: 'npm ci --omit=dev installs:', options: ['Only dependencies', 'Only devDependencies', 'Everything'], answer: 0, explain: 'Production install.' },
    { q: 'Gradle\'s equivalent of a dev dependency for tests:', options: ['implementation', 'testImplementation', 'api'], answer: 1, explain: 'Only on the test classpath.' },
    { q: 'Why is react a peer dependency of a component library?', options: ['So the app supplies one shared React', 'To make it optional', 'For speed'], answer: 0, explain: 'Two Reacts break hooks.' },
    { q: 'Composer\'s dev section is called:', options: ['require-dev', 'devDependencies', 'test-scope'], answer: 0, explain: 'Skipped with --no-dev.' },
    { q: 'An API crashes in production with "Cannot find module express". Likely?', options: ['express was a devDependency and prod installs omit dev', 'Node is too new', 'The lockfile is too big'], answer: 0, explain: 'Wrong list.' }
  ],
  project: {
    id: 'depkinds-project', title: 'Slim down a Docker image', kind: 'decision',
    instructions: '<p>A Node + TypeScript API image is 1.2 GB and takes four minutes to deploy. Propose how dependency kinds and the build change.</p>',
    prompts: [{ label: 'Dependency changes.', rows: 3 }, { label: 'The new Dockerfile stages.', rows: 4 }],
    checklist: ['Moves TypeScript, test and lint tools to dev.', 'Compiles in a build stage.', 'Installs with dev dependencies omitted in the final stage.', 'Copies only built output and production node_modules.', 'Adds a dependency checker to CI.'],
    model: '<p>Audit with knip: move typescript, @types/*, vitest, eslint to devDependencies; remove unused packages. Dockerfile: stage 1 <code>npm ci</code> + <code>npm run build</code> (tsc to <code>dist/</code>); stage 2 from a slim Node image: <code>npm ci --omit=dev</code>, copy <code>dist/</code>, run <code>node dist/server.js</code>. Image drops to around 150–200 MB. CI runs knip to stop drift.</p>',
    hint: 'Build with everything, ship with only runtime.'
  }
});

window.LESSONS.push({
  id: 'lockfiles',
  title: 'Lockfiles and reproducible installs',
  summary: 'Why ranges alone are not enough, what lockfiles record, npm install vs npm ci, frozen installs in CI, and how to update dependencies on purpose.',
  sections: [
    { heading: 'The problem', html: `<p>On Monday, <code>"axios": "^1.6.0"</code> installs 1.6.8 on your laptop. On Thursday, CI installs 1.7.0, released the night before, and a test fails. Nobody changed any code. Ranges describe what is <i>allowed</i>; they do not say what you actually tested with.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>lockfile</b> (<code>package-lock.json</code>, <code>pnpm-lock.yaml</code>, <code>yarn.lock</code>, <code>uv.lock</code>, <code>poetry.lock</code>, <code>Cargo.lock</code>, <code>Package.resolved</code>, <code>composer.lock</code>, Gradle lockfiles) records the exact version, download URL and integrity hash of <b>every</b> package in the tree, transitive ones included.</li><li><code>npm install</code> respects the lockfile but may update it when package.json changed.</li><li><code>npm ci</code> (clean install) deletes node_modules and installs <b>exactly</b> the lockfile; it fails if the lockfile and package.json disagree. Others: <code>pnpm install --frozen-lockfile</code>, <code>uv sync --frozen</code>, <code>poetry install</code>.</li><li>Updating is a deliberate act: <code>npm update</code>, <code>npm install pkg@latest</code>, <code>uv lock --upgrade-package x</code>, reviewed in a pull request.</li></ul><p>Drag the timeline in the widget to see installs drift without a lockfile.</p>` },
    { heading: 'Under the hood', html: `<p>The integrity field (for example <code>sha512-…</code>) is a hash of the tarball. If the registry, a mirror or an attacker serves different bytes for the same version, the install fails. That makes lockfiles a security control as well as a reproducibility one. Lockfiles also speed up installs: the resolver can skip asking the registry which versions exist.</p><p>Lockfiles are for <b>applications</b>. When you publish a library, its lockfile is ignored by users, so test your library against the newest allowed versions too (many CI setups run a "latest dependencies" job).</p>` },
    { heading: 'Worked example', html: `<pre><code>"node_modules/axios": {
  "version": "1.6.8",
  "resolved": "https://registry.npmjs.org/axios/-/axios-1.6.8.tgz",
  "integrity": "sha512-v/ZHtJDU39mDpyBoFVkETcd/uNdxrWRrg3bKpOKzXFA6Bvqopts6ALSMU3y6ijYxbw2B+wPrIv46egTzJXCLGQ==",
  "dependencies": { "follow-redirects": "^1.15.6", "form-data": "^4.0.0" }
}</code></pre><pre><code># CI
- run: npm ci                 # exact, fails on mismatch
# update on purpose
$ npm install axios@1.7.2     # lockfile changes; review the diff and changelog</code></pre>` },
    { heading: 'In real tools', html: `<p>Dependabot and Renovate open pull requests that bump versions in both manifest and lockfile, with changelogs attached, on a schedule you choose. <code>npm outdated</code>, <code>pnpm outdated</code> and <code>uv tree --outdated</code> show what is behind. Gradle and Maven projects often pin exact versions directly and use version catalogs or BOMs (bills of materials) to keep related libraries aligned.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Not committing the lockfile (or adding it to .gitignore).</li><li>Using <code>npm install</code> in CI, which can silently change versions.</li><li>Deleting the lockfile to fix a problem, upgrading hundreds of packages at once.</li><li>Merging lockfile conflicts by hand.</li><li>Ignoring dependency update PRs until they pile up into a scary jump.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Commit the lockfile for every application.</li><li>CI and Docker builds use frozen / clean installs.</li><li>Update in small, regular steps with an update bot.</li><li>Review lockfile diffs for unexpected new packages.</li><li>Resolve lockfile conflicts by regenerating, then testing.</li></ol>` }
  ],
  recap: [
    'Ranges say what is allowed; lockfiles say what you got.',
    'Lockfiles pin every package, including transitive ones, with hashes.',
    'npm ci / frozen installs reproduce the lockfile exactly.',
    'Update deliberately and in small steps.',
    'Libraries test against fresh versions too.'
  ],
  exercises: [
    {
      id: 'lock-install', title: 'Simulate install vs ci',
      instructions: '<p>Write <code>install(range, published, locked, mode)</code>. <code>range</code> is a caret range like <code>"^1.6.0"</code> (allow same major, at least that version). <code>published</code> lists versions available today. <code>locked</code> is the lockfile\'s version or <code>null</code>. <code>mode</code> is <code>"install"</code> or <code>"ci"</code>. Rules: if locked exists and satisfies the range, both modes return it. If <code>mode === "ci"</code> and locked is missing or does not satisfy, throw <code>Error("lockfile out of sync")</code>. Otherwise return the highest published version that satisfies the range (or null).</p>',
      starter: `function install(range, published, locked, mode) {

}

console.log(install('^1.6.0', ['1.5.0', '1.6.8', '1.7.0', '2.0.0'], null, 'install'));`,
      solution: `function install(range, published, locked, mode) {
  const parse = (v) => v.split('.').map(Number);
  const base = parse(range.slice(1));
  const ok = (v) => {
    const p = parse(v);
    if (p[0] !== base[0]) return false;
    for (let i = 0; i < 3; i++) { if (p[i] > base[i]) return true; if (p[i] < base[i]) return false; }
    return true;
  };
  if (locked && ok(locked)) return locked;
  if (mode === 'ci') throw new Error('lockfile out of sync');
  const cmp = (a, b) => { const x = parse(a), y = parse(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
  const good = published.filter(ok).sort(cmp);
  return good.length ? good[good.length - 1] : null;
}

console.log(install('^1.6.0', ['1.5.0', '1.6.8', '1.7.0', '2.0.0'], null, 'install'));`,
      tests: `
        const P = ['1.5.0', '1.6.8', '1.7.0', '2.0.0'];
        test('no lock picks newest allowed', () => assertEqual(install('^1.6.0', P, null, 'install'), '1.7.0'));
        test('lock wins', () => assertEqual(install('^1.6.0', P, '1.6.8', 'install'), '1.6.8'));
        test('ci uses lock', () => assertEqual(install('^1.6.0', P, '1.6.8', 'ci'), '1.6.8'));
        test('ci without lock fails', () => { let m = ''; try { install('^1.6.0', P, null, 'ci'); } catch (e) { m = e.message; } assertEqual(m, 'lockfile out of sync'); });
        test('stale lock re-resolves on install', () => assertEqual(install('^2.0.0', P, '1.6.8', 'install'), '2.0.0'));
      `,
      hint: 'Write a small caret check, then follow the rules in order.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'lock-ci', title: 'Green locally, red in CI',
      instructions: '<p>Tests pass locally. CI runs <code>npm install</code> and fails because a transitive package got a new version overnight. Best fix?</p>',
      options: [
        { text: 'Commit the lockfile and use npm ci in CI.', why: 'Correct: CI installs exactly what you tested.' },
        { text: 'Pin every package in package.json to an exact version.', why: 'Does not pin transitive packages.' },
        { text: 'Re-run CI until it passes.', why: 'Hides the problem.' }
      ],
      answer: 0, hint: 'Transitive versions live only in the lockfile.'
    }
  ],
  quiz: [
    { q: 'What does a lockfile record that package.json does not?', options: ['Exact versions of every package, including transitive ones', 'The project name', 'Scripts'], answer: 0, explain: 'And integrity hashes.' },
    { q: 'npm ci when package.json and the lockfile disagree:', options: ['Fails', 'Updates the lockfile', 'Ignores package.json'], answer: 0, explain: 'That is the point.' },
    { q: 'Why are integrity hashes a security feature?', options: ['They detect tampered tarballs', 'They encrypt packages', 'They speed up Git'], answer: 0, explain: 'Different bytes, failed install.' },
    { q: 'Should a published library rely on its lockfile for users?', options: ['Yes', 'No: users never install it', 'Only for peer dependencies'], answer: 1, explain: 'Test against fresh versions too.' },
    { q: 'Best way to keep dependencies current?', options: ['Delete the lockfile monthly', 'Small regular update PRs from a bot, reviewed and tested', 'Never update'], answer: 1, explain: 'Small steps are easy to review.' }
  ],
  project: {
    id: 'lock-project', title: 'A dependency update policy', kind: 'decision',
    instructions: '<p>Your app has 40 direct dependencies, some two majors behind. Write an update policy for the team.</p>',
    prompts: [{ label: 'Tooling and schedule.', rows: 4 }, { label: 'How majors and security fixes are handled.', rows: 4 }],
    checklist: ['Lockfile committed; frozen installs in CI.', 'Update bot with grouping and schedule.', 'Patches/minors merged automatically when green, or weekly.', 'Majors planned with changelog reading.', 'Security updates fast-tracked.'],
    model: '<p>Renovate weekly: group minor and patch updates into one PR; automerge when CI is green for dev tools. Majors: one PR each, owner assigned, changelog and migration guide read, done within a sprint. Security advisories: PR within a day, merged within three. CI uses <code>npm ci</code>. Catch up the two majors behind now, one per week, with tests.</p>',
    hint: 'Small, regular, automated, with humans for majors.'
  }
});

window.LESSONS.push({
  id: 'deptree',
  title: 'The dependency tree: transitive dependencies, duplicates and conflicts',
  summary: 'How a few direct dependencies become hundreds of packages, how package managers lay out multiple versions, dependency hell and overrides, and how to inspect the tree.',
  sections: [
    { heading: 'The problem', html: `<p>You install three packages and get 412. One of them is "deprecated", one has a security warning, and two versions of the same library are bundled into your app. Where did they come from, and who decided which version you got?</p>` },
    { heading: 'How it works', html: `<ul><li>Your <b>direct dependencies</b> have their own dependencies (<b>transitive</b>), which have theirs. The whole thing is a <b>dependency graph</b>.</li><li>When two packages need compatible ranges of the same library, the package manager picks one version for both (<b>deduplication</b>).</li><li>When ranges are incompatible, ecosystems differ. npm installs <b>both versions</b>, nesting one inside the package that needs it. Python, Java and Swift can only load <b>one version</b> per environment, so the resolver must find a version satisfying everyone or fail with a conflict.</li><li>Tools to look: <code>npm ls pkg</code>, <code>npm explain pkg</code>, <code>pnpm why pkg</code>, <code>uv tree</code>, <code>pipdeptree</code>, <code>./gradlew dependencies</code>, <code>mvn dependency:tree</code>.</li></ul><p>The widget builds a small node_modules layout: try changing a range and watch a duplicate appear.</p>` },
    { heading: 'Under the hood', html: `<p>Node's <code>require</code> looks for a package in <code>./node_modules</code>, then the parent folder's <code>node_modules</code>, and so on up. That lookup rule is what lets npm nest a second version under the one package that needs it. The cost: duplicated code in bundles and two copies of stateful libraries (two Reacts break hooks; two copies of a class break <code>instanceof</code>).</p><p>Single-version ecosystems use <b>resolution</b> rules: Gradle picks the highest requested version by default; Maven picks the "nearest" declaration in the tree (surprisingly, not the highest); pip and uv backtrack to find a set that satisfies all specifiers. <b>Overrides</b> force a version anywhere in the tree: npm <code>overrides</code>, pnpm <code>pnpm.overrides</code>, Yarn <code>resolutions</code>, Gradle constraints, Maven <code>dependencyManagement</code>, uv <code>override-dependencies</code>.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ npm ls debug
shop-api@1.0.0
├─┬ express@4.19.2
│ └── debug@2.6.9
└─┬ vitest@1.6.0
  └── debug@4.3.4

node_modules/
  debug/            → 2.6.9 (hoisted: first one placed at the top)
  express/
  vitest/
    node_modules/
      debug/        → 4.3.4 (nested: incompatible range)

// force a patched version everywhere (package.json)
"overrides": { "semver": "7.6.2" }</code></pre>` },
    { heading: 'In real tools', html: `<p>Bundle analysers (rollup-plugin-visualizer, webpack-bundle-analyzer, source-map-explorer) show duplicated libraries in frontend bundles. <code>npm dedupe</code> and <code>pnpm dedupe</code> tidy the tree. Socket, Snyk and <code>npm audit</code> annotate packages deep in the tree. Android projects see "Duplicate class" build errors when two artifacts contain the same classes; Gradle's dependency insight report (<code>dependencyInsight --dependency okhttp</code>) shows why a version was picked.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Adding a heavy package for one small function, pulling in dozens of transitive packages.</li><li>Overriding a transitive version without testing the package that depended on the old one.</li><li>Two copies of React or Angular in one app.</li><li>Ignoring "peer dependency" warnings.</li><li>Not knowing why a package is installed before removing it.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Check what a package pulls in before adding it (bundlephobia, <code>npm view pkg dependencies</code>).</li><li>Use <code>npm explain</code> / <code>pnpm why</code> / <code>uv tree</code> to answer "why is this here?"</li><li>Use overrides sparingly, with a comment and a removal plan.</li><li>Dedupe and watch bundle size in CI.</li><li>Prefer libraries with few dependencies for small jobs.</li></ol>` }
  ],
  recap: [
    'Direct dependencies bring transitive ones; together they form a graph.',
    'Compatible ranges dedupe to one version.',
    'npm can nest a second version; Python, Java and Swift need one version.',
    'Overrides force a version anywhere in the tree.',
    'Inspect with npm ls, pnpm why, uv tree, gradle dependencies.'
  ],
  exercises: [
    {
      id: 'deptree-count', title: 'Count the whole tree',
      instructions: '<p>Write <code>allPackages(registry, direct)</code>. <code>registry</code> maps a package name to the list of names it depends on; <code>direct</code> lists your direct dependencies. Return the sorted list of every package installed (direct and transitive), each once. Watch out for cycles.</p>',
      starter: `function allPackages(registry, direct) {

}

const R = { express: ['body-parser', 'debug'], 'body-parser': ['debug', 'bytes'], debug: ['ms'], ms: [], bytes: [], zod: [] };
console.log(allPackages(R, ['express', 'zod']));`,
      solution: `function allPackages(registry, direct) {
  const seen = new Set();
  const visit = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    (registry[name] || []).forEach(visit);
  };
  direct.forEach(visit);
  return [...seen].sort();
}

const R = { express: ['body-parser', 'debug'], 'body-parser': ['debug', 'bytes'], debug: ['ms'], ms: [], bytes: [], zod: [] };
console.log(allPackages(R, ['express', 'zod']));`,
      tests: `
        const R = { express: ['body-parser', 'debug'], 'body-parser': ['debug', 'bytes'], debug: ['ms'], ms: [], bytes: [], zod: [] };
        test('tree', () => assertEqual(allPackages(R, ['express', 'zod']), ['body-parser', 'bytes', 'debug', 'express', 'ms', 'zod']));
        test('cycle', () => assertEqual(allPackages({ a: ['b'], b: ['a'] }, ['a']), ['a', 'b']));
        test('leaf', () => assertEqual(allPackages(R, ['ms']), ['ms']));
      `,
      hint: 'Depth-first search with a Set of visited names.'
    },
    {
      id: 'deptree-why', title: 'npm explain',
      instructions: '<p>Write <code>why(registry, direct, target)</code> returning every path from a direct dependency to <code>target</code>, each path an array of names like <code>["express", "body-parser", "debug"]</code>. Return paths sorted by their joined text. Assume no cycles.</p>',
      starter: `function why(registry, direct, target) {

}

const R = { express: ['body-parser', 'debug'], 'body-parser': ['debug'], debug: [], vitest: ['debug'] };
console.log(why(R, ['express', 'vitest'], 'debug'));`,
      solution: `function why(registry, direct, target) {
  const paths = [];
  const walk = (name, path) => {
    const p = path.concat(name);
    if (name === target) { paths.push(p); return; }
    (registry[name] || []).forEach((d) => walk(d, p));
  };
  direct.forEach((d) => walk(d, []));
  return paths.sort((a, b) => a.join('>').localeCompare(b.join('>')));
}

const R = { express: ['body-parser', 'debug'], 'body-parser': ['debug'], debug: [], vitest: ['debug'] };
console.log(why(R, ['express', 'vitest'], 'debug'));`,
      tests: `
        const R = { express: ['body-parser', 'debug'], 'body-parser': ['debug'], debug: [], vitest: ['debug'] };
        test('three paths', () => assertEqual(why(R, ['express', 'vitest'], 'debug'), [['express', 'body-parser', 'debug'], ['express', 'debug'], ['vitest', 'debug']]));
        test('direct itself', () => assertEqual(why(R, ['debug'], 'debug'), [['debug']]));
        test('absent', () => assertEqual(why(R, ['vitest'], 'body-parser'), []));
      `,
      hint: 'Carry the path so far through a recursive walk.'
    }
  ],
  quiz: [
    { q: 'A transitive dependency is:', options: ['A dependency of one of your dependencies', 'A dev dependency', 'A deleted package'], answer: 0, explain: 'You did not list it yourself.' },
    { q: 'npm installs two versions of a library when:', options: ['The required ranges are incompatible', 'Always', 'Never'], answer: 0, explain: 'One is nested.' },
    { q: 'Why is that impossible in a Python environment?', options: ['Only one version of a module can be imported per environment', 'pip forbids it', 'Python has no versions'], answer: 0, explain: 'The resolver must agree on one.' },
    { q: 'Which command answers "why is this installed?"', options: ['npm explain pkg / pnpm why pkg', 'npm start', 'git blame'], answer: 0, explain: 'Shows the paths.' },
    { q: 'Two copies of React in one app usually cause:', options: ['Invalid hook call errors', 'Faster renders', 'Nothing'], answer: 0, explain: 'Hooks rely on one shared React.' }
  ],
  project: {
    id: 'deptree-project', title: 'The 2 MB bundle', kind: 'decision',
    instructions: '<p>A React app\'s bundle grew from 400 KB to 2 MB. The analyser shows two versions of lodash, moment with every locale, and a charting library imported in full. Plan the fix.</p>',
    prompts: [{ label: 'Investigation steps and tools.', rows: 3 }, { label: 'Fixes, in order of impact.', rows: 4 }],
    checklist: ['Uses a bundle analyser and npm explain.', 'Removes duplicates by aligning versions or overrides.', 'Replaces or trims heavy libraries.', 'Uses per-function imports or lazy loading.', 'Adds a bundle-size budget to CI.'],
    model: '<p>Run the visualizer and <code>npm explain lodash</code>: one copy comes from an old date picker. Update the date picker (or override lodash to one version) and import <code>lodash-es</code> functions individually. Replace moment with date-fns or dayjs (no locales unless used). Lazy-load the chart page with <code>import()</code>. Add a size-limit check in CI that fails above 500 KB.</p>',
    hint: 'Measure, explain, remove, split, guard.'
  }
});

window.LESSONS.push({
  id: 'supplychain',
  title: 'Supply-chain security: audits, typosquatting and trust',
  summary: 'How attackers use the package ecosystem (typosquatting, compromised maintainers, malicious install scripts, dependency confusion), and the habits and tools that defend you: audits, lockfiles, provenance and least privilege.',
  sections: [
    { heading: 'The problem', html: `<p>Your app has 400 packages written by hundreds of people you have never met, and any of them can publish a new version tonight. Real incidents: a popular npm package (<code>event-stream</code>) got a new maintainer who added code to steal cryptocurrency wallets; the <code>ua-parser-js</code> account was hijacked to ship a password stealer; the XZ Utils backdoor was planted over two years by a "helpful" contributor; typosquats like <code>crossenv</code> (for <code>cross-env</code>) stole environment variables.</p>` },
    { heading: 'How it works', html: `<p>Common attacks:</p><ul><li><b>Typosquatting</b>: publishing <code>reqeusts</code> or <code>lodahs</code> and waiting for a typo.</li><li><b>Account takeover</b>: stealing a maintainer's credentials and publishing a malicious version of a real package.</li><li><b>Malicious install scripts</b>: <code>postinstall</code> runs code on your machine and CI during install.</li><li><b>Dependency confusion</b>: publishing a public package with the same name as a company's private one, with a higher version.</li><li><b>Protestware and abandonware</b>: maintainers sabotaging their own packages, or unmaintained packages with known vulnerabilities.</li></ul><p>Step through the workflow to see where each defence stops an attack.</p>` },
    { heading: 'Under the hood', html: `<p><code>npm audit</code>, <code>pip-audit</code>, <code>osv-scanner</code> and GitHub Dependabot compare your lockfile against advisory databases (GitHub Advisory Database, OSV) and report known vulnerable versions with a fixed version. They only catch <i>known</i> problems. Newer defences look at behaviour and origin: Socket flags packages that add install scripts, network or filesystem access; <b>provenance</b> (npm <code>--provenance</code>, Sigstore, PyPI Trusted Publishing) proves a package was built from a given commit by a given CI workflow; <b>SBOMs</b> (software bills of materials) list every component so you can answer "are we affected?" in minutes.</p><p>Least privilege limits damage: <code>npm ci --ignore-scripts</code> or pnpm's default of not running dependency build scripts unless allowed, CI tokens scoped to one repo, scoped private registries (<code>@company/*</code>) pointing at your own registry to stop dependency confusion.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ npm audit
# high: Prototype pollution in lodash &lt;4.17.21
#   fix available via npm audit fix
$ npm audit fix              # within allowed ranges
$ npx osv-scanner --lockfile=package-lock.json

# .npmrc: private scope always comes from our registry
@shop:registry=https://npm.internal.example.com/
ignore-scripts=true</code></pre><p>Before adding a new package: check the exact name, weekly downloads, repository link, last release, maintainers, open issues, licence, and whether it has install scripts.</p>` },
    { heading: 'In real tools', html: `<p>GitHub: Dependabot alerts and security updates, secret scanning, CodeQL. Snyk, Socket, Mend, JFrog Xray. OpenSSF Scorecard rates a project's security practices. Sigstore/cosign sign artifacts. CycloneDX and SPDX are SBOM formats. Python: <code>pip-audit</code>, PyPI Trusted Publishing. Java: OWASP Dependency-Check. iOS and Android: Xcode's privacy manifests and Google Play's SDK Index add store-level checks for third-party SDKs.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Running <code>npm audit fix --force</code> blindly, jumping majors.</li><li>Ignoring audit output because "it's always red".</li><li>Copying install commands from random blog posts without checking the package name.</li><li>Long-lived publish tokens on a developer laptop.</li><li>Adding a dependency for something tiny (<code>is-odd</code>).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Fewer dependencies: each one is a trust decision.</li><li>Lockfiles with integrity hashes and frozen installs.</li><li>Automated advisories (Dependabot) and fast patching.</li><li>Disable install scripts by default; allow-list the ones you need.</li><li>Publish with 2FA, provenance and CI-only tokens; use scoped private registries.</li></ol>` }
  ],
  recap: [
    'Every dependency is code you trust to run on your machines.',
    'Attacks: typosquats, account takeovers, install scripts, dependency confusion.',
    'Audits catch known vulnerabilities; provenance and behaviour checks catch more.',
    'Least privilege: no install scripts by default, scoped tokens and registries.',
    'Fewer, well-maintained dependencies are safer.'
  ],
  exercises: [
    {
      id: 'supply-typo', title: 'Catch a typosquat',
      instructions: '<p>Write <code>levenshtein(a, b)</code> (the minimum number of single-character insertions, deletions or substitutions to turn a into b) and <code>suspicious(name, popular)</code> returning the popular package name that <code>name</code> is 1 or 2 edits away from (the closest one; on a tie the first in the list), or <code>null</code> if name is itself popular or nothing is that close.</p>',
      starter: `function levenshtein(a, b) {

}
function suspicious(name, popular) {

}

console.log(suspicious('reqeusts', ['requests', 'numpy', 'flask']));`,
      solution: `function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function suspicious(name, popular) {
  if (popular.includes(name)) return null;
  let best = null, bestD = 3;
  for (const p of popular) { const dist = levenshtein(name, p); if (dist < bestD) { best = p; bestD = dist; } }
  return best;
}

console.log(suspicious('reqeusts', ['requests', 'numpy', 'flask']));`,
      tests: `
        test('distance', () => assertEqual(levenshtein('kitten', 'sitting'), 3));
        test('swap is 2', () => assertEqual(levenshtein('reqeusts', 'requests'), 2));
        test('typosquat', () => assertEqual(suspicious('reqeusts', ['requests', 'numpy', 'flask']), 'requests'));
        test('crossenv', () => assertEqual(suspicious('crossenv', ['cross-env', 'express']), 'cross-env'));
        test('real package', () => assertEqual(suspicious('flask', ['requests', 'flask']), null));
        test('unrelated', () => assertEqual(suspicious('zod', ['requests', 'flask']), null));
      `,
      hint: 'The classic dynamic-programming table; then keep the closest under 3.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'supply-sort', title: 'Which defence stops it?',
      instructions: '<p>Match each attack to the defence that stops it best.</p>',
      buckets: ['Lockfile + integrity hash', 'Scoped private registry', 'No install scripts', 'Checking names before installing'],
      items: [
        { text: 'A registry mirror serves altered bytes for a version you already locked', bucket: 'Lockfile + integrity hash', why: 'The hash will not match.' },
        { text: 'Someone publishes @shop/payments-utils publicly with version 99.0.0', bucket: 'Scoped private registry', why: 'The scope always resolves to your registry.' },
        { text: 'A new transitive package runs curl | sh in postinstall', bucket: 'No install scripts', why: 'The script never runs.' },
        { text: 'A tutorial tells you to npm install expresss', bucket: 'Checking names before installing', why: 'Three s\'s is a typosquat.' }
      ],
      hint: 'Integrity, origin, execution, attention.'
    }
  ],
  quiz: [
    { q: 'npm audit finds:', options: ['Known vulnerable versions listed in advisory databases', 'All malicious code', 'Typos in your code'], answer: 0, explain: 'Only known issues.' },
    { q: 'Dependency confusion abuses:', options: ['Same-named public and private packages', 'Lockfile conflicts', 'Peer dependencies'], answer: 0, explain: 'Scope your private packages.' },
    { q: 'Provenance proves:', options: ['Which source commit and CI workflow built a package', 'That it has no bugs', 'Its licence'], answer: 0, explain: 'Supply-chain origin.' },
    { q: 'Why disable install scripts by default?', options: ['They run arbitrary code during install', 'They are slow', 'They break lockfiles'], answer: 0, explain: 'Allow-list the few that need it.' },
    { q: 'An SBOM is:', options: ['A list of every component in your software', 'A security test', 'A build tool'], answer: 0, explain: 'Answer "are we affected?" fast.' }
  ],
  project: {
    id: 'supply-project', title: 'Respond to a compromised package', kind: 'decision',
    instructions: '<p>An advisory says version 7.4.1 of a logging package your API uses was published by an attacker and steals environment variables during install. Plan your response.</p>',
    prompts: [{ label: 'The first hour.', rows: 4 }, { label: 'Prevention afterwards.', rows: 4 }],
    checklist: ['Checks lockfiles and SBOM for the bad version.', 'Pins or overrides to a safe version.', 'Rotates secrets exposed on affected machines and CI.', 'Checks CI logs and build machines.', 'Adds ignore-scripts, provenance and update policies.'],
    model: '<p>Search every repo\'s lockfile (or the SBOM) for 7.4.1; also check CI caches and developer machines that ran installs since the release. Pin to 7.4.0 with an override and redeploy from a clean CI runner. Assume every secret present during an affected install leaked: rotate CI tokens, cloud keys and database passwords. Review cloud and registry audit logs. Afterwards: <code>ignore-scripts</code> by default, Socket in PRs, a cool-down before adopting brand-new versions, and an SBOM per build.</p>',
    hint: 'Find, pin, rotate, review, harden.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Inside an npm script, why does a locally installed tool run without a global install?', options: ['node_modules/.bin is on PATH', 'npm downloads it each time', 'Tools are built into Node'], answer: 0, explain: 'Scripts see local binaries.' },
  { q: 'pip needs a compiler for a package. Why?', options: ['No compatible wheel exists, so it builds from source', 'pip always compiles', 'Python is compiled'], answer: 0, explain: 'Wheels are pre-built.' },
  { q: 'Which list should hold a test runner in Gradle?', options: ['testImplementation', 'implementation', 'api'], answer: 0, explain: 'Dev/test only.' },
  { q: 'What does npm ci guarantee?', options: ['Exactly the lockfile\'s versions, or failure', 'The newest versions', 'No downloads'], answer: 0, explain: 'Reproducible installs.' },
  { q: 'A public package named like your private one, with a higher version, is:', options: ['Dependency confusion', 'Typosquatting', 'Hoisting'], answer: 0, explain: 'Use scoped registries.' }
);
