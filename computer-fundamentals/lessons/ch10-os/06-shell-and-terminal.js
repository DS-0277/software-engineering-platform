(function () {
  window.LESSONS.push({
    id: 'shell-and-terminal',
    title: 'The Shell and the Terminal',
    summary: 'Talking to the OS in text: the difference between a terminal and a shell (bash, zsh, PowerShell), why the command line is still worth knowing, the basic commands for moving around and handling files, arguments and options, pipes and redirection, environment variables and PATH, running scripts, and staying safe with powerful commands.',
    sections: [
      {
        heading: 'Terminal and shell',
        html: `
          <p>A <b>shell</b> is the program that reads your commands and asks the OS to run them. The desktop (Finder, Explorer) is a graphical shell; a <b>command-line shell</b> takes typed text:</p>
          <ul>
            <li><b>zsh</b>: the default on macOS.</li>
            <li><b>bash</b>: the classic on Linux.</li>
            <li><b>PowerShell</b>: modern Windows (the older <b>cmd</b> still exists).</li>
          </ul>
          <p>A <b>terminal</b> is the window that shows the shell: Terminal or iTerm on Mac, Windows Terminal, GNOME Terminal on Linux. The terminal handles drawing text and reading keys; the shell does the work.</p>
          <p>Why use text when there are windows? Commands are precise, can be repeated, combined and saved as <b>scripts</b>, work over a network on servers that have no screen, and are how most developer tools (git, npm, compilers, cloud tools) are used.</p>`
      },
      {
        heading: 'Moving around and handling files',
        html: `
          <p>The shell always has a <b>current folder</b> (lesson 4). Core commands on macOS and Linux (PowerShell accepts most of these names too):</p>
          <table class="tbl">
            <tr><th>Command</th><th>Does</th></tr>
            <tr><td><code>pwd</code></td><td>Print the current folder</td></tr>
            <tr><td><code>ls</code> (<code>ls -la</code>)</td><td>List files (all, with details)</td></tr>
            <tr><td><code>cd folder</code>, <code>cd ..</code>, <code>cd ~</code></td><td>Change folder</td></tr>
            <tr><td><code>mkdir name</code></td><td>Make a folder</td></tr>
            <tr><td><code>cp a b</code>, <code>mv a b</code></td><td>Copy, move or rename</td></tr>
            <tr><td><code>rm file</code></td><td>Delete (no Bin: it is gone)</td></tr>
            <tr><td><code>cat file</code>, <code>less file</code></td><td>Show a file</td></tr>
            <tr><td><code>grep word file</code></td><td>Find lines containing a word</td></tr>
          </table>
          <p>A command line has a <b>command</b>, then <b>options</b> (flags, usually starting with <code>-</code> or <code>--</code>) and <b>arguments</b>: in <code>ls -l Documents</code>, <code>ls</code> is the command, <code>-l</code> an option, <code>Documents</code> an argument. <kbd>Tab</kbd> completes names, <kbd>↑</kbd> recalls earlier commands, and <code>man ls</code> or <code>ls --help</code> explains a command.</p>`
      },
      {
        heading: 'Pipes and redirection',
        html: `
          <p>Every process has three standard streams: <b>stdin</b> (input), <b>stdout</b> (output) and <b>stderr</b> (errors). The shell can connect them:</p>
          <ul>
            <li><code>command &gt; file.txt</code> writes the output to a file (replacing it); <code>&gt;&gt;</code> appends.</li>
            <li><code>command &lt; file.txt</code> feeds a file in as input.</li>
            <li><code>a | b</code> is a <b>pipe</b>: a\'s output becomes b\'s input.</li>
          </ul>
          <p>Pipes let small tools combine into powerful ones: <code>cat access.log | grep "404" | wc -l</code> counts lines in a log containing 404. Each program does one job well; the shell connects them. This is the Unix philosophy.</p>`,
        examples: [
          {
            code: `// A tiny pipeline: each "command" is a function from lines to lines
const log = ['GET / 200', 'GET /about 404', 'POST /login 200', 'GET /old 404', 'GET /img 404'];
const grep = (word) => (lines) => lines.filter((l) => l.includes(word));
const wc = () => (lines) => [String(lines.length)];
const pipe = (input, ...cmds) => cmds.reduce((data, cmd) => cmd(data), input);
console.log(pipe(log, grep('404')));          // like: cat log | grep 404
console.log(pipe(log, grep('404'), wc()));    // like: cat log | grep 404 | wc -l`
          }
        ]
      },
      {
        heading: 'Environment variables and PATH',
        html: `
          <p>Every process carries a set of <b>environment variables</b>: named text settings passed down from its parent. <code>HOME</code> is your home folder, <code>USER</code> your name, <code>LANG</code> your language. See one with <code>echo $HOME</code> (PowerShell: <code>$env:HOME</code>), set one with <code>export NAME=value</code>.</p>
          <p>The most important is <b>PATH</b>: a list of folders separated by <code>:</code> (<code>;</code> on Windows). When you type <code>git</code>, the shell searches each PATH folder in order for a program called <code>git</code> and runs the first one it finds. "Command not found" usually means the program is not installed, or its folder is not on PATH. <code>which git</code> (or <code>where git</code> on Windows) shows which one would run.</p>
          <p>Apps read settings and secrets such as API keys from environment variables, which keeps them out of the code.</p>`
      },
      {
        heading: 'Scripts and safety',
        html: `
          <p>A <b>shell script</b> is a text file of commands. Start it with <code>#!/bin/bash</code> (the "shebang"), make it executable with <code>chmod +x backup.sh</code> and run it with <code>./backup.sh</code>. The <code>./</code> is needed because the current folder is not on PATH, a deliberate safety choice.</p>
          <p>The shell does exactly what you type, with no Bin and no "are you sure?":</p>
          <ul>
            <li>Check <code>pwd</code> before <code>rm</code>, especially with <code>-r</code> (folders) or wildcards like <code>*</code>.</li>
            <li>Be careful with <code>sudo</code> (lesson 4): it removes the safety net.</li>
            <li>Never paste a command from a website or a stranger without understanding it, especially <code>curl ... | bash</code>, which downloads and runs a script in one go.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Confusing the terminal (the window) with the shell (the program reading commands).',
      'Running rm -r in the wrong folder: check pwd first, and remember there is no Bin.',
      'Pasting commands from the internet without reading them.',
      'Fixing "command not found" by reinstalling, when the real problem is PATH.'
    ],
    recap: [
      'A shell (zsh, bash, PowerShell) runs commands; a terminal is the window around it.',
      'Commands have options and arguments; pwd, ls, cd, mkdir, cp, mv, rm, cat, grep are the basics.',
      'Redirect with > and <, and connect programs with pipes |.',
      'Environment variables configure processes; PATH decides where commands are found.',
      'Scripts automate commands; the shell has no undo, so check before you run.'
    ],
    exercises: [
      {
        id: 'shell-order',
        kind: 'scenario',
        type: 'order',
        title: 'Make and run a script',
        instructions: '<p>Put the steps in order to create and run a script that prints the date.</p>',
        items: [
          'cd ~/scripts',
          'Create the file date.sh starting with #!/bin/bash and the line date',
          'chmod +x date.sh',
          './date.sh'
        ],
        hint: 'Go to the folder, write the file, make it executable, run it.'
      },
      {
        id: 'shell-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'What does it do?',
        instructions: '<p>Match each command to what it does.</p>',
        buckets: ['Shows information', 'Changes files', 'Connects programs'],
        items: [
          { text: 'ls -la', bucket: 'Shows information', why: 'Lists files.' },
          { text: 'mv draft.txt final.txt', bucket: 'Changes files', why: 'Renames.' },
          { text: 'cat log.txt | grep error', bucket: 'Connects programs', why: 'A pipe.' },
          { text: 'pwd', bucket: 'Shows information', why: 'Prints the folder.' },
          { text: 'rm old.txt', bucket: 'Changes files', why: 'Deletes, permanently.' },
          { text: 'ps aux | grep node', bucket: 'Connects programs', why: 'Finds node processes.' }
        ],
        hint: 'Does it read, change, or pass output along?'
      },
      {
        id: 'shell-code',
        title: 'Find a command on PATH',
        instructions: `<p>Write <code>which(cmd, path, installed)</code>. <code>path</code> is a string like <code>'/opt/homebrew/bin:/usr/bin:/bin'</code>; <code>installed</code> is a list of full paths to programs that exist, like <code>'/usr/bin/git'</code>. Search the PATH folders in order and return the full path of the first match, or <code>'command not found: ' + cmd</code>. If <code>cmd</code> contains a <code>/</code>, it is a path itself: return it if installed, without searching PATH.</p>`,
        starter: `function which(cmd, path, installed) {
}

const installed = ['/usr/bin/git', '/opt/homebrew/bin/git', '/bin/ls', '/home/ada/tool'];
console.log(which('git', '/opt/homebrew/bin:/usr/bin:/bin', installed), which('node', '/usr/bin:/bin', installed));`,
        solution: `function which(cmd, path, installed) {
  if (cmd.includes('/')) return installed.includes(cmd) ? cmd : 'command not found: ' + cmd;
  for (const dir of path.split(':')) {
    if (!dir) continue;
    const full = dir.replace(/\\/$/, '') + '/' + cmd;
    if (installed.includes(full)) return full;
  }
  return 'command not found: ' + cmd;
}

const installed = ['/usr/bin/git', '/opt/homebrew/bin/git', '/bin/ls', '/home/ada/tool'];
console.log(which('git', '/opt/homebrew/bin:/usr/bin:/bin', installed), which('node', '/usr/bin:/bin', installed));`,
        tests: `
          const installed = ['/usr/bin/git', '/opt/homebrew/bin/git', '/bin/ls', '/home/ada/tool'];
          test('first match wins', () => assertEqual(which('git', '/opt/homebrew/bin:/usr/bin:/bin', installed), '/opt/homebrew/bin/git'));
          test('order matters', () => assertEqual(which('git', '/usr/bin:/opt/homebrew/bin', installed), '/usr/bin/git'));
          test('not found', () => assertEqual(which('node', '/usr/bin:/bin', installed), 'command not found: node'));
          test('a path skips PATH', () => assertEqual(which('/home/ada/tool', '/usr/bin', installed), '/home/ada/tool'));
          test('current folder is not on PATH', () => assertEqual(which('tool', '/usr/bin:/bin', installed), 'command not found: tool'));
        `,
        hint: 'Split PATH on ":", join each folder with the command name, and check the list.'
      }
    ],
    quiz: [
      { q: 'The default shell on a modern Mac is…', options: ['cmd', 'zsh', 'PowerShell', 'Finder'], answer: 1, explain: 'bash before 2019.' },
      { q: 'What does cat log.txt | grep error do?', options: ['Deletes errors', 'Shows only the lines of log.txt containing "error"', 'Renames the file', 'Opens a window'], answer: 1, explain: 'A pipe connects them.' },
      { q: 'command > out.txt…', options: ['Reads out.txt', 'Writes the command\'s output into out.txt, replacing it', 'Deletes out.txt', 'Appends to out.txt'], answer: 1, explain: '>> appends.' },
      { q: '"command not found" usually means…', options: ['The computer is broken', 'The program is not installed or not on PATH', 'The disk is full', 'You need a faster CPU'], answer: 1, explain: 'Check with which.' },
      { q: 'Why do you type ./script.sh rather than script.sh?', options: ['The current folder is not on PATH, for safety', 'It is faster', 'Scripts must start with a dot', 'It hides the script'], answer: 0, explain: 'So a file in a random folder cannot pretend to be ls.' },
      { q: 'rm file.txt in a terminal…', options: ['Moves it to the Bin', 'Deletes it immediately, with no Bin', 'Asks first', 'Renames it'], answer: 1, explain: 'Check before you run.' }
    ],
    project: {
      id: 'shell-project',
      title: 'A tiny shell',
      instructions: `<p>Write <code>sh(line, files)</code> that runs a one-line command over an in-memory set of files (<code>files</code> maps names to text, one line per <code>\\n</code>). Support these commands, chained with <code>|</code>:</p>
        <ul>
          <li><code>cat NAME</code>: the file's lines.</li>
          <li><code>grep WORD</code>: keep lines containing WORD.</li>
          <li><code>sort</code>: sort lines alphabetically.</li>
          <li><code>head N</code>: the first N lines.</li>
          <li><code>wc -l</code>: one line with the number of lines.</li>
        </ul>
        <p>Optionally the line can end with <code>&gt; NAME</code>, which writes the result into <code>files[NAME]</code> (lines joined with <code>\\n</code>) and returns <code>''</code>. Otherwise return the result lines joined with <code>\\n</code>. An unknown command returns <code>'command not found: X'</code>.</p>`,
      starter: `function sh(line, files) {
}

const files = { 'log.txt': 'GET / 200\\nGET /old 404\\nGET /img 404\\nPOST /login 200' };
console.log(sh('cat log.txt | grep 404 | wc -l', files));`,
      solution: `function sh(line, files) {
  let target = null;
  const m = line.match(/^(.*)>\\s*(\\S+)\\s*$/);
  if (m) { line = m[1]; target = m[2]; }
  let data = [];
  for (const part of line.split('|').map((s) => s.trim()).filter(Boolean)) {
    const [cmd, ...args] = part.split(/\\s+/);
    if (cmd === 'cat') data = (files[args[0]] || '').split('\\n').filter((l) => l !== '');
    else if (cmd === 'grep') data = data.filter((l) => l.includes(args[0]));
    else if (cmd === 'sort') data = data.slice().sort();
    else if (cmd === 'head') data = data.slice(0, Number(args[0]));
    else if (cmd === 'wc' && args[0] === '-l') data = [String(data.length)];
    else return 'command not found: ' + cmd;
  }
  if (target) { files[target] = data.join('\\n'); return ''; }
  return data.join('\\n');
}

const files = { 'log.txt': 'GET / 200\\nGET /old 404\\nGET /img 404\\nPOST /login 200' };
console.log(sh('cat log.txt | grep 404 | wc -l', files));`,
      tests: `
        const files = { 'log.txt': 'GET / 200\\nGET /old 404\\nGET /img 404\\nPOST /login 200', 'names.txt': 'cleo\\nada\\nbob' };
        test('count 404s', () => assertEqual(sh('cat log.txt | grep 404 | wc -l', files), '2'));
        test('sort and head', () => assertEqual(sh('cat names.txt | sort | head 2', files), 'ada\\nbob'));
        test('redirect', () => { assertEqual(sh('cat log.txt | grep POST > posts.txt', files), ''); assertEqual(files['posts.txt'], 'POST /login 200'); });
        test('unknown', () => assertEqual(sh('cat log.txt | frobnicate', files), 'command not found: frobnicate'));
      `,
      hint: 'Peel off "> NAME" first, then split on "|" and pass the list of lines through each command in turn.'
    }
  });
})();
