(function () {
  window.LESSONS.push({
    id: 'what-an-os-does',
    title: 'What an Operating System Does',
    summary: 'The software that runs everything else: the operating system\'s jobs (managing the CPU, memory, storage and devices, and giving apps a common platform), the kernel and user space, CPU privilege levels, system calls as the only door into the kernel, and monolithic, micro and hybrid kernels.',
    sections: [
      {
        heading: 'The jobs of an operating system',
        html: `
          <p>Without an operating system, every app would need to know how to drive the SSD, draw on the screen, read the keyboard and share the CPU with other apps. The <b>operating system</b> (OS) does all of that once, for everyone. Its main jobs:</p>
          <ul>
            <li><b>Process management</b>: start and stop programs and share the CPU between them (lessons 2 and 3).</li>
            <li><b>Memory management</b>: give each program its own private memory with virtual memory (Chapter 6).</li>
            <li><b>Storage</b>: files and folders on top of raw blocks, with file systems (Chapter 7).</li>
            <li><b>Devices</b>: drivers for every piece of hardware (Chapter 9).</li>
            <li><b>Security</b>: users, permissions and keeping programs apart (lesson 4).</li>
            <li><b>A platform for apps</b>: standard services (windows, networking, sound, notifications) so apps can be written once and run on any hardware.</li>
          </ul>
          <p>It is both a <b>referee</b> (sharing out resources fairly and safely) and a <b>helper</b> (hiding the messy hardware behind simple interfaces).</p>`
      },
      {
        heading: 'Kernel and user space',
        html: `
          <p>The core of the OS is the <b>kernel</b>. It is loaded first at boot (Chapter 8) and stays in memory the whole time. It controls the hardware directly.</p>
          <p>Everything else runs in <b>user space</b>: your apps, but also much of what you think of as the OS, such as the desktop, the file manager, the settings app and background services.</p>
          <p>The CPU enforces the split with <b>privilege levels</b>. Kernel code runs in <b>kernel mode</b> (ring 0 on x86, EL1 on ARM) and can do anything: touch any memory, talk to devices, change page tables. User programs run in <b>user mode</b>, where those instructions are forbidden. If a program tries one, the CPU stops it and hands control to the kernel, which usually ends the program. That is why one crashing app does not take down the whole computer.</p>`
      },
      {
        heading: 'System calls',
        html: `
          <p>A user program cannot touch the disk or the network itself. When it needs something only the kernel can do, it makes a <b>system call</b>: it puts a request number and arguments in registers and runs a special instruction (<code>syscall</code> on x86-64, <code>svc</code> on ARM). The CPU switches to kernel mode and jumps to the kernel\'s handler, which checks the request, does the work and returns the result.</p>
          <p>Common system calls: <code>open</code>, <code>read</code>, <code>write</code> and <code>close</code> for files; creating processes; allocating memory; sending network data; getting the time. A program usually calls them through a library (the C library, or your language\'s runtime): JavaScript\'s <code>fs.readFile</code> in Node eventually becomes <code>open</code> and <code>read</code> system calls.</p>
          <p>System calls are the only door into the kernel, so the kernel can check every request: does this user have permission to open this file?</p>`,
        examples: [
          {
            code: `// A toy kernel: user code may only ask through syscall()
const kernel = {
  files: { '/notes.txt': 'buy milk', '/etc/secret': 'admin only' },
  syscall(user, name, arg) {
    if (name === 'read') {
      if (arg.startsWith('/etc/') && user !== 'root') return 'EACCES: permission denied';
      return this.files[arg] ?? 'ENOENT: no such file';
    }
    return 'ENOSYS: unknown system call';
  }
};
console.log(kernel.syscall('ada', 'read', '/notes.txt'));
console.log(kernel.syscall('ada', 'read', '/etc/secret'));
console.log(kernel.syscall('root', 'read', '/etc/secret'));`
          }
        ]
      },
      {
        heading: 'Kinds of kernel',
        html: `
          <table class="tbl">
            <tr><th>Design</th><th>Idea</th><th>Examples</th></tr>
            <tr><td><b>Monolithic</b></td><td>Drivers, file systems and networking all run inside the kernel. Fast, because parts call each other directly, but a bug anywhere can crash everything.</td><td>Linux (with loadable modules)</td></tr>
            <tr><td><b>Microkernel</b></td><td>Keep the kernel tiny (memory, scheduling, messages); run drivers and file systems as separate user-space programs. More robust and secure, but message passing costs time.</td><td>QNX (cars), seL4, MINIX</td></tr>
            <tr><td><b>Hybrid</b></td><td>A mix: a microkernel-style design with many services moved back into the kernel for speed.</td><td>Windows NT kernel, Apple\'s XNU (macOS, iOS)</td></tr>
          </table>
          <p>Android uses the Linux kernel; ChromeOS too. So most of the world\'s phones, servers and supercomputers run on Linux.</p>`
      },
      {
        heading: 'An operating system is layers',
        html: `
          <p>Put together, a modern OS is a stack (Chapter 1\'s layers of abstraction):</p>
          <ol>
            <li><b>Hardware</b>: CPU, RAM, storage, devices.</li>
            <li><b>Kernel</b>: scheduler, memory manager, file systems, drivers, network stack.</li>
            <li><b>System libraries and services</b>: the C library, graphics, sound, login, updates.</li>
            <li><b>Shell</b>: the desktop or a command line, through which you start things (lesson 6).</li>
            <li><b>Apps</b>.</li>
          </ol>
          <p>Each layer only uses the one below through its interface, which is why the same app can run on very different hardware.</p>`
      }
    ],
    mistakes: [
      'Thinking the desktop and the settings app are the kernel: they are user-space programs.',
      'Believing apps read files directly: every file access goes through system calls.',
      'Assuming one crashed app means the OS is broken: user mode is designed to contain it.',
      'Confusing Android with Linux: Android uses the Linux kernel with its own user space.'
    ],
    recap: [
      'The OS manages processes, memory, storage, devices and security, and gives apps a platform.',
      'The kernel runs in privileged kernel mode; apps run in restricted user mode.',
      'System calls are the only door from user programs into the kernel.',
      'Kernels are monolithic (Linux), micro (QNX, seL4) or hybrid (Windows, XNU).',
      'A modern OS is layers: hardware, kernel, libraries and services, shell, apps.'
    ],
    exercises: [
      {
        id: 'os-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Kernel or user space?',
        instructions: '<p>Where does each one usually run?</p>',
        buckets: ['Kernel', 'User space'],
        items: [
          { text: 'The scheduler that decides which program runs next', bucket: 'Kernel', why: 'Core kernel job.' },
          { text: 'Your web browser', bucket: 'User space', why: 'An ordinary app.' },
          { text: 'The code that sets up page tables', bucket: 'Kernel', why: 'Needs privileged instructions.' },
          { text: 'The desktop with the taskbar or Dock', bucket: 'User space', why: 'A user program, even though it is part of the OS.' },
          { text: 'A graphics driver (on Windows and Linux)', bucket: 'Kernel', why: 'Most drivers run in the kernel; that is why bad ones can crash it.' },
          { text: 'The Settings app', bucket: 'User space', why: 'It asks the kernel to change things through system calls.' }
        ],
        hint: 'Does it need to touch hardware or memory maps directly?'
      },
      {
        id: 'os-order',
        kind: 'scenario',
        type: 'order',
        title: 'A program reads a file',
        instructions: '<p>Put the steps of a system call in order.</p>',
        items: [
          'The program calls a library function such as fs.readFile',
          'The library puts the system call number and arguments in registers',
          'It runs the syscall instruction and the CPU switches to kernel mode',
          'The kernel checks permissions and reads the data through the file system and driver',
          'The kernel copies the data to the program\'s memory and returns to user mode'
        ],
        hint: 'Library, registers, switch, work, return.'
      },
      {
        id: 'os-code',
        title: 'A tiny system call table',
        instructions: `<p>Write <code>makeKernel(files)</code> returning an object with <code>syscall(user, name, ...args)</code>. Support:</p>
          <ul>
            <li><code>'read', path</code>: return the file's text, <code>'ENOENT'</code> if missing, or <code>'EACCES'</code> if the file's owner is not the user and the user is not <code>'root'</code>.</li>
            <li><code>'write', path, text</code>: create or replace the file (owner becomes the user when creating). Same permission rule for existing files. Return <code>'OK'</code>.</li>
            <li>Anything else: <code>'ENOSYS'</code>.</li>
          </ul>
          <p><code>files</code> maps paths to <code>{ owner, text }</code>.</p>`,
        starter: `function makeKernel(files) {
}

const k = makeKernel({ '/home/ada/notes': { owner: 'ada', text: 'hi' } });
console.log(k.syscall('ada', 'read', '/home/ada/notes'), k.syscall('bob', 'read', '/home/ada/notes'));`,
        solution: `function makeKernel(files) {
  const allowed = (user, f) => user === 'root' || f.owner === user;
  return {
    syscall(user, name, ...args) {
      if (name === 'read') {
        const f = files[args[0]];
        if (!f) return 'ENOENT';
        return allowed(user, f) ? f.text : 'EACCES';
      }
      if (name === 'write') {
        const [path, text] = args, f = files[path];
        if (f && !allowed(user, f)) return 'EACCES';
        files[path] = { owner: f ? f.owner : user, text };
        return 'OK';
      }
      return 'ENOSYS';
    }
  };
}

const k = makeKernel({ '/home/ada/notes': { owner: 'ada', text: 'hi' } });
console.log(k.syscall('ada', 'read', '/home/ada/notes'), k.syscall('bob', 'read', '/home/ada/notes'));`,
        tests: `
          const k = makeKernel({ '/home/ada/notes': { owner: 'ada', text: 'hi' } });
          test('owner reads', () => assertEqual(k.syscall('ada', 'read', '/home/ada/notes'), 'hi'));
          test('others refused', () => assertEqual(k.syscall('bob', 'read', '/home/ada/notes'), 'EACCES'));
          test('root reads anything', () => assertEqual(k.syscall('root', 'read', '/home/ada/notes'), 'hi'));
          test('missing file', () => assertEqual(k.syscall('ada', 'read', '/nope'), 'ENOENT'));
          test('write then read', () => { assertEqual(k.syscall('bob', 'write', '/tmp/x', 'yo'), 'OK'); assertEqual(k.syscall('bob', 'read', '/tmp/x'), 'yo'); assertEqual(k.syscall('ada', 'write', '/tmp/x', 'no'), 'EACCES'); });
          test('unknown call', () => assertEqual(k.syscall('ada', 'reboot'), 'ENOSYS'));
        `,
        hint: 'One helper for the permission rule, then a branch per system call name.'
      }
    ],
    quiz: [
      { q: 'Which is a job of the operating system?', options: ['Sharing the CPU and memory between programs', 'Designing web pages', 'Manufacturing chips', 'Writing emails'], answer: 0, explain: 'It is the referee and helper.' },
      { q: 'The kernel runs in…', options: ['User mode', 'Kernel (privileged) mode', 'The browser', 'The cloud'], answer: 1, explain: 'Ring 0 / EL1.' },
      { q: 'How does an app ask the kernel to read a file?', options: ['It reads the disk directly', 'With a system call', 'By restarting the computer', 'Through the screen'], answer: 1, explain: 'The only door into the kernel.' },
      { q: 'Why does one app crashing not usually crash the computer?', options: ['Apps run in user mode, kept apart from the kernel and each other', 'Apps never crash', 'The screen protects it', 'RAM is unlimited'], answer: 0, explain: 'Privilege levels plus virtual memory.' },
      { q: 'Linux is mostly a…', options: ['Microkernel', 'Monolithic kernel (with loadable modules)', 'Web browser', 'File system'], answer: 1, explain: 'Drivers run inside it.' },
      { q: 'Android is built on…', options: ['The Windows kernel', 'The Linux kernel', 'The XNU kernel', 'No kernel'], answer: 1, explain: 'With its own user space.' }
    ],
    project: {
      id: 'os-project',
      kind: 'decision',
      title: 'What would break without the OS?',
      instructions: `<p>Imagine a computer where apps run directly on the hardware with no operating system, like very early computers or some tiny microcontrollers. Three apps want to run at once: a music player, a web browser and a word processor.</p>`,
      prompts: [
        { label: 'List at least four problems that would appear', rows: 4 },
        { label: 'For each problem, which part of a modern OS solves it?', rows: 4 },
        { label: 'When is running without an OS (or with a tiny one) actually a good idea?', rows: 2 }
      ],
      checklist: [
        'Sharing the CPU (scheduler) and memory (virtual memory)',
        'Each app needing its own drivers for every device',
        'No protection: a bug or malicious app can overwrite others or read their data',
        'No shared file system or common services',
        'Bare metal or an RTOS suits tiny, single-purpose, real-time devices'
      ],
      model: `<p><b>Problems</b>: the apps would fight over the CPU (whoever runs first keeps it) and over memory (one could overwrite another\'s data); each would need its own code for the screen, sound card, network and SSD; there would be no shared files, so the word processor could not open a downloaded document; and nothing would stop a buggy or malicious app from reading the others\' data or wiping the disk.</p>
        <p><b>Solutions</b>: the <b>scheduler</b> shares the CPU; <b>virtual memory</b> gives each app its own memory; <b>drivers</b> talk to devices once for everyone; the <b>file system</b> gives shared files; <b>user and kernel mode</b>, <b>system calls</b> and <b>permissions</b> provide protection.</p>
        <p><b>When bare metal fits</b>: tiny single-purpose devices such as a microwave controller or a sensor, where there is only one program, little memory, and timing must be exact. Many use a small real-time OS (RTOS) instead.</p>`,
      hint: 'Think about the CPU, memory, devices, files and safety in turn.'
    }
  });
})();
