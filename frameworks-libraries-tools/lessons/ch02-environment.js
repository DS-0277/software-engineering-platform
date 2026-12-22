// Frameworks, Libraries & Tools · Chapter 2 · Your development environment
window.LESSONS.push({
  id: 'shell',
  title: 'The terminal and the shell',
  summary: 'What the terminal, the shell and a command really are, how paths and the PATH variable work, and the twenty commands every framework tutorial assumes you know.',
  sections: [
    { heading: 'The problem', html: `<p>Almost every framework starts with a line like <code>npx create-next-app@latest</code>, <code>pip install fastapi</code> or <code>./gradlew assembleDebug</code>. Tutorials assume you know where to type it, which folder you are in, why <code>command not found</code> appears, and what <code>export</code> did. Without a mental model of the shell, every setup step is copy and paste followed by confusion.</p>` },
    { heading: 'How it works', html: `<ul><li>The <b>terminal</b> (Terminal.app, Windows Terminal, the panel in VS Code) is just a window that shows text and sends your keystrokes.</li><li>The <b>shell</b> (zsh on macOS, bash on most Linux, PowerShell on Windows) is the program inside it that reads a line, works out what you meant and starts programs.</li><li>A <b>command</b> is usually a program on disk: <code>git</code>, <code>node</code>, <code>python3</code>. A few are <b>built-ins</b> of the shell itself: <code>cd</code>, <code>export</code>, <code>echo</code>.</li><li>Every shell has a <b>current working directory</b>. Relative paths like <code>src/app.js</code> start there; absolute paths start at <code>/</code>; <code>~</code> means your home folder; <code>..</code> means the parent.</li><li>When you type <code>node</code>, the shell searches the folders listed in the <b>PATH</b> environment variable, left to right, and runs the first <code>node</code> it finds. <code>which node</code> tells you which one won.</li></ul><p>Try it in the terminal lab: move around, create files, set a variable and ask the shell where a program lives.</p>` },
    { heading: 'Under the hood', html: `<p>When you press Enter, the shell splits the line into words, expands variables (<code>$HOME</code>), wildcards (<code>*.js</code>) and <code>~</code>, then handles redirections: <code>&gt;</code> writes a program's output to a file, <code>&gt;&gt;</code> appends, <code>|</code> pipes one program's output into the next. It then <b>forks</b> a child process and <b>execs</b> the program with the arguments and a copy of the <b>environment variables</b>. That is why <code>export NODE_ENV=production</code> affects programs started afterwards, but a program can never change its parent shell's variables, and why closing the terminal loses them.</p><p>Every program ends with an <b>exit code</b>: 0 means success, anything else is failure. <code>&amp;&amp;</code> runs the next command only on success; scripts, CI and Git hooks all rely on exit codes. Startup files such as <code>~/.zshrc</code> run when a shell starts, which is where tools like nvm add themselves to PATH.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ pwd
/Users/dara
$ cd projects &amp;&amp; mkdir shop &amp;&amp; cd shop
$ echo "PORT=3000" &gt; .env          # create a file
$ ls -a
.  ..  .env
$ export NODE_ENV=development       # for programs started from now on
$ which node
/Users/dara/.nvm/versions/node/v20.11.1/bin/node
$ node -e "console.log(process.env.NODE_ENV)"
development
$ npm test &amp;&amp; git push             # push only if the tests pass</code></pre>` },
    { heading: 'In real tools', html: `<p>macOS uses zsh, Linux bash, Windows PowerShell (or bash inside WSL, the Windows Subsystem for Linux, which most web developers on Windows use). Useful extras: <code>fzf</code> (fuzzy finder), <code>ripgrep</code> (<code>rg</code>, fast search), <code>tldr</code> (short man pages), Oh My Zsh or Starship (prompts showing Git branch and Node version). VS Code, JetBrains IDEs, Xcode and Android Studio all embed a terminal so you can stay in one window.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Running a command in the wrong folder (<code>npm install</code> in your home folder creates a stray <code>node_modules</code>).</li><li>Editing <code>~/.zshrc</code> and expecting open terminals to notice: open a new one or <code>source ~/.zshrc</code>.</li><li>Pasting commands with <code>sudo</code> you do not understand, or using <code>sudo npm install -g</code> and breaking permissions.</li><li>Typing secrets on the command line, where they stay in shell history.</li><li><code>rm -rf</code> with a variable that turned out empty.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Run <code>pwd</code> and <code>ls</code> before any command that writes files.</li><li>When a command is "not found" or the wrong version, run <code>which</code> and <code>echo $PATH</code> first.</li><li>Put project commands in scripts (<code>package.json</code> scripts, a <code>Makefile</code>) instead of remembering long lines.</li><li>Use <code>&amp;&amp;</code> so later steps stop on failure.</li><li>Keep secrets in <code>.env</code> files that Git ignores, not in history.</li></ol>` }
  ],
  recap: [
    'The terminal shows text; the shell interprets your commands.',
    'Relative paths start at the current directory; ~ is home; .. is the parent.',
    'PATH is searched left to right; which shows the winner.',
    'Programs inherit exported environment variables, never the other way round.',
    'Exit code 0 means success, and && relies on it.'
  ],
  exercises: [
    {
      id: 'shell-path', title: 'Resolve a path like the shell',
      instructions: '<p>Write <code>resolvePath(cwd, input, home)</code>. <code>cwd</code> is an absolute path like <code>/Users/dara/shop</code>. Handle absolute inputs, <code>~</code> and <code>~/x</code>, <code>.</code>, <code>..</code> (never above <code>/</code>) and repeated slashes. Return a clean absolute path with no trailing slash (except <code>/</code> itself).</p>',
      starter: `function resolvePath(cwd, input, home) {
  // 1. choose a starting point: '/', home, or cwd
  // 2. walk the parts: skip '' and '.', pop on '..'
}

console.log(resolvePath('/Users/dara/shop', '../notes/./todo.md', '/Users/dara'));`,
      solution: `function resolvePath(cwd, input, home) {
  let start = cwd;
  let rest = input;
  if (input.startsWith('/')) { start = '/'; }
  else if (input === '~' || input.startsWith('~/')) { start = home; rest = input.slice(1); }
  const parts = start.split('/').filter(Boolean);
  for (const p of rest.split('/')) {
    if (p === '' || p === '.') continue;
    if (p === '..') parts.pop(); else parts.push(p);
  }
  return '/' + parts.join('/');
}

console.log(resolvePath('/Users/dara/shop', '../notes/./todo.md', '/Users/dara'));`,
      tests: `
        test('relative', () => assertEqual(resolvePath('/a/b', 'c/d', '/h'), '/a/b/c/d'));
        test('parent', () => assertEqual(resolvePath('/Users/dara/shop', '../notes/./todo.md', '/Users/dara'), '/Users/dara/notes/todo.md'));
        test('absolute', () => assertEqual(resolvePath('/a', '/etc//hosts', '/h'), '/etc/hosts'));
        test('home', () => assertEqual(resolvePath('/tmp', '~/x', '/Users/dara'), '/Users/dara/x'));
        test('tilde alone', () => assertEqual(resolvePath('/tmp', '~', '/Users/dara'), '/Users/dara'));
        test('never above root', () => assertEqual(resolvePath('/a', '../../..', '/h'), '/'));
      `,
      hint: 'Split into parts, filter empty strings, then push or pop.'
    },
    {
      id: 'shell-which', title: 'Write which',
      instructions: '<p>Write <code>which(cmd, path, files)</code>. <code>path</code> is a PATH string like <code>"/a/bin:/usr/bin"</code>. <code>files</code> is an array of existing executable paths. Return the first <code>dir + "/" + cmd</code> that exists, searching PATH left to right, or <code>null</code>.</p>',
      starter: `function which(cmd, path, files) {

}

console.log(which('node', '/Users/dara/.nvm/v20/bin:/usr/local/bin', ['/usr/local/bin/node', '/Users/dara/.nvm/v20/bin/node']));`,
      solution: `function which(cmd, path, files) {
  for (const dir of path.split(':')) {
    if (!dir) continue;
    const full = dir.replace(/\\/$/, '') + '/' + cmd;
    if (files.includes(full)) return full;
  }
  return null;
}

console.log(which('node', '/Users/dara/.nvm/v20/bin:/usr/local/bin', ['/usr/local/bin/node', '/Users/dara/.nvm/v20/bin/node']));`,
      tests: `
        test('first match wins', () => assertEqual(which('node', '/n/bin:/usr/local/bin', ['/usr/local/bin/node', '/n/bin/node']), '/n/bin/node'));
        test('later folder', () => assertEqual(which('git', '/n/bin:/usr/bin', ['/usr/bin/git']), '/usr/bin/git'));
        test('not found', () => assertEqual(which('deno', '/usr/bin', ['/usr/bin/git']), null));
        test('order matters', () => assertEqual(which('python3', '/usr/bin:/opt/py/bin', ['/opt/py/bin/python3', '/usr/bin/python3']), '/usr/bin/python3'));
      `,
      hint: 'path.split(":") gives the folders in search order.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'shell-export', title: 'Where did my variable go?',
      instructions: '<p>You ran <code>NODE_ENV=production</code> (no export) in one terminal tab, then <code>npm start</code> in a second tab. The app says NODE_ENV is undefined. Why?</p>',
      options: [
        { text: 'The variable was never exported, and the second tab is a different shell anyway.', why: 'Unexported variables stay in the shell; each tab is its own process with its own environment.' },
        { text: 'npm deletes environment variables.', why: 'npm passes the environment through.' },
        { text: 'NODE_ENV only works on Linux.', why: 'It works everywhere; it is just a variable.' }
      ],
      answer: 0, hint: 'Two separate shells, and a missing export.'
    }
  ],
  quiz: [
    { q: 'Which program interprets what you type?', options: ['The terminal', 'The shell', 'The kernel'], answer: 1, explain: 'zsh, bash or PowerShell.' },
    { q: 'You type node. Which node runs?', options: ['The newest installed', 'The first one found in PATH order', 'A random one'], answer: 1, explain: 'which node shows it.' },
    { q: 'What does > do in echo hi > a.txt?', options: ['Compares', 'Writes the output to a.txt, replacing it', 'Appends'], answer: 1, explain: '>> appends.' },
    { q: 'Why can\'t a script change its parent shell\'s directory?', options: ['It runs as a child process with its own copy', 'Scripts are read-only', 'It can'], answer: 0, explain: 'Children never change their parent.' },
    { q: 'npm test && git push pushes when:', options: ['Always', 'Only when npm test exits with 0', 'Only when it fails'], answer: 1, explain: '&& requires success.' }
  ],
  project: {
    id: 'shell-project', title: 'A new laptop, day one', kind: 'decision',
    instructions: '<p>You get a fresh laptop and must run a Node and Python project by lunch. Write the terminal setup plan: shell, package managers, where tools go on PATH, and how you will check each step.</p>',
    prompts: [{ label: 'Install steps in order.', rows: 5 }, { label: 'How you check each tool and version.', rows: 3 }],
    checklist: ['Uses a version manager rather than one system install.', 'Mentions PATH and shell startup files.', 'Checks with which and --version.', 'Avoids sudo for package installs.', 'Keeps secrets out of history.'],
    model: '<p>macOS: install Homebrew; install git, fnm (Node versions) and uv or pyenv (Python). fnm and pyenv add lines to <code>~/.zshrc</code> so their shims come first in PATH; open a new terminal. <code>fnm install 20</code>, <code>uv python install 3.12</code>. Check: <code>which node</code> points into the fnm folder, <code>node --version</code> shows v20, <code>which python3</code> into pyenv/uv. Clone the repo, <code>cp .env.example .env</code>, fill secrets in an editor, not on the command line. Never use sudo for npm or pip.</p>',
    hint: 'Version managers, PATH order, then verify.'
  }
});

window.LESSONS.push({
  id: 'vscode',
  title: 'Editors and IDEs: VS Code, JetBrains, Xcode and Android Studio',
  summary: 'What an editor does for you and how: language servers, IntelliSense, refactoring, extensions and workspace settings, and when a full IDE such as IntelliJ, Xcode or Android Studio is the better tool.',
  sections: [
    { heading: 'The problem', html: `<p>Two developers fix the same bug. One reads files line by line and searches with Ctrl+F. The other jumps to the definition, sees every caller, renames a function across 40 files safely and runs one test from the gutter. The second is not smarter; they let the editor do the mechanical work. You will spend thousands of hours in an editor, so learning what it can do pays back fast.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>code editor</b> (VS Code, Sublime, Vim, Zed) edits text and gains language features through extensions.</li><li>An <b>IDE</b> (integrated development environment: IntelliJ IDEA, PyCharm, WebStorm, Xcode, Android Studio) bundles deep language support, a debugger, build tools, profilers and designers for one platform.</li><li>Most smart features come from a <b>language server</b>: a separate process that understands one language (TypeScript's <code>tsserver</code>, Pyright, rust-analyzer, SourceKit-LSP for Swift). The editor and server talk through the <b>Language Server Protocol (LSP)</b>, so one server works in many editors.</li><li>Features you should use daily: go to definition (F12), find all references, rename symbol (F2), quick fixes (Ctrl+. / Cmd+.), command palette (Ctrl+Shift+P / Cmd+Shift+P), multi-cursor, integrated terminal, Git panel and the debugger.</li></ul><p>Step through the workflow to see what happens between a keystroke and a red squiggle.</p>` },
    { heading: 'Under the hood', html: `<p>When you open a project, the editor starts the language server and sends it the files. Each keystroke sends a small change notification (<code>textDocument/didChange</code>). The server keeps a parsed, type-checked model in memory and sends back <b>diagnostics</b> (errors and warnings) without saving the file. Completion, hover and rename are requests: <code>textDocument/completion</code> returns suggestions based on the types at the cursor; <code>textDocument/rename</code> returns a list of edits across files, which the editor applies in one undoable step. That is why rename is safe and find-and-replace is not: the server knows which <code>save</code> is your function and which is some other one.</p><p>JetBrains IDEs build their own index rather than using LSP, which is why their refactorings are especially deep. Xcode and Android Studio add platform tools: interface previews, simulators and emulators, signing and profilers.</p>` },
    { heading: 'Worked example', html: `<p>A useful VS Code workspace for a team, checked into the repo:</p><pre><code>// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": { "source.fixAll.eslint": "explicit" },
  "typescript.tsdk": "node_modules/typescript/lib"
}
// .vscode/extensions.json
{ "recommendations": ["dbaeumer.vscode-eslint", "esbenp.prettier-vscode"] }</code></pre><p><code>typescript.tsdk</code> makes the editor use the project's TypeScript version, so the squiggles match what CI reports.</p>` },
    { heading: 'In real tools', html: `<p>Web and backend: VS Code (most popular), WebStorm, PyCharm, IntelliJ IDEA (Java, Kotlin, Spring). Apple platforms: Xcode is required to build and sign iOS apps. Android: Android Studio (built on IntelliJ). Flutter and React Native work well in VS Code or Android Studio. Remote development: VS Code Dev Containers and Remote SSH, GitHub Codespaces, JetBrains Gateway. AI assistants such as GitHub Copilot and Claude Code plug into the same editors.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using find-and-replace to rename code symbols.</li><li>Ignoring the editor's squiggles until CI fails.</li><li>Each developer with different formatter settings, so every diff is full of whitespace changes.</li><li>Installing dozens of extensions that slow the editor down or fight each other.</li><li>The editor using a global TypeScript or Python instead of the project's own.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Learn five shortcuts this week: palette, go to definition, references, rename, quick fix.</li><li>Commit shared workspace settings and recommended extensions.</li><li>Point the editor at the project's interpreter or SDK (venv, node_modules TypeScript, JDK).</li><li>Use an IDE where the platform expects it: Xcode for iOS, Android Studio for Android.</li><li>Keep extensions few and purposeful.</li></ol>` }
  ],
  recap: [
    'Editors edit text; IDEs bundle deep platform tools.',
    'Language servers provide completion, errors and refactoring through LSP.',
    'Rename symbol is safe because the server understands the code.',
    'Commit workspace settings so the team formats and lints the same way.',
    'Xcode and Android Studio are required for native mobile work.'
  ],
  exercises: [
    {
      id: 'vscode-fuzzy', title: 'A command palette matcher',
      instructions: '<p>Command palettes use fuzzy matching: every character of the query must appear in the label in order (case-insensitive), not necessarily next to each other. Write <code>fuzzyMatch(query, label)</code> returning true or false, and <code>filterCommands(query, labels)</code> returning the matching labels in their original order.</p>',
      starter: `function fuzzyMatch(query, label) {

}
function filterCommands(query, labels) {

}

console.log(filterCommands('fmt doc', ['Format Document', 'Fold All', 'Toggle Terminal', 'Format Selection']));`,
      solution: `function fuzzyMatch(query, label) {
  const q = query.toLowerCase(), l = label.toLowerCase();
  let i = 0;
  for (const ch of l) if (ch === q[i]) i++;
  return i === q.length;
}
function filterCommands(query, labels) {
  return labels.filter((l) => fuzzyMatch(query, l));
}

console.log(filterCommands('fmt doc', ['Format Document', 'Fold All', 'Toggle Terminal', 'Format Selection']));`,
      tests: `
        test('in order', () => assertEqual(fuzzyMatch('fmtdoc', 'Format Document'), true));
        test('case', () => assertEqual(fuzzyMatch('TT', 'toggle terminal'), true));
        test('out of order fails', () => assertEqual(fuzzyMatch('df', 'Format Document'), false));
        test('empty matches', () => assertEqual(fuzzyMatch('', 'x'), true));
        test('filter', () => assertEqual(filterCommands('fmt doc', ['Format Document', 'Fold All', 'Toggle Terminal', 'Format Selection']), ['Format Document']));
      `,
      hint: 'Walk the label once and advance a pointer into the query when characters match.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'vscode-who', title: 'Who does the work?',
      instructions: '<p>Sort each feature by what provides it.</p>',
      buckets: ['The editor itself', 'The language server', 'A platform IDE tool'],
      items: [
        { text: 'Multi-cursor editing', bucket: 'The editor itself', why: 'Pure text editing.' },
        { text: 'Red squiggle for a type error before saving', bucket: 'The language server', why: 'Diagnostics come from the server.' },
        { text: 'Rename a function in 40 files', bucket: 'The language server', why: 'It knows every reference.' },
        { text: 'iPhone simulator and SwiftUI preview', bucket: 'A platform IDE tool', why: 'Xcode.' },
        { text: 'Layout inspector for an Android screen', bucket: 'A platform IDE tool', why: 'Android Studio.' },
        { text: 'Split the window into two panes', bucket: 'The editor itself', why: 'Window management.' }
      ],
      hint: 'Does it need to understand the language, the platform, or only text?'
    }
  ],
  quiz: [
    { q: 'What does LSP let one language server do?', options: ['Run only in VS Code', 'Work in many editors', 'Compile faster'], answer: 1, explain: 'A shared protocol.' },
    { q: 'Why is "rename symbol" safer than find-and-replace?', options: ['It is faster', 'The server knows which identifiers are the same symbol', 'It ignores comments only'], answer: 1, explain: 'It edits references, not text matches.' },
    { q: 'Which IDE do you need to sign and ship an iOS app?', options: ['Android Studio', 'Xcode', 'Vim'], answer: 1, explain: 'Xcode holds Apple\'s toolchain.' },
    { q: 'Why commit .vscode/settings.json?', options: ['To share formatting and lint behaviour with the team', 'To store secrets', 'Git requires it'], answer: 0, explain: 'Consistent diffs.' },
    { q: 'Squiggles in the editor differ from CI. A likely cause?', options: ['The editor uses a different TypeScript or Python version', 'CI is broken', 'Fonts'], answer: 0, explain: 'Point it at the project version.' }
  ],
  project: {
    id: 'vscode-project', title: 'The team editor setup', kind: 'decision',
    instructions: '<p>Five developers on a React + Python API repo use different editors and keep arguing about formatting in code review. Propose the shared editor setup.</p>',
    prompts: [{ label: 'Files you add to the repo and why.', rows: 4 }, { label: 'How developers who use JetBrains or Vim stay consistent.', rows: 3 }],
    checklist: ['Formatter and linter configs live in the repo, not in editor settings.', 'Shared .vscode settings and recommended extensions.', 'Editor uses project-local tool versions.', 'An .editorconfig for basics.', 'CI enforces the same checks.'],
    model: '<p>Add <code>.prettierrc</code>, <code>eslint.config.js</code>, <code>pyproject.toml</code> with Ruff settings and an <code>.editorconfig</code> (indent, line endings). Add <code>.vscode/settings.json</code> (format on save, fix on save, project TypeScript, Python interpreter in <code>.venv</code>) and <code>extensions.json</code>. JetBrains and Vim users point their tools at the same config files; the rules live in the repo, not the editor. CI runs <code>prettier --check</code>, <code>eslint</code> and <code>ruff</code>, so nobody argues in review.</p>',
    hint: 'Configs in the repo; editors just read them.'
  }
});

window.LESSONS.push({
  id: 'debuggers',
  title: 'Debuggers: breakpoints, stepping and watching values',
  summary: 'How a debugger pauses a running program, what the call stack and scopes panels show, step over vs into vs out, conditional breakpoints and logpoints, and debugging in browsers, Node, Python and mobile.',
  sections: [
    { heading: 'The problem', html: `<p>A cart total is wrong by one item, sometimes. You add <code>console.log</code> lines, rerun, add more, rerun, and slowly lose an afternoon. A debugger lets you stop the program at exactly the right moment and look at every variable, the call stack and the code path, without changing the code.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>breakpoint</b> marks a line. When execution reaches it, the program <b>pauses</b> and the debugger shows the state.</li><li><b>Variables / scopes</b>: the local variables, the closure's variables and globals at that moment.</li><li><b>Call stack</b>: the chain of function calls that led here. Click a frame to see that function's variables.</li><li><b>Step over</b> runs the current line and stops at the next one. <b>Step into</b> enters the function called on this line. <b>Step out</b> finishes the current function and stops in its caller. <b>Continue</b> runs until the next breakpoint.</li><li><b>Watch expressions</b> are evaluated at every pause. <b>Conditional breakpoints</b> pause only when an expression is true (<code>item.qty === 0</code>). <b>Logpoints</b> print a message without pausing or editing code.</li></ul><p>Use the debugger widget below: step through the buggy cart total and watch <code>i</code> and <code>total</code> until you see the bug.</p>` },
    { heading: 'Under the hood', html: `<p>Runtimes expose a debugging protocol. Chrome and Node speak the <b>Chrome DevTools Protocol</b> (start Node with <code>--inspect</code>); Python's <code>debugpy</code> and many others speak the <b>Debug Adapter Protocol</b> (DAP), which VS Code uses for every language. The editor tells the runtime "pause at file X line Y"; the runtime marks the compiled instruction for that line and, when it is reached, stops the thread and answers questions about the stack and variables.</p><p><b>Source maps</b> (Chapter 5) connect the code that actually runs (bundled, transpiled JavaScript) to the files you wrote, so breakpoints in TypeScript work. Native platforms use LLDB (Xcode, Swift) and the Android Studio debugger (JDWP for Kotlin/Java).</p>` },
    { heading: 'Worked example', html: `<p>Debugging a Node script in VS Code:</p><pre><code>// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [{
    "type": "node", "request": "launch", "name": "Debug cart",
    "program": "\${workspaceFolder}/src/cart.js"
  }]
}</code></pre><p>Set a breakpoint inside the loop, press F5, watch <code>i</code> and <code>items.length</code>. On the last pass you see <code>i === items.length - 1</code> is never reached because the loop condition is <code>i &lt; items.length - 1</code>: an off-by-one. Python: <code>breakpoint()</code> in code or a "Python Debugger" launch config. Browser: the Sources panel, or the <code>debugger;</code> statement.</p>` },
    { heading: 'In real tools', html: `<p>Chrome and Firefox DevTools (Sources/Debugger panel), VS Code (Run and Debug), JetBrains debuggers (very strong evaluate-expression), <code>pdb</code> and <code>debugpy</code> for Python, Xcode with LLDB and the view debugger, Android Studio with the layout inspector, React DevTools and Vue DevTools for component state, Flutter DevTools.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Stepping line by line through library code: use step out, or mark library files as "skip" (VS Code <code>skipFiles</code>).</li><li>Breakpoints that never hit because the debugger is attached to a different process, or source maps are missing.</li><li>Leaving <code>debugger;</code> or <code>breakpoint()</code> in committed code (a linter rule catches it).</li><li>Debugging a timing bug and changing the timing by pausing.</li><li>Changing the code before you understand the cause.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Reproduce first, then pause just before the wrong value appears.</li><li>Form a hypothesis, then use the debugger to confirm or reject it.</li><li>Use conditional breakpoints and logpoints for loops and hot paths.</li><li>Write a failing test for the bug before fixing it (Chapter 7).</li><li>Keep a <code>launch.json</code> in the repo for common debug sessions.</li></ol>` }
  ],
  recap: [
    'A breakpoint pauses the program so you can inspect it.',
    'Step over, into and out move through code at different depths.',
    'The call stack shows how you got here; scopes show the values.',
    'Conditional breakpoints and logpoints avoid editing code.',
    'Debuggers talk to runtimes through protocols (CDP, DAP).'
  ],
  exercises: [
    {
      id: 'debug-fix', title: 'Find and fix the off-by-one',
      instructions: '<p>This <code>cartTotal(items)</code> is wrong. Each item is <code>{ price, qty }</code>. Fix it so it returns the sum of <code>price * qty</code> for every item. (In the widget above you can see what the debugger shows.)</p>',
      starter: `function cartTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length - 1; i++) {
    total += items[i].price * items[i].qty;
  }
  return total;
}

console.log(cartTotal([{ price: 5, qty: 2 }, { price: 3, qty: 1 }]));`,
      solution: `function cartTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price * items[i].qty;
  }
  return total;
}

console.log(cartTotal([{ price: 5, qty: 2 }, { price: 3, qty: 1 }]));`,
      tests: `
        test('two items', () => assertEqual(cartTotal([{ price: 5, qty: 2 }, { price: 3, qty: 1 }]), 13));
        test('one item', () => assertEqual(cartTotal([{ price: 4, qty: 3 }]), 12));
        test('empty', () => assertEqual(cartTotal([]), 0));
      `,
      hint: 'Which index does the loop never reach?'
    },
    {
      kind: 'scenario', type: 'order', id: 'debug-order', title: 'A debugging session in order',
      instructions: '<p>Put the steps of a good debugging session in order.</p>',
      items: ['Reproduce the bug reliably', 'Form a hypothesis about where it goes wrong', 'Set a breakpoint just before that point', 'Step and watch the values to confirm the cause', 'Write a failing test', 'Fix the code and see the test pass'],
      hint: 'You cannot test a hypothesis you have not formed, or fix a bug you cannot reproduce.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'debug-cond', title: 'The 900th iteration',
      instructions: '<p>A loop processes 1,000 orders and crashes only for the order with id <code>A-913</code>. What is the fastest way to inspect it?</p>',
      options: [
        { text: 'A conditional breakpoint: order.id === "A-913".', why: 'It pauses exactly once, at the right moment.' },
        { text: 'A normal breakpoint and press Continue 912 times.', why: 'Slow and error-prone.' },
        { text: 'Add console.log for every order.', why: 'A thousand lines to scroll through.' }
      ],
      answer: 0, hint: 'Pause only when something is true.'
    }
  ],
  quiz: [
    { q: 'Step into does what?', options: ['Runs to the next breakpoint', 'Enters the function called on the current line', 'Finishes the current function'], answer: 1, explain: 'Step out finishes a function.' },
    { q: 'What does the call stack show?', options: ['Memory usage', 'The chain of calls that led to this line', 'Network requests'], answer: 1, explain: 'Click frames to move up the chain.' },
    { q: 'A logpoint:', options: ['Pauses and logs', 'Logs a message without pausing or editing code', 'Deletes logs'], answer: 1, explain: 'Like console.log without a code change.' },
    { q: 'Breakpoints in TypeScript work in bundled code thanks to:', options: ['Source maps', 'Lockfiles', 'Linters'], answer: 0, explain: 'They map running code to your files.' },
    { q: 'Which protocol does VS Code use for most language debuggers?', options: ['LSP', 'DAP (Debug Adapter Protocol)', 'HTTP'], answer: 1, explain: 'LSP is for language features.' }
  ],
  project: {
    id: 'debug-project', title: 'The intermittent bug', kind: 'decision',
    instructions: '<p>Users report that the order confirmation page sometimes shows the previous customer\'s name. It happens in production, rarely. Plan your investigation with tools from this lesson.</p>',
    prompts: [{ label: 'Hypotheses, most likely first.', rows: 3 }, { label: 'How you reproduce and inspect it.', rows: 4 }],
    checklist: ['Lists hypotheses (shared state, caching, race).', 'Tries to reproduce locally with load or timing.', 'Uses logs and logpoints rather than pausing production.', 'Uses breakpoints locally once reproduced.', 'Ends with a regression test.'],
    model: '<p>Hypotheses: (1) module-level variable shared between requests on the server; (2) a CDN or HTTP cache caching a personalised page; (3) a race between two fetches on the client. Check response headers for <code>Cache-Control</code> first. Reproduce locally with two browser sessions sending requests at once (a small load script). Add structured logs with a request id rather than pausing production. Once reproduced, set a conditional breakpoint where the name is read and inspect where the value came from in the call stack. Fix (request-scoped state or <code>Cache-Control: private</code>) and add a test with two concurrent requests.</p>',
    hint: 'Shared state between requests is a classic.'
  }
});

window.LESSONS.push({
  id: 'envmanagers',
  title: 'Version and environment managers: nvm, pyenv, venv and dev containers',
  summary: 'Why "works on my machine" happens, how version managers switch Node, Python and Java per project with shims and PATH, how Python virtual environments isolate packages, and when to use dev containers.',
  sections: [
    { heading: 'The problem', html: `<p>Project A needs Node 18, project B needs Node 22. One Python project needs Django 4, another Django 5. A teammate's laptop has Python 3.9 from the operating system. Installing one global version of everything means every project eventually breaks another, and "works on my machine" becomes the most common sentence in standup.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>version manager</b> installs many versions of a runtime side by side and picks one per shell or per project: <b>nvm</b>, <b>fnm</b> or <b>Volta</b> for Node; <b>pyenv</b> or <b>uv</b> for Python; <b>SDKMAN!</b> for Java and Kotlin; <b>rbenv</b> for Ruby; <b>mise</b> or <b>asdf</b> for many languages at once.</li><li>Projects declare the version in a small file: <code>.nvmrc</code> or <code>.node-version</code>, <code>.python-version</code>, <code>.tool-versions</code>, or <code>"engines"</code> in package.json.</li><li>A <b>virtual environment</b> (Python <code>venv</code>) is a folder with its own <code>python</code> and <code>site-packages</code>, so each project has its own installed packages. Node does this by default: packages go into the project's <code>node_modules</code>.</li><li>A <b>dev container</b> (Docker) packages the whole toolchain, OS libraries included, so everyone and CI run identical environments.</li></ul><p>In the 3D lab, follow how the shell finds <code>node</code> through PATH and a shim, and what goes wrong when the system Node is first in line.</p>` },
    { heading: 'Under the hood', html: `<p>Version managers use one of two tricks. <b>PATH switching</b> (nvm): <code>nvm use 20</code> puts <code>~/.nvm/versions/node/v20.x/bin</code> at the front of PATH in this shell. <b>Shims</b> (pyenv, Volta, mise): a tiny <code>node</code> or <code>python</code> script sits first in PATH; when run, it looks for the nearest version file walking up from the current folder, then runs the real binary for that version. Shims switch automatically when you <code>cd</code> into a project.</p><p>A Python venv is simpler than it looks: <code>python -m venv .venv</code> copies or links the interpreter into <code>.venv/bin</code> and creates an empty <code>site-packages</code>. <code>source .venv/bin/activate</code> just puts <code>.venv/bin</code> first in PATH. Tools like uv and Poetry create and use the venv for you.</p>` },
    { heading: 'Worked example', html: `<pre><code># Node project
$ cat .nvmrc
20
$ nvm use            # reads .nvmrc
Now using node v20.11.1
$ node --version
v20.11.1

# Python project
$ python3.12 -m venv .venv
$ source .venv/bin/activate
(.venv) $ which python
/Users/dara/api/.venv/bin/python
(.venv) $ pip install fastapi    # goes into .venv only
(.venv) $ deactivate</code></pre><p>With uv the same is <code>uv venv</code> and <code>uv add fastapi</code>; with mise, one <code>.tool-versions</code> file pins node, python and java together.</p>` },
    { heading: 'In real tools', html: `<p>Node: nvm, fnm, Volta, Corepack (pins the package manager: pnpm or Yarn version). Python: pyenv, uv (fast, also manages Python versions and projects), Poetry, conda (popular in data science). Java and Kotlin: SDKMAN!, plus the Gradle wrapper <code>./gradlew</code> which downloads the right Gradle. Apple: <code>xcode-select</code> and Xcodes for multiple Xcode versions. Containers: VS Code Dev Containers (<code>.devcontainer/devcontainer.json</code>), GitHub Codespaces.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Installing packages with <code>sudo pip install</code> into the operating system's Python.</li><li>Forgetting to activate the venv, so <code>pip install</code> goes to the wrong place (tip: <code>python -m pip</code> always uses the python you meant).</li><li>No version file in the repo, so every developer and CI use something different.</li><li>Committing <code>.venv</code> or <code>node_modules</code> to Git.</li><li>Two version managers fighting for the front of PATH.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Commit a version file (<code>.nvmrc</code>, <code>.python-version</code>, <code>.tool-versions</code>) and use the same version in CI.</li><li>One venv per Python project, inside the project, ignored by Git.</li><li>Use wrappers (<code>./gradlew</code>, <code>./mvnw</code>) instead of global build tools.</li><li>Pin the package manager with Corepack's <code>packageManager</code> field.</li><li>Reach for a dev container when native libraries or many services make setup slow.</li></ol>` }
  ],
  recap: [
    'Version managers keep many runtime versions and choose one per project.',
    'They work by changing PATH or by shims that read a version file.',
    'A Python venv is a folder with its own interpreter and packages.',
    'Commit version files; ignore .venv and node_modules.',
    'Dev containers pin the whole toolchain, OS included.'
  ],
  exercises: [
    {
      id: 'env-nvmrc', title: 'Find the version file like a shim',
      instructions: '<p>Write <code>findVersion(dir, files, fallback)</code>. <code>files</code> maps paths to contents, for example <code>{ "/home/dara/shop/.nvmrc": "20" }</code>. Starting at <code>dir</code>, look for <code>dir + "/.nvmrc"</code>, then the parent folder, and so on up to <code>/</code> (check <code>"/.nvmrc"</code> last). Return the trimmed content of the first file found, or <code>fallback</code>.</p>',
      starter: `function findVersion(dir, files, fallback) {

}

console.log(findVersion('/home/dara/shop/src', { '/home/dara/shop/.nvmrc': '20\\n' }, '18'));`,
      solution: `function findVersion(dir, files, fallback) {
  let parts = dir.split('/').filter(Boolean);
  while (true) {
    const file = '/' + parts.concat('.nvmrc').join('/');
    if (file in files) return files[file].trim();
    if (!parts.length) return fallback;
    parts = parts.slice(0, -1);
  }
}

console.log(findVersion('/home/dara/shop/src', { '/home/dara/shop/.nvmrc': '20\\n' }, '18'));`,
      tests: `
        test('in a parent', () => assertEqual(findVersion('/home/dara/shop/src', { '/home/dara/shop/.nvmrc': '20\\n' }, '18'), '20'));
        test('nearest wins', () => assertEqual(findVersion('/a/b', { '/a/b/.nvmrc': '22', '/a/.nvmrc': '18' }, '16'), '22'));
        test('root file', () => assertEqual(findVersion('/x/y', { '/.nvmrc': '16' }, '20'), '16'));
        test('fallback', () => assertEqual(findVersion('/x/y', {}, '20'), '20'));
      `,
      hint: 'Loop: build the path, check it, then drop the last folder.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'env-pip', title: 'pip installed it, but import fails',
      instructions: '<p>You ran <code>pip install requests</code>, then <code>python app.py</code> says <code>ModuleNotFoundError: No module named \'requests\'</code>.</p>',
      options: [
        { text: 'pip and python are from different environments; activate the venv or use python -m pip.', why: 'pip installed into another interpreter\'s site-packages.' },
        { text: 'requests does not exist on PyPI.', why: 'It installed fine.' },
        { text: 'Python needs a restart of the computer.', why: 'No.' }
      ],
      answer: 0, hint: 'which pip vs which python.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'env-sort', title: 'Which tool pins what?',
      instructions: '<p>Sort each file by what it pins.</p>',
      buckets: ['Runtime version', 'Installed packages', 'Whole environment'],
      items: [
        { text: '.nvmrc', bucket: 'Runtime version', why: 'Node version.' },
        { text: '.python-version', bucket: 'Runtime version', why: 'Python version.' },
        { text: 'package-lock.json', bucket: 'Installed packages', why: 'Exact package versions.' },
        { text: 'uv.lock', bucket: 'Installed packages', why: 'Exact Python packages.' },
        { text: '.devcontainer/devcontainer.json', bucket: 'Whole environment', why: 'Image, tools and extensions.' },
        { text: 'Dockerfile for development', bucket: 'Whole environment', why: 'OS and toolchain.' }
      ],
      hint: 'Runtime, packages, or everything?'
    }
  ],
  quiz: [
    { q: 'How does a shim decide which version to run?', options: ['Randomly', 'It looks for the nearest version file from the current folder', 'Always the newest'], answer: 1, explain: 'That is why it switches on cd.' },
    { q: 'What does source .venv/bin/activate mainly do?', options: ['Installs Python', 'Puts .venv/bin first in PATH', 'Deletes old packages'], answer: 1, explain: 'That is most of it.' },
    { q: 'Which should you commit?', options: ['.venv/', '.nvmrc', 'node_modules/'], answer: 1, explain: 'Commit the version file, not installed files.' },
    { q: 'Why use ./gradlew instead of a global gradle?', options: ['It downloads the Gradle version the project expects', 'It is shorter', 'It is required by Git'], answer: 0, explain: 'Same version everywhere.' },
    { q: 'When is a dev container worth it?', options: ['Never', 'When native libraries and services make setup slow or inconsistent', 'Only for Python'], answer: 1, explain: 'It pins the whole environment.' }
  ],
  project: {
    id: 'env-project', title: 'End "works on my machine"', kind: 'decision',
    instructions: '<p>A team has a Node frontend, a Python API and a Kotlin Android app in one repo. New developers take two days to set up and CI uses different versions. Propose the environment setup.</p>',
    prompts: [{ label: 'Files you add and what each pins.', rows: 5 }, { label: 'How CI uses the same versions.', rows: 3 }],
    checklist: ['Pins Node, Python and Java versions in files.', 'Locks packages for each ecosystem.', 'Uses wrappers like ./gradlew.', 'CI reads the same files.', 'Considers a dev container and explains the trade-off.'],
    model: '<p>Add <code>.tool-versions</code> (mise) with node 20, python 3.12, java 17; <code>packageManager</code> in package.json for pnpm via Corepack; <code>uv.lock</code> for the API; the Gradle wrapper for Android. A <code>Makefile</code> with <code>make setup</code> runs <code>mise install</code>, <code>pnpm install</code>, <code>uv sync</code>. CI uses <code>actions/setup-node</code> with <code>node-version-file</code> and setup-python with <code>python-version-file</code>. Offer a dev container for web and API (Android stays native because of the emulator), so setup drops to one click.</p>',
    hint: 'Pin runtimes, lock packages, script the setup, reuse in CI.'
  }
});

window.LESSONS.push({
  id: 'configfiles',
  title: 'Config files: JSON, YAML, TOML, .env and dotfiles',
  summary: 'The formats every tool uses for configuration, where tools look for their config, how settings are layered from defaults to environment variables and flags, and how to keep secrets out of Git.',
  sections: [
    { heading: 'The problem', html: `<p>A fresh project folder can contain <code>package.json</code>, <code>tsconfig.json</code>, <code>.eslintrc</code>, <code>vite.config.ts</code>, <code>pyproject.toml</code>, <code>docker-compose.yml</code>, <code>.env</code>, <code>.gitignore</code> and <code>.editorconfig</code> before any real code is written. Which is which, which wins when two say different things, and which must never be committed?</p>` },
    { heading: 'How it works', html: `<ul><li><b>JSON</b>: strict, no comments (except JSONC in tsconfig and VS Code), used by <code>package.json</code>, <code>tsconfig.json</code>.</li><li><b>YAML</b>: indentation-based, comments allowed, used by GitHub Actions, Docker Compose, Kubernetes, Spring <code>application.yml</code>, Flutter <code>pubspec.yaml</code>.</li><li><b>TOML</b>: <code>key = value</code> with <code>[sections]</code>, used by <code>pyproject.toml</code>, Cargo, Gradle version catalogs (<code>libs.versions.toml</code>).</li><li><b>Code configs</b>: <code>vite.config.ts</code>, <code>eslint.config.js</code>, <code>next.config.js</code>, <code>build.gradle.kts</code> are programs that export settings, so they can compute values.</li><li><b>.env files</b>: <code>KEY=value</code> lines loaded into environment variables, mainly for secrets and per-machine settings.</li><li><b>Dotfiles</b>: files whose names start with a dot are hidden by <code>ls</code>; many tools look for them in the project root or your home folder.</li></ul><p>Most apps <b>layer</b> settings: built-in defaults, then a config file, then environment variables, then command-line flags; later layers win. Try the layering widget below.</p>` },
    { heading: 'Under the hood', html: `<p>Tools find their config by searching: ESLint, Prettier and TypeScript walk up from the file being processed to the nearest config; Git reads <code>.git/config</code>, then <code>~/.gitconfig</code>, then system config. YAML has surprises: <code>no</code>, <code>off</code> and <code>yes</code> can become booleans in older parsers ("the Norway problem": country code <code>NO</code> becomes <code>false</code>), and a tab character is an error. Quoting strings avoids most of it.</p><p>The <b>Twelve-Factor App</b> rule "store config in the environment" is why frameworks read <code>process.env</code>, <code>os.environ</code> or Spring properties: the same build runs in development, staging and production with different variables. <code>.env</code> loaders (dotenv, python-dotenv, Vite, Next.js) never overwrite a variable that is already set, so real environment variables win over the file.</p>` },
    { heading: 'Worked example', html: `<pre><code># pyproject.toml (TOML)
[project]
name = "shop-api"
requires-python = ">=3.12"
dependencies = ["fastapi>=0.110"]

# .github/workflows/test.yml (YAML)
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

# .env (never committed)          # .env.example (committed)
DATABASE_URL=postgres://...        DATABASE_URL=
STRIPE_KEY=sk_live_...             STRIPE_KEY=</code></pre><p>Then <code>PORT=8080 npm start</code> overrides <code>PORT=3000</code> from <code>.env</code> for one run.</p>` },
    { heading: 'In real tools', html: `<p>Node: dotenv, <code>node --env-file=.env</code> (built in since Node 20.6), Vite exposes only <code>VITE_*</code> variables to browser code, Next.js only <code>NEXT_PUBLIC_*</code>. Python: pydantic-settings, python-dotenv. Spring Boot: <code>application.yml</code> plus profiles (<code>application-prod.yml</code>) and env vars like <code>SPRING_DATASOURCE_URL</code>. Mobile: Xcode <code>.xcconfig</code> files and build settings, Android <code>gradle.properties</code> and <code>BuildConfig</code> fields. Secrets in production come from a secret manager, not files.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Committing <code>.env</code> with real keys. Once pushed, the key must be rotated, even if you delete the file.</li><li>Putting secrets in frontend environment variables: anything bundled into the browser is public.</li><li>A YAML indentation slip that silently moves a key to another section.</li><li>Comments in strict JSON files.</li><li>Five sources of config and nobody knows which wins.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Commit <code>.env.example</code> with every key and no values; ignore <code>.env</code>.</li><li>Validate config at startup and fail fast with a clear message.</li><li>Document the layering order: defaults &lt; file &lt; environment &lt; flags.</li><li>Quote YAML strings that look like booleans or numbers.</li><li>Keep production secrets in a secret manager and rotate any leaked key at once.</li></ol>` }
  ],
  recap: [
    'JSON is strict, YAML is indentation-based, TOML is key = value with sections.',
    'Code configs (vite.config.ts) can compute settings.',
    'Settings usually layer: defaults, file, environment, flags; later wins.',
    '.env holds per-machine secrets and is never committed.',
    'Anything shipped to the browser is public.'
  ],
  exercises: [
    {
      id: 'config-env', title: 'Parse a .env file',
      instructions: '<p>Write <code>parseEnv(text)</code> returning an object. Rules: one <code>KEY=value</code> per line; ignore blank lines and lines starting with <code>#</code>; trim spaces around key and value; strip one pair of matching surrounding quotes (<code>"</code> or <code>\'</code>); only the first <code>=</code> splits (values may contain <code>=</code>).</p>',
      starter: `function parseEnv(text) {

}

console.log(parseEnv('# db\\nDATABASE_URL=postgres://u:p@h/db?ssl=true\\nNAME = "Dara Shop"\\n'));`,
      solution: `function parseEnv(text) {
  const out = {};
  for (const raw of text.split('\\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value[value.length - 1] === value[0]) value = value.slice(1, -1);
    out[key] = value;
  }
  return out;
}

console.log(parseEnv('# db\\nDATABASE_URL=postgres://u:p@h/db?ssl=true\\nNAME = "Dara Shop"\\n'));`,
      tests: `
        test('basic', () => assertEqual(parseEnv('A=1\\nB=two'), { A: '1', B: 'two' }));
        test('comments and blanks', () => assertEqual(parseEnv('# c\\n\\nA=1'), { A: '1' }));
        test('equals in value', () => assertEqual(parseEnv('URL=a=b=c'), { URL: 'a=b=c' }));
        test('quotes and spaces', () => assertEqual(parseEnv('NAME = "Dara Shop"\\nX=\\'y\\''), { NAME: 'Dara Shop', X: 'y' }));
      `,
      hint: 'indexOf("=") finds the first equals sign.'
    },
    {
      id: 'config-layer', title: 'Layer config sources',
      instructions: '<p>Write <code>resolveConfig(defaults, file, env, flags)</code>. All four are flat objects. Later sources win, but ignore values that are <code>undefined</code>. Environment values are strings: convert <code>"true"</code>/<code>"false"</code> to booleans and digit-only strings to numbers.</p>',
      starter: `function resolveConfig(defaults, file, env, flags) {

}

console.log(resolveConfig({ port: 3000, debug: false }, { port: 4000 }, { debug: 'true' }, { port: 5000 }));`,
      solution: `function resolveConfig(defaults, file, env, flags) {
  const conv = (v) => v === 'true' ? true : v === 'false' ? false : /^\\d+$/.test(v) ? Number(v) : v;
  const out = {};
  for (const [src, isEnv] of [[defaults, false], [file, false], [env, true], [flags, false]]) {
    for (const k of Object.keys(src || {})) {
      if (src[k] === undefined) continue;
      out[k] = isEnv ? conv(src[k]) : src[k];
    }
  }
  return out;
}

console.log(resolveConfig({ port: 3000, debug: false }, { port: 4000 }, { debug: 'true' }, { port: 5000 }));`,
      tests: `
        test('flags win', () => assertEqual(resolveConfig({ port: 3000, debug: false }, { port: 4000 }, { debug: 'true' }, { port: 5000 }), { port: 5000, debug: true }));
        test('env numbers', () => assertEqual(resolveConfig({ port: 3000 }, {}, { port: '8080' }, {}), { port: 8080 }));
        test('undefined ignored', () => assertEqual(resolveConfig({ a: 1 }, { a: undefined }, {}, {}), { a: 1 }));
        test('strings stay', () => assertEqual(resolveConfig({}, {}, { host: 'db.local' }, {}), { host: 'db.local' }));
      `,
      hint: 'Loop over the sources in order and overwrite.'
    }
  ],
  quiz: [
    { q: 'Which format is pyproject.toml?', options: ['YAML', 'TOML', 'JSON'], answer: 1, explain: 'key = value with [sections].' },
    { q: 'You committed .env with a live API key, then deleted it. What now?', options: ['Nothing: it is deleted', 'Rotate the key: it is in Git history', 'Rename the file'], answer: 1, explain: 'History keeps it forever.' },
    { q: 'Which usually wins?', options: ['Built-in default', 'Config file', 'Command-line flag'], answer: 2, explain: 'Most specific, latest layer.' },
    { q: 'Why does Vite only expose VITE_* variables to browser code?', options: ['To keep server secrets out of the public bundle', 'For speed', 'Naming style'], answer: 0, explain: 'Bundled code is public.' },
    { q: 'What is the YAML "Norway problem"?', options: ['NO can become the boolean false', 'Tabs are allowed', 'YAML is slow'], answer: 0, explain: 'Quote such strings.' }
  ],
  project: {
    id: 'config-project', title: 'Config for three environments', kind: 'decision',
    instructions: '<p>A FastAPI service runs locally, in staging and in production. It needs a database URL, a Stripe key, a log level and a feature flag. Design how config is stored and loaded.</p>',
    prompts: [{ label: 'Where each setting lives in each environment.', rows: 5 }, { label: 'How the app loads and validates it.', rows: 3 }],
    checklist: ['Secrets never committed; .env.example committed.', 'Environment variables override files.', 'Validation at startup with clear errors.', 'Production secrets from a secret manager.', 'Non-secret defaults in code or a committed file.'],
    model: '<p>Defaults (log level INFO, flag off) in a pydantic-settings <code>Settings</code> class. Locally, <code>.env</code> (ignored) holds a local database URL and a Stripe test key; <code>.env.example</code> lists all keys. Staging and production inject environment variables from the platform\'s secret manager; nothing is in files there. The app builds <code>Settings()</code> at startup; a missing <code>DATABASE_URL</code> stops it with "DATABASE_URL is required". Log level and flag can be overridden per environment with variables.</p>',
    hint: 'Defaults in code, secrets in the environment, validate on boot.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'You type python3 and get the wrong version. What do you check first?', options: ['which python3 and your PATH', 'Reinstall the OS', 'The project README'], answer: 0, explain: 'PATH order decides.' },
  { q: 'Which editor feature relies on a language server?', options: ['Rename symbol across files', 'Split panes', 'Changing the font'], answer: 0, explain: 'It must understand the code.' },
  { q: 'Step out in a debugger:', options: ['Finishes the current function and stops in its caller', 'Leaves the debugger', 'Skips the next line'], answer: 0, explain: 'Back up one stack frame.' },
  { q: 'What does a Python virtual environment isolate?', options: ['Installed packages (and the interpreter used)', 'The operating system', 'Git history'], answer: 0, explain: 'Each project gets its own site-packages.' },
  { q: 'Where should a production database password live?', options: ['In a committed config file', 'In an environment variable fed by a secret manager', 'In frontend code'], answer: 1, explain: 'Never in Git or the browser.' }
);
