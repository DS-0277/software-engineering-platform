window.LESSONS.push({
  id: 'flux-and-choosing',
  title: 'Flux, and choosing a tool',
  summary: 'The same idea without a window: many small controllers that fit together well.',
  sections: [
    {
      heading: 'The other big one',
      html: `
<p><b>Flux</b> does the same as Argo CD, but it is built differently. Instead of one Application, there are several small objects, each with one task:</p>
<div class="tbl"><table><tr><th>Object</th><th>Task</th></tr><tr><td><code>GitRepository</code></td><td>fetch this repository, every minute</td></tr><tr><td><code>Kustomization</code></td><td>apply this folder from it</td></tr><tr><td><code>HelmRepository</code>, <code>HelmRelease</code></td><td>install and update this chart</td></tr><tr><td><code>ImagePolicy</code> and others</td><td>notice new images and enter them in Git</td></tr></table></div>
<p>Watch out for the name: this <code>Kustomization</code> is Flux's object. The <code>kustomization.yaml</code> from Chapter 18 is something else.</p>
`,
      examples: [
        { caption: 'The website with Flux', noRun: true, lang: 'yaml', code: `apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata: {name: cafe, namespace: flux-system}
spec:
  interval: 1m
  url: https://github.com/harbour/cafe
  ref: {branch: main}
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata: {name: web, namespace: flux-system}
spec:
  interval: 10m
  sourceRef: {kind: GitRepository, name: cafe}
  path: ./k8s
  prune: true
  targetNamespace: default` }
      ]
    },
    {
      heading: 'How to decide',
      html: `
<ul><li>Do many people, including developers without <code>kubectl</code>, want to <b>see</b> what is running? Then <b>Argo CD</b> with its web page.</li><li>Do you want everything only in Git, with many clusters, each on its own? Then <b>Flux</b>. It also opens SOPS files without additions.</li><li>Is one of them already running in the company? Then that one.</li></ul>
<p>Both are mature and belong to the CNCF. A change later is possible: the manifests remain the same, only the few objects around them are different.</p>
`
    }
  ],
  exercises: [
    {
      id: 'flux-and-choosing-1',
      title: 'The same with Flux',
      instructions: `<p>Connect the folder <code>k8s/</code> with the cluster, this time with Flux:</p>
<ol><li>Write <code>flux.yaml</code> with a <code>GitRepository</code> <code>cafe</code> and a <code>Kustomization</code> <code>web</code>, as shown above.</li><li>Apply it: <code>flux get kustomizations</code>.</li><li>Change the version in Git to <code>2.0.0</code>, push it, and wait. (<code>flux reconcile kustomization web</code> makes it faster.)</li><li>In an emergency, you want to change something by hand: <code>flux suspend kustomization web</code>, then <code>kubectl scale deployment web --replicas=5</code>. It stays. Then <code>flux resume kustomization web</code>: back to Git.</li></ol>`,
      kind: 'ops',
      files: {
      'flux.yaml': `
`
    },
      open: ["flux.yaml","k8s/web.yaml"],
      boards: ["cluster","hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'k8s/web.yaml': CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2 }) }), hub: {}, cluster: { nodes: 3, addons: ['flux'] }, settle: 5}; },
      goals: [
      { t: 'Flux has applied the folder', f: function (w, h) { return ((h.obj('Kustomization', 'web', 'flux-system').status || {}).ready === true && h.ready('web')); } },
      { t: 'The new version came through Git', f: function (w, h) { return (h.box('web').image.endsWith(':2.0.0') && /2\.0\.0/.test(w.hub.repo.commits[w.hub.repo.refs.main].tree['k8s/web.yaml'])); } },
      { t: 'Suspended, and resumed again', f: function (w, h) { return (h.ran(/flux suspend/) && h.ran(/flux resume/) && h.obj('Deployment', 'web').spec.replicas === 2); } }
    ],
      solution: { files: {
      'flux.yaml': `apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: cafe
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/harbour/cafe
  ref:
    branch: main
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: web
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: cafe
  path: ./k8s
  prune: true
  targetNamespace: default
`
    }, run: `kubectl apply -f flux.yaml
sleep 10
flux get kustomizations
sed -i 's/web:1.5.0/web:2.0.0/' k8s/web.yaml
git commit -am "web 2.0.0"
git push
flux reconcile kustomization web
sleep 15
flux suspend kustomization web
kubectl scale deployment web --replicas=5
sleep 10
kubectl get deployments
flux resume kustomization web
sleep 10
kubectl get deployments` }
    }
  ],
  quiz: [
    { q: 'What is the most noticeable difference between Argo CD and Flux?', options: ['Flux does not work with Git', 'Argo CD has a detailed web page, Flux consists of several small controllers without one', 'Argo CD cannot do Helm', 'Flux only runs in the cloud'], answer: 1, explain: 'The basic idea is the same.' },
    { q: 'You have to change something by hand in an emergency, and Flux keeps undoing it. What do you do?', options: ['Uninstall Flux', '<code>flux suspend</code>, repair, bring the change into Git, <code>flux resume</code>', 'Change it faster', 'Delete the repository'], answer: 1, explain: 'With Argo CD, you would switch off self-healing for this application.' },
    { q: 'How expensive is a later change from Argo CD to Flux?', options: ['Everything must be written again', 'Low: the manifests stay, only the objects around them change', 'It is impossible', 'You need a new cluster'], answer: 1, explain: 'That is the advantage of ordinary files in Git.' }
  ],
  project:
  {
    id: 'flux-and-choosing-p',
    title: 'Our GitOps, on one page',
    instructions: `<p>Describe how Harbour Café should work with GitOps: three environments, four services, five people.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Repositories and folders |', placeholder: '', rows: 4 }, { label: 'Tool, with a reason |', placeholder: '', rows: 4 }, { label: 'The way of a version from the merge to production', placeholder: 'Who does what, what is automatic', rows: 4 }, { label: 'Secrets |', placeholder: '', rows: 4 }, { label: 'Emergency at night |', placeholder: '', rows: 4 }],
    checklist: ['It is clear who may approve a change for production', 'A canary, or a reason why not', 'Setting up the cluster again needs fewer than five commands'],
    model: `<p><b>Repositories:</b> <code>cafe</code> (code, four services) and <code>cafe-deploy</code> (<code>base/</code>, <code>overlays/test</code>, <code>staging</code>, <code>prod</code>). Branch <code>main</code>, protected in both.</p>
<p><b>Tool:</b> Argo CD, because Ann and the baker's team also want to see what is running, without <code>kubectl</code>. One ApplicationSet creates twelve applications (four services times three environments).</p>
<p><b>The way:</b> Merge in <code>cafe</code>. The pipeline tests, builds and signs the image, and enters the number in <code>overlays/test</code>. After an hour without alarms, a robot opens a pull request for staging, and it is merged automatically. For production, a second person approves. The API runs as a Rollout there: 20 %, analysis of errors and orders per minute, then 60 %, then all.</p>
<p><b>Secrets:</b> in the cloud's secret manager, in Git only ExternalSecrets.</p>
<p><b>Emergency:</b> whoever is on call switches off self-healing for one application and may use <code>kubectl</code>. In the morning, the change goes into Git, otherwise it disappears.</p>
<p><b>Setting it up again:</b> create the cluster with OpenTofu, install Argo CD, apply the ApplicationSet. Three commands, then wait.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
