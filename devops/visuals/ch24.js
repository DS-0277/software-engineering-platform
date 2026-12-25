/* Chapter 24: securing the supply chain. */
(function () {
  'use strict';
  KTINFO.sheet('security-stages', { title: 'Checks at each stage', sub: 'The earlier, the cheaper. The later, the more real.', c: 'persimmon', blocks: [
    { title: 'From the idea to the running café', cols: [
      { title: '1. Idea', c: 'mustard', list: [['Threat modelling', 'four questions, half an hour'], ['Finds', 'missing thoughts, no scanner can do that']] },
      { title: '2. On the laptop', c: 'teal', list: [['Secret scan before the commit', 'Gitleaks, under a second'], ['Finds', 'keys, before they leave the house']] },
      { title: '3. Pull request', c: 'plum', list: [['Code and dependencies', 'Semgrep, Dependabot, Trivy'], ['Blocks', 'only what is new, severe and repairable']] },
      { title: '4. Build', c: 'lake', list: [['Scan the image, write papers', 'Trivy, Syft, Cosign'], ['Result', 'SBOM, signature, provenance']] },
      { title: '5. At the door', c: 'moss', list: [['The cluster checks', 'Kyverno, Pod Security'], ['Lets in', 'only signed images without root']] },
      { title: '6. In operation', c: 'rose', list: [['Scan what is running, every day', 'new holes in old images'], ['Watches', 'unusual connections, audit log']] }
    ] },
    { title: 'What does it cost to repair it here?', bars: [['Idea', 1, 'a sentence'], ['Laptop', 2, 'a minute'], ['Pull request', 5, 'an hour'], ['In operation', 40, 'days, and a letter to all guests']] },
    { title: 'Repair in this order', path: [['Is it already being attacked, and reachable?', 'yes: today', 'no: go on'], ['Is it severe, and is there a repair?', 'yes: this week', 'no: go on'], ['Does your program use it at all?', 'yes: with the next update', 'no: remove the package, or an exception with a date']] },
    { note: 'If a gate blocks too much, people build a way round it. Begin with little, and make it stricter each month.' }
  ] });

  KT3D.lab('sealed-crate-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      press: ['press', { x: -4.4, z: -0.9, s: 0.75, tag: 'release workflow' }], shelf: ['cabinet', { x: 0, z: -1.2, s: 0.75, tint: 'teal', tag: 'registry' }], gate: ['gate', { x: 3.4, z: -0.2, s: 0.9, tag: 'cluster' }], guard: ['guard', { x: 4.9, z: 0.9, ry: -0.7, tag: 'gatekeeper' }],
      box: ['t_container', { x: -4.4, z: 1.2, s: 0.95, tint: 'persimmon', tag: 'api:2.0.1', vis: 0 }], sbom: ['paper', { x: -5.3, y: 0.05, z: 2.1, s: 0.8, vis: 0, tag: 'list of ingredients' }], seal: ['t_seal', { x: -4.4, y: 0.95, z: 1.2, s: 1.1, tint: 'red', vis: 0, tag: 'signature' }], note: ['t_scroll', { x: -3.4, y: 0.05, z: 2.1, s: 0.9, vis: 0, tag: 'delivery note' }],
      thief: ['ben', { x: -0.9, z: 1.3, ry: 0.6, vis: 0, tint: 'grey', tag: 'stranger' }], fake: ['t_container', { x: 0.6, z: 1.3, s: 0.95, tint: 'persimmon', vis: 0, tag: 'api:2.0.1 (?)' }]
    },
    scenes: [
      { tab: 'Without papers', set: { box: { vis: 1, x: 0 } }, start: ['A crate in the registry', 'The label says "api:2.0.1". Everybody believes the label.'], steps: [
        { t: 'Exchanged at night', p: 'A stranger with a stolen password pushes another crate under the same name.', do: { thief: { vis: 1 }, box: { vis: 0 }, fake: { vis: 1, hop: 0.6 } } },
        { t: 'Right through the gate', p: 'The gatekeeper reads "api:2.0.1" and nods.', do: { fake: { x: 3.4, z: 0.9, hop: 0.3, tone: 'red' }, guard: { idle: 'nod' } }, pop: ['red', 'Foreign code in the cluster', 'A name proves nothing. Whoever may write to the registry can put anything under it.', 1, 'With three papers'] }
      ] },
      { tab: 'With three papers', start: ['Built in the pipeline', 'This time, the crate gets papers right at its birth.'], steps: [
        { t: 'What is inside?', p: 'The SBOM: 214 ingredients with their versions.', do: { box: { vis: 1, hop: 0.6 }, press: { idle: 'glow' }, sbom: { vis: 1 } } },
        { t: 'Seal and delivery note', p: 'The signature belongs to this content, to the last byte. The note says: commit a81f, release.yml, main.', do: { press: { idle: '' }, seal: { vis: 1, idle: 'glow' }, note: { vis: 1 } } },
        { t: 'Into the registry', p: 'The papers travel along, attached to the digest of the crate.', do: { seal: { idle: '', x: 0, z: 1.2 }, box: { x: 0, z: 1.2, hop: 0.4 }, sbom: { x: -0.9, z: 2.1 }, note: { x: 1, z: 2.1 } } },
        { t: 'The gatekeeper checks', p: 'Seal whole? Signed by our release workflow? Only then does the gate open.', do: { guard: { idle: 'nod' }, seal: { tone: 'green' }, gate: { tone: 'green' }, box: { x: 3.4, z: 0.9, hop: 0.3 } } }
      ] },
      { tab: 'The stranger returns', set: { fake: { vis: 1, x: 0.6 }, thief: { vis: 1 }, seal: { vis: 1, x: 0.6, z: 1.3, tint: 'grey', tag: 'signed by: stranger' } }, start: ['This time with a seal', 'The stranger has signed the crate properly. Everybody can do that.'], steps: [
        { t: 'At the gate', p: '"Signature valid", says the first check.', do: { fake: { x: 3.4, z: 1, hop: 0.3 }, seal: { x: 3.4, z: 1 } } },
        { t: 'Whose signature?', p: 'The gatekeeper expects "harbour/cafe, release.yml, main". This says something else.', do: { guard: { idle: 'shake' }, fake: { tone: 'red' }, gate: { tone: 'red' } }, pop: ['amber', 'Stay outside', 'Checking whether something is signed is not enough. What counts is by whom.', 1, 'With three papers'] }
      ] }
    ]
  });

  KT3D.lab('impostor-crate-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      org: ['house', { x: -4.1, z: -1, s: 1.15, tint: 'teal', tag: 'original project' }], fork: ['house', { x: -1.2, z: -1.3, s: 0.85, tint: 'grey', vis: 0, tag: 'fork of a stranger' }],
      store: ['cabinet', { x: 1.6, z: -1.2, s: 0.75, tint: 'mustard', tag: 'one common store', info: ['A common store', 'GitHub keeps the commits of a project and all its forks together. That saves space.'] }],
      good: ['t_container', { x: -4.1, z: 1.1, s: 0.8, tint: 'teal', tag: '4be1c0a  v2.1.0' }], bad: ['t_container', { x: -1.2, z: 1, s: 0.8, tint: 'plum', vis: 0, tag: '9d03e5c' }],
      pipe: ['machine', { x: 4.6, z: -0.6, s: 0.8, tag: 'your pipeline' }], key: ['key', { x: 4.6, y: 0.05, z: 1.4, s: 1.3, tag: 'secrets' }], lock: ['ledger', { x: 3.1, z: 1.9, s: 0.9, vis: 0, tag: 'actions.lock' }], st: ['ben', { x: -0.1, z: 1.8, s: 0.9, vis: 0, tint: 'grey', tag: 'stranger' }]
    },
    scenes: [
      { tab: 'A moved tag', start: ['uses: scan-image@v2', 'A tag is a sticker. It can be moved.'], steps: [
        { t: 'The project is taken over', p: 'With a stolen password, a stranger puts the sticker "v2" on another crate.', do: { st: { vis: 1, x: -3, z: 1.8 }, bad: { vis: 1, x: -4.1, z: 1.1, tag: '9d03e5c  v2' }, good: { x: -5.2, z: 1.9, tag: '4be1c0a' } } },
        { t: 'Your next run', p: 'You have changed nothing. The pipeline fetches "v2", and gets the wrong crate.', do: { bad: { x: 4.6, z: 0.5, hop: 0.6, tone: 'red' }, key: { idle: 'shake', tone: 'red' } }, pop: ['red', 'Secrets stolen', 'So: use the commit number instead of the tag. It cannot be moved.', 1, 'An impostor'] }
      ] },
      { tab: 'An impostor', set: { fork: { vis: 1 }, bad: { vis: 1 }, st: { vis: 1 } }, start: ['uses: scan-image@9d03e5c  # v2.1.0', 'Pinned to a number. Now nothing can happen?'], steps: [
        { t: 'A fork', p: 'The stranger copies the project and creates a poisoned commit there: 9d03e5c.', do: { st: { idle: 'nod' }, bad: { idle: 'glow' } } },
        { t: 'Into the common store', p: 'Because the store is shared, the number can be reached under the name of the original too.', do: { bad: { x: 1.6, z: 0.4, hop: 0.6, idle: '' }, store: { idle: 'shake' } } },
        { t: 'A friendly pull request', p: '"Use the correct pin". You see a number and "# v2.1.0". Looks tidy. Merged.', do: { bad: { x: 4.6, z: 0.5, hop: 0.6, tone: 'red' }, key: { idle: 'shake', tone: 'red' } }, pop: ['red', 'Right number, wrong origin', 'The number guarantees that it is always the same code. It does not say whose.', 2, 'With a lockfile'] }
      ] },
      { tab: 'With a lockfile', set: { fork: { vis: 1 }, bad: { vis: 1, x: 1.6, z: 0.4 }, lock: { vis: 1 } }, start: ['Now the register checks', 'It contains for each action: tag, commit, owner, repository.'], steps: [
        { t: 'The impostor is checked', p: 'Is 9d03e5c in the history of the original? No, only in a fork.', do: { bad: { x: 3.1, z: 0.5, hop: 0.3, tone: 'red', idle: 'shake' }, lock: { tone: 'red', idle: 'glow' } } },
        { t: 'Refused before the start', p: 'The run does not begin at all. The secrets have not even been handed out.', do: { bad: { vis: 0 }, lock: { idle: '', tone: 'none' }, key: { tone: 'green' } } },
        { t: 'The real one may enter', p: '4be1c0a belongs to v2.1.0 of the original, and is in the register.', do: { good: { x: 4.6, z: 0.5, hop: 0.6 }, lock: { tone: 'green' }, pipe: { idle: 'nod' } } }
      ] }
    ]
  });
})();
