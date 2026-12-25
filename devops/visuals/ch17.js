/* Chapter 17: running and repairing a cluster. */
(function () {
  'use strict';
  KTINFO.sheet('cluster-options-info', { title: 'Where does the cluster come from?', sub: 'The same Kubernetes, three ways of living with it.', c: 'teal', blocks: [
    { cols: [
      { title: 'On the laptop', c: 'mustard', list: [['kind', 'Every node is a container. Ready in a minute.'], ['minikube, k3d', 'Similar, with other habits.'], ['Good for', 'Learning, testing, pipelines.'], ['Not for', 'Real guests.']] },
      { title: 'Managed', c: 'teal', list: [['EKS, AKS, GKE', 'The provider runs the control plane.'], ['You', 'Versions, add-ons, rights, content.'], ['Good for', 'Almost every company.'], ['Costs', 'About 70 dollars a month plus nodes.']] },
      { title: 'Self-built', c: 'plum', list: [['kubeadm', 'The official tool for your own servers.'], ['k3s', 'One small file, also for small devices.'], ['Good for', 'Own data centre, ships, strict rules.'], ['Costs', 'Mostly working time.']] }
    ] },
    { title: 'Who does what?', head: ['Work', 'Laptop', 'Managed', 'Self-built'], table: [
      ['API server and etcd', 'kind', 'Provider', 'You'], ['Backing up etcd', 'Nobody', 'Provider', 'You'], ['Certificates', 'Nobody', 'Provider', 'You'], ['New version', 'Make a new one', 'You choose the date', 'You, node by node'], ['Nodes', 'kind', 'You or provider', 'You'], ['What runs inside', 'You', 'You', 'You']
    ] },
    { note: 'Rule of thumb: practise with kind, run on a managed one, and build one yourself once, to understand it.' }
  ] });

  KTINFO.sheet('decision-tree-info', { title: 'The café does not answer', sub: 'Seven questions from the outside to the inside. Stop at the first "no".', c: 'persimmon', blocks: [
    { title: 'Walk down, one question at a time', path: [
      ['Does kubectl answer?', 'no: control plane', 'kubectl get nodes. If not: ssh to the control node, crictl ps -a.'],
      ['Are all nodes Ready?', 'no: node', 'kubectl describe node. Then on the node: journalctl -u kubelet, df -h.'],
      ['Are there pods?', 'no: refused', 'kubectl describe rs. Quota, Pod Security or a policy.'],
      ['Are they Running?', 'no: read the status', 'kubectl describe pod, the events. After a crash: logs --previous.'],
      ['Are they Ready (1/1)?', 'no: probe', 'kubectl describe pod shows the failed probe. Often a dependency is missing.'],
      ['Does the service know them?', 'no: selector', 'kubectl get endpointslices. Empty means: the labels do not match.'],
      ['Does it answer from inside?', 'no: port or policy', 'kubectl debug with wget. Refused: wrong port. No answer: network policy.']
    ] },
    { note: 'Seven times yes? Then the cluster is healthy. Look outside: gateway, DNS name, certificate.' },
    { title: 'And always ask', cards: [{ title: 'What was changed last?', text: 'kubectl rollout history and the Git log. Half of all cases end here.' }, { title: 'Since when?', text: 'Compare the time with releases and with the metrics.' }, { title: 'Everybody or only some?', text: 'Only some: one pod, one node or one zone.' }] }
  ] });

  HARBOUR.pick('name-that-failure', { items: [
    { title: 'Output 1', lang: 'text', code: 'api-6f9c-2xkqp  0/1  Pending\n\nFailedScheduling\n  0/4 nodes are available:\n  1 had untolerated taint,\n  3 didn\'t match node affinity', q: 'What is it?', options: [['A nodeSelector asks for a label that no node has', 'Three nodes would be allowed, but their labels do not fit.', true], ['Too little memory', 'Then it would say "Insufficient memory".'], ['The image is missing', 'The pod has not even reached a node yet.']] },
    { title: 'Output 2', lang: 'text', code: 'api-7d4b-9sjwz  0/1  ImagePullBackOff\n\nFailed to pull image\n  "ghcr.io/harbour/api:1.5.0":\n  401 Unauthorized', q: 'What is it?', options: [['A typo in the version', 'Then it would say "not found".'], ['The login for the registry is missing', 'An imagePullSecret, or the rights of the node.', true], ['No internet', 'Somebody answered: with 401.']] },
    { title: 'Output 3', lang: 'text', code: 'api-5c8d-mm2xs  0/1  CrashLoopBackOff\n\nLast State:  Terminated\n  Reason:    Error\n  Exit Code: 137\nLiveness probe failed: timeout', q: 'What is it?', options: [['Too little memory', 'Then Reason would say OOMKilled.'], ['The kubelet killed it because of the liveness probe', '137 is a kill from outside, and the event names the reason.', true], ['The program ended by itself', 'Then the code would usually be 0 or 1.']] },
    { title: 'Output 4', lang: 'text', code: 'report-x7k2p  0/1  CrashLoopBackOff\n\nLast State:  Terminated\n  Reason:    Completed\n  Exit Code: 0', q: 'What is it?', options: [['Everything is fine', 'A Deployment restarts it again and again.'], ['A task that ends is running as a Deployment', 'It belongs in a Job or a CronJob.', true], ['The disk is full', 'Then it would be evicted.']] },
    { title: 'Output 5', lang: 'text', code: '$ kubectl get deploy web\nNAME  READY  UP-TO-DATE  AVAILABLE\nweb   0/3    0           0\n\n$ kubectl get pods\nNo resources found', q: 'Where do you look?', options: [['In the logs', 'There is no pod whose logs you could read.'], ['In the events of the ReplicaSet', 'Somebody refused to create the pods.', true], ['In the image', 'Nobody has tried to fetch it yet.']] },
    { title: 'Output 6', lang: 'text', code: 'web-84fd-k2p7x  0/1  Init:0/1\n\n$ kubectl logs web-84fd-k2p7x\nContainer web is waiting to start:\n  PodInitializing', q: 'What do you type next?', options: [['kubectl logs with -c and the name of the init container', 'It is the one still working, or waiting.', true], ['kubectl delete pod', 'The next one waits for the same thing.'], ['kubectl logs --previous', 'Nothing has crashed yet.']] },
    { title: 'Output 7', lang: 'text', code: 'web-2pnm-xz5sx   1/1  Running\nweb-2pnm-bm5hb   0/1  Terminating  9m\n\n$ kubectl get nodes\nraft-2   NotReady', q: 'Why does it stay in Terminating?', options: [['The program does not react to SIGTERM', 'After 30 seconds, it would have been killed.'], ['Its node is silent, nobody confirms the end', 'The kubelet there would have to report it.', true], ['A finalizer in the namespace', 'Possible, but the dead node is far more likely.']] },
    { title: 'Output 8', lang: 'text', code: 'db-0  0/1  ContainerCreating  6m\n\nFailedAttachVolume\n  Multi-Attach error for volume\n  "pvc-31": already used by db-0\n  on node raft-1', q: 'What is it?', options: [['The disk is still attached to the old node', 'It can hang on only one computer. If the old one is dead for sure, it can be released.', true], ['The disk is full', 'Then the program would complain, not the kubelet.'], ['Two databases have the same name', 'A StatefulSet prevents exactly that.']] }
  ] });

  var raft = function (x, tag, tint) { return ['t_raft', { x: x, z: 0.8, s: 1.05, tint: tint || 'lake', tag: tag }]; }, hut = function (x, z, tint) { return ['t_hut', { x: x, y: 0.2, z: z, s: 1.05, tint: tint || 'persimmon' }]; };
  KT3D.lab('refit-3d', {
    set: 'bay', view: { pitch: 0.46 },
    actors: {
      tower: ['desk', { x: -5, z: 0.2, s: 1, tag: 'control: 1.37', info: ['The control plane', 'Always goes first. Newer than the nodes is allowed, older is not.'] }],
      k: ['keeper', { x: -5, z: 1.8, ry: 0.7, s: 1, info: ['You', 'One raft at a time.'] }],
      r1: raft(-1.9, 'raft-1: 1.37'), r2: raft(1.1, 'raft-2: 1.37'), r3: raft(4.1, 'raft-3: 1.37'),
      a: hut(-2.4, 0.6), b: hut(-1.4, 1), c: hut(0.7, 0.6), d: hut(1.6, 1), e: hut(3.7, 0.6), f: hut(4.6, 1)
    },
    scenes: [
      { tab: 'One after the other', start: ['Six copies, three rafts', 'At least four copies must always be open. That is written in the PodDisruptionBudget.'], steps: [
        { t: 'First the tower', p: 'The control plane gets 1.38. The rafts still run 1.37, that is allowed.', do: { tower: { tag: 'control: 1.38', tone: 'green', idle: 'glow' } } },
        { t: 'Clear raft-1', p: 'drain: the two pods are created on the other rafts first.', do: { tower: { idle: '' }, a: { x: 1.1, z: 1.5, hop: 1 }, b: { x: 4.1, z: 1.5, hop: 1.2 }, r1: { tag: 'raft-1: closed', tone: 'red' } } },
        { t: 'Refit', p: 'New kubelet, restart. Nobody is on it.', do: { r1: { idle: 'shake', tag: 'raft-1: refit' } } },
        { t: 'Open again', p: 'uncordon. New pods may come here again.', do: { r1: { idle: '', tag: 'raft-1: 1.38', tone: 'green' } } },
        { t: 'The next one', p: 'The same for raft-2. Its three pods find room on raft-1.', do: { r2: { tag: 'raft-2: refit', tone: 'red', idle: 'shake' }, a: { x: -1.9, z: 1.5, hop: 1 }, c: { x: -2.4, z: 0.6, hop: 1 }, d: { x: -1.4, z: 0.6, hop: 1 } } },
        { t: 'And the last one', p: 'The café was open the whole time.', do: { r2: { tag: 'raft-2: 1.38', tone: 'green', idle: '' }, r3: { tag: 'raft-3: 1.38', tone: 'green' } } }
      ] },
      { tab: 'Two at the same time', start: ['It should go faster today', 'Two rafts at once, and without a PodDisruptionBudget.'], steps: [
        { t: 'Two are cleared', p: 'Four of six pods have to find a new place at the same time.', do: { r1: { tag: 'raft-1: refit', tone: 'red', idle: 'shake' }, r2: { tag: 'raft-2: refit', tone: 'red', idle: 'shake' }, a: { x: -2.6, y: 0, z: 2.5, hop: 0.6 }, b: { x: -1.2, y: 0, z: 2.5, hop: 0.6 }, c: { x: 0.4, y: 0, z: 2.5, hop: 0.6 }, d: { x: 1.8, y: 0, z: 2.5, hop: 0.6 } } },
        { t: 'raft-3 is full', p: 'Only two copies are left for all the guests.', do: { r3: { tag: 'raft-3: full', tone: 'red', idle: 'shake' }, a: { tag: 'Pending' }, c: { tag: 'Pending' } }, pop: ['red', 'Flow broken: too few copies', 'Four pods are waiting, and the two others cannot cope with the rush.', 0, 'One after the other'] }
      ] }
    ]
  });

  KT3D.lab('storm-in-the-tower-3d', {
    set: 'watchroom', view: { pitch: 0.36 },
    actors: {
      api: ['desk', { x: -3.4, z: -0.2, s: 1.1, tag: 'API server', info: ['The API server', 'Everybody talks only to it.'] }],
      book: ['ledger', { x: -3.4, y: 0.92, z: -0.1, s: 0.8, tag: 'etcd', info: ['The notebook', 'If it is full, nobody can write any more.'] }],
      sch: ['ben', { x: -1.2, z: 0.4, s: 1, tag: 'scheduler' }], ctl: ['cleo', { x: 0.3, z: 0.4, s: 1, tag: 'controllers' }],
      r1: ['t_raft', { x: 2.7, z: 0.9, s: 0.8, tint: 'lake', tag: 'raft-1' }], r2: ['t_raft', { x: 5, z: 0.9, s: 0.8, tint: 'lake', tag: 'raft-2' }],
      a: ['t_hut', { x: 2.3, y: 0.18, z: 0.8, s: 0.9, tint: 'persimmon' }], b: ['t_hut', { x: 3.1, y: 0.18, z: 1, s: 0.9, tint: 'persimmon' }], c: ['t_hut', { x: 5, y: 0.18, z: 0.9, s: 0.9, tint: 'teal' }],
      new1: ['t_hut', { x: 0.6, z: 2.2, s: 0.9, tint: 'teal', vis: 0, tag: 'waiting' }], guest: ['postie', { x: 3.9, z: 2.3, ry: 3.4, s: 0.9, tag: 'guest' }]
    },
    scenes: [
      { tab: 'The tower is dark', start: ['A normal evening', 'The tower watches, the rafts work.'], steps: [
        { t: 'The API server stops', p: 'kubectl only says: connection refused.', do: { api: { tone: 'red', idle: 'shake', tag: 'no answer' } } },
        { t: 'And the guests?', p: 'They notice nothing. The kubelets keep their pods running.', do: { api: { idle: '' }, guest: { idle: 'nod', tag: 'served', tone: 'green' }, a: { idle: 'glow' }, b: { idle: 'glow' } } },
        { t: 'But then one fails', p: 'The scheduler and the controllers hear nothing. Nobody replaces it.', do: { c: { y: -0.5, tag: 'gone', tone: 'red', hop: 0.5 }, sch: { idle: 'shake' }, ctl: { idle: 'shake' }, a: { idle: '' }, b: { idle: '' } }, pop: ['amber', 'Quiet, but without a net', 'You have time to repair the tower calmly. Just change nothing on the rafts.', 1, 'When a raft sinks'] }
      ] },
      { tab: 'A raft sinks', start: ['raft-2 becomes silent', 'The kubelet no longer reports.'], steps: [
        { t: 'After 40 seconds', p: 'The tower marks the node as NotReady. Its pods get no guests any more.', do: { r2: { tone: 'red', tag: 'NotReady', idle: 'shake' }, c: { idle: 'shake' } } },
        { t: 'Five minutes of patience', p: 'Perhaps it was only the network. Nobody wants to move everything because of a hiccup.', do: { r2: { idle: '' }, ctl: { idle: 'nod', tag: '5 min' } } },
        { t: 'A replacement', p: 'Now a new pod is created, and the scheduler finds a place.', do: { c: { vis: 0 }, new1: { vis: 1, hop: 0.4 }, sch: { idle: 'nod' }, ctl: { idle: '', tag: 'controllers' } } },
        { t: 'Working again', p: 'On raft-1, a bit crowded. Then you repair raft-2 in peace.', do: { new1: { x: 2.7, y: 0.18, z: 1.5, hop: 1, tag: 'Running', tone: 'green' }, sch: { idle: '' } } }
      ] },
      { tab: 'The notebook is full', start: ['etcd has reached its limit', 'Two gigabytes of old and new entries.'], steps: [
        { t: 'Reading works', p: 'kubectl get shows everything, as always.', do: { book: { tag: 'etcd: 2 GB', tone: 'red', idle: 'glow' }, api: { idle: 'nod' } } },
        { t: 'Writing does not', p: 'No new pod, no new version, not even a repair.', do: { api: { idle: 'shake', tone: 'red', tag: 'space exceeded' }, new1: { vis: 1, hop: 0.4, tone: 'red' } }, pop: ['red', 'Flow broken: database space exceeded', 'Everything stands still although everything looks healthy.'] },
        { t: 'Compact and defrag', p: 'Old versions out, give the space back.', do: { book: { idle: 'shake', tag: 'tidying up' } } },
        { t: 'Switch off the alarm', p: 'Only now does etcd accept anything again. Many people forget this step.', do: { book: { idle: '', tag: 'etcd: 96 MB', tone: 'green' }, api: { idle: '', tag: 'API server', tone: 'green' }, new1: { x: 5, y: 0.18, z: 1.5, hop: 1.2, tag: 'Running', tone: 'green' } } }
      ] }
    ]
  });
})();
