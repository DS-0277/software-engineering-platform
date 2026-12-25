window.LESSONS.push({
  id: 'scaling-nodes',
  title: 'Scaling nodes',
  summary: 'When all rafts are full: new servers within a minute, cheap ones that may disappear, and tidying up afterwards.',
  sections: [
    {
      heading: 'Pods need rafts',
      html: `
<p>The HPA orders ten copies, but there is room for only six. Four pods stay <code>Pending</code>. Now a second thermostat comes into play, one for servers. It does not look at the CPU load, but at <b>pods that find no place</b>.</p>
`
    },
    {
      heading: 'Two tools',
      html: `
<div class="tbl"><table><tr><th></th><th>How it works</th></tr><tr><td><b>Cluster Autoscaler</b></td><td>Knows groups of equal servers, and makes a group larger or smaller. Proven, works with almost every cloud</td></tr><tr><td><b>Karpenter</b></td><td>Looks at the waiting pods, and orders exactly the server that fits: size, type, price. Faster, and it also packs pods together onto fewer servers. Comes from AWS, also available for Azure, and behind "auto mode" offers of the clouds</td></tr></table></div>
`
    },
    {
      heading: 'Spot: cheap, but only on loan',
      html: `
<p>Clouds sell unused servers as <b>spot</b> instances, up to 90 % cheaper. In return, they may take them back at any time, with a warning of 30 seconds to 2 minutes.</p>
<p>They fit for work that can be interrupted: tests, image processing, copies of a website of which there are many. They do not fit for databases, or for the only copy of anything. A common mixture: basic load on normal servers, peaks on spot.</p>
`
    },
    {
      heading: 'What stops tidying up',
      html: `
<p>In the evening, the servers should go again. They often stay because of a single pod:</p>
<ul><li>A pod without a controller, which nobody would replace</li><li>A <code>PodDisruptionBudget</code> that allows nothing (next lesson)</li><li>Pods with <code>emptyDir</code>, depending on the settings</li><li>Requests that are far too large, so everything looks full</li></ul>
`,
      tip: 'A new server needs about 40 to 90 seconds until pods run on it. If that is too long: keep a few "seat warmers" ready, pods with very low priority that do nothing. When it gets tight, they are pushed out at once, and the new server comes in the background.'
    }
  ],
  exercises: [
    {
      id: 'scaling-nodes-1',
      title: 'The rafts are full',
      instructions: `<p>The cluster may grow to up to five rafts. One copy of the API asks for half a CPU, a raft has two.</p>
<ol><li>Scale the API to <b>12</b> copies. Look at the pods: some are waiting.</li><li>Follow what the Cluster Autoscaler does: <code>kubectl get events</code>, <code>kubectl get nodes</code>. Wait until all copies are running (about two minutes).</li><li>In the evening: back to <b>2</b> copies. After a few minutes, the additional rafts disappear.</li></ol>`,
      kind: 'ops',
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, autoscale: 6 }, manifests: [CAFE.k('api', 'ghcr.io/harbour/api:1.5.0', { replicas: 2, env: { DATABASE_URL: 'postgres://db/postgres' }, box: { resources: { requests: { cpu: '500m' } } } })], settle: 12}; },
      goals: [
      { t: 'You saw pods waiting', f: function (w, h) { return (h.saw(/Pending/)); } },
      { t: 'New rafts came, all twelve were running', f: function (w, h) { return (w.k8s.events.some(function (e) { return e.reason === 'RegisteredNode' || /joined the cluster/.test(e.message || e.msg || ''); }) || h.saw(/raft-3|raft-4/)); } },
      { t: 'In the evening there are as many as before', f: function (w, h) { return (h.saw(/raft-3/) && h.obj('Deployment', 'api').spec.replicas === 2 && w.k8s.all('Node').length === 3); } }
    ],
      hint: '<code>sleep 60</code> lets time pass. A raft goes when it has been empty for two minutes.',
      solution: { run: `kubectl scale deployment api --replicas=12
sleep 5
kubectl get pods
kubectl get events
sleep 150
kubectl get nodes
kubectl get pods -o wide
kubectl scale deployment api --replicas=2
sleep 240
kubectl get nodes` }
    }
  ],
  quiz: [
    { q: 'What makes a Cluster Autoscaler order a new server?', options: ['High CPU load on the nodes', 'Pods that stay in Pending because there is not enough room', 'A timetable', 'A new version of Kubernetes'], answer: 1, explain: 'That is why correct requests are the basis for everything.' },
    { q: 'Which work fits badly on spot servers?', options: ['Tests in a pipeline', 'Ten copies of a website', 'The only copy of a database', 'Making pictures smaller'], answer: 2, explain: 'It can be gone within two minutes.' },
    { q: 'In the evening, a server stays although almost nothing is running on it. What do you check first?', options: ['The temperature', 'Which pods are on it, and whether a rule forbids moving them', 'The version of the kernel', 'The network plugin'], answer: 1, explain: 'Often it is a single bare pod, or a disruption budget with 0 allowed.' }
  ],
  project:
  {
    id: 'scaling-nodes-p',
    title: 'The bill for the rush',
    instructions: `<p>The café needs: from 10 pm to 8 am 2 servers, from 8 am to 11 am 4, from 11 am to 2 pm 10, from 2 pm to 10 pm 4. One server costs 0.10 euros an hour, as spot 0.03. At present, 10 servers run all the time. Calculate, and suggest something.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does it cost today per month (30 days)? |', placeholder: '', rows: 4 }, { label: 'What does it cost with scaling, with normal servers only?', placeholder: 'Server hours per day', rows: 4 }, { label: 'Which part would you run on spot, and what does it cost then? |', placeholder: '', rows: 4 }, { label: 'What has to be true so that this goes well?', placeholder: 'Three conditions', rows: 4 }],
    checklist: ['The calculation shows server hours per day', 'The basic load does not run on spot', 'At least one condition concerns the shutdown of the pods'],
    model: `<p><b>Today:</b> 10 servers x 24 hours x 30 days x 0.10 = <b>720 euros</b>.</p>
<p><b>With scaling:</b> 10 h x 2 + 3 h x 4 + 3 h x 10 + 8 h x 4 = 20 + 12 + 30 + 32 = 94 server hours a day. x 30 x 0.10 = <b>282 euros</b>.</p>
<p><b>With spot:</b> two servers always normal: 48 server hours a day. The remaining 46 on spot. (48 x 0.10 + 46 x 0.03) x 30 = (4.80 + 1.38) x 30 = <b>about 185 euros</b>.</p>
<p><b>Conditions:</b></p>
<ol><li>Every pod says goodbye within the warning time: preStop, SIGTERM (lesson 12.4).</li><li>Copies are spread, so that never more than a third of them is on spot of the same kind.</li><li>The scaling starts at 10:45 with a timetable, because new servers need more than a minute.</li></ol>
<p>The database stays on a normal server, or is rented.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
