/* Chapter 16: Kubernetes security. */
(function () {
  'use strict';
  KT3D.lab('gatekeeper-3d', {
    set: 'dock', view: { pitch: 0.4 },
    actors: {
      gate: ['gate', { x: -0.6, z: 0.2, s: 1.2, tag: 'admission', info: ['Admission control', 'The third station, after "Who are you?" and "May you do this?".'] }],
      g: ['guard', { x: 1.2, z: 1.3, ry: -0.8, s: 1.1, info: ['The gatekeeper', 'Checks what is in the parcel, not who carries it.'] }],
      book: ['ledger', { x: 4.2, z: 0.6, s: 1.3, tag: 'etcd', info: ['The notebook', 'Only what is written here exists.'] }],
      rule: ['board', { x: 2.6, z: -1.4, s: 0.9, tag: 'rules', info: ['The rules', 'ValidatingAdmissionPolicy with a binding.'] }],
      a: ['t_box', { x: -5, z: 1.2, tint: 'teal', tag: 'web:2.0.0', info: ['A Deployment', 'Fixed version, everything there.'] }],
      b: ['t_box', { x: -4.6, z: 0.2, tint: 'mustard', tag: 'no memory', vis: 0, info: ['A Deployment', 'Somebody forgot the memory request.'] }],
      c: ['t_box', { x: -5, z: 1.2, tint: 'rose', tag: 'web:latest', vis: 0, info: ['A Deployment', 'Which version is that?'] }],
      ok: ['t_seal', { x: -1.2, z: 2.2, tint: 'moss', vis: 0, tag: '64Mi added' }]
    },
    scenes: [
      { tab: 'Three parcels', start: ['Three parcels arrive', 'All three people may create Deployments. RBAC has said yes.'], steps: [
        { t: 'In order', p: 'A fixed version from our own registry. Go ahead.', do: { a: { x: -0.6, z: 0.8, hop: 0.3 }, g: { idle: 'nod' } } },
        { t: 'Written down', p: 'Now the Deployment exists.', do: { a: { x: 3.4, z: 1.5, hop: 0.5 }, book: { idle: 'glow' }, g: { idle: '' } } },
        { t: 'Something is missing', p: 'The second one names no memory. A changing rule fills in the default.', do: { b: { vis: 1, x: -1.4, z: 1.2, hop: 0.3 }, ok: { vis: 1, hop: 0.5 }, book: { idle: '' } } },
        { t: 'Completed, and in', p: 'Changing comes first, checking afterwards.', do: { b: { x: 4.6, z: 1.8, hop: 0.5, tag: '64Mi' }, ok: { vis: 0 } } },
        { t: 'Sent back', p: 'The third says "latest". The rule answers false.', do: { c: { vis: 1, x: -1.4, z: 1.2, hop: 0.3, tone: 'red', idle: 'shake' }, g: { idle: 'shake' } }, pop: ['red', 'Refused: Images need a fixed version', 'It was never written down, so nothing has to be cleaned up.', 1, 'Without a binding?'] }
      ] },
      { tab: 'Rule without a binding', set: { rule: { tag: 'in the drawer', x: 5, z: -1.6 } }, start: ['The rule is written', 'But nobody has hung it up.'], steps: [
        { t: 'latest arrives', p: 'The gatekeeper looks at the board. Nothing there.', do: { c: { vis: 1, x: -0.6, z: 0.8, hop: 0.3 } } },
        { t: 'And goes through', p: 'A policy without a binding does nothing at all.', do: { c: { x: 3.4, z: 1.5, hop: 0.5, tone: 'red' } }, pop: ['amber', 'Nothing was refused', 'Always test a new rule with something that must fail.', 2, 'Introduce it gently'] }
      ] },
      { tab: 'Introduce it gently', start: ['A new rule for 60 applications', 'In three steps, not at once.'], steps: [
        { t: 'Audit', p: 'Everything gets in, but it is written down. You see who would be affected.', do: { rule: { tag: 'Audit' }, c: { vis: 1, x: 3.4, z: 1.5, hop: 0.6 } } },
        { t: 'Warn', p: 'Everybody sees a friendly warning at the next change.', do: { rule: { tag: 'Warn', tone: '' }, g: { idle: 'nod' } } },
        { t: 'Deny', p: 'Almost everything is repaired. Now the rule is strict.', do: { rule: { tag: 'Deny', tone: 'red', idle: 'glow' }, g: { idle: '' }, c: { x: -3.2, z: 1.6, hop: 0.6, tag: 'sent back' } } }
      ] }
    ]
  });

  KT3D.lab('stolen-badge-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      thief: ['cleo', { x: -5.2, z: 1.2, ry: 0.9, s: 1, tag: 'attacker', info: ['The attacker', 'Has found a hole in an old library of the website.'] }],
      web: ['t_hut', { x: -3, z: -0.4, s: 1.7, tint: 'teal', tag: 'website', info: ['The pod of the website', 'Reachable from the internet.'] }],
      badge: ['key', { x: -2.4, z: 1, s: 1.1, tint: 'mustard', vis: 0, tag: 'token', info: ['The token of the service account', 'Lies in every pod unless you switch it off.'] }],
      api: ['desk', { x: 0.4, z: -0.4, s: 1.1, tag: 'API server', info: ['The API server', 'Checks the badge, not the person.'] }],
      safe: ['safe', { x: 2.6, z: -0.6, s: 1, tag: 'Secrets', info: ['Secrets of the namespace', 'Database password, payment key.'] }],
      db: ['cabinet', { x: 5, z: -1, s: 0.62, tag: 'database', info: ['The database', 'All orders and addresses.'] }],
      bot: ['t_hut', { x: 2, z: 1.7, s: 1.1, tint: 'dark', vis: 0, tag: 'hostPath: /', info: ['A pod that sees the whole node', 'With it, the attacker owns the server.'] }],
      d1: ['padlock', { x: -2.2, z: 1.2, s: 1.7, vis: 0, tag: 'no token' }], d2: ['padlock', { x: 0.4, z: 1.2, s: 1.7, vis: 0, tag: 'RBAC' }], d3: ['padlock', { x: 3.9, z: 0.6, s: 1.7, vis: 0, tag: 'NetworkPolicy' }], d4: ['padlock', { x: 2, z: 2, s: 1.7, vis: 0, tag: 'Pod Security' }]
    },
    scenes: [
      { tab: 'The attack', start: ['An old library in the website', 'That is the first door.'], steps: [
        { t: 'In the website', p: 'The attacker can run commands in the container.', do: { thief: { x: -3.6, z: 1.3, hop: 0.2 }, web: { tone: 'red', idle: 'shake' } } },
        { t: 'A badge lies around', p: 'The token of the service account, mounted without anybody asking for it.', do: { badge: { vis: 1, hop: 0.5, idle: 'glow' }, web: { idle: '' } } },
        { t: 'Off to the API server', p: 'It checks the badge. The badge is genuine.', do: { thief: { x: -0.8, z: 1.4 }, badge: { x: 0.2, z: 0.9, hop: 0.5 }, api: { idle: 'nod' } } },
        { t: 'The safe opens', p: 'Somebody once gave "default" too many rights, so that it finally works.', do: { safe: { tone: 'red', idle: 'shake' }, api: { idle: '' } } },
        { t: 'Into the database', p: 'With the password, straight from the website. No wall in between.', do: { thief: { x: 3.8, z: 1.4 }, db: { tone: 'red', idle: 'shake' }, safe: { idle: '' } } },
        { t: 'And onto the server', p: 'A new pod with the disk of the node inside. From there, everything.', do: { bot: { vis: 1, hop: 0.5, tone: 'red' } }, pop: ['red', 'Flow broken: the whole cluster is lost', 'Five open doors, one behind the other. No single one was "critical".', 1, 'Shut the doors'] }
      ] },
      { tab: 'Shut the doors', start: ['The same attacker', 'This time, you have prepared.'], steps: [
        { t: 'In the website again', p: 'Assume that somebody always gets in somewhere.', do: { thief: { x: -3.6, z: 1.3, hop: 0.2 }, web: { tone: 'red' } } },
        { t: 'Door 1: no token', p: 'automountServiceAccountToken: false. The website never needed it.', do: { d1: { vis: 1, hop: 0.4 }, thief: { idle: 'shake' } } },
        { t: 'Door 2: no rights', p: 'Even with a token, "default" may do nothing.', do: { d2: { vis: 1, hop: 0.4 } } },
        { t: 'Door 3: network policy', p: 'Only the API may talk to the database.', do: { d3: { vis: 1, hop: 0.4 } } },
        { t: 'Door 4: Pod Security', p: 'A pod with the disk of the node is refused.', do: { d4: { vis: 1, hop: 0.4 }, thief: { idle: '', tag: 'stuck here', tone: 'green' } }, pop: ['amber', 'One door would have been enough', 'Four are better, because one is always forgotten.', 0, 'See the attack again'] }
      ] }
    ]
  });
})();
