window.LESSONS.push({
  id: 'configmaps',
  title: 'ConfigMaps',
  summary: 'Settings as variables or as files, and why a change does not arrive where you expect it.',
  sections: [
    {
      heading: 'The settings stay outside',
      html: `
<p>An image is the same everywhere (lesson 7.1). What differs between staging and production is passed in from outside. For everything that is not secret, there is the <b>ConfigMap</b>: a small object with names and values.</p>
`,
      examples: [
        { caption: 'One ConfigMap, two ways of using it', noRun: true, lang: 'yaml', code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: web-config
data:
  GREETING: Good morning           # a single value
  nginx.conf: |                    # or a whole file
    server { listen 8080; }
---
# in the pod
containers:
  - name: web
    envFrom:
      - configMapRef: { name: web-config }          # 1. as variables
    volumeMounts:
      - { name: conf, mountPath: /etc/nginx/conf.d }
volumes:
  - name: conf
    configMap: { name: web-config }                 # 2. as files` }
      ]
    },
    {
      heading: 'When does a change arrive?',
      html: `
<div class="tbl"><table><tr><th>Used as</th><th>After a change of the ConfigMap</th></tr><tr><td><b>Variable</b></td><td><b>Never</b> in running pods. A process gets its variables once, at the start</td></tr><tr><td><b>File</b> (a whole folder mounted)</td><td>After up to about a minute, the file changes. But the program has to notice it</td></tr><tr><td><b>File with <code>subPath</code></b></td><td><b>Never</b>, until the pod is new</td></tr></table></div>
<p>So a changed ConfigMap leads to a confusing state: old pods have the old value, and every pod that starts for some other reason has the new one.</p>
`
    },
    {
      heading: 'Two clean ways',
      html: `
<ol><li><b>Restart on purpose:</b> <code>kubectl rollout restart deployment/web</code> after every change. Simple, but easy to forget.</li><li><b>A new name for every content:</b> <code>web-config-7d4b</code> instead of <code>web-config</code>. The Deployment points to the new name, that is a change of the template, and so a normal rolling update begins, with a way back. Kustomize does this automatically (lesson 18.5), and Helm charts do something similar with a checksum.</li></ol>
<p>For the second way, set <code>immutable: true</code>. Then nobody can change the content by accident.</p>
`,
      tip: 'A ConfigMap may be at most 1 MiB. Pictures and large files do not belong in it.'
    }
  ],
  exercises: [
    {
      id: 'configmaps-1',
      title: 'The greeting that did not change',
      instructions: `<p>The website shows a page from the ConfigMap <code>page</code>, and the greeting in the variable <code>GREETING</code> comes from it as well.</p>
<ol><li>Change the greeting in <code>page.yaml</code> from <code>Good morning</code> to <code>Ahoy</code>, in <b>both</b> places, and apply it.</li><li>Look right away, and again after a good minute:</li></ol>
<p><code>kubectl exec deploy/web -- sh -c 'echo $GREETING; cat /usr/share/nginx/html/index.html'</code></p>
<ol><li>The file has changed, the variable has not. Bring the variable into the running website as well.</li></ol>`,
      kind: 'ops',
      files: {
      'page.yaml': `apiVersion: v1
kind: ConfigMap
metadata:
  name: page
data:
  GREETING: Good morning
  index.html: |
    <h1>Good morning, this is Harbour Cafe</h1>
`,
      'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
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
          env:
            - name: GREETING
              valueFrom:
                configMapKeyRef:
                  name: page
                  key: GREETING
          volumeMounts:
            - name: html
              mountPath: /usr/share/nginx/html
      volumes:
        - name: html
          configMap:
            name: page
`
    },
      open: ["page.yaml","web.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['page.yaml', 'web.yaml'], settle: 15}; },
      goals: [
      { t: 'The ConfigMap has the new greeting', f: function (w, h) { return (h.obj('ConfigMap', 'page').data.GREETING === 'Ahoy' && /Ahoy/.test(h.obj('ConfigMap', 'page').data['index.html'])); } },
      { t: 'You saw the variable lag behind the file', f: function (w, h) { return (w.log.some(function (l) { return /^Good morning\s+<h1>Ahoy/.test(l.out || ''); })); } },
      { t: 'Now the variable is new as well', f: function (w, h) { return (h.sh('kubectl exec deploy/web -- sh -c "env"').out.indexOf('GREETING=Ahoy') >= 0); } }
    ],
      hint: '<code>sleep 65</code> waits. Variables only come at the start, so: <code>kubectl rollout restart deployment/web</code>.',
      solution: { files: {
      'page.yaml': `apiVersion: v1
kind: ConfigMap
metadata:
  name: page
data:
  GREETING: Ahoy
  index.html: |
    <h1>Ahoy, this is Harbour Cafe</h1>
`
    }, run: `kubectl apply -f page.yaml
kubectl exec deploy/web -- sh -c 'echo $GREETING; cat /usr/share/nginx/html/index.html'
sleep 65
kubectl exec deploy/web -- sh -c 'echo $GREETING; cat /usr/share/nginx/html/index.html'
kubectl rollout restart deployment/web
kubectl rollout status deployment/web
kubectl exec deploy/web -- sh -c 'echo $GREETING'` }
    }
  ],
  quiz: [
    { q: 'You change a ConfigMap whose values a pod uses as variables. When does the running pod see them?', options: ['At once', 'After a minute', 'Never. Only a new pod gets the new values', 'After the next login'], answer: 2, explain: 'Variables are handed over once, at the start of the process.' },
    { q: 'Why is a new name for every content better than changing the ConfigMap?', options: ['It saves storage', 'The change becomes a normal rolling update, with a readiness check and a way back', 'Names must not be repeated', 'It is faster to type'], answer: 1, explain: 'And old pods keep using their old, unchanged ConfigMap.' },
    { q: 'What does not belong in a ConfigMap?', options: ['The address of the API', 'The log level', 'The password of the database', 'An nginx configuration'], answer: 2, explain: 'There is the Secret for that, and the next lesson shows its limits.' }
  ],
  project:
  {
    id: 'configmaps-p',
    title: 'Settings with a version',
    instructions: `<p>The menu of the day comes from a ConfigMap. Until now, a change went live untested, and there was no way back. Do it properly:</p>
<ol><li>Create <code>menu-v2.yaml</code>: a ConfigMap <code>menu-v2</code> with the key <code>SOUP: Pea soup</code>, <code>immutable: true</code>.</li><li>In <code>web.yaml</code>, the website uses <code>menu-v1</code>. Change it to <code>menu-v2</code> and apply. A rolling update begins.</li><li>The guests do not like pea soup: go back with <code>kubectl rollout undo deployment/web</code>. The variable <code>SOUP</code> must show the fish soup again.</li></ol>`,
    kind: 'ops',
    files: {
    'menu-v1.yaml': `apiVersion: v1
kind: ConfigMap
metadata:
  name: menu-v1
immutable: true
data:
  SOUP: Fish soup
`,
    'web.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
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
          envFrom:
            - configMapRef:
                name: menu-v1
`
  },
    open: ["web.yaml","menu-v1.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['menu-v1.yaml', 'web.yaml'], settle: 15}; },
    goals: [
    { t: 'menu-v2 exists and cannot be changed', f: function (w, h) { return (h.obj('ConfigMap', 'menu-v2').immutable === true && h.obj('ConfigMap', 'menu-v2').data.SOUP === 'Pea soup'); } },
    { t: 'It was live', f: function (w, h) { return (w.k8s.all('ReplicaSet').some(function (r) { return JSON.stringify(r.spec.template).indexOf('menu-v2') > 0; })); } },
    { t: 'You went back, and the fish soup is on the menu again', f: function (w, h) { return (h.ran(/rollout undo/) && JSON.stringify(h.box('web').envFrom).indexOf('menu-v1') > 0 && h.ready('web') && h.sh('kubectl exec deploy/web -- sh -c "env"').out.indexOf('SOUP=Fish soup') >= 0); } }
  ],
    solution: { files: {
    'menu-v2.yaml': `apiVersion: v1
kind: ConfigMap
metadata:
  name: menu-v2
immutable: true
data:
  SOUP: Pea soup
`
  }, run: `kubectl apply -f menu-v2.yaml
sed -i 's/name: menu-v1/name: menu-v2/' web.yaml
kubectl apply -f web.yaml
kubectl rollout status deployment/web
kubectl exec deploy/web -- sh -c 'env'
kubectl rollout undo deployment/web
kubectl rollout status deployment/web
kubectl exec deploy/web -- sh -c 'env'` }
  }
});
