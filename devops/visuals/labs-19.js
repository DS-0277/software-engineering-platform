/* Consoles inside the lessons of chapter 19 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('argo-console', {
    text: `<p>The application <code>web</code> has been created, but nothing has been synchronised yet. Look at the board "Argo CD".</p>
<ol><li>Look at the difference: <code>argocd app diff web</code>. Then <code>argocd app sync web</code>.</li><li>Change something by hand: <code>kubectl scale deployment web --replicas=6</code>. Which light changes?</li><li>Switch on the automatic: <code>argocd app set web --sync-policy automated --self-heal --auto-prune</code>. What happens to the six copies?</li><li>Try to cheat it: delete the Service. Wait a moment.</li></ol>`,
    boards: ["argo","cluster"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'k8s/web.yaml': CAFE.k('web', 'ghcr.io/harbour/web:1.5.0', { replicas: 2 }) }), hub: {}, cluster: { nodes: 3, addons: ['argocd'] }, manifests: [{ apiVersion: 'argoproj.io/v1alpha1', kind: 'Application', metadata: { name: 'web', namespace: 'argocd' }, spec: { project: 'default', source: { repoURL: 'https://github.com/harbour/cafe', path: 'k8s', targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: 'default' } } }], settle: 5}; },
    goals: [
      { t: 'Synchronised for the first time', f: function (w, h) { return (h.ran(/argocd app sync web/) && !!h.obj('Deployment', 'web')); } },
      { t: 'Changed by hand', f: function (w, h) { return (h.ran(/scale.*web/)); } },
      { t: 'It heals itself', f: function (w, h) { return (h.app('web').healed >= 1 && h.obj('Deployment', 'web').spec.replicas === 2); } },
      { t: 'The deleted Service is back', f: function (w, h) { return (h.ran(/delete (svc|service)/) && !!h.obj('Service', 'web')); } }
    ],
    solution: { run: `argocd app diff web
argocd app sync web
sleep 10
kubectl scale deployment web --replicas=6
sleep 5
argocd app list
argocd app set web --sync-policy automated --self-heal --auto-prune
sleep 8
kubectl delete service web
sleep 8
kubectl get deployments,services` }
  });

  OPSUI.lab('promote-a-release', {
    text: `<p>Argo CD watches three folders: <code>overlays/test</code>, <code>overlays/staging</code> and <code>overlays/prod</code>. Test already runs with 2.0.0. The branch <code>main</code> is protected: changes only by pull request.</p>
<ol><li>Bring 2.0.0 to <b>staging</b>: branch, change one line, push, <code>gh pr create</code>, <code>gh pr merge 1 --squash</code>.</li><li>Wait until staging is healthy. <code>git switch main</code>, <code>git pull</code>.</li><li>The same for <b>prod</b>, with a second pull request.</li></ol>
<p><code>kubectl</code> is only for looking today.</p>`,
    open: ["overlays/staging/kustomization.yaml","overlays/prod/kustomization.yaml","overlays/test/kustomization.yaml"],
    boards: ["argo","hub"],
    world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['Three environments', { 'base/kustomization.yaml': 'resources:\n  - web.yaml\n', 'base/web.yaml': 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 1\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web\n    spec:\n      containers:\n        - name: web\n          image: ghcr.io/harbour/web:1.4.0\n', 'overlays/test/kustomization.yaml': 'resources:\n  - ../../base\nnamespace: test\nimages:\n  - name: ghcr.io/harbour/web\n    newTag: 2.0.0\n', 'overlays/staging/kustomization.yaml': 'resources:\n  - ../../base\nnamespace: staging\nimages:\n  - name: ghcr.io/harbour/web\n    newTag: 1.5.0\n', 'overlays/prod/kustomization.yaml': 'resources:\n  - ../../base\nnamespace: prod\nreplicas:\n  - name: web\n    count: 3\nimages:\n  - name: ghcr.io/harbour/web\n    newTag: 1.5.0\n' }]] }, hub: { protect: { main: { pr: true } } }, cluster: { nodes: 3, addons: ['argocd'], namespaces: ['test', 'staging', 'prod'] }, manifests: ['test', 'staging', 'prod'].map(function (e) { return { apiVersion: 'argoproj.io/v1alpha1', kind: 'Application', metadata: { name: 'web-' + e, namespace: 'argocd' }, spec: { project: 'default', source: { repoURL: 'https://github.com/harbour/cafe', path: 'overlays/' + e, targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: e }, syncPolicy: { automated: { prune: true, selfHeal: true } } } }; }), settle: 20}; },
    goals: [
      { t: 'Staging runs with 2.0.0', f: function (w, h) { return (h.box('web', 'staging').image.endsWith(':2.0.0') && h.ready('web', 'staging')); } },
      { t: 'Production runs with 2.0.0, three copies', f: function (w, h) { return (h.box('web', 'prod').image.endsWith(':2.0.0') && h.ready('web', 'prod') && h.obj('Deployment', 'web', 'prod').spec.replicas === 3); } },
      { t: 'Two pull requests, one after the other', f: function (w, h) { return (w.hub.prs.filter(p => p.state === 'MERGED' || p.merged).length >= 2); } },
      { t: 'No changes with kubectl', f: function (w, h) { return (!h.ran(/kubectl (apply|set|edit|patch|scale|delete)/)); }, keep: true }
    ],
    solution: { run: `git switch -c staging-2.0.0
sed -i 's/newTag: .*/newTag: 2.0.0/' overlays/staging/kustomization.yaml
git commit -am "web 2.0.0 to staging"
git push -u origin staging-2.0.0
gh pr create --title "web 2.0.0 to staging" --body "Two days in test"
gh pr merge 1 --squash
sleep 20
argocd app get web-staging
git switch main
git pull
git switch -c prod-2.0.0
sed -i 's/newTag: .*/newTag: 2.0.0/' overlays/prod/kustomization.yaml
git commit -am "web 2.0.0 to production"
git push -u origin prod-2.0.0
gh pr create --title "web 2.0.0 to production" --body "Three days in staging without errors"
gh pr merge 2 --squash
sleep 25
argocd app list` }
  });
})();
