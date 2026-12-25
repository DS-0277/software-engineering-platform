window.LESSONS.push({
  id: 'copy-paste-problem',
  title: 'The copy-paste problem',
  summary: 'Ten files that are almost the same, and one mistake that you have to repair ten times.',
  sections: [
    {
      heading: 'Three environments, four programs',
      html: `
<p>Harbour Café has a website, an API, a worker and a database. For each one there are two to four manifests. And that for three environments: test, staging, production. The simplest idea is copying: one folder per environment. That makes about thirty files, and 95 % of the text is the same.</p>
<p>It goes well for two weeks. Then somebody adds a readiness probe, in two of three folders. Production is the third.</p>
`
    },
    {
      heading: 'What is really different?',
      html: `
<p>Before you choose a tool, look at the <b>difference</b>. Usually it is only a handful of values:</p>
<div class="tbl"><table><tr><th></th><th>Test</th><th>Production</th></tr><tr><td>Copies</td><td>1</td><td>4</td></tr><tr><td>Image version</td><td>newest</td><td>tested</td></tr><tr><td>Address</td><td><code>test.cafe.example</code></td><td><code>cafe.example</code></td></tr><tr><td>Memory</td><td>128 MiB</td><td>512 MiB</td></tr><tr><td>Rules for maintenance (PDB)</td><td>none</td><td>yes</td></tr></table></div>
<p>The tools have to answer one question: <b>How do I write the common part once, and only the differences several times?</b></p>
`
    },
    {
      heading: 'Two answers',
      html: `
<ul><li><b>Templates, with Helm</b>: The file gets gaps: <code>replicas: {{ .Values.replicas }}</code>. A small values file fills them in. The whole thing is a <b>chart</b>, a package with a version, which you can also give to others.</li><li><b>Patches, with Kustomize</b>: The file stays normal, complete YAML. For each environment, there is a small file that says: "like that, but with four copies."</li></ul>
`,
      tip: 'Both can be combined: take somebody else\'s chart from Helm, and change the last detail with Kustomize. But begin with one.'
    }
  ],
  exercises: [
    {
      id: 'copy-paste-problem-1',
      title: 'Count the damage',
      instructions: `<p>In the folder <code>manifests/</code>, somebody has copied. Find out what really differs:</p>
<ol><li>Compare the files with <code>diff manifests/test/web.yaml manifests/prod/web.yaml</code>.</li><li>Three differences are intended: name of the namespace, copies, memory. One is a <b>forgotten repair</b>. Bring it into production too.</li><li>Apply <code>manifests/prod/web.yaml</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'manifests/test/web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: test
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
          image: ghcr.io/harbour/web:2.0.0
          readinessProbe:
            httpGet: {path: /, port: 8080}
          resources:
            limits: {memory: 64Mi}
`,
      'manifests/prod/web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: prod
spec:
  replicas: 4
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
            limits: {memory: 256Mi}
`
    },
      open: ["manifests/prod/web.yaml","manifests/test/web.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3, namespaces: ['test', 'prod'] }, manifests: ['manifests/test/web.yaml'], settle: 10}; },
      goals: [
      { t: 'You compared the two', f: function (w, h) { return (h.tried(/diff .*web\.yaml/)); } },
      { t: 'Production has the probe too', f: function (w, h) { return (h.box('web', 'prod').readinessProbe.httpGet.port === 8080 && h.ready('web', 'prod')); } },
      { t: 'The intended differences stayed', f: function (w, h) { return (h.obj('Deployment', 'web', 'prod').spec.replicas === 4 && h.box('web', 'prod').resources.limits.memory === '256Mi'); } }
    ],
      solution: { run: `diff manifests/test/web.yaml manifests/prod/web.yaml
sed -i 's#^          resources:#          readinessProbe:\\n            httpGet: {path: /, port: 8080}\\n          resources:#' manifests/prod/web.yaml
kubectl apply -f manifests/prod/web.yaml
kubectl rollout status deployment/web -n prod` }
    },
    {
      id: 'copy-paste-problem-2',
      title: 'Which tool here?',
      instructions: `<p>You want to run a well-known program, a message queue, in your cluster. Its makers offer a Helm chart. Your own three services use Kustomize. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Rewrite the chart as plain manifests', why: 'Then you have to follow every update by hand.' },
      { text: 'Install the queue with Helm, and leave your own services with Kustomize', why: 'Use the package of others the way it was meant, and keep your own simple.' },
      { text: 'Change your own services to Helm first', why: 'That is work without a gain.' },
      { text: 'Copy the chart into your repository and change it there', why: 'You will never get updates again without conflicts.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the main problem with copied manifests?', options: ['They need too much space', 'A change is forgotten in one of the copies', 'Kubernetes allows only one folder', 'They are slower'], answer: 1, explain: 'And nobody notices until exactly this environment breaks.' },
    { q: 'What is typical of Kustomize?', options: ['Files with gaps that are filled in', 'Complete, normal YAML with small patches on top', 'A package with a version number', 'A language of its own'], answer: 1, explain: 'The base can be applied just as it is.' },
    { q: 'What does a Helm chart offer that a folder with patches does not?', options: ['Fewer lines', 'It works without a cluster', 'A package with a version that others can install and configure', 'It needs no YAML'], answer: 2, explain: 'That is why most programs for Kubernetes are offered as charts.' }
  ],
  project:
  {
    id: 'copy-paste-problem-p',
    title: 'What is really different?',
    instructions: `<p>Take the four parts of Harbour Café (website, API, worker, database) and three environments. Make a list of the differences, and decide: Helm, Kustomize, or both?</p>`,
    kind: 'decision',
    prompts: [{ label: 'Table of differences', placeholder: 'One line per value, one column per environment', rows: 4 }, { label: 'What must be the same everywhere? |', placeholder: '', rows: 4 }, { label: 'Decision with a reason |', placeholder: '', rows: 4 }],
    checklist: ['The list has fewer than 15 lines', 'The image version is in it, and who changes it', 'Passwords are not in it, only where they come from'],
    model: `<div class="tbl"><table><tr><th>Value</th><th>Test</th><th>Staging</th><th>Production</th></tr><tr><td>---</td><td>---</td><td>---</td><td>---</td></tr><tr><td>Copies web / API / worker</td><td>1/1/1</td><td>2/2/1</td><td>4/4/2</td></tr><tr><td>Memory of the API</td><td>128Mi</td><td>256Mi</td><td>256Mi</td></tr><tr><td>Address</td><td>test.cafe.example</td><td>staging.cafe.example</td><td>cafe.example</td></tr><tr><td>Image version</td><td>newest from main</td><td>release candidate</td><td>released</td></tr><tr><td>PDB, autoscaling</td><td>no</td><td>yes</td><td>yes</td></tr><tr><td>Database</td><td>small, in the cluster</td><td>small, rented</td><td>large, rented</td></tr></table></div>
<p><b>The same everywhere:</b> probes, security settings, ports, labels, network rules. A difference there would mean that we test something other than what we run.</p>
<p><b>Decision:</b> Kustomize for our own services, because there are only about ten differences, and nobody outside needs our manifests. Helm for the monitoring and for cert-manager, because their makers offer charts. The passwords come from the vault in all environments, only the path differs.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
