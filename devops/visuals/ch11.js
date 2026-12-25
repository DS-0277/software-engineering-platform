/* Chapter 11: Kubernetes foundations. */
(function () {
  'use strict';
  KTINFO.sheet('need-it-info', { title: 'Do you need Kubernetes?', sub: 'Follow the first line that fits your situation.', c: 'teal', blocks: [
    { title: 'Your situation', path: [
      ['One server is enough, a short break is all right', 'Compose', 'Improve backup and restart. Done.'],
      ['Containers yes, servers no', 'Platform service', 'Cloud Run, Container Apps, ECS with Fargate.'],
      ['Many services, several teams, no breaks', 'Managed Kubernetes', 'EKS, AKS, GKE. The provider runs the tower.'],
      ['Own data centre, special rules', 'Kubernetes of your own', 'Only with people who do nothing else.']
    ] },
    { cols: [
      { title: 'What you get', c: 'moss', list: [['Repairs itself', 'Broken servers are replaced by others.'], ['Grows and shrinks', 'Copies and servers follow the traffic.'], ['One language', 'The same description for every program.'], ['A large toolbox', 'Thousands of tools speak it.']] },
      { title: 'What you pay', c: 'persimmon', list: [['Learning', 'Months until a team is really at home in it.'], ['Upgrades', 'Three versions a year, each supported about 14 months.'], ['Extras', 'Network, certificates, monitoring, storage.'], ['Time', 'Often a day a week, even for a small cluster.']] }
    ] },
    { title: 'Weak reasons', cards: [{ title: '"Everybody has it"', text: 'Most small websites run very well without it.' }, { title: '"It scales"', text: 'So does a larger server, up to a surprising size.' }, { title: '"It avoids lock-in"', text: 'Containers do the greatest part of that already.' }] },
    { note: 'Containers first. The step from there to a cluster stays open, at any time.' }
  ] });

  var raft = function (x, tag) { return ['t_raft', { x: x, z: 0.9, s: 0.95, tint: 'lake', tag: tag, info: ['A node', 'A server that carries pods.'] }]; };
  var pod = function (x, z, vis, tint, tag) { return ['t_hut', { x: x, y: 0.2, z: z, s: 1.2, tint: tint || 'persimmon', vis: vis, tag: tag || '', info: ['A pod', 'One copy of the website.'] }]; };
  KT3D.lab('harbour-plan-3d', {
    set: 'bay', view: { pitch: 0.48 },
    actors: {
      plan: ['board', { x: -4.3, z: -0.8, s: 0.8, tag: 'plan: 3 copies', info: ['The desired state', 'What you have written down.'] }],
      mst: ['keeper', { x: -2.9, z: 0.9, ry: 0.5, s: 1.1, tag: 'the controller', info: ['The controller', 'Counts, compares, corrects. Then it starts again.'] }],
      r1: raft(-0.6, 'raft-1'), r2: raft(2, 'raft-2'), r3: raft(4.6, 'raft-3'),
      a: pod(-0.6, 0.8, 1), b: pod(2, 0.8, 1), c: pod(4.6, 0.8, 1),
      d: pod(1.3, 1.4, 0, 'teal'), e: pod(-1.2, 1.4, 0, 'teal'), x: pod(2.7, 0.4, 0, 'mustard', 'by hand')
    },
    scenes: [
      { tab: 'One disappears', start: ['Everything as planned', 'Three wanted, three there. The controller has nothing to do, and keeps looking.'], steps: [
        { t: 'A pod is gone', p: 'Deleted, crashed, or its server failed. The reason does not matter.', do: { b: { vis: 0 }, mst: { idle: 'shake' } } },
        { t: 'Compare', p: 'Wanted: 3. There: 2. A difference of one.', do: { mst: { idle: '', tag: '3 wanted, 2 there', tone: 'red' }, plan: { idle: 'glow' } } },
        { t: 'Act', p: 'It creates one pod, and looks again. Now it fits.', do: { d: { vis: 1, hop: 0.6 }, mst: { tag: '3 wanted, 3 there', tone: 'green' }, plan: { idle: '' } } }
      ] },
      { tab: 'One too many', start: ['Somebody helps', 'A colleague adds a fourth pod with the same label.'], steps: [
        { t: 'Added by hand', p: 'Well meant, but not in the plan.', do: { x: { vis: 1, hop: 0.6 } } },
        { t: 'Compare, act', p: 'Wanted: 3. There: 4. So one has to go.', do: { mst: { tag: '3 wanted, 4 there', tone: 'red', idle: 'nod' }, x: { idle: 'shake' } } },
        { t: 'Back to the plan', p: 'Whoever wants four has to change the plan.', do: { x: { vis: 0 }, mst: { tag: '3 wanted, 3 there', tone: 'green', idle: '' } }, pop: ['amber', 'Changes by hand do not last', 'Not the pods are the truth, but the plan.', 2, 'Change the plan'] }
      ] },
      { tab: 'Change the plan', start: ['Lunchtime is coming', 'You change one number.'], steps: [
        { t: 'replicas: 5', p: 'That is all you do.', do: { plan: { tag: 'plan: 5 copies', hop: 0.3, idle: 'glow' } } },
        { t: 'The controller sees it', p: 'Wanted: 5. There: 3.', do: { mst: { tag: '5 wanted, 3 there', idle: 'nod' } } },
        { t: 'And does the rest', p: 'Two more, on servers with room. In the evening, the same way back.', do: { d: { vis: 1, hop: 0.6 }, e: { vis: 1, hop: 0.6 }, mst: { tag: '5 wanted, 5 there', tone: 'green', idle: '' }, plan: { idle: '' } } }
      ] }
    ]
  });

  KT3D.lab('control-tower-3d', {
    set: 'watchroom', view: { pitch: 0.44 },
    actors: {
      you: ['laptop', { x: -5, z: 1.7, s: 0.8, ry: 0.5, tag: 'kubectl', info: ['You', 'kubectl only talks to the API server.'] }],
      api: ['gate', { x: -2.6, z: 0.2, s: 0.9, tag: 'API server', info: ['API server', 'The only door. It checks identity, permission and correctness.'] }],
      etcd: ['safe', { x: -2.7, z: -1.9, s: 0.9, tag: 'etcd', info: ['etcd', 'The memory of the cluster: all objects, and nothing else.'] }],
      sch: ['ann', { x: -0.4, z: -1.5, s: 1, tag: 'scheduler', info: ['Scheduler', 'Finds a node for every new pod.'] }],
      cm: ['ben', { x: 1.2, z: -1.5, s: 1, tag: 'controllers', info: ['Controller manager', 'Dozens of loops that compare and correct.'] }],
      r1: ['t_raft', { x: 1.2, z: 1.2, s: 0.9, tint: 'lake', tag: 'raft-1', info: ['A worker node', 'Your containers run here.'] }],
      r2: ['t_raft', { x: 4.2, z: 1.2, s: 0.9, tint: 'lake', tag: 'raft-2' }],
      k1: ['bot', { x: 0.4, y: 0.15, z: 0.9, s: 0.5, tag: 'kubelet', info: ['kubelet', 'Asks the tower what should run here, starts it, and reports back.'] }],
      k2: ['bot', { x: 3.4, y: 0.15, z: 0.9, s: 0.5 }],
      p1: ['t_hut', { x: 1.6, y: 0.15, z: 1.2, s: 1.1, tint: 'persimmon', tag: 'pod' }], p2: ['t_hut', { x: 4.6, y: 0.15, z: 1.2, s: 1.1, tint: 'persimmon', tag: 'pod' }],
      p3: ['t_hut', { x: -1, y: 0.05, z: 1.7, s: 1.1, tint: 'mustard', vis: 0, tag: 'new pod' }]
    },
    scenes: [
      { tab: 'All parts', start: ['Tower on the left, rafts on the right', 'The left half decides, the right half works.'], steps: [
        { t: 'One door', p: 'Everybody talks to the API server: you, the scheduler, the controllers, the kubelets.', do: { api: { idle: 'glow' }, you: { idle: 'nod' } } },
        { t: 'One memory', p: 'Only the API server may write into etcd.', do: { you: { idle: '' }, api: { idle: '' }, etcd: { idle: 'glow' } } },
        { t: 'Two who think', p: 'The controllers notice that a pod is missing. The scheduler finds a place for it.', do: { etcd: { idle: '' }, cm: { idle: 'nod' }, sch: { idle: 'nod' }, p3: { vis: 1, hop: 0.4 } } },
        { t: 'One on every raft', p: 'The kubelet sees that a pod has been assigned to it, and starts the containers.', do: { cm: { idle: '' }, sch: { idle: '' }, k1: { idle: 'nod' }, p3: { x: 1.1, y: 0.15, z: 1.7, hop: 1, tag: 'pod' } } }
      ] },
      { tab: 'No scheduler', start: ['The scheduler is down', 'What stops, what goes on?'], steps: [
        { t: 'A new pod', p: 'The controllers have created it, but nobody gives it a place.', do: { sch: { vis: 0 }, p3: { vis: 1, idle: 'shake', tag: 'Pending', tone: 'red' } } },
        { t: 'Everything else runs', p: 'The old pods do not need the scheduler any more. The guests notice nothing.', do: { p1: { idle: 'glow' }, p2: { idle: 'glow' } } }
      ] },
      { tab: 'No API server', start: ['The door is locked', 'The whole control plane cannot be reached.'], steps: [
        { t: 'You are standing outside', p: 'kubectl gets no answer. Nothing can be changed.', do: { api: { idle: 'shake', tone: 'red', tag: 'API server: down' }, you: { idle: 'shake' } } },
        { t: 'The rafts go on', p: 'The kubelets keep their pods running, and even restart a crashed container.', do: { k1: { idle: 'nod' }, k2: { idle: 'nod' }, p1: { idle: 'glow' }, p2: { idle: 'glow' } } },
        { t: 'But nothing is replaced', p: 'If a raft sinks now, nobody moves its pods.', do: { r2: { idle: 'shake', tone: 'red' }, p2: { vis: 0 }, k2: { vis: 0 } }, pop: ['red', 'Flow broken: nobody decides', 'That is why real clusters have three control plane nodes.', 0, 'All parts'] }
      ] }
    ]
  });

  KT3D.lab('pods-raft-3d', {
    set: 'bay', view: { pitch: 0.46 },
    actors: {
      r: ['t_raft', { x: -1.2, z: 0.6, s: 1.7, tint: 'lake', tag: 'one pod: 10.244.1.7', info: ['The pod', 'One address, shared volumes, one fate.'] }],
      app: ['t_container', { x: -1.8, y: 0.2, z: 0.4, s: 1, tint: 'persimmon', tag: 'api', info: ['The main container', 'The program itself.'] }],
      side: ['t_container', { x: 0.1, y: 0.2, z: 0.4, s: 0.7, tint: 'teal', vis: 0, tag: 'sidecar', info: ['The sidecar', 'Helps the main program, for example with logs or encryption.'] }],
      vol: ['t_barrel', { x: -0.7, y: 0.2, z: 1.3, s: 0.6, tint: 'mustard', vis: 0, tag: 'volume' }],
      init: ['ben', { x: -4.4, z: 1.8, vis: 0, tag: 'init container', info: ['The init container', 'Works before the others, to the end, and then leaves.'] }],
      db: ['t_raft', { x: 3.6, z: -0.6, s: 1, tint: 'plum', vis: 0, tag: 'another pod: db' }], dbc: ['t_barrel', { x: 3.6, y: 0.2, z: -0.6, s: 1, tint: 'plum', vis: 0 }],
      dbi: ['t_barrel', { x: 0.1, y: 0.2, z: 0.4, s: 0.9, tint: 'plum', vis: 0, tag: 'database' }],
      r2: ['t_raft', { x: 3.6, z: 1.4, s: 1.3, tint: 'lake', vis: 0, tag: 'copy 2' }], app2: ['t_container', { x: 3.1, y: 0.2, z: 1.2, s: 0.8, tint: 'persimmon', vis: 0 }], db2: ['t_barrel', { x: 4.5, y: 0.2, z: 1.2, s: 0.8, tint: 'plum', vis: 0, tag: 'which one is right?' }]
    },
    scenes: [
      { tab: 'The normal case', start: ['One pod, one container', 'That is how most pods look.'], steps: [
        { t: 'An address for the pod', p: 'Not the container has an address, but the pod.', do: { r: { idle: 'glow' } } },
        { t: 'The neighbour is another pod', p: 'The database stands on a raft of its own. The two reach each other over the network.', do: { r: { idle: '' }, db: { vis: 1 }, dbc: { vis: 1 } } }
      ] },
      { tab: 'First, then beside', start: ['Two kinds of helpers', 'One comes before, one stays with it.'], set: { app: { vis: 0 } }, steps: [
        { t: 'Init: before', p: 'It waits for the database or fetches a file. The others wait for it.', do: { init: { vis: 1, x: -1.4, y: 0.2, z: 0.6, idle: 'nod', hop: 0.4 } } },
        { t: 'It leaves, the program starts', p: 'Only when it has ended without an error.', do: { init: { vis: 0 }, app: { vis: 1, hop: 0.5 } } },
        { t: 'Sidecar: beside', p: 'It shares the network and a volume with the program, and reads its log for example.', do: { side: { vis: 1, hop: 0.5 }, vol: { vis: 1, idle: 'glow' } } }
      ] },
      { tab: 'A bad idea', start: ['API and database in one pod', 'It looks practical: localhost works at once.'], set: { dbi: { vis: 1 } }, steps: [
        { t: 'It works', p: 'As long as there is one copy.', do: { app: { idle: 'nod' } } },
        { t: 'At noon, you need two', p: 'The copy brings its own database. Half of the orders land here, half there.', do: { app: { idle: '' }, r2: { vis: 1 }, app2: { vis: 1 }, db2: { vis: 1, idle: 'shake', tone: 'red' }, dbi: { idle: 'shake' } }, pop: ['red', 'Flow broken: two truths', 'If it can work on another machine, it belongs in another pod.', 0, 'The normal case'] }
      ] }
    ]
  });

  var PODS = [['web-1', 'web', 'front', 'production'], ['web-2', 'web', 'front', 'production'], ['web-test', 'web', 'front', 'staging'], ['api-1', 'api', 'back', 'production'], ['api-2', 'api', 'back', 'production'], ['api-test', 'api', 'back', 'staging'], ['worker-1', 'worker', 'back', 'production'], ['debug', '', '', '']];
  HARBOUR.dials('selector-matcher', {
    intro: 'Eight pods with their labels. Which ones does your selector find?',
    controls: [
      { id: 'app', label: 'app', options: ['(any)', '= web', '= api', '= Web', 'in (api, worker)', '!= web'], value: '= web' },
      { id: 'tier', label: 'tier', options: ['(any)', '= front', '= back', 'must exist'], value: '(any)' },
      { id: 'env', label: 'env', options: ['(any)', '= production', '= staging', '!= staging'], value: '(any)' }
    ],
    run: function (v) {
      function ok(x, r) { return r === '(any)' || (r === 'must exist' ? !!x : r[0] === '=' ? x === r.slice(2) : r[0] === '!' ? x !== r.slice(3) : r.slice(4, -1).split(', ').indexOf(x) >= 0); }
      var hit = PODS.filter(function (p) { return ok(p[1], v.app) && ok(p[2], v.tier) && ok(p[3], v.env); }), parts = ['app', 'tier', 'env'].map(function (k) { var r = v[k]; return r === '(any)' ? '' : r === 'must exist' ? k : r[0] === '=' ? k + '=' + r.slice(2) : r[0] === '!' ? k + '!=' + r.slice(3) : k + ' ' + r; }).filter(Boolean);
      return { text: 'kubectl get pods' + (parts.length ? ' -l \'' + parts.join(',') + '\'' : ''), bad: !hit.length, n: hit.length, names: hit.map(function (p) { return p[0]; }).join(),
        cards: PODS.map(function (p) { var y = hit.indexOf(p) >= 0; return [p[0], p[1] ? 'app: ' + p[1] + '<br>tier: ' + p[2] + '<br>env: ' + p[3] : 'no labels', y ? 'good' : '']; }),
        note: !hit.length ? 'Nobody fits, and nobody complains. Upper and lower case count.' : hit.some(function (p) { return p[0] === 'debug'; }) && parts.length ? '"Not equal" also finds pods that do not have this label at all.' : hit.length + ' of 8 pods fit. All conditions must be true at the same time.' };
    },
    goals: [['Find exactly the two pods of the API in production', function (v, r) { return r.names === 'api-1,api-2'; }], ['Find nobody because of a single letter', function (v, r) { return v.app === '= Web'; }], ['Catch the pod without labels by accident', function (v, r) { return /debug/.test(r.names) && (v.app[0] === '!' || v.env[0] === '!'); }]]
  });

  KT3D.lab('follow-order-3d', {
    set: 'watchroom', view: { pitch: 0.42 },
    actors: {
      you: ['cleo', { x: -5, z: 1.4, ry: 0.6, tag: 'you' }],
      api: ['gate', { x: -3, z: 0.4, s: 0.85, tag: 'API server' }],
      etcd: ['safe', { x: -3.2, z: -1.8, s: 0.8, tag: 'etcd' }],
      brd: ['board', { x: -0.9, z: -1.4, s: 0.8, tag: 'the notice board', info: ['The objects', 'All parts read them through the API server, and write their results there.'] }],
      dc: ['ben', { x: 0.8, z: -1.4, tag: 'Deployment controller' }],
      sch: ['ann', { x: 2.6, z: -1.4, tag: 'scheduler' }],
      r1: ['t_raft', { x: 1, z: 1.4, s: 0.9, tint: 'lake', tag: 'raft-1' }], r2: ['t_raft', { x: 4, z: 1.4, s: 0.9, tint: 'lake', tag: 'raft-2' }],
      k: ['bot', { x: 3.2, y: 0.15, z: 1.1, s: 0.5, tag: 'kubelet' }],
      msg: ['envelope', { x: -5, y: 1.4, z: 1.4, s: 0.9, vis: 0, tag: 'web.yaml' }],
      pod: ['t_hut', { x: -0.9, y: 0.05, z: 0.1, s: 1.1, tint: 'mustard', vis: 0, tag: 'pod: no node yet' }]
    },
    scenes: [
      { tab: 'It works', start: ['kubectl apply -f web.yaml', 'You press Enter. Follow the order.'], steps: [
        { t: 'To the door', p: 'The API server asks: who are you, may you, is it correct?', do: { msg: { vis: 1, x: -3, y: 1.2, z: 0.5, hop: 0.6 }, api: { idle: 'glow' } } },
        { t: 'Into the memory', p: 'Stored in etcd. Now you read "created", although nothing is running yet.', do: { api: { idle: '' }, msg: { x: -3.2, y: 1.2, z: -1.5, hop: 0.5 }, etcd: { idle: 'glow' }, you: { tag: 'created' } } },
        { t: 'The controllers see it', p: 'A Deployment without pods: a ReplicaSet and then a pod are written on the board.', do: { etcd: { idle: '' }, msg: { x: -0.9, y: 1.5, z: -1.1, hop: 0.5 }, dc: { idle: 'nod' }, pod: { vis: 1, hop: 0.4 } } },
        { t: 'The scheduler finds a place', p: 'It writes "raft-2" on the pod. Nothing more.', do: { dc: { idle: '' }, sch: { idle: 'nod' }, pod: { tag: 'pod: raft-2', tone: 'teal' } } },
        { t: 'The kubelet gets to work', p: 'It sees its own name, has the image fetched and starts the container.', do: { sch: { idle: '' }, k: { idle: 'nod' }, pod: { x: 4.3, y: 0.15, z: 1.4, hop: 1.2, tag: 'ContainerCreating' } } },
        { t: 'Done', p: 'The kubelet reports: Running. About three seconds have passed.', do: { k: { idle: '' }, pod: { tag: 'Running', tone: 'green', tint: 'persimmon' }, you: { idle: 'nod', tag: 'it is running' } } }
      ] },
      { tab: 'Refused at the door', start: ['A typing error in the file', 'spec.replica instead of spec.replicas'], steps: [
        { t: 'Checked and refused', p: 'You get an error at once. Nothing was stored.', do: { msg: { vis: 1, x: -3, y: 1.2, z: 0.5, hop: 0.6 }, api: { idle: 'shake', tone: 'red', tag: 'unknown field' } }, pop: ['red', 'Refused by the API server', 'The best of all errors: early, clear, and without consequences.', 0, 'The right way'] }
      ] },
      { tab: 'No room', set: { pod: { vis: 1 } }, start: ['The pod wants 500 GB of memory', 'Accepted, stored, created.'], steps: [
        { t: 'The scheduler searches', p: 'No raft is that large.', do: { sch: { idle: 'shake' }, pod: { tag: 'Pending', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: Pending', 'kubectl describe pod shows the reason in the events: Insufficient memory.', 0, 'The right way'] }
      ] },
      { tab: 'No such image', set: { pod: { vis: 1, x: 4.3, y: 0.15, z: 1.4, tag: 'pod: raft-2' } }, start: ['A wrong tag', 'It has a place, and the kubelet knows about it.'], steps: [
        { t: 'The kubelet asks the registry', p: 'There is no version 2.0.9.', do: { k: { idle: 'shake' }, pod: { tag: 'ImagePullBackOff', tone: 'red' } }, pop: ['red', 'Flow broken: ImagePullBackOff', 'Tag, name or permission. The kubelet tries again and again, with longer breaks.', 0, 'The right way'] }
      ] }
    ]
  });
})();
