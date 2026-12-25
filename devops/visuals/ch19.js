/* Chapter 19: GitOps and progressive delivery. */
(function () {
  'use strict';
  KT3D.lab('ledger-and-dock-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      book: ['ledger', { x: -4.6, z: 0.3, s: 1.6, tag: 'Git', info: ['The ledger: Git', 'Three boxes of buns, two of coffee. Every change with a name and a date.'] }],
      ann: ['ann', { x: -4.6, z: 1.8, ry: 2.6, s: 1, tag: 'Ann', info: ['Ann', 'Writes into the ledger, by pull request.'] }],
      bot: ['bot', { x: -0.6, z: 0.2, s: 0.75, tag: 'pipeline', info: ['The pipeline', 'Tests and builds. In the first scene, it also carries everything into the cluster.'] }],
      k: ['key', { x: -0.6, y: 1.9, z: 0.5, s: 0.9, tint: 'mustard', tag: 'master key', info: ['The key to the cluster', 'Whoever has it may do everything.'] }],
      argo: ['keeper', { x: 2, z: 1.6, ry: -0.9, s: 1, vis: 0, tag: 'Argo CD', info: ['The controller', 'Lives in the cluster. Reads the ledger and compares.'] }],
      raft: ['t_raft', { x: 3.9, z: 0.4, s: 1.35, tint: 'lake', tag: 'cluster' }],
      a: ['t_box', { x: 3.1, y: 0.2, z: 0.2, s: 0.65, tint: 'persimmon' }], b: ['t_box', { x: 3.95, y: 0.2, z: 0.2, s: 0.65, tint: 'persimmon' }], c: ['t_box', { x: 4.8, y: 0.2, z: 0.2, s: 0.65, tint: 'persimmon' }],
      d: ['t_box', { x: 3.5, y: 0.2, z: 1, s: 0.65, tint: 'plum', vis: 0, tag: '?' }], e: ['t_box', { x: 4.4, y: 0.2, z: 1, s: 0.65, tint: 'teal', vis: 0, tag: 'new' }],
      night: ['cleo', { x: 5.3, z: 2, ry: -2.2, s: 0.95, vis: 0, tag: 'somebody' }]
    },
    scenes: [
      { tab: 'Pushing', start: ['The pipeline carries', 'For this, it needs the key to the cluster.'], steps: [
        { t: 'Ann writes a change', p: 'One more box, please.', do: { book: { idle: 'glow' }, ann: { idle: 'nod' } } },
        { t: 'The pipeline brings it', p: 'It opens the cluster with the master key.', do: { book: { idle: '' }, ann: { idle: '' }, bot: { x: 1.9, z: 0.4 }, k: { x: 1.9, z: 0.7 }, e: { vis: 1, hop: 0.6 } } },
        { t: 'At night, by hand', p: 'Somebody quickly adds a box. It is not in the ledger.', do: { night: { vis: 1 }, d: { vis: 1, hop: 0.5, tone: 'red' }, bot: { x: -0.6, z: 0.2 }, k: { x: -0.6, z: 0.5 } } },
        { t: 'Nobody notices', p: 'The pipeline runs only at the next change. Until then, the ledger tells a different story.', do: { night: { vis: 0 }, d: { idle: 'shake' } }, pop: ['red', 'Drift', 'Ledger: 4 boxes. Dock: 5 boxes. Who is right?', 1, 'Fetching'] }
      ] },
      { tab: 'Fetching', set: { argo: { vis: 1 }, k: { vis: 0 } }, start: ['The cluster fetches', 'A controller lives in the cluster. There is no key outside.'], steps: [
        { t: 'Ann writes a change', p: 'The pipeline tests it and enters the version in the ledger. That is all it does.', do: { book: { idle: 'glow' }, bot: { x: -3, z: 0.8 } } },
        { t: 'The controller reads', p: 'It looks into the ledger again and again: anything new?', do: { argo: { x: -1.2, z: 1.8, idle: 'nod' }, bot: { x: -0.6, z: -0.3 } } },
        { t: 'And brings it', p: 'Dock and ledger are the same again.', do: { argo: { x: 2, z: 1.6, idle: '' }, e: { vis: 1, hop: 0.6, tone: 'green' }, book: { idle: '' } } },
        { t: 'At night, by hand', p: 'Somebody adds a box.', do: { night: { vis: 1 }, d: { vis: 1, hop: 0.5, tone: 'red', tag: 'not in Git' } } },
        { t: 'It is put away again', p: 'Self-healing: what does not stand in the ledger does not stay.', do: { night: { idle: 'shake' }, argo: { idle: 'nod' }, d: { vis: 0 } }, pop: ['amber', 'Undone after a few seconds', 'Whoever wants to change something writes it in the ledger.', 2, 'The dock burns down'] }
      ] },
      { tab: 'A new dock', set: { argo: { vis: 0 }, k: { vis: 0 }, a: { vis: 0 }, b: { vis: 0 }, c: { vis: 0 }, bot: { x: -0.6, z: -0.3 } }, start: ['The cluster is gone', 'An empty raft. But the ledger is still there.'], steps: [
        { t: 'Hire a controller', p: 'Install it, and tell it where the ledger lies. Two commands.', do: { argo: { vis: 1, hop: 0.4 } } },
        { t: 'It reads', p: 'From the first page to the last.', do: { argo: { x: -1.2, z: 1.8, idle: 'nod' }, book: { idle: 'glow' } } },
        { t: 'Everything is back', p: 'Exactly as described. Only data must come from a backup.', do: { argo: { x: 2, z: 1.6, idle: '' }, book: { idle: '' }, a: { vis: 1, hop: 0.5 }, b: { vis: 1, hop: 0.6 }, c: { vis: 1, hop: 0.7 }, e: { vis: 1, hop: 0.8 } } }
      ] }
    ]
  });

  KTINFO.sheet('secret-approaches-info', { title: 'Secrets and Git', sub: 'Three ways to keep everything in Git, and still nothing secret.', c: 'rose', blocks: [
    { cols: [
      { title: 'Sealed Secrets', c: 'persimmon', list: [['In Git', 'A closed envelope.'], ['Opened by', 'The controller in this one cluster.'], ['Good', 'Simple, needs nothing else.'], ['Mind', 'Back up the key of the controller.']] },
      { title: 'SOPS', c: 'mustard', list: [['In Git', 'A YAML file with encrypted values.'], ['Opened by', 'A key in the cloud, or an age key.'], ['Good', 'Differences stay readable.'], ['Mind', 'Argo CD needs an addition.']] },
      { title: 'External Secrets', c: 'teal', list: [['In Git', 'Only a note: where it lies.'], ['Opened by', 'The controller, from the vault.'], ['Good', 'Exchanging without a commit.'], ['Mind', 'You need a vault.']] }
    ] },
    { title: 'Compare', head: ['Question', 'Sealed Secrets', 'SOPS', 'External Secrets'], table: [['Several clusters', 'One envelope for each', 'One file for all', 'One note for all'], ['Exchange a password', 'New envelope, commit', 'New file, commit', 'Only in the vault'], ['The vault is down', 'Does not matter', 'Does not matter', 'Old Secret keeps working']] },
    { note: 'And for all three: whatever was once readable in Git must be exchanged.' }
  ] });

  KT3D.lab('test-pier-3d', {
    set: 'dock', view: { pitch: 0.44 },
    actors: {
      pier: ['pier', { x: 2.6, z: -0.2, s: 1.1, tag: 'test pier' }],
      old: ['t_boat', { x: -2.6, y: 0.05, z: -0.6, s: 1.3, tint: 'teal', tag: '1.5.0: 100 %', info: ['The old version', 'Works. It stays until the new one has proved itself.'] }],
      nu: ['t_boat', { x: 3, y: 0.5, z: 0.1, s: 1.1, tint: 'persimmon', vis: 0, tag: 'new: 0 %', info: ['The new version', 'First gets a few guests.'] }],
      judge: ['gauge', { x: 5.2, z: 0.9, s: 0.9, tag: 'analysis', info: ['The judge', 'Asks Prometheus every ten seconds: how many errors does the new version make?'] }],
      g1: ['ann', { x: -4.2, z: 1.6, s: 0.8 }], g2: ['ben', { x: -3.2, z: 1.7, s: 0.8 }], g3: ['postie', { x: -2.2, z: 1.6, s: 0.8 }], g4: ['cleo', { x: -1.2, z: 1.7, s: 0.8 }], g5: ['ann', { x: -0.2, z: 1.6, s: 0.8 }]
    },
    scenes: [
      { tab: 'A good version', start: ['Version 2.0.0 is here', 'All guests are still going to the old boat.'], steps: [
        { t: '20 % of the guests', p: 'One of five gets the new boat, without knowing it.', do: { nu: { vis: 1, hop: 0.4, tag: '2.0.0: 20 %' }, old: { tag: '1.5.0: 80 %' }, g5: { x: 2.6, z: 1.7, hop: 0.2 } } },
        { t: 'Wait, then ask', p: 'Three times: errors below 5 %? Yes, yes, yes.', do: { judge: { idle: 'nod', tone: 'green', tag: '0.4 % errors' } } },
        { t: '60 %', p: 'Two more follow.', do: { judge: { idle: '' }, nu: { tag: '2.0.0: 60 %' }, old: { tag: '1.5.0: 40 %' }, g4: { x: 1.7, z: 1.8, hop: 0.2 }, g3: { x: 3.5, z: 1.8, hop: 0.2 } } },
        { t: 'Everybody', p: 'The old boat may go. Nobody had to stay up for it.', do: { nu: { tag: '2.0.0: 100 %', tone: 'green' }, old: { vis: 0 }, g1: { x: 0.9, z: 1.7, hop: 0.2 }, g2: { x: 4.3, z: 2, hop: 0.2 } } }
      ] },
      { tab: 'A bad version', start: ['Version 1.6.0 is here', 'Its readiness probe is green. A normal rollout would take it.'], steps: [
        { t: '20 % of the guests', p: 'One guest boards.', do: { nu: { vis: 1, hop: 0.4, tag: '1.6.0: 20 %' }, old: { tag: '1.5.0: 80 %' }, g5: { x: 2.6, z: 1.7, hop: 0.2 } } },
        { t: 'It is leaking', p: 'Every third order ends with an error.', do: { nu: { idle: 'shake' }, g5: { idle: 'shake' }, judge: { tone: 'red', tag: '34 % errors', idle: 'shake' } } },
        { t: 'Back at once', p: 'The judge says no twice. The guest goes back to the old boat.', do: { nu: { vis: 0 }, g5: { x: -0.2, z: 1.6, hop: 0.3, idle: '' }, old: { tag: '1.5.0: 100 %', tone: 'green' }, judge: { idle: '' } }, pop: ['red', 'Stopped by itself', 'One fifth of the guests, for one minute. Not all of them until somebody notices.', 2, 'With too few guests'] }
      ] },
      { tab: 'Too few guests', set: { g1: { vis: 0 }, g2: { vis: 0 }, g3: { vis: 0 }, g4: { vis: 0 } }, start: ['Three in the morning', 'Only one guest far and wide.'], steps: [
        { t: 'One guest, one error', p: '100 % errors. Is the version bad, or was it chance?', do: { nu: { vis: 1, tag: '20 %' }, g5: { x: 2.6, z: 1.7, hop: 0.2, idle: 'shake' }, judge: { tag: '100 % errors', tone: 'red' } } },
        { t: 'Or no guest at all', p: 'Then there is no answer. No data is not the same as "all is well".', do: { g5: { vis: 0 }, judge: { tag: 'no data', tone: '', idle: 'shake' } }, pop: ['amber', 'A judge without evidence', 'Wait longer, take a larger share, or send artificial guests.', 0, 'With enough guests'] }
      ] }
    ]
  });

  KTINFO.sheet('argo-or-flux-info', { title: 'Argo CD and Flux', sub: 'The same idea, two characters.', c: 'lake', blocks: [
    { cols: [
      { title: 'Argo CD', c: 'persimmon', list: [['Character', 'One program with a window.'], ['Object', 'Application, ApplicationSet.'], ['Strong', 'Everybody sees what is running and what differs.'], ['Mind', 'The web page needs its own logins and rights.']] },
      { title: 'Flux', c: 'teal', list: [['Character', 'Many small helpers without a window.'], ['Object', 'GitRepository, Kustomization, HelmRelease.'], ['Strong', 'Light, everything only in Git, opens SOPS files.'], ['Mind', 'To look, you need the command line, or an extra page.']] }
    ] },
    { title: 'The same task', head: ['Task', 'Argo CD', 'Flux'], table: [['Look', 'argocd app get web', 'flux get kustomizations'], ['Now, please', 'argocd app sync web', 'flux reconcile kustomization web'], ['Pause for an emergency', 'switch off self-heal', 'flux suspend'], ['Helm chart', 'renders it, then applies it', 'a real Helm release'], ['Many clusters', 'one centre for all', 'one Flux in each'], ['Canaries', 'Argo Rollouts', 'Flagger']] },
    { title: 'What suits you?', path: [['Should many people see it?', 'Argo CD', 'The window is its greatest strength.'], ['Many small, independent clusters?', 'Flux', 'Each one looks after itself.'], ['Does the company already use one?', 'That one', 'Both do the job.']] }
  ] });
})();
