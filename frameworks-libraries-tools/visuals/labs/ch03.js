// Chapter 3 · Git labs: the three areas in 3D, four terminal labs on a small Git model, and the GitHub flow
(function () {
  var C = FW3D.C, G = FWTERM.git;
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  FWPICS.push({ lesson: 'gitmodel', file: 'ch03-git-areas.jpg', title: 'Workbench, packing table, archive, delivery',
    alt: 'A warm wooden workshop in four zones from left to right. A workbench labelled WORKING TREE with loose papers being edited. A packing table labelled STAGING AREA where a robot places chosen papers into an open box. A wall of sealed numbered boxes labelled LOCAL REPOSITORY, each box connected to the previous one by a string. A small delivery van labelled PUSH carrying a box towards a cloud labelled GITHUB.',
    caption: 'git add puts chosen changes into the box for the next commit. git commit seals the box and links it to the previous one. git push delivers sealed boxes to GitHub. Anything left on the workbench is not in the commit.' });

  /* --------------------------------------------------------------- shared helpers for Git terminal labs */
  function gitPanel(s) {
    var g = s.git, h = '';
    if (!s.repo) {
      h += '<h5>Repository</h5><div class="files"><span class="bad">not a Git repository yet</span></div>';
      h += '<h5>Files on disk</h5><div class="files">' + Object.keys(g.files).sort().map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>';
      return h;
    }
    var st = G.status(g), files = Object.keys(Object.assign({}, g.files, g.index)).sort();
    h += '<h5>Working tree and staging</h5><div class="files">' + (files.map(function (f) {
      var c = /^<<<<<<</.test(g.files[f] || '') ? 'bad' : st.untracked.indexOf(f) > -1 ? 'new' : st.modified.indexOf(f) > -1 ? 'mod' : st.staged.indexOf(f) > -1 ? 'stg' : '';
      var tag = c === 'bad' ? ' · conflict' : c === 'new' ? ' · untracked' : c === 'mod' ? ' · modified' : c === 'stg' ? ' · staged' : '';
      return '<span class="' + c + '">' + esc(f) + tag + '</span>';
    }).join('') || '<span>(no files)</span>') + '</div>';
    if (g.stash && g.stash.length) h += '<h5>Stash</h5><div class="files">' + g.stash.map(function (x, i) { return '<span>stash@{' + i + '}: ' + esc(x.msg) + '</span>'; }).join('') + '</div>';
    h += '<h5>Commit graph</h5>' + (g.order.length ? G.svg(g) : '<div class="files"><span>no commits yet</span></div>');
    return h;
  }
  function headTree(g) { return G.tree(g, G.headCommit(g)); }
  function setFile(g, f, t) { g.files[f] = t; }
  var echoCmd = { re: /^echo (["'])(.*)\1 (>>?) ([\w./-]+)$/, help: 'echo "text" > file  (writes a file)', run: function (s, m) { var g = s.git; setFile(g, m[4], m[3] === '>>' && g.files[m[4]] ? g.files[m[4]] + '\n' + m[2] : m[2]); return ''; } };
  var catCmd = { re: /^cat ([\w./-]+)$/, help: 'cat <file>', run: function (s, m) { var f = s.git.files[m[1]]; return f == null ? { out: 'cat: ' + m[1] + ': No such file or directory', err: true } : f; } };
  var lsCmd = { re: /^ls( -a)?$/, help: 'ls', run: function (s, m) { return (m[1] && s.repo ? '.git  ' : '') + Object.keys(s.git.files).sort().join('  '); } };
  function repoWith(files, msgs) {
    var g = G.make({});
    msgs.forEach(function (c) { Object.keys(c.files).forEach(function (f) { if (c.files[f] === null) { delete g.files[f]; delete g.index[f]; } else { g.files[f] = c.files[f]; g.index[f] = c.files[f]; } }); G.commit(g, c.msg); });
    return g;
  }

  /* --------------------------------------------------------------- 3D: the three areas */
  FW3D.labs.push({
    id: 'git-areas', lesson: 'gitmodel', kicker: '3D lab · where a change lives', title: 'From your editor to your teammate',
    brief: 'You changed cart.js and created a new file, tax.js. Follow the change through the staging area, a commit, a push, CI and a teammate\'s pull. Then see what happens when the new file is never added.',
    stats: ['Change', 'Now at', 'Result'],
    board: { x: -5, z: 0, w: 14.5, d: 5, label: 'YOUR LAPTOP' },
    stations: [
      { id: 'work', name: 'WORKING TREE', sub: 'files on disk', color: C.mustard, model: 'desk', x: -10, z: 0 },
      { id: 'stage', name: 'STAGING AREA', sub: 'next commit (index)', color: C.teal, model: 'crate', x: -5, z: 0 },
      { id: 'repo', name: 'LOCAL REPO', sub: '.git · commits', color: C.plum, model: 'shelf', x: 0, z: 0 },
      { id: 'gh', name: 'GITHUB', sub: 'origin/main', color: C.walnut, model: 'cloud', x: 6, z: 0 },
      { id: 'ci', name: 'CI', sub: 'npm test on a fresh clone', color: C.moss, model: 'server', x: 10.5, z: -4 },
      { id: 'mate', name: 'TEAMMATE', sub: 'git pull', color: C.lake, model: 'laptop', x: 10.5, z: 4 }
    ],
    tracks: [['work', 'stage'], ['stage', 'repo'], ['repo', 'gh'], ['gh', 'ci'], ['gh', 'mate']],
    code: [
      { f: 'terminal' },
      { id: 's1', t: '$ git status          <c># modified: cart.js · untracked: tax.js</c>' },
      { id: 'a1', t: '$ git add cart.js tax.js' },
      { id: 'a0', t: '$ git add cart.js     <c># tax.js forgotten</c>' },
      { id: 'c1', t: '$ git commit -m "Add VAT to the cart total"' },
      { id: 'p1', t: '$ git push' },
      { f: 'cart.js' }, { id: 'k1', t: "const { vat } = require('./tax');\nmodule.exports.total = (items) => vat(sum(items));" }
    ],
    scenarios: [
      { key: 'all', label: 'Add both files', tone: 'ok', item: 'cart.js + tax.js', steps: [
        { at: 'work', pk: 'req', title: 'Edits live on disk', text: 'You saved <code>cart.js</code> and created <code>tax.js</code>. Git sees one modified file and one <b>untracked</b> file. Nothing is recorded yet.', lines: ['s1', 'k1'] },
        { at: 'stage', pk: 'req', tag: '2 files', title: 'git add fills the box', text: '<code>git add</code> copies both files\' current content into the staging area: the next commit, being prepared.', lines: ['a1'] },
        { at: 'repo', pk: 'req', tag: 'commit 4f1c2ab', title: 'git commit seals a snapshot', text: 'The commit stores a snapshot of the whole project with a message and a pointer to the previous commit. It exists only on your laptop.', lines: ['c1'] },
        { at: 'gh', pk: 'req', title: 'git push delivers it', text: 'The commit travels to <code>origin</code>. Only now can anyone else see it.', lines: ['p1'] },
        { at: 'ci', pk: 'res', tag: 'tests ✓', title: 'CI tests a fresh clone', text: 'CI clones the repo on a clean machine. Both files are in the commit, so <code>require(\'./tax\')</code> works.' },
        { at: 'mate', pk: 'res', tag: 'pulled', result: 'green build, teammate up to date', title: 'Your teammate pulls', text: '<code>git pull</code> brings the commit to their laptop. Everyone has the same snapshot.' }
      ] },
      { key: 'forgot', label: 'Forget the new file', tone: 'bad', item: 'cart.js only', bad: ['a0'], steps: [
        { at: 'work', pk: 'req', title: 'Same edits', text: 'Same changes on disk: modified <code>cart.js</code>, new untracked <code>tax.js</code>.', lines: ['s1'] },
        { at: 'stage', pk: 'warn', tag: '1 file', title: 'Only cart.js is staged', text: 'You added <code>cart.js</code> but not <code>tax.js</code>. The new file stays on the workbench.', lines: ['a0'] },
        { at: 'repo', pk: 'warn', title: 'The commit misses a file', text: 'The snapshot has the new <code>cart.js</code>, which requires <code>./tax</code>, but no <code>tax.js</code>. On your laptop everything still runs, because the file is on your disk.', lines: ['c1'] },
        { at: 'gh', pk: 'req', title: 'Pushed', text: 'The incomplete commit reaches GitHub.', lines: ['p1'] },
        { at: 'ci', pk: 'stuck', title: 'CI has only what was committed', text: 'A fresh clone contains no <code>tax.js</code>.', lines: ['k1'],
          pop: { kind: 'red', t: "Flow broken: Error: Cannot find module './tax'", p: 'The new file was never added, so it is not in the commit. Run git status before committing; then git add tax.js and commit (or amend if not pushed).', fix: 'all', fixStep: 0 } }
      ] },
      { key: 'nopush', label: 'Commit but no push', tone: 'warn', item: 'cart.js + tax.js', hide: ['ci'], steps: [
        { at: 'repo', pk: 'req', tag: 'commit 4f1c2ab', title: 'Committed locally', text: 'Both files are committed. You close the laptop for the weekend.', lines: ['a1', 'c1'] },
        { at: 'mate', pk: 'warn', title: 'Your teammate pulls', text: '<code>git pull</code>: "Already up to date". GitHub never received your commit.',
          pop: { kind: 'warn', t: 'Not shared: the commit is only on your laptop', p: 'Commits are local until you push. Push at the end of every work session, even on a branch.', fix: 'all', fixStep: 3 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: everyday Git */
  FWTERM.labs.push({
    id: 'git-daily', lesson: 'gitdaily', kicker: 'Terminal lab · everyday Git', title: 'Your first commits',
    brief: 'A new shop project with two files and no Git yet. Turn it into a repository, make two commits and read the history. The panel shows file states and the commit graph.',
    window: 'zsh — ~/shop', prompt: '~/shop $', intro: ['Tip: git status is always a good next command.'],
    init: function () { var g = G.make({}); g.files = { 'index.html': '<h1>Shop</h1>', 'app.js': "console.log('v1')" }; return { repo: false, git: g, sawLog: false, sawDiff: false }; },
    commands: FWTERM.gitCommands([echoCmd, catCmd, lsCmd,
      { re: /^git log( --oneline)?( --graph)?$/, help: 'git log --oneline', run: function (s) { if (!s.repo) return { out: 'fatal: not a git repository', err: true }; s.sawLog = true; return G.log(s.git) || 'fatal: your current branch does not have any commits yet'; } }
    ]),
    missions: [
      { text: 'Turn the folder into a Git repository', done: function (s) { return s.repo; } },
      { text: 'Commit both files in a first commit', done: function (s) { var t = headTree(s.git); return !!(t['index.html'] && t['app.js']); } },
      { text: 'Change app.js and commit it as a second commit', done: function (s) { return s.git.order.length >= 2 && headTree(s.git)['app.js'] !== "console.log('v1')"; } },
      { text: 'Read the history with git log', done: function (s) { return s.sawLog && s.git.order.length >= 2; } }
    ],
    solution: ['git init', 'git status', 'git add .', 'git commit -m "Create shop skeleton"', 'echo "console.log(\'v2\')" > app.js', 'git status', 'git add app.js', 'git commit -m "Print version 2"', 'git log --oneline'],
    panel: gitPanel
  });

  /* --------------------------------------------------------------- terminal: branches */
  FWTERM.labs.push({
    id: 'git-branches', lesson: 'branches', kicker: 'Terminal lab · branches', title: 'Build a feature on a branch',
    brief: 'main has one commit. Build a coupon feature on its own branch, merge it back and tidy up. Watch the branch labels move in the graph.',
    window: 'zsh — ~/shop', prompt: '~/shop $',
    init: function () { var g = repoWith({}, [{ msg: 'Create shop skeleton', files: { 'app.js': 'createApp()', 'cart.js': 'total()' } }]); return { repo: true, git: g }; },
    commands: FWTERM.gitCommands([echoCmd, catCmd, lsCmd,
      { re: /^git branch -[dD] ([\w/-]+)$/, help: 'git branch -d <branch>', run: function (s, m) { var g = s.git; if (!g.branches[m[1]]) return { out: "error: branch '" + m[1] + "' not found.", err: true }; if (m[1] === g.head) return { out: "error: Cannot delete branch '" + m[1] + "' checked out", err: true }; if (!G.ancestors(g, G.headCommit(g))[g.branches[m[1]]]) return { out: "error: The branch '" + m[1] + "' is not fully merged.", err: true }; var id = g.branches[m[1]]; delete g.branches[m[1]]; return 'Deleted branch ' + m[1] + ' (was ' + id + ').'; } }
    ]),
    missions: [
      { text: 'Create a branch feature/coupon and switch to it', done: function (s) { var g = s.git; return g.branches['feature/coupon'] != null || g.order.some(function (id) { return g.commits[id].branch === 'feature/coupon'; }); } },
      { text: 'Commit a new file coupon.js on that branch', done: function (s) { var g = s.git; return g.order.some(function (id) { return g.commits[id].branch === 'feature/coupon' && g.commits[id].tree['coupon.js']; }); } },
      { text: 'Switch back to main and merge the branch', done: function (s) { var t = G.tree(s.git, s.git.branches.main); return !!t['coupon.js']; } },
      { text: 'Delete the merged branch', done: function (s) { var g = s.git; return !g.branches['feature/coupon'] && !!G.tree(g, g.branches.main)['coupon.js']; } }
    ],
    solution: ['git switch -c feature/coupon', 'echo "applyCoupon()" > coupon.js', 'git add coupon.js', 'git commit -m "Add coupon"', 'git switch main', 'git merge feature/coupon', 'git branch -d feature/coupon', 'git log --oneline'],
    panel: gitPanel
  });

  /* --------------------------------------------------------------- terminal: conflicts */
  FWTERM.labs.push({
    id: 'git-conflict', lesson: 'conflicts', kicker: 'Terminal lab · merge conflicts', title: 'Resolve a real conflict',
    brief: 'On main, price.js was raised to 12. On the sale branch, the same line became 8. Merge sale into main, read the markers, choose the sale price and finish the merge.',
    window: 'zsh — ~/shop', prompt: '~/shop $', intro: ['Useful: git merge sale · git status · cat price.js · echo "price = 8" > price.js · git checkout --theirs price.js'],
    init: function () {
      var g = repoWith({}, [{ msg: 'Add price', files: { 'price.js': 'price = 10', 'app.js': 'start()' } }]);
      g.branches.sale = g.branches.main;
      g.files['price.js'] = g.index['price.js'] = 'price = 12'; G.commit(g, 'Raise price');
      g.head = 'sale'; G.checkout(g, g.branches.sale); g.files['price.js'] = g.index['price.js'] = 'price = 8'; G.commit(g, 'Sale price');
      g.head = 'main'; G.checkout(g, g.branches.main); g.reflog = [];
      return { repo: true, git: g, sawConflict: false };
    },
    commands: FWTERM.gitCommands([echoCmd, catCmd, lsCmd,
      { re: /^git merge ([\w/-]+)$/, help: 'git merge <branch>', run: function (s, m) { var r = G.merge(s.git, m[1]); if (/CONFLICT/.test(r)) s.sawConflict = true; return { out: r, err: /CONFLICT|not something/.test(r) }; } },
      { re: /^git checkout --(ours|theirs) ([\w./-]+)$/, help: 'git checkout --ours|--theirs <file>', run: function (s, m) {
        var g = s.git; if (!g.conflict || g.conflict.files.indexOf(m[2]) === -1) return { out: 'error: path \'' + m[2] + '\' does not have a conflict', err: true };
        g.files[m[2]] = m[1] === 'ours' ? headTree(g)[m[2]] : G.tree(g, g.conflict.theirs)[m[2]]; return 'Updated 1 path from the index'; } }
    ]),
    missions: [
      { text: 'Merge sale into main and meet the conflict', done: function (s) { return s.sawConflict; } },
      { text: 'Make price.js say price = 8, with no markers', done: function (s) { return s.git.files['price.js'] === 'price = 8' || headTree(s.git)['price.js'] === 'price = 8'; } },
      { text: 'Stage it and commit to finish the merge', done: function (s) { var g = s.git, h = G.headCommit(g); return !g.conflict && g.commits[h].parents.length === 2; } }
    ],
    solution: ['git merge sale', 'git status', 'cat price.js', 'echo "price = 8" > price.js', 'git add price.js', 'git commit -m "Merge sale: use the sale price"', 'git log --oneline'],
    panel: gitPanel
  });

  /* --------------------------------------------------------------- terminal: undo */
  FWTERM.labs.push({
    id: 'git-undo', lesson: 'gitundo', kicker: 'Terminal lab · undo safely', title: 'Undo three different mistakes',
    brief: 'Commit c3 "Add debug logs everywhere" is already pushed to GitHub, and you also broke config.js on disk without committing. Fix both the right way, then look at the reflog.',
    window: 'zsh — ~/shop', prompt: '~/shop $', intro: ['c3 is on origin/main: other people already have it.'],
    init: function () {
      var g = repoWith({}, [{ msg: 'Add shop', files: { 'app.js': 'start()', 'config.js': 'port = 3000' } }, { msg: 'Add tax', files: { 'tax.js': 'vat = 0.2' } }, { msg: 'Add debug logs everywhere', files: { 'debug.js': 'log(everything)' } }]);
      g.files['config.js'] = 'port = oops'; return { repo: true, git: g, pushed: g.branches.main, sawReflog: false, forced: false };
    },
    commands: FWTERM.gitCommands([echoCmd, catCmd, lsCmd,
      { re: /^git restore --staged ([\w./-]+)$/, help: 'git restore --staged <file>', run: function (s, m) { var g = s.git, t = headTree(g); if (t[m[1]] == null) delete g.index[m[1]]; else g.index[m[1]] = t[m[1]]; return ''; } },
      { re: /^git restore ([\w./-]+)$/, help: 'git restore <file>', run: function (s, m) { var g = s.git; if (!(m[1] in g.index)) return { out: "error: pathspec '" + m[1] + "' did not match any file(s) known to git", err: true }; g.files[m[1]] = g.index[m[1]]; return ''; } },
      { re: /^git revert (HEAD|c\d+)$/, help: 'git revert <commit>|HEAD', run: function (s, m) {
        var g = s.git, id = m[1] === 'HEAD' ? G.headCommit(g) : m[1], c = g.commits[id]; if (!c) return { out: 'fatal: bad revision ' + m[1], err: true };
        var st = G.status(g); if (st.modified.length || st.staged.length) return { out: 'error: your local changes would be overwritten by revert.\nhint: commit your changes or stash them to proceed.', err: true };
        var p = G.tree(g, c.parents[0]); Object.keys(Object.assign({}, p, c.tree)).forEach(function (f) { if (p[f] !== c.tree[f]) { if (p[f] == null) { delete g.files[f]; delete g.index[f]; } else { g.files[f] = g.index[f] = p[f]; } } });
        var nid = G.commit(g, 'Revert "' + c.msg + '"'); g.reflog[0] = nid + ' revert: Revert "' + c.msg + '"'; return '[main ' + nid + '] Revert "' + c.msg + '"'; } },
      { re: /^git reset (--soft|--mixed|--hard )?\s*HEAD~(\d)$/, help: 'git reset [--soft|--hard] HEAD~1', run: function (s, m) {
        var g = s.git, id = G.headCommit(g); for (var i = 0; i < +m[2]; i++) id = g.commits[id] && g.commits[id].parents[0]; if (!id) return { out: 'fatal: ambiguous argument', err: true };
        var mode = (m[1] || '--mixed').trim(); g.branches[g.head] = id; if (mode !== '--soft') g.index = JSON.parse(JSON.stringify(g.commits[id].tree)); if (mode === '--hard') g.files = JSON.parse(JSON.stringify(g.commits[id].tree));
        g.reflog.unshift(id + ' reset: moving to HEAD~' + m[2]);
        var warn = G.ancestors(g, s.pushed)[id] && s.pushed !== id ? '\nwarning (lab): origin/main still has ' + s.pushed + '. Pushing now needs --force and would break everyone who pulled it. Prefer git revert for pushed commits.' : '';
        return (mode === '--hard' ? 'HEAD is now at ' + id + ' ' + g.commits[id].msg : 'Unstaged changes after reset.') + warn; } },
      { re: /^git reset --hard (c\d+)$/, help: 'git reset --hard <commit>', run: function (s, m) { var g = s.git; if (!g.commits[m[1]]) return { out: 'fatal: bad revision', err: true }; g.branches[g.head] = m[1]; G.checkout(g, m[1]); g.reflog.unshift(m[1] + ' reset: moving to ' + m[1]); return 'HEAD is now at ' + m[1] + ' ' + g.commits[m[1]].msg; } },
      { re: /^git stash$/, help: 'git stash', run: function (s) { var g = s.git, st = G.status(g); if (!st.modified.length && !st.staged.length) return 'No local changes to save'; g.stash.unshift({ msg: 'WIP on ' + g.head, files: JSON.parse(JSON.stringify(g.files)), index: JSON.parse(JSON.stringify(g.index)) }); G.checkout(g, G.headCommit(g)); return 'Saved working directory and index state WIP on ' + g.head; } },
      { re: /^git stash pop$/, help: 'git stash pop', run: function (s) { var g = s.git, x = g.stash.shift(); if (!x) return { out: 'No stash entries found.', err: true }; g.files = x.files; g.index = x.index; return 'Dropped refs/stash@{0}'; } },
      { re: /^git reflog$/, help: 'git reflog', run: function (s) { s.sawReflog = true; return s.git.reflog.map(function (r, i) { var p = r.split(' '); return p[0] + ' HEAD@{' + i + '}: ' + p.slice(1).join(' '); }).join('\n'); } },
      { re: /^git push( origin main)?$/, help: 'git push', run: function (s) { var g = s.git; if (!G.ancestors(g, G.headCommit(g))[s.pushed]) return { out: ' ! [rejected]        main -> main (non-fast-forward)\nhint: Updates were rejected because the tip of your current branch is behind its remote counterpart.', err: true }; s.pushed = G.headCommit(g); return 'To github.com:dara/shop.git\n   ' + s.pushed + '  main -> main'; } }
    ]),
    missions: [
      { text: 'Throw away the broken edit to config.js', done: function (s) { return s.git.files['config.js'] === 'port = 3000'; } },
      { text: 'Undo the pushed commit c3 without rewriting history', done: function (s) { var g = s.git, h = G.headCommit(g); return !headTree(g)['debug.js'] && G.ancestors(g, h).c3 === 1; } },
      { text: 'Push the fix', done: function (s) { return s.pushed !== 'c3' && !G.tree(s.git, s.pushed)['debug.js']; } },
      { text: 'Look at the reflog', done: function (s) { return s.sawReflog; } }
    ],
    solution: ['git status', 'git restore config.js', 'git revert HEAD', 'git push', 'git log --oneline', 'git reflog'],
    panel: gitPanel
  });

  /* --------------------------------------------------------------- workflow: GitHub flow */
  FWFLOW.labs.push({
    id: 'github-flow', lesson: 'githubflow', kicker: 'Workflow · GitHub flow', title: 'From a branch to production',
    brief: 'One small fix, the way most teams ship it: branch, push, pull request, CI, review, squash merge, deploy.',
    w: 900, h: 330,
    nodes: [
      { id: 'main', x: 20, y: 30, w: 150, h: 56, label: 'main', sub: 'protected', color: '#5a3f2a', shape: 'pill' },
      { id: 'br', x: 20, y: 200, w: 150, h: 60, label: 'Your branch', sub: 'fix/vat-rounding', color: '#d99a12' },
      { id: 'origin', x: 230, y: 200, w: 150, h: 60, label: 'origin', sub: 'GitHub copy', color: '#3f7fb3', shape: 'cloud' },
      { id: 'pr', x: 440, y: 200, w: 160, h: 60, label: 'Pull request', sub: '#142 · diff + talk', color: '#7a4b78' },
      { id: 'ci', x: 440, y: 30, w: 160, h: 56, label: 'CI checks', sub: 'lint · test · build', color: '#5f8a2e' },
      { id: 'rev', x: 660, y: 200, w: 140, h: 60, label: 'Review', sub: 'approve / changes', color: '#c4677a', shape: 'pill' },
      { id: 'merge', x: 660, y: 30, w: 140, h: 56, label: 'Squash merge', sub: 'one commit', color: '#17807a' },
      { id: 'prod', x: 820, y: 120, w: 70, h: 56, label: 'Live', sub: 'deploy', color: '#d9622b', shape: 'pill' }
    ],
    edges: [
      { from: 'main', to: 'br', label: 'switch -c' }, { from: 'br', to: 'origin', label: 'push -u' }, { from: 'origin', to: 'pr', label: 'open PR' },
      { from: 'pr', to: 'ci', label: 'runs' }, { from: 'pr', to: 'rev', label: 'request' }, { from: 'rev', to: 'merge' }, { from: 'ci', to: 'merge', label: 'required ✓' }, { from: 'merge', to: 'main', label: 'into main', bend: -0.14 }, { from: 'merge', to: 'prod' }
    ],
    steps: [
      { title: 'Start from fresh main', text: '<code>git switch main && git pull</code>, then <code>git switch -c fix/vat-rounding</code>. main is protected: nobody pushes to it directly.', on: ['main', 'br'], go: [['main', 'br']] },
      { title: 'Commit and push the branch', text: 'Commit the fix and a test. <code>git push -u origin fix/vat-rounding</code> creates the branch on GitHub.', on: ['br', 'origin'], go: [['br', 'origin']] },
      { title: 'Open a pull request', text: 'Describe what changed and why, link the issue, add screenshots for UI. The PR shows the diff against main.', on: ['origin', 'pr'], go: [['origin', 'pr']] },
      { title: 'CI runs on a fresh machine', text: 'GitHub Actions runs lint, tests and the build. A red check blocks the merge button.', on: ['pr', 'ci'], go: [['pr', 'ci']] },
      { title: 'A teammate reviews', text: 'They read for correctness, design and tests. You push more commits to the same branch to address comments; CI runs again.', on: ['pr', 'rev'], go: [['pr', 'rev']] },
      { title: 'Squash and merge', text: 'With checks green and one approval, the PR becomes one commit on main: "Fix VAT rounding (#142)". The branch is deleted.', on: ['rev', 'ci', 'merge', 'main'], go: [['rev', 'merge'], ['ci', 'merge'], ['merge', 'main']] },
      { title: 'main deploys', text: 'A deploy workflow ships main. If something breaks, revert the PR\'s single commit.', on: ['merge', 'prod'], go: [['merge', 'prod']] }
    ]
  });
})();
