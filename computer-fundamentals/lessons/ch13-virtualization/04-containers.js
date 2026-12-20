(function () {
  window.LESSONS.push({
    id: 'containers',
    title: 'Containers',
    summary: 'How containers isolate programs without a second operating system: one shared kernel, namespaces that limit what a process can see, cgroups that limit what it can use, layered images versus running containers, and how containers compare with virtual machines.',
    sections: [
      {
        heading: 'Isolation without a second OS',
        html: `
          <p>A VM fakes a whole computer and runs a whole guest OS on it. Often that is more than you need. You just want your program, with its exact libraries and settings, to run the same everywhere, without fighting the other programs on the machine.</p>
          <p>A <b>container</b> is an ordinary process (Chapter 10) on the host, run by the host\'s own kernel, but fenced in so that it:</p>
          <ul>
            <li><b>sees</b> only its own files, processes, network and host name, and</li>
            <li><b>uses</b> only the CPU, memory and disk speed it is allowed.</li>
          </ul>
          <p>There is no guest kernel to boot, so a container starts in well under a second and uses only the memory its program needs. The Linux kernel supplies the two fences: <b>namespaces</b> and <b>cgroups</b>.</p>`
      },
      {
        heading: 'Namespaces: what a process can see',
        html: `
          <p>A <b>namespace</b> gives a group of processes their own private view of one kind of system resource:</p>
          <table class="tbl">
            <tr><th>Namespace</th><th>The container sees</th></tr>
            <tr><td><b>PID</b></td><td>Only its own processes. Its first program is process 1.</td></tr>
            <tr><td><b>Mount</b></td><td>Its own file tree, built from the image, not the host\'s files.</td></tr>
            <tr><td><b>Network</b></td><td>Its own network interfaces, addresses and ports.</td></tr>
            <tr><td><b>UTS</b></td><td>Its own host name.</td></tr>
            <tr><td><b>User</b></td><td>Its own user ids: "root" inside can map to an ordinary user outside.</td></tr>
            <tr><td><b>IPC</b></td><td>Its own shared memory and message queues.</td></tr>
          </table>
          <p>Run <code>ps</code> inside a container and you see two or three processes. Run it on the host and the same processes appear, with different numbers, among hundreds of others. Same processes, different views.</p>`
      },
      {
        heading: 'Cgroups: what a process can use',
        html: `
          <p><b>Control groups</b> (cgroups) put limits and accounting on groups of processes:</p>
          <ul>
            <li><b>CPU</b>: "at most 1.5 cores", or a share relative to other groups.</li>
            <li><b>Memory</b>: "at most 512 MB". Go over and the kernel\'s OOM killer (Chapter 6) stops a process <i>in that container</i>, not a random one on the host.</li>
            <li><b>Disk I/O</b> and number of <b>processes</b>, so a runaway program or fork bomb cannot take the machine down.</li>
          </ul>
          <p>Namespaces without cgroups would hide neighbours but let one container eat all the RAM. Cgroups without namespaces would limit usage but let everyone see everything. Together they make a container.</p>`
      },
      {
        heading: 'Images and containers',
        html: `
          <p>An <b>image</b> is a read-only template: a stack of file-system <b>layers</b> (a base such as Debian or Alpine, then the language runtime, then your libraries, then your code) plus settings like which command to start. A <b>container</b> is a running instance of an image, with one thin writable layer on top.</p>
          <p>It is the class and object idea from programming, or the ISO and the installed VM: one image, many containers.</p>
          <ul>
            <li>Layers are shared: twenty containers from the same image store its files once.</li>
            <li>Writes inside a container go to its own top layer (copy-on-write, like VM snapshots in Lesson 3) and vanish when the container is removed.</li>
            <li>Data that must survive goes in a <b>volume</b> (Lesson 5).</li>
          </ul>
          <p>The image format is an open standard (<b>OCI</b>), so images built with Docker also run under Podman, containerd, Kubernetes and cloud services.</p>`
      },
      {
        heading: 'Containers versus VMs',
        html: `
          <table class="tbl">
            <tr><th></th><th>Virtual machine</th><th>Container</th></tr>
            <tr><td>Kernel</td><td>Its own guest kernel</td><td>Shares the host kernel</td></tr>
            <tr><td>Start time</td><td>Tens of seconds</td><td>Under a second</td></tr>
            <tr><td>Size</td><td>Gigabytes</td><td>Megabytes</td></tr>
            <tr><td>Isolation</td><td>Strong: a hardware boundary</td><td>Good, but a kernel bug can break out</td></tr>
            <tr><td>Other OSes</td><td>Any OS for that CPU</td><td>Same kernel type only (Linux containers need a Linux kernel)</td></tr>
          </table>
          <p>That last row is why Docker Desktop on a Mac or Windows quietly runs a small <b>Linux VM</b> and puts your containers inside it. In the cloud the two are combined too: containers from different customers usually run inside separate VMs.</p>`
      }
    ],
    mistakes: [
      'Thinking a container includes its own kernel: it uses the host\'s.',
      'Storing important data inside the container\'s writable layer and losing it on removal.',
      'Treating containers as a strong security wall between untrusted customers.',
      'Confusing the image (template) with the container (running instance).',
      'Running everything as root inside the container "because it is isolated".'
    ],
    recap: [
      'A container is a fenced-in process sharing the host kernel.',
      'Namespaces limit what it sees: PID, mount, network, UTS, user, IPC.',
      'Cgroups limit what it uses: CPU, memory, I/O, process count.',
      'Images are read-only layer stacks; containers add a thin writable layer.',
      'VMs isolate more strongly and run any OS; containers are lighter and faster.'
    ],
    exercises: [
      {
        id: 'ctr-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Namespace or cgroup?',
        instructions: '<p>Is each feature provided by a namespace or a cgroup?</p>',
        buckets: ['Namespace (what it sees)', 'Cgroup (what it uses)'],
        items: [
          { text: 'The container\'s program is process 1', bucket: 'Namespace (what it sees)', why: 'PID namespace.' },
          { text: 'Memory capped at 256 MB', bucket: 'Cgroup (what it uses)', why: 'Memory controller.' },
          { text: 'Its own host name', bucket: 'Namespace (what it sees)', why: 'UTS namespace.' },
          { text: 'At most 2 CPU cores', bucket: 'Cgroup (what it uses)', why: 'CPU controller.' },
          { text: 'Its own file tree from the image', bucket: 'Namespace (what it sees)', why: 'Mount namespace.' },
          { text: 'A fork bomb stops at 100 processes', bucket: 'Cgroup (what it uses)', why: 'PIDs controller.' }
        ],
        hint: 'Seeing versus using.'
      },
      {
        id: 'ctr-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'VM or container?',
        instructions: '<p>A school wants to give each of 300 students a sandbox where they may run any code, including code that tries to attack the machine. Different students must never affect each other. What is the safest base?</p>',
        options: [
          { text: 'Lightweight VMs (or containers inside separate VMs)', why: 'Correct. Untrusted code needs the hardware boundary of a VM; microVMs keep it cheap (Lesson 6).' },
          { text: 'Plain containers on one shared host', why: 'One kernel bug would let a student reach everyone else.' },
          { text: 'One shared user account', why: 'No isolation at all.' },
          { text: 'Separate folders', why: 'Folders do not isolate processes.' }
        ],
        answer: 0,
        hint: 'What happens if the shared kernel has a bug?'
      },
      {
        id: 'ctr-code',
        title: 'Shared layers',
        instructions: `<p>Each image is a list of layers <code>{ id, mb }</code>, bottom first. Layers with the same id are stored once on disk. Write <code>diskUsage(images)</code> returning the total megabytes needed to store all the images.</p>`,
        starter: `function diskUsage(images) {
}

const base = { id: 'debian', mb: 120 };
const node = { id: 'node20', mb: 180 };
console.log(diskUsage([
  [base, node, { id: 'shop', mb: 15 }],
  [base, node, { id: 'blog', mb: 8 }]
]));`,
        solution: `function diskUsage(images) {
  const seen = new Map();
  for (const img of images) for (const layer of img) seen.set(layer.id, layer.mb);
  let total = 0;
  for (const mb of seen.values()) total += mb;
  return total;
}

const base = { id: 'debian', mb: 120 };
const node = { id: 'node20', mb: 180 };
console.log(diskUsage([
  [base, node, { id: 'shop', mb: 15 }],
  [base, node, { id: 'blog', mb: 8 }]
]));`,
        tests: `
          const base = { id: 'debian', mb: 120 }, node = { id: 'node20', mb: 180 };
          test('shared', () => assertEqual(diskUsage([[base, node, { id: 'shop', mb: 15 }], [base, node, { id: 'blog', mb: 8 }]]), 323));
          test('none', () => assertEqual(diskUsage([]), 0));
          test('one image', () => assertEqual(diskUsage([[base]]), 120));
          test('different bases', () => assertEqual(diskUsage([[base], [{ id: 'alpine', mb: 7 }]]), 127));
        `,
        hint: 'Count each layer id once.'
      }
    ],
    quiz: [
      { q: 'What does a container share with the host?', options: ['Nothing', 'The kernel', 'Only the screen', 'Its own BIOS'], answer: 1, explain: 'That is why it is light and quick to start.' },
      { q: 'Which Linux feature makes a container see only its own processes?', options: ['Cgroups', 'The PID namespace', 'Swap', 'The bootloader'], answer: 1, explain: 'Namespaces limit what it sees.' },
      { q: 'Which feature caps a container at 512 MB of RAM?', options: ['A namespace', 'A cgroup', 'A volume', 'A layer'], answer: 1, explain: 'Cgroups limit what it uses.' },
      { q: 'An image is to a container as…', options: ['A file is to a folder', 'A class is to an object', 'RAM is to disk', 'A CPU is to a GPU'], answer: 1, explain: 'One template, many running instances.' },
      { q: 'What happens to files written inside a container when it is removed?', options: ['They are saved to the image', 'They are lost, unless they were in a volume', 'They move to the host desktop', 'They are emailed'], answer: 1, explain: 'The writable layer goes with the container.' },
      { q: 'Why does Docker Desktop on a Mac run a hidden VM?', options: ['For speed', 'Linux containers need a Linux kernel', 'To show ads', 'Macs cannot run processes'], answer: 1, explain: 'Containers share a kernel, so it must be the right kind.' }
    ],
    project: {
      id: 'ctr-project',
      title: 'Cgroup memory limits',
      instructions: `<p>Write <code>runWithLimit(limitMb, allocations)</code>. A container starts using 0 MB; each entry in <code>allocations</code> adds (positive) or frees (negative) megabytes. If usage ever goes above <code>limitMb</code>, the container is OOM-killed at that step. Return <code>{ killed: true, step }</code> (the index of the allocation that went over) or <code>{ killed: false, peak }</code> with the highest usage reached.</p>`,
      starter: `function runWithLimit(limitMb, allocations) {
}

console.log(runWithLimit(512, [100, 200, -50, 300]));`,
      solution: `function runWithLimit(limitMb, allocations) {
  let used = 0, peak = 0;
  for (let i = 0; i < allocations.length; i++) {
    used += allocations[i];
    if (used > limitMb) return { killed: true, step: i };
    peak = Math.max(peak, used);
  }
  return { killed: false, peak };
}

console.log(runWithLimit(512, [100, 200, -50, 300]));`,
      tests: `
        test('killed', () => assertEqual(JSON.stringify(runWithLimit(512, [100, 200, -50, 300])), JSON.stringify({ killed: true, step: 3 })));
        test('fine', () => assertEqual(JSON.stringify(runWithLimit(512, [100, 200, -250, 300])), JSON.stringify({ killed: false, peak: 350 })));
        test('exactly at limit is fine', () => assertEqual(runWithLimit(100, [100]).killed, false));
        test('empty', () => assertEqual(runWithLimit(10, []).peak, 0));
      `,
      hint: 'Keep a running total and a peak; stop as soon as the total passes the limit.'
    }
  });
})();
