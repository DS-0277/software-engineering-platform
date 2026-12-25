/* Chapter 1: what DevOps is. */
(function () {
  'use strict';
  var each = HARBOUR.each;
  KT3D.lab('wall-3d', {
    set: 'dock',
    actors: {
wall: ['t_box', { x: 0, y: 0.78, z: 0.2, ry: 1.5708, s: 1.05, tint: 'persimmon', tag: 'the wall', tagY: 1.4, info: ['The wall', 'Two teams, two goals. Work is thrown over it, and problems are thrown back.'] }],
      w1: ['t_box', { x: 0, z: -0.45, ry: 1.5708, s: 1.05, tint: 'clay' }], w2: ['t_box', { x: 0, z: 0.9, ry: 1.5708, s: 1.05, tint: 'mustard' }],
      dev: ['ann', { x: -4.4, z: 0.4, ry: 0.5, tag: 'Development', info: ['Development', 'Is asked for change: new features, soon.'] }],
      ops: ['ben', { x: 4.4, z: 0.4, ry: -0.5, tag: 'Operations', info: ['Operations', 'Is asked for calm: a site that never goes down.'] }],
      c1: ['t_parcel', { x: -3.2, z: 1.9, tint: 'mustard', vis: 0 }], c2: ['t_parcel', { x: -2.3, z: 1.9, tint: 'teal', vis: 0 }], c3: ['t_parcel', { x: -1.4, z: 1.9, tint: 'rose', vis: 0 }], c4: ['t_parcel', { x: -2.8, y: 0.8, z: 1.9, tint: 'plum', vis: 0 }], c5: ['t_parcel', { x: -1.9, y: 0.8, z: 1.9, tint: 'lake', vis: 0 }],
      site: ['machine', { x: 2.6, z: -1.2, tag: 'the live site', tone: 'teal', s: 0.9 }],
      bot: ['bot', { x: 0, z: -0.6, s: 0.8, vis: 0, info: ['Automation', 'Tests, packages and releases every change in the same way.'] }]
    },
    scenes: [
      { tab: 'With a wall', start: ['Two sides of the harbour', 'Development on the left, operations on the right. Press Next.'], steps: [
        { t: 'Changes pile up', p: 'A change is finished every week, but releasing is painful. So the finished work waits.', do: { c1: { vis: 1 }, c2: { vis: 1, wait: 0.3 }, c3: { vis: 1, wait: 0.5 }, c4: { vis: 1, wait: 0.7 }, c5: { vis: 1, wait: 0.9 } } },
        { t: 'Over the wall', p: 'On release day everything goes over at once. Operations has never seen any of it.', do: { c1: { x: 1.5, z: 1.9, hop: 2.6 }, c2: { x: 2.4, z: 1.9, hop: 2.6 }, c3: { x: 3.3, z: 1.9, hop: 2.6 }, c4: { x: 1.9, hop: 2.6 }, c5: { x: 2.8, hop: 2.6 }, dev: { tag: 'Development: done!' } } },
        { t: 'Something breaks', p: 'Five changes went out together. Which one stopped the orders?', do: { site: { idle: 'shake', tag: 'the live site: down', tone: 'red' }, c1: { idle: 'shake' }, c2: { idle: 'shake' }, c3: { idle: 'shake' }, c4: { idle: 'shake' }, c5: { idle: 'shake' } }, pop: ['red', 'Flow broken: orders fail', 'Five suspects, and the people who know them are on the other side of the wall.', 1, 'Take the wall away'] },
        { t: 'Everything comes back', p: 'Operations throws the whole release back. The good changes wait again, and next time everybody is more careful and even slower.', do: { c1: { x: -3.2, idle: '', hop: 2.6 }, c2: { x: -2.3, idle: '', hop: 2.6 }, c3: { x: -1.4, idle: '', hop: 2.6 }, c4: { x: -2.8, idle: '', hop: 2.6 }, c5: { x: -1.9, idle: '', hop: 2.6 }, site: { idle: '', tag: 'the live site: old version', tone: 'dark' }, dev: { tag: 'Development' }, ops: { tag: 'Operations: no more changes!' } } }
      ] },
      { tab: 'Without it', set: { wall: { vis: 0 }, w1: { vis: 0 }, w2: { vis: 0 }, bot: { vis: 1 }, c1: { vis: 1, x: -2.6, z: 1.4 }, dev: { tag: 'one team', x: -4 }, ops: { tag: 'one team', x: 4.2 } }, start: ['One team, one belt', 'Building and running are shared, and a machine does the repeated work.'], steps: [
        { t: 'One small change', p: 'The change leaves as soon as it is ready. Automation tests and packages it.', do: { c1: { x: 0, z: 0.6, hop: 0.5 }, bot: { arm: [1.4, 1.4], look: 0.3 } } },
        { t: 'Released the same day', p: 'It goes to the live site alone. Everybody watches the same numbers.', do: { c1: { x: 2.6, z: 0.3, hop: 0.8, s: 0.8 }, bot: { arm: [0, 0] }, site: { tag: 'the live site: new version', idle: 'glow' } } },
        { t: 'A change breaks something', p: 'The next one, the red one, has a mistake in it. It happens in every team.', do: { c1: { vis: 0 }, c3: { vis: 1, x: 2.6, z: 0.3, s: 0.8, tint: 'red' }, site: { idle: 'shake', tag: 'errors!', tone: 'red' } } },
        { t: 'One suspect, one undo', p: 'There is only one change that can have caused it. It goes back within minutes, and the author, who also runs the service, repairs it.', do: { c3: { x: -2.6, z: 1.4, hop: 1.6, s: 1 }, site: { idle: '', tag: 'the live site: fine again', tone: 'teal' }, ops: { arm: [2, 2] } } }
      ] }
    ]
  });
  var S = [[-4.6, -1.6], [-1.6, -2.3], [1.6, -2.3], [4.4, -1.6], [3.2, 1.4], [-3.2, 1.4]];
  function stop(i) { return { x: S[i][0], z: S[i][1] + 0.1, y: 0.16, hop: 0.7 }; }
  KT3D.lab('loop-3d', {
    set: 'dock', view: { pitch: 0.62, dist: 15 },
    actors: Object.assign(each(['p0', 'p1', 'p2', 'p3', 'p4', 'p5'], function (n, i) {
      return ['t_dish', { x: S[i][0], z: S[i][1], y: 0.03, s: 1.15, tint: ['mustard', 'persimmon', 'teal', 'lake', 'moss', 'plum'][i], tag: ['1 plan', '2 build', '3 test', '4 release', '5 run', '6 learn'][i], tagY: 0.95, info: [['Plan', 'Choose one small step worth making.'], ['Build', 'Write it and package it.'], ['Test', 'Machines check what used to work.'], ['Release', 'Bring it to the servers.'], ['Run', 'Keep it healthy and watch it.'], ['Learn', 'Use what you saw for the next plan.']][i] }];
    }), { box: ['t_parcel', { x: S[0][0], z: S[0][1] + 0.1, y: 0.16, tint: 'cream' }], clock: ['clock', { x: 0, z: -0.3, s: 1.1, tag: '0 hours', tagY: 1.5, info: ['The clock', 'It counts working and waiting. Users feel both.'] }], cat: ['cleo', { x: 5.4, z: 0.4, s: 0.8, ry: -0.8, tag: 'a guest', info: ['A guest', 'Does not care who is waiting for whom.'] }] }),
    scenes: [
      { tab: 'As it is today', start: ['One crate is one change', 'It has to travel around the whole loop. Watch the clock.'], steps: [
        { t: 'An idea', p: 'The bun price is wrong. The change waits for the planning meeting.', do: { clock: { tag: '16 h, of which work: 0' }, box: { idle: 'nod' } } },
        { t: 'Built in two hours', p: 'The work itself is quick.', do: { box: Object.assign(stop(1), { tint: 'persimmon', idle: '' }), clock: { tag: '18 h, of which work: 2' } } },
        { t: 'Waiting for test day', p: 'Tests are done by hand, every Tuesday.', do: { box: Object.assign(stop(2), { idle: 'nod', tint: 'grey' }), clock: { tag: '50 h, of which work: 4' } } },
        { t: 'Waiting for release day', p: 'Releases happen once in two weeks, so the crate stands on the quay.', do: { box: Object.assign(stop(3), { idle: 'nod' }), clock: { tag: '118 h, of which work: 5' } }, pop: ['red', 'Flow broken: standing still', '113 of 118 hours were waiting. The guest saw the wrong price all that time.', 1, 'Automate the tour'] }
      ] },
      { tab: 'Automated', set: { box: { tint: 'mustard' } }, start: ['The same change, the same work', 'This time machines carry the crate.'], steps: [
        { t: 'Planned at once', p: 'The team keeps its steps small, so there is always room for a small fix.', do: { clock: { tag: '1 h, of which work: 0' } } },
        { t: 'Built', p: 'Two hours, as before. Nobody types faster.', do: { box: Object.assign(stop(1), { tint: 'persimmon' }), clock: { tag: '3 h, of which work: 2' } } },
        { t: 'Tested by a machine', p: 'The tests start by themselves and take six minutes.', do: { box: Object.assign(stop(2), { tint: 'teal' }), clock: { tag: '3.1 h, of which work: 2.1' } } },
        { t: 'Released when it is ready', p: 'No release day. A finished change goes out.', do: { box: Object.assign(stop(3), { tint: 'lake' }), clock: { tag: '3.3 h, of which work: 2.3' } } },
        { t: 'Running, and watched', p: 'The new price is live, and a graph shows that orders keep coming in.', do: { box: Object.assign(stop(4), { tint: 'moss' }), cat: { idle: 'bob', tag: 'a happy guest' } } },
        { t: 'Learned', p: 'Why was the price wrong at all? The team adds a check. That is the next crate.', do: { box: Object.assign(stop(5), { tint: 'plum' }) } },
        { t: 'Round again', p: 'The loop turned in an afternoon instead of two weeks.', do: { box: Object.assign(stop(0), { tint: 'cream' }) } }
      ] }
    ]
  });
  HARBOUR.dials('dora-lab', {
    intro: 'These are rules of thumb, not a law of nature. They show in which direction each habit pushes the numbers.',
    controls: [
      { id: 'batch', label: 'Changes in one release', min: 1, max: 60, value: 40 },
      { id: 'test', label: 'Tests', options: [['none', 'By hand, sometimes'], ['some', 'Automatic, half of the app'], ['good', 'Automatic, the important parts']] },
      { id: 'rel', label: 'Releasing', options: [['hand', 'By hand, a whole evening'], ['script', 'A script, 30 minutes'], ['auto', 'A pipeline, 8 minutes']] },
      { id: 'undo', label: 'When it breaks', options: [['fix', 'Search the cause and write a fix'], ['back', 'Go back to the previous version']] }
    ],
    presets: [['Today', { batch: 40, test: 'none', rel: 'hand', undo: 'fix' }], ['After one year', { batch: 2, test: 'good', rel: 'auto', undo: 'back' }]],
    run: function (v) {
      var risk = { none: 0.05, some: 0.028, good: 0.013 }[v.test], fail = Math.min(0.9, 1 - Math.pow(1 - risk, v.batch) + { hand: 0.09, script: 0.04, auto: 0.01 }[v.rel]);
      var perWeek = Math.min(20 / v.batch, { hand: 0.5, script: 5, auto: 40 }[v.rel]), lead = 5 / perWeek * 8 / 2 + { none: 24, some: 6, good: 1 }[v.test] + { hand: 4, script: 0.5, auto: 0.2 }[v.rel];
      var mend = v.undo === 'back' ? { hand: 2, script: 0.6, auto: 0.15 }[v.rel] : 1 + v.batch * 0.22 + { hand: 4, script: 0.5, auto: 0.2 }[v.rel], rework = fail * (v.undo === 'back' ? 0.5 : 0.8);
      function h(x) { return x < 1 ? Math.round(x * 60) + ' min' : x < 16 ? x.toFixed(1) + ' h' : (x / 8).toFixed(1) + ' days'; }
      function c(b, g) { return b ? 'bad' : g ? 'good' : ''; }
      var r = { fail: fail, lead: lead, mend: mend, perWeek: perWeek };
      r.bars = [['Change lead time', lead, 100, h(lead), c(lead > 40, lead < 8)], ['Deployments a week', perWeek, 20, perWeek < 1 ? perWeek.toFixed(1) : String(Math.round(perWeek)), c(perWeek < 1, perWeek > 5)], ['Recovery time', mend, 14, h(mend), c(mend > 4, mend < 1)], ['Change fail rate', fail, 1, Math.round(fail * 100) + ' %', c(fail > 0.3, fail < 0.1)], ['Rework rate', rework, 1, Math.round(rework * 100) + ' %', c(rework > 0.25, rework < 0.08)]];
      r.note = v.batch > 20 && v.rel === 'auto' ? 'The pipeline is fast, but the big batch wastes it: finished changes wait for the others.' : v.batch < 5 && v.rel === 'hand' ? 'Tiny releases by hand: every evening is release evening. Automate first, then shrink the batch.' : v.batch < 5 && v.test === 'none' ? 'Small batches help even without tests, but one release in ' + Math.max(2, Math.round(1 / fail)) + ' still breaks.' : fail < 0.1 && lead < 8 ? 'Fast and stable at the same time. The two are not opposites.' : 'Try to lower the lead time and the fail rate together.';
      return r;
    },
    goals: [['Bring the change fail rate below 10 %', function (v, r) { return r.fail < 0.1; }], ['Recover in less than 20 minutes', function (v, r) { return r.mend < 0.34; }], ['Reach a lead time below 8 hours', function (v, r) { return r.lead < 8; }]]
  });
  KTINFO.sheet('roles-info', { title: 'Who does what', sub: 'Three hats around the same system. In a small team one person wears all of them.', c: 'teal', blocks: [
    { cards: [
      { op: 'DevOps', title: 'DevOps engineer', text: 'Makes delivery automatic: pipelines, containers, infrastructure as code. Asks: <b>how does a change get out safely?</b>', c: 'teal' },
      { op: 'SRE', title: 'Site reliability engineer', text: 'Makes running reliable: targets, monitoring, incidents, less manual work. Asks: <b>how reliable is reliable enough?</b>', c: 'persimmon' },
      { op: 'Platform', title: 'Platform engineer', text: 'Builds tools for other teams: templates, portals, paved paths. Asks: <b>how can teams help themselves?</b>', c: 'plum' }
    ] },
    { title: 'The same Monday, three views', head: ['What happens', 'DevOps', 'SRE', 'Platform'], table: [
      ['A new service is needed', 'Writes its pipeline', 'Agrees on its reliability target', 'Offers the template it starts from'],
      ['The site is slow', 'Checks the last deployment', 'Leads the search and the review', 'Checks the shared cluster'],
      ['Ten teams do the same by hand', 'Automates it for one team', 'Counts the hours it costs', 'Turns it into self-service']
    ] },
    { cols: [
      { title: 'Asking who', bad: 1, strip: [['Someone is blamed', 'Everybody feels better for a day.'], ['People hide mistakes', 'The next outage has no witnesses.'], ['The trap stays', 'Somebody else steps into it.']] },
      { title: 'Asking what made it possible', c: 'moss', strip: [['The trap is found', 'Two servers looked the same.'], ['The system is repaired', 'The prompt now shows where you are.'], ['Everybody learns', 'The review is shared with all teams.']] }
    ] },
    { note: 'Read the job description, not the title. And in every role: the team that builds it helps to run it.' }
  ] });
})();
