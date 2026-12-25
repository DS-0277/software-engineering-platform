window.LESSONS.push({
  id: 'gitops-repos',
  title: 'Structuring repositories',
  summary: 'Where the program ends and the operation begins, and how a version walks from test to production.',
  sections: [
    {
      heading: 'Two repositories',
      html: `
<p>The code of the program and the description of the cluster usually live in <b>two</b> repositories:</p>
<ul><li><b><code>cafe</code></b>: source code, Dockerfile, tests. The pipeline builds the image.</li><li><b><code>cafe-deploy</code></b>: only manifests. This is what Argo CD watches.</li></ul>
<p>Why separate them? Otherwise a pipeline that writes a version number would start itself again. The history stays readable. And other people may merge there than in the code. For a very small team, one repository with a folder <code>deploy/</code> is all right too.</p>
`
    },
    {
      heading: 'Folders, not branches',
      html: `
<p>For the environments, use <b>folders</b> (a base and overlays from Chapter 18), not branches:</p>
<p>With one branch per environment, you would have to merge again and again, and at some point each branch has its own small deviations. With folders, you see <b>all environments side by side</b> in one place.</p>
`,
      examples: [
        { caption: 'cafe-deploy', noRun: true, lang: 'text', code: `base/                      what is the same everywhere
overlays/
  test/kustomization.yaml       newTag: 2.0.0
  staging/kustomization.yaml    newTag: 1.5.0
  prod/kustomization.yaml       newTag: 1.5.0` }
      ]
    },
    {
      heading: 'Promoting is a one-line change',
      html: `
<p>A version is not rebuilt for production. It <b>walks</b>: the same image, only the number is entered in the next folder. That is a pull request with one changed line, and in it stands the discussion, the check and the approval.</p>
<p>Tools can do this for you: Renovate, the Argo CD Image Updater, or <b>Kargo</b>, which knows the whole way through the stages.</p>
`,
      examples: [
        { caption: 'From staging to production', noRun: true, lang: 'bash', code: `git switch -c web-2.0.0-prod
sed -i 's/newTag: .*/newTag: 2.0.0/' overlays/prod/kustomization.yaml
git commit -am "web 2.0.0 to production"
gh pr create --title "web 2.0.0 to production" --body "Three days in staging without errors"` }
      ],
      tip: 'Protect the folder <code>overlays/prod</code>: with a <code>CODEOWNERS</code> file and a rule for the branch, only certain people may approve changes there.'
    }
  ],
  exercises: [
    {
      id: 'gitops-repos-1',
      title: 'Turn it back, through Git',
      instructions: `<p>Version <code>2.0.9</code> was entered for production, but this image does not exist. Argo CD shows <code>Degraded</code> or <code>Progressing</code> forever. (The old pods keep running, thanks to the rolling update.)</p>
<ol><li>Look: <code>argocd app get web</code>, <code>git log --oneline</code>.</li><li>Turn back the last commit with <code>git revert HEAD --no-edit</code>, and push.</li><li>Why not <code>kubectl rollout undo</code>? Try it out if you like, and see what is left of it after ten seconds.</li></ol>`,
      kind: 'ops',
      boards: ["argo","cluster"],
      world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['web 1.5.0', { 'k8s/web.yaml': CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2 }) }], ['web 2.0.9', { 'k8s/web.yaml': CAFE.k('web', 'ghcr.io/harbour/web:2.0.9', { replicas: 2 }) }]] }, hub: {}, cluster: { nodes: 3, addons: ['argocd'] }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2 }), { apiVersion: 'argoproj.io/v1alpha1', kind: 'Application', metadata: { name: 'web', namespace: 'argocd' }, spec: { project: 'default', source: { repoURL: 'https://github.com/harbour/cafe', path: 'k8s', targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: 'default' }, syncPolicy: { automated: { prune: true, selfHeal: true } } } }], settle: 30}; },
      goals: [
      { t: 'The revert is in Git', f: function (w, h) { return (/^Revert/.test(w.hub.repo.commits[w.hub.repo.refs.main].msg)); } },
      { t: '1.5.0 is running, and everything is green', f: function (w, h) { return (h.box('web').image.endsWith(':1.5.0') && h.app('web').sync === 'Synced' && h.app('web').health === 'Healthy'); } }
    ],
      solution: { run: `argocd app get web
git log --oneline
kubectl get pods
git revert HEAD --no-edit
git push
sleep 20
argocd app get web` }
    }
  ],
  quiz: [
    { q: 'Why are folders usually better than branches for environments?', options: ['Branches are slower', 'All environments are visible side by side, and nothing has to be merged between them', 'Argo CD does not know branches', 'Folders cannot be changed'], answer: 1, explain: 'Branches collect small deviations that nobody wants.' },
    { q: 'What changes when a version goes from staging to production?', options: ['The image is rebuilt with production settings', 'One line: the version number in the folder of production', 'The base', 'The source code'], answer: 1, explain: 'The same image that was tested is what runs.' },
    { q: 'Why does the code usually live in another repository than the manifests?', options: ['Git cannot store YAML and code together', 'So the pipeline does not start itself, and other rules can hold for approvals', 'It is required by Argo CD', 'To save space'], answer: 1, explain: 'For very small teams, one repository with a separate folder is enough.' }
  ],
  project:
  {
    id: 'gitops-repos-p',
    title: 'Let the pipeline enter the number',
    instructions: `<p>So far, a person enters the new version number. Extend the workflow <code>.github/workflows/release.yml</code>: after building, the job <code>promote</code> should change the version number in <code>overlays/test/kustomization.yaml</code> and push the commit.</p>
<ol><li>The job <code>promote</code> needs the job <code>build</code> and gets the version from its output: <code>needs.build.outputs.version</code>.</li><li>It needs <code>permissions: contents: write</code>.</li><li>It changes <code>newTag</code>, commits as <code>cafe-bot</code> and pushes. So that the workflow does not start itself again, it only reacts to changes under <code>src/</code>.</li></ol>
<p>Then change something in <code>src/</code>, push it, and watch Argo CD.</p>`,
    kind: 'ops',
    open: [".github/workflows/release.yml","overlays/test/kustomization.yaml"],
    boards: ["hub","argo"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'overlays/test/kustomization.yaml': 'resources:\n  - web.yaml\nimages:\n  - name: ghcr.io/harbour/web\n    newTag: 1.5.0\n', 'overlays/test/web.yaml': 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web\n    spec:\n      containers:\n        - name: web\n          image: ghcr.io/harbour/web:1.4.0\n', '.github/workflows/release.yml': 'name: release\non:\n  push:\n    branches: [main]\n    paths: ["src/**"]\npermissions:\n  contents: read\njobs:\n  build:\n    runs-on: ubuntu-latest\n    outputs:\n      version: ${{ steps.v.outputs.version }}\n    steps:\n      - uses: actions/checkout@v6\n      - id: v\n        run: echo "version=2.0.0" >> "$GITHUB_OUTPUT"\n      - run: echo "here the image would be built and pushed"\n' }), hub: {}, cluster: { nodes: 3, addons: ['argocd'] }, manifests: [{ apiVersion: 'argoproj.io/v1alpha1', kind: 'Application', metadata: { name: 'web', namespace: 'argocd' }, spec: { project: 'default', source: { repoURL: 'https://github.com/harbour/cafe', path: 'overlays/test', targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: 'default' }, syncPolicy: { automated: { prune: true, selfHeal: true } } } }], settle: 15}; },
    goals: [
    { t: 'The workflow has run without errors', f: function (w, h) { return (h.run(/release/).conclusion === 'success' && !!h.job(h.run(/release/), 'promote').id); } },
    { t: 'The number in Git was changed by the robot', f: function (w, h) { return (/newTag: "?2\.0\.0/.test(w.hub.repo.commits[w.hub.repo.refs.main].tree['overlays/test/kustomization.yaml'])); } },
    { t: 'The cluster has fetched it', f: function (w, h) { return (h.box('web').image.endsWith(':2.0.0') && h.app('web').health === 'Healthy'); } }
  ],
    hint: '<code>git config user.name cafe-bot</code>, <code>git config user.email bot@cafe.example</code>, then <code>git commit -am …</code> and <code>git push</code>.',
    solution: { files: {
    '.github/workflows/release.yml': `name: release
on:
  push:
    branches: [main]
    paths: ["src/**"]
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-latest
    outputs:
      version: \${{ steps.v.outputs.version }}
    steps:
      - uses: actions/checkout@v6
      - id: v
        run: echo "version=2.0.0" >> "$GITHUB_OUTPUT"
      - run: echo "here the image would be built and pushed"
  promote:
    needs: build
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v6
      - env:
          VERSION: \${{ needs.build.outputs.version }}
        run: |
          sed -i "s/newTag: .*/newTag: $VERSION/" overlays/test/kustomization.yaml
          git config user.name cafe-bot
          git config user.email bot@cafe.example
          git commit -am "web $VERSION to test"
          git push
`
  }, run: `echo "// a new version" >> src/price.js
git add -A
git commit -m "Promote automatically"
git push
sleep 90
gh run list
argocd app get web` }
  }
});
