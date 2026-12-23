// Chapter 29 · labs: Git and dependency interview scenarios in a terminal, one production bug traced across
// five chapters as a workflow, and a rendering-strategies picture
(function () {
  FWPICS.push({ lesson: 'fwinterview', file: 'ch28-rendering.jpg', title: 'Rendering strategies at a glance',
    alt: 'A warm infographic titled "RENDERING STRATEGIES AT A GLANCE". Four cards in a row: SSG (green, a stack of pages, "Built once at deploy", About page), ISR (mustard, pages with a clock, "Rebuilt every few minutes", Product page), SSR (terracotta, a server rack, "Rendered per request", Personal page + SEO) and CSR (teal, a browser window, "Rendered in the browser", Account settings). An arrow below runs from "Same for everyone" to "Personal and live". The bottom banner asks: "how personal? how fresh? does search matter?"',
    caption: 'The rendering question in one picture: how personal and how fresh a page is, and whether search engines must see it, decide between static, incremental, server and client rendering.' });

  /* --------------------------------------------------------------- terminal: Git and dependency scenarios */
  FWTERM.labs.push({
    id: 'interview-term', lesson: 'fwinterview', kicker: 'Terminal lab · interview scenarios', title: 'Four "what would you type?" questions',
    brief: 'The interviewer hands you a laptop. Fix a commit message, find the commit that broke pricing, undo it safely on a shared main, and get production to start again.',
    window: 'zsh — ~/code/bakery', prompt: '~/code/bakery (main) $', intro: ['main is shared with three teammates and protected on GitHub.', 'Try: git log --oneline'],
    init: function () { return { amended: false, bisecting: false, badSet: false, goodSet: false, found: false, reset: false, forceTried: false, reverted: false, pushed: false, prodFail: false, lsDone: false, moved: false, prodOk: false }; },
    commands: [
      { re: /^git log --oneline$/, help: 'git log --oneline', run: function (s) {
        return (s.reverted ? '5e07b1d (HEAD -> main) Revert "Use locale-aware price rounding"\n' : '') +
          (s.amended ? '91aa3c2 (HEAD -> main) Add pickup time to order form' : 'f3b0e19 (HEAD -> main) Add pikcup tiem to order form') + '   (local, not pushed)\n' +
          '8d24c55 (origin/main) Show allergens on product cards\nc7d21f0 Use locale-aware price rounding\n2a9e6b4 Upgrade date-fns to 4.1\n6f1d830 Add opening hours banner\n41be2aa (tag: v1.4.0) Release 1.4.0';
      } },
      { re: /^git status$/, help: 'git status', run: function (s) { return 'On branch main\nYour branch is ahead of \'origin/main\' by ' + (s.reverted ? 2 : 1) + ' commit' + (s.reverted ? 's' : '') + '.\n  (use "git push" to publish your local commits)\n\nnothing to commit, working tree clean'; } },
      { re: /^git commit --amend -m "(.+)"$/, help: 'git commit --amend -m "Add pickup time to order form"', run: function (s, m) {
        if (!/pickup time/i.test(m[1])) return { out: 'The message still has a typo: try "Add pickup time to order form".', err: true };
        s.amended = true; return '[main 91aa3c2] ' + m[1] + '\n Date: Tue Dec 22 10:14 2026\n 2 files changed, 31 insertions(+)\n\n(Safe: this commit was never pushed, so nobody else has the old one.)';
      } },
      { re: /^git bisect start$/, help: 'git bisect start', run: function (s) { s.bisecting = true; s.badSet = s.goodSet = s.found = false; return 'status: waiting for both good and bad commits'; } },
      { re: /^git bisect bad$/, help: 'git bisect bad', run: function (s) { if (!s.bisecting) return { out: 'You need to start by "git bisect start".', err: true }; s.badSet = true; return s.goodSet ? 'Bisecting: 2 revisions left to test after this (roughly 1 step)' : 'status: waiting for good commit(s), bad commit known'; } },
      { re: /^git bisect good v1\.4\.0$/, help: 'git bisect good v1.4.0', run: function (s) { if (!s.bisecting) return { out: 'You need to start by "git bisect start".', err: true }; s.goodSet = true; return s.badSet ? 'Bisecting: 2 revisions left to test after this (roughly 1 step)\n[2a9e6b4] Upgrade date-fns to 4.1' : 'status: waiting for bad commit, 1 good commit known'; } },
      { re: /^git bisect run npm test$/, help: 'git bisect run npm test', run: function (s) {
        if (!s.bisecting || !s.badSet || !s.goodSet) return { out: 'git bisect run needs a started bisect with one bad and one good commit (git bisect bad, git bisect good v1.4.0).', err: true };
        s.found = true;
        return 'running \'npm test\'\n✓ 64 tests passed\nBisecting: 0 revisions left to test after this (roughly 1 step)\n[c7d21f0] Use locale-aware price rounding\nrunning \'npm test\'\n✗ prices › rounds 0.1 + 0.2 to 0.30   expected "0.30", received "0.3"\nc7d21f0 is the first bad commit\ncommit c7d21f0\n    Use locale-aware price rounding\n src/prices.ts | 6 +++---\nbisect found first bad commit';
      } },
      { re: /^git bisect reset$/, help: 'git bisect reset', run: function (s) { if (!s.bisecting) return 'We are not bisecting.'; s.bisecting = false; s.reset = true; return 'Previous HEAD position was c7d21f0 Use locale-aware price rounding\nSwitched to branch \'main\''; } },
      { re: /^git reset --hard (?:HEAD~\d|c7d21f0|2a9e6b4)$/, help: 'git reset --hard <commit>', run: function (s) { return { out: 'Stopped: that would rewrite main, which three teammates have already pulled, and throw away later good commits. On a shared branch, add a new commit that undoes the change instead.', err: true }; } },
      { re: /^git revert c7d21f0$/, help: 'git revert c7d21f0', run: function (s) {
        if (!s.found) return { out: 'Which commit? Find the first bad commit before reverting anything.', err: true };
        if (s.bisecting) return { out: 'You are still in the middle of a bisect. Run git bisect reset first.', err: true };
        s.reverted = true; return '[main 5e07b1d] Revert "Use locale-aware price rounding"\n 1 file changed, 3 insertions(+), 3 deletions(-)';
      } },
      { re: /^git push --force$/, help: 'git push --force', run: function (s) { s.forceTried = true; return { out: 'remote: error: GH006: Protected branch update failed for refs/heads/main.\nremote: error: Cannot force-push to this branch\n ! [remote rejected] main -> main (protected branch hook declined)', err: true }; } },
      { re: /^git push$/, help: 'git push', run: function (s) {
        if (s.bisecting) return { out: 'You are in the middle of a bisect (detached HEAD). Run git bisect reset first.', err: true };
        s.pushed = true; return 'To github.com:bakery/bakery.git\n   8d24c55..' + (s.reverted ? '5e07b1d' : s.amended ? '91aa3c2' : 'f3b0e19') + '  main -> main';
      } },
      { re: /^npm run start:prod$/, help: 'npm run start:prod   (npm ci --omit=dev && node dist/server.js)', run: function (s) {
        if (!s.moved) { s.prodFail = true; return { out: '> npm ci --omit=dev && node dist/server.js\nadded 84 packages in 2s\nnode:internal/modules/cjs/loader:1228\n  throw err;\nError: Cannot find module \'zod\'\nRequire stack:\n- /app/dist/orders/schema.js\n- /app/dist/server.js', err: true }; }
        s.prodOk = true; return '> npm ci --omit=dev && node dist/server.js\nadded 85 packages in 2s\nOrders API listening on :8080';
      } },
      { re: /^npm ls zod$/, help: 'npm ls zod', run: function (s) { s.lsDone = true; return 'bakery@1.5.0 ~/code/bakery\n└── zod@3.24.1' + (s.moved ? '' : ' (dev)') ; } },
      { re: /^npm install zod$/, help: 'npm install zod', run: function (s) { s.moved = true; return 'changed 1 package, and audited 412 packages in 1s\n\n(package.json: zod moved from devDependencies to dependencies)'; } },
      { re: /^rm -rf node_modules package-lock\.json$/, help: 'rm -rf node_modules package-lock.json', run: function () { return { out: 'Stopped: deleting the lockfile throws away the exact versions the team tested. The error names one missing module; look at that module first.', err: true }; } }
    ],
    missions: [
      { text: 'Fix the typo in your unpushed commit message', done: function (s) { return s.amended; } },
      { text: 'Find the first bad commit since v1.4.0 with git bisect', done: function (s) { return s.found && s.reset; } },
      { text: 'Undo it on the shared main and push', done: function (s) { return s.reverted && s.pushed; } },
      { text: 'Make the production start work again', done: function (s) { return s.prodFail && s.prodOk; } }
    ],
    solution: ['git log --oneline', 'git commit --amend -m "Add pickup time to order form"', 'git bisect start', 'git bisect bad', 'git bisect good v1.4.0', 'git bisect run npm test', 'git bisect reset', 'git revert c7d21f0', 'git push', 'npm run start:prod', 'npm ls zod', 'npm install zod', 'npm run start:prod'],
    panel: function (s) {
      function sp(cls, t) { return '<span class="' + cls + '">' + t + '</span>'; }
      return '<h5>Last commit</h5><div class="files">' + (s.amended ? sp('stg', 'Add pickup time…') : sp('bad', 'Add pikcup tiem…')) + '</div>' +
        '<h5>Bisect</h5><div class="files">' + (s.found ? sp('bad', 'c7d21f0 first bad') : s.bisecting ? sp('', 'in progress') : sp('', 'not started')) + (s.found && s.reset ? sp('stg', 'back on main') : '') + '</div>' +
        '<h5>origin/main</h5><div class="files">' + (s.pushed && s.reverted ? sp('stg', 'revert pushed') : s.forceTried ? sp('bad', 'force push refused') : sp('', '8d24c55')) + '</div>' +
        '<h5>Production</h5><div class="files">' + (s.prodOk ? sp('stg', 'listening on :8080') : s.prodFail ? sp('bad', 'zod missing') : sp('', 'not started')) + (s.lsDone && !s.moved ? sp('bad', 'zod is a devDependency') : '') + '</div>';
    }
  });

  /* --------------------------------------------------------------- workflow: one bug across five chapters */
  FWFLOW.labs.push({
    id: 'one-bug-flow', lesson: 'fwfinalreview', kicker: 'Workflow · the whole course', title: 'One production bug, five chapters',
    brief: 'Prices show too many decimals, only in production, after Friday\'s deploy. Follow the investigation from Git to packages, build, tests and the upgrade plan.',
    w: 940, h: 340,
    nodes: [
      { id: 'report', x: 20, y: 135, w: 150, h: 64, label: 'Bug report', sub: '£2.3000000004', color: '#c8372d' },
      { id: 'git', x: 200, y: 40, w: 160, h: 64, label: 'Git history', sub: 'Ch 3 · bisect, diff', color: '#d9622b' },
      { id: 'lock', x: 200, y: 230, w: 160, h: 64, label: 'Lockfile', sub: 'Ch 4 · ^4.2.1 → 4.3.0', color: '#d99a12' },
      { id: 'build', x: 390, y: 135, w: 170, h: 64, label: 'Production build', sub: 'Ch 5 · locale bundle', color: '#3f7fb3' },
      { id: 'test', x: 590, y: 40, w: 160, h: 64, label: 'A failing test', sub: 'Ch 7 · prod locale', color: '#17807a' },
      { id: 'pin', x: 590, y: 230, w: 160, h: 64, label: 'Pin and report', sub: 'Ch 27 · 4.2.1, issue', color: '#7a4a8c' },
      { id: 'fixed', x: 780, y: 135, w: 150, h: 64, label: 'Fixed release', sub: 'Renovate → 4.3.1', color: '#5f8a2e', shape: 'pill' }
    ],
    edges: [{ from: 'report', to: 'git' }, { from: 'git', to: 'lock' }, { from: 'lock', to: 'build' }, { from: 'build', to: 'test' }, { from: 'test', to: 'pin' }, { from: 'pin', to: 'fixed' }],
    steps: [
      { title: 'The report', text: 'Customers see "£2.3000000004" on the order page. It only happens in production, starting with release 2.4.0.', on: ['report'] },
      { title: 'Git first', text: 'git log v2.3.0..v2.4.0 lists twelve commits, and git bisect run npm test finds nothing: every commit passes. So our own code is probably not the cause.', on: ['report', 'git'], go: [['report', 'git']], bad: ['git'] },
      { title: 'The lockfile', text: 'git diff v2.3.0 v2.4.0 -- package-lock.json shows the currency formatting library moved from 4.2.1 to 4.3.0. The range ^4.2.1 allowed it when someone ran npm update.', on: ['git', 'lock'], go: [['git', 'lock']] },
      { title: 'Why only production?', text: 'The production build bundles a different locale file than the dev server, and 4.3.0 changed rounding for that locale only.', on: ['lock', 'build'], go: [['lock', 'build']] },
      { title: 'Prove it with a test', text: 'A new test formats 2.3 with the production locale and expects "£2.30". It fails on 4.3.0 and passes on 4.2.1, which proves the cause.', on: ['build', 'test'], go: [['build', 'test']] },
      { title: 'Pin and report', text: 'Pin 4.2.1 exactly for now, ship 2.4.1, and open an upstream issue with the failing test as a minimal reproduction.', on: ['test', 'pin'], go: [['test', 'pin']] },
      { title: 'Upgrade safely later', text: 'When 4.3.1 fixes the rounding, Renovate opens a pull request, the new test passes in CI, and the pin is lifted. The test stays, so the bug can never come back silently.', on: ['pin', 'fixed'], go: [['pin', 'fixed']] }
    ]
  });
})();
