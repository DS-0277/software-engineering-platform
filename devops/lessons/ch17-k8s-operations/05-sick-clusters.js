window.LESSONS.push({
  id: 'sick-clusters',
  title: 'When the cluster itself is ill',
  summary: 'Dead nodes, full disks, a full notebook and expired certificates: rarer, but then it is about everything.',
  sections: [
    {
      heading: 'First question: which half is ill?',
      html: `
<p>A cluster has two halves, and they can fail <b>independently</b>:</p>
<ul><li><b>The control plane fails:</b> <code>kubectl</code> does not answer. But the pods <b>keep running</b>, and guests notice nothing at first. Only nothing is repaired or moved any more.</li><li><b>A node fails:</b> <code>kubectl</code> works, but a part of the pods is gone.</li></ul>
<p>So stay calm when <code>kubectl</code> says nothing. First look whether the café is still open.</p>
`
    },
    {
      heading: 'A node is NotReady',
      html: `
<p>The kubelet reports every few seconds. If it is silent for about 40 seconds, the node is <b>NotReady</b>. After five minutes, its pods are created elsewhere. The causes, from frequent to rare:</p>
<ol><li>The kubelet is not running, often after a change to its configuration</li><li>The disk is full</li><li>No memory, no network, or the server is off</li></ol>
`,
      examples: [
        { caption: 'On the node itself', noRun: true, lang: 'bash', code: `systemctl status kubelet
journalctl -u kubelet -n 20 --no-pager
df -h
crictl ps            # containers, without the API server` }
      ]
    },
    {
      heading: 'The disk fills up',
      html: `
<p>From 90 % on, the node reports <b>DiskPressure</b>: it takes no new pods and throws out old ones. Usually it is logs or old images. <code>crictl rmi --prune</code> removes images that nobody uses. Then look for the reason, otherwise it is back in a week.</p>
`
    },
    {
      heading: 'The notebook is full',
      html: `
<p>etcd has a limit, 2 GB by default. If it is reached, it refuses to <b>write</b>: <code>etcdserver: mvcc: database space exceeded</code>. Reading still works. The way out has three steps: throw away old versions (<b>compact</b>), give the space back (<b>defrag</b>), switch off the alarm (<b>alarm disarm</b>).</p>
`
    },
    {
      heading: 'The certificates have expired',
      html: `
<p>With kubeadm, the certificates are valid for <b>one year</b>. Every upgrade renews them. Whoever never upgrades gets this one year later: <code>x509: certificate has expired</code>. <code>kubeadm certs renew all</code> renews them. After that, the parts of the control plane must be <b>restarted</b> so that they read the new ones.</p>
`
    }
  ],
  exercises: [
    {
      id: 'sick-clusters-1',
      title: 'A raft does not answer',
      instructions: `<p><code>raft-2</code> has been NotReady since the change last night. Find the cause <b>on</b> the node, and bring it back. Then there is a second problem on the same node: look at <code>kubectl describe node raft-2</code>.</p>
<p>Remember: <code>ssh raft-2 "command"</code></p>`,
      kind: 'ops',
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, sick: { 'raft-2': { kubelet: 'badconfig', big: { '/var/log/cafe/debug.log': 24 } } } }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 4 })], settle: 60}; },
      goals: [
      { t: 'The kubelet is running again', f: function (w, h) { return (w.k8s.nodesx['raft-2'].kubelet === 'active'); } },
      { t: 'The node is ready', f: function (w, h) { return (w.k8s.get('Node', '', 'raft-2').status.ready); } },
      { t: 'There is room on the disk again', f: function (w, h) { return (w.k8s.nodesx['raft-2'].kubelet === 'active' && !w.k8s.get('Node', '', 'raft-2').status.disk && !w.k8s.nodesx['raft-2'].big['/var/log/cafe/debug.log']); } }
    ],
      hint: '<code>journalctl -u kubelet</code> names a field that does not exist. Compare with raft-1: <code>ssh raft-1 cat /var/lib/kubelet/config.yaml</code>. For the disk: <code>du -ah /var/log</code>.',
      solution: { run: `kubectl get nodes
ssh raft-2 systemctl status kubelet
ssh raft-2 "journalctl -u kubelet -n 5"
ssh raft-2 "sed -i 's/^cgroupDrive:/cgroupDriver:/' /var/lib/kubelet/config.yaml && systemctl restart kubelet"
sleep 5
kubectl describe node raft-2
ssh raft-2 "df -h"
ssh raft-2 "du -ah /var/log"
ssh raft-2 "rm /var/log/cafe/debug.log"
sleep 5
kubectl get nodes` }
    },
    {
      id: 'sick-clusters-2',
      title: 'The tower has no valid badge',
      instructions: `<p>Since this morning, <code>kubectl</code> only says: <code>certificate has expired</code>. The café itself is still open. Look at "The café".</p>
<ol><li>Look on <code>control</code>: <code>kubeadm certs check-expiration</code></li><li>Renew all certificates.</li><li>The API server still has the old one in its memory. Restart it: take its file out of <code>/etc/kubernetes/manifests</code>, wait about ten seconds, and put it back.</li></ol>`,
      kind: 'ops',
      boards: ["site"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, certDays: -1 }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 2, type: 'LoadBalancer' })], settle: 20, ...CAFE.guests(10, '/')}; },
      goals: [
      { t: 'The certificates are valid again', f: function (w, h) { return (w.k8s.certDays > 300); } },
      { t: 'The API server uses the new one', f: function (w, h) { return (w.k8s.loadedCert > 300 && !w.k8s.down); } },
      { t: 'kubectl answers', f: function (w, h) { return (w.log.some(l => /kubectl get/.test(l.line) && !l.code)); } },
      { t: 'The café stayed open', f: function (w, h) { return (w.visits.bad === 0); }, keep: true }
    ],
      hint: '<code>ssh control "mv /etc/kubernetes/manifests/kube-apiserver.yaml /tmp/"</code>',
      solution: { run: `kubectl get nodes
ssh control kubeadm certs check-expiration
ssh control kubeadm certs renew all
ssh control "mv /etc/kubernetes/manifests/kube-apiserver.yaml /tmp/"
sleep 10
ssh control "mv /tmp/kube-apiserver.yaml /etc/kubernetes/manifests/"
sleep 10
kubectl get nodes` }
    }
  ],
  quiz: [
    { q: '<code>kubectl</code> cannot reach the API server. What about the guests of the café?', options: ['Nobody can order any more', 'At first, they notice nothing: running pods keep running', 'They are sent to another cluster', 'They have to log in again'], answer: 1, explain: 'But whatever fails now is not replaced.' },
    { q: 'A node reports DiskPressure. What does the cluster do?', options: ['Nothing', 'It enlarges the disk', 'It sends no new pods there and throws out old ones', 'It deletes the node'], answer: 2, explain: 'And because the pods go elsewhere, it may get tight there too.' },
    { q: 'You have renewed the certificates, but the error stays. Why?', options: ['The clock is wrong', 'The API server has not been restarted yet and still uses the old one', 'It takes a day', 'The nodes have to be reinstalled'], answer: 1, explain: 'Programs usually read certificates once, at the start.' }
  ],
  project:
  {
    id: 'sick-clusters-p',
    title: 'The notebook is full',
    instructions: `<p>"Existing things work, but nothing new can be created." That is how the morning begins.</p>
<ol><li>Try it: <code>kubectl create configmap test --from-literal=a=b</code>. What does the message say?</li><li>Look at etcd: <code>ssh control etcdctl endpoint status -w table</code>. Note the REVISION and compare DB SIZE.</li><li>First a backup, to be safe: <code>etcdctl snapshot save /backup/etcd.db</code></li><li>Then compact (up to the current revision), defrag, disarm.</li><li>The ConfigMap <code>test</code> can now be created.</li></ol>`,
    kind: 'ops',
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, etcdFull: true }, settle: 5}; },
    goals: [
    { t: 'You saw the message', f: function (w, h) { return (h.saw(/database space exceeded/)); } },
    { t: 'A backup exists', f: function (w, h) { return (!!w.k8s.nodesx.control.files['/backup/etcd.db']); } },
    { t: 'The notebook has room again', f: function (w, h) { return (w.k8s.etcd.size < 500); } },
    { t: 'The alarm is off, and writing works', f: function (w, h) { return (!w.k8s.etcd.alarm && !!h.obj('ConfigMap', 'test')); } }
  ],
    hint: 'Compacting alone does not make the file smaller. Only <code>defrag</code> gives the space back, and the alarm stays on until you switch it off.',
    solution: { run: `kubectl create configmap test --from-literal=a=b
ssh control etcdctl endpoint status -w table
ssh control etcdctl snapshot save /backup/etcd.db
ssh control etcdctl compact 81422
ssh control etcdctl defrag
ssh control etcdctl alarm disarm
ssh control etcdctl alarm list
kubectl create configmap test --from-literal=a=b` }
  }
});
