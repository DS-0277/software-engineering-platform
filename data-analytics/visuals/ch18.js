/* Chapter 18: data models for reports. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  KT3D.lab('glasshouse-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.48, y: 0.7, z: 0.1 },
    actors: {
      c1: ['t_basket', { x: -4.2, z: -1.2, s: 0.9, tint: 'lake', tag: 'till system', tone: 'lake', info: ['Source: the tills', 'A database with every receipt.'] }], c2: ['t_basket', { x: -4.2, z: 0.4, s: 0.9, tint: 'persimmon', tag: 'web shop', tone: 'persimmon', info: ['Source: the web shop', 'Another system, other column names.'] }], c3: ['t_sheet', { x: -4.2, z: 1.9, s: 0.9, tag: 'targets.xlsx', tone: 'moss', info: ['Source: a file of Tess', 'Once a month, by hand.'] }],
      sieve: ['t_sieve', { x: -2.1, z: 0.3, tint: 'mustard', tag: '1 clean', tone: 'mustard', vis: 0, info: ['Power Query', 'Names, types and towns are put right here.'] }],
      f: ['t_bed', { x: 0.2, z: 0.3, s: 0.8, tint: 'clay', tag: '2 model', tone: 'dark', vis: 0, info: ['The model', 'One bed of facts, with the descriptions around it.'] }], d1: ['t_pot', { x: -0.7, z: -1, s: 0.6, tint: 'teal', vis: 0 }], d2: ['t_pot', { x: 1.1, z: -1, s: 0.6, tint: 'mustard', vis: 0 }], d3: ['t_pot', { x: -0.7, z: 1.6, s: 0.6, tint: 'rose', vis: 0 }], d4: ['t_pot', { x: 1.1, z: 1.6, s: 0.6, tint: 'moss', vis: 0 }],
      m: ['t_scale', { x: 2.2, z: 0.3, tag: '3 calculate', tone: 'plum', tint: 'plum', vis: 0, info: ['The measures', 'What "sales" means is written down here, once.'] }],
      r: ['t_easel', { x: 3.7, z: -0.7, tag: '4 report', tone: 'teal', vis: 0, info: ['The report', 'Charts that react to each other.'] }], p1: ['bot', { x: 2.7, z: 2.2, s: 0.55, ry: 2.6, tag: 'Rosa', vis: 0 }], p2: ['ben', { x: 3.7, z: 2.4, s: 0.55, ry: 3, tag: 'Omar', vis: 0 }], p3: ['bot', { x: 4.6, z: 2, s: 0.55, ry: 3.4, tag: 'Milo', vis: 0 }]
    },
    scenes: [
      { tab: 'In the right order', start: ['Three deliveries', 'The data arrives in different crates, with different labels.'], steps: [
        { t: 'Connect and clean', p: 'Everything goes through the sieve. What is wrong is repaired <b>here</b>, not later in each chart.', do: { sieve: { vis: 1, idle: 'glow' }, c1: { x: -3.7 }, c2: { x: -3.7 }, c3: { x: -3.7 } } },
        { t: 'The model', p: 'The facts lie in the middle, the descriptions stand around: shops, products, customers, days. <b>A star.</b>', do: { sieve: { idle: '' }, f: { vis: 1 }, d1: { vis: 1, tag: 'Shops' }, d2: { vis: 1, tag: 'Products' }, d3: { vis: 1, tag: 'Customers' }, d4: { vis: 1, tag: 'Date' } } },
        { t: 'Calculate', p: 'What does "sales" mean? With returns or without? It is decided <b>once</b>, and everybody uses it.', do: { d1: { tag: '' }, d2: { tag: '' }, d3: { tag: '' }, d4: { tag: '' }, m: { vis: 1, idle: 'glow' } } },
        { t: 'Report', p: 'Only now come the charts. They are the smallest part of the work, and the only one that people see.', do: { m: { idle: '' }, r: { vis: 1 } } },
        { t: 'Share', p: 'Everybody opens the same page, each with other filters. At night, the data is refreshed by itself.', do: { p1: { vis: 1, hop: 0.4 }, p2: { vis: 1, hop: 0.4 }, p3: { vis: 1, hop: 0.4 } } }
      ] },
      { tab: 'Charts first', set: { r: { vis: 1, x: -1.2, tag: 'chart from the tills' }, p1: { vis: 1, x: -1.2, z: 2.4 }, p2: { vis: 1, x: 2.6, z: 2.4 } }, start: ['The shortcut', 'Straight from the crate to the chart. After ten minutes something colourful is there.'], steps: [
        { t: 'The next person does the same', p: 'Omar builds a chart of his own, straight from the web shop. Other names, other filters.', do: { m: { vis: 1, x: 2.6, z: -0.7, tag: 'another one', tint: 'red', tone: 'red' }, r: { idle: 'shake' } }, pop: ['red', 'Flow broken: two numbers for sales', 'Rosa has 17,814 for June, Omar 18,008. One counts cancelled orders, too. Without a common model, every meeting begins with the question whose number is right.', 0, 'Build the model first'] }
      ] }
    ]
  });

  var KIDS = [['f1', -1.6], ['f2', -0.5], ['f3', 0.6], ['f4', 1.7]], DR = G.names('w', 8);
  KT3D.lab('channels-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.58, y: 0.4, z: 0.1 },
    actors: G.mix({
      shops: ['t_tank', { x: -3.8, z: -1.9, s: 0.8, tint: 'teal', tag: 'Shops · 1', tone: 'teal', info: ['Shops', 'The one side: each shop once.'] }], prod: ['t_tank', { x: 3.8, z: -1.9, s: 0.8, tint: 'mustard', tag: 'Products · 1', tone: 'mustard', info: ['Products', 'Also a one side.'] }],
      sales: ['t_bed', { x: 0, z: 0.9, s: 1.25, tint: 'clay', tag: 'Sales · many', tone: 'dark', info: ['Sales', '31,210 rows. The many side of both relationships.'] }], l1: ['line', { a: 'shops', b: 'sales', tint: 'oak' }], l2: ['line', { a: 'prod', b: 'sales', tint: 'oak' }] },
      G.each(KIDS.map(function (k) { return k[0]; }), function (n, i) { return ['t_bloom', { x: KIDS[i][1], z: 0.9, y: 0.25, s: 0.7, tint: ['teal', 'persimmon', 'teal', 'plum'][i] }]; }), G.each(DR, function (k, i) { return ['t_dot', { x: -3.8, z: -1.9, y: 0.6, s: 0.6, tint: 'lake', vis: 0 }]; })),
    scenes: [
      { tab: 'Downhill', start: ['Two tanks, one bed', 'The one side stands higher. Channels lead from there down to the many side.'], steps: [
        { t: 'Open the tap: Mill Lane', p: 'The filter sets out from Shops.', do: G.mix({ shops: { idle: 'glow', tag: 'Shops: Mill Lane' }, l1: { tint: 'lake' } }, G.set('w', 8, function (i) { return { vis: 1, x: -3.4 + i * 0.32, z: -1.6 + i * 0.27, y: 0.3, wait: i * 0.06 }; })) },
        { t: 'It reaches Sales', p: 'Only the rows of Mill Lane are left: 8,189 of 31,210. Everything that is added up <b>here</b> is right.', do: G.mix({ sales: { tag: 'Sales: Mill Lane only', tone: 'lake' }, f2: { s: 0.25, tint: 'grey' }, f4: { s: 0.25, tint: 'grey' } }, G.set('w', 8, function (i) { return { x: -1.8 + i * 0.5, z: 1.7, y: 0.1 }; })) },
        { t: 'And Products?', p: 'Stays dry. Water doesn\'t flow uphill. A count in Products still says 37.', do: { prod: { idle: 'shake', tag: 'Products: still 37' } } }
      ] },
      { tab: 'Both directions', set: { l1: { tint: 'lake' }, l2: { tint: 'lake' }, shops: { tag: 'Shops' }, prod: { tag: 'Products' } }, start: ['Pumps in all channels', '"Both directions": now the water also flows uphill.'], steps: [
        { t: 'Practical, at first', p: 'If you select Mill Lane, Products now shows only what was sold there.', do: { prod: { idle: 'glow', tag: 'Products: only those sold' } } },
        { t: 'A second bed is added', p: 'The targets come in, connected with shops and with products.', do: { sales: { idle: 'shake' }, l1: { tint: 'red' }, l2: { tint: 'red' } }, pop: ['red', 'Flow broken: two ways to the same table', 'The filter can now arrive directly or by a detour through the other tank. The tool refuses, or takes one of the two ways, and nobody knows which.', 0, 'One direction is enough'] }
      ] }
    ]
  });

  KTINFO.sheet('three-ways', { title: 'Three ways to the data', sub: 'The question is always: copy it, or ask each time?', c: 'lake', blocks: [
    { title: 'Side by side', c: 'lake', head: ['', 'Import', 'DirectQuery', 'Direct Lake'], table: [
      ['What happens', 'A packed copy in memory', 'SQL to the source at every click', 'Files of the lake are read into memory when needed'],
      ['How old is it?', 'As the last refresh', 'Seconds', 'As the last load of the lake'],
      ['How fast?', 'Very', 'Like the database', 'Nearly like Import'],
      ['How large?', 'Up to many millions of rows', 'No limit', 'Billions of rows'],
      ['You need', 'Nothing special', 'A fast database', 'Microsoft Fabric']] },
    { title: 'Which one?', c: 'teal', path: [
      ['Is a daily refresh enough?', 'Import', 'Nearly always yes. Then you are done.', 'teal'],
      ['Too large to copy?', 'Keep the details outside, import the sums', 'Both together is called a composite model.', 'mustard'],
      ['Must it be from this minute?', 'DirectQuery', 'Test it with 20 people at the same time.', 'persimmon'],
      ['Is everything already in Fabric?', 'Direct Lake', 'Large, fresh and fast, without a copy.', 'plum']
    ] },
    { title: 'What makes a model small', c: 'moss', strip: [['Leave out columns', 'Each one that nobody uses costs memory.'], ['Few different values', '4 shops in 2 million rows take almost nothing.'], ['Date and time apart', '1,096 days instead of a million moments.']] }
  ] });

  BENCH.judge('ticket-signs', { word: 'Sign', items: [
    { q: 'What do you suspect?', table: { head: ['Category', 'Sales'], rows: [['Houseplants', '$448,235'], ['Pots', '$448,235'], ['Tools', '$448,235'], ['<b>Total</b>', '<b>$448,235</b>']] }, options: [['A relationship is missing', 'The filter of the category never arrives in Sales.'], ['All categories sell equally well', 'To the dollar, and each as much as all together?'], ['The measure is wrong', 'The total is right.']], answer: 0 },
    { q: 'And here?', table: { head: ['Shop', 'Sales'], rows: [['Harbour Street', '$152,653'], ['Mill Lane', '$116,693'], ['(Blank)', '$76,223'], ['Online', '$102,666'], ['<b>Total</b>', '<b>$448,235</b>']] }, options: [['Sales without a shop', 'Possible, but look which shop isn\'t in the list.'], ['Station Road is missing in the table Shops', 'The sales are there, with a number that nobody knows. Add the row.'], ['Hide (Blank), then it fits', 'Then the parts and the total no longer fit.']], answer: 1 },
    { q: 'And this one?', table: { head: ['Month', 'Sales', 'Target'], rows: [['Jan', '$11,723', '$438,650'], ['Feb', '$12,889', '$438,650'], ['Mar', '$19,225', '$438,650']] }, options: [['The targets are much too high', 'The same number three times isn\'t a target, it is a total.'], ['Targets isn\'t connected with the calendar', 'Sales is, so its column is right.'], ['The calendar has gaps', 'Then something would be missing from the sales.']], answer: 1 },
    { q: 'The last one.', table: { head: ['Month', 'Sales'], rows: [['Apr', '$20,810'], ['Feb', '$12,889'], ['Jan', '$11,723'], ['Jun', '$17,814'], ['Mar', '$19,225'], ['May', '$23,635']] }, options: [['A wrong relationship', 'The numbers are all right.'], ['The month has no column to sort by', 'Alphabetical. Sort the name by the number of the month.'], ['The chart was sorted by sales', 'Then May would be first.']], answer: 1 }
  ], end: 'Each mistake has its own face. After a few weeks you will recognise them from across the room.' });
})();
