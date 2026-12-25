window.LESSONS.push({
  id: 'gitops-secrets',
  title: 'Secrets in GitOps',
  summary: 'Everything belongs in Git, only passwords do not. Three ways out of the contradiction.',
  sections: [
    {
      heading: 'The contradiction',
      html: `
<p>"The complete state stands in Git." But a Secret in Git is readable for everybody who may see the repository, forever, because Git forgets nothing. (base64 is not encryption, lesson 14.2.) So there are three ways:</p>
`
    },
    {
      heading: '1. Sealed Secrets: encrypt for this cluster',
      html: `
<p>A controller in the cluster has a pair of keys. With the public one, <b>anybody</b> can close an envelope. Only the controller can open it. The closed envelope, a <code>SealedSecret</code>, may go into Git:</p>
<p>The envelope is valid only for this name in this namespace. And: back up the key of the controller! Without it, all envelopes are worthless.</p>
`,
      examples: [
        { caption: 'Closing an envelope', noRun: true, lang: 'bash', code: `kubectl create secret generic db --from-literal=password=sesame \\
  --dry-run=client -o yaml | kubeseal -o yaml > sealed-db.yaml` }
      ]
    },
    {
      heading: '2. SOPS: encrypted files',
      html: `
<p><b>SOPS</b> encrypts only the <b>values</b> in a YAML file, the keys stay readable. The key itself lies in the cloud (KMS) or in an <code>age</code> key file. Flux can open such files directly, Argo CD needs an addition.</p>
`
    },
    {
      heading: '3. External Secrets: only a pointer',
      html: `
<p>In Git there is only a note saying <b>where</b> the secret lies: "password from the vault, path <code>cafe/db</code>". A controller fetches it and makes an ordinary Secret of it:</p>
<p>The great advantage: if the password is <b>exchanged</b> in the vault, the new one arrives by itself, without a commit.</p>
`,
      examples: [
        { caption: 'A pointer, no secret', noRun: true, lang: 'yaml', code: `apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: db
spec:
  refreshInterval: 1h
  secretStoreRef: {name: vault, kind: SecretStore}
  target: {name: db}
  data:
    - secretKey: password
      remoteRef: {key: cafe/db, property: password}` }
      ],
      tip: 'Do you already have a vault, or a cloud with a secret manager? Then take number 3. For a single small cluster without one, Sealed Secrets is the simplest way.'
    }
  ],
  exercises: [
    {
      id: 'gitops-secrets-1',
      title: 'An envelope for Git',
      instructions: `<p>In the repository, somebody has committed <code>k8s/secret.yaml</code> in plain text. Argo CD is watching the folder <code>k8s</code>.</p>
<ol><li>Make a sealed one out of it: <code>kubeseal -f k8s/secret.yaml -o yaml &gt; k8s/sealed-db.yaml</code></li><li>Delete <code>k8s/secret.yaml</code>, commit and push both.</li><li>The password <code>sesame</code> still stands in the history of Git. So it is no longer secret. Exchange it: make a new envelope with <code>cinnamon-42</code>, and push again.</li></ol>`,
      kind: 'ops',
      open: ["k8s/secret.yaml"],
      boards: ["argo","cluster"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'k8s/secret.yaml': 'apiVersion: v1\nkind: Secret\nmetadata:\n  name: db\n  namespace: default\nstringData:\n  password: sesame\n' }), hub: {}, cluster: { nodes: 3, addons: ['argocd', 'sealed-secrets'] }, manifests: [{ apiVersion: 'argoproj.io/v1alpha1', kind: 'Application', metadata: { name: 'secrets', namespace: 'argocd' }, spec: { project: 'default', source: { repoURL: 'https://github.com/harbour/cafe', path: 'k8s', targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: 'default' }, syncPolicy: { automated: { prune: true, selfHeal: true } } } }], settle: 10}; },
      goals: [
      { t: 'No password in the folder any more', f: function (w, h) { return ((function (t) { return !t['k8s/secret.yaml'] && /SealedSecret/.test(t['k8s/sealed-db.yaml']) && !/sesame|cinnamon/.test(t['k8s/sealed-db.yaml']); })(w.hub.repo.commits[w.hub.repo.refs.main].tree)); } },
      { t: 'The cluster has opened the envelope', f: function (w, h) { return (!!h.obj('SealedSecret', 'db') && !!h.obj('Secret', 'db')); } },
      { t: 'The password was exchanged', f: function (w, h) { return (OPS.unb64(h.obj('Secret', 'db').data.password) === 'cinnamon-42'); } }
    ],
      solution: { run: `kubeseal -f k8s/secret.yaml -o yaml > k8s/sealed-db.yaml
git rm k8s/secret.yaml
git add k8s
git commit -m "Seal the password"
git push
sleep 10
kubectl create secret generic db --from-literal=password=cinnamon-42 --dry-run=client -o yaml | kubeseal -o yaml > k8s/sealed-db.yaml
git add k8s
git commit -m "New password"
git push
sleep 15
kubectl get secret db -o yaml` }
    }
  ],
  quiz: [
    { q: 'May a SealedSecret be in a public repository?', options: ['No, never', 'Yes, only the controller in the cluster can open it', 'Only if it is encoded in base64 too', 'Only for a day'], answer: 1, explain: 'That is exactly what it was made for. Still, exchange passwords from time to time.' },
    { q: 'What is in Git with External Secrets?', options: ['The encrypted password', 'The password in base64', 'Only the place where it lies', 'Nothing at all'], answer: 2, explain: 'The vault remains the only place for the secret itself.' },
    { q: 'A password was visible in Git for ten minutes. What is the most important step?', options: ['Delete the file', 'Rewrite the history', 'Exchange the password', 'Make the repository private'], answer: 2, explain: 'Everything else comes afterwards.' }
  ],
  project:
  {
    id: 'gitops-secrets-p',
    title: 'From the vault',
    instructions: `<p>The café has got a vault. The path <code>cafe/db</code> contains <code>username</code> and <code>password</code>.</p>
<ol><li>Write <code>k8s/db-secret.yaml</code> with a <code>SecretStore</code> <code>vault</code> (<code>provider: {vault: {server: "https://vault.example"}}</code>) and an <code>ExternalSecret</code> <code>db</code> that makes a Secret <code>db</code> with <b>both</b> fields. <code>refreshInterval: 1m</code>.</li><li>Apply it. Look at <code>kubectl get externalsecrets</code>.</li><li>The path in your first attempt was perhaps wrong: what does the status say when you write <code>cafe/dbx</code>? Try it once.</li></ol>`,
    kind: 'ops',
    files: {
    'k8s/db-secret.yaml': `
`
  },
    open: ["k8s/db-secret.yaml"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3, addons: ['external-secrets'] }, vault: { 'cafe/db': { username: 'postgres', password: 'nutmeg-7' } }, settle: 3}; },
    goals: [
    { t: 'The Secret came from the vault', f: function (w, h) { return (OPS.unb64(h.obj('Secret', 'db').data.password) === 'nutmeg-7' && OPS.unb64(h.obj('Secret', 'db').data.username) === 'postgres'); } },
    { t: 'There is no password in the file', f: function (w, h) { return (/ExternalSecret/.test(h.file('k8s/db-secret.yaml')) && !/nutmeg/.test(h.file('k8s/db-secret.yaml'))); } },
    { t: 'You saw what an error looks like', f: function (w, h) { return (h.saw(/SecretSyncedError/)); } }
  ],
    solution: { files: {
    'k8s/db-secret.yaml': `apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: vault
spec:
  provider:
    vault:
      server: "https://vault.example"
---
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: db
spec:
  refreshInterval: 1m
  secretStoreRef:
    name: vault
    kind: SecretStore
  target:
    name: db
  data:
    - secretKey: username
      remoteRef: {key: cafe/dbx, property: username}
    - secretKey: password
      remoteRef: {key: cafe/dbx, property: password}
`
  }, run: `kubectl apply -f k8s/db-secret.yaml
sleep 5
kubectl get externalsecrets
sed -i 's#cafe/dbx#cafe/db#' k8s/db-secret.yaml
kubectl apply -f k8s/db-secret.yaml
sleep 5
kubectl get externalsecrets` }
  }
});
