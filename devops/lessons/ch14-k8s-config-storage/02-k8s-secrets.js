window.LESSONS.push({
  id: 'k8s-secrets',
  title: 'Secrets',
  summary: 'Why a Secret is not a safe by itself, what really protects it, and vaults outside the cluster.',
  sections: [
    {
      heading: 'A safe made of glass',
      html: `
<p>A <b>Secret</b> looks like a ConfigMap, only the values are strange:</p>
<p><code>c2VzYW1l</code> is <b>base64</b>. That is a way of writing, not a lock. Everybody can turn it back within a second:</p>
`,
      examples: [
        { caption: 'It looks encrypted, but it is not', noRun: true, lang: 'yaml', code: `apiVersion: v1
kind: Secret
metadata:
  name: db
data:
  password: c2VzYW1l` },
        { caption: 'No password needed', noRun: true, lang: 'bash', code: `echo c2VzYW1l | base64 -d        # sesame` }
      ]
    },
    {
      heading: 'What really protects it',
      html: `
<p>A Secret is safer than a ConfigMap only if you do something about it:</p>
<ol><li><b>Few people may read it.</b> Whoever may read Secrets in a namespace, or may <b>create pods</b> there, has them all (lesson 16.1).</li><li><b>Encryption at rest.</b> By default, Secrets lie unencrypted in etcd. The API server can encrypt them (<code>EncryptionConfiguration</code>), best with a key from the KMS of the cloud. With managed clusters it is one switch.</li><li><b>Never into Git.</b> Not even with base64. Lesson 19.4 shows ways that work.</li><li><b>As a file rather than a variable.</b> Variables end up in error reports, in <code>docker inspect</code>, in <code>/proc</code>. A file can also be replaced while the program is running.</li></ol>
`
    },
    {
      heading: 'Vaults outside the cluster',
      html: `
<p>Companies with many systems keep secrets in one place: AWS Secrets Manager, Azure Key Vault, Google Secret Manager, HashiCorp Vault or OpenBao. There, access is recorded, and passwords can be changed centrally. The <b>External Secrets Operator</b> fetches them into the cluster:</p>
<p>In Git stands only <b>where</b> the secret is, not what it is.</p>
`,
      examples: [
        { caption: '"Fetch it from the vault, and look again every hour"', noRun: true, lang: 'yaml', code: `apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: db
spec:
  refreshInterval: 1h
  secretStoreRef: { name: vault, kind: ClusterSecretStore }
  target: { name: db }                 # the Secret that will be created
  data:
    - secretKey: password
      remoteRef: { key: cafe/db, property: password }` }
      ],
      tip: 'The best secret is none at all. Cloud providers can give a pod an identity of its own (IRSA, Workload Identity). Then it needs no password to read from a bucket.'
    }
  ],
  exercises: [
    {
      id: 'k8s-secrets-1',
      title: 'Open the glass safe',
      instructions: `<p>A colleague says: "The passwords are encrypted, they are in a Secret."</p>
<ol><li>Prove the opposite: read the password from the Secret <code>db</code> in plain text.</li><li>The API gets it as a variable. Change <code>api.yaml</code> so that the Secret is mounted as a <b>file</b> in the folder <code>/run/secrets/db</code>, <code>readOnly: true</code>, and take the variable <code>DB_PASSWORD</code> out.</li><li>Check with <code>kubectl exec deploy/api -- ls /run/secrets/db</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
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
              value: postgres://db/postgres
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db
                  key: password
          ports:
            - containerPort: 3000
`
    },
      open: ["api.yaml"],
      boards: ["cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['{"apiVersion":"v1","kind":"Secret","metadata":{"name":"db"},"stringData":{"password":"cinnamon-and-salt"}}', 'api.yaml'], settle: 15}; },
      goals: [
      { t: 'You read the password in plain text', f: function (w, h) { return (h.saw(/cinnamon-and-salt/)); } },
      { t: 'The variable is gone', f: function (w, h) { return (!!h.obj('Deployment', 'api') && !(h.box('api').env || []).some(function (e) { return e.name === 'DB_PASSWORD'; }) && h.ready('api')); } },
      { t: 'The file is there, and only for reading', f: function (w, h) { return ((h.box('api').volumeMounts || []).some(function (m) { return m.mountPath === '/run/secrets/db' && m.readOnly; }) && h.sh('kubectl exec deploy/api -- cat /run/secrets/db/password').out.indexOf('cinnamon') >= 0); } }
    ],
      hint: '<code>kubectl get secret db -o jsonpath=\'{.data.password}\' | base64 -d</code>. The volume is <code>secret: { secretName: db }</code>.',
      solution: { files: {
      'api.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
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
              value: postgres://db/postgres
          ports:
            - containerPort: 3000
          volumeMounts:
            - name: db-secret
              mountPath: /run/secrets/db
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: db
`
    }, run: `kubectl get secret db -o yaml
kubectl get secret db -o jsonpath='{.data.password}' | base64 -d
kubectl apply -f api.yaml
kubectl rollout status deployment/api
kubectl exec deploy/api -- ls /run/secrets/db` }
    }
  ],
  quiz: [
    { q: 'What is base64?', options: ['A strong encryption', 'A way of writing data in letters and digits, without any protection', 'A password manager', 'A hash'], answer: 1, explain: 'It was made for transport, for example in e-mails.' },
    { q: 'Somebody may create pods in a namespace, but not read Secrets. Are the Secrets safe from them?', options: ['Yes', 'No, they can start a pod that has the Secrets mounted, and read them there', 'Only at night', 'Only with base64'], answer: 1, explain: 'That is why permission to create pods is a powerful permission.' },
    { q: 'What stands in Git when you use the External Secrets Operator?', options: ['The password in base64', 'The encrypted password', 'Only the place in the vault where the password is', 'The private key of the cluster'], answer: 2, explain: 'The secret itself never leaves the vault and the cluster.' }
  ],
  project:
  {
    id: 'k8s-secrets-p',
    title: 'From the vault',
    instructions: `<p>The café gets a vault. The path <code>cafe/db</code> contains <code>password</code>. The store <code>vault</code> is already set up in the cluster.</p>
<ol><li>Write <code>db-secret.yaml</code>: an ExternalSecret <code>db</code> that creates the Secret <code>db</code> with the key <code>password</code>, <code>refreshInterval: 1m</code>.</li><li>Apply it, and check with <code>kubectl get externalsecret</code> and <code>kubectl get secret db</code>.</li><li>The database must not know a password in plain text any more: change <code>db.yaml</code> so that <code>POSTGRES_PASSWORD</code> comes from this Secret, and apply it.</li></ol>`,
    kind: 'ops',
    files: {
    'db-secret.yaml': `
`,
    'db.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: db
spec:
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              value: sesame
`
  },
    open: ["db-secret.yaml","db.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, addons: ['external-secrets'] }, vault: { 'cafe/db': { password: 'cardamom-7431' } }, manifests: ['{"apiVersion":"external-secrets.io/v1","kind":"ClusterSecretStore","metadata":{"name":"vault"},"spec":{"provider":{"vault":{"server":"https://vault.cafe.example","path":"cafe"}}}}', 'db.yaml'], settle: 10}; },
    goals: [
    { t: 'The Secret comes from the vault', f: function (w, h) { return (!!h.obj('ExternalSecret', 'db') && h.sh("kubectl get secret db -o jsonpath='{.data.password}'").out.trim() === 'Y2FyZGFtb20tNzQzMQ=='); } },
    { t: 'The database uses it', f: function (w, h) { return ((h.box('db').env[0].valueFrom || {}).secretKeyRef.name === 'db' && h.ready('db')); } },
    { t: 'No password stands in your files', f: function (w, h) { return (!/cardamom|sesame|Y2FyZ/.test(h.file('db.yaml') + h.file('db-secret.yaml')) && !!h.obj('ExternalSecret', 'db')); } }
  ],
    solution: { files: {
    'db-secret.yaml': `apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: db
spec:
  refreshInterval: 1m
  secretStoreRef:
    name: vault
    kind: ClusterSecretStore
  target:
    name: db
  data:
    - secretKey: password
      remoteRef:
        key: cafe/db
        property: password
`,
    'db.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: db
spec:
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
        - name: postgres
          image: postgres:18
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db
                  key: password
`
  }, run: `kubectl apply -f db-secret.yaml
sleep 3
kubectl get externalsecret,secret
kubectl apply -f db.yaml
kubectl rollout status deployment/db` }
  }
});
