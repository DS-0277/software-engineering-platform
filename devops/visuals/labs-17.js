/* Consoles inside the lessons of chapter 17 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('write-a-control-loop', {
    text: `<p>The word <code>CoffeeBar</code> exists, and there are two bars. The script <code>loop.sh</code> is to provide a Deployment for each of them. <code>controller run loop.sh</code> runs it <b>every five seconds</b>.</p>
<ol><li>Switch it on, and watch: <code>controller logs</code>, <code>kubectl get deployments</code>.</li><li>Fool it: <code>kubectl delete deployment bar-pier</code>. What happens?</li><li>The guests want more: <code>kubectl patch cb pier --type=merge -p '{"spec":{"cups":4}}'</code>. Nothing happens, because the loop only checks <b>whether</b> the Deployment exists. Add the missing part: if the number is different, <code>kubectl scale</code>. Then run it again.</li></ol>`,
    files: {
      'loop.sh': `for bar in $(kubectl get coffeebars -o jsonpath='{.items[*].metadata.name}'); do
  want=$(kubectl get coffeebar $bar -o jsonpath='{.spec.cups}')
  if ! kubectl get deployment bar-$bar >/dev/null 2>&1; then
    kubectl create deployment bar-$bar --image=ghcr.io/harbour/web:2.0.0 --replicas=$want
  fi
  is=$(kubectl get deployment bar-$bar -o jsonpath='{.spec.replicas}')
  # Is the number right? Something is missing here.
done
`,
      'bars.yaml': `apiVersion: harbour.example/v1
kind: CoffeeBar
metadata: {name: pier}
spec: {cups: 2}
---
apiVersion: harbour.example/v1
kind: CoffeeBar
metadata: {name: lighthouse}
spec: {cups: 1}
`,
      'coffeebar-crd.yaml': `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata: {name: coffeebars.harbour.example}
spec:
  group: harbour.example
  scope: Namespaced
  names: {plural: coffeebars, singular: coffeebar, kind: CoffeeBar, shortNames: [cb]}
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: [cups]
              properties:
                cups: {type: integer, minimum: 1, maximum: 5}
      additionalPrinterColumns:
        - {name: Cups, type: integer, jsonPath: .spec.cups}
`
    },
    open: ["loop.sh"],
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: ['coffeebar-crd.yaml', 'bars.yaml'], settle: 5}; },
    goals: [
      { t: 'The controller is running', f: function (w, h) { return (!!w.ctl && w.ctl.runs > 1); } },
      { t: 'Deleted, and it came back', f: function (w, h) { return (h.ran(/delete deploy\S* bar-/) && !!h.obj('Deployment', 'bar-pier') && !!w.ctl); } },
      { t: 'The pier has four cups, and four pods', f: function (w, h) { return (h.obj('CoffeeBar', 'pier').spec.cups === 4 && h.obj('Deployment', 'bar-pier').spec.replicas === 4 && !h.ran(/^kubectl scale/)); } }
    ],
    hint: '<code>if [ "$is" != "$want" ]; then kubectl scale deployment bar-$bar --replicas=$want; fi</code>',
    solution: { files: {
      'loop.sh': `for bar in $(kubectl get coffeebars -o jsonpath='{.items[*].metadata.name}'); do
  want=$(kubectl get coffeebar $bar -o jsonpath='{.spec.cups}')
  if ! kubectl get deployment bar-$bar >/dev/null 2>&1; then
    kubectl create deployment bar-$bar --image=ghcr.io/harbour/web:2.0.0 --replicas=$want
  fi
  is=$(kubectl get deployment bar-$bar -o jsonpath='{.spec.replicas}')
  if [ "$is" != "$want" ]; then
    kubectl scale deployment bar-$bar --replicas=$want
  fi
done
`
    }, run: `controller run loop.sh
kubectl get deployments
kubectl delete deployment bar-pier
sleep 12
kubectl patch cb pier --type=merge -p '{"spec":{"cups":4}}'
sleep 12
controller logs
kubectl get deployments` }
  });

  OPSUI.lab('on-call-night', {
    text: `<p>Somebody was "just quickly" working on the servers this evening. Bring back everything: all nodes ready, and the website with all its copies.</p>`,
    boards: ["cluster"],
    world: function () { return {cwd: 'cafe', timer: 6, cluster: { nodes: 4, sick: { 'raft-1': { kubelet: 'stopped' }, 'raft-3': { kubelet: 'badconfig' } } }, manifests: [CAFE.k('web', 'ghcr.io/harbour/web:2.0.0', { replicas: 6 })], settle: 70}; },
    goals: [
      { t: 'All four computers are ready', f: function (w, h) { return (w.k8s.all('Node').every(n => n.status.ready)); } },
      { t: 'The kubelets are really running', f: function (w, h) { return (w.k8s.nodesx['raft-1'].kubelet === 'active' && w.k8s.nodesx['raft-3'].kubelet === 'active'); } },
      { t: 'The website has all six copies', f: function (w, h) { return (h.obj('Deployment', 'web').spec.replicas === 6 && h.ready('web') && w.k8s.all('Node').every(n => n.status.ready)); } }
    ],
    solution: { run: `kubectl get nodes
ssh raft-1 systemctl status kubelet
ssh raft-1 systemctl start kubelet
ssh raft-3 "journalctl -u kubelet -n 4"
ssh raft-3 "sed -i 's/^cgroupDrive:/cgroupDriver:/' /var/lib/kubelet/config.yaml && systemctl restart kubelet"
sleep 20
kubectl get nodes
kubectl get pods` }
  });
})();
