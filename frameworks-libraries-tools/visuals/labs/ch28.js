// Chapter 28 · labs: an upgrade simulator in 3D, publishing to npm and TestPyPI in a terminal, and two pictures
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'evallibs', file: 'ch26-library-health.jpg', title: 'A library health check',
    alt: 'A warm infographic titled "LIBRARY HEALTH CHECK". A clipboard with a stethoscope and a parcel labelled "new dependency?" sits in the middle, surrounded by six check tiles: "Releases: recent?", "Maintainers: more than one?", "Size + deps: kB, tree", "Types + docs", "Licence: MIT? GPL?" and "Security: scripts, advisories", each with a green tick or an amber question mark. On the left, a pie chart labelled "weight your criteria" and a red strip "Stars are not health". The banner reads "Check the platform first, then the package".',
    caption: 'Stars measure attention, not health. Check releases, maintainers, size, dependencies, types, licence and security before a package joins your app.' });

  FWPICS.push({ lesson: 'minireact', file: 'ch26-mini-react.jpg', title: 'React in four moves',
    alt: 'A warm infographic titled "REACT IN FOUR MOVES". Four numbered panels joined by arrows: 1 "JSX" with <Item name="Croissant" />, "compiles to" 2 "createElement()" with createElement(Item, { name }), "returns" 3 "Plain object" with type, props and children boxes, "render" 4 "DOM" with a browser window showing an "Add Croissant" button. Below, a strip "useState: slots by call order" shows slot 0: item, slot 1: note, slot 2: qty with a cursor arrow, and a red note "hook inside an if = slots shift". The banner reads "No magic: objects, functions and call order".',
    caption: 'JSX becomes function calls, the calls return plain objects, a renderer turns objects into DOM, and hooks find their state by the order they are called.' });

  /* --------------------------------------------------------------- 3D: upgrade simulator */
  FW3D.labs.push({
    id: 'upgrade-sim-3d', lesson: 'upgrades', kicker: '3D lab · upgrade simulator', title: 'Bump a major, fix what breaks',
    brief: 'Upgrade the bakery app from React Router 6 to 7. First a safe minor update, then the major without reading the guide, then the proper way: codemod, one manual fix, tests and a preview.',
    stats: ['Upgrade', 'Now at', 'App'],
    stations: [
      { id: 'pkg', name: 'package.json', sub: 'react-router-dom 6.28', color: C.mustard, model: 'book', x: -13, z: 0 },
      { id: 'bot', name: 'Renovate', sub: 'opens the PR', color: C.lake, model: 'robot', x: -13, z: -7 },
      { id: 'codemod', name: 'codemod', sub: 'rewrites imports', color: C.plum, model: 'press', x: -5, z: 6 },
      { id: 'routes', name: 'routes.tsx', sub: 'createBrowserRouter', color: C.teal, model: 'monitor', x: -2, z: -5 },
      { id: 'links', name: '42 components', sub: 'Link, useParams', color: C.teal, model: 'stack', x: 4, z: 1 },
      { id: 'loader', name: 'menu loader', sub: 'return json(data)', color: C.persimmon, model: 'gears', x: 3, z: -8 },
      { id: 'ci', name: 'CI', sub: 'tests + build', color: C.moss, model: 'gate', x: 10, z: -2 },
      { id: 'preview', name: 'PREVIEW', sub: 'deploy per PR', color: C.lake, model: 'phone', x: 13, z: 5 }
    ],
    tracks: [['bot', 'pkg'], ['pkg', 'codemod'], ['pkg', 'routes'], ['codemod', 'links'], ['routes', 'links'], ['routes', 'loader'], ['links', 'ci'], ['loader', 'ci'], ['ci', 'preview']],
    code: [
      { f: 'package.json · src/' },
      { id: 'l1', t: '"react-router-dom": "6.28.0"  →  "6.30.1"   (minor)' },
      { id: 'l2', t: '"react-router-dom": "6.30.1"  →  "react-router": "7.1.1"   (major)' },
      { id: 'l3', t: 'import { Link, useParams } from "react-router-dom";' },
      { id: 'l4', t: '$ npx codemod react-router/7/migration' },
      { id: 'l5', t: 'import { Link, useParams } from "react-router";' },
      { id: 'l6', t: 'return json(menu);        // removed in v7' },
      { id: 'l7', t: 'return menu;              // loaders return plain data' }
    ],
    scenarios: [
      { key: 'minor', label: 'Minor update', tone: 'ok', item: '6.30.1', steps: [
        { at: 'bot', pk: 'req', tag: 'PR #212', result: 'opened', title: 'Renovate opens a PR', text: 'A minor update inside the 6.x line: new features, no breaking changes. The changelog mentions new deprecation warnings for v7.', lines: ['l1'] },
        { at: 'pkg', pk: 'req', tag: '6.30.1', result: 'bumped', title: 'Manifest and lockfile updated', text: 'Renovate changes package.json and the lockfile together.' },
        { at: 'ci', pk: 'res', tag: 'tests ✓', result: 'green', title: 'CI passes', text: 'All 318 tests pass. The console shows future-flag warnings: early alarms for v7.' },
        { at: 'preview', pk: 'res', tag: 'merged', result: 'up to date', title: 'Automerged', text: 'Green minor updates merge automatically on Monday morning.' }
      ] },
      { key: 'blind', label: 'Major, no guide', tone: 'bad', item: '7.1.1', bad: ['l3', 'l6'], steps: [
        { at: 'pkg', pk: 'req', tag: 'npm i react-router@7', result: '…', title: 'Install v7 and hope', text: 'v7 merges react-router-dom into react-router. The old package is gone from package.json.', lines: ['l2'] },
        { at: 'links', pk: 'stuck', tag: '42 import errors', result: 'build broken', title: 'Imports break everywhere', text: 'Every file that imports from "react-router-dom" fails to resolve. Then the loader calls json(), which v7 removed.', lines: ['l3', 'l6'],
          pop: { kind: 'red', t: 'Flow broken: a major upgrade without the migration guide', p: 'Majors list their breaking changes. Read the guide, enable the future flags on 6.x first, run the official codemod, and fix what remains by hand, one major per branch.', fix: 'proper', fixStep: 0 } }
      ] },
      { key: 'proper', label: 'Codemod and fix', tone: 'ok', item: '7.1.1', steps: [
        { at: 'pkg', pk: 'req', tag: 'branch upgrade/rr7', result: 'v7', title: 'A branch for one major', text: 'Future flags were already on in 6.30, so behaviour matches v7. Now install v7.', lines: ['l2'] },
        { at: 'codemod', pk: 'req', tag: 'codemod', result: '42 files', title: 'Run the codemod', text: 'It parses each file into a syntax tree and rewrites the import sources: 42 files changed in 3 seconds.', lines: ['l4'] },
        { at: 'links', pk: 'res', tag: 'imports ✓', result: 'resolved', title: 'Components compile', text: 'Link and useParams now come from "react-router".', lines: ['l5'] },
        { at: 'loader', pk: 'res', tag: 'manual fix', result: 'fixed', title: 'One thing by hand', text: 'The guide says loaders return plain data; the codemod left a TODO. Replace json(menu) with menu.', lines: ['l7'] },
        { at: 'ci', pk: 'res', tag: 'tests ✓', result: 'green', title: 'Tests and build pass', text: '318 tests green; the bundle is 6 kB smaller.' },
        { at: 'preview', pk: 'res', tag: 'checked', result: 'on v7', title: 'Click through the preview', text: 'A quick manual check of navigation on the preview deploy, then merge. The next major will be just as boring.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: publish */
  FWTERM.labs.push({
    id: 'publish-term', lesson: 'publishpkg', kicker: 'Terminal lab · npm and TestPyPI', title: 'A first publish, mistakes and all',
    brief: 'Publish the bakery pricing helpers. Check the tarball, keep secrets out, deal with a taken name, 2FA and an immutable version, then upload the Python port to TestPyPI.',
    window: 'zsh — ~/code/pricing', prompt: '~/code/pricing $', intro: ['You are logged in to npm as bakery-dev (2FA on).', 'Try: npm pack --dry-run'],
    init: function () { return { packed: false, sawEnv: false, filesFixed: false, built: false, nameTaken: false, scoped: false, otpAsked: false, published: false, republishFail: false, bumped: false, published2: false, pyBuilt: false, pyUp: false }; },
    commands: [
      { re: /^npm pack --dry-run$/, help: 'npm pack --dry-run', run: function (s) {
        s.packed = true;
        if (!s.filesFixed) { s.sawEnv = true; return { out: 'npm notice 📦  ' + (s.scoped ? '@bakery-dev/pricing' : 'bakery-pricing') + '@1.0.0\nnpm notice Tarball Contents\nnpm notice 1.1kB .env\nnpm notice 2.3kB src/index.ts\nnpm notice 4.0kB src/index.test.ts\nnpm notice 0.6kB tsconfig.json\nnpm notice 0.9kB package.json\nnpm notice 1.2kB README.md\nnpm notice total files: 6\n\n(no dist/ folder, and .env is in the tarball!)', err: true }; }
        return 'npm notice 📦  ' + (s.scoped ? '@bakery-dev/pricing' : 'bakery-pricing') + '@' + (s.bumped ? '1.0.1' : '1.0.0') + '\nnpm notice Tarball Contents\nnpm notice 1.1kB LICENSE\nnpm notice 1.2kB README.md\nnpm notice 1.8kB dist/index.js\nnpm notice 0.7kB dist/index.d.ts\nnpm notice 0.9kB package.json\nnpm notice total files: 5';
      } },
      { re: /^fix files$/, help: 'fix files   (package.json: "files": ["dist"], "prepublishOnly": "npm run build && npm test")', run: function (s) { s.filesFixed = true; return 'EDIT package.json\n+  "files": ["dist"],\n+  "scripts": { "build": "tsc -p tsconfig.build.json", "prepublishOnly": "npm run build && npm test" }'; } },
      { re: /^npm run build$/, help: 'npm run build', run: function (s) { s.built = true; return '> tsc -p tsconfig.build.json\n\n(dist/index.js and dist/index.d.ts written)'; } },
      { re: /^npm publish(?: --access public)?(?: --otp=(\d{6}))?$/, help: 'npm publish --access public --otp=123456', run: function (s, m) {
        if (!s.filesFixed) return { out: 'Stop: run npm pack --dry-run and fix what goes into the tarball first.', err: true };
        if (!s.scoped) { s.nameTaken = true; return { out: '> prepublishOnly\n✔ 24 tests passed\nnpm error code E403\nnpm error 403 403 Forbidden - PUT https://registry.npmjs.org/bakery-pricing - You do not have permission to publish "bakery-pricing". Are you logged in as the correct user?\n\n(the name is already taken by someone else)', err: true }; }
        if (!/--access public/.test(m[0])) return { out: 'npm error code E402\nnpm error 402 Payment Required - PUT https://registry.npmjs.org/@bakery-dev%2fpricing - You must sign up for private packages\n\n(scoped packages are private by default: add --access public)', err: true };
        if (!m[1]) { s.otpAsked = true; return { out: 'npm error code EOTP\nnpm error This operation requires a one-time password from your authenticator.\nnpm error You can provide a one-time password by passing --otp=<code> to the command you ran.', err: true }; }
        if (s.published && !s.bumped) { s.republishFail = true; return { out: 'npm error code E403\nnpm error 403 Forbidden - You cannot publish over the previously published versions: 1.0.0.', err: true }; }
        if (s.bumped) { s.published2 = true; return '> prepublishOnly\n✔ 25 tests passed\nnpm notice Publishing to https://registry.npmjs.org/ with tag latest and public access\n+ @bakery-dev/pricing@1.0.1'; }
        s.published = true; return '> prepublishOnly\n> npm run build && npm test\n✔ 24 tests passed\nnpm notice Publishing to https://registry.npmjs.org/ with tag latest and public access\n+ @bakery-dev/pricing@1.0.0';
      } },
      { re: /^npm pkg set name=@bakery-dev\/pricing$/, help: 'npm pkg set name=@bakery-dev/pricing', run: function (s) { s.scoped = true; return '(package.json name is now "@bakery-dev/pricing")'; } },
      { re: /^fix rounding$/, help: 'fix rounding   (a bug found after 1.0.0: 0.1 + 0.2 pence)', run: function (s) { return 'EDIT src/index.ts\n-  return total;\n+  return Math.round(total);'; } },
      { re: /^npm version patch$/, help: 'npm version patch', run: function (s) { s.bumped = true; return 'v1.0.1\n(package.json bumped, committed and tagged v1.0.1)'; } },
      { re: /^uv build$/, help: 'uv build   (in python/)', run: function (s) { s.pyBuilt = true; return 'Building source distribution...\nBuilding wheel from source distribution...\nSuccessfully built dist/bakery_pricing-1.0.0.tar.gz\nSuccessfully built dist/bakery_pricing-1.0.0-py3-none-any.whl'; } },
      { re: /^uv publish --publish-url https:\/\/test\.pypi\.org\/legacy\/$/, help: 'uv publish --publish-url https://test.pypi.org/legacy/', run: function (s) { if (!s.pyBuilt) return { out: 'error: No files found to publish in dist/. Run uv build first.', err: true }; s.pyUp = true; return 'Publishing 2 files https://test.pypi.org/legacy/\nUploading bakery_pricing-1.0.0-py3-none-any.whl (4.1KiB)\nUploading bakery_pricing-1.0.0.tar.gz (3.8KiB)\n\nView at: https://test.pypi.org/project/bakery-pricing/1.0.0/'; } }
    ],
    missions: [
      { text: 'Check the tarball and keep .env out of it', done: function (s) { return s.sawEnv && s.filesFixed; } },
      { text: 'Publish 1.0.0 under a scoped name, with 2FA', done: function (s) { return s.nameTaken && s.published; } },
      { text: 'Ship a bug fix as 1.0.1', done: function (s) { return s.published2; } },
      { text: 'Upload the Python port to TestPyPI', done: function (s) { return s.pyUp; } }
    ],
    solution: ['npm pack --dry-run', 'fix files', 'npm run build', 'npm pack --dry-run', 'npm publish --access public', 'npm pkg set name=@bakery-dev/pricing', 'npm publish --access public', 'npm publish --access public --otp=123456', 'fix rounding', 'npm publish --access public --otp=654321', 'npm version patch', 'npm publish --access public --otp=654321', 'uv build', 'uv publish --publish-url https://test.pypi.org/legacy/'],
    panel: function (s) {
      function sp(cls, t) { return '<span class="' + cls + '">' + t + '</span>'; }
      return '<h5>Tarball</h5><div class="files">' + (s.filesFixed ? sp('stg', 'files: ["dist"]') : s.sawEnv ? sp('bad', '.env and src/ included') : sp('', 'not checked')) + '</div>' +
        '<h5>npm</h5><div class="files">' + sp(s.scoped ? 'stg' : s.nameTaken ? 'bad' : '', s.scoped ? '@bakery-dev/pricing' : 'bakery-pricing' + (s.nameTaken ? ' (taken)' : '')) + (s.published ? sp('stg', '1.0.0') : '') + (s.republishFail && !s.published2 ? sp('bad', '1.0.0 is immutable') : '') + (s.published2 ? sp('stg', '1.0.1 latest') : '') + '</div>' +
        '<h5>TestPyPI</h5><div class="files">' + (s.pyUp ? sp('stg', 'bakery-pricing 1.0.0') : s.pyBuilt ? sp('', 'wheel + sdist built') : sp('', 'nothing yet')) + '</div>';
    }
  });
})();
