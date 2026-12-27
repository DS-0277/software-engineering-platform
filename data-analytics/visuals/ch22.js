/* Chapter 22: Tableau, calculations. */
(function () {
  'use strict';
  // eight products: the first four sell best in the company; M = sold in Mill Lane
  var G = GREENHOUSE, N = 8, P = G.names('p', N), M = [0, 1, 0, 1, 1, 0, 1, 0], KIND = ['t_pot', 't_bloom'];
  var spot = function (n, x) { return { x: x + (n % 2) * 0.72, z: -1.35 + Math.floor(n / 2) * 0.86 }; };
  function place(x, keep, more) { var n = 0; return G.each(P, function (k, i) { return keep(i) ? Object.assign(spot(n++, x), { hop: 0.25, idle: '', s: 0.95 }, more) : { s: 0.3, tint: 'grey', y: 0 }; }); }
  function start() { return G.each(P, function (k, i) { return Object.assign(spot(i, -4.5), { s: 0.8, tint: M[i] ? 'teal' : 'persimmon', idle: '', y: 0 }); }); }
  var ML = function (i) { return M[i] === 1; }, TOP = function (i) { return i < 4; }, ALL = function () { return true; };
  KT3D.lab('gate-row-3d', {
    set: 'greenhouse', view: { dist: 11.5, pitch: 0.5, y: 0.5, z: 0.2 },
    actors: G.mix(G.each(P, function (k, i) { return [KIND[M[i]], Object.assign({ info: ['Product number ' + (i + 1), 'Number ' + (i + 1) + ' of the whole company, ' + (M[i] ? 'sold in Mill Lane.' : 'not sold in Mill Lane.')] }, start()[k])]; }), {
      g1: ['t_gate', { x: -2.1, z: 0, ry: 0, s: 1, tint: 'mustard', tag: 'top 4', tone: 'mustard', info: ['Top N, sets and FIXED', 'Calculated right after the context filters.'] }],
      g2: ['t_gate', { x: 1.3, z: 0, ry: 0, s: 1, tint: 'lake', tag: 'Mill Lane', tone: 'lake', info: ['A dimension filter', 'The normal, blue filter. It runs after top N.'] }],
      n: ['t_easel', { x: 4.3, z: -1.9, s: 0.85, tag: '8 products', tone: 'dark' }], t: ['t_board', { x: 0.2, z: -2.3, s: 0.9, tag: 'FIXED', tone: 'mustard', vis: 0 }] }),
    scenes: [
      { tab: 'Two normal filters', set: start(), start: ['The order: top 4 in Mill Lane', 'Eight products. The blooming ones are sold in Mill Lane. Tableau has two gates, and <b>top N stands first</b>.'], steps: [
        { t: 'First gate: the top 4', p: 'The four best products of the <b>whole company</b> go through. Two of them aren\'t sold in Mill Lane at all.', do: G.mix(place(-1.2, TOP), { g1: { idle: 'glow' }, n: { tag: '4 products' } }) },
        { t: 'Second gate: Mill Lane', p: 'Now the shop is filtered. Only two are left.', do: G.mix(place(2.3, function (i) { return TOP(i) && ML(i); }), { g1: { idle: '' }, g2: { idle: 'glow' }, n: { tag: '2 products', tone: 'red', idle: 'shake' } }), pop: ['red', 'Flow broken: 2 instead of 4', 'The top 4 was calculated over all shops, before the shop filter. Put the shop into the context, so that it comes first.', 1, 'Swap the gates'] }
      ] },
      { tab: 'Shop in the context', set: G.mix(start(), { g1: { tag: 'Mill Lane (context)', tint: 'lake', tone: 'lake', idle: '' }, g2: { tag: 'top 4', tint: 'mustard', tone: 'mustard', idle: '' }, n: { tag: '8 products', tone: 'dark', idle: '' } }), start: ['The gates are swapped', 'The filter on the shop is now a <b>context filter</b>. It stands before top N.'], steps: [
        { t: 'First gate: Mill Lane', p: 'All four products that are sold in Mill Lane go through.', do: G.mix(place(-1.2, ML), { g1: { idle: 'glow' }, n: { tag: '4 of Mill Lane' } }) },
        { t: 'Second gate: the top 4', p: 'Now the best four are looked for <b>among these</b>. All four remain. This is what was asked for.', do: G.mix(place(2.3, ML), { g1: { idle: '' }, g2: { idle: 'glow' }, n: { tag: '4 products', tone: 'teal' } }) }
      ] },
      { tab: 'And FIXED?', set: G.mix(start(), { g1: { tag: 'FIXED is calculated', tint: 'mustard', tone: 'mustard', idle: '' }, g2: { tag: 'Mill Lane', tint: 'lake', tone: 'lake', idle: '' }, n: { tag: '8 products', tone: 'dark', idle: '' }, t: { vis: 1, tag: 'FIXED: ?' } }), start: ['What does FIXED see?', 'The question: which share do the products of Mill Lane have? <code>FIXED</code> counts at the first gate.'], steps: [
        { t: 'FIXED counts everything', p: 'At this gate, all eight are still there. It writes down: 8.', do: G.mix(place(-1.2, ALL), { t: { tag: 'FIXED: 8', idle: 'glow' } }) },
        { t: 'Then comes the shop filter', p: 'Four remain in the view. The share is 4 of 8, so <b>50% of everything</b>. A table calculation would only see these four, and say 100%.', do: G.mix(place(2.3, ML), { t: { idle: '' }, n: { tag: '4 of 8 = 50%', tone: 'teal' } }) }
      ] }
    ]
  });

  var c = function (t) { return '<code>' + t + '</code>'; };
  KTINFO.sheet('two-languages', { title: 'Two languages', sub: 'Ten questions, answered in DAX and in Tableau', c: 'plum', blocks: [
    { title: 'Adding and counting', c: 'teal', head: ['Question', 'DAX', 'Tableau'], table: [
      ['Total', c('SUM(Sales[sales])'), c('SUM([sales])')],
      ['Different customers', c('DISTINCTCOUNT( Sales[customer_id])'), c('COUNTD([customer_id])')],
      ['Row by row', c('SUMX(Sales, Sales[quantity] * Sales[price])'), c('SUM([quantity] * [price])')],
      ['Margin', c('DIVIDE([Profit], [Total sales])'), c('SUM([profit]) / SUM([sales])')]] },
    { title: 'Changing what is counted', c: 'persimmon', head: ['Question', 'DAX', 'Tableau'], table: [
      ['Only Online', c('CALCULATE( [Total sales], Shops[shop] = "Online")'), c('SUM(IF [shop] = \'Online\' THEN [sales] END)')],
      ['Share of everything', c('DIVIDE([Total sales], CALCULATE( [Total sales], REMOVEFILTERS()))'), c('SUM([sales]) / SUM({ FIXED : SUM([sales]) })')],
      ['First order per customer', c('CALCULATE( MIN(Sales[date]), ALLEXCEPT(Sales, Sales[customer_id]))'), c('{ FIXED [customer_id] : MIN([date]) }')]] },
    { title: 'Time and place', c: 'mustard', head: ['Question', 'DAX', 'Tableau'], table: [
      ['Last year', c('CALCULATE( [Total sales], SAMEPERIODLASTYEAR( Date[Date]))'), c('LOOKUP( SUM([sales]), -1)') + ' along the years'],
      ['Running total of the year', c('TOTALYTD( [Total sales], Date[Date])'), c('RUNNING_SUM( SUM([sales]))') + ' for each year'],
      ['Place', c('RANKX( ALL(Shops[shop]), [Total sales])'), c('RANK(SUM([sales]))')]] },
    { title: 'How they think', c: 'lake', pair: [{ title: 'DAX: which rows do I see?', text: 'Every cell has a filter context. CALCULATE changes it. A measure works in every chart, and it needs a clean model with a date table.', c: 'teal' }, { title: 'Tableau: on which level?', text: 'Every mark has a level of detail. FIXED, INCLUDE and EXCLUDE change it. Table calculations depend on the view, so always check Compute using.', c: 'plum' }] }
  ] });

  BENCH.judge('which-calculation', { word: 'Question', end: 'First decide the kind, then type. In that order, most mistakes never happen.', items: [
    { q: '"For each sale, was it more than $50?"', answer: 0, options: [['A calculation per row', 'One answer per row, no function around it: <code>[sales] > 50</code>.'], ['An aggregate', 'Nothing is added up here.'], ['A table calculation', 'It doesn\'t need neighbours in the view.'], ['FIXED', 'The row is already the right level.']] },
    { q: '"Which margin does each shop have?"', answer: 1, options: [['The average of the margins of all rows', 'Then a bag of seeds counts as much as a palm tree.'], ['An aggregate: sums first, then divide', 'The money decides, not the number of lines.'], ['A table calculation', 'Everything needed stands in the mark itself.'], ['A parameter', 'Nothing is to be chosen here.']] },
    { q: '"How much more is each month than the month before?"', answer: 2, options: [['A calculation per row', 'A row doesn\'t know the month before.'], ['FIXED', 'Possible, but far too complicated.'], ['A table calculation: LOOKUP', 'It looks at the neighbour in the view.'], ['A filter', 'It would even remove the neighbour.']] },
    { q: '"In which month did each customer come for the first time?"', answer: 3, options: [['A table calculation', 'The customers aren\'t in the view.'], ['An aggregate <code>MIN([date])</code>', 'That is the first date of the mark, not of each customer.'], ['A set', 'A set only knows in and out.'], ['FIXED per customer', 'A level of its own: for each customer, the smallest date.']] },
    { q: '"Mill Lane\'s share of the company, on a page that only shows Mill Lane."', answer: 1, options: [['Percent of total', 'It says 100%, because only Mill Lane is there.'], ['FIXED without a field', 'It is calculated before the filter, over everything.'], ['INCLUDE', 'Starts from the view, after the filter.'], ['A larger page', 'The number would still be missing.']] },
    { q: '"What would profit be if purchase prices rose by 5%, 10% or 15%?"', answer: 2, options: [['A filter', 'Nothing is to be removed.'], ['Three sheets', 'And a fourth one for 20%?'], ['A parameter in an aggregate', 'The reader turns the dial, the formula calculates.'], ['A group', 'Groups combine values.']] }
  ] });
})();
