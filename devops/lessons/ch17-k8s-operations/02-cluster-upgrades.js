window.LESSONS.push({
  id: 'cluster-upgrades',
  title: 'Upgrades',
  summary: 'A new version of Kubernetes under a café that stays open: in which order, and what you check before.',
  sections: [
    {
      heading: 'Three versions a year',
      html: `
<p>Kubernetes brings out three versions a year: 1.36, 1.37, 1.38. Each one gets repairs for about <b>14 months</b>. Whoever does nothing for a year stands there without security updates. So upgrades are not a special event but part of everyday life.</p>
`
    },
    {
      heading: 'The rules of the versions',
      html: `
<div class="tbl"><table><tr><th>Rule</th><th>Why</th></tr><tr><td>The control plane goes <b>first</b>, then the nodes</td><td>Old kubelets understand a newer API server, but not the other way round</td></tr><tr><td>The control plane only <b>one</b> step at a time: 1.37, then 1.38</td><td>No jumping over</td></tr><tr><td>Nodes may lag up to <b>three</b> versions behind</td><td>So there is time to replace them calmly</td></tr><tr><td>kubectl: at most one version away from the API server</td><td>Otherwise commands may behave strangely</td></tr></table></div>
`
    },
    {
      heading: 'Before you begin',
      html: `
<ol><li><b>Read the release notes</b>, the section "Urgent upgrade notes".</li><li><b>Look for removed APIs.</b> Old versions of an object type disappear at some point. <code>batch/v1beta1</code> for CronJobs was removed in 1.25, and <code>autoscaling/v2beta2</code> in 1.26. Tools like <code>pluto</code> or <code>kubent</code> search your files and the cluster.</li><li><b>Check the add-ons</b>: network, ingress, storage, autoscaler. Do they support the new version?</li><li><b>Back up</b> etcd (or make sure that all manifests are in Git).</li><li><b>Test cluster first.</b> Production a week later.</li></ol>
`
    },
    {
      heading: 'Node by node',
      html: `
<p>For every node, always the same three steps: <b>drain</b> it (lesson 15.6), <b>upgrade</b> it, <b>let it back in</b>. In the cloud, one usually does not repair old nodes, but puts new ones beside them and removes the old ones.</p>
`,
      examples: [
        { caption: 'With kubeadm', noRun: true, lang: 'bash', code: `# 1. the control plane
apt-get install -y kubeadm=1.38.1-1.1
kubeadm upgrade plan
kubeadm upgrade apply v1.38.1
# 2. every node, one after the other
kubectl drain raft-1 --ignore-daemonsets
ssh raft-1 "apt-get install -y kubeadm=1.38.1-1.1 && kubeadm upgrade node"
ssh raft-1 "apt-get install -y kubelet=1.38.1-1.1 && systemctl restart kubelet"
kubectl uncordon raft-1` }
      ],
      tip: 'There is no going back. A control plane cannot be downgraded. If something goes wrong, you repair forwards, or you set up a new cluster from Git.'
    }
  ],
  exercises: [
    {
      id: 'cluster-upgrades-1',
      title: 'From 1.37 to 1.38, with open doors',
      instructions: `<p>The cluster runs on v1.37.4, and guests keep coming (see "The café"). Bring <b>all three</b> computers to v1.38.1:</p>
<ol><li>First <code>control</code>: install kubeadm 1.38.1, <code>kubeadm upgrade plan</code>, <code>kubeadm upgrade apply v1.38.1</code>. Then the kubelet there too.</li><li>Then <code>raft-1</code> and <code>raft-2</code>, one after the other: drain, upgrade, uncordon.</li></ol>
<p>Wait after each raft until all pods are ready again. No guest should notice anything.</p>`,
      kind: 'ops',
      boards: ["cluster","site"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, version: 'v1.37.4' }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 4, type: 'LoadBalancer', box: { readinessProbe: { httpGet: { path: '/', port: 8080 }, periodSeconds: 2 }, lifecycle: { preStop: { sleep: { seconds: 5 } } } } }), { apiVersion: 'policy/v1', kind: 'PodDisruptionBudget', metadata: { name: 'web' }, spec: { minAvailable: 2, selector: { matchLabels: { app: 'web' } } } }], settle: 20, ...CAFE.guests(20, '/')}; },
      goals: [
      { t: 'The control plane has the new version', f: function (w, h) { return (w.k8s.ver === 'v1.38.1'); } },
      { t: 'All three computers too', f: function (w, h) { return (w.k8s.all('Node').length === 3 && w.k8s.all('Node').every(n => n.status.version === 'v1.38.1')); } },
      { t: 'All are open again', f: function (w, h) { return (w.k8s.ver === 'v1.38.1' && w.k8s.all('Node').every(n => n.status.ready && !n.spec.unschedulable && n.status.version === 'v1.38.1') && h.ready('web')); } },
      { t: 'No guest noticed', f: function (w, h) { return (w.k8s.all('Node').every(n => n.status.version === 'v1.38.1') && w.visits.list.length > 20 && w.visits.bad === 0); } }
    ],
      hint: 'The kubelet may never be newer than the API server. That is why <code>control</code> comes first.',
      solution: { run: `ssh control "apt-get install -y kubeadm=1.38.1-1.1"
ssh control kubeadm upgrade plan
ssh control kubeadm upgrade apply v1.38.1
ssh control "apt-get install -y kubelet=1.38.1-1.1 && systemctl restart kubelet"
kubectl drain raft-1 --ignore-daemonsets
ssh raft-1 "apt-get install -y kubeadm=1.38.1-1.1 && kubeadm upgrade node"
ssh raft-1 "apt-get install -y kubelet=1.38.1-1.1 && systemctl restart kubelet"
kubectl uncordon raft-1
kubectl rollout status deployment/web
sleep 10
kubectl drain raft-2 --ignore-daemonsets
ssh raft-2 "apt-get install -y kubeadm=1.38.1-1.1 && kubeadm upgrade node"
ssh raft-2 "apt-get install -y kubelet=1.38.1-1.1 && systemctl restart kubelet"
kubectl uncordon raft-2
sleep 10
kubectl get nodes` }
    },
    {
      id: 'cluster-upgrades-2',
      title: 'The right order',
      instructions: `<p>An upgrade from the first look to the end of the day.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Read the release notes and look for removed APIs', 'Upgrade the test cluster and wait a week', 'Back up etcd', 'Upgrade the control plane of production', 'Drain, upgrade and reopen the first node', 'Do the same with the remaining nodes', 'Look at the metrics and note what was surprising']
    }
  ],
  quiz: [
    { q: 'In which order are the parts upgraded?', options: ['Nodes first, then the control plane', 'Control plane first, then the nodes', 'All at the same time', 'It does not matter'], answer: 1, explain: 'A kubelet must never be newer than the API server.' },
    { q: 'You are on 1.35 and want to get to 1.38. How?', options: ['Directly to 1.38', '1.36, then 1.37, then 1.38', 'Only the nodes to 1.38', 'First back to 1.34'], answer: 1, explain: 'The control plane goes step by step. The nodes may skip versions in between.' },
    { q: 'After an upgrade, a manifest is refused with "no matches for kind CronJob in version batch/v1beta1". What happened?', options: ['The file is damaged', 'This old API version was removed. The file needs batch/v1', 'CronJobs no longer exist', 'The cluster is offline'], answer: 1, explain: 'Existing objects were converted long ago. Only the old file does not fit any more.' }
  ],
  project:
  {
    id: 'cluster-upgrades-p',
    title: 'Old papers',
    instructions: `<p>Before the upgrade, somebody has to look through the folder <code>manifests/</code>. Two of the four files use API versions that no longer exist in this cluster.</p>
<ol><li>Find them without applying anything for real: <code>kubectl apply --dry-run=server -f manifests/…</code></li><li>Correct them, then apply the whole folder.</li></ol>
<p><code>kubectl api-resources</code> shows today's versions. <code>kubectl explain hpa.spec.metrics</code> shows how a field looks today.</p>`,
    kind: 'ops',
    files: {
    'manifests/web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata: {name: web}
spec:
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          resources:
            requests: {cpu: 50m, memory: 32Mi}
`,
    'manifests/hpa.yaml': `apiVersion: autoscaling/v2beta1
kind: HorizontalPodAutoscaler
metadata: {name: web}
spec:
  scaleTargetRef: {apiVersion: apps/v1, kind: Deployment, name: web}
  minReplicas: 2
  maxReplicas: 6
  metrics:
    - type: Resource
      resource:
        name: cpu
        targetAverageUtilization: 70
`,
    'manifests/report.yaml': `apiVersion: batch/v1beta1
kind: CronJob
metadata: {name: report}
spec:
  schedule: "0 5 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers:
            - {name: report, image: "busybox:1.37", command: [echo, done]}
`,
    'manifests/pdb.yaml': `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: {name: web}
spec:
  minAvailable: 1
  selector:
    matchLabels: {app: web}
`
  },
    open: ["manifests/hpa.yaml","manifests/report.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    goals: [
    { t: 'The report has been scheduled', f: function (w, h) { return (!!h.obj('CronJob', 'report')); } },
    { t: 'The website scales at 70 %', f: function (w, h) { return (h.obj('HorizontalPodAutoscaler', 'web').spec.metrics[0].resource.target.averageUtilization === 70); } },
    { t: 'The rest is there too', f: function (w, h) { return (h.ready('web') && !!h.obj('PodDisruptionBudget', 'web')); } }
  ],
    hint: 'In <code>autoscaling/v2</code>, the target is called <code>target: {type: Utilization, averageUtilization: 70}</code>.',
    solution: { files: {
    'manifests/hpa.yaml': `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: {name: web}
spec:
  scaleTargetRef: {apiVersion: apps/v1, kind: Deployment, name: web}
  minReplicas: 2
  maxReplicas: 6
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
`
  }, run: `kubectl apply --dry-run=server -f manifests/report.yaml
sed -i 's#batch/v1beta1#batch/v1#' manifests/report.yaml
kubectl apply -f manifests/
kubectl rollout status deployment/web` }
  }
});
