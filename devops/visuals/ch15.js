/* Chapter 15: scheduling and scaling. */
(function () {
  'use strict';
  var raft = function (x, tag, vis) { return ['t_raft', { x: x, z: 0.9, s: 1.15, tint: 'lake', tag: tag, vis: vis === undefined ? 1 : vis, info: ['A node', '4 CPUs, 8 GB of memory.'] }]; };
  var crate = function (x, y, z, tint, tag, vis, s) { return ['t_box', { x: x, y: y, z: z, s: s || 0.8, tint: tint, tag: tag || '', vis: vis === undefined ? 1 : vis, info: ['A pod', 'The label says what it asks for.'] }]; };
  KT3D.lab('loading-rafts-3d', {
    set: 'bay', view: { pitch: 0.46 },
    actors: {
      sch: ['ann', { x: -5, z: 0.6, ry: 0.8, s: 1.1, tag: 'scheduler', info: ['The scheduler', 'Only reads labels. It never lifts a crate.'] }],
      r1: raft(-1.6, 'raft-1: 4 CPU'), r2: raft(2.6, 'raft-2: 4 CPU'),
      a: crate(-2.2, 0.2, 0.6, 'persimmon', '2 CPU'), b: crate(-1, 0.2, 1.1, 'persimmon', '1.5 CPU'),
      n: crate(-4, 0.3, 1.9, 'teal', '1 CPU', 0), h1: crate(2, 0.2, 0.6, 'plum', 'no label', 0), h2: crate(3.2, 0.2, 0.6, 'plum', 'no label', 0), h3: crate(2.6, 0.2, 1.3, 'plum', 'no label', 0),
      g: crate(3.2, 0.2, 1.1, 'moss', 'Guaranteed', 0), bu: crate(2, 0.2, 1.1, 'mustard', 'Burstable', 0), be: crate(2.6, 0.2, 0.4, 'clay', 'BestEffort', 0)
    },
    scenes: [
      { tab: 'By the label', start: ['A new crate', 'It asks for 1 CPU. Where to?'], steps: [
        { t: 'Read the labels', p: 'On raft-1, 3.5 of 4 have been given away. 1 does not fit.', do: { n: { vis: 1, hop: 0.4 }, sch: { idle: 'nod' }, r1: { tag: 'raft-1: 3.5 of 4 taken' } } },
        { t: 'To raft-2', p: 'There, everything is still free.', do: { n: { x: 2.6, y: 0.2, z: 0.9, hop: 1 }, sch: { idle: '' }, r2: { tag: 'raft-2: 1 of 4 taken' } } },
        { t: 'But are they really that heavy?', p: 'The crates on raft-1 need only a tenth of it. Reserved is reserved.', do: { a: { idle: 'glow', tag: 'asks 2, uses 0.2' }, b: { idle: 'glow', tag: 'asks 1.5, uses 0.1' } }, pop: ['amber', 'Full and bored', 'Requests that are too large make you pay for empty rafts.', 1, 'And too small?'] }
      ] },
      { tab: 'Without a label', start: ['Crates without a label', 'For the scheduler, they weigh nothing.'], steps: [
        { t: 'All on one raft', p: 'Zero plus zero plus zero is zero. It fits every time.', do: { h1: { vis: 1, hop: 0.5 }, h2: { vis: 1, hop: 0.5 }, h3: { vis: 1, hop: 0.5 } } },
        { t: 'At noon, they get heavy', p: 'All of them want to calculate at the same time.', do: { r2: { idle: 'shake', tone: 'red', tag: 'raft-2: overloaded' }, h1: { idle: 'shake' }, h2: { idle: 'shake' } } },
        { t: 'One goes overboard', p: 'The memory is not enough. The kubelet throws pods out.', do: { h3: { y: -0.6, z: 2.4, tag: 'Evicted', tone: 'red', hop: 0.8 } }, pop: ['red', 'Flow broken: Evicted', 'Without requests, the scheduler loads blindly.', 0, 'With labels'] }
      ] },
      { tab: 'Who goes first?', start: ['The raft is running out of memory', 'Three pods, three classes.'], steps: [
        { t: 'Three classes', p: 'Request equal to limit, request below limit, nothing at all.', do: { g: { vis: 1 }, bu: { vis: 1 }, be: { vis: 1 } } },
        { t: 'BestEffort goes first', p: 'It has promised nothing, and nothing was promised to it.', do: { be: { y: -0.6, z: 2.5, x: 4.4, hop: 0.8, tag: 'out first', tone: 'red' } } },
        { t: 'Then Burstable', p: 'Those who use more than they asked for.', do: { bu: { y: -0.6, z: 2.6, x: 0.6, hop: 0.8, tag: 'out second', tone: 'red' }, g: { idle: 'glow', tag: 'stays longest', tone: 'green' } } }
      ] }
    ]
  });

  HARBOUR.dials('place-the-pods', {
    intro: 'Three nodes: raft-1 (normal), raft-2 (SSD), raft-3 (GPU, expensive). The pod "cakes" needs the GPU, "web" does not.',
    controls: [
      { id: 'taint', label: 'Taint on raft-3', options: ['none', 'NoSchedule', 'NoExecute'], value: 'none' },
      { id: 'tol', label: 'cakes has a toleration', options: [[false, 'no'], [true, 'yes']], value: false },
      { id: 'sel', label: 'cakes has a nodeSelector', options: ['none', 'gpu=yes', 'gpu=true (typing error)'], value: 'none' },
      { id: 'run', label: 'web is already running on raft-3', options: [[false, 'no'], [true, 'yes']], value: false }
    ],
    run: function (v) {
      var t = v.taint !== 'none', cakes, web, ok3 = !t || v.tol; if (v.sel === 'none') cakes = ok3 ? ['raft-1', 'raft-2', 'raft-3'] : ['raft-1', 'raft-2']; else if (v.sel === 'gpu=yes') cakes = ok3 ? ['raft-3'] : []; else cakes = [];
      web = t ? ['raft-1', 'raft-2'] : ['raft-1', 'raft-2', 'raft-3']; var stays = v.run && v.taint !== 'NoExecute', on3 = stays || web.indexOf('raft-3') >= 0, good = cakes.length === 1 && !on3;
      return { cakes: cakes, on3: on3, good: good, bad: !cakes.length, cards: [['cakes can run on', cakes.length ? cakes.join(', ') : 'nowhere: Pending', cakes.length === 1 ? 'good' : cakes.length ? '' : 'bad'], ['new web pods can run on', web.join(', '), t ? 'good' : 'bad'], ['web on the GPU raft', stays && t ? 'The old pods stay, NoSchedule applies only to new ones.' : on3 ? 'Possible. It takes up room on the expensive raft.' : 'No longer.', on3 ? 'bad' : 'good']],
        note: !cakes.length ? (v.sel === 'gpu=yes' ? 'It must go to raft-3, but may not. A permission is missing.' : 'No node has the label gpu=true. One wrong word is enough for Pending.') : v.tol && v.sel === 'none' && t ? 'A toleration is a permission, not a wish. It may just as well end up on raft-1.' : good ? 'The taint keeps others away, the selector attracts. Together they do the job.' : 'Not there yet. Who should be kept away, and who attracted?' };
    },
    goals: [['Get cakes stuck in Pending because of a missing permission', function (v, r) { return !r.cakes.length && v.sel === 'gpu=yes'; }], ['See that a toleration alone is not enough', function (v, r) { return v.tol && v.taint !== 'none' && v.sel === 'none'; }], ['cakes only on raft-3, web never, not even the old pods', function (v, r) { return r.good && v.run; }]]
  });

  var USE = { 'API: calm, busy at noon': { cpu: [120, 380], mem: [180, 240] }, 'Report: calculates a lot at night': { cpu: [20, 950], mem: [300, 900] }, 'Website: hardly anything': { cpu: [5, 30], mem: [20, 35] } };
  HARBOUR.dials('request-tuner', {
    intro: 'Three programs, measured for one week. Set the request for CPU, and one value for the memory request and limit.',
    controls: [{ id: 'p', label: 'Program', options: Object.keys(USE), value: 'API: calm, busy at noon' }, { id: 'c', label: 'CPU request', min: 25, max: 2000, step: 25, value: 1000, unit: 'm' }, { id: 'm', label: 'Memory, request and limit', min: 32, max: 2048, step: 32, value: 1024, unit: ' Mi' }],
    run: function (v) {
      var u = USE[v.p], oom = v.m < u.mem[1], tight = !oom && v.m < u.mem[1] * 1.1, cw = v.c > u.cpu[1] * 1.15 && v.c > 50, mw = v.m > Math.max(64, u.mem[1] * 1.7), low = v.c < u.cpu[0], cost = Math.round(v.c / 1000 * 22 + v.m / 1024 * 3), ideal = Math.round(u.cpu[0] / 1000 * 22 + u.mem[1] * 1.2 / 1024 * 3);
      return { oom: oom, waste: cw || mw, fine: !oom && !tight && !cw && !mw && !low, cost: cost, bad: oom,
        bars: [['CPU: usual', u.cpu[0], 2000, u.cpu[0] + 'm'], ['CPU: busiest minute', u.cpu[1], 2000, u.cpu[1] + 'm'], ['CPU: your request', v.c, 2000, v.c + 'm', low || cw ? 'bad' : 'good'], ['Memory: highest', u.mem[1], 2048, u.mem[1] + ' Mi'], ['Memory: your value', v.m, 2048, v.m + ' Mi', oom || mw || tight ? 'bad' : 'good']],
        text: 'About ' + cost + ' euros a month per copy', note: oom ? 'OOMKilled in the busiest hour. Memory must cover the highest value.' : tight ? 'It just fits. A little more traffic, and it is killed. Take about 20 % more.' : low ? 'Less than it uses on an ordinary day. In a rush, others get priority.' : cw ? 'More CPU than even in the busiest minute. That much stays reserved for nothing.' : mw ? 'Far more memory than it ever needed.' : 'Safe and not wasteful. For CPU, a value between the usual and the busiest is enough, because a rush is only throttled.' };
    },
    goals: [['Kill the nightly report', function (v, r) { return r.oom && /Report/.test(v.p); }], ['Find good values for the API', function (v, r) { return r.fine && /API/.test(v.p); }], ['Find good values for the website, for under 3 euros', function (v, r) { return r.fine && /Website/.test(v.p) && r.cost < 3; }]]
  });

  var hut = function (x, z, tint, vis, tag, y) { return ['t_hut', { x: x, y: y === undefined ? 0.2 : y, z: z, s: 1, tint: tint, vis: vis, tag: tag || '' }]; };
  KT3D.lab('new-rafts-3d', {
    set: 'bay', view: { pitch: 0.48 },
    actors: {
      auto: ['keeper', { x: -5, z: 0.8, ry: 0.8, s: 1.1, tag: 'autoscaler', info: ['The autoscaler for nodes', 'Looks for pods that find no place.'] }],
      r1: ['t_raft', { x: -2.6, z: 0.8, s: 1, tint: 'lake', tag: 'raft-1' }], r2: ['t_raft', { x: 0.4, z: 0.8, s: 1, tint: 'lake', tag: 'raft-2', vis: 0 }], r3: ['t_raft', { x: 3.6, z: 0.8, s: 1, tint: 'mustard', tag: 'raft-3 (spot)', vis: 0 }],
      a: hut(-3.2, 0.6, 'persimmon', 1), b: hut(-2.1, 1, 'persimmon', 1), c: hut(-3.4, 2.4, 'mustard', 0, 'Pending', 0), d: hut(-1.8, 2.4, 'mustard', 0, 'Pending', 0), e: hut(-0.2, 2.5, 'mustard', 0, 'Pending', 0)
    },
    scenes: [
      { tab: 'The rush', start: ['One raft is enough', 'In the morning, two pods are doing the work.'], steps: [
        { t: 'Three more pods', p: 'The HPA has ordered them. But the raft is full.', do: { c: { vis: 1, hop: 0.4 }, d: { vis: 1, hop: 0.4 }, e: { vis: 1, hop: 0.4 } } },
        { t: 'Noticed', p: 'Pods that find no place: that is the signal, not the CPU load.', do: { auto: { idle: 'nod', tag: '3 waiting' } } },
        { t: 'New rafts, about one minute', p: 'Ordered from the cloud, started, joined the cluster.', do: { r2: { vis: 1, hop: 0.3 }, r3: { vis: 1, hop: 0.3 }, auto: { idle: '', tag: 'ordered 2' } } },
        { t: 'Everybody on board', p: 'The scheduler does the rest, as always.', do: { c: { x: -0.1, y: 0.2, z: 0.6, hop: 1, tag: 'Running', tone: 'green' }, d: { x: 1, y: 0.2, z: 1, hop: 1, tag: 'Running', tone: 'green' }, e: { x: 3.6, y: 0.2, z: 0.8, hop: 1.2, tag: 'Running', tone: 'green' } } }
      ] },
      { tab: 'The evening', set: { r2: { vis: 1 }, r3: { vis: 1 }, c: { vis: 1, x: 0.4, y: 0.2, z: 0.8, tag: '' } }, start: ['It is getting quiet', 'Three rafts for three pods.'], steps: [
        { t: 'One raft is empty', p: 'After some minutes, it is sent back.', do: { r3: { vis: 0 }, auto: { idle: 'nod', tag: 'raft-3 empty' } } },
        { t: 'One is almost empty', p: 'Its only pod would also fit on raft-1. So it moves.', do: { c: { x: -2.6, y: 0.2, z: 1.3, hop: 1 } } },
        { t: 'And it can go too', p: 'You pay for one raft during the night.', do: { r2: { vis: 0 }, auto: { idle: '', tag: '1 raft', tone: 'green' } } }
      ] },
      { tab: 'Spot is called back', set: { r2: { vis: 1 }, r3: { vis: 1 }, c: { vis: 1, x: 0.4, y: 0.2, z: 0.8, tag: '' }, e: { vis: 1, x: 3.6, y: 0.2, z: 0.8, tag: '' } }, start: ['raft-3 cost only a third', 'In return, it may be called back at any time.'], steps: [
        { t: 'Two minutes left', p: 'The cloud needs the server for somebody else.', do: { r3: { idle: 'shake', tone: 'red', tag: 'back in 2 min' } } },
        { t: 'A polite farewell', p: 'The node is emptied. The pod ends properly and is created elsewhere.', do: { e: { x: 1.1, y: 0.2, z: 1.2, hop: 1.2 }, r2: { idle: 'glow' } } },
        { t: 'Gone', p: 'Nobody noticed anything, because there were several copies.', do: { r3: { vis: 0 }, r2: { idle: '' } }, pop: ['amber', 'Only for the right work', 'With the only copy of a database, this would have been an outage.', 0, 'The rush'] }
      ] }
    ]
  });
})();
