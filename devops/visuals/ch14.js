/* Chapter 14: configuration and storage. */
(function () {
  'use strict';
  HARBOUR.dials('who-sees-it', {
    intro: 'You change GREETING from "Good morning" to "Ahoy". Which value does the running program work with?',
    controls: [
      { id: 'how', label: 'How the pod uses the ConfigMap', options: ['as a variable', 'as a file', 'as a file with subPath'], value: 'as a variable' },
      { id: 'app', label: 'The program', options: ['reads its settings at the start', 'watches the file'], value: 'reads its settings at the start' },
      { id: 'then', label: 'After the change you', options: ['do nothing', 'run rollout restart', 'gave the ConfigMap a new name'], value: 'do nothing' },
      { id: 't', label: 'Seconds since the change', min: 0, max: 120, step: 10, value: 0 }
    ],
    run: function (v) {
      var fresh = v.then !== 'do nothing', up = fresh && v.t >= 20, inFile = v.how === 'as a file' ? v.t >= 60 || up : up, inVar = up, sees = v.how === 'as a variable' ? inVar : up || (inFile && v.app === 'watches the file');
      return { sees: sees, bad: !sees && v.t >= 60, split: v.how === 'as a file' && inFile && !sees,
        cards: [['In the ConfigMap', '"Ahoy"', 'good'], [v.how === 'as a variable' ? 'In the variable' : 'In the file in the pod', (v.how === 'as a variable' ? inVar : inFile) ? '"Ahoy"' : '"Good morning"', (v.how === 'as a variable' ? inVar : inFile) ? 'good' : 'bad'], ['What the guests read', sees ? '"Ahoy"' : '"Good morning"', sees ? 'good' : 'bad'], ['The way back', v.then === 'gave the ConfigMap a new name' ? 'kubectl rollout undo brings back the old text too.' : 'Change the ConfigMap again, and hope that everybody notices.', v.then === 'gave the ConfigMap a new name' ? 'good' : '']],
        note: up ? 'New pods have the new value, no matter how they use it.' : sees ? 'The file arrived after about a minute, and the program noticed it.' : v.how === 'as a variable' ? 'A process gets its variables once. Waiting does not help.' : v.how === 'as a file with subPath' ? 'With subPath, the file is never updated in a running pod.' : v.t < 60 ? 'The kubelet looks about once a minute. Wait a little.' : 'The file is new, but the program read it only at the start.' };
    },
    goals: [['Wait two minutes, and still the old text', function (v, r) { return v.t === 120 && !r.sees; }], ['New text without any new pod', function (v, r) { return r.sees && v.then === 'do nothing'; }], ['New text with a proper way back', function (v, r) { return r.sees && v.then === 'gave the ConfigMap a new name'; }]]
  });

  KT3D.lab('glass-safe-3d', {
    set: 'watchroom', view: { pitch: 0.42 },
    actors: {
      safe: ['safe', { x: 0, z: -0.4, s: 1.3, tint: 'lake', tag: 'etcd', info: ['etcd', 'All Secrets are stored here.'] }],
      key: ['key', { x: 0, y: 2.1, z: -0.3, s: 0.8, tint: 'gold', tag: 'c2VzYW1l', info: ['The password', 'In base64. That is only another way of writing.'] }],
      git: ['ledger', { x: -4.6, z: 0.5, s: 1.1, tint: 'clay', tag: 'Git', info: ['The repository', 'Remembers everything for ever, also after deleting.'] }],
      log: ['paper', { x: 4.6, z: 0.8, s: 1.1, tag: 'error report', info: ['An error report', 'Often contains all environment variables.'] }],
      nosy: ['ben', { x: -2.4, z: 1.7, tag: 'a colleague' }], thief: ['cleo', { x: 2.4, z: 1.8, tag: 'a stranger' }],
      lock: ['padlock', { x: 0.9, y: 0.7, z: 0.7, s: 1.4, vis: 0, tag: 'encrypted' }], guard: ['guard', { x: -1.5, z: 0.6, vis: 0, tag: 'RBAC' }], vault: ['cabinet', { x: 4.2, z: -1.6, s: 0.75, vis: 0, tint: 'moss', tag: 'vault', info: ['A vault', 'Outside the cluster. It records who took what, and when.'] }],
      open: ['t_scroll', { x: -4.6, y: 1.3, z: 0.6, s: 0.8, vis: 0, tag: 'password: sesame' }]
    },
    scenes: [
      { tab: 'Made of glass', start: ['"The password is in a Secret"', 'So it must be safe. Is it?'], steps: [
        { t: 'base64 is not a lock', p: 'One command, and c2VzYW1l becomes sesame.', do: { key: { tag: 'sesame', tone: 'red', hop: 0.3 } } },
        { t: 'Whoever may read Secrets', p: 'Or may create pods here, sees them all.', do: { nosy: { idle: 'nod', x: -1.6, z: 0.9, tag: 'reads all of them' } } },
        { t: 'Whoever gets the backup of etcd', p: 'By default, it is not encrypted there.', do: { thief: { idle: 'nod', x: 1.7, z: 1, tag: 'has the backup' }, safe: { idle: 'shake', tone: 'red' } } },
        { t: 'And whoever reads the logs', p: 'As a variable, it easily ends up in an error report.', do: { log: { idle: 'shake', tag: 'DB_PASSWORD=sesame', tone: 'red' } }, pop: ['red', 'Four open doors', 'A Secret is safe only when you close them.', 2, 'Close them'] }
      ] },
      { tab: 'In Git', start: ['"It is a private repository"', 'So the file with the Secret goes in as well.'], steps: [
        { t: 'Committed', p: 'In base64, so nobody notices it at a glance.', do: { open: { vis: 1, hop: 0.4 } } },
        { t: 'Deleted the next day', p: 'The file is gone, the history is not.', do: { git: { idle: 'shake', tone: 'red', tag: 'still in the history' }, open: { idle: 'glow' } }, pop: ['red', 'The password is burnt', 'Change it at once. Cleaning up the history is not enough.', 2, 'Do it better'] }
      ] },
      { tab: 'Closed', start: ['Four measures', 'One for each open door.'], steps: [
        { t: 'A guard', p: 'Only a few may read Secrets, and few may create pods here.', do: { guard: { vis: 1, hop: 0.4 }, nosy: { x: -3, z: 2, idle: '' } } },
        { t: 'Encryption at rest', p: 'The backup of etcd is now worthless to a thief.', do: { lock: { vis: 1, hop: 0.4 }, safe: { tag: 'etcd, encrypted', tone: 'green' }, key: { vis: 0 }, thief: { x: 3, z: 2, idle: 'shake' } } },
        { t: 'A file instead of a variable', p: 'It does not appear in error reports.', do: { log: { tag: 'nothing to see', tone: 'green' } } },
        { t: 'A vault as the source', p: 'In Git stands only where the password lies.', do: { vault: { vis: 1, hop: 0.4 }, git: { tag: 'Git: cafe/db', tone: 'green' } } }
      ] }
    ]
  });

  KT3D.lab('claim-ticket-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      pod: ['t_hut', { x: -4, z: 1, s: 1.6, tint: 'persimmon', tag: 'pod photos', info: ['The pod', 'Knows only the name of the claim.'] }],
      pvc: ['paper', { x: -2, y: 0, z: 1.4, s: 1, vis: 0, tag: 'claim: 10Gi, standard', info: ['PersistentVolumeClaim', 'The wish. It belongs to a namespace.'] }],
      sc: ['board', { x: 0, z: -1, s: 0.85, tag: 'StorageClass', info: ['The catalogue', 'Which kinds of disks exist, and who creates them.'] }],
      csi: ['bot', { x: 1.9, z: -0.6, s: 0.75, tag: 'CSI driver', info: ['The CSI driver', 'Orders the real disk from the cloud.'] }],
      pv: ['chest', { x: 3.8, z: 0.4, s: 1.1, tint: 'mustard', vis: 0, tag: 'disk', info: ['PersistentVolume', 'The real disk.'] }],
      p2: ['t_hut', { x: 4.6, z: 1.9, s: 1.4, tint: 'teal', vis: 0, tag: 'new pod' }]
    },
    scenes: [
      { tab: 'Wish and disk', start: ['The pod needs space', 'It does not know which cloud it is running in.'], steps: [
        { t: 'It writes a ticket', p: '10 GB of the kind "standard", for one node.', do: { pvc: { vis: 1, hop: 0.4 } } },
        { t: 'A look at the catalogue', p: '"standard" is created by this CSI driver.', do: { pvc: { x: -0.4, y: 0, z: 0.6, hop: 0.5 }, sc: { idle: 'glow' } } },
        { t: 'The disk is ordered', p: 'Only now, when it is clear where the pod is running.', do: { sc: { idle: '' }, csi: { idle: 'nod' }, pv: { vis: 1, hop: 0.5 } } },
        { t: 'Bound', p: 'Ticket and disk belong together from now on. The pod can write.', do: { csi: { idle: '' }, pv: { x: -2.4, z: 1.7, hop: 0.7, tag: 'disk, Bound', tone: 'green' }, pvc: { vis: 0 } } }
      ] },
      { tab: 'The pod moves', set: { pv: { vis: 1, x: -2.4, z: 1.7, tag: 'disk with photos' } }, start: ['The raft is being repaired', 'The pod has to move to another one.'], steps: [
        { t: 'The old pod goes', p: 'The disk stays, because the claim stays.', do: { pod: { vis: 0 }, pv: { idle: 'glow' } } },
        { t: 'A new one comes', p: 'With the same claim name in its description.', do: { p2: { vis: 1, hop: 0.5 } } },
        { t: 'The disk follows', p: 'It is detached from one node and attached to the other. That can take a minute.', do: { pv: { x: 3, z: 1.6, hop: 1, idle: '' } } }
      ] },
      { tab: 'The claim is deleted', set: { pv: { vis: 1, x: -2.4, z: 1.7, tag: 'disk with photos' }, pod: { vis: 0 } }, start: ['Somebody cleans up', 'kubectl delete pvc photos'], steps: [
        { t: 'Retain', p: 'With this policy, the disk stays. Status: Released.', do: { sc: { tag: 'policy: Retain' }, pv: { tag: 'disk, Released', idle: 'glow' } } },
        { t: 'Delete', p: 'With this one, the default, it is gone, together with all photos.', do: { sc: { tag: 'policy: Delete', tone: 'red' }, pv: { vis: 0 } }, pop: ['red', 'Flow broken: photos gone', 'Precious data needs Retain, and a backup in any case.', 0, 'From the start'] }
      ] }
    ]
  });

  KTINFO.sheet('run-or-rent-info', { title: 'Run it or rent it?', sub: 'The same PostgreSQL, two ways of living with it.', c: 'mustard', blocks: [
    { title: 'Who does what?', head: ['Work', 'With an operator, in the cluster', 'Rented'], table: [
      ['Installing', 'You: operator and settings', 'A few clicks, or OpenTofu'],
      ['A new leader', 'The operator, in seconds', 'The provider, in seconds to minutes'],
      ['Backups', 'You set them up, the operator does them', 'Included, you choose for how long'],
      ['Restoring', 'You. Practise it!', 'You start it, the provider does it'],
      ['New main version', 'You plan it, the operator helps', 'You choose the date'],
      ['Slow queries', 'You', 'You']
    ] },
    { cols: [
      { title: 'Good reasons to run it', c: 'teal', list: [['Many databases', 'From about ten on, the effort is worth it.'], ['No cloud', 'Your own data centre, or strict rules.'], ['Special things', 'Extensions that nobody offers.'], ['Short ways', 'Very fast disks right in the node.']] },
      { title: 'Good reasons to rent', c: 'persimmon', list: [['A small team', 'Nobody has to know it by heart.'], ['One database', 'It is the heart of the company.'], ['Sleep', 'Others are on call at night.'], ['A clear bill', 'Expensive, but predictable.']] }
    ] },
    { title: 'Three questions before you run it yourself', cards: [{ title: 'Restored lately?', text: 'Has somebody of you restored a database in the last three months?' }, { title: 'Two people?', text: 'Are there at least two who can do it, also in the holidays?' }, { title: 'Own nodes?', text: 'Does the database have nodes and disks that nobody else slows down?' }] },
    { note: 'Three times yes: go ahead. One no: rent it, and spend the time on your product.' }
  ] });
})();
