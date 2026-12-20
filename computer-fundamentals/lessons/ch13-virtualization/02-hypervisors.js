(function () {
  window.LESSONS.push({
    id: 'hypervisors',
    title: 'How Hypervisors Work',
    summary: 'What happens inside a hypervisor: running guest code directly on the CPU, trapping privileged instructions, hardware support (Intel VT-x, AMD-V, ARM EL2), two-level memory translation, emulated and paravirtual devices, and live migration of a running VM between hosts.',
    sections: [
      {
        heading: 'Run directly, trap the dangerous parts',
        html: `
          <p>A guest OS thinks it owns the machine. It wants to run privileged instructions: change page tables, turn interrupts off, talk to devices (Chapter 10\'s kernel mode). If it really did that, it would wreck the host and every other VM.</p>
          <p>The trick is <b>trap and emulate</b>:</p>
          <ul>
            <li>Ordinary instructions (adding, comparing, jumping, reading memory) run <b>directly</b> on the real CPU at full speed. That is most of them.</li>
            <li>When the guest tries a privileged instruction, the CPU <b>traps</b> (stops and jumps into the hypervisor, a <b>VM exit</b>).</li>
            <li>The hypervisor does a safe version of what the guest wanted, on the guest\'s <i>virtual</i> hardware, then resumes the guest (a <b>VM entry</b>).</li>
          </ul>
          <p>Each exit costs time (hundreds to thousands of cycles), so a good hypervisor is mostly about avoiding exits.</p>`
      },
      {
        heading: 'Hardware help',
        html: `
          <p>Older x86 chips had instructions that behaved differently in kernel mode without trapping, which made clean virtualization very hard. Early VMware solved it by rewriting guest code on the fly. Since about 2006, CPUs have built-in support:</p>
          <ul>
            <li><b>Intel VT-x</b> and <b>AMD-V</b> add a new, even more privileged mode for the hypervisor (often called "ring -1") underneath the guest\'s kernel mode, and guarantee that sensitive instructions trap.</li>
            <li><b>ARM</b> has exception level <b>EL2</b> for hypervisors, below the guest kernel\'s EL1.</li>
            <li><b>IOMMUs</b> (Intel VT-d, AMD-Vi) let a VM safely use a real device directly (<b>passthrough</b>), such as a graphics card, with the device\'s memory access fenced in.</li>
          </ul>
          <p>These features are often switched off in the firmware settings of new PCs (Chapter 8). Turning on "Intel Virtualization Technology" or "SVM" in the UEFI setup is a common first step before installing VirtualBox or WSL 2.</p>`
      },
      {
        heading: 'Memory: two translations',
        html: `
          <p>Inside a VM there are now two layers of addresses:</p>
          <ol>
            <li>The guest OS translates a program\'s <b>virtual address</b> to what it believes is a <b>physical address</b> (guest physical), using its own page tables (Chapter 6).</li>
            <li>The hypervisor translates that guest physical address to a real <b>host physical address</b>.</li>
          </ol>
          <p>Modern CPUs do both in hardware with <b>nested page tables</b> (Intel EPT, AMD NPT), so the guest can change its own page tables without causing VM exits. The cost is that a TLB miss (Chapter 6) now has to walk two sets of tables, which is why large pages help VMs so much.</p>
          <p>Hypervisors also save RAM by spotting identical pages in different VMs (for example, ten copies of the same OS) and keeping just one shared copy, and by asking guests to give memory back with a <b>balloon driver</b>.</p>`
      },
      {
        heading: 'Virtual devices',
        html: `
          <table class="tbl">
            <tr><th>Approach</th><th>How</th><th>Speed</th></tr>
            <tr><td><b>Full emulation</b></td><td>The hypervisor pretends to be a well-known real device (an old Intel network card, an IDE disk). Every register access traps.</td><td>Slow, but any OS has a driver for it</td></tr>
            <tr><td><b>Paravirtual</b></td><td>The guest installs special drivers that know they are in a VM and talk to the hypervisor through shared memory queues (<b>virtio</b> on Linux and KVM, VMware Tools, Hyper-V integration services, VirtualBox Guest Additions).</td><td>Much faster</td></tr>
            <tr><td><b>Passthrough</b></td><td>A real device is handed to one VM through the IOMMU.</td><td>Native speed, but that VM owns the device</td></tr>
          </table>
          <p>Installing the guest additions or tools is the single biggest speed-up for a desktop VM: faster disk and network, a properly sized screen, a shared clipboard and folders.</p>`
      },
      {
        heading: 'Live migration',
        html: `
          <p>Because a VM is just state, a running VM can be moved from one physical host to another with only a fraction of a second of pause:</p>
          <ol>
            <li>Copy all of the VM\'s memory to the new host while it keeps running.</li>
            <li>Copy again the pages that changed during the first copy, and repeat a few times; each round is smaller.</li>
            <li>Pause the VM, copy the last few changed pages and the CPU state, and resume it on the new host.</li>
            <li>The network is told the VM\'s address now lives on the new host.</li>
          </ol>
          <p>The disk usually sits on shared storage, so it does not need copying. This is how cloud providers patch and replace physical machines without customers noticing.</p>`
      }
    ],
    mistakes: [
      'Forgetting to enable VT-x / AMD-V in the firmware, then blaming the VM software.',
      'Not installing guest additions or tools, and living with a slow, small-screen VM.',
      'Thinking every guest instruction is translated: most run directly on the CPU.',
      'Assuming passthrough devices can be shared between VMs.'
    ],
    recap: [
      'Trap and emulate: ordinary instructions run directly; privileged ones cause VM exits to the hypervisor.',
      'VT-x, AMD-V and ARM EL2 add a hypervisor mode; IOMMUs make device passthrough safe.',
      'Nested page tables translate guest virtual → guest physical → host physical in hardware.',
      'Devices: emulated (compatible, slow), paravirtual like virtio (fast), passthrough (native).',
      'Live migration copies memory in rounds, then pauses briefly to switch hosts.'
    ],
    exercises: [
      {
        id: 'hyp-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Direct or trapped?',
        instructions: '<p>When a guest runs each instruction, does it normally run directly on the CPU or cause a VM exit?</p>',
        buckets: ['Runs directly', 'Causes a VM exit'],
        items: [
          { text: 'Adding two registers', bucket: 'Runs directly', why: 'Harmless.' },
          { text: 'Reading a value from the guest\'s own memory', bucket: 'Runs directly', why: 'Nested page tables handle it in hardware.' },
          { text: 'Writing to an emulated network card\'s register', bucket: 'Causes a VM exit', why: 'The hypervisor must emulate the device.' },
          { text: 'Halting the CPU because the guest is idle', bucket: 'Causes a VM exit', why: 'The hypervisor gives the core to another VM.' },
          { text: 'A loop comparing numbers and jumping', bucket: 'Runs directly', why: 'Ordinary code.' },
          { text: 'Reprogramming the real interrupt controller', bucket: 'Causes a VM exit', why: 'Privileged: it would affect the host.' }
        ],
        hint: 'Could it affect anything outside the VM?'
      },
      {
        id: 'hyp-order',
        kind: 'scenario',
        type: 'order',
        title: 'Live migration',
        instructions: '<p>Put the steps of a live migration in order.</p>',
        items: [
          'Copy all of the VM\'s memory to the new host while it keeps running',
          'Copy the pages that changed during that copy, and repeat while the rounds shrink',
          'Pause the VM briefly',
          'Copy the last changed pages and the CPU registers',
          'Resume the VM on the new host and update the network'
        ],
        hint: 'Most of the copying happens while the VM is still running.'
      },
      {
        id: 'hyp-code',
        title: 'Two-level address translation',
        instructions: `<p>Pages are 4,096 bytes. The guest\'s page table maps guest virtual page numbers to guest physical page numbers, and the hypervisor\'s table maps guest physical pages to host physical pages. Write <code>translate(addr, guestTable, hostTable)</code> returning the host physical address, keeping the offset within the page. Throw <code>'guest page fault'</code> or <code>'host page fault'</code> (as the error message) when a mapping is missing.</p>`,
        starter: `function translate(addr, guestTable, hostTable) {
}

const guest = { 0: 5, 1: 2 };
const host = { 2: 40, 5: 17 };
console.log(translate(4100, guest, host));`,
        solution: `function translate(addr, guestTable, hostTable) {
  const PAGE = 4096;
  const page = Math.floor(addr / PAGE), offset = addr % PAGE;
  if (!(page in guestTable)) throw new Error('guest page fault');
  const gpp = guestTable[page];
  if (!(gpp in hostTable)) throw new Error('host page fault');
  return hostTable[gpp] * PAGE + offset;
}

const guest = { 0: 5, 1: 2 };
const host = { 2: 40, 5: 17 };
console.log(translate(4100, guest, host));`,
        tests: `
          const guest = { 0: 5, 1: 2 }, host = { 2: 40, 5: 17 };
          test('page 1', () => assertEqual(translate(4100, guest, host), 40 * 4096 + 4));
          test('page 0', () => assertEqual(translate(10, guest, host), 17 * 4096 + 10));
          test('guest fault', () => { try { translate(3 * 4096, guest, host); assertEqual('no error', 'error'); } catch (e) { assertEqual(e.message, 'guest page fault'); } });
          test('host fault', () => { try { translate(0, { 0: 9 }, host); assertEqual('no error', 'error'); } catch (e) { assertEqual(e.message, 'host page fault'); } });
        `,
        hint: 'Split the address into page number and offset, look up twice, then rebuild the address.'
      }
    ],
    quiz: [
      { q: 'In "trap and emulate", what happens to ordinary guest instructions?', options: ['They are all translated', 'They run directly on the real CPU', 'They are skipped', 'They run on the GPU'], answer: 1, explain: 'Only privileged ones trap.' },
      { q: 'Intel VT-x and AMD-V are…', options: ['Graphics cards', 'CPU features that support hypervisors', 'File systems', 'Network protocols'], answer: 1, explain: 'Often must be enabled in firmware.' },
      { q: 'Nested page tables (EPT/NPT) translate…', options: ['Only virtual to physical in the guest', 'Guest virtual to guest physical to host physical, in hardware', 'Disk blocks', 'IP addresses'], answer: 1, explain: 'Avoiding VM exits on page table changes.' },
      { q: 'Why install VirtualBox Guest Additions or VMware Tools?', options: ['They add games', 'Paravirtual drivers make disk, network and display much faster and better integrated', 'They are required to boot', 'They remove the hypervisor'], answer: 1, explain: 'Shared clipboard and folders too.' },
      { q: 'Device passthrough lets a VM…', options: ['Share a device with all VMs', 'Use a real device directly at native speed, fenced in by the IOMMU', 'Avoid using any devices', 'Emulate an old device'], answer: 1, explain: 'Only that VM can use it.' },
      { q: 'Live migration moves a running VM by…', options: ['Shutting it down and copying the disk', 'Copying memory in rounds while it runs, then pausing briefly to switch', 'Reinstalling the OS', 'Emailing it'], answer: 1, explain: 'Downtime is usually a fraction of a second.' }
    ],
    project: {
      id: 'hyp-project',
      title: 'Simulate live migration',
      instructions: `<p>Write <code>migrate(totalPages, dirtyRate, bandwidth, maxPause)</code>. Each round copies a number of pages at <code>bandwidth</code> pages per second; while it copies, the running VM dirties <code>dirtyRate</code> pages per second, which must be copied in the next round. The first round copies all pages. Keep doing rounds until the pages left can be copied within <code>maxPause</code> seconds; then pause and copy them. Stop with an error if a round does not shrink (the VM dirties pages as fast as you copy them). Return <code>{ rounds, totalSeconds, pauseSeconds }</code>, where <code>rounds</code> counts the copy rounds before the pause and times are rounded to 3 decimals.</p>`,
      starter: `function migrate(totalPages, dirtyRate, bandwidth, maxPause) {
}

console.log(migrate(1000000, 20000, 200000, 0.05));`,
      solution: `function migrate(totalPages, dirtyRate, bandwidth, maxPause) {
  let toCopy = totalPages, rounds = 0, total = 0;
  while (toCopy / bandwidth > maxPause) {
    const t = toCopy / bandwidth;
    const next = Math.min(totalPages, dirtyRate * t);
    if (next >= toCopy) throw new Error('migration cannot converge');
    total += t;
    rounds++;
    toCopy = next;
  }
  const pause = toCopy / bandwidth;
  total += pause;
  const r = (x) => Math.round(x * 1000) / 1000;
  return { rounds, totalSeconds: r(total), pauseSeconds: r(pause) };
}

console.log(migrate(1000000, 20000, 200000, 0.05));`,
      tests: `
        test('rounds', () => assertEqual(migrate(1000000, 20000, 200000, 0.05).rounds, 2));
        test('pause small', () => assertEqual(migrate(1000000, 20000, 200000, 0.05).pauseSeconds, 0.05));
        test('total', () => assertEqual(migrate(1000000, 20000, 200000, 0.05).totalSeconds, 5.55));
        test('small VM fits in the pause', () => assertEqual(migrate(1000, 0, 100000, 0.05).rounds, 0));
        test('too busy', () => assertThrows(() => migrate(1000000, 300000, 200000, 0.05)));
      `,
      hint: 'Round 1 takes totalPages / bandwidth seconds and leaves dirtyRate × that many pages; loop until the remainder is small enough to pause for.'
    }
  });
})();
