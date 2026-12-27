/* Chapter 1: what project management is. */
(function () {
  'use strict';
  var S = SITE;
  KTLAB.sort('sort-the-work', { bins: ['Project', 'Product', 'Daily work'], items: [
    ['Build the garden café', 'Project', 'It ends with the opening, and nobody here has done it before.'],
    ['Water the plants every morning', 'Daily work', 'It never ends, and it is the same every day.'],
    ['Keep improving the ordering app for its users', 'Product', 'As long as people use it, it needs care.'],
    ['Move the storeroom to another building', 'Project', 'After the move it is over.'],
    ['Pay the suppliers on Fridays', 'Daily work', 'Good daily work: boring and on time.'],
    ['Set up a new way of ordering seedlings', 'Project', 'Setting it up happens once. Using it afterwards is daily work.'],
    ['Order this week\'s seedlings', 'Daily work', 'Next Monday it starts again.'],
    ['The loyalty card, with new benefits every season', 'Product', 'It lives for years and changes with its users.'],
    ['Organise the garden festival in May', 'Project', 'It has a day on which everything has to be ready, and a day after.'],
    ['Answer customers\' questions on the phone', 'Daily work', 'The questions change, the kind of work doesn\'t.'],
    ['The website with the plant guide', 'Product', 'The first version was a project. Since then it is a product.'],
    ['Find out whether a fourth shop is worth it', 'Project', 'The result is a decision, not a building. It is still new, and it ends.']
  ] });
  KT3D.lab('project-room-3d', {
    set: 'projectroom', view: { dist: 13.6, pitch: 0.48, y: 0.9, z: 0.6 },
    actors: {
      you: ['bot', { x: -4.8, z: 2.3, s: 0.8, ry: 0.4, tag: 'you', info: ['The project manager', 'Doesn\'t build. Sees what hangs together, and talks with everybody.'] }],
      tom: ['ben', { x: -2.2, z: -0.9, s: 0.82, ry: 0.4, tag: 'Tom, building', info: ['Tom', 'Leads the building work and knows how a wall is made.'] }],
      milo: ['ann', { x: 1.5, z: -0.9, s: 0.82, ry: -0.2, tag: 'Milo, opening day', info: ['Milo', 'Prepares the opening: posters, guests, music.'] }],
      rosa: ['cleo', { x: 5.0, z: 0.9, s: 0.85, ry: -0.5, tag: 'Rosa, sponsor', info: ['Rosa', 'Pays for the café and decides the big things.'] }],
      plan: ['t_calendar', { x: -0.4, z: 1.0, s: 0.85, tint: 'teal', tag: 'opening 14 May', tone: 'teal', info: ['The date', 'Everybody has the same day in mind. As long as somebody keeps it up to date.'] }],
      phone: ['t_phone', { x: -3.9, z: 0.6, s: 0.8, tint: 'persimmon', vis: 0, tag: 'windows late', tone: 'persimmon', info: ['The call', 'The window maker needs four more days.'] }],
      card: ['t_letter', { x: 3.4, z: 1.9, s: 0.9, tint: 'mustard', vis: 0, info: ['One page', 'What happened, what it means, what you suggest.'] }],
      post: ['t_sticky', { x: 1.5, z: 0.9, s: 0.9, tint: 'rose', vis: 0, info: ['The posters', 'As soon as they are printed, the date is fixed for everybody.'] }]
    },
    scenes: [
      { tab: 'With a project manager', start: ['Tuesday, 9:00', 'The window maker calls. The windows of the café come four days late.'], steps: [
        { t: 'Notice', p: 'You take the call and ask one question back: <b>"How sure is the new date?"</b>', do: { phone: { vis: 1, idle: 'shake' }, you: { x: -4.4, z: 1.8, idle: '' } } },
        { t: 'Understand', p: 'You look at the plan with Tom. The painter waits for the windows. The roof doesn\'t.', do: { you: { x: -3.2, z: 1.0 }, phone: { idle: '' }, plan: { idle: 'glow' } } },
        { t: 'Find a way', p: 'Tom suggests: roof first, painter later. Two of the four days are saved. <b>The idea comes from Tom, not from you.</b>', do: { tom: { idle: 'nod', tag: 'roof first', tone: 'moss' }, plan: { idle: '', tag: 'two days later', tone: 'mustard', tint: 'mustard' } } },
        { t: 'Tell the people it touches', p: 'Milo wanted to print the posters today. Two minutes of talking, and they wait until tomorrow.', do: { you: { x: 0.4, z: 1.9 }, tom: { tag: 'Tom, building', tone: 'dark' }, post: { vis: 1, tag: 'print tomorrow', tone: 'rose' }, milo: { idle: 'nod' } } },
        { t: 'Bring one clear page', p: 'Rosa gets three sentences: what happened, what it means, what you suggest. The answer takes a minute: "Do it that way."', do: { you: { x: 3.0, z: 2.6 }, card: { vis: 1, hop: 0.5, tag: 'one page', tone: 'mustard' }, rosa: { idle: 'nod', tag: 'Rosa: yes', tone: 'moss' }, milo: { idle: '' } } }
      ] },
      { tab: 'Without one', start: ['The same call', 'This time everybody does their own work, and does it well. Nobody looks at the whole.'], steps: [
        { t: 'Tom takes the call', p: '"Four days, all right." Tom moves the painter, on a piece of paper in the car.', do: { you: { vis: 0 }, phone: { vis: 1, x: -2.9, z: 0.2, idle: 'shake' }, tom: { idle: 'nod' } } },
        { t: 'Milo doesn\'t know', p: 'The posters go to print with the old date. Milo did nothing wrong. Nobody said anything.', do: { phone: { idle: '' }, post: { vis: 1, hop: 0.5, tag: '3,000 posters', tone: 'rose' } } },
        { t: 'Rosa hears it from a guest', p: '"You open later, don\'t you? The painter told me."', do: { plan: { tint: 'red', tag: 'which date?', tone: 'red', idle: 'shake' }, rosa: { idle: 'shake', tag: 'since when?', tone: 'red' } }, pop: ['red', 'Flow broken: everybody knew a part', 'Three people worked well, and the project still lost four days, 3,000 posters and some trust. What was missing was the connection between them.', 0, 'See it with a connection'] }
      ] }
    ]
  });
  BENCH.judge('whose-question', { word: 'Question', items: [
    ['"Is the café still worth it if it costs $8,000 more?"', 2, ['The project manager', 'Brings the numbers, but doesn\'t decide whether they are worth it.'], ['The team lead', 'Decides about the work, not about the money.'], ['The sponsor', 'Whoever pays decides whether it is still worth it.']],
    ['"The electrician and the kitchen builder want to come on the same day. What now?"', 0, ['The project manager', 'The two don\'t know about each other. Somebody has to see both.'], ['The sponsor', 'Far too small for the sponsor.'], ['The product owner', 'There is no feature to choose here.']],
    ['"Should the app show opening hours or a map first?"', 1, ['The Scrum master', 'Helps the team to work well, but doesn\'t choose the content.'], ['The product owner', 'Right: what helps the users most comes first.'], ['The project manager', 'In this team, that choice belongs to the product owner.']],
    ['"Screws or bolts for the beams?"', 1, ['The sponsor', 'Rosa would only guess.'], ['The team lead of the builders', 'Knows beams.'], ['The project manager', 'Asks what depends on it, but doesn\'t choose.']],
    ['"Our meetings always end in an argument. How do we get out of that?"', 2, ['The sponsor', 'Too far away from the team.'], ['The product owner', 'Is often part of the argument.'], ['The Scrum master', 'Helping the team to work together is exactly this role.']],
    ['"The café, the app and the new shop all need Mina in April. Who gets the time?"', 2, ['The project manager of the café', 'Would of course say: the café.'], ['Mina', 'It shouldn\'t have to be Mina who chooses between three bosses.'], ['The programme manager, or the sponsor', 'Looks at all three projects together.']],
    ['"When will the café open?"', 0, ['The project manager', 'Keeps the plan and can say how sure the date is.'], ['The builder who happens to stand nearby', 'Knows only one part of the work.'], ['The marketing person', 'Has to know it, but doesn\'t work it out.']]
  ].map(function (r) { return { q: r[0] + ' Whose question is it?', options: r.slice(2), answer: r[1] }; }), end: 'If a question lands on the wrong desk, don\'t answer it. Take it to the right one, and tell the person where it went.' });
  BENCH.dials('pull-one-corner', {
    controls: [{ id: 'seats', label: 'Scope: seats', min: 20, max: 50, step: 5, value: 30 }, { id: 'weeks', label: 'Time: weeks', min: 8, max: 20, value: 14 }, { id: 'money', label: 'Cost: money you have', min: 60, max: 140, step: 5, value: 90, fmt: function (v) { return '$' + v + ',000'; } }],
    run: function (v) {
      var work = v.seats * 0.32 + 4.4, needT = work, rush = Math.max(0, needT - v.weeks), need = Math.round(30 + v.seats * 2 + rush * 4), gap = need - v.money, q = Math.max(5, Math.min(100, Math.round(92 - Math.max(0, gap) * 2.2 - rush * 3)));
      return { cards: [['The work needs', needT.toFixed(0) + ' weeks', 'lake'], ['It costs', '$' + need + ',000', 'mustard'], ['Quality you can expect', q + ' of 100', q >= 80 ? 'teal' : 'persimmon']], chart: { type: 'bar', data: [{ c: 'Seats', v: Math.round(v.seats / 50 * 100) }, { c: 'Weeks', v: v.weeks * 5 }, { c: 'Money', v: Math.round(v.money / 1.4) }, { c: 'Quality', v: q }], x: 'c', y: 'v', h: 190, legend: false },
        q: q, gap: gap, rush: rush, tone: q >= 80 ? 'good' : 'bad', say: q >= 80 ? (gap < -8 ? '<b>It fits, with air.</b> A good moment to put some of the money aside for surprises.' : '<b>The corners fit together.</b> This is a promise you can give.') : rush > 0 && gap > 0 ? '<b>Too much, too fast, for too little.</b> Nobody will tell you today. You will see it in the floor and at the safety check.' : rush > 0 ? '<b>Too fast.</b> Overtime makes it dearer, and people make mistakes.' : '<b>Not enough money.</b> Something will be made cheaper without anybody deciding it: usually the part nobody sees.' };
    },
    goals: [['Make 40 seats possible in 14 weeks, with a quality of at least 80. What did it cost?', function (v, r) { return v.seats === 40 && v.weeks === 14 && r.q >= 80; }], ['Rosa has only $75,000. Which corner can give way instead?', function (v, r) { return v.money === 75 && r.q >= 80; }], ['Break it on purpose: a quality below 30', function (v, r) { return r.q < 30; }]],
    tries: [{ seats: 40, weeks: 14, money: 130 }, { seats: 20, weeks: 14, money: 75 }, { seats: 50, weeks: 8, money: 60 }]
  });
  KT3D.lab('cafe-grows-3d', {
    set: 'cafesite', view: { dist: 15.4, pitch: 0.42, y: 1.2, z: 0.4 },
    actors: S.mix(S.cafe(1.2, -0.6, 1, 0), {
      plan: ['plansheet', { x: -3.4, z: 1.9, s: 1, tag: 'the plan', tone: 'teal', vis: 0, info: ['The plan', 'What has to be done, by whom, in which order, for how much.'] }],
      yes: ['t_flag', { x: -4.6, z: 0.4, s: 0.9, tint: 'moss', vis: 0, tag: 'yes', tone: 'moss', info: ['The yes', 'The sponsor says yes to a goal, not to a drawing.'] }],
      dig: ['t_digger', { x: -3.0, z: -1.6, s: 0.8, tint: 'mustard', ry: 0.4, vis: 0, info: ['The digger', 'From now on, changes cost real money.'] }],
      you: ['bot', { x: -4.8, z: 2.4, s: 0.72, ry: 0.5, tag: 'you' }], rosa: ['cleo', { x: -2.6, z: 3.0, s: 0.78, ry: -0.3, tag: 'Rosa', info: ['Rosa', 'The sponsor.'] }],
      check: ['t_lens', { x: 4.5, z: 2.2, s: 0.9, tint: 'lake', vis: 0, tag: 'checking', tone: 'lake', info: ['Checking', 'It goes along with everything, from the first day on.'] }],
      key: ['t_key', { x: 3.7, z: 2.6, s: 0.9, tint: 'persimmon', vis: 0, tag: 'handover', tone: 'persimmon', info: ['The handover', 'From now on the café manager looks after it.'] }]
    }),
    scenes: [
      { tab: 'From idea to café', start: ['An empty piece of garden', 'Rosa says: "Something could stand here."'], steps: [
        { t: 'Starting', p: 'What is it for? Is it worth it? Who decides? At the end there is a <b>yes to a goal</b>.', do: { yes: { vis: 1, hop: 0.5 }, rosa: { idle: 'nod' }, check: { vis: 1 } } },
        { t: 'Planning', p: 'The work is listed, put in order and priced. A plan of the ground is drawn, and the town gives permission.', do: { plan: { vis: 1, hop: 0.4 }, rosa: { idle: '' }, you: { x: -4.3, z: 2.2 } } },
        { t: 'Doing: the ground', p: 'The digger comes. From now on every change costs real money.', do: S.mix(S.built(2), { dig: { vis: 1 } }) },
        { t: 'Doing and checking', p: 'The frame stands. You compare: two days late, money as planned. The plan is changed a little, and that is normal.', do: S.mix(S.built(4), { dig: { vis: 0 }, check: { idle: 'bob', x: 4.1 }, plan: { idle: 'glow' } }) },
        { t: 'Doing: the last pieces', p: 'Windows, roof, sign. Now somebody checks everything that will be used every day.', do: S.mix(S.built(7), { plan: { idle: '' } }) },
        { t: 'Closing', p: 'The café manager gets the keys. The last bills are paid, and the team writes down what it learned. <b>The project is over. The café begins.</b>', do: { key: { vis: 1, hop: 0.6 }, check: { vis: 0 }, rosa: { x: 2.6, z: 3.0, idle: 'nod' }, you: { x: -2.6, z: 3.0 } } }
      ] },
      { tab: 'Digging before planning', start: ['An impatient start', '"The digger is free today. Let\'s begin, we can plan later."'], steps: [
        { t: 'It feels fast', p: 'After one day there is a pit. Everybody is proud.', do: { dig: { vis: 1 }, pit: { vis: 1, hop: 0.2 }, yes: { vis: 1 } } },
        { t: 'Three weeks later', p: 'The foundation is poured, and the frame is ordered.', do: { base: { vis: 1 }, frame: { vis: 1 }, dig: { vis: 0 } } },
        { t: 'The letter from the town', p: 'The building has to stand three metres away from the old tree. The pit doesn\'t.', do: { plan: { vis: 1, tag: 'no permission here', tone: 'red', idle: 'shake' }, frame: { idle: 'shake' }, base: { tag: 'wrong place', tone: 'red' }, rosa: { idle: 'shake' } }, pop: ['red', 'Flow broken: building came before planning', 'One phone call would have shown it. Now the frame comes down, and the foundation is broken up. Three weeks and $9,000 are gone.', 0, 'Do it in the other order'] }
      ] }
    ]
  });
  var COST = { door: ['Move the kitchen door', [0, 400, 3500, 6000]], roof: ['A flat roof instead of a pitched one', [0, 600, 11000, 24000]], colour: ['Another colour for the walls', [0, 0, 300, 900]], pay: ['Pay by phone at the table', [0, 200, 900, 1300]] }, WHEN = ['On the sketch', 'In the plans', 'While building', 'After opening'];
  BENCH.dials('when-to-change', {
    controls: [{ id: 'what', label: 'The change', options: Object.keys(COST).map(function (k) { return [k, COST[k][0]]; }), value: 'door' }, { id: 'when', label: 'Somebody thinks of it', options: WHEN.map(function (w, i) { return [i, w]; }), value: 0 }],
    run: function (v) { var c = COST[v.what][1], x = c[v.when]; return { chart: { type: 'bar', data: WHEN.map(function (w, i) { return { w: w, c: c[i], k: i === v.when ? 'now' : 'other' }; }), x: 'w', y: 'c', color: 'k', h: 210, legend: false }, cards: [['This change costs now', '$' + x.toLocaleString('en-US'), x > 2000 ? 'persimmon' : 'teal']], x: x, tone: x > 2000 ? 'bad' : 'good', say: v.what === 'colour' ? 'Some changes stay cheap for a long time. <b>You may decide them late</b>, and that is even better, because then you know more.' : x ? 'The later, the more has to be undone first. What counts is not how large the change is, but <b>how much already depends on it</b>.' : 'An eraser is the cheapest tool on the whole site. Use the days in which changes are free: show the sketch to as many people as you can.' }; },
    goals: [['Find the most expensive moment for the roof', function (v) { return v.what === 'roof' && v.when === 3; }], ['Find a change that you could safely decide late', function (v) { return v.what === 'colour' && v.when >= 2; }]], tries: [{ what: 'roof', when: 3 }, { what: 'colour', when: 2 }]
  });
  DESK.lab('plan-the-sale', { kind: 'plan', can: ['days', 'links'], show: ['gantt', 'net'], plan: 'start 2027-03-01\ndeadline 2027-03-05\nA | Agree on prices | 1 | | You\nB | Print signs, post the news | 2 | A | Milo\nC | Borrow tables | 3 | | Ida\nD | Set up the yard | 1 | B, C | All',
    goals: [{ t: 'Give B three days. The setting up moves, and the sale is in danger', f: function (s, h) { return h.t('B').d === 3; } }, { t: 'Now make C faster (1 day). Does that help? Look at the end', f: function (s, h) { return h.t('B').d === 3 && h.t('C').d === 1; } }, { t: 'Save the date: bring the end back to Friday, 5 March', keep: true, f: function (s, h) { return s.R.spare >= 0; } }], solution: 'days B 3\ndays C 1\ndays B 2' });
})();
