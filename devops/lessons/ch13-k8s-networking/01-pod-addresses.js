window.LESSONS.push({
  id: 'pod-addresses',
  title: 'Every pod has an address',
  summary: 'Four simple rules, and a network plugin that makes them true.',
  sections: [
    {
      heading: 'Every cabin has its own address',
      html: `
<p>With Docker on one server, containers hide behind the server, and you publish ports (lesson 10.3). In a cluster with 50 servers and thousands of containers, that would be chaos. Kubernetes therefore demands four simple rules:</p>
<ol><li>Every pod has its <b>own IP address</b>.</li><li>Every pod can reach every other pod by its address, no matter on which node, <b>without</b> address translation.</li><li>Programs on a node, such as the kubelet, reach all pods of that node.</li><li>Containers in one pod share the address, and reach each other over <code>localhost</code>.</li></ol>
<p>So nobody has to divide up ports. Ten pods can all listen on port 3000.</p>
`
    },
    {
      heading: 'Who builds the streets?',
      html: `
<p>Kubernetes only says how it must be. A <b>network plugin</b> (CNI plugin) does it:</p>
<div class="tbl"><table><tr><th>Plugin</th><th>Known for</th></tr><tr><td><b>Cilium</b></td><td>Works with eBPF in the kernel, network policies up to the HTTP level, good insight. Today the most common choice for new clusters</td></tr><tr><td><b>Calico</b></td><td>Proven for many years, strong policies, can speak BGP with your routers</td></tr><tr><td><b>Flannel</b></td><td>Very simple, but <b>without</b> network policies</td></tr><tr><td><b>Plugins of the clouds</b></td><td>AWS, Azure and Google give pods addresses from your own cloud network</td></tr></table></div>
<p>Every node gets its own block of addresses, for example <code>10.244.1.0/24</code> for <code>raft-1</code>. The plugin takes care that packets to <code>10.244.2.x</code> find their way to <code>raft-2</code>: either wrapped up in another packet (<b>overlay</b>, for example VXLAN), or directly through the routes of the network.</p>
`
    },
    {
      heading: 'The catch',
      html: `
<p>A pod's address lives only as long as the pod. After a restart of the Deployment, everything has changed. So <b>never</b> write a pod address into a setting. The next lesson shows what you use instead.</p>
`,
      tip: 'When you plan a cluster, choose the address range so that it does not overlap with your company network or your other cloud networks. Changing it later usually means building a new cluster.'
    }
  ],
  exercises: [
    {
      id: 'pod-addresses-1',
      title: 'From cabin to cabin',
      instructions: `<p>Three copies of the API are running, spread over two rafts, and a pod <code>visitor</code> for trying things out.</p>
<ol><li>Look at the addresses: <code>kubectl get pods -o wide</code>.</li><li>From <code>visitor</code>, ask one of the API pods directly: <code>kubectl exec visitor -- wget -qO- http://ADDRESS:3000/whoami</code>.</li><li>Delete exactly this pod, and ask the same address again. Nobody is at home any more.</li><li>Write into <code>lesson.txt</code> the address of the pod that replaced it.</li></ol>`,
      kind: 'ops',
      files: {
      'visitor.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: visitor
spec:
  containers:
    - name: box
      image: busybox:1.37
      command: ["sleep", "infinity"]
`,
      'lesson.txt': `New address: 
`
    },
      open: ["lesson.txt"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 3 }), 'visitor.yaml'], settle: 20}; },
      goals: [
      { t: 'You asked a pod by its address', f: function (w, h) { return (h.saw(/"pod":"api-/) && h.ran(/wget .*:3000/)); } },
      { t: 'After deleting it, the old address no longer answers', f: function (w, h) { return (h.tried(/kubectl delete pod/) && h.tried(/wget .*:3000/) && h.saw(/timed out|refused/)); } },
      { t: 'The address of the new pod is in the file', f: function (w, h) { return ((function (L) { var y = L.slice().sort(function (a, b) { return w.k8s.r(b).ip.split('.').pop() - w.k8s.r(a).ip.split('.').pop(); })[0]; return h.file('lesson.txt').indexOf(w.k8s.r(y).ip) >= 0; })(h.pods('api'))); } }
    ],
      hint: '<code>kubectl get pods -o wide</code> again after deleting: the youngest pod has the smallest AGE.',
      solution: { run: `kubectl get pods -o wide
A=$(kubectl get pods -l app=api -o jsonpath='{.items[0].status.podIP}')
P=$(kubectl get pods -l app=api -o jsonpath='{.items[0].metadata.name}')
kubectl exec visitor -- wget -qO- http://$A:3000/whoami
kubectl delete pod $P
sleep 5
kubectl exec visitor -- wget -T 3 -qO- http://$A:3000/whoami
kubectl get pods -o wide
kubectl get pods -l app=api -o jsonpath='{.items[*].status.podIP}' > lesson.txt` }
    }
  ],
  quiz: [
    { q: 'Two pods on the same node both listen on port 3000. Is that a problem?', options: ['Yes, a port can be used only once per server', 'No, each has its own address', 'Only if they belong to the same Deployment', 'Only with Flannel'], answer: 1, explain: 'The port belongs to the address of the pod, not to the server.' },
    { q: 'What is the task of a network plugin (CNI)?', options: ['It speeds up the websites', 'It gives pods their addresses, and makes sure they reach each other across all nodes', 'It draws diagrams of the network', 'It checks the images'], answer: 1, explain: 'Kubernetes only sets the rules. The plugin builds the streets.' },
    { q: 'Which plugin is unsuitable if you want to draw walls between pods with network policies?', options: ['Cilium', 'Calico', 'Flannel alone', 'None, all can do it'], answer: 2, explain: 'It simply ignores network policies. That is dangerous, because the cluster accepts them without an error.' }
  ],
  project:
  {
    id: 'pod-addresses-p',
    title: 'An address plan for the harbour',
    instructions: `<p>The harbour company has an office network <code>10.0.0.0/16</code>, and in the cloud a network <code>10.10.0.0/16</code> for servers. A cluster with up to 60 nodes and up to 60 pods per node is planned. Plan the addresses.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How many pod addresses are needed, and how large does the range have to be?', placeholder: 'Nodes, pods, reserve', rows: 4 }, { label: 'Which ranges do you choose for nodes, pods and Services?', placeholder: 'Three ranges', rows: 4 }, { label: 'Which plugin do you choose, and why? |', placeholder: '', rows: 4 }],
    checklist: ['None of the ranges overlaps with the office or with another', 'There is a reserve for updates, when old and new pods run at the same time', 'The plugin can do network policies'],
    model: `<p><b>Need:</b> 60 nodes with 60 pods are 3600 addresses. Each node gets its own block. A /25 has 126 usable addresses, enough for 60 pods plus those that are just changing. 60 blocks of 128 are 7680, so a /18 (16 384 addresses) leaves room for twice as many nodes.</p>
<p><b>Ranges:</b></p>
<ul><li>Nodes: <code>10.10.0.0/20</code>, a part of the existing cloud network</li><li>Pods: <code>10.20.0.0/18</code>, free, and does not touch 10.0 or 10.10</li><li>Services: <code>10.30.0.0/20</code>, about 4000 Services, only visible inside the cluster</li></ul>
<p><b>Plugin:</b> Cilium, because we want network policies and need to see who talks to whom. Before that, we check whether our cloud provider already offers it as a managed option.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
