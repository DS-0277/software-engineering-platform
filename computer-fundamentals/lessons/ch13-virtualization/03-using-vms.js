(function () {
  window.LESSONS.push({
    id: 'using-vms',
    title: 'Using Virtual Machines',
    summary: 'A practical tour of desktop VMs: picking a tool (VirtualBox, VMware, UTM, Parallels, Hyper-V), giving a VM CPU, RAM and disk, disk image formats, snapshots and clones, the three common network modes (NAT, bridged, host-only), and good habits.',
    sections: [
      {
        heading: 'Picking a tool',
        html: `
          <table class="tbl">
            <tr><th>Tool</th><th>Runs on</th><th>Notes</th></tr>
            <tr><td><b>VirtualBox</b></td><td>Windows, Linux, Intel Macs</td><td>Free and open source; the classic learning tool.</td></tr>
            <tr><td><b>VMware Workstation / Fusion</b></td><td>Windows, Linux / Mac</td><td>Polished, now free for personal use.</td></tr>
            <tr><td><b>Hyper-V</b></td><td>Windows Pro and up</td><td>Built into Windows; also powers WSL 2.</td></tr>
            <tr><td><b>UTM</b></td><td>Mac (Apple silicon and Intel)</td><td>Free; uses Apple\'s hypervisor for ARM guests and QEMU to emulate other CPUs.</td></tr>
            <tr><td><b>Parallels Desktop</b></td><td>Mac</td><td>Paid; the smoothest way to run Windows on ARM on a Mac.</td></tr>
          </table>
          <p>One thing matters more than the tool: <b>the guest CPU type</b>. On an Apple silicon Mac, ARM guests (ARM Linux, Windows on ARM) run fast under virtualization. An x86 guest must be <b>emulated</b> instruction by instruction and is many times slower (Lesson 1).</p>`
      },
      {
        heading: 'CPU, RAM and disk',
        html: `
          <p>When you create a VM you choose how much of the host to lend it:</p>
          <ul>
            <li><b>vCPUs</b>: virtual cores. The guest sees them as real cores; each is a thread the host schedules. Giving a VM all your cores starves the host. Half is a sensible ceiling.</li>
            <li><b>RAM</b>: usually reserved while the VM runs. Host RAM minus all running VMs\' RAM must leave enough for the host, or everything starts swapping (Chapter 6).</li>
            <li><b>Disk</b>: a big file on the host that the guest sees as a whole drive. A <b>dynamically allocated</b> (thin) disk starts small and grows as the guest writes; a <b>fixed</b> (thick) disk takes all its space at once but is a little faster.</li>
          </ul>
          <p>Disk image formats you will meet: <b>VDI</b> (VirtualBox), <b>VMDK</b> (VMware), <b>VHDX</b> (Hyper-V), <b>qcow2</b> (QEMU/KVM, UTM). Tools such as <code>qemu-img convert</code> turn one into another. To install an OS you attach an <b>ISO</b> file, a disc image, as a virtual DVD drive.</p>`
      },
      {
        heading: 'Snapshots and clones',
        html: `
          <p>A <b>snapshot</b> saves the VM\'s state at a moment so you can go back to it later. It is cheap because of <b>copy-on-write</b>: after the snapshot, the original disk is frozen and new writes go to a separate <b>difference file</b>. Going back simply throws away the difference file.</p>
          <ul>
            <li>Take one before a risky change: an update, a strange installer, a malware sample.</li>
            <li>A chain of many snapshots slows the disk (each read may search several difference files) and eats space. Delete old ones.</li>
            <li>A snapshot is <b>not a backup</b> (Chapter 7): it lives on the same disk as the VM.</li>
          </ul>
          <p>A <b>clone</b> is a copy of a VM. A <b>full clone</b> copies the whole disk and is independent; a <b>linked clone</b> shares the parent\'s disk and stores only its own changes, so ten test VMs can share one base image.</p>`
      },
      {
        heading: 'Network modes',
        html: `
          <table class="tbl">
            <tr><th>Mode</th><th>What the VM gets</th><th>Use it for</th></tr>
            <tr><td><b>NAT</b> (the default)</td><td>A private address behind the host. It can reach the internet, but other machines cannot reach it unless you add <b>port forwarding</b>.</td><td>Everyday use, browsing, installing packages.</td></tr>
            <tr><td><b>Bridged</b></td><td>Its own address on your real network, like another computer plugged into the router.</td><td>Running a server other devices must reach.</td></tr>
            <tr><td><b>Host-only</b></td><td>A private network shared only with the host (and other VMs on it). No internet.</td><td>Labs, security testing, isolated experiments.</td></tr>
          </table>
          <p>Networking gets its own course; here it is enough to know which box to tick. Port forwarding in NAT mode says "connections to host port 2222 go to the VM\'s port 22".</p>`
      },
      {
        heading: 'Good habits',
        html: `
          <ul>
            <li>Install the guest tools or additions right after the OS (Lesson 2).</li>
            <li>Shut the guest down properly or <b>save state</b> (suspend); pulling the virtual plug can corrupt it, just like a real PC.</li>
            <li>Keep VM disks on a fast SSD; a VM on a slow external drive feels broken.</li>
            <li>Use shared folders or a shared clipboard rather than emailing files to yourself.</li>
            <li>For repeatable setups, describe the VM in a file (for example Vagrant) instead of clicking through wizards.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Giving the VM every core and most of the RAM, then wondering why the host freezes.',
      'Trying to run an x86 Windows ISO "fast" on an Apple silicon Mac.',
      'Treating a snapshot as a backup.',
      'Keeping dozens of old snapshots, slowing the disk and filling it up.',
      'Using bridged mode for a malware lab, putting it on the home network.'
    ],
    recap: [
      'Pick the tool for your host; match the guest CPU type to the host for speed.',
      'Lend vCPUs, RAM and a disk image (VDI, VMDK, VHDX, qcow2); install from an ISO.',
      'Snapshots use copy-on-write difference files; they are not backups.',
      'Full clones are independent; linked clones share a base disk.',
      'NAT for everyday use, bridged to be reachable on the network, host-only for isolation.'
    ],
    exercises: [
      {
        id: 'vmuse-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which network mode?',
        instructions: '<p>Pick the network mode for each VM.</p>',
        buckets: ['NAT', 'Bridged', 'Host-only'],
        items: [
          { text: 'A Linux VM for browsing and installing packages', bucket: 'NAT', why: 'Internet out, nothing in.' },
          { text: 'A home media server the TV must find', bucket: 'Bridged', why: 'It needs its own address on the home network.' },
          { text: 'A lab where you study a malware sample', bucket: 'Host-only', why: 'No route to the internet or the home network.' },
          { text: 'A VM you SSH into through host port 2222', bucket: 'NAT', why: 'NAT plus port forwarding.' },
          { text: 'Two VMs practising a client and server, cut off from everything else', bucket: 'Host-only', why: 'A private network between host and VMs.' }
        ],
        hint: 'Who needs to reach the VM, and should it reach the internet?'
      },
      {
        id: 'vmuse-est',
        kind: 'estimate',
        title: 'How many VMs fit?',
        instructions: '<p>Your laptop has 32 GB of RAM. The host needs 8 GB for itself. Each test VM needs 4 GB. How many VMs can run at once without swapping?</p>',
        answer: 6,
        range: [6, 6],
        unit: 'VMs',
        steps: ['RAM left for VMs: 32 − 8 = 24 GB.', '24 ÷ 4 = 6 VMs.'],
        hint: 'Subtract the host\'s share first.'
      },
      {
        id: 'vmuse-code',
        title: 'Copy-on-write snapshots',
        instructions: `<p>Model a VM disk as an object mapping block numbers to contents. Write <code>makeDisk(base)</code> returning an object with <code>read(block)</code>, <code>write(block, data)</code>, <code>snapshot()</code> and <code>revert()</code>. After <code>snapshot()</code>, writes go to a new difference layer; <code>read</code> checks the newest layer first. <code>revert()</code> throws away the newest layer. Reading a block nobody wrote returns <code>null</code>.</p>`,
        starter: `function makeDisk(base) {
}

const d = makeDisk({ 0: 'boot', 1: 'home' });
d.snapshot();
d.write(1, 'oops');
console.log(d.read(1));
d.revert();
console.log(d.read(1));`,
        solution: `function makeDisk(base) {
  const layers = [Object.assign({}, base)];
  return {
    read(block) {
      for (let i = layers.length - 1; i >= 0; i--) {
        if (block in layers[i]) return layers[i][block];
      }
      return null;
    },
    write(block, data) { layers[layers.length - 1][block] = data; },
    snapshot() { layers.push({}); },
    revert() { if (layers.length > 1) layers.pop(); }
  };
}

const d = makeDisk({ 0: 'boot', 1: 'home' });
d.snapshot();
d.write(1, 'oops');
console.log(d.read(1));
d.revert();
console.log(d.read(1));`,
        tests: `
          test('reads base', () => assertEqual(makeDisk({ 0: 'a' }).read(0), 'a'));
          test('missing is null', () => assertEqual(makeDisk({}).read(5), null));
          test('write after snapshot', () => { const d = makeDisk({ 1: 'x' }); d.snapshot(); d.write(1, 'y'); assertEqual(d.read(1), 'y'); });
          test('revert', () => { const d = makeDisk({ 1: 'x' }); d.snapshot(); d.write(1, 'y'); d.revert(); assertEqual(d.read(1), 'x'); });
          test('two snapshots', () => { const d = makeDisk({}); d.write(0, 'a'); d.snapshot(); d.write(0, 'b'); d.snapshot(); d.write(0, 'c'); d.revert(); assertEqual(d.read(0), 'b'); });
        `,
        hint: 'Keep an array of layers; the last one takes writes, and reads search from the end.'
      }
    ],
    quiz: [
      { q: 'On an Apple silicon Mac, which guest runs fastest?', options: ['x86 Windows', 'ARM Linux', 'An old PowerPC OS', 'They are all the same'], answer: 1, explain: 'Same CPU type means virtualization, not emulation.' },
      { q: 'A dynamically allocated (thin) disk…', options: ['Takes all its space at once', 'Starts small and grows as the guest writes', 'Is read only', 'Lives in RAM'], answer: 1, explain: 'Fixed disks reserve everything up front.' },
      { q: 'How does a snapshot stay cheap?', options: ['It compresses the whole disk', 'Copy-on-write: new writes go to a difference file', 'It only saves RAM', 'It uploads to the cloud'], answer: 1, explain: 'Reverting discards the difference file.' },
      { q: 'Why is a snapshot not a backup?', options: ['It is too slow', 'It sits on the same disk as the VM, so losing the disk loses both', 'It cannot be restored', 'It is encrypted'], answer: 1, explain: 'Backups live somewhere else.' },
      { q: 'Which network mode puts a VM on your real network with its own address?', options: ['NAT', 'Bridged', 'Host-only', 'None'], answer: 1, explain: 'Like plugging in another computer.' },
      { q: 'A linked clone…', options: ['Copies the whole disk', 'Shares the parent\'s disk and stores only its own changes', 'Runs on another host', 'Cannot be started'], answer: 1, explain: 'Saves space for many similar VMs.' }
    ],
    project: {
      id: 'vmuse-project',
      kind: 'decision',
      title: 'Plan a home lab',
      instructions: '<p>You have a 16 GB laptop and want to practise: a Linux web server, a Windows client that browses to it, and a separate place to open suspicious files. Plan the VMs.</p>',
      prompts: [
        { label: 'VMs, with vCPUs and RAM for each', rows: 4 },
        { label: 'Network mode for each, and why', rows: 3 },
        { label: 'Snapshot plan', rows: 3 }
      ],
      checklist: [
        'Total VM RAM leaves at least 4 to 6 GB for the host',
        'Server and client can reach each other',
        'The suspicious-files VM is host-only or has no network',
        'Snapshots taken before risky steps, old ones cleaned up',
        'Guest tools installed'
      ],
      model: '<p><b>VMs:</b> Linux server 1 vCPU, 2 GB; Windows client 2 vCPUs, 4 GB; analysis VM 2 vCPUs, 3 GB, run only when needed. That leaves 7 GB for the host with all three running.</p><p><b>Network:</b> server and client on NAT for updates plus a shared host-only network so the client can reach the server. Analysis VM host-only with no other adapter, or no network at all.</p><p><b>Snapshots:</b> a "clean install" snapshot of each VM; revert the analysis VM after every sample; delete snapshots older than a month.</p>',
      hint: 'Add up the RAM first, then decide who must talk to whom.'
    }
  });
})();
