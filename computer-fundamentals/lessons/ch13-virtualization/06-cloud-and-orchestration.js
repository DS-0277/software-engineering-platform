(function () {
  window.LESSONS.push({
    id: 'cloud-and-orchestration',
    title: 'Cloud, Orchestration and Beyond',
    summary: 'Where virtualization and containers meet the real world: cloud VMs and instance types, orchestration with Kubernetes (kept light), serverless functions and cold starts, microVMs like Firecracker, WSL 2, and how to choose between them.',
    sections: [
      {
        heading: 'The cloud is rented virtual machines',
        html: `
          <p>A cloud provider owns huge data centres full of servers running hypervisors (AWS uses its own Nitro system, Google and many others use KVM, Azure uses Hyper-V). When you "launch an instance" you get a VM on one of them, billed by the second.</p>
          <ul>
            <li><b>Instance types</b> are sizes: so many vCPUs and so much RAM, sometimes with GPUs (Chapter 5) or fast local SSDs.</li>
            <li>You start from an <b>image</b> (a disk template, such as Ubuntu or Windows Server), just like a desktop VM.</li>
            <li>Disks are usually network <b>block storage</b> that can be detached and moved, so the VM itself is replaceable.</li>
          </ul>
          <p>Everything from Lessons 1 to 3 applies: vCPUs share physical cores, snapshots are copy-on-write, and live migration lets the provider move your VM while repairing a host. The cloud has its own course; here it is enough to see that it is built on these ideas.</p>`
      },
      {
        heading: 'Orchestration: running many containers',
        html: `
          <p>One container on one machine is easy. Hundreds of containers across fifty machines, restarting the ones that crash, spreading load and rolling out new versions without downtime, is not. An <b>orchestrator</b> does that work. The best known is <b>Kubernetes</b> (often "K8s").</p>
          <p>The core idea is <b>desired state</b>: you write down what you want ("run 3 copies of shop:1.4, each with 0.5 CPU and 256 MB") and Kubernetes keeps comparing that with what is actually running, fixing any difference:</p>
          <ul>
            <li>A container crashes: start a new one.</li>
            <li>A machine dies: reschedule its containers on others.</li>
            <li>You change 1.4 to 1.5: replace copies a few at a time (a <b>rolling update</b>).</li>
          </ul>
          <p>Kubernetes groups containers into <b>pods</b> and places them on machines (<b>nodes</b>) with enough free CPU and memory, a bin-packing job much like choosing a host for VMs in Lesson 1. It is a large system; most beginners meet it through a cloud provider\'s managed version.</p>`
      },
      {
        heading: 'Serverless functions',
        html: `
          <p>With <b>serverless</b> (AWS Lambda, Google Cloud Run functions, Azure Functions, Cloudflare Workers) you hand over just a function. The platform runs it when a request or event arrives, scales to thousands of copies, scales to zero when idle, and bills per call.</p>
          <ul>
            <li>There are still servers, VMs and containers; you just never see them.</li>
            <li>A <b>cold start</b> happens when no warm copy exists: the platform must create a sandbox and load your code, adding from a few milliseconds to a few seconds.</li>
            <li>Functions are short-lived and keep no state between calls; data goes in a database or storage service.</li>
          </ul>
          <p>Serverless shines for spiky or rare work (a webhook, an image resize on upload) and costs more than a VM for steady, heavy traffic.</p>`
      },
      {
        heading: 'MicroVMs and WSL 2',
        html: `
          <p>Containers are fast but share a kernel; VMs isolate strongly but are heavy. <b>MicroVMs</b> try to get both. <b>Firecracker</b>, built by AWS for Lambda, is a tiny hypervisor on KVM that emulates only a handful of devices. A microVM boots in about a tenth of a second and needs only a few megabytes of overhead, so a single server can run thousands, each with its own kernel. Projects like Kata Containers and gVisor offer similar stronger sandboxes for containers.</p>
          <p><b>WSL 2</b> (Windows Subsystem for Linux) is virtualization you may already use without noticing: a real Linux kernel in a lightweight Hyper-V VM that starts in a second or two, with file sharing and networking wired up to Windows. Docker Desktop on Windows runs its Linux containers there.</p>`
      },
      {
        heading: 'Choosing the right tool',
        html: `
          <table class="tbl">
            <tr><th>You need</th><th>Reach for</th></tr>
            <tr><td>A different OS on your laptop (Windows on a Mac, Linux on Windows)</td><td>A desktop VM, or WSL 2 for Linux on Windows</td></tr>
            <tr><td>The same app setup on every developer\'s machine and the server</td><td>Containers and Compose</td></tr>
            <tr><td>Many services, many machines, automatic recovery</td><td>Kubernetes or a managed container service</td></tr>
            <tr><td>Occasional, event-driven tasks, pay only when used</td><td>Serverless functions</td></tr>
            <tr><td>Running untrusted code from strangers</td><td>VMs or microVMs, never bare containers</td></tr>
            <tr><td>An old program for a CPU you no longer have</td><td>An emulator</td></tr>
          </table>
          <p>Every layer in that table rests on the same foundation from this chapter: one physical machine, carefully shared.</p>`
      }
    ],
    mistakes: [
      'Thinking "serverless" means no servers exist.',
      'Reaching for Kubernetes for a single small app that one VM or one Compose file would run fine.',
      'Ignoring cold starts for latency-sensitive serverless endpoints.',
      'Putting state inside a serverless function or a pod and expecting it to survive.',
      'Running untrusted customer code in plain containers on a shared kernel.'
    ],
    recap: [
      'Cloud instances are VMs on providers\' hypervisors, sized by instance type.',
      'Kubernetes keeps actual state matching desired state across many machines.',
      'Serverless runs functions on demand, scales to zero, and has cold starts.',
      'MicroVMs like Firecracker give each workload its own kernel at near-container cost.',
      'WSL 2 is a lightweight Linux VM inside Windows.'
    ],
    exercises: [
      {
        id: 'orch-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick the platform',
        instructions: '<p>Choose the best fit for each job.</p>',
        buckets: ['Desktop VM', 'Containers', 'Serverless', 'MicroVM'],
        items: [
          { text: 'Testing your website in Windows on a Mac', bucket: 'Desktop VM', why: 'A different OS on your own machine.' },
          { text: 'Resize each photo when it is uploaded (a few hundred a day)', bucket: 'Serverless', why: 'Rare, event-driven, pay per call.' },
          { text: 'Give every developer the same web app plus database setup', bucket: 'Containers', why: 'Compose file in the repo.' },
          { text: 'An online code playground running strangers\' code', bucket: 'MicroVM', why: 'Strong isolation, fast start.' },
          { text: 'A team\'s twelve microservices with a database and cache', bucket: 'Containers', why: 'Containers, likely orchestrated.' }
        ],
        hint: 'Think about who runs the code, how often, and how isolated it must be.'
      },
      {
        id: 'orch-est',
        kind: 'estimate',
        title: 'Serverless or a VM?',
        instructions: '<p>A function costs $0.20 per million calls plus about $0.000002 of compute per call, so roughly $2.20 per million calls in total. A small VM that could handle the same load costs $15 per month. Above roughly how many million calls per month is the VM cheaper?</p>',
        answer: 7,
        range: [6, 7],
        unit: 'million calls',
        steps: ['Cost per million calls: $0.20 + $2.00 = $2.20.', '$15 ÷ $2.20 ≈ 6.8 million calls per month.', 'Above about 7 million calls a month, the VM wins.'],
        hint: 'Divide the VM\'s monthly price by the cost per million calls.'
      },
      {
        id: 'orch-code',
        title: 'Desired state',
        instructions: `<p>Write <code>reconcile(desired, actual)</code> as a tiny orchestrator. <code>desired</code> maps an app name to how many copies should run; <code>actual</code> is a list of running containers <code>{ id, app }</code>. Return a list of actions: <code>'start APP'</code> for each missing copy and <code>'stop ID'</code> for each extra container (stop the last ones in the list first, and stop every container of an app not in <code>desired</code>). List all stops first (in <code>actual</code> order), then starts (in <code>desired</code> key order).</p>`,
        starter: `function reconcile(desired, actual) {
}

console.log(reconcile({ shop: 3, blog: 1 }, [
  { id: 'c1', app: 'shop' },
  { id: 'c2', app: 'blog' },
  { id: 'c3', app: 'blog' },
  { id: 'c4', app: 'old' }
]));`,
        solution: `function reconcile(desired, actual) {
  const stops = new Set();
  const byApp = {};
  for (const c of actual) (byApp[c.app] = byApp[c.app] || []).push(c);
  for (const app in byApp) {
    const want = desired[app] || 0;
    const list = byApp[app];
    for (let i = want; i < list.length; i++) stops.add(list[i].id);
  }
  const out = [];
  for (const c of actual) if (stops.has(c.id)) out.push('stop ' + c.id);
  for (const app in desired) {
    const have = (byApp[app] || []).length;
    for (let i = have; i < desired[app]; i++) out.push('start ' + app);
  }
  return out;
}

console.log(reconcile({ shop: 3, blog: 1 }, [
  { id: 'c1', app: 'shop' },
  { id: 'c2', app: 'blog' },
  { id: 'c3', app: 'blog' },
  { id: 'c4', app: 'old' }
]));`,
        tests: `
          const actual = [{ id: 'c1', app: 'shop' }, { id: 'c2', app: 'blog' }, { id: 'c3', app: 'blog' }, { id: 'c4', app: 'old' }];
          test('mixed', () => assertEqual(reconcile({ shop: 3, blog: 1 }, actual).join('|'), 'stop c3|stop c4|start shop|start shop'));
          test('already right', () => assertEqual(reconcile({ shop: 1 }, [{ id: 'a', app: 'shop' }]).length, 0));
          test('from nothing', () => assertEqual(reconcile({ web: 2 }, []).join('|'), 'start web|start web'));
          test('scale to zero', () => assertEqual(reconcile({}, [{ id: 'x', app: 'web' }]).join('|'), 'stop x'));
        `,
        hint: 'Group running containers by app, compare each count with the desired count.'
      }
    ],
    quiz: [
      { q: 'A cloud "instance" is usually…', options: ['A physical server you own', 'A VM on the provider\'s hypervisor', 'A container on your laptop', 'A browser tab'], answer: 1, explain: 'Sized by instance type.' },
      { q: 'Kubernetes works by…', options: ['Running one container forever', 'Continuously making actual state match the desired state you declare', 'Compiling code', 'Replacing the OS kernel'], answer: 1, explain: 'Restarting, rescheduling and rolling updates follow from that.' },
      { q: 'A serverless cold start is…', options: ['A server in a cold room', 'Extra delay when no warm copy of the function exists', 'A crash', 'A free tier'], answer: 1, explain: 'The platform must create a sandbox and load code.' },
      { q: 'Firecracker microVMs give each workload…', options: ['No isolation', 'Its own kernel, with very fast start and small overhead', 'A physical server', 'A GPU'], answer: 1, explain: 'Built for AWS Lambda.' },
      { q: 'WSL 2 runs Linux on Windows using…', options: ['Emulation of every instruction', 'A real Linux kernel in a lightweight Hyper-V VM', 'A web browser', 'Wine'], answer: 1, explain: 'It starts in a second or two.' },
      { q: 'Which is the best fit for running untrusted code from strangers?', options: ['Plain containers on a shared kernel', 'VMs or microVMs', 'A shared user account', 'A spreadsheet'], answer: 1, explain: 'Hardware isolation.' }
    ],
    project: {
      id: 'orch-project',
      kind: 'decision',
      title: 'Choose a platform for a startup',
      instructions: '<p>A three-person startup builds a recipe website: a web app, a database, a nightly job that emails a newsletter, and an image resize step when users upload photos. Traffic is small now and might grow fast. Choose where each part runs and explain why.</p>',
      prompts: [
        { label: 'Web app and database', rows: 3 },
        { label: 'Nightly newsletter and image resizing', rows: 3 },
        { label: 'What you would change if traffic grew 100 times', rows: 3 }
      ],
      checklist: [
        'Simple to run for a tiny team (no Kubernetes on day one)',
        'Same container image used locally and in production',
        'Database data stored safely with backups (managed service or volume plus backups)',
        'Event-driven or scheduled work on serverless or a scheduled job',
        'A clear path to scale later'
      ],
      model: '<p><b>Web and DB:</b> the web app in a container on a managed container service (or one cloud VM with Compose); the database as a managed service with automatic backups.</p><p><b>Jobs:</b> image resizing as a serverless function triggered by uploads; the newsletter as a scheduled function or scheduled container job.</p><p><b>At 100×:</b> run several copies of the web container behind a load balancer with autoscaling; consider managed Kubernetes only when there are many services. Add a cache and a CDN for images.</p>',
      hint: 'Start with the least to operate, and make sure each part can grow on its own.'
    }
  });
})();
