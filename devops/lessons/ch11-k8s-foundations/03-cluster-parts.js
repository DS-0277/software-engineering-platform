window.LESSONS.push({
  id: 'cluster-parts',
  title: 'Inside the cluster',
  summary: 'API server, etcd, scheduler, controllers, kubelet and kube-proxy: who does what, and what still works when one of them is missing.',
  sections: [
    {
      heading: 'Tower and rafts',
      html: `
<p>A cluster has two kinds of machines. The <b>control plane</b> is the control tower: it decides. The <b>worker nodes</b> are the rafts: your containers run there.</p>
`
    },
    {
      heading: 'In the tower',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Its job</th></tr><tr><td><b>API server</b></td><td>The only door. Everybody talks to it, and it checks who may do what</td></tr><tr><td><b>etcd</b></td><td>The memory: a small database with all objects. Only the API server speaks to it</td></tr><tr><td><b>Scheduler</b></td><td>Finds a node for every new pod</td></tr><tr><td><b>Controller manager</b></td><td>The loops of the last lesson, dozens of them in one program</td></tr></table></div>
`
    },
    {
      heading: 'On every raft',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Its job</th></tr><tr><td><b>kubelet</b></td><td>Asks the API server "what should run here?", starts it, and reports back</td></tr><tr><td><b>Container runtime</b></td><td>containerd or CRI-O, starts the containers (lesson 8.6)</td></tr><tr><td><b>kube-proxy</b></td><td>Makes sure that addresses of Services lead to the right pods. Some network plugins do that themselves</td></tr></table></div>
`
    },
    {
      heading: 'They do not talk to each other',
      html: `
<p>The scheduler never calls the kubelet. It writes "this pod belongs on raft-2" into the pod's object, at the API server. The kubelet of raft-2 is watching the API server, sees it and gets to work. <b>All parts communicate through the objects</b>, like colleagues with a common notice board.</p>
<p>That is why the cluster is hard to break: if the scheduler is missing for five minutes, everything that runs keeps running. Only new pods have to wait.</p>
`,
      tip: 'With a managed service such as EKS, AKS or GKE, you never see the tower. The provider runs it, makes the backups of etcd, and charges a small fee per hour.'
    }
  ],
  exercises: [
    {
      id: 'cluster-parts-1',
      title: 'Who takes care of it?',
      instructions: `<p>Assign each event to the part that reacts first.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['API server', 'Scheduler', 'Controller manager', 'kubelet', 'etcd'],
      items: [
      { text: 'A colleague without permission wants to delete a Deployment', bucket: 'API server', why: 'It checks every request, before anything is stored.' },
      { text: 'A file contains an unknown field', bucket: 'API server', why: 'Validation happens at the door.' },
      { text: 'A new pod has no node yet', bucket: 'Scheduler', why: 'It looks for one that has room.' },
      { text: 'A ReplicaSet wants three pods, and there are two', bucket: 'Controller manager', why: 'The ReplicaSet controller creates one.' },
      { text: 'A container on raft-2 has crashed', bucket: 'kubelet', why: 'It restarts it on the spot.' },
      { text: 'An image has to be fetched', bucket: 'kubelet', why: 'Together with the container runtime.' },
      { text: 'The complete state has to survive a power cut', bucket: 'etcd', why: 'Everything is stored there.' }
    ]
    },
    {
      id: 'cluster-parts-2',
      title: 'Visit the tower',
      instructions: `<p>Look at the parts of your own cluster, and note four facts in <code>cluster.txt</code>:</p>
<ul><li><code>version:</code> the version of the server</li><li><code>nodes:</code> the number of nodes, tower included</li><li><code>tower:</code> the name of the node with the control plane</li><li><code>runtime:</code> the name of the container runtime</li></ul>`,
      kind: 'ops',
      open: ["cluster.txt"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 4 }, files: { 'cluster.txt': 'version: \nnodes: \ntower: \nruntime: \n' }}; },
      goals: [
      { t: 'The version is right', f: function (w, h) { return (/^version: *v?1\.38/m.test(h.file('cluster.txt'))); } },
      { t: 'The number of nodes is right', f: function (w, h) { return (/^nodes: *4\s*$/m.test(h.file('cluster.txt'))); } },
      { t: 'The tower is right', f: function (w, h) { return (/^tower: *control\s*$/m.test(h.file('cluster.txt'))); } },
      { t: 'The runtime is right', f: function (w, h) { return (/^runtime: *containerd/m.test(h.file('cluster.txt'))); } },
      { t: 'You saw the parts of the control plane', f: function (w, h) { return (h.saw(/kube-scheduler/) && h.saw(/etcd-/)); } }
    ],
      hint: '<code>kubectl get nodes -o wide</code> and <code>kubectl get pods -n kube-system -o wide</code>.',
      solution: { files: {
      'cluster.txt': `version: v1.38.1
nodes: 4
tower: control
runtime: containerd
`
    }, run: `kubectl version
kubectl get nodes -o wide
kubectl get pods -n kube-system -o wide` }
    }
  ],
  quiz: [
    { q: 'Which part is the only one that talks to etcd?', options: ['The scheduler', 'The kubelet', 'The API server', 'kubectl'], answer: 2, explain: 'Everybody else goes through it. That way, permissions and checks apply to all.' },
    { q: 'The scheduler has been down for ten minutes. What do the guests notice?', options: ['All websites are unreachable', 'Nothing. Running pods keep running, only new ones find no place', 'All data is gone', 'The cluster restarts'], answer: 1, explain: 'It is needed only when pods look for a node.' },
    { q: 'Who restarts a container that has crashed?', options: ['The scheduler', 'The kubelet on its node', 'etcd', 'You'], answer: 1, explain: 'It does not even have to ask the tower for that.' }
  ],
  project:
  {
    id: 'cluster-parts-p',
    title: 'If one part is missing',
    instructions: `<p>Write a short emergency sheet for the café's cluster: what do guests and the team notice when each of these parts fails for half an hour? API server, etcd, scheduler, controller manager, the kubelet of one node.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do the guests notice?', placeholder: 'One line for each part', rows: 4 }, { label: 'What can the team no longer do?', placeholder: 'One line for each part', rows: 4 }, { label: 'Which part would you secure first, and how? |', placeholder: '', rows: 4 }],
    checklist: ['It becomes clear that running pods keep running', 'etcd is named as the part with the irreplaceable data', 'The failure of a kubelet leads to pods being moved after some time'],
    model: `<p><b>API server:</b> Guests notice nothing at first. The team can neither look nor change anything, no kubectl works.</p>
<p><b>etcd:</b> Like the API server, because it can neither read nor write. If the data is lost, the whole description of the cluster is lost.</p>
<p><b>Scheduler:</b> Nothing for the guests. New pods stay in Pending.</p>
<p><b>Controller manager:</b> Nothing at first. But whatever fails now is not replaced, and rollouts stand still.</p>
<p><b>kubelet of one node:</b> Its containers keep running, but nobody restarts them. After about 40 seconds the node counts as NotReady, and about five minutes later its pods are started elsewhere.</p>
<p><b>Secure first:</b> etcd, with a backup every hour that is stored outside the cluster and restored for practice. Then three control plane nodes instead of one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
