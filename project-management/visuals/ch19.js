/* Chapter 19: several teams and hybrid projects. */
(function () {
  'use strict';
  var j = function (q, a, o, more) { var r = { q: q, options: o, answer: a }; Object.keys(more || {}).forEach(function (k) { r[k] = more[k]; }); return r; };
  var road = function (a, b, t) { return ['road', { a: a, b: b, tint: t, sx: 0.32 }]; };
  var A = {
    d1: ['t_table', { x: -3.9, z: 0.3, s: 1.15, tag: 'Team Screens', tone: 'teal', info: ['Team Screens', 'Builds what customers see.'] }], d2: ['t_table', { x: 0.2, z: -0.7, s: 1.15, tag: 'Team Data', tone: 'mustard', info: ['Team Data', 'Looks after orders and stock.'] }], d3: ['t_table', { x: 4.1, z: 0.4, s: 1.15, tag: 'Team Till', tone: 'rose', info: ['Team Till', 'Everything to do with paying.'] }],
    p1: ['ann', { x: -4.9, z: 1.2, s: 0.7, ry: 0.5 }], p2: ['ben', { x: -0.9, z: -1.3, s: 0.7, ry: 0.2 }], p3: ['cleo', { x: 5.2, z: 1.2, s: 0.7, ry: -0.5 }],
    n1: ['t_stone', { x: -3.0, z: 2.1, s: 0.45, tint: 'teal' }], n2: ['t_stone', { x: 0.2, z: 0.5, s: 0.45, tint: 'mustard' }], n3: ['t_stone', { x: 3.2, z: 2.1, s: 0.45, tint: 'rose' }],
    r1: road('n1', 'n2', 'persimmon'), r2: road('n2', 'n3', 'persimmon'), r3: road('n1', 'n3', 'persimmon'),
    phone: ['t_phone', { x: 0.2, z: 3.3, s: 0.9, tint: 'lake', tag: 'the release', tone: 'lake', info: ['The release', 'Needs something from all three teams.'] }] };
  KT3D.lab('strings-between-desks-3d', {
    set: 'projectroom', view: { dist: 13.6, pitch: 0.58, y: 0.4, z: 0.9 }, actors: A,
    scenes: [
      { tab: 'Cut by layers', start: ['Three teams, three layers', 'Screens, data, till. Every string means: "We need something from you."'], steps: [
        { t: 'One small wish', p: '"Customers can cancel an order." That needs a button, a change in the data, and money back from the till. <b>Three teams for one sentence.</b>', do: { r1: { tint: 'mustard' }, r2: { tint: 'mustard' }, r3: { tint: 'mustard' }, phone: { tag: 'cancel an order', tone: 'mustard' } } },
        { t: 'Screens is finished', p: 'After three days. Now they\'re waiting for the data. And they begin something new in the meantime.', do: { n1: { tint: 'moss' }, d1: { tag: 'waiting', tone: 'plum' }, p1: { idle: 'bob' } } },
        { t: 'Data\'s still busy', p: 'With the wish of the till team. The three days turn into four weeks. Each of the teams is working hard.', do: { d3: { tag: 'waiting', tone: 'red' }, d2: { tag: '' }, d1: { tag: '' }, r1: { tint: 'red' }, r2: { tint: 'red' }, r3: { tint: 'red' }, phone: { tag: 'week 4: nothing', tone: 'red', tint: 'red' }, p2: { idle: 'shake' } }, pop: ['red', 'Flow broken: three teams, one small wish', 'Every team is busy, and nobody can finish anything alone. More meetings make the strings visible. They don\'t cut them.', 1, 'Cut the teams differently'] }
      ] },
      { tab: 'Cut by purpose', start: ['The same people', 'Now each team can do something whole: from the button to the money.'], steps: [
        { t: 'New names', p: 'Team Find, Team Order, Team Collect. In each there\'s somebody for screens, for data and for the till.', do: { d1: { tag: 'Team Find', tone: 'teal' }, d2: { tag: 'Team Order', tone: 'mustard' }, d3: { tag: 'Team Collect', tone: 'rose' }, r1: { vis: 0 }, r3: { vis: 0 }, r2: { tint: 'mustard' } } },
        { t: 'The same wish', p: '"Customers can cancel an order." Team Order does it alone, in four days.', do: { n2: { tint: 'moss' }, phone: { tag: 'day 4: live', tone: 'moss', tint: 'moss' }, p2: { idle: 'nod' } } },
        { t: 'One string remains', p: 'Order and Collect share the message "ready". For that there are two names, one date, and a look every week. <b>One string can be looked after. Twenty can\'t.</b>', do: { r2: { tint: 'moss' }, n3: { tint: 'moss' }, d3: { tag: 'Mina and Lee, 9 April', tone: 'moss' }, p3: { idle: 'nod' } } }
      ] }
    ]
  });
  KTINFO.sheet('three-shapes', { title: 'Several teams, one product', sub: 'From light to a little less light', c: 'teal', blocks: [
    { title: 'Three ways', cards: [{ title: 'Scrum of Scrums', text: 'One person from each team, 15 minutes, two or three times a week. No new roles. Costs almost nothing, helps with everyday questions.', c: 'moss' }, { title: 'Nexus', text: 'From Scrum.org, for three to nine teams. A Nexus Integration Team sees to it that there is one shared, tested result at the end of every sprint.', c: 'mustard' }, { title: 'LeSS', text: 'Large-Scale Scrum, for two to eight teams. One Product Owner, one backlog, one sprint for all. As few new roles as possible, but the organisation has to change.', c: 'rose' }], n: 3 },
    { title: 'The same in all three', strip: [['1 product', 'and one person who orders the list'], ['1 result', 'put together in every sprint'], ['1 retro', 'about what lies between the teams']] },
    { note: 'Before you choose: could one team do it, if it did fewer things at once?' }
  ] });
  KTINFO.sheet('safe-on-one-page', { title: 'SAFe on one page', sub: 'The words you will meet in job advertisements', c: 'lake', blocks: [
    { title: 'From large to small', list: [['Portfolio', 'Which things get money? Budgets for lasting streams of value, not for single projects.'], ['Agile Release Train (ART)', '50 to 125 people in several teams who plan and deliver together.'], ['Team', 'Works in sprints (called iterations) or with Kanban.']] },
    { title: 'The rhythm of the train: 8 to 12 weeks', flow: [['PI Planning', 'All teams, usually two days, dependencies on the board, vote of confidence'], ['Iterations', 'Several sprints of two weeks'], ['System Demo', 'Every two weeks: everything put together'], ['Inspect and Adapt', 'Look back and improve']] },
    { title: 'Who does what on the train', cards: [{ title: 'Release Train Engineer', text: 'The Scrum Master for the whole train.', c: 'moss' }, { title: 'Product Management', text: 'Decides what is most important for the train.', c: 'mustard' }, { title: 'System Architect', text: 'Sees to it that the technical parts fit together.', c: 'plum' }], n: 3 },
    { title: 'Weigh it up', pair: [{ title: 'Speaks for it', text: 'Dependencies are seen early. Management and teams share one rhythm. Works with hundreds of people.', c: 'moss' }, { title: 'Speaks against it', text: 'Many roles, many meetings, plans for weeks ahead. Can be introduced without anything really changing.', c: 'persimmon' }] },
    { note: 'As of December 2026 there are Core SAFe and a version for working with AI. Names change often.' }
  ] });
  var K = ['Price, date and 80 functions fixed', 'Fixed price, scope can be swapped', 'Time and material with a cap'], k = function (q, a, w) { return j(q, a, K.map(function (t, i) { return [t, w[i]]; })); };
  BENCH.judge('what-can-move', { word: 'Case', items: [
    k('Rosa knows exactly what she wants to achieve: order and collect on Mill Lane, by June, $60,000 at most. How that will look in detail, nobody knows.', 1, ['Then the details would be invented now and paid for later.', 'Goal, price and date are firm, and the way is open.', 'Would work. But she\'s asked for a firm price.']),
    k('In sprint 3 it turns out: nobody needs the filter, everybody wants a message. What happens under each contract? Which one copes best?', 1, ['A change request, an extra bill, two weeks of mails.', 'Filter out, message in, same size. An e-mail is enough.', 'It copes too. Only the bill at the end is open.']),
    k('Nobody knows yet whether the old till can be connected at all.', 2, ['The supplier adds a large sum for the risk. Or loses money, and then you notice it in the quality.', 'What would you swap if it doesn\'t work at all?', 'Three weeks to find out, with a limit. After that, a real price.']),
    k('30 parking spaces are to be tarred, exactly according to the drawing.', 0, ['All clear, nothing to learn. Here the old contract is just right!', 'What for? Nobody wants to swap a parking space for a message.', 'You\'d be paying for every rainy day.']),
    k('You\'ve been working with the same team for three years and trust each other.', 2, ['Would work, but costs both of you a lot of paper.', 'Good, too. But you hardly need the rules any more.', 'The lightest contract, because the trust is already there.'])
  ], end: 'The less you know, the more has to be able to move. And if everything\'s clear, a fixed list is perfectly all right.' });
})();
