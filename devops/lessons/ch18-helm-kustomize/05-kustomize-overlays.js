window.LESSONS.push({
  id: 'kustomize-overlays',
  title: 'Kustomize',
  summary: 'A base that works as it is, and thin layers on top.',
  sections: [
    {
      heading: 'Base and overlay',
      html: `
<p>Kustomize is built into <code>kubectl</code>. It needs no gaps in the files. There is a <b>base</b> with normal manifests, and for each environment an <b>overlay</b> that names only the differences:</p>
`,
      examples: [
        { caption: 'The folders', noRun: true, lang: 'text', code: `base/
  deployment.yaml
  service.yaml
  kustomization.yaml       which files belong together
overlays/
  test/kustomization.yaml
  prod/kustomization.yaml
  prod/more-memory.yaml    a patch` },
        { caption: 'overlays/prod/kustomization.yaml', noRun: true, lang: 'yaml', code: `resources:
  - ../../base
namespace: prod
replicas:
  - {name: web, count: 4}
images:
  - {name: ghcr.io/harbour/web, newTag: 2.0.0}
patches:
  - path: more-memory.yaml` },
        { caption: 'Look, then apply', noRun: true, lang: 'bash', code: `kubectl kustomize overlays/prod
kubectl apply -k overlays/prod` }
      ]
    },
    {
      heading: 'Patches',
      html: `
<p>A patch looks like the original, but contains only what changes, plus kind and name so that it can be found:</p>
<p>Lists of containers, ports and environment variables are merged by their key (the name), not replaced. That is the difference to an ordinary "overwrite".</p>
`,
      examples: [
        { caption: 'more-memory.yaml', noRun: true, lang: 'yaml', code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  template:
    spec:
      containers:
        - name: web               # found by its name
          resources:
            limits: {memory: 512Mi}` }
      ]
    },
    {
      heading: 'Generators',
      html: `
<p><code>configMapGenerator</code> makes a ConfigMap from files or values, and appends a <b>checksum to the name</b>: <code>settings-7f2b9kd4</code>. If the content changes, the name changes, and with it the Deployment. So new pods come by themselves, without the trick from lesson 18.3.</p>
`,
      examples: [
        { caption: 'A ConfigMap with a changing name', noRun: true, lang: 'yaml', code: `configMapGenerator:
  - name: settings
    literals:
      - GREETING=Good morning` }
      ],
      tip: 'Keep the overlays <b>small and flat</b>. If an overlay changes more than ten things, the base is probably wrong. And an overlay on an overlay on an overlay is as hard to read as copied files.'
    }
  ],
  exercises: [
    {
      id: 'kustomize-overlays-1',
      title: 'Test and production from one base',
      instructions: `<p>The base stands. Build two overlays:</p>
<ol><li><code>overlays/test</code>: namespace <code>test</code>, image version <code>2.0.0</code>, label <code>env: test</code> (with <code>labels:</code> and <code>pairs:</code>).</li><li><code>overlays/prod</code>: namespace <code>prod</code>, image version <code>1.5.0</code>, 3 copies, and a patch that sets the memory limit to <code>256Mi</code>.</li><li>Look at both with <code>kubectl kustomize</code>, then apply both with <code>-k</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'base/deployment.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 1
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:1.4.0
          resources:
            limits: {memory: 64Mi}
`,
      'base/service.yaml': `apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: {app: web}
  ports:
    - {port: 80, targetPort: 8080}
`,
      'base/kustomization.yaml': `resources:
  - deployment.yaml
  - service.yaml
`,
      'overlays/test/kustomization.yaml': `resources:
  - ../../base
`,
      'overlays/prod/kustomization.yaml': `resources:
  - ../../base
`
    },
      open: ["overlays/test/kustomization.yaml","overlays/prod/kustomization.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['test', 'prod'] }}; },
      goals: [
      { t: 'Test runs with 2.0.0, one copy, and its label', f: function (w, h) { return (h.ready('web', 'test') && h.box('web', 'test').image.endsWith(':2.0.0') && h.obj('Deployment', 'web', 'test').metadata.labels.env === 'test'); } },
      { t: 'Production runs with 1.5.0, three copies and 256Mi', f: function (w, h) { return (h.ready('web', 'prod') && h.box('web', 'prod').image.endsWith(':1.5.0') && h.obj('Deployment', 'web', 'prod').spec.replicas === 3 && h.box('web', 'prod').resources.limits.memory === '256Mi'); } },
      { t: 'The base is unchanged', f: function (w, h) { return (/web:1\.4\.0/.test(h.file('base/deployment.yaml')) && !!h.obj('Service', 'web', 'prod') && !!h.obj('Service', 'web', 'test')); } }
    ],
      solution: { files: {
      'overlays/test/kustomization.yaml': `resources:
  - ../../base
namespace: test
labels:
  - pairs:
      env: test
images:
  - name: ghcr.io/harbour/web
    newTag: 2.0.0
`,
      'overlays/prod/kustomization.yaml': `resources:
  - ../../base
namespace: prod
replicas:
  - name: web
    count: 3
images:
  - name: ghcr.io/harbour/web
    newTag: 1.5.0
patches:
  - path: memory.yaml
`,
      'overlays/prod/memory.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  template:
    spec:
      containers:
        - name: web
          resources:
            limits: {memory: 256Mi}
`
    }, run: `kubectl kustomize overlays/prod
kubectl apply -k overlays/test
kubectl apply -k overlays/prod
sleep 15
kubectl get deploy -A` }
    }
  ],
  quiz: [
    { q: 'What makes the base special in Kustomize?', options: ['It contains gaps', 'It is complete, valid YAML that can be applied by itself', 'It must contain all environments', 'It may only contain one file'], answer: 1, explain: 'That is why it can be read and tested without the tool.' },
    { q: 'Why does <code>configMapGenerator</code> append a checksum to the name?', options: ['For security', 'So that a changed content leads to new pods', 'So that names do not get too long', 'Kubernetes requires it'], answer: 1, explain: 'The Deployment refers to the new name, and thus it has changed.' },
    { q: 'A patch changes the container <code>web</code>. How does Kustomize find it in the list?', options: ['By its position', 'By its name', 'By its image', 'It replaces the whole list'], answer: 1, explain: 'Lists with a key are merged element by element.' }
  ],
  project:
  {
    id: 'kustomize-overlays-p',
    title: 'Settings per environment',
    instructions: `<p>Every environment should greet differently. Extend the base and the two overlays:</p>
<ol><li>In the <b>base</b>: a <code>configMapGenerator</code> <code>settings</code> with <code>GREETING=Welcome</code> and <code>COLOR=teal</code>. The Deployment reads it with <code>envFrom</code>.</li><li>In <b>prod</b>: the same generator with <code>behavior: merge</code> changes only <code>GREETING</code> to <code>Good morning from the harbour</code>.</li><li>In <b>prod</b>, there is also a PodDisruptionBudget <code>web</code> (<code>minAvailable: 1</code>) as an additional file. In test, there is none.</li><li>Apply both. Then change the greeting in prod once more, and check that new pods come.</li></ol>`,
    kind: 'ops',
    files: {
    'base/deployment.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
`,
    'base/kustomization.yaml': `resources:
  - deployment.yaml
`,
    'overlays/test/kustomization.yaml': `resources:
  - ../../base
namespace: test
`,
    'overlays/prod/kustomization.yaml': `resources:
  - ../../base
namespace: prod
`
  },
    open: ["base/kustomization.yaml","base/deployment.yaml","overlays/prod/kustomization.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['test', 'prod'] }}; },
    goals: [
    { t: 'Test greets as in the base', f: function (w, h) { return (w.k8s.all('ConfigMap', 'test').some(c => /^settings-/.test(c.metadata.name) && c.data.GREETING === 'Welcome') && h.ready('web', 'test')); } },
    { t: 'Production has its own greeting, and the same colour', f: function (w, h) { return (w.k8s.all('ConfigMap', 'prod').some(c => /^settings-/.test(c.metadata.name) && /harbour/.test(c.data.GREETING) && c.data.COLOR === 'teal')); } },
    { t: 'The budget exists only in production', f: function (w, h) { return (!!h.obj('PodDisruptionBudget', 'web', 'prod') && !h.obj('PodDisruptionBudget', 'web', 'test')); } },
    { t: 'Changed once more, with new pods', f: function (w, h) { return (w.k8s.all('ConfigMap', 'prod').filter(c => /^settings-/.test(c.metadata.name)).length >= 2 && w.k8s.all('ReplicaSet', 'prod').length >= 2 && h.ready('web', 'prod')); } }
  ],
    solution: { files: {
    'base/deployment.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels: {app: web}
  template:
    metadata:
      labels: {app: web}
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:2.0.0
          envFrom:
            - configMapRef:
                name: settings
`,
    'base/kustomization.yaml': `resources:
  - deployment.yaml
configMapGenerator:
  - name: settings
    literals:
      - GREETING=Welcome
      - COLOR=teal
`,
    'overlays/prod/kustomization.yaml': `resources:
  - ../../base
  - pdb.yaml
namespace: prod
configMapGenerator:
  - name: settings
    behavior: merge
    literals:
      - GREETING=Good morning from the harbour
`,
    'overlays/prod/pdb.yaml': `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web
spec:
  minAvailable: 1
  selector:
    matchLabels: {app: web}
`
  }, run: `kubectl apply -k overlays/test
kubectl apply -k overlays/prod
sleep 15
sed -i 's/Good morning/Good evening/' overlays/prod/kustomization.yaml
kubectl apply -k overlays/prod
sleep 20
kubectl get configmaps,replicasets -n prod` }
  }
});
