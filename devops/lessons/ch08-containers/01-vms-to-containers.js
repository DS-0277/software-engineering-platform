window.LESSONS.push({
  id: 'vms-to-containers',
  title: 'From virtual machines to containers',
  summary: 'What virtual machines and containers share, how strictly they are separated, and what each of them costs.',
  sections: [
    {
      heading: 'Two ways to share one machine',
      html: `
<p>Harbour Café has one strong server and four programs that should not get in each other's way. There are two ways to separate them.</p>
<p>A <b>virtual machine</b> (VM) is a complete pretended computer. It has its own virtual disk, its own network card, and its own <b>kernel</b>, the core of the operating system. A program called the <b>hypervisor</b> hands out the real hardware.</p>
<p>A <b>container</b> is much less: one or more ordinary processes on the server, which the kernel shows a private world. All containers use the <b>same kernel</b>, the one of the server.</p>
`
    },
    {
      heading: 'What each one costs',
      html: `
<div class="tbl"><table><tr><th></th><th>Virtual machine</th><th>Container</th></tr><tr><td>Start</td><td>Half a minute to minutes</td><td>Less than a second</td></tr><tr><td>Extra memory</td><td>Hundreds of megabytes for its own system</td><td>A few megabytes</td></tr><tr><td>Size of the image</td><td>Gigabytes</td><td>Often 20 to 200 megabytes</td></tr><tr><td>Kernel</td><td>Its own</td><td>Shared with the server</td></tr><tr><td>Separation</td><td>Strong: a thin, well-guarded border</td><td>Good, but a hole in the kernel concerns everybody</td></tr><tr><td>Another operating system</td><td>Possible, for example Windows on Linux</td><td>Not possible</td></tr></table></div>
`
    },
    {
      heading: 'Not a competition',
      html: `
<p>Most containers in the world run <b>inside</b> virtual machines. The cloud gives you a VM, and you run twenty containers in it. The VM separates you from other customers. The containers separate your programs from each other.</p>
<p>For code from strangers there is something in between: tiny VMs such as <b>Firecracker</b> or <b>Kata Containers</b>. They start almost as fast as a container and still have their own kernel.</p>
`,
      tip: 'On a Mac or on Windows there is no Linux kernel. Docker Desktop therefore starts a small Linux VM in the background, and all your containers live in it.'
    }
  ],
  exercises: [
    {
      id: 'vms-to-containers-1',
      title: 'One kernel for all',
      instructions: `<p>Prove that a container has no kernel of its own. Compare the kernel version of the machine with the one a container sees, then look at the file system: that one is really different.</p>
<ol><li>Print the kernel version of the machine with <code>uname -r</code>.</li><li>Print the kernel version inside a container made from <code>alpine</code>.</li><li>Print <code>/etc/os-release</code> inside a container made from <code>alpine:3.23</code>.</li></ol>`,
      kind: 'ops',
      boards: ["docker"],
      goals: [
      { t: 'You asked the machine', f: function (w, h) { return (h.ran(/^uname -r/)); } },
      { t: 'You asked a container', f: function (w, h) { return (h.ran(/^docker run .*alpine\S* uname -r/)); } },
      { t: 'You looked at the system files of a container', f: function (w, h) { return (h.ran(/^docker run .*alpine\S* cat \/etc\/os-release/)); } }
    ],
      done: 'The same version twice: one kernel. But the files come from Alpine, not from the machine. A container brings its own files and borrows the kernel.',
      hint: '<code>docker run --rm alpine uname -r</code> starts a container, runs one command and removes the container again.',
      solution: { run: `uname -r
docker run --rm alpine uname -r
docker run --rm alpine:3.23 cat /etc/os-release` }
    }
  ],
  quiz: [
    { q: 'What do all containers on one server share?', options: ['Their files', 'Their list of processes', 'The kernel', 'Their network address'], answer: 2, explain: 'That is why they start so quickly, and why a hole in the kernel concerns all of them.' },
    { q: 'Why does a container start in less than a second?', options: ['It is kept in memory all the time', 'No operating system has to start, only a process', 'It has no files', 'The hypervisor is faster'], answer: 1, explain: 'From the kernel\'s point of view, it is just another process.' },
    { q: 'A customer uploads programs that you are to run. What is the safest choice?', options: ['All in one container', 'One container each, as root', 'A small virtual machine for each, such as Firecracker', 'Directly on the server'], answer: 2, explain: 'Code from strangers deserves a border with its own kernel.' }
  ],
  project:
  {
    id: 'vms-to-containers-p',
    title: 'House or cabin?',
    instructions: `<p>Decide for four programs of the café whether they get a virtual machine or a container, and give a reason for each: the website, an old till program that only runs on Windows, the database, and a service that runs small scripts uploaded by partner cafés.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Website |', placeholder: '', rows: 4 }, { label: 'Old till program for Windows |', placeholder: '', rows: 4 }, { label: 'Database', placeholder: 'There is more than one good answer', rows: 4 }, { label: 'Scripts of the partners |', placeholder: '', rows: 4 }],
    checklist: ['Each decision names a reason, not a preference', 'The kernel plays a role in at least two reasons', 'The Windows program does not run in a Linux container'],
    model: `<p><b>Website:</b> container. It is our own code, gets new versions every day and should start quickly.</p>
<p><b>Till program:</b> virtual machine with Windows. A Linux kernel cannot run it.</p>
<p><b>Database:</b> both work. We take a managed database or a VM, because it lives for years, needs a lot of memory and is rarely replaced. In a container it would need a carefully kept volume.</p>
<p><b>Scripts of the partners:</b> a tiny VM for each run. It is code from strangers, and a shared kernel would be too thin a wall.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
