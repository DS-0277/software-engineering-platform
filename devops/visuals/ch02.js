/* Chapter 2: Linux for operators. */
(function () {
  'use strict';
  HARBOUR.dials('mode-lab', {
    intro: 'Three people look at the same file or folder. Choose what the owner, the group and the others may do.',
    controls: [
      { id: 'kind', label: 'This is a', options: ['file', 'folder'] },
      { id: 'u', label: 'Owner (cafe)', options: [[7, 'rwx  (7)'], [6, 'rw-  (6)'], [5, 'r-x  (5)'], [4, 'r--  (4)'], [0, '---  (0)']], value: 6 },
      { id: 'g', label: 'Group (adm)', options: [[7, 'rwx  (7)'], [6, 'rw-  (6)'], [5, 'r-x  (5)'], [4, 'r--  (4)'], [0, '---  (0)']], value: 6 },
      { id: 'o', label: 'Everybody else', options: [[7, 'rwx  (7)'], [6, 'rw-  (6)'], [5, 'r-x  (5)'], [4, 'r--  (4)'], [0, '---  (0)']], value: 6 }
    ],
    presets: [['Password file', { kind: 'file', u: 6, g: 0, o: 0 }], ['Program', { kind: 'file', u: 7, g: 5, o: 5 }], ['Log', { kind: 'file', u: 6, g: 4, o: 0 }], ['The famous 777', { kind: 'file', u: 7, g: 7, o: 7 }]],
    run: function (v) {
      function L(d) { return (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-'); }
      function can(d) { var a = v.kind === 'file' ? [d & 4 && 'read it', d & 2 && 'change it', d & 1 && 'run it'] : [d & 4 && 'see the names', d & 2 && d & 1 && 'create and delete files', d & 1 && 'enter it']; a = a.filter(Boolean); return a.length ? 'May ' + a.join(', ') + '.' : 'May do nothing.'; }
      var odd = v.kind === 'folder' && [v.u, v.g, v.o].some(function (d) { return d & 4 && !(d & 1); });
      return { mode: '' + v.u + v.g + v.o, kind: v.kind, text: '<code>' + (v.kind === 'file' ? '-' : 'd') + L(v.u) + L(v.g) + L(v.o) + '</code> &nbsp; <code>chmod ' + v.u + v.g + v.o + ' ' + (v.kind === 'file' ? 'api.env' : 'logs') + '</code>', bad: v.o & 2,
        cards: [['Owner: cafe', can(v.u), ''], ['Group: adm', can(v.g), v.g & 2 ? '' : 'good'], ['Everybody else', can(v.o), v.o & 2 ? 'bad' : v.o ? '' : 'good']],
        note: v.o & 2 ? 'Every program on this machine can change it, also one that an attacker brought along.' : odd ? 'Reading a folder without x is of little use: the names are visible, but nobody can open the files.' : v.kind === 'file' && v.u === 6 && !v.g && !v.o ? 'Right for passwords and private keys. SSH refuses a private key that others can read.' : 'Ask for each person: do they need this right to do their work?' };
    },
    goals: [['Make a file that only its owner can read and change', function (v, r) { return r.kind === 'file' && r.mode === '600'; }], ['Make a program that everybody can run and only the owner can change', function (v, r) { return r.kind === 'file' && r.mode === '755'; }], ['Make a folder in which the group can work and others cannot even enter', function (v, r) { return r.kind === 'folder' && r.mode === '770'; }]]
  });
  KT3D.lab('process-family-3d', {
    set: 'watchroom', view: { pitch: 0.46 },
    actors: {
      init: ['machine', { x: 0, z: -2, s: 0.95, tag: 'PID 1: systemd', tone: 'teal', tagY: 1.9, info: ['PID 1', 'The first process. It starts the others, adopts orphans and collects the dead.'] }],
      shell: ['t_hut', { x: -2.8, z: 0.2, s: 1.15, tint: 'mustard', tag: 'bash (212)', info: ['The parent', 'A shell. It starts a program for every command you type.'] }],
      node: ['t_hut', { x: 2.8, z: 0.2, s: 1.15, tint: 'teal', tag: 'node (300)', info: ['The API', 'Started by systemd. It starts helpers of its own.'] }],
      kid: ['t_hut', { x: -2.8, z: 2.2, s: 0.75, tint: 'rose', vis: 0, info: ['A child', 'Every process has a parent.'] }],
      kid2: ['t_hut', { x: 2.8, z: 2.2, s: 0.75, tint: 'lake', vis: 0 }],
      a: ['line', { a: 'init', b: 'shell' }], b: ['line', { a: 'init', b: 'node' }], c: ['line', { a: 'shell', b: 'kid', vis: 0 }], d: ['line', { a: 'node', b: 'kid2', vis: 0 }], e: ['line', { a: 'init', b: 'kid', vis: 0 }],
      note: ['paper', { x: 2.8, y: 1, z: 2.2, vis: 0, s: 0.9, info: ['An exit code', 'The last message of a process. Somebody has to read it.'] }],
      bolt: ['bolt', { x: 0, y: 2.2, z: 1.6, vis: 0, s: 0.9 }]
    },
    scenes: [
      { tab: 'Born and gone', code: 'learner$ sleep 60 &\n[1] 240\nlearner$ ps -o pid,ppid,args\n  PID  PPID COMMAND\n  240   212 sleep 60', start: ['A family tree', 'PID 1 stands at the top. It started your shell and the API.'], steps: [
        { t: 'You type a command', p: 'The shell makes a child process. Its parent number (PPID) is the shell’s PID.', line: [1, 2], do: { kid: { vis: 1, y: 0, hop: 0.6, tag: 'sleep (240)' }, c: { vis: 1 } } },
        { t: 'The table shows it', p: '<code>ps</code> prints who started whom.', line: [4, 5], do: { kid: { idle: 'nod' }, shell: { idle: 'glow' } } },
        { t: 'The child ends', p: 'It leaves an exit code. The shell collects it, and nothing remains.', do: { kid: { vis: 0, y: 0.8, idle: '' }, c: { vis: 0 }, shell: { idle: '', tag: 'bash (212): got code 0' } } }
      ] },
      { tab: 'An orphan', set: { kid: { vis: 1, tag: 'backup (240)' }, c: { vis: 1 } }, start: ['The parent goes first', 'A backup runs as a child of your shell.'], steps: [
        { t: 'You close the terminal', p: 'The shell ends while its child is still working.', do: { shell: { vis: 0, y: 0.6 }, c: { vis: 0 }, a: { vis: 0 }, kid: { idle: 'shake', tag: 'backup (240): orphan' } } },
        { t: 'PID 1 adopts it', p: 'The child gets a new parent: PID 1. It can go on working, and somebody will collect its exit code.', do: { e: { vis: 1 }, kid: { idle: '', tag: 'backup (240), parent 1', tone: 'teal' }, init: { idle: 'glow' } } }
      ] },
      { tab: 'A zombie', set: { kid2: { vis: 1, tag: 'helper (311)' }, d: { vis: 1 } }, start: ['A careless parent', 'The API starts a helper for every order.'], steps: [
        { t: 'The helper ends', p: 'It holds out its exit code and waits for its parent.', do: { kid2: { tint: 'grey', tag: 'helper (311) <defunct>', tone: 'grey' }, note: { vis: 1, idle: 'bob', tag: 'code 0' } } },
        { t: 'Nobody collects it', p: 'The parent never asks. The dead process stays in the table as a zombie. <code>kill</code> does not help: it is dead already.', do: { node: { tag: 'node (300): too busy' }, kid2: { idle: 'shake' } }, pop: ['red', 'Flow broken: the table fills up', 'One zombie is harmless. Ten thousand use up all PIDs, and no new process can start.'] },
        { t: 'The parent ends', p: 'Restart the API. PID 1 adopts the zombie and collects its code at once.', do: { node: { vis: 0, y: 0.6 }, b: { vis: 0 }, d: { vis: 0 }, note: { x: 0.6, y: 2.4, z: -1.4, hop: 0.8, idle: '' }, kid2: { vis: 0, idle: '' }, init: { idle: 'glow' } } }
      ] },
      { tab: 'Asking and forcing', set: { a: { vis: 0 }, shell: { vis: 0 }, node: { x: 0, z: 1, tag: 'node (300)' }, kid2: { vis: 0 }, b: { vis: 1 } }, code: 'kill 300\nkill -9 300', start: ['Two ways to stop a program', 'The API is taking an order at this moment.'], steps: [
        { t: 'SIGTERM: please finish', p: 'The program hears the signal, finishes the order, closes its files and leaves with code 0.', line: [1], do: { bolt: { vis: 1, x: 0, y: 1.3, z: 1.4, tag: '15 SIGTERM' }, node: { idle: 'nod', tag: 'finishing…' } } },
        { t: 'It left by itself', p: 'Nothing was lost.', do: { node: { vis: 0 }, bolt: { vis: 0 }, b: { vis: 0 }, init: { tag: 'PID 1: code 0' } } },
        { t: 'SIGKILL: gone', p: 'With signal 9 the program hears nothing at all. The system removes it in the middle of the order.', line: [2], do: { node: { vis: 1, tag: 'killed: code 137', tone: 'red', tint: 'red', rz: 0.35, idle: 'shake' }, bolt: { vis: 1, y: 1.2, tag: '9 SIGKILL', tone: 'red' }, init: { tag: 'PID 1: code 137' } }, pop: ['red', 'Flow broken: half an order', 'The order was cut off. Force only when asking did not help.', 3, 'See the polite way again'] }
      ] }
    ]
  });
  KT3D.lab('ssh-3d', {
    set: 'dock', view: { pitch: 0.4 },
    actors: {
      you: ['ann', { x: -4.6, z: 0.8, ry: 0.6, tag: 'you, on your laptop', info: ['You', 'Your private key never leaves this side.'] }],
      priv: ['key', { x: -3.6, y: 0.9, z: 1.5, s: 1.1, tag: 'private key', info: ['The private key', '<code>id_ed25519</code>. Whoever has it is you.'] }],
      lock: ['padlock', { x: -2.7, y: 0.1, z: 1.9, s: 1.2, tag: 'public key', info: ['The public key', '<code>id_ed25519.pub</code>. Works like an open padlock you can give away.'] }],
      gate: ['gate', { x: 1.6, z: -0.2, s: 1, tag: 'port 22', info: ['The SSH server', 'It lets in whoever can solve a riddle made with a public key on its list.'] }],
      srv: ['server', { x: 4.1, z: -0.8, tag: 'web-1', tone: 'teal', info: ['The server', 'Its list of padlocks is the file <code>authorized_keys</code>.'] }],
      note: ['paper', { x: 1.6, y: 1.3, z: 1, vis: 0, info: ['The riddle', 'A fresh one for every login. Listening in on it is useless.'] }],
      jump: ['t_tower', { x: -0.4, z: -0.6, s: 0.8, tint: 'mustard', vis: 0, tag: 'bastion', info: ['The jump host', 'The only machine with a door to the internet.'] }],
      thief: ['cleo', { x: -1, z: 2.4, vis: 0, s: 0.95, ry: 0.8, tag: 'a guessing robot', tone: 'red' }],
      way: ['line', { a: 'you', b: 'gate', vis: 0 }], w1: ['line', { a: 'you', b: 'jump', vis: 0 }], w2: ['line', { a: 'jump', b: 'gate', vis: 0 }]
    },
    scenes: [
      { tab: 'Log in with a key', code: 'ssh-keygen -t ed25519\nssh-copy-id maya@web-1\nssh maya@web-1', start: ['A key and a padlock', 'They belong together. What the padlock closes, only this key opens.'], steps: [
        { t: 'Give the padlock away', p: '<code>ssh-copy-id</code> puts the public key into the server’s list. The private key stays with you.', line: [2], do: { lock: { x: 3.3, y: 1.5, z: 0.1, hop: 1.4, tag: 'authorized_keys' } } },
        { t: 'Knock', p: 'You connect and say who you are.', line: [3], do: { way: { vis: 1 }, gate: { idle: 'glow' } } },
        { t: 'The server sets a riddle', p: 'It is locked with your padlock. A new one every time.', do: { note: { vis: 1, x: -3.2, y: 1.5, z: 1.2, hop: 1, tag: 'riddle' } } },
        { t: 'Your key solves it', p: 'The answer travels back. The key itself was never sent, so nobody on the way could steal it.', do: { priv: { idle: 'glow' }, note: { x: 1.6, y: 1.5, z: 0.9, hop: 1, tag: 'answer', tone: 'green' } } },
        { t: 'Come in', p: 'The gate opens, and you have a shell on the server.', do: { gate: { ry: -1.2 }, you: { x: 3, z: 1, hop: 0.2, tag: 'maya@web-1$' }, note: { vis: 0 }, way: { vis: 0 } } }
      ] },
      { tab: 'With a password', set: { priv: { vis: 0 }, lock: { vis: 0 }, thief: { vis: 1 } }, start: ['Robots at the gate', 'Every server on the internet gets thousands of login attempts a day.'], steps: [
        { t: 'Guess, guess, guess', p: 'The robot tries <code>admin</code>, <code>123456</code>, <code>harbour2026</code> and so on, all night long.', do: { thief: { x: 0.4, z: 1, idle: 'nod', tag: 'harbour2025? harbour2026?' }, gate: { idle: 'shake' } } },
        { t: 'One guess is right', p: 'It needs to be lucky only once.', do: { gate: { ry: -1.2, idle: '' }, thief: { x: 3.2, z: 1, hop: 0.4, idle: '' }, srv: { idle: 'shake', tag: 'web-1: taken over', tone: 'red' } }, pop: ['red', 'Flow broken: a stranger is in', 'Set <code>PasswordAuthentication no</code>. Then there is nothing to guess.', 0, 'Use a key instead'] }
      ] },
      { tab: 'Through a jump host', code: 'Host web-1\n  User maya\n  ProxyJump bastion', set: { jump: { vis: 1 }, lock: { x: 3.3, y: 1.5, z: 0.1, tag: 'authorized_keys' }, srv: { tag: 'web-1, no public address' } }, start: ['One door to the internet', 'Only the bastion can be reached from outside.'], steps: [
        { t: 'First to the bastion', p: 'SSH connects to the jump host, with your key.', line: [3], do: { w1: { vis: 1 }, jump: { idle: 'glow' } } },
        { t: 'Through it to the server', p: 'The bastion only passes the encrypted line along. It cannot read it, and it never sees your key.', do: { w2: { vis: 1 }, gate: { idle: 'glow' }, priv: { idle: 'glow' } } },
        { t: 'One short command', p: 'With the config file you type <code>ssh web-1</code>, and all of this happens by itself.', do: { gate: { ry: -1.2, idle: '' }, srv: { idle: 'glow' } } }
      ] }
    ]
  });
})();
