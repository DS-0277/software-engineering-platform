/* Chapter 7: artifacts and continuous delivery. */
(function () {
  'use strict';
  KT3D.lab('three-docks-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      press: ['press', { x: -4.2, z: -1.2, s: 0.75, tag: 'the build', info: ['The build', 'Turns the code into an artifact, here a container image.'] }],
      store: ['cubby', { x: -2.3, z: -1.6, s: 1.3, tag: 'registry', info: ['The registry', 'Keeps every artifact under its digest.'] }],
      d1: ['pier', { x: -0.4, z: 0.6, s: 0.6, tag: 'test' }], d2: ['pier', { x: 1.9, z: 0.6, s: 0.6, tag: 'staging' }], d3: ['pier', { x: 4.2, z: 0.6, s: 0.6, tag: 'production', tone: 'teal' }],
      a: ['t_box', { x: -4.2, y: 0.3, z: 0.2, s: 0.8, tint: 'persimmon', vis: 0, tag: 'sha256:9f2c', info: ['The artifact', 'The digest is calculated from the content. One changed byte gives another digest.'] }],
      b: ['t_box', { x: -4.2, y: 0.3, z: 0.2, s: 0.8, tint: 'mustard', vis: 0, tag: 'sha256:41aa' }],
      c: ['t_box', { x: -4.2, y: 0.3, z: 0.2, s: 0.8, tint: 'rose', vis: 0, tag: 'sha256:c07e' }],
      chk: ['ann', { x: 0.7, z: 1.9, ry: 0.3, tag: 'the tests' }],
      guest: ['ben', { x: 4.4, z: 2, ry: -0.4, tag: 'a guest' }]
    },
    scenes: [
      { tab: 'Build once', start: ['One commit', 'It will become one artifact.'], steps: [
        { t: 'Build', p: 'The pipeline packs the code once and puts it into the registry.', do: { press: { idle: 'nod' }, a: { vis: 1, x: -2.3, y: 1.4, z: -1.4, hop: 0.6 } } },
        { t: 'Test', p: 'The tests check exactly this crate.', do: { press: { idle: '' }, a: { x: -0.4, y: 0.42, z: 0.6, hop: 1 }, chk: { idle: 'nod' } } },
        { t: 'Staging', p: 'The same crate, the same digest. Only the settings around it are different.', do: { a: { x: 1.9, hop: 0.7 }, chk: { x: 2.9 } } },
        { t: 'Production', p: 'What the guest gets is what was tested, byte for byte.', do: { a: { x: 4.2, hop: 0.7 }, chk: { idle: '' }, guest: { idle: 'nod' } } }
      ] },
      { tab: 'Build three times', start: ['Every dock packs its own', 'The same commit, three builds on three days.'], steps: [
        { t: 'For the test', p: 'The first crate passes all tests.', do: { a: { vis: 1, x: -0.4, y: 0.42, z: 0.6, hop: 1 }, chk: { idle: 'nod' } } },
        { t: 'For staging', p: 'Built again a day later. A dependency has a new version meanwhile, so it is another crate.', do: { b: { vis: 1, x: 1.9, y: 0.42, z: 0.6, hop: 1 } } },
        { t: 'For production', p: 'And once more. Nobody has ever tested this one.', do: { c: { vis: 1, x: 4.2, y: 0.42, z: 0.6, hop: 1, idle: 'shake' }, guest: { idle: 'shake', tag: 'it does not work', tone: 'red' }, chk: { idle: '', tag: 'but the tests were green' } }, pop: ['red', 'Flow broken: untested build', 'Three builds, three digests. The green light belonged to a different crate.', 0, 'Build once'] }
      ] }
    ]
  });

  var boats = function (n) { return ['t_boat', { x: -4.6, z: 0.3 + n * 0.9, s: 0.5, tint: ['persimmon', 'mustard', 'rose'][n], ry: 1.57, tag: n === 1 ? 'guests' : '', info: ['Guests', 'Each boat stands for a third of the requests.'] }]; };
  KT3D.lab('piers-3d', {
    set: 'bay', view: { pitch: 0.5 },
    actors: {
      old1: ['t_raft', { x: 2.2, z: -1.6, s: 0.7, tint: 'lake', tag: 'version 1', info: ['The old version', 'Known and trusted.'] }],
      old2: ['t_raft', { x: 2.2, z: 0, s: 0.7, tint: 'lake', tag: 'version 1' }],
      old3: ['t_raft', { x: 2.2, z: 1.6, s: 0.7, tint: 'lake', tag: 'version 1' }],
      new1: ['t_raft', { x: 4.6, z: -1.6, s: 0.7, tint: 'moss', vis: 0, tag: 'version 2', info: ['The new version', 'Green in all tests. But only real guests show everything.'] }],
      new2: ['t_raft', { x: 4.6, z: 0, s: 0.7, tint: 'moss', vis: 0, tag: 'version 2' }],
      new3: ['t_raft', { x: 4.6, z: 1.6, s: 0.7, tint: 'moss', vis: 0, tag: 'version 2' }],
      pilot: ['signpost', { x: -0.6, z: -1.2, s: 0.9, tag: 'traffic', info: ['The traffic control', 'A proxy or a gateway. It decides which version answers which request.'] }],
      g0: boats(0), g1: boats(1), g2: boats(2),
      gauge: ['gauge', { x: -3.4, z: -1.9, s: 0.7, tag: 'errors 0.2 %', info: ['The measurement', 'The new version is compared with the old one, at the same time.'] }]
    },
    scenes: [
      { tab: 'Rolling', set: { g0: { x: 0.6, z: -1.6 }, g1: { x: 0.6, z: 0 }, g2: { x: 0.6, z: 1.6 } }, start: ['Three copies of version 1', 'Each serves a third of the guests.'], steps: [
        { t: 'Replace the first', p: 'It is taken out, updated, and put back when it answers.', do: { old1: { tint: 'moss', tag: 'version 2', hop: 0.4 } } },
        { t: 'Then the second', p: 'Both versions work side by side for a while. They must tolerate each other.', do: { old2: { tint: 'moss', tag: 'version 2', hop: 0.4 } } },
        { t: 'And the last', p: 'Nobody noticed anything, and no extra machines were needed.', do: { old3: { tint: 'moss', tag: 'version 2', hop: 0.4 }, pilot: { idle: 'glow' } } }
      ] },
      { tab: 'Blue-green', set: { g0: { x: 0.6, z: -1.6 }, g1: { x: 0.6, z: 0 }, g2: { x: 0.6, z: 1.6 } }, start: ['Blue is live', 'All guests are on version 1.'], steps: [
        { t: 'Build green beside it', p: 'A complete second set. No guest is there yet, so you can test it in peace.', do: { new1: { vis: 1 }, new2: { vis: 1 }, new3: { vis: 1 } } },
        { t: 'Switch', p: 'All traffic changes over in one moment.', do: { g0: { x: 3.4, z: -2.6 }, g1: { x: 3.4, z: 0.8 }, g2: { x: 3.4, z: 2.5 }, pilot: { ry: 0.9, idle: 'glow', tag: 'traffic: green' } } },
        { t: 'Something is wrong?', p: 'Blue is still running. Switch back, and it is over within seconds.', do: { g0: { x: 0.6, z: -1.6 }, g1: { x: 0.6, z: 0 }, g2: { x: 0.6, z: 1.6 }, pilot: { ry: 0, idle: '', tag: 'traffic: blue' } } }
      ] },
      { tab: 'Canary, bad version', set: { g0: { x: 0.6, z: -1.6 }, g1: { x: 0.6, z: 0 }, g2: { x: 0.6, z: 1.6 } }, start: ['A small part first', 'The new version has a mistake that no test has found.'], steps: [
        { t: 'Ten percent', p: 'A few guests go to version 2. Everybody else notices nothing.', do: { new1: { vis: 1, tag: 'version 2: 10 %' }, g0: { x: 3.4, z: -2.6 }, pilot: { idle: 'glow' } } },
        { t: 'Compare', p: 'The old version has 0.2 percent errors, the new one 6 percent. The limit was 1 percent.', do: { gauge: { idle: 'shake', tag: 'errors 6 %', tone: 'red' }, new1: { idle: 'shake', tone: 'red' } } },
        { t: 'The brake', p: 'The pipeline sends everybody back by itself, then calls a person.', do: { g0: { x: 0.6, z: -1.6 }, new1: { vis: 0 }, gauge: { idle: '', tag: 'errors 0.2 %', tone: 'green' }, pilot: { idle: '' } } }
      ] },
      { tab: 'All at once', set: { g0: { x: 0.6, z: -1.6 }, g1: { x: 0.6, z: 0 }, g2: { x: 0.6, z: 1.6 } }, start: ['The brave way', 'Stop the old version, start the new one, hope.'], steps: [
        { t: 'Everybody waits', p: 'For a minute, nobody is there.', do: { old1: { vis: 0 }, old2: { vis: 0 }, old3: { vis: 0 }, g1: { idle: 'shake' }, gauge: { tag: 'errors 100 %', tone: 'red' } } },
        { t: 'And then the same mistake', p: 'It hits all guests, and the old version is no longer running.', do: { new1: { vis: 1, x: 2.2, idle: 'shake' }, new2: { vis: 1, x: 2.2, idle: 'shake' }, new3: { vis: 1, x: 2.2, idle: 'shake' }, gauge: { tag: 'errors 6 %', idle: 'shake' } }, pop: ['red', 'Flow broken: everybody is hit', 'The same mistake as before. The strategy decides how many guests feel it.', 2, 'See the canary'] }
      ] }
    ]
  });

  KTINFO.sheet('two-cds-info', { title: 'The two CDs', sub: 'One pipeline, one difference: who opens the last gate.', c: 'persimmon', blocks: [
    { cols: [
      { title: 'Continuous delivery', c: 'teal', list: [['Commit', 'Small and reviewed.'], ['Checks', 'All automatic.'], ['A person', 'Decides when it goes live.'], ['Production', 'The same artifact.']] },
      { title: 'Continuous deployment', c: 'persimmon', list: [['Commit', 'Small and reviewed.'], ['Checks', 'All automatic.'], ['Canary', 'The numbers decide.'], ['Production', 'Within the hour.']] }
    ] },
    { title: 'What you need first', head: ['', 'Delivery', 'Deployment'], table: [
      ['Tests you trust', 'Helpful', 'Indispensable'],
      ['Measurements after the release', 'Helpful', 'Indispensable'],
      ['An automatic way back', 'Good', 'Indispensable'],
      ['Feature flags', 'Practical', 'Needed for everything unfinished'],
      ['A person per release', 'Yes', 'No']
    ] },
    { title: 'Which one fits?', path: [
      ['Does a law or a contract demand an approval?', 'Delivery', 'Let the pipeline record who approved.'],
      ['Does the launch belong to a date?', 'Delivery, or a flag', 'Deploy early, switch on that day.'],
      ['Was the button pressed without looking, 100 times?', 'Deployment', 'The gate no longer checks anything.']
    ] },
    { note: 'Delivery is always worth it. Deployment is the next step, once your brake works by itself.' }
  ] });

  HARBOUR.pick('ten-minutes', {
    items: [
      { title: 'orders are failing', lang: 'text', code: '14:02  version 2.3.0 is live\n14:06  errors rise from 0.2 % to 9 %\n14:08  nobody knows why yet\ndatabase: unchanged', q: 'What do you do?', options: [['Go back to 2.2.0 now, then look for the reason', 'The old version fits the database, so going back is safe and quick.', true], ['Search first, going back would destroy the evidence', 'Logs and measurements stay. The guests do not.', false], ['Restart the servers', 'The version stays the same, and so does the mistake.', false]] },
      { title: 'a dropped column', lang: 'sql', code: '-- part of release 3.0\nALTER TABLE orders DROP COLUMN phone;\n\n-- version 2.9 reads this column', q: 'Version 3.0 shows wrong totals. What now?', options: [['Go back to 2.9', 'It would fail with every order: the column is gone.', false], ['Repair forward: release 3.0.1, and add contract steps only later next time', 'The way back was closed by the migration. That is why contracting waits.', true], ['Restore last night’s backup', 'All orders since then would be lost. Only for real emergencies.', false]] },
      { title: 'a closed hole', lang: 'text', code: 'release 1.8.2: closes a hole in the login\nthe hole is being used by attackers right now\nside effect: the logo is missing', q: 'The logo is missing on every page. Go back?', options: [['Yes, the page looks unprofessional', 'You would open the door for the attackers again.', false], ['No: stay, and repair the logo in 1.8.3', 'The small damage is the better one.', true], ['Switch the website off', 'Far too much for a missing picture.', false]] },
      { title: 'only one feature is broken', lang: 'json', code: '{\n  "gift-cards": { "percent": 100 },\n  "new-search": { "percent": 100 }\n}', q: 'Release 2.5 has ten changes. Only the new search fails. What is quickest?', options: [['Take the whole release back', 'Possible, but nine good changes would go too.', false], ['Set new-search to 0 percent', 'A flag takes back exactly one thing, in seconds.', true], ['Write a repair before lunch', 'Until then every search fails.', false]] },
      { title: 'emails to everybody', lang: 'text', code: '09:00  version 4.1 is live\n09:01  it sends "Your order is cancelled" to every guest\n09:02  1,200 emails sent, 30,000 waiting', q: 'What comes first?', options: [['Stop the worker that sends the emails', 'Stop the damage first. Sent emails cannot be called back, waiting ones can be held.', true], ['Go back to version 4.0', 'Right afterwards. The queue would go on sending meanwhile.', false], ['Write an email that explains it', 'Necessary, but when it is over.', false]] }
    ]
  });
})();
