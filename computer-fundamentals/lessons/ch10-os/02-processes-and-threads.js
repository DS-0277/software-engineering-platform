(function () {
  window.LESSONS.push({
    id: 'processes-and-threads',
    title: 'Processes and Threads',
    summary: 'What a running program really is: programs versus processes, what the OS keeps for each process (PID, memory, open files, state), process states, how processes are created (fork and exec, CreateProcess) and end, parent and child processes, threads that share one process\'s memory, and how to look at all of them in Task Manager, Activity Monitor and ps.',
    sections: [
      {
        heading: 'Programs and processes',
        html: `
          <p>A <b>program</b> is a file on disk: instructions and data waiting to be used. A <b>process</b> is a program that is running: the OS has loaded it into memory and is giving it CPU time. Open the same app twice and you get two processes from one program, each with its own memory.</p>
          <p>For every process the OS keeps a record (the <b>process control block</b>) with:</p>
          <ul>
            <li>a <b>process ID</b> (PID), a unique number;</li>
            <li>its <b>virtual memory</b> map (code, data, heap and stack, Chapter 6);</li>
            <li>its saved <b>CPU registers</b> and program counter, for when it is paused;</li>
            <li>its list of <b>open files</b> and network connections;</li>
            <li>its <b>owner</b> (which user) and permissions;</li>
            <li>its <b>state</b> and scheduling priority.</li>
          </ul>`
      },
      {
        heading: 'Process states',
        html: `
          <p>A process moves between a few states:</p>
          <ul>
            <li><b>New</b>: being created.</li>
            <li><b>Ready</b>: could run, waiting for a CPU core.</li>
            <li><b>Running</b>: on a core right now.</li>
            <li><b>Waiting</b> (blocked): waiting for something slow, such as a key press, a file read or a network reply. It uses no CPU while it waits.</li>
            <li><b>Terminated</b>: finished; the OS cleans up its memory and files.</li>
          </ul>
          <p>Most processes spend most of their time waiting. Open Task Manager or Activity Monitor on an idle computer and you will see hundreds of processes using almost 0% CPU: they are all blocked, waiting for something to happen.</p>`
      },
      {
        heading: 'Creating processes',
        html: `
          <p>Every process is started by another one, its <b>parent</b>. When you double-click an app, the desktop (Finder, Explorer) asks the OS to start it. At boot, the kernel starts the first user process (<code>init</code> or <code>systemd</code> on Linux, <code>launchd</code> on macOS), and everything else descends from it: a <b>process tree</b>.</p>
          <ul>
            <li>On Unix-like systems (Linux, macOS), a process calls <b>fork</b> to make an almost exact copy of itself (the child), then the child calls <b>exec</b> to replace its program with a new one.</li>
            <li>On Windows, <b>CreateProcess</b> does both in one step.</li>
          </ul>
          <p>When a process ends, it returns an <b>exit code</b> to its parent: 0 means success, anything else an error. Scripts and build tools use exit codes to decide whether to carry on.</p>`
      },
      {
        heading: 'Threads',
        html: `
          <p>A process can do several things at once by running several <b>threads</b>. Threads are separate streams of execution inside one process: each has its own registers, program counter and stack, but they <b>share</b> the process\'s memory and open files.</p>
          <ul>
            <li>A browser tab might have one thread running JavaScript, others decoding images and video, and others talking to the network.</li>
            <li>A game might use one thread for physics, one for sound and one for rendering.</li>
          </ul>
          <p>Threads are cheaper to create and switch between than processes, and they can easily share data. The price is safety: two threads changing the same data at once can corrupt it (lesson 5). That is why browsers like Chrome put each site in its own <b>process</b>: if one crashes or is attacked, the others are protected.</p>
          <table class="tbl">
            <tr><th></th><th>Process</th><th>Thread</th></tr>
            <tr><td>Memory</td><td>Its own, protected</td><td>Shared with the other threads in its process</td></tr>
            <tr><td>Cost to create</td><td>Higher</td><td>Lower</td></tr>
            <tr><td>A crash</td><td>Only that process dies</td><td>Usually the whole process dies</td></tr>
            <tr><td>Sharing data</td><td>Needs pipes, sockets or shared memory</td><td>Just read and write the same variables</td></tr>
          </table>`
      },
      {
        heading: 'Seeing processes',
        html: `
          <ul>
            <li><b>Windows</b>: Task Manager (<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Esc</kbd>), Processes and Details tabs.</li>
            <li><b>macOS</b>: Activity Monitor (in Applications → Utilities), or Force Quit (<kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>Esc</kbd>).</li>
            <li><b>Linux and macOS terminal</b>: <code>ps aux</code> lists processes; <code>top</code> or <code>htop</code> shows them live; <code>kill PID</code> asks one to stop.</li>
          </ul>
          <p>"Ending" a process sends it a signal: a polite request to quit (SIGTERM), which lets it save and close, or a forced kill (SIGKILL) that the process cannot ignore, which loses any unsaved work.</p>`
      }
    ],
    mistakes: [
      'Thinking a program and a process are the same: one program can be running as many processes.',
      'Force-killing an app before giving it a chance to quit normally and save.',
      'Worrying about hundreds of processes in Task Manager: most are waiting and use no CPU.',
      'Assuming threads are always safer than processes: they share memory, so bugs spread.'
    ],
    recap: [
      'A process is a running program with its own PID, memory, registers, files and owner.',
      'States: new, ready, running, waiting (blocked), terminated.',
      'Processes form a tree; Unix uses fork + exec, Windows CreateProcess; exit code 0 means success.',
      'Threads run in parallel inside one process and share its memory.',
      'Task Manager, Activity Monitor and ps show processes; SIGTERM asks, SIGKILL forces.'
    ],
    exercises: [
      {
        id: 'proc-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which state?',
        instructions: '<p>Which state is each process in?</p>',
        buckets: ['Running', 'Ready', 'Waiting'],
        items: [
          { text: 'A text editor waiting for the next key press', bucket: 'Waiting', why: 'Blocked on input.' },
          { text: 'A video encoder whose instructions are executing on core 3 right now', bucket: 'Running', why: 'On a core.' },
          { text: 'A game that has work to do but all cores are busy', bucket: 'Ready', why: 'Needs only a core.' },
          { text: 'A browser waiting for a web server to reply', bucket: 'Waiting', why: 'Blocked on the network.' },
          { text: 'A compiler that was just paused at the end of its time slice', bucket: 'Ready', why: 'It can run again as soon as it gets a core.' }
        ],
        hint: 'Is it using a core, wanting one, or waiting for something else?'
      },
      {
        id: 'proc-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Process or thread?',
        instructions: '<p>A browser team wants one website crashing or being hacked to never affect other open sites. What should each site run in?</p>',
        options: [
          { text: 'Its own process', why: 'Separate memory and permissions: a crash or attack stays inside that process.' },
          { text: 'Its own thread in one big process', why: 'Threads share memory, so one bad site could read or crash the others.' },
          { text: 'The same thread, taking turns', why: 'One crash ends everything.' },
          { text: 'The kernel', why: 'Running web content in the kernel would be very dangerous.' }
        ],
        answer: 0,
        hint: 'Which one has its own protected memory?'
      },
      {
        id: 'proc-code',
        title: 'A process tree',
        instructions: `<p>Processes are given as a list of <code>{ pid, ppid, name }</code> (ppid = parent's PID). Write <code>children(list, pid)</code> returning the names of direct children, <code>ancestors(list, pid)</code> returning the chain of names from the process's parent up to the root, and <code>descendants(list, pid)</code> returning how many processes are below it (children, grandchildren, ...). Killing a process often kills all its descendants too.</p>`,
        starter: `function children(list, pid) {
}

function ancestors(list, pid) {
}

function descendants(list, pid) {
}

const ps = [
  { pid: 1, ppid: 0, name: 'launchd' }, { pid: 50, ppid: 1, name: 'Finder' },
  { pid: 80, ppid: 1, name: 'Terminal' }, { pid: 81, ppid: 80, name: 'zsh' },
  { pid: 90, ppid: 81, name: 'node' }, { pid: 91, ppid: 81, name: 'git' }
];
console.log(children(ps, 81), ancestors(ps, 90), descendants(ps, 80));`,
        solution: `function children(list, pid) {
  return list.filter((p) => p.ppid === pid).map((p) => p.name);
}

function ancestors(list, pid) {
  const out = [];
  let cur = list.find((p) => p.pid === pid);
  while (cur) {
    const parent = list.find((p) => p.pid === cur.ppid);
    if (!parent) break;
    out.push(parent.name);
    cur = parent;
  }
  return out;
}

function descendants(list, pid) {
  return list.filter((p) => p.ppid === pid).reduce((n, p) => n + 1 + descendants(list, p.pid), 0);
}

const ps = [
  { pid: 1, ppid: 0, name: 'launchd' }, { pid: 50, ppid: 1, name: 'Finder' },
  { pid: 80, ppid: 1, name: 'Terminal' }, { pid: 81, ppid: 80, name: 'zsh' },
  { pid: 90, ppid: 81, name: 'node' }, { pid: 91, ppid: 81, name: 'git' }
];
console.log(children(ps, 81), ancestors(ps, 90), descendants(ps, 80));`,
        tests: `
          const ps = [{ pid: 1, ppid: 0, name: 'launchd' }, { pid: 50, ppid: 1, name: 'Finder' }, { pid: 80, ppid: 1, name: 'Terminal' }, { pid: 81, ppid: 80, name: 'zsh' }, { pid: 90, ppid: 81, name: 'node' }, { pid: 91, ppid: 81, name: 'git' }];
          test('children', () => assertEqual(children(ps, 81).join(), 'node,git'));
          test('ancestors', () => assertEqual(ancestors(ps, 90).join(), 'zsh,Terminal,launchd'));
          test('descendants', () => assertEqual(descendants(ps, 80), 3));
          test('everything descends from 1', () => assertEqual(descendants(ps, 1), 5));
          test('leaf', () => assertEqual(children(ps, 90).length, 0));
        `,
        hint: 'Descendants is naturally recursive: each child counts 1 plus its own descendants.'
      }
    ],
    quiz: [
      { q: 'A process is…', options: ['A program file on disk', 'A program that is running, with its own memory and state', 'A thread', 'A CPU core'], answer: 1, explain: 'One program can run as many processes.' },
      { q: 'A process waiting for a file to load is in which state?', options: ['Running', 'Ready', 'Waiting (blocked)', 'Terminated'], answer: 2, explain: 'It uses no CPU while waiting.' },
      { q: 'On Linux and macOS, new processes are usually made with…', options: ['fork then exec', 'copy and paste', 'CreateProcess', 'restart'], answer: 0, explain: 'Windows uses CreateProcess.' },
      { q: 'Threads in the same process share…', options: ['Nothing', 'Memory and open files', 'Only the PID', 'Only the screen'], answer: 1, explain: 'Each has its own stack and registers.' },
      { q: 'An exit code of 0 usually means…', options: ['Failure', 'Success', 'Still running', 'Crashed'], answer: 1, explain: 'Non-zero means an error.' },
      { q: 'Why do browsers run each site in its own process?', options: ['To use more RAM on purpose', 'So a crash or attack in one site cannot reach the others', 'Processes are faster than threads', 'It is required by HTML'], answer: 1, explain: 'Isolation.' }
    ],
    project: {
      id: 'proc-project',
      title: 'Process state machine',
      instructions: `<p>Write <code>makeOS()</code> returning an object that tracks processes and their states. Methods:</p>
        <ul>
          <li><code>spawn(name)</code>: create a process in state <code>'ready'</code> with the next PID (starting at 100) and return the PID.</li>
          <li><code>run(pid)</code>: ready → running (only one process may be running; if another is running, move it back to ready).</li>
          <li><code>block(pid)</code>: running → waiting. <code>wake(pid)</code>: waiting → ready.</li>
          <li><code>exit(pid, code)</code>: any state → terminated, storing the exit code.</li>
          <li><code>state(pid)</code> returns the state; <code>list(state)</code> returns the names in that state in PID order.</li>
        </ul>
        <p>An illegal transition (for example <code>block</code> on a ready process) throws an error.</p>`,
      starter: `function makeOS() {
}

const os = makeOS();
const a = os.spawn('editor'), b = os.spawn('music');
os.run(a); os.block(a); os.run(b);
console.log(os.state(a), os.state(b), os.list('ready'));`,
      solution: `function makeOS() {
  const procs = new Map();
  let next = 100;
  function get(pid) { const p = procs.get(pid); if (!p) throw new Error('no such process'); return p; }
  function need(p, st) { if (p.state !== st) throw new Error('illegal transition from ' + p.state); }
  return {
    spawn(name) { const pid = next++; procs.set(pid, { pid, name, state: 'ready', code: null }); return pid; },
    run(pid) {
      const p = get(pid); need(p, 'ready');
      for (const q of procs.values()) if (q.state === 'running') q.state = 'ready';
      p.state = 'running';
    },
    block(pid) { const p = get(pid); need(p, 'running'); p.state = 'waiting'; },
    wake(pid) { const p = get(pid); need(p, 'waiting'); p.state = 'ready'; },
    exit(pid, code) { const p = get(pid); p.state = 'terminated'; p.code = code; },
    state(pid) { return get(pid).state; },
    list(state) { return [...procs.values()].filter((p) => p.state === state).sort((x, y) => x.pid - y.pid).map((p) => p.name); }
  };
}

const os = makeOS();
const a = os.spawn('editor'), b = os.spawn('music');
os.run(a); os.block(a); os.run(b);
console.log(os.state(a), os.state(b), os.list('ready'));`,
      tests: `
        test('basic flow', () => { const os = makeOS(); const a = os.spawn('editor'), b = os.spawn('music'); assertEqual(a, 100); os.run(a); os.block(a); os.run(b); assertEqual(os.state(a), 'waiting'); assertEqual(os.state(b), 'running'); });
        test('only one running', () => { const os = makeOS(); const a = os.spawn('a'), b = os.spawn('b'); os.run(a); os.run(b); assertEqual(os.state(a), 'ready'); assertEqual(os.list('running').join(), 'b'); });
        test('wake and exit', () => { const os = makeOS(); const a = os.spawn('a'); os.run(a); os.block(a); os.wake(a); assertEqual(os.state(a), 'ready'); os.exit(a, 0); assertEqual(os.state(a), 'terminated'); });
        test('illegal transition', () => { const os = makeOS(); const a = os.spawn('a'); assertThrows(() => os.block(a)); assertThrows(() => os.wake(a)); });
        test('list in PID order', () => { const os = makeOS(); os.spawn('x'); os.spawn('y'); os.spawn('z'); assertEqual(os.list('ready').join(), 'x,y,z'); });
      `,
      hint: 'Store processes in a Map by PID. A small helper that throws unless the state is what you expect keeps each method short.'
    }
  });
})();
