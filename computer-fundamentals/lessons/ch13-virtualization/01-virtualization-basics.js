(function () {
  window.LESSONS.push({
    id: 'virtualization-basics',
    title: 'What Virtualization Is',
    summary: 'Running pretend computers on a real one: hosts, guests and virtual machines, the hypervisor that shares the hardware, type 1 and type 2 hypervisors, and why virtualization runs most of the world\'s servers, from consolidation and isolation to snapshots and testing.',
    sections: [
      {
        heading: 'A computer inside a computer',
        html: `
          <p><b>Virtualization</b> means pretending: software makes one real computer look like several separate computers. Each pretend computer is a <b>virtual machine</b> (VM). It has its own virtual CPU cores, memory, disk and network card, boots its own operating system, and has no idea that it is sharing hardware with anyone.</p>
          <ul>
            <li>The real computer is the <b>host</b>.</li>
            <li>Each VM is a <b>guest</b>, running a <b>guest OS</b> (which can differ from the host: Linux inside Windows, Windows inside a Mac).</li>
            <li>The software that creates and runs VMs and shares the hardware between them is the <b>hypervisor</b> (or virtual machine monitor).</li>
          </ul>`
      },
      {
        heading: 'Two kinds of hypervisor',
        html: `
          <table class="tbl">
            <tr><th></th><th>Type 1 ("bare metal")</th><th>Type 2 ("hosted")</th></tr>
            <tr><td>Runs on</td><td>Directly on the hardware, in place of a normal OS</td><td>As an app on top of a normal OS</td></tr>
            <tr><td>Examples</td><td>VMware ESXi, Microsoft Hyper-V, Xen, KVM (part of Linux)</td><td>VirtualBox, VMware Workstation and Fusion, Parallels Desktop, UTM</td></tr>
            <tr><td>Used for</td><td>Servers and the cloud</td><td>Desktops and laptops: testing, running another OS</td></tr>
            <tr><td>Overhead</td><td>Lowest</td><td>A little more, since the host OS is in between</td></tr>
          </table>
          <p>The line is blurry in practice: KVM turns Linux itself into a hypervisor, and when Hyper-V is turned on, Windows itself quietly becomes a guest on top of it.</p>`
      },
      {
        heading: 'Why virtualize?',
        html: `
          <ul>
            <li><b>Consolidation</b>: a typical physical server used to sit at 10 to 15% CPU. Running ten VMs on one machine saves hardware, power, cooling and space.</li>
            <li><b>Isolation</b>: a crash, virus or bad update in one VM does not touch the others or the host.</li>
            <li><b>Snapshots</b>: save a VM\'s exact state, try something risky, and roll back in seconds.</li>
            <li><b>Portability</b>: a VM is just files (a disk image and a settings file), so it can be copied, backed up or moved to another host, even while running (live migration, lesson 2).</li>
            <li><b>Testing and old software</b>: try a new OS, test a website on many systems, or keep a program that only runs on Windows XP alive safely.</li>
            <li><b>The cloud</b>: when you rent a "server" from AWS, Azure or Google Cloud, you almost always get a VM on a shared physical machine.</li>
          </ul>`
      },
      {
        heading: 'Sharing the hardware',
        html: `
          <p>The hypervisor shares each resource in the way Chapter 10\'s OS shares hardware between processes, one level lower:</p>
          <ul>
            <li><b>CPU</b>: each VM gets virtual CPUs (vCPUs). The hypervisor schedules them onto real cores. Giving out more vCPUs than there are cores (<b>overcommitting</b>) is normal, because most VMs are idle most of the time.</li>
            <li><b>Memory</b>: each VM sees its own "physical" memory, which the hypervisor maps to real RAM. Overcommitting memory is riskier: if every VM wants its RAM at once, the host must swap (Chapter 6).</li>
            <li><b>Disk</b>: a VM\'s disk is usually one large file on the host (<code>.vmdk</code>, <code>.vdi</code>, <code>.qcow2</code>, <code>.vhdx</code>). It can grow as needed ("thin provisioning").</li>
            <li><b>Network</b>: virtual network cards connect to a virtual switch inside the hypervisor.</li>
          </ul>`
      },
      {
        heading: 'Virtualization, emulation and simulation',
        html: `
          <p>These words are often mixed up:</p>
          <ul>
            <li><b>Virtualization</b>: the guest runs on the <i>same</i> instruction set as the host, and most of its instructions run directly on the real CPU. Fast: often within a few percent of native.</li>
            <li><b>Emulation</b>: software imitates a <i>different</i> CPU, translating every instruction (QEMU running an ARM system on an x86 PC, or a games-console emulator). Works across instruction sets but is much slower.</li>
            <li><b>Simulation</b>: modelling hardware in detail for design or teaching, like the toy computer in this course. Slowest, but you can see everything.</li>
          </ul>
          <p>So an Apple silicon Mac can quickly virtualize ARM Linux or ARM Windows, but running x86 Windows needs emulation and is far slower.</p>`
      }
    ],
    mistakes: [
      'Confusing virtualization (same CPU type, fast) with emulation (different CPU type, slow).',
      'Giving a VM all of the host\'s RAM, leaving the host to swap.',
      'Treating a snapshot as a backup: it usually lives on the same disk and depends on the original.',
      'Assuming a cloud "server" is a whole physical machine.'
    ],
    recap: [
      'A virtual machine is a software computer with virtual CPU, memory, disk and network.',
      'The host runs a hypervisor; each guest runs its own OS.',
      'Type 1 hypervisors run on bare metal (servers, cloud); type 2 run as apps (desktops).',
      'Benefits: consolidation, isolation, snapshots, portability, testing, the cloud.',
      'Virtualization runs the same instruction set directly; emulation translates a different one.'
    ],
    exercises: [
      {
        id: 'virt-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Type 1 or type 2?',
        instructions: '<p>Sort each hypervisor.</p>',
        buckets: ['Type 1 (bare metal)', 'Type 2 (hosted app)'],
        items: [
          { text: 'VMware ESXi on a data-centre server', bucket: 'Type 1 (bare metal)', why: 'Installed directly on the hardware.' },
          { text: 'VirtualBox on a Windows laptop', bucket: 'Type 2 (hosted app)', why: 'An app on top of Windows.' },
          { text: 'Xen running cloud servers', bucket: 'Type 1 (bare metal)', why: 'Runs directly on the hardware.' },
          { text: 'Parallels Desktop on a Mac', bucket: 'Type 2 (hosted app)', why: 'An app on macOS.' },
          { text: 'UTM on a Mac', bucket: 'Type 2 (hosted app)', why: 'An app using macOS\'s virtualization features.' },
          { text: 'Microsoft Hyper-V Server', bucket: 'Type 1 (bare metal)', why: 'It sits under Windows itself.' }
        ],
        hint: 'Does it replace the OS or run on top of one?'
      },
      {
        id: 'virt-est',
        kind: 'estimate',
        title: 'Consolidation',
        instructions: '<p>A company has 40 old physical servers, each averaging 12% CPU use. A new host has the same speed per core but 4 times as many cores as each old server. If you aim to keep each new host at about 60% CPU, how many new hosts do you need?</p>',
        answer: 2,
        range: [2, 2],
        unit: 'hosts',
        steps: 'Total work = 40 × 12% = 480% of one old server. Each new host holds 4 old servers\' worth of cores, so 60% of it is 0.6 × 400% = 240%. 480 ÷ 240 = <b>2 hosts</b> (in practice you would add a third so one can fail or be updated).',
        hint: 'Add up the total work in "old servers", then divide by what one new host can comfortably carry.'
      },
      {
        id: 'virt-code',
        title: 'Will it fit?',
        instructions: `<p>A host has <code>{ cores, ramGB }</code>. Each VM asks for <code>{ name, vcpus, ramGB }</code>. Write <code>placeVMs(host, vms, cpuRatio)</code> that places VMs in order and returns <code>{ placed: [...names], rejected: [...names] }</code>. Memory must never be overcommitted (total VM RAM at most the host RAM minus 2 GB kept for the hypervisor), but vCPUs may be overcommitted up to <code>cpuRatio</code> × cores. A VM that does not fit is rejected and the next one is tried.</p>`,
        starter: `function placeVMs(host, vms, cpuRatio = 4) {
}

const host = { cores: 8, ramGB: 64 };
const vms = [{ name: 'web', vcpus: 8, ramGB: 16 }, { name: 'db', vcpus: 8, ramGB: 32 }, { name: 'build', vcpus: 16, ramGB: 16 }, { name: 'test', vcpus: 4, ramGB: 8 }];
console.log(placeVMs(host, vms));`,
        solution: `function placeVMs(host, vms, cpuRatio = 4) {
  let cpu = 0, ram = 0;
  const placed = [], rejected = [];
  for (const vm of vms) {
    if (cpu + vm.vcpus <= host.cores * cpuRatio && ram + vm.ramGB <= host.ramGB - 2) {
      cpu += vm.vcpus; ram += vm.ramGB; placed.push(vm.name);
    } else rejected.push(vm.name);
  }
  return { placed, rejected };
}

const host = { cores: 8, ramGB: 64 };
const vms = [{ name: 'web', vcpus: 8, ramGB: 16 }, { name: 'db', vcpus: 8, ramGB: 32 }, { name: 'build', vcpus: 16, ramGB: 16 }, { name: 'test', vcpus: 4, ramGB: 8 }];
console.log(placeVMs(host, vms));`,
        tests: `
          const host = { cores: 8, ramGB: 64 };
          const vms = [{ name: 'web', vcpus: 8, ramGB: 16 }, { name: 'db', vcpus: 8, ramGB: 32 }, { name: 'build', vcpus: 16, ramGB: 16 }, { name: 'test', vcpus: 4, ramGB: 8 }];
          test('RAM limit rejects build', () => assertEqual(placeVMs(host, vms).rejected.join(), 'build'));
          test('others placed', () => assertEqual(placeVMs(host, vms).placed.join(), 'web,db,test'));
          test('CPU ratio 1', () => assertEqual(placeVMs(host, vms, 1).placed.join(), 'web'));
          test('empty', () => assertEqual(placeVMs(host, []).placed.length, 0));
        `,
        hint: 'Keep running totals of vCPUs and RAM; check both limits before adding each VM.'
      }
    ],
    quiz: [
      { q: 'What is a hypervisor?', options: ['A fast CPU', 'Software that creates and runs virtual machines and shares the hardware between them', 'A type of SSD', 'A web browser'], answer: 1, explain: 'Also called a virtual machine monitor.' },
      { q: 'In virtualization, the "guest" is…', options: ['The real computer', 'An operating system running inside a VM', 'The person using it', 'The network'], answer: 1, explain: 'The real computer is the host.' },
      { q: 'Which is a type 1 hypervisor?', options: ['VirtualBox', 'VMware ESXi', 'Parallels Desktop', 'Microsoft Word'], answer: 1, explain: 'It runs directly on the hardware.' },
      { q: 'Why can running x86 Windows on an Apple silicon Mac be slow?', options: ['Macs block Windows', 'The CPU instruction sets differ, so it needs emulation, not just virtualization', 'Windows has no drivers', 'It is not slow'], answer: 1, explain: 'ARM Windows can be virtualized quickly.' },
      { q: 'Overcommitting vCPUs (more vCPUs than real cores) is…', options: ['Impossible', 'Common, because most VMs are idle most of the time', 'Always a crash', 'Required'], answer: 1, explain: 'Memory overcommit is riskier.' },
      { q: 'What is a snapshot?', options: ['A screenshot', 'A saved state of a VM you can roll back to', 'A full off-site backup', 'A kind of CPU'], answer: 1, explain: 'Not a replacement for real backups.' }
    ],
    project: {
      id: 'virt-project',
      kind: 'decision',
      title: 'Virtualize a small office',
      instructions: `<p>A small office has five old physical servers in a cupboard: email, files, accounts software (which only runs on an old Windows version), a website and a backup server. Several are out of warranty.</p>`,
      prompts: [
        { label: 'How many physical hosts would you buy, and why that number?', rows: 3 },
        { label: 'Which servers would become VMs, and what would you do about the old accounts software?', rows: 3 },
        { label: 'What risks does virtualizing create, and how would you handle them?', rows: 3 }
      ],
      checklist: [
        'Two hosts (or more), so one can fail or be patched while VMs keep running',
        'Email, files, website and accounts as VMs; consider cloud email and a hosted website instead',
        'The old accounts software isolated in its own VM, on a locked-down network',
        'The backup server should NOT only be a VM on the same hosts: keep an off-site copy (3-2-1)',
        'Risks: all eggs in one basket, memory overcommit, snapshots mistaken for backups'
      ],
      model: `<p><b>Hosts</b>: two modern servers. One would have enough power for everything, but with two, one can fail or be updated while all VMs keep running on the other. Each should hold the full load at under about 70% use.</p>
        <p><b>VMs</b>: files, the website and accounts become VMs. Email and the website may be better moved to cloud services entirely. The old accounts software goes in its own VM with the old Windows version, kept off the internet and reachable only from the office network, which contains the risk of an unsupported OS. Snapshot it before every change.</p>
        <p><b>Risks</b>: a single host failure now takes out several services, so the second host matters. Do not overcommit memory. Most importantly, backups must not live only on the same hosts: keep an off-site or cloud copy following the 3-2-1 rule (Chapter 7). A snapshot is not a backup.</p>`,
      hint: 'Think about failure: what happens when one box dies?'
    }
  });
})();
