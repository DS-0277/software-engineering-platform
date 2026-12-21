/*
 * Frameworks, Libraries & Tools · simulated terminal labs.
 *
 * A dark walnut terminal on the left and a live picture of the state on the right (a commit graph,
 * a node_modules tree, a file list...). Commands are matched by regular expressions; each lab lists
 * missions, and a solution (a list of commands) that tests/verify-fw.js runs to prove every mission
 * can be reached.
 *
 *   FWTERM.labs              every terminal lab: { id, lesson, after, title, brief, prompt, init(), commands, missions, solution, panel(state) }
 *   FWTERM.run(lab, cmds)    run commands headless: { state, outputs, unknown: [cmds no rule matched] }
 *   FWTERM.mount(host, lab)  draw it
 *   FWTERM.git               a small, honest Git model shared by the Git lessons (see makeGit)
 */
(function () {
  'use strict';
  var T = window.FWTERM = window.FWTERM || {};
  T.labs = T.labs || [];

  function exec(lab, state, line) {
    line = line.trim();
    if (!line) return { out: '' };
    if (line === 'clear') return { out: '', clear: true };
    if (line === 'help') return { out: 'Commands this lab understands:\n  ' + lab.commands.filter(function (c) { return c.help; }).map(function (c) { return c.help; }).join('\n  ') };
    for (var i = 0; i < lab.commands.length; i++) {
      var m = line.match(lab.commands[i].re);
      if (m) {
        var r = lab.commands[i].run(state, m, line);
        if (typeof r === 'string') r = { out: r };
        return r || { out: '' };
      }
    }
    return { out: (lab.unknown || 'command not understood in this lab: ') + line + '\nType help to see what works here.', err: true, unknown: true };
  }
  T.exec = exec;
  T.run = function (lab, cmds) {
    var state = lab.init(), outputs = [], unknown = [];
    cmds.forEach(function (c) { var r = exec(lab, state, c); outputs.push(r.out); if (r.unknown) unknown.push(c); });
    return { state: state, outputs: outputs, unknown: unknown };
  };
  T.validate = function (lab) {
    var errs = [];
    if (!lab.id || !lab.title || !lab.brief) errs.push((lab.id || '?') + ': needs id, title and brief');
    if (!lab.missions || !lab.missions.length) errs.push(lab.id + ': needs missions');
    try {
      var r = T.run(lab, lab.solution || []);
      if (r.unknown.length) errs.push(lab.id + ': solution commands not understood: ' + r.unknown.join(' | '));
      (lab.missions || []).forEach(function (m) { if (!m.done(r.state)) errs.push(lab.id + ': the solution does not reach mission "' + m.text + '"'); });
      var fresh = lab.init();
      if ((lab.missions || []).every(function (m) { return m.done(fresh); })) errs.push(lab.id + ': missions are already done before any command');
      if (lab.panel) { var html = lab.panel(r.state); if (/undefined|NaN/.test(html)) errs.push(lab.id + ': panel shows undefined or NaN'); }
      r.outputs.forEach(function (o, i) { if (/undefined|NaN/.test(o)) errs.push(lab.id + ': output of "' + lab.solution[i] + '" shows undefined or NaN'); });
    } catch (e) { errs.push(lab.id + ': ' + e.message); }
    return errs;
  };

  /* ------------------------------------------------------------ a tiny Git model
   * Enough Git to teach the ideas honestly: a working tree, an index (staging area), commits that point
   * to parents, branches that point to commits, HEAD, merges (fast-forward or a merge commit, with
   * conflicts when both sides changed the same file), rebase, revert, reset, restore, stash and reflog.
   */
  function makeGit(files) {
    var g = { files: Object.assign({}, files || {}), index: Object.assign({}, files || {}), commits: {}, order: [], branches: {}, head: 'main', detached: null, n: 0, reflog: [], stash: [], conflict: null, remote: null };
    return g;
  }
  function snap(o) { return JSON.parse(JSON.stringify(o)); }
  var G = T.git = {
    make: makeGit,
    headCommit: function (g) { return g.detached || g.branches[g.head] || null; },
    tree: function (g, id) { return id ? g.commits[id].tree : {}; },
    commit: function (g, msg, parents) {
      var id = 'c' + (++g.n), p = parents || (G.headCommit(g) ? [G.headCommit(g)] : []);
      g.commits[id] = { id: id, msg: msg, parents: p, tree: snap(g.index), branch: g.head };
      g.order.push(id);
      if (g.detached) g.detached = id; else g.branches[g.head] = id;
      g.reflog.unshift(id + ' commit: ' + msg);
      return id;
    },
    status: function (g) {
      var head = G.tree(g, G.headCommit(g)), out = { staged: [], modified: [], untracked: [] };
      var all = {}; [g.files, g.index, head].forEach(function (o) { Object.keys(o).forEach(function (k) { all[k] = 1; }); });
      Object.keys(all).sort().forEach(function (f) {
        if (g.index[f] !== head[f]) out.staged.push(f);
        if (!(f in g.index) && f in g.files) out.untracked.push(f);
        else if (f in g.index && g.files[f] !== g.index[f]) out.modified.push(f);
      });
      return out;
    },
    ancestors: function (g, id) { var seen = {}, st = [id]; while (st.length) { var c = st.pop(); if (!c || seen[c]) continue; seen[c] = 1; st = st.concat(g.commits[c].parents); } return seen; },
    checkout: function (g, id) { g.files = snap(g.commits[id] ? g.commits[id].tree : {}); g.index = snap(g.files); },
    merge: function (g, other) {
      var a = G.headCommit(g), b = g.branches[other];
      if (!b) return 'merge: ' + other + ' - not something we can merge';
      var anc = G.ancestors(g, a);
      if (anc[b]) return 'Already up to date.';
      if (G.ancestors(g, b)[a]) { g.branches[g.head] = b; G.checkout(g, b); g.reflog.unshift(b + ' merge ' + other + ': Fast-forward'); return 'Updating ' + a + '..' + b + '\nFast-forward'; }
      // find a common ancestor (the newest commit that both histories contain)
      var bAnc = G.ancestors(g, b), base = null;
      for (var i = g.order.length - 1; i >= 0; i--) if (anc[g.order[i]] && bAnc[g.order[i]]) { base = g.order[i]; break; }
      var tb = G.tree(g, base), ta = G.tree(g, a), tt = G.tree(g, b), merged = snap(ta), conflicts = [];
      var all = {}; [tb, ta, tt].forEach(function (o) { Object.keys(o).forEach(function (k) { all[k] = 1; }); });
      Object.keys(all).forEach(function (f) {
        if (ta[f] === tt[f]) return;
        if (ta[f] === tb[f]) { if (tt[f] === undefined) delete merged[f]; else merged[f] = tt[f]; }
        else if (tt[f] !== tb[f]) conflicts.push(f);
      });
      g.files = snap(merged); g.index = snap(merged);
      if (conflicts.length) {
        conflicts.forEach(function (f) { g.files[f] = '<<<<<<< HEAD\n' + (ta[f] || '') + '\n=======\n' + (tt[f] || '') + '\n>>>>>>> ' + other; });
        g.conflict = { other: other, theirs: b, files: conflicts };
        return 'Auto-merging ' + conflicts.join(', ') + '\nCONFLICT (content): Merge conflict in ' + conflicts.join(', ') + '\nAutomatic merge failed; fix conflicts and then commit the result.';
      }
      G.commit(g, "Merge branch '" + other + "'", [a, b]);
      return "Merge made by the 'ort' strategy.";
    },
    log: function (g) {
      var id = G.headCommit(g), out = [], seen = G.ancestors(g, id);
      for (var i = g.order.length - 1; i >= 0; i--) if (seen[g.order[i]]) {
        var c = g.commits[g.order[i]], refs = Object.keys(g.branches).filter(function (b) { return g.branches[b] === c.id; });
        out.push(c.id + (refs.length ? ' (' + refs.map(function (r) { return r === g.head && !g.detached ? 'HEAD -> ' + r : r; }).join(', ') + ')' : '') + ' ' + c.msg);
      }
      return out.join('\n');
    },
    // A commit graph picture: one lane per branch, commits as dots, merge lines
    svg: function (g) {
      var ids = g.order, lanes = {}, names = Object.keys(g.branches), laneOf = {}, cols = ['#d9622b', '#17807a', '#3f7fb3', '#7a4b78', '#d99a12'];
      names.forEach(function (b, i) { lanes[b] = i; });
      ids.forEach(function (id) { laneOf[id] = lanes[g.commits[id].branch] != null ? lanes[g.commits[id].branch] : 0; });
      var W = Math.max(260, 130 + ids.length * 46), H = 50 + Math.max(1, names.length) * 46;
      var X = function (id) { return 40 + ids.indexOf(id) * 46; }, Y = function (id) { return 40 + laneOf[id] * 46; };
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="fw-graph" role="img" aria-label="Commit graph">';
      ids.forEach(function (id) { g.commits[id].parents.forEach(function (p) { s += '<path d="M' + X(p) + ' ' + Y(p) + ' C' + (X(p) + 23) + ' ' + Y(p) + ' ' + (X(id) - 23) + ' ' + Y(id) + ' ' + X(id) + ' ' + Y(id) + '" stroke="#a8957a" stroke-width="3" fill="none"/>'; }); });
      ids.forEach(function (id) {
        var c = cols[laneOf[id] % cols.length];
        s += '<circle cx="' + X(id) + '" cy="' + Y(id) + '" r="11" fill="' + c + '" stroke="#fbf6ee" stroke-width="3"/><text x="' + X(id) + '" y="' + (Y(id) + 4) + '" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">' + id + '</text>';
      });
      names.forEach(function (b) {
        var id = g.branches[b]; if (!id) return;
        var isHead = b === g.head && !g.detached;
        s += '<g transform="translate(' + (X(id) - 4) + ',' + (Y(id) - 32) + ')"><rect x="-6" y="-12" rx="6" width="' + (b.length * 7.6 + (isHead ? 62 : 14)) + '" height="18" fill="' + (isHead ? '#2b2219' : '#e9dcc6') + '"/><text x="0" y="1" font-size="11" font-weight="700" fill="' + (isHead ? '#fbf6ee' : '#2b2219') + '">' + (isHead ? 'HEAD → ' : '') + b + '</text></g>';
      });
      if (g.detached) s += '<text x="' + X(g.detached) + '" y="' + (Y(g.detached) + 30) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#c8372d">HEAD (detached)</text>';
      return s + '</svg>';
    }
  };

  // Git commands most labs share. extra: more rules to put first.
  T.gitCommands = function (extra) {
    function needRepo(s) { return s.repo ? null : 'fatal: not a git repository (or any of the parent directories): .git'; }
    return (extra || []).concat([
      { re: /^git init$/, help: 'git init', run: function (s) { s.repo = true; return 'Initialized empty Git repository in ~/shop/.git/'; } },
      { re: /^git status$/, help: 'git status', run: function (s) {
        var e = needRepo(s); if (e) return { out: e, err: true };
        var st = G.status(s.git), o = 'On branch ' + s.git.head;
        if (s.git.conflict) o += '\nYou have unmerged paths.\n  (fix conflicts and run "git commit")\nUnmerged paths:\n\tboth modified:   ' + s.git.conflict.files.join('\n\tboth modified:   ');
        if (st.staged.length) o += '\nChanges to be committed:\n\t' + st.staged.join('\n\t');
        if (st.modified.length) o += '\nChanges not staged for commit:\n\tmodified:   ' + st.modified.join('\n\tmodified:   ');
        if (st.untracked.length) o += '\nUntracked files:\n\t' + st.untracked.join('\n\t');
        if (!st.staged.length && !st.modified.length && !st.untracked.length && !s.git.conflict) o += '\nnothing to commit, working tree clean';
        return o; } },
      { re: /^git add (\.|-A|[\w./-]+)$/, help: 'git add <file> | git add .', run: function (s, m) {
        var e = needRepo(s); if (e) return { out: e, err: true };
        var g = s.git, list = m[1] === '.' || m[1] === '-A' ? Object.keys(Object.assign({}, g.files, g.index)) : [m[1]];
        for (var i = 0; i < list.length; i++) { var f = list[i]; if (!(f in g.files) && !(f in g.index)) return { out: "fatal: pathspec '" + f + "' did not match any files", err: true }; if (f in g.files) { if (/^<<<<<<</.test(g.files[f])) return { out: 'hint: ' + f + ' still has conflict markers. Edit it first.', err: true }; g.index[f] = g.files[f]; } else delete g.index[f]; }
        return ''; } },
      { re: /^git commit -m ["'](.+)["']$/, help: 'git commit -m "message"', run: function (s, m) {
        var e = needRepo(s); if (e) return { out: e, err: true };
        var g = s.git, st = G.status(g);
        if (g.conflict) { if (Object.keys(g.files).some(function (f) { return /^<<<<<<</.test(g.files[f]); })) return { out: 'error: Committing is not possible because you have unmerged files.', err: true };
          var id = G.commit(g, m[1], [G.headCommit(g), g.conflict.theirs]); g.conflict = null; return '[' + g.head + ' ' + id + '] ' + m[1]; }
        if (!st.staged.length) return { out: 'nothing added to commit (use "git add")', err: true };
        var cid = G.commit(g, m[1]); return '[' + g.head + ' ' + cid + '] ' + m[1] + '\n ' + st.staged.length + ' file' + (st.staged.length > 1 ? 's' : '') + ' changed'; } },
      { re: /^git log( --oneline)?( --graph)?( --all)?$/, help: 'git log --oneline', run: function (s) { var e = needRepo(s); if (e) return { out: e, err: true }; return G.log(s.git) || 'fatal: your current branch does not have any commits yet'; } },
      { re: /^git diff( --staged)?$/, help: 'git diff', run: function (s, m) {
        var g = s.git, a = m[1] ? G.tree(g, G.headCommit(g)) : g.index, b = m[1] ? g.index : g.files, out = [];
        Object.keys(Object.assign({}, a, b)).sort().forEach(function (f) { if (a[f] !== b[f]) out.push('--- a/' + f + '\n+++ b/' + f + '\n' + (a[f] != null ? '- ' + a[f] + '\n' : '') + (b[f] != null ? '+ ' + b[f] : '')); });
        return out.join('\n') || '(no differences)'; } },
      { re: /^git branch$/, help: 'git branch', run: function (s) { return Object.keys(s.git.branches).map(function (b) { return (b === s.git.head ? '* ' : '  ') + b; }).join('\n'); } },
      { re: /^git branch ([\w/-]+)$/, help: 'git branch <name>', run: function (s, m) { var g = s.git; if (!G.headCommit(g)) return { out: "fatal: not a valid object name: 'main'", err: true }; if (g.branches[m[1]]) return { out: "fatal: a branch named '" + m[1] + "' already exists", err: true }; g.branches[m[1]] = G.headCommit(g); return ''; } },
      { re: /^git (?:switch|checkout) (-c |-b )?([\w/-]+)$/, help: 'git switch <branch> | git switch -c <new>', run: function (s, m) {
        var g = s.git, st = G.status(g);
        if (m[1]) { if (g.branches[m[2]]) return { out: "fatal: a branch named '" + m[2] + "' already exists", err: true }; g.branches[m[2]] = G.headCommit(g); g.head = m[2]; g.detached = null; return "Switched to a new branch '" + m[2] + "'"; }
        if (g.commits[m[2]] && !g.branches[m[2]]) { g.detached = m[2]; G.checkout(g, m[2]); return "Note: switching to '" + m[2] + "'.\nYou are in 'detached HEAD' state."; }
        if (!g.branches[m[2]]) return { out: "fatal: invalid reference: " + m[2], err: true };
        if (st.modified.length || st.staged.length) return { out: 'error: Your local changes would be overwritten by checkout.\nPlease commit your changes or stash them before you switch branches.', err: true };
        g.head = m[2]; g.detached = null; G.checkout(g, g.branches[m[2]]); g.reflog.unshift(g.branches[m[2]] + ' checkout: moving to ' + m[2]); return "Switched to branch '" + m[2] + "'"; } },
      { re: /^git merge ([\w/-]+)$/, help: 'git merge <branch>', run: function (s, m) { var r = G.merge(s.git, m[1]); return { out: r, err: /CONFLICT|not something/.test(r) }; } },
      { re: /^git merge --abort$/, help: 'git merge --abort', run: function (s) { var g = s.git; if (!g.conflict) return { out: 'fatal: There is no merge to abort', err: true }; g.conflict = null; G.checkout(g, G.headCommit(g)); return ''; } }
    ]);
  };

  /* ------------------------------------------------------------ mount */
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  T.mount = function (host, lab) {
    var root = document.createElement('div'); root.className = 'fw-term-lab'; host.appendChild(root);
    root.innerHTML = '<div class="fw-head"><div class="fw-kicker">' + (lab.kicker || 'Terminal lab') + '</div><h3></h3><p></p></div>' +
      '<ul class="fw-missions"></ul><div class="fw-term-body"><div class="fw-term"><div class="bar"><i></i><i></i><i></i><span>' + esc(lab.window || 'Terminal') + '</span></div><div class="out" aria-live="polite"></div>' +
      '<form class="in"><span class="pr"></span><input aria-label="Command" autocomplete="off" autocapitalize="off" spellcheck="false"></form></div><div class="fw-term-panel"></div></div>' +
      '<div class="fw-term-foot"><button type="button" data-a="reset">Start over</button><button type="button" data-a="hint">Show a hint</button><span class="tip">Type <code>help</code> to list commands. ↑ recalls the last one.</span></div>';
    root.querySelector('h3').textContent = lab.title; root.querySelector('.fw-head p').innerHTML = lab.brief;
    var out = root.querySelector('.out'), input = root.querySelector('input'), panel = root.querySelector('.fw-term-panel'), ml = root.querySelector('.fw-missions');
    root.querySelector('.pr').textContent = lab.prompt || '~/shop $';
    var state, hist = [], hi = 0, hintAt = 0;
    function print(t, cls) { var d = document.createElement('div'); d.className = cls || ''; d.textContent = t; out.appendChild(d); out.scrollTop = out.scrollHeight; }
    function refresh() {
      ml.innerHTML = '';
      lab.missions.forEach(function (m, i) { var li = document.createElement('li'); var ok = false; try { ok = m.done(state); } catch (e) { ok = false; } li.className = ok ? 'done' : ''; li.innerHTML = '<i>' + (ok ? '✓' : i + 1) + '</i>'; li.appendChild(document.createTextNode(m.text)); ml.appendChild(li); });
      panel.innerHTML = lab.panel ? lab.panel(state) : '';
    }
    function reset() { state = lab.init(); out.innerHTML = ''; (lab.intro || []).forEach(function (l) { print(l, 'sys'); }); hintAt = 0; refresh(); }
    root.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); var line = input.value; input.value = ''; if (!line.trim()) return;
      hist.push(line); hi = hist.length; print((lab.prompt || '~/shop $') + ' ' + line, 'cmd');
      var r = exec(lab, state, line); if (r.clear) out.innerHTML = ''; else if (r.out) print(r.out, r.err ? 'err' : '');
      refresh();
    });
    input.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' && hi > 0) { hi--; input.value = hist[hi]; e.preventDefault(); } else if (e.key === 'ArrowDown' && hi < hist.length) { hi++; input.value = hist[hi] || ''; e.preventDefault(); } });
    root.querySelector('[data-a=reset]').addEventListener('click', reset);
    root.querySelector('[data-a=hint]').addEventListener('click', function () { var c = (lab.solution || [])[hintAt]; if (c) { print('hint: try  ' + c, 'sys'); hintAt++; } else print('hint: you have seen every step of one solution.', 'sys'); });
    reset();
    return root;
  };
})();
