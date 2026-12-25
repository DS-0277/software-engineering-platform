window.LESSONS.push({
  id: 'cluster-options',
  title: 'Ways to get a cluster',
  summary: 'One on the laptop for practising, one from the cloud for the café, and one you build yourself for special reasons.',
  sections: [
    {
      heading: 'Three questions first',
      html: `
<p>Nobody "installs Kubernetes" and is finished. A cluster wants to be looked after: every four months there is a new version. So ask first:</p>
<ol><li><b>What is it for?</b> Practising, testing, or real guests?</li><li><b>Who looks after the control plane?</b> You, or a provider?</li><li><b>Where must it run?</b> Laptop, cloud, your own cellar, a ship?</li></ol>
`
    },
    {
      heading: 'On the laptop',
      html: `
<p><b>kind</b> ("Kubernetes in Docker") starts every node as a container. A cluster is ready in about a minute, and gone just as fast. That is why it is also popular in pipelines: a fresh cluster for each test run. <b>minikube</b> and <b>k3d</b> are similar. <b>k3s</b> is a small, complete Kubernetes in one file. It is also used for real on small devices.</p>
<div class="home-box"><b>A cluster on your own computer</b><p>You need Docker (or Podman) and the program <code>kind</code>. Two nodes, described in a file: $ printf 'kind: Cluster\\napiVersion: kind.x-k8s.io/v1alpha4\\nnodes:\\n- role: control-plane\\n- role: worker\\n' > two.yaml $ kind create cluster --name cafe --config two.yaml $ kubectl get nodes $ kind delete cluster --name cafe</p></div>
`
    },
    {
      heading: 'From the cloud',
      html: `
<p>With <b>EKS</b> (Amazon), <b>AKS</b> (Microsoft) and <b>GKE</b> (Google), the provider runs the control plane: API server, etcd, backups of it, certificates. You take care of the nodes, or not even of them (GKE Autopilot, EKS Auto Mode). A control plane costs roughly 70 dollars a month, plus the nodes.</p>
<p>Most teams choose this way. The word is "<b>managed</b>". What remains with you: the versions, the add-ons, the access rights, and everything inside.</p>
`
    },
    {
      heading: 'Built by hand',
      html: `
<p><b>kubeadm</b> is the official tool for a cluster of your own: <code>kubeadm init</code> on the first server, <code>kubeadm join</code> on the others. Good reasons: your own data centre, strict rules, or special hardware. You then also look after etcd, its backups and the certificates.</p>
<p>It is worth doing <b>once</b> in any case, because afterwards you know what is running in there.</p>
`
    }
  ],
  exercises: [
    {
      id: 'cluster-options-1',
      title: 'Look under the floorboards',
      instructions: `<p>This cluster was built with kubeadm. The parts of the control plane run as <b>static pods</b>: the kubelet reads their files from a folder, without asking anybody. Look around on the server <code>control</code> and write three facts into <code>floor.txt</code>:</p>
<ol><li>In which folder do the files of the static pods lie? (<code>folder=…</code>) The setting <code>staticPodPath</code> in <code>/var/lib/kubelet/config.yaml</code> says it.</li><li>How many files are in it? (<code>files=…</code>)</li><li>How many days are the certificates still valid? (<code>days=…</code>) <code>kubeadm certs check-expiration</code> knows.</li></ol>
<p>One command on another computer goes like this: <code>ssh control ls /var/lib/kubelet</code></p>`,
      kind: 'ops',
      files: {
      'floor.txt': `folder=
files=
days=
`
    },
      open: ["floor.txt"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, certDays: 87 }}; },
      goals: [
      { t: 'The folder', f: function (w, h) { return (/folder=\/etc\/kubernetes\/manifests\/?\s/.test(h.file('floor.txt') + ' ')); } },
      { t: 'The number of files', f: function (w, h) { return (/files=4\b/.test(h.file('floor.txt'))); } },
      { t: 'The certificates', f: function (w, h) { return (/days=87\b/.test(h.file('floor.txt'))); } }
    ],
      solution: { run: `ssh control cat /var/lib/kubelet/config.yaml
ssh control ls /etc/kubernetes/manifests
ssh control kubeadm certs check-expiration
printf 'folder=/etc/kubernetes/manifests\\nfiles=4\\ndays=87\\n' > floor.txt` }
    },
    {
      id: 'cluster-options-2',
      title: 'Which cluster fits?',
      instructions: `<p>Assign each situation to a way.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['kind', 'Managed', 'Built with kubeadm', 'k3s'],
      items: [
      { text: 'Test a Helm chart in the pipeline, five minutes per run', bucket: 'kind', why: 'Fresh every time, and gone afterwards.' },
      { text: 'Break something on purpose, to learn', bucket: 'kind', why: 'Nobody is harmed, and a new one takes a minute.' },
      { text: 'An online shop, a team of four, nobody on call for etcd', bucket: 'Managed', why: 'The provider looks after the control plane.' },
      { text: 'Many teams, everything already in one cloud', bucket: 'Managed', why: 'Rights, network and bills fit together.' },
      { text: 'A hospital with its own data centre and no cloud', bucket: 'Built with kubeadm', why: 'No provider, so do it yourself.' },
      { text: 'A small box on every ferry, without a constant connection', bucket: 'k3s', why: 'Small, and it runs alone.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does the provider of a managed cluster take care of?', options: ['Your applications', 'The control plane: API server, etcd and its certificates', 'Your RBAC rules', 'The images'], answer: 1, explain: 'Everything you put into the cluster remains your job.' },
    { q: 'Why is kind popular in pipelines?', options: ['It is the fastest in production', 'Every run gets a fresh cluster that disappears again', 'It needs no containers', 'It costs less than Docker'], answer: 1, explain: 'What a test leaves behind cannot disturb the next one.' },
    { q: 'What is a static pod?', options: ['A pod that must not be moved', 'A pod whose file the kubelet reads directly from a folder on the node', 'A pod without a network', 'A pod with a fixed image'], answer: 1, explain: 'That is how the API server can start, although it is needed for normal pods.' }
  ],
  project:
  {
    id: 'cluster-options-p',
    title: 'Three houses, three clusters?',
    instructions: `<p>The café is growing: a website with an order service, a small server room in the bakery (it must continue when the internet is down), and a team that wants to practise. Decide for each: which sort of cluster, or none at all?</p>`,
    kind: 'decision',
    prompts: [{ label: 'Website and orders', placeholder: 'Way, reason, costs per month', rows: 4 }, { label: 'Bakery', placeholder: 'What happens when the internet is down?', rows: 4 }, { label: 'Practising |', placeholder: '', rows: 4 }, { label: 'Who does what every four months?', placeholder: 'New versions', rows: 4 }],
    checklist: ['For each case, "no cluster at all" was considered too', 'The work of keeping versions up to date has a name and a time'],
    model: `<p><b>Website and orders:</b> a managed cluster, three small nodes in two zones, about 220 euros a month. We already use Kubernetes there, and nobody wants to be responsible for etcd.</p>
<p><b>Bakery:</b> one device with k3s, or even just Compose. It is one program with one database, and one device. Compose is enough, and is easier to repair. If a second and third bakery come, k3s with GitOps is worth it, because then all of them can be looked after from one place.</p>
<p><b>Practising:</b> kind on every laptop. No costs, no danger.</p>
<p><b>Every four months:</b> Ben raises the version of the managed cluster, first the test cluster, a week later production. That is half a day, and it stands in the calendar. The Compose device gets its updates automatically once a week, at night.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
