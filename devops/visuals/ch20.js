/* Chapter 20: infrastructure as code. */
(function () {
  'use strict';
  KT3D.lab('harbour-blueprint-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      ann: ['ann', { x: -4.4, z: 1.9, ry: 0.5, tag: 'Ann' }], ben: ['ben', { x: 0.9, z: 1.9, ry: 0.4, tag: 'Ben' }],
      plan: ['board', { x: -4.6, z: 0, s: 0.9, vis: 0, tag: 'blueprint', info: ['The blueprint', 'One file for all harbours. It lies in Git.'] }],
      bot: ['bot', { x: -3, z: 1.7, s: 0.6, vis: 0, tag: 'OpenTofu', info: ['OpenTofu', 'Reads the blueprint, compares, and builds what is missing.'] }],
      r1: ['t_raft', { x: -1.5, z: 0.2, s: 1.25, tint: 'lake', tag: 'harbour 1' }], r2: ['t_raft', { x: 3.4, z: 0.2, s: 1.25, tint: 'moss', tag: 'harbour 2' }],
      a1: ['t_hut', { x: -2.3, y: 0.2, z: 0.1, s: 1.1, tint: 'persimmon', vis: 0 }], a2: ['t_box', { x: -1.2, y: 0.2, z: 0.1, s: 0.7, tint: 'teal', vis: 0 }], a3: ['t_barrel', { x: -0.5, y: 0.2, z: 0.4, s: 0.6, tint: 'mustard', vis: 0 }],
      b1: ['t_hut', { x: 2.6, y: 0.2, z: 0.1, s: 1.1, tint: 'persimmon', vis: 0 }], b2: ['t_box', { x: 3.7, y: 0.2, z: 0.1, s: 0.7, tint: 'plum', vis: 0 }], b3: ['t_barrel', { x: 4.4, y: 0.2, z: 0.4, s: 0.6, tint: 'mustard', vis: 0 }]
    },
    scenes: [
      { tab: 'By hand', start: ['Two harbours, by hand', 'Ann builds one, Ben the other. Both know "roughly" how.'], steps: [
        { t: 'Ann builds harbour 1', p: 'A hut, a crate, a barrel.', do: { ann: { x: -3.6, idle: 'nod' }, a1: { vis: 1, hop: 0.5 }, a2: { vis: 1, hop: 0.6 }, a3: { vis: 1, hop: 0.7 } } },
        { t: 'Ben builds harbour 2', p: 'From memory. The crate was purple, was it not? And was there anything else?', do: { ann: { idle: '' }, ben: { idle: 'nod' }, b1: { vis: 1, hop: 0.5 }, b2: { vis: 1, hop: 0.6 } } },
        { t: 'They behave differently', p: 'What works in one does not work in the other.', do: { ben: { idle: 'shake' }, b2: { tone: 'red', idle: 'shake', tag: 'different' } }, pop: ['red', 'A snowflake', 'The barrel is missing, and the crate has another colour. Nobody has noted it.', 1, 'With a blueprint'] }
      ] },
      { tab: 'With a blueprint', set: { plan: { vis: 1 }, bot: { vis: 1 } }, start: ['One blueprint for both', 'It says what should exist. Not how.'], steps: [
        { t: 'Read it, and build harbour 1', p: 'OpenTofu works out the steps by itself.', do: { plan: { idle: 'glow' }, bot: { idle: 'nod' }, a1: { vis: 1, hop: 0.5 }, a2: { vis: 1, hop: 0.6 }, a3: { vis: 1, hop: 0.7 } } },
        { t: 'Harbour 2 from the same file', p: 'Exactly the same, in the same time.', do: { bot: { x: 1.8, z: 1.7 }, ben: { x: 5.2, z: 1.9 }, b1: { vis: 1, hop: 0.5 }, b2: { vis: 1, hop: 0.6, tint: 'teal' }, b3: { vis: 1, hop: 0.7 } } },
        { t: 'Run it once more', p: 'Everything is already there. So nothing happens.', do: { bot: { idle: 'nod', tag: 'No changes.' }, plan: { idle: '' } } }
      ] },
      { tab: 'After the storm', set: { plan: { vis: 1 }, bot: { vis: 1 }, a1: { vis: 1 }, a2: { vis: 1 }, a3: { vis: 1 }, b1: { vis: 1 }, b2: { vis: 1, tint: 'teal' }, b3: { vis: 1 } }, start: ['A storm is coming', 'Both harbours are finished.'], steps: [
        { t: 'Harbour 2 is gone', p: 'The storm has taken everything.', do: { b1: { vis: 0 }, b2: { vis: 0 }, b3: { vis: 0 }, r2: { idle: 'shake', tone: 'red' }, ben: { idle: 'shake' } } },
        { t: 'Compare', p: 'Blueprint: six things. Reality: three. So three are missing.', do: { r2: { idle: '' }, bot: { idle: 'nod', tag: '3 to add' }, plan: { idle: 'glow' } } },
        { t: 'Rebuilt', p: 'Without anybody having to remember anything. Only the data comes from the backup.', do: { bot: { x: 1.8, idle: '', tag: 'OpenTofu' }, plan: { idle: '' }, r2: { tone: 'green' }, ben: { idle: '' }, b1: { vis: 1, hop: 0.5 }, b2: { vis: 1, hop: 0.6 }, b3: { vis: 1, hop: 0.7 } } }
      ] }
    ]
  });

  KT3D.lab('harbour-register-3d', {
    set: 'bay', view: { pitch: 0.42 },
    actors: {
      code: ['board', { x: -4.4, z: -0.4, s: 0.95, tag: 'code', info: ['The code', 'It says: there should be a boat called "api".'] }],
      reg: ['ledger', { x: -0.6, z: 0.2, s: 1.7, tag: 'state', info: ['The register', 'It notes: "api" is the boat with the number 61d494.'] }],
      boat: ['t_boat', { x: 3.9, z: -0.5, s: 1.2, tint: 'persimmon', tag: 'srv-61d494' }], boat2: ['t_boat', { x: 3.9, z: 1.5, s: 1.2, tint: 'plum', vis: 0, tag: 'srv-b7c2ff' }],
      ann: ['ann', { x: -2.9, z: 1.7, ry: 0.6, tag: 'Ann' }], ben: ['ben', { x: 1.2, z: 1.7, ry: -0.8, vis: 0, tag: 'Ben' }],
      lock: ['padlock', { x: -0.6, y: 1.55, z: 0.5, s: 1.3, tint: 'mustard', vis: 0, tag: 'locked' }]
    },
    scenes: [
      { tab: 'What it is for', start: ['Three things', 'The code, the register, the real boat.'], steps: [
        { t: 'The code wishes', p: '"There should be a boat named api, size medium."', do: { code: { idle: 'glow' } } },
        { t: 'The register connects', p: '"api is number 61d494. Size: small."', do: { code: { idle: '' }, reg: { idle: 'glow' } } },
        { t: 'The real boat is found', p: 'Now it is clear which one must be enlarged. That is the whole plan.', do: { reg: { idle: '' }, boat: { s: 1.5, idle: 'glow', tone: 'green' } } }
      ] },
      { tab: 'The page is missing', start: ['Somebody tore out a page', 'The register no longer knows the boat.'], steps: [
        { t: 'The page is gone', p: 'The state was deleted, or it only lay on a laptop.', do: { reg: { idle: 'shake', tone: 'red', tag: 'state: empty' } } },
        { t: 'So a new one is built', p: 'Code: one boat. Register: none. So one has to be created!', do: { boat2: { vis: 1, hop: 0.6, tone: 'red' }, ann: { idle: 'shake' } }, pop: ['red', 'Two boats, one name', 'The old one still exists, costs money, and holds the data. The guests use the new, empty one.', 0, 'What it is for'] },
        { t: 'Better: enter it again', p: 'An import block: "api is number 61d494". No boat is built.', do: { boat2: { vis: 0 }, reg: { idle: 'glow', tone: 'green', tag: 'state' }, ann: { idle: 'nod' } } }
      ] },
      { tab: 'Two at once', set: { ben: { vis: 1 } }, start: ['Ann and Ben both want to write', 'At the same moment.'], steps: [
        { t: 'Without a lock', p: 'Both read the same page, both write. The last one wins.', do: { ann: { idle: 'nod' }, ben: { idle: 'nod' }, reg: { idle: 'shake', tone: 'red' } }, pop: ['red', 'The register is mixed up', "Ann's boat was built, but it is in no register any more.", 0, 'What it is for'] },
        { t: 'With a lock', p: 'Ann is first, and locks it. Ben gets a message: who, since when.', do: { reg: { idle: 'glow', tone: 'green' }, lock: { vis: 1, hop: 0.4 }, ben: { idle: 'shake', x: 1.8 } } },
        { t: 'One after the other', p: 'Ann is finished, the lock opens. Now it is Ben\'s turn, with the new page.', do: { lock: { vis: 0 }, ann: { idle: '', x: -3.4 }, ben: { idle: 'nod', x: 1 }, reg: { idle: '' } } }
      ] }
    ]
  });

  HARBOUR.pick('spot-the-disaster', { items: [
    { title: 'Plan 1', lang: 'text', code: '  # harbour_server.web\n  #   will be updated\n  ~ "harbour_server" "web" {\n      ~ size = "small" -> "medium"\n    }\n\nPlan: 0 to add, 1 to change,\n      0 to destroy.', q: '"The website gets a bigger server." Approve it?', options: [['Yes: a change in place, nothing is destroyed', 'The sign ~ and "0 to destroy". Exactly what the title says.', true], ['No: servers must never be changed', 'A size can be changed while the thing stays the same.'], ['No: first tofu destroy', 'That would delete everything.']] },
    { title: 'Plan 2', lang: 'text', code: '  # harbour_database.orders\n  #   must be replaced\n-/+ "harbour_database" "orders" {\n      ~ id   = "db-77aa01" -> (new)\n      ~ name = "orders" -> "cafe-orders"\n               # forces replacement\n    }\n\nPlan: 1 to add, 0 to change,\n      1 to destroy.', q: '"I only gave the database a nicer name." Approve it?', options: [['Yes, it is only a name', 'Look at the first line, and at the last.'], ['Stop: the database with all orders would be deleted', 'This name cannot be changed. The new database would be empty.', true], ['Yes, the data moves along', 'Nothing moves. A new, empty database is created.']] },
    { title: 'Plan 3', lang: 'text', code: '  # harbour_server.api\n  #   has moved to\n  # module.api.harbour_server.this\n\n  # harbour_firewall.api\n  #   has moved to\n  # module.api.harbour_firewall.this\n\nPlan: 0 to add, 0 to change,\n      0 to destroy.', q: '"Tidied up: the server now stands in a module." Approve it?', options: [['Stop: two things are being moved', 'Only their addresses in the register change.'], ['Yes: only the addresses in the state change', 'Three times zero. The moved blocks have done their work.', true], ['Stop: a module needs a new server', 'With moved blocks, it does not.']] },
    { title: 'Plan 4', lang: 'text', code: '  # harbour_server.till[1]\n  #   must be replaced\n  # harbour_server.till[2]\n  #   will be destroyed\n  #   (index [2] is out of range)\n\nPlan: 1 to add, 1 to change,\n      2 to destroy.', q: '"The till in the north has closed, I removed it." There were three. Approve it?', options: [['Yes, one till goes', 'One should go. How many are affected?'], ['Stop: everything has moved up, and the open tills are hit', 'With count, the number is the name. Here you need for_each and moved.', true], ['Yes, count sorts it out', 'It does, but not in the way you want.']] },
    { title: 'Plan 5', lang: 'text', code: '  # harbour_firewall.db\n  #   will be updated\n  ~ "harbour_firewall" "db" {\n      ~ rule {\n            port   = 5432\n          ~ source = "10.20.0.0/16"\n                  -> "0.0.0.0/0"\n        }\n    }\n\nPlan: 0 to add, 1 to change,\n      0 to destroy.', q: '"So that I can reach it from home." Nothing is destroyed. Approve it?', options: [['Yes, zero to destroy', 'The number does not say whether something is wise.'], ['Stop: the database would be open to the whole internet', 'A harmless sign, a dangerous content. Read the values too.', true], ['Yes, there is a password', 'It will be tried out within minutes, thousands of times.']] },
    { title: 'Plan 6', lang: 'text', code: 'Note: Objects have changed\noutside of OpenTofu\n\n  # harbour_server.api\n  #   will be updated\n      ~ size = "large" -> "small"\n\nPlan: 0 to add, 1 to change,\n      0 to destroy.', q: '"I only corrected a comment." What is going on here?', options: [['OpenTofu is mistaken', 'It has compared, and found something.'], ['Somebody enlarged the server by hand, and the plan would shrink it again', 'Drift. First ask why, then either change the code or let it be undone.', true], ['The comment has changed the size', 'Comments change nothing.']] }
  ] });

  KT3D.lab('three-harbours-3d', {
    set: 'dock', view: { pitch: 0.45 },
    actors: {
      plan: ['board', { x: -4.7, z: 0, s: 0.95, tag: 'module', info: ['The common blueprint', 'What a harbour consists of. Used three times.'] }],
      ann: ['ann', { x: -4.6, z: 1.9, ry: 0.5, tag: 'Ann' }], ben: ['ben', { x: 0.6, z: 2, ry: -0.4, vis: 0, tag: 'Ben: review' }],
      bot: ['bot', { x: -3, z: 1.8, s: 0.62, tag: 'pipeline' }],
      r1: ['t_raft', { x: -1.9, z: 0, s: 0.95, tint: 'moss', tag: 'test' }], r2: ['t_raft', { x: 1.1, z: 0, s: 0.95, tint: 'mustard', tag: 'staging' }], r3: ['t_raft', { x: 4.2, z: 0, s: 1.1, tint: 'persimmon', tag: 'prod' }],
      h1: ['t_hut', { x: -1.9, y: 0.2, z: 0, s: 1, tint: 'teal' }], h2: ['t_hut', { x: 1.1, y: 0.2, z: 0, s: 1, tint: 'teal' }], h3: ['t_hut', { x: 3.7, y: 0.2, z: 0, s: 1.1, tint: 'teal' }], h4: ['t_hut', { x: 4.8, y: 0.2, z: 0, s: 1.1, tint: 'teal' }],
      sc: ['t_scroll', { x: -3, y: 1.7, z: 1.8, s: 1.1, vis: 0, tag: 'plan' }], odd: ['t_barrel', { x: 4.3, y: 0.2, z: 0.75, s: 0.6, tint: 'plum', vis: 0, tag: 'by hand' }],
      guard: ['guard', { x: 2.6, z: 1.9, ry: 0.6, vis: 0, tag: 'night watch' }]
    },
    scenes: [
      { tab: 'A change travels', start: ['Three harbours, three registers', 'The same blueprint, different sizes. Each has its own state.'], steps: [
        { t: 'Ann changes the blueprint', p: 'On a branch, with a pull request. Nothing is built yet.', do: { plan: { idle: 'glow' }, ann: { idle: 'nod' } } },
        { t: 'The pipeline shows a plan', p: 'For each harbour: what would happen? It is written as a comment.', do: { sc: { vis: 1, hop: 0.4 }, bot: { idle: 'nod' } } },
        { t: 'Ben reads code and plan', p: '"0 to destroy. Fine by me."', do: { ben: { vis: 1, idle: 'nod' } } },
        { t: 'First the test harbour', p: 'After the merge. If something breaks here, no guest notices.', do: { bot: { x: -1.9, z: 1.7, idle: '' }, sc: { x: -1.9, z: 1.7 }, h1: { tint: 'plum', hop: 0.4, tone: 'green' }, ben: { idle: '' }, plan: { idle: '' } } },
        { t: 'Then the other two', p: 'Exactly the plan that was approved.', do: { bot: { x: 3, z: 1.7 }, sc: { vis: 0 }, ben: { x: -0.4 }, h2: { tint: 'plum', hop: 0.4 }, h3: { tint: 'plum', hop: 0.5, tone: 'green' }, h4: { tint: 'plum', hop: 0.6 } } }
      ] },
      { tab: 'The night watch', set: { guard: { vis: 1 } }, start: ['Two in the morning', 'Every night, somebody compares the harbour with the blueprint.'], steps: [
        { t: 'During the day, by hand', p: 'Somebody quickly put a barrel there. It is in no plan.', do: { odd: { vis: 1, hop: 0.5 } } },
        { t: 'plan -detailed-exitcode', p: 'The watch finds it: exit code 2.', do: { guard: { x: 3.4, idle: 'shake' }, odd: { tone: 'red', idle: 'shake' } }, pop: ['amber', 'Drift', 'Either it belongs in the blueprint, or it goes. In the morning, somebody decides.', 2, 'One register for all'] }
      ] },
      { tab: 'One register for all', start: ['It seemed simpler', 'All three harbours in one state.'], steps: [
        { t: 'Ann tidies up in test', p: 'She wants to delete the test harbour.', do: { ann: { idle: 'nod' }, bot: { x: -1.9, z: 1.7 } } },
        { t: 'tofu destroy', p: 'And the register does not only contain test.', do: { h1: { vis: 0 }, h2: { vis: 0 }, h3: { vis: 0 }, h4: { vis: 0 }, r3: { tone: 'red', idle: 'shake' }, ann: { idle: 'shake' } }, pop: ['red', 'Production is gone', 'Separate states, and best of all separate accounts: then a mistake cannot reach that far.', 0, 'A change travels'] }
      ] }
    ]
  });

  KTINFO.sheet('iac-tools-info', { title: 'Tools for infrastructure', sub: 'The same idea: a goal, a comparison, a plan.', c: 'moss', blocks: [
    { title: 'Compare', head: ['Tool', 'You write', 'Clouds', 'State', 'Licence'], table: [
      ['OpenTofu', 'HCL', 'nearly all', 'you, can be encrypted', 'open (MPL)'],
      ['Terraform', 'HCL', 'nearly all', 'you, or its cloud service', 'BSL since 2023'],
      ['Pulumi', 'TypeScript, Python, Go …', 'nearly all', 'its service, or you', 'open (Apache)'],
      ['CloudFormation, CDK', 'YAML, or code', 'AWS', 'the cloud', 'service of AWS'],
      ['Bicep', 'its own language', 'Azure', 'the cloud', 'open (MIT)'],
      ['Crossplane', 'YAML', 'nearly all', 'Kubernetes', 'open (Apache)']] },
    { title: 'Which question leads where?', path: [
      ['Several clouds or services?', 'OpenTofu, Terraform', 'One language for all of them.'],
      ['Much logic, a team of developers?', 'Pulumi', 'Real loops, functions and tests.'],
      ['Only AWS, or only Azure?', 'CDK or Bicep', 'Close to the cloud, no state to look after.'],
      ['Everything lives in Kubernetes?', 'Crossplane', 'Infrastructure as objects, with a control loop.']] },
    { title: 'A short history', strip: [['2014', 'Terraform appears'], ['2018', 'Pulumi appears'], ['2023', 'New licence, OpenTofu begins'], ['2025', 'HashiCorp goes to IBM; CDKTF ends']] },
    { note: 'Whichever you take: read what will happen before it happens.' }
  ] });
})();
