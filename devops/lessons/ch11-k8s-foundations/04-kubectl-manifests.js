window.LESSONS.push({
  id: 'kubectl-manifests',
  title: 'kubectl and manifests',
  summary: 'get, describe, apply, diff and explain, and the four parts that every object has.',
  sections: [
    {
      heading: 'Four parts, always the same',
      html: `
<p>Everything in Kubernetes is an <b>object</b>, and every object is described in the same way. Such a description in a file is called a <b>manifest</b>:</p>
<p>In the cluster, a fifth part is added, <b><code>status</code></b>. Kubernetes writes there what really is. You write <code>spec</code>, Kubernetes writes <code>status</code>.</p>
`,
      examples: [
        { caption: 'web.yaml', noRun: true, lang: 'yaml', code: `apiVersion: apps/v1        # 1. which group and version of the API
kind: Deployment           # 2. what kind of object
metadata:                  # 3. who it is: name, namespace, labels
  name: web
  labels:
    app: web
spec:                      # 4. what you wish for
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
          image: ghcr.io/harbour/web:2.0.0` }
      ]
    },
    {
      heading: 'The commands of every day',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>For what</th></tr><tr><td><code>kubectl get pods -o wide</code></td><td>A list. Also <code>deploy</code>, <code>svc</code>, <code>nodes</code>, <code>all</code></td></tr><tr><td><code>kubectl describe pod NAME</code></td><td>Everything about one object, with its <b>events</b> at the end</td></tr><tr><td><code>kubectl logs NAME</code>, <code>-f</code>, <code>--previous</code></td><td>Outputs, also those of the container before the last crash</td></tr><tr><td><code>kubectl exec -it NAME -- sh</code></td><td>A command in the container</td></tr><tr><td><code>kubectl apply -f FILE</code></td><td>Make the file true</td></tr><tr><td><code>kubectl diff -f FILE</code></td><td>What would <code>apply</code> change?</td></tr><tr><td><code>kubectl explain deployment.spec.strategy</code></td><td>The manual, built in</td></tr><tr><td><code>kubectl get deploy web -o yaml</code></td><td>The object as the cluster sees it</td></tr><tr><td><code>kubectl delete -f FILE</code></td><td>Remove what the file describes</td></tr></table></div>
`
    },
    {
      heading: 'Let it write the first draft',
      html: `
<p>Nobody types a Deployment from memory. Let <code>kubectl</code> create a skeleton, without sending it to the cluster:</p>
`,
      examples: [
        { caption: 'A skeleton in one second', noRun: true, lang: 'bash', code: `kubectl create deployment web --image=ghcr.io/harbour/web:2.0.0 \\
  --replicas=3 --dry-run=client -o yaml > web.yaml
kubectl create service clusterip web --tcp=80:8080 \\
  --dry-run=client -o yaml > service.yaml` }
      ]
    },
    {
      heading: 'Which cluster am I talking to?',
      html: `
<p><code>kubectl</code> reads its access from <code>~/.kube/config</code>. It can contain several clusters, called <b>contexts</b>. Before every dangerous command, one look:</p>
`,
      examples: [
        { caption: 'Better one question too many', noRun: true, lang: 'bash', code: `kubectl config current-context
kubectl config use-context staging
kubectl config set-context --current --namespace=cafe` }
      ],
      tip: '<code>alias k=kubectl</code> saves many letters, and the add-ons <code>kubectx</code> and <code>kubens</code> switch cluster and namespace. Colour the prompt red when it shows production.'
    }
  ],
  exercises: [
    {
      id: 'kubectl-manifests-1',
      title: 'Four mistakes in one file',
      instructions: `<p><code>api.yaml</code> is refused. Repair it, one message after the other, until two copies of the API are running. The messages are precise: read them to the end.</p>`,
      kind: 'ops',
      files: {
      'api.yaml': `apiVersion: v1
kind: Deployment
metadata:
  name: api
spec:
  replica: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerport: 3000
`
    },
      open: ["api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      goals: [
      { t: 'The file is accepted', f: function (w, h) { return (h.ran(/kubectl (apply|create) .*api\.yaml/)); } },
      { t: 'Two copies of the API are running', f: function (w, h) { return (h.obj('Deployment', 'api').spec.replicas === 2 && h.ready('api')); } },
      { t: 'The port is noted', f: function (w, h) { return (h.box('api').ports[0].containerPort === 3000); } }
    ],
      hint: 'Deployments live in <code>apps/v1</code>. The names of fields are written in camelCase, and <code>selector</code> must match the labels in the <code>template</code>.',
      solution: { files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: ghcr.io/harbour/api:1.5.0
          env:
            - name: DATABASE_URL
              value: postgres://postgres:sesame@db/postgres
          ports:
            - containerPort: 3000
`
    }, run: `kubectl apply -f api.yaml
sleep 8
kubectl get deploy,pods` }
    }
  ],
  quiz: [
    { q: 'Who writes the part <code>status</code> of an object?', options: ['You', 'Kubernetes', 'Both of you', 'kubectl'], answer: 1, explain: 'You write the wish into <code>spec</code>. In <code>status</code> stands what is.' },
    { q: 'Which command shows the events that explain why a pod does not start?', options: ['<code>kubectl get pods</code>', '<code>kubectl describe pod NAME</code>', '<code>kubectl version</code>', '<code>kubectl apply</code>'], answer: 1, explain: 'They stand at the very end, and they are the first place to look.' },
    { q: 'What does <code>--dry-run=client -o yaml</code> do?', options: ['It tests the program in the container', 'It deletes the object', 'It prints the manifest without creating anything', 'It slows the command down'], answer: 2, explain: 'The quickest way to a correct skeleton.' }
  ],
  project:
  {
    id: 'kubectl-manifests-p',
    title: 'From a blank page',
    instructions: `<p>Write <code>cafe.yaml</code> with two objects, separated by <code>---</code>:</p>
<ol><li>A Deployment <code>web</code>: 2 copies of <code>ghcr.io/harbour/web:2.0.0</code>, label <code>app: web</code>, container port 8080.</li><li>A Service <code>web</code> that offers port 80 and leads to port 8080 of these pods.</li></ol>
<p>Check it from inside: <code>kubectl run test --rm -it --image=curlimages/curl -- -s http://web</code> must show the page. In the end, delete everything with <code>kubectl delete -f cafe.yaml</code>, and apply it once more: the file is enough to bring everything back.</p>`,
    kind: 'ops',
    files: {
    'cafe.yaml': `# two objects, separated by ---
`
  },
    open: ["cafe.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    goals: [
    { t: 'The website runs with two copies', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 2 && h.ready('web')); } },
    { t: 'The Service leads to them', f: function (w, h) { return (h.obj('Service', 'web').spec.ports[0].port === 80 && String(h.obj('Service', 'web').spec.ports[0].targetPort) === '8080' && h.sh('kubectl get endpoints web').out.indexOf(':8080') > 0); } },
    { t: 'It answered inside the cluster', f: function (w, h) { return (h.saw(/Harbour Caf/)); } },
    { t: 'You deleted everything and brought it back from the file', f: function (w, h) { return (h.ran(/kubectl delete -f \S*cafe\.yaml/) && !!h.obj('Service', 'web')); } }
  ],
    hint: 'Create both skeletons with <code>kubectl create … --dry-run=client -o yaml</code> and join them in one file. The selector of the Service must match the label of the pods.',
    solution: { files: {
    'cafe.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels:
    app: web
spec:
  replicas: 2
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
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 8080
`
  }, run: `kubectl apply -f cafe.yaml
sleep 8
kubectl run test --rm -it --image=curlimages/curl -- -s http://web
kubectl delete -f cafe.yaml
sleep 3
kubectl apply -f cafe.yaml
sleep 8
kubectl get all` }
  }
});
