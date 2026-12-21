// Chapter 2 · labs: a shell terminal, the language-server workflow and the "which node?" 3D lab
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'shell', file: 'ch02-shell-path.jpg', title: 'How the shell finds a program',
    alt: 'A warm wooden workshop. A developer at a counter speaks a command written on a card ("node app.js") to a shell clerk. Behind the clerk, a row of labelled drawers along the wall reads PATH 1, PATH 2, PATH 3; the clerk checks them from left to right and pulls a "node" tool from the first drawer that has one.',
    caption: 'You give the shell a command. It looks through the folders in PATH from left to right and runs the first program with that name. That is why the order of PATH decides which node or python you get.' });

  /* ---------------------------------------------------------------- shell terminal lab */
  var HOME = '/Users/dara';
  function norm(cwd, p) {
    var start = cwd, rest = p || '';
    if (rest.charAt(0) === '/') start = '/';
    else if (rest === '~' || rest.indexOf('~/') === 0) { start = HOME; rest = rest.slice(1); }
    var parts = start.split('/').filter(Boolean);
    rest.split('/').forEach(function (x) { if (!x || x === '.') return; if (x === '..') parts.pop(); else parts.push(x); });
    return '/' + parts.join('/');
  }
  function parent(p) { var a = p.split('/').filter(Boolean); a.pop(); return '/' + a.join('/'); }
  function base(p) { var a = p.split('/'); return a[a.length - 1]; }
  function children(s, dir) {
    var out = [];
    Object.keys(s.dirs).forEach(function (d) { if (d !== '/' && parent(d) === dir) out.push(base(d) + '/'); });
    Object.keys(s.files).forEach(function (f) { if (parent(f) === dir) out.push(base(f)); });
    return out.sort();
  }
  function short(p) { return p === HOME ? '~' : p.indexOf(HOME + '/') === 0 ? '~' + p.slice(HOME.length) : p; }

  FWTERM.labs.push({
    id: 'shell-basics', lesson: 'shell', kicker: 'Terminal lab · the shell', title: 'Move around, make files, find programs',
    brief: 'A safe pretend shell on Dara\'s laptop. Complete the missions; the panel shows where you are, the files around you and your exported variables.',
    window: 'zsh — Dara',
    prompt: '$',
    intro: ['Last login: today on ttys001', 'Tip: start with  pwd  and  ls'],
    init: function () {
      var dirs = {}; ['/', '/Users', HOME, HOME + '/projects', HOME + '/projects/blog', HOME + '/Downloads', '/usr', '/usr/bin', '/usr/local', '/usr/local/bin', HOME + '/.nvm', HOME + '/.nvm/versions/node/v20.11.1/bin'].forEach(function (d) { dirs[d] = 1; });
      dirs[HOME + '/.nvm/versions'] = 1; dirs[HOME + '/.nvm/versions/node'] = 1; dirs[HOME + '/.nvm/versions/node/v20.11.1'] = 1;
      var files = {}; files[HOME + '/.zshrc'] = 'export NVM_DIR="$HOME/.nvm"\nsource "$NVM_DIR/nvm.sh"'; files[HOME + '/projects/blog/README.md'] = '# My blog';
      files['/usr/bin/git'] = '(program)'; files['/usr/bin/python3'] = '(program)'; files['/usr/local/bin/node'] = '(program v16.20.0)'; files[HOME + '/.nvm/versions/node/v20.11.1/bin/node'] = '(program v20.11.1)'; files[HOME + '/.nvm/versions/node/v20.11.1/bin/npm'] = '(program)';
      return { cwd: HOME, dirs: dirs, files: files, env: { HOME: HOME, PATH: HOME + '/.nvm/versions/node/v20.11.1/bin:/usr/local/bin:/usr/bin', SHELL: '/bin/zsh' }, local: {}, which: {} };
    },
    commands: [
      { re: /^pwd$/, help: 'pwd', run: function (s) { return s.cwd; } },
      { re: /^ls(?: (-a|-la|-al))?(?: (\S+))?$/, help: 'ls [-a] [folder]', run: function (s, m) {
        var d = norm(s.cwd, m[2] || '.'); if (!s.dirs[d]) return { out: 'ls: ' + m[2] + ': No such file or directory', err: true };
        var list = children(s, d); if (!m[1]) list = list.filter(function (x) { return x.charAt(0) !== '.'; });
        return list.join('  ') || '(empty)'; } },
      { re: /^cd(?: (\S+))?$/, help: 'cd <folder> | cd .. | cd ~', run: function (s, m) {
        var d = norm(s.cwd, m[1] || '~'); if (s.files[d]) return { out: 'cd: not a directory: ' + m[1], err: true };
        if (!s.dirs[d]) return { out: 'cd: no such file or directory: ' + m[1], err: true }; s.cwd = d; return ''; } },
      { re: /^mkdir (?:-p )?(\S+)$/, help: 'mkdir <name>', run: function (s, m) { var d = norm(s.cwd, m[1]); if (s.dirs[d]) return { out: 'mkdir: ' + m[1] + ': File exists', err: true }; if (!s.dirs[parent(d)]) return { out: 'mkdir: ' + m[1] + ': No such file or directory', err: true }; s.dirs[d] = 1; return ''; } },
      { re: /^touch (\S+)$/, help: 'touch <file>', run: function (s, m) { var f = norm(s.cwd, m[1]); if (!(f in s.files)) s.files[f] = ''; return ''; } },
      { re: /^echo (["']?)(.*?)\1 (>>?) (\S+)$/, help: 'echo "text" > file  (>> appends)', run: function (s, m) { var f = norm(s.cwd, m[4]); if (!s.dirs[parent(f)]) return { out: 'zsh: no such file or directory: ' + m[4], err: true }; var t = expand(s, m[2]); s.files[f] = m[3] === '>>' && s.files[f] ? s.files[f] + '\n' + t : t; return ''; } },
      { re: /^echo (["']?)(.*?)\1$/, help: 'echo "text" | echo $VAR', run: function (s, m) { return expand(s, m[2]); } },
      { re: /^cat (\S+)$/, help: 'cat <file>', run: function (s, m) { var f = norm(s.cwd, m[1]); if (s.dirs[f]) return { out: 'cat: ' + m[1] + ': Is a directory', err: true }; if (!(f in s.files)) return { out: 'cat: ' + m[1] + ': No such file or directory', err: true }; return s.files[f] || '(empty file)'; } },
      { re: /^rm (\S+)$/, help: 'rm <file>', run: function (s, m) { var f = norm(s.cwd, m[1]); if (!(f in s.files)) return { out: 'rm: ' + m[1] + ': No such file or directory', err: true }; delete s.files[f]; return ''; } },
      { re: /^export ([A-Z_][A-Z0-9_]*)=(["']?)(.*?)\2$/, help: 'export NAME=value', run: function (s, m) { s.env[m[1]] = m[3]; return ''; } },
      { re: /^([A-Z_][A-Z0-9_]*)=(["']?)(.*?)\2$/, run: function (s, m) { s.local[m[1]] = m[3]; return '(set in this shell only: programs will not see it until you export it)'; } },
      { re: /^env$/, help: 'env', run: function (s) { return Object.keys(s.env).map(function (k) { return k + '=' + s.env[k]; }).join('\n'); } },
      { re: /^which (\S+)$/, help: 'which <program>', run: function (s, m) { s.which[m[1]] = 1; var dirs = s.env.PATH.split(':'); for (var i = 0; i < dirs.length; i++) if ((dirs[i] + '/' + m[1]) in s.files) return dirs[i] + '/' + m[1]; return m[1] + ' not found'; } },
      { re: /^node (?:--version|-v)$/, help: 'node --version', run: function (s) { var dirs = s.env.PATH.split(':'); for (var i = 0; i < dirs.length; i++) { var f = s.files[dirs[i] + '/node']; if (f) return f.match(/v[\d.]+/)[0]; } return { out: 'zsh: command not found: node', err: true }; } },
      { re: /^node -e .*NODE_ENV.*$/, help: 'node -e "console.log(process.env.NODE_ENV)"', run: function (s) { return s.env.NODE_ENV || '(not set: export it first)'; } }
    ],
    missions: [
      { text: 'Go into your projects folder', done: function (s) { return s.cwd.indexOf(HOME + '/projects') === 0; } },
      { text: 'Create a folder called shop and move into it', done: function (s) { return s.cwd === HOME + '/projects/shop'; } },
      { text: 'Create a .env file containing PORT=3000', done: function (s) { return s.files[HOME + '/projects/shop/.env'] === 'PORT=3000'; } },
      { text: 'Export NODE_ENV=development', done: function (s) { return s.env.NODE_ENV === 'development'; } },
      { text: 'Ask the shell which node it will run', done: function (s) { return !!s.which.node; } }
    ],
    solution: ['pwd', 'cd projects', 'mkdir shop', 'cd shop', 'echo "PORT=3000" > .env', 'ls -a', 'export NODE_ENV=development', 'which node'],
    panel: function (s) {
      var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
      var items = children(s, s.cwd).map(function (x) { return '<span class="' + (/\/$/.test(x) ? 'stg' : '') + '">' + esc(x) + '</span>'; }).join('') || '<span>(empty folder)</span>';
      var envs = ['NODE_ENV', 'PORT'].filter(function (k) { return s.env[k] != null; }).map(function (k) { return '<span class="new">' + k + '=' + esc(s.env[k]) + '</span>'; }).join('') || '<span>none yet</span>';
      var path = s.env.PATH.split(':').map(function (d, i) { return '<span>' + (i + 1) + '. ' + esc(short(d)) + '</span>'; }).join('');
      return '<h5>You are in</h5><div class="files"><span class="mod">' + esc(short(s.cwd)) + '</span></div><h5>Here</h5><div class="files">' + items + '</div>' +
        '<h5>Exported variables</h5><div class="files">' + envs + '</div><h5>PATH, searched in order</h5><div class="files">' + path + '</div>';
    }
  });
  function expand(s, t) { return t.replace(/\$([A-Z_][A-Z0-9_]*)|\$\{([A-Z_][A-Z0-9_]*)\}/g, function (_, a, b) { var k = a || b; return s.env[k] != null ? s.env[k] : s.local[k] != null ? s.local[k] : ''; }); }

  /* ---------------------------------------------------------------- the language server workflow */
  FWFLOW.labs.push({
    id: 'lsp-flow', lesson: 'vscode', kicker: 'Workflow · Language Server Protocol', title: 'From a keystroke to a red squiggle',
    brief: 'What happens between your editor and the TypeScript language server while you type, ask for completions and rename a function.',
    w: 900, h: 320,
    nodes: [
      { id: 'you', x: 20, y: 120, w: 130, h: 64, label: 'You', sub: 'typing in cart.ts', color: '#d9622b', shape: 'pill' },
      { id: 'ed', x: 200, y: 120, w: 170, h: 64, label: 'Editor', sub: 'VS Code', color: '#3f7fb3' },
      { id: 'ls', x: 450, y: 120, w: 190, h: 64, label: 'Language server', sub: 'tsserver · own process', color: '#7a4b78' },
      { id: 'model', x: 700, y: 30, w: 180, h: 64, label: 'Project model', sub: 'parsed + type-checked', color: '#5f8a2e', shape: 'drum' },
      { id: 'cfg', x: 700, y: 210, w: 180, h: 64, label: 'tsconfig + types', sub: 'node_modules/@types', color: '#d99a12', shape: 'doc' },
      { id: 'ui', x: 200, y: 240, w: 170, h: 60, label: 'Squiggles, popups', sub: 'diagnostics · completions', color: '#c4677a', shape: 'cloud' }
    ],
    edges: [
      { from: 'you', to: 'ed', label: 'keys' }, { from: 'ed', to: 'ls', label: 'JSON-RPC (LSP)' }, { from: 'ls', to: 'model', label: 'update' },
      { from: 'cfg', to: 'model', label: 'read once', dashed: true }, { from: 'ls', to: 'ui', label: 'results', bend: -0.12 }
    ],
    steps: [
      { title: 'The editor starts a server', text: 'Opening a TypeScript project starts <code>tsserver</code> as a separate process. It reads <code>tsconfig.json</code> and type definitions once and builds a model of the project.', on: ['ed', 'ls', 'cfg', 'model'], go: [['cfg', 'model']] },
      { title: 'You type', text: 'Each keystroke sends <code>textDocument/didChange</code> with only the changed text. The file is not saved yet.', on: ['you', 'ed', 'ls'], go: [['you', 'ed'], ['ed', 'ls']] },
      { title: 'The model updates', text: 'The server re-checks only what the change affects, using the types it already knows.', on: ['ls', 'model'], go: [['ls', 'model']] },
      { title: 'Diagnostics arrive', text: 'It sends <code>publishDiagnostics</code>: "Property \'qty\' does not exist on type \'Item\'". The editor draws a red squiggle.', on: ['ls', 'ui'], go: [['ls', 'ui']] },
      { title: 'Completion is a request', text: 'Typing <code>item.</code> sends <code>textDocument/completion</code>. The server answers with the real properties of <code>Item</code>: <code>price</code>, <code>quantity</code>, <code>sku</code>.', on: ['ed', 'ls', 'ui'], go: [['ed', 'ls'], ['ls', 'ui']] },
      { title: 'Rename returns edits', text: 'F2 on <code>quantity</code> sends <code>textDocument/rename</code>. The server returns a list of edits in 12 files, only where that exact symbol is used. The editor applies them as one undo step.', on: ['ed', 'ls', 'model', 'ui'], go: [['ed', 'ls'], ['ls', 'model'], ['ls', 'ui']] }
    ]
  });

  /* ---------------------------------------------------------------- which node? (3D) */
  FW3D.labs.push({
    id: 'which-node', lesson: 'envmanagers', kicker: '3D lab · PATH and shims', title: 'Which node will run?',
    brief: 'The project needs Node 20 (it uses the built-in fetch). The laptop also has an old system Node 16. Follow how the shell picks one, and what happens when PATH has the old one first.',
    stats: ['Command', 'Now at', 'Result'],
    stations: [
      { id: 'term', name: 'SHELL', sub: '$ node app.js', color: C.walnut, model: 'terminal', x: -10, z: 0 },
      { id: 'path', name: 'PATH', sub: 'folders, left to right', color: C.mustard, model: 'sign', x: -5, z: 0 },
      { id: 'shim', name: 'NVM NODE', sub: '~/.nvm/…/bin first?', color: C.teal, model: 'gate', x: 0, z: -3.2 },
      { id: 'sys', name: 'SYSTEM NODE', sub: '/usr/local/bin · v16', color: C.sand, model: 'box', x: 0, z: 3.6 },
      { id: 'rc', name: '.nvmrc', sub: '20', color: C.plum, model: 'book', x: 0, z: -7 },
      { id: 'v20', name: 'NODE v20', sub: 'has fetch()', color: C.moss, model: 'node', x: 5, z: -3.2 },
      { id: 'app', name: 'YOUR APP', sub: 'app.js · fetch(url)', color: C.persimmon, model: 'server', x: 10, z: 0 }
    ],
    tracks: [['term', 'path'], ['path', 'shim'], ['path', 'sys'], ['rc', 'shim'], ['shim', 'v20'], ['v20', 'app'], ['sys', 'app']],
    code: [
      { f: '.nvmrc' }, { id: 'r1', t: '20' },
      { f: '~/.zshrc' },
      { id: 'z1', t: 'export NVM_DIR="$HOME/.nvm"\nsource "$NVM_DIR/nvm.sh"   <c># adds nvm\'s node to PATH</c>' },
      { id: 'z2', t: 'export PATH="/usr/local/bin:$PATH"  <c># puts the old node FIRST</c>' },
      { f: 'app.js' }, { id: 'a1', t: "const res = await fetch('https://api.example.com/rates'); <c>// global fetch: Node 18+</c>" },
      { f: 'terminal' }, { id: 't1', t: '$ nvm use     <c># reads .nvmrc</c>' }, { id: 't2', t: '$ node app.js' }
    ],
    scenarios: [
      { key: 'nvm', label: 'nvm first in PATH', tone: 'ok', item: 'node app.js', hide: [], steps: [
        { at: 'term', pk: 'req', title: 'You run a command', text: 'You type <code>nvm use</code>, then <code>node app.js</code>. The shell must find a program called <code>node</code>.', lines: ['t1', 't2'] },
        { at: 'rc', pk: 'req', title: 'nvm reads the version file', text: '<code>nvm use</code> found <code>.nvmrc</code> in the project and put Node 20\'s folder at the <b>front</b> of PATH for this shell.', lines: ['r1', 't1'] },
        { at: 'path', pk: 'req', title: 'The shell searches PATH', text: 'It checks each folder in PATH from left to right. The first folder is <code>~/.nvm/versions/node/v20.11.1/bin</code>.', lines: ['z1'] },
        { at: 'shim', pk: 'req', title: 'First match wins', text: 'There is a <code>node</code> there, so the search stops. The system Node 16 further along PATH is never looked at.' },
        { at: 'v20', pk: 'req', title: 'Node 20 runs your file', text: 'Node 20 has a global <code>fetch</code>, so the first line of <code>app.js</code> works.', lines: ['a1'] },
        { at: 'app', pk: 'res', tag: 'v20.11.1', result: 'rates loaded', title: 'It works', text: '<code>which node</code> would print the nvm path. When something is odd, that is the first command to run.' }
      ] },
      { key: 'system', label: 'Old node first in PATH', tone: 'bad', item: 'node app.js', bad: ['z2'], steps: [
        { at: 'term', pk: 'req', title: 'Same command', text: 'Someone added <code>export PATH="/usr/local/bin:$PATH"</code> to <code>~/.zshrc</code> while installing another tool. It runs <b>after</b> nvm, so <code>/usr/local/bin</code> is now first.', lines: ['z2', 't2'] },
        { at: 'path', pk: 'warn', tag: '/usr/local/bin first', title: 'The search order changed', text: 'PATH is searched left to right, and the old folder is now on the left.', lines: ['z2'] },
        { at: 'sys', pk: 'req', title: 'The old node wins', text: 'The shell finds <code>/usr/local/bin/node</code> (version 16) and stops looking. The nvm folder is never reached.' },
        { at: 'app', pk: 'stuck', title: 'Node 16 has no global fetch', text: 'The first line calls <code>fetch</code>, which Node 16 does not have.', lines: ['a1'],
          pop: { kind: 'red', t: 'Flow broken: ReferenceError: fetch is not defined', p: 'The wrong Node ran. Run which node to see it, then remove the PATH line (or move it before nvm) and open a new terminal.', fix: 'nvm', fixStep: 0 } }
      ] },
      { key: 'nofile', label: 'No .nvmrc', tone: 'warn', item: 'node app.js', hide: ['rc'], steps: [
        { at: 'term', pk: 'req', title: 'A project without a version file', text: 'A teammate clones the repo. There is no <code>.nvmrc</code>, so <code>nvm use</code> has nothing to read.', lines: ['t1'] },
        { at: 'shim', pk: 'warn', tag: 'default: v18', title: 'nvm uses its default', text: 'nvm falls back to whatever default the teammate set months ago: Node 18.' },
        { at: 'app', pk: 'warn', tag: 'works… today', title: 'It runs, for now', text: 'Node 18 has fetch, so it works. But CI uses 22 and production 20: three versions, three behaviours.',
          pop: { kind: 'warn', t: 'Risky: everyone runs a different Node', p: 'Commit a .nvmrc (or .tool-versions) and point CI at the same file, so laptops, CI and production agree.', fix: 'nvm', fixStep: 0 } }
      ] }
    ]
  });
})();
