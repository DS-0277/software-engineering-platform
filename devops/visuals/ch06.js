/* Chapter 6: continuous integration. */
(function () {
  'use strict';
  KT3D.lab('inspection-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      belt: ['belt', { x: 0, z: 0.2, s: 1.5, tag: 'the pipeline', info: ['The pipeline', 'The same checks in the same order for every change.'] }],
      dev: ['ann', { x: -4.7, z: 1.2, ry: 0.8, tag: 'a developer', info: ['The developer', 'Merges a small change, at least once a day.'] }],
      c1: ['t_lamp', { x: -2, y: 1.25, z: -0.55, s: 1.7, tint: 'grey', tag: 'lint', info: ['The linter', 'Seconds. Finds typing mistakes and unused variables.'] }],
      c2: ['t_lamp', { x: 0, y: 1.25, z: -0.55, s: 1.7, tint: 'grey', tag: 'tests', info: ['The tests', 'Does it still calculate what it should?'] }],
      c3: ['t_lamp', { x: 2, y: 1.25, z: -0.55, s: 1.7, tint: 'grey', tag: 'build', info: ['The build', 'Makes the finished package.'] }],
      box: ['crate', { x: -4, y: 0, z: 0.4, s: 0.7, tint: 'teal', tag: 'a small change', info: ['The change', 'Small, so that a mistake is easy to find.'] }],
      main: ['t_ship', { x: 4.4, z: -1.6, s: 0.9, tint: 'moss', tag: 'main: green', tone: 'green', info: ['main', 'The state everybody builds on. It always works.'] }],
      ben: ['ben', { x: 3.6, z: 1.7, ry: -0.7, tag: 'a colleague', info: ['A colleague', 'Starts from main in the morning and trusts it.'] }]
    },
    scenes: [
      { tab: 'A good change', start: ['Ready to merge', 'A small change waits at the beginning of the line.'], steps: [
        { t: 'The linter', p: 'Ten seconds, green.', do: { box: { x: -2, y: 0.75, z: 0.2, hop: 0.6 }, c1: { tint: 'green' } } },
        { t: 'The tests', p: 'One minute, green.', do: { box: { x: 0 }, c2: { tint: 'green' } } },
        { t: 'The build', p: 'Everything fits together.', do: { box: { x: 2 }, c3: { tint: 'green' } } },
        { t: 'Into main', p: 'The colleague can use it a few minutes later.', do: { box: { x: 4.4, y: 0.6, z: -1.4, hop: 1 }, main: { idle: 'bob' }, ben: { idle: 'nod' } } }
      ] },
      { tab: 'A mistake', set: { box: { tint: 'rose', tag: 'a change with a mistake' } }, start: ['Everybody makes mistakes', 'The question is when you notice.'], steps: [
        { t: 'The linter', p: 'Fine. It cannot find everything.', do: { box: { x: -2, y: 0.75, z: 0.2, hop: 0.6 }, c1: { tint: 'green' } } },
        { t: 'The tests', p: 'Red: five buns are suddenly more expensive than six.', do: { box: { x: 0 }, c2: { tint: 'red', idle: 'glow' } }, out: 'AssertionError: 450 !== 45' },
        { t: 'Back to the developer', p: 'After one minute. The change is still fresh in the mind, and main never noticed anything.', do: { box: { x: -4, y: 0, z: 0.6, hop: 0.5, tag: 'one line to repair' }, dev: { idle: 'nod' } } }
      ] },
      { tab: 'No checks', set: { c1: { vis: 0 }, c2: { vis: 0 }, c3: { vis: 0 }, belt: { tag: 'no checks' }, box: { tint: 'rose', tag: 'a change with a mistake' } }, start: ['"We have no time for tests"', 'The change goes straight through.'], steps: [
        { t: 'Straight into main', p: 'It takes no time at all.', do: { box: { x: 4.4, y: 0.6, z: -1.4, hop: 1.2 } } },
        { t: 'Everybody is stuck', p: 'The colleague starts from a broken main and looks for the mistake in the own work, for hours.', do: { main: { idle: 'shake', tag: 'main: red', tone: 'red' }, ben: { idle: 'shake', tag: 'what did I do?' } }, pop: ['red', 'Flow broken: main is red', 'One minute saved, and a day lost by the whole team.', 1, 'See it with checks'] }
      ] }
    ]
  });

  KT3D.lab('pyramid-3d', {
    set: 'dock', view: { pitch: 0.4 },
    actors: {
      l1: ['t_box', { x: 0, y: 0, z: -0.7, sx: 3, sz: 1.9, tint: 'teal', tag: 'static checks: seconds', info: ['Static checks', 'Linter, types, search for passwords. They look at the code without running it.'] }],
      l2: ['t_box', { x: 0, y: 0.7, z: -0.7, sx: 2.2, sz: 1.6, tint: 'moss', tag: 'unit tests: 1 minute', info: ['Unit tests', 'Hundreds of them. Each checks one function.'] }],
      l3: ['t_box', { x: 0, y: 1.4, z: -0.7, sx: 1.5, sz: 1.3, tint: 'mustard', tag: 'integration: 4 minutes', info: ['Integration tests', 'Dozens. The API with a real database.'] }],
      l4: ['t_box', { x: 0, y: 2.1, z: -0.7, sx: 0.8, sz: 1, tint: 'persimmon', tag: 'end-to-end: 8 minutes', info: ['End-to-end tests', 'A handful. A robot orders a bun in a real browser.'] }],
      bug: ['t_ball', { x: -4.6, y: 0.2, z: 1.2, s: 1.4, tint: 'red', tag: 'a mistake', info: ['A mistake', 'Where will it be caught?'] }],
      clock: ['clock', { x: 4.4, z: 0.6, tag: '0 s', info: ['Time until the answer', 'The earlier, the cheaper.'] }],
      dev: ['ann', { x: -4.9, z: -0.5, ry: 0.8, tag: 'waits for an answer' }]
    },
    scenes: [
      { tab: 'Unused variable', start: ['A small slip', 'A variable was renamed, and one place was forgotten.'], steps: [
        { t: 'Caught at the bottom', p: 'The linter sees it without running anything.', do: { bug: { x: -1.9, y: 0.7, z: 0.3, hop: 0.6 }, l1: { idle: 'glow' }, clock: { tag: '8 s', tone: 'green' }, dev: { idle: 'nod' } } }
      ] },
      { tab: 'Wrong discount', start: ['The code is tidy and wrong', 'The linter has nothing to complain about.'], steps: [
        { t: 'Past the linter', p: 'It cannot know what a discount should be.', do: { bug: { x: -2, y: 0.7, z: 0.3, hop: 0.6 }, clock: { tag: '10 s' } } },
        { t: 'Caught by a unit test', p: 'Five pieces must cost 45, not 50.', do: { bug: { x: -1.4, y: 1.25, z: 0.3, hop: 0.5 }, l2: { idle: 'glow' }, clock: { tag: '1 min', tone: 'green' } } }
      ] },
      { tab: 'Wrong column name', start: ['Only the database knows', 'The query asks for a column that does not exist.'], steps: [
        { t: 'Past linter and unit tests', p: 'They never saw a real database.', do: { bug: { x: -1.3, y: 1.3, z: 0.3, hop: 0.8 }, clock: { tag: '1 min' } } },
        { t: 'Caught by the integration test', p: 'A real PostgreSQL says: column "dihs" does not exist.', do: { bug: { x: -0.9, y: 1.85, z: 0.2, hop: 0.5 }, l3: { idle: 'glow' }, clock: { tag: '5 min', tone: 'green' } } }
      ] },
      { tab: 'Upside down', set: { l1: { sx: 0.8, y: 2.1, tag: 'static checks: none' }, l2: { sx: 1.5, y: 1.4, tag: 'unit tests: a few' }, l3: { sx: 2.2, y: 0.7, tag: 'integration: some' }, l4: { sx: 3, y: 0, tag: 'end-to-end: everything' } }, start: ['Everything in the browser', 'This team has 300 browser tests and little else.'], steps: [
        { t: 'The same small slip', p: 'It is found, but only by a browser test that says "button not found".', do: { bug: { x: -1.9, y: 0.7, z: 0.3, hop: 0.6 }, clock: { tag: '55 min', tone: 'red', idle: 'shake' }, dev: { tag: 'went home', idle: 'shake' } }, pop: ['red', 'Flow broken: an hour for a typing mistake', 'Slow, shaky, and the message does not say where the mistake is. Move the checks down.', 0, 'See the other way'] }
      ] }
    ]
  });

  KT3D.lab('borrowed-key-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      job: ['bot', { x: -3.6, z: 0.2, tag: 'the deploy job', info: ['The job', 'It must copy the website into the cloud.'] }],
      chest: ['chest', { x: -4.4, z: -1.5, s: 0.9, tag: 'stored secrets', info: ['The settings of the repository', 'A key in here is valid until somebody remembers to change it.'] }],
      hub: ['t_hut', { x: -0.4, z: -1.7, s: 1.5, tint: 'plum', tag: 'GitHub', info: ['GitHub', 'It knows which repository, branch and environment a job belongs to, and signs a statement about it.'] }],
      iam: ['guard', { x: 2.2, z: -0.9, ry: -0.6, tag: 'the cloud’s sign-in', info: ['The sign-in of the cloud', 'It compares the statement with a trust rule.'] }],
      gate: ['gate', { x: 3.7, z: 0.1, tag: 'the website' }],
      key: ['key', { x: -4.4, y: 0.8, z: -1.1, s: 1.3, vis: 0, tag: 'key, valid 5 years', info: ['A stored key', 'Whoever copies it can use it from anywhere.'] }],
      tok: ['t_scroll', { x: -0.4, y: 1.5, z: -0.8, s: 1, vis: 0, tint: 'cream', tag: 'signed statement', info: ['The statement (token)', 'repository harbour/cafe, environment production. Valid for some minutes.'] }],
      temp: ['key', { x: 2.2, y: 1, z: -0.1, s: 1.1, vis: 0, tint: 'moss', tag: 'key, valid 1 hour', info: ['A borrowed key', 'Made for this job. It melts by itself.'] }],
      thief: ['cleo', { x: 0.4, z: 2, vis: 0, ry: -0.5, tag: 'a stranger', tone: 'red' }]
    },
    scenes: [
      { tab: 'Stored key', code: 'aws-access-key-id: ${{ secrets.AWS_KEY_ID }}\naws-secret-access-key: ${{ secrets.AWS_KEY }}', set: { key: { vis: 1 } }, start: ['A key in the drawer', 'It was made three years ago and works every day.'], steps: [
        { t: 'The job takes it', p: 'It opens the gate. Everything seems fine.', line: [1, 2], do: { key: { x: -2.9, y: 1, z: 0.6, hop: 0.6 }, gate: { ry: 0 } } },
        { t: 'One careless action', p: 'A step that nobody checked sends the key out into the world.', do: { thief: { vis: 1 }, key: { x: 0.4, y: 1.5, z: 1.6, hop: 1.2, tag: 'a copy' } } },
        { t: 'Months later', p: 'The key still works, from any place.', do: { thief: { x: 3, z: 1, idle: 'nod' }, key: { x: 3.1, y: 1.4, z: 0.8 }, gate: { ry: -1.1, idle: 'shake', tag: 'open for strangers', tone: 'red' } }, pop: ['red', 'Flow broken: the key was stolen', 'It is valid for years, and nobody notices that there are two of them.', 1, 'Use a borrowed key'] }
      ] },
      { tab: 'Borrowed key', code: 'permissions:\n  id-token: write\nsteps:\n  - uses: aws-actions/configure-aws-credentials@v5\n    with:\n      role-to-assume: arn:…:role/cafe-deploy', set: { chest: { tag: 'empty' } }, start: ['Nothing in the drawer', 'The job has no key. It has to ask for one.'], steps: [
        { t: 'Who am I?', p: 'GitHub writes a signed statement about this one job.', line: [2], do: { tok: { vis: 1 }, hub: { idle: 'glow' } } },
        { t: 'Show it', p: 'The job hands the statement to the cloud.', line: [4], do: { tok: { x: 1.6, y: 1.2, z: 0, hop: 0.6 }, hub: { idle: '' }, iam: { idle: 'nod' } } },
        { t: 'Compare with the rule', p: 'The rule says: only the repository harbour/cafe, only the environment production. It fits.', line: [6], do: { iam: { idle: 'glow', tag: 'fits', tone: 'green' }, temp: { vis: 1 } } },
        { t: 'Deploy', p: 'The key opens the gate for this job.', do: { temp: { x: 3.1, y: 1.1, z: 0.8, hop: 0.5 }, job: { x: 2.9, z: 1.4 }, gate: { ry: -1.1 }, tok: { vis: 0 }, iam: { idle: '' } } },
        { t: 'Melted', p: 'An hour later the key is worthless. There is nothing left to steal.', do: { temp: { vis: 0 }, gate: { ry: 0 }, job: { x: -3.6, z: 0.2 } } }
      ] },
      { tab: 'A stranger asks', set: { chest: { tag: 'empty' }, thief: { vis: 1, x: -1.4, z: 1.2 } }, start: ['Another repository tries', 'It also belongs to GitHub, so it gets a statement too.'], steps: [
        { t: 'An honest statement', p: 'GitHub signs what is true: this is the repository stranger/tools.', do: { tok: { vis: 1, x: 1.2, y: 1.2, z: 0.4, hop: 0.8, tag: 'repository stranger/tools' } } },
        { t: 'It does not fit', p: 'The trust rule names another repository. No key.', do: { iam: { idle: 'shake', tag: 'does not fit', tone: 'red' }, thief: { x: -1.8, z: 2, idle: 'shake' }, tok: { vis: 0 } } }
      ] }
    ]
  });

  KTINFO.sheet('runners-info', { title: 'Which runner does the job?', sub: 'Three kinds of machines behind the same workflow file.', c: 'teal', blocks: [
    { cards: [
      { op: 'ubuntu-latest', title: 'Hosted', text: 'GitHub starts a fresh machine and throws it away afterwards.', res: 'Start here', c: 'teal' },
      { op: 'a runner group', title: 'Hosted and large', text: 'More processors, a fixed address or a graphics card. More expensive per minute.', res: 'For heavy builds', c: 'lake' },
      { op: '[self-hosted, …]', title: 'Your own', text: 'Your machine, your network, your updates.', res: 'When you must', c: 'persimmon' }
    ] },
    { title: 'What each one asks of you', head: ['Question', 'Hosted', 'Hosted and large', 'Your own'], table: [
      ['Who installs updates?', 'GitHub', 'GitHub', 'You'],
      ['Fresh for every job?', 'Always', 'Always', 'Only if you build it that way'],
      ['Reaches your internal systems?', 'No', 'With a private network link', 'Yes'],
      ['For public repositories?', 'Yes, and free', 'Yes, paid', 'Never'],
      ['Many jobs at once?', 'Up to your plan’s limit', 'Up to your limit', 'As many as you build']
    ] },
    { title: 'Your own, but safe', flow: [['A job waits', 'GitHub reports it to the controller in your cluster.'], ['A fresh pod starts', 'With nothing from earlier jobs inside.'], ['One job', 'It does its work with few rights.'], ['Gone', 'The pod is deleted, whatever happened in it.']] },
    { note: 'A runner executes other people’s code. Treat it as a stranger’s machine, even if it is yours.' }
  ] });
})();
