// Frameworks, Libraries & Tools · Chapter 28 · Choosing, upgrading and building your own

window.LESSONS.push({
  id: 'evallibs',
  title: 'Evaluating a library before you add it',
  summary: 'A repeatable way to choose a dependency: does the platform already do it, is the project alive and well run, what does it cost in bundle size and transitive dependencies, does it ship types, is the licence compatible, and is it safe. With tools like npm trends, bundlephobia, Socket, deps.dev and the OpenSSF Scorecard.',
  sections: [
    { heading: 'The problem', html: `<p>Every <code>npm install</code> is a long-term relationship. The bakery app once added a date picker with 40 stars because it looked nice; two years later it blocks the React upgrade, its maintainer has vanished and it pulls in an old copy of Moment. Choosing well takes ten minutes; replacing a bad choice takes weeks. This lesson gives you a checklist that turns "looks popular" into evidence.</p>` },
    { heading: 'How it works', html: `<ol><li><b>Do you need it?</b> Check the platform (Intl, fetch, structuredClone, the framework itself) and existing dependencies first.</li><li><b>Fit</b>: does it solve your actual problem, with your framework version and runtime (browser, Node, edge, React Native)?</li><li><b>Health</b>: recent releases, responsive issues and pull requests, more than one maintainer, a changelog, a clear deprecation policy. Downloads show adoption, not quality.</li><li><b>Cost</b>: minified and gzipped size, tree-shakability (ES modules, <code>sideEffects: false</code>), and the number of transitive dependencies.</li><li><b>Types and docs</b>: built-in TypeScript types (or a maintained <code>@types</code> package) and docs with examples.</li><li><b>Licence</b>: MIT, Apache-2.0 and BSD are permissive; GPL and AGPL may impose obligations on your product (Chapter 1).</li><li><b>Security</b>: open advisories, install scripts, who can publish, provenance; a quick look at the source for anything surprising.</li><li><b>Exit plan</b>: how hard would it be to replace? Wrap it behind your own small interface if it spreads widely.</li></ol><p>Score three real-looking candidates with the scorecard widget.</p>` },
    { heading: 'Under the hood', html: `<p>Size tools like bundlephobia and pkg-size actually bundle the package with esbuild or webpack and measure the output, so they see what your users download. <code>npm view &lt;pkg&gt;</code> reads the registry\'s metadata: versions, publish times, maintainers, dependencies. deps.dev and Socket go further: they build the full dependency graph, flag install scripts, network or filesystem access added in a new version, and known advisories. The OpenSSF Scorecard checks a GitHub repo for practices like branch protection, code review, CI tests, pinned actions and signed releases, and gives each a 0 to 10 score. None of these replace judgement, but they replace guessing.</p>` },
    { heading: 'Worked example', html: `<pre><code>Need: a date picker for pickup times (React 19, Vite, TypeScript)

                    react-day-picker   fancy-dates        old-picker
Weekly downloads    5 M                40 k               900 k
Last release        3 weeks ago        2 days ago         2021
Maintainers         3                  1                  1 (inactive)
Open issues         120, answered      12                 400, no replies
Size (min+gzip)     12 kB              71 kB              45 kB + moment
Dependencies        1                  23                 4 (moment 2.29)
Types               built in           built in           @types, outdated
Licence             MIT                MIT                MIT
Install scripts     none               postinstall        none
Accessibility       documented, ARIA   unknown            no keyboard support

Decision: react-day-picker. Wrap it in &lt;PickupDatePicker&gt; so the rest of the app never imports it directly.

$ npm view react-day-picker time.modified maintainers peerDependencies
$ npx bundle-phobia-cli react-day-picker</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>npmtrends.com compares downloads over time; bundlephobia.com and pkg-size.dev show size; packagephobia shows install size.</li><li>deps.dev (Google) and socket.dev show dependency graphs, risky behaviours and advisories.</li><li>The OpenSSF Scorecard (<code>scorecard --repo=github.com/org/repo</code>) rates security practices.</li><li><code>npm ls</code>, <code>pnpm why</code> and <code>uv tree</code> show what a package drags in; <code>license-checker</code> and <code>pip-licenses</code> list licences.</li><li>For Python: PyPI release history, <code>pip download</code> size, and whether wheels exist for your platforms.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Picking by GitHub stars alone.</li><li>Adding a 70 kB library for one function.</li><li>Ignoring the peer dependency range, so it blocks your next framework upgrade.</li><li>Not reading the licence until legal asks a year later.</li><li>Letting a library\'s API spread into 200 files, so replacing it becomes a project.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Write down the decision in the pull request: need, candidates, scores, choice.</li><li>Prefer small, focused, well-maintained packages with built-in types.</li><li>Wrap widely used third-party APIs behind your own module.</li><li>Set a budget: bundle size limits in CI (size-limit) and a review rule for new dependencies.</li><li>Revisit dependencies yearly and remove ones you no longer need.</li></ul>` }
  ],
  recap: [
    'First ask whether the platform or an existing dependency already does it.',
    'Check health, size, dependencies, types, licence and security, not just stars.',
    'Use bundlephobia, deps.dev, Socket and Scorecard for evidence.',
    'Wrap libraries you depend on heavily, so you can replace them.'
  ],
  exercises: [
    {
      id: 'eval-flags', title: 'Red flags',
      instructions: '<p>Write <code>redFlags(pkg, today)</code> returning a list of warnings, in this order, for a package record <code>{ name, lastRelease, maintainers, sizeKb, deps, license, installScripts, types, peerReact }</code> (<code>lastRelease</code> and <code>today</code> are ISO dates; <code>peerReact</code> is the highest React major it supports, or <code>null</code> if it does not use React):</p><ul><li><code>\'stale: no release for N days\'</code> if more than 365 days passed (N is whole days);</li><li><code>\'single maintainer\'</code> if <code>maintainers</code> is 1 or less;</li><li><code>\'heavy: N kB\'</code> if <code>sizeKb</code> is over 50;</li><li><code>\'many dependencies: N\'</code> if <code>deps</code> is over 10;</li><li><code>\'licence needs review: X\'</code> unless the licence is MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause or ISC;</li><li><code>\'runs install scripts\'</code> if <code>installScripts</code> is true;</li><li><code>\'no types\'</code> if <code>types</code> is false;</li><li><code>\'blocks React 19\'</code> if <code>peerReact</code> is a number below 19.</li></ul>',
      starter: `function redFlags(pkg, today) {
  return [];
}`,
      solution: `function redFlags(pkg, today) {
  const out = [];
  const days = Math.floor((Date.parse(today) - Date.parse(pkg.lastRelease)) / 86400000);
  if (days > 365) out.push('stale: no release for ' + days + ' days');
  if (pkg.maintainers <= 1) out.push('single maintainer');
  if (pkg.sizeKb > 50) out.push('heavy: ' + pkg.sizeKb + ' kB');
  if (pkg.deps > 10) out.push('many dependencies: ' + pkg.deps);
  if (!['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC'].includes(pkg.license)) out.push('licence needs review: ' + pkg.license);
  if (pkg.installScripts) out.push('runs install scripts');
  if (!pkg.types) out.push('no types');
  if (typeof pkg.peerReact === 'number' && pkg.peerReact < 19) out.push('blocks React 19');
  return out;
}`,
      tests: `
        const good = { name: 'react-day-picker', lastRelease: '2026-12-01', maintainers: 3, sizeKb: 12, deps: 1, license: 'MIT', installScripts: false, types: true, peerReact: 19 };
        test('healthy package', () => assertEqual(redFlags(good, '2026-12-22'), []));
        test('old picker', () => assertEqual(redFlags({ name: 'old-picker', lastRelease: '2021-06-01', maintainers: 1, sizeKb: 45, deps: 4, license: 'MIT', installScripts: false, types: false, peerReact: 17 }, '2026-12-22'), ['stale: no release for 2030 days', 'single maintainer', 'no types', 'blocks React 19']));
        test('heavy and risky', () => assertEqual(redFlags({ name: 'fancy-dates', lastRelease: '2026-12-20', maintainers: 1, sizeKb: 71, deps: 23, license: 'AGPL-3.0', installScripts: true, types: true, peerReact: null }, '2026-12-22'), ['single maintainer', 'heavy: 71 kB', 'many dependencies: 23', 'licence needs review: AGPL-3.0', 'runs install scripts']));
        test('exactly a year is fine', () => assertEqual(redFlags(Object.assign({}, good, { lastRelease: '2025-12-22' }), '2026-12-22'), []));
      `,
      hint: 'Check each rule in order and push a message; compute days with Date.parse.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'eval-need', title: 'Do we even need it?',
      instructions: '<p>A teammate opens a pull request adding <code>is-number</code>, <code>left-pad</code> and <code>lodash</code> (the whole package) to format prices in the checkout. The app already uses Intl elsewhere. What is the best review comment?</p>',
      options: [
        { text: 'Use Intl.NumberFormat for currency and Number.isFinite for the check; String.prototype.padStart replaces left-pad. No new dependencies needed.', why: 'The platform covers all three. Fewer dependencies means less to audit, update and download.' },
        { text: 'Fine, they are popular packages.', why: 'Popularity is not a reason when the platform already does the job.' },
        { text: 'Replace lodash with underscore.', why: 'Swaps one unnecessary dependency for another.' },
        { text: 'Pin all three to exact versions and merge.', why: 'Pinning is good practice, but these packages are not needed at all.' }
      ],
      answer: 0,
      hint: 'What does JavaScript already have built in?'
    }
  ],
  quiz: [
    { q: 'What should you check first before adding a library?', options: ['Whether the platform or an existing dependency already does it', 'Its GitHub stars', 'Its logo'], answer: 0, explain: 'The cheapest dependency is none.' },
    { q: 'What do weekly downloads tell you?', options: ['Adoption, not quality or maintenance', 'That it is secure', 'That it has types'], answer: 0, explain: 'Old packages keep high downloads through transitive use.' },
    { q: 'Why does a library\'s peer dependency range matter?', options: ['It can block your next framework upgrade', 'It sets the bundle size', 'It decides the licence'], answer: 0, explain: 'A picker that supports React up to 18 holds back React 19.' },
    { q: 'Which licence most needs a legal review for a closed-source SaaS?', options: ['AGPL-3.0', 'MIT', 'Apache-2.0'], answer: 0, explain: 'Network use can trigger source obligations.' },
    { q: 'Why wrap a widely used third-party library behind your own module?', options: ['So it can be replaced in one place', 'To make it faster', 'Because npm requires it'], answer: 0, explain: 'An exit plan.' }
  ],
  project: {
    id: 'eval-project', title: 'A dependency policy',
    kind: 'decision',
    instructions: '<p>The bakery codebase has 180 direct dependencies, several unmaintained. Write a short dependency policy: how a new dependency gets approved, what is measured automatically, and how existing ones are reviewed.</p>',
    prompts: [{ label: 'Adding a dependency.', rows: 4 }, { label: 'Automation and yearly review.', rows: 4 }],
    checklist: ['PR template section: need, alternatives, size, licence, health.', 'Platform or existing dependency considered first.', 'CI: size-limit budget, licence allow-list, audit and Socket checks.', 'Wrap libraries used in many places.', 'Yearly review: remove unused (knip, depcheck), replace stale.'],
    model: '<p>Adding: the PR template has a "New dependency" section with the need, two alternatives (including "the platform"), size from bundlephobia, licence, last release, maintainers and install scripts; one senior reviewer must approve. Automation: CI runs size-limit with per-page budgets, a licence allow-list (MIT, Apache-2.0, BSD, ISC; others need legal), <code>npm audit</code> and Socket\'s PR comments for risky new behaviour. Libraries used in more than a handful of files get a thin wrapper module. Yearly: <code>knip</code> finds unused dependencies to delete, and each remaining one older than a year without releases gets an owner who keeps, forks or replaces it.</p>',
    hint: 'Make the good choice the easy, default one.'
  }
});

window.LESSONS.push({
  id: 'upgrades',
  title: 'Upgrades, breaking changes, codemods, Dependabot and Renovate',
  summary: 'Keeping dependencies current without drama: reading changelogs and migration guides, upgrading one major at a time behind tests, running codemods that rewrite code for you, deprecation warnings as early alarms, and letting Dependabot or Renovate open grouped, scheduled update pull requests.',
  sections: [
    { heading: 'The problem', html: `<p>The bakery app is three majors behind on its router and two on its test runner. Every month the gap grows, the migration guides assume you are only one version behind, and security fixes only land in the newest line. Upgrading little and often is cheap; upgrading three majors at once is a project nobody wants. The skill is to make upgrades routine: small, automated, tested.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Know what kind of bump it is</b> (Chapter 1): patch and minor should be safe; a major means breaking changes listed in the changelog or migration guide.</li><li><b>See what is outdated</b>: <code>npm outdated</code>, <code>pnpm outdated</code>, <code>uv pip list --outdated</code>, <code>./gradlew dependencyUpdates</code>.</li><li><b>Read deprecation warnings</b>: libraries warn one major ahead (React\'s console warnings, Python <code>DeprecationWarning</code>). Fixing them early makes the next major a non-event.</li><li><b>Codemods</b> rewrite source automatically: <code>npx codemod react/19/migration-recipe</code>, <code>npx @next/codemod</code>, jscodeshift scripts, Angular\'s <code>ng update</code> migrations, Python\'s <code>pyupgrade</code> or <code>ruff --fix</code>, OpenRewrite for Java.</li><li><b>One major at a time</b>, on a branch, with the test suite and a preview deploy as the safety net.</li><li><b>Bots</b>: <b>Dependabot</b> (built into GitHub) and <b>Renovate</b> open pull requests for updates on a schedule. Renovate can group related packages, automerge passing patch updates, and show a dependency dashboard issue.</li></ul><p>Run the upgrade simulator in the 3D lab: bump a major and fix what breaks.</p>` },
    { heading: 'Under the hood', html: `<p>A codemod parses your code into an <b>abstract syntax tree</b> (AST), finds nodes that match a pattern (an import from <code>react-router-dom</code>, a call to <code>ReactDOM.render</code>), changes them, and prints the code back while keeping your formatting. Because it works on the tree, not on text, it does not get fooled by comments or strings that happen to contain the same words. Renovate works by reading your manifests and lockfiles, asking each registry for newer versions, applying your rules (grouping, schedules, <code>minimumReleaseAge</code> to wait a few days after a release in case it gets pulled), and opening a branch with the manifest and lockfile updated. Your CI then does the real check.</p>` },
    { heading: 'Worked example', html: `<pre><code># 1. What is behind?
$ npm outdated
Package            Current  Wanted  Latest
react-router-dom   6.28.0   6.28.0  7.1.1
vitest             2.1.8    2.1.8   3.0.2
date-fns           4.1.0    4.1.2   4.1.2

# 2. Patch/minor first (safe), then one major per branch
$ npm update date-fns
$ git switch -c upgrade/react-router-7
$ npm install react-router@7          # v7 merges react-router-dom into react-router
$ npx codemod react-router/7/migration    # rewrites imports and future flags
$ npm test &amp;&amp; npm run build

# renovate.json
{
  "extends": ["config:recommended"],
  "schedule": ["before 9am on monday"],
  "minimumReleaseAge": "3 days",
  "packageRules": [
    { "matchUpdateTypes": ["patch", "minor"], "matchCurrentVersion": "!/^0/", "automerge": true },
    { "matchPackagePatterns": ["^@testing-library/", "^vitest"], "groupName": "test tooling" }
  ]
}</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>GitHub Dependabot: <code>.github/dependabot.yml</code> with ecosystems and schedules; security updates open automatically for advisories.</li><li>Renovate: a GitHub app or self-hosted; supports npm, pip, Gradle, Docker, GitHub Actions, Terraform and more.</li><li>Framework upgrade tools: <code>ng update</code>, <code>npx @next/codemod upgrade</code>, <code>npx nuxi upgrade</code>, the React and Vue migration builds.</li><li>Changelog conventions: Keep a Changelog, Conventional Commits and release notes generated by Changesets or release-please.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Jumping several majors at once and skipping each guide\'s steps.</li><li>Ignoring deprecation warnings until the major removes the API.</li><li>Merging bot pull requests without tests, or never merging them so they pile up.</li><li>Upgrading the framework and every plugin in one giant pull request.</li><li>Editing <code>node_modules</code> to "fix" a bug instead of upgrading or patching properly (<code>patch-package</code>, <code>pnpm patch</code>).</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Update patches and minors weekly, automatically, behind CI.</li><li>Schedule majors: one branch each, read the guide, run the codemod, then fix by hand.</li><li>Treat deprecation warnings as bugs.</li><li>Group related packages in Renovate and use a minimum release age.</li><li>Keep good tests: they are what makes upgrades boring.</li></ul>` }
  ],
  recap: [
    'Patch and minor are routine; majors need the changelog and migration guide.',
    'Codemods rewrite code on the AST; fix the rest by hand.',
    'One major at a time on a branch, with tests and a preview.',
    'Dependabot and Renovate open scheduled, grouped update PRs.'
  ],
  exercises: [
    {
      id: 'upg-plan', title: 'Plan the upgrade path',
      instructions: '<p>Write <code>upgradePath(current, latest, releases)</code>. <code>releases</code> lists available versions (strings like <code>\'6.28.0\'</code>, any order). Return the versions to step through, one major at a time: for each major after the current one, up to and including the latest major, take the <b>highest</b> released version in that major. If the current major has a newer release than <code>current</code>, start with the highest one in the current major (to clear deprecation warnings first). Return <code>[]</code> if already on <code>latest</code>.</p>',
      starter: `function upgradePath(current, latest, releases) {
  return [latest];
}`,
      solution: `function upgradePath(current, latest, releases) {
  const parse = v => v.split('.').map(Number);
  const cmp = (a, b) => { const x = parse(a), y = parse(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
  if (cmp(current, latest) >= 0) return [];
  const cur = parse(current)[0], last = parse(latest)[0];
  const highest = m => releases.filter(v => parse(v)[0] === m && cmp(v, latest) <= 0).sort(cmp).pop();
  const out = [];
  const same = highest(cur);
  if (same && cmp(same, current) > 0) out.push(same);
  for (let m = cur + 1; m <= last; m++) { const h = highest(m); if (h) out.push(h); }
  return out;
}`,
      tests: `
        const rel = ['5.3.4', '6.0.0', '6.28.0', '6.30.1', '6.4.2', '7.0.0', '7.1.1', '8.0.0'];
        test('one major', () => assertEqual(upgradePath('6.30.1', '7.1.1', rel), ['7.1.1']));
        test('finish current major first', () => assertEqual(upgradePath('6.28.0', '7.1.1', rel), ['6.30.1', '7.1.1']));
        test('two majors', () => assertEqual(upgradePath('5.3.4', '7.1.1', rel), ['6.30.1', '7.1.1']));
        test('numeric sort, not text', () => assertEqual(upgradePath('6.4.2', '6.30.1', rel), ['6.30.1']));
        test('up to date', () => assertEqual(upgradePath('7.1.1', '7.1.1', rel), []));
      `,
      hint: 'Compare versions number by number; 6.30 is newer than 6.4.'
    },
    {
      id: 'upg-codemod', title: 'A tiny codemod',
      instructions: '<p>React Router 7 merged <code>react-router-dom</code> into <code>react-router</code>. Write <code>migrateImports(code)</code> that rewrites only <b>import statements</b> (lines that start with <code>import</code>) whose source is <code>\'react-router-dom\'</code> or <code>"react-router-dom"</code> so the source becomes <code>react-router</code> with the same quote style. Leave everything else alone, including strings and comments elsewhere that mention react-router-dom. Return the new code and the number of imports changed as <code>{ code, changed }</code>.</p>',
      starter: `function migrateImports(code) {
  return { code, changed: 0 };
}`,
      solution: `function migrateImports(code) {
  let changed = 0;
  const out = code.split('\\n').map(line => {
    if (!/^\\s*import\\b/.test(line)) return line;
    return line.replace(/from\\s+(['"])react-router-dom\\1/, (m, q) => { changed++; return 'from ' + q + 'react-router' + q; });
  });
  return { code: out.join('\\n'), changed };
}`,
      tests: `
        const src = "import { Link, useParams } from 'react-router-dom';\\nimport { createBrowserRouter } from \\"react-router-dom\\";\\nimport React from 'react';\\n// we used react-router-dom before\\nconst pkg = 'react-router-dom';";
        test('rewrites imports', () => assertEqual(migrateImports(src).code, "import { Link, useParams } from 'react-router';\\nimport { createBrowserRouter } from \\"react-router\\";\\nimport React from 'react';\\n// we used react-router-dom before\\nconst pkg = 'react-router-dom';"));
        test('counts', () => assertEqual(migrateImports(src).changed, 2));
        test('nothing to do', () => assertEqual(migrateImports("import x from 'react-router';"), { code: "import x from 'react-router';", changed: 0 }));
      `,
      hint: 'Work line by line; only touch lines that start with import. Real codemods use an AST for exactly this reason.'
    }
  ],
  quiz: [
    { q: 'Which bump is expected to contain breaking changes?', options: ['A major (7.0.0 from 6.30.1)', 'A patch', 'A minor'], answer: 0, explain: 'Read the migration guide.' },
    { q: 'What does a codemod do?', options: ['Rewrites code automatically by transforming its syntax tree', 'Encrypts the code', 'Deletes old dependencies'], answer: 0, explain: 'jscodeshift, ng update, OpenRewrite.' },
    { q: 'Why fix deprecation warnings before the next major?', options: ['The major usually removes what was deprecated', 'They slow the app', 'They are errors already'], answer: 0, explain: 'Early alarms.' },
    { q: 'What can Renovate do that keeps update noise down?', options: ['Group related packages and automerge passing minor updates', 'Hide all updates', 'Downgrade packages'], answer: 0, explain: 'Plus schedules and a dashboard.' },
    { q: 'Best way to go from version 5 to 7 of a framework?', options: ['5 to latest 6, then 6 to 7, each with tests and the guide', 'Straight to 7 in one commit', 'Stay on 5 forever'], answer: 0, explain: 'Guides assume one step at a time.' }
  ],
  project: {
    id: 'upg-project', title: 'Catch up three majors',
    kind: 'decision',
    instructions: '<p>The bakery frontend is on React 18, React Router 5 and Vitest 1, with 300 unmerged Dependabot pull requests. Write the catch-up plan and the routine that prevents falling behind again.</p>',
    prompts: [{ label: 'Catch-up order.', rows: 5 }, { label: 'The routine afterwards.', rows: 4 }],
    checklist: ['Close the stale bot PRs; switch to Renovate with grouping.', 'Patches and minors first, in one PR, with tests.', 'Router 5 → 6 → 7 one major at a time with codemods.', 'React 18 → 19 after fixing warnings; test tooling grouped.', 'Weekly automerge for green patches; monthly majors review.'],
    model: '<p>First, close the 300 stale pull requests and replace Dependabot version updates with Renovate (security alerts stay on), configured with grouping, a 3-day minimum release age and a Monday schedule. Step 1: all patch and minor updates in one branch, tests green. Step 2: Vitest 1 → 3 with the test-tooling group. Step 3: React Router 5 → 6 (largest change, using the official upgrade guide and compatibility package), then 6 → 7 with its codemod. Step 4: fix React 18 deprecation warnings, then React 19 with the migration recipe. Each step is its own PR with a preview deploy. Afterwards: green patch and minor PRs automerge weekly; majors get a monthly 30-minute review in which someone owns each one.</p>',
    hint: 'Small, ordered, tested steps; then make it routine.'
  }
});

window.LESSONS.push({
  id: 'readsource',
  title: 'Reading a framework\'s source code',
  summary: 'How to find answers in a library\'s own code: start from a question, find the entry point through package.json, follow imports with go-to-definition and code search, read the tests, set a breakpoint inside node_modules, and use the Git history to learn why code is the way it is.',
  sections: [
    { heading: 'The problem', html: `<p>The docs say Express runs middleware "in order", but your error handler never runs for a thrown error in an async route (Express 4). Stack Overflow has five answers that disagree. Ten minutes in the source would settle it: you can see exactly where Express catches errors and where it doesn\'t. Reading framework code feels intimidating, but you never read all of it. You follow one path for one question.</p>` },
    { heading: 'How it works', html: `<ol><li><b>Start with a precise question</b>: "Where does Express call my error middleware?" not "how does Express work?".</li><li><b>Find the entry point</b>: <code>package.json</code> fields <code>main</code>, <code>module</code> or <code>exports</code> say which file loads first.</li><li><b>Follow the path</b>: go-to-definition (F12) jumps into <code>node_modules</code>; for the original TypeScript, use the GitHub repo at the tag matching your version (press <kbd>.</kbd> on GitHub for an editor, or use github.dev and Sourcegraph for search).</li><li><b>Read the tests</b>: they show intended behaviour with tiny examples.</li><li><b>Run it</b>: set a breakpoint inside the library or add a <code>console.log</code> in <code>node_modules</code> temporarily, then step through (Chapter 2).</li><li><b>Ask the history</b>: <code>git blame</code> and the linked pull request explain why a strange line exists.</li></ol><p>Use the code navigator widget to follow <code>app.get</code> into a simplified Express.</p>` },
    { heading: 'Under the hood', html: `<p>Published packages are often not the source: TypeScript is compiled to JavaScript, files are bundled into a single <code>dist/index.js</code>, sometimes minified. Source maps and a <code>src/</code> folder in the package help; otherwise read the repository at the matching tag. Big frameworks are split into packages in a monorepo (React has <code>react</code>, <code>react-dom</code>, <code>react-reconciler</code>, <code>scheduler</code>), so the code you want may live in a package you never installed directly. Many libraries also have development and production builds selected by <code>process.env.NODE_ENV</code>; the development build contains the helpful warnings and is easier to read.</p>` },
    { heading: 'Worked example', html: `<pre><code>Question: why does my error middleware not run for a rejected promise in Express 4?

node_modules/express/package.json      "main": "index.js"   → lib/express.js
lib/express.js                          createApplication() mixes in lib/application.js
lib/application.js   app.get = ...       → this._router.route(path).get(fn)
lib/router/route.js  Route.dispatch      → calls layer.handle_request(req, res, next)
lib/router/layer.js  handle_request:
    try {
      fn(req, res, next);          // your async handler returns a promise...
    } catch (err) {
      next(err);                   // ...but only synchronous throws are caught here
    }

Answer: Express 4 never looks at the returned promise, so a rejection escapes.
Express 5 (router 2) does: if the handler returns a promise, it calls next(err) on rejection.
Fix on 4: wrap handlers, e.g. (req, res, next) =&gt; handler(req, res, next).catch(next), or upgrade to 5.</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>VS Code: F12 (go to definition), Shift+F12 (find references), Ctrl/Cmd+T (go to symbol in workspace), and "Go to Source Definition" for TypeScript packages that ship declarations only.</li><li>GitHub: press <kbd>t</kbd> to find files, <kbd>.</kbd> to open github.dev, and the blame view to see who changed a line and in which pull request.</li><li>Sourcegraph and grep.app search code across many repositories.</li><li>Node: <code>node --inspect-brk</code> plus Chrome DevTools or the VS Code debugger, with "Skip files" turned off for node_modules.</li><li>Python: <code>python -c "import fastapi; print(fastapi.__file__)"</code> shows where a package lives; <code>inspect.getsource</code> prints a function\'s code.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Reading from the top of the repo with no question in mind.</li><li>Reading the <code>main</code> branch when you run an older version.</li><li>Trying to understand every abstraction on the path instead of following one call.</li><li>Leaving debug edits in <code>node_modules</code> (they vanish on the next install, or worse, they don\'t).</li><li>Skipping the tests, which are often the clearest documentation.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Write the question down, then follow one call chain to its answer.</li><li>Read the source at the exact version in your lockfile.</li><li>Use the debugger to confirm what you think the code does.</li><li>Keep notes or a small diagram of the path; share it with the team.</li><li>When you find a bug, check the issue tracker, then contribute a test and a fix upstream.</li></ul>` }
  ],
  recap: [
    'Start from one precise question.',
    'package.json main/exports → entry file → follow one call chain.',
    'Read tests and Git history for intent; read the right version.',
    'Confirm with a breakpoint inside the library.'
  ],
  exercises: [
    {
      id: 'src-resolve', title: 'Where is it really defined?',
      instructions: '<p>Packages re-export symbols through several files. Write <code>findDefinition(files, start, name)</code>. <code>files</code> maps a path to <code>{ defines: [...names], reexports: [{ from, names }] }</code> (<code>names</code> can be <code>[\'*\']</code> for everything). Starting at <code>start</code>, return the chain of paths you visit until the file that <b>defines</b> <code>name</code>, for example <code>[\'index.js\', \'lib/router/index.js\', \'lib/router/route.js\']</code>. Check <code>defines</code> first, then re-exports in order (a named match before trying <code>\'*\'</code> entries in order). If it cannot be found, throw <code>new Error("Cannot resolve " + name)</code>. Avoid loops by never visiting a file twice.</p>',
      starter: `function findDefinition(files, start, name) {
  return [start];
}`,
      solution: `function findDefinition(files, start, name) {
  const seen = new Set();
  function walk(path) {
    if (seen.has(path) || !files[path]) return null;
    seen.add(path);
    const f = files[path];
    if ((f.defines || []).includes(name)) return [path];
    const re = f.reexports || [];
    const order = re.filter(r => r.names.includes(name)).concat(re.filter(r => r.names.includes('*')));
    for (const r of order) { const rest = walk(r.from); if (rest) return [path].concat(rest); }
    return null;
  }
  const chain = walk(start);
  if (!chain) throw new Error("Cannot resolve " + name);
  return chain;
}`,
      tests: `
        const files = {
          'index.js': { defines: [], reexports: [{ from: 'lib/express.js', names: ['*'] }] },
          'lib/express.js': { defines: ['createApplication'], reexports: [{ from: 'lib/router/index.js', names: ['Router', 'Route'] }, { from: 'lib/utils.js', names: ['*'] }] },
          'lib/router/index.js': { defines: ['Router'], reexports: [{ from: 'lib/router/route.js', names: ['Route'] }] },
          'lib/router/route.js': { defines: ['Route'], reexports: [] },
          'lib/utils.js': { defines: ['compileETag'], reexports: [{ from: 'index.js', names: ['*'] }] }
        };
        test('defined at the start', () => assertEqual(findDefinition(files, 'lib/express.js', 'createApplication'), ['lib/express.js']));
        test('follow named re-exports', () => assertEqual(findDefinition(files, 'index.js', 'Route'), ['index.js', 'lib/express.js', 'lib/router/index.js', 'lib/router/route.js']));
        test('star re-export', () => assertEqual(findDefinition(files, 'index.js', 'compileETag'), ['index.js', 'lib/express.js', 'lib/utils.js']));
        test('missing, with a loop', () => assertThrows(() => findDefinition(files, 'index.js', 'listen'), 'Cannot resolve listen'));
      `,
      hint: 'A depth-first walk with a visited set; named re-exports before star re-exports.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'src-where', title: 'Where would you look?',
      instructions: '<p>For each question, pick the best first place to look.</p>',
      buckets: ['The library\'s tests', 'git blame and the linked PR', 'A breakpoint in the running code'],
      items: [
        { text: 'What should happen when a route path has a trailing slash?', bucket: 'The library\'s tests', why: 'Tests spell out intended behaviour with small examples.' },
        { text: 'Is an empty array a valid input to this validator?', bucket: 'The library\'s tests', why: 'Edge cases usually have a test.' },
        { text: 'Why does this function check for "__proto__" in a strange way?', bucket: 'git blame and the linked PR', why: 'Odd lines often fix a reported bug or vulnerability.' },
        { text: 'When was this option deprecated, and what replaced it?', bucket: 'git blame and the linked PR', why: 'History and release notes.' },
        { text: 'Which of the three middleware branches runs for my request?', bucket: 'A breakpoint in the running code', why: 'Watch the real values.' },
        { text: 'Why is my config value undefined by the time the plugin reads it?', bucket: 'A breakpoint in the running code', why: 'Step through and inspect.' }
      ],
      hint: 'Intended behaviour, history, or what actually happens now?'
    }
  ],
  quiz: [
    { q: 'What is the best way to start reading a framework\'s source?', options: ['With one precise question and one call to follow', 'From the first file alphabetically', 'By reading every file'], answer: 0, explain: 'Follow a single path.' },
    { q: 'Which package.json fields point to the entry file?', options: ['main, module or exports', 'scripts', 'devDependencies'], answer: 0, explain: 'exports takes priority in modern Node.' },
    { q: 'Why read the repository at a tag rather than main?', options: ['To see the same version you are running', 'Tags are faster', 'main is private'], answer: 0, explain: 'Check your lockfile.' },
    { q: 'In Express 4, why doesn\'t a rejected promise reach the error middleware?', options: ['Express only catches synchronous throws in the handler', 'Promises are not allowed', 'Error middleware runs first'], answer: 0, explain: 'Express 5 handles returned promises.' },
    { q: 'What explains why a strange line of code exists?', options: ['git blame and the pull request that added it', 'The bundle size', 'The licence'], answer: 0, explain: 'History holds the intent.' }
  ],
  project: {
    id: 'src-project', title: 'A source-reading session',
    kind: 'decision',
    instructions: '<p>Pick a framework behaviour that surprised you (or use: "Why does Vue not react when I add a new property to a reactive object in Vue 2, but does in Vue 3?"). Write the question, the path you would follow through the source, and how you would confirm the answer.</p>',
    prompts: [{ label: 'Question and path.', rows: 5 }, { label: 'How you confirm it.', rows: 3 }],
    checklist: ['A precise question.', 'The version, and the repo tag to read.', 'Entry point from package.json, then the call chain.', 'Tests that show the behaviour.', 'A breakpoint or small script to confirm.'],
    model: '<p>Question: why does adding <code>state.newKey = 1</code> trigger updates in Vue 3 but not Vue 2? Read Vue 2.7 and Vue 3.5 tags. Vue 2: <code>src/core/observer/index.ts</code>, <code>defineReactive</code> uses <code>Object.defineProperty</code> on keys that exist when the object is observed, so new keys have no getter/setter; tests for <code>Vue.set</code> confirm the workaround. Vue 3: <code>packages/reactivity/src/reactive.ts</code> creates a <code>Proxy</code>; <code>baseHandlers.ts</code> has a <code>set</code> trap that calls <code>trigger(target, TriggerOpTypes.ADD, key)</code> for new keys. Confirm with a 10-line script and a breakpoint on the <code>set</code> trap.</p>',
    hint: 'Question, version, entry, path, proof.'
  }
});

window.LESSONS.push({
  id: 'minireact',
  title: 'Build a mini React: createElement, render and useState',
  summary: 'Demystifying React by building a tiny version: JSX turns into createElement calls, elements are plain objects, a renderer turns them into DOM (or HTML), function components are just functions, and useState works because hooks are stored in call order. Then what real React adds: the reconciler, Fiber, scheduling and effects.',
  sections: [
    { heading: 'The problem', html: `<p>React can feel like magic: you call <code>setCount</code> and the screen changes; you put a hook inside an <code>if</code> and everything breaks with "Rendered fewer hooks than expected". The quickest way to lose the magic is to build a small version yourself. In about 60 lines you can have JSX elements, function components and a working <code>useState</code>, and every React rule from Chapter 9 will suddenly have an obvious reason.</p>` },
    { heading: 'How it works', html: `<ol><li><b>JSX is a function call.</b> The compiler turns <code>&lt;Item name="Croissant" /&gt;</code> into <code>createElement(Item, { name: \'Croissant\' })</code> (or the newer <code>jsx()</code> runtime).</li><li><b>Elements are plain objects</b>: <code>{ type, props: { ...props, children } }</code>. Text becomes a special text element.</li><li><b>Rendering</b> walks the tree: a string <code>type</code> becomes a DOM element (or an HTML string); a function <code>type</code> is called with its props and its result is rendered instead.</li><li><b>State</b>: the runtime keeps an array of hook slots per component and a cursor. Each <code>useState</code> call takes the next slot. On re-render the cursor resets to 0, so the same calls, in the same order, find the same slots.</li><li><b>Updates</b>: <code>setState</code> stores the new value and schedules a re-render. If the value is the same (<code>Object.is</code>), React skips the work.</li></ol><p>See the hook slots line up, and break them with a conditional hook, in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Real React adds a lot on top of this idea. The <b>reconciler</b> compares the new element tree with the previous one and changes only the DOM that differs (keys tell it which list items are the same). <b>Fiber</b> represents each component as a node in a linked tree so rendering can pause, resume and be prioritised (a typing update beats a slow list). Hooks live on each fiber as a linked list, not one global array, but they are still matched by call order, which is the whole reason for the Rules of Hooks. Effects (<code>useEffect</code>) are queued during render and run after the browser paints. The <b>React Compiler</b> adds memoisation automatically at build time. Preact shows that the core of all this fits in about 4 kB.</p>` },
    { heading: 'Worked example', html: `<pre><code>function createElement(type, props, ...children) {
  return { type, props: { ...props, children: children.flat().map(c =&gt;
    typeof c === 'object' ? c : { type: '#text', props: { nodeValue: String(c), children: [] } }) } };
}

let hooks = [], cursor = 0, rootComponent, container;

function useState(initial) {
  const i = cursor++;
  if (hooks.length &lt;= i) hooks.push(initial);
  const set = next =&gt; {
    const value = typeof next === 'function' ? next(hooks[i]) : next;
    if (Object.is(value, hooks[i])) return;     // bail out
    hooks[i] = value;
    rerender();
  };
  return [hooks[i], set];
}

function toDom(el) {
  if (typeof el.type === 'function') return toDom(el.type(el.props));
  if (el.type === '#text') return document.createTextNode(el.props.nodeValue);
  const node = document.createElement(el.type);
  for (const [k, v] of Object.entries(el.props)) {
    if (k === 'children') continue;
    if (k.startsWith('on')) node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k === 'className' ? 'class' : k, v);
  }
  el.props.children.forEach(c =&gt; node.appendChild(toDom(c)));
  return node;
}

function rerender() { cursor = 0; container.replaceChildren(toDom(createElement(rootComponent, {}))); }
function render(Component, el) { rootComponent = Component; container = el; rerender(); }

// usage (JSX compiled by hand)
function Counter() {
  const [n, setN] = useState(0);
  return createElement('button', { onClick: () =&gt; setN(n + 1) }, 'Croissants: ', n);
}
render(Counter, document.getElementById('app'));</code></pre><p>This version replaces the whole DOM on every update; the reconciler is what makes real React efficient.</p>` },
    { heading: 'In real tools', html: `<ul><li>Read Preact\'s source (<code>src/create-element.js</code>, <code>src/diff/</code>, <code>hooks/src/index.js</code>): small and close to this lesson.</li><li>Rodrigo Pombo\'s "Build your own React" (pomb.us) adds Fiber and reconciliation step by step.</li><li>React\'s own repo: <code>packages/react/src/jsx/</code>, <code>packages/react-reconciler/src/ReactFiberHooks.js</code>.</li><li>Babel and TypeScript options <code>jsx: "react-jsx"</code> and <code>jsxImportSource</code> choose which createElement-like function JSX compiles to, which is how Preact and Solid reuse JSX.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Thinking JSX is HTML: it is JavaScript objects, which is why it is <code>className</code> and why you can store elements in variables.</li><li>Calling hooks in conditions or loops: the slot order shifts and state lands in the wrong variable.</li><li>Expecting <code>setState</code> to change the variable right away: the new value appears on the next render.</li><li>Mutating state in place: <code>Object.is</code> sees the same object and skips the update.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Use the mini version as a mental model, then check details in the real source.</li><li>Keep hooks at the top level of components, always in the same order.</li><li>Create new objects and arrays when updating state.</li><li>Treat rendering as a pure function of props and state.</li></ul>` }
  ],
  recap: [
    'JSX compiles to createElement calls that return plain objects.',
    'Function components are functions called during render.',
    'useState works by call order: a slot array and a cursor.',
    'Real React adds reconciliation, Fiber scheduling and effects.'
  ],
  exercises: [
    {
      id: 'mr-element', title: 'createElement and renderToString',
      instructions: '<p>Write <code>h(type, props, ...children)</code> (a createElement) and <code>renderToString(el)</code>.</p><ul><li><code>h</code> returns <code>{ type, props }</code> where <code>props</code> copies the given props (or <code>{}</code>) and adds <code>children</code>: the children flattened one level deep, with <code>null</code>, <code>undefined</code>, <code>true</code> and <code>false</code> removed, and strings and numbers turned into <code>{ type: \'#text\', props: { nodeValue: String(value), children: [] } }</code>.</li><li><code>renderToString</code>: a function <code>type</code> is called with its props and its result rendered; <code>#text</code> becomes the escaped text (escape <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>); other elements become <code>&lt;type attrs&gt;children&lt;/type&gt;</code>. Attributes keep prop order, skip <code>children</code> and anything starting with <code>on</code>, write <code>className</code> as <code>class</code>, write <code>true</code> as just the name, skip <code>false</code> and <code>null</code>, and write other values as <code>name="value"</code>.</li></ul>',
      starter: `function h(type, props, ...children) {
  return { type, props: props || {} };
}

function renderToString(el) {
  return '';
}`,
      solution: `function h(type, props, ...children) {
  const kids = children.flat().filter(c => c !== null && c !== undefined && c !== true && c !== false)
    .map(c => typeof c === 'object' ? c : { type: '#text', props: { nodeValue: String(c), children: [] } });
  return { type, props: Object.assign({}, props, { children: kids }) };
}

function renderToString(el) {
  if (typeof el.type === 'function') return renderToString(el.type(el.props));
  if (el.type === '#text') return el.props.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let attrs = '';
  for (const [k, v] of Object.entries(el.props)) {
    if (k === 'children' || k.startsWith('on') || v === false || v === null || v === undefined) continue;
    const name = k === 'className' ? 'class' : k;
    attrs += v === true ? ' ' + name : ' ' + name + '="' + v + '"';
  }
  return '<' + el.type + attrs + '>' + el.props.children.map(renderToString).join('') + '</' + el.type + '>';
}`,
      tests: `
        test('element shape', () => assertEqual(h('p', null, 'Hi'), { type: 'p', props: { children: [{ type: '#text', props: { nodeValue: 'Hi', children: [] } }] } }));
        test('flatten and drop', () => assertEqual(h('ul', null, [h('li', null, 'a'), false && h('li'), null], 3).props.children.length, 2));
        test('render with attributes', () => assertEqual(renderToString(h('button', { className: 'buy', disabled: true, hidden: false, onClick: () => {} }, 'Add ', 2)), '<button class="buy" disabled>Add 2</button>'));
        test('escaping', () => assertEqual(renderToString(h('p', null, 'Tea & <cake>')), '<p>Tea &amp; &lt;cake&gt;</p>'));
        test('function components', () => {
          const Item = p => h('li', null, p.name, ' £', p.price);
          const Menu = p => h('ul', { id: 'menu' }, p.items.map(i => h(Item, i)));
          assertEqual(renderToString(h(Menu, { items: [{ name: 'Croissant', price: 2.4 }, { name: 'Bun', price: 3 }] })), '<ul id="menu"><li>Croissant £2.4</li><li>Bun £3</li></ul>');
        });
      `,
      hint: 'Flatten, filter, wrap text; render functions by calling them; build attributes in a loop.'
    },
    {
      id: 'mr-hooks', title: 'useState by call order',
      instructions: '<p>Write <code>createRoot(Component)</code> returning a root with <code>useState</code>, <code>render()</code>, <code>output</code> and <code>renders</code>. <code>Component</code> is called as <code>Component(root)</code> and returns a value (a string here) that <code>render()</code> stores in <code>root.output</code>; <code>root.renders</code> counts renders. <code>root.useState(initial)</code> works by call order with a slot array and a cursor reset at each render; <code>initial</code> may be a function (called once, on the first render). The setter accepts a value or an updater function, skips the update if <code>Object.is</code> says nothing changed, and otherwise stores the value and re-renders immediately.</p>',
      starter: `function createRoot(Component) {
  const root = { output: null, renders: 0 };
  root.useState = initial => [initial, () => {}];
  root.render = () => { root.output = Component(root); root.renders++; };
  return root;
}`,
      solution: `function createRoot(Component) {
  const slots = [];
  let cursor = 0;
  const root = { output: null, renders: 0 };
  root.useState = initial => {
    const i = cursor++;
    if (i >= slots.length) slots.push(typeof initial === 'function' ? initial() : initial);
    const set = next => {
      const value = typeof next === 'function' ? next(slots[i]) : next;
      if (Object.is(value, slots[i])) return;
      slots[i] = value;
      root.render();
    };
    return [slots[i], set];
  };
  root.render = () => { cursor = 0; root.output = Component(root); root.renders++; };
  return root;
}`,
      tests: `
        let api;
        function Basket(r) { const [item, setItem] = r.useState('Croissant'); const [qty, setQty] = r.useState(1); api = { setItem, setQty }; return qty + ' x ' + item; }
        test('first render', () => { const r = createRoot(Basket); r.render(); assertEqual(r.output, '1 x Croissant'); assertEqual(r.renders, 1); });
        test('slots keep their order', () => { const r = createRoot(Basket); r.render(); api.setQty(12); api.setItem('Bun'); assertEqual(r.output, '12 x Bun'); assertEqual(r.renders, 3); });
        test('updater function', () => { const r = createRoot(Basket); r.render(); api.setQty(q => q + 1); api.setQty(q => q + 1); assertEqual(r.output, '3 x Croissant'); });
        test('same value bails out', () => { const r = createRoot(Basket); r.render(); api.setQty(1); assertEqual(r.renders, 1); });
        test('lazy initial', () => { let calls = 0; const C = r => { const [v, s] = r.useState(() => { calls++; return 5; }); api = s; return String(v); }; const r = createRoot(C); r.render(); api(6); assertEqual([r.output, calls], ['6', 1]); });
      `,
      hint: 'The cursor goes back to 0 at the start of each render; each useState call takes cursor++.'
    }
  ],
  quiz: [
    { q: 'What does JSX compile to?', options: ['Function calls such as createElement or jsx() that return objects', 'HTML strings', 'DOM nodes directly'], answer: 0, explain: 'Elements are plain objects.' },
    { q: 'How does React know which state belongs to which useState call?', options: ['By the order of the calls during each render', 'By the variable name', 'By a random id'], answer: 0, explain: 'Hence the Rules of Hooks.' },
    { q: 'Why does a hook inside an if statement cause bugs?', options: ['The slot order changes between renders, so state shifts to the wrong hook', 'if statements are slow', 'It is a syntax error'], answer: 0, explain: 'Slots are matched by position.' },
    { q: 'What does the reconciler add to the mini version?', options: ['It updates only the parts of the DOM that changed', 'It compiles JSX', 'It stores state in localStorage'], answer: 0, explain: 'Diffing with keys.' },
    { q: 'Calling setState with the same value usually:', options: ['Skips the re-render (Object.is check)', 'Throws an error', 'Reloads the page'], answer: 0, explain: 'A bail-out.' }
  ],
  project: {
    id: 'mr-project', title: 'Extend the mini React',
    kind: 'decision',
    instructions: '<p>Your mini React replaces the whole DOM on every update and has only <code>useState</code>. Plan the next three features you would add, in order, and explain how each would work.</p>',
    prompts: [{ label: 'Features in order.', rows: 5 }, { label: 'How you would test them.', rows: 3 }],
    checklist: ['Per-component hook storage instead of one global array.', 'A diff that patches changed attributes and text and reuses nodes.', 'Keys to match list items.', 'useEffect queued after render, with cleanup and deps.', 'Batching several setState calls into one render.'],
    model: '<p>1. Per-component instances: render builds a tree of instance records, each with its own hook slots, so two Counters keep separate state. 2. Reconciliation: keep the previous element tree; for each node compare type (same type: patch props and recurse into children; different type: replace), and for lists match children by <code>key</code> before index, so typing in one row does not lose focus. 3. <code>useEffect(fn, deps)</code>: store fn and deps in a slot, compare deps with <code>Object.is</code>, queue changed effects and run them after the DOM update, running the previous cleanup first. Then batching: setState marks the root dirty and schedules one render with <code>queueMicrotask</code>. Tests: render into jsdom, assert DOM node identity is preserved across updates, and record effect and cleanup order.</p>',
    hint: 'Separate state per component, then diff, then effects.'
  }
});

window.LESSONS.push({
  id: 'miniexpress',
  title: 'Build a mini Express: router, controllers and middleware',
  summary: 'Building a tiny server framework to see how Express works: matching method and path patterns with parameters, a middleware stack driven by next(), mounting with path prefixes, the four-argument error handler, and a default 404, then the parts real frameworks add.',
  sections: [
    { heading: 'The problem', html: `<p>Chapter 16 explained routers, controllers and middleware; Chapter 17 used Express, Fastify and NestJS. One question usually remains: what <em>is</em> <code>next()</code>, and how does Express know your error handler is an error handler? Building a mini Express answers both, and it is the best preparation for reading any backend framework\'s source.</p>` },
    { heading: 'How it works', html: `<ul><li>The app keeps one ordered <b>stack</b> of layers. <code>app.use(fn)</code> and <code>app.use(\'/api\', fn)</code> add middleware; <code>app.get(path, ...handlers)</code> adds route layers with a method and a path pattern.</li><li>A <b>path matcher</b> turns <code>/orders/:id</code> into a test that returns <code>{ id: \'9\' }</code> for <code>/orders/9</code>, or no match.</li><li>For each request, <code>handle</code> walks the stack with an index. <b><code>next()</code></b> simply moves to the next matching layer. A layer that sends a response and does not call <code>next</code> ends the chain.</li><li><b><code>next(err)</code></b> (or a thrown error) switches to error mode: normal layers are skipped and only error handlers run. Express spots error handlers by their <b>four parameters</b> (<code>fn.length === 4</code>).</li><li>If the stack runs out with no response, the framework sends <b>404</b>; an unhandled error becomes <b>500</b>.</li></ul><p>Send requests through a mini app in the widget and watch which layers run.</p>` },
    { heading: 'Under the hood', html: `<p>Express compiles route paths with <code>path-to-regexp</code> into regular expressions (<code>/orders/:id</code> becomes something like <code>^/orders/([^/]+?)/?$</code>) and keeps the parameter names. A mounted router stores its prefix and strips it from <code>req.url</code> while its own stack runs, which is why a sub-router can use paths like <code>/:id</code>. Express 5 also awaits returned promises and forwards rejections to <code>next(err)</code>. Fastify replaces the linear scan with a radix tree (find-my-way), so route lookup does not slow down as routes grow, and NestJS layers decorators and DI on top of Express or Fastify. Underneath all of them is Node\'s <code>http.createServer((req, res) =&gt; ...)</code>: one callback per request.</p>` },
    { heading: 'Worked example', html: `<pre><code>function createApp() {
  const stack = [];
  const app = (req, res) =&gt; app.handle(req, res);
  app.use = (path, fn) =&gt; typeof path === 'function' ? stack.push({ prefix: '', fn: path }) : stack.push({ prefix: path, fn });
  app.get = (path, ...fns) =&gt; fns.forEach(fn =&gt; stack.push({ method: 'GET', path, fn }));

  app.handle = (req, res) =&gt; {
    let i = 0;
    function next(err) {
      const layer = stack[i++];
      if (!layer) return err ? res.status(500).send('Internal Server Error') : res.status(404).send('Cannot ' + req.method + ' ' + req.path);
      if (layer.method &amp;&amp; layer.method !== req.method) return next(err);
      const params = layer.path ? matchPath(layer.path, req.path) : (req.path.startsWith(layer.prefix) ? {} : null);
      if (!params) return next(err);
      const isErrorHandler = layer.fn.length === 4;
      if (err &amp;&amp; !isErrorHandler) return next(err);
      if (!err &amp;&amp; isErrorHandler) return next();
      req.params = params;
      try { err ? layer.fn(err, req, res, next) : layer.fn(req, res, next); }
      catch (e) { next(e); }
    }
    next();
  };
  return app;
}

app.use(logger);                                   // (req, res, next) =&gt; { log(req.path); next(); }
app.get('/orders/:id', auth, (req, res) =&gt; res.json(orders.find(req.params.id)));
app.use((err, req, res, next) =&gt; res.status(err.status || 500).json({ error: err.message }));</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Read Express 5\'s <code>router</code> package (<code>index.js</code>, <code>lib/layer.js</code>, <code>lib/route.js</code>): this lesson\'s code mirrors it closely.</li><li><code>path-to-regexp</code> is a standalone package you can try in a REPL.</li><li>Koa (by the Express authors) uses <code>async</code> middleware with <code>await next()</code>, so code after <code>next()</code> runs on the way back out (the "onion" model); Hono and many edge frameworks follow it.</li><li>Fastify\'s <code>find-my-way</code> radix tree router, and its hooks (<code>onRequest</code>, <code>preHandler</code>) instead of a single stack.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Forgetting to call <code>next()</code> in middleware, so the request hangs.</li><li>Calling <code>next()</code> after sending a response, causing "headers already sent".</li><li>Writing an error handler with three parameters, so it is treated as normal middleware.</li><li>Registering the error handler before the routes; it must come after them.</li><li>Placing a catch-all route (<code>/*</code>) above specific ones.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Think of the app as an ordered list: order of <code>use</code> and routes is behaviour.</li><li>Each middleware either responds or calls <code>next</code>, exactly once.</li><li>One error handler at the end, with four parameters, that maps errors to status codes.</li><li>Keep controllers thin and push logic into services (Chapter 16).</li></ul>` }
  ],
  recap: [
    'An app is an ordered stack of middleware and route layers.',
    'next() moves to the next matching layer; next(err) jumps to error handlers.',
    'Error handlers are recognised by four parameters.',
    'No response at the end means 404; an unhandled error means 500.'
  ],
  exercises: [
    {
      id: 'mx-match', title: 'Match a route path',
      instructions: '<p>Write <code>matchPath(pattern, path)</code>. Split both on <code>/</code> (ignore a single trailing slash on <code>path</code>, except for the root <code>/</code>). Segments must match exactly, except <code>:name</code> captures one non-empty segment (URL-decoded with <code>decodeURIComponent</code>) and a final <code>*</code> captures the rest of the path (possibly empty) as <code>params[\'*\']</code> joined with <code>/</code>. Return the params object, or <code>null</code> if it does not match.</p>',
      starter: `function matchPath(pattern, path) {
  return pattern === path ? {} : null;
}`,
      solution: `function matchPath(pattern, path) {
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  const p = pattern.split('/'), s = path.split('/');
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i] === '*' && i === p.length - 1) { params['*'] = s.slice(i).join('/'); return params; }
    if (i >= s.length) return null;
    if (p[i].startsWith(':')) { if (!s[i]) return null; params[p[i].slice(1)] = decodeURIComponent(s[i]); }
    else if (p[i] !== s[i]) return null;
  }
  return s.length === p.length ? params : null;
}`,
      tests: `
        test('static', () => { assertEqual(matchPath('/menu', '/menu'), {}); assertEqual(matchPath('/menu', '/menus'), null); });
        test('params', () => assertEqual(matchPath('/shops/:shop/orders/:id', '/shops/soho/orders/981'), { shop: 'soho', id: '981' }));
        test('trailing slash and decoding', () => assertEqual(matchPath('/products/:name', '/products/pain%20au%20chocolat/'), { name: 'pain au chocolat' }));
        test('too long or empty', () => { assertEqual(matchPath('/orders/:id', '/orders/9/items'), null); assertEqual(matchPath('/orders/:id', '/orders/'), null); });
        test('wildcard', () => { assertEqual(matchPath('/static/*', '/static/img/logo.png'), { '*': 'img/logo.png' }); assertEqual(matchPath('/static/*', '/static'), { '*': '' }); });
        test('root', () => assertEqual(matchPath('/', '/'), {}));
      `,
      hint: 'Compare segment by segment; the wildcard returns early with the rest.'
    },
    {
      id: 'mx-app', title: 'The middleware stack',
      instructions: '<p>Write <code>createApp()</code> with <code>use(fn)</code>, <code>use(prefix, fn)</code>, <code>get(path, ...fns)</code>, <code>post(path, ...fns)</code> and <code>handle(req)</code>. <code>req</code> is <code>{ method, path }</code>; <code>handle</code> builds a response object <code>res</code> with <code>status(code)</code> (returns <code>res</code>), <code>json(obj)</code> and <code>send(text)</code> (both set <code>res.body</code> and mark it sent), runs the stack synchronously and returns <code>{ status, body }</code> (status defaults to 200). Rules:</p><ul><li><code>use</code> layers match when the path equals the prefix or starts with prefix + <code>/</code> (no prefix matches everything); route layers need the same method and <code>matchPath</code> (given in the starter), and set <code>req.params</code>.</li><li>Middleware with 4 parameters is an error handler: it only runs after <code>next(err)</code> or a thrown error, and normal layers are skipped while there is an error.</li><li>If nothing sends: with an error, <code>500</code> and body <code>\'Internal Server Error\'</code>; otherwise <code>404</code> and <code>\'Cannot GET /x\'</code> (method and path).</li><li>Stop walking the stack as soon as a response has been sent.</li></ul>',
      starter: `function matchPath(pattern, path) {
  const p = pattern.split('/'), s = path.split('/'), params = {};
  if (p.length !== s.length) return null;
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = s[i];
    else if (p[i] !== s[i]) return null;
  }
  return params;
}

function createApp() {
  return { use() {}, get() {}, post() {}, handle(req) { return { status: 404, body: '' }; } };
}`,
      solution: `function matchPath(pattern, path) {
  const p = pattern.split('/'), s = path.split('/'), params = {};
  if (p.length !== s.length) return null;
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = s[i];
    else if (p[i] !== s[i]) return null;
  }
  return params;
}

function createApp() {
  const stack = [];
  const app = {
    use(prefix, fn) { if (typeof prefix === 'function') { fn = prefix; prefix = ''; } stack.push({ prefix, fn }); },
    get(path, ...fns) { fns.forEach(fn => stack.push({ method: 'GET', path, fn })); },
    post(path, ...fns) { fns.forEach(fn => stack.push({ method: 'POST', path, fn })); },
    handle(req) {
      const res = { statusCode: 200, body: undefined, sent: false };
      res.status = c => { res.statusCode = c; return res; };
      res.json = o => { res.body = o; res.sent = true; return res; };
      res.send = t => { res.body = t; res.sent = true; return res; };
      let i = 0;
      function next(err) {
        if (res.sent) return;
        const layer = stack[i++];
        if (!layer) {
          if (err) res.status(500).send('Internal Server Error');
          else res.status(404).send('Cannot ' + req.method + ' ' + req.path);
          return;
        }
        let params;
        if (layer.method) { if (layer.method !== req.method) return next(err); params = matchPath(layer.path, req.path); if (!params) return next(err); }
        else if (layer.prefix && !(req.path === layer.prefix || req.path.startsWith(layer.prefix + '/'))) return next(err);
        const isErr = layer.fn.length === 4;
        if (err && !isErr) return next(err);
        if (!err && isErr) return next();
        if (params) req.params = params;
        try { err ? layer.fn(err, req, res, next) : layer.fn(req, res, next); }
        catch (e) { next(e); }
      }
      next();
      return { status: res.statusCode, body: res.body };
    }
  };
  return app;
}`,
      tests: `
        function bakery() {
          const app = createApp(), log = [];
          app.use((req, res, next) => { log.push(req.method + ' ' + req.path); next(); });
          app.use('/admin', (req, res, next) => { if (req.method !== 'GET') return next({ status: 403, message: 'Staff only' }); next(); });
          app.get('/orders/:id', (req, res) => { if (req.params.id === '0') throw new Error('Order 0 is broken'); res.json({ id: Number(req.params.id) }); });
          app.post('/orders', (req, res) => res.status(201).json({ id: 982 }));
          app.post('/admin/menu', (req, res) => res.send('updated'));
          app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message }));
          app.log = log; return app;
        }
        test('route with params', () => assertEqual(bakery().handle({ method: 'GET', path: '/orders/9' }), { status: 200, body: { id: 9 } }));
        test('status and method', () => assertEqual(bakery().handle({ method: 'POST', path: '/orders' }), { status: 201, body: { id: 982 } }));
        test('404', () => assertEqual(bakery().handle({ method: 'GET', path: '/nope' }), { status: 404, body: 'Cannot GET /nope' }));
        test('thrown error reaches the error handler', () => assertEqual(bakery().handle({ method: 'GET', path: '/orders/0' }), { status: 500, body: { error: 'Order 0 is broken' } }));
        test('next(err) skips routes', () => assertEqual(bakery().handle({ method: 'POST', path: '/admin/menu' }), { status: 403, body: { error: 'Staff only' } }));
        test('prefix is a whole segment', () => { const a = bakery(); assertEqual(a.handle({ method: 'GET', path: '/administrator' }).status, 404); });
        test('logger ran once', () => { const a = bakery(); a.handle({ method: 'GET', path: '/orders/9' }); assertEqual(a.log, ['GET /orders/9']); });
        test('no error handler', () => { const a = createApp(); a.get('/x', () => { throw new Error('x'); }); assertEqual(a.handle({ method: 'GET', path: '/x' }), { status: 500, body: 'Internal Server Error' }); });
      `,
      hint: 'One index into the stack; next(err) keeps walking but only lets 4-parameter functions run.'
    }
  ],
  quiz: [
    { q: 'What does next() do in Express?', options: ['Runs the next matching layer in the stack', 'Sends the response', 'Restarts the server'], answer: 0, explain: 'It is just an index moving forward.' },
    { q: 'How does Express recognise an error-handling middleware?', options: ['It has four parameters (err, req, res, next)', 'Its name starts with error', 'It is registered first'], answer: 0, explain: 'fn.length === 4.' },
    { q: 'What happens after next(err)?', options: ['Normal layers are skipped until an error handler runs', 'The request is retried', 'The error is ignored'], answer: 0, explain: 'Error mode.' },
    { q: 'What does path-to-regexp do?', options: ['Turns patterns like /orders/:id into regular expressions with named params', 'Encrypts URLs', 'Serves static files'], answer: 0, explain: 'Used by Express routing.' },
    { q: 'Where should the error handler be registered?', options: ['After all routes and middleware', 'Before everything', 'Anywhere, order does not matter'], answer: 0, explain: 'The stack is ordered.' }
  ],
  project: {
    id: 'mx-project', title: 'Grow the mini framework',
    kind: 'decision',
    instructions: '<p>Your mini Express handles sync handlers. Plan how to add async handlers, sub-routers with their own prefix, and a JSON body parser, and how a real HTTP server would call it.</p>',
    prompts: [{ label: 'Design of each feature.', rows: 5 }, { label: 'Connecting to node:http.', rows: 3 }],
    checklist: ['Async: if a handler returns a promise, .catch(next).', 'Router(): its own stack; mount strips the prefix and restores it after.', 'Body parser: buffer chunks, JSON.parse, 400 on bad JSON, size limit.', 'http.createServer((req, res) => app.handle(...)) with a res adapter.', 'Tests for ordering, errors and 404.'],
    model: '<p>Async: after calling a layer, if the result has a <code>then</code>, attach <code>.catch(next)</code>, matching Express 5. Sub-routers: <code>Router()</code> returns an object with its own stack and a <code>handle(req, res, done)</code>; when mounted with <code>use(\'/admin\', router)</code>, the parent strips <code>/admin</code> from <code>req.path</code>, calls the router with <code>done</code> = a function that restores the path and calls the parent\'s <code>next</code>. Body parser: middleware that, for <code>application/json</code>, collects chunks up to 100 kB, parses them, sets <code>req.body</code> and calls <code>next()</code>, or <code>next({ status: 400 })</code> on invalid JSON. Server: <code>http.createServer((req, res) =&gt; app.handle(adapt(req), adaptRes(res))).listen(3000)</code>, where the adapters add <code>path</code>, <code>status()</code> and <code>json()</code> (setting <code>Content-Type</code> and calling <code>res.end</code>).</p>',
    hint: 'Everything is still one ordered stack and one next function.'
  }
});

window.LESSONS.push({
  id: 'publishpkg',
  title: 'Publish your own package to npm and PyPI',
  summary: 'Turning shared code into a real package: package.json fields that matter (name, version, exports, files, types, peerDependencies), building ESM and type declarations, checking the tarball with npm pack, publishing with 2FA, provenance and scoped names, then the Python equivalent with pyproject.toml, build and twine or uv publish, and TestPyPI.',
  sections: [
    { heading: 'The problem', html: `<p>The bakery\'s price-formatting and order-validation helpers are copied between four projects. Publishing them as a package means one source of truth, versioned with semver (Chapter 1), installable with one command. It also means responsibility: once a version is public, other people\'s builds depend on it, and you cannot change it. A careful first publish avoids the classic accidents: shipping your <code>.env</code> file, missing type declarations, or a broken <code>exports</code> map.</p>` },
    { heading: 'How it works', html: `<ul><li><b>package.json</b>: a unique <code>name</code> (often scoped: <code>@bakery-dev/pricing</code>), a semver <code>version</code>, <code>type: "module"</code>, an <b><code>exports</code></b> map saying which files consumers may import, <code>types</code> for TypeScript, <code>files</code> (an allow-list of what goes in the tarball), <code>peerDependencies</code> for things like React that the app provides, <code>license</code> and <code>repository</code>.</li><li><b>Build</b> first: compile TypeScript to JavaScript and <code>.d.ts</code> files with <code>tsc</code>, or tsup, unbuild or Vite library mode.</li><li><b>Check</b>: <code>npm pack --dry-run</code> lists exactly what will be uploaded; <code>publint</code> and <code>arethetypeswrong</code> catch broken exports and types.</li><li><b>Publish</b>: <code>npm publish --access public</code> (scoped packages are private by default). Use 2FA, or better, publish from CI with <b>trusted publishing</b> and <code>--provenance</code> so users can verify where it was built.</li><li><b>Versions are immutable</b>: fix mistakes with a new patch version; <code>npm deprecate</code> warns about a bad one.</li><li><b>Python</b>: <code>pyproject.toml</code> with <code>[project]</code> name, version, dependencies and a build backend (hatchling, setuptools, uv_build). <code>python -m build</code> (or <code>uv build</code>) makes a wheel and an sdist; <code>twine upload</code> or <code>uv publish</code> sends them to <b>TestPyPI</b> first, then PyPI, ideally with trusted publishing from GitHub Actions.</li></ul><p>Do a first publish, mistakes and all, in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p><code>npm publish</code> runs your <code>prepublishOnly</code> script, packs the files into a gzipped tarball (<code>package/</code> inside), and sends it with your token to the registry, which checks you own the name and that the version is new. Consumers\' tools then read <code>exports</code>: Node and bundlers pick a file by <b>conditions</b> such as <code>import</code>, <code>require</code>, <code>types</code>, <code>browser</code> or <code>default</code>, and refuse deep imports that are not listed, which protects your internal files from becoming public API. A Python <b>wheel</b> is a zip of ready-to-install files plus metadata, so installing it runs no code; an <b>sdist</b> is the source and may need a build step. Provenance attaches a signed statement (via Sigstore) linking the package to the exact repository, commit and CI workflow that built it.</p>` },
    { heading: 'Worked example', html: `<pre><code>{
  "name": "@bakery-dev/pricing",
  "version": "1.0.0",
  "type": "module",
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./package.json": "./package.json"
  },
  "types": "./dist/index.d.ts",
  "files": ["dist"],
  "sideEffects": false,
  "peerDependencies": { "react": "&gt;=18" },
  "peerDependenciesMeta": { "react": { "optional": true } },
  "scripts": { "build": "tsc -p tsconfig.build.json", "prepublishOnly": "npm run build &amp;&amp; npm test" },
  "license": "MIT",
  "repository": { "type": "git", "url": "git+https://github.com/bakery-dev/pricing.git" }
}

$ npm pack --dry-run          # check the file list
$ npx publint &amp;&amp; npx @arethetypeswrong/cli --pack
$ npm publish --access public --provenance   # from CI with trusted publishing

# pyproject.toml
[project]
name = "bakery-pricing"
version = "1.0.0"
requires-python = "&gt;=3.10"
dependencies = []
[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

$ uv build                                   # dist/bakery_pricing-1.0.0-py3-none-any.whl + .tar.gz
$ uv publish --publish-url https://test.pypi.org/legacy/</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>npm: <code>npm login</code>, <code>npm whoami</code>, <code>npm version patch|minor|major</code> (bumps, commits and tags), <code>npm deprecate</code>, <code>npm dist-tag</code> for <code>next</code> or <code>beta</code> releases.</li><li>JSR (jsr.io) publishes TypeScript directly and generates docs; used by Deno and others.</li><li>Changesets and release-please automate versions and changelogs from a monorepo (previous chapter).</li><li>PyPI and npm both support trusted publishing from GitHub Actions with OpenID Connect, so no long-lived tokens are stored.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>No <code>files</code> field, so tests, fixtures, <code>.env</code> and source maps with secrets go public.</li><li>Publishing without building, so <code>dist/</code> is missing or stale.</li><li>An <code>exports</code> map that points to files that do not exist, or omits <code>types</code>.</li><li>Putting React in <code>dependencies</code> instead of <code>peerDependencies</code>, causing two copies of React.</li><li>Trying to re-publish the same version after a fix; versions cannot be overwritten.</li><li>Uploading straight to PyPI without trying TestPyPI first.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Allow-list files, run <code>npm pack --dry-run</code>, and lint the package with publint and arethetypeswrong.</li><li>Publish from CI with trusted publishing, provenance and 2FA on your account.</li><li>Use semver honestly and keep a changelog.</li><li>Ship ESM with types; add CommonJS only if your users need it.</li><li>Try the package in a fresh project (<code>npm pack</code> then install the tarball) before publishing.</li></ul>` }
  ],
  recap: [
    'name, version, exports, types, files and peerDependencies matter most.',
    'Build, then check the tarball with npm pack --dry-run, publint and attw.',
    'Publish with 2FA or trusted publishing and provenance; versions are immutable.',
    'Python: pyproject.toml, build a wheel, TestPyPI first, then PyPI.'
  ],
  exercises: [
    {
      id: 'pub-check', title: 'Lint a package.json before publishing',
      instructions: '<p>Write <code>checkPackage(pkg, tarballFiles)</code> returning a list of problems, in this order:</p><ol><li><code>\'private package cannot be published\'</code> if <code>pkg.private</code> is true;</li><li><code>\'invalid name\'</code> unless the name matches <code>^(@[a-z0-9-~][a-z0-9-._~]*\\/)?[a-z0-9-~][a-z0-9-._~]*$</code> and is at most 214 characters;</li><li><code>\'invalid version\'</code> unless the version matches <code>MAJOR.MINOR.PATCH</code> with an optional <code>-prerelease</code> (letters, digits, dots, hyphens);</li><li><code>\'no entry point\'</code> if there is neither <code>exports</code> nor <code>main</code>;</li><li>for each file path that appears as a string value in <code>exports</code> (search nested objects, in order) and is not in <code>tarballFiles</code> (compare without a leading <code>./</code>): <code>\'exports points to missing file: X\'</code> (X without <code>./</code>);</li><li>for each tarball file whose name is <code>.env</code>, starts with <code>.env.</code>, or ends with <code>.pem</code> (in tarball order): <code>\'secret file in tarball: X\'</code>.</li></ol>',
      starter: `function checkPackage(pkg, tarballFiles) {
  return [];
}`,
      solution: `function checkPackage(pkg, tarballFiles) {
  const out = [];
  if (pkg.private) out.push('private package cannot be published');
  const nameRe = /^(@[a-z0-9-~][a-z0-9-._~]*\\/)?[a-z0-9-~][a-z0-9-._~]*$/;
  if (typeof pkg.name !== 'string' || !nameRe.test(pkg.name) || pkg.name.length > 214) out.push('invalid name');
  if (!/^\\d+\\.\\d+\\.\\d+(-[0-9A-Za-z.-]+)?$/.test(pkg.version || '')) out.push('invalid version');
  if (!pkg.exports && !pkg.main) out.push('no entry point');
  const strip = p => p.replace(/^\\.\\//, '');
  const paths = [];
  (function walk(v) { if (typeof v === 'string') paths.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); })(pkg.exports);
  for (const p of paths) if (!tarballFiles.includes(strip(p))) out.push('exports points to missing file: ' + strip(p));
  for (const f of tarballFiles) { const base = f.split('/').pop(); if (base === '.env' || base.startsWith('.env.') || base.endsWith('.pem')) out.push('secret file in tarball: ' + f); }
  return out;
}`,
      tests: `
        const ok = { name: '@bakery-dev/pricing', version: '1.0.0', exports: { '.': { types: './dist/index.d.ts', import: './dist/index.js' }, './package.json': './package.json' } };
        const files = ['package.json', 'README.md', 'dist/index.js', 'dist/index.d.ts'];
        test('good package', () => assertEqual(checkPackage(ok, files), []));
        test('bad name and version', () => assertEqual(checkPackage({ name: 'Bakery Pricing', version: '1.0', main: 'index.js' }, ['index.js']), ['invalid name', 'invalid version']));
        test('prerelease is fine', () => assertEqual(checkPackage(Object.assign({}, ok, { version: '2.0.0-beta.1' }), files), []));
        test('missing build output', () => assertEqual(checkPackage(ok, ['package.json', 'dist/index.js']), ['exports points to missing file: dist/index.d.ts']));
        test('secrets and private', () => assertEqual(checkPackage({ name: 'pricing', version: '1.0.0', private: true, main: 'index.js' }, ['index.js', '.env', 'certs/dev.pem', '.env.local']), ['private package cannot be published', 'secret file in tarball: .env', 'secret file in tarball: certs/dev.pem', 'secret file in tarball: .env.local']));
        test('no entry', () => assertEqual(checkPackage({ name: 'x', version: '0.1.0' }, []), ['no entry point']));
      `,
      hint: 'Walk the exports value recursively to collect string paths.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'pub-tarball', title: 'In or out of the package?',
      instructions: '<p>Which files should end up in the published npm tarball of <code>@bakery-dev/pricing</code>?</p>',
      buckets: ['Published', 'Not published'],
      items: [
        { text: 'dist/index.js and dist/index.d.ts', bucket: 'Published', why: 'The built code and its types are the package.' },
        { text: 'package.json, README.md and LICENSE', bucket: 'Published', why: 'npm always includes these.' },
        { text: 'src/*.test.ts and test fixtures', bucket: 'Not published', why: 'Tests stay in the repository.' },
        { text: '.env with the staging API key', bucket: 'Not published', why: 'Never. Rotate it if it ever was.' },
        { text: 'tsconfig.json and the CI workflow', bucket: 'Not published', why: 'Build configuration, not runtime code.' },
        { text: 'CHANGELOG.md', bucket: 'Published', why: 'Helpful to users, small, harmless.' }
      ],
      hint: 'What does a user need at runtime and to understand the package?'
    }
  ],
  quiz: [
    { q: 'What does the "files" field in package.json do?', options: ['Allow-lists what goes into the published tarball', 'Lists files to lint', 'Deletes files'], answer: 0, explain: 'Check with npm pack --dry-run.' },
    { q: 'Why should React be a peerDependency of a component library?', options: ['So the app\'s single copy of React is used', 'To make installs slower', 'Because npm forbids dependencies on React'], answer: 0, explain: 'Two Reacts break hooks.' },
    { q: 'You published 1.0.0 with a bug. What now?', options: ['Publish 1.0.1 with the fix (and deprecate 1.0.0 if needed)', 'Overwrite 1.0.0', 'Delete the registry'], answer: 0, explain: 'Versions are immutable.' },
    { q: 'What does --provenance add?', options: ['A signed link between the package and the repo, commit and CI build', 'Faster downloads', 'A licence'], answer: 0, explain: 'Built on Sigstore.' },
    { q: 'Where should you try a first Python upload?', options: ['TestPyPI', 'Directly on PyPI', 'npm'], answer: 0, explain: 'A separate sandbox index.' }
  ],
  project: {
    id: 'pub-project', title: 'Ship @bakery-dev/pricing 1.0',
    kind: 'decision',
    instructions: '<p>Plan the release of the shared pricing helpers as a public npm package (and a Python port on PyPI): package layout, checks before publishing, how CI publishes, and how versions and breaking changes are communicated.</p>',
    prompts: [{ label: 'Layout and checks.', rows: 4 }, { label: 'CI publishing and versioning.', rows: 4 }],
    checklist: ['Scoped name, ESM + .d.ts, exports map, files: ["dist"].', 'npm pack --dry-run, publint, arethetypeswrong in CI.', 'Trusted publishing from GitHub Actions with provenance; 2FA on.', 'Changesets for versions and changelog; semver honestly.', 'Python: pyproject + uv build, TestPyPI, then PyPI via trusted publishing.'],
    model: '<p>Layout: <code>src/</code> in TypeScript built by tsup into <code>dist/index.js</code> and <code>dist/index.d.ts</code>; <code>exports</code> with <code>types</code> and <code>import</code> conditions; <code>files: ["dist"]</code>; no runtime dependencies. CI on every PR runs tests, <code>npm pack --dry-run</code> (failing if anything outside <code>dist</code>, README, LICENSE or CHANGELOG appears), publint and arethetypeswrong. Releases: Changesets collects change notes in PRs; merging the "Version packages" PR triggers a GitHub Actions job that publishes with trusted publishing and <code>--provenance</code>. Breaking changes only in majors, each with a migration note; old majors get security patches for six months. The Python port uses <code>pyproject.toml</code> with hatchling, <code>uv build</code>, a TestPyPI upload on tags ending in <code>rc</code>, and PyPI trusted publishing on final tags.</p>',
    hint: 'Automate the checks so a bad tarball can never be published.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Before adding a library, the first question is:', options: ['Does the platform or an existing dependency already do this?', 'How many stars does it have?', 'Is the logo nice?'], answer: 0, explain: 'Then health, size, types, licence, security.' },
  { q: 'A codemod is:', options: ['A script that rewrites code by transforming its syntax tree', 'A code review comment', 'A compiler flag'], answer: 0, explain: 'Used for framework migrations.' },
  { q: 'In a mini React, why must hooks be called in the same order every render?', options: ['State is stored in slots matched by call position', 'Hooks are sorted alphabetically', 'JavaScript requires it'], answer: 0, explain: 'The Rules of Hooks.' },
  { q: 'In Express, an error-handling middleware is recognised by:', options: ['Having four parameters', 'Being registered first', 'Its file name'], answer: 0, explain: '(err, req, res, next).' },
  { q: 'Which command shows exactly what npm publish would upload?', options: ['npm pack --dry-run', 'npm ls', 'npm audit'], answer: 0, explain: 'Check for secrets and missing builds.' }
);
