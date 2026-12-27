/* Chapter 2: choosing a way of working. */
(function () {
  'use strict';
  var S = SITE;
  KT3D.lab('pouring-3d', {
    set: 'cafesite', view: { dist: 14.2, pitch: 0.46, y: 0.8, z: 0.6 },
    actors: {
      pit: ['cafe_pit', { x: 1.2, z: -0.4, info: ['The pit', 'Dug to the drawing, 40 centimetres deep.'] }],
      base: ['cafe_base', { x: 1.2, z: -0.4, vis: 0, info: ['The foundation', 'After one day it is hard. After a month it is stone.'] }],
      frame: ['cafe_frame', { x: 1.2, z: -0.4, vis: 0, info: ['The frame', 'It waits for the foundation.'] }],
      dig: ['t_digger', { x: -3.6, z: -1.4, s: 0.8, ry: 0.5, tint: 'mustard', info: ['The digger', 'Its work is done for today.'] }],
      pipe: ['t_pipe', { x: 1.6, z: 0.6, s: 0.9, ry: 0.3, tint: 'lake', vis: 0, tag: 'water pipe', tone: 'lake', info: ['The water pipe', 'It has to be in the pit before the concrete comes.'] }],
      plan: ['plansheet', { x: -3.6, z: 2.0, tag: 'the drawing', tone: 'teal', info: ['The drawing', 'Everything that has to be inside the concrete is on it.'] }],
      tom: ['ben', { x: -2.0, z: 2.4, s: 0.8, ry: 0.4, tag: 'Tom', info: ['Tom', 'Leads the building work.'] }],
      gate: ['t_barrier', { x: 4.6, z: 2.0, s: 0.9, tint: 'persimmon', tag: 'gate', tone: 'persimmon', info: ['The gate', 'Here somebody says: go on, repair first, or stop.'] }]
    },
    scenes: [
      { tab: 'Checked at the gate', start: ['Monday, 7:00', 'The concrete truck comes at ten. Until then, everything can still be changed.'], steps: [
        { t: 'Look at the drawing', p: 'Tom goes through it line by line. <b>The water pipe is missing in the pit.</b>', do: { tom: { x: -3.0, z: 2.5, idle: 'nod' }, plan: { idle: 'glow' } } },
        { t: 'Lay the pipe', p: 'It takes one hour and costs $60.', do: { pipe: { vis: 1, hop: 0.5 }, tom: { x: 0.2, z: 2.6, idle: '' }, plan: { idle: '' } } },
        { t: 'The gate', p: 'Tom and you compare the pit with the drawing, sign, and only then does the truck come.', do: { gate: { tint: 'moss', tag: 'go on', tone: 'moss', idle: 'glow' }, tom: { x: 3.4, z: 2.7 } } },
        { t: 'Pour it', p: 'From now on a change costs real money. That is no problem, because everything is in there.', do: { base: { vis: 1 }, gate: { idle: '' }, pipe: { tag: '' } } },
        { t: 'Build on it', p: 'The next phase starts on safe ground.', do: { frame: { vis: 1, hop: 0.3 }, dig: { x: -6.4, z: -1.8, vis: 0 } } }
      ] },
      { tab: 'No gate', start: ['The same Monday', '"We have looked at that drawing a hundred times."'], steps: [
        { t: 'Pour it', p: 'The truck is early. Everybody is pleased.', do: { base: { vis: 1 } } },
        { t: 'Three weeks later', p: 'The frame stands. The kitchen builder asks: <b>"Where does the water come from?"</b>', do: { frame: { vis: 1 }, dig: { vis: 0 }, tom: { x: 0.2, z: 2.6, idle: 'shake' } } },
        { t: 'Break it open', p: 'The pipe now has to go through 40 centimetres of concrete.', do: { base: { idle: 'shake', tag: 'open again', tone: 'red' }, pipe: { vis: 1, z: 1.9, tag: 'too late', tone: 'red', tint: 'red' }, frame: { idle: 'shake' } }, pop: ['red', 'Flow broken: poured before it was checked', 'One hour and $60 have become nine days and $7,400. The gate would have cost twenty minutes.', 0, 'See it with a gate'] }
      ] }
    ]
  });
  var PHONES = function (more) { return S.mix({
    v1: S.at('t_phone', -3.4, 0.2, 'persimmon', '', ['Version 1', 'Order from a list of 20 plants, pay in the shop.'], { s: 1.25, vis: 0 }), v2: S.at('t_phone', 0, 0.2, 'teal', '', ['Version 2', 'With a message when the order is ready.'], { s: 1.25, vis: 0 }), v3: S.at('t_phone', 3.4, 0.2, 'plum', '', ['Version 3', 'Pay in the app.'], { s: 1.25, vis: 0 }),
    team: ['bot', { x: -5.2, z: 2.3, s: 0.75, ry: 0.4, tag: 'the team' }], cust: ['ann', { x: -2.0, z: 2.4, s: 0.8, ry: -0.3, tag: 'customer', vis: 0, info: ['A customer', 'Doesn\'t read plans. Uses the app or doesn\'t.'] }],
    n1: S.at('t_sticky', -3.4, -1.5, 'rose', '', ['What we learned', 'Seen on the first Saturday.'], { vis: 0 }), n2: S.at('t_sticky', 0, -1.5, 'mustard', '', ['What we learned', 'From 60 orders.'], { vis: 0 }), n3: S.at('t_sticky', 3.4, -1.5, 'moss', '', ['What we learned', 'After three months.'], { vis: 0 })
  }, more); };
  KT3D.lab('three-versions-3d', {
    set: 'projectroom', view: { dist: 13.8, pitch: 0.5, y: 0.9, z: 0.4 }, actors: PHONES({ big: S.at('t_phone', 0, 0.2, 'lake', '', ['The big version', 'Everything at once.'], { s: 1.9, vis: 0 }) }),
    scenes: [
      { tab: 'Three small versions', start: ['January', 'Nobody knows what customers want from an ordering app. The team decides to find out.'], steps: [
        { t: 'Version 1, after four weeks', p: '20 plants, one shop, pay when you collect. It is a bit ugly.', do: { v1: { vis: 1, hop: 0.5, tag: 'version 1', tone: 'persimmon' }, team: { x: -4.7, z: 1.9 }, cust: { vis: 1 } } },
        { t: 'What we learn', p: 'People stand in the shop and ask: <b>"Is my order ready yet?"</b> Nobody had thought of that.', do: { n1: { vis: 1, hop: 0.4, tag: '"Is it ready?"', tone: 'rose' }, cust: { idle: 'nod' } } },
        { t: 'Version 2, four weeks later', p: 'The app now sends a message. The planned plant encyclopedia moves to the back of the list.', do: { v2: { vis: 1, hop: 0.5, tag: 'version 2', tone: 'teal' }, team: { x: -1.6, z: 1.9 }, cust: { x: 1.4, idle: '' }, n1: { tag: '' } } },
        { t: 'What we learn', p: '60 orders, and 14 are never collected. They were never paid either.', do: { n2: { vis: 1, hop: 0.4, tag: '14 not collected', tone: 'mustard' } } },
        { t: 'Version 3', p: 'Pay when you order. Uncollected orders fall to one. <b>The best functions came out of use, not out of the first plan.</b>', do: { v3: { vis: 1, hop: 0.5, tag: 'version 3', tone: 'plum' }, n3: { vis: 1, tag: 'only 1 left', tone: 'moss' }, team: { x: 1.8, z: 1.9 }, cust: { x: 4.9, idle: 'nod' }, n2: { tag: '' } } }
      ] },
      { tab: 'One big version', start: ['January', 'This time everything is planned first: 40 screens, one large launch.'], steps: [
        { t: 'Three months of building', p: 'The team works hard. Nobody outside has seen anything.', do: { big: { vis: 1, tag: '40 screens', tone: 'lake' }, team: { x: -1.6, z: 2.0 } } },
        { t: 'The launch', p: 'Customers open the plant encyclopedia once. Then they ask when their order is ready.', do: { cust: { vis: 1, x: 1.6, idle: 'shake', tag: '"Is it ready?"', tone: 'red' }, big: { idle: 'shake', tint: 'red', tag: 'not in the plan', tone: 'red' } }, pop: ['red', 'Flow broken: the first feedback came after three months', 'The money is spent, and the two things people needed most are missing. The same question would have come up in week four.', 0, 'Do it in small steps'] }
      ] }
    ]
  });
  KTINFO.sheet('two-rhythms', { title: 'Two rhythms', sub: 'Twelve weeks of the same work, in two ways.', c: 'lake', blocks: [
    { title: 'Planned ahead', c: 'lake', strip: [['Weeks 1 to 3: find out', 'Ask everybody, write down what is wanted.'], ['Weeks 4 to 5: design', 'Draw everything. Then the plan is agreed on.'], ['Weeks 6 to 10: build', 'Follow the plan. Changes need a decision.'], ['Weeks 11 to 12: test and hand over', 'Now users see it for the first time.']] },
    { title: 'In short rounds', c: 'persimmon', strip: [['Weeks 1 to 2', 'Choose, build, show: order from a list. Learn: people ask when it is ready.'], ['Weeks 3 to 4', 'Choose again: a message. Learn: some orders are never collected.'], ['Weeks 5 to 6', 'Choose again: pay first. Learn: it works. Now the second shop.'], ['Weeks 7 to 12', 'Three more rounds. After each of them, something works that didn\'t before.']] },
    { title: 'What differs', c: 'moss', head: ['', 'Planned ahead', 'In short rounds'], table: [['First feedback from users', 'Week 11', 'Week 2'], ['Fixed at the start', 'What will be built', 'Time, money and the goal'], ['A new wish', 'Goes through a change request', 'Goes on the list and is put in order'], ['If you stop halfway', 'You have drawings and half a product', 'You have a small product that works'], ['Best for', 'Known work, expensive changes', 'Unknown work, cheap changes']] },
    { note: 'Both plan. One plans far and seldom, the other near and often.' }
  ] });
  KTLAB.sort('split-the-project', { bins: ['Plan ahead', 'Small steps'], items: [
    ['Foundation, walls and roof', 'Plan ahead', 'Well known, and expensive to undo.'], ['Ordering at the table by phone', 'Small steps', 'New for everybody, and cheap to change.'], ['Safety check of the kitchen', 'Plan ahead', 'The rules come from outside, and the date has to be booked weeks before.'],
    ['Which cakes and drinks are on the menu', 'Small steps', 'Try them in the shop on three Saturdays.'], ['Water and electricity', 'Plan ahead', 'They disappear inside the walls.'], ['The texts for the newsletter', 'Small steps', 'Send one, look, and write a better one.'],
    ['Delivery of the oven, 9 weeks', 'Plan ahead', 'A long delivery time asks for an early decision.'], ['How the waiting staff take orders', 'Small steps', 'A morning of practice shows more than a manual.']
  ] });
  var WAY = ['Plan ahead', 'Small steps', 'Split it up'];
  BENCH.judge('ten-projects', { word: 'Project', items: [
    ['A bridge over the stream for wheelchairs and delivery vans. The town wants a safety calculation before anybody starts.', 0, 'Known work, strict rules, and half a bridge helps nobody.', 'You can\'t learn from half a bridge, and the town wants the calculation first.', 'Which part would be in small steps? There is hardly anything unknown.'],
    ['A chat helper on the website that answers questions about plants. Nobody knows what people will ask.', 1, 'You would plan answers to questions that nobody asks.', 'Start with ten questions and read what people really type.', 'There isn\'t a part here that has to be planned far ahead.'],
    ['A new shop: rebuilding the rooms, and a new kind of advice corner that has never been tried.', 2, 'Good for the rooms, but the advice corner would be a guess.', 'Good for the corner, but not for walls and electricity.', 'The rooms are planned ahead. The corner is tried out in an old shop first.'],
    ['The yearly stock count: 14 people, one Sunday, every item is counted.', 0, 'Done every year, with one fixed day. A list and a clear plan are enough.', 'It has to be complete in the evening. A small first version helps nobody.', 'All parts are known.'],
    ['Better signs in the shops, because customers can\'t find anything.', 1, 'You would order 200 signs before you know which ones help.', 'Hang up paper signs in one aisle, watch people, then go on.', 'Possible later, when the final signs are printed. Now there is only something to learn.'],
    ['Changing the bookkeeping to a new program on 1 January. The tax office demands complete figures.', 0, 'Date and rules are fixed, and two systems at once would be chaos. Plan it, with a rehearsal.', 'You can\'t do half of the bookkeeping in the new program.', 'The rehearsal is a learning step, but it belongs into the plan.'],
    ['The garden festival: stage and electricity, and a programme of workshops.', 2, 'The programme would be fixed before you know what people want.', 'The stage can\'t be improved every two weeks.', 'Stage and power ahead, the programme according to the registrations.'],
    ['A game that teaches children about bees, for the website.', 1, 'Whether something is fun can\'t be planned.', 'Show children a rough version in the first week.', 'There is no fixed, known part that would be worth it.']
  ].map(function (r) { return { q: r[0], options: WAY.map(function (w, i) { return [w, r[2 + i]]; }), answer: r[1] }; }), end: 'If you chose differently but have a good reason that is about the work, you may well be right. Say the reason aloud: that is what counts in a real meeting.' });
  KTINFO.sheet('map-of-guides', { title: 'A map of the guides', sub: 'None of them is "the right one". Each answers another question.', c: 'plum', blocks: [
    { n: 2, cards: [
      { op: 'PMBOK Guide', title: 'What do I have to think of?', text: '<b>From:</b> PMI, USA. Eighth edition, November 2025, about 400 pages. <b>Core:</b> 6 principles and 7 performance domains. <b>Asked for in:</b> job ads all over the world, the PMP and CAPM exams.', c: 'lake' },
      { op: 'PRINCE2 7', title: 'Who decides what, and when?', text: '<b>From:</b> United Kingdom, 2023. <b>Core:</b> 7 principles, 7 practices, 7 processes. Stages, a business case, managing by exception. <b>Asked for in:</b> public offices and large companies, above all in Europe.', c: 'plum' },
      { op: 'Scrum Guide', title: 'How does one team work in short rounds?', text: '<b>From:</b> Ken Schwaber and Jeff Sutherland, November 2020. 13 pages, free. <b>Core:</b> 3 accountabilities, 5 events, 3 artifacts. <b>Asked for in:</b> almost every software team.', c: 'persimmon' },
      { op: 'Agile Manifesto', title: 'What do we care about?', text: '<b>From:</b> 17 software people, 2001. One page and 12 principles. <b>Core:</b> four preferences. <b>Asked for in:</b> discussions about whether a team is agile or only says so.', c: 'moss' }
    ] },
    { title: 'Which one do I open?', path: [['I need a list of everything that belongs into a plan', 'PMBOK Guide', 'As a reference. Nobody reads it from front to back.', 'lake'], ['Three departments argue about who may decide', 'PRINCE2', 'Its roles and limits help, even if you use nothing else of it.', 'plum'], ['One team builds one product and learns on the way', 'Scrum Guide', 'Read it in half an hour.', 'persimmon'], ['We follow all rules and nobody is happy', 'Agile Manifesto', 'Read it again, together.', 'moss']] },
    { note: 'Take what your project needs, and know what the part you leave out was there for.' }
  ] });
})();
