/*
 * worktree.js: adds worktrees, bisect helpers and practice agents to the small Git of the DevOps course (devops/engine/world.js and git.js). Loaded only by this course.
 *   git worktree add <folder> [-b branch] [branch]     git worktree list     git worktree remove <folder>
 *   npm test        runs the *.test.js files of the current folder for real (DESK.codeRun)
 *   agent <name> "task"      a practice agent works in the current folder: spec.agents[name] = { on: 'which task (RegExp)', files: { path: text or function (old) {} }, msg: 'commit message', say, dirty: true (does not commit) }
 */
(function () {
  'use strict';
  var OPS = window.OPS, git = OPS.commands.git, fail = OPS.fail;
  function trees(w) { if (!w.trees) w.trees = w.git ? [w.git] : []; return w.trees; }
  function pick(w) { var T = trees(w), best = null; T.forEach(function (g) { if ((w.cwd + '/').indexOf(g.dir + '/') === 0 && (!best || g.dir.length > best.dir.length)) best = g; }); if (best) w.git = best; return best; }
  OPS.pickTree = pick; OPS.trees = trees;
  function busy(w, b, but) { return trees(w).find(function (g) { return g !== but && g.head === b; }); }
  OPS.command('git', function (a, io, w) {
    pick(w); var main = trees(w)[0];
    if (w.git) a = a.map(function (x) { var m = /^HEAD@\{(\d+)\}$/.exec(x), r = m && w.git.reflog[+m[1]]; return r ? r.id : x; });
    if (a[0] === 'clean' && w.git) {
      var U = OPS.git.changed(OPS.git.tree(w), OPS.git.work(w)), N = Object.keys(U).filter(function (f) { return U[f] === 'A' && w.git.index[f] === undefined; }).sort(), op = a.slice(1).join(' ');
      if (!/-\w*[fn]/.test(op)) fail('fatal: clean.requireForce is true and -f not given: refusing to clean', 128);
      N.forEach(function (f) { var dry = /-\w*n/.test(op); io.out((dry ? 'Would remove ' : 'Removing ') + f + '\n'); if (!dry) delete w.files[w.git.dir + '/' + f]; }); w.fileStamp++; return 0;
    }
    if (a[0] === 'worktree') {
      if (!main) fail('fatal: not a git repository', 128); var c = a[1], R = main.repo;
      if (c === 'list') { trees(w).forEach(function (g) { var id = g.head ? R.refs[g.head] : g.at; io.out((g.dir + ' '.repeat(40)).slice(0, Math.max(g.dir.length + 2, 34)) + id.slice(0, 7) + ' ' + (g.head ? '[' + g.head + ']' : '(detached HEAD)') + '\n'); }); return 0; }
      if (c === 'add') {
        var L = a.slice(2), nb = null, i = L.indexOf('-b'); if (i >= 0) { nb = L[i + 1]; L.splice(i, 2); } if (!L[0]) fail('usage: git worktree add <path> [-b <new-branch>] [<commit-ish>]', 129); var dir = w.path(L[0]), from = L[1] || (nb ? null : null), name = nb || (L[1] && R.refs[L[1]] ? L[1] : L[1] ? null : dir.split('/').pop());
        if (trees(w).some(function (g) { return g.dir === dir; }) || w.tree(dir).length) fail('fatal: \'' + L[0] + '\' already exists', 128); if (nb && R.refs[nb]) fail('fatal: a branch named \'' + nb + '\' already exists', 128);
        var id = from ? R.find(from, OPS.git.head(w)) : (!nb && R.refs[name]) || OPS.git.head(w); if (!id) fail('fatal: invalid reference: ' + from, 128); if (name && R.refs[name] && busy(w, name)) fail('fatal: \'' + name + '\' is already used by worktree at \'' + busy(w, name).dir + '\'', 128);
        if (name && !R.refs[name]) R.refs[name] = id; var g = { repo: R, dir: dir, head: name, at: name ? null : id, index: {}, reflog: [{ id: id, why: 'worktree add' }], cfg: main.cfg }; w.trees.push(g); var keep = w.git; w.git = g; OPS.git.put(w, R.commits[id].tree); w.git = keep; io.out('Preparing worktree (' + (name ? (nb || !L[1] ? 'new branch \'' : 'checking out \'') + name + '\'' : 'detached HEAD ' + id.slice(0, 7)) + ')\nHEAD is now at ' + id.slice(0, 7) + ' ' + R.commits[id].msg.split('\n')[0] + '\n'); return 0;
      }
      if (c === 'remove') { var force = a.indexOf('--force') >= 0 || a.indexOf('-f') >= 0, d = w.path(a.slice(2).filter(function (x) { return x[0] !== '-'; })[0] || ''), t = trees(w).find(function (g) { return g.dir === d; }); if (!t) fail('fatal: \'' + a[2] + '\' is not a working tree', 128); if (t === main) fail('fatal: \'' + a[2] + '\' is a main working tree', 128); var k2 = w.git; w.git = t; var ch = Object.keys(OPS.git.changed(OPS.git.tree(w), OPS.git.work(w))); w.git = k2; if (ch.length && !force) fail('fatal: \'' + a[2] + '\' contains modified or untracked files, use --force to delete it', 128); Object.keys(w.files).forEach(function (f) { if (f.indexOf(d + '/') === 0) delete w.files[f]; }); w.trees.splice(w.trees.indexOf(t), 1); if ((w.cwd + '/').indexOf(d + '/') === 0) w.cwd = main.dir; pick(w); return 0; }
      if (c === 'prune') return 0; fail('usage: git worktree add | list | remove', 129);
    }
    if ((a[0] === 'switch' || a[0] === 'checkout') && a[1] && a[1][0] !== '-' && w.git && busy(w, a[1], w.git)) fail('fatal: \'' + a[1] + '\' is already used by worktree at \'' + busy(w, a[1], w.git).dir + '\'', 128);
    if (a[0] === 'branch' && /^-[dD]$/.test(a[1] || '') && busy(w, a[2], w.git)) fail('error: cannot delete branch \'' + a[2] + '\' used by worktree at \'' + busy(w, a[2], w.git).dir + '\'');
    return git(a, io, w);
  }, 'version control');
  function mine(w) { pick(w); var root = w.git ? w.git.dir : w.cwd, F = {}; Object.keys(w.files).forEach(function (f) { var q = f.slice(root.length + 1); if (f.indexOf(root + '/') === 0 && /^(src|test)\/.*\.js$/.test(q)) F[q] = w.files[f]; }); return F; }
  OPS.treeFiles = mine;
  OPS.command('npm', function (a, io, w) { if (!(a[0] === 'test' || a[0] === 't' || (a[0] === 'run' && /^(test|check)$/.test(a[1] || '')))) fail('This yard only knows: npm test, npm run check'); var T = window.DESK.runFiles(mine(w)).T, bad = T.filter(function (t) { return !t.ok; }); T.forEach(function (t) { io.out((t.ok ? '✔ ' : '✖ ') + t.name + (t.ok ? '' : '\n    ' + t.err) + '\n'); }); io.out('tests ' + T.length + ', pass ' + (T.length - bad.length) + ', fail ' + bad.length + '\n'); (w.tested = w.tested || []).push({ dir: w.git ? w.git.dir : w.cwd, ok: !bad.length && T.length > 0 }); return bad.length ? 1 : 0; }, 'run the tests');
  OPS.command('agent', function (a, io, w) {
    var A = (w.opts.agents || {})[a[0]]; if (!A) fail('No agent called "' + (a[0] || '') + '". There are: ' + Object.keys(w.opts.agents || {}).join(', ') + '.\nUse it like this: agent ' + (Object.keys(w.opts.agents || {})[0] || 'name') + ' "the task"'); if (!a[1]) fail('Give the agent a task in quotes.'); pick(w); var root = w.git ? w.git.dir : w.cwd, bn = w.git && w.git.head;
    var J = [].concat(A), job = J.find(function (j) { return !j.on || j.on.test(a.slice(1).join(' ')); }); if (!job) { io.out(a[0] + ': I don\'t know what you mean by that. ' + (J[0].help || '') + '\n'); return 1; }
    Object.keys(job.files).forEach(function (f) { var o = w.files[root + '/' + f], v = job.files[f]; v = typeof v === 'function' ? v(o || '') : v; if (v === null) delete w.files[root + '/' + f]; else w.files[root + '/' + f] = v.replace(/\s*$/, '\n'); io.out(a[0] + ': ' + (o === undefined ? 'wrote ' : 'changed ') + f + '\n'); }); (w.sent = w.sent || []).push({ who: a[0], dir: root, branch: bn, task: a.slice(1).join(' ') }); w.tick(1);
    if (!job.dirty && w.git) { var u = w.user; w.user = a[0]; git(['add', '.'], { in: '', out: function () {}, err: function () {}, env: w.env }, w); git(['commit', '-m', job.msg || a[1]], { in: '', out: function () {}, err: function () {}, env: w.env }, w); w.user = u; io.out(a[0] + ': committed on ' + (bn || 'a detached HEAD') + ': ' + (job.msg || a[1]) + '\n'); } if (job.say) io.out(a[0] + ': ' + job.say + '\n'); return 0;
  }, 'send a practice agent');
})();
