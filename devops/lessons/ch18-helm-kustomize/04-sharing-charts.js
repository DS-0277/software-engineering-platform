window.LESSONS.push({
  id: 'sharing-charts',
  title: 'Using and sharing charts',
  summary: 'Other people\'s packages save weeks. But look inside before you let them into your cluster.',
  sections: [
    {
      heading: 'Where charts live',
      html: `
<p>Charts are stored in two kinds of places: in a <b>repository</b> (a website with a list), or, more modern, in a <b>container registry</b> beside the images (OCI). Many public ones can be found on the website Artifact Hub.</p>
<p><b>Always give the version.</b> Otherwise you get "the newest" tomorrow, and that may be a big jump.</p>
`,
      examples: [
        { caption: 'Two ways to the same goal', noRun: true, lang: 'bash', code: `helm repo add harbour https://charts.harbour.example      # repository
helm search repo valkey --versions
helm install cache harbour/valkey --version 1.3.0

helm install web oci://ghcr.io/harbour/charts/web --version 0.2.0    # registry` }
      ]
    },
    {
      heading: 'Look inside first',
      html: `
<p>A chart from the internet may create anything in your cluster, including cluster-wide rights. So five minutes of reading before every first installation:</p>
`,
      examples: [
        { caption: 'Looking without installing', noRun: true, lang: 'bash', code: `helm show values harbour/valkey --version 1.3.0          # what can I set?
helm template x harbour/valkey --version 1.3.0 > out.yaml   # what comes out?
grep -E "kind:|image:|privileged|ClusterRole" out.yaml` }
      ],
      tip: 'Your own values belong in a small file in Git, containing <b>only what you change</b>. Do not copy the whole <code>values.yaml</code> of the chart. Otherwise you do not see your own decisions any more, and you freeze old default values.'
    },
    {
      heading: 'Charts inside charts',
      html: `
<p>A chart can need others. They stand in <code>Chart.yaml</code>:</p>
<p><code>helm dependency update</code> fetches them into <code>charts/</code> and writes the exact versions into <code>Chart.lock</code>. You set the values of the other chart under its name: <code>valkey: {replicaCount: 2}</code>.</p>
`,
      examples: [
        { caption: 'A cache together with the API', noRun: true, lang: 'yaml', code: `dependencies:
  - name: valkey
    version: ~1.3.0
    repository: https://charts.harbour.example
    condition: valkey.enabled` }
      ]
    },
    {
      heading: 'From Helm 3 to Helm 4',
      html: `
<p>Since the end of 2025, there is Helm 4. Helm 3 gets security fixes only until February 2027. Charts stay the same (<code>apiVersion: v2</code>), and releases of Helm 3 are taken over. The main differences:</p>
<ul><li>New releases are applied <b>by the server</b> (server-side apply): changes by others are noticed instead of overwritten.</li><li><code>--atomic</code> is now called <code>--rollback-on-failure</code>.</li><li>Waiting is stricter: it understands when an object is really ready.</li><li>Plugins can run in a sandbox (WebAssembly).</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'sharing-charts-1',
      title: 'A cache from somebody else',
      instructions: `<p>The API needs a cache. Take the chart <code>valkey</code> from the repository of the harbour:</p>
<ol><li>Add the repository <code>harbour</code> (<code>https://charts.harbour.example</code>) and look at the versions.</li><li>Look at the values of version <code>1.3.0</code>. Is a password switched on? Is it?</li><li>Write <b>only your changes</b> into <code>cache.yaml</code>: two copies (<code>replicaCount</code>), memory request <code>128Mi</code>.</li><li>Install it as <code>cache</code>, version <code>1.3.0</code>, with your file.</li><li>Version <code>2.0.0</code> has other default values. Compare: what is new? Write the two changed switches into <code>news.txt</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'cache.yaml': `
`,
      'news.txt': `
`
    },
      open: ["cache.yaml","news.txt"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
      goals: [
      { t: 'You looked at the values first', f: function (w, h) { return (h.ran(/helm show values/)); } },
      { t: 'The cache is running in version 1.3.0', f: function (w, h) { return (/valkey-1\.3\.0/.test(h.sh('helm list').out) && h.ready('cache-valkey')); } },
      { t: 'With your two changes', f: function (w, h) { return (h.obj('Deployment', 'cache-valkey').spec.replicas === 2 && h.box('cache-valkey').resources.requests.memory === '128Mi'); } },
      { t: 'cache.yaml contains only your changes', f: function (w, h) { return (/replicaCount: 2/.test(h.file('cache.yaml')) && !/persistence|auth|service/.test(h.file('cache.yaml'))); } },
      { t: 'You found what is new in 2.0.0', f: function (w, h) { return (/auth/i.test(h.file('news.txt')) && /persistence/i.test(h.file('news.txt'))); } }
    ],
      solution: { run: `helm repo add harbour https://charts.harbour.example
helm search repo valkey --versions
helm show values harbour/valkey --version 1.3.0
printf 'replicaCount: 2\\nresources:\\n  requests:\\n    memory: 128Mi\\n' > cache.yaml
helm install cache harbour/valkey --version 1.3.0 -f cache.yaml --wait
helm show values harbour/valkey --version 1.3.0 > old.txt
helm show values harbour/valkey --version 2.0.0 > new.txt
diff old.txt new.txt
printf 'auth.enabled and persistence.enabled are now true\\n' > news.txt` }
    }
  ],
  quiz: [
    { q: 'What do you do before installing a chart from the internet?', options: ['Nothing, Helm checks it', 'Render it and look: which rights, which images, which settings', 'Install it in production first', 'Rename it'], answer: 1, explain: '<code>helm template</code> shows everything without touching the cluster.' },
    { q: 'What belongs in your values file?', options: ['A complete copy of the chart\'s <code>values.yaml</code>', 'Only what you set differently', 'The password', 'The templates'], answer: 1, explain: 'Then your decisions can be seen at a glance.' },
    { q: 'What does <code>helm dependency update</code> do?', options: ['It updates Helm', 'It upgrades all releases', 'It fetches the charts named in <code>Chart.yaml</code> into <code>charts/</code>', 'It deletes unused charts'], answer: 2, explain: 'Exact versions are then in <code>Chart.lock</code>.' }
  ],
  project:
  {
    id: 'sharing-charts-p',
    title: 'Publish your chart',
    instructions: `<p>Your chart <code>web/</code> should become available to the other teams. Version <code>0.3.0</code>:</p>
<ol><li>Raise <code>version</code> in <code>Chart.yaml</code>, and add the cache as a dependency: <code>valkey</code>, version <code>~1.3.0</code>, repository <code>https://charts.harbour.example</code>, <code>condition: valkey.enabled</code>. In <code>values.yaml</code>, it is <b>switched off</b> by default.</li><li><code>helm dependency update web</code>, then <code>helm package web</code>.</li><li>Log in with <code>helm registry login ghcr.io -u maya -p secret</code>, and push it to <code>oci://ghcr.io/harbour/charts</code>.</li><li>Install it <b>from the registry</b> as <code>cafe</code>, version <code>0.3.0</code>, with the cache switched on.</li></ol>`,
    kind: 'ops',
    files: {
    'web/Chart.yaml': `apiVersion: v2
name: web
version: 0.2.0
appVersion: "2.0.0"
`,
    'web/values.yaml': `replicas: 1
`,
    'web/templates/web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-web
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels: {app: {{ .Release.Name }}-web}
  template:
    metadata:
      labels: {app: {{ .Release.Name }}-web}
    spec:
      containers:
        - name: web
          image: ghcr.io/harbour/web:{{ .Chart.AppVersion }}
`
  },
    open: ["web/Chart.yaml","web/values.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }}; },
    goals: [
    { t: 'The package 0.3.0 is in the registry', f: function (w, h) { return (!!(w.oci && w.oci['ghcr.io/harbour/charts/web'] || []).some(c => c.ver === '0.3.0')); } },
    { t: 'By default, there is no cache', f: function (w, h) { return (h.sh('helm template x web').code === 0 && !/valkey/.test(h.sh('helm template x web').out) && /valkey/.test(h.file('web/Chart.yaml'))); } },
    { t: 'The release comes from the registry, with a cache', f: function (w, h) { return (h.ran(/helm (install|upgrade).*oci:\/\/ghcr\.io\/harbour\/charts\/web/) && h.ready('cafe-web') && h.ready('cafe-valkey')); } }
  ],
    solution: { files: {
    'web/Chart.yaml': `apiVersion: v2
name: web
version: 0.3.0
appVersion: "2.0.0"
dependencies:
  - name: valkey
    version: ~1.3.0
    repository: https://charts.harbour.example
    condition: valkey.enabled
`,
    'web/values.yaml': `replicas: 1
valkey:
  enabled: false
`
  }, run: `helm repo add harbour https://charts.harbour.example
helm dependency update web
helm lint web
helm package web
helm registry login ghcr.io -u maya -p secret
helm push web-0.3.0.tgz oci://ghcr.io/harbour/charts
helm install cafe oci://ghcr.io/harbour/charts/web --version 0.3.0 --set valkey.enabled=true --wait
kubectl get pods` }
  }
});
