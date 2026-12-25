window.LESSONS.push({
  id: 'desired-state',
  title: 'Desired state',
  summary: 'You write down what should be, and controllers make it true again and again.',
  sections: [
    {
      heading: 'Two ways of giving orders',
      html: `
<p>"Go forward ten steps, turn left, open the door." That is an order step by step, <b>imperative</b>. If somebody moves the door, it goes wrong.</p>
<p>"I would like to sit at the window table." That is a wish about the result, <b>declarative</b>. How to get there is up to the other person, even if something changes on the way.</p>
<p>Kubernetes works the second way. You write: "There shall be three copies of version 2.0." This is the <b>desired state</b>. Kubernetes compares it with the <b>actual state</b> and corrects the difference.</p>
`
    },
    {
      heading: 'The loop',
      html: `
<p>The one who compares is called a <b>controller</b>. It is a small program that never finishes:</p>
<ol><li><b>Observe.</b> What is there?</li><li><b>Compare.</b> What should be there?</li><li><b>Act.</b> Take one step towards the wish.</li><li>Start again.</li></ol>
<p>Kubernetes consists of dozens of such loops. One takes care of the number of copies, one of servers that have disappeared, one of disks. None of them knows a big plan. Together they keep the cluster in order.</p>
`
    },
    {
      heading: 'What follows from that',
      html: `
<ul><li><b>Repairing itself is not an extra feature.</b> A pod that disappears is simply a difference that is corrected.</li><li><b>Order hardly matters.</b> If the database is still missing, the API tries again until it is there.</li><li><b>Changes by hand do not last.</b> If you delete a pod, a new one comes. If you want fewer, change the wish.</li><li><b>The file is the truth.</b> Whoever changes something in the cluster without changing the file has created a surprise for next week.</li></ul>
`,
      tip: 'When something in Kubernetes surprises you, ask: "Which controller wanted that, and which wish is it following?" That explains most things.'
    }
  ],
  exercises: [
    {
      id: 'desired-state-1',
      title: 'Argue with a controller',
      instructions: `<p>The Deployment <code>web</code> wants three copies. Test how stubborn it is:</p>
<ol><li>Delete one of its pods, and look again after a few seconds: <code>kubectl get pods</code>.</li><li>Create a pod by hand that carries the label <code>app=web</code>: <code>kubectl run extra --image=ghcr.io/harbour/web:2.0.0 --labels app=web</code>. Look what becomes of it.</li><li>Then change the wish itself: <code>kubectl scale deployment web --replicas=5</code>.</li></ol>`,
      kind: 'ops',
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      run: `kubectl create deployment web --image=ghcr.io/harbour/web:2.0.0 --replicas=3
sleep 8`,
      goals: [
      { t: 'You deleted a pod, and it was replaced', f: function (w, h) { return (h.ran(/kubectl delete (pod|po)s?[ \/]/) && h.pods('web').length >= 3); } },
      { t: 'You tried to add one by hand', f: function (w, h) { return (h.ran(/kubectl run \S+ .*app=web/)); } },
      { t: 'Five copies are running, because the wish says so', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 5 && h.ready('web')); } }
    ],
      done: 'It corrected you twice, and only the third way worked: change the wish, not the reality.',
      hint: '<code>kubectl get pods</code> shows the names. After <code>kubectl run</code>, wait a few seconds: the controller counts every pod with its labels as its own, finds four instead of three, and removes one.',
      solution: { run: `kubectl get pods
kubectl delete pod -l app=web
sleep 5
kubectl get pods
kubectl run extra --image=ghcr.io/harbour/web:2.0.0 --labels app=web
sleep 5
kubectl get pods
kubectl scale deployment web --replicas=5
sleep 8
kubectl get pods` }
    }
  ],
  quiz: [
    { q: 'What is the desired state?', options: ['The state of the cluster at the moment', 'What you have written down as your wish, for example three copies', 'A backup of the cluster', 'The newest version of Kubernetes'], answer: 1, explain: 'The controllers compare it with the actual state.' },
    { q: 'You delete a pod that belongs to a Deployment. What happens?', options: ['The Deployment is deleted as well', 'There is one copy less from now on', 'A new pod is created, because the wish has not changed', 'Kubernetes asks for confirmation'], answer: 2, explain: 'If you want fewer copies, change the number in the wish.' },
    { q: 'Why is a controller a loop and not a one-time job?', options: ['Because loops are faster', 'Because reality can change at any time, for example when a server fails', 'Because programs cannot end', 'To save memory'], answer: 1, explain: 'It does not matter why there is a difference. It is found the next time round.' }
  ],
  project:
  {
    id: 'desired-state-p',
    title: 'The plan is the law',
    instructions: `<p>The file <code>web.yaml</code> describes the website. Somebody has changed things in the cluster by hand, and now nobody knows what is true.</p>
<ol><li>Compare file and cluster with <code>kubectl diff -f web.yaml</code>.</li><li>Make the file true again with <code>kubectl apply -f web.yaml</code>.</li><li>Now do a change properly: the website should have <b>4</b> copies and version <b>2.0.0</b> should become <b>1.5.0</b> again, because of a complaint. Change it in the <b>file</b>, and apply.</li></ol>`,
    kind: 'ops',
    files: {
    'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          ports:
            - containerPort: 8080
`
  },
    open: ["web.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    run: `kubectl apply -f web.yaml
sleep 6
kubectl scale deployment web --replicas=1
kubectl set image deployment/web web=ghcr.io/harbour/web:1.4.0
sleep 8`,
    goals: [
    { t: 'You looked at the difference first', f: function (w, h) { return (h.tried(/kubectl diff .*web\.yaml/)); } },
    { t: 'The file says four copies of version 1.5.0', f: function (w, h) { return (h.yml('web.yaml')[0].spec.replicas === 4 && /web:1\.5\.0$/.test(h.yml('web.yaml')[0].spec.template.spec.containers[0].image)); } },
    { t: 'The cluster does exactly that', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 4 && /1\.5\.0$/.test(h.box('web').image) && h.ready('web')); } },
    { t: 'There is no difference left', f: function (w, h) { return (h.ran(/kubectl apply .*web\.yaml/) && h.sh('kubectl diff -f web.yaml').code === 0); } }
  ],
    hint: '<code>kubectl diff</code> ends with code 1 when there are differences. That is not an error.',
    solution: { files: {
    'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 4
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:1.5.0
          ports:
            - containerPort: 8080
`
  }, run: `kubectl diff -f web.yaml
kubectl apply -f web.yaml
sleep 15
kubectl get deployment web
kubectl diff -f web.yaml` }
  }
});
