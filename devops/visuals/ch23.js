/* Chapter 23: reliability and incidents. */
(function () {
  'use strict';
  HARBOUR.dials('error-budget-dials', {
    intro: 'The café has 1 000 000 requests in 30 days. Half of the month is over.',
    controls: [
      { id: 's', label: 'SLO', options: ['99 %', '99.5 %', '99.9 %', '99.99 %'], value: '99.9 %' },
      { id: 'o', label: 'Complete outage so far', min: 0, max: 120, step: 2, value: 20, unit: ' min' },
      { id: 'e', label: 'Errors in normal operation', min: 0, max: 1, step: 0.01, value: 0.03, unit: ' %' },
      { id: 'r', label: 'Next release: risk', options: ['small, with a canary', 'large, to everybody at once'], value: 'small, with a canary' }
    ],
    run: function (v) {
      var a = 100 - parseFloat(v.s), total = a * 10000, out = v.o / 43200 * 1e6, small = v.e / 100 * 5e5, used = (out + small) / total * 100, left = 100 - used, risk = /large/.test(v.r) ? 15 / 43200 * 1e6 / total * 100 : 1 / 43200 * 1e6 / total * 100, mins = Math.round(a / 100 * 43200 * 10) / 10, pace = used / 50, ok = left > risk && left > 25;
      return { left: left, ok: ok, used: used, bad: left <= 0,
        bars: [['Used by the outage', Math.min(100, out / total * 100), 100, Math.round(out / total * 100) + ' %', out / total > 0.5 ? 'bad' : ''], ['Used by small errors', Math.min(100, small / total * 100), 100, Math.round(small / total * 100) + ' %', small / total > 0.5 ? 'bad' : ''], ['Budget left', Math.max(0, left), 100, Math.round(left) + ' %', left > 25 ? 'good' : 'bad'], ['Next release might cost', Math.min(100, risk), 100, Math.round(risk) + ' %', risk > left ? 'bad' : '']],
        cards: [['The whole budget', Math.round(total) + ' failed requests, or ' + mins + ' minutes of outage', ''], ['Pace', pace <= 1 ? 'Slower than planned: it will last until the end of the month.' : 'Burn rate ' + (Math.round(pace * 10) / 10) + ': it will be gone before the end of the month.', pace <= 1 ? 'good' : 'bad'], ['May we release?', left <= 0 ? 'No. Only repairs, until there is budget again.' : ok ? 'Yes.' : left > risk ? 'Only small, careful changes.' : 'Not like this. If it goes wrong, the budget is gone.', ok ? 'good' : 'bad']],
        note: v.s === '99.99 %' && v.o > 4 ? 'With 99.99 %, one outage of five minutes is enough for the whole month. No person repairs that fast.' : small / total > 0.5 ? 'No big outage, and still the budget melts away: many small errors count just as much.' : left <= 0 ? 'Used up. Now the agreement made beforehand applies.' : 'Outages and small errors are paid from the same purse.' };
    },
    goals: [['Use up the budget without a single minute of outage', function (v, r) { return v.o === 0 && r.left <= 0; }], ['Find the outage that a 99.9 % goal just about survives (left: under 10 %)', function (v, r) { return v.s === '99.9 %' && r.left > 0 && r.left < 10 && v.o > 20; }], ['Make the large release possible with a clear conscience', function (v, r) { return r.ok && /large/.test(v.r); }]]
  });

  KTINFO.sheet('healthy-rotation', { title: 'A healthy rotation', sub: 'Five people, one phone, and everybody sleeps', c: 'moss', blocks: [
    { title: 'Five weeks', head: ['Week', 'First', 'Second', 'Free'], table: [['1', 'Ann', 'Ben', 'Cleo, Dan, Eva'], ['2', 'Ben', 'Cleo', 'Dan, Eva, Ann'], ['3', 'Cleo', 'Dan', 'Eva, Ann, Ben'], ['4', 'Dan', 'Eva', 'Ann, Ben, Cleo'], ['5', 'Eva', 'Ann', 'Ben, Cleo, Dan']] },
    { title: 'When it rings', path: [['Does the first person answer within 10 minutes?', 'yes: look at the runbook', 'no: the second person is called automatically'], ['Are guests affected?', 'no: write a ticket, go back to bed', 'yes: declare an incident'], ['Can you solve it alone in 30 minutes?', 'yes: solve it, write it down', 'no: wake others. That is not a weakness.']] },
    { title: 'Healthy, or not?', cols: [{ title: 'Good signs', c: 'moss', list: [['At most two alarms per week', 'and each one was useful'], ['Handover on Tuesday morning', 'ten minutes, with coffee'], ['Late start after a bad night', 'without having to ask'], ['Swapping is easy', 'birthdays exist']] }, { title: 'Warning signs', c: 'persimmon', list: [['"Oh, just ignore that one"', 'delete the alarm, or repair it'], ['Always the same hero', 'what if they are ill?'], ['The same repair every week', 'nobody looks for the cause'], ['Nobody wants the Christmas week', 'and nobody talks about it']] }] },
    { note: 'New people first listen in as a third person, for one week. Then they are second, and only then first.' }
  ] });

  KT3D.lab('storm-room-3d', {
    set: 'watchroom', view: { pitch: 0.4 },
    actors: {
      board: ['board', { x: 0, z: -1.6, s: 1.1, tag: 'the situation' }], ann: ['ann', { x: -3.4, z: 0.6, ry: 0.5, tag: 'Ann' }], ben: ['ben', { x: -1.1, z: 1.1, ry: 0.2, tag: 'Ben' }], cleo: ['cleo', { x: 1.3, z: 1.1, ry: -0.2, tag: 'Cleo' }], keeper: ['keeper', { x: 3.6, z: 0.6, ry: -0.5, tag: 'Dan' }],
      pc: ['laptop', { x: -1.1, y: 0.62, z: 0, s: 0.75, tag: 'production' }], desk: ['desk', { x: -1.1, z: 0, s: 0.75 }], book: ['ledger', { x: 3.6, z: 1.7, s: 0.8, vis: 0, tag: 'timeline' }], news: ['envelope', { x: 1.3, y: 0.05, z: 2, s: 0.8, tint: 'mustard', vis: 0, tag: 'news 14:10' }], g: ['gauge', { x: 4.9, z: -0.7, s: 0.6, tone: 'red', tag: 'orders' }]
    },
    scenes: [
      { tab: 'Without roles', start: ['14:02. Orders are failing', 'Everybody has come running at once.'], steps: [
        { t: 'Everybody repairs', p: 'Ann restarts the API. Ben scales it down. Cleo changes the database. Dan changes it back.', do: { ann: { x: -2.2, idle: 'shake' }, ben: { idle: 'shake' }, cleo: { x: 0.2, idle: 'shake' }, pc: { tone: 'red', idle: 'shake' } } },
        { t: 'The boss calls', p: '"What is going on?" Everybody stops to explain it. Three different stories.', do: { keeper: { x: 2.2, idle: 'shake' }, board: { idle: 'shake' } } },
        { t: '15:20', p: 'It works again. Nobody knows why.', do: { g: { tone: 'amber' }, pc: { idle: '' } }, pop: ['red', 'Four people, four plans', 'Nobody had the overview, nobody told the guests, and nobody wrote anything down.', 1, 'With roles'] }
      ] },
      { tab: 'With roles', start: ['14:02. The same storm', 'Ann: "This is SEV 1. I am the commander."'], steps: [
        { t: 'Hats on', p: 'Ben changes things, and only Ben. Cleo writes to the guests. Dan keeps the timeline.', do: { ann: { tag: 'commander', x: -2.6, z: -0.6 }, ben: { tag: 'operations' }, cleo: { tag: 'communication' }, keeper: { tag: 'scribe' }, book: { vis: 1 } } },
        { t: 'First news', p: '"Orders are failing at the moment. We are working on it. More at 14:30."', do: { news: { vis: 1, hop: 0.6, z: 2.4 }, cleo: { idle: 'nod' } } },
        { t: 'Undo', p: 'Ann: "There was a release at 13:58. Ben, roll it back." Ben: "Rolling back to 1.5.0."', do: { pc: { idle: 'glow', tone: 'amber' }, ben: { idle: 'nod' }, book: { idle: 'nod' } } },
        { t: '14:11, good again', p: 'Nobody knows the cause yet. It does not matter: that has time until tomorrow.', do: { pc: { idle: '', tone: 'green' }, g: { tone: 'green' }, board: { tone: 'green' }, ann: { idle: 'nod' } } }
      ] },
      { tab: 'Alone at night', set: { ann: { vis: 0 }, cleo: { vis: 0 }, keeper: { vis: 0 } }, start: ['03:20. Only Ben', 'Four hats, one head.'], steps: [
        { t: 'One after the other', p: 'First two sentences to the guests. Then the runbook, line by line. Then a note with the time.', do: { news: { vis: 1, tag: 'news 03:25' }, ben: { idle: 'nod' } } },
        { t: '03:50, still broken', p: 'The runbook ends here. The rule says: after 30 minutes, wake somebody.', do: { ben: { idle: 'shake' }, pc: { tone: 'red' } } },
        { t: 'Ann is awake', p: 'Calling for help early is part of the plan, not a defeat.', do: { ann: { vis: 1, x: -2.9 }, ben: { idle: '' }, pc: { tone: 'green' }, g: { tone: 'green' } } }
      ] }
    ]
  });

  HARBOUR.pick('review-workshop', { items: [
    { title: 'The cause', lang: 'text', code: 'Draft:\n\n"Ben released version 1.6.0\nwithout testing it properly."', q: 'How should this sentence read?', options: [['"A colleague released a version without testing it properly."', 'Now everybody guesses who. The blame is still in it.'], ['"Version 1.6.0 contained an error with several products. Our tests only order one."', 'It names the hole in the net, and the hole can be mended.', true], ['"There was an unfortunate mistake."', 'Friendly, but nobody learns anything from it.']] },
    { title: 'The timeline', lang: 'text', code: 'Draft:\n\n"In the afternoon there were\nproblems. After a while they\nwere repaired."', q: 'What does the team need?', options: [['"14:02 release. 14:07 first complaints. 14:31 noticed. 15:01 good again."', 'Now one sees it: 24 minutes in which guests knew more than we did.', true], ['"14:02 to 15:01 outage, caused by carelessness."', 'Times are good, a verdict does not belong in the timeline.'], ['"The outage lasted for less than an hour."', 'True, but the interesting part is missing: when was it noticed?']] },
    { title: 'The alarm', lang: 'text', code: 'Draft:\n\n"Ann forgot to switch the\nalarm on again after the\nmaintenance."', q: 'What is the useful question?', options: [['How do we make sure that Ann does not forget it again?', 'Then Ben will forget it next time.'], ['Why can an alarm be silenced without an end?', 'Forgetting is human. A silence without an end is a property of the tool, and that can be changed.', true], ['Do we need maintenance at all?', 'Yes. And the next one will come.']] },
    { title: 'The actions', lang: 'text', code: 'Draft:\n\n"1. Test better\n 2. Pay attention\n 3. Improve communication"', q: 'Which action will really happen?', options: [['"Everybody reads the rules for releases again"', 'And in three months, everything is as before.'], ['"Introduce a new monitoring system"', 'Half a year of work. It will be postponed.'], ['"The test basket gets three products. Ben, by Friday."', 'Small, concrete, a name, a date.', true]] },
    { title: 'What went well', lang: 'text', code: 'Draft:\n\n(empty)', q: 'Does this section stay empty?', options: [['Yes, it was an outage after all', 'Then someone soon "tidies up" exactly what helped.'], ['"The rollback itself took only three minutes, because the old image was still there."', 'So nobody will shorten the storage time of images without thinking.', true], ['"The team was great"', 'Nice, but what exactly should remain as it is?']] }
  ] });

  KT3D.lab('planned-storm-3d', {
    set: 'bay', view: { pitch: 0.42 },
    actors: {
      r1: ['t_raft', { x: -3.6, z: 0, s: 1.1, tint: 'oak', tag: 'raft-1' }], r2: ['t_raft', { x: 0, z: 0, s: 1.1, tint: 'oak', tag: 'raft-2' }], r3: ['t_raft', { x: 3.6, z: 0, s: 1.1, tint: 'oak', tag: 'raft-3' }],
      a: ['t_container', { x: -4.2, y: 0.1, z: -0.4, s: 0.6, tint: 'teal' }], b: ['t_container', { x: -3.1, y: 0.1, z: -0.4, s: 0.6, tint: 'teal' }], c: ['t_container', { x: -3.6, y: 0.1, z: 0.6, s: 0.6, tint: 'teal' }],
      ann: ['ann', { x: 5.2, z: 1.8, s: 0.9, ry: -0.6, tag: 'Ann' }], cloud: ['t_cloud', { x: -3.6, y: 2.5, z: 0, s: 1.2, tint: 'grey', vis: 0, tag: 'storm' }], plan: ['paper', { x: 4.4, y: 0.1, z: 2, s: 0.9, vis: 0, tag: 'hypothesis' }], clock: ['clock', { x: -5.4, z: 1.9, s: 0.7, tag: 'Sunday, 3:00' }]
    },
    scenes: [
      { tab: 'Unplanned', start: ['Three copies, nothing can happen', 'That is what it says in the documents.'], steps: [
        { t: 'Sunday, 3 o\'clock', p: 'A storm hits raft-1. All three copies are standing there.', do: { cloud: { vis: 1, idle: 'shake' }, r1: { y: -0.4, tone: 'red', idle: 'shake' }, a: { y: -0.5 }, b: { y: -0.5 }, c: { y: -0.5 } } },
        { t: 'The café is closed', p: 'Kubernetes starts them again elsewhere, but only after five minutes. And Ann is asleep.', do: { a: { vis: 0 }, b: { vis: 0 }, c: { vis: 0 }, ann: { idle: 'shake' } }, pop: ['red', 'Three copies, one raft', 'The mistake was there for months. It was found by the storm.', 1, 'Planned'] }
      ] },
      { tab: 'Planned', set: { clock: { tag: 'Tuesday, 10:00' }, plan: { vis: 1 } }, start: ['Tuesday, 10 o\'clock, coffee', 'The hypothesis: "If one raft fails, nobody notices."'], steps: [
        { t: 'The small storm', p: 'Ann switches raft-1 off herself, for five minutes. Everybody is watching.', do: { cloud: { vis: 1 }, r1: { tone: 'red', y: -0.2 }, a: { y: -0.3 }, b: { y: -0.3 }, c: { y: -0.3 } } },
        { t: 'Wrong!', p: 'All guests are affected. Emergency stop: raft on again. Three minutes of outage, on a quiet morning.', do: { cloud: { vis: 0 }, r1: { tone: 'amber', y: 0 }, a: { y: 0.1 }, b: { y: 0.1 }, c: { y: 0.1 }, plan: { tone: 'red', idle: 'shake' } } },
        { t: 'Spread out', p: 'One copy on each raft. A few lines in the file.', do: { r1: { tone: 'none' }, plan: { idle: '', tone: 'none' }, a: { x: -3.6, z: 0 }, b: { x: 0, z: 0, hop: 1 }, c: { x: 3.6, z: 0, hop: 1.4 } } },
        { t: 'The same storm again', p: 'raft-1 is gone. The two others go on serving. Nobody notices anything.', do: { cloud: { vis: 1 }, r1: { y: -0.4, tone: 'red' }, a: { y: -0.6 }, r2: { tone: 'green' }, r3: { tone: 'green' }, plan: { tone: 'green' }, ann: { idle: 'nod' } } }
      ] }
    ]
  });

  var WAY = { 'Nightly backup, same region': { rpo: 24, rto: 8, far: 0, back: 1, cost: 10 }, 'Nightly backup, second region': { rpo: 24, rto: 10, far: 1, back: 1, cost: 15 }, 'Backup and log every 5 min, second region': { rpo: 0.1, rto: 3, far: 1, back: 1, cost: 25 }, 'Warm standby, second region': { rpo: 0.02, rto: 0.3, far: 1, back: 0, cost: 60 }, 'Active in both regions': { rpo: 0, rto: 0.02, far: 1, back: 0, cost: 110 } };
  function hrs(h) { return h === null ? 'everything lost' : h < 0.02 ? 'nearly nothing' : h < 1 ? Math.round(h * 60) + ' minutes' : h + ' hours'; }
  HARBOUR.dials('recovery-plan-dials', {
    intro: 'The kitchen says: "At most 15 minutes of orders lost, and open again after 4 hours." The additional costs may be at most 40 % of what you pay today.',
    controls: [{ id: 'w', label: 'Way', options: Object.keys(WAY), value: 'Nightly backup, same region' }, { id: 'd', label: 'Disaster', options: ['A server dies', 'Somebody deletes the table of orders', 'The region is gone', 'Blackmailers encrypt everything they can reach'], value: 'A server dies' }, { id: 'l', label: 'Backups that nobody can delete (30 days)', options: [[false, 'no'], [true, 'yes']], value: false }, { id: 'c', label: 'Infrastructure as code', options: [[false, 'no'], [true, 'yes']], value: false }],
    run: function (v) {
      var x = WAY[v.w], rpo = x.rpo, rto = x.rto, why = '', cost = x.cost + (v.l ? 5 : 0); if (v.d === 'The region is gone' && !x.far) { rpo = null; rto = null; why = 'The backup lay in the same region. It is gone too.'; } else if (/deletes/.test(v.d) && !x.back) { rpo = null; rto = null; why = 'The second region has faithfully copied the deletion. That is not a backup.'; } else if (/Blackmail/.test(v.d)) { if (!v.l || !x.back) { rpo = null; rto = null; why = x.back ? 'The attackers had the right to delete, so they deleted the backups as well.' : 'Both regions are encrypted, and there is no backup.'; } else why = 'The locked copies are untouched. Everything else is rebuilt.'; } else why = /server/.test(v.d) && x.rto < 1 ? 'The others take over.' : 'It can be restored.';
      if (rto !== null && rto > 1) rto = v.c ? Math.max(1.5, Math.round(rto * 0.45 * 10) / 10) : rto * 2; if (rto !== null && /region/.test(v.d) && x.rto > 1 && !v.c) { rto = 72; why += ' But first, somebody has to rebuild everything by hand.'; }
      var a = rpo !== null && rpo <= 0.25, b = rto !== null && rto <= 4, m = cost <= 40;
      return { a: a, b: b, m: m, lost: rpo === null, bad: rpo === null, key: v.w + v.l + v.c, bars: [['Additional costs', cost, 120, '+' + cost + ' %', m ? 'good' : 'bad']], cards: [['Data lost', hrs(rpo), a ? 'good' : 'bad'], ['Until open again', rto === null ? 'open end' : hrs(rto), b ? 'good' : 'bad'], ['Costs', m ? 'within the limit' : 'more than the kitchen wants to pay', m ? 'good' : 'bad']], note: why };
    },
    goals: [['Lose everything although there are two active regions', function (v, r) { return r.lost && /Active/.test(v.w); }], ['The region is gone: keep to all three wishes', function (v, r) { return /region is/.test(v.d) && r.a && r.b && r.m; }], ['Blackmailers: keep to all three wishes', function (v, r) { return /Blackmail/.test(v.d) && r.a && r.b && r.m; }]]
  });
})();
