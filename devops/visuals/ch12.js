/* Chapter 12: Kubernetes workloads. */
(function () {
  'use strict';
  var R = function (x, tag, tint) { return ['t_raft', { x: x, z: 0.9, s: 1.05, tint: tint || 'lake', tag: tag, info: ['A node', 'A server that carries pods.'] }]; };
  var H = function (x, z, vis, tint, tag) { return ['t_hut', { x: x, y: 0.2, z: z, s: 1.2, tint: tint || 'persimmon', vis: vis, tag: tag || '', info: ['A pod', 'One copy of the website.'] }]; };
  KT3D.lab('self-healing-3d', {
    set: 'bay', view: { pitch: 0.46 },
    actors: {
      dep: ['board', { x: -5, z: -1.4, s: 0.75, tag: 'Deployment web', info: ['The Deployment', 'Knows the versions and the way from one to the next.'] }],
      rs1: ['ledger', { x: -3.4, z: 0.3, s: 0.9, tint: 'persimmon', tag: 'ReplicaSet 1.5.0: 3', info: ['A ReplicaSet', 'Counts the pods of exactly one version.'] }],
      rs2: ['ledger', { x: -3.4, z: 1.8, s: 0.9, tint: 'teal', vis: 0, tag: 'ReplicaSet 2.0.0: 0' }],
      r1: R(-0.8, 'raft-1'), r2: R(1.9, 'raft-2'), r3: R(4.6, 'raft-3'),
      a: H(-1.2, 0.7, 1), b: H(1.5, 0.7, 1), c: H(4.2, 0.7, 1),
      a2: H(-0.3, 1.2, 0), c2: H(5.1, 1.2, 0),
      n1: H(-0.3, 1.2, 0, 'teal'), n2: H(2.4, 1.2, 0, 'teal'), n3: H(5.1, 1.2, 0, 'teal')
    },
    scenes: [
      { tab: 'A pod falls', start: ['Three wanted, three there', 'One cabin on every raft.'], steps: [
        { t: 'Gone', p: 'Somebody deletes a pod. Not even a name is left.', do: { c: { vis: 0 }, rs1: { idle: 'shake', tag: 'ReplicaSet 1.5.0: 2 of 3', tone: 'red' } } },
        { t: 'The ReplicaSet reacts', p: 'Not the Deployment. It just counts, and orders one more.', do: { rs1: { idle: 'nod' } } },
        { t: 'A new one, not the old one', p: 'With a new name and a new address. After two or three seconds it is running.', do: { c2: { vis: 1, hop: 0.6 }, rs1: { idle: '', tag: 'ReplicaSet 1.5.0: 3', tone: 'green' } } }
      ] },
      { tab: 'A raft sinks', start: ['A server loses its power', 'raft-2 says nothing any more.'], steps: [
        { t: '40 seconds of silence', p: 'Perhaps it was only the network? Then the node counts as NotReady.', do: { r2: { idle: 'shake', tone: 'red', tag: 'raft-2: NotReady' }, b: { idle: 'shake' } } },
        { t: 'Five more minutes', p: 'Kubernetes waits before it moves pods. The other two copies serve the guests.', do: { a: { idle: 'glow' }, c: { idle: 'glow' } } },
        { t: 'Replaced elsewhere', p: 'Now the third one is created on a raft that is still afloat.', do: { b: { vis: 0 }, a: { idle: '' }, c: { idle: '' }, a2: { vis: 1, hop: 0.6 } }, pop: ['amber', 'About six minutes', 'With only one copy, that would have been six minutes without a website.', 0, 'Back to the start'] }
      ] },
      { tab: 'A new version', start: ['web:2.0.0', 'The template changes, so a second ReplicaSet appears.'], steps: [
        { t: 'A new book', p: 'The Deployment opens a second ReplicaSet, for the new version.', do: { dep: { idle: 'glow' }, rs2: { vis: 1, hop: 0.4 } } },
        { t: 'One grows, one shrinks', p: 'First a new pod, then an old one goes.', do: { dep: { idle: '' }, n1: { vis: 1, hop: 0.6 }, a: { vis: 0 }, rs1: { tag: 'ReplicaSet 1.5.0: 2' }, rs2: { tag: 'ReplicaSet 2.0.0: 1' } } },
        { t: 'Finished', p: 'The new one has three. The old one stays with zero, as a way back.', do: { n2: { vis: 1, hop: 0.6 }, n3: { vis: 1, hop: 0.6 }, b: { vis: 0 }, c: { vis: 0 }, rs1: { tag: 'ReplicaSet 1.5.0: 0' }, rs2: { tag: 'ReplicaSet 2.0.0: 3', tone: 'green' } } }
      ] }
    ]
  });

  HARBOUR.dials('rollout-tuner', {
    intro: 'Ten copies are running. At noon, six of them are needed. Each new pod takes 20 seconds until it is ready.',
    controls: [
      { id: 'sur', label: 'maxSurge', min: 0, max: 10, step: 1, value: 3 },
      { id: 'una', label: 'maxUnavailable', min: 0, max: 10, step: 1, value: 2 },
      { id: 'min', label: 'minReadySeconds', min: 0, max: 60, step: 10, value: 0 },
      { id: 'bad', label: 'The new version', options: ['works', 'crashes after 15 seconds'], value: 'works' }
    ],
    run: function (v) {
      var sur = +v.sur, una = +v.una, bad = v.bad !== 'works';
      if (!sur && !una) return { bad: true, text: 'The Deployment is invalid: maxUnavailable may not be 0 when maxSurge is 0', note: 'No pod may be added and none may be missing. Then nothing can ever move, and Kubernetes refuses it.', lines: [], stuck: 0, low: 10, secs: 0 };
      var old = 10, nw = 0, low = 10, top = 10, t = 0, rounds = 0, rows = [], caught = bad && +v.min >= 20;
      while (nw < 10 && rounds < 40) {
        rounds++; var add, gone = Math.min(old, Math.max(0, old + nw - (10 - una))); old -= gone; add = Math.min(10 - nw, 10 + sur - old - nw); if (add <= 0 && !gone) break;
        low = Math.min(low, old + nw); top = Math.max(top, old + nw + add); if (rows.length < 5) rows.push(['Round ' + rounds, old, nw, add]); if (caught) { t += 35; break; } nw += add; t += 20 + +v.min; old = Math.min(old, Math.max(0, 10 - una > nw ? old : Math.max(0, 10 - nw)));
      }
      var guests = bad && !caught ? 0 : low;
      return { low: guests, secs: t, top: top, caught: caught, bad: guests < 6,
        bars: [['Fewest working copies', guests, 10, guests, guests >= 6 ? 'good' : 'bad'], ['Most copies at the same time', top, 20]],
        table: [['', 'Old', 'New', 'Starting']].concat(rows),
        note: caught ? 'The new pods do not hold out for ' + v.min + ' seconds. The rollout stops, and ' + low + ' old copies keep serving.' : bad ? 'The pods were ready for a moment, that was enough. All old ones have been replaced by broken ones.' : 'Finished after about ' + t + ' seconds. ' + (guests < 6 ? 'But for a time, only ' + guests + ' copies were working, too few for noon.' : 'There were never fewer than ' + guests + ' working copies.') };
    },
    goals: [['Finish in under 60 seconds with at least 10 working copies all the time', function (v, r) { return v.bad === 'works' && r.low >= 10 && r.secs > 0 && r.secs < 60; }], ['Bring down the noon business', function (v, r) { return v.bad === 'works' && r.low < 6; }], ['Let a broken version get stuck without harm', function (v, r) { return r.caught && r.low >= 6; }]]
  });

  HARBOUR.dials('probe-tuner', {
    intro: 'The program needs 40 seconds to start. Later, the database is away for 30 seconds.',
    controls: [
      { id: 'st', label: 'startupProbe allows', options: ['none', '20 s', '60 s', '120 s'], value: 'none' },
      { id: 'rd', label: 'readinessProbe asks', options: ['none', '/healthz (only myself)', '/readyz (with the database)'], value: 'none' },
      { id: 'lv', label: 'livenessProbe asks', options: ['none', '/healthz (only myself)', '/readyz (with the database)'], value: 'none' },
      { id: 'n', label: 'livenessProbe: failures allowed (every 10 s)', min: 1, max: 6, step: 1, value: 2 }
    ],
    run: function (v) {
      var st = parseInt(v.st, 10) || 0, live = v.lv !== 'none', hold = v.n * 10, okStart = st ? st > 40 : !live || hold > 40, out = [], errStart = v.rd === 'none' && !st, errDb = v.rd !== '/readyz (with the database)', kill = v.lv.indexOf('/readyz') === 0 && hold <= 30;
      out.push(['The start', !okStart ? 'Killed after ' + (st || hold) + ' seconds, again and again. It never gets ready.' : errStart ? 'It runs, but gets guests before it can serve them.' : 'It gets the 40 seconds, and guests only after that.', okStart && !errStart ? 'good' : 'bad']);
      out.push(['The database is away', !okStart ? 'It does not even get that far.' : kill ? 'All copies are restarted at the same time. When the database is back, nobody is ready.' : errDb ? 'It keeps running, but the guests get errors from a pod that calls itself ready.' : 'It takes a break from guests, and comes back by itself.', okStart && !kill && !errDb ? 'good' : 'bad']);
      out.push(['It hangs one day', !live ? 'It stays that way until somebody notices.' : 'After about ' + hold + ' seconds it is restarted.', live ? 'good' : '']);
      return { okStart: okStart, kill: kill, all: out.every(function (o) { return o[2] === 'good'; }), bad: !okStart || kill, cards: out, note: kill && okStart ? 'A restart does not repair a database. Liveness should ask only about the process itself.' : !okStart ? 'CrashLoopBackOff, although the program is perfectly healthy.' : 'Liveness: only myself. Readiness: also what I need.' };
    },
    goals: [['Keep it from ever getting started', function (v, r) { return !r.okStart; }], ['Turn a database problem into an outage of everything', function (v, r) { return r.kill && r.okStart; }], ['All three situations go well', function (v, r) { return r.all; }]]
  });

  var B = function (x, tag) { return ['berth', { x: x, z: 0.2, s: 1, tag: tag, info: ['A numbered berth', 'The number belongs to the pod as long as the StatefulSet exists.'] }]; };
  var C = function (x) { return ['chest', { x: x, y: 0.05, z: 2, s: 0.75, vis: 0, tag: '', info: ['The disk', 'Its own PersistentVolumeClaim for each number.'] }]; };
  var D = function (x, tag) { return ['t_boat', { x: x, y: 0, z: 0.9, s: 0.75, tint: 'plum', vis: 0, tag: tag, info: ['A database pod', 'Its name stays, even if the pod is a new one.'] }]; };
  KT3D.lab('numbered-berths-3d', {
    set: 'bay', view: { pitch: 0.5 },
    actors: { b0: B(-3.4, 'berth 0'), b1: B(0, 'berth 1'), b2: B(3.4, 'berth 2'), c0: C(-3.4), c1: C(0), c2: C(3.4), d0: D(-3.4, 'db-0'), d1: D(0, 'db-1'), d2: D(3.4, 'db-2') },
    scenes: [
      { tab: 'One after the other', start: ['replicas: 3', 'Three berths, and nobody there yet.'], steps: [
        { t: 'db-0 comes first', p: 'With a chest of its own. The others wait until it is ready.', do: { d0: { vis: 1, hop: 0.4 }, c0: { vis: 1, hop: 0.4, tag: 'data-db-0' } } },
        { t: 'Then db-1', p: 'Only now, because it may want to copy from db-0.', do: { d1: { vis: 1, hop: 0.4 }, c1: { vis: 1, hop: 0.4, tag: 'data-db-1' } } },
        { t: 'Then db-2', p: 'Each can be reached by its name: db-2.db', do: { d2: { vis: 1, hop: 0.4 }, c2: { vis: 1, hop: 0.4, tag: 'data-db-2' } } }
      ] },
      { tab: 'db-1 fails', set: { d0: { vis: 1 }, d1: { vis: 1 }, d2: { vis: 1 }, c0: { vis: 1, tag: 'data-db-0' }, c1: { vis: 1, tag: 'data-db-1' }, c2: { vis: 1, tag: 'data-db-2' } }, start: ['Three databases', 'Each with its own data.'], steps: [
        { t: 'The boat is gone', p: 'The chest stays on the quay.', do: { d1: { vis: 0 }, c1: { idle: 'glow' } } },
        { t: 'The same name comes back', p: 'A new pod, but again db-1, at the same berth, with the same chest.', do: { d1: { vis: 1, hop: 0.6, tint: 'teal' }, c1: { idle: '' } } }
      ] },
      { tab: 'Fewer again', set: { d0: { vis: 1 }, d1: { vis: 1 }, d2: { vis: 1 }, c0: { vis: 1, tag: 'data-db-0' }, c1: { vis: 1, tag: 'data-db-1' }, c2: { vis: 1, tag: 'data-db-2' } }, start: ['replicas: 1', 'Which one stays?'], steps: [
        { t: 'From the back to the front', p: 'First db-2 leaves, then db-1. db-0 stays.', do: { d2: { vis: 0 } } },
        { t: 'And the chests?', p: 'They stay, both of them.', do: { d1: { vis: 0 }, c1: { idle: 'glow' }, c2: { idle: 'glow' } }, pop: ['amber', 'Disks are not deleted', 'That protects your data, but it also costs money every month. Deleting is up to you.', 0, 'From the start'] }
      ] }
    ]
  });

  KTINFO.sheet('which-workload-info', { title: 'Which workload?', sub: 'What should the program do? The answer names the kind.', c: 'plum', blocks: [
    { title: 'Ask in this order', path: [
      ['Does it end by itself, and that is good?', 'Job', 'Once. With a timetable: CronJob.'],
      ['Does every server need one?', 'DaemonSet', 'Logs, measuring, networking.'],
      ['Does each copy have its own data or its own role?', 'StatefulSet', 'Databases, queues. Fixed names and disks.'],
      ['None of these', 'Deployment', 'The normal case: websites, APIs, workers.']
    ] },
    { title: 'At a glance', head: ['', 'Names', 'How many', 'On failure'], table: [
      ['Deployment', 'random', 'replicas', 'a new one, anywhere'],
      ['StatefulSet', 'db-0, db-1', 'replicas', 'the same name, the same disk'],
      ['DaemonSet', 'random', 'one per node', 'a new one, same node'],
      ['Job', 'random', 'completions', 'again, up to backoffLimit'],
      ['CronJob', 'with the time', 'one Job per date', 'see the Job']
    ] },
    { cols: [
      { title: 'The timetable of a CronJob', c: 'teal', list: [['*/15 * * * *', 'Every 15 minutes'], ['0 3 * * *', 'Every day at 3:00'], ['30 6 * * 1-5', 'Monday to Friday at 6:30'], ['0 0 1 * *', 'On the first of every month']] },
      { title: 'If the last run is still busy', c: 'mustard', list: [['Allow', 'Both run. The default'], ['Forbid', 'The new one is left out'], ['Replace', 'The old one is ended']] }
    ] },
    { note: 'Write jobs so that they may run twice. Kubernetes promises at least once, not exactly once.' }
  ] });

  HARBOUR.pick('read-the-events', { items: [
    { title: 'Output 1', lang: 'text', code: 'NAME   web-7d4b9c-x2k8p\nREADY  0/1   RESTARTS  0\nSTATUS ImagePullBackOff\n\nWarning  Failed  kubelet  Failed to pull image\n  "ghcr.io/harbour/web:2.0.9": not found', q: 'What is the cause?', options: [['The server has no internet', 'Then there would be a time-out, not "not found".'], ['The tag does not exist in the registry', 'The registry answered, and it does not know 2.0.9.', true], ['The program crashes', 'It has not even been fetched.']] },
    { title: 'Output 2', lang: 'text', code: 'NAME   api-5f8c6d-9ttkq\nREADY  0/1   RESTARTS  0\nSTATUS Pending\n\nWarning  FailedScheduling  default-scheduler\n  0/4 nodes are available: 1 node(s) had untolerated taint,\n  3 Insufficient memory.', q: 'What helps?', options: [['Restart the pod', 'It has never started.'], ['Ask for less memory, or add a node', 'No node has as much free as the pod asks for.', true], ['Fetch the image again', 'It has not come to that yet.']] },
    { title: 'Output 3', lang: 'text', code: 'NAME   api-6bd9f7-mm2xs\nREADY  0/1   RESTARTS  7 (2m ago)\nSTATUS CrashLoopBackOff\n\nLast State:  Terminated\n  Reason:    OOMKilled\n  Exit Code: 137', q: 'What happened?', options: [['It needed more memory than its limit allows', 'OOMKilled says exactly that.', true], ['It was ended politely', 'That would be 0 or 143.'], ['The liveness probe failed', 'Then the events would say so, and the reason would not be OOMKilled.']] },
    { title: 'Output 4', lang: 'text', code: 'NAME   api-7c5d8b-4hhzr\nREADY  0/1   RESTARTS  0\nSTATUS Running\n\nWarning  Unhealthy  kubelet  Readiness probe failed:\n  HTTP probe failed with statuscode: 503', q: 'Which statement is right?', options: [['The pod is restarted soon', 'A readiness probe never restarts anything.'], ['The program is running, but says itself that it cannot serve', 'So it gets no guests. Often the database is missing.', true], ['The image is wrong', 'The program is running.']] },
    { title: 'Output 5', lang: 'text', code: 'NAME   api-66f9c4-p8wcn\nREADY  0/1   RESTARTS  0\nSTATUS CreateContainerConfigError\n\nWarning  Failed  kubelet  Error: couldn\'t find key\n  database-url in Secret cafe/api-secrets', q: 'Where do you look?', options: [['In the Secret: the key has a different name', 'The Secret is there, the key is not.', true], ['In the registry', 'The image is already here.'], ['On the node', 'The node is fine.']] },
    { title: 'Output 6', lang: 'text', code: 'NAME   api-8d7b5c-tt9kl\nREADY  0/1   RESTARTS  5 (40s ago)\nSTATUS CrashLoopBackOff\n\nWarning  Unhealthy  Liveness probe failed: connection refused\nNormal   Killing    Container api failed liveness probe,\n                    will be restarted', q: 'The log says "warming the cache, 40 s". What is missing?', options: [['More memory', 'Nothing points to memory.'], ['A startup probe that gives it enough time', 'The liveness probe is killing a program that has not finished starting.', true], ['A second copy', 'It would suffer the same fate.']] }
  ] });
})();
