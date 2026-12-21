// Chapter 6 · labs: quality gates from commit to merge, in 3D
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'linters', file: 'ch06-quality.jpg', title: 'Three inspectors on one workbench',
    alt: 'A warm wooden workshop bench with a block of code on it. Three friendly robot inspectors work on it. One labelled LINTER holds a magnifying glass over a highlighted red line. One labelled FORMATTER uses a ruler and a small plane to straighten the lines neatly. One labelled TYPE CHECKER compares a square peg labelled number with a round hole labelled string. A small sign on the wall says QUALITY.',
    caption: 'Three tools, three jobs: the linter looks for likely bugs, the formatter fixes layout, and the type checker checks that values fit where they are used. None of them runs your code.' });

  FW3D.labs.push({
    id: 'quality-gates', lesson: 'hooks', kicker: '3D lab · quality gates', title: 'From commit to merge',
    brief: 'A commit passes through a pre-commit hook on the laptop, then CI on GitHub, then the protected main branch. See what each gate catches, and what happens when a developer skips the hook with --no-verify.',
    stats: ['Commit', 'Now at', 'Result'],
    board: { x: -7.5, z: 0, w: 8.5, d: 5, label: 'LAPTOP' },
    stations: [
      { id: 'dev', name: 'DEVELOPER', sub: 'git commit', color: C.persimmon, model: 'laptop', x: -10, z: 0 },
      { id: 'hook', name: 'PRE-COMMIT', sub: 'lint-staged · gitleaks', color: C.mustard, model: 'gate', x: -5, z: 0 },
      { id: 'push', name: 'PUSH', sub: 'to origin', color: C.lake, model: 'cloud', x: 0, z: 0 },
      { id: 'ci', name: 'CI', sub: 'lint · types · tests · build', color: C.moss, model: 'server', x: 5, z: 0 },
      { id: 'main', name: 'MAIN', sub: 'protected branch', color: C.teal, model: 'lock', x: 10, z: 0 },
      { id: 'stop', name: 'BLOCKED', sub: 'fix and try again', color: C.red, model: 'sign', x: 0, z: 5 }
    ],
    tracks: [['dev', 'hook'], ['hook', 'push'], ['push', 'ci'], ['ci', 'main'], ['hook', 'stop'], ['ci', 'stop']],
    code: [
      { f: '.husky/pre-commit' }, { id: 'h1', t: 'npx lint-staged      <c># eslint --fix, prettier --write on staged files</c>\nnpx gitleaks protect --staged' },
      { f: 'staged: src/pay.ts' }, { id: 's1', t: "const STRIPE_KEY = 'sk_live_51Hx…';   <c>// a real key!</c>" }, { id: 's2', t: 'const STRIPE_KEY = process.env.STRIPE_KEY;' },
      { id: 's3', t: 'export const fee = (amount: number) => amount * 0.029 + 0.3;' },
      { f: 'terminal' }, { id: 't1', t: '$ git commit -m "Add card fees"' }, { id: 't2', t: '$ git commit --no-verify -m "quick fix"   <c># skips hooks</c>' },
      { f: '.github/workflows/ci.yml' }, { id: 'c1', t: 'run: npm ci && npm run lint && npx tsc --noEmit && npm test && npm run build' }
    ],
    scenarios: [
      { key: 'clean', label: 'A clean commit', tone: 'ok', item: 'Add card fees', steps: [
        { at: 'dev', pk: 'req', title: 'Commit', text: 'You commit a fee calculation that reads the key from the environment.', lines: ['t1', 's2', 's3'] },
        { at: 'hook', pk: 'req', tag: '1.8 s', title: 'The pre-commit hook runs', text: 'lint-staged formats and lints only <code>src/pay.ts</code>; gitleaks scans the staged diff for secrets. Fast enough that nobody minds.', lines: ['h1'] },
        { at: 'push', pk: 'req', title: 'Push', text: 'The commit is created and pushed to a branch; a pull request opens.' },
        { at: 'ci', pk: 'res', tag: 'all green', title: 'CI runs everything', text: 'A fresh machine runs lint, type check, all tests and the build. This is the gate nobody can skip.', lines: ['c1'] },
        { at: 'main', pk: 'res', tag: 'merged', result: 'merged after review', title: 'Protected main accepts it', text: 'Branch protection requires the CI check and one approval. Both are there: merge.' }
      ] },
      { key: 'secret', label: 'A key in the code', tone: 'warn', item: 'Add card fees', bad: ['s1'], steps: [
        { at: 'dev', pk: 'req', title: 'A key slips in', text: 'While testing, you pasted a live Stripe key into the file and forgot about it.', lines: ['s1', 't1'] },
        { at: 'hook', pk: 'warn', tag: 'gitleaks: 1 leak', title: 'The hook catches it', text: 'gitleaks matches the <code>sk_live_</code> pattern in the staged diff and exits with code 1.', lines: ['h1', 's1'] },
        { at: 'stop', pk: 'warn', title: 'No commit was created', text: 'The key never entered Git history, so nothing needs rotating. Move it to an environment variable and commit again.',
          pop: { kind: 'warn', t: 'Stopped at the gate: secret detected', p: 'Good outcome: caught in seconds on your laptop. Replace the literal with process.env.STRIPE_KEY and commit again.', fix: 'clean', fixStep: 0 } }
      ] },
      { key: 'skip', label: 'Skip the hook', tone: 'bad', item: 'quick fix', bad: ['t2', 's1'], steps: [
        { at: 'dev', pk: 'req', title: 'In a hurry', text: 'Someone commits with <code>--no-verify</code> to skip "slow" hooks. The key is still in the file.', lines: ['t2', 's1'] },
        { at: 'hook', pk: 'none', title: 'The hook never runs', text: 'Hooks are local and optional. Skipping them is one flag away.' },
        { at: 'push', pk: 'warn', title: 'The secret is pushed', text: 'The live key is now in the remote history. Anyone with read access, and any leak of the repo, has it.' },
        { at: 'ci', pk: 'stuck', title: 'CI scans the diff', text: 'CI runs gitleaks on the pull request and fails the required check. Merge is blocked, but the key has already left the laptop.', lines: ['c1'],
          pop: { kind: 'red', t: 'Flow broken: live secret pushed to GitHub', p: 'Rotate the Stripe key now: once pushed, assume it is compromised. Then remove it from the code. Keep hooks fast so nobody wants to skip them, and turn on GitHub push protection to block known key formats at push time.', fix: 'clean', fixStep: 0 } }
      ] }
    ]
  });
})();
