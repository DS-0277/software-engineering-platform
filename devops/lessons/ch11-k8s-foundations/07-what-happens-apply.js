window.LESSONS.push({
  id: 'what-happens-apply',
  title: 'What happens when you apply',
  summary: 'One request, followed from kubectl to a running container, and what can go wrong at each station.',
  sections: [
    {
      heading: 'Seven stations',
      html: `
<p>You type <code>kubectl apply -f web.yaml</code> and press Enter. About three seconds later, a container is running. What has happened in between?</p>
`
    },
    {
      heading: 'The way in words',
      html: `
<ol><li><b>kubectl</b> reads the file and sends it to the API server.</li><li><b>The API server</b> asks: Who are you? May you do that? Is it correct? Then come <b>admission</b> checks, which can add or refuse something. Only then is the object stored in etcd.</li><li><b>The Deployment controller</b> sees a new Deployment and creates a ReplicaSet.</li><li><b>The ReplicaSet controller</b> sees that three pods are missing and creates them. They have no node yet.</li><li><b>The scheduler</b> sees pods without a node, finds a place for each and writes it down.</li><li><b>The kubelet</b> of that node sees "that is for me", and has the image fetched and the containers started.</li><li><b>The kubelet</b> reports back. The pod is <code>Running</code>, and as soon as it is ready, the Service sends it guests.</li></ol>
<p>Nobody has given an order to the next one. Everybody has watched the notice board and done their own part.</p>
`
    },
    {
      heading: 'Where does it stop?',
      html: `
<p>Because every station leaves traces, the state of the pod tells you who is stuck:</p>
<div class="tbl"><table><tr><th>What you see</th><th>Who is stuck</th><th>Where to look</th></tr><tr><td><code>kubectl apply</code> reports an error</td><td>API server or admission</td><td>The message itself</td></tr><tr><td>Deployment there, but no pods</td><td>A controller, often a quota</td><td><code>kubectl describe replicaset</code></td></tr><tr><td><code>Pending</code></td><td>Scheduler: no node fits</td><td>Events of the pod</td></tr><tr><td><code>ContainerCreating</code> for minutes</td><td>kubelet: volume or network</td><td>Events of the pod</td></tr><tr><td><code>ImagePullBackOff</code></td><td>kubelet: image not found, or no permission</td><td>Events of the pod</td></tr><tr><td><code>CrashLoopBackOff</code></td><td>Your program ends by itself</td><td><code>kubectl logs --previous</code></td></tr><tr><td><code>Running</code>, but <code>0/1</code> ready</td><td>Your program says it is not ready yet</td><td>Probe, events</td></tr></table></div>
`,
      tip: '<code>kubectl get events --sort-by=.metadata.creationTimestamp</code> shows the diary of the last hour. After that, events are deleted, so look in time.'
    }
  ],
  exercises: [
    {
      id: 'what-happens-apply-1',
      title: 'Put the stations in order',
      instructions: `<p>From pressing Enter to the running container.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['kubectl sends the manifest to the API server', 'The API server checks identity, permission and correctness', 'The object is stored in etcd', 'The Deployment controller creates a ReplicaSet', 'The ReplicaSet controller creates pods without a node', 'The scheduler assigns a node to each pod', 'The kubelet has the image fetched and starts the container']
    },
    {
      id: 'what-happens-apply-2',
      title: 'Three that got stuck',
      instructions: `<p>In the folder are three manifests. Each gets stuck at a different station. Apply all three, look, and write into <code>stuck.txt</code> who refuses or gets stuck. Use the words <code>api-server</code>, <code>scheduler</code> or <code>kubelet</code>.</p>`,
      kind: 'ops',
      files: {
      'one.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: one
spec:
  containers:
    - name: web
      image: ghcr.io/harbour/web:2.0.9
`,
      'two.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: two
spec:
  containers:
    - name: web
      images: ghcr.io/harbour/web:2.0.0
`,
      'three.yaml': `apiVersion: v1
kind: Pod
metadata:
  name: three
spec:
  containers:
    - name: web
      image: ghcr.io/harbour/web:2.0.0
      resources:
        requests:
          memory: 500Gi
`
    },
      open: ["stuck.txt","one.yaml","two.yaml","three.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, files: { 'stuck.txt': 'one: \ntwo: \nthree: \n' }}; },
      goals: [
      { t: 'The first', f: function (w, h) { return (/^one: *kubelet\s*$/m.test(h.file('stuck.txt'))); } },
      { t: 'The second', f: function (w, h) { return (/^two: *api-?server\s*$/m.test(h.file('stuck.txt'))); } },
      { t: 'The third', f: function (w, h) { return (/^three: *scheduler\s*$/m.test(h.file('stuck.txt'))); } },
      { t: 'You tried all three', f: function (w, h) { return (h.tried(/apply .*one/) && h.tried(/apply .*two|apply -f \./) && h.tried(/apply .*three|apply -f \./)); } }
    ],
      hint: 'The column FROM in the events names the part: <code>kubectl describe pod three</code>.',
      solution: { files: {
      'stuck.txt': `one: kubelet
two: api-server
three: scheduler
`
    }, run: `kubectl apply -f one.yaml
kubectl apply -f two.yaml
kubectl apply -f three.yaml
sleep 8
kubectl get pods
kubectl describe pod one
kubectl describe pod three` }
    }
  ],
  quiz: [
    { q: 'In which moment is your wish "accepted"?', options: ['When kubectl has read the file', 'When the API server has checked it and stored it in etcd', 'When the container is running', 'When the scheduler has found a node'], answer: 1, explain: 'Everything after that happens by itself, step by step. <code>created</code> does not mean "is running".' },
    { q: 'A pod is <code>Pending</code>. Who has not finished its work yet?', options: ['The kubelet', 'The scheduler: it finds no node that fits', 'The API server', 'The container runtime'], answer: 1, explain: 'The events say why: too little memory, a taint, a missing volume.' },
    { q: 'Why do the parts not call each other directly?', options: ['That would be too fast', 'Each only watches the API server. So any part can fail or restart without the others losing anything', 'It is forbidden for security reasons', 'They are written in different languages'], answer: 1, explain: 'The notice board remembers everything.' }
  ],
  project:
  {
    id: 'what-happens-apply-p',
    title: 'Tell the story',
    instructions: `<p>A new colleague asks: "I typed <code>kubectl apply</code>, it said <code>created</code>, but the website does not work. Why does it say <code>created</code>, then?" Explain it to them with the seven stations, and give them a short list for the search.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Why does it say `created`?', placeholder: 'At which station does that word appear?', rows: 4 }, { label: 'The way after that, in your own words', placeholder: 'Who writes what on the notice board?', rows: 4 }, { label: 'The first three commands for the search', placeholder: 'In this order', rows: 4 }],
    checklist: ['It becomes clear that `created` only means: the wish is stored', 'Scheduler and kubelet appear with their jobs', 'The commands only look and change nothing'],
    model: `<p><b><code>created</code></b> comes from the API server, station 2 of 7. It means: your wish is allowed, correct and stored. Nobody has started anything yet.</p>
<p><b>After that:</b> the Deployment controller creates a ReplicaSet, that one creates pods, the scheduler writes a node on each pod, and the kubelet there fetches the image and starts the container. Each reads the notice board, does its part, and writes the result on it. If one gets stuck, the rest waits, and nobody shouts.</p>
<p><b>Search:</b> 1. <code>kubectl get pods</code>: in which state are they? 2. <code>kubectl describe pod NAME</code>: what do the events at the end say? 3. <code>kubectl logs NAME</code> (with <code>--previous</code> after a crash): what does the program itself say?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
